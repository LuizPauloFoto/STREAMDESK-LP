// Carregado antes de tudo: se algo der errado ao abrir o painel, mostra o erro na tela e grava no erros.log
'use strict';
(function () {
  const errs = [];
  function show() {
    let b = document.getElementById('early-err');
    if (!b) {
      b = document.createElement('div');
      b.id = 'early-err';
      b.style.cssText = 'position:fixed;left:10px;right:10px;bottom:10px;z-index:99999;background:#7a1f1f;color:#fff;font:13px/1.4 Segoe UI,sans-serif;padding:10px 12px;border-radius:8px;white-space:pre-wrap;max-height:45vh;overflow:auto';
      (document.body || document.documentElement).appendChild(b);
    }
    b.textContent = '⚠️ O painel encontrou um erro ao abrir. Tire um print desta mensagem e mande no chat.\n\n' + errs.slice(-5).join('\n');
  }
  function log(m) {
    // aviso inofensivo do navegador quando o painel se reajusta: não é erro
    if (/ResizeObserver loop/i.test(String(m))) return;
    errs.push(m);
    try { window.deck && window.deck.logError && window.deck.logError('tela: ' + m); } catch (e) {}
    if (window.__panelReady) return; // depois de aberto, só grava no erros.log
    if (document.body) show(); else document.addEventListener('DOMContentLoaded', show);
  }
  window.addEventListener('error', (e) => log((e.message || 'erro') + ' @' + String(e.filename || '').split('/').pop() + ':' + e.lineno));
  window.addEventListener('unhandledrejection', (e) => log('promise: ' + (e.reason && (e.reason.stack || e.reason.message) || e.reason)));
  if (!window.deck) log('A ponte com o programa (preload.js) não carregou.');
  // o painel avisa quando terminou de abrir; se não avisar, mostra o que tiver
  setTimeout(() => { if (!window.__panelReady) log('O painel não terminou de abrir (versão ' + (window.__ver || '?') + ').'); }, 8000);
})();
