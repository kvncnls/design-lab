(function (root) {
  'use strict';

  var documentRef = root && root.document;
  var objectPrototype = Object.prototype;
  var hasOwn = objectPrototype.hasOwnProperty;
  var designLab = (root.DesignLab = root.DesignLab || {});

  function isObject(value) {
    return value !== null && typeof value === 'object' && !Array.isArray(value);
  }

  function copy(value) {
    return value === undefined ? undefined : JSON.parse(JSON.stringify(value));
  }

  function finiteNumber(value) {
    var number = Number(value);
    return isFinite(number) ? number : null;
  }

  function makeElement(tag, className, content) {
    var element = documentRef.createElement(tag);
    if (className) element.className = className;
    if (content !== undefined) element.textContent = content;
    return element;
  }

  function button(label, className) {
    var classes = className || 'dl-var__button';
    classes += ' dl-button';
    if (classes.includes('dl-var__button--accent')) classes += ' dl-primary';
    var element = makeElement('button', classes, label);
    element.type = 'button';
    return element;
  }

  function closestWithin(target, selector, boundary) {
    var node = target;
    while (node && node !== boundary) {
      if (node.matches && node.matches(selector)) return node;
      node = node.parentNode;
    }
    return null;
  }

  function validType(type) {
    return type === 'range' || type === 'select' || type === 'checkbox';
  }

  function normaliseFields(input) {
    var seen = Object.create(null);
    if (!Array.isArray(input)) return [];

    return input.reduce(function (result, item) {
      if (!item || typeof item !== 'object' || !validType(item.type)) return result;

      var key = item.key === undefined || item.key === null ? '' : String(item.key);
      if (!key || seen[key]) return result;
      seen[key] = true;

      var field = {
        key: key,
        label: item.label === undefined || item.label === null ? key : String(item.label),
        type: item.type,
        value: copy(item.value)
      };

      if (item.type === 'range') {
        field.min = finiteNumber(item.min);
        field.max = finiteNumber(item.max);
        field.step = finiteNumber(item.step);
        if (field.min === null && field.max !== null) field.min = field.max;
        if (field.max === null && field.min !== null) field.max = field.min;
        if (field.min === null) field.min = finiteNumber(item.value);
        if (field.max === null) field.max = finiteNumber(item.value);
        if (field.min === null) field.min = 0;
        if (field.max === null) field.max = field.min;
        if (field.max < field.min) {
          var rangeMinimum = field.min;
          field.min = field.max;
          field.max = rangeMinimum;
        }
        if (field.step === null || field.step <= 0) field.step = 1;
      }

      if (item.type === 'select') {
        field.options = Array.isArray(item.options) ? item.options.map(copy) : [];
      }

      result.push(field);
      return result;
    }, []);
  }

  function snapshotObject(read) {
    try {
      const value = copy(read());
      if (isObject(value)) return value;
    } catch {}
    return null;
  }

  function sameValue(left, right) {
    return left === right || (typeof left === 'number' && typeof right === 'number' && isNaN(left) && isNaN(right));
  }

  function valueFor(snapshot, field) {
    return hasOwn.call(snapshot, field.key) ? snapshot[field.key] : field.value;
  }

  function setSnapshotValue(snapshot, key, value) {
    Object.defineProperty(snapshot, key, {
      configurable: true,
      enumerable: true,
      value: value,
      writable: true
    });
  }

  function displayValue(field, value) {
    if (field.type === 'checkbox') return value ? 'On' : 'Off';
    if (value === undefined || value === null) return '—';
    return String(value);
  }

  function decimalPlaces(value) {
    var text = String(value);
    var point = text.indexOf('.');
    return point === -1 ? 0 : text.length - point - 1;
  }

  function snapRange(value, field) {
    var step = field.step;
    var snapped = field.min + Math.round((value - field.min) / step) * step;
    var places = Math.min(12, Math.max(decimalPlaces(step), decimalPlaces(field.min)) + 2);
    var scale = Math.pow(10, places);
    snapped = Math.round(snapped * scale) / scale;
    return Math.max(field.min, Math.min(field.max, snapped));
  }

  // Sample uniformly among the other valid values, including fractional steps.
  function randomIndex(count, omit) {
    if (omit < 0 || omit >= count) return Math.floor(Math.random() * count);
    const pick = Math.floor(Math.random() * (count - 1));
    return pick >= omit ? pick + 1 : pick;
  }

  function randomValue(field, current) {
    if (field.type === 'checkbox') return !current;
    if (field.type === 'select') {
      const choices = field.options;
      if (choices.length < 2) return choices[0] ?? current;
      return choices[randomIndex(choices.length, choices.indexOf(current))];
    }
    const count = Math.floor((field.max - field.min) / field.step + 1e-9) + 1;
    if (count < 2) return field.min;
    const previous = Math.round((current - field.min) / field.step);
    const next = randomIndex(count, Number.isFinite(previous) ? previous : -1);
    return snapRange(field.min + next * field.step, field);
  }

  designLab.variations = function (hostElement, options) {
    options = options || {};
    if (!documentRef || !hostElement || !hostElement.appendChild) return { destroy: function () {} };

    var fields = normaliseFields(options.fields);
    var read = typeof options.read === 'function' ? options.read : function () { return {}; };
    var apply = typeof options.apply === 'function' ? options.apply : function () {};
    var thumbnail = typeof options.thumbnail === 'function' ? options.thumbnail : null;
    var storageEnabled = typeof options.storageKey === 'string' && options.storageKey.length > 0 && typeof options.validate === 'function';
    var storageBroken = false;
    var snapshots = [];
    var nextSnapshotId = 1;
    var state = fields.map(function () {
      return { selected: false, locked: false, row: null, select: null, lock: null, output: null };
    });
    var destroyed = false;

    function validSnapshot(snapshot) {
      if (!isObject(snapshot)) return false;
      if (typeof options.validate !== 'function') return true;
      try {
        return options.validate(copy(snapshot)) === true;
      } catch {
        return false;
      }
    }

    // Leave unreadable or incompatible stored data intact. Session edits still work.
    const maxSize = 512 * 1024;
    function readStored() {
      try {
        const raw = root.localStorage.getItem(options.storageKey);
        if (raw === null) return [];
        if (raw.length > maxSize) throw new Error('Storage limit exceeded.');
        const parsed = JSON.parse(raw);
        if (parsed.version !== 1 || !Array.isArray(parsed.snapshots) || parsed.snapshots.length > 100) {
          throw new Error('Unexpected preset format.');
        }
        const names = new Set();
        return parsed.snapshots.map(item => {
          const name = typeof item.name === 'string' && item.name.trim();
          if (!name || name.length > 80 || names.has(name) || !validSnapshot(item.snapshot)) {
            throw new Error('Unreadable preset.');
          }
          names.add(name);
          return {id: 'snapshot-' + nextSnapshotId++, name, snapshot: item.snapshot};
        });
      } catch {
        storageBroken = true;
        return [];
      }
    }

    function writeStored() {
      if (storageBroken) return false;
      try {
        const raw = JSON.stringify({version: 1, snapshots: snapshots.map(({name, snapshot}) => ({name, snapshot}))});
        if (snapshots.length > 100 || raw.length > maxSize) throw new Error('Storage limit exceeded.');
        root.localStorage.setItem(options.storageKey, raw);
        return true;
      } catch {
        storageBroken = true;
        return false;
      }
    }

    if (storageEnabled) snapshots = readStored();

    var presetsOnly = options.presetsOnly === true;
    var panel = makeElement('section', 'dl-var');
    var titleId = 'dl-var-title-' + String(Date.now()) + '-' + String(Math.random()).slice(2);
    panel.setAttribute('aria-labelledby', titleId);

    var header = makeElement('header', 'dl-var__header');
    var title = makeElement('h2', 'dl-var__title', 'Variations');
    title.id = titleId;
    header.appendChild(title);
    header.appendChild(makeElement('p', 'dl-var__intro', 'Choose fields to vary, then keep the result as a named snapshot.'));
    if (!presetsOnly) panel.appendChild(header);

    var fieldsSection = makeElement('section', 'dl-var__section');
    var fieldsHeading = makeElement('h3', 'dl-var__heading', 'Fields');
    fieldsSection.appendChild(fieldsHeading);
    var fieldset = makeElement('fieldset', 'dl-var__fields');
    var legend = makeElement('legend', 'dl-var__visually-hidden', 'Choose and lock fields');
    fieldset.appendChild(legend);

    fields.forEach(function (field, index) {
      var item = state[index];
      var row = makeElement('div', 'dl-var__field');
      var selectLabel = makeElement('label', 'dl-var__pick');
      var select = documentRef.createElement('input');
      select.type = 'checkbox';
      select.className = 'dl-var__select';
      select.setAttribute('data-index', String(index));
      select.setAttribute('aria-label', 'Select ' + field.label);
      selectLabel.appendChild(select);
      selectLabel.appendChild(makeElement('span', 'dl-var__visually-hidden', 'Select'));
      row.appendChild(selectLabel);
      selectLabel.appendChild(makeElement('span', 'dl-var__field-label', field.label));
      var output = makeElement('output', 'dl-var__value');
      output.setAttribute('aria-label', field.label + ' value');
      row.appendChild(output);
      var lock = button('Lock', 'dl-var__lock');
      lock.setAttribute('data-index', String(index));
      lock.setAttribute('aria-label', 'Lock ' + field.label);
      lock.setAttribute('aria-pressed', 'false');
      row.appendChild(lock);
      fieldset.appendChild(row);
      item.row = row;
      item.select = select;
      item.lock = lock;
      item.output = output;
    });

    if (!fields.length) fieldset.appendChild(makeElement('p', 'dl-var__empty', 'No variation fields were provided.'));
    fieldsSection.appendChild(fieldset);

    var actions = makeElement('div', 'dl-var__actions');
    var shuffleButton = button('Shuffle selected', 'dl-var__button dl-var__button--accent');
    shuffleButton.setAttribute('data-action', 'shuffle');
    var resetButton = button('Reset selected', 'dl-var__button');
    resetButton.setAttribute('data-action', 'reset');
    actions.appendChild(shuffleButton);
    actions.appendChild(resetButton);
    fieldsSection.appendChild(actions);
    if (!presetsOnly) panel.appendChild(fieldsSection);

    var snapshotsSection = makeElement('section', 'dl-var__section dl-var__snapshots');
    var snapshotsHeading = makeElement('h3', 'dl-var__heading', presetsOnly ? 'Browser presets' : 'Named snapshots');
    if (presetsOnly) snapshotsHeading.id = titleId;
    snapshotsSection.appendChild(snapshotsHeading);
    var form = makeElement('form', 'dl-var__save');
    form.noValidate = true;
    var nameInput = documentRef.createElement('input');
    nameInput.type = 'text';
    nameInput.className = 'dl-var__name dl-input';
    nameInput.placeholder = presetsOnly ? 'Preset name' : 'Snapshot name';
    nameInput.maxLength = 80;
    nameInput.setAttribute('aria-label', nameInput.placeholder);
    var saveButton = button(presetsOnly ? 'Save preset' : 'Save snapshot', 'dl-var__button');
    saveButton.type = 'submit';
    form.appendChild(nameInput);
    form.appendChild(saveButton);
    snapshotsSection.appendChild(form);
    var list = makeElement('ul', 'dl-var__list');
    list.setAttribute('aria-label', snapshotsHeading.textContent);
    snapshotsSection.appendChild(list);
    var noSnapshots = makeElement('p', 'dl-var__empty', presetsOnly ? 'No presets yet.' : 'No snapshots yet.');
    snapshotsSection.appendChild(noSnapshots);
    panel.appendChild(snapshotsSection);

    var status = makeElement('p', 'dl-var__status', presetsOnly ? 'Reuse a name to update its preset.' : 'Ready. Select fields to vary.');
    status.setAttribute('role', 'status');
    status.setAttribute('aria-live', 'polite');
    panel.appendChild(status);
    hostElement.appendChild(panel);

    function setStatus(message) {
      status.textContent = message;
    }

    function renderValues(snapshot) {
      if (!snapshot) return setStatus('The draft could not be read. Check its values.');
      fields.forEach(function (field, index) {
        state[index].output.textContent = displayValue(field, valueFor(snapshot, field));
      });
    }

    function updateFieldState(index) {
      var item = state[index];
      if (!item || !item.row) return;
      item.row.classList.toggle('dl-var__field--selected', item.selected);
      item.row.classList.toggle('dl-var__field--locked', item.locked);
      item.lock.textContent = item.locked ? 'Unlock' : 'Lock';
      item.lock.setAttribute('aria-pressed', item.locked ? 'true' : 'false');
      item.lock.setAttribute('aria-label', (item.locked ? 'Unlock ' : 'Lock ') + fields[index].label);
    }

    function applySnapshot(snapshot, message) {
      if (!validSnapshot(snapshot)) return setStatus('That combination is unavailable. Try different values.');
      var payload = copy(snapshot);
      try {
        apply(payload);
      } catch (error) {
        setStatus('Could not apply that snapshot.');
        return false;
      }
      renderValues(snapshot);
      setStatus(message);
      return true;
    }

    function groupEdit(kind) {
      var current = snapshotObject(read);
      if (!current) return setStatus('The current draft could not be read.');
      var candidate = copy(current);
      var changed = 0;

      fields.forEach(function (field, index) {
        if (!state[index].selected || state[index].locked) return;
        var next = kind === 'shuffle' ? randomValue(field, valueFor(current, field)) : copy(field.value);
        if (!sameValue(valueFor(candidate, field), next)) {
          setSnapshotValue(candidate, field.key, next);
          changed += 1;
        }
      });

      if (!changed) {
        renderValues(current);
        setStatus('No selected, unlocked fields can change.');
        return;
      }

      applySnapshot(candidate, kind === 'shuffle' ? 'Shuffled ' + changed + ' field' + (changed === 1 ? '' : 's') + '.' : 'Reset ' + changed + ' field' + (changed === 1 ? '' : 's') + '.');
    }

    function renderSnapshots() {
      while (list.firstChild) list.removeChild(list.firstChild);
      noSnapshots.hidden = snapshots.length > 0;
      var previewJobs = [];

      snapshots.forEach(function (entry) {
        var row = makeElement('li', 'dl-var__snapshot');
        row.setAttribute('data-id', entry.id);
        var details = makeElement('div', 'dl-var__snapshot-details');
        details.appendChild(makeElement('h4', 'dl-var__snapshot-name', entry.name));
        if (thumbnail) {
          var preview = makeElement('div', 'dl-var__thumbnail');
          preview.setAttribute('role', 'img');
          preview.setAttribute('aria-label', entry.name + ' preview');
          details.appendChild(preview);
          previewJobs.push({ element: preview, snapshot: copy(entry.snapshot) });
        }
        row.appendChild(details);
        var rowActions = makeElement('div', 'dl-var__snapshot-actions');
        var recall = button('Recall to draft', 'dl-var__button dl-var__recall');
        recall.setAttribute('data-id', entry.id);
        recall.setAttribute('aria-label', 'Recall “' + entry.name + '” to draft');
        var remove = button('Remove', 'dl-var__button dl-var__remove');
        remove.setAttribute('data-id', entry.id);
        remove.setAttribute('aria-label', 'Remove “' + entry.name + '”');
        rowActions.appendChild(recall);
        if (presetsOnly) {
          var rename = button('Rename', 'dl-var__button');
          rename.setAttribute('aria-label', 'Rename “' + entry.name + '”');
          rename.onclick = function () { renamePreset(entry, row, rename); };
          rowActions.appendChild(rename);
        }
        rowActions.appendChild(remove);
        row.appendChild(rowActions);
        list.appendChild(row);
      });

      previewJobs.forEach(function (job) {
        try {
          var returned = thumbnail(job.element, job.snapshot);
          if (returned && returned.nodeType && returned.parentNode !== job.element) job.element.appendChild(returned);
        } catch (error) {
          job.element.textContent = 'Preview unavailable';
        }
      });
    }

    function findSnapshot(id) {
      for (var index = 0; index < snapshots.length; index += 1) {
        if (snapshots[index].id === id) return { entry: snapshots[index], index: index };
      }
      return null;
    }

    function renamePreset(entry, row, trigger) {
      const editor = makeElement('form', 'dl-var__save');
      const input = nameInput.cloneNode();
      input.value = entry.name;
      input.setAttribute('aria-label', 'New preset name');
      const confirm = button('Rename', 'dl-var__button');
      confirm.type = 'submit';
      const cancel = button('Cancel', 'dl-var__button');
      const content = [...row.children];
      cancel.onclick = () => { row.replaceChildren(...content); trigger.focus(); };
      editor.onkeydown = event => { if (event.key === 'Escape') cancel.click(); };
      editor.onsubmit = event => {
        event.preventDefault();
        const name = input.value.trim();
        if (!name || snapshots.some(item => item !== entry && item.name === name)) {
          setStatus('Choose a unique preset name.');
          input.focus();
          return;
        }
        entry.name = name;
        renderSnapshots();
        setStatus(writeStored() ? 'Renamed “' + name + '” in this browser.' : 'Renamed for this session.');
        nameInput.focus();
      };
      editor.append(input, confirm, cancel);
      row.replaceChildren(editor);
      input.select();
    }

    function saveSnapshot() {
      var name = String(nameInput.value || '').trim().slice(0, 80);
      if (!name) {
        setStatus(presetsOnly ? 'Enter a preset name first.' : 'Enter a snapshot name first.');
        nameInput.focus();
        return;
      }

      var current = snapshotObject(read);
      if (!validSnapshot(current)) {
        setStatus('That snapshot did not pass validation.');
        return;
      }

      var existing = null;
      for (var index = 0; index < snapshots.length; index += 1) {
        if (snapshots[index].name === name) {
          existing = snapshots[index];
          break;
        }
      }
      if (existing) {
        existing.snapshot = copy(current);
      } else {
        snapshots.push({ id: 'snapshot-' + nextSnapshotId++, name: name, snapshot: copy(current) });
      }
      renderSnapshots();
      var persisted = storageEnabled ? writeStored() : true;
      nameInput.value = '';
      var message = existing ? 'Updated “' + name + '”.' : 'Saved “' + name + '”.';
      message += storageEnabled && persisted ? ' Saved in this browser.' : ' Kept for this session.';
      setStatus(message);
    }

    function recallSnapshot(id) {
      var found = findSnapshot(id);
      if (!found) return;
      if (storageEnabled && !validSnapshot(found.entry.snapshot)) {
        setStatus('That snapshot is no longer valid.');
        return;
      }
      applySnapshot(found.entry.snapshot, 'Recalled “' + found.entry.name + '” to draft.');
    }

    function removeSnapshot(id) {
      var found = findSnapshot(id);
      if (!found) return;
      var name = found.entry.name;
      snapshots.splice(found.index, 1);
      renderSnapshots();
      var persisted = storageEnabled ? writeStored() : true;
      var message = 'Removed “' + name + '”.';
      if (storageEnabled && !persisted) message += ' Browser storage was unchanged.';
      setStatus(message);
    }

    function onChange(event) {
      var control = closestWithin(event.target, '.dl-var__select', panel);
      if (!control) return;
      var index = Number(control.getAttribute('data-index'));
      if (!state[index]) return;
      state[index].selected = !!control.checked;
      updateFieldState(index);
      setStatus(state[index].selected ? 'Selected ' + fields[index].label + '.' : 'Unselected ' + fields[index].label + '.');
    }

    function onClick(event) {
      var action = closestWithin(event.target, '[data-action]', panel);
      if (action) {
        groupEdit(action.getAttribute('data-action'));
        return;
      }

      var lock = closestWithin(event.target, '.dl-var__lock', panel);
      if (lock) {
        var lockIndex = Number(lock.getAttribute('data-index'));
        if (!state[lockIndex]) return;
        state[lockIndex].locked = !state[lockIndex].locked;
        updateFieldState(lockIndex);
        setStatus((state[lockIndex].locked ? 'Locked ' : 'Unlocked ') + fields[lockIndex].label + ' for group actions.');
        return;
      }

      var recall = closestWithin(event.target, '.dl-var__recall', panel);
      if (recall) {
        recallSnapshot(recall.getAttribute('data-id'));
        return;
      }

      var remove = closestWithin(event.target, '.dl-var__remove', panel);
      if (remove) removeSnapshot(remove.getAttribute('data-id'));
    }

    function onSubmit(event) {
      event.preventDefault();
      saveSnapshot();
    }

    panel.addEventListener('change', onChange);
    panel.addEventListener('click', onClick);
    form.addEventListener('submit', onSubmit);
    fields.forEach(function (field, index) { updateFieldState(index); });
    renderValues(snapshotObject(read));
    renderSnapshots();
    if (storageBroken) setStatus('Browser storage is unavailable or incompatible. Changes stay in this session.');

    return {
      refresh: function () {
        if (!destroyed) renderValues(snapshotObject(read));
      },
      destroy: function () {
        if (destroyed) return;
        destroyed = true;
        panel.removeEventListener('change', onChange);
        panel.removeEventListener('click', onClick);
        form.removeEventListener('submit', onSubmit);
        if (panel.parentNode) panel.parentNode.removeChild(panel);
      }
    };
  };
}(typeof window !== 'undefined' ? window : this));
