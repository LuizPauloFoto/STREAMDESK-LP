/* StreamDeck LP - interface */
'use strict';

const $ = (s) => document.querySelector(s);
const grid = $('#grid');
const stage = $('#stage');

let cfg = null;
let editing = false;
let clipboardKey = null;
let ctxTarget = null; // id da tecla do menu de contexto

const SWATCHES = ['#23262e', '#e53935', '#fb8c00', '#fdd835', '#43a047', '#00897b',
  '#1e88e5', '#3949ab', '#8e24aa', '#d81b60', '#6d4c41', '#546e7a', '#000000', '#ffffff'];

const MEDIA_NAME = { playpause: 'Tocar / Pausar', next: 'Próxima', prev: 'Anterior', stop: 'Parar', volup: 'Volume +', voldown: 'Volume −', mute: 'Mudo' };
const TYPE_HINT = {
  program: { label: 'Programa', ph: 'C:\\Program Files\\Corel\\...\\CorelDRW.exe', browse: 'program' },
  folder: { label: 'Pasta', ph: 'D:\\Clientes', browse: 'folder' },
  file: { label: 'Arquivo', ph: 'D:\\Modelos\\cartao.cdr', browse: 'file' },
  site: { label: 'Endereço do site', ph: 'www.google.com', browse: null },
  command: { label: 'Comando', ph: 'shutdown /s /t 60', browse: null },
  multi: { label: 'Itens (um por linha: pasta, arquivo, programa ou site)', ph: '', browse: 'file' },
  hotkey: { label: 'Atalho de teclado (clique no campo e aperte as teclas)', ph: 'Ex.: Ctrl + S', browse: null },
  text: { label: 'Texto a digitar no programa em uso', ph: '', browse: null },
  media: { label: '', ph: '', browse: null },
  macro: { label: '', ph: '', browse: null },
  screenshot: { label: 'Pasta onde salvar (vazio = Imagens\\StreamDeck LP)', ph: 'Ex.: D:\\Capturas', browse: 'folder' },
  notes: { label: '', ph: '', browse: null },
  winaction: { label: '', ph: '', browse: null },
  searchsc: { label: '', ph: '', browse: null },
  scene: { label: '', ph: '', browse: null }
};

// ---------- Temas ----------
const THEME_VARS = [
  ['bg', 'Fundo'], ['bar', 'Barra de cima'], ['panel', 'Janelas'], ['key', 'Teclas'],
  ['keytext', 'Texto das teclas'], ['line', 'Bordas'], ['text', 'Texto'], ['accent', 'Destaque']
];
const THEMES = {
  escuro:   { name: 'Escuro',      bg: '#14161b', bar: '#0e1014', panel: '#1d2027', key: '#23262e', keytext: '#ffffff', line: '#2e323c', text: '#e8eaf0', accent: '#4c9dff' },
  preto:    { name: 'Preto total', bg: '#000000', bar: '#000000', panel: '#111111', key: '#161616', keytext: '#ffffff', line: '#262626', text: '#f2f2f2', accent: '#ff3b30' },
  claro:    { name: 'Claro',       bg: '#eef0f4', bar: '#ffffff', panel: '#ffffff', key: '#ffffff', keytext: '#1d1f24', line: '#cfd4dd', text: '#1d1f24', accent: '#2f7df6' },
  oceano:   { name: 'Oceano',      bg: '#0b1d2e', bar: '#07141f', panel: '#102a40', key: '#153650', keytext: '#ffffff', line: '#21486a', text: '#dceeff', accent: '#00c2ff' },
  floresta: { name: 'Floresta',    bg: '#0f1a14', bar: '#09120d', panel: '#16261d', key: '#1d3326', keytext: '#ffffff', line: '#2a4a37', text: '#e1f3e7', accent: '#34c759' },
  roxo:     { name: 'Neon roxo',   bg: '#150f22', bar: '#0d0916', panel: '#1f1631', key: '#2a1d44', keytext: '#ffffff', line: '#3d2b61', text: '#efe6ff', accent: '#b04dff' },
  laranja:  { name: 'Grafite laranja', bg: '#1a1a1a', bar: '#111111', panel: '#232323', key: '#2b2b2b', keytext: '#ffffff', line: '#3a3a3a', text: '#f0f0f0', accent: '#ff8a00' },
  rosa:     { name: 'Rosa',        bg: '#fff0f5', bar: '#ffffff', panel: '#ffffff', key: '#ffd6e5', keytext: '#4a1030', line: '#f2b8cf', text: '#4a1030', accent: '#e91e63' }
};

function themeColors() {
  if (cfg.theme === 'custom' && cfg.customTheme) return Object.assign({}, THEMES.escuro, cfg.customTheme);
  return THEMES[cfg.theme] || THEMES.escuro;
}

function applyTheme(t) {
  t = t || themeColors();
  const st = document.documentElement.style;
  THEME_VARS.forEach(([k]) => st.setProperty('--' + k, t[k]));
}

// ---------- Utilidades ----------
// As teclas ficam numeradas em ordem de leitura (0, 1, 2...), assim
// continuam na mesma sequência quando a grade muda de tamanho.
let cur = { rows: 3, cols: 5 };
const capacity = () => cur.rows * cur.cols;
let pageOffset = 0;
function goPage(d) {
  const cap = capacity();
  const pages = Math.floor(lastSlot() / cap) + 1;
  const p = Math.max(0, Math.min(pages - 1, (scenePage[cfg.currentScene] || 0) + d));
  if (p === (scenePage[cfg.currentScene] || 0)) return false;
  scenePage[cfg.currentScene] = p;
  renderGrid();
  return true;
}

function migrateKeys() {
  let changed = false;
  cfg.scenes.forEach(sc => {
    const out = {};
    Object.keys(sc.keys || {}).forEach(id => {
      if (id.includes(',')) {
        const [r, c] = id.split(',').map(Number);
        out[String(r * (cfg.cols || 5) + c)] = sc.keys[id];
        changed = true;
      } else out[id] = sc.keys[id];
    });
    sc.keys = out;
  });
  if (compactAll()) changed = true;
  return changed;
}
// Sem espaços vazios entre as teclas: junta todas em ordem (0, 1, 2...)
function compactKeys(sc) {
  if (!sc) return false;
  const ks = sc.keys || {};
  const ids = Object.keys(ks).filter(id => ks[id] && ks[id].type).sort((a, b) => Number(a) - Number(b));
  const ok = ids.every((id, i) => id === String(i)) && Object.keys(ks).length === ids.length;
  if (ok) return false;
  const out = {};
  ids.forEach((id, i) => { out[String(i)] = ks[id]; });
  sc.keys = out;
  return true;
}
function compactAll() {
  let ch = false;
  (cfg.scenes || []).forEach(sc => { if (compactKeys(sc)) ch = true; });
  (cfg.profiles || []).forEach(p => (p && p.scenes || []).forEach(sc => { if (compactKeys(sc)) ch = true; }));
  return ch;
}
window.addEventListener('error', (e) => { try { window.deck.logError((e.message || '') + ' @' + (e.filename || '').split('/').pop() + ':' + e.lineno); } catch (x) {} });
window.addEventListener('unhandledrejection', (e) => { try { window.deck.logError('promise: ' + (e.reason && e.reason.stack || e.reason)); } catch (x) {} });

// ---------- Janela separada de uma cena (index.html?scene=<id>) ----------
const DET_ID = new URLSearchParams(location.search).get('scene');
const DETACHED = !!DET_ID;
let detId = DET_ID, detInfo = null, detReal = {};
let openWins = []; // ids das cenas abertas em janela própria (janela principal)
const MISSING_SCENE = { name: 'Cena não encontrada', keys: {} };
function applyDetached() {
  if (!DETACHED || !cfg) return;
  detReal = { currentScene: cfg.currentScene, keySize: cfg.keySize, alwaysOnTop: cfg.alwaysOnTop, layoutMode: cfg.layoutMode };
  cfg.currentScene = cfg.scenes.findIndex(sc => sc.id === detId);
  if (detInfo && detInfo.keySize) cfg.keySize = detInfo.keySize;
  cfg.alwaysOnTop = detInfo ? !!detInfo.top : !!cfg.alwaysOnTop;
  cfg.layoutMode = 'auto';
}
const scene = () => cfg.scenes[cfg.currentScene] || MISSING_SCENE;

let toastTimer;
function toast(msg, err) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.toggle('err', !!err);
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), err ? 3500 : 1600);
}

function save() {
  if (compactAll()) setTimeout(() => { if (typeof renderGrid === 'function') { renderGrid(); if (splitOn()) renderSplit(); } }, 0);
  const payload = DETACHED ? Object.assign({}, cfg, detReal) : cfg;
  return window.deck.setConfig(payload).then(r => { cfg = r.config; applyDetached(); return r; });
}

function faviconUrl(target) {
  try {
    let u = target.trim();
    if (!/^[a-z]+:/i.test(u)) u = 'https://' + u;
    const host = new URL(u).hostname;
    if (!host) return null;
    return 'https://www.google.com/s2/favicons?sz=128&domain=' + encodeURIComponent(host);
  } catch (e) { return null; }
}

function siteName(target) {
  try {
    let u = target.trim();
    if (!/^[a-z]+:/i.test(u)) u = 'https://' + u;
    const h = new URL(u).hostname.replace(/^www\./, '');
    const base = h.split('.')[0];
    return base.charAt(0).toUpperCase() + base.slice(1);
  } catch (e) { return target; }
}

function confirmBox(text) {
  return new Promise(res => {
    $('#confirm-text').textContent = text;
    const m = $('#confirm-modal');
    m.classList.remove('hidden');
    const done = (v) => { m.classList.add('hidden'); $('#confirm-yes').onclick = $('#confirm-no').onclick = null; res(v); };
    $('#confirm-yes').onclick = () => done(true);
    $('#confirm-no').onclick = () => done(false);
  });
}

// ---------- Desenho das teclas ----------
function fillKey(el, k, sizePx) {
  el.innerHTML = '';
  el.className = el.id === 'kp' ? 'key preview' : 'key';
  el.style.background = '';
  el.style.color = '';
  if (!k || !k.type) { el.classList.add('empty'); return; }
  if (k.color) el.style.background = k.color;
  if (k.textColor) el.style.color = k.textColor;
  else if (k.color) el.style.color = '#ffffff';

  const ic = document.createElement('div');
  ic.className = 'ic';
  let hasIcon = false;
  const mode = k.iconMode || 'auto';
  const autoIc = k.gen && (mode === 'auto' || mode === 'none') ? scIconUrl(k.label) : null;
  if (autoIc) {
    const img = document.createElement('img');
    img.src = autoIc; img.draggable = false;
    img.className = 'sc-ic';
    ic.appendChild(img);
    hasIcon = true;
    el.classList.add('gen');
  } else if ((mode === 'auto' || mode === 'image') && k.icon) {
    const img = document.createElement('img');
    img.src = k.icon;
    img.draggable = false;
    img.onerror = () => { img.remove(); };
    ic.appendChild(img);
    hasIcon = true;
  } else if (mode === 'emoji' && k.emoji) {
    const s = document.createElement('span');
    s.className = 'emo';
    s.textContent = k.emoji;
    ic.appendChild(s);
    hasIcon = true;
  } else if (mode === 'auto' && ['scene', 'hotkey', 'text', 'macro', 'media', 'screenshot', 'notes', 'winaction'].includes(k.type)) {
    const s = document.createElement('span');
    s.className = 'emo';
    s.textContent = k.type === 'media' ? (MEDIA_EMO[k.media] || '⏯') : k.type === 'winaction' ? (WIN_EMO[k.winAction] || '⊞') : { scene: '⇄', hotkey: '⌨', text: '✍', macro: '⚡', screenshot: '📸', notes: '📝' }[k.type];
    ic.appendChild(s);
    hasIcon = true;
  }
  const showLabel = cfg.showLabels !== false && k.label && !k.hideLabel;
  const imgFill = !!k.imageFill && hasIcon && !!ic.querySelector('img');
  if (sizePx) el.style.setProperty('--emo', Math.round(sizePx * (showLabel ? 0.38 : 0.5)) + 'px');
  else el.style.removeProperty('--emo');
  el.appendChild(ic);
  if (showLabel) {
    const lb = document.createElement('div');
    lb.className = 'lb';
    lb.textContent = k.label;
    el.appendChild(lb);
  }
  if (!hasIcon) el.classList.add('textonly');
  if (!showLabel) el.classList.add('nolabel');
  if (imgFill) { el.classList.add('fill'); if (!k.textColor) el.style.color = '#ffffff'; }
  el.title = k.label ? k.label + (k.target ? '\n' + k.target : '') : (k.target || '');
}

const PAGER_H = 28;
const scenePage = {}; // página atual de cada cena (só na memória)
function sceneMaxId(sc) { return Object.keys((sc || scene()).keys || {}).reduce((m, id) => Math.max(m, +id), -1); }
// o último quadrado de cada cena fica sempre livre, para pôr um atalho novo
function lastSlot() { return sceneMaxId() + 1; }

// Melhor grade (linhas × colunas) para n teclas quadradas caberem em W × H
function fitGrid(n, W, H, gap) {
  let best = { rows: 1, cols: n, side: 0 };
  for (let c = 1; c <= n; c++) {
    const r = Math.ceil(n / c);
    const side = Math.min((W - gap * (c - 1)) / c, (H - gap * (r - 1)) / r);
    if (side > best.side) best = { rows: r, cols: c, side };
  }
  return best;
}
function computeGrid(withPager) {
  if (withPager === undefined) {
    if (cfg.fitKeys !== false && !editing) return computeGrid(false);
    const g0 = computeGrid(false);
    return lastSlot() >= g0.rows * g0.cols ? computeGrid(true) : g0;
  }
  const gap = cfg.gap;
  const W = Math.max(20, stage.clientWidth - gap * 2);
  const H = Math.max(20, stage.clientHeight - gap * 2 - (withPager ? PAGER_H : 0));
  let rows, cols;
  if (cfg.fitKeys !== false && !editing && !withPager) {
    // Ajustar à tela: as teclas da cena ocupam a tela toda, do maior tamanho que couber
    const best = fitGrid(Math.max(1, lastSlot() + 1), W, H, gap);
    rows = best.rows; cols = best.cols;
    const kw0 = (W - gap * (cols - 1)) / cols, kh0 = (H - gap * (rows - 1)) / rows;
    return { rows, cols, W, H, kw: Math.min(kw0, 320), kh: Math.min(kh0, 320), gap, pager: false };
  }
  if (cfg.layoutMode === 'fixed') {
    rows = cfg.rows; cols = cfg.cols;
  } else {
    // Automático: cabe o máximo de teclas do tamanho escolhido
    const s = cfg.keySize;
    cols = Math.max(1, Math.floor((W + gap) / (s + gap)));
    rows = Math.max(1, Math.floor((H + gap) / (s + gap)));
  }
  const kw = (W - gap * (cols - 1)) / cols;
  const kh = (H - gap * (rows - 1)) / rows;
  return { rows, cols, W, H, kw, kh, gap, pager: !!withPager };
}

function layout() {
  const g = computeGrid();
  cur = { rows: g.rows, cols: g.cols };
  grid.style.width = g.W + 'px';
  grid.style.height = g.H + 'px';
  grid.style.marginBottom = g.pager ? PAGER_H + 'px' : '0';
  // Teclas sempre quadradas: o espaço que sobra é dividido entre elas
  const side = Math.max(20, Math.floor(Math.min(g.kw, g.kh)));
  grid.style.gridTemplateColumns = `repeat(${g.cols}, ${side}px)`;
  grid.style.gridTemplateRows = `repeat(${g.rows}, ${side}px)`;
  grid.style.justifyContent = g.cols > 1 ? 'space-evenly' : 'center';
  grid.style.alignContent = g.rows > 1 ? 'space-evenly' : 'center';
  const root = document.documentElement.style;
  root.setProperty('--gap', g.gap + 'px');
  const m = Math.min(g.kw, g.kh);
  root.setProperty('--label', Math.max(8, Math.min(cfg.labelSize, Math.round(m / 5.5))) + 'px');
  root.setProperty('--emo', Math.round(m * 0.42) + 'px');
  return g;
}

let lastShape = '';
function renderGrid() {
  const g = layout();
  const keys = scene().keys || {};
  const cap = capacity();
  const pages = g.pager ? Math.floor(lastSlot() / cap) + 1 : 1;
  let page = Math.min(scenePage[cfg.currentScene] || 0, pages - 1);
  scenePage[cfg.currentScene] = page;
  pageOffset = page * cap;
  lastShape = cur.rows + 'x' + cur.cols + ':' + cfg.currentScene + ':' + pages;
  grid.innerHTML = '';
  $('#pager').classList.toggle('hidden', pages < 2);
  $('#pg-info').textContent = `Página ${page + 1} de ${pages}`;
  $('#pg-prev').disabled = page === 0;
  $('#pg-next').disabled = page >= pages - 1;
  for (let i = 0; i < cap; i++) {
    const id = String(pageOffset + i);
    const el = document.createElement('div');
    el.dataset.id = id;
    fillKey(el, keys[id]);
    el.draggable = true;
    grid.appendChild(el);
  }
  const hidden = 0;
  $('#hidden-note').textContent = hidden ? `+${hidden} fora da tela` : '';
  $('#hidden-note').title = 'Teclas configuradas que não couberam: aumente a janela ou diminua as teclas (−)';
  $('#hidden-note').classList.toggle('hidden', !hidden);
}

// Ao redimensionar, só redesenha se o número de linhas/colunas mudar
function onResize() {
  if (!cfg) return;
  checkNarrow();
  const g = computeGrid();
  const pages = g.pager ? Math.floor(lastSlot() / (g.rows * g.cols)) + 1 : 1;
  if (g.rows + 'x' + g.cols + ':' + cfg.currentScene + ':' + pages !== lastShape) renderGrid();
  else layout();
}

function checkNarrow() {
  document.body.classList.toggle('narrow', window.innerWidth < 560);
}

// Cenas de programas: só aparecem enquanto o programa está aberto (as teclas ficam guardadas)
let runningApps = null;
function sceneVisible(s, i) {
  if (!s || !s.apps || s.windows || cfg.onlyOpenScenes === false || !runningApps) return true;
  const apps = String(s.apps).split(',').map(x => x.trim().toLowerCase().replace(/\.exe$/, '')).filter(Boolean);
  if (!apps.length) return true;
  return runningApps.some(n => apps.some(a => a === n || (a.length >= 4 && n.includes(a))));
}
if (window.deck.runningApps) {
  window.deck.runningApps().then(l => { if (l) { runningApps = l; if (cfg) renderScenes(); } });
  window.deck.onRunningApps(l => { runningApps = l; if (cfg) { leaveClosedScene(); renderScenes(); if (splitOn()) renderSplit(); } });
}
// fechou o programa da cena em uso: a aba some e volta para a cena Windows
function leaveClosedScene() {
  if (DETACHED || !cfg.scenes[cfg.currentScene] || sceneVisible(cfg.scenes[cfg.currentScene], cfg.currentScene)) return;
  if (editing || document.querySelector('.modal:not(.hidden)')) return;
  let to = cfg.scenes.findIndex(s => s.windows);
  if (to < 0) to = cfg.scenes.findIndex((s, j) => sceneVisible(s, j));
  if (to >= 0) goScene(to);
}
function renderScenes() {
  const nav = $('#scenes');
  const bottom = $('#scenes-bottom');
  nav.innerHTML = '';
  bottom.innerHTML = '';
  if (DETACHED) {
    const t = document.createElement('span');
    t.className = 'det-title';
    t.textContent = cfg.currentScene < 0 ? 'Cena não está no perfil atual' : (scene().name || 'Cena');
    nav.appendChild(t);
    bottom.classList.add('hidden');
    return;
  }
  const progBottom = cfg.progTabsBottom !== false;
  let nBottom = 0;
  cfg.scenes.forEach((s, i) => {
    if (!sceneVisible(s, i)) return;
    const b = document.createElement('button');
    const inWin = s.id && openWins.includes(s.id);
    b.className = 'scene-tab' + (i === cfg.currentScene ? ' active' : '') + (inWin ? ' inwin' : '');
    const nm = document.createElement('span');
    nm.className = 'tab-name';
    nm.textContent = s.name || ('Cena ' + (i + 1));
    b.appendChild(nm);
    if (cfg.multiWindow) {
      const pop = document.createElement('span');
      pop.className = 'tab-pop';
      pop.textContent = '⧉';
      pop.title = inWin ? 'Fechar a janela separada desta cena' : 'Abrir esta cena numa janela separada';
      pop.onclick = (e) => { e.stopPropagation(); e.preventDefault(); if (popBusy) return; toggleSceneWindow(i); };
      pop.ondblclick = (e) => { e.stopPropagation(); e.preventDefault(); };
      pop.onmousedown = (e) => e.stopPropagation();
      b.appendChild(pop);
    }
    b.title = 'Clique para abrir • Duplo clique para renomear • Botão direito: programa da cena, renomear ou apagar • Arraste uma tecla aqui para mover';
    b.onclick = () => { manualPick = { at: Date.now(), scene: i }; goScene(i); bringSceneApp(i); };
    b.ondblclick = (e) => { if (e.target.closest('.tab-pop')) return; const pp = b.querySelector('.tab-pop'); if (pp) pp.remove(); renameScene(b, i); };
    b.oncontextmenu = (e) => { e.preventDefault(); sceneMenu(i, b, e.clientX, e.clientY); };
    b.ondragover = (e) => { if (dragFrom) { e.preventDefault(); b.classList.add('drop'); } };
    b.ondragleave = () => b.classList.remove('drop');
    b.ondrop = (e) => { e.preventDefault(); b.classList.remove('drop'); moveKeyToScene(i); };
    if (progBottom && s.auto) { bottom.appendChild(b); nBottom++; } else nav.appendChild(b);
  });
  bottom.classList.toggle('hidden', nBottom === 0);
  const actB = bottom.querySelector('.active');
  if (actB) actB.scrollIntoView({ inline: 'nearest', block: 'nearest' });
  const add = document.createElement('button');
  add.className = 'scene-add';
  add.textContent = '+';
  add.title = 'Adicionar nova cena';
  add.onclick = addScene;
  nav.appendChild(add);
  const act = nav.querySelector('.active');
  if (act) act.scrollIntoView({ inline: 'nearest', block: 'nearest' });
}

// ---------- Várias cenas juntas (cada uma com sua barra de rolagem) ----------
function splitOn() { return !DETACHED && !!(cfg && cfg.splitView); }
function splitIds() {
  const valid = new Set(cfg.scenes.map(s => s.id).filter(Boolean));
  let ids = (Array.isArray(cfg.splitScenes) ? cfg.splitScenes : []).filter(id => valid.has(id));
  if (!ids.length) {
    // começa com a cena atual e as próximas que estão à vista
    const vis = cfg.scenes.map((s, i) => i).filter(i => sceneVisible(cfg.scenes[i], i));
    const start = Math.max(0, vis.indexOf(cfg.currentScene));
    ids = vis.slice(start, start + 3).concat(vis.slice(0, start)).slice(0, 3).map(i => cfg.scenes[i].id).filter(Boolean);
  }
  return ids;
}
function renderSplit() {
  const box = $('#split');
  document.body.classList.toggle('split-on', splitOn());
  $('#btn-split').classList.toggle('on', splitOn());
  box.classList.toggle('hidden', !splitOn());
  if (!splitOn()) { box.innerHTML = ''; return; }
  const keep = {};
  box.querySelectorAll('.sp-col').forEach(c => { keep[c.dataset.sid] = c.querySelector('.sp-body').scrollTop; });
  box.innerHTML = '';
  document.documentElement.style.setProperty('--sp-key', Math.max(40, Math.min(200, cfg.splitKeySize || 76)) + 'px');
  const ids = splitIds();
  ids.forEach((sid, pos) => {
    const si = cfg.scenes.findIndex(s => s.id === sid);
    if (si < 0 || !sceneVisible(cfg.scenes[si], si)) return; // programa fechado: a coluna some
    const sc = cfg.scenes[si];
    const col = document.createElement('div');
    col.className = 'sp-col';
    col.dataset.sid = sid;
    const head = document.createElement('div');
    head.className = 'sp-head';
    const sel = document.createElement('select');
    cfg.scenes.forEach((s2, j) => { if (j !== si && !sceneVisible(s2, j)) return; const o = document.createElement('option'); o.value = s2.id || ''; o.textContent = s2.name || ('Cena ' + (j + 1)); if (j === si) o.selected = true; sel.appendChild(o); });
    sel.title = 'Trocar a cena desta coluna';
    sel.onchange = () => { const list = splitIds(); list[pos] = sel.value; cfg.splitScenes = list.filter((x, k) => list.indexOf(x) === k); save(); renderSplit(); };
    const left = document.createElement('button'); left.textContent = '◀'; left.title = 'Mover para a esquerda';
    left.onclick = () => { const list = splitIds(); if (pos > 0) { [list[pos - 1], list[pos]] = [list[pos], list[pos - 1]]; cfg.splitScenes = list; save(); renderSplit(); } };
    const open = document.createElement('button'); open.textContent = '⤢'; open.title = 'Abrir só esta cena (para editar as teclas)';
    open.onclick = () => { cfg.splitView = false; cfg.currentScene = si; save(); renderAll(); };
    const close = document.createElement('button'); close.textContent = '✕'; close.title = 'Tirar esta cena da vista';
    close.onclick = () => { const list = splitIds().filter(x => x !== sid); cfg.splitScenes = list.length ? list : []; if (!list.length) cfg.splitView = false; save(); renderAll(); };
    head.append(sel, left, open, close);
    const body = document.createElement('div');
    body.className = 'sp-body';
    const keys = sc.keys || {};
    const ids2 = Object.keys(keys).filter(id => keys[id] && keys[id].type).sort((a, b) => Number(a) - Number(b));
    ids2.forEach(id => {
      const el = document.createElement('div');
      fillKey(el, keys[id]);
      el.dataset.id = id;
      el.onclick = () => runKey(id, el, si);
      el.oncontextmenu = (e) => { e.preventDefault(); cfg.splitView = false; cfg.currentScene = si; save(); renderAll(); setTimeout(() => { const k2 = grid.querySelector('.key[data-id="' + id + '"]'); const r = k2 && k2.getBoundingClientRect(); showCtx(id, r ? r.left + r.width / 2 : e.clientX, r ? r.top + r.height / 2 : e.clientY); }, 60); };
      body.appendChild(el);
    });
    { // quadrado livre no fim: abre a cena e já cria uma tecla nova
      const plus = document.createElement('div');
      fillKey(plus, null);
      plus.title = 'Adicionar uma tecla nesta cena';
      const nid = String(Object.keys(keys).reduce((m, id) => Math.max(m, +id), -1) + 1);
      plus.onclick = () => { cfg.splitView = false; cfg.currentScene = si; save(); renderAll(); setTimeout(() => openEditor(nid), 60); };
      body.appendChild(plus);
    }
    col.append(head, body);
    box.appendChild(col);
    body.dataset.n = ids2.length;
    if (keep[sid]) body.scrollTop = keep[sid];
  });
  const add = document.createElement('button');
  add.className = 'sp-add';
  add.textContent = '+ Cena';
  add.title = 'Pôr mais uma cena ao lado (ou clique numa aba lá em cima)';
  add.onclick = () => {
    const list = splitIds();
    const next = cfg.scenes.map((s, i) => i).find(i => sceneVisible(cfg.scenes[i], i) && cfg.scenes[i].id && !list.includes(cfg.scenes[i].id));
    if (next === undefined) { toast('Todas as cenas já estão à vista'); return; }
    cfg.splitScenes = list.concat(cfg.scenes[next].id); save(); renderSplit();
    box.scrollLeft = box.scrollWidth;
  };
  box.appendChild(add);
  fitSplit();
}
function fitSplit() {
  const box = $('#split');
  // ajusta as teclas de cada coluna depois que todas as colunas estão na tela
  if (cfg.fitKeys !== false) box.querySelectorAll('.sp-body').forEach(body => {
    const n = +body.dataset.n;
    if (!n) return;
    {
      const W = body.clientWidth - 16, H = body.clientHeight - 16;
      const f = fitGrid(n, W, H, 8);
      const side = Math.max(36, Math.min(220, Math.floor(f.side)));
      body.style.gridTemplateColumns = `repeat(${f.side >= 36 ? f.cols : 'auto-fill'}, ${f.side >= 36 ? side + 'px' : 'minmax(36px, 1fr)'})`;
      body.style.gridAutoRows = side + 'px';
      body.style.justifyContent = 'center';
      body.style.setProperty('--emo', Math.round(side * 0.42) + 'px');
      body.style.setProperty('--label', Math.max(8, Math.min(cfg.labelSize, Math.round(side / 5.5))) + 'px');
    }
  });
}

window.addEventListener('resize', () => { if (splitOn()) fitSplit(); });
$('#btn-split').onclick = () => {
  cfg.splitView = !cfg.splitView;
  if (cfg.splitView && editing) { editing = false; }
  save(); renderAll();
  toast(cfg.splitView ? 'Várias cenas juntas: clique numa aba para pôr a cena ao lado • ✕ tira • ⤢ abre só ela' : 'Uma cena por vez');
};

function renderAll() {
  document.body.classList.toggle('editing', editing);
  $('#btn-edit').classList.toggle('on', editing);
  $('#btn-pin').classList.toggle('on', !!cfg.alwaysOnTop);
  document.body.classList.toggle('fixed-mode', cfg.layoutMode === 'fixed');
  renderScenes();
  renderGrid();
  renderSplit();
}

// Clicar na aba da cena de um programa traz o programa para frente (restaura se estiver minimizado)
async function bringSceneApp(i) {
  const sc = cfg.scenes[i];
  if (!sc || !sc.apps || sc.windows || cfg.focusAppOnTab === false) return;
  const r = await window.deck.focusApp(sc.apps);
  if (r && r.notOpen) toast((sc.name || 'O programa') + ' não está aberto');
}

let popBusy = false;
async function toggleSceneWindow(i) {
  const sc = cfg.scenes[i];
  if (!sc) return;
  popBusy = true;
  setTimeout(() => { popBusy = false; }, 600);
  if (!sc.id) await save();
  const id = cfg.scenes[i].id;
  if (openWins.includes(id)) { window.deck.sceneWinClose(id); return; }
  if (!cfg.multiWindow) { cfg.multiWindow = true; await save(); }
  await window.deck.sceneWinOpen(id);
  toast('Cena "' + (sc.name || '') + '" aberta numa janela separada');
}
window.deck.onSceneWindows((ids) => { openWins = ids || []; if (cfg && !DETACHED) renderScenes(); });
window.deck.onConfigChanged((c) => {
  if (!cfg || renamingScene) return;
  cfg = c;
  if (!cfg.layoutMode) cfg.layoutMode = 'auto';
  if (!cfg.keySize) cfg.keySize = 90;
  applyDetached();
  applyTheme();
  if (!DETACHED) renderProfileChip();
  renderAll();
});

async function addScene() {
  if (cfg.scenes.length >= 50) { toast('Máximo de 50 cenas', true); return; }
  const pick = await pickProgram('Nova cena: escolha o programa', true);
  if (pick === null) return; // cancelou
  if (pick) {
    const ex = sceneForApp(pick);
    if (ex >= 0) { toast('Esse programa já tem a cena "' + cfg.scenes[ex].name + '"'); goScene(ex); return; }
    cfg.scenes.push({ name: friendlyName(pick), apps: pick, auto: true, autoV: 2, keys: programKeys(pick) });
  } else cfg.scenes.push({ name: 'Cena ' + (cfg.scenes.length + 1), keys: {} });
  cfg.sceneCount = cfg.scenes.length;
  cfg.currentScene = cfg.scenes.length - 1;
  renderAll();
  save();
  if (pick) return;
  // cena livre: já deixa pronto para digitar o nome
  const tabs = $('#scenes').querySelectorAll('.scene-tab');
  const t = tabs[tabs.length - 1];
  if (t) renameScene(t, cfg.currentScene);
}

// Lista os programas abertos para escolher (cenas manuais). Devolve o nome, '' (sem programa) ou null (cancelou)
function pickProgram(title, allowNone) {
  return new Promise(async (res) => {
    window.deck.needInput && window.deck.needInput(true);
    const m = document.createElement('div');
    m.className = 'modal';
    m.innerHTML = '<div class="dialog small"><div class="dlg-head"><h2></h2></div><div class="dlg-body"><div class="pp-list">Carregando programas abertos...</div></div><div class="dlg-foot"><span class="grow"></span><button class="btn pp-cancel">Cancelar</button></div></div>';
    m.querySelector('h2').textContent = title;
    document.body.appendChild(m);
    const done = (v) => { m.remove(); res(v); };
    m.querySelector('.pp-cancel').onclick = () => done(null);
    m.onclick = (e) => { if (e.target === m) done(null); };
    let wins = [];
    try { wins = await window.deck.openWindows(); } catch (e) {}
    const seen = new Set();
    const list = (wins || []).filter(w => w && w.name && !SYS_PROCS.test(w.name) && !seen.has(w.name.toLowerCase()) && seen.add(w.name.toLowerCase()));
    const box = m.querySelector('.pp-list');
    box.innerHTML = '';
    if (!list.length) { const p = document.createElement('p'); p.className = 'muted'; p.textContent = 'Nenhum programa aberto encontrado. Abra o programa e tente de novo.'; box.appendChild(p); }
    list.forEach(w => {
      const b = document.createElement('button');
      b.className = 'pp-item';
      if (w.icon) { const i = document.createElement('img'); i.src = w.icon; b.appendChild(i); }
      const t = document.createElement('span'); t.textContent = friendlyName(w.name) + '  ·  ' + (w.title || '').slice(0, 60); b.appendChild(t);
      const has = sceneForApp(w.name);
      if (has >= 0) { const s = document.createElement('em'); s.textContent = 'já tem cena'; b.appendChild(s); }
      b.onclick = () => done(w.name);
      box.appendChild(b);
    });
    if (allowNone) {
      const b = document.createElement('button');
      b.className = 'pp-item none';
      b.textContent = '➕ Cena livre (sem programa)';
      b.onclick = () => done('');
      box.appendChild(b);
    }
  });
}

// Botão direito numa aba de cena
function sceneMenu(i, btn, x, y) {
  document.querySelectorAll('.scene-menu').forEach(n => n.remove());
  const sc = cfg.scenes[i];
  const menu = document.createElement('div');
  menu.className = 'scene-menu';
  const item = (txt, fn) => { const b = document.createElement('button'); b.textContent = txt; b.onclick = () => { menu.remove(); fn(); }; menu.appendChild(b); };
  if (!sc.windows) {
    item(sc.apps ? '🖥 Trocar o programa desta cena…' : '🖥 Ligar esta cena a um programa…', async () => {
      const p = await pickProgram('Programa da cena "' + (sc.name || '') + '"', false);
      if (!p) return;
      const ex = sceneForApp(p);
      if (ex >= 0 && ex !== i) { toast('Esse programa já está na cena "' + cfg.scenes[ex].name + '"', true); return; }
      sc.apps = p; save(); renderAll(); toast('Cena "' + sc.name + '" agora é do ' + friendlyName(p));
    });
    if (sc.apps) item('🚫 Desligar do programa (cena livre)', () => { delete sc.apps; sc.auto = false; save(); renderAll(); });
  }
  item('✏️ Renomear', () => { const pp = btn.querySelector('.tab-pop'); if (pp) pp.remove(); renameScene(btn, i); });
  item('🗑 Apagar cena', () => deleteScene(i));
  document.body.appendChild(menu);
  const r = menu.getBoundingClientRect();
  menu.style.left = Math.max(4, Math.min(x, innerWidth - r.width - 4)) + 'px';
  menu.style.top = Math.max(4, Math.min(y, innerHeight - r.height - 4)) + 'px';
  setTimeout(() => document.addEventListener('mousedown', function off(e) { if (!menu.contains(e.target)) { menu.remove(); document.removeEventListener('mousedown', off); } }), 0);
}

async function deleteScene(i) {
  if (cfg.scenes.length <= 1) { toast('Precisa ter pelo menos uma cena', true); return; }
  const n = Object.keys(cfg.scenes[i].keys || {}).length;
  if (!(await confirmBox(`Apagar a cena "${cfg.scenes[i].name}"${n ? ` e as ${n} tecla(s) dela` : ''}?`))) return;
  if (cfg.scenes[i].id && openWins.includes(cfg.scenes[i].id)) window.deck.sceneWinClose(cfg.scenes[i].id);
  cfg.scenes.splice(i, 1);
  cfg.sceneCount = cfg.scenes.length;
  // corrige teclas "Ir para cena" e a cena atual
  cfg.scenes.forEach(sc => Object.values(sc.keys || {}).forEach(k => {
    if (k.type === 'scene') { const t = parseInt(k.sceneTarget, 10) || 0; if (t > i) k.sceneTarget = t - 1; else if (t === i) k.sceneTarget = 0; }
  }));
  if (cfg.autoSceneFallback === i) cfg.autoSceneFallback = -1; else if (cfg.autoSceneFallback > i) cfg.autoSceneFallback--;
  if (cfg.currentScene >= i && cfg.currentScene > 0) cfg.currentScene--;
  renderAll();
  save();
}

function goScene(i) {
  if (i < 0 || i >= cfg.scenes.length) return;
  if (DETACHED) { // na janela separada, "Ir para cena" troca a cena desta janela
    if (i === cfg.currentScene || !cfg.scenes[i].id) return;
    detId = cfg.scenes[i].id;
    window.deck.sceneWinSet({ newId: detId });
    cfg.currentScene = i;
    renderAll();
    return;
  }
  if (splitOn()) { // na vista em conjunto, a aba põe/mostra a cena numa coluna
    cfg.currentScene = i;
    const ids = splitIds();
    const id = cfg.scenes[i].id;
    if (id && !ids.includes(id)) { cfg.splitScenes = ids.concat(id).slice(-6); save(); }
    renderAll();
    const col = document.querySelector('.sp-col[data-sid="' + id + '"]');
    if (col) col.scrollIntoView({ inline: 'nearest', block: 'nearest' });
    return;
  }
  if (cfg.currentScene === i) return;
  cfg.currentScene = i;
  renderAll();
  save();
}

let renamingScene = false;
function renameScene(btn, i) {
  if (DETACHED) return;
  renamingScene = true;
  window.deck.needInput(true);
  btn.contentEditable = 'true';
  btn.focus();
  document.getSelection().selectAllChildren(btn);
  const finish = (ok) => {
    btn.contentEditable = 'false';
    renamingScene = false;
    btn.onblur = btn.onkeydown = null;
    if (ok) {
      const name = btn.textContent.trim().slice(0, 30);
      if (name) cfg.scenes[i].name = name;
      save();
    }
    renderScenes();
  };
  btn.onkeydown = (e) => {
    if (e.key === 'Enter') { e.preventDefault(); finish(true); }
    if (e.key === 'Escape') { e.preventDefault(); finish(false); }
  };
  btn.onblur = () => finish(true);
}

// ---------- Executar ----------
async function runKey(id, el, si) {
  if (si === undefined) si = cfg.currentScene;
  const sc = cfg.scenes[si] || scene();
  const k = (sc.keys || {})[id];
  if (!k) return;
  if (k.type === 'scene') { goScene(parseInt(k.sceneTarget, 10) || 0); return; }
  if (k.type === 'notes') { openNotes(si, id); return; }
  if (k.type === 'searchsc') { openShortcuts(String(sc.apps || '').split(',')[0].trim() || '', false); setTimeout(() => { window.deck.needInput(true); setTimeout(() => $('#sc-search').focus(), 80); }, 50); return; }
  const r = await window.deck.run(k);
  if (r.ok && r.message) toast(r.message);
  if (r.canceled) return;
  if (el) {
    const cls = r.ok ? 'flash-ok' : 'flash-err';
    el.classList.add(cls);
    setTimeout(() => el.classList.remove(cls), 450);
  }
  if (!r.ok) toast(r.error || 'Não foi possível abrir', true);
}

// ---------- Cliques na grade ----------
grid.addEventListener('click', (e) => {
  const el = e.target.closest('.key');
  if (!el) return;
  hideCtx();
  const id = el.dataset.id;
  const k = scene().keys[id];
  if (editing || !k) openEditor(id);
  else runKey(id, el);
});

grid.addEventListener('contextmenu', (e) => {
  const el = e.target.closest('.key');
  if (!el) return;
  e.preventDefault();
  showCtx(el.dataset.id, e.clientX, e.clientY);
});

// ---------- Menu de contexto ----------
function showCtx(id, x, y) {
  ctxTarget = id;
  const m = $('#ctx');
  const has = !!scene().keys[id];
  m.querySelector('[data-act=run]').disabled = !has;
  m.querySelector('[data-act=copy]').disabled = !has;
  m.querySelector('[data-act=clear]').disabled = !has;
  m.querySelector('[data-act=paste]').disabled = !clipboardKey;
  m.classList.remove('hidden');
  const r = m.getBoundingClientRect();
  m.style.left = Math.min(x, window.innerWidth - r.width - 4) + 'px';
  m.style.top = Math.min(y, window.innerHeight - r.height - 4) + 'px';
}
function hideCtx() { $('#ctx').classList.add('hidden'); }
document.addEventListener('mousedown', (e) => { if (!e.target.closest('#ctx')) hideCtx(); });
window.addEventListener('blur', hideCtx);

$('#ctx').addEventListener('click', async (e) => {
  const b = e.target.closest('button');
  if (!b || b.disabled) return;
  const id = ctxTarget;
  hideCtx();
  const keys = scene().keys;
  switch (b.dataset.act) {
    case 'edit': openEditor(id); break;
    case 'run': runKey(id, grid.querySelector(`[data-id="${id}"]`)); break;
    case 'copy': clipboardKey = JSON.parse(JSON.stringify(keys[id])); toast('Tecla copiada'); break;
    case 'paste':
      if (clipboardKey) { keys[id] = JSON.parse(JSON.stringify(clipboardKey)); renderGrid(); save(); }
      break;
    case 'clear':
      if (await confirmBox('Apagar esta tecla? As teclas seguintes andam uma casa para trás.')) { removeKeyAt(keys, id); renderGrid(); save(); }
      break;
  }
});

// ---------- Reorganizar teclas ----------
// Apagar: as teclas seguintes andam uma casa para trás (sem deixar buraco)
function removeKeyAt(keys, id) {
  const n = Number(id);
  delete keys[id];
  const after = Object.keys(keys).map(Number).filter(i => i > n).sort((a, b) => a - b);
  after.forEach(i => { if (!keys[String(i - 1)]) { keys[String(i - 1)] = keys[String(i)]; delete keys[String(i)]; } });
}
// Arrastar: a tecla entra no lugar escolhido e as outras se afastam para abrir espaço
function moveKeyTo(keys, from, to) {
  const a = Number(from), b = Number(to);
  if (a === b || !keys[from]) return;
  const moving = keys[from];
  if (a < b) for (let i = a; i < b; i++) setSlot(keys, i, keys[String(i + 1)]);
  else for (let i = a; i > b; i--) setSlot(keys, i, keys[String(i - 1)]);
  keys[String(b)] = moving;
}
function setSlot(keys, i, k) { if (k) keys[String(i)] = k; else delete keys[String(i)]; }

// ---------- Arrastar e soltar ----------
let dragFrom = null;

grid.addEventListener('dragstart', (e) => {
  const el = e.target.closest('.key');
  if (!el || el.classList.contains('empty')) { e.preventDefault(); return; }
  dragFrom = el.dataset.id;
  el.classList.add('dragging');
  e.dataTransfer.effectAllowed = 'move';
  e.dataTransfer.setData('text/x-deck-key', dragFrom);
});
grid.addEventListener('dragend', () => {
  dragFrom = null;
  grid.querySelectorAll('.dragging,.drop').forEach(x => x.classList.remove('dragging', 'drop'));
  document.body.classList.toggle('editing', editing);
  renderScenes();
});

grid.addEventListener('dragover', (e) => {
  const el = e.target.closest('.key');
  if (!el) return;
  e.preventDefault();
  e.dataTransfer.dropEffect = dragFrom ? 'move' : 'copy';
  grid.querySelectorAll('.drop,.drop-before,.drop-after').forEach(x => x !== el && x.classList.remove('drop', 'drop-before', 'drop-after'));
  if (dragFrom) {
    // mostra onde a tecla vai entrar: antes ou depois desta
    if (el.dataset.id === dragFrom) { el.classList.remove('drop-before', 'drop-after'); return; }
    const after = Number(el.dataset.id) > Number(dragFrom);
    el.classList.toggle('drop-after', after);
    el.classList.toggle('drop-before', !after);
  } else el.classList.add('drop');
});
grid.addEventListener('dragleave', (e) => {
  const el = e.target.closest('.key');
  if (el && !el.contains(e.relatedTarget)) el.classList.remove('drop', 'drop-before', 'drop-after');
});

grid.addEventListener('drop', async (e) => {
  const el = e.target.closest('.key');
  if (!el) return;
  e.preventDefault();
  el.classList.remove('drop', 'drop-before', 'drop-after');
  const to = el.dataset.id;
  const keys = scene().keys;

  // Muda a tecla de lugar: as outras se afastam para abrir espaço
  if (dragFrom) {
    if (dragFrom !== to) {
      // soltou num quadrado vazio depois da última tecla: vai para o fim da fila
      let dest = to;
      if (!keys[to]) {
        const last = Object.keys(keys).filter(id => keys[id] && keys[id].type).map(Number).reduce((m, i) => Math.max(m, i), -1);
        if (Number(to) > last) dest = String(Number(dragFrom) < last ? last : last + 1);
      }
      moveKeyTo(keys, dragFrom, dest);
      renderGrid(); save();
    }
    dragFrom = null;
    return;
  }

  // Arquivos, pastas e atalhos vindos do Windows Explorer / Área de trabalho
  const files = Array.from(e.dataTransfer.files || []);
  if (files.length) {
    const slots = freeSlotsFrom(to, files.length);
    let added = 0;
    for (let i = 0; i < files.length && i < slots.length; i++) {
      const p = window.deck.pathForFile(files[i]);
      if (!p) continue;
      keys[slots[i]] = await keyFromPath(p);
      added++;
    }
    if (added < files.length) toast('Algumas não couberam: faltam teclas livres nesta cena', true);
    renderGrid(); save();
    return;
  }

  // Link arrastado do navegador
  const url = e.dataTransfer.getData('text/uri-list') || e.dataTransfer.getData('text/plain');
  if (url && /^https?:\/\//i.test(url.trim())) {
    const u = url.trim().split(/\r?\n/)[0];
    keys[to] = { type: 'site', target: u, label: siteName(u), iconMode: 'auto', icon: faviconUrl(u) };
    renderGrid(); save();
  }
});

// Impede o Electron de abrir o arquivo solto fora da grade
document.addEventListener('dragover', (e) => e.preventDefault());
document.addEventListener('drop', (e) => e.preventDefault());

function freeSlotsFrom(startId, n) {
  const keys = scene().keys;
  const order = [];
  const total = Math.max(sceneMaxId() + n + 1, pageOffset + capacity());
  for (let i = 0; i < total; i++) order.push(String(i));
  const start = order.indexOf(startId);
  const out = [startId];
  for (let i = 1; i < order.length && out.length < n; i++) {
    const id = order[(start + i) % order.length];
    if (!keys[id]) out.push(id);
  }
  return out;
}

async function keyFromPath(p) {
  const info = await window.deck.inspect(p);
  const k = {
    type: info.type,
    target: info.path,
    args: info.args || '',
    label: info.name,
    iconMode: 'auto'
  };
  if (info.cwd) k.cwd = info.cwd;
  if (info.type === 'site') k.icon = faviconUrl(info.path);
  else k.icon = await window.deck.fileIcon(info.iconSource || info.path) || await window.deck.fileIcon(p);
  return k;
}

function moveKeyToScene(i) {
  if (!dragFrom || i === cfg.currentScene) return;
  const from = scene().keys;
  const dest = cfg.scenes[i].keys = cfg.scenes[i].keys || {};
  let slot = null;
  for (let i = 0; !slot; i++) if (!dest[String(i)]) slot = String(i);
  dest[slot] = from[dragFrom];
  removeKeyAt(from, dragFrom);
  dragFrom = null;
  renderGrid(); save();
  toast('Tecla movida para ' + cfg.scenes[i].name);
}

// ---------- Lista de programas instalados ----------
let appsLoaded = false;
let appsData = [];
const iconCache = new Map();
const iconObserver = new IntersectionObserver((entries) => {
  entries.forEach(async (en) => {
    if (!en.isIntersecting) return;
    const img = en.target;
    iconObserver.unobserve(img);
    const key = img.dataset.src;
    if (!iconCache.has(key)) iconCache.set(key, window.deck.fileIconSmall(key));
    const data = await iconCache.get(key);
    if (data) img.src = data;
  });
}, { root: null });

async function loadApps(refresh) {
  appsLoaded = true;
  $('#apps-list').innerHTML = '<div class="apps-empty">Carregando programas...</div>';
  appsData = await window.deck.installedApps(refresh);
  renderApps();
}

function renderApps() {
  const box = $('#apps-list');
  const q = $('#apps-filter').value.trim().toLowerCase();
  const list = appsData.filter(a => !q || a.name.toLowerCase().includes(q) || a.target.toLowerCase().includes(q));
  box.innerHTML = '';
  if (!list.length) {
    box.innerHTML = `<div class="apps-empty">${appsData.length ? 'Nenhum programa encontrado. Use "Procurar..." para escolher o .exe.' : 'Nenhum programa encontrado no Menu Iniciar. Use "Procurar..." para escolher o .exe.'}</div>`;
    return;
  }
  const curT = ($('#k-target').value || '').toLowerCase();
  list.forEach(a => {
    const row = document.createElement('div');
    row.className = 'app-item' + (a.target.toLowerCase() === curT ? ' sel' : '');
    row.title = a.target;
    const img = document.createElement('img');
    img.dataset.src = a.lnk;
    img.alt = '';
    const sp = document.createElement('span');
    sp.textContent = a.name;
    row.append(img, sp);
    row.onclick = async () => {
      box.querySelectorAll('.sel').forEach(x => x.classList.remove('sel'));
      row.classList.add('sel');
      $('#k-target').value = a.target;
      $('#k-args').value = a.args || '';
      $('#k-label').value = a.name;
      ed.cwd = a.cwd || '';
      updateEditorFields();
      if ($('#k-iconmode').value === 'auto') {
        ed.icon = await window.deck.fileIcon(a.lnk) || await window.deck.fileIcon(a.target);
        updateEditorFields();
      }
    };
    row.ondblclick = () => $('#k-save').click();
    box.appendChild(row);
    iconObserver.observe(img);
  });
}
$('#apps-filter').addEventListener('input', renderApps);
$('#apps-refresh').addEventListener('click', () => loadApps(true));

// ---------- Macro: lista de passos ----------
let edSteps = [];
const STEP_NAME = { program: 'Programa', folder: 'Pasta', file: 'Arquivo', site: 'Site', hotkey: 'Atalho', text: 'Texto', media: 'Mídia', command: 'Comando', wait: 'Esperar (s)' };
const STEP_PH = { program: 'C:\\...\\programa.exe', folder: 'D:\\Clientes', file: 'D:\\arquivo.cdr', site: 'www.site.com.br', hotkey: 'Clique e aperte o atalho', text: 'Texto a digitar', command: 'comando', wait: '2' };

function renderSteps() {
  const box = $('#steps');
  box.innerHTML = '';
  if (!edSteps.length) { box.innerHTML = '<div class="steps-empty">Nenhum passo ainda. Use os botões abaixo. Ex.: + Programa (Corel) → + Esperar 5 → + Atalho Ctrl+O</div>'; return; }
  edSteps.forEach((st, i) => {
    const row = document.createElement('div');
    row.className = 'step';
    const n = document.createElement('span'); n.className = 'n'; n.textContent = (i + 1) + '.';
    const t = document.createElement('span'); t.className = 't'; t.textContent = STEP_NAME[st.type];
    let field;
    if (st.type === 'media') {
      field = document.createElement('select');
      Object.entries(MEDIA_NAME).forEach(([v, l]) => { const o = document.createElement('option'); o.value = v; o.textContent = MEDIA_EMO[v] + ' ' + l; field.appendChild(o); });
      field.value = st.media || 'playpause';
      field.onchange = () => { st.media = field.value; };
    } else {
      field = document.createElement('input');
      field.type = st.type === 'wait' ? 'number' : 'text';
      if (st.type === 'wait') { field.min = '0.1'; field.step = '0.5'; }
      field.placeholder = STEP_PH[st.type] || '';
      if (st.type === 'hotkey') {
        field.readOnly = true;
        field.value = prettyAccel(st.target || '');
        field.onkeydown = (e) => {
          e.preventDefault(); e.stopPropagation();
          const a = accelFromEvent(e);
          if (a) { st.target = a; st.label = ''; field.value = prettyAccel(a); }
        };
        if (st.label) { field.value = st.label + '  (' + prettyAccel(st.target || '') + ')'; field.title = field.value; }
        // escolher um atalho pronto da lista dos programas
        const wrap = document.createElement('div'); wrap.className = 'step-hk';
        const pick = document.createElement('select'); pick.title = 'Escolher um atalho pronto';
        const o0 = document.createElement('option'); o0.value = ''; o0.textContent = '📋 Lista…'; pick.appendChild(o0);
        const KEYS_BASIC = { name: 'Teclas', groups: [{ name: '', items: [['Enter', 'Enter'], ['Esc', 'Escape'], ['Tab', 'Tab'], ['Espaço', 'Space'],
          ['Apagar (Delete)', 'Delete'], ['Voltar (Backspace)', 'Backspace'], ['Seta para cima', 'Up'], ['Seta para baixo', 'Down'], ['Seta para a esquerda', 'Left'],
          ['Seta para a direita', 'Right'], ['Home', 'Home'], ['End', 'End'], ['Page Up', 'PageUp'], ['Page Down', 'PageDown']] }] };
        const progs = [KEYS_BASIC].concat(window.SHORTCUTS || []).concat(window.SHORTCUTS_GENERIC ? [{ name: window.SHORTCUTS_GENERIC.name, groups: [{ name: '', items: window.SHORTCUTS_GENERIC.items }] }] : []);
        progs.forEach(pr => (pr.groups || []).forEach(g => {
          const og = document.createElement('optgroup'); og.label = pr.name + (g.name ? ' • ' + g.name : '');
          (g.items || []).forEach(([nm, acc]) => { const o = document.createElement('option'); o.value = acc + '\u0001' + nm; o.textContent = nm + '  (' + prettyAccel(acc) + ')'; og.appendChild(o); });
          pick.appendChild(og);
        }));
        pick.onchange = () => { if (!pick.value) return; const [acc, nm] = pick.value.split('\u0001'); st.target = acc; st.label = nm; renderSteps(); };
        wrap.append(field, pick);
        field = wrap;
      } else {
        field.value = st.target || '';
        field.oninput = () => { st.target = field.value; };
      }
    }
    const acts = document.createElement('div'); acts.className = 'acts';
    const mk = (txt, title, fn) => { const b = document.createElement('button'); b.className = 'ib'; b.textContent = txt; b.title = title; b.onclick = (e) => { e.preventDefault(); fn(); }; acts.appendChild(b); };
    if (['program', 'folder', 'file'].includes(st.type)) mk('…', 'Procurar', async () => {
      const p = await window.deck.pick(st.type === 'folder' ? 'folder' : st.type === 'program' ? 'program' : 'file');
      if (!p) return;
      if (/\.lnk$/i.test(p)) { const info = await window.deck.inspect(p); st.target = info.path; st.args = info.args || ''; }
      else st.target = p;
      renderSteps();
    });
    mk('↑', 'Subir', () => { if (i > 0) { [edSteps[i - 1], edSteps[i]] = [edSteps[i], edSteps[i - 1]]; renderSteps(); } });
    mk('↓', 'Descer', () => { if (i < edSteps.length - 1) { [edSteps[i + 1], edSteps[i]] = [edSteps[i], edSteps[i + 1]]; renderSteps(); } });
    mk('✕', 'Remover', () => { edSteps.splice(i, 1); renderSteps(); });
    row.append(n, t, field, acts);
    box.appendChild(row);
  });
}
document.querySelectorAll('#row-steps [data-add]').forEach(b => b.addEventListener('click', (e) => {
  e.preventDefault();
  const type = b.dataset.add;
  const st = { type, target: type === 'wait' ? '2' : '' };
  if (type === 'media') st.media = 'playpause';
  edSteps.push(st);
  renderSteps();
  const inputs = $('#steps').querySelectorAll('.step input, .step select');
  if (inputs.length) inputs[inputs.length - 1].focus();
}));

// ---------- Atalho global da tecla ----------
let edGlobal = '';
$('#k-global').addEventListener('keydown', (e) => {
  e.preventDefault(); e.stopPropagation();
  if (e.key === 'Backspace' || e.key === 'Delete') { edGlobal = ''; $('#k-global').value = ''; return; }
  const a = accelFromEvent(e);
  if (!a) return;
  if (!/\+/.test(a) && !/^F\d+$/.test(a) && !/^(MediaPlayPause)$/.test(a)) { toast('Use junto com Ctrl, Alt ou Shift (ou uma tecla F1–F24)', true); return; }
  edGlobal = a;
  $('#k-global').value = prettyAccel(a);
});
$('#k-global-clear').addEventListener('click', (e) => { e.preventDefault(); edGlobal = ''; $('#k-global').value = ''; });

// ---------- Editor de tecla ----------
let edHotkey = '';
let edId = null;
let ed = null;

function openEditor(id) {
  edId = id;
  const k = scene().keys[id];
  ed = k ? JSON.parse(JSON.stringify(k)) : { type: 'program', label: '', target: '', iconMode: 'auto', color: '', textColor: '' };
  $('#k-type').value = ed.type;
  $('#k-label').value = ed.label || '';
  const multiLike = ed.type === 'multi' || ed.type === 'text';
  $('#k-target').value = multiLike ? '' : (ed.type === 'hotkey' ? prettyAccel(ed.target || '') : (ed.target || ''));
  $('#k-target-multi').value = multiLike ? (ed.target || '') : '';
  edHotkey = ed.type === 'hotkey' ? (ed.target || '') : '';
  $('#k-args').value = ed.args || '';
  $('#k-console').checked = !!ed.showConsole;
  $('#k-color').value = ed.color || '#23262e';
  $('#k-textcolor').value = ed.textColor || '#ffffff';
  $('#k-iconmode').value = ed.iconMode || 'auto';
  $('#k-emoji').value = ed.emoji || '';
  $('#k-hidelabel').checked = !!ed.hideLabel;
  $('#k-win').value = ed.winState || '';
  $('#k-fill').checked = !!ed.imageFill;
  const sel = $('#k-scene');
  sel.innerHTML = '';
  cfg.scenes.forEach((s, i) => {
    const o = document.createElement('option');
    o.value = i; o.textContent = (i + 1) + ' - ' + s.name;
    sel.appendChild(o);
  });
  sel.value = ed.sceneTarget || 0;
  $('#k-media').value = ed.media || 'playpause';
  $('#k-winaction').value = ed.winAction || 'desktop';
  $('#k-capmode').value = ed.capMode || 'full';
  $('#k-capclip').checked = ed.capClipboard !== false;
  $('#k-capsave').checked = ed.capSave !== false;
  $('#k-capopen').checked = !!ed.capOpen;
  $('#k-caphide').checked = ed.capHidePanel !== false;
  edSteps = Array.isArray(ed.steps) ? JSON.parse(JSON.stringify(ed.steps)) : [];
  $('#k-stepdelay').value = ed.stepDelay != null ? ed.stepDelay : 0.3;
  renderSteps();
  edGlobal = ed.globalHotkey || '';
  $('#k-global').value = prettyAccel(edGlobal);
  $('#k-delete').style.visibility = k ? 'visible' : 'hidden';
  $('#apps-filter').value = '';
  if (appsLoaded) renderApps();
  updateEditorFields();
  $('#key-modal').classList.remove('hidden');
  setTimeout(() => (multiLike ? $('#k-target-multi') : (ed.type === 'program' && !ed.target ? $('#apps-filter') : $('#k-target'))).focus(), 60);
}

function closeModal(m) { m.classList.add('hidden'); }
document.querySelectorAll('[data-close]').forEach(b => b.addEventListener('click', () => closeModal(b.closest('.modal'))));

function updateEditorFields() {
  const t = $('#k-type').value;
  const h = TYPE_HINT[t];
  $('#row-target').classList.toggle('hidden', ['scene', 'media', 'macro', 'notes', 'searchsc', 'winaction'].includes(t));
  $('#row-winaction').classList.toggle('hidden', t !== 'winaction');
  $('#row-cap').classList.toggle('hidden', t !== 'screenshot');
  $('#row-scene').classList.toggle('hidden', t !== 'scene');
  $('#row-media').classList.toggle('hidden', t !== 'media');
  $('#row-steps').classList.toggle('hidden', t !== 'macro');
  $('#row-args').classList.toggle('hidden', t !== 'program');
  const showApps = t === 'program';
  $('#row-apps').classList.toggle('hidden', !showApps);
  if (showApps && !appsLoaded) loadApps(false);
  $('#row-console').classList.toggle('hidden', t !== 'command');
  $('#row-win').classList.toggle('hidden', ['command', 'scene', 'hotkey', 'text', 'media', 'screenshot', 'notes', 'searchsc', 'winaction'].includes(t));
  $('#k-target-label').textContent = h.label;
  $('#k-target').placeholder = h.ph;
  const ml = t === 'multi' || t === 'text';
  $('#k-target').classList.toggle('hidden', ml);
  $('#k-target').readOnly = t === 'hotkey';
  $('#k-target-multi').classList.toggle('hidden', !ml);
  $('#k-browse').classList.toggle('hidden', !h.browse);
  const mode = $('#k-iconmode').value;
  $('#k-emoji').classList.toggle('hidden', mode !== 'emoji');
  $('#k-image').classList.toggle('hidden', mode !== 'image');
  $('#k-lib').classList.toggle('hidden', mode === 'emoji' || mode === 'none');
  $('#k-sitelogo').classList.toggle('hidden', mode === 'emoji' || mode === 'none');
  $('#row-fill').classList.toggle('hidden', mode !== 'image' && mode !== 'auto');
  readEditor();
  const pv = $('#kp');
  fillKey(pv, ed.type ? ed : null, 96);
}

function readEditor() {
  ed.type = $('#k-type').value;
  ed.label = $('#k-label').value.trim();
  ed.target = (ed.type === 'multi' || ed.type === 'text') ? $('#k-target-multi').value
    : ed.type === 'hotkey' ? edHotkey : $('#k-target').value.trim();
  ed.args = $('#k-args').value;
  ed.showConsole = $('#k-console').checked;
  ed.color = $('#k-color').value;
  ed.textColor = $('#k-textcolor').value;
  ed.iconMode = $('#k-iconmode').value;
  ed.emoji = $('#k-emoji').value;
  ed.hideLabel = $('#k-hidelabel').checked;
  ed.winState = $('#k-win').value;
  ed.imageFill = $('#k-fill').checked;
  ed.sceneTarget = parseInt($('#k-scene').value, 10) || 0;
  ed.media = $('#k-media').value;
  if (ed.type === 'winaction') { ed.winAction = $('#k-winaction').value; ed.target = ed.winAction; if (!ed.label) ed.label = WIN_ACTIONS[ed.winAction]; }
  ed.capMode = $('#k-capmode').value;
  ed.capClipboard = $('#k-capclip').checked;
  ed.capSave = $('#k-capsave').checked;
  ed.capOpen = $('#k-capopen').checked;
  ed.capHidePanel = $('#k-caphide').checked;
  if (ed.type === 'screenshot' && !ed.label) ed.label = ed.capMode === 'area' ? 'Capturar área' : 'Capturar tela';
  if (ed.type === 'notes' && !ed.label) ed.label = 'Notas';
  ed.steps = edSteps;
  { const d = parseFloat($('#k-stepdelay').value); ed.stepDelay = isNaN(d) ? 0.3 : Math.max(0, Math.min(10, d)); }
  ed.globalHotkey = edGlobal;
  if (ed.type === 'media' && !ed.label) ed.label = MEDIA_NAME[ed.media];
  if (ed.type === 'scene' && !ed.label) ed.label = cfg.scenes[ed.sceneTarget] ? cfg.scenes[ed.sceneTarget].name : '';
}

async function refreshAutoIcon() {
  readEditor();
  if (ed.iconMode !== 'auto') return;
  const t = ed.target;
  if (!t) { ed.icon = null; }
  else if (ed.type === 'site') ed.icon = faviconUrl(t);
  else if (ed.type === 'program' || ed.type === 'folder' || ed.type === 'file') ed.icon = await window.deck.fileIcon(t);
  else if (ed.type === 'multi') {
    const first = t.split(/\r?\n/).map(s => s.trim()).filter(Boolean)[0];
    ed.icon = first ? (/^(https?:|www\.)/i.test(first) ? faviconUrl(first) : await window.deck.fileIcon(first)) : null;
  } else ed.icon = null;
  updateEditorFields();
}

['#k-label', '#k-args', '#k-emoji'].forEach(s => $(s).addEventListener('input', updateEditorFields));
['#k-color', '#k-textcolor'].forEach(s => $(s).addEventListener('input', updateEditorFields));
$('#k-console').addEventListener('change', updateEditorFields);
$('#k-media').addEventListener('change', () => {
  const prev = $('#k-label').value.trim();
  if (!prev || Object.values(MEDIA_NAME).includes(prev)) $('#k-label').value = MEDIA_NAME[$('#k-media').value];
  updateEditorFields();
});
$('#k-winaction').addEventListener('change', () => {
  const prev = $('#k-label').value.trim();
  if (!prev || Object.values(WIN_ACTIONS).includes(prev)) $('#k-label').value = WIN_ACTIONS[$('#k-winaction').value];
  updateEditorFields();
});
$('#k-win').addEventListener('change', updateEditorFields);
$('#k-hidelabel').addEventListener('change', updateEditorFields);
$('#k-fill').addEventListener('change', updateEditorFields);
$('#k-type').addEventListener('change', () => { updateEditorFields(); refreshAutoIcon(); });
$('#k-scene').addEventListener('change', () => {
  const prev = ed.label;
  if (!prev || cfg.scenes.some(s => s.name === prev)) $('#k-label').value = '';
  updateEditorFields();
});
$('#k-iconmode').addEventListener('change', () => {
  updateEditorFields();
  if (ed.iconMode === 'auto') refreshAutoIcon();
  if (ed.iconMode === 'image' && (!ed.icon || !String(ed.icon).startsWith('data:'))) $('#k-image').click();
});
let iconTimer;
function accelFromEvent(e) {
  if (['Control', 'Shift', 'Alt', 'Meta'].includes(e.key)) return null;
  const mods = [];
  if (e.ctrlKey) mods.push('Control');
  if (e.altKey) mods.push('Alt');
  if (e.shiftKey) mods.push('Shift');
  if (e.metaKey) mods.push('Super');
  let k = e.code;
  if (/^Key[A-Z]$/.test(k)) k = k.slice(3);
  else if (/^Digit\d$/.test(k)) k = k.slice(5);
  else if (/^F\d{1,2}$/.test(k)) { /* F1..F24 */ }
  else if (/^Numpad\d$/.test(k)) k = 'num' + k.slice(6);
  else k = ({ Space: 'Space', Enter: 'Enter', NumpadEnter: 'Enter', Tab: 'Tab', Home: 'Home', End: 'End', PageUp: 'PageUp', PageDown: 'PageDown',
    Insert: 'Insert', Delete: 'Delete', Backspace: 'Backspace', Escape: 'Escape', ArrowUp: 'Up', ArrowDown: 'Down', ArrowLeft: 'Left', ArrowRight: 'Right',
    Minus: 'Minus', Equal: 'Plus', NumpadAdd: 'Plus', NumpadSubtract: 'Minus', BracketLeft: '[', BracketRight: ']', Comma: ',', Period: '.', Slash: '/' })[k];
  if (!k) return null;
  return mods.concat(k).join('+');
}
$('#k-target').addEventListener('keydown', (e) => {
  if ($('#k-type').value !== 'hotkey') return;
  e.preventDefault(); e.stopPropagation();
  const a = accelFromEvent(e);
  if (!a) return;
  edHotkey = a;
  $('#k-target').value = prettyAccel(a);
  if (!$('#k-label').value.trim()) $('#k-label').value = prettyAccel(a).replace(/ /g, '');
  updateEditorFields();
});
$('#k-target').addEventListener('input', () => {
  updateEditorFields();
  clearTimeout(iconTimer);
  iconTimer = setTimeout(refreshAutoIcon, 400);
});
$('#k-target').addEventListener('blur', () => {
  readEditor();
  if (!$('#k-label').value.trim() && ed.target && !['hotkey', 'text'].includes(ed.type)) {
    $('#k-label').value = ed.type === 'site' ? siteName(ed.target)
      : ed.target.split(/[\\/]/).filter(Boolean).pop().replace(/\.(exe|lnk|bat|cmd)$/i, '');
    updateEditorFields();
  }
});
$('#k-target-multi').addEventListener('input', () => {
  updateEditorFields();
  clearTimeout(iconTimer);
  iconTimer = setTimeout(refreshAutoIcon, 400);
});

$('#k-browse').addEventListener('click', async () => {
  const t = $('#k-type').value;
  const p = await window.deck.pick(TYPE_HINT[t].browse);
  if (!p) return;
  if (t === 'multi') {
    const ta = $('#k-target-multi');
    ta.value = (ta.value.trim() ? ta.value.trim() + '\n' : '') + p;
  } else {
    // Se for um atalho .lnk, usa o destino real
    if (/\.lnk$/i.test(p)) {
      const info = await window.deck.inspect(p);
      $('#k-target').value = info.path;
      if (info.args) $('#k-args').value = info.args;
      if (!$('#k-label').value.trim()) $('#k-label').value = info.name;
    } else {
      $('#k-target').value = p;
      if (!$('#k-label').value.trim()) {
        $('#k-label').value = p.split(/[\\/]/).filter(Boolean).pop().replace(/\.(exe|bat|cmd)$/i, '');
      }
    }
  }
  updateEditorFields();
  refreshAutoIcon();
});

// ---------- Biblioteca de ícones ----------
let iconLib = null;
let libItems = [];
const PT_WORDS = {
  pasta: 'folder', arquivo: 'file', arquivos: 'files', documento: 'file-text', musica: 'music', música: 'music', foto: 'image', fotos: 'images', imagem: 'image',
  camera: 'camera', câmera: 'camera', video: 'video', vídeo: 'video', casa: 'house', inicio: 'house', início: 'house', configuracao: 'settings', configuração: 'settings',
  engrenagem: 'cog', impressora: 'printer', imprimir: 'printer', email: 'mail', 'e-mail': 'mail', correio: 'mail', telefone: 'phone', celular: 'smartphone',
  computador: 'monitor', tela: 'monitor', calendario: 'calendar', calendário: 'calendar', relogio: 'clock', relógio: 'clock', dinheiro: 'banknote', banco: 'landmark',
  carrinho: 'shopping-cart', loja: 'store', usuario: 'user', usuário: 'user', pessoa: 'user', cliente: 'users', clientes: 'users', estrela: 'star', coracao: 'heart',
  coração: 'heart', lixeira: 'trash', lixo: 'trash', salvar: 'save', baixar: 'download', download: 'download', enviar: 'send', nuvem: 'cloud', pesquisa: 'search',
  buscar: 'search', lupa: 'search', pincel: 'brush', tinta: 'paint', cor: 'palette', cores: 'palette', paleta: 'palette', caneta: 'pen', lapis: 'pencil', lápis: 'pencil',
  tesoura: 'scissors', cortar: 'scissors', regua: 'ruler', régua: 'ruler', texto: 'type', fonte: 'type', livro: 'book', jogo: 'gamepad', jogos: 'gamepad', volume: 'volume',
  som: 'volume', mudo: 'volume-x', microfone: 'mic', fone: 'headphones', play: 'play', pausar: 'pause', parar: 'square', proxima: 'skip-forward', próxima: 'skip-forward',
  anterior: 'skip-back', desligar: 'power', energia: 'power', bloquear: 'lock', cadeado: 'lock', chave: 'key', mapa: 'map', localizacao: 'map-pin', localização: 'map-pin',
  carro: 'car', caminhao: 'truck', caminhão: 'truck', entrega: 'truck', caixa: 'package', pacote: 'package', etiqueta: 'tag', preco: 'tag', preço: 'tag', grafico: 'chart',
  gráfico: 'chart', calculadora: 'calculator', conversa: 'message-circle', mensagem: 'message-circle', chat: 'message-circle', internet: 'globe', site: 'globe', mundo: 'globe',
  codigo: 'code', código: 'code', terminal: 'terminal', wifi: 'wifi', bateria: 'battery', luz: 'lightbulb', ideia: 'lightbulb', fogo: 'flame', raio: 'zap', macro: 'zap',
  sol: 'sun', lua: 'moon', presente: 'gift', bandeira: 'flag', alerta: 'triangle-alert', aviso: 'triangle-alert', ajuda: 'circle-help', info: 'info', check: 'check',
  ok: 'check', fechar: 'x', mais: 'plus', menos: 'minus', seta: 'arrow', voltar: 'arrow-left', avancar: 'arrow-right', avançar: 'arrow-right', atualizar: 'refresh',
  copiar: 'copy', colar: 'clipboard', link: 'link', anexo: 'paperclip', camadas: 'layers', vetor: 'pen-tool', desenho: 'pen-tool', corte: 'scissors', plotter: 'printer',
  laser: 'zap', papel: 'file', cartao: 'credit-card', cartão: 'credit-card', pagamento: 'credit-card', pix: 'qr-code', qr: 'qr-code', escola: 'school', trabalho: 'briefcase',
  maleta: 'briefcase', ferramenta: 'wrench', ferramentas: 'wrench', martelo: 'hammer', zip: 'file-archive', compactar: 'file-archive', pdf: 'file-text', planilha: 'sheet'
};

// Ícones: as teclas usam só alguns (carrega só esses); a biblioteca inteira (2.500 ícones) só quando abrir a biblioteca
let iconLibFull = false;
async function ensureIcons(full) {
  if (iconLib && (iconLibFull || !full)) return;
  if (!full) {
    const names = [...new Set(SC_ICON_RULES.map(r => r[1]))];
    iconLib = { lucide: await window.deck.iconsSubset(names), brands: {} };
    return;
  }
  iconLib = JSON.parse(await window.deck.iconsJson());
  iconLibFull = true;
  libItems = [];
  // Nomes em português (dos segmentos): aparecem no ícone e entram na pesquisa
  const pt = new Map();
  (iconLib.segments || []).forEach(([, items]) => items.forEach(([id, nm]) => { if (!pt.has(id)) pt.set(id, []); if (!pt.get(id).includes(nm)) pt.get(id).push(nm); }));
  Object.entries(iconLib.lucide).forEach(([n, [svg, tags]]) => {
    const names = pt.get(n) || [];
    libItems.push({ kind: 'icons', id: n, name: names[0] || n.replace(/-/g, ' '), tags: tags + ' ' + n.replace(/-/g, ' ') + ' ' + names.join(' '), svg });
  });
  Object.entries(iconLib.brands).forEach(([slug, [title, hex, d]]) => libItems.push({ kind: 'brands', id: slug, name: title, tags: slug + ' ' + (pt.get('b:' + slug) || []).join(' '), hex, d }));
  libById = new Map(libItems.map(it => [(it.kind === 'brands' ? 'b:' : '') + it.id, it]));
  // Segmentos no seletor
  const sel = $('#lib-tab');
  sel.querySelectorAll('optgroup').forEach(g => g.remove());
  if ((iconLib.segments || []).length) {
    const g = document.createElement('optgroup');
    g.label = 'Segmentos';
    iconLib.segments.forEach(([name], i) => { const o = document.createElement('option'); o.value = 'seg:' + i; o.textContent = name; g.appendChild(o); });
    sel.appendChild(g);
  }
}
let libById = new Map();
const noAccent = (t) => String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

function lucideSvg(inner, color) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" color="${color}" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${inner}</svg>`;
}
function brandSvg(d, color) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="${color}"><path d="${d}"/></svg>`;
}
const svgUrl = (svg) => 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svg)));

function renderLib() {
  const q = $('#lib-search').value.trim().toLowerCase();
  const tab = $('#lib-tab').value;
  const color = $('#lib-color').value;
  const words = q ? q.split(/\s+/) : [];
  // Cada palavra vale em português (com ou sem acento) ou em inglês
  const match = (it) => words.every(w => {
    const hay = noAccent(it.name + ' ' + it.id + ' ' + it.tags);
    return hay.includes(noAccent(w)) || (PT_WORDS[w] && hay.includes(PT_WORDS[w]));
  });
  let list;
  if (tab.startsWith('seg:')) {
    const seg = (iconLib.segments || [])[+tab.slice(4)];
    list = seg ? seg[1].map(([id, nm]) => { const it = libById.get(id); return it && Object.assign({}, it, { name: nm }); }).filter(Boolean) : [];
    list = list.filter(it => !q || match(it));
  } else list = libItems.filter(it => (tab === 'all' || it.kind === tab) && (!q || match(it)));
  if (!q && tab === 'all') list = list.filter(it => it.kind === 'brands').concat(list.filter(it => it.kind === 'icons'));
  const total = list.length;
  list = list.slice(0, 400);
  const grid = $('#lib-grid');
  grid.innerHTML = '';
  list.forEach(it => {
    const b = document.createElement('button');
    b.className = 'lib-item';
    b.title = it.name;
    if (it.kind === 'brands') {
      const h = parseInt(it.hex, 16), lum = (0.299 * (h >> 16) + 0.587 * ((h >> 8) & 255) + 0.114 * (h & 255)) / 255;
      b.style.background = '#' + it.hex; b.innerHTML = brandSvg(it.d, lum > 0.7 ? '#111111' : '#ffffff');
      if (lum > 0.7) b.style.color = '#111';
    }
    else b.innerHTML = lucideSvg(it.svg, color);
    const sm = document.createElement('small'); sm.textContent = it.name; b.appendChild(sm);
    b.onclick = () => pickLibIcon(it);
    grid.appendChild(b);
  });
  $('#lib-count').textContent = total > 400 ? `Mostrando 400 de ${total}. Pesquise para achar mais rápido.` : `${total} ícone(s)`;
}

function pickLibIcon(it) {
  const color = $('#lib-color').value;
  if (it.kind === 'brands') {
    ed.icon = svgUrl(brandSvg(it.d, color));
    const cur = $('#k-color').value.toLowerCase();
    if (cur === '#23262e' || !ed.color) $('#k-color').value = '#' + it.hex.toLowerCase();
  } else ed.icon = svgUrl(lucideSvg(it.svg, color));
  $('#k-iconmode').value = 'image';
  $('#k-fill').checked = false;
  if (!$('#k-label').value.trim()) $('#k-label').value = it.name.charAt(0).toUpperCase() + it.name.slice(1);
  closeModal($('#lib-modal'));
  updateEditorFields();
}

$('#k-lib').addEventListener('click', async (e) => {
  e.preventDefault();
  await ensureIcons(true);
  $('#lib-modal').classList.remove('hidden');
  $('#lib-search').value = '';
  renderLib();
  setTimeout(() => $('#lib-search').focus(), 50);
});
let libTimer;
$('#lib-search').addEventListener('input', () => { clearTimeout(libTimer); libTimer = setTimeout(renderLib, 120); });
$('#lib-tab').addEventListener('change', renderLib);
$('#lib-color').addEventListener('input', () => { clearTimeout(libTimer); libTimer = setTimeout(renderLib, 80); });

$('#k-image').addEventListener('click', async () => {
  const p = await window.deck.pick('image');
  if (!p) return;
  const data = await window.deck.imageData(p);
  if (data) {
    ed.icon = data; $('#k-iconmode').value = 'image';
    $('#k-fill').checked = true; $('#k-hidelabel').checked = true;
    updateEditorFields();
  }
});

// Logo de site: baixa o ícone do site agora e guarda na tecla (funciona depois sem internet)
$('#k-sitelogo').addEventListener('click', async (e) => {
  e.preventDefault();
  readEditor();
  let guess = '';
  if (ed.type === 'site' && ed.target) guess = ed.target;
  const site = await promptBox('Digite o site da marca para baixar o logo (ex.: mercadolivre.com.br, itau.com.br, canva.com):', guess, 200);
  if (!site) return;
  toast('Baixando o logo...');
  const r = await window.deck.siteLogo(site);
  if (!r.ok) { toast(r.error, true); return; }
  ed.icon = r.icon; $('#k-iconmode').value = 'image';
  $('#k-fill').checked = false;
  if (!$('#k-label').value.trim()) {
    const h = site.replace(/^[a-z]+:\/\//i, '').replace(/^www\./i, '').split(/[./]/)[0];
    $('#k-label').value = h.charAt(0).toUpperCase() + h.slice(1);
  }
  updateEditorFields();
  toast('Logo colocado na tecla');
});

$('#k-test').addEventListener('click', async () => {
  readEditor();
  if (ed.type === 'scene') { toast('Ao clicar, abre a cena ' + (ed.sceneTarget + 1)); return; }
  const r = await window.deck.run(ed);
  toast(r.ok ? 'Funcionou!' : (r.error || 'Falhou'), !r.ok);
});

$('#k-save').addEventListener('click', () => {
  readEditor();
  if (ed.type === 'macro' && !ed.steps.length) { toast('Adicione pelo menos um passo na macro', true); return; }
  if (ed.globalHotkey && ed.globalHotkey === cfg.hotkey) { toast('Esse atalho já é usado para mostrar/esconder o painel', true); return; }
  if (!['scene', 'media', 'macro', 'screenshot', 'notes', 'searchsc', 'winaction'].includes(ed.type) && !String(ed.target).trim()) { toast(ed.type === 'hotkey' ? 'Clique no campo e aperte o atalho' : 'Preencha o campo principal', true); return; }
  if (ed.iconMode === 'none' || ed.iconMode === 'emoji') { if (ed.iconMode === 'none') delete ed.icon; }
  if (ed.color === '#23262e') ed.color = '';
  if (ed.textColor === '#ffffff') ed.textColor = '';
  scene().keys[edId] = ed;
  closeModal($('#key-modal'));
  renderGrid();
  const gk = ed.globalHotkey;
  save().then(r => { if (gk && r.failures && r.failures.includes(gk)) toast('O atalho ' + prettyAccel(gk) + ' já está em uso por outro programa', true); });
});

$('#k-delete').addEventListener('click', async () => {
  if (await confirmBox('Apagar esta tecla? As teclas seguintes andam uma casa para trás.')) {
    removeKeyAt(scene().keys, edId);
    closeModal($('#key-modal'));
    renderGrid(); save();
  }
});

// Paleta de cores rápidas
SWATCHES.forEach(c => {
  const b = document.createElement('button');
  b.style.background = c;
  b.title = c;
  b.onclick = (e) => { e.preventDefault(); $('#k-color').value = c; updateEditorFields(); };
  $('#swatches').appendChild(b);
});

// ---------- Configurações ----------
let pendingHotkey = '';

async function refreshRemote() {
  const on = $('#s-remote').checked;
  $('#s-remote-box').classList.toggle('hidden', !on);
  if (!on) return;
  const info = await window.deck.remoteInfo();
  $('#s-pass-state').textContent = info.hasPass ? `🔒 ligada (${info.devices} celular(es) conectado(s))` : '🔓 sem senha';
  $('#s-pass-del').style.display = info.hasPass ? '' : 'none';
  const addrs = (info.addrs && info.addrs.length) ? info.addrs : (info.urls || []).map(u => ({ url: u, usb: false, name: '' }));
  $('#s-remote-urls').innerHTML = '';
  $('#s-adb').checked = !(cfg.remote && cfg.remote.adb === false);
  renderAdb(info.adb || {});
  if (!info.running) {
    $('#s-remote-urls').innerHTML = '<span class="hint">Clique em Salvar para ligar o acesso pelo celular.</span>';
    $('#s-qr').innerHTML = '';
    return;
  }
  addrs.forEach(a => {
    const c = document.createElement('code');
    c.className = 'addr';
    c.style.cursor = 'pointer';
    c.title = 'Mostrar o QR code deste endereço';
    c.innerHTML = `<span class="addr-tag">${a.usb ? '🔌 Cabo USB' : '📶 Wi-Fi/rede'}</span> `;
    c.appendChild(document.createTextNode(a.url));
    c.onclick = () => showRemoteQr(a.url, c);
    $('#s-remote-urls').appendChild(c);
  });
  if (!addrs.length) $('#s-remote-urls').innerHTML = '<span class="hint">Nenhuma rede encontrada. Ligue o Wi-Fi, ou ligue o cabo USB e ative a ancoragem USB no celular.</span>';
  // App Android: endereço e código para digitar
  const first = addrs.find(a => !a.usb) || addrs[0];
  const hp = first ? first.url.replace(/^https?:\/\//, '').replace(/\/.*$/, '') : '';
  $('#s-app-addr').textContent = hp ? hp.replace(/:5225$/, '') : '—';
  $('#s-app-code').textContent = info.token || '';
  const adbOk = info.adb && info.adb.enabled && info.adb.status === 'ok' && info.adb.url;
  if (adbOk && !addrs.some(a => a.usb)) showRemoteQr(info.adb.url, $('#s-adb-url'));
  else showRemoteQr(addrs[0] ? addrs[0].url : '', $('#s-remote-urls code'));
}
function showRemoteQr(url, el) {
  document.querySelectorAll('#s-remote-box code.sel').forEach(x => x.classList.remove('sel'));
  if (el) el.classList.add('sel');
  if (!url) { $('#s-qr').innerHTML = ''; return; }
  try {
    const qr = qrcode(0, 'M');
    qr.addData(url);
    qr.make();
    $('#s-qr').innerHTML = qr.createSvgTag({ cellSize: 4, margin: 0 });
  } catch (e) { $('#s-qr').innerHTML = ''; }
}
let adbUrl = '';
function renderAdb(st) {
  const on = $('#s-adb').checked;
  $('#s-adb-box').classList.toggle('hidden', !on);
  if (!on) return;
  if (st.url) adbUrl = st.url;
  const msg = {
    off: 'Ligando…',
    noadb: '⚠️ O ADB não foi encontrado neste PC. Clique em "Baixar o ADB" (é o programa oficial do Google, baixado só uma vez).',
    nodevice: '🔌 Ligue o cabo USB e ative a "Depuração USB" no celular (Configurações › Opções do desenvolvedor).',
    unauthorized: '📱 Olhe o celular: aceite o aviso "Permitir depuração USB?" (marque "Sempre permitir deste computador").',
    ok: `✅ Conectado pelo cabo: ${st.device || 'Android'}. No celular, escaneie o QR code ou abra o endereço abaixo.`,
    error: '⚠️ O celular foi encontrado, mas não deu para ligar o túnel. Desligue e ligue o cabo de novo.'
  }[st.status] || '';
  $('#s-adb-state').textContent = msg;
  $('#s-adb-dl').classList.toggle('hidden', st.status !== 'noadb');
  const showUrl = st.status === 'ok' && adbUrl;
  $('#s-adb-url').classList.toggle('hidden', !showUrl);
  if (showUrl) $('#s-adb-url').textContent = '🔌 ADB  ' + adbUrl;
}
$('#s-adb-url').addEventListener('click', () => adbUrl && showRemoteQr(adbUrl, $('#s-adb-url')));
$('#s-adb').addEventListener('change', async () => {
  cfg.remote = Object.assign({}, cfg.remote, { adb: $('#s-adb').checked });
  renderAdb({ status: 'off' });
  await save();
  setTimeout(refreshRemote, 600);
});
$('#s-adb-check').addEventListener('click', async (e) => {
  e.preventDefault();
  const st = await window.deck.adbCheck();
  renderAdb(st || {});
  refreshRemote();
});
$('#s-adb-dl').addEventListener('click', async (e) => {
  e.preventDefault();
  const b = $('#s-adb-dl');
  b.disabled = true; b.textContent = 'Baixando…';
  const r = await window.deck.adbDownload();
  b.disabled = false; b.textContent = 'Baixar o ADB (Google, ~7 MB)';
  if (r && r.ok) { toast('ADB instalado. Agora ligue o cabo e ative a Depuração USB.'); refreshRemote(); }
  else toast('Não deu para baixar o ADB: ' + ((r && r.error) || 'erro'), true);
});
if (window.deck.onAdbState) window.deck.onAdbState((st) => {
  if (DETACHED || !cfg) return;
  const wasOk = $('#s-adb-url').classList.contains('hidden') === false;
  renderAdb(st || {});
  if ((st && st.status === 'ok') !== wasOk && !$('#s-remote-box').classList.contains('hidden')) refreshRemote();
});
$('#s-remote').addEventListener('change', async () => {
  cfg.remote = Object.assign({}, cfg.remote, { enabled: $('#s-remote').checked, screen: $('#s-rscreen').checked, adb: $('#s-adb').checked, port: Math.max(1024, Math.min(65535, parseInt($('#s-port').value, 10) || 5225)) });
  await save();
  setTimeout(refreshRemote, 300);
});
$('#s-newtoken').addEventListener('click', async (e) => {
  e.preventDefault();
  if (!(await confirmBox('Gerar um novo código? Os celulares conectados vão precisar escanear o QR code de novo.'))) return;
  await window.deck.remoteNewToken();
  cfg = await window.deck.getConfig();
  refreshRemote();
});

$('#s-upd-file').addEventListener('click', async (e) => {
  e.preventDefault();
  const r = await window.deck.updateFromFile();
  if (r.canceled) return;
  if (!r.ok) { toast(r.error, true); return; }
  if (await confirmBox(`Atualização para a versão ${r.version} instalada. Reiniciar o programa agora?`)) window.deck.restart();
});
$('#s-upd-check').addEventListener('click', async (e) => {
  e.preventDefault();
  cfg.updateUrl = $('#s-upd-url').value.trim();
  await save();
  const r = await window.deck.updateCheck();
  if (!r.ok) { toast(r.error, true); return; }
  if (!r.has) { pendingUpd = null; updState = 'ok'; refreshUpdateUI(); toast('Você já está na versão mais nova (' + r.current + ')'); return; }
  offerUpdate(r);
});

let offeringUpdate = false;
let pendingUpd = null;
let autoOffered = '';
let updInstalled = '';
// Versão na barra: vermelha = tem atualização, verde = em dia
function refreshUpdateUI() {
  const v = $('#btn-version');
  v.classList.toggle('upd', !!pendingUpd);
  v.classList.toggle('ok', !pendingUpd && updState === 'ok');
  if (pendingUpd) v.title = `Versão ${pendingUpd.latest} disponível (você tem a ${pendingUpd.current}). Clique para atualizar`;
  else if (updInstalled) v.title = `Versão ${updInstalled} instalada: reinicie o programa para usar`;
  else if (updState === 'ok') v.title = 'Você está na versão mais nova. Clique para ver as novidades';
  else v.title = 'Ver as novidades de cada versão';
  $('#btn-update').classList.toggle('hidden', !pendingUpd);
  const msg = pendingUpd ? `Versão ${pendingUpd.latest} disponível (você tem a ${pendingUpd.current}).`
    : updInstalled ? `Versão ${updInstalled} instalada. Reinicie o programa para usar.`
    : updState === 'ok' ? 'Você está na versão mais nova.' : '';
  $('#chg-status').textContent = msg;
  $('#chg-status').style.color = pendingUpd ? '#f04438' : updState === 'ok' ? '#27a64a' : '';
  $('#chg-update').classList.toggle('hidden', !pendingUpd);
  $('#chg-check').classList.toggle('hidden', !!pendingUpd);
  if (pendingUpd) $('#chg-update').textContent = `⬆ Atualizar para ${pendingUpd.latest}`;
  $('#s-upd-box').classList.toggle('hidden', !pendingUpd);
  if (pendingUpd) { $('#s-upd-msg').textContent = msg; $('#s-upd-now').textContent = `⬆ Atualizar para ${pendingUpd.latest}`; }
}
let updState = '';
function showUpdateButton(r) {
  pendingUpd = r;
  const b = $('#btn-update');
  b.title = `Versão ${r.latest} disponível (você tem a ${r.current}): clique para atualizar`;
  refreshUpdateUI();
}
window.deck.onUpdateStatus((s) => {
  if (s.has) return; // a própria versão nova chega por update-available
  pendingUpd = null; updState = 'ok'; refreshUpdateUI();
});
$('#chg-update').addEventListener('click', () => { if (pendingUpd) offerUpdate(pendingUpd); });
$('#s-upd-now').addEventListener('click', (e) => { e.preventDefault(); if (pendingUpd) offerUpdate(pendingUpd); });
$('#chg-check').addEventListener('click', async () => {
  $('#chg-status').textContent = 'Procurando...'; $('#chg-status').style.color = '';
  const r = await window.deck.updateCheck();
  if (!r.ok) { $('#chg-status').textContent = r.error; $('#chg-status').style.color = '#f04438'; return; }
  if (!r.has) { pendingUpd = null; updState = 'ok'; refreshUpdateUI(); return; }
  offerUpdate(r);
});
$('#btn-update').addEventListener('click', () => { if (pendingUpd) offerUpdate(pendingUpd); });

async function offerUpdate(r) {
  if (offeringUpdate) return;
  offeringUpdate = true;
  try { await offerUpdateNow(r); } finally { offeringUpdate = false; }
}

async function offerUpdateNow(r) {
  showUpdateButton(r);
  if (!(await confirmBox(`Nova versão ${r.latest} disponível (você tem a ${r.current}).${r.notes ? '\n\n' + r.notes : ''}\n\nBaixar e instalar agora?`))) return;
  toast('Baixando atualização...');
  const res = await window.deck.updateInstall(r.url);
  if (!res.ok) { toast(res.error, true); return; }
  pendingUpd = null; updInstalled = res.version; updState = 'ok'; refreshUpdateUI();
  if (await confirmBox(`Versão ${res.version} instalada. Reiniciar o programa agora?`)) window.deck.restart();
}
// Aviso automático: o botão verde fica na barra; a pergunta aparece uma vez por versão
window.deck.onUpdateAvailable((r) => {
  showUpdateButton(r);
  if (DETACHED || autoOffered === r.latest) return;
  autoOffered = r.latest;
  if (document.visibilityState === 'visible') offerUpdate(r);
});
window.deck.onUpdateOffer((r) => { if (!DETACHED) offerUpdate(r); });
if (window.deck.updatePending) window.deck.updatePending().then(r => { if (r && r.has && !DETACHED) showUpdateButton(r); });
window.deck.onGoScene((i) => { if (!DETACHED) goScene(i); });
window.deck.onToast((m) => toast(m, true));
window.deck.onKeyPressed((d) => {
  if (d.scene === cfg.currentScene) {
    const el = grid.querySelector(`[data-id="${d.id}"]`);
    if (el) { const c = d.ok ? 'flash-ok' : 'flash-err'; el.classList.add(c); setTimeout(() => el.classList.remove(c), 450); }
  }
  if (!d.ok && d.error) toast(d.error, true);
});

function openSettings() {
  $('#s-mode').value = cfg.layoutMode || 'auto';
  $('#s-keysize').value = cfg.keySize;
  $('#s-maxopen').checked = cfg.openMaximized !== false;
  $('#s-startmax').checked = cfg.startMaximized !== false;
  $('#s-gpu').checked = !!cfg.useGpu;
  pendingTheme = cfg.theme || 'escuro';
  pendingCustom = Object.assign({}, themeColors());
  buildThemes();
  $('#s-rows').value = cfg.layoutMode === 'fixed' ? cfg.rows : cur.rows;
  $('#s-cols').value = cfg.layoutMode === 'fixed' ? cfg.cols : cur.cols;
  $('#s-scenes').value = cfg.sceneCount;
  $('#s-top').checked = !!cfg.alwaysOnTop;
  $('#s-tray').checked = cfg.closeToTray !== false;
  $('#s-login').checked = !!cfg.startWithWindows;
  $('#s-opacity').value = Math.round((cfg.opacity || 1) * 100);
  $('#s-labels').checked = cfg.showLabels !== false;
  $('#s-labelsize').value = cfg.labelSize;
  $('#s-gap').value = cfg.gap;
  pendingHotkey = cfg.hotkey || '';
  $('#s-hotkey').value = prettyAccel(pendingHotkey);
  buildSceneNames(true);
  $('#s-auto').checked = cfg.autoScene !== false;
  $('#s-scauto').checked = cfg.shortcutsAuto !== false;
  $('#s-autoprog').checked = cfg.autoProgramScenes !== false;
  $('#s-ignored').value = cfg.ignoredApps == null ? DEFAULT_IGNORED : cfg.ignoredApps;
  $('#s-progbottom').checked = cfg.progTabsBottom !== false;
  $('#s-fit').checked = cfg.fitKeys !== false;
  $('#s-onlyopen').checked = cfg.onlyOpenScenes !== false;
  $('#s-multiwin').checked = !!cfg.multiWindow;
  $('#s-tile').checked = !!cfg.tileOn;
  renderWinList();
  $('#s-nofocus').checked = cfg.noFocus !== false;
  buildFallback();
  $('#s-remote').checked = !!(cfg.remote && cfg.remote.enabled);
  $('#s-rscreen').checked = !!(cfg.remote && cfg.remote.screen);
  $('#s-port').value = (cfg.remote && cfg.remote.port) || 5225;
  refreshRemote();
  refreshBackups();
  refreshBkFolder();
  $('#s-upd-url').value = cfg.updateUrl || '';
  $('#s-upd-auto').checked = cfg.updateAuto !== false;
  window.deck.version().then(v => { $('#s-version').textContent = 'Versão instalada: ' + v + ' • clique para ver as novidades'; });
  window.deck.lastApp().then(a => { $('#s-lastapp').textContent = a ? 'Último programa em uso: ' + a : 'Nenhum programa detectado ainda (só funciona no Windows).'; });
  updateSettingsLabels();
  window.deck.info().then(i => { $('#s-info').textContent = 'Versão ' + i.version + ' • Configuração salva em: ' + i.configPath; });
  let lastCat = 'teclas';
  try { lastCat = localStorage.getItem('sdlp-settings-cat') || 'teclas'; } catch (e) {}
  showSettingsCat(lastCat);
  $('#settings-modal').classList.remove('hidden');
}

// Categorias das configurações
function showSettingsCat(cat) {
  if (!document.querySelector(`#s-pages section[data-cat="${cat}"]`)) cat = 'teclas';
  document.querySelectorAll('#s-nav button').forEach(b => b.classList.toggle('sel', b.dataset.cat === cat));
  document.querySelectorAll('#s-pages section').forEach(sec => sec.classList.toggle('hidden', sec.dataset.cat !== cat));
  $('#s-pages').scrollTop = 0;
  try { localStorage.setItem('sdlp-settings-cat', cat); } catch (e) {}
}
document.querySelectorAll('#s-nav button').forEach(b => b.addEventListener('click', () => showSettingsCat(b.dataset.cat)));

function readSceneRows() {
  return Array.from($('#s-scene-names').querySelectorAll('.scene-row')).map(r => ({
    name: r.querySelector('.sn').value.trim(),
    apps: r.querySelector('.sa').value.trim()
  }));
}

function buildSceneNames(fresh) {
  const n = Math.max(1, Math.min(50, parseInt($('#s-scenes').value, 10) || 1));
  const box = $('#s-scene-names');
  const current = fresh ? [] : readSceneRows();
  box.innerHTML = '';
  for (let i = 0; i < n; i++) {
    const sc = cfg.scenes[i] || {};
    const row = document.createElement('div');
    row.className = 'scene-row';
    const num = document.createElement('span');
    num.className = 'num'; num.textContent = (i + 1);
    const a = document.createElement('input');
    a.type = 'text'; a.maxLength = 30; a.className = 'sn';
    a.value = current[i] ? current[i].name : (sc.name || 'Cena ' + (i + 1));
    const b = document.createElement('input');
    b.type = 'text'; b.className = 'sa';
    b.placeholder = 'Programa(s) que abrem esta cena. Ex.: CorelDRW';
    b.value = current[i] ? current[i].apps : (sc.apps || '');
    const use = document.createElement('button');
    use.className = 'btn small'; use.textContent = '+ ativo';
    use.title = 'Adicionar o último programa que estava em uso';
    use.onclick = async () => {
      const app = await window.deck.lastApp();
      if (!app) { toast('Abra/clique no programa antes, depois volte aqui', true); return; }
      const list = b.value.split(',').map(x => x.trim()).filter(Boolean);
      if (!list.some(x => x.toLowerCase() === app.toLowerCase())) list.push(app);
      b.value = list.join(', ');
    };
    row.append(num, a, b, use);
    box.appendChild(row);
  }
}

function updateSettingsLabels() {
  const auto = $('#s-mode').value === 'auto';
  document.querySelectorAll('.fixed-only').forEach(x => x.classList.toggle('hidden', auto));
  $('#s-size-row').classList.toggle('hidden', !auto);
  $('#s-keysize-v').textContent = $('#s-keysize').value + 'px';
  let r = parseInt($('#s-rows').value, 10) || 1, c = parseInt($('#s-cols').value, 10) || 1;
  if (auto) {
    const saved = cfg.keySize; cfg.keySize = parseInt($('#s-keysize').value, 10);
    const savedMode = cfg.layoutMode; cfg.layoutMode = 'auto';
    const g = computeGrid(); r = g.rows; c = g.cols;
    cfg.keySize = saved; cfg.layoutMode = savedMode;
  }
  const s = parseInt($('#s-scenes').value, 10) || 1;
  $('#s-total').textContent = `${r} × ${c} = ${r * c} teclas por cena • ${s} cena(s) • ${r * c * s} teclas no total`;
  $('#s-opacity-v').textContent = $('#s-opacity').value + '%';
  $('#s-labelsize-v').textContent = $('#s-labelsize').value + 'px';
  $('#s-gap-v').textContent = $('#s-gap').value + 'px';
}

['#s-rows', '#s-cols', '#s-opacity', '#s-labelsize', '#s-gap', '#s-keysize'].forEach(s => $(s).addEventListener('input', updateSettingsLabels));
$('#s-scenes').addEventListener('input', () => { buildSceneNames(); updateSettingsLabels(); });
$('#s-mode').addEventListener('change', updateSettingsLabels);

function buildFallback() {
  const sel = $('#s-fallback');
  sel.innerHTML = '<option value="-1">Ficar na cena atual</option>';
  cfg.scenes.forEach((sc, i) => {
    const o = document.createElement('option');
    o.value = i; o.textContent = 'Voltar para: ' + sc.name;
    sel.appendChild(o);
  });
  sel.value = String(cfg.autoSceneFallback ?? -1);
}

// ---------- Troca de cena automática pelo programa em uso ----------
function sceneForApp(name) {
  const n = String(name || '').toLowerCase().replace(/\.exe$/, '');
  return cfg.scenes.findIndex(sc => String(sc.apps || '').split(',')
    .map(x => x.trim().toLowerCase().replace(/\.exe$/, '')).filter(Boolean)
    .some(a => a === n || (a.length >= 4 && n.includes(a))));
}
// cena escolhida à mão: fica até você usar um programa que tem cena própria
let manualPick = null;
window.deck.onForegroundApp((name) => {
  if (!cfg || DETACHED) return;
  if (manualPick && manualPick.scene !== cfg.currentScene) manualPick = null;
  if (manualPick) {
    if (Date.now() - manualPick.at < 3000) return; // o clique na aba mexe no foco: ignora
    const j = sceneForApp(name);
    // área de trabalho, barra de tarefas, Explorador ou programa sem cena não tiram da cena escolhida
    if (j < 0 || cfg.scenes[j].windows || j === cfg.currentScene) return;
    manualPick = null;
  }
  if (document.querySelector('.modal:not(.hidden)') || dragFrom) return;
  // Programa novo: espera um pouco (evita janelas que só piscam) e cria a cena dele
  clearTimeout(autoTimer);
  if (cfg.autoProgramScenes !== false && cfg.autoScene !== false && sceneForApp(name) < 0 && !SYS_PROCS.test(name) && !isIgnoredApp(name)) {
    autoTimer = setTimeout(async () => {
      const still = await window.deck.lastApp();
      if (norm(still) !== norm(name)) return;
      const i = autoSceneFor(name);
      if (i >= 0 && !notesRef && !document.querySelector('.modal:not(.hidden)')) { if (isScOpen() && scAutoOpened) closeShortcuts(); goScene(i); }
    }, 1200);
    return;
  }
  // Tela de atalhos: acompanha o programa em uso
  const hasScene = sceneForApp(name) >= 0;
  if (isScOpen() && !scAutoOpened) { scApp = name; renderShortcuts(); refreshWindows(); }
  else if (cfg.shortcutsAuto !== false && libFor(name) && !(hasScene && cfg.autoScene !== false)) {
    if (norm(scApp) !== norm(name) || !isScOpen()) openShortcuts(name, true);
    return;
  } else if (scAutoOpened) closeShortcuts();
  if (cfg.autoScene === false) return;
  let i = sceneForApp(name);
  if (i < 0) i = cfg.autoSceneFallback ?? -1;
  if (i >= 0 && i < cfg.scenes.length && i !== cfg.currentScene) goScene(i);
});

// Painel não rouba o foco; quando uma janela de edição abre, ele passa a aceitar digitação
let lastNeed = null;
function updateNeedInput() {
  const need = !!document.querySelector('.modal:not(.hidden)') || !!document.querySelector('[contenteditable="true"]');
  if (need !== lastNeed) { lastNeed = need; window.deck.needInput(need); }
}
new MutationObserver(updateNeedInput).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['class', 'contenteditable'] });

let pendingTheme = 'escuro';
let pendingCustom = {};
function buildThemes() {
  const box = $('#s-themes');
  box.innerHTML = '';
  const entries = Object.entries(THEMES).concat([['custom', Object.assign({}, cfg.customTheme || THEMES.escuro, { name: 'Personalizado' })]]);
  entries.forEach(([id, t]) => {
    const b = document.createElement('button');
    b.className = 'theme-card' + (id === pendingTheme ? ' sel' : '');
    b.style.background = t.panel; b.style.color = t.text;
    b.innerHTML = `<div class="mini" style="background:${t.bg}"><i style="background:${t.key}"></i><i style="background:${t.accent}"></i><i style="background:${t.key}"></i></div>`;
    b.appendChild(document.createTextNode(t.name));
    b.onclick = () => {
      pendingTheme = id;
      pendingCustom = Object.assign({}, id === 'custom' ? (cfg.customTheme || THEMES.escuro) : THEMES[id]);
      delete pendingCustom.name;
      applyTheme(pendingCustom);
      buildThemes();
    };
    box.appendChild(b);
  });
  const cc = $('#s-custom');
  cc.innerHTML = '';
  THEME_VARS.forEach(([k, label]) => {
    const l = document.createElement('label');
    const inp = document.createElement('input');
    inp.type = 'color'; inp.value = pendingCustom[k];
    inp.oninput = () => {
      pendingCustom[k] = inp.value;
      pendingTheme = 'custom';
      applyTheme(pendingCustom);
      box.querySelectorAll('.theme-card').forEach((c, i, all) => c.classList.toggle('sel', i === all.length - 1));
    };
    l.appendChild(inp);
    l.appendChild(document.createTextNode(label));
    cc.appendChild(l);
  });
}
// Cancelar volta ao tema salvo
document.querySelectorAll('#settings-modal [data-close]').forEach(b => b.addEventListener('click', () => applyTheme()));

function prettyAccel(a) { return a ? a.replace(/Control/g, 'Ctrl').replace(/Super/g, 'Win').replace(/\+/g, ' + ') : ''; }

$('#s-hotkey').addEventListener('keydown', (e) => {
  e.preventDefault();
  if (['Control', 'Shift', 'Alt', 'Meta'].includes(e.key)) return;
  if (e.key === 'Escape' || e.key === 'Backspace') { pendingHotkey = ''; $('#s-hotkey').value = ''; return; }
  const mods = [];
  if (e.ctrlKey) mods.push('Control');
  if (e.altKey) mods.push('Alt');
  if (e.shiftKey) mods.push('Shift');
  if (e.metaKey) mods.push('Super');
  if (!mods.length) { toast('Use junto com Ctrl, Alt ou Shift', true); return; }
  let k = e.code;
  if (/^Key[A-Z]$/.test(k)) k = k.slice(3);
  else if (/^Digit\d$/.test(k)) k = k.slice(5);
  else if (/^F\d{1,2}$/.test(k)) { /* F1..F24 */ }
  else if (/^Numpad\d$/.test(k)) k = 'num' + k.slice(6);
  else k = ({ Space: 'Space', Enter: 'Enter', NumpadEnter: 'Enter', Tab: 'Tab', Home: 'Home', End: 'End', PageUp: 'PageUp', PageDown: 'PageDown',
    Insert: 'Insert', Delete: 'Delete', ArrowUp: 'Up', ArrowDown: 'Down', ArrowLeft: 'Left', ArrowRight: 'Right' })[k];
  if (!k) return;
  pendingHotkey = mods.concat(k).join('+');
  $('#s-hotkey').value = prettyAccel(pendingHotkey);
});
$('#s-hotkey-clear').addEventListener('click', () => { pendingHotkey = ''; $('#s-hotkey').value = ''; });

function countKeys(s) { return s && s.keys ? Object.keys(s.keys).length : 0; }

$('#s-save').addEventListener('click', async () => {
  const rows = Math.max(1, Math.min(12, parseInt($('#s-rows').value, 10) || 1));
  const cols = Math.max(1, Math.min(16, parseInt($('#s-cols').value, 10) || 1));
  const n = Math.max(1, Math.min(50, parseInt($('#s-scenes').value, 10) || 1));
  if (n < cfg.scenes.length) {
    const lost = cfg.scenes.slice(n).reduce((a, s) => a + countKeys(s), 0);
    if (lost > 0 && !(await confirmBox(`Ao reduzir para ${n} cena(s), ${lost} tecla(s) configurada(s) nas cenas removidas serão apagadas. Continuar?`))) return;
  }
  const rowsData = readSceneRows();
  cfg.rows = rows;
  cfg.cols = cols;
  cfg.sceneCount = n;
  while (cfg.scenes.length < n) cfg.scenes.push({ name: 'Cena ' + (cfg.scenes.length + 1), keys: {} });
  cfg.scenes.length = n;
  cfg.scenes.forEach((s, i) => {
    if (!rowsData[i]) return;
    if (rowsData[i].name) s.name = rowsData[i].name;
    s.apps = rowsData[i].apps;
  });
  cfg.autoScene = $('#s-auto').checked;
  cfg.shortcutsAuto = $('#s-scauto').checked;
  cfg.autoProgramScenes = $('#s-autoprog').checked;
  cfg.ignoredApps = $('#s-ignored').value.trim();
  cfg.progTabsBottom = $('#s-progbottom').checked;
  cfg.fitKeys = $('#s-fit').checked;
  cfg.onlyOpenScenes = $('#s-onlyopen').checked;
  cfg.multiWindow = $('#s-multiwin').checked;
  cfg.tileOn = $('#s-tile').checked;
  const wantWins = [...document.querySelectorAll('#s-winlist input:checked')].map(x => parseInt(x.value, 10));
  cfg.noFocus = $('#s-nofocus').checked;
  cfg.autoSceneFallback = parseInt($('#s-fallback').value, 10);
  if (cfg.currentScene >= n) cfg.currentScene = 0;
  const removedIgn = cleanIgnoredScenes();
  if (removedIgn) setTimeout(() => toast(removedIgn + ' cena(s) de programa ignorado apagada(s)'), 300);
  cfg.alwaysOnTop = $('#s-top').checked;
  cfg.closeToTray = $('#s-tray').checked;
  cfg.startWithWindows = $('#s-login').checked;
  cfg.opacity = parseInt($('#s-opacity').value, 10) / 100;
  cfg.showLabels = $('#s-labels').checked;
  cfg.labelSize = parseInt($('#s-labelsize').value, 10);
  cfg.gap = parseInt($('#s-gap').value, 10);
  cfg.hotkey = pendingHotkey;
  cfg.remote = Object.assign({}, cfg.remote, { enabled: $('#s-remote').checked, screen: $('#s-rscreen').checked, adb: $('#s-adb').checked, port: Math.max(1024, Math.min(65535, parseInt($('#s-port').value, 10) || 5225)) });
  cfg.updateUrl = $('#s-upd-url').value.trim();
  cfg.updateAuto = $('#s-upd-auto').checked;
  cfg.layoutMode = $('#s-mode').value;
  cfg.keySize = parseInt($('#s-keysize').value, 10);
  cfg.openMaximized = $('#s-maxopen').checked;
  cfg.startMaximized = $('#s-startmax').checked;
  if (!!cfg.useGpu !== $('#s-gpu').checked) setTimeout(() => toast('Placa de vídeo: vale quando o programa abrir de novo'), 400);
  cfg.useGpu = $('#s-gpu').checked;
  cfg.theme = pendingTheme;
  if (pendingTheme === 'custom') { cfg.customTheme = Object.assign({}, pendingCustom); delete cfg.customTheme.name; }
  applyTheme();
  const r = await save();
  if (cfg.multiWindow) {
    for (let i = 0; i < cfg.scenes.length; i++) {
      const id = cfg.scenes[i].id, want = wantWins.includes(i), open = openWins.includes(id);
      if (want && !open) await window.deck.sceneWinOpen(id);
      if (!want && open) window.deck.sceneWinClose(id);
    }
  }
  closeModal($('#settings-modal'));
  renderAll();
  if (!r.hotkeyOk) toast('O atalho ' + prettyAccel(cfg.hotkey) + ' já está em uso por outro programa', true);
  else toast('Configurações salvas');
});

$('#s-export').addEventListener('click', async () => { if (await window.deck.exportConfig()) toast('Configuração exportada'); });
$('#s-import').addEventListener('click', async () => {
  const c = await window.deck.importConfig();
  if (c) { cfg = c; if (!cfg.layoutMode) cfg.layoutMode = 'fixed'; if (!cfg.keySize) cfg.keySize = 90; if (migrateKeys()) save(); applyTheme(); closeModal($('#settings-modal')); renderAll(); toast('Configuração importada'); }
});
$('#s-folder').addEventListener('click', () => window.deck.openConfigFolder());
async function refreshBackups() {
  const list = await window.deck.listBackups();
  const sel = $('#s-bk');
  sel.innerHTML = '';
  if (!list.length) { sel.innerHTML = '<option value="">Nenhuma cópia ainda</option>'; return; }
  list.forEach(b => {
    const o = document.createElement('option');
    o.value = b.file;
    const d = new Date(b.time);
    const why = /antes-de-atualizar/.test(b.file) ? ' (antes de atualizar)' : /antes-de-apagar/.test(b.file) ? ' (antes de apagar teclas)' : /antes-de-restaurar/.test(b.file) ? ' (antes de restaurar)' : /antes-de-importar/.test(b.file) ? ' (antes de importar)' : '';
    o.textContent = d.toLocaleDateString('pt-BR') + ' ' + d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) + ' · ' + (b.keys >= 0 ? b.keys + ' teclas' : 'com erro') + why;
    sel.appendChild(o);
  });
}
async function refreshBkFolder() {
  const st = await window.deck.bkFolderState();
  $('#s-bkdir').value = st.dir || '';
  ['#s-bkdir-now', '#s-bkdir-open', '#s-bkdir-clear'].forEach(s => $(s).disabled = !st.dir);
  const info = $('#s-bkdir-info');
  if (!st.dir) info.textContent = 'Escolha uma pasta: a cada mudança o programa salva a configuração nela (StreamDeck-LP-config.json) e guarda uma cópia por dia, das últimas 30.';
  else if (st.error) info.textContent = '⚠️ Último backup falhou: ' + st.error;
  else info.textContent = st.at ? 'Último backup na pasta: ' + new Date(st.at).toLocaleString('pt-BR') + '. Salva sozinho a cada mudança.' : 'Salva sozinho a cada mudança.';
}
$('#s-bkdir-pick').addEventListener('click', async (e) => {
  e.preventDefault();
  const r = await window.deck.bkFolderPick();
  if (!r) return;
  if (r.dir) cfg.backupDir = r.dir;
  toast(r.ok ? 'Backup feito em ' + r.dir : 'Não deu para salvar: ' + r.error, !r.ok);
  refreshBkFolder();
});
$('#s-bkdir-now').addEventListener('click', async (e) => { e.preventDefault(); const r = await window.deck.bkFolderNow(); toast(r.ok ? 'Backup feito' : 'Não deu para salvar: ' + r.error, !r.ok); refreshBkFolder(); });
$('#s-bkdir-open').addEventListener('click', (e) => { e.preventDefault(); window.deck.bkFolderOpen(); });
$('#s-bkdir-clear').addEventListener('click', async (e) => { e.preventDefault(); await window.deck.bkFolderClear(); delete cfg.backupDir; refreshBkFolder(); toast('Backup na pasta desligado'); });
$('#s-bk-folder').addEventListener('click', (e) => { e.preventDefault(); window.deck.openBackups(); });
$('#s-bk-restore').addEventListener('click', async (e) => {
  e.preventDefault();
  const f = $('#s-bk').value;
  if (!f) return;
  const label = $('#s-bk').selectedOptions[0].textContent;
  if (!(await confirmBox('Voltar a configuração para a cópia de ' + label + '? A configuração de agora também fica guardada como cópia.'))) return;
  const c = await window.deck.restoreBackup(f);
  if (!c) { toast('Não deu para restaurar essa cópia', true); return; }
  cfg = c; if (!cfg.layoutMode) cfg.layoutMode = 'fixed'; if (!cfg.keySize) cfg.keySize = 90; if (migrateKeys()) save();
  applyTheme(); closeModal($('#settings-modal')); renderAll(); toast('Configuração restaurada');
});
if (!DETACHED && window.deck.configRecovered) setTimeout(async () => { const m = await window.deck.configRecovered(); if (m) toast(m); }, 1500);
$('#s-quit').addEventListener('click', () => window.deck.quit());

// ---------- Ajuda ----------
let helpIdx = 0;
function openHelp(id) {
  const i = HELP.findIndex(h => h.id === id);
  helpIdx = i >= 0 ? i : 0;
  const nav = $('#help-nav');
  nav.innerHTML = '';
  HELP.forEach((h, n) => {
    const b = document.createElement('button');
    b.innerHTML = `<span class="hi">${h.icon}</span><span></span>`;
    b.lastChild.textContent = h.title;
    b.onclick = () => showHelp(n);
    nav.appendChild(b);
  });
  $('#help-modal').classList.remove('hidden');
  showHelp(helpIdx);
}
function showHelp(n) {
  helpIdx = Math.max(0, Math.min(HELP.length - 1, n));
  const h = HELP[helpIdx];
  $('#help-content').innerHTML = `<h3>${h.icon} ${h.title}</h3>` + h.html;
  $('#help-content').scrollTop = 0;
  $('#help-nav').querySelectorAll('button').forEach((b, i) => b.classList.toggle('sel', i === helpIdx));
  const cur = $('#help-nav').children[helpIdx];
  if (cur) cur.scrollIntoView({ block: 'nearest' });
  $('#help-prev').disabled = helpIdx === 0;
  $('#help-next').textContent = helpIdx === HELP.length - 1 ? 'Fechar' : 'Próximo →';
}
$('#help-prev').onclick = () => showHelp(helpIdx - 1);
$('#help-next').onclick = () => { if (helpIdx === HELP.length - 1) closeModal($('#help-modal')); else showHelp(helpIdx + 1); };
$('#btn-help').onclick = () => openHelp('inicio');
$('#k-help').addEventListener('click', (e) => { e.preventDefault(); openHelp(HELP_FOR_TYPE[$('#k-type').value]); });
document.querySelectorAll('[data-help]').forEach(a => a.addEventListener('click', (e) => { e.preventDefault(); openHelp(a.dataset.help); }));

// ---------- Versão e novidades ----------
let appVersion = '';
window.deck.version().then(v => {
  appVersion = v;
  $('#btn-version').textContent = 'v' + v;
});
function openChanges() {
  const body = $('#changes-body');
  body.innerHTML = '';
  CHANGELOG.forEach(r => {
    const d = document.createElement('div');
    d.className = 'rel';
    const h = document.createElement('h3');
    h.textContent = 'Versão ' + r.v + ' ';
    const sm = document.createElement('small'); sm.textContent = r.d; h.appendChild(sm);
    if (r.v === appVersion) { const n = document.createElement('span'); n.className = 'now'; n.textContent = 'instalada'; h.appendChild(n); }
    const ul = document.createElement('ul');
    r.items.forEach(t => { const li = document.createElement('li'); li.textContent = t; ul.appendChild(li); });
    d.append(h, ul);
    body.appendChild(d);
  });
  refreshUpdateUI();
  $('#changes-modal').classList.remove('hidden');
}
$('#btn-version').onclick = openChanges;
$('#s-version').addEventListener('click', openChanges);

// ---------- Atalhos do programa aberto ----------
let scApp = '';            // processo mostrado (ex.: CorelDRW)
let scAutoOpened = false;  // abriu sozinho pela troca de programa
let scWindows = [];
let scTimer = null;
const norm = (t) => String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const KEYNAME = { Super: 'Win', Control: 'Ctrl', Period: '.', Comma: ',', Plus: '+', Minus: '-', Space: 'Espaço', Delete: 'Del', PageUp: 'PgUp', PageDown: 'PgDn',
  Left: '←', Right: '→', Up: '↑', Down: '↓', Enter: 'Enter', Semicolon: ';', Quote: "'" };
const showAccel = (a) => String(a || '').split('+').map(k => KEYNAME[k] || k).join(' + ').replace('+ + +', '+ +');

function libFor(name) {
  const n = norm(name);
  if (!n) return null;
  return SHORTCUTS.find(l => l.match.some(m => n === m || n.includes(m))) || null;
}
function appKey(name) { const l = libFor(name); return l ? l.id : norm(name); }

function isScOpen() { return !$('#sc-view').classList.contains('hidden'); }

async function openShortcuts(name, auto) {
  if (!name) name = await window.deck.lastApp();
  scApp = name || '';
  scAutoOpened = !!auto;
  $('#sc-view').classList.remove('hidden');
  document.body.classList.add('sc-open');
  $('#btn-shortcuts').classList.add('on');
  if (!auto) $('#sc-search').value = '';
  renderShortcuts();
  refreshWindows();
  clearInterval(scTimer);
  scTimer = setInterval(() => { if (isScOpen() && document.visibilityState === 'visible') refreshWindows(); }, 5000);
}
function closeShortcuts() {
  $('#sc-view').classList.add('hidden');
  document.body.classList.remove('sc-open');
  $('#btn-shortcuts').classList.remove('on');
  $('#sc-form').classList.add('hidden');
  scAutoOpened = false;
  clearInterval(scTimer);
}

async function refreshWindows() {
  scWindows = await window.deck.openWindows();
  const box = $('#sc-apps');
  box.innerHTML = '';
  const seen = new Set();
  scWindows.forEach(w => {
    if (seen.has(w.hwnd)) return; seen.add(w.hwnd);
    const b = document.createElement('button');
    b.className = 'sc-app' + (norm(w.name) === norm(scApp) ? ' sel' : '');
    b.title = w.title + (libFor(w.name) ? '\n(tem atalhos prontos)' : '');
    if (w.icon) { const i = document.createElement('img'); i.src = w.icon; b.appendChild(i); }
    const sp = document.createElement('span');
    const lib = libFor(w.name);
    sp.textContent = lib ? lib.name : (w.title.split(' - ').pop() || w.name);
    b.appendChild(sp);
    b.onclick = () => { window.deck.activateWindow(w.hwnd); scApp = w.name; renderShortcuts(); refreshWindows(); };
    box.appendChild(b);
  });
}

function scGroups() {
  const lib = libFor(scApp);
  const groups = lib ? lib.groups.map(g => ({ name: g.name, items: g.items.map(i => ({ name: i[0], key: i[1] })) })) : [];
  const custom = ((cfg.customShortcuts || {})[appKey(scApp)] || []).map((i, idx) => ({ name: i[0], key: i[1], custom: idx }));
  if (custom.length) groups.unshift({ name: 'Meus atalhos', items: custom });
  groups.push({ name: SHORTCUTS_GENERIC.name, items: SHORTCUTS_GENERIC.items.map(i => ({ name: i[0], key: i[1] })) });
  return { lib, groups };
}

function hl(text, q) {
  const span = document.createElement('span');
  if (!q) { span.textContent = text; return span; }
  const i = norm(text).indexOf(q);
  if (i < 0) { span.textContent = text; return span; }
  span.append(text.slice(0, i));
  const m = document.createElement('mark'); m.textContent = text.slice(i, i + q.length); span.append(m);
  span.append(text.slice(i + q.length));
  return span;
}

function renderShortcuts() {
  const { lib, groups } = scGroups();
  const q = norm($('#sc-search').value.trim());
  const title = $('#sc-title');
  title.innerHTML = '';
  title.append(lib ? 'Atalhos do ' + lib.name + ' ' : (scApp ? scApp + ' ' : 'Nenhum programa detectado '));
  const sm = document.createElement('small');
  sm.textContent = lib ? '• clique para usar • botão direito vira tecla' : '• sem lista pronta: use "+ Meu atalho" para criar a sua';
  title.appendChild(sm);
  const list = $('#sc-list');
  list.innerHTML = '';
  let count = 0;
  groups.forEach(g => {
    const items = g.items.filter(it => !q || norm(it.name).includes(q) || norm(g.name).includes(q) || norm(showAccel(it.key)).includes(q));
    if (!items.length) return;
    const h = document.createElement('div'); h.className = 'sc-group'; h.textContent = g.name; list.appendChild(h);
    const box = document.createElement('div'); box.className = 'sc-items';
    items.forEach(it => {
      count++;
      const b = document.createElement('button');
      b.className = 'sc-item';
      const icu = scIconUrl(it.name, getComputedStyle(document.documentElement).getPropertyValue('--keytext').trim() || '#ffffff');
      const row = document.createElement('span'); row.className = 'sc-row';
      if (icu) { const im = document.createElement('img'); im.src = icu; im.className = 'sc-chip-ic'; row.appendChild(im); }
      row.appendChild(hl(it.name, q));
      b.appendChild(row);
      const k = document.createElement('kbd'); k.textContent = showAccel(it.key); b.appendChild(k);
      b.title = 'Clique: aperta ' + showAccel(it.key) + ' no programa\nBotão direito: criar uma tecla com este atalho';
      b.onclick = async () => {
        const r = await window.deck.run({ type: 'hotkey', target: it.key });
        b.classList.add(r.ok ? 'ok' : 'err'); setTimeout(() => b.classList.remove('ok', 'err'), 400);
        if (!r.ok) toast(r.error, true);
      };
      b.oncontextmenu = (e) => { e.preventDefault(); shortcutToKey(it); };
      if (it.custom !== undefined) {
        const d = document.createElement('span'); d.className = 'del'; d.textContent = '✕'; d.title = 'Remover este atalho';
        d.onclick = async (e) => {
          e.stopPropagation();
          if (!(await confirmBox('Remover o atalho "' + it.name + '"?'))) return;
          cfg.customShortcuts[appKey(scApp)].splice(it.custom, 1); save(); renderShortcuts();
        };
        b.appendChild(d);
      }
      box.appendChild(b);
    });
    list.appendChild(box);
  });
  if (!count) {
    const e = document.createElement('div'); e.className = 'sc-empty';
    e.textContent = 'Nada encontrado para "' + $('#sc-search').value + '". Tente outra palavra ou crie o seu com "+ Meu atalho".';
    list.appendChild(e);
  }
}

function shortcutToKey(it) {
  const keys = scene().keys;
  let slot = null;
  for (let i = 0; !slot; i++) if (!keys[String(i)]) slot = String(i);
  keys[slot] = { type: 'hotkey', target: it.key, label: it.name, iconMode: 'auto', color: '#3949ab' };
  save();
  renderGrid();
  toast('Tecla "' + it.name + '" criada na cena ' + scene().name);
}

// Campo de pesquisa precisa receber digitação (o painel normalmente não pega o foco)
['#sc-search', '#sc-f-name', '#sc-f-key', '#notes-text'].forEach(sel => {
  const inp = $(sel);
  inp.addEventListener('mousedown', () => { window.deck.needInput(true); setTimeout(() => inp.focus(), 60); });
  inp.addEventListener('blur', () => setTimeout(() => {
    if (!['sc-search', 'sc-f-name', 'sc-f-key', 'notes-text'].includes(document.activeElement && document.activeElement.id)) { lastNeed = null; updateNeedInput(); }
  }, 50));
});
$('#sc-search').addEventListener('input', renderShortcuts);
$('#sc-search').addEventListener('keydown', (e) => {
  if (e.key === 'Enter') { const first = $('#sc-list .sc-item'); if (first) first.click(); }
  if (e.key === 'Escape') { if ($('#sc-search').value) { $('#sc-search').value = ''; renderShortcuts(); e.stopPropagation(); } }
});
$('#sc-close').onclick = closeShortcuts;
$('#btn-shortcuts').onclick = () => { if (isScOpen()) closeShortcuts(); else openShortcuts('', false); };
let scFormKey = '';
$('#sc-add').onclick = () => {
  if (!scApp) { toast('Clique primeiro no programa e volte aqui', true); return; }
  $('#sc-form').classList.toggle('hidden');
  $('#sc-f-name').value = ''; $('#sc-f-key').value = ''; scFormKey = '';
};
$('#sc-f-key').addEventListener('keydown', (e) => {
  e.preventDefault(); e.stopPropagation();
  const a = accelFromEvent(e);
  if (a) { scFormKey = a; $('#sc-f-key').value = showAccel(a); }
});
$('#sc-f-cancel').onclick = () => $('#sc-form').classList.add('hidden');
$('#sc-f-save').onclick = () => {
  const name = $('#sc-f-name').value.trim();
  if (!name || !scFormKey) { toast('Preencha o nome e aperte o atalho', true); return; }
  cfg.customShortcuts = cfg.customShortcuts || {};
  const k = appKey(scApp);
  (cfg.customShortcuts[k] = cfg.customShortcuts[k] || []).push([name, scFormKey]);
  save();
  $('#sc-form').classList.add('hidden');
  renderShortcuts();
  toast('Atalho salvo');
};

// ---------- Bloco de notas ----------
let notesRef = null;
let notesTimer = null;
function notesKey() { return notesRef && cfg.scenes[notesRef.scene] && cfg.scenes[notesRef.scene].keys[notesRef.id]; }
function openNotes(sceneIdx, id) {
  if (sceneIdx !== cfg.currentScene) goScene(sceneIdx);
  notesRef = { scene: sceneIdx, id };
  const k = notesKey();
  if (!k) return;
  $('#notes-title').textContent = '📝 ' + (k.label || 'Notas');
  $('#notes-text').value = k.note || '';
  document.documentElement.style.setProperty('--notes', (cfg.notesSize || 14) + 'px');
  $('#notes-status').textContent = k.noteSaved ? 'Salvo em ' + k.noteSaved : '';
  $('#notes-view').classList.remove('hidden');
  document.body.classList.add('notes-open');
  window.deck.needInput(true);
  setTimeout(() => { const t = $('#notes-text'); t.focus(); t.setSelectionRange(t.value.length, t.value.length); }, 80);
}
function saveNotesNow() {
  const k = notesKey();
  if (!k) return;
  k.note = $('#notes-text').value;
  k.noteSaved = new Date().toLocaleString('pt-BR');
  $('#notes-status').textContent = 'Salvo em ' + k.noteSaved;
  save();
}
function closeNotes() {
  clearTimeout(notesTimer);
  if (notesRef) saveNotesNow();
  notesRef = null;
  $('#notes-view').classList.add('hidden');
  document.body.classList.remove('notes-open');
  lastNeed = null; updateNeedInput();
}
$('#notes-text').addEventListener('input', () => {
  $('#notes-status').textContent = 'Salvando...';
  clearTimeout(notesTimer);
  notesTimer = setTimeout(saveNotesNow, 600);
});
$('#notes-close').onclick = closeNotes;
$('#notes-copy').onclick = () => { navigator.clipboard.writeText($('#notes-text').value).then(() => toast('Notas copiadas')); };
const notesSize = (d) => { cfg.notesSize = Math.max(10, Math.min(30, (cfg.notesSize || 14) + d)); document.documentElement.style.setProperty('--notes', cfg.notesSize + 'px'); save(); };
$('#notes-smaller').onclick = () => notesSize(-2);
$('#notes-bigger').onclick = () => notesSize(2);
window.deck.onOpenNotes((d) => { if (d) { if (d.search) runKey(d.id); else openNotes(d.scene, d.id); } });

// ---------- Perfis (conjuntos de cenas) ----------
function ensureProfiles() {
  if (!Array.isArray(cfg.profiles) || !cfg.profiles.length) {
    cfg.profiles = [{ name: 'Principal', scenes: null, currentScene: 0 }];
    cfg.currentProfile = 0;
  }
  if (!(cfg.currentProfile >= 0 && cfg.currentProfile < cfg.profiles.length)) cfg.currentProfile = 0;
  cfg.profiles[cfg.currentProfile].scenes = null; // as cenas do perfil ativo ficam em cfg.scenes
}
function renderProfileChip() {
  ensureProfiles();
  $('#btn-profile').textContent = '👤 ' + cfg.profiles[cfg.currentProfile].name + ' ▾';
}
function switchProfile(i) {
  if (i === cfg.currentProfile || !cfg.profiles[i]) return;
  if (notesRef) closeNotes();
  const cur = cfg.profiles[cfg.currentProfile];
  cur.scenes = cfg.scenes; cur.currentScene = cfg.currentScene;
  const next = cfg.profiles[i];
  cfg.scenes = next.scenes && next.scenes.length ? next.scenes : [{ name: 'Cena 1', keys: {} }];
  cfg.currentScene = Math.min(next.currentScene || 0, cfg.scenes.length - 1);
  cfg.sceneCount = cfg.scenes.length;
  next.scenes = null;
  cfg.currentProfile = i;
  renderAll(); renderProfileChip(); save();
  toast('Perfil: ' + next.name);
}
function promptBox(text, value, maxLen) {
  return new Promise(res => {
    $('#prompt-text').textContent = text;
    const inp = $('#prompt-input');
    inp.maxLength = maxLen || 30;
    inp.value = value || '';
    const m = $('#prompt-modal');
    m.classList.remove('hidden');
    setTimeout(() => { inp.focus(); inp.select(); }, 80);
    const done = (v) => { m.classList.add('hidden'); $('#prompt-yes').onclick = $('#prompt-no').onclick = inp.onkeydown = null; res(v); };
    $('#prompt-yes').onclick = () => done(inp.value.trim() || null);
    $('#prompt-no').onclick = () => done(null);
    inp.onkeydown = (e) => { if (e.key === 'Enter') done(inp.value.trim() || null); if (e.key === 'Escape') { e.stopPropagation(); done(null); } };
  });
}
async function newProfile(copy) {
  const name = await promptBox(copy ? 'Nome do perfil copiado:' : 'Nome do novo perfil (ex.: Trabalho, Pessoal, Jogos):',
    copy ? cfg.profiles[cfg.currentProfile].name + ' (cópia)' : '');
  if (!name) return;
  const p = { name: name.slice(0, 30), scenes: copy ? JSON.parse(JSON.stringify(cfg.scenes)) : [{ name: 'Windows', apps: 'explorer', windows: true, keys: windowsKeys() }], currentScene: 0 };
  cfg.profiles.push(p);
  switchProfile(cfg.profiles.length - 1);
}
function showProfileMenu() {
  ensureProfiles();
  const m = $('#profile-menu');
  m.innerHTML = '';
  const add = (txt, fn, cls) => { const b = document.createElement('button'); b.textContent = txt; if (cls) b.className = cls; b.onclick = () => { m.classList.add('hidden'); fn(); }; m.appendChild(b); };
  cfg.profiles.forEach((p, i) => add((i === cfg.currentProfile ? '✓ ' : '    ') + p.name, () => switchProfile(i), i === cfg.currentProfile ? 'cur' : ''));
  m.appendChild(document.createElement('hr'));
  add('➕ Novo perfil', () => newProfile(false));
  add('⧉ Duplicar este perfil', () => newProfile(true));
  add('✎ Renomear este perfil', async () => {
    const n = await promptBox('Novo nome do perfil:', cfg.profiles[cfg.currentProfile].name);
    if (n) { cfg.profiles[cfg.currentProfile].name = n.slice(0, 30); renderProfileChip(); save(); }
  });
  if (cfg.profiles.length > 1) add('🗑 Apagar este perfil', async () => {
    const p = cfg.profiles[cfg.currentProfile];
    if (!(await confirmBox(`Apagar o perfil "${p.name}" com todas as cenas e teclas dele?`))) return;
    const del = cfg.currentProfile;
    switchProfile(del === 0 ? 1 : 0);
    cfg.profiles.splice(del, 1);
    if (cfg.currentProfile > del) cfg.currentProfile--;
    renderProfileChip(); save();
  }, 'danger');
  m.appendChild(document.createElement('hr'));
  add('❓ Como usar perfis', () => openHelp('perfis'));
  m.classList.remove('hidden');
  const r = $('#btn-profile').getBoundingClientRect();
  m.style.left = Math.min(r.left, innerWidth - m.offsetWidth - 4) + 'px';
  m.style.top = (r.bottom + 4) + 'px';
}
$('#btn-profile').onclick = (e) => { e.stopPropagation(); const m = $('#profile-menu'); if (m.classList.contains('hidden')) showProfileMenu(); else m.classList.add('hidden'); };
document.addEventListener('mousedown', (e) => { if (!e.target.closest('#profile-menu') && !e.target.closest('#btn-profile')) $('#profile-menu').classList.add('hidden'); });

// ---------- Ícones dos atalhos (pelo nome da função) ----------
const scIconCache = new Map();
function scIconName(label) {
  const n = norm(label);
  const r = SC_ICON_RULES.find(([re]) => re.test(n));
  return r ? r[1] : null;
}
function scIconUrl(label, color) {
  if (!iconLib) return null;
  const name = scIconName(label);
  if (!name || !iconLib.lucide[name]) return null;
  color = color || '#ffffff';
  const ck = name + color;
  if (!scIconCache.has(ck)) scIconCache.set(ck, svgUrl(lucideSvg(iconLib.lucide[name][0], color)));
  return scIconCache.get(ck);
}

// ---------- Cena do Windows e cenas automáticas por programa ----------
const SYS_PROCS = /^(searchhost|searchapp|searchui|startmenuexperiencehost|shellexperiencehost|shellhost|lockapp|textinputhost|applicationframehost|pickerhost|openwith|rundll32|dllhost|consent|credentialuihost|lockscreen|widgets|systemsettingsbroker|runtimebroker|streamdeck lp|electron|idle)$/i;
const APP_NAMES = { chrome: 'Chrome', msedge: 'Edge', firefox: 'Firefox', opera: 'Opera', brave: 'Brave', winword: 'Word', excel: 'Excel',
  powerpnt: 'PowerPoint', outlook: 'Outlook', coreldrw: 'CorelDRAW', photoshop: 'Photoshop', illustrator: 'Illustrator', indesign: 'InDesign',
  acrobat: 'Acrobat', acrord32: 'Acrobat Reader', whatsapp: 'WhatsApp', spotify: 'Spotify', code: 'VS Code', notepad: 'Bloco de Notas',
  'notepad++': 'Notepad++', vlc: 'VLC', obs64: 'OBS', discord: 'Discord', telegram: 'Telegram', teams: 'Teams', 'ms-teams': 'Teams',
  zoom: 'Zoom', anydesk: 'AnyDesk', calculatorapp: 'Calculadora', mspaint: 'Paint', taskmgr: 'Gerenciador de Tarefas', systemsettings: 'Configurações' };
function friendlyName(proc) {
  const n = norm(proc);
  if (APP_NAMES[n]) return APP_NAMES[n];
  const lib = libFor(proc);
  if (lib && lib.id !== 'browser') return lib.name;
  return proc.charAt(0).toUpperCase() + proc.slice(1);
}

const WIN_ACTIONS = {
  desktop: 'Mostrar área de trabalho', explorer: 'Explorador de arquivos', downloads: 'Pasta Downloads', documents: 'Pasta Documentos',
  pictures: 'Pasta Imagens', recycle: 'Lixeira', settings: 'Configurações do Windows', taskmgr: 'Gerenciador de tarefas',
  taskview: 'Visão de tarefas (janelas abertas)', run: 'Executar', snip: 'Recorte de tela', clipboard: 'Histórico da área de transferência',
  emoji: 'Painel de emojis', calc: 'Calculadora', notepad: 'Bloco de notas', lock: 'Bloquear o PC',
  tile: 'Organizar janelas (automático liga/desliga)', tileonce: 'Organizar janelas agora (depois livre)',
  newfolder: 'Nova pasta (na janela em uso)', copy: 'Copiar (Ctrl+C)', paste: 'Colar (Ctrl+V)',
  cut: 'Recortar (Ctrl+X)', undo: 'Desfazer (Ctrl+Z)', redo: 'Refazer (Ctrl+Y)', selectall: 'Selecionar tudo (Ctrl+A)', del: 'Excluir (Delete)', rename: 'Renomear (F2)'
};
const WIN_KEYS = [
  ['Área de trabalho', 'winaction', 'desktop', '#1e88e5'], ['Explorador', 'winaction', 'explorer', '#fb8c00'],
  ['Downloads', 'winaction', 'downloads', '#43a047'], ['Documentos', 'winaction', 'documents', '#3949ab'],
  ['Imagens', 'winaction', 'pictures', '#8e24aa'], ['Lixeira', 'winaction', 'recycle', '#546e7a'],
  ['Configurações', 'winaction', 'settings', '#455a64'], ['Gerenciador de tarefas', 'winaction', 'taskmgr', '#00897b'],
  ['Visão de tarefas', 'winaction', 'taskview', '#1e88e5'], ['Executar', 'winaction', 'run', '#6d4c41'],
  ['Recorte de tela', 'winaction', 'snip', '#d81b60'], ['Área de transferência', 'winaction', 'clipboard', '#5e35b1'],
  ['Emojis', 'winaction', 'emoji', '#fdd835'], ['Calculadora', 'winaction', 'calc', '#43a047'],
  ['Bloco de notas', 'winaction', 'notepad', '#039be5'], ['Bloquear PC', 'winaction', 'lock', '#e53935'],
  ['Organizar janelas', 'winaction', 'tile', '#00acc1'], ['Organizar agora', 'winaction', 'tileonce', '#00838f'],
  ['Nova pasta', 'winaction', 'newfolder', '#f9a825'], ['Copiar', 'winaction', 'copy', '#1565c0'], ['Colar', 'winaction', 'paste', '#2e7d32'],
  ['Recortar', 'winaction', 'cut', '#6a1b9a'], ['Desfazer', 'winaction', 'undo', '#5d4037'], ['Refazer', 'winaction', 'redo', '#5d4037'],
  ['Selecionar tudo', 'winaction', 'selectall', '#0277bd'], ['Excluir', 'winaction', 'del', '#c62828'], ['Renomear', 'winaction', 'rename', '#ef6c00'],
  ['Volume −', 'media', 'voldown', '#37474f', '🔉'], ['Mudo', 'media', 'mute', '#37474f', '🔇'], ['Volume +', 'media', 'volup', '#37474f', '🔊'],
  ['Anterior', 'media', 'prev', '#ad1457', '⏮'], ['Tocar / Pausar', 'media', 'playpause', '#ad1457', '⏯'], ['Próxima', 'media', 'next', '#ad1457', '⏭']
];
function winKey(label, type, target, color, emo) {
  const k = { type, label, iconMode: 'emoji', emoji: emo || WIN_EMO[target], color, winScene: true };
  if (type === 'media') k.media = target; else { k.winAction = target; k.target = target; }
  return k;
}
function windowsKeys() {
  const keys = {};
  WIN_KEYS.forEach((w, i) => { keys[String(i)] = winKey(...w); });
  return keys;
}
// v1.11: as teclas da cena Windows usavam combinações com a tecla Win (abriam o menu Iniciar). Troca por ações diretas.
const WIN_BY_LABEL = Object.fromEntries(WIN_KEYS.map(w => [w[0], w]));
function upgradeWinKeys(scenes) {
  let n = 0;
  (scenes || []).forEach(sc => Object.entries(sc.keys || {}).forEach(([id, k]) => {
    if (!k || k.type === 'winaction' || k.type === 'media') return;
    const w = WIN_BY_LABEL[k.label];
    const isOld = k.winScene || (k.gen && k.label === 'Área de trabalho');
    if (w && isOld) { sc.keys[id] = Object.assign({}, k, winKey(...w), { color: k.color || w[3], emoji: k.emoji || WIN_EMO[w[2]] }); delete sc.keys[id].media; n++; }
  }));
  return n;
}

function setupWindowsScene() {
  if (cfg.winSceneDone) return;
  cfg.winSceneDone = true;
  const first = cfg.scenes[0];
  if (first && Object.keys(first.keys || {}).length === 0) {
    first.name = 'Windows';
  } else {
    // a cena 1 já tem teclas: cria a cena Windows antes dela e ajusta as referências
    cfg.scenes.forEach(sc => Object.values(sc.keys || {}).forEach(k => { if (k.type === 'scene') k.sceneTarget = (parseInt(k.sceneTarget, 10) || 0) + 1; }));
    if (cfg.autoSceneFallback >= 0) cfg.autoSceneFallback++;
    cfg.currentScene++;
    cfg.scenes.unshift({ name: 'Windows', keys: {} });
  }
  const w = cfg.scenes[0];
  w.keys = Object.assign(windowsKeys(), w.keys || {});
  w.apps = 'explorer';
  w.windows = true;
  cfg.sceneCount = cfg.scenes.length;
  if (cfg.autoSceneFallback === undefined || cfg.autoSceneFallback < 0) cfg.autoSceneFallback = 0;
  save();
}

const GROUP_COLORS = ['#3949ab', '#00897b', '#8e24aa', '#e53935', '#fb8c00', '#1e88e5', '#6d4c41', '#d81b60'];
// Cena do programa: ⊞ Windows, 🔍 Pesquisar e TODOS os atalhos, grupo por grupo (cada grupo com uma cor)
function programKeyList(proc) {
  const list = [
    { type: 'scene', sceneTarget: 0, label: 'Windows', iconMode: 'emoji', emoji: '⊞', color: '#1e88e5', gen: true },
    { type: 'searchsc', label: 'Pesquisar atalhos', iconMode: 'emoji', emoji: '🔍', color: '#37474f', gen: true }
  ];
  const lib = libFor(proc);
  const groups = lib ? lib.groups.concat(lib.id === 'explorer' ? [] : [SHORTCUTS_GENERIC]) : [SHORTCUTS_GENERIC];
  const seen = new Set();
  groups.forEach((g, gi) => g.items.forEach(it => {
    if (seen.has(it[1])) return; // não repete o mesmo atalho
    seen.add(it[1]);
    list.push({ type: 'hotkey', target: it[1], label: it[0], group: g.name, iconMode: 'auto', color: GROUP_COLORS[gi % GROUP_COLORS.length], gen: true });
  }));
  return list;
}
function programKeys(proc) {
  const keys = {};
  programKeyList(proc).forEach((k, i) => { keys[String(i)] = k; });
  return keys;
}

// Atualiza as cenas automáticas antigas: todos os atalhos, mantendo as teclas feitas à mão
function upgradeAutoScenes(scenes) {
  let changed = false;
  (scenes || []).forEach(sc => {
    if (!sc || !sc.auto || sc.autoV === 2) return;
    const proc = String(sc.apps || '').split(',')[0].trim();
    const lib = libFor(proc);
    const known = new Set();
    (lib ? lib.groups : []).concat([SHORTCUTS_GENERIC]).forEach(g => g.items.forEach(it => known.add(it[0] + '|' + it[1])));
    const ids = Object.keys(sc.keys || {}).map(Number).sort((a, b) => a - b);
    const mine = ids.map(id => sc.keys[id]).filter(k => !(k.gen || (k.type === 'scene' && k.label === 'Windows' && k.emoji === '⊞') ||
      (k.type === 'hotkey' && known.has(k.label + '|' + k.target))));
    const list = programKeyList(proc).concat(mine);
    sc.keys = {};
    list.forEach((k, i) => { sc.keys[String(i)] = k; });
    sc.autoV = 2;
    changed = true;
  });
  return changed;
}

function autoSceneFor(proc) {
  if (!proc || SYS_PROCS.test(proc) || isIgnoredApp(proc)) return -1;
  const found = sceneForApp(proc);
  if (found >= 0) return found;
  if (cfg.autoProgramScenes === false || cfg.autoScene === false) return -1;
  if (cfg.scenes.length >= 50) return -1;
  cfg.scenes.push({ name: friendlyName(proc), apps: proc, auto: true, autoV: 2, keys: programKeys(proc) });
  cfg.sceneCount = cfg.scenes.length;
  save();
  renderScenes();
  toast('Cena criada para ' + friendlyName(proc));
  return cfg.scenes.length - 1;
}

let autoTimer = null;

function renderWinList() {
  const box = $('#s-winlist');
  box.innerHTML = '';
  cfg.scenes.forEach((sc, i) => {
    const l = document.createElement('label');
    l.className = 'check';
    const c = document.createElement('input');
    c.type = 'checkbox'; c.value = i; c.checked = !!(sc.id && openWins.includes(sc.id));
    l.appendChild(c);
    l.appendChild(document.createTextNode(' ' + (sc.name || ('Cena ' + (i + 1)))));
    box.appendChild(l);
  });
  box.classList.toggle('disabled', !$('#s-multiwin').checked);
}
$('#s-multiwin').addEventListener('change', () => $('#s-winlist').classList.toggle('disabled', !$('#s-multiwin').checked));

// Programas que nunca ganham cena automática (editável em ⚙)
const DEFAULT_IGNORED = 'WindowsTerminal, wt, OpenConsole, cmd, powershell, pwsh, conhost, Taskmgr, SnippingTool, ScreenClippingHost, ScreenSketch, SystemSettings, StreamDeck LP, CopilotAppHost';
const normProc = (x) => String(x || '').trim().toLowerCase().replace(/\.exe$/, '');
function ignoredList() { return String(cfg.ignoredApps == null ? DEFAULT_IGNORED : cfg.ignoredApps).split(/[,;\n]/).map(normProc).filter(Boolean); }
function isIgnoredApp(proc) { const n = normProc(proc); return !!n && ignoredList().includes(n); }
// Apaga as cenas automáticas dos programas ignorados (e corrige as teclas "Ir para cena")
function removeIgnoredScenes(scenes, active) {
  if (!Array.isArray(scenes)) return 0;
  let removed = 0;
  for (let i = scenes.length - 1; i >= 0; i--) {
    const sc = scenes[i];
    const apps = String(sc.apps || '').split(',').map(normProc).filter(Boolean);
    if (!sc.auto || !apps.length || !apps.every(isIgnoredApp) || scenes.length <= 1) continue;
    scenes.splice(i, 1); removed++;
    scenes.forEach(o => Object.values(o.keys || {}).forEach(k => {
      if (k && k.type === 'scene') { const t = parseInt(k.sceneTarget, 10) || 0; if (t > i) k.sceneTarget = t - 1; else if (t === i) k.sceneTarget = 0; }
    }));
    if (active) {
      if (cfg.autoSceneFallback === i) cfg.autoSceneFallback = 0; else if (cfg.autoSceneFallback > i) cfg.autoSceneFallback--;
      if (cfg.currentScene >= i && cfg.currentScene > 0) cfg.currentScene--;
    }
  }
  if (active) { cfg.sceneCount = scenes.length; if (cfg.currentScene >= scenes.length) cfg.currentScene = 0; }
  return removed;
}
function cleanIgnoredScenes() {
  let n = removeIgnoredScenes(cfg.scenes, true);
  (cfg.profiles || []).forEach(p => { n += removeIgnoredScenes(p.scenes, false); });
  return n;
}

$('#pg-prev').onclick = () => goPage(-1);
$('#pg-next').onclick = () => goPage(1);

// ---------- Barra superior ----------
$('#btn-settings').onclick = openSettings;
$('#btn-edit').onclick = () => { editing = !editing; renderAll(); toast(editing ? 'Modo edição: clique para editar, arraste para trocar de lugar' : 'Modo edição desligado'); };
$('#btn-pin').onclick = async () => {
  if (DETACHED) {
    cfg.alwaysOnTop = !cfg.alwaysOnTop;
    detInfo = Object.assign(detInfo || {}, { top: cfg.alwaysOnTop });
    window.deck.sceneWinSet({ top: cfg.alwaysOnTop });
    renderAll();
    toast(cfg.alwaysOnTop ? 'Esta janela fica sempre no topo' : 'Sempre no topo desligado nesta janela');
    return;
  }
  cfg.alwaysOnTop = !cfg.alwaysOnTop;
  await save();
  renderAll();
  toast(cfg.alwaysOnTop ? 'Sempre no topo: ligado' : 'Sempre no topo: desligado');
};
function changeKeySize(delta) {
  if (cfg.fitKeys !== false && !DETACHED) {
    cfg.fitKeys = false;
    toast('Ajuste à tela desligado: agora − e + mudam o tamanho (religue em ⚙ → Teclas)');
  }
  if (splitOn()) { // na vista em conjunto, − e + mudam o tamanho das teclas das colunas
    const n = Math.max(40, Math.min(200, (cfg.splitKeySize || 76) + delta));
    if (n === cfg.splitKeySize) return;
    cfg.splitKeySize = n;
    renderSplit(); save();
    const b = document.querySelector('.sp-body');
    const per = b ? Math.max(1, Math.floor((b.clientWidth - 16 + 8) / (n + 8))) : 0;
    toast(`Teclas das cenas: ${n}px` + (per ? ` • ${per} por linha em cada coluna` : ''));
    return;
  }
  if (cfg.layoutMode === 'fixed') { cfg.layoutMode = 'auto'; toast('Grade automática ligada'); }
  const n = Math.max(40, Math.min(300, cfg.keySize + delta));
  if (n === cfg.keySize) return;
  cfg.keySize = n;
  renderAll();
  toast(`Tamanho das teclas: ${n}px • ${cur.rows} × ${cur.cols} = ${capacity()} teclas`);
  if (DETACHED) { detInfo = Object.assign(detInfo || {}, { keySize: n }); window.deck.sceneWinSet({ keySize: n }); return; }
  save();
}
$('#btn-smaller').onclick = () => changeKeySize(-10);
$('#btn-bigger').onclick = () => changeKeySize(10);
$('#btn-min').onclick = () => window.deck.minimize();
$('#btn-max').onclick = () => window.deck.maximize();
$('#btn-close').onclick = () => window.deck.close();
$('#titlebar').addEventListener('dblclick', (e) => { if (!e.target.closest('.no-drag')) window.deck.maximize(); });

// ---------- Teclado e roda do mouse ----------
document.addEventListener('keydown', (e) => {
  if (e.key === 'F1') {
    e.preventDefault();
    const keyOpen = !$('#key-modal').classList.contains('hidden');
    openHelp(keyOpen ? HELP_FOR_TYPE[$('#k-type').value] : 'inicio');
    return;
  }
  const modalOpen = !!document.querySelector('.modal:not(.hidden)');
  if (e.key === 'Escape') {
    hideCtx();
    const top = ['#prompt-modal', '#changes-modal', '#help-modal', '#lib-modal'].map(x => $(x)).find(m => !m.classList.contains('hidden'));
    if (top) { closeModal(top); return; }
    if (notesRef && !modalOpen) { closeNotes(); return; }
    if (isScOpen() && !modalOpen) { closeShortcuts(); return; }
    document.querySelectorAll('.modal:not(.hidden)').forEach(m => { if (m.id !== 'confirm-modal') closeModal(m); });
    applyTheme();
    if (editing && !modalOpen) { editing = false; renderAll(); }
    return;
  }
  if (modalOpen || e.target.isContentEditable || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) {
    if (e.key === 'Enter' && e.ctrlKey && !$('#key-modal').classList.contains('hidden')) $('#k-save').click();
    return;
  }
  if (e.ctrlKey && (e.key === '+' || e.key === '=')) { changeKeySize(10); e.preventDefault(); return; }
  if (e.ctrlKey && e.key === '-') { changeKeySize(-10); e.preventDefault(); return; }
  if (e.ctrlKey && /^[1-9]$/.test(e.key)) { goScene(parseInt(e.key, 10) - 1); e.preventDefault(); }
  else if (e.key === 'PageDown' || (e.ctrlKey && e.key === 'Tab' && !e.shiftKey)) { goScene((cfg.currentScene + 1) % cfg.scenes.length); e.preventDefault(); }
  else if (e.key === 'PageUp' || (e.ctrlKey && e.key === 'Tab' && e.shiftKey)) { goScene((cfg.currentScene - 1 + cfg.scenes.length) % cfg.scenes.length); e.preventDefault(); }
  else if (e.key === 'F2') { editing = !editing; renderAll(); }
  else if (e.key === 'ArrowRight') goPage(1);
  else if (e.key === 'ArrowLeft') goPage(-1);
});

let wheelLock = 0;
stage.addEventListener('wheel', (e) => {
  if (e.ctrlKey) {
    const now = Date.now();
    if (now - wheelLock < 120) return;
    wheelLock = now;
    changeKeySize(e.deltaY > 0 ? -10 : 10);
    return;
  }
  if (document.querySelector('.modal:not(.hidden)') || isScOpen() || notesRef) return;
  const now = Date.now();
  if (now - wheelLock < 250) return;
  const dir = e.deltaY > 0 ? 1 : -1;
  if (!$('#pager').classList.contains('hidden')) { wheelLock = now; goPage(dir); return; }
  if (cfg.scenes.length < 2) return;
  wheelLock = now;
  goScene((cfg.currentScene + dir + cfg.scenes.length) % cfg.scenes.length);
}, { passive: true });
$('#scenes').addEventListener('wheel', (e) => { $('#scenes').scrollLeft += e.deltaY; }, { passive: true });

let resizeRaf = 0;
new ResizeObserver(() => { cancelAnimationFrame(resizeRaf); resizeRaf = requestAnimationFrame(onResize); }).observe(stage);

// ---------- Início ----------
window.deck.getConfig().then(async c => {
  cfg = c;
  if (!cfg.layoutMode) cfg.layoutMode = 'auto';
  if (!cfg.keySize) cfg.keySize = 90;
  if (DETACHED) {
    document.body.classList.add('detached');
    detInfo = await window.deck.sceneWinInfo();
    applyDetached();
    applyTheme();
    checkNarrow();
    renderAll();
    window.__panelReady = true;
    ensureIcons().then(() => renderGrid());
    return;
  }
  window.deck.sceneWinList().then(ids => { openWins = ids || []; renderScenes(); });
  const changed = migrateKeys();
  applyTheme();
  checkNarrow();
  ensureProfiles();
  setupWindowsScene();
  if (!cfg.winKeysV2) {
    cfg.winKeysV2 = true;
    upgradeWinKeys(cfg.scenes);
    (cfg.profiles || []).forEach(p => upgradeWinKeys(p.scenes));
    save();
  }
  if (!cfg.tileKeysV1) { // v1.15: teclas "Organizar janelas" na cena Windows
    cfg.tileKeysV1 = true;
    const add = (scenes) => (scenes || []).forEach(sc => {
      if (!sc.windows) return;
      const ks = sc.keys || (sc.keys = {});
      if (Object.values(ks).some(k => k && k.winAction === 'tile')) return;
      WIN_KEYS.filter(w => w[2] === 'tile' || w[2] === 'tileonce').forEach(w => {
        let i = 0; while (ks[String(i)]) i++;
        ks[String(i)] = winKey(...w);
      });
    });
    add(cfg.scenes); (cfg.profiles || []).forEach(p => add(p.scenes));
    save();
  }
  if (!cfg.fileKeysV1) { // v1.26: Nova pasta, Copiar e Colar na cena Windows
    cfg.fileKeysV1 = true;
    const add = (scenes) => (scenes || []).forEach(sc => {
      if (!sc.windows) return;
      const ks = sc.keys || (sc.keys = {});
      WIN_KEYS.filter(w => ['newfolder', 'copy', 'paste'].includes(w[2])).forEach(w => {
        if (Object.values(ks).some(k => k && k.winAction === w[2])) return;
        let i = 0; while (ks[String(i)]) i++;
        ks[String(i)] = winKey(...w);
      });
    });
    add(cfg.scenes); (cfg.profiles || []).forEach(p => add(p.scenes));
    save();
  }
  if (!cfg.mediaKeysV1) { // v1.37: controle de música na cena Windows
    cfg.mediaKeysV1 = true;
    const add = (scenes) => (scenes || []).forEach(sc => {
      if (!sc.windows) return;
      const ks = sc.keys || (sc.keys = {});
      WIN_KEYS.filter(w => ['prev', 'playpause', 'next'].includes(w[2])).forEach(w => {
        if (Object.values(ks).some(k => k && k.type === 'media' && k.media === w[2])) return;
        // entra logo depois das teclas de volume (as outras se afastam)
        const vol = Object.keys(ks).filter(id => ks[id] && ks[id].type === 'media').map(Number);
        let i = 0; while (ks[String(i)]) i++;
        ks[String(i)] = winKey(...w);
        if (vol.length) { const at = Math.max(...vol) + 1; if (at < i) moveKeyTo(ks, String(i), String(at)); }
      });
    });
    add(cfg.scenes); (cfg.profiles || []).forEach(p => add(p.scenes));
    save();
  }
  if (!cfg.fileKeysV2) { // v1.26.1: comandos básicos na cena Windows
    cfg.fileKeysV2 = true;
    const add = (scenes) => (scenes || []).forEach(sc => {
      if (!sc.windows) return;
      const ks = sc.keys || (sc.keys = {});
      WIN_KEYS.filter(w => ['cut', 'undo', 'redo', 'selectall', 'del', 'rename'].includes(w[2])).forEach(w => {
        if (Object.values(ks).some(k => k && k.winAction === w[2])) return;
        let i = 0; while (ks[String(i)]) i++;
        ks[String(i)] = winKey(...w);
      });
    });
    add(cfg.scenes); (cfg.profiles || []).forEach(p => add(p.scenes));
    save();
  }
  if (!cfg.manualScenesV1) { // v1.28: cenas de programa só manuais (não cria sozinho)
    cfg.manualScenesV1 = true;
    cfg.autoProgramScenes = false;
    save();
  }
  if (!cfg.ignoreV1) {
    cfg.ignoreV1 = true;
    if (cfg.ignoredApps == null) cfg.ignoredApps = DEFAULT_IGNORED;
    cleanIgnoredScenes();
    save();
  }
  if (!cfg.ignoreV2) { // v1.24: CopilotAppHost é do sistema, não vira cena
    cfg.ignoreV2 = true;
    if (cfg.ignoredApps != null && !/copilotapphost/i.test(cfg.ignoredApps)) cfg.ignoredApps = String(cfg.ignoredApps).replace(/\s*$/, '') + ', CopilotAppHost';
    cleanIgnoredScenes();
    save();
  }
  if (!cfg.autoScenesV2) {
    cfg.autoScenesV2 = true;
    upgradeAutoScenes(cfg.scenes);
    (cfg.profiles || []).forEach(p => upgradeAutoScenes(p.scenes));
    save();
  }
  renderProfileChip();
  renderAll();
  window.__panelReady = true;
  if (changed) save();
  ensureIcons().then(() => { renderGrid(); if (isScOpen()) renderShortcuts(); });
  window.deck.version().then(v => {
    if (cfg.helpSeen && cfg.lastVersionSeen && cfg.lastVersionSeen !== v) setTimeout(openChanges, 500);
    if (cfg.lastVersionSeen !== v) { cfg.lastVersionSeen = v; save(); }
  });
  if (!cfg.helpSeen) { cfg.helpSeen = true; save(); setTimeout(() => openHelp('inicio'), 400); }
});

// ---------- Bordas para redimensionar ----------
document.querySelectorAll('.rz').forEach(h => {
  h.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    e.preventDefault();
    h.setPointerCapture(e.pointerId);
    window.deck.resizeStart({ edge: h.dataset.edge, x: e.screenX, y: e.screenY });
    const move = (ev) => window.deck.resizeMove({ x: ev.screenX, y: ev.screenY });
    const up = () => { window.deck.resizeEnd(); h.removeEventListener('pointermove', move); h.removeEventListener('pointerup', up); h.removeEventListener('pointercancel', up); };
    h.addEventListener('pointermove', move);
    h.addEventListener('pointerup', up);
    h.addEventListener('pointercancel', up);
  });
});
window.deck.onWindowState && window.deck.onWindowState((st) => document.body.classList.toggle('maximized', !!(st && st.maximized)));

// ---------- Aviso: celular vendo a tela ----------
if (window.deck.onRemoteScreen) window.deck.onRemoteScreen((on) => { if (!DETACHED) $('#remote-live').classList.toggle('hidden', !on); });
$('#remote-live').onclick = async () => {
  if (!(await confirmBox('O celular está vendo e controlando a tela. Desligar o acesso à tela agora?'))) return;
  cfg.remote = Object.assign({}, cfg.remote, { screen: false });
  await save();
  $('#remote-live').classList.add('hidden');
  toast('Acesso à tela pelo celular desligado');
};
$('#s-rscreen').addEventListener('change', async () => {
  cfg.remote = Object.assign({}, cfg.remote, { screen: $('#s-rscreen').checked });
  await save();
});

// ---------- Senha do celular ----------
$('#s-pass').addEventListener('focus', () => window.deck.needInput(true));
$('#s-pass-save').addEventListener('click', async (e) => {
  e.preventDefault();
  const pw = $('#s-pass').value;
  if (pw.length < 4) { toast('A senha precisa ter pelo menos 4 caracteres', true); return; }
  await window.deck.remoteSetPass(pw);
  $('#s-pass').value = '';
  toast('Senha salva. O celular vai pedir a senha.');
  refreshRemote();
});
$('#s-pass-del').addEventListener('click', async (e) => {
  e.preventDefault();
  if (!(await confirmBox('Tirar a senha do celular? Qualquer um com o QR code vai poder usar o painel.'))) return;
  await window.deck.remoteSetPass('');
  toast('Senha removida');
  refreshRemote();
});

// Perfil trocado pelo celular
if (window.deck.onRemoteProfile) window.deck.onRemoteProfile((i) => { if (!DETACHED && cfg) switchProfile(i); });
