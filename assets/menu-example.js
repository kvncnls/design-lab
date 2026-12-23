(() => {
  'use strict';
  const preview = document.querySelector('#preview');
  const toggle = document.querySelector('#toggle');
  const choices = document.querySelector('#choices');
  const items = [...choices.children];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const original = {
    enter: {duration: 270, start: 0, stagger: 50, blur: 4, easing: 'ease-out'},
    exit: {duration: 180, start: 0, stagger: 33, blur: 4, easing: 'ease-in'}
  };
  const draft = structuredClone(original);
  const rateButtons = [...document.querySelectorAll('#playback-rate button')];
  const copyButton = document.querySelector('#copy-changes');
  const copyPreview = document.querySelector('#copy-preview');
  const copyStatus = document.querySelector('#copy-status');
  const fields = [
    {key: 'duration', label: 'duration', unit: 'ms'},
    {key: 'start', label: 'start time', unit: 'ms'},
    {key: 'stagger', label: 'stagger', unit: 'ms'},
    {key: 'blur', label: 'blur', unit: 'px'},
    {key: 'easing', label: 'easing', unit: ''}
  ];
  let playbackRate = 1;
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

  function show(open, replay = false, values = draft[open ? 'enter' : 'exit']) {
    const {duration, start, stagger, blur, easing} = values;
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
      const animation = item.animate([starts[index], open ? shown : hidden], {
        duration, easing, delay: interrupted ? 0 : start + rank * stagger, fill: 'backwards'
      });
      animation.playbackRate = playbackRate;
      return animation;
    });
    animations[open ? 0 : items.length - 1].onfinish = settle;
  }

  function setPlaybackRate(next) {
    playbackRate = next;
    for (const button of rateButtons) {
      const selected = Number(button.dataset.rate) === playbackRate;
      button.setAttribute('aria-pressed', String(selected));
    }
    for (const animation of animations) animation.playbackRate = playbackRate;
  }

  function changedValues(direction) {
    return fields.filter(({key}) => draft[direction][key] !== original[direction][key]);
  }

  function buildPrompt() {
    const lines = ['Preview the following changes to the palette menu.'];
    for (const direction of ['enter', 'exit']) {
      const changes = changedValues(direction);
      if (!changes.length) continue;
      const values = changes.map(({key, label, unit}) => {
        const value = draft[direction][key];
        return `${label} ${value}${unit ? ' ' + unit : ''}`;
      });
      const joined = new Intl.ListFormat('en').format(values);
      lines.push(`On ${direction} use ${joined}.`);
    }
    if (lines.length === 1) return '';
    lines.push('Keep the other settings and palette. Leave product defaults unchanged.');
    return lines.join('\n');
  }

  async function copyChanges() {
    const prompt = buildPrompt();
    if (!prompt) {
      copyStatus.textContent = 'No changes to copy.';
      return;
    }
    copyPreview.value = prompt;
    copyPreview.hidden = true;
    let copied = false;
    if (navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(prompt);
        copied = true;
      } catch {}
    }
    if (copyPreview.value !== prompt) return;
    if (!copied) {
      copyPreview.hidden = false;
      copyPreview.focus({preventScroll: true});
      copyPreview.select();
      try { copied = document.execCommand('copy'); } catch {}
      if (copied) {
        copyButton.focus({preventScroll: true});
        copyPreview.hidden = true;
      }
      else copyStatus.textContent = 'Copy unavailable. Please select the prompt.';
    }
    if (copied) copyStatus.textContent = 'Copied.';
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

  for (const button of rateButtons) {
    button.onclick = () => setPlaybackRate(Number(button.dataset.rate));
  }
  copyButton.onclick = () => { void copyChanges(); };

  const settings = DesignLab.motionControls(document.querySelector('#settings'), {
    values: draft,
    baseline: original,
    onChange(direction, next) {
      draft[direction] = next;
      copyStatus.textContent = '';
      copyPreview.value = '';
      copyPreview.hidden = true;
    },
    onReplay(direction) { show(direction === 'enter', true); },
    onReplayOriginal(direction, values) { show(direction === 'enter', true, values); }
  });
  setPlaybackRate(playbackRate);
  reduced.addEventListener('change', settle);
  settle();
  window.addEventListener('pagehide', event => {
    settle();
    if (event.persisted) return;
    reduced.removeEventListener('change', settle);
    settings.destroy();
  });
})();
