import {createHash, randomUUID} from 'node:crypto';
import {constants as fsConstants, promises as fs} from 'node:fs';
import {dirname, isAbsolute, relative, resolve, sep} from 'node:path';

export const DEFAULT_MAX_BODY_BYTES = 32 * 1024;
const queues = new Map();

class StoreError extends Error {
  constructor(status, message, code) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

const fail = (status, message, code) => new StoreError(status, message, code);
const clone = value => value === undefined ? value : structuredClone(value);
const inside = (parent, child) => {
  const distance = relative(parent, child);
  return distance === '' || (distance !== '..' && !distance.startsWith(`..${sep}`) && !isAbsolute(distance));
};

function normalizePath(value) {
  if (typeof value !== 'string' || !value || value.includes('\\') || value.includes('\0') || value.startsWith('/')) {
    throw new TypeError('relativePath must be a non-empty POSIX path');
  }
  if (value.split('/').some(part => !part || part === '.' || part === '..')) {
    throw new TypeError('relativePath must not contain traversal segments');
  }
  return value;
}

function isValid(validate, values) {
  try { return validate(values) === true; } catch { return false; }
}

function revision(raw, stat) {
  const stamp = stat ? `${stat.mtimeNs ?? stat.mtimeMs}:${stat.size}` : 'missing';
  return `r1-${createHash('sha256').update(raw).update('\0').update(stamp).digest('base64url')}`;
}

function respond(response, status, body) {
  const bytes = Buffer.from(JSON.stringify(body));
  response.statusCode = status;
  response.setHeader('Content-Type', 'application/json; charset=utf-8');
  response.setHeader('Cache-Control', 'no-store');
  response.setHeader('Content-Length', bytes.byteLength);
  response.end(bytes);
}

function empty(response, status, headers = {}) {
  response.statusCode = status;
  for (const [name, value] of Object.entries(headers)) response.setHeader(name, value);
  response.end();
}

function queue(key, operation) {
  const previous = queues.get(key) ?? Promise.resolve();
  const current = previous.catch(() => {}).then(operation);
  queues.set(key, current);
  return current.finally(() => {
    if (queues.get(key) === current) queues.delete(key);
  });
}

async function checkTarget(rootDir, targetPath) {
  let root;
  let parent;
  try {
    root = await fs.realpath(rootDir);
    parent = await fs.realpath(dirname(targetPath));
  } catch {
    throw fail(500, 'The project settings directory is unavailable.', 'SETTINGS_DIRECTORY_UNAVAILABLE');
  }
  if (!inside(root, parent)) throw fail(500, 'The settings destination is outside the project.', 'UNSAFE_DESTINATION');
  try {
    const target = await fs.lstat(targetPath);
    if (target.isSymbolicLink() || !target.isFile()) throw fail(500, 'The settings destination is unsafe.', 'UNSAFE_DESTINATION');
  } catch (error) {
    if (error instanceof StoreError || error?.code !== 'ENOENT') throw error;
  }
}

async function readBody(request, maxBytes) {
  const length = request.headers['content-length'];
  if (length !== undefined) {
    if (!/^\d+$/.test(String(length))) {
      request.resume();
      throw fail(400, 'Content-Length must be a non-negative integer.', 'INVALID_CONTENT_LENGTH');
    }
    if (Number(length) > maxBytes) {
      request.resume();
      throw fail(413, 'Request body is too large.', 'BODY_TOO_LARGE');
    }
  }
  const chunks = [];
  let size = 0;
  for await (const chunk of request) {
    size += chunk.length;
    if (size > maxBytes) {
      request.resume();
      throw fail(413, 'Request body is too large.', 'BODY_TOO_LARGE');
    }
    chunks.push(chunk);
  }
  return Buffer.concat(chunks).toString('utf8');
}

function parsePayload(value, validate) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw fail(400, 'The request must be a JSON object.', 'INVALID_REQUEST');
  if (Object.keys(value).length !== 2 || !Object.hasOwn(value, 'values') || !Object.hasOwn(value, 'revision')) throw fail(400, 'The request must contain only values and revision.', 'INVALID_REQUEST');
  if (typeof value.revision !== 'string' || value.revision.length < 1 || value.revision.length > 512) {
    throw fail(400, 'revision must be a non-empty string.', 'INVALID_REVISION');
  }
  if (!isValid(validate, value.values)) throw fail(400, 'Invalid project settings.', 'INVALID_VALUES');
  return {revision: value.revision, values: clone(value.values)};
}

async function writeAtomically(targetPath, values) {
  const temporaryPath = `${targetPath}.${process.pid}.${randomUUID()}.tmp`;
  const handle = await fs.open(temporaryPath, fsConstants.O_WRONLY | fsConstants.O_CREAT | fsConstants.O_EXCL, 0o644);
  try {
    await handle.writeFile(`${JSON.stringify(values, null, 2)}\n`, 'utf8');
    await handle.sync();
    await handle.close();
    await fs.rename(temporaryPath, targetPath);
  } catch (error) {
    try { await handle.close(); } catch {}
    try { await fs.unlink(temporaryPath); } catch {}
    throw error;
  }
}

export function createProjectStore(options = {}) {
  const rootDir = resolve(options.rootDir ?? process.cwd());
  const relativePath = normalizePath(options.relativePath);
  const targetPath = resolve(rootDir, ...relativePath.split('/'));
  if (!inside(rootDir, targetPath) || targetPath === rootDir) throw new TypeError('relativePath must stay inside rootDir');
  const validate = options.validate;
  if (typeof validate !== 'function') throw new TypeError('validate(values) is required');
  const defaults = clone(options.defaults);
  if (defaults !== undefined && !isValid(validate, defaults)) throw new TypeError('defaults must pass validate(values)');
  const development = options.development === true && process.env.NODE_ENV !== 'production';
  const route = options.route ?? '/lab/menu/settings';
  const maxBodyBytes = Number.isInteger(options.maxBodyBytes) && options.maxBodyBytes > 0 ? options.maxBodyBytes : DEFAULT_MAX_BODY_BYTES;
  let expectedOrigin;
  try { expectedOrigin = new URL(options.origin); } catch { expectedOrigin = null; }
  const expectedHost = expectedOrigin?.host;
  const loopback = ['127.0.0.1', 'localhost', '[::1]'].includes(expectedOrigin?.hostname);

  async function getState() {
    await checkTarget(rootDir, targetPath);
    let target;
    try { target = await fs.lstat(targetPath); } catch (error) {
      if (error?.code !== 'ENOENT') throw error;
      if (defaults === undefined) throw fail(404, 'The project settings file was not found.', 'SETTINGS_NOT_FOUND');
      const values = clone(defaults);
      return {values, revision: revision(JSON.stringify(values), null), path: relativePath};
    }
    const noFollow = fsConstants.O_NOFOLLOW ?? 0;
    const file = await fs.open(targetPath, fsConstants.O_RDONLY | noFollow);
    try {
      const raw = await file.readFile('utf8');
      let values;
      try { values = JSON.parse(raw); } catch { throw fail(500, 'The project settings file is not valid JSON.', 'INVALID_STORED_JSON'); }
      if (!isValid(validate, values)) throw fail(500, 'The project settings file is invalid.', 'INVALID_STORED_SETTINGS');
      return {values: clone(values), revision: revision(raw, target), path: relativePath};
    } finally {
      await file.close();
    }
  }

  async function save(value) {
    if (!development) throw fail(404, 'This development-only route is unavailable.', 'DEVELOPMENT_ONLY');
    const payload = parsePayload(value, validate);
    return queue(targetPath, async () => {
      const current = await getState();
      if (payload.revision !== current.revision) throw fail(409, 'The settings changed; reload before saving again.', 'STALE_REVISION');
      await checkTarget(rootDir, targetPath);
      await writeAtomically(targetPath, payload.values);
      return getState();
    });
  }

  function checkRequest(request, needsOrigin) {
    if (!loopback || !/^https?:$/.test(expectedOrigin.protocol) || !expectedHost) throw fail(500, 'The local origin is not configured.', 'ORIGIN_NOT_CONFIGURED');
    if (!['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(request.socket.remoteAddress) ||
        request.headers.host !== expectedHost) throw fail(403, 'Host is not the configured local host.', 'INVALID_HOST');
    const origin = request.headers.origin;
    if ((needsOrigin && origin !== expectedOrigin.origin) || (!needsOrigin && origin !== undefined && origin !== expectedOrigin.origin)) {
      throw fail(403, 'Origin is not the configured local origin.', 'INVALID_ORIGIN');
    }
  }

  async function handleRequest(request, response) {
    if (!development) {
      if (request.method === 'PUT') request.resume();
      empty(response, 404);
      return;
    }
    try {
      const path = new URL(request.url ?? '/', 'http://127.0.0.1').pathname;
      if (path !== route) return empty(response, 404);
      if (request.method !== 'GET' && request.method !== 'PUT') return empty(response, 405, {Allow: 'GET, PUT'});
      checkRequest(request, request.method === 'PUT');
      if (request.method === 'GET') return respond(response, 200, await getState());
      if (String(request.headers['content-type'] ?? '').split(';', 1)[0].trim().toLowerCase() !== 'application/json') {
        request.resume();
        throw fail(415, 'Content-Type must be application/json.', 'UNSUPPORTED_CONTENT_TYPE');
      }
      let payload;
      try { payload = JSON.parse(await readBody(request, maxBodyBytes)); } catch (error) {
        if (error instanceof StoreError) throw error;
        throw fail(400, 'The request body is not valid JSON.', 'INVALID_JSON');
      }
      return respond(response, 200, await save(payload));
    } catch (error) {
      const safe = error instanceof StoreError ? error : fail(500, 'The project settings could not be read or saved.', 'PROJECT_STORE_FAILURE');
      if (!response.headersSent) respond(response, safe.status, {error: safe.message, code: safe.code});
      else response.end();
    }
  }

  return {rootDir, relativePath, targetPath, route, development, getState, save, handleRequest};
}

export {StoreError as ProjectStoreError};
export default createProjectStore;
