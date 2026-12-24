(() => {
  'use strict';
  const kind = document.body.dataset.study;
  const poster = kind === 'poster';
  const {concepts, fields, render} = window.study;
  const defaults = Object.fromEntries(fields.map(field => [field.key, field.value]));
  if (poster) defaults.seed = 1628;
  const conceptsForBrief = concepts.map(c => ({...defaults, concept: c.id, execution: c.executions[0].id}));
  const conceptOf = draft => concepts.find(c => c.id === draft.concept);
  const executionOf = draft => conceptOf(draft).executions.find(e => e.id === draft.execution);
  const executionsFor = draft => conceptOf(draft).executions.map(e => ({...draft, execution: e.id}));
  const same = (a, b) => Object.keys(a).length === Object.keys(b).length &&
    Object.keys(b).every(key => a[key] === b[key]);

  // Accept only the authored directions, tested ranges and fixture for this renderer version.
  function validate(level, options, parent, parentLevel) {
    if (!options.every(item => item && typeof item === 'object' && !Array.isArray(item))) return false;
    if (level === 'variation') {
      const [draft] = options;
      return ['execution', 'variation'].includes(parentLevel) && options.length === 1 &&
        draft.concept === parent.concept && draft.execution === parent.execution &&
        Object.keys(draft).length === Object.keys(parent).length &&
        (!poster || (Number.isInteger(draft.seed) && draft.seed >= 1 && draft.seed <= 999999)) &&
        fields.every(({key,min,max,step}) => Number.isFinite(draft[key]) &&
          draft[key] >= min && draft[key] <= max && Number.isInteger((draft[key] - min) / step));
    }
    if (level === 'concept' ? parent !== null : parentLevel !== 'concept') return false;
    const expected = parent ? executionsFor(parent) : conceptsForBrief;
    return expected.length === options.length && options.every((item, i) => same(item, expected[i]));
  }
  const book = DesignLab.rounds({study: kind, version: 1, choices: conceptsForBrief, validate});
  const $ = selector => document.querySelector(selector);
  const stage = $('#stage');
  const explorer = $('#explorer');
  explorer.innerHTML = `
    <label class="round-label">Round <select id="round" class="dl-input"></select></label>
    <button id="parent" class="text-link dl-button dl-ghost"></button>
    <h2 id="question" tabindex="-1"></h2>
    <div id="options" role="group" aria-labelledby="question"></div>
    <div id="tools"></div>
    <p id="cost" aria-live="polite"></p>
    <button id="branch" class="dl-button dl-primary"></button>
    <a class="jump" href="#stage">View preview ↑</a>
    <div class="files">
      ${poster ? '<button id="svg" class="dl-button dl-ghost">Export SVG</button>' : ''}
      <button id="export" class="dl-button dl-ghost">Export JSON</button>
      <button id="open" class="dl-button dl-ghost">Open JSON</button>
      <input type="file" id="file" accept=".json,application/json" hidden>
    </div>
    <p class="storage">Rounds last until reload. Export JSON to reopen ${poster
      ? 'the artwork and its settings.' : 'the designs. Session choices stay in the preview.'}</p>
    <p id="message" role="status"></p>`;

  const picker = $('#round'), parent = $('#parent'), options = $('#options'), message = $('#message');
  const previews = new Map(), editors = new Map();
  let visible;
  const nameAt = (row, i) => row.level === 'concept'
    ? conceptOf(row.choices[i]).name : executionOf(row.choices[i]).name;

  // A UI instance keeps its own live interaction state. Only design values travel in JSON.
  function showPreview(key, draft) {
    if (visible) visible.hidden = true;
    if (!previews.has(key)) {
      const host = document.createElement('div');
      host.className = kind + '-preview';
      stage.append(host);
      previews.set(key, host);
    }
    visible = previews.get(key);
    visible.hidden = false;
    render(visible, draft);
  }

  function tune(initial, original) {
    const host = document.createElement('div');
    host.innerHTML = `
      <div class="tune-bar">
        <span class="dl-history"><button>Undo</button><button>Redo</button></span>
        ${poster ? '<button class="roll dl-button dl-ghost">New variation</button>' : ''}
      </div>
      <div class="settings"></div>
      ${poster ? '<p class="seed" aria-live="polite"></p><div class="recent" role="group" aria-label="Recent seeds"></div>' : ''}`;
    const [undo, redo, roll] = host.querySelectorAll('button');
    let draft = initial;
    const recent = [];
    const history = DesignLab.draftHistory(host, {read: () => draft, apply: refresh, undo, redo});
    const controls = DesignLab.controls(host.querySelector('.settings'), {
      fields: fields.map(field => ({...field, type: 'range'})), values: draft, baseline: original,
      onChange: values => history.edit(() => refresh({...draft, ...values}, false))
    });
    function refresh(next, sync = true) {
      book.edit(next);
      const oldSeed = draft.seed;
      draft = next;
      if (sync) controls.set(draft);
      render(visible, draft);
      if (poster && oldSeed !== draft.seed) showSeed(oldSeed);
    }
    function showSeed(last) {
      host.querySelector('.seed').textContent = 'Seed ' + draft.seed;
      const list = host.querySelector('.recent');
      if (last === undefined) return;
      if (recent.includes(draft.seed)) recent.splice(recent.indexOf(draft.seed), 1);
      recent.unshift(last);
      if (recent.length > 3) recent.pop();
      list.replaceChildren('Recent');
      for (const seed of recent) {
        const button = document.createElement('button');
        button.className = 'dl-button dl-ghost';
        button.textContent = seed;
        button.setAttribute('aria-label', 'Use seed ' + seed);
        button.onclick = () => {
          history.edit(() => refresh({...draft, seed}));
          roll.focus({preventScroll: true});
        };
        list.append(button);
      }
    }
    if (poster) {
      showSeed();
      roll.onclick = () => history.edit(() => refresh({...draft,
        seed: 1 + (draft.seed + Math.floor(Math.random() * 999998)) % 999999}));
    }
    return {host, destroy() { history.destroy(); controls.destroy(); }};
  }

  function show(focus = false) {
    const {rounds, active} = book.snapshot();
    const row = rounds[active], {level, pick, choices, from} = row;
    const current = choices[pick], variation = level === 'variation';
    const source = from && rounds[from[0]].choices[from[1]];
    message.textContent = '';
    picker.replaceChildren(...rounds.map((item, id) => {
      const title = item.level === 'concept' ? 'Concepts' :
        item.level === 'execution' ? conceptOf(item.choices[0]).name : executionOf(item.choices[0]).name;
      return new Option(`${id + 1} · ${title}${item.from ? '  ←  ' + (item.from[0] + 1) : ''}`, id);
    }));
    picker.value = active;
    parent.hidden = !from;
    if (from) {
      parent.textContent = `← Round ${from[0] + 1} · ${nameAt(rounds[from[0]], from[1])}`;
      parent.onclick = () => { book.select(...from); show(true); };
    }
    $('#question').textContent = level === 'concept' ? 'Choose a concept' :
      level === 'execution' ? 'Try an execution' : poster ? 'Tune the poster' : 'Tune the layout';
    options.replaceChildren();
    options.hidden = variation;
    $('#tools').replaceChildren();
    $('#cost').textContent = '';

    function choose(i) {
      book.select(active, i);
      showPreview(active + '-' + i, choices[i]);
      if (variation) return;
      const details = level === 'concept' ? conceptOf(choices[i]) : executionOf(choices[i]);
      [...options.children].forEach((button, j) => button.setAttribute('aria-pressed', i === j));
      $('#cost').textContent = details.cost;
    }
    if (!variation) choices.forEach((draft, i) => {
      const idea = level === 'concept' ? conceptOf(draft) : executionOf(draft);
      const button = document.createElement('button');
      button.className = 'dl-button';
      const name = document.createElement('strong'), gain = document.createElement('span');
      name.textContent = idea.name;
      gain.textContent = idea.gain;
      button.append(name, gain);
      button.onclick = () => choose(i);
      options.append(button);
    });
    choose(pick);
    if (variation) {
      if (book.locked()) {
        editors.get(active)?.destroy();
        editors.delete(active);
        const summary = fields.map(f => f.label + ' ' + current[f.key] + f.unit);
        if (poster) summary.push('Seed ' + current.seed);
        $('#tools').textContent = summary.join(' · ');
        $('#cost').textContent = 'This version is a source for a later round. Branch to keep editing.';
      } else {
        if (!editors.has(active)) editors.set(active, tune(current, source));
        $('#tools').append(editors.get(active).host);
      }
    }
    $('#branch').textContent = level === 'concept' ? 'Explore executions' :
      variation ? 'Branch from here' : 'Tune this design';
    if (focus) $('#question').focus({preventScroll: true});
  }

  picker.onchange = () => { book.select(Number(picker.value)); show(); };
  $('#branch').onclick = () => {
    const state = book.snapshot(), row = state.rounds[state.active];
    try {
      if (row.level === 'concept') book.branch('execution', executionsFor(row.choices[row.pick]));
      else book.branch('variation');
    } catch (error) { message.textContent = error.message; return; }
    show(true);
  };

  function download(type, contents, suffix) {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([contents], {type}));
    link.download = 'form-field-' + kind + suffix;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }
  $('#export').onclick = () => download('application/json', JSON.stringify(book.snapshot(), null, 2), '.json');
  if (poster) $('#svg').onclick = () => download('image/svg+xml',
    new XMLSerializer().serializeToString(visible.querySelector('svg')), '.svg');
  const file = $('#file');
  $('#open').onclick = () => file.click();
  file.onchange = async () => {
    const input = file.files[0];
    if (!input) return;
    file.value = '';
    try {
      if (input.size > 512 * 1024) throw new Error();
      book.importJSON(await input.text());
    } catch {
      message.textContent = 'Could not add these rounds. Use a compatible ' + kind +
        ' file within 512 KB and 64 total rounds. Your work is unchanged.';
      return;
    }
    show(true);
    message.textContent = 'Opened the saved design and its rounds.';
  };
  show();
})();
