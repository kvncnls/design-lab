(() => {
  'use strict';
  const lab = window.DesignLab ??= {};

  function fitsStep(value, step) {
    const steps = value / step;
    return Math.abs(steps - Math.round(steps)) <= 1e-7;
  }

  function copySettings(value) {
    return value && typeof value === 'object' && !Array.isArray(value) ? {...value} : {};
  }

  // Keep playback out of the draft. The host renders both replay and real interactions.
  lab.motionControls = function motionControls(host, {
    values, baseline = values, onChange = () => {}, onReplay = () => {}, onReplayOriginal
  }) {
    if (!values || typeof values !== 'object' || Array.isArray(values)) {
      throw new TypeError('Provide motion values as an object.');
    }
    const root = document.createElement('div');
    root.className = 'dl-motion';
    const directions = ['enter', 'exit'].filter(key => Object.hasOwn(values, key));
    if (!directions.length) throw new Error('Provide enter or exit motion settings.');

    // `initial` never changes: Original always means the settings at mount.
    // `saved` changes only through setBaseline and is what Reset restores.
    const initial = Object.create(null);
    const saved = Object.create(null);
    const current = Object.create(null);
    const entries = new Map();

    for (const direction of directions) {
      const draft = copySettings(values[direction]);
      const savedInput = baseline && typeof baseline === 'object' && !Array.isArray(baseline) &&
        baseline[direction] && typeof baseline[direction] === 'object' ?
        copySettings(baseline[direction]) : {...draft};
      const original = Object.freeze({start: 0, ...savedInput});
      const currentDirection = {...original, ...draft};
      if (!original.easing || !currentDirection.easing) throw new Error('Provide the ' + direction + ' easing.');
      initial[direction] = original;
      saved[direction] = {...original};
      current[direction] = currentDirection;

      const title = direction === 'enter' ? 'Enter' : 'Exit';
      const fields = [
        {key: 'duration', label: 'Duration', type: 'range', min: 0, max: 1500, nudge: 10, unit: 'ms'},
        {key: 'start', label: 'Start time', type: 'range', min: 0, max: 2000, nudge: 10, unit: 'ms'},
        {key: 'stagger', label: 'Stagger', type: 'range', min: 0, max: 250, nudge: 5, unit: 'ms'},
        {key: 'blur', label: 'Blur', type: 'range', min: 0, max: 24, step: .1, nudge: .5, unit: 'px'},
        {key: 'easing', label: 'Easing', type: 'select', options: [...new Set([
          'ease-out', 'ease-in', 'ease-in-out', 'ease', 'linear', original.easing, currentDirection.easing
        ])]}
      ].filter(({key}) => !['stagger', 'blur'].includes(key) || Object.hasOwn(original, key));
      // Never clamp a real project value to the example's bounds or precision.
      for (const field of fields) {
        if (field.type !== 'range') continue;
        const pair = [original[field.key], currentDirection[field.key]];
        field.max = Math.max(field.max, ...pair);
        field.step ??= 1;
        while (field.step > .001 && pair.some(value => !fitsStep(value, field.step))) {
          field.step /= 10;
        }
      }

      const bar = document.createElement('div');
      bar.className = 'dl-motion-bar';
      const label = document.createElement('strong');
      label.textContent = title;
      bar.append(label);
      function action(name, run) {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = name;
        button.className = name === 'Replay' ? 'dl-button' : 'dl-button dl-ghost';
        button.setAttribute('aria-label', name + ' ' + direction);
        button.onclick = run;
        bar.append(button);
        return button;
      }

      let pending = false;
      let pendingOrigin = null;
      let panel;
      function replay(origin = null) {
        pending = false;
        pendingOrigin = null;
        onReplay(direction, origin);
      }
      function mark(next) {
        reset.disabled = fields.every(({key}) => next[key] === saved[direction][key]);
      }
      function change(next, key = null, isReset = false) {
        current[direction] = {...next};
        mark(next);
        pending = true;
        pendingOrigin = key;
        onChange(direction, {...next}, key, isReset);
      }

      const reset = action('Reset', () => {
        play.focus({preventScroll: true});
        panel.set(saved[direction]);
        change(saved[direction], null, true);
        replay(null);
      });
      if (onReplayOriginal) {
        const compare = action('Original', () => {
          // Return a fresh frozen snapshot so the caller cannot alter the
          // baseline used by a later comparison or reset.
          onReplayOriginal(direction, Object.freeze({...initial[direction]}));
        });
        compare.title = 'Replay the original ' + direction + ' motion without changing the draft';
      }
      const play = action('Replay', () => replay(null));

      panel = lab.controls(root, {
        title, fields, values: currentDirection, baseline: initial[direction], onChange: change
      });
      panel.body.prepend(bar);
      entries.set(direction, {panel, mark});
      mark(currentDirection);

      // A drag or held arrow updates values live. Play once when the edit finishes.
      function commit() {
        if (pending) replay(pendingOrigin);
      }
      panel.body.addEventListener('change', commit);
      panel.body.addEventListener('focusout', commit);
      panel.body.addEventListener('keyup', event => {
        if (/^(Arrow|Home|End|Page)/.test(event.key)) commit();
      });
      // The reset button edits synchronously on click and then receives focus;
      // commit here so a field reset replays exactly once even without blur.
      panel.body.addEventListener('click', event => {
        if (event.target.closest?.('.dl-controls-reset')) commit();
      });
    }

    host.append(root);

    // Validate both directions before changing either panel.
    function applyExternal(next, method) {
      const record = value => value && typeof value === 'object' && !Array.isArray(value);
      if (!record(next)) throw new TypeError('Expected motion settings.');
      const target = method === 'set' ? current : saved;
      const changes = [];
      for (const [direction, {panel}] of entries) {
        if (!Object.hasOwn(next, direction)) continue;
        if (!record(next[direction])) throw new TypeError('Expected ' + direction + ' settings.');
        const values = {...target[direction], ...next[direction]};
        panel.checkValues(values);
        changes.push({direction, panel, values});
      }
      for (const {direction, panel, values} of changes) {
        panel[method](values);
        target[direction] = values;
        entries.get(direction).mark(current[direction]);
      }
    }

    return {
      set(next) {
        applyExternal(next, 'set');
      },
      setBaseline(next) {
        applyExternal(next, 'setBaseline');
      },
      destroy() {
        for (const direction of directions) entries.get(direction).panel.destroy();
        root.remove();
        entries.clear();
      }
    };
  };
})();
