import {createServer} from 'node:http';
import {constants, promises as fs} from 'node:fs';
import {dirname, extname, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import menu from './menu-settings.js';
import {createProjectStore} from './project-store.mjs';

const script = fileURLToPath(import.meta.url);
const assets = dirname(script);
const route = '/lab/menu/';
const types = {'.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css'};
const menuFiles = new Set([
  'menu-example.html', 'design-system.css', 'gallery-theme.js', 'controls.css', 'draft-history.css', 'menu-example.css', 'motion.css', 'tuning.css', 'variations.css',
  'controls.js', 'draft-history.js', 'draft-recovery.js', 'menu-example.js', 'menu-settings.js', 'motion.js', 'tuning.js', 'variations.js'
]);

// Static demos can appear in the gallery. The file-backed editor stays separate.
const examples = new Set([
  ...menuFiles,
  'canvas.css', 'canvas.js', 'components-example.css', 'components-example.html', 'components-example.js',
  'controls-example.html', 'curve.css', 'curve.js', 'example.html', 'example.js', 'exploration-example.css',
  'exploration-example.js', 'feedback-example.html', 'feedback-example.js', 'feedback.css', 'feedback.js',
  'freeform-example.html', 'freeform-example.js', 'gallery-example.css', 'gallery-example.html', 'gallery-example.js',
  'hold-to-compare.js', 'index-example.css', 'index-example.html', 'index-example.js', 'journey-example.html',
  'journey.css', 'journey.js', 'measure-example.css', 'measure-example.html', 'measure-example.js', 'measure.js',
  'poster-example.html', 'poster-example.js', 'property-transfer.js', 'rounds.js', 'schedule-example.css',
  'schedule-example.html', 'schedule-example.js', 'timeline.css', 'timeline.js', 'timing-example.html'
]);

async function serveAsset(path, response) {
  const editor = path.startsWith(route);
  const prefix = editor ? route : '/lab/';
  const name = path === '/lab/gallery' ? 'gallery-example.html' :
    path.slice(prefix.length) || (editor ? 'menu-example.html' : 'index-example.html');
  if (!path.startsWith(prefix) || !(editor ? menuFiles : examples).has(name)) return response.writeHead(404).end();
  if (!editor) response.setHeader('X-Frame-Options', 'SAMEORIGIN');
  const target = resolve(assets, name);
  let file;
  try {
    if (!(await fs.lstat(target)).isFile()) return response.writeHead(404).end();
    file = await fs.open(target, constants.O_RDONLY | (constants.O_NOFOLLOW ?? 0));
    const body = await file.readFile();
    response.writeHead(200, {'Content-Type': types[extname(name)] + '; charset=utf-8'}).end(body);
  } finally {
    await file?.close();
  }
}

export async function startServer({projectRoot = resolve(assets, '..'), port = process.env.PORT ?? 4173, quiet = false} = {}) {
  if (process.env.NODE_ENV === 'production') throw new Error('Design Lab is development-only.');
  port = Number(port);
  if (!Number.isInteger(port) || port < 0 || port > 65535) throw new Error('Invalid PORT.');
  let origin, store;
  const server = createServer(async (request, response) => {
    response.setHeader('Cache-Control', 'no-store');
    response.setHeader('X-Frame-Options', 'DENY');
    try {
      if (!origin || 'http://' + request.headers.host !== origin) return response.writeHead(403).end();
      const path = new URL(request.url, origin).pathname;
      if (path === route + 'settings') return await store.handleRequest(request, response);
      if (request.method !== 'GET') return response.writeHead(405, {Allow: 'GET'}).end();
      if (path === '/lab') return response.writeHead(308, {Location: '/lab/'}).end();
      if (path === '/lab/menu') return response.writeHead(308, {Location: route}).end();
      await serveAsset(path, response);
    } catch {
      if (!response.headersSent) response.writeHead(404);
      response.end();
    }
  });
  await new Promise((ready, reject) => {
    server.once('error', reject);
    server.listen(port, '127.0.0.1', ready);
  });
  origin = 'http://127.0.0.1:' + server.address().port;
  const url = origin + route;
  try {
    store = createProjectStore({
      rootDir: projectRoot, relativePath: 'assets/menu.config.json', route: route + 'settings',
      validate: menu.valid, defaults: menu.defaults, origin, development: true
    });
    if (!quiet) console.log('Component gallery · ' + origin + '/lab/gallery\nMenu motion · ' + url);
    return {server, origin, url, close: () => new Promise(done => server.close(done))};
  } catch (error) {
    server.close();
    throw error;
  }
}

if (process.argv[1] && await fs.realpath(process.argv[1]).catch(() => '') === script) {
  try { await startServer(); }
  catch (error) { console.error(error.message); process.exitCode = 1; }
}
