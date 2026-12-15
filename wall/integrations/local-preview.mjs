import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { readFile, realpath, rename, rm, stat, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import worker from './spotify-worker.mjs';

const root = await realpath(fileURLToPath(new URL('../../', import.meta.url)));
const tokenFile = new URL('../../.env.spotify', import.meta.url);
const lastTrackFile = new URL('../../.env.spotify-last', import.meta.url);
const pendingTrackFile = new URL('../../.env.spotify-last.tmp', import.meta.url);
const origin = 'http://127.0.0.1:8765';
const mime = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon'
};

const cacheKey = process.env.SPOTIFY_CLIENT_SECRET &&
  createHash('sha256').update('scrap-fm-last-track\0').update(process.env.SPOTIFY_CLIENT_SECRET).digest();
const lastTrackCache = cacheKey && {
  async read() {
    try {
      const [iv, tag, body] = (await readFile(lastTrackFile, 'utf8')).split('.').map(value => Buffer.from(value, 'base64url'));
      const decipher = createDecipheriv('aes-256-gcm', cacheKey, iv);
      decipher.setAuthTag(tag);
      return JSON.parse(Buffer.concat([decipher.update(body), decipher.final()]).toString('utf8'));
    } catch (error) {
      if (error.code !== 'ENOENT') await this.clear();
      return null;
    }
  },
  async write(record) {
    const iv = randomBytes(12);
    const cipher = createCipheriv('aes-256-gcm', cacheKey, iv);
    const body = Buffer.concat([cipher.update(JSON.stringify(record), 'utf8'), cipher.final()]);
    const encoded = [iv, cipher.getAuthTag(), body].map(value => value.toString('base64url')).join('.');
    await writeFile(pendingTrackFile, encoded, { mode: 0o600 });
    await rename(pendingTrackFile, lastTrackFile);
  },
  async clear() {
    await rm(lastTrackFile, { force: true });
  }
};

async function playback(response) {
  const saved = await readFile(tokenFile, 'utf8').catch(error => {
    if (error.code === 'ENOENT') return '';
    throw error;
  });
  const token = saved.match(/^SPOTIFY_REFRESH_TOKEN=([A-Za-z0-9._~-]+)$/m)?.[1];
  const scopes = saved.match(/^SPOTIFY_SCOPES=([a-z -]+)$/m)?.[1];
  const result = await worker.fetch(new Request(origin + '/now', { headers: { Origin: origin } }), {
    SITE_ORIGIN: origin,
    SPOTIFY_CLIENT_ID: process.env.SPOTIFY_CLIENT_ID,
    SPOTIFY_CLIENT_SECRET: process.env.SPOTIFY_CLIENT_SECRET,
    SPOTIFY_REFRESH_TOKEN: token,
    SPOTIFY_SCOPES: scopes,
    ALLOW_LOCAL_SPOTIFY_HISTORY: true,
    LAST_TRACK_CACHE: lastTrackCache
  });
  response.writeHead(result.status, Object.fromEntries(result.headers));
  response.end(await result.text());
}

async function serve(request, response) {
  if (!['GET', 'HEAD'].includes(request.method) || request.headers.host !== new URL(origin).host) {
    response.writeHead(404).end();
    return;
  }
  const url = new URL(request.url, origin);
  const pathname = decodeURIComponent(url.pathname);
  if (pathname === '/wall/api/spotify' && request.method === 'GET') {
    await playback(response);
    return;
  }
  if (pathname.split('/').some(part => part.startsWith('.'))) {
    response.writeHead(404).end();
    return;
  }
  const target = resolve(root, '.' + pathname);
  const entry = await stat(target).catch(() => null);
  if (entry?.isDirectory() && !url.pathname.endsWith('/')) {
    response.writeHead(308, { Location: url.pathname + '/' + url.search }).end();
    return;
  }
  const file = entry && await realpath(entry.isDirectory() ? resolve(target, 'index.html') : target).catch(() => null);
  const type = file && mime[extname(file)];
  if (!type || !file.startsWith(root + sep)) {
    response.writeHead(404).end();
    return;
  }
  response.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
  if (request.method === 'HEAD') response.end();
  else createReadStream(file).on('error', () => response.destroy()).pipe(response);
}

createServer((request, response) => {
  serve(request, response).catch(() => {
    if (!response.headersSent) response.writeHead(500).end();
    else response.destroy();
  });
}).listen(8765, '127.0.0.1', () => console.log(`Local preview at ${origin}/wall/`));
