(() => {
  'use strict';

  const $ = selector => document.querySelector(selector);
  const image = $('#reference');
  const xInput = $('#point-x');
  const yInput = $('#point-y');
  const defaults = {x: 52, y: 46};

  const source = `<svg xmlns="http://www.w3.org/2000/svg" width="720" height="480" viewBox="0 0 720 480">
    <defs>
      <linearGradient id="night" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#152c3a"/><stop offset=".54" stop-color="#31576a"/><stop offset="1" stop-color="#0e1824"/></linearGradient>
      <linearGradient id="glass" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#b6e5dd" stop-opacity=".25"/><stop offset="1" stop-color="#8cc1bd" stop-opacity=".04"/></linearGradient>
      <filter id="glow" x="-.5" y="-.5" width="2" height="2"><feGaussianBlur stdDeviation="18"/></filter>
    </defs>
    <rect width="720" height="480" fill="url(#night)"/>
    <circle cx="496" cy="168" r="114" fill="#f4ca73" opacity=".26" filter="url(#glow)"/>
    <rect x="96" y="66" width="528" height="332" rx="12" fill="url(#glass)" stroke="#d5f0e8" stroke-opacity=".36" stroke-width="3"/>
    <path d="M360 68v328M98 231h524" stroke="#d5f0e8" stroke-opacity=".22" stroke-width="8"/>
    <rect x="405" y="111" width="160" height="214" rx="4" fill="#f3c16b"/>
    <rect x="427" y="136" width="116" height="164" rx="3" fill="#ffe3a0"/>
    <path d="M0 415c104-42 176-42 270 0s166 42 254 1 132-34 196-9v73H0Z" fill="#08131e" opacity=".78"/>
    <path d="M54 445c128-19 222-4 312 8s184 2 300-28" fill="none" stroke="#8ec3bd" stroke-opacity=".42" stroke-width="3"/>
    <circle cx="152" cy="140" r="5" fill="#e5f8ef" opacity=".7"/><circle cx="599" cy="86" r="3" fill="#e5f8ef" opacity=".6"/>
  </svg>`;
  image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(source)}`;

  function ready() {
    if (image.complete && image.naturalWidth) return Promise.resolve();
    return new Promise((resolve, reject) => {
      image.addEventListener('load', resolve, {once: true});
      image.addEventListener('error', () => reject(new Error('The local study image could not be loaded.')), {once: true});
    });
  }

  function setText(selector, value) {
    $(selector).textContent = value;
  }

  function point() {
    return {x: Number(xInput.value), y: Number(yInput.value)};
  }

  function showPoint(value) {
    $('#marker').style.left = `${value.x}%`;
    $('#marker').style.top = `${value.y}%`;
    xInput.setAttribute('aria-valuetext', `${value.x}%`);
    yInput.setAttribute('aria-valuetext', `${value.y}%`);
    setText('#point-readout', `${value.x}% by ${value.y}%`);
  }

  async function render() {
    const value = point();
    showPoint(value);
    const rect = image.getBoundingClientRect();
    const sampled = await DesignLab.measure.samplePixel(image, {
      x: rect.width * Math.min(value.x / 100, 1 - 0.5 / image.naturalWidth),
      y: rect.height * Math.min(value.y / 100, 1 - 0.5 / image.naturalHeight),
      space: 'display'
    });
    $('#swatch').style.background = sampled.css;
    $('#swatch').setAttribute('aria-label', `Sampled ${sampled.hex}`);
    setText('#hex', sampled.hex);
    setText('#css', sampled.css);
    setText('#scale', `${sampled.coordinates.scale.x.toFixed(2)} × ${sampled.coordinates.scale.y.toFixed(2)}`);
    setText('#alpha', `${sampled.alpha.toFixed(2)} · ${sampled.a}/255`);
    setText('#pixel', `${sampled.coordinates.source.x}, ${sampled.coordinates.source.y}`);
    setText('#source-size', `${sampled.coordinates.intrinsic.width} × ${sampled.coordinates.intrinsic.height} px`);

    const card = $('.stage');
    const result = DesignLab.measure.snapshot(card, {
      roles: {
        surface: ['backgroundColor', 'borderRadius', 'boxShadow'],
        spacing: ['paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft']
      },
      relativeTo: $('#stage')
    });
    setText('#surface', result.roles.surface['backgroundColor']);
    setText('#geometry', `${Math.round(result.geometry.rect.width)} × ${Math.round(result.geometry.rect.height)} px`);
    const state = $('#emphasis').getAttribute('aria-pressed') === 'true' ? 'Emphasized' : 'Default';
    setText('#state', state);
  }

  function safeRender() {
    render().catch(error => {
      const message = error instanceof DesignLab.measure.MeasurementError ? error.code : 'SAMPLE_FAILED';
      setText('#hex', 'Unavailable');
      setText('#css', message);
      setText('#scale', 'Unavailable');
      setText('#alpha', 'Unavailable');
      setText('#pixel', 'Unavailable');
    });
  }

  $('#emphasis').addEventListener('click', event => {
    const pressed = event.currentTarget.getAttribute('aria-pressed') === 'true';
    event.currentTarget.setAttribute('aria-pressed', String(!pressed));
    $('.stage').style.background = pressed ? '' : '#f7fbf9';
    safeRender();
  });
  let sample = point();
  function apply(value) {
    sample = value;
    setX(sample.x);
    setY(sample.y);
    safeRender();
  }
  const edits = DesignLab.draftHistory(document, {
    undo: $('#undo'), redo: $('#redo'), read: () => sample, apply
  });
  const changePoint = value => edits.edit(() => apply(value));
  $('#reset').addEventListener('click', () => {
    changePoint(defaults);
    xInput.focus();
  });
  const setX = DesignLab.pairRange(xInput, $('#point-x-value'), () => changePoint(point()));
  const setY = DesignLab.pairRange(yInput, $('#point-y-value'), () => changePoint(point()));
  window.addEventListener('resize', safeRender, {passive: true});
  image.addEventListener('click', event => {
    const rect = image.getBoundingClientRect();
    changePoint({
      x: Math.round(100 * (event.clientX - rect.left) / rect.width),
      y: Math.round(100 * (event.clientY - rect.top) / rect.height)
    });
  });

  ready().then(safeRender).catch(error => {
    setText('#hex', 'Unavailable');
    setText('#css', error.message);
  });
})();
