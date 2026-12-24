// Optional, with the same Playwright installation as tuning.browser.mjs.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readdir} from 'node:fs/promises';

const assets = new URL('../assets/', import.meta.url);
const url = file => new URL(file, assets).href;
const files = (await readdir(assets)).filter(name => name.endsWith('.html'));
const engine = process.argv[2] ?? 'chromium';
const playwright = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || 'playwright');
const browser = await playwright[engine].launch();
const errors = [];
try {
  for (const width of [360, 1200]) {
    const page = await browser.newPage({viewport: {width, height: 860}, hasTouch: width === 360});
    page.setDefaultTimeout(5000);
    page.on('pageerror', error => errors.push(error.message));
    page.on('requestfailed', request => {
      if (!/cancelled|aborted/i.test(request.failure().errorText)) errors.push(request.url());
    });
    for (const file of files) {
      await page.goto(url(file));
      const colors = [];
      for (const colorScheme of ['light', 'dark']) {
        await page.emulateMedia({colorScheme});
        const state = await page.evaluate(() => {
          const body = getComputedStyle(document.body);
          const page = document.documentElement;
          return {bg: body.backgroundColor, ink: body.color, overflow: page.scrollWidth - innerWidth,
            token: body.getPropertyValue('--dl-control').trim(),
            artwork: [...document.querySelectorAll('.room, #preview .picker button, .route, .poster, .schedule-preview, .stage-caption, .preview strong')]
              .map(el => [getComputedStyle(el).color, getComputedStyle(el).backgroundColor])};
        });
        assert.equal(state.token, width === 360 ? '44px' : '32px', file);
        assert(state.overflow <= 1, file + ' at ' + width + ' overflows by ' + state.overflow);
        colors.push(state);
      }
      assert.notEqual(colors[0].bg, colors[1].bg, file + ' page surface');
      assert.notEqual(colors[0].ink, colors[1].ink, file + ' text');
      assert.deepEqual(colors[0].artwork, colors[1].artwork, file + ' preview changed with the tools');
    }

    await page.goto(url('poster-example.html'));
    for (let round = 0; round < 2; round++) {
      await page.locator('#options button').first().click();
      await page.locator('#branch').click();
    }
    for (const action of ['Undo', 'Redo']) {
      const icon = page.getByRole('button', {name: action, exact: true});
      const box = await icon.boundingBox();
      assert.equal(box.width, box.height, action + ' should fit its square button');
      assert.equal(box.width, width === 360 ? 44 : 32);
    }
    await page.goto(url('gallery-example.html'));
    const button = name => page.getByRole('button', {name, exact: true});
    const exact = page.getByRole('spinbutton', {name: /Contours/});
    await exact.fill('64');
    await exact.press('Tab');
    await button('Light').focus();
    await page.keyboard.press('Space');
    assert.equal(await page.locator('html').getAttribute('data-dl-theme'), 'light');
    assert.equal(await page.locator('#drawing path').count(), 64);
    const study = page.frameLocator('iframe').locator('html');
    await page.frameLocator('iframe').locator('html[data-dl-theme="light"]').waitFor();
    const light = await study.evaluate(el => getComputedStyle(el.ownerDocument.body).backgroundColor);
    await button('Dark').click();
    await page.frameLocator('iframe').locator('html[data-dl-theme="dark"]').waitFor();
    assert.notEqual(await study.evaluate(el => getComputedStyle(el.ownerDocument.body).backgroundColor), light);
    assert.equal(await exact.inputValue(), '64');
    await button('Undo').click();
    assert.equal(await exact.inputValue(), '54');
    await button('Redo').click();
    assert.equal(await exact.inputValue(), '64');
    const name = page.getByRole('textbox', {name: 'Drawing name'});
    await name.fill('   ');
    assert(await button('Rename').isDisabled());
    await name.fill('Contour study');
    await name.press('Enter');
    assert.equal(await page.locator('figcaption span').textContent(), 'Contour study');
    await page.emulateMedia({reducedMotion: 'reduce'});
    assert(await button('Undo').evaluate(el => getComputedStyle(el).transitionDuration.split(',').every(t => parseFloat(t) === 0)));

    // A project can theme two tool roots independently without restyling its own controls.
    const scoped = await page.evaluate(() => {
      const root = document.createElement('div');
      root.innerHTML = '<button>Host</button><section data-dl-theme="dark"></section><section data-dl-theme="light"></section>';
      document.body.append(root);
      const color = el => getComputedStyle(el).backgroundColor;
      const before = color(root.firstChild);
      const panels = [...root.querySelectorAll('section')].map(host => DesignLab.controls(host, {
        fields: [{key: 'width', label: 'Width', type: 'range', min: 1, max: 20, value: 3}]
      }));
      const inputs = [...root.querySelectorAll('.dl-controls-exact')].map(color);
      panels.forEach(panel => panel.destroy());
      return {before, after: color(root.firstChild), inputs};
    });
    assert.equal(scoped.before, scoped.after);
    assert.notEqual(scoped.inputs[0], scoped.inputs[1]);
    await page.close();
    console.log(engine, width, files.length, 'pages in light and dark, gallery, keyboard and theme isolation passed');
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
