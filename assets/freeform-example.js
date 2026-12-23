(() => {
  'use strict';
  const previews = new Map();
  const link = document.querySelector('#link');
  const replay = document.querySelector('#replay');
  const controlsHost = document.querySelector('#view-controls');
  const printSelect = document.querySelector('#print-select');
  const easingHost = document.querySelector('#easing-editor');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const nativeCurve = {type:'bezier',x1:.333333,y1:1,x2:.666667,y2:1};
  const originalDuration = 850;
  let next = 1, frame = 0, playbackStart = 0;
  const inks = { Tide:['#c7e0fa','#142f89'], Ember:['#fdc9a0','#96280c'] };

  const edits = DesignLab.draftHistory(document, {
    undo: document.querySelector('#undo'), redo: document.querySelector('#redo'),
    read: () => Object.fromEntries([...previews].map(([id, p]) => [id, p.snapshot()])),
    apply(snapshots) {
      for (const [id, snapshot] of Object.entries(snapshots)) previews.get(id)?.restore(snapshot);
      syncInspector();
    }
  });

  // A print owns its draft and easing. Only playback time is shared by default.
  function print(id, name, initial) {
    const draft = {duration: originalDuration, start: 0, ...structuredClone(initial)};
    let curve = DesignLab.easingCurve(draft.easing);
    const el = document.createElement('div');
    el.className = 'editor';
    el.innerHTML = `<div class="poster"><b></b><svg viewBox="0 0 292 316" aria-hidden="true"></svg>
      <span>Form &amp; Field</span><span>16 – 18 May</span></div>
      <label class="property">Title<input type="text" maxlength="20"></label>
      <div class="angle">
        <label class="property">Fan angle<input type="range" min="5" max="80" step="1"></label>
        <label class="dl-controls-exact"><input type="number" aria-label="Fan angle, exact value in degrees"><span>°</span></label>
      </div>`;
    const [text, slider, exact] = el.querySelectorAll('input');
    const [paper,ink] = inks[draft.tone];
    el.style.setProperty('--paper',paper);
    el.style.setProperty('--ink',ink);
    const title = el.querySelector('b');
    text.value = title.textContent = draft.title;
    const blades = Array.from({length:13},() => {
      const oval = document.createElementNS('http://www.w3.org/2000/svg','ellipse');
      for (const [key,value] of Object.entries({cx:146,cy:174,rx:103,ry:33,stroke:ink,fill:'none','stroke-width':3.2})) {
        oval.setAttribute(key,value);
      }
      el.querySelector('svg').append(oval);
      return oval;
    });
    let awake = false;
    function setEasing(value) {
      draft.easing = value;
      curve = DesignLab.easingCurve(value);
    }
    function restore(snapshot) {
      draft.duration = snapshot.duration;
      draft.start = snapshot.start ?? 0;
      setEasing(snapshot.easing);
      update(snapshot.angle);
    }
    function progress(time) {
      const elapsed = time - playbackStart - draft.start;
      if (elapsed < 0) return 0;
      return draft.duration ? Math.min(1, elapsed / draft.duration) : 1;
    }
    function draw(raw) {
      if (!awake) return;
      const t = raw >= 1 ? 1 : curve ? DesignLab.sampleCurve(curve, raw) : 1 - (1-raw)**3;
      blades.forEach((blade,i) => {
        const turn = (i-6)/6 * draft.angle * (.1+.9*t) - 16;
        blade.setAttribute('transform','rotate('+turn+' 146 174)');
      });
    }
    function update(angle) {
      draft.angle = angle;
      setAngle(angle);
      slider.setAttribute('aria-valuetext',angle+' degrees');
      draw(frame ? progress(performance.now()) : 1);
    }
    const setAngle = DesignLab.pairRange(slider, exact, value => {
      stop();
      edits.edit(() => {
        if (link.checked) previews.forEach(p => p.update(value));
        else update(value);
      });
    });
    update(draft.angle);
    text.oninput = () => { title.textContent = draft.title = text.value; };
    printSelect.add(new Option(name, id));
    previews.set(id, {update, draw, progress, restore, setEasing,
      setTiming({duration, start}) { Object.assign(draft, {duration, start}); },
      snapshot: () => ({angle: draft.angle, easing: draft.easing, duration: draft.duration, start: draft.start})});
    return { id, name, width:324, height:492, element:el,
      branch() {
        const n = next++;
        return print('draft-'+n,'Study '+n,draft);
      },
      onVisible(isVisible) {
        awake = isVisible;
        if (awake) draw(frame ? progress(performance.now()) : 1);
      },
      cleanup() { previews.delete(id); text.oninput = null; }
    };
  }
  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
    previews.forEach(p => p.draw(1));
    easingEditor.mark(1);
  }
  function tick(time) {
    let playing = false;
    previews.forEach(p => {
      const raw = p.progress(time);
      p.draw(raw);
      if (raw < 1) playing = true;
    });
    easingEditor.mark(selected().progress(time));
    frame = playing ? requestAnimationFrame(tick) : 0;
  }
  function play() {
    if (motion.matches) return;
    cancelAnimationFrame(frame);
    playbackStart = performance.now();
    tick(playbackStart);
  }

  const board = DesignLab.canvas(document.querySelector('#prints'),{
    id:'prints', remember:true, items:[
      print('tide','Blue study',{title:'Overtone',tone:'Tide',angle:68,easing:{mode:'native'}}),
      print('ember','Red study',{title:'Overtone',tone:'Ember',angle:28,easing:{mode:'native'}})
    ]
  });
  const controls = DesignLab.controls(controlsHost, {
    title:'Design Lab', placement:'floating', canvas:board, shortcut:'Shift+H'
  });
  const selected = () => previews.get(printSelect.value);
  const timing = DesignLab.controls(document.querySelector('#duration-settings'), {
    title: 'Entrance timing', values: selected().snapshot(), baseline: {duration: originalDuration, start: 0},
    fields: [
      {key: 'duration', label: 'Duration', type: 'range', unit: 'ms',
        min: 0, max: 2000, step: 1, nudge: 10},
      {key: 'start', label: 'Start time', type: 'range', unit: 'ms',
        min: 0, max: 2000, step: 1, nudge: 10}
    ],
    onChange(next) {
      edits.edit(() => selected().setTiming(next));
      play();
    }
  });
  const easingEditor = DesignLab.easing(easingHost, {
    value: selected().snapshot().easing, nativeCurve,
    onChange(value) { edits.edit(() => selected().setEasing(value)); }
  });
  function syncInspector() {
    const snapshot = selected().snapshot();
    timing.set(snapshot);
    easingEditor.set(snapshot.easing);
  }
  const stopFollowing = board.onViewChange((view, id) => {
    printSelect.value = id;
    syncInspector();
  });
  printSelect.onchange = () => {
    board.select(printSelect.value);
    if (board.getView().solo) return;
    const card = document.querySelector('#prints [data-current]').getBoundingClientRect();
    const view = document.querySelector('#prints .dl-board__stage').getBoundingClientRect();
    if (card.left < view.left || card.right > view.right || card.top < view.top || card.bottom > view.bottom) {
      board.goTo(printSelect.value);
      printSelect.focus({preventScroll:true});
    }
  };
  function preference() {
    stop();
    replay.disabled = motion.matches;
    replay.textContent = motion.matches ? 'Reduced motion' : 'Replay together';
  }
  preference();
  replay.onclick = play;
  motion.addEventListener('change',preference);
  window.addEventListener('pagehide',event => {
    if (event.persisted) return;
    motion.removeEventListener('change',preference);
    replay.onclick = null;
    printSelect.onchange = null;
    stopFollowing();
    stop();
    edits.destroy();
    timing.destroy();
    easingEditor.destroy();
    controls.destroy();
    board.destroy();
  });
})();
