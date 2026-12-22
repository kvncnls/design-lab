(() => {
  'use strict';
  const lab = window.DesignLab ??= {};
  const clone = value => JSON.parse(JSON.stringify(value));
  const index = (list, i) => Number.isInteger(i) && i >= 0 && i < list.length;
  const shape = (value, keys) => value && typeof value === 'object' && !Array.isArray(value) &&
    Object.keys(value).length === keys.length && keys.every(key => Object.hasOwn(value, key));
  const invalid = () => { throw new Error('These rounds do not match this study.'); };

  // A round owns its choices. A child points to a specific choice, even after a picker moves.
  lab.rounds = function rounds({study, version, level = 'concept', choices, validate}) {
    const rows = [];
    let active = 0;
    const limit = 64;
    const source = (row, list) => row.from && list[row.from[0]].choices[row.from[1]];
    const locked = (id, pick) => rows.some(row => row.from?.[0] === id && row.from[1] === pick);
    function check(row, previous) {
      if (!shape(row, ['level', 'from', 'pick', 'choices']) ||
          !['concept', 'execution', 'variation'].includes(row.level) ||
          !Array.isArray(row.choices) || row.choices.length > 16 || !index(row.choices, row.pick)) invalid();
      const ref = row.from;
      if (ref !== null && (!Array.isArray(ref) || ref.length !== 2 ||
          !index(previous, ref[0]) || !index(previous[ref[0]].choices, ref[1]))) invalid();
      const parentLevel = ref && previous[ref[0]].level;
      if (validate(row.level, clone(row.choices), clone(source(row, previous)), parentLevel) !== true) invalid();
    }
    function room(count) {
      if (rows.length + count > limit) throw new Error('Round limit reached. Export this study before starting a new one.');
    }
    function add(kind, drafts, from) {
      room(1);
      const row = {level: kind, from, pick: 0, choices: clone(drafts)};
      check(row, rows);
      active = rows.push(row) - 1;
    }
    add(level, choices, null);

    return {
      snapshot: () => clone({study, version, active, rounds: rows}),
      locked: () => locked(active, rows[active].pick),
      select(id, pick = rows[id]?.pick) {
        if (!index(rows, id) || !index(rows[id].choices, pick)) invalid();
        active = id;
        rows[id].pick = pick;
      },
      branch(kind, drafts) {
        const pick = rows[active].pick;
        add(kind, drafts ?? [rows[active].choices[pick]], [active, pick]);
      },
      edit(draft) {
        const row = rows[active];
        if (locked(active, row.pick)) throw new Error('Branch from this source before editing it.');
        const candidate = clone(row);
        candidate.choices[row.pick] = clone(draft);
        check(candidate, rows);
        rows[active] = candidate;
      },
      // Append a complete, validated study. Never replace drafts or follow references into local work.
      importJSON(text) {
        if (typeof text !== 'string' || text.length > 512 * 1024) invalid();
        const file = JSON.parse(text);
        if (!shape(file, ['study', 'version', 'active', 'rounds']) ||
            file.study !== study || file.version !== version ||
            !Array.isArray(file.rounds) || !index(file.rounds, file.active)) invalid();
        if (file.rounds.length > limit) invalid();
        file.rounds.forEach((row, id) => check(row, file.rounds.slice(0, id)));
        // Reuse an identical starting set on a fresh page, even for a full 64-round file.
        const first = file.rounds[0];
        const reuse = rows.length === 1 && first.level === rows[0].level &&
          JSON.stringify(first.choices) === JSON.stringify(rows[0].choices);
        const offset = reuse ? 0 : rows.length;
        room(file.rounds.length - (reuse ? 1 : 0));
        for (const row of file.rounds) if (row.from) row.from[0] += offset;
        rows.splice(offset, reuse ? 1 : 0, ...file.rounds);
        active = offset + file.active;
      }
    };
  };
})();
