(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const palette = {
    Iris: ['#f5eeff', '#b39aff', '#7052ec', '#311aa2', '#160e65', '#877dff'],
    Mint: ['#e1fff2', '#74e9cc', '#0ead93', '#005b57', '#062e39', '#68e2df'],
    Ember: ['#fff5de', '#ffb675', '#ff673f', '#bd3316', '#72193e', '#fd937d'],
    Ink: ['#fcfeff', '#b9c7d9', '#667488', '#1d2530', '#070611', '#a3aabb']
  };
  const colors = (key, label) => ({key, label, type: 'select', options: Object.keys(palette), value: 'Iris'});
  const properties = {
    drop: [
      colors('color', 'Ball palette'),
      {key: 'radius', label: 'Ball radius', type: 'range', min: 35, max: 80, step: 1, unit: 'px', value: 64},
      {key: 'shadow', label: 'Soft shadow', type: 'checkbox', value: true}
    ],
    glow: [
      colors('glowColor', 'Glow palette'),
      {key: 'intensity', label: 'Brightness', type: 'range', min: 0, max: 100, step: 1, nudge: 5, unit: '%', value: 100},
      {key: 'spread', label: 'Spread', type: 'range', min: 25, max: 130, step: 1, nudge: 5, unit: '%', value: 100}
    ],
    ripple: [
      colors('rippleColor', 'Ripple palette'),
      {key: 'width', label: 'Ripple radius', type: 'range', min: 140, max: 335, step: 5, nudge: 10, unit: 'px', value: 300},
      {key: 'count', label: 'Rings', type: 'range', min: 1, max: 6, step: 1, value: 4},
      // Even the sixth ring must start before the end of a trimmed clip.
      {key: 'ringStagger', label: 'Ring stagger', type: 'range', min: 0, max: 19.5, step: .5, unit: '%', value: 7.5}
    ]
  };
  const fields = Object.values(properties).flat();
  const defaultsFor = group => Object.fromEntries(group.map(field => [field.key, field.value]));
  const defaults = {
    ...defaultsFor(fields),
    curve: {type: 'bezier', x1: .35, y1: .05, x2: .75, y2: .3},
    clips: [
      {id: 'drop', label: 'Drop', endLabel: 'Landing', start: 0, duration: 620},
      {id: 'glow', label: 'Glow', after: 'drop', offset: -40, duration: 320},
      {id: 'ripple', label: 'Ripple', after: 'drop', offset: 30, duration: 940}
    ]
  };

  let draft = structuredClone(defaults);
  // Earlier drafts and presets spaced rings by a fixed 7.5% of the clip.
  const withStagger = snapshot => ({ringStagger: defaults.ringStagger, ...snapshot});

  // The stage and preset previews use the same renderer with independent inputs.
  let sceneId = 0;
  function scene(host) {
    const id = 'orb-' + ++sceneId;
    function add(parent, tag, attributes) {
      const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
      for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
      parent.append(node);
      return node;
    }
    const svg = add(host, 'svg', {class: 'art', viewBox: '0 0 760 420', 'aria-hidden': true});
    const defs = add(svg, 'defs', {});
    const gloss = add(defs, 'radialGradient', {id, cx: '.31', cy: '.19', r: '.86'});
    const stops = [0, .21, .48, .74, .9, 1].map(offset => add(gloss, 'stop', {offset}));
    const wash = add(defs, 'radialGradient', {id: id + '-wash'});
    const tint = add(wash, 'stop', {offset: 0, 'stop-opacity': .36});
    add(wash, 'stop', {offset: 1, 'stop-opacity': 0});
    const bloom = add(defs, 'radialGradient', {id: id + '-bloom'});
    const core = add(bloom, 'stop', {offset: 0, 'stop-opacity': .36});
    add(bloom, 'stop', {offset: 1, 'stop-opacity': 0});
    const base = add(svg, 'g', {transform: 'translate(380 281)'});
    const glow = add(base, 'ellipse', {fill: `url(#${id}-bloom)`});
    const rings = Array.from({length: 6}, () => add(base, 'ellipse', {fill: 'none'}));
    const shadow = add(base, 'ellipse', {fill: `url(#${id}-wash)`, ry: 29});
    const ball = add(base, 'circle', {fill: `url(#${id})`});
    let lastColor, lastGlow, lastRipple;
    return (design, {drop, glow: flash, ripple}) => {
      const {color, radius, count, width} = design;
      const fall = drop.eased ?? (drop.progress === 1 ? 1 : DesignLab.sampleCurve(design.curve, drop.progress));
      const light = Math.max(0, Math.min(1, flash.eased ?? flash.progress));
      if (color !== lastColor) {
        lastColor = color;
        stops.forEach((stop, i) => stop.setAttribute('stop-color', palette[color][i]));
        tint.setAttribute('stop-color', palette[color][3]);
      }
      if (design.glowColor !== lastGlow) {
        lastGlow = design.glowColor;
        core.setAttribute('stop-color', palette[lastGlow][3]);
      }
      if (design.rippleColor !== lastRipple) {
        lastRipple = design.rippleColor;
        for (const ring of rings) ring.setAttribute('stroke', palette[lastRipple][2]);
      }
      const height = Math.min(128, 268 - 2 * radius);
      const gap = height * (1 - fall);
      const spread = radius * design.spread / 100;
      glow.setAttribute('rx', spread * (2 + light * 1.3));
      glow.setAttribute('ry', spread * (1 + light * .45));
      glow.setAttribute('opacity', light === 1 ? 0 : design.intensity / 100 * Math.sin(Math.PI * light));
      shadow.setAttribute('rx', radius * 1.85 + gap / 3);
      shadow.setAttribute('opacity', design.shadow ? Math.max(.22, 1 - gap / 156) : 0);
      ball.setAttribute('r', radius);
      ball.setAttribute('cy', -radius - gap);
      rings.forEach((ring, index) => {
        // Stagger first. Replace the native expansion once per ring.
        const delay = design.ringStagger * index / 100;
        const t = Math.max(0, (ripple.progress - delay) / (1 - delay));
        const expansion = ripple.curve ? DesignLab.sampleCurve(ripple.curve, t) : 1 - (1 - t) ** 3;
        const size = width * (1 - index * .093) * expansion;
        ring.setAttribute('opacity', index >= count || t <= 0 || t >= 1 ? 0 : .86 * (1 - t));
        ring.setAttribute('rx', Math.max(0, size));
        ring.setAttribute('ry', Math.max(0, size * .32));
        ring.setAttribute('stroke-width', 1.45 + index * .34);
      });
    };
  }

  const paint = scene($('#scene'));
  let frame, time = 0, comparing = false;
  function repaint() {
    if (!frame) return;
    if (comparing) paint(defaults, timeline.sample(defaults.clips, time));
    else paint(draft, frame);
  }
  function restore(snapshot) {
    draft = withStagger(snapshot);
    panel.set(draft);
    timeline.setClips(draft.clips, {preservePlayback: true});
    showStagger();
  }
  const edits = DesignLab.draftHistory(document, {
    undo: $('#undo'), redo: $('#redo'), read: () => draft, apply: restore,
    onCommit: snapshot => recovery.update(snapshot)
  });
  function change(values) {
    edits.edit(() => { draft = {...draft, ...values}; });
    showStagger();
  }
  function style(values) {
    timeline.pause();
    change(values);
    repaint();
  }
  const tabs = document.querySelectorAll('.switch button');
  function showTab(id) {
    if (id === 'presets-panel') gallery.refresh();
    for (const tab of tabs) {
      const active = tab.getAttribute('aria-controls') === id;
      tab.setAttribute('aria-pressed', String(active));
      document.getElementById(tab.getAttribute('aria-controls')).hidden = !active;
    }
  }
  const clipFor = (value, id) => value.clips.find(clip => clip.id === id);
  function baseCurve(id, value = draft) {
    if (id === 'drop') return value.curve;
    if (id === 'ripple') return {type: 'bezier', x1: .333333, y1: 1, x2: .666667, y2: 1};
  }
  let selected, panel, source;
  const staggerHint = $('#stagger-hint');
  function showStagger() {
    staggerHint.hidden = selected !== 'ripple';
    if (staggerHint.hidden) return;
    const gap = clipFor(draft, 'ripple').duration * draft.ringStagger / 100;
    staggerHint.textContent = draft.count === 1 ? 'Add another ring to see stagger.' :
      Number(gap.toFixed(3)) + ' ms between ring starts. All rings finish together.';
  }
  const options = $('#paste-options');
  function chosen() {
    return [...options.querySelectorAll(':checked')].map(input => input.value);
  }
  function updateTransfer() {
    const label = clipFor(draft, selected).label;
    $('#copy-properties').textContent = 'Copy from ' + label;
    $('#paste-properties').textContent = 'Paste into ' + label;
    $('#paste-properties').disabled = !source || source.id === selected || !chosen().length;
    $('#transfer-status').textContent = '';
  }
  function inspect(id) {
    showTab('style-panel');
    if (selected === id) return;
    selected = id;
    updateTransfer();
    showStagger();
    const title = clipFor(draft, id).label + ' settings';
    $('#effect-title').textContent = title;
    panel?.destroy();
    panel = DesignLab.controls($('#style-fields'), {
      title, fields: properties[id], values: draft, baseline: defaults, onChange: style
    });
  }
  const timeline = DesignLab.timeline($('#timing'), {
    duration: 2000, clips: draft.clips, baseline: defaults.clips, layoutKey: 'ripple-study',
    inspectorId: 'style-panel', onSelect: inspect, easingHost: $('#easing'),
    nativeCurve: baseCurve,
    onChange(clips) { change({clips}); },
    onFrame(ms, frames) {
      time = ms;
      frame = frames;
      $('#stamp').textContent = (ms / 1000).toFixed(3) + ' s';
      repaint();
    }
  });
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) timeline.seek(1000);

  const comparison = DesignLab.holdToCompare($('#compare'), active => {
    comparing = active;
    $('#preview-label').textContent = active ? 'Original' : 'Preview';
    repaint();
  });

  // Named snapshots, recovery and property transfer share the same validation.
  function validPreset(snapshot) {
    const value = withStagger(snapshot);
    if (Object.keys(value).length !== Object.keys(defaults).length ||
        !DesignLab.validEasing({mode: 'custom', custom: value.curve}) ||
        !Array.isArray(value.clips) || value.clips.length !== defaults.clips.length) return false;
    for (const field of fields) {
      const v = value[field.key];
      if (field.type === 'select' && !field.options.includes(v)) return false;
      if (field.type === 'checkbox' && typeof v !== 'boolean') return false;
      if (field.type === 'range' && (!Number.isFinite(v) || v < field.min || v > field.max ||
          (v - field.min) % field.step !== 0)) return false;
    }
    for (const [i, clip] of value.clips.entries()) {
      const original = defaults.clips[i];
      // The three Ripple tracks are animations. An imported preset cannot turn one into a point.
      if (!clip || clip.duration === 0 ||
          Object.keys(clip).some(key => key !== 'easing' && !Object.hasOwn(original, key))) return false;
      for (const key of Object.keys(original)) {
        if (['start', 'duration', 'offset'].includes(key)) {
          if (!Number.isSafeInteger(clip[key])) return false;
        } else if (clip[key] !== original[key]) return false;
      }
      if (clip.easing !== undefined && !DesignLab.validEasing(clip.easing)) return false;
    }
    // Use the same link and bounds checks as the editor. The gallery catches invalid data.
    timeline.sample(value.clips, 0);
    return true;
  }
  const applyDraft = snapshot => edits.edit(() => restore(snapshot));
  const recovery = DesignLab.draftRecovery($('#recovery'), {
    storageKey: 'design-lab:ripple-draft:v1', baseline: defaults,
    validate: validPreset, onRestore: applyDraft
  });

  const paletteKey = {drop: 'color', glow: 'glowColor', ripple: 'rippleColor'};
  const transfer = DesignLab.propertyTransfer({
    read: () => draft, validate: validPreset, apply: applyDraft,
    fields: {
      palette: {
        get: (value, id) => value[paletteKey[id]],
        set(value, id, color) { value[paletteKey[id]] = color; }
      },
      duration: {
        get: (value, id) => clipFor(value, id).duration,
        set(value, id, duration) { clipFor(value, id).duration = duration; }
      },
      easing: {
        get(value, id) {
          // Transfer the active curve. “Current motion” differs across effects.
          const easing = clipFor(value, id).easing;
          if (easing?.mode === 'custom') return easing;
          if (easing && easing.mode !== 'native') return {mode: easing.mode};
          const custom = baseCurve(id, value);
          return custom ? {mode: 'custom', custom} : {mode: 'linear'};
        },
        set(value, id, easing) {
          const target = clipFor(value, id);
          if (!easing.custom && target.easing?.custom) easing.custom = target.easing.custom;
          target.easing = easing;
        }
      }
    }
  });
  $('#copy-properties').onclick = () => {
    transfer.copy(selected);
    source = clipFor(draft, selected);
    options.hidden = false;
    updateTransfer();
    $('#property-source').textContent = 'Copied from ' + source.label;
    $('#transfer-status').textContent = 'Select another effect, then choose what to paste.';
  };
  options.onchange = updateTransfer;
  $('#paste-properties').onclick = () => {
    $('#transfer-status').textContent = transfer.paste(selected, chosen())
      ? 'Pasted from ' + source.label + ' into ' + clipFor(draft, selected).label + '.'
      : 'These settings would move an effect outside the timeline. Try without Duration.';
  };
  const gallery = DesignLab.variations($('#presets'), {
    fields, storageKey: 'design-lab:ripple-presets:v1', validate: validPreset,
    read: () => draft,
    apply(snapshot) {
      timeline.pause();
      applyDraft(snapshot);
    },
    thumbnail(host, snapshot) { scene(host)(withStagger(snapshot), timeline.sample(snapshot.clips, 1000)); }
  });

  $('#reset').addEventListener('click', () => {
    const defaults = defaultsFor(properties[selected]);
    panel.set(defaults);
    style(defaults);
  });
  for (const tab of tabs) tab.onclick = () => showTab(tab.getAttribute('aria-controls'));
  $('#back-to-effect').onclick = () => {
    const label = $('#timing .dl-time__lane-label[aria-pressed="true"]');
    label.focus({preventScroll: true});
    label.scrollIntoView({block: 'center'});
  };

  window.addEventListener('pagehide', event => {
    if (event.persisted) return;
    for (const tool of [comparison, recovery, edits, gallery, timeline, panel]) tool.destroy();
  });

  let clear;
  $('#copy').addEventListener('click', async () => {
    const prompt = [
      'Preview this design in the Ripple study. Keep the project defaults unchanged.',
      'Use a 760 × 420 scene. Sizes are in pixels. Clip times are in milliseconds.',
      'Glow and ripple offsets are relative to landing at the end of the drop. Ring stagger is a percentage of the ripple duration between starts. All rings finish together. Use each clip’s easing when set. Current motion uses the original drop curve, glow envelope and cubic-out rings.',
      JSON.stringify(draft, null, 2),
      'Replay at normal speed and check the landing and the reduced-motion end state.'
    ].join('\n');
    clearTimeout(clear);
    $('#message').textContent = '';
    try {
      await navigator.clipboard.writeText(prompt);
      $('#message').textContent = 'Prompt copied';
      clear = setTimeout(() => { $('#message').textContent = ''; }, 2400);
    } catch {
      $('textarea').value = prompt;
      $('dialog').showModal();
      $('textarea').select();
    }
  });
})();
