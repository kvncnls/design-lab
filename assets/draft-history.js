(() => {
  'use strict';
  const lab = window.DesignLab ??= {};

  // Only edits explicitly wrapped in edit() enter this experiment's history.
  lab.draftHistory = function draftHistory(scope, {read, apply, undo, redo, onCommit}) {
    const past = [], future = [];
    for (const [button, action] of [[undo, 'Undo'], [redo, 'Redo']]) {
      button.classList.add('dl-button', 'dl-ghost', 'dl-icon', 'dl-history-action');
      button.dataset.history = action;
      if (!button.title) button.title = action;
    }
    const controller = new AbortController();
    const listen = (target, type, handler, capture = false) =>
      target.addEventListener(type, handler, {signal: controller.signal, capture});
    const typing = target => target?.isContentEditable || target?.closest?.(
      'textarea, [role="textbox"], input:not([type=range],[type=checkbox],[type=radio],[type=button])'
    );
    // Plain JSON drafts can acquire a different key order after a preset or clip edit.
    const encode = () => JSON.stringify(read(), (_, value) =>
      value && typeof value === 'object' && !Array.isArray(value)
        ? Object.fromEntries(Object.keys(value).sort().map(key => [key, value[key]]))
        : value);
    let before = null, pointer = null;

    function update() {
      undo.disabled = !past.length && before === null;
      redo.disabled = !future.length || before !== null;
    }
    function commit() {
      if (before === null) return;
      const after = encode();
      const changed = after !== before;
      if (changed) {
        past.push({before, after});
        if (past.length > 50) past.shift();
        future.length = 0;
      }
      before = null;
      update();
      if (changed) onCommit?.(read());
    }
    function edit(change) {
      before ??= encode();
      change();
      if (pointer === null && !typing(document.activeElement)) commit();
      else update();
    }
    function move(from, to, side) {
      commit();
      if (!from.length) return;
      const item = from.at(-1);
      apply(JSON.parse(item[side]));
      to.push(from.pop());
      update();
      onCommit?.(read());
    }
    const back = () => move(past, future, 'before');
    const forward = () => move(future, past, 'after');
    function finish() {
      pointer = null;
      commit();
    }
    listen(scope, 'pointerdown', e => {
      if (e.isPrimary && e.button === 0) pointer = e.pointerId;
    }, true);
    for (const type of ['pointerup', 'pointercancel']) {
      listen(window, type, e => { if (e.pointerId === pointer) finish(); }, true);
    }
    listen(window, 'blur', finish);
    listen(window, 'pagehide', finish);
    listen(scope, 'focusout', e => { if (typing(e.target)) commit(); });
    listen(scope, 'change', e => { if (typing(e.target)) commit(); });
    listen(undo, 'click', back);
    listen(redo, 'click', forward);
    listen(scope, 'keydown', e => {
      if (e.defaultPrevented || e.isComposing || e.altKey || !(e.ctrlKey || e.metaKey) ||
          e.key.toLowerCase() !== 'z' || typing(e.target) || pointer !== null) return;
      e.preventDefault();
      if (e.shiftKey) forward();
      else back();
    });
    update();
    return {edit, commit, destroy: () => controller.abort()};
  };
})();
