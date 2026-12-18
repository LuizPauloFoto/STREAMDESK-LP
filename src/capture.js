'use strict';
const shot = document.getElementById('shot'), sel = document.getElementById('sel'), dim = document.getElementById('dim'), size = document.getElementById('size');
let start = null, rect = null;
window.cap.onImage((url) => { shot.src = url; });
function draw(e) {
  const x = Math.min(start.x, e.clientX), y = Math.min(start.y, e.clientY);
  const w = Math.abs(e.clientX - start.x), h = Math.abs(e.clientY - start.y);
  rect = { x, y, w, h };
  Object.assign(sel.style, { display: 'block', left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' });
  dim.style.display = 'none';
  size.style.display = 'block';
  size.textContent = Math.round(w * devicePixelRatio) + ' × ' + Math.round(h * devicePixelRatio);
  size.style.left = x + 'px'; size.style.top = Math.max(0, y - 22) + 'px';
}
document.addEventListener('mousedown', (e) => { if (e.button !== 0) { window.cap.done(null); return; } start = { x: e.clientX, y: e.clientY }; });
document.addEventListener('mousemove', (e) => { if (start) draw(e); });
document.addEventListener('mouseup', (e) => {
  if (!start) return;
  draw(e);
  start = null;
  if (rect.w < 4 || rect.h < 4) { window.cap.done(null); return; }
  window.cap.done({ x: rect.x, y: rect.y, w: rect.w, h: rect.h, vw: innerWidth, vh: innerHeight });
});
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') window.cap.done(null); });
