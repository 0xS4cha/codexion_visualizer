import { createServer } from 'node:http';
import { createReadStream, existsSync, statSync } from 'node:fs';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { pathToFileURL } from 'node:url';

const ROOT = resolve(import.meta.dirname, '..');
const DIST = join(ROOT, 'dist');
const API = join(ROOT, 'api');
const PORT = Number(process.env.PORT) || 3000;
const MAX_BODY = 1024 * 1024 * 5;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.wasm': 'application/wasm',
};

const handlerCache = new Map();

function resolveHandlerFile(route) {
  // route like "runs" or "cases/vote"; reject anything odd and private _utils.
  if (!/^[a-zA-Z0-9/_-]+$/.test(route) || route.split('/').some((p) => p.startsWith('_') || p === '')) {
    return null;
  }
  const file = join(API, `${route}.ts`);
  return file.startsWith(API + sep) && existsSync(file) ? file : null;
}

async function loadHandler(file) {
  if (!handlerCache.has(file)) {
    handlerCache.set(file, import(pathToFileURL(file).href).then((m) => m.default));
  }
  return handlerCache.get(file);
}

function readBody(req) {
  return new Promise((ok, fail) => {
    const chunks = [];
    let size = 0;
    req.on('data', (c) => {
      size += c.length;
      if (size > MAX_BODY) {
        fail(Object.assign(new Error('Payload too large'), { status: 413 }));
        req.destroy();
      } else chunks.push(c);
    });
    req.on('end', () => ok(Buffer.concat(chunks)));
    req.on('error', fail);
  });
}

function parseBody(raw, contentType = '') {
  if (!raw.length) return undefined;
  const text = raw.toString('utf8');
  if (contentType.includes('application/json')) return JSON.parse(text);
  if (contentType.includes('application/x-www-form-urlencoded')) return Object.fromEntries(new URLSearchParams(text));
  if (contentType.startsWith('text/')) return text;
  return raw;
}

function enhance(req, res, url) {
  const query = {};
  for (const [k, v] of url.searchParams) {
    query[k] = k in query ? [].concat(query[k], v) : v;
  }
  req.query = query;
  req.cookies = Object.fromEntries(
    (req.headers.cookie ?? '').split(';').filter(Boolean).map((c) => {
      const i = c.indexOf('=');
      return [c.slice(0, i).trim(), decodeURIComponent(c.slice(i + 1).trim())];
    }),
  );

  res.status = (code) => { res.statusCode = code; return res; };
  res.json = (data) => {
    if (!res.getHeader('Content-Type')) res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.end(JSON.stringify(data));
    return res;
  };
  res.send = (data) => {
    if (data !== null && typeof data === 'object' && !Buffer.isBuffer(data)) return res.json(data);
    res.end(data);
    return res;
  };
  res.redirect = (a, b) => {
    const [code, location] = typeof a === 'number' ? [a, b] : [307, a];
    res.writeHead(code, { Location: location });
    res.end();
    return res;
  };
}

async function handleApi(req, res, url) {
  const route = url.pathname.slice('/api/'.length).replace(/\/+$/, '');
  const file = resolveHandlerFile(route);
  if (!file) {
    res.writeHead(404, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({ error: 'Not found' }));
  }
  enhance(req, res, url);
  try {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      req.body = parseBody(await readBody(req), req.headers['content-type']);
    }
  } catch (err) {
    res.writeHead(err.status ?? 400, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({ error: err.status ? err.message : 'Invalid body' }));
  }
  const handler = await loadHandler(file);
  await handler(req, res);
}

function serveStatic(req, res, url) {
  let pathname;
  try {
    pathname = decodeURIComponent(url.pathname);
  } catch {
    pathname = '/';
  }
  const candidate = normalize(join(DIST, pathname));
  let file = candidate.startsWith(DIST) && existsSync(candidate) && statSync(candidate).isFile()
    ? candidate
    : null;

  // SPA fallback (mirrors vercel.json): extension-less routes go to index.html.
  if (!file) {
    if (extname(pathname)) {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      return res.end('Not found');
    }
    file = join(DIST, 'index.html');
  }

  const isHashedAsset = file.startsWith(join(DIST, 'assets') + sep);
  res.writeHead(200, {
    'Content-Type': MIME[extname(file).toLowerCase()] ?? 'application/octet-stream',
    'Cache-Control': isHashedAsset ? 'public, max-age=31536000, immutable' : 'no-cache',
  });
  if (req.method === 'HEAD') return res.end();
  createReadStream(file).pipe(res);
}

createServer(async (req, res) => {
  const url = new URL(req.url ?? '/', 'http://localhost');
  try {
    if (url.pathname === '/api' || url.pathname.startsWith('/api/')) {
      await handleApi(req, res, url);
    } else {
      serveStatic(req, res, url);
    }
  } catch (err) {
    console.error(err);
    if (!res.headersSent) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Internal server error' }));
    } else res.end();
  }
}).listen(PORT, () => {
  console.log(`codexion-visualizer listening on http://localhost:${PORT}`);
});
