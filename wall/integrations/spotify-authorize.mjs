import { randomBytes } from 'node:crypto';
import { createServer } from 'node:http';
import { rename, rm, writeFile } from 'node:fs/promises';

const clientId = process.env.SPOTIFY_CLIENT_ID;
const clientSecret = process.env.SPOTIFY_CLIENT_SECRET;
if (!clientId || !clientSecret) throw new Error('Set SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET in .env.');

const origin = 'http://127.0.0.1:8888';
const redirect = origin + '/callback';
const scopes = ['user-read-playback-state', 'user-read-recently-played'];
const tokenFile = new URL('../../.env.spotify', import.meta.url);
const renew = process.argv.includes('--renew');
let state;
let expires;

function reply(response, status, message) {
  response.writeHead(status, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' });
  response.end(message);
}

const server = createServer(async (request, response) => {
  if (request.method !== 'GET' || request.headers.host !== '127.0.0.1:8888') {
    reply(response, 404, 'Unknown route.');
    return;
  }
  const url = new URL(request.url, origin);
  if (url.pathname === '/connect') {
    state = randomBytes(32).toString('base64url');
    expires = Date.now() + 10 * 60_000;
    const authorize = new URL('https://accounts.spotify.com/authorize');
    authorize.search = new URLSearchParams({
      client_id: clientId, response_type: 'code', redirect_uri: redirect,
      scope: scopes.join(' '), show_dialog: String(renew), state
    });
    response.writeHead(302, { Location: authorize.href, 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' });
    response.end();
    return;
  }
  if (url.pathname !== '/callback' || !state || Date.now() > expires || url.searchParams.get('state') !== state) {
    reply(response, 400, 'This sign-in link has expired. Use the local /connect link to try again.');
    return;
  }
  state = undefined;
  const code = url.searchParams.get('code');
  if (!code) {
    reply(response, 400, 'Spotify permission was not granted. You can try again from /connect.');
    return;
  }
  try {
    const exchanged = await fetch('https://accounts.spotify.com/api/token', {
      method: 'POST',
      headers: { Authorization: `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString('base64')}` },
      body: new URLSearchParams({ grant_type: 'authorization_code', code, redirect_uri: redirect }),
      signal: AbortSignal.timeout(10_000)
    });
    if (!exchanged.ok) {
      reply(response, 502, `Spotify could not exchange the authorization code (HTTP ${exchanged.status}). Check the client credentials and registered redirect URI.`);
      return;
    }
    const result = await exchanged.json();
    if (typeof result.refresh_token !== 'string' || !/^[A-Za-z0-9._~-]+$/.test(result.refresh_token) ||
        !scopes.every(scope => result.scope?.split(' ').includes(scope))) {
      reply(response, 502, 'Spotify did not return the required playback and recent listening permissions.');
      return;
    }
    const saved = `SPOTIFY_REFRESH_TOKEN=${result.refresh_token}\nSPOTIFY_SCOPES=${scopes.join(' ')}\n`;
    if (renew) {
      const pending = new URL(`../../.env.spotify-renew-${randomBytes(8).toString('hex')}`, import.meta.url);
      try {
        await writeFile(pending, saved, { mode: 0o600, flag: 'wx' });
        await rename(pending, tokenFile);
      } finally {
        await rm(pending, { force: true });
      }
    } else {
      await writeFile(tokenFile, saved, { mode: 0o600, flag: 'wx' });
    }
    reply(response, 200, 'Scrap FM is connected. You can close this tab and return to Codex.');
    console.log('Spotify authorization saved in the ignored .env.spotify file.');
    server.close();
  } catch (error) {
    reply(response, 500, error.code === 'EEXIST'
      ? 'A local Spotify connection already exists. The existing token has been kept.'
      : 'Spotify authorization failed. Try connecting again.');
  }
});

server.listen(8888, '127.0.0.1', () => console.log(`Open ${origin}/connect to authorize Scrap FM.`));
