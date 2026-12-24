import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {mkdtemp, mkdir, readFile, rm, writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {afterEach, test} from 'node:test';
import {createProjectStore} from '../assets/project-store.mjs';
import menuSettingsModule from '../assets/menu-settings.js';

const {defaults, valid} = menuSettingsModule;

const roots = [];

async function makeFixture() {
  const root = await mkdtemp(join(tmpdir(), 'design-lab-project-store-'));
  roots.push(root);
  await mkdir(join(root, 'assets'));
  await writeFile(join(root, 'assets/menu.config.json'), `${JSON.stringify(defaults, null, 2)}\n`);
  return root;
}

async function makeServer(root, options = {}) {
  let handler;
  const server = createServer((request, response) => handler.handleRequest(request, response));
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen({host: '127.0.0.1', port: 0}, resolve);
  });
  const address = server.address();
  const origin = `http://127.0.0.1:${address.port}`;
  handler = createProjectStore({
    rootDir: root,
    relativePath: 'assets/menu.config.json',
    validate: valid,
    defaults,
    origin,
    development: true,
    ...options,
  });
  return {
    server,
    origin,
    async close() {
      await new Promise(resolve => server.close(resolve));
    },
  };
}

async function request(origin, pathname, options = {}) {
  return fetch(`${origin}${pathname}`, options);
}

async function json(response) {
  const body = await response.text();
  return body ? JSON.parse(body) : null;
}

afterEach(async () => {
  await Promise.all(roots.splice(0).map(root => rm(root, {recursive: true, force: true})));
});

test('GET and PUT save a validated snapshot and return the confirmed revision', async () => {
  const root = await makeFixture();
  const server = await makeServer(root);
  try {
    const initialResponse = await request(server.origin, '/lab/menu/settings');
    assert.equal(initialResponse.status, 200);
    const initial = await json(initialResponse);
    assert.deepEqual(initial.values, defaults);
    assert.equal(initial.path, 'assets/menu.config.json');
    assert.match(initial.revision, /^r1-/);

    const next = structuredClone(defaults);
    next.enter.duration = 320;
    const savedResponse = await request(server.origin, '/lab/menu/settings', {
      method: 'PUT',
      headers: {Origin: server.origin, 'Content-Type': 'application/json'},
      body: JSON.stringify({values: next, revision: initial.revision}),
    });
    assert.equal(savedResponse.status, 200);
    const saved = await json(savedResponse);
    assert.deepEqual(saved.values, next);
    assert.notEqual(saved.revision, initial.revision);
    assert.deepEqual(JSON.parse(await readFile(join(root, 'assets/menu.config.json'), 'utf8')), next);
  } finally {
    await server.close();
  }
});

test('serializes concurrent saves and rejects stale retries, including the same revision', async () => {
  const root = await makeFixture();
  const server = await makeServer(root);
  try {
    const initial = await json(await request(server.origin, '/lab/menu/settings'));
    const first = structuredClone(defaults);
    first.enter.duration = 310;
    const second = structuredClone(defaults);
    second.exit.duration = 210;
    const responses = await Promise.all([first, second].map(values => request(server.origin, '/lab/menu/settings', {
      method: 'PUT',
      headers: {Origin: server.origin, 'Content-Type': 'application/json'},
      body: JSON.stringify({values, revision: initial.revision}),
    })));
    assert.deepEqual(responses.map(response => response.status).sort(), [200, 409]);

    const staleRetry = await request(server.origin, '/lab/menu/settings', {
      method: 'PUT',
      headers: {Origin: server.origin, 'Content-Type': 'application/json'},
      body: JSON.stringify({values: first, revision: initial.revision}),
    });
    assert.equal(staleRetry.status, 409);
    const current = await json(await request(server.origin, '/lab/menu/settings'));
    assert.ok(current.values.enter.duration === 310 || current.values.exit.duration === 210);
  } finally {
    await server.close();
  }
});

test('rejects malformed, unknown, invalid and oversized requests without changing the file', async () => {
  const root = await makeFixture();
  const server = await makeServer(root, {maxBodyBytes: 512});
  try {
    const initial = await json(await request(server.origin, '/lab/menu/settings'));
    const before = await readFile(join(root, 'assets/menu.config.json'), 'utf8');
    const cases = [
      {body: JSON.stringify({values: defaults, revision: initial.revision, extra: true}), expected: 400},
      {body: JSON.stringify({values: {...defaults, extra: true}, revision: initial.revision}), expected: 400},
      {body: '{', expected: 400},
      {body: 'x'.repeat(600), expected: 413},
    ];
    for (const {body, expected} of cases) {
      const response = await request(server.origin, '/lab/menu/settings', {
        method: 'PUT',
        headers: {Origin: server.origin, 'Content-Type': 'application/json'},
        body,
      });
      assert.equal(response.status, expected);
    }
    const wrongType = await request(server.origin, '/lab/menu/settings', {
      method: 'PUT',
      headers: {Origin: server.origin, 'Content-Type': 'text/plain'},
      body: '{}',
    });
    assert.equal(wrongType.status, 415);
    const post = await request(server.origin, '/lab/menu/settings', {method: 'POST'});
    assert.equal(post.status, 405);
    assert.equal(await readFile(join(root, 'assets/menu.config.json'), 'utf8'), before);
  } finally {
    await server.close();
  }
});

test('requires the configured same-origin Host and Origin, and production is unavailable', async () => {
  const root = await makeFixture();
  const server = await makeServer(root);
  try {
    const initial = await json(await request(server.origin, '/lab/menu/settings'));
    const payload = JSON.stringify({values: defaults, revision: initial.revision});
    const foreignOrigin = await request(server.origin, '/lab/menu/settings', {
      method: 'PUT', headers: {Origin: 'http://evil.example', 'Content-Type': 'application/json'}, body: payload,
    });
    assert.equal(foreignOrigin.status, 403);
    const missingOrigin = await request(server.origin, '/lab/menu/settings', {
      method: 'PUT', headers: {'Content-Type': 'application/json'}, body: payload,
    });
    assert.equal(missingOrigin.status, 403);
    const wrongHost = await fetch(`${server.origin.replace('127.0.0.1', 'localhost')}/lab/menu/settings`, {
      headers: {Origin: server.origin},
    });
    assert.equal(wrongHost.status, 403);
  } finally {
    await server.close();
  }

  const production = createProjectStore({
    rootDir: root,
    relativePath: 'assets/menu.config.json',
    validate: valid,
    defaults,
    development: false,
    origin: 'http://127.0.0.1:1',
  });
  const productionServer = createServer((request, response) => production.handleRequest(request, response));
  await new Promise((resolve, reject) => {
    productionServer.once('error', reject);
    productionServer.listen({host: '127.0.0.1', port: 0}, resolve);
  });
  try {
    const response = await fetch(`http://127.0.0.1:${productionServer.address().port}/lab/menu/settings`, {
      method: 'PUT', body: 'not read',
    });
    assert.equal(response.status, 404);
  } finally {
    await new Promise(resolve => productionServer.close(resolve));
  }
});

test('the gallery embeds only static studies and keeps project files private', async () => {
  const {startServer} = await import('../assets/serve-lab.mjs');
  const server = await startServer({projectRoot: await makeFixture(), port: 0, quiet: true});
  try {
    const get = path => fetch(server.origin + '/lab/' + path);
    const gallery = await get('gallery');
    assert.equal(gallery.status, 200);
    assert.match(await gallery.text(), /Component gallery/);
    for (const path of ['', 'menu-example.html', 'gallery-theme.js', 'design-system.css']) {
      const response = await get(path);
      assert.equal(response.status, 200, path);
      assert.equal(response.headers.get('X-Frame-Options'), 'SAMEORIGIN');
    }
    assert.equal((await get('menu/')).headers.get('X-Frame-Options'), 'DENY');
    for (const path of ['menu.config.json', 'project-store.mjs', 'menu/gallery-example.html', 'gallery/settings']) {
      assert.equal((await get(path)).status, 404, path);
    }
  } finally {
    await server.close();
  }
});
