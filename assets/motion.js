(() => {
  'use strict';
  const lab = window.DesignLab ??= {};

  function fitsStep(value, step) {
    const steps = value / step;
    return Math.abs(steps - Math.round(steps)) <= 1e-7;
  }

  // Keep playback out of the draft. The host renders both replay and real interactions.
  lab.motionControls = function motionControls(host, {values, baseline = values, onChange, onReplay, onReplayOriginal}) {
    const root = document.createElement('div');
    root.className = 'dl-motion';
    const directions = ['enter', 'exit'].filter(key => Object.hasOwn(values, key));
    if (!directions.length) throw new Error('Provide enter or exit motion settings.');
    const panels = directions.map(direction => {
      const title = direction === 'enter' ? 'Enter' : 'Exit';
      const original = {start: 0, ...baseline[direction]};
      const current = {start: original.start, ...values[direction]};
      if (!original.easing || !current.easing) throw new Error('Provide the ' + direction + ' easing.');
      const fields = [
        {key: 'duration', label: 'Duration', type: 'range', min: 0, max: 1500, nudge: 10, unit: 'ms'},
        {key: 'start', label: 'Start time', type: 'range', min: 0, max: 2000, nudge: 10, unit: 'ms'},
        {key: 'stagger', label: 'Stagger', type: 'range', min: 0, max: 250, nudge: 5, unit: 'ms'},
        {key: 'blur', label: 'Blur', type: 'range', min: 0, max: 24, step: .1, nudge: .5, unit: 'px'},
        {key: 'easing', label: 'Easing', type: 'select', options: [...new Set([
          'ease-out', 'ease-in', 'ease-in-out', 'ease', 'linear', original.easing, current.easing
        ])]}
      ].filter(({key}) => !['stagger', 'blur'].includes(key) || Object.hasOwn(original, key));
      // Never clamp a real project value to the example's bounds or precision.
      for (const field of fields) {
        if (field.type !== 'range') continue;
        const pair = [original[field.key], current[field.key]];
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
        button.setAttribute('aria-label', name + ' ' + direction);
        button.onclick = run;
        bar.append(button);
        return button;
      }

      let pending = false;
      function replay() {
        pending = false;
        onReplay(direction);
      }
      const reset = action('Reset', () => {
        play.focus({preventScroll: true});
        panel.set(original);
        change({...original});
        replay();
      });
      if (onReplayOriginal) {
        const compare = action('Original', () => onReplayOriginal(direction, {...original}));
        compare.title = 'Replay the original ' + direction + ' motion without changing the draft';
      }
      const play = action('Replay', replay);
      function mark(next) {
        reset.disabled = fields.every(({key}) => next[key] === original[key]);
      }
      function change(next) {
        mark(next);
        pending = true;
        onChange(direction, next);
      }
      const panel = lab.controls(root, {title, fields, values: current, onChange: change});
      panel.body.prepend(bar);
      mark(current);

      // A drag or held arrow updates values live. Play once when the edit finishes.
      function commit() {
        if (pending) replay();
      }
      panel.body.addEventListener('change', commit);
      panel.body.addEventListener('focusout', commit);
      panel.body.addEventListener('keyup', event => {
        if (/^(Arrow|Home|End|Page)/.test(event.key)) commit();
      });
      return panel;
    });
    host.append(root);
    return {
      destroy() {
        for (const panel of panels) panel.destroy();
        root.remove();
      }
    };
  };
})();
