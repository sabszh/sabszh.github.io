import { artefacts, composition, challenges, favourite, listeningEndpoint } from './content.js';

const viewport = document.querySelector('#viewport');
const masthead = document.querySelector('.masthead');
const toolbar = document.querySelector('.toolbar');
const canvas = document.querySelector('#canvas');
const zoomLabel = document.querySelector('#zoom');
const dialog = document.querySelector('#detail');
const panel = document.querySelector('#detail-content');
const paperBack = document.querySelector('#detail-back');
const paperSheet = dialog.querySelector('.dialog-shell');
const paperFace = document.querySelector('#paper-face');
const closeButton = document.querySelector('#close');
const mobile = matchMedia('(max-width: 880px)');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const published = artefacts.filter(item => item.state !== 'draft');
const items = new Map(published.map(item => [item.id, item]));
const projects = published.filter(item => item.tags?.includes('project'));

const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[char]);
const textLink = ({ label, href }) => `<a href="${escape(href)}">${escape(label)} <span aria-hidden="true">↗</span></a>`;
const action = label => `<span class="action">${label} <span aria-hidden="true">↗</span></span>`;
const fullLink = (item, content) => `<a class="full-link" href="${escape(item.href || `#${item.id}`)}">${content}</a>`;
const sketch = `<svg class="sketch" viewBox="0 0 344 106" fill="none" stroke="currentColor" role="img" aria-label="Research sketch asking where friction belongs when human thinking and AI support overlap">
  <path d="M114 40c0 21-24 35-53 34C32 73 9 59 10 39 11 18 39 8 66 8c29 0 48 13 48 32Zm76-1c0 21-23 36-54 35-28-1-51-14-51-35 0-19 25-32 54-32 28 0 51 12 51 32Z" stroke-width="1.35"/>
  <path d="m88 29 10-10M87 36l16-15M87 44l22-21M89 51l22-21M92 57l21-21M95 63l19-20M98 68l14-13m-10 23 0 14m-4-5 4 5 4-5m93-48h27m-6-5 6 5-6 5m21-25q-10 0-9 13t-6 14q8 0 7 13t9 13" stroke-width="1.05" stroke-linecap="round"/>
  <g fill="currentColor" stroke="none" font-family="Bradley Hand, Georgia, serif" font-style="italic" font-size="15"><text x="26" y="36">human</text><text x="24" y="53">thinking</text><text x="135" y="35">AI</text><text x="122" y="53">support</text><text x="115" y="97">friction?</text><text x="251" y="29">engagement</text><text x="253" y="49">reflection</text><text x="252" y="69">reliance</text></g>
</svg>`;
const jar = `<svg class="jar" viewBox="0 0 54 61" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <path d="M12 16q-2-4 2-8l24-1q5 1 4 8l-1 6q6 4 6 13l-2 17q-1 5-15 5-23 1-23-6L6 32q0-9 7-12zM12 16l29-1M15 20l22-1M20 9l-1 5m8-5-1 5m8-5-1 5"/>
  <path d="m13 38 9-11 8 6-7 12zm15 10 5-18 9 3-4 17zM17 33l8 6M33 36l6 2"/>
</svg>`;

function renderArtefact(item) {
  const title = escape(item.title);
  const description = escape(item.description);
  const heading = `<h2>${title}</h2>`;
  const img = `<img src="${escape(item.image)}" alt="${escape(item.alt)}" draggable="false">`;
  const checklist = () => `<ul class="checklist" role="list">${item.checklist.map(entry => `<li>${escape(entry)}</li>`).join('')}</ul>`;

  switch (item.type) {
    case 'intro':
      return `<h1>${title}</h1>`;
    case 'welcome-note':
      return fullLink({ ...item, href: '#portrait' }, `<span class="welcome-greeting">${escape(item.greeting)}</span>
        <strong>${title}</strong><p>${description}</p>${action('About me')}`);
    case 'photo':
      return fullLink(item, `${img}<span class="hand">hello! <span aria-hidden="true">↗</span></span>`);
    case 'note':
      return fullLink({ ...item, href: '#research' }, `${heading}<p>${description}</p>${checklist()}${action('My PhD')}`);
    case 'list':
      return fullLink({ ...item, href: '#projects' }, `${heading}${checklist()}`);
    case 'landmark':
      return `<a href="#${escape(item.target)}">${title}</a>`;
    case 'research':
      return fullLink(item, `${heading}<p>${description}</p>${sketch}${action('Open notebook')}`);
    case 'browser':
      return fullLink(item, `<div class="window-bar label"><span aria-hidden="true">● ● ●</span><span>${title.toLowerCase()}</span><span aria-hidden="true">↗</span></div>
        <div class="browser-body">${img}${heading}<p>${description}</p>${action('Open project')}</div>`);
    case 'radio':
      return `<div class="radio-speaker-panel"><span class="radio-name">Scrap <span>FM</span></span>
        <div class="radio-speaker" aria-hidden="true"></div></div>
        <div id="listening" class="radio-screen" aria-live="polite" aria-atomic="true"></div>`;
    case 'challenge':
      return `${heading}${jar}<p id="challenge-prompt" aria-live="polite">A small invitation to do something a little differently today.</p>
        <button type="button" class="draw" aria-controls="challenge-prompt">Draw a challenge</button>`;
    case 'envelope':
      return fullLink(item, `${heading}<p>${description}</p>${action('Open envelope')}`);
    case 'archive':
      return fullLink(item, `${heading}${action(description)}`);
    case 'diagram':
      return fullLink(item, `<figure aria-hidden="true"><span>○</span><span>◯</span><span>△</span> → ?</figure>${heading}<p>${description}</p>${action('Zoom in')}`);
    case 'postcard':
      return fullLink(item, `<span class="label">A musical I love</span><strong class="ticket-title">${title}</strong>${action('Flip ticket')}`);
    default:
      return fullLink(item, `${heading}<p>${description}</p>${item.type === 'link' ? '' : action('Open')}`);
  }
}

const tornTypes = new Set(['welcome-note', 'note', 'research', 'envelope', 'challenge', 'archive', 'sticker', 'diagram', 'guestbook', 'cabinet', 'postcard', 'list']);
const mounts = {
  intro: 'tape', photo: 'tape', archive: 'tape', guestbook: 'pin', postcard: 'tape',
  note: 'tape', research: 'pin', challenge: 'binder-clip', sticker: 'pin', diagram: 'pin', cabinet: 'pin'
};

for (const item of published) {
  const node = document.createElement('article');
  node.id = item.id;
  node.className = `artefact ${item.type}`;
  if (tornTypes.has(item.type)) node.classList.add('torn');
  if (['photo', 'deck'].includes(item.type)) node.classList.add('paper');
  node.innerHTML = renderArtefact(item);
  if (Object.hasOwn(mounts, item.type)) {
    const mount = document.createElement('span');
    mount.className = mounts[item.type];
    mount.setAttribute('aria-hidden', 'true');
    node.append(mount);
  }
  canvas.append(node);
}

const getLayout = () => mobile.matches ? 'mobile' : 'desktop';
const world = () => composition[getLayout()];
const camera = { x: 0, y: 0, scale: 1, mode: 'home' };
const bounds = () => ({ w: viewport.clientWidth, h: viewport.clientHeight });
const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

function applyLayout() {
  const layout = getLayout();
  canvas.style.width = `${world().width}px`;
  canvas.style.height = `${world().height}px`;
  for (const item of published) {
    const [x, y, width, height, angle, layer, scale = 1] = item[layout];
    const { style } = document.getElementById(item.id);
    for (const [key, value] of Object.entries({ x: `${x}px`, y: `${y}px`, w: `${width}px`, h: `${height}px`, angle: `${angle}deg`, layer, 'item-scale': scale })) {
      style.setProperty(`--${key}`, value);
    }
  }
}

function paint() {
  const { w, h } = bounds();
  const width = world().width * camera.scale;
  const height = world().height * camera.scale;
  camera.x = width < w ? (w - width) / 2 : clamp(camera.x, w - width, 0);
  camera.y = height < h ? (h - height) / 2 : clamp(camera.y, h - height, 0);
  canvas.style.transform = `translate(${camera.x}px, ${camera.y}px) scale(${camera.scale})`;
  const percentage = `${Math.round(camera.scale * 100)}%`;
  if (zoomLabel.value !== percentage) zoomLabel.value = percentage;
}

function setView(mode) {
  canvas.querySelector('[data-located]')?.removeAttribute('data-located');
  const { w, h } = bounds();
  camera.mode = mode;
  const edge = Math.max(masthead.offsetHeight, toolbar.offsetHeight) + 8;
  camera.scale = mode === 'fit'
    ? Math.min((w - 16) / world().width, Math.max(h - edge * 2, h / 2) / world().height)
    : mobile.matches ? Math.min(w / world().width, 1.17) : Math.min(w / world().width, h / world().openingHeight);
  camera.x = camera.y = 0;
  paint();
}

function zoomTo(scale, x = viewport.clientWidth / 2, y = viewport.clientHeight / 2) {
  const ratio = clamp(scale, 0.1, 2.8) / camera.scale;
  camera.mode = 'custom';
  camera.scale *= ratio;
  camera.x = x - (x - camera.x) * ratio;
  camera.y = y - (y - camera.y) * ratio;
  paint();
}

function pan(dx, dy) {
  camera.mode = 'custom';
  camera.x += dx;
  camera.y += dy;
  paint();
}

function locateScrap(id) {
  const scrap = document.getElementById(id);
  setView('home');
  const box = scrap.getBoundingClientRect();
  const frame = viewport.getBoundingClientRect();
  const top = masthead.getBoundingClientRect().bottom;
  const bottom = toolbar.getBoundingClientRect().top;
  pan(frame.left + (frame.width - box.width) / 2 - box.left, (top + bottom - box.height) / 2 - box.top);
  scrap.setAttribute('data-located', '');
  scrap.querySelector('a, button')?.focus({ preventScroll: true });
  document.querySelector('#wall-location').textContent = `${items.get(id).title} is highlighted on the wall.`;
}

function syncSize() {
  applyLayout();
  if (camera.mode === 'custom') paint();
  else setView(camera.mode);
}

applyLayout();
setView('home');
new ResizeObserver(syncSize).observe(viewport);
mobile.addEventListener('change', () => {
  applyLayout();
  setView('home');
});

document.querySelectorAll('[data-view]').forEach(control => control.addEventListener('click', event => {
  event.preventDefault();
  const name = control.dataset.view;
  if (name === 'home' || name === 'fit') setView(name);
  else zoomTo(camera.scale * (name === 'in' ? 1.24 : 1 / 1.24));
}));

viewport.addEventListener('keydown', event => {
  if (event.target !== viewport || event.altKey || event.ctrlKey || event.metaKey) return;
  const movement = { ArrowLeft: [80, 0], ArrowRight: [-80, 0], ArrowUp: [0, 80], ArrowDown: [0, -80] };
  if (movement[event.key]) pan(...movement[event.key]);
  else if (['+', '='].includes(event.key)) zoomTo(camera.scale * 1.24);
  else if (event.key === '-') zoomTo(camera.scale / 1.24);
  else if (event.key === 'Home') setView('home');
  else return;
  event.preventDefault();
});

viewport.addEventListener('focusin', event => {
  if (!event.target.closest('.artefact') || !event.target.matches(':focus-visible')) return;
  const node = event.target.closest('.artefact');
  const box = node.getBoundingClientRect();
  const frame = viewport.getBoundingClientRect();
  const top = masthead.getBoundingClientRect().bottom;
  const bottom = toolbar.getBoundingClientRect().top;
  if (box.left >= frame.left && box.top >= top && box.right <= frame.right && box.bottom <= bottom) return;
  pan(frame.left + frame.width / 2 - (box.left + box.width / 2), (top + bottom) / 2 - (box.top + box.height / 2));
});

viewport.addEventListener('wheel', event => {
  if (event.metaKey) return;
  event.preventDefault();
  const delta = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? viewport.clientHeight : 1;
  if (event.ctrlKey) {
    const frame = viewport.getBoundingClientRect();
    zoomTo(camera.scale * Math.exp(-event.deltaY * delta / 300), event.clientX - frame.left, event.clientY - frame.top);
  } else {
    pan(-event.deltaX * delta, -event.deltaY * delta);
  }
}, { passive: false });

const pointers = new Map();
let moved = false;
let suppressClick = false;
let gestureStart;

function pointerGeometry() {
  const [first, second] = pointers.values();
  if (!second) return { x: first.x, y: first.y, distance: 0 };
  return { x: (first.x + second.x) / 2, y: (first.y + second.y) / 2, distance: Math.hypot(first.x - second.x, first.y - second.y) };
}

viewport.addEventListener('pointerdown', event => {
  if (event.button !== 0 || event.target.closest('[data-editor]') || (event.pointerType === 'mouse' && event.target.closest('.artefact'))) return;
  if (pointers.size >= 2) return;
  if (!pointers.size) {
    moved = false;
    suppressClick = false;
  }
  pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
  gestureStart = pointerGeometry();
  if (pointers.size === 2) moved = true;
  if (event.pointerType === 'mouse') viewport.setPointerCapture(event.pointerId);
});

viewport.addEventListener('pointermove', event => {
  if (!pointers.has(event.pointerId)) return;
  const previous = moved ? pointerGeometry() : gestureStart;
  pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
  const point = pointerGeometry();
  if (!moved && Math.hypot(point.x - previous.x, point.y - previous.y) < 6) return;
  moved = true;
  viewport.classList.add('dragging');
  if (point.distance && previous.distance) {
    const frame = viewport.getBoundingClientRect();
    zoomTo(camera.scale * point.distance / previous.distance, previous.x - frame.left, previous.y - frame.top);
  }
  pan(point.x - previous.x, point.y - previous.y);
});

function endPointer(event) {
  if (!pointers.delete(event.pointerId)) return;
  if (moved) suppressClick = true;
  if (!pointers.size) viewport.classList.remove('dragging');
}
window.addEventListener('pointerup', endPointer);
window.addEventListener('pointercancel', endPointer);
viewport.addEventListener('click', event => {
  if (!suppressClick || !event.detail) return;
  event.preventDefault();
  event.stopImmediatePropagation();
  suppressClick = false;
}, true);

let lastChallenge = -1;
function drawChallenge() {
  const options = challenges.filter((_, index) => index !== lastChallenge);
  const pick = options[Math.floor(Math.random() * options.length)];
  lastChallenge = challenges.indexOf(pick);
  return pick;
}

const wallChallenge = canvas.querySelector('#challenge-prompt');
canvas.querySelector('.draw').addEventListener('click', event => {
  wallChallenge.textContent = drawChallenge();
  openRoute('#challenge', event.currentTarget);
});

const listening = document.querySelector('#listening');
const radio = listening.closest('.radio');
const localSpotify = location.origin === 'http://127.0.0.1:8765';
const spotifyEndpoint = listeningEndpoint || (localSpotify ? './api/spotify' : '');
let displayedTrack;
function renderListening(track) {
  if (displayedTrack?.state === track.state && displayedTrack.url === track.url) return;
  displayedTrack = track;
  radio.dataset.state = track.state;
  const states = { playing: 'Currently listening to', last: 'Last listened to', favourite: 'From a favourite musical' };
  const spotifyLabel = track.state === 'favourite' ? 'Open in Spotify ↗' :
    '<img class="spotify-wordmark" src="images/spotify-wordmark-white.svg" alt="Open in Spotify"><span aria-hidden="true">↗</span>';
  listening.innerHTML = `<span class="radio-status label">${states[track.state]}</span>
    <div class="radio-track">
      <h2 title="${escape(track.track)}">${escape(track.track)}</h2>
      <p class="radio-artist" title="${escape(track.artist)}">${escape(track.artist)}</p>
      <p class="radio-album" title="${escape(track.album)}">${escape(track.album)}</p>
    </div>
    <a class="radio-link" href="${escape(track.url)}">${spotifyLabel}</a>`;
}

async function refreshListening() {
  try {
    const response = await fetch(spotifyEndpoint, { credentials: 'omit', signal: AbortSignal.timeout(9000) });
    if (!response.ok || response.status === 204) {
      renderListening(favourite);
      return;
    }
    const track = await response.json();
    if (!['playing', 'last'].includes(track.state) ||
        !['track', 'artist', 'album', 'url'].every(key => typeof track[key] === 'string' && track[key])) {
      renderListening(favourite);
      return;
    }
    const url = new URL(track.url);
    renderListening(url.protocol === 'https:' && url.hostname === 'open.spotify.com' && /^\/track\/[A-Za-z0-9]+$/.test(url.pathname) ? track : favourite);
  } catch {
    renderListening(favourite);
  }
}

renderListening(favourite);
if (spotifyEndpoint) {
  refreshListening();
  setInterval(() => { if (!document.hidden) refreshListening(); }, 30_000);
}

const sectionLabels = {
  research: 'PhD notebook', browser: 'Project', sticker: 'Project', diagram: 'Project', deck: 'Project',
  envelope: 'An open invitation'
};
const localForms = {
  guestbook: { lead: 'Sign the guestbook', field: 'Your note', button: 'Sign locally', local: 'Entries are saved in this browser only.' },
  curiosity: { lead: 'Leave something in the cabinet', field: 'A question, recommendation or discovery', button: 'Save locally', local: 'Contributions are saved in this browser only.' }
};
const dialogTitle = (label, title) => `${label ? `<p class="label">${escape(label)}</p>` : ''}<h2 id="detail-title">${escape(title)}</h2>`;
const links = list => list?.length ? `<nav aria-label="Related links">${list.map(textLink).join('')}</nav>` : '';
const paragraphs = list => (list || []).map(value => `<p>${escape(value)}</p>`).join('');

function formContent(id) {
  const form = localForms[id];
  return `${dialogTitle('', items.get(id).title)}<p>${escape(form.lead)}. ${escape(form.local)}</p>
    <form class="form"><label>Name (optional)<input name="name" maxlength="40"></label>
    <label>${escape(form.field)}<textarea name="note" rows="3" maxlength="480" required></textarea></label>
    <button>${escape(form.button)}</button><p class="hint" role="status"></p></form>
    <ul class="entries" aria-label="Your local entries"></ul>`;
}

function bindEntries(id) {
  const form = panel.querySelector('form');
  const entries = panel.querySelector('.entries');
  const status = form.querySelector('[role="status"]');
  const key = `scrap-wall:${id}`;
  let notes = [];
  try {
    const value = JSON.parse(localStorage.getItem(key) || '[]');
    if (Array.isArray(value)) notes = value.filter(entry => typeof entry?.name === 'string' && typeof entry.note === 'string');
  } catch {
    // A missing or unreadable local store starts with an empty list.
  }
  function show() {
    entries.innerHTML = notes.map(entry => `<li><strong>${escape(entry.name || 'Anonymous')}</strong><br>${escape(entry.note)}</li>`).join('');
  }
  show();
  form.addEventListener('submit', event => {
    event.preventDefault();
    const fields = new FormData(form);
    const note = fields.get('note').trim();
    if (!note) {
      status.textContent = 'Write a little something first.';
      form.elements.note.focus();
      return;
    }
    const next = [{ name: fields.get('name').trim(), note }, ...notes].slice(0, 40);
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      status.textContent = 'This browser could not save your note. Your text is still in the form.';
      return;
    }
    notes = next;
    form.reset();
    show();
    status.textContent = 'Saved in this browser.';
  });
}

function panelContent(id) {
  const item = items.get(id);
  if (id === 'wall-index') {
    const groups = [
      ['Meet me', ['hello', 'now', 'radio']],
      ['Follow the work', ['research', 'bigswitch', 'human-things']],
      ['Leave a trace', ['challenge', 'guestbook', 'collaborate']]
    ];
    return `${dialogTitle('', 'Wall index')}<p>Pick a scrap to find it on the wall.</p>
      <div class="wall-catalogue">${groups.map(([label, ids]) => `<section><h3>${label}</h3>
        <ul>${ids.map(id => `<li><button type="button" data-locate="${id}">
          ${escape(id === 'hello' ? 'My introduction' : items.get(id).title)} <span aria-hidden="true">↗</span>
        </button></li>`).join('')}</ul></section>`).join('')}</div>`;
  }
  if (Object.hasOwn(localForms, id)) return formContent(id);
  if (id === 'projects') {
    return `${dialogTitle('', 'Things I’ve made')}<ul class="project-cards">${projects.map(project =>
      `<li><a href="#${escape(project.id)}"><strong>${escape(project.title)}</strong></a><br>${escape(project.description)}</li>`
    ).join('')}</ul>${links([{ label: 'Original project archive', href: '../projects.html' }])}`;
  }
  if (id === 'playground') {
    return `${dialogTitle('', 'Playground')}<h3>One word at a time</h3>
      <p>Draw three words. Use them as a prompt for an improvised line, a story, or a song.</p>
      <div class="word-row"><button type="button" id="word-button">Draw three words</button><output id="words" aria-live="polite"></output></div>
      <h3>The challenge jar</h3><div class="word-row"><button type="button" id="challenge-button">Draw a challenge</button></div><p id="play-challenge" aria-live="polite"></p>`;
  }
  if (id === 'challenge') {
    return `${dialogTitle('', item.title)}<p data-drawn-challenge aria-live="polite">${escape(wallChallenge.textContent)}</p>
      <div class="word-row"><button type="button" data-draw-again>Draw another challenge</button></div>`;
  }
  if (id === 'hamilton') {
    return `${dialogTitle('A musical I love', item.title)}<p>${escape(item.body[0])}</p>`;
  }
  if (id === 'archive') {
    const photos = published.filter(entry => entry.type === 'photo');
    const memories = published.filter(entry => entry.type === 'memory');
    return `${dialogTitle('', item.title)}${photos.map(photo => `<a class="archive-thumb" href="#${escape(photo.id)}"><img src="${escape(photo.image)}" alt="${escape(photo.alt)}">${escape(photo.title)} ↗</a>`).join('')}
      ${links(memories.map(memory => ({ label: memory.title, href: `#${memory.id}` })))}`;
  }
  if (item.type === 'photo') {
    return `${dialogTitle('About', item.title)}<img src="${escape(item.image)}" alt="${escape(item.alt)}">${paragraphs([items.get('hello').description])}
      ${links([{ label: 'Photo & memory drawer', href: '#archive' }, { label: 'Experience and education', href: '../index.html#journey' }])}`;
  }
  const questions = item.questions ? `<ul>${item.questions.map(question => `<li>${escape(question)}</li>`).join('')}</ul>` : '';
  const referenceImage = item.image ? `<img class="art-image" src="${escape(item.image)}" alt="${escape(item.alt)}">` : '';
  return `${dialogTitle(sectionLabels[item.type], item.title)}${item.type === 'research' ? sketch : referenceImage}
    ${paragraphs(item.body)}${questions}${links(item.links)}`;
}

const detailTypes = new Set(['photo', 'research', 'browser', 'envelope', 'archive', 'sticker', 'diagram', 'deck', 'guestbook', 'cabinet', 'memory', 'challenge', 'postcard']);
let opener = null;
let destination = null;
let liftedPaper = null;
let flight = null;

function stopFlight() {
  flight?.travel.cancel();
  flight?.turn.cancel();
  flight = null;
  dialog.removeAttribute('data-flight');
  dialog.style.removeProperty('transform-origin');
}

function releasePaper() {
  liftedPaper?.classList.remove('lifted-source');
  liftedPaper = null;
  paperFace.hidden = true;
  paperFace.replaceChildren();
  dialog.removeAttribute('data-faced');
  dialog.removeAttribute('data-paper-id');
  dialog.style.removeProperty('--opened-stock');
}

function preparePaper(trigger, id) {
  const source = trigger?.closest('.artefact') ?? document.getElementById(id);
  if (!source?.matches('.torn, .paper, .browser, .landmark')) return;
  liftedPaper = source;
  const copy = source.cloneNode(true);
  copy.removeAttribute('id');
  copy.dataset.paperId = source.id;
  copy.querySelectorAll('[id]').forEach(node => node.removeAttribute('id'));
  copy.querySelectorAll('.tape, .pin, .binder-clip').forEach(node => node.remove());
  paperFace.replaceChildren(copy);
  paperFace.hidden = false;
  dialog.setAttribute('data-faced', '');
  dialog.dataset.paperId = source.id;
  if (source.matches('.note, .envelope, .guestbook, .postcard, .challenge, .archive, .cabinet')) {
    dialog.style.setProperty('--opened-stock', getComputedStyle(source).getPropertyValue('--stock'));
  }
  const width = source.offsetWidth;
  const height = source.offsetHeight;
  const scale = Math.min(1.65, (dialog.clientWidth - 60) / width, window.innerHeight * .42 / height);
  copy.style.minHeight = `${height}px`;
  paperFace.style.width = `${width * scale}px`;
  paperFace.style.height = `${height * scale}px`;
  copy.style.setProperty('--face-scale', scale);
}

function flyPaper(direction, onFinish, interruptedPose) {
  const source = liftedPaper;
  if (!source || reducedMotion.matches || typeof dialog.animate !== 'function') return false;
  const start = source.getBoundingClientRect();
  const visibleTop = masthead.getBoundingClientRect().bottom;
  const visibleBottom = toolbar.getBoundingClientRect().top;
  if (start.width === 0 || start.height === 0 || start.right <= 0 || start.left >= window.innerWidth ||
      start.bottom <= visibleTop || start.top >= visibleBottom) return false;
  const face = paperFace.getBoundingClientRect();
  const end = dialog.getBoundingClientRect();
  const x = face.left + face.width / 2;
  const y = face.top + face.height / 2;
  const rotation = getComputedStyle(source).getPropertyValue('--angle').trim();
  const itemScale = Number(getComputedStyle(source).getPropertyValue('--item-scale')) || 1;
  const scale = camera.scale * itemScale * source.offsetWidth / face.width;
  const atWall = `translate(${start.left + start.width / 2 - x}px, ${start.top + start.height / 2 - y}px) rotate(${rotation}) scale(${scale})`;
  dialog.style.transformOrigin = `${x - end.left}px ${y - end.top}px`;
  dialog.dataset.flight = direction;
  const returning = direction === 'out';
  const duration = returning ? 340 : 570;
  const faceUp = 'perspective(1050px) rotateY(0deg)';
  const faceDown = 'perspective(1050px) rotateY(180deg)';
  const keyframes = direction === 'out'
    ? [{ transform: interruptedPose?.travel ?? 'none' }, { transform: atWall }]
    : [{ transform: atWall }, { transform: 'translateY(-8px) rotate(1.4deg) scale(1.025)', offset: .79 }, { transform: 'none' }];
  const travel = dialog.animate(keyframes, {
    duration,
    easing: returning ? 'cubic-bezier(.45,0,.68,1)' : 'cubic-bezier(.24,.65,.25,1)'
  });
  const turn = paperSheet.animate(returning
    ? [{ transform: interruptedPose?.turn ?? faceDown }, { transform: faceUp }]
    : [{ transform: faceUp }, { transform: faceUp, offset: .12 }, { transform: faceDown, offset: .84 }, { transform: faceDown }],
  { duration, easing: 'ease-in-out', fill: 'both' });
  const currentFlight = { travel, turn };
  flight = currentFlight;
  Promise.all([travel.finished, turn.finished]).then(() => {
    if (flight !== currentFlight) return;
    stopFlight();
    onFinish?.();
  }).catch(() => {});
  return true;
}

function finishClose() {
  dialog.close();
  releasePaper();
  if (destination) {
    locateScrap(destination);
    destination = null;
  } else if (opener?.isConnected) opener.focus({ preventScroll: true });
  opener = null;
}

function showRoute(trigger) {
  const interruptedPose = flight ? {
    travel: getComputedStyle(dialog).transform,
    turn: getComputedStyle(paperSheet).transform
  } : null;
  stopFlight();
  const id = location.hash.slice(1);
  const item = items.get(id);
  if (!detailTypes.has(item?.type) && !['projects', 'playground', 'wall-index'].includes(id)) {
    if (liftedPaper && !reducedMotion.matches) paperBack.scrollTop = 0;
    if (!dialog.open || !flyPaper('out', finishClose, interruptedPose)) finishClose();
    return;
  }
  releasePaper();
  panel.innerHTML = panelContent(id);
  dialog.dataset.kind = item?.type || id;
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  paperBack.scrollTop = 0;
  closeButton.focus({ preventScroll: true });
  preparePaper(trigger, id);
  if (liftedPaper) {
    liftedPaper.classList.add('lifted-source');
    if (trigger) flyPaper('in');
  }
  if (Object.hasOwn(localForms, id)) bindEntries(id);
  if (id === 'challenge') {
    panel.querySelector('[data-draw-again]').addEventListener('click', () => {
      wallChallenge.textContent = drawChallenge();
      panel.querySelector('[data-drawn-challenge]').textContent = wallChallenge.textContent;
      const printedPrompt = paperFace.querySelector('.challenge p');
      if (printedPrompt) printedPrompt.textContent = wallChallenge.textContent;
    });
  }
  if (id === 'playground') {
    const words = ['pigeon', 'velvet', 'orbit', 'whisper', 'tagine', 'receipt', 'gravity', 'window', 'spill', 'echo', 'mint', 'kettle', 'pause', 'chorus', 'thread'];
    panel.querySelector('#word-button').addEventListener('click', () => {
      const available = [...words];
      const draw = Array.from({ length: 3 }, () => available.splice(Math.floor(Math.random() * available.length), 1)[0]);
      panel.querySelector('#words').value = draw.join(' · ');
    });
    panel.querySelector('#challenge-button').addEventListener('click', () => {
      panel.querySelector('#play-challenge').textContent = drawChallenge();
    });
  }
}

document.addEventListener('click', event => {
  const link = event.target.closest('a[href^="#"]');
  if (!link || event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  openRoute(link.hash, link);
});

panel.addEventListener('click', event => {
  const target = event.target.closest('[data-locate]');
  if (!target || destination) return;
  destination = target.dataset.locate;
  closeRoute();
});

function openRoute(hash, trigger) {
  if (location.hash === hash) return;
  const fromCanvas = !dialog.open;
  if (fromCanvas) opener = trigger;
  const fromWall = history.state?.wallDepth || (!dialog.open ? 0 : null);
  const returnDepth = fromWall === null ? null : fromWall + 1;
  history.pushState({ wallDepth: returnDepth }, '', hash);
  showRoute(fromCanvas ? trigger : undefined);
}

function closeRoute() {
  if (dialog.dataset.flight === 'out') return;
  const depth = history.state?.wallDepth;
  if (depth) history.go(-depth);
  else {
    history.replaceState(null, '', location.pathname + location.search);
    showRoute();
  }
}

closeButton.addEventListener('click', closeRoute);
dialog.addEventListener('cancel', event => {
  event.preventDefault();
  closeRoute();
});
dialog.addEventListener('click', event => {
  if (event.target === dialog) closeRoute();
});
window.addEventListener('hashchange', () => showRoute());
showRoute();

if (['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)) {
  const params = new URLSearchParams(location.search);
  if (params.has('edit') || params.has('palette')) {
    import('./editor.js').then(({ mountEditor }) => mountEditor({ published, getLayout, applyLayout }));
  }
}
