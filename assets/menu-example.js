(() => {
  'use strict';
  const preview = document.querySelector('#preview');
  const toggle = document.querySelector('#toggle');
  const choices = document.querySelector('#choices');
  const items = [...choices.children];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const draft = {
    enter: {duration: 270, start: 0, stagger: 50, blur: 4, easing: 'ease-out'},
    exit: {duration: 180, start: 0, stagger: 33, blur: 4, easing: 'ease-in'}
  };
  let animations = [];

  function settle() {
    for (const animation of animations) {
      animation.onfinish = null;
      animation.cancel();
    }
    animations = [];
    choices.hidden = choices.inert;
    document.querySelector('#reduced').hidden = !reduced.matches;
  }

  function show(open, replay = false) {
    const {duration, start, stagger, blur, easing} = open ? draft.enter : draft.exit;
    const shown = {opacity: 1, visibility: 'visible', transform: 'translateY(0)', filter: 'blur(0px)'};
    const hidden = {opacity: 0, visibility: 'hidden', transform: 'translateY(14px)', filter: 'blur(' + blur + 'px)'};
    // Replay starts at a known endpoint. A real reversal continues from the visible frame.
    const interrupted = !replay && animations.length > 0;
    const starts = items.map(item => {
      if (!interrupted) return open ? hidden : shown;
      const {opacity, visibility, transform, filter} = getComputedStyle(item);
      return {opacity, visibility, transform, filter};
    });
    if (!open && choices.contains(document.activeElement)) toggle.focus({preventScroll: true});
    toggle.setAttribute('aria-expanded', String(open));
    choices.inert = !open;
    settle();
    if (reduced.matches || (!duration && !start && !stagger)) return;

    choices.hidden = false;
    animations = items.map((item, index) => {
      const rank = open ? items.length - 1 - index : index;
      return item.animate([starts[index], open ? shown : hidden], {
        duration, easing, delay: interrupted ? 0 : start + rank * stagger, fill: 'backwards'
      });
    });
    animations[open ? 0 : items.length - 1].onfinish = settle;
  }

  toggle.onclick = () => show(choices.inert);
  for (const item of items) {
    item.onclick = () => {
      preview.dataset.palette = item.dataset.palette;
      toggle.querySelector('span').textContent = item.textContent;
      for (const option of items) option.setAttribute('aria-pressed', String(option === item));
      show(false);
    };
  }
  preview.onclick = event => {
    if (!choices.inert && !event.target.closest('.picker')) show(false);
  };
  preview.onkeydown = event => {
    if (event.key === 'Escape' && !choices.inert) show(false);
  };

  const settings = DesignLab.motionControls(document.querySelector('#settings'), {
    values: draft,
    onChange(direction, next) { draft[direction] = next; },
    onReplay(direction) { show(direction === 'enter', true); }
  });
  reduced.addEventListener('change', settle);
  settle();
  window.addEventListener('pagehide', event => {
    settle();
    if (event.persisted) return;
    reduced.removeEventListener('change', settle);
    settings.destroy();
  });
})();
