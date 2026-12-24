(() => {
  'use strict';
  const lab = window.DesignLab ??= {};
  const clone = structuredClone;
  const limit = 64 * 1024;
  const record = value => value !== null && typeof value === 'object' && !Array.isArray(value);
  const encode = value => JSON.stringify(value, (_, v) => {
    if (typeof v === 'number' && !Number.isFinite(v)) throw new TypeError('Expected finite values.');
    return record(v) ? Object.fromEntries(Object.keys(v).sort().map(k => [k, v[k]])) : v;
  });
  const make = (parent, tag, text, className) => {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text) el.textContent = text;
    if (tag === 'button') { el.type = 'button'; el.classList.add('dl-button'); }
    parent.append(el);
    return el;
  };

  // The server owns the destination. Only the configuration and revision cross the wire.
  lab.projectSettings = async function projectSettings(endpoint) {
    const url = new URL(endpoint, location.href);
    if (url.origin !== location.origin || !/^https?:$/.test(url.protocol)) throw new Error('Expected a local project endpoint.');
    async function request(data) {
      const response = await fetch(url, {
        method: data ? 'PUT' : 'GET', redirect: 'error', mode: 'same-origin', cache: 'no-store',
        headers: data ? {'Content-Type':'application/json'} : {},
        body: data ? JSON.stringify(data) : undefined
      });
      if (!response.ok) throw Object.assign(new Error('Project settings unavailable.'), {status:response.status});
      const result = await response.json();
      if (!record(result.values) || !result.revision || typeof result.path !== 'string' || !result.path) {
        throw new Error('Incomplete project settings.');
      }
      return result;
    }
    return {...await request(), read: () => request(), write: (values, revision) => request({values, revision})};
  };

  // A compound field whose shape changes (for example, a custom curve) resets as one unit.
  function differences(a, b, keys = [], results = []) {
    if (encode(a) === encode(b)) return results;
    if (record(a) && record(b) && Object.keys(a).length === Object.keys(b).length &&
        Object.keys(a).every(k => Object.hasOwn(b, k))) {
      for (const key of Object.keys(a)) differences(a[key], b[key], [...keys, key], results);
    } else results.push({keys, before:a, after:b});
    return results;
  }

  lab.tuning = function tuning(host, {
    scope = host, id, version = 1, saved: initial, validate, render,
    project = null, describe = () => ({}), share = false, thumbnail, historyButtons
  }) {
    const valid = value => {
      try { return record(value) && encode(value).length <= limit && validate(value) === true; }
      catch { return false; }
    };
    if (typeof id !== 'string' || !/^[a-z0-9][a-z0-9_-]{0,119}$/i.test(id) || !Number.isSafeInteger(version) || version < 1 ||
        !valid(initial) || typeof render !== 'function') throw new TypeError('Expected a study ID, valid saved settings and renderer.');
    let saved = clone(initial), draft = clone(initial), revision = project?.revision;
    let comparing = false, busy = false, stale = false, disposed = false;
    const key = 'design-lab:' + id + ':v' + version;
    const baselineName = project ? 'saved' : 'original';
    const root = make(host, 'section', '', 'dl-tuning');
    root.setAttribute('aria-label', 'Tuning');
    const line = (parent = root) => make(parent, 'div', '', 'dl-tuning-line');
    const button = (parent, text, action) => {
      const el = make(parent, 'button', text);
      el.onclick = action;
      return el;
    };
    const recoveryHost = make(root, 'div');
    const shared = line();
    const actions = make(root, 'div', '', 'dl-tuning-actions');
    const bar = line(actions);
    const undo = historyButtons?.undo ?? make(bar, 'button', 'Undo');
    const redo = historyButtons?.redo ?? make(bar, 'button', 'Redo');
    undo.setAttribute('aria-keyshortcuts', 'Meta+Z Control+Z');
    redo.setAttribute('aria-keyshortcuts', 'Meta+Shift+Z Control+Shift+Z');
    const reset = button(bar, 'Reset all', () => edit(saved, 'reset'));
    reset.classList.add('dl-ghost');
    reset.title = 'Reset all settings to ' + baselineName;
    const save = button(bar, project ? 'Save' : 'Export JSON', project ? write : download);
    save.classList.add('dl-primary', 'dl-tuning-primary');
    const views = line(actions);
    const view = button(views, 'View changes', () => {
      table.hidden = !table.hidden;
      drawChanges();
    });
    view.classList.add('dl-ghost');
    const compare = button(views, '', () => { comparing = !comparing; draw('compare'); });
    const table = make(root, 'div', '', 'dl-tuning-diff');
    table.setAttribute('role', 'table');
    table.setAttribute('aria-label', 'Changes to settings');
    const copyDiff = make(root, 'button', 'Copy differences', 'dl-tuning-copy');
    copyDiff.hidden = table.hidden = true;
    const destination = make(root, 'div', '', 'dl-tuning-note');
    const refresh = button(root, 'Review latest settings', () => persist(true));
    refresh.hidden = true;
    const feedback = make(root, 'div', '', 'dl-tuning-note');
    feedback.setAttribute('role', 'status');
    const say = message => { feedback.textContent = message; };
    const more = make(root, 'details');
    make(more, 'summary', 'Presets & sharing');
    const tools = line(more);
    if (project) button(tools, 'Export JSON', download);
    const file = make(more, 'input');
    file.type = 'file';
    file.hidden = true;
    file.accept = '.json,application/json';
    const open = button(tools, 'Import JSON', () => file.click());
    const fallback = make(root, 'textarea', '', 'dl-input');
    fallback.setAttribute('aria-label', 'Copy manually');
    fallback.readOnly = fallback.hidden = true;
    const portable = share && /^https?:$/.test(location.protocol);
    if (portable) button(tools, 'Copy link', shareLink);
    const library = make(more, 'div');

    const history = lab.draftHistory(scope, {
      undo, redo, read: () => draft,
      apply(values) { comparing = false; draft = values; draw('undo'); },
      onCommit: () => recovery.update(draft)
    });
    const recovery = lab.draftRecovery(recoveryHost, {
      storageKey: key + ':draft', baseline: saved, validate: valid,
      onRestore: values => edit(values, 'restore')
    });
    const presets = lab.variations(library, {
      presetsOnly:true, storageKey:key + ':presets', validate:valid, thumbnail,
      read: () => draft, apply: values => edit(values, 'preset')
    });

    function drawChanges() {
      const changes = differences(saved, draft);
      const clean = changes.length === 0;
      if (clean) table.hidden = true;
      view.textContent = clean ? 'No changes' : 'View changes (' + changes.length + ')';
      view.disabled = clean;
      view.setAttribute('aria-expanded', String(!table.hidden));
      reset.disabled = clean || comparing;
      save.disabled = comparing || (project && (clean || busy || stale));
      compare.disabled = clean || busy;
      compare.textContent = comparing ? 'Show draft' : 'Show ' + baselineName;
      compare.setAttribute('aria-pressed', String(comparing));
      more.inert = comparing;
      recoveryHost.inert = comparing;
      shared.inert = comparing;
      refresh.hidden = !stale;
      refresh.disabled = busy || comparing;
      if (project) save.textContent = busy ? 'Working…' : 'Save';
      destination.textContent = project
        ? [project.usage, project.path].filter(Boolean).join(' · ')
        : 'Local preview · Export JSON to keep a file.';
      copyDiff.hidden = table.hidden;
      if (table.hidden) return;
      table.replaceChildren();
      const head = line(table);
      head.setAttribute('role', 'row');
      for (const title of ['Property', project ? 'Saved' : 'Original', 'Draft']) {
        make(head, 'strong', title).setAttribute('role', 'columnheader');
      }
      const lines = [];
      for (const {keys, before, after} of changes) {
        const {label = keys.join(' › '), unit = '', format} = describe(keys.join('.')) ?? {};
        const display = v => format ? format(v) : (typeof v === 'object' ? encode(v) : String(v)) + (unit ? ' ' + unit : '');
        const row = line(table);
        row.setAttribute('role', 'row');
        make(row, 'span', label).setAttribute('role', 'rowheader');
        make(row, 'span', display(before)).setAttribute('role', 'cell');
        make(row, 'span', display(after)).setAttribute('role', 'cell');
        lines.push(label + '  ' + display(before) + ' → ' + display(after));
        const action = make(row, 'div');
        action.setAttribute('role', 'cell');
        const revert = button(action, '↺', () => {
          const next = clone(draft);
          const parent = keys.slice(0, -1).reduce((v, k) => v[k], next);
          if (keys.length) parent[keys.at(-1)] = clone(before);
          edit(keys.length ? next : saved, 'reset');
          (view.disabled ? undo : view).focus({preventScroll:true});
        });
        revert.classList.add('dl-ghost', 'dl-icon');
        revert.setAttribute('aria-label', 'Reset ' + label + ' to ' + baselineName);
        revert.disabled = comparing;
      }
      copyDiff.onclick = () => copy(lines.join('\n'), 'Differences copied.');
    }

    function draw(reason) {
      if (reason === 'undo' && !busy && !stale) say('');
      fallback.hidden = true;
      drawChanges();
      render(clone(comparing ? saved : draft), {saved:clone(saved), comparing, reason});
    }
    function edit(next, reason = 'edit') {
      if (disposed || comparing) return false;
      if (!valid(next)) { say('Check the settings. The draft is unchanged.'); return false; }
      if (reason !== 'edit') history.commit();
      if (!busy && !stale) say('');
      history.edit(() => { draft = clone(next); draw(reason); });
      return true;
    }
    async function persist(reload) {
      if (!project || disposed || comparing || busy || (!reload && (stale || encode(saved) === encode(draft)))) return;
      history.commit();
      const submitted = clone(draft);
      busy = true;
      say(reload ? 'Reading project settings…' : 'Saving…');
      drawChanges();
      try {
        const result = reload ? await project.read() : await project.write(clone(submitted), revision);
        if (disposed) return;
        if (!valid(result.values) || !result.revision || result.path !== project.path ||
            (!reload && encode(result.values) !== encode(submitted))) throw new Error('Save could not be confirmed.');
        saved = clone(result.values);
        revision = result.revision;
        stale = false;
        if (reload) table.hidden = false;
        recovery.setBaseline(saved);
        recovery.update(draft);
        say(reload ? 'Latest settings loaded. Review changes before saving.' :
          'Saved to ' + result.path + (encode(draft) === encode(saved) ? '' : ' · Newer edits remain unsaved.'));
        draw(reload ? 'refresh' : 'save');
      } catch (error) {
        if (disposed) return;
        stale ||= error.status === 409;
        if (reload) say('Couldn’t read the latest settings. Your draft is intact. Try again or export JSON.');
        else say(stale ? 'Settings changed on disk. Your draft is intact.' : 'Couldn’t save settings. Your draft is intact. Try again or export JSON.');
      } finally {
        busy = false;
        if (!disposed) drawChanges();
      }
    }
    function write() { return persist(false); }

    // Only the draft travels. An inbound file or link can never trigger a project write.
    const pack = () => JSON.stringify({kind:'design-lab', id, version, values:draft});
    const unpack = text => {
      if (text.length > limit + 1024) throw new Error();
      const data = JSON.parse(text);
      if (!record(data) || Object.keys(data).length !== 4 || data.id !== id || data.kind !== 'design-lab' ||
          data.version !== version || !valid(data.values)) throw new Error();
      return data.values;
    };
    function download() {
      const url = URL.createObjectURL(new Blob([pack() + '\n'], {type:'application/json'}));
      const a = make(root, 'a');
      a.download = id + '.json';
      a.href = url;
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      say('JSON download requested. Project files are unchanged.');
    }
    file.onchange = async () => {
      const source = file.files[0];
      file.value = '';
      if (!source) return;
      const current = encode(draft);
      try {
        if (source.size > (limit + 1024) * 4) throw new Error();
        const values = unpack(await source.text());
        if (disposed) return;
        if (comparing || current !== encode(draft)) { say('Draft changed. Import again when ready.'); return; }
        edit(values, 'import');
        say('Imported into the draft.');
      } catch { say('Incompatible file. The draft is unchanged.'); }
      open.focus({preventScroll:true});
    };
    async function copy(text, success) {
      try { await navigator.clipboard.writeText(text); say(success); }
      catch {
        fallback.value = text;
        fallback.hidden = false;
        fallback.select();
        say('Select and copy the text below.');
      }
    }
    function shareLink() {
      const url = new URL(location.pathname, location.origin);
      url.hash = 'dl=' + encodeURIComponent(pack());
      if (url.href.length > 4096) { say('Too large for a link. Export JSON instead.'); return; }
      copy(url.href, 'Link copied. Open it on a compatible development server.');
    }
    function offerLink() {
      shared.replaceChildren();
      if (!location.hash.startsWith('#dl=')) return;
      try {
        if (location.hash.length > 4096) throw new Error();
        const values = unpack(decodeURIComponent(location.hash.slice(4)));
        button(shared, 'Load shared draft', () => { edit(values, 'link'); shared.replaceChildren(); });
        button(shared, 'Dismiss', () => shared.replaceChildren());
      } catch { say('Incompatible link. The draft is unchanged.'); }
    }
    if (portable) {
      window.addEventListener('hashchange', offerLink);
      offerLink();
    }
    draw('initial');
    return {
      edit, save:write,
      get draft() { return clone(draft); },
      get saved() { return clone(saved); },
      destroy() {
        disposed = true;
        window.removeEventListener('hashchange', offerLink);
        history.commit();
        history.destroy();
        presets.destroy();
        recovery.destroy();
        root.remove();
      }
    };
  };
})();
