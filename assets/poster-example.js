(() => {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  const WIDTH = 480, HEIGHT = 600;
  const concepts = [
    {
      id: 'type', name: 'Type as image',
      gain: 'Make the festival name readable from across the street.',
      cost: 'The name leaves little space for the program.',
      executions: [
        {id: 'grid', name: 'Stacked type', draw: drawMonumentalGrid,
          gain: 'Separate the two words with a thick rule.',
          cost: 'A longer name would force smaller letters.'},
        {id: 'overprint', name: 'Offset overprint', draw: drawOffsetOverprint,
          gain: 'Overlap two impressions of the title to suggest printmaking.',
          cost: 'The outlines can blur at thumbnail size.'}
      ]
    },
    {
      id: 'pier', name: 'The pier',
      gain: 'Use the silhouette of the venue as a landmark.',
      cost: 'An unfamiliar visitor may miss the reference.',
      executions: [
        {id: 'section', name: 'Pier supports', draw: drawSectionCut,
          gain: 'Repeat the arches beneath the deck to show its length.',
          cost: 'A tight crop can hide the connection to the water.'},
        {id: 'harbor', name: 'Night harbor', draw: drawNightHarbor,
          gain: 'Frame the pier against the water at dusk.',
          cost: 'The scene may suggest an evening event.'}
      ]
    },
    {
      id: 'pattern', name: 'Generative pattern',
      gain: 'Give each festival edition its own arrangement of marks.',
      cost: 'Dense patterns can distract from the event details.',
      executions: [
        {id: 'orbit', name: 'Orbits', draw: drawOrbitField,
          gain: 'Gather the marks around a shared center.',
          cost: 'Fine circles can disappear in a small reproduction.'},
        {id: 'ribbon', name: 'Ribbons', draw: drawRibbonMatrix,
          gain: 'Lead the eye across the poster with bands of color.',
          cost: 'The narrow title block limits the size of the name.'}
      ]
    }
  ];
  const fields = [
    {key: 'scale', label: 'Type scale', min: 1, max: 10, step: 1, value: 7, unit: ''},
    {key: 'density', label: 'Mark density', min: 1, max: 10, step: 1, value: 6, unit: ''}
  ];

  function stream(seed) {
    let state = seed;
    return () => {
      state = (Math.imul(1664525, state) + 1013904223) >>> 0;
      return state / 4294967296;
    };
  }

  function add(parent, tag, attrs, content) {
    const node = document.createElementNS(NS, tag);
    for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
    if (content !== undefined) node.textContent = content;
    parent.append(node);
    return node;
  }

  const group = (parent, attrs) => add(parent, 'g', attrs);
  const text = (parent, x, y, value, attrs) => add(parent, 'text', {x, y, ...attrs}, value);
  const rect = (parent, x, y, width, height, fill, attrs) => add(parent, 'rect', {x, y, width, height, fill, ...attrs});
  const line = (parent, x1, y1, x2, y2, stroke, attrs) => add(parent, 'line', {x1, y1, x2, y2, stroke, ...attrs});
  const polygon = (parent, points, fill) => add(parent, 'polygon', {points, fill});
  const circle = (parent, cx, cy, r, fill, attrs) => add(parent, 'circle', {cx, cy, r, fill, ...attrs});

  function label(parent, x, y, value, fill, attrs) {
    return text(parent, x, y, value, {
      fill, 'font-family': 'Arial, Helvetica, sans-serif', 'font-size': 10,
      'font-weight': 700, 'letter-spacing': 1.5, ...attrs
    });
  }

  function footer(parent, {color, accent}) {
    line(parent, 26, 552, 454, 552, accent, {'stroke-width': 2});
    label(parent, 26, 573, 'FORM & FIELD', color, {'font-size': 12});
    label(parent, 240, 573, '16–18 MAY', color, {'font-size': 12, 'text-anchor': 'middle'});
    label(parent, 454, 573, 'NORTH PIER', color, {'font-size': 12, 'text-anchor': 'end'});
  }

  function drawMonumentalGrid(svg, {scale, density}, random) {
    const bg = '#10151d';
    const paper = '#f4f0e8';
    const acid = '#e9f04b';
    const coral = '#ff604d';
    const blue = '#4e77ff';
    rect(svg, 0, 0, WIDTH, HEIGHT, bg);
    rect(svg, 24, 24, 432, 7, acid);
    label(svg, 26, 53, 'DESIGN FESTIVAL', acid, {'font-size': 10, 'letter-spacing': 1.8});
    label(svg, 454, 53, '16–18 MAY', acid, {'text-anchor': 'end', 'font-size': 8.5, 'letter-spacing': 1.1});

    const titleSize = 89 + scale * 2.7;
    text(svg, 22, 158, 'FORM', {
      fill: paper,
      'font-family': 'Arial Black, Arial, Helvetica, sans-serif',
      'font-size': titleSize,
      'font-weight': 900,
      'letter-spacing': -4.5
    });
    rect(svg, 23, 177, 335 + scale * 3, 10, acid);
    text(svg, 20, 276, '& FIELD', {
      fill: acid,
      'font-family': 'Arial Black, Arial, Helvetica, sans-serif',
      'font-size': titleSize - 8,
      'font-weight': 900,
      'letter-spacing': -4.5
    });
    text(svg, 26, 307, 'TALKS / WORKSHOPS / EXHIBITIONS', {
      fill: paper,
      'font-family': 'Arial, Helvetica, sans-serif',
      'font-size': 9,
      'font-weight': 700,
      'letter-spacing': 1.8
    });

    const x0 = 30 + random() * 18;
    const y0 = 346 + random() * 8;
    const rows = 2 + Math.floor(density / 3);
    const cols = 5 + density;
    const spacing = Math.min(38, (482 - y0) / (rows - 1));
    for (let row = 0; row < rows; row += 1) {
      const y = y0 + row * spacing;
      line(svg, x0, y, 450, y, blue, {'stroke-width': 1.25, 'stroke-opacity': .7});
      for (let col = 0; col < cols; col += 1) {
        const x = x0 + col * ((420 - x0 + 30) / cols);
        const jitter = (random() - .5) * 13;
        const length = 14 + random() * (29 + density * 2);
        line(svg, x + jitter, y - 16, x + jitter, y + length, col % 4 === 0 ? coral : paper, {
          'stroke-width': col % 4 === 0 ? 5 : 1.5,
          'stroke-opacity': col % 4 === 0 ? .95 : .72
        });
      }
    }
    circle(svg, 395 + random() * 18, 421 + random() * 18, 29 + density * 2, coral, {'fill-opacity': .94});
    line(svg, 355, 388, 451, 467, acid, {'stroke-width': 2});
    line(svg, 350, 475, 449, 392, blue, {'stroke-width': 2});
    footer(svg, {color: paper, accent: acid});
  }

  function drawOffsetOverprint(svg, {scale, density}, random) {
    const paper = '#f5efe2';
    const ink = '#17161b';
    const red = '#ef553f';
    const blue = '#3155d9';
    const yellow = '#f0c84a';
    rect(svg, 0, 0, WIDTH, HEIGHT, paper);
    polygon(svg, '348,0 480,0 480,148 428,130', red);
    polygon(svg, '398,0 480,0 480,92 451,82', blue);
    label(svg, 28, 41, 'DESIGN FESTIVAL', ink, {'font-size': 10, 'letter-spacing': 1.7});
    label(svg, 453, 41, '16–18 MAY', paper, {'text-anchor': 'end', 'font-size': 8.5, 'letter-spacing': 1.1});
    line(svg, 27, 61, 453, 61, ink, {'stroke-width': 1});

    const titleSize = 87 + scale * 2.9;
    const shift = 4 + random() * 5;
    const titleGroup = group(svg, {transform: 'rotate(' + (-1.2 + random() * 2.4).toFixed(2) + ' 236 190)'});
    text(titleGroup, 25 + shift, 174, 'FORM', {
      fill: red,
      'font-family': 'Arial Black, Arial, Helvetica, sans-serif',
      'font-size': titleSize,
      'font-weight': 900,
      'letter-spacing': -4.2,
      opacity: .84
    });
    text(titleGroup, 25, 168, 'FORM', {
      fill: 'none',
      stroke: ink,
      'stroke-width': 2.3,
      'font-family': 'Arial Black, Arial, Helvetica, sans-serif',
      'font-size': titleSize,
      'font-weight': 900,
      'letter-spacing': -4.2
    });
    text(svg, 30, 280, '& FIELD', {
      fill: ink,
      'font-family': 'Arial Black, Arial, Helvetica, sans-serif',
      'font-size': titleSize - 10,
      'font-weight': 900,
      'letter-spacing': -4.5
    });
    rect(svg, 28, 295, 250 + scale * 4, 8, yellow);
    label(svg, 30, 328, 'TALKS / WORKSHOPS / EXHIBITIONS', ink, {'font-size': 9, 'letter-spacing': 1.25});

    const markCount = 4 + density;
    for (let i = 0; i < markCount; i += 1) {
      const mx = 312 + (i % 3) * 48 + (random() - .5) * 11;
      const my = 335 + Math.floor(i / 3) * 32 + (random() - .5) * 8;
      line(svg, mx, my, mx + 27 + random() * 28, my, i % 2 ? blue : red, {'stroke-width': i % 3 === 0 ? 4 : 1});
      line(svg, mx, my - 5, mx, my + 5, ink, {'stroke-width': 1});
    }
    circle(svg, 387 + random() * 34, 454 + random() * 20, 38 + density * .9, blue, {'fill-opacity': .9});
    circle(svg, 387 + random() * 34, 454 + random() * 20, 22 + density * .5, yellow, {'fill-opacity': .92});
    line(svg, 302, 400, 451, 529, ink, {'stroke-width': 1.2});
    line(svg, 302, 529, 451, 400, red, {'stroke-width': 1.2});
    footer(svg, {color: ink, accent: red});
  }

  function drawSectionCut(svg, {scale, density}, random) {
    const sand = '#e8dfce';
    const black = '#20272b';
    const rust = '#b94f3e';
    const teal = '#2c7471';
    const pale = '#f7f2e7';
    rect(svg, 0, 0, WIDTH, HEIGHT, sand);
    rect(svg, 24, 24, 432, 98, black);
    label(svg, 42, 52, 'DESIGN FESTIVAL', pale, {'font-size': 9, 'letter-spacing': 1.55});
    const title = text(svg, 39, 103, 'FORM ', {
      fill: pale, 'font-family': 'Arial Black, Arial, Helvetica, sans-serif',
      'font-size': 42 + scale, 'font-weight': 900, 'letter-spacing': -2.3
    });
    add(title, 'tspan', {fill: '#ef9379'}, '& FIELD');

    const baseY = 463, roofY = 197 + Math.floor(random() * 25);
    const bayCount = 3 + Math.floor(density / 2);
    const bayWidth = 396 / bayCount;
    const sunX = 107 + random() * 266;
    circle(svg, sunX, 337, 52, rust);
    rect(svg, 42, 381, 396, 82, teal, {'fill-opacity': .38});
    for (let i = 0; i < 9 + density; i++) {
      const y = 382 + i * (125 / (9 + density));
      line(svg, 42 + random() * 22, y, 438 - random() * 22, y, i % 3 ? teal : pale,
        {'stroke-width': i % 2 ? 1 : 3});
    }
    for (let i = 0; i < bayCount; i += 1) {
      const x = 42 + i * bayWidth;
      const inset = bayWidth * .13;
      const spring = roofY + 36 + bayWidth / 2;
      const span = bayWidth - inset * 2;
      const d = `M${x} ${roofY}h${bayWidth}V${baseY}h-${inset}V${spring}a${span/2} ${span/2} 0 0 0 -${span} 0V${baseY}H${x}Z`;
      add(svg, 'path', {d, fill: i % 2 ? teal : black});
      line(svg, x, roofY - 23, x, roofY, black, {'stroke-width': 2});
    }
    line(svg, 438, roofY - 23, 438, roofY, black, {'stroke-width': 2});
    line(svg, 41, roofY - 23, 439, roofY - 23, black, {'stroke-width': 3});
    rect(svg, 36, roofY - 5, 408, 12, rust);
    label(svg, 42, 143, 'TALKS / WORKSHOPS / EXHIBITIONS', black, {'font-size': 8.5, 'letter-spacing': 1.1});
    footer(svg, {color: black, accent: rust});
  }

  function drawNightHarbor(svg, {scale, density}, random) {
    const navy = '#0b1724';
    const ink = '#102230';
    const cream = '#f7edda';
    const cyan = '#70d5cb';
    const orange = '#f1724e';
    rect(svg, 0, 0, WIDTH, HEIGHT, navy);
    label(svg, 26, 39, 'DESIGN FESTIVAL', cream, {'font-size': 10, 'letter-spacing': 1.7});
    label(svg, 453, 39, '16–18 MAY', cream, {'text-anchor': 'end', 'font-size': 8.5, 'letter-spacing': 1.1});
    line(svg, 26, 56, 454, 56, cyan, {'stroke-width': 1});

    const sunX = 319 + (random() - .5) * 34;
    const sunY = 162 + (random() - .5) * 24;
    circle(svg, sunX, sunY, 70 + density * 1.5, orange, {'fill-opacity': .95});
    circle(svg, sunX, sunY, 57 + density * .8, cream, {'fill-opacity': .18});
    const horizon = 284 + random() * 14;
    for (let i = 0; i < density + 4; i += 1) {
      const gy = horizon + i * (9 + random() * 3);
      line(svg, 38, gy, 445, gy + (random() - .5) * 2, cyan, {'stroke-width': i === 0 ? 2 : 1, 'stroke-opacity': .32 + i / 40});
    }
    for (let beam = 0; beam < 5 + Math.floor(density / 2); beam += 1) {
      const startX = 42 + beam * 80 + (random() - .5) * 12;
      const endX = 210 + random() * 190;
      line(svg, startX, 270, endX, 120 + random() * 90, cyan, {'stroke-width': beam % 3 === 0 ? 2 : 1, 'stroke-opacity': .5});
    }
    polygon(svg, '0,424 480,375 480,480 0,480', ink);
    for (let post = 0; post < 4 + Math.floor(density / 3); post += 1) {
      const px = 48 + post * 82 + (random() - .5) * 10;
      const py = 349 + random() * 14;
      line(svg, px, py, px + 27, 470, cream, {'stroke-width': 3, 'stroke-opacity': .76});
    }
    rect(svg, 25, 82, 215, 252, cream);
    text(svg, 43, 156, 'FORM', {
      fill: ink,
      'font-family': 'Arial Black, Arial, Helvetica, sans-serif',
      'font-size': 48 + scale * 1.15,
      'font-weight': 900,
      'letter-spacing': -3.5
    });
    text(svg, 41, 230, '&', {
      fill: orange,
      'font-family': 'Arial Black, Arial, Helvetica, sans-serif',
      'font-size': 58 + scale * 1.3,
      'font-weight': 900
    });
    text(svg, 42, 300, 'FIELD', {
      fill: ink,
      'font-family': 'Arial Black, Arial, Helvetica, sans-serif',
      'font-size': 45 + scale * .85,
      'font-weight': 900,
      'letter-spacing': -2.6
    });
    label(svg, 452, 516, 'TALKS / WORKSHOPS / EXHIBITIONS', cream, {'text-anchor': 'end', 'font-size': 8.5, 'letter-spacing': 1.05});
    footer(svg, {color: cream, accent: cyan});
  }

  function drawOrbitField(svg, {scale, density}, random) {
    const blush = '#f1d8c7';
    const ink = '#171c26';
    const violet = '#6b4ce6';
    const tangerine = '#ed684c';
    const lime = '#bdd75a';
    rect(svg, 0, 0, WIDTH, HEIGHT, blush);
    label(svg, 27, 39, 'DESIGN FESTIVAL', ink, {'font-size': 10, 'letter-spacing': 1.7});
    label(svg, 453, 39, '16–18 MAY', ink, {'text-anchor': 'end', 'font-size': 8.5, 'letter-spacing': 1.1});
    line(svg, 27, 56, 453, 56, ink, {'stroke-width': 1});

    const cx = 240 + (random() - .5) * 26;
    const cy = 242 + (random() - .5) * 18;
    const field = add(svg, 'svg', {
      x: 0, y: 68, width: 480, height: 350, viewBox: '0 68 480 350', overflow: 'hidden'
    });
    const orbitGroup = group(field, {transform: `rotate(${(-32 + random() * 24).toFixed(2)} ${cx} ${cy})`});
    for (let ring = 0; ring < density + 5; ring += 1) {
      const radius = 45 + ring * 192 / (density + 4);
      add(orbitGroup, 'ellipse', {
        cx, cy,
        rx: radius * 1.17,
        ry: radius * .58,
        fill: 'none',
        stroke: ring % 3 === 0 ? violet : ink,
        'stroke-width': ring % 4 === 0 ? 3 : 1.3,
        'stroke-opacity': .87 - ring * .025
      });
    }
    circle(orbitGroup, cx, cy, 52, violet);
    circle(orbitGroup, cx + 9, cy - 6, 22, lime);
    for (let dot = 0; dot < density * 4 + 8; dot += 1) {
      const angle = random() * Math.PI * 2;
      const distance = 68 + random() * 157;
      const dx = cx + Math.cos(angle) * distance * 1.18;
      const dy = cy + Math.sin(angle) * distance * .58;
      circle(orbitGroup, dx, dy, 3 + random() * 7, dot % 4 ? tangerine : ink);
    }
    text(svg, 240, 485, 'Form & Field', {
      fill: ink, 'text-anchor': 'middle', 'font-family': 'Georgia, Times, serif',
      'font-size': 57 + scale * 1.7, 'letter-spacing': -3.6
    });
    label(svg, 240, 518, 'TALKS / WORKSHOPS / EXHIBITIONS', ink, {'text-anchor': 'middle', 'letter-spacing': 1.2});
    footer(svg, {color: ink, accent: violet});
  }

  function drawRibbonMatrix(svg, {scale, density}, random) {
    const plum = '#21162c';
    const cream = '#f9f0df';
    const coral = '#f06d57';
    const mint = '#93d2ba';
    const lilac = '#9d7ce8';
    rect(svg, 0, 0, WIDTH, HEIGHT, plum);
    label(svg, 27, 39, 'DESIGN FESTIVAL', cream, {'font-size': 10, 'letter-spacing': 1.7});
    label(svg, 453, 39, '16–18 MAY', cream, {'text-anchor': 'end', 'font-size': 8.5, 'letter-spacing': 1.1});
    line(svg, 27, 56, 453, 56, mint, {'stroke-width': 1});
    rect(svg, 26, 88, 214, 316, cream);
    rect(svg, 26, 88, 214, 10, coral);
    text(svg, 42, 172, 'FORM', {
      fill: plum,
      'font-family': 'Arial Black, Arial, Helvetica, sans-serif',
      'font-size': 48 + scale * 1.2,
      'font-weight': 900,
      'letter-spacing': -3.1
    });
    text(svg, 42, 244, '&', {
      fill: coral,
      'font-family': 'Arial Black, Arial, Helvetica, sans-serif',
      'font-size': 57 + scale * 1.2,
      'font-weight': 900
    });
    text(svg, 42, 310, 'FIELD', {
      fill: plum,
      'font-family': 'Arial Black, Arial, Helvetica, sans-serif',
      'font-size': 44 + scale * .8,
      'font-weight': 900,
      'letter-spacing': -2.5
    });

    const ribbonGroup = group(svg, {transform: 'translate(244 90)'});
    const count = 3 + Math.floor(density / 2);
    for (let i = 0; i < count; i += 1) {
      const y = 40 + i * 262 / (count - 1);
      const wobble = (random() - .5) * 45;
      const c1 = 35 + random() * 50;
      const c2 = 110 + random() * 80;
      const end = 196 + random() * 22;
      const color = i % 3 === 0 ? coral : (i % 3 === 1 ? mint : lilac);
      const path = 'M 0 ' + y + ' C ' + c1.toFixed(1) + ' ' + (y - 35 + wobble).toFixed(1) + ', ' + c2.toFixed(1) + ' ' + (y + 46 + wobble).toFixed(1) + ', ' + end.toFixed(1) + ' ' + (y - 7 + wobble * .2).toFixed(1);
      add(ribbonGroup, 'path', {d: path, fill: 'none', stroke: color, 'stroke-width': 12 + (i % 2) * 7, 'stroke-linecap': 'square', 'stroke-opacity': .91});
      add(ribbonGroup, 'path', {d: path, fill: 'none', stroke: cream, 'stroke-width': 1, 'stroke-opacity': .62});
    }
    for (let mark = 0; mark < density + 2; mark += 1) {
      const mx = 260 + mark * 146 / (density + 1) + (random() - .5) * 9;
      line(svg, mx, 419, mx + 42 + random() * 20, 463 + random() * 12, cream, {'stroke-width': mark % 2 ? 1 : 2, 'stroke-opacity': .5});
    }
    label(svg, 453, 493, 'TALKS / WORKSHOPS / EXHIBITIONS', cream, {'text-anchor': 'end', 'font-size': 8.5, 'letter-spacing': 1.05});
    footer(svg, {color: cream, accent: mint});
  }

  // Use only the supplied settings. Even exported SVG markup is stable across replays.
  function render(host, settings) {
    const concept = concepts.find(c => c.id === settings.concept);
    const execution = concept.executions.find(e => e.id === settings.execution);
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttributeNS('http://www.w3.org/2000/xmlns/', 'xmlns', NS);
    svg.setAttribute('width', WIDTH);
    svg.setAttribute('height', HEIGHT);
    svg.setAttribute('viewBox', '0 0 480 600');
    svg.setAttribute('role', 'img');
    add(svg, 'title', {}, 'Form & Field design festival, 16–18 May at North Pier');
    add(svg, 'desc', {}, execution.name + '. Talks, workshops and exhibitions.');
    execution.draw(svg, settings, stream(settings.seed));
    host.replaceChildren(svg);
  }

  window.study = {concepts, fields, render};
})();
