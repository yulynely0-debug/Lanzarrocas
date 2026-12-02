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
  /*zfix*/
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

/* ---------- Objetos dibujados por código (origen = parte alta de la cabeza) ---------- */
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
      c.shadowColor = '#ffe066'; c.shadowBlur = 10; c.strokeStyle = '#ffd23f'; c.lineWidth = 3; ell(0, -6, 9, 3); c.stroke(); break;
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
  const g = c.createRadialGradient(-r * .3, -r * .3, r * .1, 0, 0, r * 1.2);
  g.addColorStop(0, gold ? '#fff3a0' : '#bdbdbd'); g.addColorStop(1, gold ? '#b8860b' : '#5a5a5a');
  c.fillStyle = g; c.fill(); c.strokeStyle = gold ? '#7a5a00' : '#363636'; c.lineWidth = 1; c.stroke();
  c.restore();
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

/* ---------- Partículas y efectos ---------- */
const P = []; let shake = 0;
function burst(x, y, n, cols, sp, life, g = .15, size = 3) {
  for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = Math.random() * sp; P.push({ k: 'd', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - sp * .3, l: life * (.6 + Math.random() * .6), m: life, s: size * (.5 + Math.random()), c: cols[i % cols.length], g }); }
}
const textFx = (x, y, t, c) => P.push({ k: 't', x, y, vx: 0, vy: -1.2, l: 50, m: 50, t, c, g: 0 });
const ring = (x, y, c) => P.push({ k: 'r', x, y, vx: 0, vy: 0, l: 30, m: 30, c, g: 0 });

const pm = {};   // estado visual por jugador
function onEv(e) {
  const now = performance.now();
  if (e.t === 'throw') { const d = pm[e.id]; if (d) { d.throwAt = now; d.aim = e.a; } burst(e.x, e.y, 5, ['#fff', '#ddd'], 2, 14, .02, 2.5); }
  else if (e.t === 'hit') { const d = pm[e.id]; if (d) d.flash = 8; burst(e.x, e.y, 14, ['#ff4d4d', '#ffa94d', '#fff'], 5, 24, .2, 3); burst(e.x, e.y, 6, ['#9a9a9a', '#777'], 2.5, 22, .05, 4); textFx(e.x, e.y - 20, '-' + e.d, '#ff4d4d'); shake = Math.max(shake, 5); }
  else if (e.t === 'ko') { burst(e.x, e.y, 30, ['#ffd23f', '#ff4d4d', '#fff'], 8, 36, .25, 4); ring(e.x, e.y, '#ff4d4d'); shake = 12; }
  else if (e.t === 'ground') burst(e.x, e.y, 7, ['#a37c4b', '#c9a26b', '#7a5a33'], 3, 20, .1, 3);
  else if (e.t === 'jump') burst(e.x, e.y, 6, ['#c9a26b', '#e8d3a9'], 2, 16, .05, 3);
}

/* ---------- Personita ---------- */
function fig(d, p, mine, now) {
  const x = d.x, y = d.y, dir = p.dir, hue = (p.id * 67) % 360, fl = d.flash > 0 && (d.flash & 1);
  const col = fl ? '#fff' : \`hsl(\${hue},65%,52%)\`, dk = fl ? '#fff' : \`hsl(\${hue},60%,30%)\`;
  const air = !p.on, ph = d.phase;
  const h = 0;
  ctx.fillStyle = \`rgba(0,0,0,\${.25 * (1 - h * .6)})\`; ctx.beginPath(); ctx.ellipse(x, y + 3, 14 * (1 - h * .4), 4 * (1 - h * .4), 0, 0, 7); ctx.fill();
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const limb = (ax, ay, bx, by, w, c) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke(); };
  const hipY = y - 20, shY = y - 35;
  let f1, f2;
  if (air) { f1 = [x + 6 * dir, y - 6]; f2 = [x - 5 * dir, y - 11]; }
  else { const a = Math.sin(ph) * .7; f1 = [x + Math.sin(a) * 14, hipY + Math.cos(a) * 20]; f2 = [x - Math.sin(a) * 14, hipY + Math.cos(a) * 20]; }
  limb(x, hipY, f2[0], f2[1], 5, dk); limb(x, hipY, f1[0], f1[1], 5, col);
  ctx.fillStyle = fl ? '#fff' : '#222';
  [f2, f1].forEach(f => { ctx.beginPath(); ctx.ellipse(f[0] + 3 * dir, f[1] + 1, 5, 2.6, 0, 0, 7); ctx.fill(); });
  // brazo de atrás
  const bAng = air ? Math.PI / 2 - dir * 1 : Math.PI / 2 - Math.sin(ph) * .7;
  limb(x, shY, x + Math.cos(bAng) * 14, shY + Math.sin(bAng) * 14, 4, dk);
  // torso
  limb(x, shY, x, hipY, 6, col);
  // cabeza
  ctx.fillStyle = '#f4cfa6'; ctx.strokeStyle = dk; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x, y - 44, 9, 0, 7); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#222'; ctx.beginPath(); ctx.arc(x + 3.5 * dir, y - 45, 1.5, 0, 7); ctx.fill();
  ctx.strokeStyle = '#7a4a2a'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(x + 3 * dir, y - 42, 2.5, .2, 2.4); ctx.stroke();
  // objeto en la cabeza
  if (p.hat) { ctx.save(); ctx.translate(x, y - 53); ctx.scale(dir, 1); drawItem(ctx, p.hat, 0, 0); ctx.restore(); }
  // brazo que lanza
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
  // nombre y vida
  ctx.textAlign = 'center'; ctx.font = 'bold 11px system-ui'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,.55)';
  const label = \`\${p.name}  Nv \${p.level}\`;
  const lb = p.level >= 12 ? p.name + '  Nv MAX' : label;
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
let me = null, state = { players: [], rocks: [], ev: [] };
const inp = { l: false, r: false, j: false };

function renderMe() {
  renderMe0();
  if (me.level >= 12) {
    document.getElementById('who').textContent = name + ' · Nivel 12 MAX';
    document.getElementById('xptxt').textContent = 'XP MAX';
    document.getElementById('xpf').style.width = '100%';
  }
  document.getElementById('eqinfo').textContent = me.equip
    ? 'Halo de ángel: tus rocas van al doble de velocidad y son doradas. Toca la pantalla para lanzar.'
    : 'Sube de nivel para desbloquear el halo de ángel. Toca la pantalla para lanzar una roca.';
}
function renderMe0() {
  const L = me.level, a = 50 * (L - 1) ** 2, b = 50 * L * L;
  document.getElementById('who').textContent = \`\${name} · Nivel \${L}\`;
  document.getElementById('xptxt').textContent = \`XP \${me.xp} / \${b}\`;
  document.getElementById('xpf').style.width = Math.max(0, Math.min(100, (me.xp - a) / (b - a) * 100)) + '%';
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
    ? \`Equipado: \${NAMES[me.equip]} (\${RAR[me.equip]}). Toca la pantalla para lanzar; toca un objeto para equiparlo.\`
    : 'Sube de nivel para desbloquear objetos. Toca la pantalla para lanzar una roca.';
}
ws.onopen = () => ws.send(JSON.stringify({ type: 'join', name }));
ws.onclose = () => document.getElementById('who').textContent = 'Desconectado';
ws.onmessage = e => {
  const m = JSON.parse(e.data);
  if (m.type === 'world') { W = m.W; H = m.H; GROUND = m.GROUND; structs = m.structs; }
  else if (m.type === 'me') {
    me = m; renderMe();
    if (m.up) {
      const msg = document.getElementById('msg');
      msg.textContent = \`Nivel \${m.level}. Nuevo objeto: \${NAMES[m.equip]}\`; msg.textContent = 'Nivel ' + m.level + (m.level >= 12 ? ' MAX' : '') + (m.got ? ' · Halo de ángel desbloqueado' : ''); msg.style.opacity = 1;
      setTimeout(() => msg.style.opacity = 0, 2500);
      const d = pm[me.id]; if (d) { burst(d.x, d.y - 30, 30, ['#ffd23f', '#fff', '#bc8cff'], 7, 40, .1, 3.5); ring(d.x, d.y - 30, '#ffd23f'); }
    }
  } else if (m.type === 'state') {
    state = m; m.ev.forEach(onEv);
    const mm = me && m.players.find(q => q.id === me.id);
    if (mm) document.getElementById('hpn').textContent = 'Vida ' + Math.max(0, Math.ceil(mm.hp)) + ' / ' + mm.maxHp;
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
  for (const p of state.players) {
    const d = pm[p.id] || (pm[p.id] = { x: p.x, y: p.y, phase: 0, throwAt: -1e4, aim: 0, flash: 0 });
    const moving = Math.abs(p.x - d.x) > .4;
    d.x += (p.x - d.x) * .5; d.y += (p.y - d.y) * .5;
    if (moving) d.phase += .35;
    if (d.flash > 0) d.flash--;
    fig(d, p, me && p.id === me.id, now);
  }
  for (const r of state.rocks) {
    P.push({ k: 'd', x: r.x, y: r.y, vx: 0, vy: 0, l: 12, m: 12, s: 3, c: r.g ? '#ffd23f' : '#bbb', g: 0 });
    drawRock(ctx, r.x, r.y, 6, r.x * .08, r.g);
  }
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
const SAVE = path.join(__dirname, 'save.json');
let save = {};
try { save = JSON.parse(fs.readFileSync(SAVE)); } catch {}
let dirty = false;
setInterval(() => { if (dirty) { fs.writeFileSync(SAVE, JSON.stringify(save)); dirty = false; } }, 5000);

// Objetos desbloqueables (el cliente los dibuja por código)
const ITEMS = {
  comun:   [],
  raro:    ['aureola'],
  absurdo: [],
};
const KNOWN = new Set(Object.values(ITEMS).flat());
const HALO_LEVEL = 2;   /*zhalo*/ // nivel en el que se desbloquea el halo
function rollItem() {
  const r = Math.random();
  const l = ITEMS[r < 0.6 ? 'comun' : r < 0.9 ? 'raro' : 'absurdo'];
  return l[Math.floor(Math.random() * l.length)];
}
const levelOf = xp => Math.min(12, Math.floor(Math.sqrt(xp / 50)) + 1);
const maxHpOf = p => Math.round(100 * 1.6 ** (levelOf(save[p.name].xp) - 1));   // +20 de vida por nivel

// Estructuras del mundo. (x, y) = esquina superior izquierda. solid:false = solo decoración.
const crate = (x, y) => ({ k: 'crate', x, y, w: 40, h: 40 });
const plat = (x, y, w = 100) => ({ k: 'plat', x, y, w, h: 14 });
const STRUCTS = [
  // decoración (se dibuja detrás de todo)
  { k: 'tree', x: 420, y: GROUND, solid: false },
  { k: 'tree', x: 1010, y: GROUND, solid: false },
  { k: 'back', x: 1170, y: 708, w: 160, h: 92, solid: false },
  { k: 'gable', x: 1140, y: 628, w: 220, h: 62, solid: false },
  { k: 'flag', x: 780, y: 620, solid: false },
  // pirámide de cajas (izquierda)
  crate(100, 760), crate(140, 760), crate(140, 720), crate(180, 760), crate(180, 720), crate(180, 680),
  // plataformas que suben al cielo y bajan otra vez
  plat(240, 640), plat(380, 570), plat(520, 500), plat(660, 430), plat(800, 360),
  plat(960, 430), plat(1090, 500), plat(1220, 570),
  // torre escalonada (centro)
  { k: 'stone', x: 700, y: 740, w: 160, h: 60 },
  { k: 'stone', x: 730, y: 680, w: 100, h: 60 },
  { k: 'stone', x: 760, y: 620, w: 40, h: 60 },
  // muros bajos para cubrirse
  { k: 'stone', x: 480, y: 740, w: 24, h: 60 },
  { k: 'stone', x: 950, y: 740, w: 24, h: 60 },
  // casa con puerta a la izquierda
  { k: 'roof', x: 1150, y: 690, w: 200, h: 18 },
  { k: 'stone', x: 1150, y: 708, w: 20, h: 30 },
  { k: 'stone', x: 1330, y: 708, w: 20, h: 92 },
  // cajas derecha
  crate(1500, 760), crate(1540, 760), crate(1540, 720),
];
const SOLIDS = STRUCTS.filter(s => s.solid !== false);
const hits = (x, y, s) => x - 9 < s.x + s.w && x + 9 > s.x && y - PH < s.y + s.h && y > s.y;

/*zbots*/
const SIDE = SOLIDS.filter(s => s.k !== 'plat' && s.k !== 'roof');   // plataformas y techo no bloquean de lado
function doThrow(p) {
  if (p.cd > 0) return;
  const a = p.dir > 0 ? -0.3 : Math.PI + 0.3;
  p.cd = 15;
  rocks.push({ x: p.x + p.dir * 8, y: p.y - 35, vx: Math.cos(a) * 12, vy: Math.sin(a) * 12, owner: p.id, k: save[p.name].equip === 'aureola' ? 2 : 1 });
  ev.push({ t: 'throw', id: p.id, a, x: p.x, y: p.y - 35 });
}
function botAI(b) {
  let t = null, bd = 1e9;
  for (const q of players.values()) if (!q.bot) { const d = Math.abs(q.x - b.x) + Math.abs(q.y - b.y); if (d < bd) { bd = d; t = q; } }
  b.inp = { l: false, r: false, j: false };
  if (!t || bd > 900) return;
  const dx = t.x - b.x;
  b.dir = dx >= 0 ? 1 : -1;
  if (Math.abs(dx) > 260) b.inp[dx > 0 ? 'r' : 'l'] = true;
  else if (Math.abs(dx) < 140) b.inp[dx > 0 ? 'l' : 'r'] = true;
  if (b.on && Math.random() < 0.02) b.jreq = true;
  if (b.on && b.px !== undefined && Math.abs(b.px - b.x) < 0.1 && (b.inp.l || b.inp.r)) b.jreq = true;
  b.px = b.x;
  if (Math.abs(t.y - b.y) < 70 && Math.abs(dx) < 520 && Math.random() < 0.025) doThrow(b);
}

const html = Buffer.from(HTML, 'utf8');
const server = http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end(html);
});
const wss = new WebSocketServer({ server });

let nextId = 1, ev = [], rocks = [];
const players = new Map();
[1, 1, 2].forEach((L, i) => {
  const b = { id: nextId++, bot: true, ws: { readyState: 3, send() {} }, name: 'Bot-' + (i + 1), inp: {}, dir: -1, cd: 0, on: true };
  save[b.name] = { xp: 50 * (L - 1) ** 2, items: [], equip: '' };
  spawn(b); players.set(b.id, b);
});

function spawn(p) {
  let x = 40;
  for (let i = 0; i < 40; i++) {
    const t = 40 + Math.random() * (W - 80);
    if (!SOLIDS.some(s => hits(t, GROUND, s))) { x = t; break; }
  }
  p.x = x; p.y = GROUND; p.vx = p.vy = 0; p.on = true; p.hp = maxHpOf(p);
}
function profile(p) {
  const s = save[p.name];
  return { type: 'me', id: p.id, xp: s.xp, level: levelOf(s.xp), items: s.items, equip: s.equip };
}
function addXp(p, n) {
  if (p.bot) return;
  const s = save[p.name], old = levelOf(s.xp);
  s.xp = Math.min(7200, s.xp + n);
  let got = false;
  if (levelOf(s.xp) >= HALO_LEVEL && !s.items.includes('aureola')) { s.items.push('aureola'); s.equip = 'aureola'; got = true; }
  dirty = true;
  if (levelOf(s.xp) > old) { p.hp = maxHpOf(p); p.ws.send(JSON.stringify({ ...profile(p), up: true, got })); }
  else p.ws.send(JSON.stringify(profile(p)));
}

wss.on('connection', ws => {
  const p = { id: nextId++, ws, name: null, inp: {}, dir: 1, cd: 0, on: true };
  ws.on('message', raw => {
    let m; try { m = JSON.parse(raw); } catch { return; }
    if (m.type === 'join' && !p.name) {
      p.name = String(m.name || 'Anon').slice(0, 12);
      const s = (save[p.name] = save[p.name] || { xp: 0, items: [] });
      s.items = s.items.filter(i => KNOWN.has(i));      // limpia objetos viejos
      if (!KNOWN.has(s.equip)) s.equip = s.items[s.items.length - 1] || '';
      if (levelOf(s.xp) >= HALO_LEVEL && !s.items.includes('aureola')) { s.items.push('aureola'); s.equip = 'aureola'; }
      spawn(p); players.set(p.id, p);
      ws.send(JSON.stringify({ type: 'world', W, H, GROUND, structs: STRUCTS }));
      ws.send(JSON.stringify(profile(p)));
    } else if (!p.name) return;
    else if (m.type === 'input') { if (m.j && !p.inp.j) p.jreq = true; p.inp = { l: !!m.l, r: !!m.r, j: !!m.j }; }
    else if (m.type === 'equip' && save[p.name].items.includes(m.item)) {
      save[p.name].equip = m.item; dirty = true; ws.send(JSON.stringify(profile(p)));
    } else if (m.type === 'throw' && p.cd <= 0) {
      // siempre se lanza hacia donde mira el personaje, con un poco de arco hacia arriba
      const a = p.dir > 0 ? -0.3 : Math.PI + 0.3;
      p.cd = 15;
      rocks.push({ x: p.x + p.dir * 8, y: p.y - 35, vx: Math.cos(a) * 12, vy: Math.sin(a) * 12, owner: p.id, k: save[p.name].equip === 'aureola' ? 2 : 1 });
      ev.push({ t: 'throw', id: p.id, a, x: p.x, y: p.y - 35 });
    }
  });
  ws.on('close', () => players.delete(p.id));
});

setInterval(() => {
  for (const p of players.values()) {
    if (p.bot) botAI(p);
    const vx = (p.inp.r ? 4 : 0) - (p.inp.l ? 4 : 0);
    if (vx) p.dir = Math.sign(vx);
    if (p.jreq) {
      p.jreq = false;
      if (p.on) { p.vy = -10; p.on = false; p.jc = 1; ev.push({ t: 'jump', x: p.x, y: p.y }); }
      else if ((p.jc || 0) < 2) { p.vy = -9; p.jc = 2; ev.push({ t: 'jump', x: p.x, y: p.y - 20 }); }
    }

    // movimiento horizontal (las estructuras bloquean)
    if (vx) {
      const nx = Math.max(10, Math.min(W - 10, p.x + vx));
      const blk = SIDE.filter(s => hits(nx, p.y, s));
      if (!blk.length) p.x = nx;
      else {
        const top = Math.min(...blk.map(s => s.y)), dh = p.y - top;
        if (dh > 0 && dh <= 64 && !SIDE.some(s => hits(nx, top, s))) { p.x = nx; p.y = top; p.vy = 0; p.on = true; }
      }
    }

    // movimiento vertical (aterrizar encima / golpear la cabeza)
    p.vy += GRAV;
    let ny = p.y + p.vy;
    p.on = false;
    const overX = s => p.x + 9 > s.x && p.x - 9 < s.x + s.w;
    if (p.vy >= 0) {
      let land = null;
      for (const s of SOLIDS) if (overX(s) && p.y <= s.y + 0.01 && ny >= s.y && (land === null || s.y < land)) land = s.y;
      if (land === null && ny >= GROUND) land = GROUND;
      if (land !== null) { ny = land; p.vy = 0; p.on = true; p.jc = 0; }
    } else {
      
    }
    p.y = ny;
    if (p.cd > 0) p.cd--;
  }

  rocks = rocks.filter(r => {
    const k = r.k || 1; r.vy += RGRAV * k;
    for (let i = 0; i < 6; i++) {                 // 3 sub-pasos para no atravesar plataformas finas
      r.x += r.vx * k / 6; r.y += r.vy * k / 6;
      if (r.y > GROUND) { ev.push({ t: 'ground', x: r.x, y: GROUND }); return false; }
      if (r.x < 0 || r.x > W) return false;
      if (SOLIDS.some(s => r.x > s.x && r.x < s.x + s.w && r.y > s.y && r.y < s.y + s.h)) { ev.push({ t: 'wall', x: r.x, y: r.y }); return false; }
      for (const p of players.values()) {
        if (p.id === r.owner) continue;
        if (Math.abs(r.x - p.x) < 14 && r.y > p.y - 55 && r.y < p.y) {
          p.hp -= 20;
          ev.push({ t: 'hit', id: p.id, x: r.x, y: r.y, d: 20 });
          const o = players.get(r.owner);
          if (o) addXp(o, 5);
          if (p.hp <= 0) { ev.push({ t: 'ko', x: p.x, y: p.y - 30 }); if (o) addXp(o, 25); spawn(p); }
          return false;
        }
      }
    }
    return true;
  });

  const state = JSON.stringify({
    type: 'state', ev,
    players: [...players.values()].map(p => ({
      id: p.id, name: p.name, x: p.x, y: p.y, hp: p.hp, maxHp: maxHpOf(p), dir: p.dir, on: p.on,
      level: levelOf(save[p.name].xp), hat: save[p.name].equip || '',
    })),
    rocks: rocks.map(r => ({ x: r.x, y: r.y, g: r.k > 1 ? 1 : 0 })),
  });
  ev = [];
  for (const p of players.values()) if (p.ws.readyState === 1) p.ws.send(state);
}, 33);

server.listen(process.env.PORT || 8123, () => console.log('Juego en http://127.0.0.1:8123'));
