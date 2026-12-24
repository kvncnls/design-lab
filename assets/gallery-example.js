(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const tool = $('#tool'), frame = $('iframe');
  function themeStudy() {
    const target = location.protocol === 'file:' ? '*' : location.origin;
    frame.contentWindow.postMessage({designLabTheme: document.documentElement.dataset.dlTheme}, target);
  }
  frame.addEventListener('load', themeStudy);
  const appearance = document.querySelectorAll('#themes button');
  for (const button of appearance) {
    button.onclick = () => {
      document.documentElement.dataset.dlTheme = button.value;
      themeStudy();
      for (const item of appearance) item.setAttribute('aria-pressed', String(item === button));
    };
  }

  const fields = [
    {key: 'shape', label: 'Profile', type: 'select', options: ['Trefoil', 'Clover', 'Bloom'], value: 'Trefoil'},
    {key: 'rings', label: 'Contours', type: 'range', min: 6, max: 100, value: 54},
    {key: 'twist', label: 'Twist', type: 'range', min: -180, max: 180, unit: '°', value: 104},
    {key: 'weight', label: 'Line weight', type: 'range', min: .2, max: 3, step: .1, unit: 'px', value: 1.1}
  ];
  const initial = Object.fromEntries(fields.map(field => [field.key, field.value]));
  const valid = values => Object.keys(values).length === fields.length && fields.every(field => {
    const value = values[field.key];
    if (field.options) return field.options.includes(value);
    const steps = (value - field.min) / (field.step ?? 1);
    return Number.isFinite(value) && value >= field.min && value <= field.max && Math.abs(steps - Math.round(steps)) < 1e-7;
  });

  // Define one closed contour per profile. Each successive line rotates and scales it.
  const drawing = $('#drawing');
  const paths = new Map();
  function profile(name) {
    if (paths.has(name)) return paths.get(name);
    const lobes = {Trefoil: 3, Clover: 4, Bloom: 7}[name];
    const points = Array.from({length: 360}, (_, i) => {
      const a = i * Math.PI / 180;
      const radius = 148 + 38 * Math.cos(lobes * a);
      return (Math.cos(a) * radius).toFixed(2) + ',' + (Math.sin(a) * radius).toFixed(2);
    });
    const d = 'M' + points.join(' ') + 'Z';
    paths.set(name, d);
    return d;
  }
  function draw(svg, {shape, rings, twist, weight}) {
    const d = profile(shape);
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke-width', weight);
    while (svg.childElementCount > rings) svg.lastChild.remove();
    for (let i = 0; i < rings; i++) {
      const t = i / (rings - 1);
      const path = svg.children[i] ?? svg.appendChild(document.createElementNS(svg.namespaceURI, 'path'));
      if (path.getAttribute('d') !== d) path.setAttribute('d', d);
      path.setAttribute('transform', 'rotate(' + (twist * t - 90) + ') scale(' + (1 - .82 * t) + ')');
    }
  }

  const panel = DesignLab.controls($('#editor'), {
    fields, baseline: initial, onChange: values => session.edit(values)
  });
  const session = DesignLab.tuning($('#footer'), {
    scope: $('.study'), id: 'contour-gallery', saved: initial, validate: valid,
    describe(key) { return fields.find(field => field.key === key); },
    thumbnail(host, values) {
      const svg = drawing.cloneNode(false);
      svg.removeAttribute('id');
      svg.removeAttribute('aria-label');
      svg.setAttribute('width', '40');
      draw(svg, values);
      host.append(svg);
    },
    render(values, {comparing}) {
      panel.set(values);
      $('#editor').inert = comparing;
      draw(drawing, values);
      $('#count').textContent = values.rings + ' contours';
    }
  });

  const name = $('#name'), caption = $('figcaption span'), form = name.form;
  function update() {
    const invalid = !name.value.trim();
    name.setAttribute('aria-invalid', String(invalid));
    $('#hint').textContent = invalid ? 'Enter a drawing name.' : 'Enter a new name to update the caption.';
    form.querySelector('[type=submit]').disabled = invalid || name.value.trim() === name.defaultValue;
    form.querySelector('[type=reset]').disabled = name.value === name.defaultValue;
  }
  name.oninput = update;
  form.onreset = () => queueMicrotask(update);
  form.onsubmit = event => {
    event.preventDefault();
    if (!name.value.trim()) return;
    caption.textContent = name.value = name.defaultValue = name.value.trim();
    update();
    $('#hint').textContent = 'Caption updated for this preview.';
  };
  update();

  tool.onchange = () => {
    $('.tools a').href = frame.src = tool.value;
    frame.title = tool.selectedOptions[0].textContent;
  };
  window.addEventListener('pagehide', event => {
    if (!event.persisted) { session.destroy(); panel.destroy(); }
  });
})();
