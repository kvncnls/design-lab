(() => {
  'use strict';
  const lab = window.DesignLab ??= {};

  // Render the baseline at the current time. Never swap the draft to compare.
  lab.holdToCompare = function holdToCompare(button, showOriginal) {
    const doc = button.ownerDocument;
    const win = doc.defaultView;
    const controller = new AbortController();
    const listen = (target, type, handler) =>
      target.addEventListener(type, handler, {signal: controller.signal});
    let held = null;

    function start(source) {
      if (held !== null) return;
      held = source;
      button.setAttribute('aria-pressed', 'true');
      showOriginal(true);
    }
    function release() {
      if (held === null) return;
      const source = held;
      held = null;
      if (typeof source === 'number' && button.hasPointerCapture(source)) {
        button.releasePointerCapture(source);
      }
      button.setAttribute('aria-pressed', 'false');
      showOriginal(false);
    }
    button.setAttribute('aria-pressed', 'false');
    listen(button, 'pointerdown', event => {
      if (!event.isPrimary || event.button !== 0 || held !== null) return;
      button.setPointerCapture(event.pointerId);
      start(event.pointerId);
    });
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
      listen(button, type, event => { if (event.pointerId === held) release(); });
    }
    listen(button, 'contextmenu', event => event.preventDefault());
    listen(button, 'keydown', event => {
      if (event.isComposing || event.ctrlKey || event.metaKey || event.altKey) return;
      if (event.key !== ' ' && event.key !== 'Enter') return;
      event.preventDefault();
      if (!event.repeat) start(event.key);
    });
    listen(win, 'keyup', event => { if (held === event.key) release(); });
    listen(win, 'keydown', event => { if (event.key === 'Escape') release(); });
    listen(button, 'blur', release);
    listen(win, 'blur', release);
    listen(win, 'pagehide', release);
    listen(doc, 'visibilitychange', () => { if (doc.hidden) release(); });
    return {destroy() { controller.abort(); release(); }};
  };
})();
