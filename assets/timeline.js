(() => {
  'use strict';
  const lab = window.DesignLab ??= {};
  const clamp = (v, min, max) => Math.max(min, Math.min(v, max));

  // Resolve once, then work in absolute milliseconds. Moving an end point
  // translates all its followers. Derive offsets again when handing values out.
  function resolve(clips, duration) {
    const nodes = new Map();
    for (const clip of clips) {
      if (!clip.id || nodes.has(clip.id)) throw new Error('Each clip needs a unique id.');
      const point = clip.duration === 0;
      nodes.set(clip.id, {
        id: clip.id,
        label: clip.label || clip.id,
        endLabel: !point && Object.hasOwn(clip, 'endLabel') ? clip.endLabel : undefined,
        length: clip.duration,
        point,
        easing: point ? undefined : clip.easing,
        curve: point ? undefined : lab.easingCurve?.(clip.easing),
        children: []
      });
    }
    function visit(clip) {
      const node = nodes.get(clip.id);
      if (node.ready) return node;
      if (node.busy) throw new Error('Circular clip link.');
      node.busy = true;
      if (clip.after != null) {
        const parent = clips.find(row => row.id === clip.after);
        if (!parent) throw new Error(`Missing anchor for ${clip.id}`);
        node.parent = visit(parent);
        node.parent.children.push(node);
        node.start = node.parent.start + node.parent.length + (clip.offset ?? 0);
      } else node.start = clip.start ?? 0;
      if (!Number.isSafeInteger(node.start) || !Number.isSafeInteger(node.length) ||
          node.start < 0 || node.length < 0 || node.start + node.length > duration) {
        throw new RangeError(`Check whole milliseconds and timeline bounds for ${node.id}`);
      }
      node.ready = true;
      return node;
    }
    return clips.map(visit);
  }

  function snapshot(nodes) {
    return nodes.map(node => {
      const {id, label, start, length: duration, parent} = node;
      const clip = parent
        ? {id, label, after: parent.id, offset: start - parent.start - parent.length, duration}
        : {id, label, start, duration};
      if (node.endLabel !== undefined) clip.endLabel = node.endLabel;
      if (node.easing !== undefined) clip.easing = node.easing;
      return clip;
    });
  }

  function walk(node, work) {
    for (const child of node.children) {
      work(child);
      walk(child, work);
    }
  }

  function eventLabel(node) {
    if (node.point) return node.label;
    return node.endLabel == null || node.endLabel === ''
      ? `${node.label} end`
      : String(node.endLabel);
  }

  lab.timeline = function timeline(host, {
    duration, clips, baseline, onFrame = () => {}, onChange = () => {}, onSelect, inspectorId, layoutKey, easingHost, nativeCurve
  }) {
    if (!Number.isSafeInteger(duration) || duration < 1) throw new RangeError('Use a positive duration in ms.');
    let nodes = resolve(clips, duration);
    const originals = new Map((baseline ?? []).map(clip => [clip.id, structuredClone(clip)]));
    let selectedId = null;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let time = motion.matches ? duration : 0;
    let speed = 1, frame = 0, previous = null, disposed = false;
    const percent = ms => 100 * ms / duration + '%';

    function add(parent, tag, part, text) {
      const el = document.createElement(tag);
      el.className = 'dl-time__' + part;
      if (tag === 'button') {
        el.type = 'button';
        if (part.startsWith('button') || part.startsWith('speed-button')) {
          el.classList.add('dl-button');
          if (part.includes('--primary')) el.classList.add('dl-primary');
        }
        if (part === 'reset') el.classList.add('dl-button', 'dl-ghost', 'dl-icon');
        if (part === 'inspect') el.classList.add('dl-button', 'dl-ghost');
      }
      if (tag === 'input' && (part === 'readout' || part === 'number')) {
        el.classList.add('dl-input');
      }
      if (text != null) el.textContent = text;
      parent.append(el);
      return el;
    }
    const root = document.createElement('div');
    root.className = 'dl-time';
    const toolbar = add(root, 'div', 'toolbar');
    const playback = add(toolbar, 'div', 'playback');
    const toggle = add(playback, 'button', 'button dl-time__button--primary');
    const restart = add(playback, 'button', 'button', 'Replay');
    restart.setAttribute('aria-label', 'Replay timeline');
    const rates = add(playback, 'div', 'speed');
    rates.setAttribute('role', 'group');
    rates.setAttribute('aria-label', 'Playback speed');
    for (const rate of [.25, .5, 1]) {
      const button = add(rates, 'button', 'speed-button', rate + '×');
      button.setAttribute('aria-label', rate + ' times speed');
      button.onclick = () => {
        speed = rate;
        for (const item of rates.children) {
          item.classList.toggle('is-selected', item === button);
          item.setAttribute('aria-pressed', String(item === button));
        }
      };
    }
    rates.lastElementChild.click();
    const scrubber = add(root, 'div', 'scrubber');
    const label = add(scrubber, 'div', 'scrub-label');
    add(label, 'span', 'scrub-title', 'Playhead');
    const scrub = add(label, 'input', 'scrub');
    Object.assign(scrub, {type: 'range', min: 0, max: duration, step: 1});
    scrub.classList.add('dl-range');
    scrub.setAttribute('aria-label', 'Timeline playhead');
    const exact = add(label, 'label', 'playhead-exact');
    const clock = add(exact, 'input', 'readout');
    Object.assign(clock, {type: 'number', min: 0, max: duration, step: 1, inputMode: 'numeric'});
    clock.setAttribute('aria-label', 'Playhead time in ms');
    clock.title = 'Exact playhead time in milliseconds';
    add(exact, 'span', 'playhead-unit', 'ms');
    const axis = add(root, 'div', 'axis');
    add(axis, 'span', 'axis-title', 'Clips');
    const scale = add(axis, 'div', 'axis-scale');
    for (const t of [0, duration / 2, duration]) {
      const tick = add(scale, 'span', 'axis-label', t + ' ms');
      tick.style.left = percent(t);
      if (t === 0 || t === duration) tick.classList.add(t ? 'is-end' : 'is-start');
    }
    const lanes = add(root, 'div', 'lanes');
    const notice = originals.size && add(root, 'p', 'hint dl-time__notice');
    if (notice) notice.setAttribute('role', 'status');
    const hint = add(root, 'p', 'hint');
    host.append(root);
    const inspector = inspectorId && host.ownerDocument.getElementById(inspectorId);
    const easingPanel = easingHost ?? inspector ?? (lab.easing && add(root, 'div', 'easing'));
    let effect, editor;

    // Never replace raw progress. A missing override uses the original renderer.
    function sample(tracks, ms) {
      const frames = Object.create(null);
      for (const {id, start, length, curve, point} of tracks) {
        if (point) {
          const started = ms >= start;
          frames[id] = {start, end: start, point: true, started, active: false, progress: started ? 1 : 0};
          continue;
        }
        const end = start + length;
        const progress = clamp((ms - start) / length, 0, 1);
        const value = frames[id] = {start, end, progress, active: ms >= start && ms < end};
        if (curve) {
          value.curve = curve;
          value.eased = progress === 1 ? 1 : lab.sampleCurve(curve, progress);
        }
      }
      return frames;
    }
    function draw() {
      const ms = Math.round(time);
      // Leave unfinished input alone until the user commits or cancels it.
      if (document.activeElement !== clock || (clock.value && clock.validity.valid)) {
        if (clock.valueAsNumber !== ms) clock.value = ms;
      }
      scrub.value = ms;
      scrub.style.setProperty('--dl-progress', percent(ms));
      scrub.setAttribute('aria-valuetext', ms + ' ms');
      clock.setAttribute('aria-valuetext', ms + ' ms');
      for (const node of nodes) node.head.style.left = percent(ms);
      const frames = sample(nodes, ms);
      if (editor && frames[selectedId]) editor.mark(frames[selectedId].progress);
      onFrame(ms, frames);
    }
    function pause() {
      cancelAnimationFrame(frame);
      frame = 0;
      previous = null;
      toggle.textContent = 'Play';
      toggle.setAttribute('aria-label', 'Play timeline');
    }
    function tick(now) {
      if (!frame || disposed) return;
      time = Math.min(duration, time + (now - (previous ?? now)) * speed);
      previous = now;
      if (time >= duration) pause();
      else frame = requestAnimationFrame(tick);
      draw();
    }
    function play() {
      if (disposed || frame) return;
      if (time >= duration) time = 0;
      toggle.textContent = 'Pause';
      toggle.setAttribute('aria-label', 'Pause timeline');
      frame = requestAnimationFrame(tick);
    }
    function seek(ms) {
      if (disposed || !Number.isFinite(ms)) return;
      pause();
      time = clamp(Math.round(ms), 0, duration);
      draw();
    }
    function replay() { seek(0); play(); }
    function preference() { if (motion.matches) seek(duration); }
    motion.addEventListener('change', preference);
    toggle.onclick = () => frame ? pause() : play();
    restart.onclick = replay;
    scrub.oninput = () => seek(scrub.valueAsNumber);
    function commitPlayhead() {
      const value = clock.valueAsNumber;
      if (Number.isInteger(value) && value !== Math.round(time)) seek(value);
      clock.value = Math.round(time);
    }
    clock.oninput = () => {
      if (clock.value && clock.validity.valid) seek(clock.valueAsNumber);
    };
    clock.onchange = commitPlayhead;
    clock.onblur = commitPlayhead;
    clock.onkeydown = event => {
      if (event.key === 'Enter') {
        event.preventDefault();
        commitPlayhead();
        return;
      }
      if (event.key === 'Escape') {
        event.preventDefault();
        clock.value = Math.round(time);
      }
    };

    // The selected effect belongs to the view. It never enters a timing snapshot.
    function select(node) {
      selectedId = node?.id ?? null;
      for (const item of nodes) {
        const active = item === node;
        item.row.classList.toggle('is-selected', active);
        item.name.setAttribute('aria-pressed', String(active));
      }
      onSelect?.(selectedId);
      if (effect === node) return;
      editor?.destroy();
      effect = node;
      if (!node || node.point || !lab.easing || !easingPanel) {
        editor = null;
        return;
      }
      editor = lab.easing(easingPanel, {
        value: node.easing,
        baseline: originals.has(node.id) ? originals.get(node.id).easing ?? null : undefined,
        nativeCurve: () => nativeCurve?.(node.id),
        onChange(easing) {
          node.easing = easing;
          node.curve = lab.easingCurve(easing);
          onChange(snapshot(nodes));
          draw();
        }
      });
      editor?.mark(clamp((time - node.start) / node.length, 0, 1));
    }

    // Limits include every linked descendant, even ones with negative offsets.
    // A left edge keeps the end fixed, so only this one clip changes.
    function bounds(node, edge) {
      const end = node.start + node.length;
      if (edge === 'left') return [0, end - 1];
      const pivot = edge === 'right' ? end : node.start;
      let low = edge === 'right' ? node.start + 1 : 0;
      let high = edge === 'right' ? duration : duration - node.length;
      walk(node, child => {
        low = Math.max(low, pivot - child.start);
        high = Math.min(high, pivot + duration - child.start - child.length);
      });
      return [low, high];
    }
    const position = (node, edge) => node.start + (edge === 'right' ? node.length : 0);
    function edit(node, edge, proposed) {
      if (!Number.isFinite(proposed)) return;
      const next = clamp(Math.round(proposed), ...bounds(node, edge));
      const delta = next - position(node, edge);
      if (!delta) return;
      pause();
      if (edge === 'left') node.length -= delta;
      if (edge === 'right') node.length += delta;
      else node.start += delta;
      if (edge !== 'left') walk(node, child => { child.start += delta; });
      refresh();
      onChange(snapshot(nodes));
      draw();
    }

    function handle(node, edge, label) {
      const middle = edge === 'move';
      const el = add(node.clip, 'span', middle
        ? (node.point ? 'point-hit' : 'clip-text')
        : 'handle dl-time__handle--' + edge, middle && !node.point ? node.label : '');
      el.tabIndex = 0;
      el.setAttribute('role', 'slider');
      el.setAttribute('aria-label', label);
      el.onkeydown = event => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          select(node);
          return;
        }
        const step = event.shiftKey ? 10 : 1;
        const [min, max] = bounds(node, edge);
        const now = position(node, edge);
        const next = {ArrowLeft: now - step, ArrowDown: now - step, ArrowRight: now + step, ArrowUp: now + step, Home: min, End: max};
        if (!Object.hasOwn(next, event.key)) return;
        event.preventDefault();
        if (selectedId !== node.id) select(node);
        edit(node, edge, next[event.key]);
      };
      el.onpointerdown = event => {
        if (!event.isPrimary || event.button !== 0) return;
        el.setPointerCapture(event.pointerId);
        const x = event.clientX, original = position(node, edge), width = node.track.clientWidth;
        let dragging = false;
        el.onpointermove = move => {
          if (move.pointerId !== event.pointerId || !el.hasPointerCapture(move.pointerId) || !width) return;
          const dx = move.clientX - x;
          if (!dragging && Math.abs(dx) < 3) return;
          dragging = true;
          edit(node, edge, original + dx * duration / width);
        };
        el.onlostpointercapture = () => { el.onpointermove = null; };
      };
      return () => {
        const [min, max] = bounds(node, edge);
        el.setAttribute('aria-valuemin', min);
        el.setAttribute('aria-valuemax', max);
        el.setAttribute('aria-valuenow', position(node, edge));
        el.setAttribute('aria-valuetext', position(node, edge) + ' ms');
      };
    }

    const origin = node => node.parent ? node.parent.start + node.parent.length : 0;
    function numberField(node, parent, title, edge) {
      const baselineClip = originals.get(node.id);
      const key = title.toLowerCase();
      const canReset = baselineClip && baselineClip.after === node.parent?.id;
      const initial = canReset ? baselineClip[key] ?? 0 : null;
      const group = canReset ? add(parent, 'div', 'setting') : parent;
      const field = add(group, 'label', 'field', title);
      const input = add(field, 'input', 'number');
      input.type = 'number';
      input.step = 1;
      input.setAttribute('aria-label', node.label + ' ' + title.toLowerCase());
      const base = () => edge === 'right' ? node.start : origin(node);
      const reset = canReset && add(group, 'button', 'reset', '↺');
      if (reset) {
        reset.setAttribute('aria-label', 'Reset ' + node.label + ' ' + key + ' to ' + initial + ' ms');
        reset.title = 'Reset to ' + initial + ' ms';
        reset.onclick = () => {
          if (initial < Number(input.min) || initial > Number(input.max)) {
            notice.textContent = 'The original ' + key + ' would move a clip outside the timeline. Adjust the other timings first.';
            return;
          }
          edit(node, edge, base() + initial);
          input.focus({preventScroll: true});
        };
      }
      input.onkeydown = event => {
        if (!event.shiftKey || event.ctrlKey || event.metaKey || event.altKey ||
            !['ArrowUp', 'ArrowDown'].includes(event.key)) return;
        event.preventDefault();
        edit(node, edge, position(node, edge) + (event.key === 'ArrowUp' ? 10 : -10));
      };
      const update = () => {
        const [min, max] = bounds(node, edge);
        input.min = min - base();
        input.max = max - base();
        input.value = position(node, edge) - base();
        if (reset) {
          reset.disabled = input.valueAsNumber === initial;
          if (reset.disabled) input.removeAttribute('aria-description');
          else input.setAttribute('aria-description', 'Modified from ' + initial + ' ms');
        }
      };
      input.oninput = () => {
        if (input.value && input.validity.valid) edit(node, edge, base() + input.valueAsNumber);
      };
      input.onchange = () => { edit(node, edge, base() + input.valueAsNumber); update(); };
      input.onblur = update;
      return update;
    }
    function lane(node) {
      const row = add(lanes, 'div', 'lane');
      if (node.children.length && !node.point) row.classList.add('has-end-marker');
      node.row = row;
      const heading = add(row, 'div', 'lane-heading');
      if (rows.length > 1) reorderHandle(node, heading);
      const name = node.name = add(heading, 'button', 'lane-label');
      name.setAttribute('aria-label', node.label);
      if (inspectorId) name.setAttribute('aria-controls', inspectorId);
      name.onclick = () => select(node);
      add(name, 'strong', 'clip-name', node.label);
      const relation = add(name, 'span', 'relation');
      const relationAnchor = add(relation, 'span', 'relation-anchor');
      const relationOffset = add(relation, 'span', 'relation-offset');
      node.track = add(row, 'div', 'track');
      add(node.track, 'span', 'track-grid');
      node.head = add(node.track, 'span', 'playhead');
      node.clip = add(node.track, 'div', node.point ? 'point' : 'clip');
      node.clip.onpointerdown = event => {
        if (event.isPrimary && event.button === 0) select(node);
      };
      // Keyboard and assistive clicks do not necessarily send a pointer event.
      node.clip.onclick = event => { if (!event.detail) select(node); };
      if (node.children.length && !node.point) {
        const marker = add(node.track, 'span', 'end-marker');
        marker.setAttribute('role', 'img');
        const markerLine = add(marker, 'span', 'end-marker-line');
        markerLine.setAttribute('aria-hidden', 'true');
        node.endMarker = marker;
        node.endMarkerLabel = add(marker, 'span', 'end-marker-label');
      }
      const inputs = add(row, 'div', 'lane-edit');
      const updates = node.point
        ? [
          handle(node, 'move', node.label + ' position'),
          numberField(node, inputs, node.parent ? 'Offset' : 'Start', 'move')
        ]
        : [
          handle(node, 'left', 'Adjust start of ' + node.label),
          handle(node, 'move', node.label + ' position'),
          handle(node, 'right', 'Adjust end of ' + node.label),
          numberField(node, inputs, node.parent ? 'Offset' : 'Start', 'move'),
          numberField(node, inputs, 'Duration', 'right')
        ];
      if (inspectorId) {
        const inspect = add(inputs, 'button', 'inspect', 'Inspect');
        inspect.setAttribute('aria-label', 'Inspect ' + node.label);
        inspect.setAttribute('aria-controls', inspectorId);
        inspect.onclick = () => {
          select(node);
          inspector?.focus({preventScroll: true});
          inspector?.scrollIntoView({block: 'nearest'});
        };
      }
      node.refresh = () => {
        node.clip.style.setProperty('--clip-start', percent(node.start));
        if (!node.point) node.clip.style.width = percent(node.length);
        const offset = node.start - origin(node);
        relationAnchor.textContent = node.parent ? eventLabel(node.parent) : 'Independent';
        relationOffset.textContent = node.parent
          ? ` · ${offset >= 0 ? '+' : ''}${offset} ms`
          : '';
        name.setAttribute('aria-description', relation.textContent);
        if (node.endMarker) {
          const end = node.start + node.length;
          const markerText = `${eventLabel(node)} · ${end} ms`;
          node.endMarker.style.left = percent(end);
          node.endMarker.classList.toggle('is-near-start', end / duration < .16);
          node.endMarker.classList.toggle('is-near-end', end / duration > .84);
          node.endMarkerLabel.textContent = markerText;
          node.endMarker.setAttribute('aria-label', markerText);
        }
        for (const update of updates) update();
      };
    }
    // Only rows move. The motion model and every exported snapshot stay in source order.
    const storageKey = layoutKey && 'design-lab:timeline-layout:v1:' + layoutKey;
    const validOrder = ids => Array.isArray(ids) && ids.length <= 256 &&
      ids.every(id => Number.isSafeInteger(id) || (typeof id === 'string' && id.length <= 128));
    function readOrder() {
      try {
        const raw = storageKey && localStorage.getItem(storageKey);
        const ids = raw && raw.length <= 32768 && JSON.parse(raw);
        if (validOrder(ids)) return ids;
      } catch { /* Storage can be blocked or contain an older format. */ }
      return [];
    }
    const rowIds = () => rows.map(node => node.id);
    let rows = [], cancelDrag;
    const status = add(root, 'span', 'status');
    status.setAttribute('role', 'status');
    const positionText = index => 'Row ' + (index + 1) + ' of ' + rows.length;
    function describeRows() {
      rows.forEach(({grip}, i) => grip?.setAttribute('aria-description',
        positionText(i) + '. Drag vertically or use Up, Down, Home or End.'));
    }
    function moveRow(node, to) {
      const from = rows.indexOf(node);
      if (from === to || to < 0 || to >= rows.length) return;
      rows.splice(from, 1);
      rows.splice(to, 0, node);
      const next = rows[to + 1]?.row ?? null;
      if (lanes.moveBefore) lanes.moveBefore(node.row, next);
      else {
        lanes.insertBefore(node.row, next);
        node.grip.focus({preventScroll: true});
      }
      describeRows();
      status.textContent = node.label + '. ' + positionText(to) + '.';
      if (!storageKey) return;
      const ids = rowIds();
      if (!validOrder(ids)) return;
      try {
        const data = JSON.stringify(ids);
        if (data.length <= 32768) localStorage.setItem(storageKey, data);
      } catch { /* Keep the chosen layout in memory. */ }
    }

    function reorderHandle(node, heading) {
      const grip = node.grip = add(heading, 'button', 'reorder');
      grip.setAttribute('aria-label', 'Reorder ' + node.label);
      grip.setAttribute('aria-keyshortcuts', 'ArrowUp ArrowDown Home End');
      grip.title = 'Drag vertically or use ↑ and ↓ to move ' + node.label;
      grip.onkeydown = event => {
        const i = rows.indexOf(node);
        const targets = {ArrowUp: i - 1, ArrowDown: i + 1, Home: 0, End: rows.length - 1};
        if (cancelDrag || !Object.hasOwn(targets, event.key)) return;
        event.preventDefault();
        moveRow(node, targets[event.key]);
        grip.scrollIntoView({block: 'nearest'});
      };
      grip.onpointerdown = event => {
        if (!event.isPrimary || event.button !== 0 || cancelDrag) return;
        const {pointerId, clientY} = event;
        grip.focus({preventScroll: true});
        grip.setPointerCapture(pointerId);
        const from = rows.indexOf(node);
        let to = from;
        const gesture = new AbortController();
        const options = {signal: gesture.signal};
        function clearTarget() {
          rows[to].row.classList.remove('is-before', 'is-after');
        }
        function finish() {
          gesture.abort();
          cancelDrag = null;
          clearTarget();
          node.row.classList.remove('is-dragging');
          if (grip.hasPointerCapture(pointerId)) grip.releasePointerCapture(pointerId);
        }
        cancelDrag = finish;
        grip.addEventListener('pointermove', move => {
          if (move.pointerId !== pointerId) return;
          if (Math.abs(move.clientY - clientY) < 4 && to === from) return;
          // Preview the drop without detaching the captured handle.
          const distances = rows.map(row => {
            const box = row.grip.getBoundingClientRect();
            return Math.abs(box.top + box.height / 2 - move.clientY);
          });
          const target = distances.indexOf(Math.min(...distances));
          node.row.classList.add('is-dragging');
          if (target === to) return;
          clearTarget();
          to = target;
          if (to !== from) rows[to].row.classList.add(to < from ? 'is-before' : 'is-after');
        }, options);
        grip.addEventListener('pointerup', up => {
          if (up.pointerId !== pointerId) return;
          finish();
          moveRow(node, to);
        }, options);
        for (const type of ['pointercancel', 'lostpointercapture']) {
          grip.addEventListener(type, e => { if (e.pointerId === pointerId) finish(); }, options);
        }
        window.addEventListener('blur', finish, options);
        window.addEventListener('keydown', e => { if (e.key === 'Escape') finish(); }, options);
      };
    }
    function refresh() {
      if (notice) notice.textContent = '';
      for (const node of nodes) node.refresh();
    }
    function mount(preservePlayback = false, order = rowIds()) {
      if (!preservePlayback) pause();
      cancelDrag?.();
      const remaining = new Map(nodes.map(node => [node.id, node]));
      rows = [];
      for (const id of order) {
        if (remaining.has(id)) rows.push(remaining.get(id));
        remaining.delete(id);
      }
      rows.push(...remaining.values());
      lanes.replaceChildren();
      rows.forEach(lane);
      hint.textContent = (rows.length > 1 ? 'Drag a grip vertically or focus it and press ↑ or ↓ to reorder rows. ' : '') +
        'Select a name or clip. Drag clips to move or trim. Arrow keys adjust by 1 ms, Shift by 10 ms.';
      describeRows();
      refresh();
      select(nodes.find(node => node.id === selectedId) ?? rows[0]);
      draw();
    }
    mount(false, readOrder());
    return {
      play, pause, replay, seek,
      sample(clips, ms) { return sample(resolve(clips, duration), ms); },
      setClips(next, {preservePlayback = false} = {}) {
        if (disposed) return;
        const updated = resolve(next, duration);
        // Keep focused handles mounted when restoring timing on the same tracks.
        if (updated.length === nodes.length && updated.every((row, i) =>
          row.id === nodes[i].id && row.label === nodes[i].label && row.point === nodes[i].point &&
          row.parent?.id === nodes[i].parent?.id)) {
          if (!preservePlayback) pause();
          updated.forEach(({start, length, endLabel, easing, curve}, i) =>
            Object.assign(nodes[i], {start, length, endLabel, easing, curve}));
          editor?.set(effect.easing);
          refresh();
          draw();
        } else {
          nodes = updated;
          mount(preservePlayback);
        }
      },
      destroy() {
        disposed = true;
        editor?.destroy();
        cancelDrag?.();
        pause();
        motion.removeEventListener('change', preference);
        root.remove();
      }
    };
  };
})();
