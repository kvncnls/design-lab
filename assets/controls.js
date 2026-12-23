(() => {
  'use strict';
  const lab = window.DesignLab ??= {};

  // Placement belongs to this view, never to the draft or its undo history.
  function movablePanel(panel, handle) {
    const controller = new AbortController();
    const listen = (target, type, fn) => target.addEventListener(type, fn, {signal: controller.signal});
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
      controller.abort();
    };
  }

  // Each mount owns its DOM. The caller owns the draft and any saved settings.
  lab.controls = function controls(host, {
    fields, values = {}, baseline, onChange = () => {}, placement = 'inline', title = 'Controls'
  }) {
    const make = (tag, className, text) => {
      const el = document.createElement(tag);
      if (className) el.className = className;
      if (text != null) el.textContent = text;
      return el;
    };
    const root = make('div', 'dl-controls');
    const panel = make('div', 'dl-controls-panel');
    panel.setAttribute('role', 'group');
    panel.setAttribute('aria-label', title);
    let body = panel, handle;
    if (placement === 'floating' && 'showPopover' in panel) {
      panel.popover = 'auto';
      const trigger = make('button', 'dl-controls-button', title);
      const close = make('button', 'dl-controls-button', 'Close');
      const bar = make('div', 'dl-controls-bar');
      trigger.type = close.type = 'button';
      trigger.popoverTargetElement = close.popoverTargetElement = panel;
      close.popoverTargetAction = 'hide';
      handle = make('button', 'dl-controls-handle', title);
      handle.type = 'button';
      handle.setAttribute('aria-label', `Move ${title}`);
      handle.title = 'Drag to move or click to switch sides. Use arrow keys to move, Shift for larger steps, Home to reset.';
      handle.setAttribute('aria-description', handle.title);
      bar.append(handle, close);
      body = make('div', 'dl-controls-body');
      panel.append(bar, body);
      root.append(trigger);
    }
    root.append(panel);

    const state = Object.create(null);
    // Keep a private snapshot so editing a caller-owned baseline cannot change what reset means.
    const original = baseline && typeof baseline === 'object' ? {...baseline} : null;
    const bindings = new Map();
    const groups = new Map();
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
      const numeric = type === 'range';
      const toggle = type === 'checkbox';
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
        for (const el of [input, exact]) Object.assign(el, {min, max, step});
        const box = make('div', 'dl-controls-exact');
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
      if (original && Object.hasOwn(original, key)) {
        check(original[key]);
        reset = make('button', 'dl-controls-reset', '↺');
        reset.type = 'button';
        reset.setAttribute('aria-label', `Reset ${label}`);
        reset.title = `Reset ${label} to original`;
        reset.onclick = () => {
          input.focus({preventScroll: true});
          edit(original[key]);
        };
        row.classList.add('dl-controls-row-resettable');
        row.append(reset);
      }
      function updateModified() {
        if (!reset) return;
        const changed = state[key] !== original[key];
        row.classList.toggle('dl-controls-row-modified', changed);
        reset.disabled = !changed;
        for (const el of [input, exact]) {
          if (!el) continue;
          if (changed) el.setAttribute('aria-description', 'Modified from original');
          else el.removeAttribute('aria-description');
        }
      }

      function sync(value) {
        if (toggle) input.checked = Boolean(value);
        else input.value = value;
        if (numeric) {
          // Let the native range enforce its step and limits on commits.
          exact.value = input.value;
          input.setAttribute('aria-valuetext', `${input.value} ${unit}`.trim());
        }
        state[key] = toggle ? input.checked : numeric ? input.valueAsNumber : input.value;
        updateModified();
      }
      function edit(value) {
        const last = state[key];
        sync(value);
        if (last !== state[key]) onChange({...state}, key);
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

      input.addEventListener('input', () => edit(toggle ? input.checked : input.value));
      if (numeric) input.addEventListener('keydown', arrowEdit);
      if (exact) {
        // Keep intermediate decimals and negative signs intact while typing.
        exact.addEventListener('input', () => {
          if (!exact.validity.valid || !Number.isFinite(exact.valueAsNumber)) return;
          const previous = state[key];
          input.value = exact.value;
          state[key] = input.valueAsNumber;
          input.setAttribute('aria-valuetext', `${input.value} ${unit}`.trim());
          updateModified();
          if (previous !== state[key]) onChange({...state}, key);
        });
        exact.addEventListener('change', () => edit(Number.isFinite(exact.valueAsNumber) ? exact.value : state[key]));
        exact.addEventListener('blur', () => sync(state[key]));
        exact.addEventListener('keydown', arrowEdit);
      }
      const initial = Object.hasOwn(values, key) ? values[key] : field.value;
      check(initial);
      sync(initial);
      bindings.set(key, {check, sync});
    }
    host.append(root);
    const stopMoving = handle && movablePanel(panel, handle);
    return {
      set(next) {
        // Validate every field first so a bad preset cannot partially update the view.
        const keys = Object.keys(next).filter(key => bindings.has(key));
        for (const key of keys) bindings.get(key).check(next[key]);
        for (const key of keys) bindings.get(key).sync(next[key]);
      },
      destroy() {
        stopMoving?.();
        root.remove();
        bindings.clear();
        groups.clear();
      }
    };
  };
})();
