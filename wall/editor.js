const themes = {
  'Cobalt & red': {},
  'Teal & coral': {
    wall: '#e9e9dc', paper: '#fff8e9', ink: '#192a2b', blue: '#07565e', red: '#ac3d29',
    yellow: '#efd278', pink: '#f5b69d', lime: '#d8e6ab', violet: '#c4e0e0'
  },
  'Ink & lime': {
    wall: '#eee8ea', paper: '#faf5f2', ink: '#221e26', blue: '#4d257e', red: '#a22261',
    yellow: '#e5eb91', pink: '#f7a8d7', lime: '#d4ef89', violet: '#d9c4f4'
  }
};

export function mountEditor({ published, getLayout, applyLayout }) {
  const panel = document.createElement('details');
  panel.className = 'editor';
  panel.dataset.editor = '';
  panel.innerHTML = `<summary>Local studio</summary><div class="editor-tools">
    <label>Palette <select></select></label>
    <label>Landmark lettering <select id="lettering"><option value="">Grotesk</option><option value="serif">Editorial serif</option></select></label>
    <div class="editor-layout" hidden>
      <label>Artefact <select></select></label>
      <div class="editor-fields">${['X', 'Y', 'Rotation', 'Layer', 'Scale'].map(name =>
        `<label>${name}<input type="number" step="${name === 'Scale' ? '0.05' : '1'}" ${name === 'Scale' ? 'min="0.2" max="3"' : ''}></label>`).join('')}</div>
      <p class="hint">Changes apply to the current viewport layout. Export to keep them.</p>
      <button type="button">Export JSON</button>
    </div>
  </div>`;
  document.body.append(panel);

  const palette = panel.querySelector('select');
  for (const name of Object.keys(themes)) palette.add(new Option(name));
  palette.addEventListener('change', () => {
    const tokens = Object.keys(themes['Teal & coral']);
    for (const token of tokens) {
      const color = themes[palette.value][token];
      if (color) document.documentElement.style.setProperty(`--${token}`, color);
      else document.documentElement.style.removeProperty(`--${token}`);
    }
  });

  const lettering = panel.querySelector('#lettering');
  lettering.addEventListener('change', () => {
    document.documentElement.dataset.lettering = lettering.value;
  });

  if (!new URLSearchParams(location.search).has('edit')) return;
  const layoutPanel = panel.querySelector('.editor-layout');
  layoutPanel.hidden = false;
  const select = layoutPanel.querySelector('select');
  const inputs = [...layoutPanel.querySelectorAll('input')];
  const indices = [0, 1, 4, 5, 6];
  for (const item of published) select.add(new Option(item.title, item.id));
  const selected = () => published.find(item => item.id === select.value);
  let highlighted;

  function readFields() {
    highlighted?.classList.remove('editor-selected');
    highlighted = document.getElementById(select.value);
    highlighted?.classList.toggle('editor-selected', panel.open);
    const layout = selected()[getLayout()];
    inputs.forEach((input, index) => {
      input.value = layout[indices[index]] ?? 1;
    });
  }

  inputs.forEach((input, index) => input.addEventListener('input', () => {
    if (!input.value || !input.validity.valid) return;
    selected()[getLayout()][indices[index]] = input.valueAsNumber;
    applyLayout();
  }));

  document.querySelector('#canvas').addEventListener('click', event => {
    const artefact = event.target.closest('.artefact');
    if (!panel.open || !artefact) return;
    event.preventDefault();
    event.stopPropagation();
    select.value = artefact.id;
    readFields();
  }, true);
  panel.addEventListener('toggle', readFields);
  select.addEventListener('change', readFields);
  window.addEventListener('resize', readFields);

  layoutPanel.querySelector('button').addEventListener('click', () => {
    const layout = Object.fromEntries(published.map(({ id, desktop, mobile }) => [id, { desktop, mobile }]));
    const url = URL.createObjectURL(new Blob([JSON.stringify(layout, null, 2) + '\n'], { type: 'application/json' }));
    const anchor = Object.assign(document.createElement('a'), { href: url, download: 'scrap-wall-layout.json' });
    anchor.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
  readFields();
}
