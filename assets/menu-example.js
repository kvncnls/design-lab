(() => {
  'use strict';

  const lab = window.DesignLab ??= {};
  const clone = structuredClone;
  const $ = selector => document.querySelector(selector);
  const preview = $('#preview');
  const toggle = $('#toggle');
  const choices = $('#choices');
  const items = [...choices.children];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const settingsHost = $('#settings');
  const footerHost = $('#lab-footer');
  const linkProperty = $('#link-property');
  const projectStatus = $('#project-status');
  const original = clone(lab.menuSettings.defaults);
  const valid = lab.menuSettings.valid;
  const rateButtons = [...document.querySelectorAll('#playback-rate button')];
  const copyButton = $('#copy-changes');
  const copyPreview = $('#copy-preview');
  const copyStatus = $('#copy-status');
  const fields = [
    {key: 'duration', label: 'duration', unit: 'ms'},
    {key: 'start', label: 'start time', unit: 'ms'},
    {key: 'stagger', label: 'stagger', unit: 'ms'},
    {key: 'blur', label: 'blur', unit: 'px'},
    {key: 'easing', label: 'easing', unit: ''}
  ];
  let playbackRate = 1;
  let animations = [];
  let session;
  let motionPanel, tools;
  let renderedValues = clone(original);
  let comparing = false;

  function settle() {
    for (const animation of animations) {
      animation.onfinish = null;
      animation.cancel();
    }
    animations = [];
    choices.hidden = choices.inert;
    $('#reduced').hidden = !reduced.matches;
  }

  function show(open, replay = false, values = renderedValues) {
    const settings = values?.[open ? 'enter' : 'exit'] ?? original[open ? 'enter' : 'exit'];
    const {duration, start, stagger, blur, easing} = settings;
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

  function draftValues() {
    return session ? session.draft : clone(renderedValues);
  }

  function savedValues() {
    return session ? session.saved : clone(original);
  }

  function changedValues(direction) {
    const draft = draftValues()[direction];
    const saved = savedValues()[direction];
    return fields.filter(({key}) => draft?.[key] !== saved?.[key]);
  }

  function buildPrompt() {
    const lines = ['Preview the following changes to the palette menu.'];
    const draft = draftValues();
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

  function clearCopy() {
    copyStatus.textContent = '';
    copyPreview.value = '';
    copyPreview.hidden = true;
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

  function setMotionEditingDisabled(disabled) {
    for (const row of settingsHost.querySelectorAll('.dl-controls-row')) row.inert = disabled;
    settingsHost.classList.toggle('is-comparing', disabled);
    linkProperty.disabled = disabled;
  }

  function motionChange(direction, next, key, reset = false) {
    if (comparing || !session) return;
    const candidate = session.draft;
    candidate[direction] = clone(next);
    // A full direction reset is intentionally independent, even when linking is on.
    if (!reset && linkProperty.value && key && key === linkProperty.value) {
      const other = direction === 'enter' ? 'exit' : 'enter';
      candidate[other] = {...candidate[other], [key]: next[key]};
    }
    session.edit(candidate);
  }

  function describe(path) {
    const [direction, key] = path.split('.');
    const field = fields.find(field => field.key === key);
    return {label: (direction === 'enter' ? 'Enter ' : 'Exit ') + field.label, unit: field.unit};
  }

  function render(values, meta = {}) {
    const {saved = savedValues(), comparing: active = false, reason = 'edit'} = meta;
    renderedValues = clone(values);
    comparing = Boolean(active);
    if (!motionPanel) {
      motionPanel = lab.motionControls(settingsHost, {
        values: renderedValues,
        baseline: saved,
        onChange: motionChange,
        onReplay(direction) {
          show(direction === 'enter', true);
        },
        onReplayOriginal(direction, initial) {
          show(direction === 'enter', true, {[direction]: initial});
        }
      });
    } else {
      if (reason === 'save' || reason === 'refresh') {
        motionPanel.setBaseline(saved);
      }
      motionPanel.set(renderedValues);
    }
    setMotionEditingDisabled(comparing);
    if (!comparing && reason !== 'initial' && reason !== 'compare') clearCopy();
    // Live field edits keep the current animation and pending gesture intact. All other
    // session transitions replay the current menu state with the rendered values.
    if (reason !== 'initial' && reason !== 'edit') {
      show(toggle.getAttribute('aria-expanded') === 'true', true, renderedValues);
    }
  }

  toggle.onclick = () => show(choices.inert, false);
  for (const item of items) {
    item.onclick = () => {
      preview.dataset.palette = item.dataset.palette;
      toggle.querySelector('span').textContent = item.textContent;
      for (const option of items) option.setAttribute('aria-pressed', String(option === item));
      show(false, false);
    };
  }
  preview.onclick = event => {
    if (!choices.inert && !event.target.closest('.picker')) show(false, false);
  };
  preview.onkeydown = event => {
    if (event.key === 'Escape' && !choices.inert) show(false, false);
  };
  for (const button of rateButtons) button.onclick = () => setPlaybackRate(Number(button.dataset.rate));
  copyButton.onclick = () => { void copyChanges(); };
  setPlaybackRate(playbackRate);
  settle();

  async function init() {
    let project = null;
    if (location.pathname === '/lab/menu/' && /^https?:$/.test(location.protocol)) {
      const host = $('#lab-entry');
      if ('showPopover' in host) {
        $('main').classList.add('project-study');
        tools = lab.controls(host, {placement: 'floating', title: 'Design Lab', shortcut: 'Shift+H'});
        tools.body.append($('#motion-tools'), settingsHost, $('#reduced'), projectStatus, footerHost);
        // Keep the inspector open when trying the real menu.
        const popover = host.querySelector('[popover]');
        popover.popover = 'manual';
        popover.showPopover();
      }
      try {
        const candidate = await lab.projectSettings('./settings');
        if (!valid(candidate.values)) throw new Error('Invalid project settings.');
        project = {...candidate, usage: 'Menu study only'};
      } catch {
        projectStatus.hidden = false;
        projectStatus.textContent = 'Project settings are unavailable. Use Export JSON to keep this draft.';
      }
    }
    session = lab.tuning(footerHost, {
      scope: document,
      id: 'menu-motion',
      version: 1,
      saved: project?.values ?? original,
      validate: valid,
      describe,
      share: true,
      project,
      render
    });
    setPlaybackRate(playbackRate);
  }

  reduced.addEventListener('change', settle);
  void init();
  window.addEventListener('pagehide', event => {
    settle();
    if (event.persisted) return;
    reduced.removeEventListener('change', settle);
    motionPanel?.destroy();
    session?.destroy();
    tools?.destroy();
  });
})();
