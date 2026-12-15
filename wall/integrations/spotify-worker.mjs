// Optional Cloudflare Worker. Bind credentials as secrets and set SITE_ORIGIN.
const api = 'https://api.spotify.com/v1';
const lastTrackLifetime = 24 * 60 * 60 * 1000;
let access;
let snapshot;
let lastTrack;
let refreshToken;

async function token(env) {
  if (access && access.expires > Date.now()) return access.value;
  const response = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: {
      Authorization: `Basic ${btoa(`${env.SPOTIFY_CLIENT_ID}:${env.SPOTIFY_CLIENT_SECRET}`)}`,
      'Content-Type': 'application/x-www-form-urlencoded'
    },
    body: new URLSearchParams({ grant_type: 'refresh_token', refresh_token: env.SPOTIFY_REFRESH_TOKEN }),
    signal: AbortSignal.timeout(2500)
  });
  if ([400, 401, 403].includes(response.status)) return null;
  if (!response.ok) throw new Error('Spotify token refresh is temporarily unavailable.');
  const result = await response.json();
  if (typeof result.access_token !== 'string') return null;
  access = {
    value: result.access_token,
    scopes: (result.scope ?? env.SPOTIFY_SCOPES ?? '').split(' '),
    expires: Date.now() + Math.max(0, result.expires_in - 60) * 1000
  };
  return access.value;
}

function trackView(track, state) {
  const url = track?.external_urls?.spotify;
  const artist = track?.artists?.map(entry => entry.name).filter(Boolean).join(', ');
  if (!/^https:\/\/open\.spotify\.com\/track\/[A-Za-z0-9]+$/.test(url) || !track.name || !artist || !track.album?.name) return null;
  return { state, track: track.name, artist, album: track.album.name, url };
}

async function spotify(path, accessToken, env) {
  const response = await fetch(api + path, {
    headers: { Authorization: `Bearer ${accessToken}` },
    signal: AbortSignal.timeout(2500)
  });
  if (response.status === 401 || (response.status === 403 && path === '/me/player')) {
    access = null;
    await clearLastTrack(env);
  }
  return response.ok && response.status !== 204 ? response.json() : null;
}

async function readTrack(env) {
  const accessToken = await token(env);
  if (!accessToken) {
    await clearLastTrack(env);
    return null;
  }
  const playing = await spotify('/me/player', accessToken, env);
  if (!playing?.is_playing) {
    if (playing?.device?.is_private_session !== true && env.ALLOW_LOCAL_SPOTIFY_HISTORY === true &&
        access?.scopes.includes('user-read-recently-played')) {
      const recent = await spotify('/me/player/recently-played?limit=1', accessToken, env);
      const latest = trackView(recent?.items?.[0]?.track, 'last');
      if (latest) return latest;
    }
    return lastTrackView(env);
  }
  if (playing.device?.is_private_session !== false) return lastTrackView(env);

  const track = trackView(playing.item, 'playing');
  if (!track) return lastTrackView(env);
  const now = Date.now();
  if (!lastTrack || lastTrack.track.url !== track.url || now - lastTrack.savedAt >= 15 * 60_000) {
    lastTrack = { track, savedAt: now, expires: now + lastTrackLifetime };
    await env.LAST_TRACK_CACHE?.write(lastTrack).catch(() => {});
  } else {
    lastTrack.expires = now + lastTrackLifetime;
  }
  return track;
}

async function clearLastTrack(env) {
  lastTrack = null;
  await env.LAST_TRACK_CACHE?.clear().catch(() => {});
}

async function lastTrackView(env) {
  if (lastTrack === undefined) lastTrack = await env.LAST_TRACK_CACHE?.read().catch(() => null) ?? null;
  if (!lastTrack) return null;
  if (lastTrack.expires <= Date.now()) {
    await clearLastTrack(env);
    return null;
  }
  return { ...lastTrack.track, state: 'last' };
}

export default {
  async fetch(request, env) {
    const site = env.SITE_ORIGIN;
    const origin = request.headers.get('Origin');
    if (!site || (origin && origin !== site)) return new Response(null, { status: 403 });
    if (new URL(request.url).pathname !== '/now') return new Response(null, { status: 404 });
    if (request.method !== 'GET') return new Response(null, { status: 405, headers: { Allow: 'GET' } });

    const credentials = env.SPOTIFY_CLIENT_ID && env.SPOTIFY_CLIENT_SECRET && env.SPOTIFY_REFRESH_TOKEN;
    const visibility = env.ALLOW_LOCAL_SPOTIFY_HISTORY === true ? 'private' : 'public';
    const headers = { 'Access-Control-Allow-Origin': site, 'Cache-Control': `${visibility}, max-age=20`, Vary: 'Origin' };
    if (refreshToken !== env.SPOTIFY_REFRESH_TOKEN) {
      const reconnecting = Boolean(refreshToken);
      refreshToken = env.SPOTIFY_REFRESH_TOKEN;
      access = null;
      snapshot = null;
      if (reconnecting) await clearLastTrack(env);
    }
    if (!credentials) {
      access = null;
      if (lastTrack !== null) await clearLastTrack(env);
      snapshot = null;
      return new Response(null, { status: 204, headers });
    }
    if (!snapshot || snapshot.expires <= Date.now()) {
      snapshot = { expires: Date.now() + 20_000, result: readTrack(env).catch(() => lastTrackView(env)) };
    }
    const track = await snapshot.result;
    return track ? Response.json(track, { headers }) : new Response(null, { status: 204, headers });
  }
};
