(() => {
  'use strict';
  const lab = window.DesignLab ??= {};
  const clamp = (x, min, max) => Math.max(min, Math.min(x, max));
  const validId = id => typeof id === 'string' && /^[a-zA-Z0-9][\w-]{0,79}$/.test(id);
  const validCoord = x => Number.isFinite(x) && Math.abs(x) <= 100000;
  const close = (a, b) => Math.abs(a - b) < 0.00001;
  const bounded = (x, min, max) => Number.isFinite(x) && x >= min && x <= max;
  const header = 48, gap = 26, label = 34, minZoom = .05, maxZoom = 3;

  function node(tag, cls, text) {
    const el = document.createElement(tag);
    if (cls) el.className = 'dl-board__' + cls;
    if (text != null) el.textContent = text;
    return el;
  }

  // Only the camera and positions of source-defined items cross a reload.
  function readView(key) {
    if (!key) return null;
    try {
      const raw = localStorage.getItem(key);
      if (!raw || raw.length > 24000) return null;
      const s = JSON.parse(raw);
      if (s?.v !== 1 || !validCoord(s.x) || !validCoord(s.y) || !bounded(s.z, minZoom, maxZoom)) return null;
      const points = new Map();
      if (Array.isArray(s.points)) {
        for (const row of s.points.slice(0, 200)) {
          if (Array.isArray(row) && row.length === 3 && validId(row[0]) && validCoord(row[1]) && validCoord(row[2])) {
            points.set(row[0], { x: row[1], y: row[2] });
          }
        }
      }
      return { x: s.x, y: s.y, z: s.z, points };
    } catch { return null; }
  }

  lab.canvas = function canvas(host, {
    id, items, mode = 'freeform', remember = false, columns, onInspect
  }) {
    if (!validId(id) || !['freeform', 'components', 'journey'].includes(mode) ||
        !Array.isArray(items) || !items.length || (columns != null && (!Number.isInteger(columns) || columns < 1))) {
      throw new TypeError('Provide a stable canvas ID, a mode and an array of previews.');
    }
    const free = mode === 'freeform';
    const key = remember ? 'design-lab:view:' + mode + ':' + id : null;
    const prior = readView(key);
    const records = new Map(), groups = new Map(), pointers = new Map();
    const moved = new Set(), viewListeners = new Set();
    const scope = new AbortController();
    const listen = (el, type, fn, opt) => el.addEventListener(type, fn, { ...opt, signal: scope.signal });
    const root = node('section');
    root.className = 'dl-board';
    root.dataset.mode = mode;
    root.setAttribute('aria-label', 'Preview canvas');
    const bar = node('div', 'bar'), stage = node('div', 'stage');
    const plane = node('div', 'plane'), pad = node('div', 'pad');
    pad.tabIndex = 0;
    pad.setAttribute('role', 'group');
    pad.setAttribute('aria-label', 'Canvas background. Use arrows to pan, plus or minus to zoom, 0 to fit and 1 for actual size.');
    const select = node('select', 'jump');
    select.setAttribute('aria-label', 'Open a preview at full size');
    const idle = node('option', '', 'Open a preview');
    idle.value = '';
    select.append(idle);
    const meter = node('output', 'meter');
    meter.setAttribute('aria-label', 'Zoom');
    meter.setAttribute('aria-live', 'off');
    const status = node('span', 'status');
    status.setAttribute('aria-live', 'polite');
    const fallback = node('input', 'fallback');
    fallback.readOnly = true;
    fallback.hidden = true;
    fallback.setAttribute('aria-label', 'Select and copy manually');
    const controls = node('div', 'tools');
    let active = null, solo = null, origin = null, drag = null, pinch = null, bounds, frame = 0, pending = 0;
    let width = 0, height = 0, fitMode = true, disposed = false;
    let view = { x: 0, y: 0, z: 1 };
    const button = (text, title, fn, cls) => {
      const b = node('button', cls, text);
      b.type = 'button';
      b.title = title;
      b.setAttribute('aria-label', title);
      listen(b, 'click', fn);
      return b;
    };
    const back = button('← Back', 'Back to canvas', () => leave(), 'back');
    back.hidden = true;
    const minus = button('−', 'Zoom out', () => zoom(view.z / 1.25));
    const plus = button('+', 'Zoom in', () => zoom(view.z * 1.25));
    controls.append(minus, meter, plus, button('Fit', 'Fit all previews', () => fit()),
      button('Reset', 'Reset view to actual size', () => reset()));
    bar.append(back, select, controls, status, fallback);
    stage.append(pad, plane);
    root.append(bar, stage);

    function persist() {
      if (!key || !width || !height) return;
      const points = [];
      if (free) for (const r of records.values()) {
        if (!r.session && points.length < 200) points.push([r.id, Math.round(r.x), Math.round(r.y)]);
      }
      try { localStorage.setItem(key, JSON.stringify({ v: 1, ...view, points })); } catch { /* Keep the live view. */ }
    }

    function paint() {
      frame = 0;
      if (disposed) return;
      for (const r of moved) {
        r.card.style.left = r.x + 'px';
        r.card.style.top = r.y + 'px';
      }
      moved.clear();
      if (solo) return;
      plane.style.transform = 'translate(' + view.x + 'px,' + view.y + 'px) scale(' + view.z + ')';
      pad.style.backgroundPosition = view.x + 'px ' + view.y + 'px';
      meter.textContent = Math.round(view.z * 100) + '%';
      minus.disabled = close(view.z, minZoom);
      plus.disabled = close(view.z, maxZoom);
    }

    function draw() {
      if (!frame) frame = requestAnimationFrame(paint);
      if (key) {
        clearTimeout(pending);
        pending = setTimeout(persist, 200);
      }
    }

    function camera(x, y, z, fitting = false) {
      view = { x: clamp(x, -100000, 100000), y: clamp(y, -100000, 100000), z: clamp(z, minZoom, maxZoom) };
      fitMode = fitting;
      draw();
    }
    function zoom(scale, px = width / 2, py = height / 2) {
      const z = clamp(scale, minZoom, maxZoom);
      camera(px - (px - view.x) * z / view.z, py - (py - view.y) * z / view.z, z);
    }
    function box() {
      if (bounds) return bounds;
      let left = Infinity, top = Infinity, right = -Infinity, bottom = -Infinity;
      for (const r of records.values()) if (r.shown) {
        left = Math.min(left, r.x);
        top = Math.min(top, r.y - (r.group ? label : 0));
        right = Math.max(right, r.x + r.w);
        bottom = Math.max(bottom, r.y + r.h);
      }
      return bounds = { left, top, w: right - left, h: bottom - top };
    }
    function fit() {
      if (solo || !width || !height) return;
      const b = box();
      const z = clamp(Math.min((width - 44) / b.w, (height - 44) / b.h), minZoom, 1);
      camera((width - b.w * z) / 2 - b.left * z, (height - b.h * z) / 2 - b.top * z, z, true);
    }
    function reset() {
      if (solo) return;
      const b = box();
      camera(22 - b.left, 22 - b.top, 1);
    }
    function resize() {
      // Preview can hide a whole toolbar. Keep the last canvas dimensions for the return trip.
      if (solo) return;
      const w = stage.clientWidth, h = stage.clientHeight;
      if (w === width && h === height) return;
      const dx = w - width, dy = h - height;
      width = w; height = h;
      if (fitMode) fit();
      else camera(view.x + dx / 2, view.y + dy / 2, view.z);
    }

    async function copy(value, description) {
      fallback.hidden = true;
      try {
        await navigator.clipboard.writeText(value);
        if (!disposed) status.textContent = description + ' copied';
      } catch {
        if (disposed) return;
        status.textContent = 'Copy the selected text';
        fallback.value = value;
        fallback.hidden = false;
        fallback.focus({ preventScroll: true });
        fallback.select();
      }
    }
    listen(fallback, 'blur', () => { fallback.hidden = true; status.textContent = ''; });
    function address(r) {
      const fragment = '#lab/' + id + '/' + r.id;
      // Never copy a local filename, credentials, query string or draft settings.
      return /^https?:$/.test(location.protocol) ? location.origin + location.pathname + fragment : fragment;
    }
    function visibility(r) {
      if (!r.onVisible) return;
      const active = !document.hidden && r.shown && (solo ? solo === r :
        (r.intersects || r.card.contains(document.activeElement)));
      if (active !== r.active) {
        r.active = active;
        r.onVisible(active);
      }
    }
    function refresh() { records.forEach(visibility); }
    const observer = typeof IntersectionObserver === 'function' ? new IntersectionObserver(entries => {
      if (disposed) return;
      for (const e of entries) {
        const r = records.get(e.target.dataset.item);
        r.intersects = e.isIntersecting;
        visibility(r);
      }
    }, { root: stage }) : null;
    function position(r, x, y) {
      r.x = clamp(x, -100000, 100000);
      r.y = clamp(y, -100000, 100000);
      moved.add(r);
      bounds = null;
    }
    function place(r, near) {
      const prev = records.get(near) || Array.from(records.values()).at(-1);
      let x = prev ? prev.x + prev.w + gap : 0, y = prev?.y || 0;
      // Only place the newcomer. Never repack a designer's arrangement.
      const byX = Array.from(records.values()).sort((a,b) => a.x - b.x);
      for (const other of byX) {
        if (x < other.x + other.w + gap && x + r.w + gap > other.x &&
            y < other.y + other.h + gap && y + r.h + gap > other.y) x = other.x + other.w + gap;
      }
      if (x > 100000) { x = 0; y = box().top + box().h + gap; }
      position(r, x, y);
    }
    function groupRows() {
      let y = 0;
      for (const group of groups.values()) {
        group.heading.style.top = y + 'px';
        y += label;
        const widest = Math.max(...group.rows.map(r => r.w));
        const count = columns || Math.max(1, Math.floor((width - 20) / (widest + gap)));
        for (let i = 0; i < group.rows.length; i += count) {
          const row = group.rows.slice(i, i + count);
          row.forEach((r, j) => position(r, j * (widest + gap), y));
          y += Math.max(...row.map(r => r.h)) + gap;
        }
        y += 12;
      }
    }

    function current(itemId) {
      const r = records.get(itemId);
      if (!r?.shown) throw new RangeError('Unknown or hidden preview.');
      return r;
    }
    function activate(r) {
      if (!r?.shown || active === r) return;
      active?.card.removeAttribute('data-current');
      active = r;
      r.card.setAttribute('data-current', '');
      if (!solo) viewChanged();
    }
    function viewChanged() {
      viewListeners.forEach(update => update(solo ? 'preview' : 'canvas', active.id));
    }
    function goTo(itemId) {
      const r = current(itemId);
      if (solo) leave(false);
      activate(r);
      const z = clamp(Math.min((width - 28) / r.w, (height - 28) / r.h), minZoom, 1);
      camera((width - r.w*z)/2 - r.x*z, (height - r.h*z)/2 - r.y*z, z);
      r.open.focus({ preventScroll: true });
    }
    function inspect(itemId, from = document.activeElement) {
      const r = current(itemId);
      if (solo === r) return;
      // Only the first step owns the return to Canvas. A journey can continue in Preview.
      if (!solo) origin = from instanceof HTMLElement && from !== document.body ? from : r.open;
      solo = r;
      activate(r);
      drag = pinch = null;
      pointers.clear();
      root.classList.add('dl-board--solo');
      plane.style.transform = 'none';
      records.forEach(entry => { entry.card.hidden = entry !== r; });
      groups.forEach(g => { g.heading.hidden = true; });
      controls.hidden = select.hidden = pad.hidden = true;
      back.hidden = false;
      status.textContent = r.name;
      stage.scrollTo(0, 0);
      back.focus({ preventScroll: true });
      refresh();
      onInspect?.(r.id);
      viewChanged();
    }
    function leave(returnFocus = true) {
      if (!solo) return;
      const r = solo;
      solo = null;
      stage.scrollTo(0,0);
      root.classList.remove('dl-board--solo');
      records.forEach(entry => { entry.card.hidden = !entry.shown; });
      groups.forEach(g => { g.heading.hidden = false; });
      controls.hidden = select.hidden = pad.hidden = false;
      back.hidden = true;
      status.textContent = '';
      cancelAnimationFrame(frame);
      paint();
      if (returnFocus) {
        const source = origin?.closest('.dl-board__item');
        const restore = origin?.getClientRects().length && (!source || source === r.card);
        (restore ? origin : r.open).focus({ preventScroll: true });
      }
      refresh();
      onInspect?.(null);
      viewChanged();
      resize();
    }
    function visibleIds(ids) {
      if (mode !== 'journey') throw new Error('Filtering is for journey steps.');
      const chosen = new Set(ids);
      if (!chosen.size || [...chosen].some(k => !records.has(k))) throw new RangeError('Invalid journey path.');
      if (solo && !chosen.has(solo.id)) leave(false);
      for (const r of records.values()) {
        r.shown = chosen.has(r.id);
        r.option.hidden = r.option.disabled = !r.shown;
        r.card.hidden = !r.shown || (!!solo && r !== solo);
      }
      if (!active?.shown) activate(records.get(chosen.values().next().value));
      bounds = null;
      refresh();
      fit();
    }
    function followLink() {
      const prefix = '#lab/' + id + '/';
      if (!location.hash.startsWith(prefix)) return;
      const r = records.get(location.hash.slice(prefix.length));
      if (!r || r.session) return;
      if (!r.shown) visibleIds(records.keys());
      goTo(r.id);
      inspect(r.id, r.open);
    }
    function labelFor(name, except) {
      if (typeof name !== 'string' || !name.trim() || name.trim().length > 80) throw new TypeError('Give each preview a short name.');
      name = name.trim();
      for (const r of records.values()) {
        if (r !== except && r.name.toLowerCase() === name.toLowerCase()) throw new Error('Preview names must be unique.');
      }
      return name;
    }
    function rename(itemId, name) {
      const r = current(itemId);
      r.name = labelFor(name, r);
      r.option.textContent = r.name;
      r.title.textContent = r.name;
      r.title.title = 'Copy name · ' + r.name;
      r.card.setAttribute('aria-label',r.name);
      for (const [el,verb] of [[r.open,'Inspect'],[r.title,'Copy name'],[r.move,'Move'],[r.link,'Copy link to'],[r.fork,'Try another from']]) {
        el?.setAttribute('aria-label', verb + ' ' + r.name);
      }
      if (r === solo) status.textContent = r.name;
    }
    function insert(item, near, session) {
      const { id: itemId, element, width: w = 320, height: h = 280 } = item;
      if (!validId(itemId) || records.has(itemId) || !(element instanceof HTMLElement) ||
          element.contains(host) || root.contains(element) || !bounded(w, 220, 4096) || !bounded(h, 48, 8192)) {
        throw new TypeError('Each item needs a unique ID, its own element and bounded dimensions.');
      }
      const name = labelFor(item.name);
      const card = node('article','item');
      card.dataset.item = itemId;
      card.style.width = w + 'px';
      const top = node('div','head'), content = node('div','content');
      content.style.setProperty('--dl-item-height', h + 'px');
      const r = { id: itemId, name, w, h: h + header, card, element, session, shown: true,
        onVisible: item.onVisible, intersects: !observer, cleanup: item.cleanup };
      const option = node('option','',name);
      r.option = option;
      option.value = itemId;
      select.append(option);
      if (free) {
        r.move = button('⠿','Move',() => {},'handle');
        r.move.setAttribute('aria-description','Drag or use the arrow keys to move. Shift moves farther.');
        listen(r.move, 'pointerdown', e => begin(e, r));
        listen(r.move, 'keydown', e => arrows(e,r));
        top.append(r.move);
      }
      r.title = button(name,'Copy name',() => copy(r.name,'Name'),'name');
      top.append(r.title);
      if (free && item.branch) {
        r.fork = button('+','Try another',() => {
          const next = item.branch(r.id);
          if (next) add(next, r.id);
        },'new');
        top.append(r.fork);
      }
      if (!session) {
        r.link = button('Link','Copy link',() => copy(address(r),'Link'),'link');
        top.append(r.link);
      }
      r.open = button('Open','Inspect',() => inspect(r.id,r.open),'open');
      top.append(r.open);
      if (element.parentNode) {
        r.marker = document.createComment('preview');
        element.before(r.marker);
      }
      content.append(element);
      card.append(top,content);
      if (mode === 'components') {
        r.group = String(item.group || 'Variants');
        if (!groups.has(r.group)) {
          const heading = node('h3','group',r.group);
          groups.set(r.group,{heading,rows:[]});
          plane.append(heading);
        }
        groups.get(r.group).rows.push(r);
      } else {
        const point = !session && prior?.points.get(itemId);
        if (free && point) position(r,point.x,point.y);
        else if (near) place(r,near);
        else if (validCoord(item.x) && validCoord(item.y)) position(r,item.x,item.y);
        else if (session) place(r,near);
        else r.unplaced = true;
      }
      records.set(r.id, r);
      plane.append(card);
      rename(r.id,name);
      if (r.onVisible) observer?.observe(card);
    }
    function add(item, near) {
      if (!free || solo) throw new Error('Add drafts from the freeform canvas.');
      insert(item, near, true);
      goTo(item.id);
      refresh();
      return item.id;
    }

    function arrows(e, item) {
      if (e.altKey || e.metaKey || e.ctrlKey || e.isComposing) return;
      const delta = { ArrowDown:[0,1],ArrowUp:[0,-1],ArrowRight:[1,0],ArrowLeft:[-1,0] }[e.key];
      if (!delta) return;
      e.preventDefault();
      const [dx,dy] = delta.map(n => n * (e.shiftKey ? 48 : item ? 4 : 16));
      if (item) {
        position(item,item.x+dx,item.y+dy);
        fitMode = false;
        draw();
      } else camera(view.x+dx,view.y+dy,view.z);
    }
    function midpoint() {
      const [a,b] = pointers.values();
      const rect = stage.getBoundingClientRect();
      return { x:(a.x+b.x)/2 - rect.left, y:(a.y+b.y)/2 - rect.top,
        distance:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y)) };
    }
    function begin(e, item) {
      if (solo || e.button !== 0 || pointers.size >= 2 || (drag && (item || drag.item))) return;
      const target = e.currentTarget;
      target.setPointerCapture(e.pointerId);
      target.focus({preventScroll:true});
      pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
      if (pointers.size === 2) {
        pinch = { ...midpoint(), view };
      } else {
        drag = { item, x: e.clientX, y: e.clientY, ox: item?.x ?? view.x, oy: item?.y ?? view.y };
      }
    }
    function move(e) {
      if (!pointers.has(e.pointerId) || !drag) return;
      pointers.set(e.pointerId, {x:e.clientX,y:e.clientY});
      if (pinch) {
        const mid = midpoint(), v = pinch.view;
        const z = clamp(v.z*mid.distance/pinch.distance,minZoom,maxZoom);
        camera(mid.x-(pinch.x-v.x)*z/v.z, mid.y-(pinch.y-v.y)*z/v.z,z);
      } else {
        const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
        if (!drag.item) camera(drag.ox+dx,drag.oy+dy,view.z);
        else {
          position(drag.item,drag.ox+dx/view.z,drag.oy+dy/view.z);
          fitMode = false;
          draw();
        }
      }
    }
    function end(e) {
      if (!pointers.delete(e.pointerId)) return;
      pinch = null;
      const [left] = pointers.values();
      drag = left ? { ...left, ox:view.x, oy:view.y } : null;
    }
    listen(pad,'pointerdown',e => begin(e,null));
    listen(stage,'pointerdown',e => {
      if (!solo) activate(records.get(e.target.closest('.dl-board__item')?.dataset.item));
    }, {capture:true});
    listen(stage,'pointermove',move);
    for (const event of ['pointerup','pointercancel','lostpointercapture']) listen(stage,event,end);
    listen(pad,'wheel',e => {
      if (e.metaKey || e.altKey) return;
      e.preventDefault();
      const rect = stage.getBoundingClientRect();
      const delta = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? height : 1);
      zoom(view.z * Math.exp(-clamp(delta,-300,300)*.002),e.clientX-rect.left,e.clientY-rect.top);
    },{passive:false});
    listen(pad,'keydown',e => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      arrows(e,null);
      if (['+','=','-','0','1'].includes(e.key)) {
        e.preventDefault();
        if (e.key === '0') fit();
        else if (e.key === '1') reset();
        else zoom(view.z*(e.key === '-' ? .8 : 1.25));
      }
    });
    listen(select,'change',() => {
      const next = select.value;
      select.value = '';
      if (next) inspect(next,select);
    });
    listen(back,'keydown',e => {
      if (e.key === 'Escape' && !e.defaultPrevented) leave();
    });
    listen(stage,'focusin',e => {
      if (solo || e.target === pad) return;
      const r = records.get(e.target.closest('.dl-board__item')?.dataset.item);
      if (!r) return;
      activate(r);
      visibility(r);
      if (frame || !e.target.matches(':focus-visible') || e.target.closest('dialog,[popover]')) return;
      const rect = e.target.getBoundingClientRect(), box = stage.getBoundingClientRect();
      const shift = (a,b,size) => a < 4 ? 6-a : b > size-4 ? size-b-6 : 0;
      const dx = shift(rect.left-box.left,rect.right-box.left,width);
      const dy = shift(rect.top-box.top,rect.bottom-box.top,height);
      if (dx || dy) camera(view.x+dx,view.y+dy,view.z);
    });
    listen(stage,'focusout',e => {
      const r = records.get(e.target.closest('.dl-board__item')?.dataset.item);
      if (r?.onVisible) queueMicrotask(() => { if (!disposed) visibility(r); });
    });
    listen(document,'visibilitychange',refresh);
    listen(window,'hashchange',followLink);
    listen(window,'pagehide',persist);
    const resizeObserver = new ResizeObserver(resize);
    function destroy(save = true) {
      if (disposed) return;
      if (save) persist();
      disposed = true;
      scope.abort();
      resizeObserver.disconnect();
      observer?.disconnect();
      cancelAnimationFrame(frame);
      clearTimeout(pending);
      for (const r of records.values()) {
        if (r.active) r.onVisible?.(false);
        if (r.marker) r.marker.replaceWith(r.element);
        else r.element.remove();
        r.cleanup?.();
      }
      root.remove();
      records.clear();
      viewListeners.clear();
      groups.clear();
      moved.clear();
      pointers.clear();
    }
    try {
      host.append(root);
      width = stage.clientWidth;
      height = stage.clientHeight;
      for (const item of items) insert(item,null,false);
      activate(records.get(items[0].id));
      if (mode === 'components') groupRows();
      // Place saved and explicitly positioned items first, even after source reordering.
      else {
        const waiting = Array.from(records.values()).filter(r => r.unplaced);
        for (const r of waiting) records.delete(r.id);
        for (const r of waiting) {
          place(r);
          records.set(r.id,r);
        }
      }
      const visible = prior && Array.from(records.values()).some(r =>
        prior.x+r.x*prior.z < width && prior.x+(r.x+r.w)*prior.z > 0 &&
        prior.y+r.y*prior.z < height && prior.y+(r.y+r.h)*prior.z > 0);
      if (visible) camera(prior.x,prior.y,prior.z);
      else fit();
      cancelAnimationFrame(frame);
      paint();
      resizeObserver.observe(stage);
      refresh();
      followLink();
    } catch (error) {
      destroy(false);
      throw error;
    }
    return { add, rename, fit, reset, goTo, inspect, back: leave, visibleIds,
      select: itemId => solo ? inspect(itemId) : activate(current(itemId)),
      preview: trigger => inspect(active.id, trigger),
      onViewChange(update) {
        update(solo ? 'preview' : 'canvas', active.id);
        viewListeners.add(update);
        return () => viewListeners.delete(update);
      },
      destroy: () => destroy(), getView: () => ({ ...view, solo: solo?.id ?? null }),
      positionOf: itemId => {
        const r = current(itemId);
        return {x:r.x, y:r.y};
      }
    };
  };
})();
