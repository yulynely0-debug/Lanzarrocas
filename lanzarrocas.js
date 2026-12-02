// LANZARROCAS - todo en un solo archivo (servidor + juego).
// Ejecutar:  node lanzarrocas.js   y abrir  http://127.0.0.1:8123
// El juego (HTML/JS del cliente) esta al final del archivo, dentro de la constante HTML.
const HTML = `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, user-scalable=no">
<title>Lanzarrocas</title>
<style>
  body { margin: 0; background: #0d1117; color: #e6edf3; font-family: system-ui, sans-serif; touch-action: none; user-select: none; -webkit-user-select: none; }
  canvas#c { width: 100%; display: block; }
  #hud { padding: 8px 10px 4px; }
  #top { display: flex; justify-content: space-between; font-size: 14px; }
  #xp { height: 6px; background: #30363d; border-radius: 3px; margin-top: 5px; overflow: hidden; }
  #xpf { height: 100%; width: 0; background: linear-gradient(90deg, #58a6ff, #bc8cff); transition: width .4s; }
  #btns { display: flex; justify-content: space-between; padding: 10px; }
  #btns .g { display: flex; gap: 10px; }
  button { width: 84px; height: 66px; border-radius: 14px; border: 0; background: #2d333b; box-shadow: inset 0 -3px 0 #1c2128; }
  button:active { background: #444c56; }
  button svg { width: 34px; height: 34px; fill: #fff; }
  #inv { display: flex; gap: 6px; padding: 0 10px 4px; flex-wrap: wrap; }
  #inv canvas { width: 44px; height: 44px; border-radius: 8px; background: #161b22; border: 2px solid #30363d; }
  #inv canvas.eq { box-shadow: 0 0 0 2px #fff; }
  #eqinfo { padding: 0 10px 12px; font-size: 12px; opacity: .7; }
  #zwrap { display: flex; justify-content: center; padding: 8px 0 28px; }
  #zw { position: relative; width: 150px; height: 150px; border-radius: 50%; touch-action: none; box-shadow: 0 0 0 3px #2d333b; }
  #zr { position: absolute; top: 0; left: 0; right: 0; bottom: 0; border-radius: 50%; background: repeating-conic-gradient(#8b949e 0deg 2deg, #2d333b 2deg 15deg); }
  #zr::before { content: ""; position: absolute; top: 7px; left: 50%; width: 12px; height: 12px; margin-left: -6px; border-radius: 50%; background: #58a6ff; }
  #zc { position: absolute; top: 24px; left: 24px; right: 24px; bottom: 24px; border-radius: 50%; background: #161b22; display: flex; flex-direction: column; align-items: center; justify-content: center; font-size: 11px; letter-spacing: 1px; pointer-events: none; }
  #zc b { font-size: 20px; letter-spacing: 0; }
  #zm { position: absolute; top: -9px; left: 50%; margin-left: -7px; border-left: 7px solid transparent; border-right: 7px solid transparent; border-top: 10px solid #ffd23f; pointer-events: none; }
  #msg { position: fixed; top: 30%; width: 100%; text-align: center; font-size: 22px; font-weight: bold; color: #ffd23f; text-shadow: 0 2px 6px #000; pointer-events: none; opacity: 0; transition: opacity .4s; }
  #kf { position: fixed; top: 12px; right: 10px; font-size: 12px; color: #e6edf3; text-shadow: 0 1px 3px #000; pointer-events: none; opacity: 0; transition: opacity .4s; }
  #board { position: fixed; inset: 0; background: rgba(13,17,23,.93); display: none; flex-direction: column; align-items: center; justify-content: center; z-index: 9; font-size: 15px; }
  #board table { border-collapse: collapse; margin-top: 12px; min-width: 240px; }
  #board td { padding: 5px 12px; border-bottom: 1px solid #30363d; }
  #board .big { font-size: 20px; font-weight: bold; }
  #zwrap { position: fixed; left: 0; right: 0; bottom: 14px; padding: 0; display: flex; justify-content: center; pointer-events: none; z-index: 5; }
  #zw { width: 96px; height: 96px; pointer-events: auto; box-shadow: 0 0 0 2px #2d333b; }
  #zr::before { top: 5px; width: 9px; height: 9px; margin-left: -4.5px; }
  #zc { top: 16px; left: 16px; right: 16px; bottom: 16px; font-size: 9px; }
  #zc b { font-size: 15px; }
  #zm { top: -7px; margin-left: -5px; border-left-width: 5px; border-right-width: 5px; border-top-width: 7px; }
</style>
</head>
<body>
<div id="hud">
  <div id="top"><span id="who">Conectando...</span><span id="hpn" style="color:#3fb950"></span><span id="xptxt"></span></div>
  <div id="xp"><div id="xpf"></div></div>
</div>
<canvas id="c" width="800" height="450"></canvas>
<div id="msg"></div>
<div id="kf"></div>
<div id="board"></div>
<div id="btns">
  <div class="g">
    <button id="bl"><svg viewBox="0 0 24 24"><polygon points="16,4 6,12 16,20"/></svg></button>
    <button id="br"><svg viewBox="0 0 24 24"><polygon points="8,4 18,12 8,20"/></svg></button>
  </div>
  <button id="bj"><svg viewBox="0 0 24 24"><polygon points="4,17 12,6 20,17"/></svg></button>
</div>
<div id="inv"></div>
<div id="eqinfo">Toca la pantalla para lanzar una roca. Toca un objeto para equiparlo.</div>
<div id="zwrap"><div id="zw"><div id="zr"></div><div id="zc"><span>ZOOM</span><b id="zv">x1.0</b></div><div id="zm"></div></div></div>

<script>
const cv = document.getElementById('c'), ctx = cv.getContext('2d');
let W = 1600, H = 900, GROUND = 800, structs = [], camX = 0, camY = 0;
const NAMES = { gorra: 'Gorra', copa: 'Copa', lazo: 'Lazo', corona: 'Corona', casco: 'Casco', aureola: 'Aureola', banana: 'Banana', pez: 'Pez', queso: 'Queso', pato: 'Pato', papa: 'Papa', banera: 'Bañera' };
const RAR = { gorra: 'común', copa: 'común', lazo: 'común', corona: 'raro', casco: 'raro', aureola: 'raro', banana: 'absurdo', pez: 'absurdo', queso: 'absurdo', pato: 'absurdo', papa: 'absurdo', banera: 'absurdo' };
const RCOL = { 'común': '#8b949e', raro: '#58a6ff', absurdo: '#d946ef' };

function esc(s) { return String(s).replace(/[<>&]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;' })[c]); }
function fmt(s) { s = Math.max(0, s | 0); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }

/* ---------- Objetos dibujados por codigo ---------- */
function drawItem(c, id, x, y) {
  c.save(); c.translate(x, y); c.lineJoin = 'round'; c.lineCap = 'round'; c.lineWidth = 1.5; c.strokeStyle = 'rgba(0,0,0,.55)';
  const ell = (a, b, rx, ry, rot = 0) => { c.beginPath(); c.ellipse(a, b, rx, ry, rot, 0, 7); };
  const dot = (a, b, r, col) => { c.fillStyle = col; c.beginPath(); c.arc(a, b, r, 0, 7); c.fill(); };
  switch (id) {
    case 'gorra':
      c.fillStyle = '#d62828'; c.beginPath(); c.arc(0, 4, 9, Math.PI, 0); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#9d1c1c'; ell(8, 3.5, 7, 2.2); c.fill(); dot(0, -5, 1.6, '#fff'); break;
    case 'copa':
      c.fillStyle = '#161616'; ell(0, 2, 11, 2.6); c.fill();
      c.fillRect(-6, -13, 12, 15); c.strokeRect(-6, -13, 12, 15);
      c.fillStyle = '#c1121f'; c.fillRect(-6, -3, 12, 3); break;
    case 'lazo':
      c.fillStyle = '#ff6fa5';
      c.beginPath(); c.moveTo(5, 1); c.lineTo(-3, -5); c.lineTo(-3, 7); c.closePath(); c.fill(); c.stroke();
      c.beginPath(); c.moveTo(5, 1); c.lineTo(13, -5); c.lineTo(13, 7); c.closePath(); c.fill(); c.stroke();
      dot(5, 1, 2.8, '#d6336c'); break;
    case 'corona':
      c.fillStyle = '#ffd23f'; c.strokeStyle = '#a67c00';
      c.beginPath(); c.moveTo(-8, 3); c.lineTo(-8, -7); c.lineTo(-4, -2); c.lineTo(0, -9); c.lineTo(4, -2); c.lineTo(8, -7); c.lineTo(8, 3); c.closePath(); c.fill(); c.stroke();
      dot(-8, -7, 1.6, '#e63946'); dot(0, -9, 1.8, '#4cc9f0'); dot(8, -7, 1.6, '#e63946'); break;
    case 'casco':
      c.fillStyle = '#7d8590'; c.beginPath(); c.arc(0, 4, 10, Math.PI, 0); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#4d535c'; c.fillRect(-11, 3, 22, 2.5);
      c.strokeStyle = '#d0d7de'; c.lineWidth = 1.5; c.beginPath(); c.arc(0, 4, 7, Math.PI * 1.1, Math.PI * 1.6); c.stroke(); break;
    case 'aureola':
      c.strokeStyle = 'rgba(255,224,102,.35)'; c.lineWidth = 6; ell(0, -6, 9, 3); c.stroke();
      c.strokeStyle = '#ffd23f'; c.lineWidth = 3; ell(0, -6, 9, 3); c.stroke(); break;
    case 'banana':
      c.strokeStyle = '#ffd23f'; c.lineWidth = 6; c.beginPath(); c.moveTo(-10, -1); c.quadraticCurveTo(0, -15, 10, -1); c.stroke();
      c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-8, -3); c.quadraticCurveTo(0, -14, 8, -3); c.stroke();
      dot(-10, -1, 2.2, '#5c3b12'); dot(10, -1, 2.2, '#5c3b12'); break;
    case 'pez':
      c.fillStyle = '#3a86ff'; c.beginPath(); c.moveTo(9, -5); c.lineTo(16, -10); c.lineTo(16, 0); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(-2, -10); c.lineTo(2, -15); c.lineTo(5, -10); c.closePath(); c.fill();
      c.fillStyle = '#4cc9f0'; ell(0, -5, 10, 5.5); c.fill(); c.stroke();
      c.fillStyle = '#a9def9'; ell(0, -3, 7, 2.3); c.fill();
      dot(-5, -6.5, 1.8, '#fff'); dot(-5.3, -6.5, .8, '#111'); break;
    case 'queso':
      c.fillStyle = '#ffc300'; c.beginPath(); c.moveTo(-11, 2); c.lineTo(11, 2); c.lineTo(11, -9); c.closePath(); c.fill(); c.stroke();
      dot(2, -1, 2, '#e09f00'); dot(6, -4.5, 1.5, '#e09f00'); dot(-4, 0, 1.2, '#e09f00'); break;
    case 'pato':
      c.fillStyle = '#ff7b00'; c.beginPath(); c.moveTo(10.5, -10); c.lineTo(15.5, -8.5); c.lineTo(10.5, -7); c.closePath(); c.fill();
      c.fillStyle = '#ffd23f'; ell(0, -3, 9, 5.5); c.fill(); c.stroke();
      c.beginPath(); c.arc(7, -10, 4.5, 0, 7); c.fill(); c.stroke();
      c.fillStyle = '#f4b400'; ell(-1, -3, 5, 3); c.fill();
      dot(8.4, -11, 1, '#111'); break;
    case 'papa':
      c.fillStyle = '#b9824b'; ell(0, -4, 10, 6.5, -0.2); c.fill(); c.stroke();
      dot(-3, -5, 1.3, '#8a5a2b'); dot(3, -2, 1.1, '#8a5a2b'); dot(4, -7, 1, '#8a5a2b'); dot(-6, -2, 1, '#8a5a2b'); break;
    case 'banera':
      c.fillStyle = '#f1f5f9'; c.beginPath(); c.moveTo(-11, -6); c.lineTo(11, -6); c.quadraticCurveTo(11, 4, 0, 4); c.quadraticCurveTo(-11, 4, -11, -6); c.fill(); c.stroke();
      c.fillStyle = '#cbd5e1'; c.fillRect(-12, -8, 24, 3);
      dot(-7, 5, 1.6, '#94a3b8'); dot(7, 5, 1.6, '#94a3b8');
      c.strokeStyle = '#7dd3fc'; c.lineWidth = 1;
      [[-4, -12, 2.5], [3, -14, 3], [7, -10, 1.8]].forEach(([a, b, r]) => { c.fillStyle = 'rgba(186,230,253,.55)'; c.beginPath(); c.arc(a, b, r, 0, 7); c.fill(); c.stroke(); });
      break;
  }
  c.restore();
}

/* ---------- Roca ---------- */
const RJ = [1, .82, 1.08, .9, 1.1, .8, .98];
function drawRock(c, x, y, r, a, gold) {
  c.save(); c.translate(x, y); c.rotate(a);
  c.beginPath();
  RJ.forEach((j, i) => { const t = i / RJ.length * 6.2832, px = Math.cos(t) * r * j, py = Math.sin(t) * r * j; i ? c.lineTo(px, py) : c.moveTo(px, py); });
  c.closePath();
  c.fillStyle = gold ? '#e8b923' : '#8a8a8a';
  c.fill(); c.strokeStyle = gold ? '#7a5a00' : '#363636'; c.lineWidth = 1; c.stroke();
  c.restore();
}

/* ---------- Gato y bolita de raton ---------- */
function drawCat(x, y, dir, fl) {
  const o = fl ? '#fff' : '#f2a65a', d = fl ? '#fff' : '#9a5a22', belly = fl ? '#fff' : '#ffe2b8';
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = o; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x - dir * 4, y - 1);
  ctx.bezierCurveTo(x - dir * 13, y + 1, x - dir * 15, y - 8, x - dir * 11, y - 13); ctx.stroke();
  ctx.strokeStyle = d; ctx.lineWidth = 1; ctx.stroke();
  ctx.fillStyle = o; ctx.strokeStyle = d; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.ellipse(x, y - 3, 5.5, 6, 0, 0, 7); ctx.fill(); ctx.stroke();
  ctx.fillStyle = belly; ctx.beginPath(); ctx.ellipse(x + dir * 1, y - 2, 3, 4, 0, 0, 7); ctx.fill();
  ctx.fillStyle = o; ctx.beginPath(); ctx.ellipse(x + dir * 2, y + 2, 2.2, 1.4, 0, 0, 7); ctx.fill(); ctx.stroke();
  const hx = x + dir * 2.5, hy = y - 11;
  ctx.fillStyle = o; ctx.beginPath(); ctx.arc(hx, hy, 4.6, 0, 7); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(hx - 4, hy - 2); ctx.lineTo(hx - 3.5, hy - 7.5); ctx.lineTo(hx - 0.5, hy - 4.5); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(hx + 1, hy - 4.5); ctx.lineTo(hx + 3.5, hy - 7.5); ctx.lineTo(hx + 4, hy - 2); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#222';
  ctx.beginPath(); ctx.arc(hx + dir * 1.8, hy - 0.5, 0.9, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(hx - dir * 0.5, hy - 0.5, 0.9, 0, 7); ctx.fill();
  ctx.fillStyle = '#e88aa0'; ctx.beginPath(); ctx.arc(hx + dir * 0.6, hy + 1.8, 0.6, 0, 7); ctx.fill();
  ctx.strokeStyle = d; ctx.lineWidth = 0.6;
  ctx.beginPath(); ctx.moveTo(hx + dir * 2, hy + 1); ctx.lineTo(hx + dir * 7, hy); ctx.moveTo(hx + dir * 2, hy + 2); ctx.lineTo(hx + dir * 7, hy + 3); ctx.stroke();
}
function drawMouse(x, y, a) {
  ctx.fillStyle = '#9aa0a6'; ctx.strokeStyle = '#4a4f55'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.arc(x, y, 3.2, 0, 7); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#e88aa0'; ctx.lineWidth = 1.2; ctx.beginPath();
  ctx.moveTo(x, y); ctx.lineTo(x - Math.cos(a) * 6, y - Math.sin(a) * 6); ctx.stroke();
}

/* ---------- Perro neutral ---------- */
function drawDog(x, y, dir, hp) {
  const o = '#b07a45', d = '#5c3b1e';
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = d; ctx.lineWidth = 2.4;
  ctx.beginPath();
  [-6, -2, 2, 6].forEach(k => { ctx.moveTo(x + k, y - 5); ctx.lineTo(x + k, y); });
  ctx.stroke();
  ctx.strokeStyle = o; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(x - dir * 9, y - 10); ctx.quadraticCurveTo(x - dir * 14, y - 16, x - dir * 12, y - 20); ctx.stroke();
  ctx.fillStyle = o; ctx.strokeStyle = d; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.ellipse(x, y - 9, 10, 5, 0, 0, 7); ctx.fill(); ctx.stroke();
  const hx = x + dir * 9, hy = y - 15;
  ctx.beginPath(); ctx.arc(hx, hy, 5, 0, 7); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(hx + dir * 4, hy + 1.5, 2.6, 1.8, 0, 0, 7); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(hx - dir, hy - 3); ctx.lineTo(hx - dir * 4, hy - 8); ctx.lineTo(hx - dir * 4, hy - 1); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(hx + dir * 2, hy - 1, 0.9, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillRect(x - 14, y - 30, 28, 4);
  ctx.fillStyle = '#f85149'; ctx.fillRect(x - 13, y - 29, 26 * Math.max(0, hp) / 60, 2);
}

/* ---------- Power-ups dibujados por codigo ---------- */
function drawPU(x, y, t) {
  const bob = Math.sin(performance.now() / 300) * 2;
  ctx.save(); ctx.translate(x, y - 12 + bob); ctx.lineWidth = 2;
  if (t === 'shield') {
    ctx.fillStyle = '#58a6ff'; ctx.strokeStyle = '#1f4f8a';
    ctx.beginPath(); ctx.arc(0, 0, 9, 0, 7); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#e6f2ff'; ctx.beginPath(); ctx.arc(0, 0, 4.5, Math.PI * 1.2, Math.PI * 1.8); ctx.stroke();
  } else {
    drawRock(ctx, -4, 0, 4.5, 0, false);
    drawRock(ctx, 4, 2, 4.5, 0.5, false);
  }
  ctx.restore();
}

/* ---------- Fondo (se dibuja una vez) ---------- */
const bg = document.createElement('canvas'); bg.width = 1600; bg.height = 900;
(() => {
  const b = bg.getContext('2d');
  let g = b.createLinearGradient(0, 0, 0, 800); g.addColorStop(0, '#4a90e2'); g.addColorStop(1, '#bde3ff');
  b.fillStyle = g; b.fillRect(0, 0, 1600, 900);
  g = b.createRadialGradient(1320, 380, 5, 1320, 380, 90); g.addColorStop(0, '#fffbe0'); g.addColorStop(.25, '#ffe98a'); g.addColorStop(1, 'rgba(255,233,138,0)');
  b.fillStyle = g; b.fillRect(1200, 260, 240, 240);
  const hill = (base, amp, f, col) => { b.fillStyle = col; b.beginPath(); b.moveTo(0, 900); for (let x = 0; x <= 1600; x += 10) b.lineTo(x, base + Math.sin(x * f) * amp + Math.sin(x * f * 2.3) * amp * .4); b.lineTo(1600, 900); b.closePath(); b.fill(); };
  hill(640, 28, .008, '#7fb3a0'); hill(724, 20, .012, '#5f9a6a');
  g = b.createLinearGradient(0, 800, 0, 900);
  g.addColorStop(0, '#6abf45'); g.addColorStop(.08, '#4f9d34'); g.addColorStop(.09, '#8b5a2b'); g.addColorStop(1, '#4e3217');
  b.fillStyle = g; b.fillRect(0, 800, 1600, 100);
  let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  b.strokeStyle = '#3f8a2a'; b.lineWidth = 1.5;
  for (let i = 0; i < 320; i++) { const x = rnd() * 1600; b.beginPath(); b.moveTo(x, 801); b.lineTo(x - 2, 795 - rnd() * 4); b.moveTo(x, 801); b.lineTo(x + 2, 794 - rnd() * 4); b.stroke(); }
  for (let i = 0; i < 80; i++) { b.fillStyle = 'rgba(0,0,0,.15)'; b.beginPath(); b.ellipse(rnd() * 1600, 815 + rnd() * 70, 2 + rnd() * 4, 1 + rnd() * 2, 0, 0, 7); b.fill(); }
})();

/* ---------- Estructuras del mundo ---------- */
function drawStruct(s) {
  const c = ctx; c.lineJoin = 'round'; c.lineWidth = 2;
  if (s.k === 'crate') {
    c.fillStyle = '#b5833f'; c.strokeStyle = '#5c3b12'; c.fillRect(s.x, s.y, s.w, s.h); c.strokeRect(s.x + 1, s.y + 1, s.w - 2, s.h - 2);
    c.beginPath(); c.moveTo(s.x, s.y); c.lineTo(s.x + s.w, s.y + s.h); c.moveTo(s.x + s.w, s.y); c.lineTo(s.x, s.y + s.h); c.stroke();
  } else if (s.k === 'plat') {
    c.fillStyle = '#8b5a2b'; c.strokeStyle = '#4e3217'; c.fillRect(s.x, s.y, s.w, s.h); c.strokeRect(s.x, s.y, s.w, s.h);
    c.fillStyle = '#5fb13c'; c.fillRect(s.x, s.y, s.w, 4);
  } else if (s.k === 'stone') {
    c.fillStyle = '#8b949e'; c.fillRect(s.x, s.y, s.w, s.h);
    c.strokeStyle = '#4d535c'; c.lineWidth = 1.5;
    for (let y = s.y, r = 0; y < s.y + s.h; y += 15, r++) {
      c.beginPath(); c.moveTo(s.x, y); c.lineTo(s.x + s.w, y); c.stroke();
      for (let x = s.x + (r % 2 ? 10 : 25); x < s.x + s.w; x += 30) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, Math.min(y + 15, s.y + s.h)); c.stroke(); }
    }
    c.lineWidth = 2; c.strokeRect(s.x, s.y, s.w, s.h);
  } else if (s.k === 'roof') {
    c.fillStyle = '#a23b2a'; c.strokeStyle = '#5a1f16'; c.fillRect(s.x, s.y, s.w, s.h); c.strokeRect(s.x, s.y, s.w, s.h);
  } else if (s.k === 'back') {
    c.fillStyle = '#cfae7a'; c.fillRect(s.x, s.y, s.w, s.h);
    c.strokeStyle = 'rgba(90,60,25,.45)'; c.lineWidth = 1.5;
    for (let x = s.x + 16; x < s.x + s.w; x += 16) { c.beginPath(); c.moveTo(x, s.y); c.lineTo(x, s.y + s.h); c.stroke(); }
  } else if (s.k === 'gable') {
    c.fillStyle = '#8c2f20'; c.strokeStyle = '#5a1f16';
    c.beginPath(); c.moveTo(s.x, s.y + s.h); c.lineTo(s.x + s.w / 2, s.y); c.lineTo(s.x + s.w, s.y + s.h); c.closePath(); c.fill(); c.stroke();
  } else if (s.k === 'tree') {
    c.fillStyle = '#6b4423'; c.fillRect(s.x - 9, s.y - 90, 18, 90);
    [[0, -120, 42], [-30, -95, 30], [30, -95, 30], [0, -150, 30]].forEach(([a, b, r], i) => { c.fillStyle = i % 2 ? '#3f8f3a' : '#2f7a2e'; c.beginPath(); c.arc(s.x + a, s.y + b, r, 0, 7); c.fill(); });
  } else if (s.k === 'flag') {
    c.strokeStyle = '#555'; c.lineWidth = 3; c.beginPath(); c.moveTo(s.x, s.y); c.lineTo(s.x, s.y - 70); c.stroke();
    c.fillStyle = '#e63946'; c.beginPath(); c.moveTo(s.x, s.y - 70); c.lineTo(s.x + 34, s.y - 59); c.lineTo(s.x, s.y - 48); c.closePath(); c.fill();
  }
}
function cloud(x, y, s) {
  ctx.fillStyle = 'rgba(255,255,255,.85)';
  [[0, 0, 18], [16, -8, 22], [36, 0, 18], [18, 4, 20]].forEach(([a, b, r]) => { ctx.beginPath(); ctx.arc(x + a * s, y + b * s, r * s, 0, 7); ctx.fill(); });
}

/* ---------- Particulas y efectos (con limite) ---------- */
const P = []; let shake = 0;
const PMAX = 300;
function burst(x, y, n, cols, sp, life, g = .15, size = 3) {
  for (let i = 0; i < n; i++) {
    if (P.length >= PMAX) return;
    const a = Math.random() * 6.283, v = Math.random() * sp;
    P.push({ k: 'd', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - sp * .3, l: life * (.6 + Math.random() * .6), m: life, s: size * (.5 + Math.random()), c: cols[i % cols.length], g });
  }
}
const textFx = (x, y, t, c) => { if (P.length < PMAX) P.push({ k: 't', x, y, vx: 0, vy: -1.2, l: 50, m: 50, t, c, g: 0 }); };
const ring = (x, y, c) => { if (P.length < PMAX) P.push({ k: 'r', x, y, vx: 0, vy: 0, l: 30, m: 30, c, g: 0 }); };

const pm = {};
function onEv(e) {
  const now = performance.now();
  if (e.t === 'throw') { const d = pm[e.id]; if (d) { d.throwAt = now; d.aim = e.a; } burst(e.x, e.y, 5, ['#fff', '#ddd'], 2, 14, .02, 2.5); }
  else if (e.t === 'hit') { const d = pm[e.id]; if (d) d.flash = 8; burst(e.x, e.y, 14, ['#ff4d4d', '#ffa94d', '#fff'], 5, 24, .2, 3); burst(e.x, e.y, 6, ['#9a9a9a', '#777'], 2.5, 22, .05, 4); textFx(e.x, e.y - 20, '-' + Math.round(e.d), '#ff4d4d'); shake = Math.max(shake, 5); }
  else if (e.t === 'block') { burst(e.x, e.y, 16, ['#58a6ff', '#e6f2ff'], 4, 22, .05, 3); ring(e.x, e.y, '#58a6ff'); }
  else if (e.t === 'dhit') { burst(e.x, e.y, 10, ['#b07a45', '#5c3b1e', '#fff'], 4, 20, .2, 3); shake = Math.max(shake, 4); }
  else if (e.t === 'ko') { burst(e.x, e.y, 30, ['#ffd23f', '#ff4d4d', '#fff'], 8, 36, .25, 4); ring(e.x, e.y, '#ff4d4d'); shake = 12; }
  else if (e.t === 'ground') burst(e.x, e.y, 7, ['#a37c4b', '#c9a26b', '#7a5a33'], 3, 20, .1, 3);
  else if (e.t === 'jump') burst(e.x, e.y, 6, ['#c9a26b', '#e8d3a9'], 2, 16, .05, 3);
  else if (e.t === 'mshot') burst(e.x, e.y, 3, ['#e88aa0', '#9aa0a6'], 1.5, 10, .02, 2);
  else if (e.t === 'kill') { const kf = document.getElementById('kf'); kf.textContent = e.txt; kf.style.opacity = 1; clearTimeout(kf._t); kf._t = setTimeout(() => kf.style.opacity = 0, 2500); }
}

/* ---------- Personita ---------- */
function fig(d, p, mine, now) {
  const x = d.x, y = d.y, dir = p.dir, hue = (p.id * 67) % 360, fl = d.flash > 0 && (d.flash & 1);
  const col = fl ? '#fff' : 'hsl(' + hue + ',65%,52%)', dk = fl ? '#fff' : 'hsl(' + hue + ',60%,30%)';
  const air = !p.on, ph = d.phase;
  ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(x, y + 3, 14, 4, 0, 0, 7); ctx.fill();
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const limb = (ax, ay, bx, by, w, c) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke(); };
  const hipY = y - 20, shY = y - 35;
  let f1, f2;
  if (air) { f1 = [x + 6 * dir, y - 6]; f2 = [x - 5 * dir, y - 11]; }
  else { const a = Math.sin(ph) * .7; f1 = [x + Math.sin(a) * 14, hipY + Math.cos(a) * 20]; f2 = [x - Math.sin(a) * 14, hipY + Math.cos(a) * 20]; }
  limb(x, hipY, f2[0], f2[1], 5, dk); limb(x, hipY, f1[0], f1[1], 5, col);
  ctx.fillStyle = fl ? '#fff' : '#222';
  [f2, f1].forEach(f => { ctx.beginPath(); ctx.ellipse(f[0] + 3 * dir, f[1] + 1, 5, 2.6, 0, 0, 7); ctx.fill(); });
  const bAng = air ? Math.PI / 2 - dir * 1 : Math.PI / 2 - Math.sin(ph) * .7;
  limb(x, shY, x + Math.cos(bAng) * 14, shY + Math.sin(bAng) * 14, 4, dk);
  limb(x, shY, x, hipY, 6, col);
  ctx.fillStyle = '#f4cfa6'; ctx.strokeStyle = dk; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x, y - 44, 9, 0, 7); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#222'; ctx.beginPath(); ctx.arc(x + 3.5 * dir, y - 45, 1.5, 0, 7); ctx.fill();
  ctx.strokeStyle = '#7a4a2a'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(x + 3 * dir, y - 42, 2.5, .2, 2.4); ctx.stroke();
  if (p.level >= 3) drawCat(x - dir * 4, shY + 1, dir, fl);
  if (p.hat) { ctx.save(); ctx.translate(x, y - 53); ctx.scale(dir, 1); drawItem(ctx, p.hat, 0, 0); ctx.restore(); }
  const dt = now - d.throwAt; let ang, hold = false;
  if (dt < 260) {
    const t = Math.min(1, dt / 160), e = 1 - Math.pow(1 - t, 3), wind = d.aim - 1.7 * dir;
    ang = wind + (d.aim - wind) * e;
  } else {
    hold = true;
    ang = air ? Math.PI / 2 + dir * .9 : Math.PI / 2 + dir * .3 + Math.sin(ph) * .6;
  }
  const hx = x + Math.cos(ang) * 15, hy = shY + Math.sin(ang) * 15;
  limb(x, shY, hx, hy, 4, col);
  ctx.fillStyle = '#f4cfa6'; ctx.beginPath(); ctx.arc(hx, hy, 2.6, 0, 7); ctx.fill();
  if (hold) drawRock(ctx, hx + dir * 3, hy, 4, 0, p.hat === 'aureola');
  if (p.shield) { ctx.strokeStyle = 'rgba(88,166,255,.85)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y - 22, 24, 0, 7); ctx.stroke(); }
  ctx.textAlign = 'center'; ctx.font = 'bold 11px system-ui'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,.55)';
  const lb = p.level >= 12 ? p.name + '  Nv MAX' : p.name + '  Nv ' + p.level;
  ctx.strokeText(lb, x, y - 83); ctx.fillStyle = '#fff'; ctx.fillText(lb, x, y - 83);
  ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillRect(x - 19, y - 79, 38, 6);
  ctx.fillStyle = p.hp > .5 * (p.maxHp || 100) ? '#3fb950' : p.hp > .25 * (p.maxHp || 100) ? '#d29922' : '#f85149';
  ctx.fillRect(x - 18, y - 78, 36 * Math.max(0, p.hp) / (p.maxHp || 100), 4);
  ctx.font = 'bold 9px system-ui'; ctx.lineWidth = 2.5; ctx.strokeStyle = 'rgba(0,0,0,.6)';
  const hpt = Math.max(0, Math.ceil(p.hp)) + '/' + (p.maxHp || 100);
  ctx.strokeText(hpt, x, y - 68); ctx.fillStyle = '#fff'; ctx.fillText(hpt, x, y - 68);
  if (mine) { ctx.fillStyle = '#ffd23f'; ctx.beginPath(); ctx.moveTo(x - 5, y - 98); ctx.lineTo(x + 5, y - 98); ctx.lineTo(x, y - 91); ctx.closePath(); ctx.fill(); }
}

/* ---------- Red y HUD ---------- */
let name = '';
try { name = localStorage.getItem('name') || ''; } catch {}
if (!name) { name = prompt('Tu nombre:') || 'Anon'; try { localStorage.setItem('name', name); } catch {} }
const ws = new WebSocket((location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host);
let me = null, state = { players: [], rocks: [], mice: [], ev: [], pu: [], dog: null };
const inp = { l: false, r: false, j: false };

function renderMe() {
  const L = me.level;
  document.getElementById('who').textContent = name + ' · Nivel ' + L + (L >= 12 ? ' MAX' : '');
  if (L >= 12) {
    document.getElementById('xptxt').textContent = 'XP MAX';
    document.getElementById('xpf').style.width = '100%';
  } else {
    document.getElementById('xptxt').textContent = 'XP ' + me.xp + ' / ' + me.hi;
    document.getElementById('xpf').style.width = Math.max(0, Math.min(100, (me.xp - me.lo) / (me.hi - me.lo) * 100)) + '%';
  }
  const inv = document.getElementById('inv'); inv.innerHTML = '';
  const cnt = {}; me.items.forEach(i => cnt[i] = (cnt[i] || 0) + 1);
  Object.keys(cnt).forEach(id => {
    const c = document.createElement('canvas'); c.width = c.height = 88;
    const x = c.getContext('2d');
    x.save(); x.scale(2, 2); x.translate(22, 26); x.scale(1.6, 1.6); drawItem(x, id, 0, 0); x.restore();
    if (cnt[id] > 1) { x.setTransform(2, 0, 0, 2, 0, 0); x.font = 'bold 10px system-ui'; x.textAlign = 'right'; x.fillStyle = '#fff'; x.fillText('x' + cnt[id], 41, 41); }
    c.style.borderColor = RCOL[RAR[id]];
    if (id === me.equip) c.className = 'eq';
    c.onclick = () => ws.readyState === 1 && ws.send(JSON.stringify({ type: 'equip', item: id }));
    inv.appendChild(c);
  });
  document.getElementById('eqinfo').textContent = me.equip
    ? 'Equipado: ' + NAMES[me.equip] + ' (' + RAR[me.equip] + '). Toca la pantalla para lanzar; toca un objeto para equiparlo.'
    : 'Sube de nivel para desbloquear objetos. Toca la pantalla para lanzar una roca.';
}
function showMsg(t) {
  const msg = document.getElementById('msg');
  msg.textContent = t; msg.style.opacity = 1;
  clearTimeout(msg._t); msg._t = setTimeout(() => msg.style.opacity = 0, 2500);
}
let boardKey = '';
function showBoard(m) {
  const b = document.getElementById('board');
  if (!m.inter) { if (b.style.display !== 'none') b.style.display = 'none'; boardKey = ''; return; }
  const key = m.board.map(r => r.name + r.k + r.d).join('|') + m.map;
  b.style.display = 'flex';
  if (key === boardKey) return;
  boardKey = key;
  let rows = '<tr><td>Jugador</td><td>K</td><td>D</td></tr>';
  m.board.forEach(r => { rows += '<tr><td>' + esc(r.name) + '</td><td>' + r.k + '</td><td>' + r.d + '</td></tr>'; });
  b.innerHTML = '<div class="big">Fin de la ronda</div><div>Siguiente mapa: ' + esc(m.map) + '</div><table>' + rows + '</table><div style="margin-top:12px;opacity:.7">Nueva ronda en unos segundos</div>';
}
ws.onopen = () => ws.send(JSON.stringify({ type: 'join', name }));
ws.onclose = () => document.getElementById('who').textContent = 'Desconectado';
ws.onmessage = e => {
  const m = JSON.parse(e.data);
  if (m.type === 'world') {
    W = m.W; H = m.H; GROUND = m.GROUND; structs = m.structs;
    if (me) showMsg('Nuevo mapa: ' + m.map);
  }
  else if (m.type === 'me') {
    me = m; renderMe();
    if (m.up) {
      showMsg('Nivel ' + m.level + (m.level >= 12 ? ' MAX' : '') + (m.got ? ' · Halo de ángel desbloqueado' : '') + (m.level === 3 ? ' · Gato desbloqueado' : ''));
      const d = pm[me.id]; if (d) { burst(d.x, d.y - 30, 30, ['#ffd23f', '#fff', '#bc8cff'], 7, 40, .1, 3.5); ring(d.x, d.y - 30, '#ffd23f'); }
    }
    if (m.reset) showMsg('Te vencieron. Nivel reiniciado');
  } else if (m.type === 'state') {
    state = m; m.ev.forEach(onEv);
    showBoard(m);
    const mm = me && m.players.find(q => q.id === me.id);
    if (mm && me) document.getElementById('hpn').textContent = 'Vida ' + Math.max(0, Math.ceil(mm.hp)) + ' / ' + mm.maxHp + ' · K ' + me.kills + ' D ' + me.deaths + (m.inter ? '' : ' · Ronda ' + fmt(m.rt));
  }
};

function sendInput() { ws.readyState === 1 && ws.send(JSON.stringify({ type: 'input', ...inp })); }
function hold(id, key) {
  const b = document.getElementById(id);
  const set = v => e => { e.preventDefault(); inp[key] = v; sendInput(); };
  b.addEventListener('pointerdown', set(true));
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => b.addEventListener(ev, set(false)));
}
hold('bl', 'l'); hold('br', 'r'); hold('bj', 'j');
const keys = { ArrowLeft: 'l', ArrowRight: 'r', ArrowUp: 'j' };
addEventListener('keydown', e => { if (keys[e.key]) { inp[keys[e.key]] = true; sendInput(); } });
addEventListener('keyup', e => { if (keys[e.key]) { inp[keys[e.key]] = false; sendInput(); } });

cv.addEventListener('pointerdown', e => {
  const mp = me && state.players.find(p => p.id === me.id);
  if (!mp || ws.readyState !== 1) return;
  const r = cv.getBoundingClientRect();
  const tx = (e.clientX - r.left) * 800 / r.width, ty = (e.clientY - r.top) * 450 / r.height;
  ws.send(JSON.stringify({ type: 'throw', dx: tx - mp.x, dy: ty - (mp.y - 30) }));
});

/* ---------- Prediccion de tu personita ---------- */
const pred = { x: null, y: null };
let lastNow = performance.now();
function stepPred(now) {
  const dt = Math.min(50, now - lastNow) / 33; lastNow = now;
  if (!me) return;
  const mp = state.players.find(p => p.id === me.id);
  if (!mp) return;
  if (pred.x === null) { pred.x = mp.x; pred.y = mp.y; return; }
  const vx = ((inp.r ? 4 : 0) - (inp.l ? 4 : 0)) * dt;
  pred.x = Math.max(10, Math.min(W - 10, pred.x + vx));
  const diff = mp.x - pred.x;
  pred.x += Math.abs(diff) > 60 ? diff : diff * 0.15;
  pred.y += (mp.y - pred.y) * 0.5;
}

/* ---------- Ruedita de zoom ---------- */
let zoom = 1, zoomT = 1, zrot = 0;
function setZoom(v) { zoomT = Math.max(0.5, Math.min(2, v)); document.getElementById('zv').textContent = 'x' + zoomT.toFixed(1); }
(function () {
  const zw = document.getElementById('zw'), zr = document.getElementById('zr');
  let drag = false, last = 0;
  const ang = e => { const r = zw.getBoundingClientRect(); return Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)); };
  zw.addEventListener('pointerdown', e => { e.preventDefault(); drag = true; last = ang(e); zw.setPointerCapture(e.pointerId); });
  zw.addEventListener('pointermove', e => {
    if (!drag) return;
    const a = ang(e); let d = a - last; last = a;
    if (d > Math.PI) d -= 2 * Math.PI;
    if (d < -Math.PI) d += 2 * Math.PI;
    zrot += d; zr.style.transform = 'rotate(' + zrot + 'rad)';
    setZoom(zoomT * Math.exp(d * 0.3));
  });
  ['pointerup', 'pointercancel'].forEach(t => zw.addEventListener(t, () => { drag = false; }));
  addEventListener('wheel', e => setZoom(zoomT * Math.exp(-e.deltaY * 0.001)), { passive: true });
})();

/* ---------- Bucle de dibujo ---------- */
function draw(now) {
  stepPred(now);
  ctx.fillStyle = '#0d1117'; ctx.fillRect(0, 0, 800, 450);
  ctx.save();
  if (shake > .3) { ctx.translate((Math.random() - .5) * shake, (Math.random() - .5) * shake); shake *= .88; } else shake = 0;
  zoom += (zoomT - zoom) * .2;
  const mp0 = me && pm[me.id];
  const tx0 = Math.max(0, Math.min(W - 800 / zoom, (mp0 ? mp0.x : W / 2) - 400 / zoom));
  const ty0 = Math.max(0, Math.min(H - 450 / zoom, (mp0 ? mp0.y : GROUND) - 300 / zoom));
  camX += (tx0 - camX) * .2; camY += (ty0 - camY) * .2;
  camX = Math.max(0, Math.min(W - 800 / zoom, camX)); camY = Math.max(0, Math.min(H - 450 / zoom, camY));
  ctx.scale(zoom, zoom);
  ctx.translate(-Math.round(camX), -Math.round(camY));
  ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip();
  ctx.drawImage(bg, 0, 0);
  const t = now / 1000;
  cloud(((t * 6) % 1900) - 150, 470, 1); cloud(((t * 4 + 700) % 1900) - 150, 540, .7); cloud(((t * 9 + 1300) % 1900) - 150, 430, .8);
  structs.filter(q => q.solid === false).forEach(drawStruct); structs.filter(q => q.solid !== false).forEach(drawStruct);
  for (const u of state.pu || []) drawPU(u.x, GROUND, u.t);
  if (state.dog) drawDog(state.dog.x, state.dog.y, state.dog.dir, state.dog.hp);
  for (const p of state.players) {
    const isMe = me && p.id === me.id;
    const d = pm[p.id] || (pm[p.id] = { x: p.x, y: p.y, phase: 0, throwAt: -1e4, aim: 0, flash: 0 });
    const tx = isMe && pred.x !== null ? pred.x : p.x;
    const ty = isMe && pred.y !== null ? pred.y : p.y;
    const moving = Math.abs(tx - d.x) > .4;
    if (isMe) { d.x = tx; d.y = ty; }
    else { d.x += (tx - d.x) * .5; d.y += (ty - d.y) * .5; }
    if (moving) d.phase += .35;
    if (d.flash > 0) d.flash--;
    fig(d, p, isMe, now);
  }
  for (const r of state.rocks) {
    if (P.length < PMAX) P.push({ k: 'd', x: r.x, y: r.y, vx: 0, vy: 0, l: 12, m: 12, s: 3, c: r.g ? '#ffd23f' : '#bbb', g: 0 });
    drawRock(ctx, r.x, r.y, 6, r.x * .08, r.g);
  }
  for (const m of state.mice || []) drawMouse(m.x, m.y, m.a);
  for (let i = P.length - 1; i >= 0; i--) {
    const p = P[i]; p.x += p.vx; p.y += p.vy; p.vy += p.g; p.l--;
    if (p.l <= 0) { P.splice(i, 1); continue; }
    const a = p.l / p.m; ctx.globalAlpha = a;
    if (p.k === 'd') { ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(p.x, p.y, p.s * a + .5, 0, 7); ctx.fill(); }
    else if (p.k === 't') { ctx.fillStyle = p.c; ctx.font = 'bold 16px system-ui'; ctx.textAlign = 'center'; ctx.fillText(p.t, p.x, p.y); }
    else { ctx.strokeStyle = p.c; ctx.lineWidth = 3 * a; ctx.beginPath(); ctx.arc(p.x, p.y, (1 - a) * 50 + 5, 0, 7); ctx.stroke(); }
  }
  ctx.globalAlpha = 1;
  ctx.restore();
  requestAnimationFrame(draw);
}
requestAnimationFrame(draw);
</script>
</body>
</html>
`;

const http = require('http'), fs = require('fs'), path = require('path');
const { WebSocketServer } = require('ws');

const W = 1600, H = 900, GROUND = 800, GRAV = 0.5, RGRAV = 0.3, PH = 52;
const ROUND_MS = 180000, INTER_MS = 8000, MAP_EVERY = 5, PU_EVERY = 12000, DOG_HP = 60, DOG_RESPAWN = 15000;
const SAVE = path.join(__dirname, 'save.json');
let save = {};
try { save = JSON.parse(fs.readFileSync(SAVE)); } catch {}
let dirty = false;
setInterval(() => { if (dirty) { fs.writeFileSync(SAVE, JSON.stringify(save)); dirty = false; } }, 5000);

// Objetos desbloqueables (el cliente los dibuja por codigo)
const ITEMS = { comun: [], raro: ['aureola'], absurdo: [] };
const KNOWN = new Set(Object.values(ITEMS).flat());
const HALO_LEVEL = 2, CAT_LEVEL = 3, CAT_CD = 7, MOUSE_DMG = 1.33, MOUSE_RANGE = 700;
const MAX_LVL = 12, MAX_XP = 7200;

function rollItem() {
  const r = Math.random();
  const l = ITEMS[r < 0.6 ? 'comun' : r < 0.9 ? 'raro' : 'absurdo'];
  return l[Math.floor(Math.random() * l.length)];
}
// Nivel L empieza en 50*(L-1)^2 de XP y termina en 50*L^2.
const levelOf = xp => Math.min(MAX_LVL, Math.floor(Math.sqrt(xp / 50)) + 1);
const loOf = L => 50 * (L - 1) * (L - 1);
const hiOf = L => 50 * L * L;
const maxHpOf = lvl => Math.round(100 * 1.6 ** (lvl - 1));

// Estructuras base. (x, y) = esquina superior izquierda. solid:false = solo decoracion.
const crate = (x, y) => ({ k: 'crate', x, y, w: 40, h: 40 });
const plat = (x, y, w = 100) => ({ k: 'plat', x, y, w, h: 14 });
const BASE_STRUCTS = [
  { k: 'tree', x: 420, y: GROUND, solid: false },
  { k: 'tree', x: 1010, y: GROUND, solid: false },
  { k: 'back', x: 1170, y: 708, w: 160, h: 92, solid: false },
  { k: 'gable', x: 1140, y: 628, w: 220, h: 62, solid: false },
  { k: 'flag', x: 780, y: 620, solid: false },
  crate(100, 760), crate(140, 760), crate(140, 720), crate(180, 760), crate(180, 720), crate(180, 680),
  plat(240, 640), plat(380, 570), plat(520, 500), plat(660, 430), plat(800, 360),
  plat(960, 430), plat(1090, 500), plat(1220, 570),
  { k: 'stone', x: 700, y: 740, w: 160, h: 60 },
  { k: 'stone', x: 730, y: 680, w: 100, h: 60 },
  { k: 'stone', x: 760, y: 620, w: 40, h: 60 },
  { k: 'stone', x: 480, y: 740, w: 24, h: 60 },
  { k: 'stone', x: 950, y: 740, w: 24, h: 60 },
  { k: 'roof', x: 1150, y: 690, w: 200, h: 18 },
  { k: 'stone', x: 1150, y: 708, w: 20, h: 30 },
  { k: 'stone', x: 1330, y: 708, w: 20, h: 92 },
  crate(1500, 760), crate(1540, 760), crate(1540, 720),
];
// Mapa espejo: la misma estructura reflejada en horizontal.
const mirror = s => Object.assign({}, s, { x: W - s.x - (s.w || 0) });
const MAP_NAMES = ['Mapa normal', 'Mapa espejo'];

let STRUCTS, SOLIDS, SIDE, mapIdx = 0, pendingMap = false, deathsSinceMap = 0;
function applyMap(i) {
  mapIdx = i % 2;
  STRUCTS = mapIdx ? BASE_STRUCTS.map(mirror) : BASE_STRUCTS;
  SOLIDS = STRUCTS.filter(s => s.solid !== false);
  SIDE = SOLIDS.filter(s => s.k !== 'plat' && s.k !== 'roof');
}
applyMap(0);

const hits = (x, y, s) => x - 9 < s.x + s.w && x + 9 > s.x && y - PH < s.y + s.h && y > s.y;
const worldMsg = () => JSON.stringify({ type: 'world', W, H, GROUND, structs: STRUCTS, map: MAP_NAMES[mapIdx] });

const html = Buffer.from(HTML, 'utf8');
const server = http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end(html);
});
const wss = new WebSocketServer({ server });

let nextId = 1, ev = [], rocks = [], mice = [], pu = [], dog = null, dogAt = 0;
let puAt = Date.now() + PU_EVERY, roundEnd = 0, inter = false, interEnd = 0;
const players = new Map();

function spawn(p) {
  let x = 40;
  for (let i = 0; i < 40; i++) {
    const t = 40 + Math.random() * (W - 80);
    if (!SOLIDS.some(s => hits(t, GROUND, s))) { x = t; break; }
  }
  p.x = x; p.y = GROUND; p.vx = p.vy = 0; p.on = true; p.shield = 0; p.dbl = 0;
  p.hp = maxHpOf(levelOf(save[p.name].xp));
}
function profile(p, extra = {}) {
  const s = save[p.name], L = levelOf(s.xp);
  return { type: 'me', id: p.id, xp: s.xp, level: L, lo: loOf(L), hi: hiOf(L), items: s.items, equip: s.equip,
    kills: s.kills || 0, deaths: s.deaths || 0, ...extra };
}
function addXp(p, n) {
  const s = save[p.name];
  s.xp = Math.min(MAX_XP, s.xp + n);
  const L = levelOf(s.xp);
  const up = L > (s.lvl || 1);
  s.lvl = L;
  let got = false;
  if (L >= HALO_LEVEL && !s.items.includes('aureola')) { s.items.push('aureola'); s.equip = 'aureola'; got = true; }
  dirty = true;
  if (up) { p.hp = maxHpOf(L); p.ws.send(JSON.stringify(profile(p, { up: true, got }))); }
  else p.ws.send(JSON.stringify(profile(p)));
}
// Golpe a un jugador. o = jugador que golpea (o null). by = nombre si lo golpea el perro.
function hurt(p, dmg, o, ex, ey, by) {
  if (p.shield) { p.shield = 0; ev.push({ t: 'block', x: ex, y: ey }); return; }
  p.hp -= dmg;
  ev.push({ t: 'hit', id: p.id, x: ex, y: ey, d: dmg });
  if (o) addXp(o, dmg >= 20 ? 5 : 2);
  if (p.hp <= 0) {
    ev.push({ t: 'ko', x: p.x, y: p.y - 30 });
    ev.push({ t: 'kill', txt: (o ? o.name : (by || 'Alguien')) + ' derribo a ' + p.name });
    if (o) { o.k = (o.k || 0) + 1; const so = save[o.name]; so.kills = (so.kills || 0) + 1; addXp(o, 25); }
    p.d = (p.d || 0) + 1;
    const sp = save[p.name]; sp.deaths = (sp.deaths || 0) + 1;
    sp.xp = 0; sp.lvl = 1; dirty = true;
    deathsSinceMap++; if (deathsSinceMap >= MAP_EVERY) pendingMap = true;
    spawn(p);
    p.ws.send(JSON.stringify(profile(p, { reset: true })));
  }
}
function makeRock(p, a) {
  rocks.push({ x: p.x + p.dir * 8, y: p.y - 35, vx: Math.cos(a) * 12, vy: Math.sin(a) * 12, owner: p.id, k: save[p.name].equip === 'aureola' ? 2 : 1 });
}
function spawnDog() { dog = { x: 100 + Math.random() * (W - 200), y: GROUND, hp: DOG_HP, dir: 1, ccd: 0 }; }
function broadcastWorld() {
  const msg = worldMsg();
  for (const p of players.values()) if (p.ws.readyState === 1) p.ws.send(msg);
}
function startRound() {
  inter = false; roundEnd = Date.now() + ROUND_MS;
  if (pendingMap) { pendingMap = false; deathsSinceMap = 0; applyMap(mapIdx + 1); broadcastWorld(); }
  for (const p of players.values()) { p.k = 0; p.d = 0; spawn(p); }
  rocks = []; mice = []; pu = []; spawnDog(); dogAt = 0;
}

wss.on('connection', ws => {
  const p = { id: nextId++, ws, name: null, inp: {}, dir: 1, cd: 0, ccd: 0, on: true, k: 0, d: 0, shield: 0, dbl: 0 };
  ws.on('message', raw => {
    let m; try { m = JSON.parse(raw); } catch { return; }
    if (m.type === 'join' && !p.name) {
      p.name = String(m.name || 'Anon').slice(0, 12);
      const s = (save[p.name] = save[p.name] || { xp: 0, items: [] });
      s.items = s.items.filter(i => KNOWN.has(i));
      if (!KNOWN.has(s.equip)) s.equip = s.items[s.items.length - 1] || '';
      s.lvl = levelOf(s.xp);
      if (s.lvl >= HALO_LEVEL && !s.items.includes('aureola')) { s.items.push('aureola'); s.equip = 'aureola'; }
      spawn(p); players.set(p.id, p);
      ws.send(worldMsg());
      ws.send(JSON.stringify(profile(p)));
    } else if (!p.name) return;
    else if (m.type === 'input') { if (m.j && !p.inp.j) p.jreq = true; p.inp = { l: !!m.l, r: !!m.r, j: !!m.j }; }
    else if (m.type === 'equip' && save[p.name].items.includes(m.item)) {
      save[p.name].equip = m.item; dirty = true; ws.send(JSON.stringify(profile(p)));
    } else if (m.type === 'throw' && p.cd <= 0 && !inter) {
      const base = p.dir > 0 ? -0.3 : Math.PI + 0.3;
      p.cd = 15;
      if (p.dbl) { p.dbl = 0; makeRock(p, base - 0.1); makeRock(p, base + 0.1); }
      else makeRock(p, base);
      ev.push({ t: 'throw', id: p.id, a: base, x: p.x, y: p.y - 35 });
    }
  });
  ws.on('close', () => players.delete(p.id));
});

function gameTick(now) {
  // jugadores: movimiento y salto
  for (const p of players.values()) {
    const vx = (p.inp.r ? 4 : 0) - (p.inp.l ? 4 : 0);
    if (vx) p.dir = Math.sign(vx);
    if (p.jreq) {
      p.jreq = false;
      if (p.on) { p.vy = -10; p.on = false; p.jc = 1; ev.push({ t: 'jump', x: p.x, y: p.y }); }
      else if ((p.jc || 0) < 2) { p.vy = -9; p.jc = 2; ev.push({ t: 'jump', x: p.x, y: p.y - 20 }); }
    }
    if (vx) {
      const nx = Math.max(10, Math.min(W - 10, p.x + vx));
      const blk = SIDE.filter(s => hits(nx, p.y, s));
      if (!blk.length) p.x = nx;
      else {
        const top = Math.min(...blk.map(s => s.y)), dh = p.y - top;
        if (dh > 0 && dh <= 64 && !SIDE.some(s => hits(nx, top, s))) { p.x = nx; p.y = top; p.vy = 0; p.on = true; }
      }
    }
    p.vy += GRAV;
    let ny = p.y + p.vy;
    p.on = false;
    const overX = s => p.x + 9 > s.x && p.x - 9 < s.x + s.w;
    if (p.vy >= 0) {
      let land = null;
      for (const s of SOLIDS) if (overX(s) && p.y <= s.y + 0.01 && ny >= s.y && (land === null || s.y < land)) land = s.y;
      if (land === null && ny >= GROUND) land = GROUND;
      if (land !== null) { ny = land; p.vy = 0; p.on = true; p.jc = 0; }
    }
    p.y = ny;
    if (p.cd > 0) p.cd--;
    if (p.ccd > 0) p.ccd--;
    // recoger power-ups del suelo
    if (p.y > GROUND - 120) {
      pu = pu.filter(u => {
        if (Math.abs(u.x - p.x) < 22) { if (u.t === 'shield') p.shield = 1; else p.dbl = 1; return false; }
        return true;
      });
    }
  }

  // gato: dispara bolitas al jugador vivo mas cercano
  for (const p of players.values()) {
    if (levelOf(save[p.name].xp) < CAT_LEVEL || p.ccd > 0) continue;
    const cx = p.x - p.dir * 4, cy = p.y - 36;
    let t = null, bd = MOUSE_RANGE;
    for (const q of players.values()) {
      if (q === p) continue;
      const d = Math.hypot(q.x - cx, (q.y - 30) - cy);
      if (d < bd) { bd = d; t = q; }
    }
    if (!t) continue;
    const a = Math.atan2((t.y - 30) - cy, t.x - cx), sp = 14;
    mice.push({ x: cx, y: cy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, owner: p.id, life: 90 });
    p.ccd = CAT_CD;
  }

  // bolitas del gato
  mice = mice.filter(m => {
    m.x += m.vx; m.y += m.vy; m.life--;
    if (m.life <= 0 || m.x < 0 || m.x > W || m.y > GROUND) return false;
    if (SOLIDS.some(s => m.x > s.x && m.x < s.x + s.w && m.y > s.y && m.y < s.y + s.h)) return false;
    for (const p of players.values()) {
      if (p.id === m.owner) continue;
      if (Math.abs(m.x - p.x) < 14 && m.y > p.y - 55 && m.y < p.y) {
        hurt(p, MOUSE_DMG, players.get(m.owner), m.x, m.y);
        return false;
      }
    }
    return true;
  });

  // perro neutral: persigue al jugador mas cercano y muerde
  if (!dog && dogAt && now >= dogAt) spawnDog();
  if (dog) {
    let t = null, bd = Infinity;
    for (const q of players.values()) { const d = Math.abs(q.x - dog.x); if (d < bd) { bd = d; t = q; } }
    if (t) {
      const dx = t.x - dog.x;
      dog.dir = dx >= 0 ? 1 : -1;
      if (Math.abs(dx) > 16) dog.x += dog.dir * 2.2;
      if (Math.abs(dx) <= 22 && dog.ccd <= 0) { dog.ccd = 40; hurt(t, 6, null, t.x, t.y - 20, 'El perro'); }
    }
    if (dog.ccd > 0) dog.ccd--;
    dog.x = Math.max(10, Math.min(W - 10, dog.x));
  }

  // power-ups: aparece uno cada cierto tiempo
  if (now >= puAt) {
    puAt = now + PU_EVERY;
    if (pu.length < 3) pu.push({ x: 60 + Math.random() * (W - 120), t: Math.random() < 0.5 ? 'shield' : 'double' });
  }

  // rocas
  rocks = rocks.filter(r => {
    const k = r.k || 1; r.vy += RGRAV * k;
    for (let i = 0; i < 6; i++) {
      r.x += r.vx * k / 6; r.y += r.vy * k / 6;
      if (r.y > GROUND) { ev.push({ t: 'ground', x: r.x, y: GROUND }); return false; }
      if (r.x < 0 || r.x > W) return false;
      if (SOLIDS.some(s => r.x > s.x && r.x < s.x + s.w && r.y > s.y && r.y < s.y + s.h)) { ev.push({ t: 'wall', x: r.x, y: r.y }); return false; }
      if (dog && Math.abs(r.x - dog.x) < 18 && r.y > dog.y - 30 && r.y < dog.y) {
        dog.hp -= 20;
        ev.push({ t: 'dhit', x: r.x, y: r.y });
        if (dog.hp <= 0) {
          const o = players.get(r.owner);
          if (o) addXp(o, 15);
          ev.push({ t: 'kill', txt: (o ? o.name : 'Alguien') + ' derribo al perro' });
          dog = null; dogAt = now + DOG_RESPAWN;
        }
        return false;
      }
      for (const p of players.values()) {
        if (p.id === r.owner) continue;
        if (Math.abs(r.x - p.x) < 14 && r.y > p.y - 55 && r.y < p.y) {
          hurt(p, 20, players.get(r.owner), r.x, r.y);
          return false;
        }
      }
    }
    return true;
  });
}

function broadcastState(now) {
  const board = [...players.values()].map(p => ({ name: p.name, k: p.k || 0, d: p.d || 0 })).sort((a, b) => b.k - a.k || a.d - b.d);
  const state = JSON.stringify({
    type: 'state', ev, inter, board, map: MAP_NAMES[mapIdx],
    rt: inter ? 0 : Math.max(0, Math.round((roundEnd - now) / 1000)),
    dog: dog ? { x: dog.x, y: dog.y, dir: dog.dir, hp: dog.hp } : null,
    pu,
    players: [...players.values()].map(p => ({
      id: p.id, name: p.name, x: p.x, y: p.y, hp: p.hp, maxHp: maxHpOf(levelOf(save[p.name].xp)),
      dir: p.dir, on: p.on, level: levelOf(save[p.name].xp), hat: save[p.name].equip || '', shield: p.shield,
    })),
    rocks: rocks.map(r => ({ x: r.x, y: r.y, g: r.k > 1 ? 1 : 0 })),
    mice: mice.map(m => ({ x: m.x, y: m.y, a: Math.atan2(m.vy, m.vx) })),
  });
  ev = [];
  for (const p of players.values()) if (p.ws.readyState === 1) p.ws.send(state);
}

// Arranque de la primera ronda
startRound();

setInterval(() => {
  const now = Date.now();
  if (!inter && now >= roundEnd) { inter = true; interEnd = now + INTER_MS; }
  else if (inter && now >= interEnd) startRound();
  if (!inter) gameTick(now);
  broadcastState(now);
}, 33);

server.listen(process.env.PORT || 8123, () => console.log('Juego en http://127.0.0.1:8123'));
