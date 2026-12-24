(() => {
  'use strict';

  // These are the dates the examples joined the collection. Keep them fixed across edits.
  const added = '2026-12-15T18:20:44-05:00';
  const studies = [
    { name: 'Component gallery', path: 'gallery-example.html', type: 'tool', category: 'Design system', createdAt: '2026-12-23T20:35:00-08:00',
      description: 'Inspect controls, edit a live study and compare light and dark themes.' },
    { name: 'Menu motion', path: 'menu-example.html', type: 'tool', category: 'Motion', createdAt: '2026-12-23T12:52:17-08:00',
      description: 'Tune opening and closing separately, link a property or compare changes with the original.' },
    { name: 'Orbit study', path: 'controls-example.html', type: 'tool', category: 'Visual design', createdAt: '2026-12-23T00:43:18-08:00',
      description: 'Tune two rosettes independently, save presets and drag the settings panel clear of the artwork.' },
    { name: 'Festival poster', path: 'poster-example.html', type: 'tool', category: 'Visual design', createdAt: '2026-12-20T09:45:51-08:00',
      description: 'Compare three art directions, branch from a favorite and export the artwork.' },
    { name: 'Session picker', path: 'schedule-example.html', type: 'prototype', category: 'Scheduling', createdAt: '2026-12-20T09:45:51-08:00',
      description: 'Find a festival session by schedule or interest, then refine a layout.' },
    { name: 'Save confirmation', path: 'timing-example.html', type: 'tool', category: 'Motion', createdAt: added,
      description: 'Set the start time, duration and easing of a confirmation fade.' },
    { name: 'Reference measurement', path: 'measure-example.html', type: 'tool', category: 'Visual design', createdAt: added,
      description: 'Sample a color and inspect the styles of a rendered element.' },
    { name: 'Print motion', path: 'freeform-example.html', type: 'tool', category: 'Motion', createdAt: added,
      description: 'Give each print its own start time, duration and easing, then replay them together.' },
    { name: 'Notice tones', path: 'components-example.html', type: 'prototype', category: 'Feedback', createdAt: added,
      description: 'Compare four notices and open their details with the keyboard.' },
    { name: 'Room booking', path: 'journey-example.html', type: 'prototype', category: 'Scheduling', createdAt: added,
      description: 'See the full journey on a canvas, then try a conflict and retry in Preview.' },
    { name: 'Route summary review', path: 'feedback-example.html', type: 'tool', category: 'Feedback', createdAt: added,
      description: 'Pin feedback on a route preview and copy a handoff.' },
    { name: 'Ripple study', path: 'example.html', type: 'tool', category: 'Motion', createdAt: '2026-12-15T12:41:34-05:00',
      description: 'Time the glow and ripple relative to landing.' }
  ];

  const $ = selector => document.querySelector(selector);
  const search = $('[type=search]'), category = $('#category'), order = $('#order'), group = $('#group');
  const types = [...document.querySelectorAll('[role=group] button')];
  const clear = $('#clear'), results = $('#results');
  const byName = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' }).compare;
  const date = new Intl.DateTimeFormat(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
  const clock = new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' });
  const unknown = 'Uncategorized';
  const rows = studies.map(study => ({
    ...study, category: study.category?.trim() || unknown, instant: Date.parse(study.createdAt)
  }));
  const categories = [...new Set(rows.map(row => row.category))]
    .sort((a, b) => Number(a === unknown) - Number(b === unknown) || byName(a, b));
  for (const name of categories) category.add(new Option(name, name));

  function compare(a, b) {
    if (order.value !== 'name') {
      const known = Number.isFinite(a.instant), otherKnown = Number.isFinite(b.instant);
      if (known !== otherKnown) return known ? -1 : 1;
      if (known && a.instant !== b.instant) return (a.instant - b.instant) * (order.value === 'oldest' ? 1 : -1);
    }
    return byName(a.name, b.name) || a.path.localeCompare(b.path);
  }

  function rowFor(study, grouped) {
    const item = $('#row').content.firstElementChild.cloneNode(true);
    item.dataset.type = study.type || 'unknown';
    item.querySelector('a').href = study.path;
    item.querySelector('strong').textContent = study.name;
    item.querySelector('.description').textContent = study.description;
    item.querySelector('.type').textContent = study.type === 'tool' ? 'Tool' :
      study.type === 'prototype' ? 'Prototype' : 'Unclassified';
    if (grouped) item.querySelector('.category').remove();
    else item.querySelector('.category').textContent = study.category;
    const time = item.querySelector('time');
    if (Number.isFinite(study.instant)) {
      time.dateTime = study.createdAt;
      time.textContent = date.format(study.instant);
      const part = document.createElement('span');
      part.textContent = clock.format(study.instant);
      time.append(part);
    } else {
      const missing = document.createElement('span');
      missing.className = 'unknown-date';
      missing.textContent = 'Date unknown';
      time.replaceWith(missing);
    }
    return item;
  }

  function render() {
    const query = search.value.trim().toLocaleLowerCase();
    const candidates = rows.filter(row => (!category.value || category.value === row.category) &&
      [row.name, row.description].some(value => value.toLocaleLowerCase().includes(query)));
    const matches = (row, value) => value === 'all' || value === row.type;
    for (const button of types) {
      button.setAttribute('aria-pressed', button.value === type);
      button.querySelector('span').textContent = candidates.filter(row => matches(row, button.value)).length;
    }
    const visible = candidates.filter(row => matches(row, type)).sort(compare);
    clear.hidden = !search.value && type === 'all' && !category.value;
    $('[role=group]').hidden = rows.length < 2;
    $('.search').hidden = order.hidden = rows.length < 2;
    category.hidden = categories.length < 2;
    group.parentElement.hidden = category.hidden || Boolean(category.value);
    const total = rows.length + (rows.length === 1 ? ' experiment' : ' experiments');
    $('[role=status]').textContent = !rows.length ? 'No experiments yet' : !visible.length ? 'No experiments match' :
      visible.length === rows.length ? total : visible.length + ' of ' + total;
    const groups = group.checked && !group.parentElement.hidden ?
      categories.filter(name => visible.some(row => row.category === name)) : [];
    results.replaceChildren();
    for (const name of groups.length > 1 ? groups : [null]) {
      if (name) {
        const heading = document.createElement('h2');
        heading.textContent = name;
        results.append(heading);
      }
      const list = document.createElement('ul');
      for (const row of visible) {
        if (!name || name === row.category) list.append(rowFor(row, Boolean(name)));
      }
      if (list.childElementCount) results.append(list);
    }
  }

  // Store only this history entry's view. Search text stays out of URLs and persistent storage.
  const saved = history.state?.labIndex;
  let type = types.find(button => button.value === saved?.type)?.value || 'all';
  if (rows.length < 2) type = 'all';
  if (rows.length > 1 && typeof saved?.search === 'string') search.value = saved.search.slice(0, search.maxLength);
  if (categories.includes(saved?.category)) category.value = saved.category;
  if ([...order.options].some(option => option.value === saved?.order)) order.value = saved.order;
  group.checked = saved?.group === true;
  render();

  function save(path) {
    const labIndex = { type, search: search.value, category: category.value,
      order: order.value, group: group.checked, scroll: window.scrollY, path };
    try { history.replaceState({ ...history.state, labIndex }, ''); }
    catch { /* Navigation still works when the browser restricts history writes. */ }
  }

  for (const button of types) button.onclick = () => { type = button.value; render(); };
  search.oninput = category.onchange = order.onchange = group.onchange = render;
  clear.onclick = () => {
    type = 'all';
    search.value = category.value = '';
    render();
    search.focus();
  };
  results.addEventListener('click', event => {
    const link = event.target.closest('a');
    if (link) save(link.getAttribute('href'));
  });
  window.addEventListener('pageshow', event => {
    if (event.persisted || !saved) return;
    const target = [...results.querySelectorAll('a')].find(link => link.getAttribute('href') === saved.path);
    target?.focus({ preventScroll: true });
    if (Number.isFinite(saved.scroll)) window.scrollTo(0, Math.max(0, saved.scroll));
  });
})();
