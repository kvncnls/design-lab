(() => {
  'use strict';
  const lab = window.DesignLab ??= {};
  const sources = { live:'Live preview', capture:'Captured screen', proposal:'Proposal' };
  const statuses = ['observed','source-confirmed','expected','unverified'];
  const valid = value => typeof value === 'string' && !!value.trim();

  // Pure graph traversal. Observations must come from the caller, never from navigation.
  function plan({ entry, goal, steps }) {
    const index = new Map(), names = new Set();
    for (const step of steps) {
      const name = step.name?.trim().toLowerCase();
      if (!/^[a-zA-Z0-9][\w-]{0,79}$/.test(step.id) || !valid(step.id) || index.has(step.id) ||
          !name || names.has(name) || !Object.hasOwn(sources,step.kind) || !Array.isArray(step.actions)) {
        throw new Error('Each step needs its own ID, name, kind and actions.');
      }
      index.set(step.id,step);
      names.add(name);
    }
    if (!index.has(entry) || !index.has(goal)) throw new Error('Check the entry and goal IDs.');
    const counts = Object.fromEntries(statuses.map(s => [s,0]));
    for (const step of steps) {
      const labels = new Set();
      for (const a of step.actions) {
        if (!valid(a.label) || labels.has(a.label) || !statuses.includes(a.status) ||
            (a.to == null ? a.status !== 'unverified' : !index.has(a.to))) {
          throw new Error('Check the action label, evidence and destination on ' + step.id);
        }
        labels.add(a.label);
        counts[a.status]++;
      }
    }
    const order = [entry], previous = new Map([[entry,null]]), depth = new Map([[entry,0]]);
    for (const key of order) {
      for (const a of index.get(key).actions) {
        if (!a.to || previous.has(a.to)) continue;
        previous.set(a.to,key);
        depth.set(a.to,depth.get(key)+1);
        order.push(a.to);
      }
    }
    if (!previous.has(goal)) throw new Error('No mapped path reaches the goal. Keep the missing link explicit.');
    const path = [];
    for (let key = goal; key != null; key = previous.get(key)) path.push(key);
    path.reverse();
    const unreachable = steps.filter(step => !previous.has(step.id)).map(s => s.id);
    return { path, order, depth, previous, counts, unreachable };
  }

  // Draw the first route into each step in the gap between columns.
  // The action list retains every alternative, including returns and cycles.
  function connector(offset) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    const link = document.createElementNS(svg.namespaceURI, 'path');
    svg.setAttribute('class', 'dl-route__connector');
    svg.setAttribute('aria-hidden', 'true');
    link.setAttribute('d', `M-41 ${offset} H-24 V0 H-7 M-14 -7 L-7 0 L-14 7`);
    svg.append(link);
    return svg;
  }

  function journey(host,{ id, flow, render, width = 300, height = 190, expanded = false, onInspect }) {
    const map = plan(flow);
    const steps = new Map(flow.steps.map(s => [s.id,s]));
    const extra = map.order.filter(k => !map.path.includes(k));
    const secondaryRows = new Map(), rows = new Map();
    const rowHeight = height + 238;
    const surface = document.createElement('section');
    surface.className = 'dl-route';
    const tools = document.createElement('div');
    tools.className = 'dl-route__tools';
    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.hidden = !extra.length;
    const path = document.createElement('p');
    path.className = 'dl-route__path';
    path.textContent = map.path.map(key => steps.get(key).name).join(' → ');
    const coverage = document.createElement('p');
    coverage.className = 'dl-route__coverage';
    coverage.textContent = 'Actions in the map · ' + statuses.map(s => map.counts[s] + ' ' + s).join(' · ') +
      (map.unreachable.length ? ' · Unreachable steps: ' + map.unreachable.map(k => steps.get(k).name).join(', ') : '');
    const panel = document.createElement('div');
    panel.className = 'dl-route__canvas';
    tools.append(toggle,path,coverage);
    surface.append(tools,panel);

    let board;
    function labelToggle() {
      toggle.textContent = expanded ? 'Shortest path' : 'Show branches (' + extra.length + ')';
      toggle.setAttribute('aria-expanded',String(expanded));
    }
    function expand(value) {
      expanded = value;
      labelToggle();
      board.visibleIds(expanded ? map.order : map.path);
    }
    function follow(destination) {
      if (!map.order.includes(destination)) throw new RangeError('No reachable destination.');
      if (!expanded && extra.includes(destination)) expand(true);
      if (board.getView().solo) board.inspect(destination);
      else board.goTo(destination);
    }
    const items = [...map.path,...extra].map(key => {
      const step = steps.get(key), column = map.depth.get(key);
      const primary = map.path.indexOf(key);
      const row = primary < 0 ? (secondaryRows.get(column) || 0)+1 : 0;
      if (row) secondaryRows.set(column,row);
      rows.set(key, row);
      const card = document.createElement('div');
      card.className = 'dl-route__step';
      const parent = map.previous.get(key);
      if (parent) card.append(connector((rows.get(parent) - row) * rowHeight));
      const source = document.createElement('div');
      source.className = 'dl-route__source';
      source.textContent = (row ? 'Branch' : 'Step ' + (primary+1)) + ' · ' + sources[step.kind];
      const preview = document.createElement('div');
      preview.className = 'dl-route__preview';
      preview.style.height = height+'px';
      const rendered = render(step,follow);
      const element = rendered instanceof HTMLElement ? rendered : rendered.element;
      if (!(element instanceof HTMLElement)) throw new TypeError('Render a local view for each step.');
      preview.append(element);
      const actions = document.createElement('div');
      actions.className = 'dl-route__actions';
      actions.setAttribute('role','group');
      actions.setAttribute('aria-label','Mapped actions from '+step.name);
      for (const a of step.actions) {
        const line = document.createElement(a.to ? 'button' : 'div');
        const text = document.createElement('span'), evidence = document.createElement('span');
        text.textContent = a.label + ' → ' + (a.to ? steps.get(a.to).name : 'Unknown');
        evidence.textContent = a.status;
        if (a.to) {
          line.type = 'button';
          line.onclick = () => follow(a.to);
        }
        line.append(text,evidence);
        actions.append(line);
      }
      if (!step.actions.length) actions.textContent = key === flow.goal ? 'Goal reached' : 'End of branch';
      card.append(source,preview,actions);
      return { id:key, name:step.name, width, height:height+152, element:card,
        x:column*(width+48), y:row*rowHeight,
        onVisible:rendered.onVisible, cleanup:rendered.cleanup };
    });

    host.append(surface);
    labelToggle();
    try {
      board = lab.canvas(panel,{ id, mode:'journey', items, onInspect(key) {
        tools.hidden = !!key;
        if (key && extra.includes(key)) { expanded = true; labelToggle(); }
        onInspect?.(key);
      }});
      if (!board.getView().solo) expand(expanded);
      else if (!expanded) {
        // A linked inspection opens directly on the complete map.
        expanded = true;
        labelToggle();
      }
    } catch (error) {
      surface.remove();
      throw error;
    }
    toggle.onclick = () => expand(!expanded);
    return { board, map, expand, follow, destroy() {
      toggle.onclick = null;
      board.destroy();
      surface.remove();
    }};
  }
  lab.journey = Object.assign(journey,{plan});
})();
