(() => {
  'use strict';
  const lab = window.DesignLab ??= {};
  const VERSION = 1, MAX_JSON = 64 * 1024, EXPIRES_IN = 7 * 24 * 60 * 60 * 1000;
  const KIND = 'design-lab-draft';
  const plain = value => value && typeof value === 'object' && !Array.isArray(value) &&
    [Object.prototype, null].includes(Object.getPrototypeOf(value));
  const clone = (value, seen = new Set()) => {
    if (value === null || typeof value === 'boolean' || typeof value === 'string' ||
        (typeof value === 'number' && Number.isFinite(value))) return value;
    if (!value || typeof value !== 'object' || seen.has(value) ||
        (!Array.isArray(value) && !plain(value))) throw new TypeError('Draft must be plain JSON.');
    seen.add(value);
    const copy = Array.isArray(value) ? value.map(item => clone(item, seen)) :
      Object.fromEntries(Object.keys(value).sort().map(key => [key, clone(value[key], seen)]));
    seen.delete(value);
    return copy;
  };
  const pack = value => {
    const copy = clone(value), json = JSON.stringify(copy);
    if (!json || json.length > MAX_JSON) throw new RangeError('Draft is too large.');
    return {copy, json};
  };

  lab.draftRecovery = function draftRecovery(host, options = {}) {
    if (!host || typeof host.append !== 'function' || !host.ownerDocument) {
      throw new TypeError('Give draft recovery a document element to mount into.');
    }
    const settings = options && typeof options === 'object' ? options : {};
    if (typeof settings.onRestore !== 'function') throw new TypeError('Give draft recovery an onRestore function.');
    let baseline;
    try { baseline = pack(settings.baseline); }
    catch { throw new TypeError('Give draft recovery a bounded JSON baseline.'); }

    const doc = host.ownerDocument, view = doc.defaultView || window;
    const key = typeof settings.storageKey === 'string' ? settings.storageKey.trim() : '';
    const validate = typeof settings.validate === 'function' ? settings.validate : null;
    const controller = new AbortController();
    const listen = (target, type, handler) => target?.addEventListener?.(type, handler, {signal: controller.signal});
    const make = (tag, className, text) => {
      const element = doc.createElement(tag);
      element.className = className;
      if (text != null) element.textContent = text;
      return element;
    };
    const root = make('section', 'dl-draft-recovery');
    const message = make('p', 'dl-draft-recovery__message');
    const status = make('p', 'dl-draft-recovery__status');
    status.setAttribute('role', 'status');
    status.setAttribute('aria-live', 'polite');
    const actions = make('div', 'dl-draft-recovery__actions');
    const restore = make('button', 'dl-draft-recovery__button dl-button', 'Restore draft');
    const discard = make('button', 'dl-draft-recovery__button dl-button dl-ghost', 'Discard');
    restore.type = discard.type = 'button';
    actions.append(restore, discard);
    root.append(message, status, actions);
    host.append(root);

    let storage = null, pending = null, knownRaw = null, statusText = '', destroyed = false;
    const render = () => {
      const recovering = Boolean(pending);
      root.hidden = !recovering && !statusText;
      message.hidden = actions.hidden = restore.hidden = discard.hidden = !recovering;
      message.textContent = recovering ? 'A recent draft is available in this browser.' : '';
      status.hidden = !statusText;
      status.textContent = statusText;
    };
    const say = text => { statusText = text; render(); };
    const check = value => {
      if (!validate) return null;
      try {
        const candidate = pack(value);
        return validate(JSON.parse(candidate.json)) === true ? candidate : null;
      } catch { return null; }
    };
    const parse = raw => {
      if (typeof raw !== 'string' || raw.length > MAX_JSON + 1024) return null;
      let envelope;
      try { envelope = JSON.parse(raw); } catch { return null; }
      if (!plain(envelope) || envelope.kind !== KIND || envelope.version !== VERSION ||
          envelope.study !== key || !Number.isFinite(envelope.savedAt) ||
          envelope.savedAt > Date.now() || envelope.expiresAt !== envelope.savedAt + EXPIRES_IN ||
          envelope.expiresAt <= Date.now()) return null;
      const candidate = check(envelope.draft);
      return candidate && candidate.json !== baseline.json
        ? {json: candidate.json, expiresAt: envelope.expiresAt} : null;
    };

    // Re-read before acting. A second tab may have replaced the pending draft.
    function sync() {
      try {
        const raw = storage.getItem(key);
        if (raw === knownRaw && (!pending || pending.expiresAt > Date.now())) return true;
        pending = parse(raw);
        if (raw !== null && !pending) storage.removeItem(key);
        knownRaw = pending ? raw : null;
        say('');
      } catch {
        say('Draft recovery unavailable.');
      }
      return false;
    }

    // Keep edits made while the designer considers a recovery offer in memory.
    let waiting = null;
    function save(candidate) {
      try {
        if (candidate.json === baseline.json) {
          if (knownRaw !== null) storage.removeItem(key);
          knownRaw = null;
        } else {
          const now = Date.now();
          const raw = JSON.stringify({kind: KIND, version: VERSION, study: key,
            savedAt: now, expiresAt: now + EXPIRES_IN, draft: candidate.copy});
          if (raw.length > MAX_JSON + 1024) throw new RangeError('Draft is too large.');
          storage.setItem(key, raw);
          knownRaw = raw;
        }
        pending = waiting = null;
        say('');
      } catch {
        say('Draft recovery could not be updated.');
      }
    }
    listen(restore, 'click', () => {
      if (!pending || !sync()) return;
      try { settings.onRestore(JSON.parse(pending.json)); }
      catch { say('Draft could not be restored.'); return; }
      // Keep the stored copy available for another refresh until the next edit.
      pending = waiting = null;
      say('');
    });
    listen(discard, 'click', () => {
      if (pending && sync()) save(waiting ?? baseline);
    });
    listen(view, 'storage', event => {
      if (storage && !pending && event.storageArea === storage && event.key === key) sync();
    });
    if (key && validate) {
      try { storage = view.localStorage; } catch { /* The preview works in memory. */ }
    }
    render();
    if (storage) sync();
    else say('Draft recovery unavailable.');

    return {
      // A successful project write changes what counts as an unsaved edit.
      setBaseline(values) {
        const next = check(values);
        if (!next) throw new TypeError('Invalid saved settings.');
        baseline = next;
      },
      update(draft) {
        if (destroyed || !storage) return;
        const candidate = check(draft);
        if (!candidate) { say('Draft recovery skipped an invalid draft.'); return; }
        if (pending || !sync()) waiting = candidate;
        else save(candidate);
      },
      destroy() {
        destroyed = true;
        controller.abort();
        root.remove();
      }
    };
  };
})();
