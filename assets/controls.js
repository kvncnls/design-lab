(() => {
  'use strict';
  const lab = window.DesignLab ??= {};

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
    if (placement === 'floating' && 'showPopover' in panel) {
      panel.popover = 'auto';
      const trigger = make('button', 'dl-controls-button', title);
      const close = make('button', 'dl-controls-button', 'Close');
      const bar = make('div', 'dl-controls-bar');
      trigger.type = close.type = 'button';
      trigger.popoverTargetElement = close.popoverTargetElement = panel;
      close.popoverTargetAction = 'hide';
      bar.append(make('strong', '', title), close);
      panel.append(bar);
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
        panel.append(section);
      }
      const row = make('div', 'dl-controls-row');
      const caption = make('label', 'dl-controls-label');
      const input = make(type === 'select' ? 'select' : 'input');
      caption.append(make('span', '', label), input);
      row.append(caption);
      (groups.get(group) || panel).append(row);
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
    return {
      set(next) {
        // Validate every field first so a bad preset cannot partially update the view.
        const keys = Object.keys(next).filter(key => bindings.has(key));
        for (const key of keys) bindings.get(key).check(next[key]);
        for (const key of keys) bindings.get(key).sync(next[key]);
      },
      destroy() {
        root.remove();
        bindings.clear();
        groups.clear();
      }
    };
  };
})();
