(() => {
  'use strict';

  const lab = window.DesignLab ??= {};
  const EVIDENCE = new Set(['observed', 'source-confirmed', 'expected', 'unverified']);
  const MAX_COMMENT = 2400;
  const MAX_TEXT = 180;
  const MAX_LIST = 80;
  let instanceCounter = 0;

  const text = (value, fallback = '', limit = MAX_TEXT) => {
    if (value == null) return fallback;
    const clean = String(value)
      .replace(/\r\n?/g, '\n')
      .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '')
      .trim();
    return clean.slice(0, limit);
  };

  const id = (value, fallback = '') => text(value, fallback, 120).replace(/\s+/g, '-');

  const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));

  const finite = value => typeof value === 'number' && Number.isFinite(value);

  const number = value => finite(value) ? value : null;

  const safeValue = (value, depth = 0, seen = new Set()) => {
    if (value == null || typeof value === 'boolean') return value;
    if (typeof value === 'string') return text(value, '', 500);
    if (typeof value === 'number') return Number.isFinite(value) ? value : String(value);
    if (typeof value !== 'object') return text(value, '', 120);
    if (depth >= 3) return '[depth limit]';
    if (seen.has(value)) return '[circular value]';
    seen.add(value);
    if (Array.isArray(value)) {
      const result = value.slice(0, 20).map(entry => safeValue(entry, depth + 1, seen));
      if (value.length > 20) result.push('[more values]');
      seen.delete(value);
      return result;
    }
    const result = Object.create(null);
    for (const key of Object.keys(value).slice(0, 32)) {
      result[text(key, 'field', 80)] = safeValue(value[key], depth + 1, seen);
    }
    if (Object.keys(value).length > 32) result.more = '[more fields]';
    seen.delete(value);
    return result;
  };

  const displayValue = value => {
    if (value == null || value === '') return '';
    if (typeof value === 'string') return text(value, '', 500);
    try {
      return JSON.stringify(safeValue(value), null, 2);
    } catch {
      return '[unavailable]';
    }
  };

  const node = (documentRef, tag, className, value) => {
    const element = documentRef.createElement(tag);
    if (className) element.className = className;
    if (value != null) element.textContent = value;
    return element;
  };

  const bounds = value => {
    if (!value || typeof value !== 'object') return null;
    const width = number(value.width);
    const height = number(value.height);
    return width > 0 && height > 0 ? {width, height} : null;
  };

  const normalizeLocation = (location, fallbackBounds) => {
    if (location == null) return null;
    const source = Array.isArray(location)
      ? {x: location[0], y: location[1]}
      : (typeof location === 'object' ? location : null);
    if (!source) throw new TypeError('Location must contain x and y values.');

    let x = number(source.x ?? source.left ?? source.normalizedX);
    let y = number(source.y ?? source.top ?? source.normalizedY);
    const units = source.units ?? source.unit ?? 'normalized';
    if (units === 'px' || units === 'pixel' || units === 'pixels') {
      const size = bounds(source.bounds) || bounds(fallbackBounds) || bounds(source);
      if (!size) throw new RangeError('Pixel locations need explicit width and height.');
      x = x == null ? null : x / size.width;
      y = y == null ? null : y / size.height;
    }
    if (x == null || y == null) throw new TypeError('Location must contain finite x and y values.');
    if (!finite(x) || !finite(y)) throw new TypeError('Location must contain finite x and y values.');
    return Object.freeze({
      x: Number(clamp(x).toFixed(6)),
      y: Number(clamp(y).toFixed(6)),
      units: 'normalized'
    });
  };

  const normalizeContext = (raw, supportedThemes) => {
    const value = raw && typeof raw === 'object' ? raw : {};
    const context = {};
    for (const key of ['revision', 'device', 'locale', 'fixtures']) {
      if (value[key] != null && value[key] !== '') {
        context[key] = key === 'fixtures' && Array.isArray(value[key])
          ? value[key].slice(0, MAX_LIST).map(entry => text(entry, '', 120)).filter(Boolean)
          : text(value[key], '', key === 'revision' ? 120 : MAX_TEXT);
      }
    }
    if (value.viewport && typeof value.viewport === 'object') {
      const viewport = {};
      for (const key of ['width', 'height', 'dpr']) {
        if (finite(value.viewport[key])) viewport[key] = value.viewport[key];
      }
      if (Object.keys(viewport).length) context.viewport = viewport;
    } else if (value.viewport != null) {
      context.viewport = text(value.viewport, '', MAX_TEXT);
    }
    const theme = text(value.theme, '', MAX_TEXT);
    if (theme && supportedThemes.has(theme)) {
      context.theme = theme;
    }
    return Object.freeze(context);
  };

  const normalizeItems = value => {
    const items = [];
    const seen = new Set();
    for (const candidate of Array.isArray(value) ? value.slice(0, MAX_LIST) : []) {
      if (!candidate || typeof candidate !== 'object') continue;
      const itemId = id(candidate.id);
      if (!itemId || seen.has(itemId)) continue;
      seen.add(itemId);
      items.push(Object.freeze({
        id: itemId,
        label: text(candidate.label, itemId, MAX_TEXT),
        target: candidate.target,
        bounds: bounds(candidate.bounds)
      }));
    }
    return Object.freeze(items);
  };

  const copyComment = comment => structuredClone(comment);

  lab.feedback = function feedback(host, options = {}) {
    if (!host || typeof host.append !== 'function' || !host.ownerDocument) {
      throw new TypeError('Give feedback a document element to mount into.');
    }
    if (host.querySelector?.('[data-design-lab-feedback]')) {
      throw new Error('This host already has a feedback panel.');
    }

    const documentRef = host.ownerDocument;
    const settings = options && typeof options === 'object' ? options : {};
    const items = normalizeItems(settings.items);
    const itemById = new Map(items.map(item => [item.id, item]));
    const supportedThemes = new Set(
      (Array.isArray(settings.supportedThemes) && settings.supportedThemes.length
        ? settings.supportedThemes
        : [])
        .map(theme => text(theme, '', MAX_TEXT))
        .filter(Boolean)
    );
    const context = normalizeContext(settings.context, supportedThemes);
    const title = text(settings.title, 'Feedback', 100);
    const preview = settings.preview && settings.preview.ownerDocument === documentRef
      && typeof settings.preview.addEventListener === 'function'
      ? settings.preview
      : null;
    const root = node(documentRef, 'section', 'dl-feedback');
    const instanceId = `dl-feedback-${++instanceCounter}`;
    const titleId = `${instanceId}-title`;
    root.dataset.designLabFeedback = 'true';
    root.id = instanceId;
    root.setAttribute('aria-labelledby', titleId);

    const heading = node(documentRef, 'h2', 'dl-feedback__title', title);
    heading.id = titleId;
    const header = node(documentRef, 'header', 'dl-feedback__header');
    const headerCopy = node(documentRef, 'div', 'dl-feedback__header-copy');
    headerCopy.append(heading);
    const summary = node(documentRef, 'p', 'dl-feedback__summary', 'No notes yet');
    headerCopy.append(summary);
    const headerActions = node(documentRef, 'div', 'dl-feedback__header-actions');
    const pinModeButton = node(documentRef, 'button', 'dl-feedback__button dl-feedback__button--small', 'Pin on preview');
    pinModeButton.type = 'button';
    pinModeButton.hidden = !preview;
    pinModeButton.setAttribute('aria-pressed', 'false');
    headerActions.append(pinModeButton);
    header.append(headerCopy, headerActions);
    root.append(header);

    const status = node(documentRef, 'p', 'dl-feedback__status');
    status.setAttribute('role', 'status');
    status.setAttribute('aria-live', 'polite');

    const form = node(documentRef, 'form', 'dl-feedback__form');
    const commentLabel = node(documentRef, 'label', 'dl-feedback__field');
    commentLabel.append(node(documentRef, 'span', '', 'Comment'));
    const commentInput = node(documentRef, 'textarea', 'dl-feedback__comment');
    commentInput.rows = 3;
    commentInput.maxLength = MAX_COMMENT;
    commentInput.required = true;
    commentInput.placeholder = 'Describe what should change or stay';
    commentInput.setAttribute('aria-label', 'Comment');
    commentLabel.append(commentInput);
    form.append(commentLabel);

    const choices = node(documentRef, 'div', 'dl-feedback__choices');
    const itemLabel = node(documentRef, 'label', 'dl-feedback__field');
    itemLabel.append(node(documentRef, 'span', '', 'Item'));
    const itemInput = node(documentRef, 'select', 'dl-feedback__input');
    itemInput.setAttribute('aria-label', 'Stable item');
    if (items.length !== 1) itemInput.append(new Option('Choose an item', ''));
    for (const item of items) itemInput.append(new Option(item.label, item.id));
    itemLabel.append(itemInput);
    if (items.length) choices.append(itemLabel);

    const elementLabel = node(documentRef, 'label', 'dl-feedback__field');
    elementLabel.append(node(documentRef, 'span', '', 'Element ID'));
    const elementInput = node(documentRef, 'input', 'dl-feedback__input');
    elementInput.type = 'text';
    elementInput.maxLength = 120;
    elementInput.autocomplete = 'off';
    elementInput.setAttribute('aria-label', 'Stable element ID');
    elementLabel.append(elementInput);
    choices.append(elementLabel);

    const evidenceLabel = node(documentRef, 'label', 'dl-feedback__field');
    evidenceLabel.append(node(documentRef, 'span', '', 'Evidence'));
    const evidenceInput = node(documentRef, 'select', 'dl-feedback__input');
    evidenceInput.setAttribute('aria-label', 'Evidence status');
    for (const value of EVIDENCE) evidenceInput.append(new Option(value, value));
    evidenceInput.value = 'unverified';
    evidenceLabel.append(evidenceInput);
    choices.append(evidenceLabel);

    const xLabel = node(documentRef, 'label', 'dl-feedback__field dl-feedback__coordinate');
    xLabel.append(node(documentRef, 'span', '', 'X position'));
    const xInput = node(documentRef, 'input', 'dl-feedback__input');
    xInput.type = 'number';
    xInput.min = '0';
    xInput.max = '1';
    xInput.step = '0.001';
    xInput.placeholder = '0 to 1';
    xInput.inputMode = 'decimal';
    xInput.setAttribute('aria-label', 'Normalized X position');
    xLabel.append(xInput);
    choices.append(xLabel);

    const yLabel = node(documentRef, 'label', 'dl-feedback__field dl-feedback__coordinate');
    yLabel.append(node(documentRef, 'span', '', 'Y position'));
    const yInput = node(documentRef, 'input', 'dl-feedback__input');
    yInput.type = 'number';
    yInput.min = '0';
    yInput.max = '1';
    yInput.step = '0.001';
    yInput.placeholder = '0 to 1';
    yInput.inputMode = 'decimal';
    yInput.setAttribute('aria-label', 'Normalized Y position');
    yLabel.append(yInput);
    choices.append(yLabel);
    form.append(choices);

    const submit = node(documentRef, 'button', 'dl-feedback__button dl-feedback__button--primary', 'Pin comment');
    submit.type = 'submit';
    form.append(submit);
    root.append(form);

    // Mount on each declared wrapper so zoom and responsive reflow move its pins with it.
    const overlays = new Map();
    if (preview) {
      if (preview.contains(host)) throw new TypeError('Mount the notes panel outside the preview.');
      const targets = new Set();
      for (const item of items) {
        const target = item.target ?? (items.length === 1 ? preview : null);
        if (!target || !preview.contains(target) || targets.has(target)) {
          throw new TypeError('Supply one distinct preview wrapper per item.');
        }
        targets.add(target);
        const layer = node(documentRef, 'div', 'dl-feedback__preview-overlay');
        layer.dataset.designLabFeedbackOverlay = instanceId;
        layer.setAttribute('aria-label', 'Feedback pins on ' + item.label);
        overlays.set(item.id, { target, layer });
      }
      if (!overlays.size) throw new TypeError('Declare the items shown in the preview.');
      for (const { target, layer } of overlays.values()) target.append(layer);
    }

    const list = node(documentRef, 'ol', 'dl-feedback__list');
    list.setAttribute('aria-label', 'Feedback notes');
    root.append(list);

    const handoff = node(documentRef, 'details', 'dl-feedback__handoff');
    const handoffSummary = node(documentRef, 'summary', '', 'Copy handoff');
    const handoffNote = node(documentRef, 'p', 'dl-feedback__handoff-note', 'Copy creates plain text from the notes and context supplied to this panel.');
    const handoffText = node(documentRef, 'textarea', 'dl-feedback__handoff-text');
    handoffText.readOnly = true;
    handoffText.rows = 9;
    handoffText.setAttribute('aria-label', 'Plain text handoff');
    const handoffActions = node(documentRef, 'div', 'dl-feedback__handoff-actions');
    const copyButton = node(documentRef, 'button', 'dl-feedback__button', 'Copy handoff');
    copyButton.type = 'button';
    const selectButton = node(documentRef, 'button', 'dl-feedback__button', 'Select text');
    selectButton.type = 'button';
    handoffActions.append(copyButton, selectButton);
    handoff.append(handoffSummary, handoffNote, handoffText, handoffActions);
    root.append(handoff, status);

    const state = {
      comments: [],
      next: 1,
      selected: null,
      disposed: false,
      pinMode: false
    };

    const itemLabelFor = itemId => itemById.get(itemId)?.label || itemId || 'Unassigned';
    const contextLine = (label, value) => {
      const shown = displayValue(value);
      return shown ? `${label} — ${shown.replace(/\n/g, ' ')}` : '';
    };

    const formatHandoff = () => {
      const lines = [title];
      const contextLines = [
        contextLine('Revision', context.revision),
        contextLine('Device', context.device),
        contextLine('Viewport', context.viewport),
        contextLine('Theme', context.theme),
        contextLine('Locale', context.locale),
        contextLine('Fixtures', context.fixtures)
      ].filter(Boolean);
      if (contextLines.length) lines.push('', 'Context', ...contextLines);
      lines.push('', 'Notes');
      if (!state.comments.length) {
        lines.push('No notes have been added.');
      } else {
        state.comments.forEach((comment, index) => {
          lines.push('', `${index + 1}. ${comment.status === 'resolved' ? 'Resolved' : 'Open'} — ${comment.comment}`);
          lines.push(`Item — ${itemLabelFor(comment.itemId)}`);
          if (comment.itemId) lines.push(`Item ID — ${comment.itemId}`);
          if (comment.elementId) lines.push(`Element ID — ${comment.elementId}`);
          if (comment.location) {
            lines.push(`Location — ${(comment.location.x * 100).toFixed(1)} percent across and ${(comment.location.y * 100).toFixed(1)} percent down`);
          }
          if (comment.revision) lines.push(`Revision — ${comment.revision}`);
          if (comment.evidence?.status) lines.push(`Evidence — ${comment.evidence.status}`);
          if (comment.evidence?.note) lines.push(`Evidence note — ${comment.evidence.note}`);
          const stateText = displayValue(comment.state);
          const settingsText = displayValue(comment.settings);
          if (stateText) lines.push(`State — ${stateText.replace(/\n/g, ' ')}`);
          if (settingsText) lines.push(`Settings — ${settingsText.replace(/\n/g, ' ')}`);
        });
      }
      lines.push('', 'Evidence limits', 'A screenshot or map shows a state but does not prove behavior.', 'Keep matched captures, replay steps, coverage and fixture notes with the handoff.');
      return lines.join('\n');
    };

    const snapshot = comment => comment ? copyComment(comment) : null;
    const listSnapshot = () => state.comments.map(copyComment);

    const announce = message => {
      status.textContent = message;
    };

    const change = (type, comment = null) => {
      if (typeof settings.onChange !== 'function') return;
      try {
        settings.onChange({type, comment: snapshot(comment), comments: listSnapshot()});
      } catch {
        announce('The change was kept here but the supplied callback failed.');
      }
    };

    const evidenceFrom = input => {
      const supplied = input.evidence && typeof input.evidence === 'object' ? input.evidence : {};
      const statusValue = supplied.status || input.evidenceStatus || 'unverified';
      const evidenceStatus = EVIDENCE.has(statusValue) ? statusValue : 'unverified';
      const evidence = {status: evidenceStatus};
      if (supplied.note != null || input.evidenceNote != null) {
        evidence.note = text(supplied.note ?? input.evidenceNote, '', 500);
      }
      return Object.freeze(evidence);
    };

    const createComment = (input, existingId) => {
      if (!input || typeof input !== 'object') throw new TypeError('A feedback note needs an object.');
      const comment = text(input.comment ?? input.text, '', MAX_COMMENT);
      if (!comment) throw new TypeError('A feedback note needs comment text.');
      const itemId = id(input.itemId);
      if (itemId && !itemById.has(itemId)) throw new RangeError(`Unknown item ID ${itemId}.`);
      const item = itemById.get(itemId);
      const itemBounds = item?.bounds;
      const location = normalizeLocation(input.location, itemBounds);
      const elementId = id(input.elementId);
      if (!itemId && !elementId) throw new TypeError('Choose an item or enter a stable element ID.');
      if (location && preview && !itemId) throw new TypeError('Choose the item for these coordinates.');
      const revision = text(input.revision ?? context.revision, '', 120);
      const created = {
        id: existingId || id(input.id) || `feedback-${state.next++}`,
        itemId,
        elementId,
        location,
        comment,
        state: input.state == null ? undefined : safeValue(input.state),
        settings: input.settings == null ? undefined : safeValue(input.settings),
        revision,
        evidence: evidenceFrom(input),
        status: input.status === 'resolved' ? 'resolved' : 'open'
      };
      if (!existingId && state.comments.some(existing => existing.id === created.id)) {
        if (input.id) throw new Error('Each note needs its own ID.');
        while (state.comments.some(existing => existing.id === created.id)) created.id = `feedback-${state.next++}`;
      }
      return Object.freeze(created);
    };

    const render = () => {
      if (state.disposed) return;
      summary.textContent = state.comments.length
        ? `${state.comments.length} note${state.comments.length === 1 ? '' : 's'} · ${state.comments.filter(comment => comment.status === 'open').length} open`
        : 'No notes yet';
      handoffText.value = formatHandoff();
      for (const { layer } of overlays.values()) {
        layer.replaceChildren();
        layer.classList.toggle('is-pinning', state.pinMode);
      }
      state.comments.forEach((comment, index) => {
        const overlay = overlays.get(comment.itemId);
        if (!overlay || !comment.location) return;
        const pin = node(documentRef, 'button', 'dl-feedback__pin dl-feedback__preview-pin', String(index + 1));
        pin.type = 'button';
        pin.style.left = `${comment.location.x * 100}%`;
        pin.style.top = `${comment.location.y * 100}%`;
        pin.dataset.commentId = comment.id;
        pin.dataset.itemId = comment.itemId;
        pin.dataset.elementId = comment.elementId;
        const label = [itemLabelFor(comment.itemId), comment.elementId].filter(Boolean).join(' ');
        pin.setAttribute('aria-label', `Open feedback note ${index + 1} for ${label}`);
        pin.title = `${index + 1} ${label}`;
        if (comment.status === 'resolved') pin.classList.add('is-resolved');
        overlay.layer.append(pin);
      });
      list.replaceChildren();
      if (!state.comments.length) {
        const empty = node(documentRef, 'li', 'dl-feedback__list-empty', 'Notes stay local until you copy a handoff.');
        list.append(empty);
      }
      state.comments.forEach((comment, index) => {
        const row = node(documentRef, 'li', 'dl-feedback__note');
        row.id = `${instanceId}-note-${comment.id}`;
        if (state.selected === comment.id) row.classList.add('is-selected');
        const noteHeader = node(documentRef, 'div', 'dl-feedback__note-header');
        const noteTitle = node(documentRef, 'strong', '', `${index + 1}. ${itemLabelFor(comment.itemId)}`);
        const noteState = node(documentRef, 'span', `dl-feedback__badge dl-feedback__badge--${comment.status}`, comment.status);
        noteHeader.append(noteTitle, noteState);
        const body = node(documentRef, 'p', 'dl-feedback__note-copy', comment.comment);
        const meta = node(documentRef, 'p', 'dl-feedback__meta');
        const metaParts = [`Evidence ${comment.evidence.status}`];
        if (comment.elementId) metaParts.push(`Element ${comment.elementId}`);
        if (comment.location) metaParts.push(`Position ${(comment.location.x * 100).toFixed(1)} percent across and ${(comment.location.y * 100).toFixed(1)} percent down`);
        if (comment.revision) metaParts.push(`Revision ${comment.revision}`);
        meta.textContent = metaParts.join(' · ');
        const detailParts = [];
        if (comment.evidence.note) detailParts.push(['Evidence note', comment.evidence.note]);
        if (comment.state !== undefined) detailParts.push(['State', displayValue(comment.state)]);
        if (comment.settings !== undefined) detailParts.push(['Settings', displayValue(comment.settings)]);
        if (detailParts.length) {
          const details = node(documentRef, 'details', 'dl-feedback__note-details');
          details.append(node(documentRef, 'summary', '', 'Supplied context'));
          for (const [label, value] of detailParts) {
            const detail = node(documentRef, 'p', 'dl-feedback__detail');
            detail.append(node(documentRef, 'strong', '', label), node(documentRef, 'span', '', value));
            details.append(detail);
          }
          row.append(noteHeader, body, meta, details);
        } else {
          row.append(noteHeader, body, meta);
        }
        const actions = node(documentRef, 'div', 'dl-feedback__note-actions');
        const toggle = node(documentRef, 'button', 'dl-feedback__button dl-feedback__button--small', comment.status === 'resolved' ? 'Reopen' : 'Resolve');
        toggle.type = 'button';
        toggle.dataset.action = comment.status === 'resolved' ? 'reopen' : 'resolve';
        toggle.dataset.commentId = comment.id;
        const remove = node(documentRef, 'button', 'dl-feedback__button dl-feedback__button--small dl-feedback__button--quiet', 'Remove');
        remove.type = 'button';
        remove.dataset.action = 'remove';
        remove.dataset.commentId = comment.id;
        actions.append(toggle, remove);
        row.append(actions);
        list.append(row);
      });
    };

    const find = commentId => state.comments.find(comment => comment.id === commentId) || null;

    const add = input => {
      if (state.disposed) throw new Error('This feedback panel has been destroyed.');
      if (state.comments.length >= MAX_LIST) throw new RangeError('This feedback panel has reached its note limit.');
      const comment = createComment(input);
      state.comments.push(comment);
      state.selected = comment.id;
      render();
      change('add', comment);
      return snapshot(comment);
    };

    const update = (commentId, patch = {}) => {
      if (state.disposed) throw new Error('This feedback panel has been destroyed.');
      const current = find(commentId);
      if (!current) return null;
      const nextInput = {...current, ...patch};
      if (patch.evidenceStatus || patch.evidence) nextInput.evidence = patch.evidence || {status: patch.evidenceStatus};
      const replacement = createComment(nextInput,current.id);
      const index = state.comments.indexOf(current);
      state.comments[index] = replacement;
      state.selected = current.id;
      render();
      change('update', state.comments[index]);
      return snapshot(state.comments[index]);
    };

    const resolve = commentId => update(commentId, {status: 'resolved'});
    const reopen = commentId => update(commentId, {status: 'open'});

    const remove = commentId => {
      const index = state.comments.findIndex(comment => comment.id === commentId);
      if (index < 0) return false;
      const [removed] = state.comments.splice(index, 1);
      if (state.selected === commentId) state.selected = null;
      render();
      change('remove', removed);
      return true;
    };

    const clear = () => {
      const removed = state.comments.splice(0);
      state.selected = null;
      render();
      if (removed.length) change('clear', null);
      return removed.length;
    };

    const copy = async () => {
      const handoffTextValue = formatHandoff();
      handoff.open = true;
      handoffText.value = handoffTextValue;
      try {
        if (!documentRef.defaultView?.navigator?.clipboard?.writeText) throw new Error('Clipboard unavailable');
        await documentRef.defaultView.navigator.clipboard.writeText(handoffTextValue);
        announce('Handoff copied as plain text.');
        return {copied: true, manual: false, text: handoffTextValue};
      } catch {
        handoffText.hidden = false;
        handoffText.focus();
        handoffText.select();
        announce('Automatic copying is unavailable. The handoff text is selected for manual copying.');
        return {copied: false, manual: true, text: handoffTextValue};
      }
    };

    const selectHandoff = () => {
      handoff.open = true;
      handoffText.hidden = false;
      handoffText.focus();
      handoffText.select();
      announce('Handoff text selected for manual copying.');
    };

    const setPinMode = enabled => {
      if (!preview) return;
      state.pinMode = Boolean(enabled);
      pinModeButton.setAttribute('aria-pressed', String(state.pinMode));
      pinModeButton.textContent = state.pinMode ? 'Exit pin mode' : 'Pin on preview';
      render();
      announce(state.pinMode ? 'Pin mode is on. Click a visible preview area to set a position.' : 'Pin mode is off.');
    };

    function focusNote(noteId) {
      const note = documentRef.getElementById(instanceId + '-note-' + noteId);
      if (note && list.contains(note)) {
        note.scrollIntoView({block: 'nearest'});
        note.querySelector('button')?.focus({preventScroll: true});
      } else commentInput.focus();
    }

    const onPreviewClick = event => {
      const pin = event.target.closest?.('[data-comment-id]');
      if (pin && overlays.get(pin.dataset.itemId)?.layer.contains(pin)) {
        state.selected = pin.dataset.commentId;
        render();
        focusNote(state.selected);
        return;
      }
      if (!state.pinMode || !preview) return;
      if (event.target.closest?.('button, a, input, select, textarea, label, summary, [contenteditable], [role="button"]')) {
        announce('That control stays interactive. Use the position fields for a precise pin.');
        return;
      }
      const match = [...overlays].find(([, entry]) => entry.target.contains(event.target));
      if (!match) {
        announce('Choose a point inside a preview item.');
        return;
      }
      const [itemId, { layer }] = match;
      itemInput.value = itemId;
      const rect = layer.getBoundingClientRect();
      if (!rect.width || !rect.height) {
        announce('The preview has no visible size. Use the position fields instead.');
        return;
      }
      const x = clamp((event.clientX - rect.left) / rect.width);
      const y = clamp((event.clientY - rect.top) / rect.height);
      xInput.value = x.toFixed(3);
      yInput.value = y.toFixed(3);
      setPinMode(false);
      commentInput.focus();
      announce('Position set from the visible preview. Add a comment and pin it.');
    };

    const onSubmit = event => {
      event.preventDefault();
      if ((xInput.value === '') !== (yInput.value === '')) {
        announce('Enter both coordinates or leave them both blank.');
        (xInput.value ? yInput : xInput).focus();
        return;
      }
      const location = xInput.value === '' || yInput.value === ''
        ? null
        : {x: Number(xInput.value), y: Number(yInput.value)};
      try {
        add({
          comment: commentInput.value,
          itemId: itemInput.value,
          elementId: elementInput.value,
          location,
          evidenceStatus: evidenceInput.value
        });
        commentInput.value = '';
        evidenceInput.value = 'unverified';
        elementInput.value = '';
        xInput.value = '';
        yInput.value = '';
        announce('Note pinned locally.');
        commentInput.focus();
      } catch (error) {
        announce(error instanceof Error ? error.message : 'The note could not be added.');
      }
    };

    const onListClick = event => {
      const control = event.target.closest?.('[data-action]');
      if (!control || !list.contains(control)) return;
      const commentId = control.dataset.commentId;
      if (control.dataset.action === 'resolve') resolve(commentId);
      else if (control.dataset.action === 'reopen') reopen(commentId);
      else if (control.dataset.action === 'remove') remove(commentId);
      focusNote(commentId);
      announce(control.dataset.action === 'remove' ? 'Note removed locally.' : 'Note status updated locally.');
    };

    form.addEventListener('submit', onSubmit);
    list.addEventListener('click', onListClick);
    const onPinMode = () => {
      setPinMode(!state.pinMode);
      if (state.pinMode) preview.scrollIntoView({block: 'nearest'});
    };
    pinModeButton.addEventListener('click', onPinMode);
    if (preview) preview.addEventListener('click', onPreviewClick);
    const onCopy = () => { void copy(); };
    copyButton.addEventListener('click', onCopy);
    selectButton.addEventListener('click', selectHandoff);
    host.append(root);

    if (Array.isArray(settings.initial)) {
      for (const initial of settings.initial.slice(0, MAX_LIST)) {
        try { state.comments.push(createComment(initial)); } catch { /* Ignore invalid optional seed notes. */ }
      }
    }
    render();

    return Object.freeze({
      root,
      add,
      update,
      resolve,
      reopen,
      remove,
      clear,
      list: listSnapshot,
      get: commentId => snapshot(find(commentId)),
      export: formatHandoff,
      copy,
      destroy() {
        if (state.disposed) return;
        state.disposed = true;
        form.removeEventListener('submit', onSubmit);
        list.removeEventListener('click', onListClick);
        copyButton.removeEventListener('click', onCopy);
        selectButton.removeEventListener('click', selectHandoff);
        pinModeButton.removeEventListener('click', onPinMode);
        if (preview) preview.removeEventListener('click', onPreviewClick);
        for (const { layer } of overlays.values()) layer.remove();
        overlays.clear();
        state.comments.length = 0;
        root.remove();
      }
    });
  };
})();
