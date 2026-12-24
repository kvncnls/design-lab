(() => {
  'use strict';
  const lab = window.DesignLab ??= {};

  function make(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text != null) el.textContent = text;
    return el;
  }

  // Hand-authored sliders and generated panels use the same precision editing rules.
  lab.pairRange = function pairRange(slider, exact, onChange) {
    exact.min = slider.min || '0';
    exact.max = slider.max || '100';
    exact.step = slider.step || '1';
    if (!exact.inputMode && Number(exact.min) >= 0) {
      exact.inputMode = [exact.min, exact.step].every(v => Number.isInteger(Number(v))) ? 'numeric' : 'decimal';
    }

    slider.classList.add('dl-range');
    function paint() {
      const span = Number(exact.max) - Number(exact.min);
      const progress = span > 0 ? (slider.valueAsNumber - Number(exact.min)) / span : 0;
      slider.style.setProperty('--dl-progress', (progress * 100) + '%');
    }
    function set(value) {
      slider.value = value;
      paint();
      // Preserve a trailing decimal and the caret during a live edit.
      if (exact.valueAsNumber !== slider.valueAsNumber) exact.value = slider.value;
    }
    function commit() {
      const previous = slider.value;
      // A native range clamps and snaps to the closest legal step.
      if (Number.isFinite(exact.valueAsNumber)) set(exact.value);
      exact.value = slider.value;
      if (previous !== slider.value) onChange(slider.valueAsNumber);
    }
    slider.addEventListener('input', () => {
      paint();
      exact.value = slider.value;
      onChange(slider.valueAsNumber);
    });
    exact.addEventListener('input', () => {
      if (!exact.validity.valid || !Number.isFinite(exact.valueAsNumber)) return;
      set(exact.value);
      onChange(slider.valueAsNumber);
    });
    exact.addEventListener('change', commit);
    exact.addEventListener('blur', commit);
    exact.addEventListener('keydown', event => {
      if (event.key === 'Enter' && !event.isComposing) commit();
    });
    set(slider.value);
    return set;
  };

  function panelShortcut(shortcut) {
    const onLabPage = () => location.pathname.split('/').includes('lab');
    const mountedInLab = onLabPage();
    if (shortcut === undefined) shortcut = mountedInLab ? 'Shift+H' : false;
    if (shortcut === false) return null;
    const modifiers = ['Control', 'Alt', 'Shift', 'Meta'];
    const parts = typeof shortcut === 'string' ? shortcut.toLowerCase().split('+').map(part => part.trim()) : [];
    const key = parts.pop()?.toUpperCase();
    const required = parts.map(part => {
      if (part === 'ctrl') return 'Control';
      if (part === 'cmd') return 'Meta';
      return modifiers.find(name => name.toLowerCase() === part);
    });
    if (!key || !/^[A-Z0-9]$/.test(key) || required.includes(undefined) ||
        new Set(required).size !== required.length) {
      throw new Error('Use a shortcut like Shift+H or Control+Shift+K, or false to disable it.');
    }
    const code = (/^[0-9]$/.test(key) ? 'Digit' : 'Key') + key;
    return {
      label: [...required, key].join('+'),
      matches(event) {
        if (event.defaultPrevented || event.repeat || event.isComposing || event.getModifierState('AltGraph')) return false;
        if (mountedInLab && !onLabPage()) return false;
        if (modifiers.some(name => event.getModifierState(name) !== required.includes(name))) return false;
        // Option and Shift can turn a letter or digit into a symbol.
        const symbol = event.key.length === 1 && !/^[a-z0-9]$/i.test(event.key);
        if (symbol ? event.code !== code : event.key.toUpperCase() !== key) return false;
        const target = event.composedPath()[0];
        return !target.isContentEditable && !target.closest?.(
          'textarea, select, input:not([type=range],[type=checkbox],[type=radio],[type=button]), ' +
          '[role=textbox], [role=searchbox], [role=combobox], [role=spinbutton], dialog, [role=dialog]'
        );
      }
    };
  }

  function movablePanel(panel, handle, listen) {
    let drag = null, moved = false;

    function place(x, y) {
      const width = document.documentElement.clientWidth;
      const height = document.documentElement.clientHeight;
      const box = panel.getBoundingClientRect();
      const left = Math.max(12, Math.min(x, width - box.width - 12));
      const top = Math.max(16, Math.min(y, height - box.height - 16));
      panel.style.inset = `${top}px auto auto ${left}px`;
    }

    function fit() {
      if (!panel.style.inset || !panel.matches(':popover-open')) return;
      const {left, top} = panel.getBoundingClientRect();
      place(left, top);
    }

    function finish(event = {}) {
      if (!drag || (event.pointerId != null && event.pointerId !== drag.id)) return;
      const {id} = drag;
      drag = null;
      handle.classList.remove('is-dragging');
      if (handle.hasPointerCapture(id)) handle.releasePointerCapture(id);
    }

    listen(handle, 'pointerdown', event => {
      if (drag || !event.isPrimary || event.button !== 0) return;
      const {left, top} = panel.getBoundingClientRect();
      moved = false;
      drag = {id: event.pointerId, x: event.clientX, y: event.clientY, left, top};
      handle.setPointerCapture(drag.id);
      handle.classList.add('is-dragging');
    });
    listen(handle, 'pointermove', event => {
      if (event.pointerId !== drag?.id) return;
      const dx = event.clientX - drag.x, dy = event.clientY - drag.y;
      if (!moved && Math.hypot(dx, dy) < 3) return;
      moved = true;
      place(drag.left + dx, drag.top + dy);
    });
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
      listen(handle, type, finish);
    }
    listen(window, 'blur', finish);
    listen(panel, 'beforetoggle', event => {
      if (event.newState === 'closed') finish(event);
    });

    // A tap moves the panel out of the way without requiring a drag.
    listen(handle, 'click', event => {
      if (moved && event.detail) return;
      const box = panel.getBoundingClientRect();
      const width = document.documentElement.clientWidth;
      const height = document.documentElement.clientHeight;
      if (width - box.width > 100) {
        place(box.left < (width - box.width) / 2 ? width : 0, box.top);
      } else {
        place(box.left, box.top < (height - box.height) / 2 ? height : 0);
      }
    });
    listen(handle, 'keydown', event => {
      if (event.ctrlKey || event.altKey || event.metaKey || drag) return;
      const delta = event.shiftKey ? 40 : 8;
      const step = {ArrowLeft: [-delta, 0], ArrowRight: [delta, 0],
        ArrowUp: [0, -delta], ArrowDown: [0, delta]}[event.key];
      if (!step && event.key !== 'Home') return;
      event.preventDefault();
      event.stopPropagation();
      if (!step) {
        panel.style.removeProperty('inset');
        return;
      }
      const box = panel.getBoundingClientRect();
      place(box.left + step[0], box.top + step[1]);
    });

    const observer = new ResizeObserver(fit);
    observer.observe(panel);
    listen(window, 'resize', fit);
    listen(panel, 'toggle', fit);
    return () => {
      finish();
      observer.disconnect();
    };
  }

  // Visibility, size and position belong to the view, never to the draft.
  function floatingPanel(root, panel, body, title, shortcut) {
    const binding = panelShortcut(shortcut);
    const controller = new AbortController();
    const listen = (target, type, fn) => target.addEventListener(type, fn, {signal: controller.signal});
    const bar = make('div', 'dl-controls-bar');
    const trigger = make('button', 'dl-controls-button dl-button', title);
    const handle = make('button', 'dl-controls-handle dl-button dl-ghost');
    const minimize = make('button', 'dl-controls-button dl-controls-minimize dl-button dl-ghost dl-icon');
    const hide = make('button', 'dl-controls-button dl-button dl-ghost', 'Hide');
    trigger.type = handle.type = minimize.type = hide.type = 'button';
    panel.popover = 'auto';
    trigger.popoverTargetElement = hide.popoverTargetElement = panel;
    hide.popoverTargetAction = 'hide';
    hide.setAttribute('aria-label', `Hide ${title}`);
    handle.append(make('span', '', title));
    handle.setAttribute('aria-label', `Move ${title}`);
    handle.title = 'Drag to move or click to switch sides. Use arrow keys to move, Shift for larger steps, Home to reset.';
    handle.setAttribute('aria-description', handle.title);
    bar.append(handle, minimize, hide);
    panel.append(bar, body);
    root.prepend(trigger);

    function setMinimized(collapsed) {
      body.hidden = collapsed;
      minimize.setAttribute('aria-expanded', String(!collapsed));
      minimize.title = (collapsed ? 'Restore ' : 'Minimize ') + title;
      minimize.setAttribute('aria-label', minimize.title);
    }
    setMinimized(false);
    listen(minimize, 'click', () => setMinimized(!body.hidden));

    if (binding) {
      trigger.setAttribute('aria-label', title);
      trigger.title = `Toggle ${title} (${binding.label})`;
      hide.title = `Hide ${title} (${binding.label})`;
      for (const button of [trigger, hide]) {
        button.setAttribute('aria-keyshortcuts', binding.label);
        button.append(make('kbd', '', binding.label));
      }
      listen(window, 'keydown', event => {
        if (!binding.matches(event) || !trigger.getClientRects().length || trigger.closest('[inert]')) return;
        event.preventDefault();
        if (document.activeElement === document.body) trigger.focus({preventScroll: true});
        trigger.click();
        if (panel.matches(':popover-open')) handle.focus({preventScroll: true});
      });
    }

    const stopMoving = movablePanel(panel, handle, listen);
    return () => {
      stopMoving();
      controller.abort();
    };
  }

  function viewSwitch(body, board) {
    const group = make('div', 'dl-controls-view dl-segments');
    group.setAttribute('role', 'group');
    group.setAttribute('aria-label', 'Study view');
    const canvas = make('button', '', 'Canvas');
    const preview = make('button', '', 'Preview');
    canvas.type = preview.type = 'button';
    canvas.title = 'See all visible screens together';
    preview.title = 'Try the current screen at full size';
    const unsubscribe = board.onViewChange(view => {
      canvas.setAttribute('aria-pressed', String(view === 'canvas'));
      preview.setAttribute('aria-pressed', String(view === 'preview'));
    });
    canvas.onclick = () => board.back(false);
    preview.onclick = () => board.preview(preview);
    group.append(canvas, preview);
    body.prepend(group);
    return () => {
      canvas.onclick = preview.onclick = null;
      unsubscribe();
    };
  }

  // Each mount owns its DOM. The caller owns the draft and any saved settings.
  lab.controls = function controls(host, {
    fields = [], values = {}, baseline, onChange = () => {}, links = [],
    placement = 'inline', title = 'Controls', shortcut, canvas
  }) {
    if (canvas && !['onViewChange', 'back', 'preview'].every(name => typeof canvas[name] === 'function')) {
      throw new TypeError('Pass the canvas board or the journey’s viewer.board to the view switch.');
    }
    const root = make('div', 'dl-controls dl-ui');
    const panel = make('div', 'dl-controls-panel');
    panel.setAttribute('role', 'group');
    panel.setAttribute('aria-label', title);
    const floating = placement === 'floating' && 'showPopover' in panel;
    const body = floating ? make('div', 'dl-controls-body') : panel;
    root.append(panel);

    const state = Object.create(null);
    // Keep a private snapshot so editing a caller-owned baseline cannot change what reset means.
    // `setBaseline` replaces this snapshot after a successful save.
    let original = baseline && typeof baseline === 'object' ? {...baseline} : null;
    let baselineName = 'original';
    const bindings = new Map();
    const groups = new Map();
    const fieldSpecs = new Map();
    for (const field of fields) {
      const { key, label, type, unit = '', group } = field;
      if (!key || !label || bindings.has(key)) throw new Error('Give each control a unique key and a label.');
      if (!['range', 'checkbox', 'select', 'color', 'text'].includes(type)) {
        throw new Error(`Unsupported control: ${type}`);
      }
      if (group && !groups.has(group)) {
        const section = make('details');
        section.open = true;
        section.append(make('summary', '', group));
        groups.set(group, section);
        body.append(section);
      }
      const row = make('div', 'dl-controls-row');
      const caption = make('label', 'dl-controls-label');
      const input = make(type === 'select' ? 'select' : 'input');
      caption.append(make('span', '', label), input);
      row.append(caption);
      (groups.get(group) || body).append(row);
      if (type === 'select') {
        for (const name of field.options) input.append(new Option(name, name));
      } else {
        input.type = type;
      }
      if (['text', 'select', 'color'].includes(type)) input.classList.add('dl-input');
      const numeric = type === 'range';
      const toggle = type === 'checkbox';
      fieldSpecs.set(key, {type, min: field.min, max: field.max, unit});
      let nudgeSteps;
      let exact;
      if (numeric) {
        const {min, max, step = 1, nudge = step} = field;
        nudgeSteps = Math.round(nudge / step);
        if (![min, max, step, nudge].every(Number.isFinite) || min >= max || step <= 0 ||
            nudgeSteps < 1 || Math.abs(nudge / step - nudgeSteps) > 1e-7) {
          throw new RangeError(`Check bounds and nudge for ${key}`);
        }
        row.classList.add('dl-controls-numeric');
        exact = make('input');
        exact.type = 'number';
        exact.setAttribute('aria-label', `${label}, exact value${unit ? ' in ' + unit : ''}`);
        Object.assign(input, {min, max, step});
        const box = make('label', 'dl-controls-exact');
        box.append(exact);
        if (unit) box.append(make('span', '', unit));
        row.append(box);
      }

      function check(value) {
        if (numeric) {
          const {min, max, step = 1} = field;
          const steps = (value - min) / step;
          if (!Number.isFinite(value) || value < min || value > max ||
              Math.abs(steps - Math.round(steps)) > 1e-7) {
            throw new RangeError(`Choose a valid step between ${min} and ${max} for ${key}.`);
          }
        } else if (type === 'select' && !field.options.includes(value)) {
          throw new RangeError(`Unknown option for ${key}.`);
        }
      }

      let reset;
      function installReset() {
        if (reset || !original || !Object.hasOwn(original, key)) return;
        reset = make('button', 'dl-controls-reset dl-button dl-ghost dl-icon', '↺');
        reset.type = 'button';
        reset.setAttribute('aria-label', `Reset ${label}`);
        reset.title = `Reset ${label} to ${baselineName}`;
        reset.onclick = () => {
          input.focus({preventScroll: true});
          // A property reset is intentionally independent: linked fields keep
          // their edits and are not pulled along by this one-field action.
          edit(original[key], false);
        };
        row.classList.add('dl-controls-row-resettable');
        row.append(reset);
      }
      function removeReset() {
        if (!reset) return;
        reset.remove();
        reset = null;
        row.classList.remove('dl-controls-row-resettable');
      }
      if (original && Object.hasOwn(original, key)) {
        check(original[key]);
        installReset();
      }
      function updateModified() {
        if (!reset || !original || !Object.hasOwn(original, key)) {
          row.classList.remove('dl-controls-row-modified');
          for (const el of [input, exact]) {
            if (el) el.removeAttribute('aria-description');
          }
          return;
        }
        const changed = state[key] !== original[key];
        row.classList.toggle('dl-controls-row-modified', changed);
        reset.disabled = !changed;
        reset.title = `Reset ${label} to ${baselineName}`;
        for (const el of [input, exact]) {
          if (!el) continue;
          if (changed) el.setAttribute('aria-description', `Modified from ${baselineName}`);
          else el.removeAttribute('aria-description');
        }
      }

      const setRange = numeric ? lab.pairRange(input, exact, edit) : null;
      function sync(value) {
        if (numeric) {
          setRange(value);
          input.setAttribute('aria-valuetext', `${input.value} ${unit}`.trim());
        } else if (toggle) input.checked = Boolean(value);
        else input.value = value;
        state[key] = toggle ? input.checked : numeric ? input.valueAsNumber : input.value;
        updateModified();
      }
      function edit(value, linked = true) {
        if (linked) {
          applyEdit(key, value);
          return;
        }
        const last = state[key];
        sync(value);
        if (last !== state[key]) onChange({...state}, key, true);
      }

      function arrowEdit(event) {
        const vertical = ['ArrowUp', 'ArrowDown'].includes(event.key);
        const horizontal = event.currentTarget === input && ['ArrowLeft', 'ArrowRight'].includes(event.key);
        if (!numeric || (!vertical && !horizontal) || event.metaKey || event.ctrlKey) return;
        if (event.currentTarget === exact && !exact.validity.valid) return;
        // Let the browser enforce the legal steps, including fractional steps.
        event.preventDefault();
        const amount = event.altKey ? 1 : nudgeSteps * (event.shiftKey ? 10 : 1);
        if (event.key === 'ArrowUp' || event.key === 'ArrowRight') input.stepUp(amount);
        else input.stepDown(amount);
        edit(input.valueAsNumber);
      }

      if (numeric) {
        input.addEventListener('keydown', arrowEdit);
        exact.addEventListener('keydown', arrowEdit);
      } else {
        input.addEventListener('input', () => edit(toggle ? input.checked : input.value));
      }
      const initial = Object.hasOwn(values, key) ? values[key] : field.value;
      check(initial);
      sync(initial);
      bindings.set(key, {check, sync, installReset, removeReset, updateModified});
    }

    // Each opt-in pair has a single mapping in both directions. Resets bypass it.
    const pairs = new Map();
    for (const {keys, mode = 'same', ratio = 1, offset = 0, enabled} of links) {
      if (!Array.isArray(keys) || keys.length !== 2 || keys[0] === keys[1] ||
          keys.some(k => !bindings.has(k) || pairs.has(k))) {
        throw new Error('Each link needs two distinct, unpaired controls.');
      }
      const [a, b] = keys;
      const left = fieldSpecs.get(a), right = fieldSpecs.get(b);
      if (!['same', 'mirror', 'proportional'].includes(mode) || left.type !== right.type ||
          (mode !== 'proportional' && left.unit !== right.unit) ||
          (mode !== 'same' && left.type !== 'range') ||
          !Number.isFinite(ratio) || !ratio || !Number.isFinite(offset)) {
        throw new Error('Check the linked controls, units and mapping.');
      }
      function pair(from, target, source, dest, reverse) {
        function map(value) {
          if (mode === 'same') return value;
          if (mode === 'proportional') return reverse ? (value - offset) / ratio : value * ratio + offset;
          const progress = (value - source.min) / (source.max - source.min);
          return dest.min + (1 - progress) * (dest.max - dest.min);
        }
        pairs.set(from, {target, map, enabled});
      }
      pair(a, b, left, right, false);
      pair(b, a, right, left, true);
    }

    function applyEdit(key, value) {
      if (state[key] === value) return;
      const pair = pairs.get(key);
      if (pair && (pair.enabled?.() ?? true)) {
        const partner = bindings.get(pair.target);
        const other = pair.map(value);
        try { partner.check(other); }
        catch {
          bindings.get(key).sync(state[key]);
          return;
        }
        partner.sync(other);
      }
      bindings.get(key).sync(value);
      onChange({...state}, key);
    }

    function checkValues(next) {
      for (const [key, binding] of bindings) {
        if (Object.hasOwn(next, key)) binding.check(next[key]);
      }
    }

    const unmountPanel = floating ? floatingPanel(root, panel, body, title, shortcut) : null;
    const unmountSwitch = canvas ? viewSwitch(body, canvas) : null;
    host.append(root);
    return {
      body,
      checkValues,
      set(next) {
        checkValues(next);
        for (const [key, binding] of bindings) {
          if (Object.hasOwn(next, key)) binding.sync(next[key]);
        }
      },
      setBaseline(next, label = 'saved') {
        if (next != null && (typeof next !== 'object' || Array.isArray(next))) {
          throw new TypeError('baseline must be an object or null.');
        }
        const candidate = next == null ? null : {...next};
        if (candidate) checkValues(candidate);
        original = candidate;
        baselineName = candidate ? label : 'original';
        for (const [key, binding] of bindings) {
          if (candidate && Object.hasOwn(candidate, key)) binding.installReset();
          else binding.removeReset();
          binding.updateModified();
        }
      },
      destroy() {
        unmountSwitch?.();
        unmountPanel?.();
        root.remove();
        bindings.clear();
        groups.clear();
      }
    };
  };
})();
