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
  let next = 1, frame = 0, start = 0;
  const inks = { Tide:['#c7e0fa','#142f89'], Ember:['#fdc9a0','#96280c'] };

  const edits = DesignLab.draftHistory(document, {
    undo: document.querySelector('#undo'), redo: document.querySelector('#redo'),
    read: () => Object.fromEntries([...previews].map(([id, p]) => [id, p.snapshot()])),
    apply(snapshots) {
      for (const [id, snapshot] of Object.entries(snapshots)) previews.get(id)?.restore(snapshot);
      easingEditor.set(previews.get(printSelect.value).easing());
    }
  });

  // A print owns its draft and easing. Only playback time is shared by default.
  function print(id, name, initial) {
    const draft = structuredClone(initial);
    let curve = DesignLab.easingCurve(draft.easing);
    const el = document.createElement('div');
    el.className = 'editor';
    el.innerHTML = `<div class="poster"><b></b><svg viewBox="0 0 292 316" aria-hidden="true"></svg>
      <span>Form &amp; Field</span><span>16 – 18 May</span></div>
      <label>Title<input type="text" maxlength="20"></label>
      <label>Fan angle<output></output><input type="range" min="5" max="80" step="1"></label>`;
    const [text,slider] = el.querySelectorAll('input');
    const [paper,ink] = inks[draft.tone];
    el.style.setProperty('--paper',paper);
    el.style.setProperty('--ink',ink);
    const title = el.querySelector('b'), output = el.querySelector('output');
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
      setEasing(snapshot.easing);
      update(snapshot.angle);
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
      slider.value = angle;
      output.value = angle + '°';
      slider.setAttribute('aria-valuetext',angle+' degrees');
      draw(frame ? rawProgress(performance.now()) : 1);
    }
    update(draft.angle);
    text.oninput = () => { title.textContent = draft.title = text.value; };
    slider.oninput = () => {
      stop();
      const value = slider.valueAsNumber;
      edits.edit(() => {
        if (link.checked) previews.forEach(p => p.update(value));
        else update(value);
      });
    };
    printSelect.add(new Option(name, id));
    previews.set(id, {update, draw, restore, setEasing, easing: () => draft.easing,
      snapshot: () => ({angle: draft.angle, easing: draft.easing})});
    return { id, name, width:324, height:492, element:el,
      branch() {
        const n = next++;
        return print('draft-'+n,'Study '+n,draft);
      },
      onVisible(isVisible) {
        awake = isVisible;
        if (awake) draw(frame ? rawProgress(performance.now()) : 1);
      },
      cleanup() { previews.delete(id); text.oninput = slider.oninput = null; }
    };
  }
  function rawProgress(time) { return Math.min(1,Math.max(0,(time-start)/850)); }
  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
    previews.forEach(p => p.draw(1));
    easingEditor.mark(1);
  }
  function tick(time) {
    const raw = rawProgress(time);
    previews.forEach(p => p.draw(raw));
    easingEditor.mark(raw);
    frame = raw < 1 ? requestAnimationFrame(tick) : 0;
  }
  function play() {
    stop();
    if (motion.matches) return;
    start = performance.now();
    frame = requestAnimationFrame(tick);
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
  const easingEditor = DesignLab.easing(easingHost, {
    value: selected().easing(), nativeCurve,
    onChange(value) { edits.edit(() => selected().setEasing(value)); }
  });
  const stopFollowing = board.onViewChange((view, id) => {
    printSelect.value = id;
    easingEditor.set(selected().easing());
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
    easingEditor.destroy();
    controls.destroy();
    board.destroy();
  });
})();
