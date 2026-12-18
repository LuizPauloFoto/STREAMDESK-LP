// StreamDeck LP - processo principal (Electron)
const {
  app, BrowserWindow, ipcMain, shell, dialog, Tray, Menu,
  globalShortcut, nativeImage, screen, desktopCapturer, clipboard, net
} = require('electron');
const path = require('path');
const fs = require('fs');
const { spawn, exec } = require('child_process');
const http = require('http');
const os = require('os');
const crypto = require('crypto');

const isWin = process.platform === 'win32';

// ---------- Configuração ----------
const CONFIG_FILE = () => path.join(app.getPath('userData'), 'config.json');
// Registro de erros (para descobrir problemas no PC do usuário): pasta de configuração\erros.log
function logError(where, err) {
  try {
    const f = path.join(app.getPath('userData'), 'erros.log');
    const line = new Date().toISOString() + ' [' + where + '] ' + (err && err.stack ? err.stack : String(err)) + '\n';
    fs.appendFileSync(f, line, 'utf8');
  } catch (e) {}
}
process.on('uncaughtException', (e) => logError('main', e));
// Registra no erros.log quando uma parte do programa cai ou a janela some, para achar a causa
app.on('child-process-gone', (_e, d) => logError('child-process-gone', JSON.stringify(d)));
app.on('render-process-gone', (_e, _wc, d) => logError('render-process-gone-app', JSON.stringify(d)));
app.on('quit', (_e, code) => logError('quit', 'saiu com código ' + code));
process.on('unhandledRejection', (e) => logError('main-promise', e));

function defaultConfig() {
  return {
    version: 1,
    rows: 3,
    cols: 5,
    sceneCount: 3,
    scenes: [
      { name: 'Cena 1', keys: {} },
      { name: 'Cena 2', keys: {} },
      { name: 'Cena 3', keys: {} }
    ],
    currentScene: 0,
    alwaysOnTop: true,
    opacity: 1,
    startWithWindows: false,
    closeToTray: true,
    openMaximized: true,
    autoScene: true,
    autoSceneFallback: -1,
    noFocus: true,
    remote: { enabled: false, port: 5225, token: '' },
    updateUrl: '',
    updateAuto: true,
    layoutMode: 'auto',
    keySize: 90,
    theme: 'escuro',
    customTheme: null,
    showLabels: true,
    labelSize: 12,
    gap: 8,
    hotkey: 'Control+Alt+D',
    bounds: { width: 640, height: 420 }
  };
}

let config = null;

// ---------- Cópias automáticas da configuração ----------
// Ficam em %APPDATA%\StreamDeck LP\copias. Nada de atualização ou erro de leitura apaga as teclas.
const BACKUP_DIR = () => path.join(app.getPath('userData'), 'copias');
const MAX_BACKUPS = 30;
let lastBackupAt = 0, configRecovered = '';
function countKeys(c) {
  if (!c) return 0;
  const n = (scs) => (Array.isArray(scs) ? scs : []).reduce((t, sc) => t + (sc && sc.keys ? Object.keys(sc.keys).length : 0), 0);
  return n(c.scenes) + (Array.isArray(c.profiles) ? c.profiles.reduce((t, p) => t + n(p && p.scenes), 0) : 0);
}
const MIME = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.gif': 'image/gif', '.webp': 'image/webp', '.bmp': 'image/bmp',
  '.pdf': 'application/pdf', '.txt': 'text/plain; charset=utf-8', '.csv': 'text/csv; charset=utf-8', '.json': 'application/json', '.html': 'text/plain; charset=utf-8', '.htm': 'text/plain; charset=utf-8',
  '.mp4': 'video/mp4', '.webm': 'video/webm', '.mov': 'video/quicktime', '.mp3': 'audio/mpeg', '.wav': 'audio/wav', '.ogg': 'audio/ogg', '.m4a': 'audio/mp4',
  '.zip': 'application/zip', '.doc': 'application/msword', '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  '.xls': 'application/vnd.ms-excel', '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', '.ppt': 'application/vnd.ms-powerpoint',
  '.pptx': 'application/vnd.openxmlformats-officedocument.presentationml.presentation', '.cdr': 'application/octet-stream', '.apk': 'application/vnd.android.package-archive' };
function mimeOf(name) { return MIME[path.extname(name).toLowerCase()] || 'application/octet-stream'; }
function cfgStamp() {
  const d = new Date(), z = (x) => String(x).padStart(2, '0');
  return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}_${z(d.getHours())}-${z(d.getMinutes())}-${z(d.getSeconds())}`;
}
function listBackups() {
  try {
    return fs.readdirSync(BACKUP_DIR()).filter(f => /^config-.*\.json$/.test(f)).map(f => {
      const full = path.join(BACKUP_DIR(), f);
      const st = fs.statSync(full);
      let keys = -1;
      try { keys = countKeys(JSON.parse(fs.readFileSync(full, 'utf8'))); } catch (e) {}
      return { file: f, time: st.mtimeMs, size: st.size, keys };
    }).sort((a, b) => b.time - a.time);
  } catch (e) { return []; }
}
function backupConfig(tag) {
  try {
    if (!fs.existsSync(CONFIG_FILE())) return;
    const raw = fs.readFileSync(CONFIG_FILE(), 'utf8');
    let keys = 0;
    try { keys = countKeys(JSON.parse(raw)); } catch (e) { return; } // arquivo com erro não vira cópia
    fs.mkdirSync(BACKUP_DIR(), { recursive: true });
    const list = listBackups();
    // não repete a mesma cópia
    if (list[0]) { try { if (fs.readFileSync(path.join(BACKUP_DIR(), list[0].file), 'utf8') === raw) { lastBackupAt = Date.now(); return; } } catch (e) {} }
    fs.writeFileSync(path.join(BACKUP_DIR(), `config-${cfgStamp()}-${tag}-${keys}teclas.json`), raw, 'utf8');
    lastBackupAt = Date.now();
    // guarda as 30 mais novas, mas nunca apaga a última cópia que tinha teclas
    const all = listBackups();
    const keepFull = all.find(b => b.keys > 0);
    all.slice(MAX_BACKUPS).forEach(b => { if (!keepFull || b.file !== keepFull.file) { try { fs.unlinkSync(path.join(BACKUP_DIR(), b.file)); } catch (e) {} } });
  } catch (e) { console.error('backup', e); }
}

function loadConfig() {
  let raw = null;
  try { raw = fs.readFileSync(CONFIG_FILE(), 'utf8'); } catch (e) { raw = null; }
  let data = null;
  if (raw !== null) {
    try { data = JSON.parse(raw.replace(/^\uFEFF/, '')); } catch (e) {
      // arquivo com erro: guarda de lado (nunca grava por cima) e usa a última cópia
      try { fs.renameSync(CONFIG_FILE(), path.join(app.getPath('userData'), `config-com-erro-${cfgStamp()}.json`)); } catch (e2) {}
      configRecovered = 'O arquivo de configuração estava com erro. Usei a última cópia automática.';
    }
  }
  if (!data || !Array.isArray(data.scenes)) {
    // sem arquivo (ou com erro): volta a última cópia automática que tiver teclas
    const b = listBackups().find(x => x.keys > 0);
    if (b) {
      try {
        data = JSON.parse(fs.readFileSync(path.join(BACKUP_DIR(), b.file), 'utf8'));
        if (!configRecovered) configRecovered = 'A configuração não foi encontrada. Usei a última cópia automática.';
      } catch (e) { data = null; }
    } else configRecovered = '';
  }
  config = Object.assign(defaultConfig(), data || {});
  normalizeScenes();
  if (configRecovered) { logError('config', configRecovered); writeConfigNow(); }
  else backupConfig('inicio');
}

function normalizeScenes() {
  const n = Math.max(1, Math.min(50, parseInt(config.sceneCount, 10) || 1));
  config.sceneCount = n;
  if (!Array.isArray(config.scenes)) config.scenes = [];
  while (config.scenes.length < n) {
    config.scenes.push({ name: 'Cena ' + (config.scenes.length + 1), keys: {} });
  }
  if (config.scenes.length > n) config.scenes.length = n;
  if (config.currentScene >= n) config.currentScene = 0;
  ensureSceneIds();
}
// Cada cena ganha um id fixo (usado pelas janelas separadas)
function ensureSceneIds() {
  const all = [].concat(config.scenes || []);
  (config.profiles || []).forEach(p => { if (p && Array.isArray(p.scenes)) all.push(...p.scenes); });
  all.forEach(sc => { if (sc && !sc.id) sc.id = 's' + crypto.randomBytes(4).toString('hex'); });
}

let saveTimer = null;
function saveConfig() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(writeConfigNow, 300);
}
// ---------- Backup automático numa pasta escolhida (pen drive, OneDrive, rede...) ----------
let folderBkTimer = null, folderBkState = { at: 0, error: '' };
function backupToFolder(now) {
  clearTimeout(folderBkTimer);
  if (!config || !config.backupDir) return Promise.resolve({ ok: false, error: 'Nenhuma pasta escolhida' });
  const run = () => new Promise((resolve) => {
    try {
      const dir = config.backupDir;
      if (!fs.existsSync(dir)) throw new Error('A pasta não foi encontrada: ' + dir);
      const raw = fs.readFileSync(CONFIG_FILE(), 'utf8');
      JSON.parse(raw);
      fs.writeFileSync(path.join(dir, 'StreamDeck-LP-config.json'), raw, 'utf8');
      // uma cópia por dia, guarda as 30 mais novas
      const d = new Date(), p2 = (n) => String(n).padStart(2, '0');
      fs.writeFileSync(path.join(dir, `StreamDeck-LP-${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}.json`), raw, 'utf8');
      const old = fs.readdirSync(dir).filter(f => /^StreamDeck-LP-\d{4}-\d\d-\d\d\.json$/.test(f)).sort().reverse();
      old.slice(30).forEach(f => { try { fs.unlinkSync(path.join(dir, f)); } catch (e) {} });
      folderBkState = { at: Date.now(), error: '' };
      resolve({ ok: true, at: folderBkState.at });
    } catch (e) {
      folderBkState = { at: folderBkState.at, error: String(e && e.message || e) };
      logError('backup', 'Backup na pasta: ' + folderBkState.error);
      resolve({ ok: false, error: folderBkState.error });
    }
  });
  if (now) return run();
  folderBkTimer = setTimeout(run, 15000); // junta várias mudanças seguidas
  return Promise.resolve({ ok: true, later: true });
}
function writeConfigNow() {
  try {
    fs.mkdirSync(path.dirname(CONFIG_FILE()), { recursive: true });
    // ia ficar com bem menos teclas do que tinha? guarda uma cópia do arquivo antigo antes
    const newKeys = countKeys(config);
    if (fs.existsSync(CONFIG_FILE())) {
      let oldKeys = 0;
      try { oldKeys = countKeys(JSON.parse(fs.readFileSync(CONFIG_FILE(), 'utf8'))); } catch (e) {}
      if (oldKeys >= 3 && newKeys < oldKeys / 2) backupConfig('antes-de-apagar');
      else if (Date.now() - lastBackupAt > 60 * 60 * 1000) backupConfig('auto');
    }
    const tmp = CONFIG_FILE() + '.tmp';
    fs.writeFileSync(tmp, JSON.stringify(config, null, 2), 'utf8');
    fs.renameSync(tmp, CONFIG_FILE());
    if (config.backupDir) backupToFolder(false);
  } catch (e) {
    console.error('Erro ao salvar configuração:', e);
  }
}

// ---------- Janela ----------
let win = null;
let tray = null;
let quitting = false;
let mainCloseRequested = false;

function boundsVisible(b) {
  if (b.x === undefined || b.y === undefined) return false;
  return screen.getAllDisplays().some(d => {
    const a = d.workArea;
    return b.x + 50 > a.x && b.y + 20 > a.y && b.x < a.x + a.width - 50 && b.y < a.y + a.height - 20;
  });
}

function createWindow() {
  const b = config.bounds || {};
  const opts = {
    width: b.width || 640,
    height: b.height || 420,
    minWidth: 220,
    minHeight: 140,
    frame: false,
    backgroundColor: '#14161b',
    alwaysOnTop: !!config.alwaysOnTop,
    icon: path.join(__dirname, 'icon.png'),
    title: 'StreamDeck LP',
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
      spellcheck: false,
      backgroundThrottling: true
    }
  };
  if (boundsVisible(b)) { opts.x = b.x; opts.y = b.y; }
  win = new BrowserWindow(opts);
  if (config.alwaysOnTop) win.setAlwaysOnTop(true, 'floating');
  applyFocusable(false);
  win.setOpacity(Math.max(0.3, Math.min(1, config.opacity || 1)));
  win.loadFile(path.join(__dirname, 'index.html'));
  // Abre maximizado (⚙ → Programa), a não ser que tenha sido aberto escondido junto com o Windows
  win.once('ready-to-show', () => { if (config.startMaximized !== false) win.maximize(); win.show(); });

  const remember = () => {
    if (!win || win.isMinimized() || win.isMaximized()) return;
    config.bounds = win.getBounds();
    saveConfig();
  };
  win.on('resize', remember);
  win.on('move', remember);
  fixMinimize(win);
  win.webContents.on('render-process-gone', (_e, d) => {
    logError('render-process-gone', JSON.stringify(d));
    if (!quitting && win && !win.isDestroyed()) setTimeout(() => { try { win.reload(); win.show(); } catch (e) {} }, 300);
  });
  win.on('maximize', () => win.webContents.send('window-state', { maximized: true }));
  win.on('unmaximize', () => win.webContents.send('window-state', { maximized: false }));

  win.on('close', (e) => {
    if (!quitting && config.closeToTray) {
      e.preventDefault();
      win.hide();
      return;
    }
    // só fecha o programa quando o usuário pediu (✕ ou Sair); qualquer outro fechamento é ignorado
    if (!quitting && !mainCloseRequested) {
      e.preventDefault();
      logError('main-window', 'fechamento inesperado da janela principal ignorado');
      return;
    }
    // fechar a janela principal fecha o programa todo (as janelas de cena voltam na próxima vez)
    quitting = true;
    setImmediate(() => app.quit());
  });

  // Links abertos de dentro da página vão para o navegador padrão
  win.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: 'deny' };
  });
}

// ---------- Cenas em janelas separadas ----------
const sceneWins = new Map(); // id da cena -> BrowserWindow
function sceneWinEntry(id) {
  if (!Array.isArray(config.sceneWindows)) config.sceneWindows = [];
  let e = config.sceneWindows.find(x => x.id === id);
  if (!e) { e = { id, top: !!config.alwaysOnTop, keySize: config.keySize || 90 }; config.sceneWindows.push(e); }
  return e;
}
function openSceneWindow(id) {
  if (!id) return false;
  const old = sceneWins.get(id);
  if (old && !old.isDestroyed()) { bringToFront(old, sceneWinEntry(id).top); return true; }
  const e = sceneWinEntry(id);
  const b = e.bounds || {};
  const opts = {
    width: b.width || 420, height: b.height || 300, minWidth: 160, minHeight: 120,
    frame: false, backgroundColor: '#14161b', alwaysOnTop: !!e.top,
    icon: path.join(__dirname, 'icon.png'), title: 'StreamDeck LP', show: false,
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: false, spellcheck: false, backgroundThrottling: true }
  };
  if (boundsVisible(b)) { opts.x = b.x; opts.y = b.y; }
  else if (win) { const wb = win.getBounds(); opts.x = wb.x + 40 + sceneWins.size * 30; opts.y = wb.y + 40 + sceneWins.size * 30; }
  const w = new BrowserWindow(opts);
  if (e.top) w.setAlwaysOnTop(true, 'floating');
  w.setOpacity(Math.max(0.3, Math.min(1, config.opacity || 1)));
  if (isWin && config.noFocus !== false) { w.setFocusable(false); w.__sdFocusable = false; }
  w.loadFile(path.join(__dirname, 'index.html'), { query: { scene: id } });
  w.once('ready-to-show', () => bringToFront(w, e.top));
  const remember = () => { if (w.isDestroyed() || w.isMinimized() || w.isMaximized()) return; sceneWinEntry(id).bounds = w.getBounds(); saveConfig(); };
  w.on('resize', remember);
  w.on('move', remember);
  fixMinimize(w);
  w.on('close', () => {
    // fechada pelo usuário: não abre de novo; ao sair do programa, continua salva
    if (!quitting) { config.sceneWindows = (config.sceneWindows || []).filter(x => x.id !== id); saveConfig(); }
  });
  w.on('closed', () => {
    for (const [k, x] of sceneWins) if (x === w) sceneWins.delete(k);
    if (!quitting) broadcastSceneWins();
  });
  w.webContents.setWindowOpenHandler(({ url }) => { shell.openExternal(url); return { action: 'deny' }; });
  sceneWins.set(id, w);
  saveConfig();
  broadcastSceneWins();
  return true;
}
// Mostra a janela por cima de todas (mesmo sem roubar o foco)
function bringToFront(w, keepTop) {
  if (!w || w.isDestroyed()) return;
  if (w.isMinimized()) w.restore();
  w.showInactive();
  w.setAlwaysOnTop(true, 'screen-saver');
  w.moveTop();
  setTimeout(() => { if (!w.isDestroyed()) w.setAlwaysOnTop(!!keepTop, 'floating'); }, 400);
}
function closeSceneWindow(id) {
  const w = sceneWins.get(id);
  if (w && !w.isDestroyed()) w.close();
  else { config.sceneWindows = (config.sceneWindows || []).filter(x => x.id !== id); saveConfig(); broadcastSceneWins(); }
}
function allWindows() { return [win].concat([...sceneWins.values()]).filter(w => w && !w.isDestroyed()); }
function openSceneIds() { return [...sceneWins.keys()]; }
function broadcastSceneWins() { if (win && !win.isDestroyed()) win.webContents.send('scene-windows', openSceneIds()); }
function restoreSceneWindows() {
  if (!config.multiWindow) return;
  (config.sceneWindows || []).slice().forEach(e => openSceneWindow(e.id));
}

// Janela "sem foco" (WS_EX_NOACTIVATE) não tem botão na barra de tarefas: ao minimizar, o Windows
// desenhava um retângulo branco em cima do Menu Iniciar. Antes de minimizar, ela volta a ser normal.
function fixMinimize(w) {
  if (!isWin || !w) return;
  w.on('minimize', () => { try { w.setFocusable(true); w.__sdFocusable = true; w.setSkipTaskbar(false); } catch (e) {} });
  w.on('restore', () => setTimeout(() => { if (!w.isDestroyed()) applyFocusable(false, w); }, 50));
}
function minimizeWin(w) {
  if (!w || w.isDestroyed()) return;
  if (isWin) { try { w.setFocusable(true); w.__sdFocusable = true; } catch (e) {} }
  w.minimize();
}

function toggleWindow() {
  if (!win) return;
  if (win.isMinimized()) { win.restore(); win.show(); return; }
  if (win.isVisible() && win.isFocused()) {
    win.hide();
  } else {
    win.show();
    win.focus();
  }
}

function createTray() {
  const img = nativeImage.createFromPath(path.join(__dirname, 'tray.png'));
  tray = new Tray(img);
  tray.setToolTip('StreamDeck LP');
  refreshTrayMenu();
  tray.on('click', toggleWindow);
  tray.on('balloon-click', offerPendingUpdate);
}

function refreshTrayMenu() {
  if (!tray) return;
  const items = [{ label: 'Mostrar / Esconder', click: toggleWindow }];
  if (pendingUpdate) items.push({ label: '⬆ Instalar a versão nova (' + pendingUpdate.latest + ')', click: offerPendingUpdate });
  items.push({ type: 'separator' }, { label: 'Sair', click: () => { quitting = true; app.quit(); } });
  tray.setContextMenu(Menu.buildFromTemplate(items));
  tray.setToolTip(pendingUpdate ? 'StreamDeck LP: versão ' + pendingUpdate.latest + ' disponível' : 'StreamDeck LP');
}

// Atalhos globais: mostrar/esconder + teclas com "atalho global"
let hotkeyFailures = [];
function registerHotkey() {
  globalShortcut.unregisterAll();
  hotkeyFailures = [];
  let ok = true;
  if (config.hotkey) {
    try { ok = globalShortcut.register(config.hotkey, toggleWindow); } catch (e) { ok = false; }
  }
  (config.scenes || []).forEach((sc, si) => {
    Object.entries(sc.keys || {}).forEach(([id, k]) => {
      if (!k || !k.globalHotkey || k.globalHotkey === config.hotkey) return;
      try {
        const r = globalShortcut.register(k.globalHotkey, () => pressKey(si, id, 'hotkey'));
        if (!r) hotkeyFailures.push(k.globalHotkey);
      } catch (e) { hotkeyFailures.push(k.globalHotkey); }
    });
  });
  return ok;
}

// Executa uma tecla vinda de fora da janela (atalho global ou celular)
// Teclas que, no modo 📱 do celular, abrem no próprio celular em vez do PC
function specialFolder(a) {
  try {
    if (a === 'downloads') return app.getPath('downloads');
    if (a === 'documents') return app.getPath('documents');
    if (a === 'pictures') return app.getPath('pictures');
    if (a === 'explorer') return app.getPath('home');
  } catch (e) {}
  return null;
}
function phoneAction(k) {
  const t = String(k.target || '').trim();
  if (k.type === 'site' && t) return { phone: 'url', url: normalizeUrl(t) };
  if (k.type === 'multi') {
    const lines = t.split(/\r?\n/).map(x => x.trim()).filter(Boolean);
    if (lines.length && lines.every(l => /^(https?:|www\.)/i.test(l))) return { phone: 'urls', urls: lines.map(normalizeUrl) };
    return null;
  }
  if (k.type === 'folder' && t) return { phone: 'folder', path: t };
  if (k.type === 'file' && t) return { phone: 'file', path: t, name: path.basename(t) };
  if (k.type === 'screenshot') return { phone: 'image' };
  if (k.type === 'winaction') {
    const a = k.winAction || k.target;
    const f = specialFolder(a);
    if (f) return { phone: 'folder', path: f };
    if (a === 'calc') return { phone: 'calc' };
    if (a === 'clipboard') return { phone: 'clip' };
  }
  return null;
}
async function pressKey(sceneIdx, id, source, where) {
  const sc = config.scenes[sceneIdx];
  const k = sc && sc.keys && sc.keys[id];
  if (!k) return { ok: false, error: 'Tecla vazia' };
  // Tudo executa no PC. Só no modo 📱 (hoje desligado) algumas teclas abririam no celular.
  if (source === 'phone' && where === 'phone' && (k.type === 'notes' || (k.type === 'winaction' && (k.winAction || k.target) === 'notepad'))) return { ok: true, phone: 'notes' };
  if (source === 'phone' && where === 'phone' && k.type === 'searchsc') return { ok: true, phone: 'shortcuts' };
  if (k.type === 'searchsc') {
    if (win) { win.show(); win.webContents.send('open-notes', { scene: sceneIdx, id, search: true }); }
    return { ok: true };
  }
  if (k.type === 'notes') {
    if (win) { win.show(); win.webContents.send('open-notes', { scene: sceneIdx, id }); }
    return { ok: true };
  }
  if (source === 'phone' && where === 'phone') {
    const ph = phoneAction(k);
    if (ph) {
      if (ph.phone === 'image') {
        const r = await takeScreenshot(Object.assign({}, k, { capMode: 'full', capHidePanel: false, capOpen: false }), true);
        if (!r.ok) return r;
        return { ok: true, phone: 'image', message: r.message };
      }
      return Object.assign({ ok: true }, ph);
    }
  }
  if (k.type === 'scene') {
    if (win) win.webContents.send('go-scene', parseInt(k.sceneTarget, 10) || 0);
    return { ok: true, scene: parseInt(k.sceneTarget, 10) || 0 };
  }
  // teclas de uma cena de programa vão para a janela desse programa (mesmo minimizada)
  keyApps = (sc.apps && !sc.windows && config.keysToSceneApp !== false)
    ? String(sc.apps).split(',').map(x => x.trim().toLowerCase().replace(/\.exe$/, '')).filter(Boolean) : null;
  let r;
  try { r = await runAction(k); } finally { keyApps = null; }
  if (win) win.webContents.send('key-pressed', { scene: sceneIdx, id, ok: r.ok, error: r.error, source });
  return r;
}

function applyLoginItem() {
  if (!isWin && process.platform !== 'darwin') return;
  try {
    const settings = { openAtLogin: !!config.startWithWindows };
    // No executável portátil, aponta para o .exe original e não para a pasta temporária
    if (process.env.PORTABLE_EXECUTABLE_FILE) settings.path = process.env.PORTABLE_EXECUTABLE_FILE;
    app.setLoginItemSettings(settings);
  } catch (e) { /* ignora */ }
  // Tira do "Iniciar com o Windows" outras cópias do StreamDeck LP (versões antigas abriam no lugar desta)
  if (isWin) {
    try {
      const me = (process.env.PORTABLE_EXECUTABLE_FILE || process.execPath).replace(/'/g, "''");
      const ps = `$me='${me}'; $k='HKCU:\\Software\\Microsoft\\Windows\\CurrentVersion\\Run'; try { $p=Get-ItemProperty -Path $k -ErrorAction Stop; foreach ($x in $p.PSObject.Properties) { if ($x.Name -like 'PS*') { continue }; $v=[string]$x.Value; if (($v -like '*StreamDeck LP*' -or $v -like '*streamdeck-lp*') -and ($v -notlike ('*' + $me + '*'))) { Remove-ItemProperty -Path $k -Name $x.Name -ErrorAction SilentlyContinue; 'removido: ' + $v } } } catch {}`;
      require('child_process').execFile('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', ps], { windowsHide: true, timeout: 15000 }, (err, out) => {
        if (out && String(out).trim()) logError('inicio', 'Cópia antiga tirada do Iniciar com o Windows. ' + String(out).trim());
      });
    } catch (e) { /* ignora */ }
  }
}

// ---------- Programa em primeiro plano (troca de cena automática) ----------
// Um PowerShell fica de olho na janela ativa e avisa quando ela muda.
const PS_TYPES = `
Add-Type @'
using System; using System.Runtime.InteropServices;
public class W32 {
  [DllImport("user32.dll")] public static extern IntPtr GetForegroundWindow();
  [DllImport("user32.dll")] public static extern uint GetWindowThreadProcessId(IntPtr h, out uint p);
  [DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr h);
  [DllImport("user32.dll")] public static extern bool IsIconic(IntPtr h);
  [DllImport("user32.dll")] public static extern bool ShowWindow(IntPtr h, int c);
  [DllImport("user32.dll")] public static extern void keybd_event(byte k, byte s, uint f, UIntPtr e);
  [StructLayout(LayoutKind.Sequential)] public struct RECT { public int L, T, R, B; }
  [DllImport("user32.dll")] public static extern bool GetWindowRect(IntPtr h, out RECT r);
  [DllImport("user32.dll")] public static extern bool SetProcessDPIAware();
  [DllImport("user32.dll")] public static extern bool SetProcessDpiAwarenessContext(IntPtr v);
  public static void Dpi() { try { if (SetProcessDpiAwarenessContext(new IntPtr(-4))) return; } catch { } try { SetProcessDPIAware(); } catch { } }
  [DllImport("user32.dll")] public static extern bool SetCursorPos(int x, int y);
  [DllImport("user32.dll")] public static extern void mouse_event(uint f, int x, int y, int d, UIntPtr e);
  public delegate bool EnumProc(IntPtr h, IntPtr l);
  [DllImport("user32.dll")] static extern bool EnumWindows(EnumProc f, IntPtr l);
  [DllImport("user32.dll")] static extern bool IsWindowVisible(IntPtr h);
  [DllImport("user32.dll")] static extern int GetWindowTextLength(IntPtr h);
  [DllImport("user32.dll")] static extern IntPtr GetWindow(IntPtr h, uint c);
  [DllImport("user32.dll")] static extern int GetWindowLong(IntPtr h, int i);
  [DllImport("dwmapi.dll")] static extern int DwmGetWindowAttribute(IntPtr h, int a, out int v, int s);
  // processos com janela de verdade aberta na tela (minimizadas não contam)
  public static uint[] OpenPids() {
    System.Collections.Generic.List<uint> l = new System.Collections.Generic.List<uint>();
    EnumWindows(delegate (IntPtr h, IntPtr x) {
      if (!IsWindowVisible(h) || GetWindowTextLength(h) == 0) return true;
      if (IsIconic(h)) return true; // minimizada não conta: só janelas na tela
      if (GetWindow(h, 4) != IntPtr.Zero) return true;
      int ex = GetWindowLong(h, -20);
      if ((ex & 0x80) != 0 && (ex & 0x40000) == 0) return true;
      if ((ex & 0x08000000) != 0 && (ex & 0x40000) == 0) return true;
      int cl; if (DwmGetWindowAttribute(h, 14, out cl, 4) == 0 && cl != 0) return true;
      uint p; GetWindowThreadProcessId(h, out p);
      if (!l.Contains(p)) l.Add(p);
      return true;
    }, IntPtr.Zero);
    return l.ToArray();
  }
  // janela mais recente (aberta ou minimizada) de um dos programas da lista
  static System.Collections.Generic.Dictionary<uint, string> pn = new System.Collections.Generic.Dictionary<uint, string>();
  public static long FindApp(string csv) {
    string[] names = csv.ToLower().Split(',');
    IntPtr found = IntPtr.Zero;
    if (pn.Count > 400) pn.Clear();
    EnumWindows(delegate (IntPtr h, IntPtr x) {
      if (!IsWindowVisible(h) || GetWindowTextLength(h) == 0) return true;
      if (GetWindow(h, 4) != IntPtr.Zero) return true;
      int ex = GetWindowLong(h, -20);
      if ((ex & 0x80) != 0 && (ex & 0x40000) == 0) return true;
      int cl; if (DwmGetWindowAttribute(h, 14, out cl, 4) == 0 && cl != 0) return true;
      uint p; GetWindowThreadProcessId(h, out p);
      string n;
      if (!pn.TryGetValue(p, out n)) { n = ""; try { n = System.Diagnostics.Process.GetProcessById((int)p).ProcessName.ToLower(); } catch { } pn[p] = n; }
      if (n.Length == 0) return true;
      foreach (string a in names) {
        string t = a.Trim(); if (t.EndsWith(".exe")) t = t.Substring(0, t.Length - 4);
        if (t.Length == 0) continue;
        if (n == t || (t.Length >= 4 && n.Contains(t))) { found = h; return false; }
      }
      return true;
    }, IntPtr.Zero);
    return found.ToInt64();
  }
}
'@
`;
const PS_HELPER = PS_TYPES + `
Add-Type -AssemblyName System.Windows.Forms
[W32]::Dpi()
$script:ownPids = @()
$script:tileReady = $false
$script:typeReady = $null
$script:typeSrc = @'
using System;
using System.Runtime.InteropServices;
public static class Typer {
  // digita o texto exatamente como está (maiúsculas, acentos), sem depender do Caps Lock nem do teclado
  [StructLayout(LayoutKind.Sequential)] public struct KBI { public ushort vk; public ushort scan; public uint flags; public uint time; public IntPtr extra; }
  [StructLayout(LayoutKind.Sequential)] public struct INP { public uint type; public KBI ki; public long pad1; }
  [DllImport("user32.dll")] static extern uint SendInput(uint n, INP[] i, int size);
  static void Key(ushort vk, ushort scan, uint flags) {
    INP[] a = new INP[1]; a[0].type = 1; a[0].ki.vk = vk; a[0].ki.scan = scan; a[0].ki.flags = flags;
    SendInput(1, a, Marshal.SizeOf(typeof(INP)));
  }
  public static void TypeText(string t) {
    foreach (char c in t.Replace("\\r\\n", "\\n")) {
      if (c == '\\r') continue;
      if (c == '\\n') { Key(0x0D, 0, 0); Key(0x0D, 0, 2); }
      else if (c == '\\t') { Key(0x09, 0, 0); Key(0x09, 0, 2); }
      else { Key(0, c, 4); Key(0, c, 4 | 2); }
      System.Threading.Thread.Sleep(2);
    }
  }
}
'@
function Load-Typer {
  if ($null -ne $script:typeReady) { return $script:typeReady }
  try { Add-Type -TypeDefinition $script:typeSrc -ErrorAction Stop; $script:typeReady = $true } catch { $script:typeReady = $false; [Console]::Error.WriteLine('Typer: ' + $_) }
  return $script:typeReady
}
$script:tilerSrc = @'
using System;
using System.Collections.Generic;
using System.Runtime.InteropServices;
using System.Text;
public static class Tiler {
  [StructLayout(LayoutKind.Sequential)] public struct RECT { public int L, T, R, B; }
  [StructLayout(LayoutKind.Sequential)] public struct POINT { public int X, Y; }
  [StructLayout(LayoutKind.Sequential)] public struct MONITORINFO { public int cbSize; public RECT rcMonitor; public RECT rcWork; public uint dwFlags; }
  public delegate bool EnumProc(IntPtr h, IntPtr l);
  [DllImport("user32.dll")] static extern bool EnumWindows(EnumProc f, IntPtr l);
  [DllImport("user32.dll")] static extern bool IsWindowVisible(IntPtr h);
  [DllImport("user32.dll")] static extern bool IsIconic(IntPtr h);
  [DllImport("user32.dll")] static extern bool IsZoomed(IntPtr h);
  [DllImport("user32.dll")] static extern int GetWindowTextLength(IntPtr h);
  [DllImport("user32.dll")] static extern IntPtr GetWindow(IntPtr h, uint cmd);
  [DllImport("user32.dll")] static extern int GetWindowLong(IntPtr h, int i);
  [DllImport("user32.dll")] static extern uint GetWindowThreadProcessId(IntPtr h, out uint pid);
  [DllImport("user32.dll", CharSet = CharSet.Unicode)] static extern int GetClassName(IntPtr h, StringBuilder s, int n);
  [DllImport("user32.dll")] static extern bool GetWindowRect(IntPtr h, out RECT r);
  [DllImport("user32.dll")] static extern bool SetWindowPos(IntPtr h, IntPtr after, int x, int y, int cx, int cy, uint f);
  [DllImport("user32.dll")] static extern bool ShowWindow(IntPtr h, int c);
  [DllImport("user32.dll")] static extern IntPtr MonitorFromPoint(POINT p, uint f);
  [DllImport("user32.dll")] static extern bool GetMonitorInfo(IntPtr m, ref MONITORINFO mi);
  [DllImport("user32.dll")] static extern short GetAsyncKeyState(int k);
  [DllImport("user32.dll")] static extern bool GetCursorPos(out POINT p);
  [DllImport("dwmapi.dll")] static extern int DwmGetWindowAttribute(IntPtr h, int a, out RECT r, int s);
  [DllImport("dwmapi.dll", EntryPoint = "DwmGetWindowAttribute")] static extern int DwmGetCloaked(IntPtr h, int a, out int v, int s);
  [DllImport("user32.dll")] static extern bool SetProcessDPIAware();
  [DllImport("user32.dll")] static extern bool SetProcessDpiAwarenessContext(IntPtr v);

  public static bool On = false;
  public static uint[] OwnPids = new uint[0];
  static List<IntPtr> order = new List<IntPtr>();
  static Dictionary<IntPtr, RECT> expected = new Dictionary<IntPtr, RECT>();
  static Dictionary<IntPtr, RECT> slots = new Dictionary<IntPtr, RECT>();
  static Dictionary<IntPtr, int> fights = new Dictionary<IntPtr, int>();
  static List<IntPtr> found;
  static List<RECT> panels;
  static bool wasDown = false;
  static EnumProc cb = new EnumProc(Collect);

  public static void Init() {
    try { if (SetProcessDpiAwarenessContext(new IntPtr(-4))) return; } catch { }
    try { SetProcessDPIAware(); } catch { }
  }

  static bool Collect(IntPtr h, IntPtr l) {
    if (!IsWindowVisible(h)) return true;
    uint pid; GetWindowThreadProcessId(h, out pid);
    if (Array.IndexOf(OwnPids, pid) >= 0) {
      RECT pr;
      if (!IsIconic(h) && GetWindowRect(h, out pr)) panels.Add(pr);
      return true;
    }
    if (IsIconic(h) || IsZoomed(h)) return true;
    if (GetWindowTextLength(h) == 0) return true;
    if (GetWindow(h, 4) != IntPtr.Zero) return true;
    int ex = GetWindowLong(h, -20);
    if ((ex & 0x80) != 0 || (ex & 0x08000000) != 0) return true;
    int st = GetWindowLong(h, -16);
    if ((st & 0x00040000) == 0) return true;
    int cl;
    if (DwmGetCloaked(h, 14, out cl, 4) == 0 && cl != 0) return true;
    StringBuilder sb = new StringBuilder(256);
    GetClassName(h, sb, 256);
    string c = sb.ToString();
    if (c == "Progman" || c == "WorkerW" || c == "Shell_TrayWnd" || c == "Shell_SecondaryTrayWnd" || c == "Windows.UI.Core.CoreWindow") return true;
    found.Add(h);
    return true;
  }

  static void Scan() {
    found = new List<IntPtr>();
    panels = new List<RECT>();
    EnumWindows(cb, IntPtr.Zero);
  }

  static POINT Center(RECT r) { POINT p; p.X = (r.L + r.R) / 2; p.Y = (r.T + r.B) / 2; return p; }
  static IntPtr MonOf(RECT r) { return MonitorFromPoint(Center(r), 2); }
  static long Area(RECT r) { return (long)Math.Max(0, r.R - r.L) * Math.Max(0, r.B - r.T); }
  static bool Contains(RECT r, POINT p) { return p.X >= r.L && p.X < r.R && p.Y >= r.T && p.Y < r.B; }
  static bool Same(RECT a, RECT b) { return Math.Abs(a.L - b.L) <= 2 && Math.Abs(a.T - b.T) <= 2 && Math.Abs(a.R - b.R) <= 2 && Math.Abs(a.B - b.B) <= 2; }
  static RECT R(int l, int t, int r, int b) { RECT x; x.L = l; x.T = t; x.R = r; x.B = b; return x; }

  // Área livre do monitor, sem o painel do StreamDeck LP
  static RECT FreeArea(IntPtr mon) {
    MONITORINFO mi = new MONITORINFO();
    mi.cbSize = Marshal.SizeOf(typeof(MONITORINFO));
    GetMonitorInfo(mon, ref mi);
    RECT a = mi.rcWork;
    foreach (RECT p in panels) {
      if (MonOf(p) != mon) continue;
      if (p.R <= a.L || p.L >= a.R || p.B <= a.T || p.T >= a.B) continue;
      RECT best = a; long bestA = -1;
      RECT[] cands = new RECT[] { R(a.L, a.T, p.L, a.B), R(p.R, a.T, a.R, a.B), R(a.L, a.T, a.R, p.T), R(a.L, p.B, a.R, a.B) };
      foreach (RECT c in cands) {
        if (c.R - c.L < 200 || c.B - c.T < 150) continue;
        long ar = Area(c);
        if (ar > bestA) { bestA = ar; best = c; }
      }
      if (bestA > 0) a = best;
    }
    return a;
  }

  static List<RECT> Layout(RECT a, int n) {
    List<RECT> res = new List<RECT>();
    if (n <= 0) return res;
    int rows = n <= 3 ? 1 : 2;
    int perRow = (n + rows - 1) / rows;
    int idx = 0;
    for (int r = 0; r < rows; r++) {
      int count = Math.Min(perRow, n - idx);
      int top = a.T + (a.B - a.T) * r / rows, bottom = a.T + (a.B - a.T) * (r + 1) / rows;
      for (int c = 0; c < count; c++) {
        int left = a.L + (a.R - a.L) * c / count, right = a.L + (a.R - a.L) * (c + 1) / count;
        res.Add(R(left, top, right, bottom));
        idx++;
      }
    }
    return res;
  }

  // Coloca a parte visível da janela no retângulo (desconta a borda invisível do Windows 10/11)
  static void Place(IntPtr h, RECT v) {
    RECT w, e;
    GetWindowRect(h, out w);
    int dl = 0, dt = 0, dr = 0, db = 0;
    if (DwmGetWindowAttribute(h, 9, out e, Marshal.SizeOf(typeof(RECT))) == 0) {
      dl = e.L - w.L; dt = e.T - w.T; dr = w.R - e.R; db = w.B - e.B;
      if (dl < 0 || dl > 20) dl = 0; if (dt < 0 || dt > 20) dt = 0; if (dr < 0 || dr > 20) dr = 0; if (db < 0 || db > 20) db = 0;
    }
    SetWindowPos(h, IntPtr.Zero, v.L - dl, v.T - dt, (v.R - v.L) + dl + dr, (v.B - v.T) + dt + db, 0x0004 | 0x0010 | 0x0200);
  }

  public static void Tile(bool restoreZoomed) {
    if (restoreZoomed) {
      Scan();
      List<IntPtr> z = new List<IntPtr>();
      EnumWindows(new EnumProc(delegate (IntPtr h, IntPtr l) {
        if (IsWindowVisible(h) && IsZoomed(h) && GetWindowTextLength(h) > 0 && GetWindow(h, 4) == IntPtr.Zero) {
          uint pid; GetWindowThreadProcessId(h, out pid);
          if (Array.IndexOf(OwnPids, pid) < 0) z.Add(h);
        }
        return true;
      }), IntPtr.Zero);
      foreach (IntPtr h in z) ShowWindow(h, 9);
    }
    Scan();
    order.RemoveAll(delegate (IntPtr h) { return !found.Contains(h); });
    for (int i = found.Count - 1; i >= 0; i--) if (!order.Contains(found[i])) order.Add(found[i]);
    Dictionary<IntPtr, List<IntPtr>> groups = new Dictionary<IntPtr, List<IntPtr>>();
    List<IntPtr> monOrder = new List<IntPtr>();
    foreach (IntPtr h in order) {
      RECT r; GetWindowRect(h, out r);
      IntPtr m = MonOf(r);
      if (!groups.ContainsKey(m)) { groups[m] = new List<IntPtr>(); monOrder.Add(m); }
      groups[m].Add(h);
    }
    expected.Clear(); slots.Clear();
    foreach (IntPtr m in monOrder) {
      List<IntPtr> g = groups[m];
      List<RECT> rects = Layout(FreeArea(m), g.Count);
      for (int i = 0; i < g.Count; i++) {
        Place(g[i], rects[i]);
        slots[g[i]] = rects[i];
        RECT a; GetWindowRect(g[i], out a);
        expected[g[i]] = a;
      }
    }
  }

  public static void Tick() {
    if (!On) return;
    bool down = (GetAsyncKeyState(1) & 0x8000) != 0;
    if (down) { wasDown = true; return; }
    Scan();
    bool changed = false;
    foreach (IntPtr h in found) if (!order.Contains(h)) changed = true;
    foreach (IntPtr h in order) if (!found.Contains(h)) changed = true;
    IntPtr moved = IntPtr.Zero;
    foreach (IntPtr h in found) {
      RECT e; if (!expected.TryGetValue(h, out e)) continue;
      RECT r; GetWindowRect(h, out r);
      if (!Same(r, e)) { moved = h; break; }
    }
    if (moved != IntPtr.Zero) {
      if (wasDown) {
        // arrastou: troca de lugar com a janela que estava onde o mouse soltou
        POINT p; GetCursorPos(out p);
        IntPtr target = IntPtr.Zero;
        foreach (KeyValuePair<IntPtr, RECT> kv in slots) if (kv.Key != moved && Contains(kv.Value, p)) { target = kv.Key; break; }
        int ia = order.IndexOf(moved), ib = order.IndexOf(target);
        if (target != IntPtr.Zero && ia >= 0 && ib >= 0) { order[ia] = target; order[ib] = moved; }
        fights.Remove(moved);
        changed = true;
      } else {
        // o próprio programa mudou de tamanho: tenta ajustar algumas vezes, depois desiste
        int f; fights.TryGetValue(moved, out f); fights[moved] = f + 1;
        if (f < 3) changed = true;
        else { RECT r; GetWindowRect(moved, out r); expected[moved] = r; }
      }
    }
    wasDown = false;
    if (changed) Tile(false);
  }
}
'@
function Load-Tiler {
  if ($script:tileReady) { return }
  Add-Type -TypeDefinition $script:tilerSrc
  [Tiler]::Init()
  [Tiler]::OwnPids = [uint32[]]$script:ownPids
  $script:tileReady = $true
}
function Handle-Line($line) {
  # divide só no primeiro TAB (no PowerShell 5, .Split([char]9, 2) não limita e cortava o resto)
  $ti = $line.IndexOf([char]9)
  if ($ti -lt 0) { $parts = @($line, '') } else { $parts = @($line.Substring(0, $ti), $line.Substring($ti + 1)) }
  if ($parts[0] -eq 'PIDS') { $script:ownPids = @($parts[1].Split(',') | ForEach-Object { [uint32]$_ }); return }
  if ($parts[0] -eq 'TL') {
    switch ($parts[1]) {
      'ON' { Load-Tiler; [Tiler]::On = $true; [Tiler]::Tile($true) }
      'OFF' { if ($script:tileReady) { [Tiler]::On = $false } }
      'ONCE' { Load-Tiler; [Tiler]::Tile($true) }
    }
    return
  }
    if ($parts[0] -eq 'FG') {
      $h = [IntPtr][long]$parts[1]
      [W32]::keybd_event(0x12, 0, 0, [UIntPtr]::Zero); [W32]::keybd_event(0x12, 0, 2, [UIntPtr]::Zero)
      if ([W32]::IsIconic($h)) { [void][W32]::ShowWindow($h, 9) }
      [void][W32]::SetForegroundWindow($h)
      return
    }
    if ($parts[0] -eq 'MS') {
      $m = $parts[1].Split([char]9)
      [void][W32]::SetCursorPos([int]$m[0], [int]$m[1])
      switch ($m[2]) {
        'down' { [W32]::mouse_event(2, 0, 0, 0, [UIntPtr]::Zero) }
        'up' { [W32]::mouse_event(4, 0, 0, 0, [UIntPtr]::Zero) }
        'click' { [W32]::mouse_event(2, 0, 0, 0, [UIntPtr]::Zero); [W32]::mouse_event(4, 0, 0, 0, [UIntPtr]::Zero) }
        'right' { [W32]::mouse_event(8, 0, 0, 0, [UIntPtr]::Zero); [W32]::mouse_event(16, 0, 0, 0, [UIntPtr]::Zero) }
        'dbl' { [W32]::mouse_event(2, 0, 0, 0, [UIntPtr]::Zero); [W32]::mouse_event(4, 0, 0, 0, [UIntPtr]::Zero); Start-Sleep -Milliseconds 40; [W32]::mouse_event(2, 0, 0, 0, [UIntPtr]::Zero); [W32]::mouse_event(4, 0, 0, 0, [UIntPtr]::Zero) }
      }
      return
    }
    if ($parts[0] -eq 'WH') {
      [W32]::mouse_event(0x800, 0, 0, [int]$parts[1], [UIntPtr]::Zero)
      return
    }
    if ($parts[0] -eq 'TX') {
      [System.Windows.Forms.SendKeys]::SendWait($parts[1])
      return
    }
    if ($parts[0] -eq 'SH') {
      if ($null -eq $script:shellApp) { $script:shellApp = New-Object -ComObject Shell.Application }
      switch ($parts[1]) {
        'ToggleDesktop' { $script:shellApp.ToggleDesktop() }
        'WindowSwitcher' { $script:shellApp.WindowSwitcher() }
        'FileRun' { $script:shellApp.FileRun() }
      }
      return
    }
    if ($parts[0] -eq 'KB') {
      $rest = $parts[1].Split([char]9)
      $mods = @()
      if ($rest[0]) { $mods = @($rest[0].Split(',') | ForEach-Object { [byte][int]$_ }) }
      $k = [byte][int]$rest[1]
      # tecla Windows (0x5B) é "estendida": sem isso o Windows pode abrir o Menu Iniciar
      foreach ($m in $mods) { $f = 0; if ($m -eq 0x5B) { $f = 1 }; [W32]::keybd_event($m, 0, $f, [UIntPtr]::Zero); Start-Sleep -Milliseconds 15 }
      [W32]::keybd_event($k, 0, 0, [UIntPtr]::Zero); Start-Sleep -Milliseconds 15
      [W32]::keybd_event($k, 0, 2, [UIntPtr]::Zero); Start-Sleep -Milliseconds 15
      for ($i = $mods.Count - 1; $i -ge 0; $i--) { $m = $mods[$i]; $f = 2; if ($m -eq 0x5B) { $f = 3 }; [W32]::keybd_event($m, 0, $f, [UIntPtr]::Zero) }
      return
    }
    if ($parts[0] -eq 'VK') {
      $c = [byte][int]$parts[1]
      [W32]::keybd_event($c, 0, 1, [UIntPtr]::Zero); [W32]::keybd_event($c, 0, 3, [UIntPtr]::Zero)
      return
    }
    if ($parts[0] -eq 'UT') {
      # texto exato: UT <hwnd|apps:lista> <base64>
      $r = $parts[1]; $ri = $r.IndexOf([char]9)
      $dst = $r.Substring(0, $ri)
      $txt = [System.Text.Encoding]::UTF8.GetString([Convert]::FromBase64String($r.Substring($ri + 1)))
      if ($dst.StartsWith('apps:')) { $h = [IntPtr][long][W32]::FindApp($dst.Substring(5)) } else { $h = [IntPtr][long]$dst }
      if ($dst.StartsWith('apps:') -and $h -eq [IntPtr]::Zero) { return }
      if ($h -ne [IntPtr]::Zero -and ([W32]::GetForegroundWindow() -ne $h -or [W32]::IsIconic($h))) {
        [W32]::keybd_event(0x12, 0, 0, [UIntPtr]::Zero); [W32]::keybd_event(0x12, 0, 2, [UIntPtr]::Zero)
        if ([W32]::IsIconic($h)) { [void][W32]::ShowWindow($h, 9); Start-Sleep -Milliseconds 250 }
        [void][W32]::SetForegroundWindow($h)
        Start-Sleep -Milliseconds 150
      }
      if (Load-Typer) { [Typer]::TypeText($txt) }
      else { $sk = ''; foreach ($ch in $txt.ToCharArray()) { if ([int]$ch -eq 13) { continue } elseif ([int]$ch -eq 10) { $sk += '{ENTER}' } elseif ('+^%~(){}[]'.IndexOf($ch) -ge 0) { $sk += '{' + $ch + '}' } else { $sk += $ch } }; [System.Windows.Forms.SendKeys]::SendWait($sk) }
      return
    }
    if ($parts[0] -eq 'AK') {
      # tecla de uma cena de programa: manda para a janela desse programa, mesmo minimizada ou atrás de outras
      $r = $parts[1]; $ri = $r.IndexOf([char]9)
      $h = [IntPtr][long][W32]::FindApp($r.Substring(0, $ri))
      if ($h -eq [IntPtr]::Zero) { return }
      if ([W32]::GetForegroundWindow() -ne $h -or [W32]::IsIconic($h)) {
        [W32]::keybd_event(0x12, 0, 0, [UIntPtr]::Zero); [W32]::keybd_event(0x12, 0, 2, [UIntPtr]::Zero)
        if ([W32]::IsIconic($h)) { [void][W32]::ShowWindow($h, 9); Start-Sleep -Milliseconds 250 }
        [void][W32]::SetForegroundWindow($h)
        Start-Sleep -Milliseconds 150
      }
      [System.Windows.Forms.SendKeys]::SendWait($r.Substring($ri + 1))
      return
    }
    $h = [IntPtr][long]$parts[0]
    if ($h -ne [IntPtr]::Zero -and [W32]::GetForegroundWindow() -ne $h) {
      [W32]::keybd_event(0x12, 0, 0, [UIntPtr]::Zero); [W32]::keybd_event(0x12, 0, 2, [UIntPtr]::Zero)
      if ([W32]::IsIconic($h)) { [void][W32]::ShowWindow($h, 9) }
      [void][W32]::SetForegroundWindow($h)
      Start-Sleep -Milliseconds 120
    }
    [System.Windows.Forms.SendKeys]::SendWait($parts[1])
}
# Um processo só faz tudo: vigia o programa em uso, envia teclas/mouse e organiza janelas
# leitor de verdade assíncrono (o [Console]::In do PowerShell 5 trava esperando a próxima linha)
$in = New-Object System.IO.StreamReader([Console]::OpenStandardInput(), (New-Object System.Text.UTF8Encoding($false)))
$task = $in.ReadLineAsync()
$last = ''; $names = @{}
$nextFg = [DateTime]::MinValue; $nextTile = [DateTime]::MinValue; $nextApps = [DateTime]::MinValue; $lastApps = $null
while ($true) {
  if ($task.Wait(40)) {
    $line = $task.Result
    if ($null -eq $line) { break }
    try { Handle-Line $line } catch {}
    $task = $in.ReadLineAsync()
  }
  $now = [DateTime]::Now
  if ($now -ge $nextFg) {
    $nextFg = $now.AddMilliseconds(350)
    try {
      $h = [W32]::GetForegroundWindow(); $p = [uint32]0
      [void][W32]::GetWindowThreadProcessId($h, [ref]$p)
      $n = $names[$p]
      if ($null -eq $n) { $n = ''; try { $n = (Get-Process -Id $p -ErrorAction Stop).ProcessName } catch {}; if ($names.Count -gt 300) { $names.Clear() }; $names[$p] = $n }
      $r = New-Object W32+RECT
      [void][W32]::GetWindowRect($h, [ref]$r)
      $o = "$h|$p|$n|" + $r.L + "," + $r.T + "," + $r.R + "," + $r.B
      if ($o -ne $last) { [Console]::Out.WriteLine($o); [Console]::Out.Flush(); $last = $o }
    } catch {}
  }
  if ($now -ge $nextApps) {
    $nextApps = $now.AddMilliseconds(2500)
    try {
      $an = @{}
      foreach ($p in [W32]::OpenPids()) {
        $n = $names[$p]
        if ($null -eq $n) { $n = ''; try { $n = (Get-Process -Id $p -ErrorAction Stop).ProcessName } catch {}; if ($names.Count -gt 300) { $names.Clear() }; $names[$p] = $n }
        if ($n) { $an[$n.ToLower()] = 1 }
      }
      $ao = 'APPS|' + ((@($an.Keys) | Sort-Object) -join ',')
      [Console]::Out.WriteLine($ao); [Console]::Out.Flush()
    } catch {}
  }
  if ($script:tileReady -and [Tiler]::On -and $now -ge $nextTile) {
    $nextTile = $now.AddMilliseconds(300)
    try { [Tiler]::Tick() } catch {}
  }
}
`;
const encPS = (code) => Buffer.from(code, 'utf16le').toString('base64');

// ---------- Organizar janelas lado a lado ----------
function getTiler() { return getSender(); }
function setTiling(on, quiet) {
  config.tileOn = !!on;
  saveConfig();
  allWindows().forEach(w => w.webContents.send('config-changed', config));
  if (!isWin) return { ok: false, error: 'Disponível só no Windows' };
  const p = on ? getTiler() : helperProc;
  if (p) p.stdin.write('TL\t' + (on ? 'ON' : 'OFF') + '\n');
  if (!quiet && win) win.webContents.send('toast', on ? 'Organizar janelas: automático (arraste uma janela para trocar de lugar)' : 'Organizar janelas: manual (mova as janelas como quiser)');
  return { ok: true };
}
function tileOnce() {
  if (!isWin) return { ok: false, error: 'Disponível só no Windows' };
  const p = getTiler();
  if (!p) return { ok: false, error: 'Não foi possível' };
  p.stdin.write('TL\tONCE\n');
  return { ok: true };
}

let helperProc = null;
let helperRestarts = 0;
let lastExternal = { hwnd: '0', name: '' };

// Processo auxiliar do Windows (um só, para gastar pouca memória)
function getSender() {
  if (!isWin) return null;
  if (helperProc && !helperProc.killed && helperProc.exitCode === null) return helperProc;
  try {
    // O script é grande demais para ir na linha de comando (limite do Windows: 32 mil letras): vai num arquivo .ps1
    const ps1 = path.join(app.getPath('userData'), 'ajudante.ps1');
    const body = '\uFEFF' + PS_HELPER.replace(/\r?\n/g, '\r\n');
    let cur = null;
    try { cur = fs.readFileSync(ps1, 'utf8'); } catch (e) {}
    if (cur !== body) fs.writeFileSync(ps1, body, 'utf8');
    const p = spawn('powershell.exe', ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-File', ps1], { windowsHide: true, stdio: ['pipe', 'pipe', 'pipe'] });
    helperProc = p;
    let errBuf = '', errLogged = 0;
    p.stderr.on('data', (d) => {
      errBuf += d.toString();
      if (errLogged < 3 && errBuf.length > 20) { errLogged++; logError('ajudante', errBuf.slice(0, 1500).trim()); errBuf = ''; }
    });
    let buf = '';
    p.stdout.on('data', (d) => {
      buf += d.toString();
      let i;
      while ((i = buf.indexOf('\n')) >= 0) {
        const line = buf.slice(0, i).trim(); buf = buf.slice(i + 1);
        if (line.startsWith('APPS|')) { helperAppsAt = Date.now(); setRunning(line.slice(5).split(',').filter(Boolean)); continue; }
        const [hwnd, pid, name, rc] = line.split('|');
        if (!name || Number(pid) === process.pid) continue; // ignora a nossa própria janela
        const rect = rc ? rc.split(',').map(Number) : null;
        const same = lastExternal.hwnd === hwnd && lastExternal.name === name;
        lastExternal = { hwnd, name, rect };
        if (win && !same) win.webContents.send('fg-app', name);
      }
    });
    p.stdin.on('error', () => {});
    p.on('exit', (code) => { logError('ajudante', 'O ajudante do Windows fechou (código ' + code + ')'); if (helperProc === p) helperProc = null; if (!quitting && ++helperRestarts <= 5) setTimeout(() => { if (!helperProc && !quitting) { getSender(); if (config.tileOn) helperProc && helperProc.stdin.write('TL\tON\n'); } }, 2000); });
    p.on('error', () => { if (helperProc === p) helperProc = null; });
    p.stdin.write('PIDS\t' + process.pid + '\n');
  } catch (e) { helperProc = null; logError('ajudante', 'Não abriu: ' + (e && e.message)); }
  return helperProc;
}
function startMonitor() { getSender(); }

let keyApps = null; // programas da cena da tecla apertada (cenas de programa)
function typeTextToApp(text) {
  const p = getSender();
  if (!p) return { ok: false, error: 'Disponível só no Windows' };
  const b64 = Buffer.from(String(text), 'utf8').toString('base64');
  if (keyApps && keyApps.length) {
    const open = !runningApps || runningApps.some(n => keyApps.some(a => a === n || (a.length >= 4 && n.includes(a))));
    if (!open) return { ok: false, error: 'O programa desta cena não está aberto' };
    p.stdin.write('UT\tapps:' + keyApps.join(',') + '\t' + b64 + '\n');
    return { ok: true };
  }
  // sem janela conhecida: digita na janela que está na frente (onde o cursor está)
  p.stdin.write('UT\t' + (lastExternal.hwnd || '0') + '\t' + b64 + '\n');
  return { ok: true };
}
function sendKeysToApp(keys) {
  const p = getSender();
  if (!p) return { ok: false, error: 'Disponível só no Windows' };
  if (keyApps && keyApps.length) {
    const open = !runningApps || runningApps.some(n => keyApps.some(a => a === n || (a.length >= 4 && n.includes(a))));
    if (!open) return { ok: false, error: 'O programa desta cena não está aberto' };
    p.stdin.write('AK\t' + keyApps.join(',') + '\t' + keys.replace(/[\r\n]+/g, '{ENTER}') + '\n');
    return { ok: true };
  }
  // sem janela conhecida: manda para a janela que está na frente
  p.stdin.write((lastExternal.hwnd || '0') + '\t' + keys.replace(/[\r\n]+/g, '{ENTER}') + '\n');
  return { ok: true };
}

// Converte "Control+Shift+S" para o formato do SendKeys ("^+s")
// Ações do Windows feitas direto (sem simular teclas, mais confiável)
function winAction(action) {
  if (!isWin) return { ok: false, error: 'Disponível só no Windows' };
  const run = (file, args) => { const c = spawn(file, args || [], { detached: true, stdio: 'ignore' }); c.on('error', () => {}); c.unref(); };
  const sh = (m) => { const p = getSender(); if (!p) return { ok: false, error: 'Não foi possível' }; p.stdin.write('SH\t' + m + '\n'); return { ok: true }; };
  switch (action) {
    case 'desktop': return sh('ToggleDesktop');
    case 'taskview': return sh('WindowSwitcher');
    case 'run': return sh('FileRun');
    case 'explorer': run('explorer.exe'); return { ok: true };
    case 'settings': shell.openExternal('ms-settings:'); return { ok: true };
    case 'taskmgr': exec('start "" taskmgr', { windowsHide: true }); return { ok: true };
    case 'snip': shell.openExternal('ms-screenclip:'); return { ok: true };
    case 'lock': run('rundll32.exe', ['user32.dll,LockWorkStation']); return { ok: true };
    case 'clipboard': return sendRawCombo('Super+V');
    case 'emoji': return sendRawCombo('Super+Period');
    case 'downloads': run('explorer.exe', ['shell:Downloads']); return { ok: true };
    case 'documents': run('explorer.exe', ['shell:Personal']); return { ok: true };
    case 'pictures': run('explorer.exe', ['shell:My Pictures']); return { ok: true };
    case 'recycle': run('explorer.exe', ['shell:RecycleBinFolder']); return { ok: true };
    case 'calc': run('calc.exe'); return { ok: true };
    case 'notepad': run('notepad.exe'); return { ok: true };
    case 'tile': return setTiling(!config.tileOn);
    case 'tileonce': if (config.tileOn) setTiling(false, true); return tileOnce();
    // agem na janela que estava em uso no PC (Explorador, área de trabalho, programa)
    case 'newfolder': return sendKeysToApp('^+n');
    case 'copy': return sendKeysToApp('^c');
    case 'paste': return sendKeysToApp('^v');
    case 'cut': return sendKeysToApp('^x');
    case 'undo': return sendKeysToApp('^z');
    case 'redo': return sendKeysToApp('^y');
    case 'selectall': return sendKeysToApp('^a');
    case 'del': return sendKeysToApp('{DEL}');
    case 'rename': return sendKeysToApp('{F2}');
    default: return { ok: false, error: 'Ação desconhecida' };
  }
}

// Atalhos com a tecla Windows (SendKeys não tem a tecla Windows): envia direto
const VK_NAMES = { Tab: 0x09, Enter: 0x0D, Escape: 0x1B, Space: 0x20, PageUp: 0x21, PageDown: 0x22, End: 0x23, Home: 0x24,
  Left: 0x25, Up: 0x26, Right: 0x27, Down: 0x28, PrintScreen: 0x2C, Insert: 0x2D, Delete: 0x2E, Period: 0xBE, Comma: 0xBC,
  Plus: 0xBB, Minus: 0xBD, Semicolon: 0xBA, '.': 0xBE, ',': 0xBC, ';': 0xBA };
function accelToVk(acc) {
  const parts = String(acc || '').split('+').filter(Boolean);
  const key = parts.pop();
  let vk = VK_NAMES[key];
  if (!vk && /^[A-Z0-9]$/i.test(key)) vk = key.toUpperCase().charCodeAt(0);
  if (!vk && /^F\d{1,2}$/i.test(key)) vk = 0x6F + parseInt(key.slice(1), 10);
  if (!vk) return null;
  const mods = parts.map(m => ({ Control: 0x11, Ctrl: 0x11, Shift: 0x10, Alt: 0x12, Super: 0x5B, Win: 0x5B, Meta: 0x5B })[m]).filter(Boolean);
  return { mods, vk };
}
function sendRawCombo(acc) {
  const c = accelToVk(acc);
  if (!c) return { ok: false, error: 'Atalho não suportado: ' + acc };
  const p = getSender();
  if (!p) return { ok: false, error: 'Disponível só no Windows' };
  p.stdin.write('KB\t' + c.mods.join(',') + '\t' + c.vk + '\n');
  return { ok: true };
}

function accelToSendKeys(acc) {
  const parts = String(acc || '').split('+').filter(Boolean);
  if (!parts.length) return '';
  const key = parts.pop();
  let mods = '';
  parts.forEach(m => { if (/^(Control|Ctrl)$/i.test(m)) mods += '^'; else if (/^Shift$/i.test(m)) mods += '+'; else if (/^Alt$/i.test(m)) mods += '%'; });
  const map = { Enter: '{ENTER}', Tab: '{TAB}', Space: ' ', Escape: '{ESC}', Backspace: '{BACKSPACE}', Delete: '{DELETE}', Insert: '{INSERT}',
    Home: '{HOME}', End: '{END}', PageUp: '{PGUP}', PageDown: '{PGDN}', Up: '{UP}', Down: '{DOWN}', Left: '{LEFT}', Right: '{RIGHT}',
    Plus: '{ADD}', Minus: '{SUBTRACT}', Period: '.', Comma: ',', Semicolon: ';', Quote: "'", Equal: '=', Slash: '/', '+': '{+}', '^': '{^}', '%': '{%}', '~': '{~}', '(': '{(}', ')': '{)}', '{': '{{}', '}': '{}}', '[': '{[}', ']': '{]}' };
  let k = map[key];
  if (!k && /^F\d{1,2}$/i.test(key)) k = '{' + key.toUpperCase() + '}';
  if (!k && /^num\d$/i.test(key)) k = key.slice(3);
  if (!k) k = key.length === 1 ? key.toLowerCase() : key;
  return mods + k;
}

function escapeSendKeys(text) {
  return String(text).replace(/[+^%~(){}\[\]]/g, (c) => '{' + c + '}');
}

// Teclas de mídia e volume (códigos virtuais do Windows)
const MEDIA_VK = { playpause: 0xB3, next: 0xB0, prev: 0xB1, stop: 0xB2, volup: 0xAF, voldown: 0xAE, mute: 0xAD };
function sendMedia(action) {
  const vk = MEDIA_VK[action];
  if (!vk) return { ok: false, error: 'Ação de mídia desconhecida' };
  const p = getSender();
  if (!p) return { ok: false, error: 'Disponível só no Windows' };
  p.stdin.write('VK\t' + vk + '\n');
  return { ok: true };
}

const sleep = (ms) => new Promise(r => setTimeout(r, ms));

// Lista as janelas de programas abertos
const iconCacheMain = new Map();
function listOpenWindows(noIcons) {
  return new Promise((resolve) => {
    if (!isWin) return resolve([]);
    const ps = "Get-Process | Where-Object { $_.MainWindowHandle -ne 0 -and $_.MainWindowTitle } | " +
      "Select-Object Id, ProcessName, MainWindowTitle, @{n='Hwnd';e={[long]$_.MainWindowHandle}}, Path | ConvertTo-Json -Compress";
    const p = spawn('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', ps], { windowsHide: true });
    let out = '';
    p.stdout.on('data', d => out += d.toString());
    p.on('error', () => resolve([]));
    p.on('exit', async () => {
      let list = [];
      try { list = JSON.parse(out || '[]'); if (!Array.isArray(list)) list = [list]; } catch (e) { list = []; }
      list = list.filter(w => w.Id !== process.pid && !/^(TextInputHost|ApplicationFrameHost|SystemSettings|ShellExperienceHost)$/i.test(w.ProcessName));
      for (const w of list) {
        if (noIcons) continue;
        if (w.Path && !iconCacheMain.has(w.Path)) {
          try { const img = await app.getFileIcon(w.Path, { size: 'normal' }); iconCacheMain.set(w.Path, img.isEmpty() ? null : img.toDataURL()); }
          catch (e) { iconCacheMain.set(w.Path, null); }
        }
        w.icon = w.Path ? iconCacheMain.get(w.Path) : null;
      }
      resolve(list.map(w => ({ pid: w.Id, name: w.ProcessName, title: w.MainWindowTitle, hwnd: String(w.Hwnd), icon: w.icon })));
    });
  });
}

// Traz para frente (e restaura se estiver minimizado) a janela do programa da cena
async function focusApp(apps) {
  if (!isWin) return { ok: false, error: 'Disponível só no Windows' };
  const want = String(apps || '').split(',').map(x => x.trim().toLowerCase().replace(/\.exe$/, '')).filter(Boolean);
  if (!want.length) return { ok: false };
  const list = await listOpenWindows(true);
  const n = (w) => String(w.name || '').toLowerCase();
  const hit = list.find(w => want.includes(n(w))) || list.find(w => want.some(a => a.length >= 4 && n(w).includes(a)));
  if (!hit) return { ok: false, notOpen: true };
  activateWindow(hit.hwnd);
  return { ok: true, name: hit.name };
}

function activateWindow(hwnd) {
  const p = getSender();
  if (!p) return false;
  p.stdin.write('FG\t' + hwnd + '\n');
  return true;
}

// ---------- Captura de tela ----------
function stamp() {
  const d = new Date(), p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}-${p(d.getMinutes())}-${p(d.getSeconds())}`;
}

async function grabDisplay(display) {
  const w = Math.round(display.size.width * display.scaleFactor), h = Math.round(display.size.height * display.scaleFactor);
  const sources = await desktopCapturer.getSources({ types: ['screen'], thumbnailSize: { width: w, height: h } });
  const src = sources.find(s => String(s.display_id) === String(display.id)) || sources[0];
  if (!src) throw new Error('Não foi possível capturar a tela');
  return src.thumbnail;
}

function selectArea(display, img) {
  return new Promise((resolve) => {
    const b = display.bounds;
    const cw = new BrowserWindow({
      x: b.x, y: b.y, width: b.width, height: b.height, frame: false, resizable: false, movable: false,
      alwaysOnTop: true, skipTaskbar: true, fullscreenable: false, show: false, backgroundColor: '#000000',
      webPreferences: { preload: path.join(__dirname, 'preload-capture.js'), contextIsolation: true, nodeIntegration: false }
    });
    cw.setAlwaysOnTop(true, 'screen-saver');
    let finished = false;
    const done = (_e, rect) => {
      if (finished) return; finished = true;
      ipcMain.removeListener('cap-done', done);
      try { cw.close(); } catch (e) {}
      resolve(rect);
    };
    ipcMain.on('cap-done', done);
    cw.on('closed', () => done(null, null));
    cw.loadFile(path.join(__dirname, 'capture.html')).then(() => {
      cw.webContents.send('cap-image', img.toDataURL());
      cw.setBounds(b);
      cw.show(); cw.focus();
    });
  });
}

let lastCapPng = null;
async function takeScreenshot(key, forPhone) {
  const mode = key.capMode || 'full';
  const folder = (key.target || '').trim() || path.join(app.getPath('pictures'), 'StreamDeck LP');
  const wasVisible = win && win.isVisible();
  if (wasVisible && key.capHidePanel !== false) { win.hide(); await sleep(250); }
  let img;
  try {
    const display = screen.getDisplayNearestPoint(screen.getCursorScreenPoint());
    img = await grabDisplay(display);
    if (mode === 'area') {
      const r = await selectArea(display, img);
      if (!r) return { ok: false, canceled: true, error: 'Captura cancelada' };
      const sx = img.getSize().width / r.vw, sy = img.getSize().height / r.vh;
      img = img.crop({ x: Math.round(r.x * sx), y: Math.round(r.y * sy), width: Math.max(1, Math.round(r.w * sx)), height: Math.max(1, Math.round(r.h * sy)) });
    }
  } finally {
    if (wasVisible && key.capHidePanel !== false) win.showInactive();
  }
  let file = null;
  if (forPhone) lastCapPng = img.toPNG();
  if (key.capSave !== false) {
    fs.mkdirSync(folder, { recursive: true });
    file = path.join(folder, 'Captura ' + stamp() + '.png');
    fs.writeFileSync(file, img.toPNG());
  }
  if (key.capClipboard !== false) {
    try {
      if (typeof clipboard.writeImage === 'function') clipboard.writeImage(img);
      else {
        const { ClipboardItem } = require('electron');
        await clipboard.write([new ClipboardItem({ 'image/png': new Blob([img.toPNG()], { type: 'image/png' }) })]);
      }
    } catch (e) { /* se não der para copiar, o arquivo continua salvo */ }
  }
  if (file && key.capOpen) shell.openPath(file);
  return { ok: true, message: file ? 'Captura salva em ' + folder : 'Captura copiada', file };
}

// ---------- Ações das teclas ----------
function splitArgs(str) {
  if (!str) return [];
  const out = [];
  const re = /"([^"]*)"|(\S+)/g;
  let m;
  while ((m = re.exec(str))) out.push(m[1] !== undefined ? m[1] : m[2]);
  return out;
}

function normalizeUrl(u) {
  u = (u || '').trim();
  if (!u) return u;
  if (!/^[a-z][a-z0-9+.-]*:/i.test(u)) u = 'https://' + u;
  return u;
}

// Abre maximizado usando o "start /max" do Windows
function startMaximized(target, args, cwd) {
  const q = (x) => '"' + String(x).replace(/"/g, '') + '"';
  const line = 'start "" /max ' + q(target) + (args ? ' ' + args : '');
  const child = spawn('cmd.exe', ['/d', '/s', '/c', '"' + line + '"'], {
    cwd: cwd && fs.existsSync(cwd) ? cwd : app.getPath('home'),
    detached: true, stdio: 'ignore', windowsHide: true, windowsVerbatimArguments: true
  });
  child.on('error', () => {});
  child.unref();
}

function wantsMax(key) {
  if (key.winState === 'max') return true;
  if (key.winState === 'normal') return false;
  return config.openMaximized !== false;
}

async function runAction(key) {
  if (!key || !key.type) return { ok: false, error: 'Tecla vazia' };
  const target = (key.target || '').trim();
  try {
    if (isWin && wantsMax(key) && ['program', 'folder', 'file', 'site', 'multi'].includes(key.type)) {
      if (key.type === 'multi') {
        const lines = target.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
        for (const line of lines) {
          startMaximized(/^(https?:|www\.)/i.test(line) ? normalizeUrl(line) : line, '', null);
          await new Promise(r => setTimeout(r, 250));
        }
        return { ok: true };
      }
      if (!target) return { ok: false, error: 'Nenhum caminho definido' };
      if (key.type !== 'site' && !fs.existsSync(target)) return { ok: false, error: 'Não encontrado: ' + target };
      const t = key.type === 'site' ? normalizeUrl(target) : target;
      const cwd = key.type === 'program' ? (key.cwd || path.dirname(target)) : null;
      startMaximized(t, key.type === 'program' ? key.args : '', cwd);
      return { ok: true };
    }
    if (key.type === 'media') return sendMedia(key.media || key.target);
    if (key.type === 'winaction') return winAction(key.winAction || key.target);
    if (key.type === 'screenshot') return await takeScreenshot(key);
    if (key.type === 'macro') {
      const steps = Array.isArray(key.steps) ? key.steps : [];
      if (!steps.length) return { ok: false, error: 'A macro não tem passos' };
      for (const st of steps) {
        if (!st || !st.type) continue;
        if (st.type === 'wait') { await sleep(Math.max(0, Math.min(60000, (parseFloat(st.target) || 1) * 1000))); continue; }
        const r = await runAction(Object.assign({ winState: key.winState }, st));
        if (!r.ok) return { ok: false, error: 'Passo "' + (st.target || st.media || st.type) + '": ' + r.error };
        // tempo entre os passos (escolhido na tecla); programas, pastas e sites ganham um pouco mais
        const gap = key.stepDelay != null ? Math.max(0, Math.min(10000, parseFloat(key.stepDelay) * 1000 || 0)) : 150;
        await sleep(st.type === 'hotkey' || st.type === 'text' || st.type === 'media' ? gap : Math.max(gap, 400));
      }
      return { ok: true };
    }
    if (key.type === 'hotkey' && /(^|\+)(Super|Win|Meta)\+/i.test(String(key.target || ''))) {
      return sendRawCombo(String(key.target).split(/\s*,\s*/)[0]);
    }
    if (key.type === 'hotkey') {
      const seq = String(key.target || '').split(/\s*,\s*/).filter(Boolean).map(accelToSendKeys).join('');
      if (!seq) return { ok: false, error: 'Nenhum atalho definido' };
      return sendKeysToApp(seq);
    }
    if (key.type === 'text') {
      if (!key.target) return { ok: false, error: 'Nenhum texto definido' };
      return typeTextToApp(key.target);
    }
    switch (key.type) {
      case 'program': {
        if (!target) return { ok: false, error: 'Nenhum programa definido' };
        if (isWin && isAdvertised(target)) {
          // Tecla antiga que guardou o ícone do Installer: abre pelo atalho do Menu Iniciar
          const a = scanInstalledApps().find(x => x.advTarget && x.advTarget.toLowerCase() === target.toLowerCase());
          if (a) { const err = await shell.openPath(a.lnk); return err ? { ok: false, error: err } : { ok: true }; }
        }
        const args = splitArgs(key.args);
        if (args.length === 0 && !/\.exe$/i.test(target)) {
          const err = await shell.openPath(target);
          return err ? { ok: false, error: err } : { ok: true };
        }
        if (!fs.existsSync(target)) return { ok: false, error: 'Arquivo não encontrado: ' + target };
        const child = spawn(target, args, {
          cwd: key.cwd || path.dirname(target),
          detached: true,
          stdio: 'ignore',
          windowsHide: false
        });
        child.on('error', () => {});
        child.unref();
        return { ok: true };
      }
      case 'folder':
      case 'file': {
        if (!target) return { ok: false, error: 'Nenhum caminho definido' };
        const err = await shell.openPath(target);
        return err ? { ok: false, error: err } : { ok: true };
      }
      case 'site': {
        const url = normalizeUrl(target);
        if (!url) return { ok: false, error: 'Nenhum endereço definido' };
        await shell.openExternal(url);
        return { ok: true };
      }
      case 'command': {
        if (!target) return { ok: false, error: 'Nenhum comando definido' };
        const child = exec(target, { cwd: key.cwd || app.getPath('home'), windowsHide: !key.showConsole });
        child.on('error', () => {});
        child.unref && child.unref();
        return { ok: true };
      }
      case 'multi': {
        // Várias linhas, cada uma é um caminho, site ou programa
        const lines = target.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
        for (const line of lines) {
          if (/^(https?:|www\.)/i.test(line)) await shell.openExternal(normalizeUrl(line));
          else await shell.openPath(line);
          await new Promise(r => setTimeout(r, 250));
        }
        return { ok: true };
      }
      default:
        return { ok: false, error: 'Tipo desconhecido' };
    }
  } catch (e) {
    return { ok: false, error: String(e && e.message || e) };
  }
}

// Sem roubar o foco: clicar no painel não tira o foco do programa (como um Stream Deck de verdade)
function applyFocusable(needInput, target) {
  if (!isWin) return;
  const list = target ? [target] : allWindows();
  list.forEach(w => {
    if (!w || w.isDestroyed() || w.isMinimized()) return;
    const focusable = needInput || config.noFocus === false;
    // Só mexe quando muda: trocar o "foco" da janela sem necessidade fazia o Windows jogar o painel para trás
    if (w.__sdFocusable !== focusable) {
      // Fechou a janela de editar com o painel em uso: no Windows, tirar o foco de uma janela ativa
      // a escondia atrás das outras (parecia que o programa fechava). Espera o painel perder o foco.
      if (!focusable && w.isFocused()) {
        if (!w.__sdBlurWait) {
          w.__sdBlurWait = true;
          w.once('blur', () => { w.__sdBlurWait = false; if (!w.isDestroyed() && w.__sdWantFocusable === false) applyFocusable(false, w); });
        }
        w.__sdWantFocusable = false;
        return;
      }
      w.__sdWantFocusable = focusable;
      const wasVisible = w.isVisible();
      w.setFocusable(focusable);
      w.__sdFocusable = focusable;
      // se o Windows esconder o painel ao trocar o modo de foco, mostra de novo (sem roubar o foco)
      if (!focusable && wasVisible) setTimeout(() => {
        if (w.isDestroyed() || w.isMinimized()) return;
        if (!w.isVisible()) w.showInactive();
      }, 30);
    }
    if (focusable && needInput) w.focus();
  });
}

// ---------- Ícone de arquivos e atalhos ----------
// O Windows devolve o ícone genérico (folha com seta) para atalhos .lnk.
// Então o ícone vem do que o atalho aponta: o ícone escolhido no atalho, ou o programa.
// Atalhos de programas como o CorelDRAW e o Office apontam para C:\Windows\Installer\{...}:
// lá fica o arquivo de ícone do programa, que também serve.
function iconCandidates(p) {
  const out = [];
  if (isWin && /\.lnk$/i.test(p)) {
    let lnk = null;
    try { lnk = shell.readShortcutLink(p); } catch (e) {}
    const env = (x) => String(x || '').replace(/%([^%]+)%/g, (m, v) => process.env[v] || m);
    if (lnk) {
      const ic = env(lnk.icon), tg = env(lnk.target);
      if (ic && fs.existsSync(ic)) out.push(ic);
      if (tg && fs.existsSync(tg)) out.push(tg);
    }
  }
  out.push(p);
  return out;
}

async function bestFileIcon(p, size) {
  for (const c of iconCandidates(p)) {
    try {
      if (/\.ico$/i.test(c)) {
        let img = nativeImage.createFromPath(c);
        if (!img.isEmpty()) {
          const px = size === 'large' ? 64 : 32;
          if (img.getSize().width > px) img = img.resize({ width: px, quality: 'best' });
          return img.toDataURL();
        }
      }
      const img = await app.getFileIcon(c, { size });
      if (!img.isEmpty()) return img.toDataURL();
    } catch (e) {}
  }
  return null;
}

function isAdvertised(target) { return /\\windows\\installer\\/i.test(String(target || '')); }

// ---------- Logo de um site (baixado na hora, só neste computador) ----------
async function siteLogo(input) {
  let u = String(input || '').trim();
  if (!u) throw new Error('Digite o endereço do site');
  if (!/^[a-z]+:\/\//i.test(u)) u = 'https://' + u;
  let host;
  try { host = new URL(u).hostname; } catch (e) { throw new Error('Endereço inválido'); }
  if (!host || !host.includes('.')) throw new Error('Endereço inválido');
  const bare = host.replace(/^www\./, '');
  const sources = [
    `https://${host}/apple-touch-icon.png`,
    `https://www.${bare}/apple-touch-icon.png`,
    `https://www.google.com/s2/favicons?sz=256&domain_url=${encodeURIComponent('https://' + host)}`,
    `https://icons.duckduckgo.com/ip3/${bare}.ico`,
    `https://${host}/favicon.ico`,
  ];
  const get = async (url) => {
    const ctl = new AbortController();
    const t = setTimeout(() => ctl.abort(), 8000);
    try {
      const res = await net.fetch(url, { signal: ctl.signal, headers: { 'User-Agent': 'Mozilla/5.0 StreamDeck-LP/' + app.getVersion() } });
      if (!res.ok) return null;
      const buf = Buffer.from(await res.arrayBuffer());
      const img = nativeImage.createFromBuffer(buf);
      if (img.isEmpty()) return null;
      return img;
    } catch (e) { return null; } finally { clearTimeout(t); }
  };
  const imgs = (await Promise.all([...new Set(sources)].map(get))).filter(Boolean);
  if (!imgs.length) throw new Error('Não achei o logo desse site. Confira o endereço ou use uma imagem sua');
  // Fica com a maior imagem (melhor qualidade)
  let best = imgs.sort((a, b) => b.getSize().width - a.getSize().width)[0];
  if (best.getSize().width > 192) best = best.resize({ width: 192, quality: 'best' });
  return best.toDataURL();
}

// ---------- Programas instalados (atalhos do Menu Iniciar) ----------
let appsCache = null;
function scanInstalledApps() {
  if (appsCache) return appsCache;
  const roots = [];
  if (isWin) {
    if (process.env.ProgramData) roots.push(path.join(process.env.ProgramData, 'Microsoft', 'Windows', 'Start Menu', 'Programs'));
    if (process.env.APPDATA) roots.push(path.join(process.env.APPDATA, 'Microsoft', 'Windows', 'Start Menu', 'Programs'));
  }
  const skip = /(uninstall|desinstal|remove|readme|leia-me|help|ajuda|manual|license|licen|website|site da web|documenta)/i;
  const seen = new Map();
  const walk = (dir, depth) => {
    if (depth > 5) return;
    let items = [];
    try { items = fs.readdirSync(dir, { withFileTypes: true }); } catch (e) { return; }
    for (const it of items) {
      const full = path.join(dir, it.name);
      if (it.isDirectory()) { walk(full, depth + 1); continue; }
      if (!/\.lnk$/i.test(it.name)) continue;
      const name = it.name.replace(/\.lnk$/i, '');
      if (skip.test(name)) continue;
      let lnk;
      try { lnk = shell.readShortcutLink(full); } catch (e) { continue; }
      const target = lnk && lnk.target;
      if (!target || !/\.exe$/i.test(target)) continue;
      if (skip.test(path.basename(target))) continue;
      const k = name.toLowerCase();
      if (seen.has(k)) continue;
      // Atalho "anunciado" (CorelDRAW, Office...): o alvo é só o ícone guardado em
      // C:\Windows\Installer. Para abrir o programa de verdade, a tecla abre o próprio atalho.
      if (isAdvertised(target)) seen.set(k, { name, target: full, args: '', cwd: '', lnk: full, advTarget: target });
      else seen.set(k, { name, target, args: lnk.args || '', cwd: lnk.cwd || '', lnk: full });
    }
  };
  roots.forEach(r => walk(r, 0));
  appsCache = Array.from(seen.values()).sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
  return appsCache;
}

// ---------- Celular (controle pela rede Wi-Fi) ----------
let configRev = 1;
let remoteServer = null;
let remotePort = 0;

// Endereços do PC: Wi-Fi/cabo de rede e o do celular ligado no cabo USB (ancoragem USB)
const USB_NAME = /usb|rndis|ndis|apple mobile|iphone|android|ancoragem|tether/i;
const USB_IP = /^(192\.168\.42\.|192\.168\.(?:44|49|129)\.|172\.20\.10\.)/;
function localAddrs() {
  const out = [];
  Object.entries(os.networkInterfaces()).forEach(([name, list]) => (list || []).forEach(a => {
    if (a.family === 'IPv4' && !a.internal) out.push({ ip: a.address, usb: USB_NAME.test(name) || USB_IP.test(a.address), name });
  }));
  // USB primeiro (quando existe é porque o celular está no cabo), depois rede doméstica
  const score = (x) => (x.usb ? 2 : 0) + (/^192\.168\./.test(x.ip) ? 1 : 0);
  return out.sort((a, b) => score(b) - score(a));
}
function localIPs() { return localAddrs().map(a => a.ip); }
// Quem está do outro lado do cabo USB: ADB (chega como 127.0.0.1) ou a rede da ancoragem USB
function cablePeer(ip) {
  ip = String(ip).replace(/^::ffff:/, '');
  if (ip === '127.0.0.1' || ip === '::1') return true;
  const p24 = (x) => x.split('.').slice(0, 3).join('.');
  return localAddrs().some(a => a.usb && USB_IP.test(a.ip) && p24(a.ip) === p24(ip));
}

// ---------- Celular pelo cabo USB com ADB (Android) ----------
let adbState = { found: false, status: 'off', device: '' };
let adbTimer = null, adbBusy = false, adbDownloading = false;
function adbCandidates() {
  const la = process.env.LOCALAPPDATA || '';
  return [
    path.join(app.getPath('userData'), 'platform-tools', 'adb.exe'),
    path.join(la, 'Android', 'Sdk', 'platform-tools', 'adb.exe'),
    'C:\\platform-tools\\adb.exe',
    'C:\\adb\\adb.exe'
  ];
}
function findAdb() {
  for (const p of adbCandidates()) { try { if (fs.existsSync(p)) return p; } catch (e) {} }
  // no PATH do Windows
  for (const d of String(process.env.PATH || '').split(path.delimiter)) {
    try { const p = path.join(d, isWin ? 'adb.exe' : 'adb'); if (d && fs.existsSync(p)) return p; } catch (e) {}
  }
  return null;
}
function runAdb(adb, args) {
  return new Promise((resolve) => {
    const { execFile } = require('child_process');
    execFile(adb, args, { windowsHide: true, timeout: 8000 }, (err, out) => resolve({ err, out: String(out || '') }));
  });
}
function sendAdbState() { if (win && !win.isDestroyed()) win.webContents.send('adb-state', adbState); }
async function adbTick() {
  if (adbBusy) return;
  adbBusy = true;
  try {
    const adb = findAdb();
    const prev = JSON.stringify(adbState);
    if (!adb) adbState = { found: false, status: 'noadb', device: '' };
    else {
      const port = remotePort || (parseInt((config.remote || {}).port, 10) || 5225);
      const d = await runAdb(adb, ['devices', '-l']);
      const lines = d.out.split(/\r?\n/).slice(1).map(l => l.trim()).filter(Boolean);
      const ok = lines.find(l => /\sdevice(\s|$)/.test(l));
      const unauth = lines.find(l => /unauthorized/.test(l));
      if (ok) {
        const m = ok.match(/model:(\S+)/);
        const r = await runAdb(adb, ['reverse', 'tcp:' + port, 'tcp:' + port]);
        adbState = { found: true, status: r.err ? 'error' : 'ok', device: m ? m[1].replace(/_/g, ' ') : 'Android' };
      } else adbState = { found: true, status: unauth ? 'unauthorized' : 'nodevice', device: '' };
    }
    if (JSON.stringify(adbState) !== prev) {
      sendAdbState();
      if (adbState.status === 'ok' && win) win.webContents.send('toast', '📱 Celular conectado pelo cabo USB (' + adbState.device + ')');
    }
  } catch (e) { logError('adb', e); }
  adbBusy = false;
}
function applyAdb() {
  const on = !!(config.remote && config.remote.enabled && config.remote.adb !== false);
  if (on && !adbTimer) { adbTick(); adbTimer = setInterval(adbTick, 4000); }
  if (!on && adbTimer) { clearInterval(adbTimer); adbTimer = null; adbState = { found: !!findAdb(), status: 'off', device: '' }; sendAdbState(); }
}
// Baixa o ADB oficial do Google (platform-tools) para a pasta do programa
async function downloadAdb() {
  if (!isWin) return { ok: false, error: 'Disponível só no Windows' };
  if (adbDownloading) return { ok: false, error: 'Já está baixando' };
  adbDownloading = true;
  try {
    const url = 'https://dl.google.com/android/repository/platform-tools-latest-windows.zip';
    const r = await net.fetch(url);
    if (!r.ok) throw new Error('Download falhou (' + r.status + ')');
    const buf = Buffer.from(await r.arrayBuffer());
    if (buf.length < 1000000) throw new Error('Arquivo baixado incompleto');
    const zip = path.join(os.tmpdir(), 'sdlp-platform-tools.zip');
    fs.writeFileSync(zip, buf);
    await expandZip(zip, app.getPath('userData'));
    try { fs.unlinkSync(zip); } catch (e) {}
    if (!findAdb()) throw new Error('ADB não encontrado depois de baixar');
    adbTick();
    return { ok: true };
  } catch (e) { logError('adb-download', e); return { ok: false, error: e.message }; }
  finally { adbDownloading = false; }
}

function remoteInfo() {
  const r = config.remote || {};
  return {
    enabled: !!r.enabled, running: !!remoteServer, hasPass: !!r.passHash, devices: (r.sessions || []).filter(x => x.exp > Date.now()).length, port: remotePort || r.port, token: r.token,
    urls: remoteServer ? localIPs().map(ip => `http://${ip}:${remotePort}/?k=${r.token}`) : [],
    addrs: remoteServer ? localAddrs().map(a => ({ url: `http://${a.ip}:${remotePort}/?k=${r.token}`, usb: a.usb, name: a.name })) : [],
    adb: Object.assign({ enabled: r.adb !== false, url: remoteServer ? `http://127.0.0.1:${remotePort}/?k=${r.token}` : '' }, adbState)
  };
}

// ---------- Celular: ícones, atalhos e notas ----------
const KI = require('./keyicons.js');
let lucideAll = null;
const lucideCache = new Map();
function lucideUrl(name) {
  if (!name) return null;
  if (lucideCache.has(name)) return lucideCache.get(name);
  try {
    if (!lucideAll) lucideAll = JSON.parse(fs.readFileSync(path.join(__dirname, 'vendor', 'icons.json'), 'utf8')).lucide;
    const it = lucideAll[name];
    const url = it ? 'data:image/svg+xml;base64,' + Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" color="#ffffff" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + it[0] + '</svg>').toString('base64') : null;
    lucideCache.set(name, url);
    return url;
  } catch (e) { return null; }
}
// O mesmo ícone/símbolo que a tecla mostra no PC
function keyView(k) {
  const mode = k.iconMode || 'auto';
  if (k.gen && (mode === 'auto' || mode === 'none')) { const u = lucideUrl(KI.scIconName(k.label)); if (u) return { img: u, gen: true }; }
  if ((mode === 'auto' || mode === 'image') && k.icon) return { img: k.icon };
  if (mode === 'emoji' && k.emoji) return { emo: k.emoji };
  if (mode === 'auto') {
    if (k.type === 'media') return { emo: KI.MEDIA_EMO[k.media] || '⏯' };
    if (k.type === 'winaction') return { emo: KI.WIN_EMO[k.winAction] || '⊞' };
    if (KI.TYPE_EMO[k.type]) return { emo: KI.TYPE_EMO[k.type] };
  }
  return {};
}
let shortcutLib = null;
function loadShortcutLib() {
  if (shortcutLib) return shortcutLib;
  try {
    const box = { window: {} };
    require('vm').runInNewContext(fs.readFileSync(path.join(__dirname, 'shortcuts.js'), 'utf8'), box);
    shortcutLib = { list: box.window.SHORTCUTS || [], generic: box.window.SHORTCUTS_GENERIC || { name: 'Comuns', items: [] } };
  } catch (e) { shortcutLib = { list: [], generic: { name: 'Comuns', items: [] } }; }
  return shortcutLib;
}
const normTxt = (t) => String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
function phoneShortcuts() {
  const L = loadShortcutLib();
  const app = lastExternal.name || '';
  const n = normTxt(app);
  const lib = n ? L.list.find(l => l.match.some(m => n === m || n.includes(m))) : null;
  const key = lib ? lib.id : n;
  const groups = [];
  const custom = ((config.customShortcuts || {})[key] || []);
  if (custom.length) groups.push({ name: 'Meus atalhos', items: custom.map(i => [i[0], i[1]]) });
  if (lib) lib.groups.forEach(g => groups.push({ name: g.name, items: g.items }));
  if (!lib || lib.id !== 'explorer') groups.push({ name: L.generic.name, items: L.generic.items });
  const icons = {};
  groups.forEach(g => g.items.forEach(it => { const u = lucideUrl(KI.scIconName(it[0])); if (u) icons[it[0]] = u; }));
  return { app: lib ? lib.name : app, groups, icons };
}
function notifyConfigChanged() {
  configRev++;
  saveConfig();
  allWindows().forEach(w => w.webContents.send('config-changed', config));
}

// ---------- Programas abertos (para mostrar só as cenas deles) ----------
let runningApps = null, runningKey = '', runningTimer = null;
// "Aberto" = programa com janela na tela (ou minimizada). Programas só em segundo plano
// (Chrome, Claude ou Copilot escondidos na bandeja) não contam.
let procKey = '', winBusy = false, winLast = 0, helperAppsAt = 0;
function setRunning(list) {
  const key = list.join('|');
  if (key === runningKey) return;
  runningKey = key; runningApps = list;
  configRev++;
  try { fs.writeFileSync(path.join(app.getPath('userData'), 'programas-abertos.txt'), 'Programas com janela aberta (' + new Date().toLocaleString('pt-BR') + '):\r\n' + list.join('\r\n')); } catch (e) {}
  allWindows().forEach(w => { try { w.webContents.send('running-apps', list); } catch (e) {} });
}
function pollWindows() {
  if (winBusy) return;
  winBusy = true; winLast = Date.now();
  const ps = 'Add-Type -Name I -Namespace U -MemberDefinition \'[DllImport("user32.dll")] public static extern bool IsIconic(IntPtr h);\'; ' +
    'Get-Process | Where-Object { $_.MainWindowHandle -ne 0 -and -not [U.I]::IsIconic($_.MainWindowHandle) } | ForEach-Object { $_.ProcessName }';
  let p;
  try {
    const f = path.join(app.getPath('userData'), 'janelas.ps1');
    if (!fs.existsSync(f) || fs.readFileSync(f, 'utf8') !== '\uFEFF' + ps) fs.writeFileSync(f, '\uFEFF' + ps, 'utf8');
    p = spawn('powershell.exe', ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-File', f], { windowsHide: true });
  }
  catch (e) { winBusy = false; return; }
  let out = '';
  const t = setTimeout(() => { try { p.kill(); } catch (e) {} }, 15000);
  p.stdout.on('data', d => out += d.toString());
  p.on('error', () => { clearTimeout(t); winBusy = false; });
  p.on('exit', (code) => {
    clearTimeout(t); winBusy = false;
    if (code !== 0 && !out.trim()) return;
    const set = new Set();
    out.split(/\r?\n/).forEach(l => { l = l.trim().toLowerCase().replace(/\.exe$/, ''); if (l) set.add(l); });
    setRunning([...set].sort());
  });
}
function pollRunning() {
  if (!isWin) return;
  // o ajudante do Windows já manda a lista de janelas abertas a cada 2,5 s; isto é só reserva
  if (Date.now() - helperAppsAt < 10000) return;
  // tasklist é leve: quando muda a lista de processos, confere as janelas na hora; senão, a cada 12 s
  require('child_process').execFile('tasklist', ['/fo', 'csv', '/nh'], { windowsHide: true, timeout: 8000, maxBuffer: 4 * 1024 * 1024 }, (err, out) => {
    if (err || !out) { if (Date.now() - winLast > 12000) pollWindows(); return; }
    const set = new Set();
    String(out).split(/\r?\n/).forEach(l => { const m = /^"([^"]+)"/.exec(l); if (m) set.add(m[1].toLowerCase()); });
    const key = [...set].sort().join('|');
    if (key !== procKey || Date.now() - winLast > 12000) { procKey = key; pollWindows(); }
  });
}
function sceneShown(sc, i) {
  if (!sc || !sc.apps || sc.windows || config.onlyOpenScenes === false || !runningApps) return true;
  const apps = String(sc.apps).split(',').map(x => x.trim().toLowerCase().replace(/\.exe$/, '')).filter(Boolean);
  if (!apps.length) return true;
  return runningApps.some(n => apps.some(a => a === n || (a.length >= 4 && n.includes(a))));
}
function publicState() {
  return {
    rev: configRev,
    current: config.currentScene,
    theme: config.theme, customTheme: config.customTheme,
    showLabels: config.showLabels !== false,
    profiles: (config.profiles || []).map(p => p.name), currentProfile: config.currentProfile || 0,
    scenes: config.scenes.map((sc, i) => ({
      name: sc.name, auto: !!sc.auto, win: !!sc.windows, hidden: !sceneShown(sc, i),
      keys: Object.fromEntries(Object.entries(sc.keys || {}).map(([id, k]) => [id, {
        type: k.type, label: k.label, color: k.color, textColor: k.textColor, icon: k.icon, emoji: k.emoji,
        iconMode: k.iconMode, hideLabel: k.hideLabel, imageFill: k.imageFill, sceneTarget: k.sceneTarget, media: k.media,
        winAction: k.winAction, view: keyView(k)
      }]))
    }))
  };
}

function sendJson(res, code, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(body);
}

function safeEqual(a, b) {
  const x = Buffer.from(String(a || '')), y = Buffer.from(String(b || ''));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}

// ---------- Senha do celular ----------
const hashPass = (pw, salt) => crypto.scryptSync(String(pw), String(salt), 32).toString('hex');
const sha = (x) => crypto.createHash('sha256').update(String(x)).digest('hex');
const hasPass = () => !!(config.remote && config.remote.passHash);
const loginFails = new Map(); // ip -> { n, until }
function sessionOk(sid) {
  if (!hasPass()) return true;
  if (!sid) return false;
  const h = sha(sid), now = Date.now();
  return (config.remote.sessions || []).some(x => x.h === h && x.exp > now);
}
function setRemotePass(pw) {
  config.remote = config.remote || {};
  pw = String(pw || '');
  if (pw) {
    config.remote.passSalt = crypto.randomBytes(16).toString('hex');
    config.remote.passHash = hashPass(pw, config.remote.passSalt);
  } else { delete config.remote.passHash; delete config.remote.passSalt; }
  config.remote.sessions = []; // troca de senha desconecta todos os celulares
  saveConfig();
  return remoteInfo();
}
function remoteLogin(ip, pw) {
  const now = Date.now();
  const f = loginFails.get(ip) || { n: 0, until: 0 };
  if (f.until > now) return { code: 429, body: { error: 'Muitas tentativas. Espere ' + Math.ceil((f.until - now) / 1000) + ' segundos.' } };
  const ok = hasPass() && safeEqual(hashPass(pw, config.remote.passSalt), config.remote.passHash);
  if (!ok) {
    f.n++; if (f.n >= 5) { f.until = now + 60000; f.n = 0; }
    loginFails.set(ip, f);
    logError('celular', 'senha errada vinda de ' + ip);
    return { code: 401, body: { error: 'Senha errada' } };
  }
  loginFails.delete(ip);
  const sid = crypto.randomBytes(24).toString('hex');
  const list = (config.remote.sessions || []).filter(x => x.exp > now).slice(-9);
  list.push({ h: sha(sid), exp: now + 30 * 24 * 3600 * 1000 });
  config.remote.sessions = list;
  saveConfig();
  if (win) win.webContents.send('toast', 'Celular conectado com a senha');
  return { code: 200, body: { ok: true, session: sid } };
}

function startRemote() {
  const r = config.remote = Object.assign({ enabled: false, port: 5225, token: '' }, config.remote || {});
  if (!r.token) { r.token = crypto.randomBytes(6).toString('hex'); saveConfig(); }
  if (remoteServer) return;
  remoteServer = http.createServer(async (req, res) => {
    try {
      const u = new URL(req.url, 'http://x');
      if (u.pathname === '/' || u.pathname === '/index.html') {
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
        return res.end(fs.readFileSync(path.join(__dirname, 'mobile.html')));
      }
      if (u.pathname === '/icon.png') {
        res.writeHead(200, { 'Content-Type': 'image/png' });
        return res.end(fs.readFileSync(path.join(__dirname, 'icon.png')));
      }
      // App Android: "é o StreamDeck LP?" (sem código) e entrega do código só pelo cabo USB
      if (u.pathname === '/api/hello') {
        let apk = null;
        try { apk = JSON.parse(fs.readFileSync(path.join(__dirname, 'android', 'version.json'), 'utf8')); } catch (e) {}
        return sendJson(res, 200, { app: 'StreamDeck LP', name: os.hostname(), v: app.getVersion(), pass: hasPass(), apk });
      }
      if (u.pathname === '/api/pair') {
        const ip = req.socket.remoteAddress || '';
        if (!cablePeer(ip)) return sendJson(res, 403, { error: 'Só pelo cabo USB. No Wi-Fi, digite o código que aparece no PC.' });
        if (win) win.webContents.send('toast', '📱 App do celular conectado pelo cabo USB');
        return sendJson(res, 200, { k: config.remote.token, name: os.hostname() });
      }
      if (u.pathname === '/app.apk') {
        const apk = path.join(__dirname, 'android', 'StreamDeckLP.apk');
        if (!fs.existsSync(apk)) return sendJson(res, 404, { error: 'App não encontrado' });
        res.writeHead(200, { 'Content-Type': 'application/vnd.android.package-archive', 'Content-Disposition': 'attachment; filename="StreamDeckLP.apk"' });
        return res.end(fs.readFileSync(apk));
      }
      if (!safeEqual(u.searchParams.get('k'), config.remote.token)) return sendJson(res, 403, { error: 'Código inválido' });
      if (u.pathname === '/api/login' && req.method === 'POST') {
        const b = await readBody(req);
        const r3 = remoteLogin(req.socket.remoteAddress || '', b.password);
        return sendJson(res, r3.code, r3.body);
      }
      if (!sessionOk(req.headers['x-sess'] || u.searchParams.get('sx'))) return sendJson(res, 401, { needPass: true, error: 'Digite a senha do computador' });
      if (u.pathname === '/api/rev') return sendJson(res, 200, { rev: configRev, current: config.currentScene, app: lastExternal.name || '', screen: !!config.remote.screen, displays: config.remote.screen ? displaysInfo() : [] });
      if (u.pathname === '/api/screen.jpg') {
        if (!config.remote.screen) return sendJson(res, 403, { error: 'Ver a tela está desligado no computador (⚙ > Celular)' });
        const f = await grabFrame(u.searchParams.get('mode') === 'window' ? 'window' : 'screen', u.searchParams.get('w'), u.searchParams.get('d'));
        res.writeHead(200, { 'Content-Type': 'image/jpeg', 'Cache-Control': 'no-store', 'X-Mode': f.mode, 'X-App': encodeURIComponent(f.name || ''), 'X-Cursor': f.cur || '', 'X-Disp': String(f.disp), 'Access-Control-Expose-Headers': 'X-Mode, X-App, X-Cursor, X-Disp' });
        return res.end(f.jpg);
      }
      if (u.pathname === '/api/input' && req.method === 'POST') {
        if (!config.remote.screen) return sendJson(res, 403, inputFail('Ver e controlar a tela está desligado no PC (⚙ → Celular)'));
        return sendJson(res, 200, await remoteInput(await readBody(req)));
      }
      if (u.pathname === '/api/state') return sendJson(res, 200, publicState());
      if (u.pathname === '/keyicons.js') { res.writeHead(200, { 'Content-Type': 'text/javascript; charset=utf-8' }); return res.end(fs.readFileSync(path.join(__dirname, 'keyicons.js'))); }
      if (u.pathname === '/api/shortcuts') return sendJson(res, 200, phoneShortcuts());
      if (u.pathname === '/api/hotkey' && req.method === 'POST') {
        const b = await readBody(req);
        if (!b.key) return sendJson(res, 400, { ok: false, error: 'Sem atalho' });
        return sendJson(res, 200, await runAction({ type: 'hotkey', target: String(b.key) }));
      }
      // ---- Arquivos e pastas do PC no celular ----
      if (u.pathname === '/api/ls') {
        let dir = String(u.searchParams.get('path') || '');
        if (!dir) {
          // raiz: atalhos e discos
          const places = [['Área de trabalho', 'desktop'], ['Downloads', 'downloads'], ['Documentos', 'documents'], ['Imagens', 'pictures'], ['Vídeos', 'videos'], ['Músicas', 'music'], ['Pasta do usuário', 'home']]
            .map(([n, k]) => { try { return { name: n, path: app.getPath(k), dir: true, place: true }; } catch (e) { return null; } }).filter(Boolean);
          if (isWin) for (const d of 'CDEFGHIJKLMNOPQRSTUVWXYZ') { const p = d + ':\\'; try { if (fs.existsSync(p)) places.push({ name: 'Disco ' + d + ':', path: p, dir: true, place: true }); } catch (e) {} }
          return sendJson(res, 200, { path: '', parent: null, items: places });
        }
        dir = path.resolve(dir);
        let st;
        try { st = fs.statSync(dir); } catch (e) { return sendJson(res, 404, { error: 'Pasta não encontrada: ' + dir }); }
        if (!st.isDirectory()) return sendJson(res, 400, { error: 'Não é uma pasta' });
        let names = [];
        try { names = fs.readdirSync(dir, { withFileTypes: true }); } catch (e) { return sendJson(res, 403, { error: 'Sem permissão para abrir esta pasta' }); }
        const items = [];
        for (const d of names.slice(0, 3000)) {
          if (/^(desktop\.ini|thumbs\.db|\$recycle\.bin|system volume information)$/i.test(d.name)) continue;
          const full = path.join(dir, d.name);
          let size = 0, mtime = 0, isDir = d.isDirectory();
          try { const s2 = fs.statSync(full); size = s2.size; mtime = s2.mtimeMs; isDir = s2.isDirectory(); } catch (e) { if (!d.isDirectory() && !d.isFile()) continue; }
          items.push({ name: d.name, path: full, dir: isDir, size, mtime });
        }
        items.sort((a, b) => (b.dir - a.dir) || a.name.localeCompare(b.name, 'pt-BR', { numeric: true, sensitivity: 'base' }));
        const parent = path.dirname(dir) === dir ? '' : path.dirname(dir);
        return sendJson(res, 200, { path: dir, parent, items });
      }
      if (u.pathname === '/api/file') {
        const f = path.resolve(String(u.searchParams.get('path') || ''));
        let st;
        try { st = fs.statSync(f); } catch (e) { return sendJson(res, 404, { error: 'Arquivo não encontrado' }); }
        if (!st.isFile()) return sendJson(res, 400, { error: 'Não é um arquivo' });
        const name = path.basename(f);
        const disp = (u.searchParams.get('dl') ? 'attachment' : 'inline') + "; filename*=UTF-8''" + encodeURIComponent(name);
        const total = st.size;
        const range = /bytes=(\d*)-(\d*)/.exec(req.headers.range || '');
        const type = mimeOf(name);
        if (range) {
          const start = range[1] ? parseInt(range[1], 10) : 0;
          const end = range[2] ? Math.min(parseInt(range[2], 10), total - 1) : total - 1;
          res.writeHead(206, { 'Content-Type': type, 'Content-Disposition': disp, 'Content-Security-Policy': 'sandbox', 'X-Content-Type-Options': 'nosniff', 'Accept-Ranges': 'bytes', 'Content-Range': `bytes ${start}-${end}/${total}`, 'Content-Length': end - start + 1 });
          return fs.createReadStream(f, { start, end }).pipe(res);
        }
        res.writeHead(200, { 'Content-Type': type, 'Content-Disposition': disp, 'Content-Security-Policy': 'sandbox', 'X-Content-Type-Options': 'nosniff', 'Accept-Ranges': 'bytes', 'Content-Length': total });
        return fs.createReadStream(f).pipe(res);
      }
      if (u.pathname === '/api/lastcap.png') {
        if (!lastCapPng) return sendJson(res, 404, { error: 'Nenhuma captura ainda' });
        res.writeHead(200, { 'Content-Type': 'image/png', 'Cache-Control': 'no-store', 'Content-Disposition': (u.searchParams.get('dl') ? 'attachment' : 'inline') + '; filename="Captura ' + stamp() + '.png"' });
        return res.end(lastCapPng);
      }
      if (u.pathname === '/api/clip') {
        if (req.method === 'POST') {
          const b = await readBody(req);
          await Promise.resolve(clipboard.writeText(String(b.text || '')));
          if (win) win.webContents.send('toast', '📋 Texto do celular copiado no PC');
          return sendJson(res, 200, { ok: true });
        }
        let hasImg = false;
        try { hasImg = typeof clipboard.readImage === 'function' ? !clipboard.readImage().isEmpty() : (clipboard.availableFormats() || []).some(f => /^image\//.test(f)); } catch (e) {}
        let txt = '';
        try { txt = await Promise.resolve(clipboard.readText()); } catch (e) {}
        return sendJson(res, 200, { text: typeof txt === 'string' ? txt : '', image: hasImg });
      }
      if (u.pathname === '/api/notes') {
        const si = parseInt(u.searchParams.get('s'), 10) || 0, id = String(u.searchParams.get('id'));
        const k = config.scenes[si] && config.scenes[si].keys && config.scenes[si].keys[id];
        if (!k || !(k.type === 'notes' || (k.type === 'winaction' && (k.winAction || k.target) === 'notepad'))) return sendJson(res, 404, { error: 'Bloco de notas não encontrado' });
        if (req.method === 'POST') {
          const b = await readBody(req);
          k.note = String(b.note || '').slice(0, 200000);
          k.noteSaved = new Date().toLocaleString('pt-BR');
          notifyConfigChanged();
          return sendJson(res, 200, { ok: true, saved: k.noteSaved });
        }
        return sendJson(res, 200, { label: k.label || 'Notas', note: k.note || '', saved: k.noteSaved || '' });
      }
      if (u.pathname === '/api/profile' && req.method === 'POST') {
        const i = parseInt(u.searchParams.get('i'), 10);
        if (!config.profiles || !config.profiles[i]) return sendJson(res, 404, { ok: false, error: 'Perfil não encontrado' });
        if (win) win.webContents.send('remote-profile', i);
        return sendJson(res, 200, { ok: true });
      }
      if (u.pathname === '/api/press' && req.method === 'POST') {
        const r2 = await pressKey(parseInt(u.searchParams.get('s'), 10) || 0, String(u.searchParams.get('id')), 'phone', u.searchParams.get('where') === 'phone' ? 'phone' : 'pc');
        return sendJson(res, 200, r2);
      }
      sendJson(res, 404, { error: 'Não encontrado' });
    } catch (e) {
      sendJson(res, 500, { error: String(e.message || e) });
    }
  });
  remoteServer.on('error', (e) => {
    if (win) win.webContents.send('toast', 'Celular: não foi possível usar a porta ' + r.port + ' (' + e.code + ')');
    remoteServer = null; remotePort = 0;
  });
  remotePort = parseInt(r.port, 10) || 5225;
  remoteServer.listen(remotePort, '0.0.0.0');
}

// ---------- Ver e controlar a tela pelo celular ----------
let lastFrame = null, frameBusy = null, lastScreenAt = 0, screenActive = false;
// Telas (monitores) do PC, da esquerda para a direita
function displaysList() {
  return screen.getAllDisplays().slice().sort((a, b) => a.bounds.x - b.bounds.x || a.bounds.y - b.bounds.y);
}
// Retângulo da tela em pixels reais (o mesmo sistema do mouse e das janelas do Windows)
function physRect(d) {
  try { if (isWin && screen.dipToScreenRect) return screen.dipToScreenRect(null, d.bounds); } catch (e) {}
  return { x: Math.round(d.bounds.x * d.scaleFactor), y: Math.round(d.bounds.y * d.scaleFactor), width: Math.round(d.bounds.width * d.scaleFactor), height: Math.round(d.bounds.height * d.scaleFactor) };
}
function displaysInfo() {
  const prim = screen.getPrimaryDisplay().id;
  return displaysList().map((d, i) => { const r = physRect(d); return { i, name: 'Tela ' + (i + 1) + (d.id === prim ? ' (principal)' : ''), w: r.width, h: r.height }; });
}
let lastGrabAt = 0;
async function grabFrame(mode, maxW, dispIdx) {
  if (frameBusy) return frameBusy;
  frameBusy = (async () => {
    // no máximo ~8 imagens por segundo: o celular continua fluido e o PC não pesa
    const wait = 125 - (Date.now() - lastGrabAt);
    if (wait > 0) await new Promise(r => setTimeout(r, wait));
    lastGrabAt = Date.now();
    const list = displaysList();
    let d = list[parseInt(dispIdx, 10)] || screen.getPrimaryDisplay();
    let usedMode = 'screen';
    const wr = lastExternal.rect && lastExternal.rect.length === 4 ? lastExternal.rect : null;
    if (mode === 'window' && wr) { // tela onde está o programa
      const cx = (wr[0] + wr[2]) / 2, cy = (wr[1] + wr[3]) / 2;
      const hit = list.find(x => { const r = physRect(x); return cx >= r.x && cx < r.x + r.width && cy >= r.y && cy < r.y + r.height; });
      if (hit) d = hit;
    }
    const pr = physRect(d);
    let tw = 0, th = 0;
    list.forEach(x => { const r = physRect(x); tw = Math.max(tw, r.width); th = Math.max(th, r.height); });
    // pede a imagem só do tamanho que o celular precisa (bem mais leve que a tela inteira em resolução total)
    const mw0 = Math.max(320, Math.min(2560, parseInt(maxW, 10) || 1280));
    let need = mw0 / pr.width;
    if (mode === 'window' && wr) need = mw0 / Math.max(200, wr[2] - wr[0]);
    const sc = Math.min(1, need * 1.05);
    tw = Math.round(tw * sc); th = Math.round(th * sc);
    const srcs = await desktopCapturer.getSources({ types: ['screen'], thumbnailSize: { width: tw, height: th } });
    const src = srcs.find(x => String(x.display_id) === String(d.id)) || srcs[list.indexOf(d)] || srcs[0];
    if (!src) throw new Error('Sem tela');
    let img = src.thumbnail;
    const sz = img.getSize();
    const k = pr.width / sz.width; // pixel da imagem -> pixel real da tela
    let rect = { x: 0, y: 0, width: sz.width, height: sz.height };
    if (mode === 'window' && wr) {
      const x = Math.max(0, Math.round((wr[0] - pr.x) / k)), y = Math.max(0, Math.round((wr[1] - pr.y) / k));
      const r = Math.min(sz.width, Math.round((wr[2] - pr.x) / k)), b = Math.min(sz.height, Math.round((wr[3] - pr.y) / k));
      if (r - x > 60 && b - y > 60) { rect = { x, y, width: r - x, height: b - y }; img = img.crop(rect); usedMode = 'window'; }
    }
    const mw = Math.max(320, Math.min(2560, parseInt(maxW, 10) || 1280));
    if (img.getSize().width > mw) img = img.resize({ width: mw, quality: 'good' });
    lastFrame = { rect, k, ox: pr.x, oy: pr.y, mode: usedMode, name: usedMode === 'window' ? lastExternal.name : '' };
    lastScreenAt = Date.now();
    updateScreenIndicator();
    // posição do mouse do PC dentro da imagem (0 a 1)
    let cur = '';
    try {
      let cp = screen.getCursorScreenPoint();
      if (isWin && screen.dipToScreenPoint) cp = screen.dipToScreenPoint(cp);
      else cp = { x: cp.x * d.scaleFactor, y: cp.y * d.scaleFactor };
      const ix = (cp.x - pr.x) / k, iy = (cp.y - pr.y) / k;
      cur = ((ix - rect.x) / rect.width).toFixed(4) + ',' + ((iy - rect.y) / rect.height).toFixed(4);
    } catch (e) {}
    return { jpg: img.toJPEG(62), mode: usedMode, name: lastFrame.name, cur, disp: list.indexOf(d) };
  })();
  try { return await frameBusy; } finally { frameBusy = null; }
}
function updateScreenIndicator() {
  if (!config) return;
  const active = config.remote && config.remote.screen && Date.now() - lastScreenAt < 4000;
  if (active === screenActive) return;
  screenActive = active;
  if (win && !win.isDestroyed()) win.webContents.send('remote-screen', active);
  if (tray) tray.setToolTip(active ? 'StreamDeck LP • Celular vendo a tela' : 'StreamDeck LP');
}
setInterval(updateScreenIndicator, 1000);
const clamp01 = (v) => Math.max(0, Math.min(1, Number(v) || 0));
let inputFailLog = 0;
function inputFail(msg) {
  if (Date.now() - inputFailLog > 5000) { inputFailLog = Date.now(); logError('celular-mouse', 'falhou: ' + msg); }
  return { ok: false, error: msg };
}
async function remoteInput(d) {
  if (!isWin) return { ok: false, error: 'Disponível só no Windows' };
  const p = getSender();
  if (!p) return inputFail('O ajudante do Windows (PowerShell) não abriu. Feche e abra o StreamDeck LP.');
  lastScreenAt = Date.now();
  const t = String(d.t || '');
  if (['move', 'down', 'up', 'click', 'right', 'dbl'].includes(t)) {
    if (!lastFrame) return inputFail('Ainda sem imagem da tela. Espere a tela do PC aparecer e toque de novo.');
    const r = lastFrame.rect, k = lastFrame.k;
    const x = Math.round((lastFrame.ox || 0) + (r.x + clamp01(d.x) * r.width) * k), y = Math.round((lastFrame.oy || 0) + (r.y + clamp01(d.y) * r.height) * k);
    try { p.stdin.write('MS\t' + x + '\t' + y + '\t' + t + '\n'); } catch (e) { return inputFail('Não deu para mandar o mouse: ' + e.message); }
    if (t !== 'move') logError('celular-mouse', t + ' recebido ' + clamp01(d.x).toFixed(3) + ',' + clamp01(d.y).toFixed(3) + ' -> PC ' + x + ',' + y);
    return { ok: true };
  }
  if (t === 'wheel') { p.stdin.write('WH\t' + Math.max(-2400, Math.min(2400, Math.round(Number(d.dy) || 0))) + '\n'); return { ok: true }; }
  if (t === 'text') { const tx = String(d.text || '').slice(0, 500); if (tx) p.stdin.write('TX\t' + escapeSendKeys(tx).replace(/[\r\n]+/g, '{ENTER}') + '\n'); return { ok: true }; }
  if (t === 'key') {
    const acc = String(d.key || '');
    if (/Super|Meta/.test(acc)) return sendRawCombo(acc);
    const seq = accelToSendKeys(acc);
    if (seq) p.stdin.write('TX\t' + seq + '\n');
    return { ok: true };
  }
  return { ok: false, error: 'Comando desconhecido' };
}
function readBody(req) {
  return new Promise((resolve) => {
    let b = '';
    req.on('data', (c) => { b += c; if (b.length > 20000) req.destroy(); });
    req.on('end', () => { try { resolve(JSON.parse(b || '{}')); } catch (e) { resolve({}); } });
    req.on('error', () => resolve({}));
  });
}

function stopRemote() {
  if (remoteServer) { try { remoteServer.close(); } catch (e) {} }
  remoteServer = null; remotePort = 0;
}

function applyRemote() {
  const r = config.remote || {};
  setTimeout(applyAdb, 0);
  if (!r.enabled) return stopRemote();
  if (remoteServer && remotePort !== (parseInt(r.port, 10) || 5225)) stopRemote();
  startRemote();
}

// ---------- Atualização ----------
function cmpVersion(a, b) {
  const pa = String(a).split('.').map(Number), pb = String(b).split('.').map(Number);
  for (let i = 0; i < 3; i++) { const d = (pa[i] || 0) - (pb[i] || 0); if (d) return d; }
  return 0;
}

function findAppDir(root, depth = 0) {
  if (depth > 4) return null;
  const pj = path.join(root, 'package.json');
  if (fs.existsSync(pj) && fs.existsSync(path.join(root, 'src', 'main.js'))) return root;
  let items = [];
  try { items = fs.readdirSync(root, { withFileTypes: true }); } catch (e) { return null; }
  // prefere a pasta "app" do instalador
  items.sort((a, b) => (b.name === 'app') - (a.name === 'app'));
  for (const it of items) {
    if (it.isDirectory() && it.name !== 'node_modules') {
      const f = findAppDir(path.join(root, it.name), depth + 1);
      if (f) return f;
    }
  }
  return null;
}

function expandZip(zip, dest) {
  return new Promise((resolve, reject) => {
    const cmd = `Expand-Archive -LiteralPath '${zip.replace(/'/g, "''")}' -DestinationPath '${dest.replace(/'/g, "''")}' -Force`;
    const p = spawn('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', cmd], { windowsHide: true });
    p.on('exit', (c) => c === 0 ? resolve() : reject(new Error('Não foi possível extrair o arquivo')));
    p.on('error', reject);
  });
}

async function installUpdateZip(zip) {
  if (!isWin) throw new Error('Disponível só no Windows');
  if (!app.isPackaged) throw new Error('Rodando em modo de desenvolvimento: atualize os arquivos manualmente');
  if (process.env.PORTABLE_EXECUTABLE_FILE) throw new Error('A versão portátil (.exe único) não se atualiza sozinha. Use a versão instalada ou a versão em pasta');
  writeConfigNow();
  backupConfig('antes-de-atualizar');
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sdlp-up-'));
  await expandZip(zip, tmp);
  const src = findAppDir(tmp);
  if (!src) throw new Error('O arquivo não parece ser uma atualização do StreamDeck LP');
  const pkg = JSON.parse(fs.readFileSync(path.join(src, 'package.json'), 'utf8'));
  if (pkg.name !== 'streamdeck-lp') throw new Error('O arquivo não é do StreamDeck LP');
  const dest = path.join(process.resourcesPath, 'app');
  const old = dest + '.old';
  fs.rmSync(old, { recursive: true, force: true });
  if (fs.existsSync(dest)) fs.renameSync(dest, old);
  try {
    fs.cpSync(src, dest, { recursive: true });
  } catch (e) {
    if (fs.existsSync(old)) { fs.rmSync(dest, { recursive: true, force: true }); fs.renameSync(old, dest); }
    throw e;
  }
  fs.rmSync(tmp, { recursive: true, force: true });
  return pkg.version;
}

// Sem endereço próprio, as atualizações vêm do GitHub: da pasta "atualizacao" do repositório
// (versao.json + zip) ou dos Releases. Vale a versão mais nova das duas.
const GITHUB_REPO = 'LuizPauloFoto/STREAMDESK-LP';
const GITHUB_RAW = `https://raw.githubusercontent.com/${GITHUB_REPO}/HEAD/atualizacao/`;

async function ghFetch(url, accept) {
  const { net } = require('electron');
  return net.fetch(url, { cache: 'no-store', headers: { 'Accept': accept || '*/*', 'User-Agent': 'StreamDeck-LP/' + app.getVersion() } });
}

async function githubFromRepo() {
  const res = await ghFetch(GITHUB_RAW + 'versao.json?t=' + Date.now(), 'application/json');
  if (!res.ok) return null;
  const m = await res.json();
  if (!m || !m.version || !m.file) return null;
  return { latest: String(m.version), notes: String(m.notes || '').trim(), url: GITHUB_RAW + encodeURIComponent(m.file) };
}

async function githubFromRelease() {
  const res = await ghFetch(`https://api.github.com/repos/${GITHUB_REPO}/releases/latest`, 'application/vnd.github+json');
  if (!res.ok) return null;
  const r = await res.json();
  const latest = String(r.tag_name || r.name || '').replace(/^[^\d]*/, '');
  const zips = (r.assets || []).filter(a => /\.zip$/i.test(a.name));
  const asset = zips.find(a => /atualiza/i.test(a.name)) || zips[0];
  if (!latest || !asset) return null;
  return { latest, notes: String(r.body || '').trim(), url: asset.browser_download_url };
}

async function checkGithub() {
  const got = await Promise.all([githubFromRepo().catch(() => null), githubFromRelease().catch(() => null)]);
  const found = got.filter(Boolean).sort((x, y) => cmpVersion(y.latest, x.latest))[0];
  if (!found) return { ok: false, error: 'Não consegui verificar no GitHub. Confira a internet e tente de novo.' };
  return { ok: true, current: app.getVersion(), has: cmpVersion(found.latest, app.getVersion()) > 0, ...found };
}

async function checkUpdate(manual) {
  const url = (config.updateUrl || '').trim();
  if (!url) return checkGithub();
  const { net } = require('electron');
  const res = await net.fetch(url, { cache: 'no-store' });
  if (!res.ok) return { ok: false, error: 'Não consegui verificar (' + res.status + ')' };
  const m = await res.json();
  const has = m && m.version && cmpVersion(m.version, app.getVersion()) > 0;
  return { ok: true, current: app.getVersion(), latest: m.version, has, notes: m.notes || '', url: m.url };
}

async function downloadAndInstall(url) {
  const { net } = require('electron');
  const res = await net.fetch(url, { headers: { 'User-Agent': 'StreamDeck-LP/' + app.getVersion() } });
  if (!res.ok) throw new Error('Falha no download (' + res.status + ')');
  const buf = Buffer.from(await res.arrayBuffer());
  const zip = path.join(os.tmpdir(), 'streamdeck-lp-update.zip');
  fs.writeFileSync(zip, buf);
  return installUpdateZip(zip);
}

// Aviso de versão nova: notificação do Windows, botão na barra e item no ícone perto do relógio
let pendingUpdate = null;
let notifiedVersion = '';
let updateNotif = null;

let installedVersion = '';
// Já instalou (falta reiniciar): para de avisar até abrir de novo
function updateInstalled(v) { installedVersion = v; pendingUpdate = null; refreshTrayMenu(); }

async function autoCheckUpdate() {
  if (config.updateAuto === false || installedVersion) return;
  let r;
  try { r = await checkUpdate(false); } catch (e) { return; }
  if (r && r.ok && win) win.webContents.send('update-status', { has: !!r.has, current: r.current, latest: r.latest });
  if (!r || !r.ok || !r.has) return;
  pendingUpdate = r;
  if (win) win.webContents.send('update-available', r);
  refreshTrayMenu();
  if (notifiedVersion === r.latest) return;
  notifiedVersion = r.latest;
  const title = 'StreamDeck LP ' + r.latest + ' disponível';
  const body = (r.notes ? r.notes.slice(0, 180) + '\n' : '') + 'Clique aqui para atualizar.';
  try {
    // No Windows o aviso sai pelo ícone perto do relógio: funciona também na versão em pasta
    if (isWin && tray) {
      tray.displayBalloon({ title, content: body, icon: nativeImage.createFromPath(path.join(__dirname, 'icon.png')) });
      return;
    }
    const { Notification } = require('electron');
    if (!Notification.isSupported()) return;
    updateNotif = new Notification({ title, body, icon: path.join(__dirname, 'icon.png') });
    updateNotif.on('click', offerPendingUpdate);
    updateNotif.show();
  } catch (e) {}
}

function offerPendingUpdate() {
  if (!win || !pendingUpdate) return;
  if (win.isMinimized()) win.restore();
  win.show(); win.focus();
  win.webContents.send('update-offer', pendingUpdate);
}

function restartApp() {
  quitting = true;
  writeConfigNow();
  app.relaunch(process.env.PORTABLE_EXECUTABLE_FILE ? { execPath: process.env.PORTABLE_EXECUTABLE_FILE } : undefined);
  app.exit(0);
}

// ---------- IPC ----------
function setupIpc() {
  ipcMain.handle('config:get', () => config);

  ipcMain.handle('config:set', (ev, newConfig) => {
    const prevTop = config.alwaysOnTop;
    const keepWins = config.sceneWindows;
    const prevHotkey = config.hotkey;
    const prevLogin = config.startWithWindows;
    const prevTile = !!config.tileOn;
    const oldR = config.remote || {};
    config = Object.assign(config, newConfig);
    config.sceneWindows = keepWins;
    // senha, sessões e código do celular: só o processo principal mexe
    config.remote = Object.assign({}, config.remote || {}, { token: oldR.token, passHash: oldR.passHash, passSalt: oldR.passSalt, sessions: oldR.sessions }); // só o processo principal mexe nisso
    normalizeScenes();
    allWindows().forEach(w => { if (w !== win) w.setOpacity(Math.max(0.3, Math.min(1, Number(config.opacity) || 1))); });
    if (!config.multiWindow && sceneWins.size) [...sceneWins.keys()].forEach(closeSceneWindow);
    if (win) {
      if (prevTop !== config.alwaysOnTop) win.setAlwaysOnTop(!!config.alwaysOnTop, 'floating');
      win.setOpacity(Math.max(0.3, Math.min(1, Number(config.opacity) || 1)));
    }
    const hotkeyOk = registerHotkey();
    configRev++;
    applyRemote();
    if (prevLogin !== config.startWithWindows) applyLoginItem();
    if (prevTile !== !!config.tileOn) setTimeout(() => setTiling(!!config.tileOn), 0);
    applyFocusable(false);
    saveConfig();
    allWindows().forEach(w => { if (w.webContents !== ev.sender) w.webContents.send('config-changed', config); });
    return { config, hotkeyOk, failures: hotkeyFailures };
  });

  ipcMain.handle('action:run', (_e, key) => runAction(key));

  ipcMain.handle('dialog:pick', async (_e, kind) => {
    const props = kind === 'folder' ? ['openDirectory'] : ['openFile'];
    const filters = [];
    if (kind === 'program') filters.push({ name: 'Programas', extensions: ['exe', 'lnk', 'bat', 'cmd', 'appref-ms'] });
    if (kind === 'image') filters.push({ name: 'Imagens', extensions: ['png', 'jpg', 'jpeg', 'gif', 'ico', 'svg', 'webp', 'bmp'] });
    filters.push({ name: 'Todos os arquivos', extensions: ['*'] });
    const r = await dialog.showOpenDialog(win, { properties: props, filters: kind === 'folder' ? [] : filters });
    if (r.canceled || !r.filePaths.length) return null;
    return r.filePaths[0];
  });

  ipcMain.handle('file:icon', async (_e, p) => {
    try {
      if (!p || !fs.existsSync(p)) return null;
      return await bestFileIcon(p, 'large');
    } catch (e) { return null; }
  });

  ipcMain.handle('file:imageData', (_e, p) => {
    try {
      const ext = path.extname(p).toLowerCase().slice(1);
      const mime = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', svg: 'image/svg+xml', webp: 'image/webp', bmp: 'image/bmp', ico: 'image/x-icon' }[ext] || 'application/octet-stream';
      const buf = fs.readFileSync(p);
      if (ext !== 'svg' && ext !== 'gif' && buf.length > 200 * 1024) {
        // Reduz imagens grandes para não pesar a configuração
        const img = nativeImage.createFromBuffer(buf);
        if (!img.isEmpty()) return img.resize({ width: 192, quality: 'best' }).toDataURL();
      }
      return 'data:' + mime + ';base64,' + buf.toString('base64');
    } catch (e) { return null; }
  });

  // Interpreta um item arrastado (arquivo, pasta, atalho .lnk ou .url)
  ipcMain.handle('file:inspect', (_e, p) => {
    const info = { path: p, name: path.basename(p, path.extname(p)), type: 'file', args: '' };
    try {
      const st = fs.statSync(p);
      if (st.isDirectory()) { info.type = 'folder'; info.name = path.basename(p) || p; return info; }
      const ext = path.extname(p).toLowerCase();
      if (ext === '.lnk' && isWin) {
        try {
          const lnk = shell.readShortcutLink(p);
          if (lnk.target && isAdvertised(lnk.target)) {
            // Atalho anunciado (CorelDRAW, Office...): a tecla abre o próprio atalho
            info.type = 'program'; info.path = p; info.iconSource = p;
            return info;
          }
          if (lnk.target) {
            info.path = lnk.target;
            info.args = lnk.args || '';
            info.cwd = lnk.cwd || '';
            const tst = fs.existsSync(lnk.target) && fs.statSync(lnk.target);
            info.type = tst && tst.isDirectory() ? 'folder'
              : /\.(exe|bat|cmd)$/i.test(lnk.target) ? 'program' : 'file';
            info.iconSource = p;
            return info;
          }
        } catch (e) { /* cai no padrão */ }
        info.type = 'program';
        return info;
      }
      if (ext === '.url') {
        const txt = fs.readFileSync(p, 'utf8');
        const m = txt.match(/^URL=(.+)$/m);
        if (m) { info.type = 'site'; info.path = m[1].trim(); return info; }
      }
      if (['.exe', '.bat', '.cmd', '.appref-ms'].includes(ext)) info.type = 'program';
    } catch (e) { /* ignora */ }
    return info;
  });

  ipcMain.handle('backup:folderPick', async () => {
    const r = await dialog.showOpenDialog(win, { title: 'Escolha a pasta para o backup automático', properties: ['openDirectory', 'createDirectory'] });
    if (r.canceled || !r.filePaths.length) return null;
    config.backupDir = r.filePaths[0]; saveConfig();
    return backupToFolder(true).then(x => Object.assign({ dir: config.backupDir }, x));
  });
  ipcMain.handle('backup:folderClear', () => { delete config.backupDir; saveConfig(); return true; });
  ipcMain.handle('backup:folderNow', () => backupToFolder(true));
  ipcMain.handle('backup:folderState', () => ({ dir: config.backupDir || '', at: folderBkState.at, error: folderBkState.error }));
  ipcMain.handle('backup:folderOpen', () => { if (config.backupDir) shell.openPath(config.backupDir); });
  ipcMain.handle('config:backups', () => listBackups().map(b => ({ file: b.file, time: b.time, keys: b.keys })));
  ipcMain.handle('config:openBackups', () => { fs.mkdirSync(BACKUP_DIR(), { recursive: true }); shell.openPath(BACKUP_DIR()); });
  ipcMain.handle('config:restore', (_e, file) => {
    try {
      const f = path.join(BACKUP_DIR(), path.basename(String(file)));
      const data = JSON.parse(fs.readFileSync(f, 'utf8'));
      if (!data || !Array.isArray(data.scenes)) throw new Error('Cópia inválida');
      writeConfigNow();
      backupConfig('antes-de-restaurar');
      const keep = { bounds: config.bounds, remote: config.remote, sceneWindows: config.sceneWindows, backupDir: config.backupDir };
      config = Object.assign(defaultConfig(), data, keep);
      normalizeScenes();
      writeConfigNow();
      configRev++;
      notifyConfigChanged && notifyConfigChanged();
      return config;
    } catch (e) { logError('restaurar', e); return null; }
  });
  ipcMain.handle('apps:running', () => runningApps);
  ipcMain.handle('config:recovered', () => { const m = configRecovered; configRecovered = ''; return m; });
  ipcMain.handle('config:export', async () => {
    const r = await dialog.showSaveDialog(win, {
      title: 'Exportar configuração',
      defaultPath: 'streamdeck-lp-config.json',
      filters: [{ name: 'JSON', extensions: ['json'] }]
    });
    if (r.canceled || !r.filePath) return false;
    fs.writeFileSync(r.filePath, JSON.stringify(config, null, 2), 'utf8');
    return true;
  });

  ipcMain.handle('config:import', async () => {
    const r = await dialog.showOpenDialog(win, {
      title: 'Importar configuração',
      properties: ['openFile'],
      filters: [{ name: 'JSON', extensions: ['json'] }]
    });
    if (r.canceled || !r.filePaths.length) return null;
    try {
      const data = JSON.parse(fs.readFileSync(r.filePaths[0], 'utf8'));
      if (!data || !Array.isArray(data.scenes)) throw new Error('Arquivo inválido');
      backupConfig('antes-de-importar');
      const keepBounds = config.bounds;
      config = Object.assign(defaultConfig(), data, { bounds: keepBounds, backupDir: config.backupDir });
      normalizeScenes();
      if (win) {
        win.setAlwaysOnTop(!!config.alwaysOnTop, 'floating');
        win.setOpacity(Math.max(0.3, Math.min(1, Number(config.opacity) || 1)));
      }
      registerHotkey();
      applyLoginItem();
      writeConfigNow();
      return config;
    } catch (e) {
      dialog.showErrorBox('Importar configuração', 'Não foi possível ler o arquivo: ' + e.message);
      return null;
    }
  });

  ipcMain.on('win:needInput', (e, need) => applyFocusable(!!need, BrowserWindow.fromWebContents(e.sender)));
  ipcMain.handle('scwin:open', (_e, id) => { if (!config.multiWindow) { config.multiWindow = true; saveConfig(); } return openSceneWindow(id); });
  ipcMain.on('scwin:close', (_e, id) => closeSceneWindow(id));
  ipcMain.handle('scwin:list', () => openSceneIds());
  ipcMain.handle('scwin:info', (e) => {
    const w = BrowserWindow.fromWebContents(e.sender);
    for (const [id, x] of sceneWins) if (x === w) return Object.assign({}, sceneWinEntry(id));
    return null;
  });
  ipcMain.on('scwin:set', (e, data) => {
    const w = BrowserWindow.fromWebContents(e.sender);
    for (const [id, x] of sceneWins) if (x === w) {
      const en = sceneWinEntry(id);
      if (data.keySize) en.keySize = data.keySize;
      if (data.top !== undefined) { en.top = !!data.top; w.setAlwaysOnTop(en.top, 'floating'); }
      if (data.newId && data.newId !== id) { // "Ir para cena" dentro da janela
        sceneWins.delete(id); sceneWins.set(data.newId, w); en.id = data.newId;
        config.sceneWindows = config.sceneWindows.filter(z => z === en || z.id !== data.newId);
        broadcastSceneWins();
      }
      saveConfig();
    }
  });
  ipcMain.handle('apps:list', (_e, refresh) => { if (refresh) appsCache = null; return scanInstalledApps(); });
  ipcMain.handle('file:iconSmall', async (_e, p) => {
    try { return await bestFileIcon(p, 'normal'); } catch (e) { return null; }
  });
  ipcMain.handle('icons:get', () => fs.readFileSync(path.join(__dirname, 'vendor', 'icons.json'), 'utf8'));
  ipcMain.handle('icons:subset', (_e, names) => {
    try {
      const all = JSON.parse(fs.readFileSync(path.join(__dirname, 'vendor', 'icons.json'), 'utf8')).lucide;
      const out = {};
      (names || []).forEach(n => { if (all[n]) out[n] = all[n]; });
      return out;
    } catch (e) { return {}; }
  });
  ipcMain.handle('remote:info', () => remoteInfo());
  ipcMain.handle('adb:download', () => downloadAdb());
  ipcMain.handle('adb:check', async () => { await adbTick(); return adbState; });
  ipcMain.handle('remote:setPass', (_e, pw) => setRemotePass(pw));
  ipcMain.handle('remote:newToken', () => { config.remote.token = crypto.randomBytes(6).toString('hex'); saveConfig(); return remoteInfo(); });
  ipcMain.handle('app:version', () => app.getVersion());
  ipcMain.handle('icon:site', async (_e, site) => { try { return { ok: true, icon: await siteLogo(site) }; } catch (e) { return { ok: false, error: e.message }; } });
  ipcMain.handle('update:fromFile', async () => {
    const r = await dialog.showOpenDialog(win, { title: 'Escolha o arquivo de atualização (.zip)', properties: ['openFile'], filters: [{ name: 'Atualização', extensions: ['zip'] }] });
    if (r.canceled || !r.filePaths.length) return { ok: false, canceled: true };
    try { const v = await installUpdateZip(r.filePaths[0]); updateInstalled(v); return { ok: true, version: v }; }
    catch (e) { return { ok: false, error: e.message }; }
  });
  ipcMain.handle('update:check', async () => {
    try {
      const r = await checkUpdate(true);
      if (r.ok && r.has) { pendingUpdate = r; refreshTrayMenu(); }
      if (r.ok && win) win.webContents.send('update-status', { has: !!r.has, current: r.current, latest: r.latest });
      return r;
    } catch (e) { return { ok: false, error: e.message }; }
  });
  ipcMain.handle('update:pending', () => pendingUpdate);
  ipcMain.handle('update:install', async (_e, url) => {
    try { const v = await downloadAndInstall(url); updateInstalled(v); return { ok: true, version: v }; }
    catch (e) { return { ok: false, error: e.message }; }
  });
  ipcMain.on('app:restart', restartApp);
  ipcMain.handle('apps:open', () => listOpenWindows());
  ipcMain.handle('win:activate', (_e, hwnd) => activateWindow(hwnd));
  ipcMain.handle('app:focus', (_e, apps) => focusApp(apps));
  // Redimensionar pelas bordas desenhadas na página (funciona mesmo com "Não roubar o foco")
  const rz = new Map();
  ipcMain.on('rz:start', (e, d) => {
    const w = BrowserWindow.fromWebContents(e.sender);
    if (!w || w.isMaximized() || w.isFullScreen()) return;
    rz.set(e.sender.id, { w, edge: String(d.edge || ''), sx: d.x, sy: d.y, b: w.getBounds() });
  });
  ipcMain.on('rz:move', (e, d) => {
    const st = rz.get(e.sender.id);
    if (!st || st.w.isDestroyed()) return;
    const [mw, mh] = st.w.getMinimumSize();
    const dx = Math.round(d.x - st.sx), dy = Math.round(d.y - st.sy);
    let { x, y, width, height } = st.b;
    if (st.edge.includes('e')) width = Math.max(mw, st.b.width + dx);
    if (st.edge.includes('s')) height = Math.max(mh, st.b.height + dy);
    if (st.edge.includes('w')) { width = Math.max(mw, st.b.width - dx); x = st.b.x + st.b.width - width; }
    if (st.edge.includes('n')) { height = Math.max(mh, st.b.height - dy); y = st.b.y + st.b.height - height; }
    st.w.setBounds({ x, y, width, height });
  });
  ipcMain.on('rz:end', (e) => rz.delete(e.sender.id));
  ipcMain.handle('fg:last', () => lastExternal.name);
  const senderWin = (e) => BrowserWindow.fromWebContents(e.sender) || win;
  ipcMain.on('win:minimize', (e) => minimizeWin(senderWin(e)));
  ipcMain.on('win:maximize', (e) => {
    const w = senderWin(e);
    if (!w) return;
    if (w.isMaximized()) w.unmaximize(); else w.maximize();
  });
  ipcMain.on('win:close', (e) => { const w = senderWin(e); if (!w) return; if (w === win) mainCloseRequested = true; w.close(); setTimeout(() => { mainCloseRequested = false; }, 1500); });
  ipcMain.on('log:error', (_e, msg) => logError('tela', msg));
  ipcMain.on('app:quit', () => { quitting = true; app.quit(); });
  ipcMain.handle('app:info', () => ({
    version: app.getVersion(),
    configPath: CONFIG_FILE(),
    platform: process.platform
  }));
  ipcMain.on('app:openConfigFolder', () => shell.openPath(path.dirname(CONFIG_FILE())));
}

// ---------- Início ----------
// Economia de memória: sem aceleração da placa de vídeo (o painel é simples e fica bem mais leve).
// Pode ser religada em ⚙ (vale ao reabrir o programa).
try {
  const c0 = JSON.parse(fs.readFileSync(CONFIG_FILE(), 'utf8'));
  if (!c0.useGpu) app.disableHardwareAcceleration();
} catch (e) { app.disableHardwareAcceleration(); }

// Já tem um StreamDeck LP aberto? Se for outra cópia (por exemplo uma versão antiga que abre com o Windows),
// fecha ela e abre esta. Se for esta mesma, só mostra a janela que já está aberta.
function closeOtherCopies() {
  if (!isWin) return false;
  try {
    const me = process.execPath.replace(/'/g, "''");
    const ps = `$me='${me}'; $o=@(Get-Process -ErrorAction SilentlyContinue | Where-Object { ($_.ProcessName -like 'StreamDeck LP*' -or $_.ProcessName -like 'streamdeck-lp*') -and $_.Path -and ($_.Path -ne $me) }); if ($o.Count) { $o | Stop-Process -Force; 'closed' }`;
    const out = require('child_process').execFileSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', ps], { windowsHide: true, timeout: 8000 }).toString();
    return /closed/.test(out);
  } catch (e) { return false; }
}
if (!app.requestSingleInstanceLock()) {
  if (closeOtherCopies()) {
    try { fs.appendFileSync(path.join(app.getPath('userData'), 'erros.log'), new Date().toISOString() + ' [inicio] Outra cópia do StreamDeck LP (versão antiga?) estava aberta e foi fechada.\n'); } catch (e) {}
    app.relaunch();
  }
  app.exit(0);
} else {
  app.on('second-instance', () => {
    if (win) { win.show(); if (win.isMinimized()) win.restore(); win.focus(); }
  });

  app.whenReady().then(() => {
    if (isWin) app.setAppUserModelId('br.luizpaulo.streamdecklp');
    loadConfig();
    setupIpc();
    if (config.backupDir) setTimeout(() => backupToFolder(true), 5000);
    if (isWin) { pollRunning(); runningTimer = setInterval(pollRunning, 4000); }
    createWindow();
    restoreSceneWindows();
    createTray();
    registerHotkey();
    applyLoginItem();
    startMonitor();
    applyRemote();
    if (config.tileOn) setTimeout(() => setTiling(true, true), 3000);
    // Procura atualização ao abrir, a cada 15 minutos e quando o PC volta da suspensão
    setTimeout(autoCheckUpdate, 8000);
    setInterval(autoCheckUpdate, 15 * 60 * 1000);
    try { require('electron').powerMonitor.on('resume', () => setTimeout(autoCheckUpdate, 20000)); } catch (e) {}
  });

  app.on('before-quit', () => { quitting = true; writeConfigNow(); });
  app.on('will-quit', () => {
    globalShortcut.unregisterAll();
    try { helperProc && helperProc.kill(); } catch (e) {}
    if (adbTimer) clearInterval(adbTimer);
    stopRemote();
  });
  app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
}
