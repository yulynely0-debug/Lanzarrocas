// LANZARROCAS - todo en un solo archivo (servidor + juego).
// Ejecutar:  node lanzarrocas.js   y abrir  http://127.0.0.1:8123
// El juego (HTML/JS del cliente) esta al final del archivo, dentro de la constante HTML.
const HTML = `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, user-scalable=no, viewport-fit=cover">
<title>Lanzarrocas</title>
<style>
  body { margin: 0; background: #0d1117; color: #e6edf3; font-family: system-ui, sans-serif; touch-action: none; user-select: none; -webkit-user-select: none; }
  canvas#c { width: 100%; display: block; }
  #hud { padding: 8px 10px 4px; }
  #top { display: flex; justify-content: space-between; font-size: 14px; }
  #who { cursor: pointer; text-decoration: underline dotted; }
  #xp { height: 6px; background: #30363d; border-radius: 3px; margin-top: 5px; overflow: hidden; }
  #xpf { height: 100%; width: 0; background: linear-gradient(90deg, #58a6ff, #bc8cff); transition: width .4s; }
  #bar { display: flex; gap: 6px; justify-content: center; align-items: center; padding: 6px 10px; flex-wrap: wrap; }
  .slot { width: 46px; height: 46px; padding: 0; border-radius: 10px; border: 0; background: #2d333b; box-shadow: inset 0 -3px 0 #1c2128; }
  .slot canvas { width: 38px; height: 38px; display: block; margin: 0 auto; }
  .slot.sel { outline: 2px solid #58a6ff; }
  .slot.lock { opacity: .4; }
  .tool { width: auto; height: 46px; padding: 0 10px; font-size: 12px; border-radius: 10px; border: 0; background: #2d333b; color: #e6edf3; box-shadow: inset 0 -3px 0 #1c2128; }
  #btns { display: flex; justify-content: space-between; padding: 6px 10px 10px; }
  #btns .g { display: flex; gap: 10px; }
  button.mv { width: 84px; height: 66px; border-radius: 14px; border: 0; background: #2d333b; box-shadow: inset 0 -3px 0 #1c2128; }
  button.mv:active { background: #444c56; }
  button.mv svg { width: 34px; height: 34px; fill: #fff; }
  #inv { display: none; gap: 6px; padding: 0 10px 4px; flex-wrap: wrap; }
  #inv.open { display: flex; }
  #inv canvas { width: 44px; height: 44px; border-radius: 8px; background: #161b22; border: 2px solid #30363d; }
  #inv canvas.eq { box-shadow: 0 0 0 2px #fff; }
  #eqinfo { padding: 0 10px 8px; font-size: 13px; }
  #invinfo { padding: 0 10px 8px; font-size: 12px; opacity: .75; display: none; }
  #invinfo.open { display: block; }
  #zwrap { position: fixed; left: 0; right: 0; bottom: 14px; padding: 0; display: flex; justify-content: center; pointer-events: none; z-index: 5; }
  #zw { position: relative; width: 96px; height: 96px; border-radius: 50%; touch-action: none; box-shadow: 0 0 0 2px #2d333b; pointer-events: auto; }
  #zr { position: absolute; top: 0; left: 0; right: 0; bottom: 0; border-radius: 50%; background: repeating-conic-gradient(#8b949e 0deg 2deg, #2d333b 2deg 15deg); }
  #zr::before { content: ""; position: absolute; top: 5px; left: 50%; width: 9px; height: 9px; margin-left: -4.5px; border-radius: 50%; background: #58a6ff; }
  #zc { position: absolute; top: 16px; left: 16px; right: 16px; bottom: 16px; border-radius: 50%; background: #161b22; display: flex; flex-direction: column; align-items: center; justify-content: center; font-size: 9px; letter-spacing: 1px; pointer-events: none; }
  #zc b { font-size: 15px; letter-spacing: 0; }
  #zm { position: absolute; top: -7px; left: 50%; margin-left: -5px; border-left: 5px solid transparent; border-right: 5px solid transparent; border-top: 7px solid #ffd23f; pointer-events: none; }
  #msg { position: fixed; top: 16%; width: 100%; text-align: center; font-size: 22px; font-weight: bold; color: #ffd23f; text-shadow: 0 2px 6px #000; pointer-events: none; opacity: 0; transition: opacity .4s; }
  #msg.rb { font-size: 26px; color: transparent; text-shadow: none; background: linear-gradient(90deg, #ff4d4d, #ffd23f, #3fb950, #58a6ff, #d946ef, #ff4d4d); background-size: 200% auto; -webkit-background-clip: text; background-clip: text; animation: rbm 1s linear infinite; filter: drop-shadow(0 2px 4px #000); }
  @keyframes rbm { to { background-position: 200% center; } }
  #kf { position: fixed; top: 12px; right: 10px; font-size: 12px; color: #e6edf3; text-shadow: 0 1px 3px #000; pointer-events: none; opacity: 0; transition: opacity .4s; }
  #board { position: fixed; inset: 0; background: rgba(13,17,23,.93); display: none; flex-direction: column; align-items: center; justify-content: center; z-index: 9; font-size: 15px; }
  #board table { border-collapse: collapse; margin-top: 12px; min-width: 240px; }
  #board td { padding: 5px 12px; border-bottom: 1px solid #30363d; }
  #board .big { font-size: 20px; font-weight: bold; }
  #login { position: fixed; inset: 0; background: rgba(13,17,23,.97); display: none; flex-direction: column; align-items: center; justify-content: center; z-index: 10; gap: 10px; }
  #login input { font-size: 18px; padding: 10px; border-radius: 10px; border: 1px solid #30363d; background: #161b22; color: #fff; width: 220px; text-align: center; }
  #login button { width: 220px; height: 44px; font-size: 16px; border-radius: 10px; border: 0; background: #2d333b; color: #fff; }
  #login .err { color: #f85149; font-size: 13px; min-height: 16px; }

  #tools { display: flex; gap: 6px; justify-content: center; padding: 0 10px 6px; flex-wrap: wrap; }
  #rot { display: none; text-align: center; font-size: 12px; opacity: .7; padding: 2px 10px; }
  button.mv.fire { background: #5a2323; }
  @media (orientation: portrait) { #rot { display: block; } }
  @media (orientation: landscape) and (max-height: 700px) {
    html, body { height: 100%; overflow: hidden; }
    canvas#c { position: fixed; left: 50%; top: 50%; transform: translate(-50%, -50%); width: min(100vw, 177.78vh); height: min(100vh, 56.25vw); z-index: 0; }
    #hud { position: fixed; top: 0; left: 0; right: 190px; padding: 4px 10px 0 max(10px, env(safe-area-inset-left)); z-index: 4; pointer-events: none; text-shadow: 0 1px 3px #000; }
    #who { pointer-events: auto; }
    #top { font-size: 12px; gap: 8px; }
    #xp { height: 4px; margin-top: 3px; }
    #tools { position: fixed; top: 4px; right: max(8px, env(safe-area-inset-right)); z-index: 6; padding: 0; gap: 4px; flex-wrap: nowrap; }
    .tool { height: 30px; font-size: 11px; padding: 0 8px; opacity: .85; }
    #kf { top: 40px; }
    #msg { font-size: 18px; top: 14%; }
    #msg.rb { font-size: 20px; }
    #bar { position: fixed; bottom: 6px; left: 50%; transform: translateX(-50%); z-index: 5; padding: 0; gap: 4px; flex-wrap: nowrap; pointer-events: none; }
    .slot { pointer-events: auto; width: 42px; height: 42px; opacity: .9; }
    .slot canvas { width: 34px; height: 34px; }
    #eqinfo { position: fixed; bottom: 52px; left: 50%; transform: translateX(-50%); padding: 0; font-size: 11px; text-shadow: 0 1px 3px #000; pointer-events: none; z-index: 4; white-space: nowrap; }
    #btns { position: fixed; left: 0; right: 0; bottom: 0; padding: 0 max(12px, env(safe-area-inset-right)) 8px max(12px, env(safe-area-inset-left)); z-index: 4; pointer-events: none; }
    #btns .g { pointer-events: auto; gap: 8px; }
    button.mv { width: 74px; height: 62px; opacity: .6; }
    #invp { display: none; position: fixed; top: 40px; right: 8px; width: 250px; max-height: calc(100vh - 110px); overflow: auto; background: rgba(13,17,23,.94); border: 1px solid #30363d; border-radius: 12px; padding: 8px; z-index: 7; }
    #invp.open { display: block; }
    #inv { padding: 0 0 6px; }
    #invinfo { padding: 0; }
    #zwrap { left: auto; right: max(12px, env(safe-area-inset-right)); bottom: 80px; justify-content: flex-end; z-index: 4; }
    #zw { width: 72px; height: 72px; opacity: .85; }
    #zc { top: 12px; left: 12px; right: 12px; bottom: 12px; font-size: 7px; }
    #zc b { font-size: 12px; }
    #login { gap: 6px; }
  }
</style>
</head>
<body>
<div id="hud">
  <div id="top"><span id="who">Conectando...</span><span id="hpn" style="color:#3fb950"></span><span id="xptxt"></span></div>
  <div id="xp"><div id="xpf"></div></div>
</div>
<canvas id="c" width="800" height="450"></canvas>
<div id="rot">Gira el telefono para jugar en horizontal</div><div id="msg"></div>
<div id="kf"></div>
<div id="board"></div>
<div id="login">
  <div style="font-size:18px;font-weight:bold">Elige tu nombre</div>
  <input id="nin" maxlength="12" placeholder="Nombre">
  <button id="nbtn">Entrar</button>
  <div class="err" id="nerr"></div>
</div>
<div id="bar">
  <button class="slot" data-w="pistol"><canvas width="40" height="40"></canvas></button>
  <button class="slot" data-w="shotgun"><canvas width="40" height="40"></canvas></button>
  <button class="slot" data-w="machine"><canvas width="40" height="40"></canvas></button>
  <button class="slot" data-w="sniper"><canvas width="40" height="40"></canvas></button>
  <button class="slot" data-w="mp40"><canvas width="40" height="40"></canvas></button>
</div><div id="tools"><button id="bfs" class="tool">Pantalla completa</button><button id="bbag" class="tool">Mochila</button>
  <button id="bsnd" class="tool">Sonido: on</button>
</div>
<div id="btns">
  <div class="g">
    <button class="mv" id="bl"><svg viewBox="0 0 24 24"><polygon points="16,4 6,12 16,20"/></svg></button>
    <button class="mv" id="br"><svg viewBox="0 0 24 24"><polygon points="8,4 18,12 8,20"/></svg></button>
  </div>
  <div class="g"><button class="mv fire" id="bf"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="10" fill="none" stroke="#fff" stroke-width="2"/></svg></button><button class="mv" id="bj"><svg viewBox="0 0 24 24"><polygon points="4,17 12,6 20,17"/></svg></button></div>
</div>
<div id="invp"><div id="inv"></div>
<div id="invinfo"></div></div>
<div id="eqinfo">Arma: Glock</div>
<div id="zwrap"><div id="zw"><div id="zr"></div><div id="zc"><span>ZOOM</span><b id="zv">x1.0</b></div><div id="zm"></div></div></div>

<script>
const cv = document.getElementById('c'), ctx = cv.getContext('2d');
let W = 1600, H = 900, GROUND = 800, structs = [], camX = 0, camY = 0;
const NAMES = { gorra: 'Gorra', copa: 'Copa', lazo: 'Lazo', corona: 'Corona', casco: 'Casco', aureola: 'Aureola', banana: 'Banana', pez: 'Pez', queso: 'Queso', pato: 'Pato', papa: 'Papa', banera: 'Bañera' };
const RAR = { gorra: 'común', copa: 'común', lazo: 'común', corona: 'raro', casco: 'raro', aureola: 'raro', banana: 'absurdo', pez: 'absurdo', queso: 'absurdo', pato: 'absurdo', papa: 'absurdo', banera: 'absurdo' };
const RCOL = { 'común': '#8b949e', raro: '#58a6ff', absurdo: '#d946ef' };
const WNAME = { pistol: 'Glock', shotgun: 'M1887', machine: 'Uzi', sniper: 'AWM', mp40: 'MP40' };
const WLVL = { pistol: 1, shotgun: 4, machine: 6, sniper: 9, mp40: 2 };
const WMAG = { pistol: 6, shotgun: 2, machine: 30, sniper: 1, mp40: 30 };
const WIDS = ['pistol', 'shotgun', 'machine', 'sniper', 'mp40'];

function esc(s) { return String(s).replace(/[<>&]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;' })[c]); }
function fmt(s) { s = Math.max(0, s | 0); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }

/* ---------- Sonido (generado por el navegador, sin archivos) ---------- */
let sndOn = true;
try { sndOn = localStorage.getItem('snd') !== '0'; } catch (e) {}
let AC = null;
function ac() {
  try {
    if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)();
    if (AC.state === 'suspended') AC.resume();
    return AC;
  } catch (e) { return null; }
}
function tone(f, d, type, vol, slide) {
  if (!sndOn) return;
  const c = ac(); if (!c) return;
  const o = c.createOscillator(), g = c.createGain(), t = c.currentTime;
  o.type = type || 'square'; o.frequency.setValueAtTime(f, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f + slide), t + d);
  g.gain.setValueAtTime(vol || 0.05, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + d + 0.02);
}
// Ruido filtrado: sirve para estampidos, chasquidos y ecos
let NB = null;
function noiseBuf() {
  const c = ac(); if (!c) return null;
  if (!NB) {
    NB = c.createBuffer(1, c.sampleRate, c.sampleRate);
    const d = NB.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  return NB;
}
function noise(d, vol, f0, f1, ftype) {
  if (!sndOn) return;
  const c = ac(); if (!c) return;
  const b = noiseBuf(); if (!b) return;
  const s = c.createBufferSource(), fl = c.createBiquadFilter(), g = c.createGain(), t = c.currentTime;
  s.buffer = b; fl.type = ftype || 'lowpass';
  fl.frequency.setValueAtTime(f0, t);
  fl.frequency.exponentialRampToValueAtTime(Math.max(40, f1), t + d);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  s.connect(fl); fl.connect(g); g.connect(c.destination);
  s.start(t, Math.random() * 0.4); s.stop(t + d + 0.02);
}
let lastMachine = 0;
const SFX = {
  pistol: () => {
    noise(.1, .16, 6000, 600, 'lowpass');
    tone(170, .1, 'sine', .12, -110);
    tone(1900, .04, 'square', .02, -1300);
  },
  machine: () => {
    const n = performance.now();
    if (n - lastMachine < 35) return;
    lastMachine = n;
    noise(.05, .09, 4500, 700, 'lowpass');
    tone(130, .05, 'square', .035, -70);
  },
  mp40: () => {
    const n = performance.now();
    if (n - lastMachine < 30) return;
    lastMachine = n;
    noise(.05, .1, 5200, 800, 'lowpass');
    tone(160, .05, 'square', .035, -80);
  },
  shotgun: () => {
    noise(.35, .28, 3500, 140, 'lowpass');
    tone(95, .3, 'sawtooth', .13, -55);
    tone(60, .35, 'sine', .15, -25);
    setTimeout(() => tone(320, .03, 'square', .03, -150), 300);
    setTimeout(() => tone(420, .03, 'square', .03, -200), 400);
  },
  sniper: () => {
    noise(.5, .32, 7000, 180, 'lowpass');
    tone(1500, .15, 'sawtooth', .06, -1200);
    tone(75, .45, 'sine', .2, -35);
    setTimeout(() => noise(.45, .07, 1600, 180, 'lowpass'), 150);
  },
  rock: () => tone(300, .08, 'triangle', .05),
  hit: () => { noise(.07, .1, 2500, 400, 'lowpass'); tone(220, .12, 'triangle', .08, -100); },
  ko: () => { noise(.3, .12, 2000, 200, 'lowpass'); tone(330, .5, 'square', .08, -250); },
  jump: () => tone(400, .1, 'sine', .04, 200),
  pickup: () => tone(660, .15, 'sine', .07, 400),
  block: () => tone(1000, .1, 'triangle', .06, -500),
  mouse: () => tone(1400, .05, 'square', .02, -300),
  up: () => tone(523, .3, 'triangle', .08, 500),
};
document.addEventListener('pointerdown', () => ac(), { once: true });
document.getElementById('bsnd').addEventListener('click', () => {
  sndOn = !sndOn;
  try { localStorage.setItem('snd', sndOn ? '1' : '0'); } catch (e) {}
  document.getElementById('bsnd').textContent = 'Sonido: ' + (sndOn ? 'on' : 'off');
  if (sndOn) SFX.pickup();
});
document.getElementById('bsnd').textContent = 'Sonido: ' + (sndOn ? 'on' : 'off');

/* ---------- Mochila ---------- */
document.getElementById('bbag').addEventListener('click', () => {
  document.getElementById('inv').classList.toggle('open'); document.getElementById('invp').classList.toggle('open');
  document.getElementById('invinfo').classList.toggle('open');
});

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

/* ---------- Armas (dibujo) ---------- */
function drawGunIcon(c, w, locked, num) {
  c.clearRect(0, 0, 40, 40);
  c.save(); c.translate(20, 15); c.scale(1.1, 1.1);
  c.fillStyle = locked ? '#484f58' : '#c9d1d9';
  if (w === 'pistol') { c.fillRect(-9, -4, 15, 5); c.fillRect(-9, 1, 4, 7); }
  else if (w === 'machine') { c.fillRect(-12, -4, 24, 5); c.fillRect(-2, 1, 4, 8); c.fillRect(-12, 1, 7, 3); }
  else if (w === 'shotgun') { c.fillRect(-12, -5, 24, 3); c.fillRect(-12, -1, 24, 3); c.fillRect(-4, 2, 6, 5); }
  else if (w === 'mp40') { c.fillRect(-11, -4, 22, 4); c.fillRect(-11, -1, 6, 4); c.fillRect(-1, 0, 3, 10); }
  else { c.fillRect(-14, -2, 28, 3); c.fillRect(-4, -6, 10, 4); }
  c.restore();
  c.fillStyle = '#8b949e'; c.font = 'bold 9px system-ui'; c.textAlign = 'left'; c.fillText(String(num), 3, 10);
  c.font = 'bold 8px system-ui'; c.textAlign = 'center'; c.fillText(WNAME[w], 20, 37);
}
function drawGun(x, y, a, w) {
  const L = { pistol: 12, machine: 18, shotgun: 16, sniper: 24, mp40: 16 }[w] || 12;
  const T = { pistol: 3.5, machine: 4.5, shotgun: 5, sniper: 2.5, mp40: 4 }[w] || 3;
  ctx.lineCap = 'butt'; ctx.strokeStyle = '#2b2f36'; ctx.lineWidth = T;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L); ctx.stroke();
  ctx.lineCap = 'round';
}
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
function drawWings(x, y, dir, flap, now) {
  const f = flap ? Math.sin(now / 80) * 0.6 : Math.sin(now / 600) * 0.12;
  ctx.save(); ctx.translate(x, y); ctx.lineWidth = 1;
  const wing = (ox, oy, col, k) => {
    ctx.fillStyle = col; ctx.strokeStyle = '#9aa4b2';
    ctx.beginPath(); ctx.moveTo(ox, oy);
    ctx.quadraticCurveTo(ox - dir * 6 * k, oy - 14 - f * 10, ox - dir * 17 * k, oy - 14 - f * 12);
    ctx.quadraticCurveTo(ox - dir * 12 * k, oy - 4, ox - dir * 4 * k, oy + 4);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  };
  wing(-1, 0, '#dfe6ee', 1);
  wing(1, 0, '#ffffff', 0.8);
  ctx.restore();
}

/* ---------- Power-ups y cajas ---------- */
function drawPU(x, y, t) {
  const bob = Math.sin(performance.now() / 300) * 2;
  ctx.save(); ctx.translate(x, y - 12 + bob); ctx.lineWidth = 2;
  if (t === 'shield') {
    ctx.fillStyle = '#58a6ff'; ctx.strokeStyle = '#1f4f8a';
    ctx.beginPath(); ctx.arc(0, 0, 9, 0, 7); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#e6f2ff'; ctx.beginPath(); ctx.arc(0, 0, 4.5, Math.PI * 1.2, Math.PI * 1.8); ctx.stroke();
  } else if (t === 'rocks') {
    drawRock(ctx, -6, 1, 4, 0, true); drawRock(ctx, 0, -2, 4, 0.4, true); drawRock(ctx, 6, 2, 4, 0.9, true);
  } else if (t === 'heal') {
    ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#3fb950';
    ctx.beginPath(); ctx.arc(0, 0, 9, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#3fb950'; ctx.fillRect(-2, -6, 4, 12); ctx.fillRect(-6, -2, 12, 4);
  } else if (t === 'speed') {
    ctx.fillStyle = '#ffd23f'; ctx.strokeStyle = '#8a6d00';
    ctx.beginPath(); ctx.moveTo(2, -10); ctx.lineTo(-5, 1); ctx.lineTo(0, 1); ctx.lineTo(-2, 10); ctx.lineTo(5, -1); ctx.lineTo(0, -1); ctx.closePath(); ctx.fill(); ctx.stroke();
  } else if (t === 'box') {
    ctx.fillStyle = '#b5833f'; ctx.strokeStyle = '#5c3b12';
    ctx.fillRect(-10, -8, 20, 16); ctx.strokeRect(-10, -8, 20, 16);
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(-4, -1, 4, 2.5, -0.4, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(4, -1, 4, 2.5, 0.4, 0, 7); ctx.fill();
  }
  ctx.restore();
}
function drawMover(m) { drawStruct({ k: 'plat', x: m.x, y: m.y, w: m.w, h: m.h }); }
function drawMpBox(x, y, now, wid) {
  const c = ctx, b = Math.sin(now / 250) * 3;
  c.save(); c.translate(x, y);
  c.fillStyle = 'rgba(255,210,63,.18)'; c.fillRect(-6, -y, 12, y - 30);
  const g = c.createRadialGradient(0, -20, 2, 0, -20, 45);
  g.addColorStop(0, 'rgba(255,210,63,.55)'); g.addColorStop(1, 'rgba(255,210,63,0)');
  c.fillStyle = g; c.fillRect(-45, -65, 90, 90);
  c.translate(0, b);
  c.fillStyle = '#2b2f36'; c.strokeStyle = '#ffd23f'; c.lineWidth = 2.5;
  c.fillRect(-16, -28, 32, 24); c.strokeRect(-16, -28, 32, 24);
  c.fillStyle = '#ffd23f'; c.font = 'bold 11px system-ui'; c.textAlign = 'center'; c.fillText(WNAME[wid] || 'MP40', 0, -12);
  c.restore();
}

/* ---------- Fondo ---------- */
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

/* ---------- Estructuras ---------- */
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

/* ---------- Particulas y efectos ---------- */
const P = []; let shake = 0;
const PMAX = 400;
const tracers = [];
function burst(x, y, n, cols, sp, life, g = .15, size = 3) {
  for (let i = 0; i < n; i++) {
    if (P.length >= PMAX) return;
    const a = Math.random() * 6.283, v = Math.random() * sp;
    P.push({ k: 'd', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - sp * .3, l: life * (.6 + Math.random() * .6), m: life, s: size * (.5 + Math.random()), c: cols[i % cols.length], g });
  }
}
// chispas que salen en una direccion (para el fogonazo)
function sparks(x, y, a, n, sp, spread, cols, life) {
  for (let i = 0; i < n; i++) {
    if (P.length >= PMAX) return;
    const aa = a + (Math.random() - .5) * spread, v = sp * (.4 + Math.random() * .6);
    P.push({ k: 'd', x, y, vx: Math.cos(aa) * v, vy: Math.sin(aa) * v, l: life, m: life, s: 2, c: cols[i % cols.length], g: .05 });
  }
}
// casquillo que sale disparado hacia atras y arriba
function casing(x, y, a, col, size) {
  if (P.length >= PMAX) return;
  const back = a + Math.PI + (Math.random() - .5) * 1.2;
  P.push({ k: 'd', x, y, vx: Math.cos(back) * 2 + (Math.random() - .5), vy: -2.5 - Math.random() * 1.5, l: 28, m: 28, s: size, c: col, g: .3 });
}
const textFx = (x, y, t, c) => { if (P.length < PMAX) P.push({ k: 't', x, y, vx: 0, vy: -1.2, l: 50, m: 50, t, c, g: 0 }); };
const ring = (x, y, c) => { if (P.length < PMAX) P.push({ k: 'r', x, y, vx: 0, vy: 0, l: 30, m: 30, c, g: 0 }); };
const flashFx = (x, y, s, c) => { if (P.length < PMAX) P.push({ k: 'f', x, y, vx: 0, vy: 0, l: 5, m: 5, s, c, g: 0 }); };

// Efectos por arma: fogonazo, chispas, casquillos y temblor de pantalla (solo el tuyo)
const WFX = {
  pistol:  { fl: 9,  n: 4,  sp: 6,  sh: 0,  spread: 0.5, cas: '#d4a017', cs: 2 },
  machine: { fl: 7,  n: 2,  sp: 5,  sh: 0,  spread: 0.6, cas: '#d4a017', cs: 1.6 },
  shotgun: { fl: 17, n: 10, sp: 9,  sh: 6,  spread: 0.9, cas: '#c1121f', cs: 3 },
  sniper:  { fl: 14, n: 8,  sp: 11, sh: 9,  spread: 0.3, cas: '#d4a017', cs: 2.6 },
  mp40:    { fl: 7,  n: 2,  sp: 5,  sh: 0,  spread: 0.5, cas: '#d4a017', cs: 1.6 },
};
// Color y grosor del rastro de cada bala
const TC = { pistol: '#fff3b0', machine: '#ffd9a0', shotgun: '#ffb86b', sniper: '#aee2ff', mp40: '#ffe27a' };
const TW = { pistol: 2, machine: 1.6, shotgun: 1.2, sniper: 3, mp40: 1.6 };

const pm = {};
function onEv(e) {
  if (e.t === 'shot') {
    const fx = WFX[e.w];
    if (fx) {
      const a = typeof e.a === 'number' ? e.a : 0;
      const mx = e.x + Math.cos(a) * 4, my = e.y + Math.sin(a) * 4;
      flashFx(mx, my, fx.fl, '#fff3b0');
      flashFx(mx, my, fx.fl * .55, '#ffffff');
      sparks(mx, my, a, fx.n, fx.sp, fx.spread, ['#fff', '#ffd23f', '#ff9f1c'], 10);
      if (fx.cs) casing(e.x, e.y, a, fx.cas, fx.cs);
      if (fx.sh && me && e.id === me.id) shake = Math.max(shake, fx.sh);
    } else {
      burst(e.x, e.y, 4, ['#fff', '#ffd23f'], 2, 10, .02, 2.5);
    }
    (SFX[e.w] || SFX.rock)();
  }
  else if (e.t === 'tracer') {
    const life = e.w === 'sniper' ? 14 : 8;
    tracers.push({ x1: e.x1, y1: e.y1, x2: e.x2, y2: e.y2, l: life, m: life, c: TC[e.w] || '#fff3b0', w: TW[e.w] || 2 });
    burst(e.x2, e.y2, 3, ['#ffd23f', '#cccccc'], 2.5, 10, .1, 2);
  }
  else if (e.t === 'hit') { const d = pm[e.id]; if (d) d.flash = 8; burst(e.x, e.y, 14, ['#ff4d4d', '#ffa94d', '#fff'], 5, 24, .2, 3); burst(e.x, e.y, 6, ['#9a9a9a', '#777'], 2.5, 22, .05, 4); textFx(e.x, e.y - 20, '-' + Math.round(e.d), '#ff4d4d'); shake = Math.max(shake, 5); SFX.hit(); }
  else if (e.t === 'block') { burst(e.x, e.y, 16, ['#58a6ff', '#e6f2ff'], 4, 22, .05, 3); ring(e.x, e.y, '#58a6ff'); SFX.block(); }
  else if (e.t === 'ko') { burst(e.x, e.y, 30, ['#ffd23f', '#ff4d4d', '#fff'], 8, 36, .25, 4); ring(e.x, e.y, '#ff4d4d'); shake = 12; SFX.ko(); }
  else if (e.t === 'pickup') { burst(e.x, e.y, 14, ['#ffd23f', '#fff', '#58a6ff'], 4, 24, .08, 3); ring(e.x, e.y, '#ffd23f'); SFX.pickup(); }
  else if (e.t === 'ground') burst(e.x, e.y, 7, ['#a37c4b', '#c9a26b', '#7a5a33'], 3, 20, .1, 3);
  else if (e.t === 'jump') { burst(e.x, e.y, 6, ['#c9a26b', '#e8d3a9'], 2, 16, .05, 3); SFX.jump(); }
  else if (e.t === 'mshot') { burst(e.x, e.y, 3, ['#e88aa0', '#9aa0a6'], 1.5, 10, .02, 2); SFX.mouse(); }
  else if (e.t === 'announce') { showMsg(e.txt, e.rb); }
  else if (e.t === 'kill') { const kf = document.getElementById('kf'); kf.textContent = e.txt; kf.style.opacity = 1; clearTimeout(kf._t); kf._t = setTimeout(() => kf.style.opacity = 0, 2500); }
}

/* ---------- Personita ---------- */
function fig(d, p, mine, now) {
  const x = d.x, y = d.y, dir = p.dir, hue = (p.id * 67) % 360, fl = d.flash > 0 && (d.flash & 1);
  const col = fl ? '#fff' : 'hsl(' + hue + ',65%,52%)', dk = fl ? '#fff' : 'hsl(' + hue + ',60%,30%)';
  const air = !p.on, ph = d.phase;
  if (p.rock) { const pulse = 26 + Math.sin(now / 120) * 3; ctx.strokeStyle = 'rgba(255,210,63,.9)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y - 22, pulse, 0, 7); ctx.stroke(); }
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
  if (p.wings) drawWings(x - dir * 3, shY + 4, dir, air, now);
  // brazo: cuelga con el arma y solo se levanta al disparar
  const aim = p.sh ? (typeof p.aim === 'number' ? p.aim : (dir > 0 ? 0 : Math.PI)) : (dir > 0 ? Math.PI / 2 - 0.35 : Math.PI / 2 + 0.35);
  const gunA = p.sh ? aim : (dir > 0 ? 0.7 : Math.PI - 0.7);
  limb(x, shY, x + Math.cos(aim) * 13, shY + Math.sin(aim) * 13, 4, dk);
  limb(x, shY, x, hipY, 6, col);
  ctx.fillStyle = '#f4cfa6'; ctx.strokeStyle = dk; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x, y - 44, 9, 0, 7); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#222'; ctx.beginPath(); ctx.arc(x + 3.5 * dir, y - 45, 1.5, 0, 7); ctx.fill();
  ctx.strokeStyle = '#7a4a2a'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(x + 3 * dir, y - 42, 2.5, .2, 2.4); ctx.stroke();
  if (p.level >= 3) drawCat(x - dir * 4, shY + 1, dir, fl);
  if (p.hat) { ctx.save(); ctx.translate(x, y - 53); ctx.scale(dir, 1); drawItem(ctx, p.hat, 0, 0); ctx.restore(); }
  const hx = x + Math.cos(aim) * 14, hy = shY + Math.sin(aim) * 14;
  ctx.fillStyle = '#f4cfa6'; ctx.beginPath(); ctx.arc(hx, hy, 2.6, 0, 7); ctx.fill();
  if (p.rock) drawRock(ctx, hx + 3 * dir, hy, 4.5, 0, true);
  else drawGun(hx, hy, gunA, p.wep || 'pistol');
  if (p.shield) { ctx.strokeStyle = 'rgba(88,166,255,.85)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y - 22, 24, 0, 7); ctx.stroke(); }
  if (p.spd) { ctx.fillStyle = 'rgba(255,210,63,.9)'; ctx.font = 'bold 9px system-ui'; ctx.textAlign = 'center'; ctx.fillText('VEL', x, y - 92); }
  if (p.rock) { ctx.fillStyle = '#ffd23f'; ctx.font = 'bold 9px system-ui'; ctx.textAlign = 'center'; ctx.fillText('ROCAS ' + p.rockS + 's', x, y - 102); }
  ctx.textAlign = 'center'; ctx.font = 'bold 11px system-ui'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,.55)';
  const lb = p.level >= 12 ? p.name + '  Nv MAX' : p.name + '  Nv ' + p.level;
  ctx.strokeText(lb, x, y - 83); ctx.fillStyle = '#fff'; ctx.fillText(lb, x, y - 83);
  ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillRect(x - 19, y - 79, 38, 6);
  ctx.fillStyle = p.hp > .5 * (p.maxHp || 100) ? '#3fb950' : p.hp > .25 * (p.maxHp || 100) ? '#d29922' : '#f85149';
  ctx.fillRect(x - 18, y - 78, 36 * Math.max(0, p.hp) / (p.maxHp || 100), 4);
  ctx.font = 'bold 9px system-ui'; ctx.lineWidth = 2.5; ctx.strokeStyle = 'rgba(0,0,0,.6)';
  const hpt = Math.max(0, Math.ceil(p.hp)) + '/' + (p.maxHp || 100);
  ctx.strokeText(hpt, x, y - 68); ctx.fillStyle = '#fff'; ctx.fillText(hpt, x, y - 68);
  if (mine) {
    ctx.fillStyle = '#ffd23f'; ctx.beginPath(); ctx.moveTo(x - 5, y - 110); ctx.lineTo(x + 5, y - 110); ctx.lineTo(x, y - 103); ctx.closePath(); ctx.fill();
  }
}

/* ---------- Red y HUD ---------- */
let name = '';
try { name = localStorage.getItem('name') || ''; } catch (e) {}
let ws = null, me = null, state = { players: [], rocks: [], mice: [], ev: [], pu: [], movers: [] };
const inp = { l: false, r: false, j: false };

function askName(err) {
  document.getElementById('login').style.display = 'flex';
  document.getElementById('nerr').textContent = err || '';
  const inpEl = document.getElementById('nin');
  inpEl.value = name || '';
  inpEl.focus();
}
function submitName() {
  const v = document.getElementById('nin').value.trim().slice(0, 12);
  if (!v) { document.getElementById('nerr').textContent = 'Escribe un nombre'; return; }
  name = v;
  try { localStorage.setItem('name', name); } catch (e) {}
  document.getElementById('login').style.display = 'none';
  connect();
}
document.getElementById('nbtn').addEventListener('click', submitName);
document.getElementById('nin').addEventListener('keydown', e => { if (e.key === 'Enter') submitName(); });
document.getElementById('who').addEventListener('click', () => {
  if (!me) return;
  if (ws) ws.close();
  ws = null; me = null;
  askName('');
});

function connect() {
  ws = new WebSocket((location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host);
  ws.onopen = () => ws.send(JSON.stringify({ type: 'join', name }));
  ws.onclose = () => { if (me === null && document.getElementById('login').style.display !== 'flex') document.getElementById('who').textContent = 'Desconectado'; };
  ws.onmessage = onMessage;
}

// Barra de armas
const slotEls = Array.from(document.querySelectorAll('.slot'));
let lastSlotKey = '';
function curWep() {
  const mp = me && state.players.find(p => p.id === me.id);
  return mp && mp.wep ? mp.wep : 'pistol';
}
// arma regalada por la caja de la cima ('' si no tiene ninguna)
function gwep() { const mp = me && state.players.find(p => p.id === me.id); return mp && mp.mp ? mp.mp : ''; }
function selectWep(w) {
  if (!me) return;
  if (w !== gwep()) {
    if (me.level < WLVL[w]) { showMsg(WNAME[w] + ' se desbloquea en nivel ' + WLVL[w]); return; }
  }
  if (ws && ws.readyState === 1) ws.send(JSON.stringify({ type: 'wep', w }));
}
slotEls.forEach(el => el.addEventListener('click', () => selectWep(el.dataset.w)));
addEventListener('keydown', e => {
  if (document.activeElement && document.activeElement.tagName === 'INPUT') return;
  const n = parseInt(e.key, 10);
  if (n >= 1 && n <= 5) selectWep(WIDS[n - 1]);
});

function updateBar() {
  const lvl = me ? me.level : 1, cw = curWep(), gw = gwep();
  const key = lvl + cw + gw;
  if (key === lastSlotKey) return;
  lastSlotKey = key;
  slotEls.forEach((el, i) => {
    const w = el.dataset.w, locked = w === gw ? false : lvl < WLVL[w];
    el.classList.toggle('sel', w === cw);
    el.classList.toggle('lock', locked);
    drawGunIcon(el.querySelector('canvas').getContext('2d'), w, locked, i + 1);
  });
}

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
    c.onclick = () => { if (ws && ws.readyState === 1) ws.send(JSON.stringify({ type: 'equip', item: id })); };
    inv.appendChild(c);
  });
  let info = me.equip
    ? 'Equipado: ' + NAMES[me.equip] + ' (' + RAR[me.equip] + '). Toca un objeto para equiparlo.'
    : 'Sube de nivel para desbloquear objetos.';
  if (me.wings) info += ' Alas de angel: manten pulsado salto para volar.';
  document.getElementById('invinfo').textContent = info;
  updateBar();
}
function updateHUD() {
  const mp = me && state.players.find(p => p.id === me.id);
  if (!mp) return;
  const w = mp.wep || 'pistol';
  let t = 'Arma: ' + WNAME[w] + '  ∞';
  if (mp.rock) t += '  ·  ROCAS ' + mp.rockS + 's';
  if (mp.spd) t += '  ·  VEL';
  if (mp.shield) t += '  ·  ESCUDO';
  document.getElementById('eqinfo').textContent = t;
  updateBar();
}
function showMsg(t, rb) {
  const msg = document.getElementById('msg');
  msg.textContent = t; msg.style.opacity = 1;
  msg.classList.toggle('rb', !!rb);
  clearTimeout(msg._t); msg._t = setTimeout(() => msg.style.opacity = 0, rb ? 4500 : 2500);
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
  b.innerHTML = '<div class="big">Fin de la partida</div><div>Siguiente mapa: ' + esc(m.map) + '</div><table>' + rows + '</table><div style="margin-top:12px;opacity:.7">Nueva partida en unos segundos (todo se reinicia)</div>';
}
function onMessage(e) {
  const m = JSON.parse(e.data);
  if (m.type === 'error') {
    if (ws) ws.close();
    ws = null;
    askName(m.msg);
    return;
  }
  if (m.type === 'world') {
    W = m.W; H = m.H; GROUND = m.GROUND; structs = m.structs;
    if (me) showMsg('Nuevo mapa: ' + m.map);
  }
  else if (m.type === 'me') {
    me = m; renderMe();
    if (m.up) {
      SFX.up();
      showMsg('Nivel ' + m.level + (m.level >= 12 ? ' MAX' : '') + (m.got ? ' · Halo de angel desbloqueado' : '') + (m.level === 2 ? ' · MP40 desbloqueada' : '') + (m.level === 3 ? ' · Gato desbloqueado' : ''));
      const d = pm[me.id]; if (d) { burst(d.x, d.y - 30, 30, ['#ffd23f', '#fff', '#bc8cff'], 7, 40, .1, 3.5); ring(d.x, d.y - 30, '#ffd23f'); }
    }
    if (m.wingsGot) showMsg('Alas de angel desbloqueadas');
    if (m.reset) showMsg('Te vencieron. Nivel reiniciado');
    if (m.newGame) showMsg('Nueva partida · todo reiniciado');
  } else if (m.type === 'state') {
    state = m; m.ev.forEach(onEv);
    showBoard(m);
    const mm = me && m.players.find(q => q.id === me.id);
    if (mm && me) {
      document.getElementById('hpn').textContent = 'Vida ' + Math.max(0, Math.ceil(mm.hp)) + ' / ' + mm.maxHp + ' · K ' + me.kills + ' D ' + me.deaths + (m.inter ? '' : ' · Partida ' + fmt(m.rt));
      updateHUD();
    }
  }
}

function sendInput() { ws && ws.readyState === 1 && ws.send(JSON.stringify({ type: 'input', ...inp })); }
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

/* ---------- Disparo: el servidor corrige la puntería (aimbot) ---------- */
// La direccion horizontal es la de la personita (como la roca). El dedo solo inclina
// el tiro hacia arriba o abajo. Si hay un enemigo cerca, el servidor apunta solo.
let firing = false, fireId = null, ptr = null, fbtn = false;
function faceDir() {
  if (inp.r && !inp.l) return 1;
  if (inp.l && !inp.r) return -1;
  const mp = me && state.players.find(p => p.id === me.id);
  return mp ? mp.dir : 1;
}
function aimFrom(pt) {
  const d = me && pm[me.id];
  if (!d || !pt) return null;
  const r = cv.getBoundingClientRect();
  const px = (pt.clientX - r.left) * 800 / r.width, py = (pt.clientY - r.top) * 450 / r.height;
  const cx = (d.x - camX) * zoom, cy = (d.y - 35 - camY) * zoom;
  let t = Math.atan2(py - cy, Math.max(30, Math.abs(px - cx)));
  t = Math.max(-0.9, Math.min(0.9, t));
  return faceDir() > 0 ? t : Math.PI - t;
}
function sendFire() {
  if (!(ws && ws.readyState === 1 && me)) return;
  const a = (fbtn && !firing) ? (faceDir() > 0 ? 0 : Math.PI) : aimFrom(ptr);
  if (a === null) return;
  ws.send(JSON.stringify({ type: 'fire', a }));
}
cv.addEventListener('pointerdown', e => {
  ptr = { clientX: e.clientX, clientY: e.clientY };
  fireId = e.pointerId; firing = true; sendFire();
});
cv.addEventListener('pointermove', e => { if (firing && e.pointerId === fireId) ptr = { clientX: e.clientX, clientY: e.clientY }; });
['pointerup', 'pointercancel'].forEach(t => addEventListener(t, e => { if (e.pointerId === fireId) firing = false; }));
setInterval(() => { if (firing || fbtn) sendFire(); }, 33);

/* ---------- Boton de disparo, pantalla completa, cerrar mochila ---------- */
(function () {
  const b = document.getElementById('bf');
  const on = e => { e.preventDefault(); fbtn = true; sendFire(); };
  const off = e => { e.preventDefault(); fbtn = false; };
  b.addEventListener('pointerdown', on);
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(t => b.addEventListener(t, off));
  const land = () => matchMedia('(orientation: landscape) and (max-height: 700px)').matches;
  cv.addEventListener('pointerdown', () => {
    if (!land()) return;
    ['inv', 'invinfo', 'invp'].forEach(i => document.getElementById(i).classList.remove('open'));
  });
  document.getElementById('bfs').addEventListener('click', () => {
    try {
      if (document.fullscreenElement) { document.exitFullscreen(); return; }
      const r = document.documentElement.requestFullscreen();
      Promise.resolve(r).then(() => screen.orientation && screen.orientation.lock ? screen.orientation.lock('landscape') : 0).catch(() => {});
    } catch (e) {}
  });
})();

/* ---------- Prediccion de tu personita ---------- */
function cHit(x, y, s) { return x - 9 < s.x + s.w && x + 9 > s.x && y - 52 < s.y + s.h && y > s.y; }
function sideBlock(nx, y) {
  const sd = structs.filter(s => s.solid !== false && s.k !== 'plat' && s.k !== 'roof');
  const blk = sd.filter(s => cHit(nx, y, s));
  if (!blk.length) return nx;
  const top = Math.min(...blk.map(s => s.y)), dh = y - top;
  if (dh > 0 && dh <= 64 && !sd.some(s => cHit(nx, top, s))) return nx;
  return null;
}
const pred = { x: null, y: null };
let lastNow = performance.now();
function stepPred(now) {
  const dt = Math.min(50, now - lastNow) / 33; lastNow = now;
  if (!me) return;
  const mp = state.players.find(p => p.id === me.id);
  if (!mp) return;
  if (pred.x === null) { pred.x = mp.x; pred.y = mp.y; return; }
  const vx = ((inp.r ? 5 : 0) - (inp.l ? 5 : 0)) * dt * (mp.spd ? 1.6 : 1);
  { const nx0 = Math.max(10, Math.min(W - 10, pred.x + vx)); if (!vx || sideBlock(nx0, mp.y) !== null) pred.x = nx0; }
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
  structs.forEach(drawStruct);
  for (const m of state.movers || []) drawMover(m);
  for (const u of state.pu || []) drawPU(u.x, GROUND, u.t);
  if (state.mpb) drawMpBox(state.mpb.x, state.mpb.y, now, state.mpb.w);
  for (const p of state.players) {
    const isMe = me && p.id === me.id;
    const d = pm[p.id] || (pm[p.id] = { x: p.x, y: p.y, phase: 0, flash: 0 });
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
  for (let i = tracers.length - 1; i >= 0; i--) {
    const tr = tracers[i];
    ctx.globalAlpha = tr.l / tr.m; ctx.strokeStyle = tr.c; ctx.lineWidth = tr.w;
    ctx.beginPath(); ctx.moveTo(tr.x1, tr.y1); ctx.lineTo(tr.x2, tr.y2); ctx.stroke();
    ctx.globalAlpha = 1;
    if (--tr.l <= 0) tracers.splice(i, 1);
  }
  for (let i = P.length - 1; i >= 0; i--) {
    const p = P[i]; p.x += p.vx; p.y += p.vy; p.vy += p.g; p.l--;
    if (p.l <= 0) { P.splice(i, 1); continue; }
    const a = p.l / p.m; ctx.globalAlpha = a;
    if (p.k === 'd') { ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(p.x, p.y, p.s * a + .5, 0, 7); ctx.fill(); }
    else if (p.k === 'f') { ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(p.x, p.y, p.s * (.5 + a * .5), 0, 7); ctx.fill(); }
    else if (p.k === 't') { ctx.fillStyle = p.c; ctx.font = 'bold 16px system-ui'; ctx.textAlign = 'center'; ctx.fillText(p.t, p.x, p.y); }
    else { ctx.strokeStyle = p.c; ctx.lineWidth = 3 * a; ctx.beginPath(); ctx.arc(p.x, p.y, (1 - a) * 50 + 5, 0, 7); ctx.stroke(); }
  }
  ctx.globalAlpha = 1;
  ctx.restore();
  requestAnimationFrame(draw);
}
requestAnimationFrame(draw);

if (name) connect(); else askName('');
</script>
</body>
</html>
`;

const http = require('http'), fs = require('fs'), path = require('path');
const { WebSocketServer } = require('ws');

const W = 1600, H = 900, GROUND = 800, GRAV = 0.5, RGRAV = 0.3, PH = 52;
const ROUND_MS = 360000, INTER_MS = 8000, MAP_EVERY = 5, PU_EVERY = 10000, BOX_EVERY = 180000, BOX_LIFE = 60000;   // partidas de 6 minutos
const FLY_UP = -3, FLY_ACC = 0.7, SPEED_TICKS = 300, ROCK_TICKS = 450, ROCK_CD = 9, MAX_PU = 4;
const MOVE_SPEED = 5;      // velocidad de los jugadores (antes 4)
const AIM_RANGE = 350;     // alcance del aimbot de las armas y las rocas (el gato llega a 700)
const SAVE = path.join(__dirname, 'save.json');
let save = {};
try { save = JSON.parse(fs.readFileSync(SAVE)); } catch (e) {}
let dirty = false;
setInterval(() => { if (dirty) { fs.writeFileSync(SAVE, JSON.stringify(save)); dirty = false; } }, 5000);

const ITEMS = { comun: [], raro: ['aureola'], absurdo: [] };
const KNOWN = new Set(Object.values(ITEMS).flat());
const HALO_LEVEL = 2, CAT_LEVEL = 3, CAT_CD = 7, MOUSE_DMG = 1.33, MOUSE_RANGE = 700;
const MAX_LVL = 12, MAX_XP = 7200;
const PU_TYPES = ['shield', 'rocks', 'heal', 'speed'];

// Armas. cd en ticks (33 ms). Municion ilimitada: mag/regen/idle ya no se usan para disparar.
// La MP40 se desbloquea en nivel 2.
const WEAPONS = {
  pistol:  { lvl: 1, cd: 8,  mag: 6,  regen: 15, idle: 60, dmg: 5,  range: 2000, pellets: 1, spread: 0 },
  shotgun: { lvl: 4, cd: 16, mag: 2,  regen: 45, idle: 0,  dmg: 3,  range: 300,  pellets: 5, spread: 0.22 },
  machine: { lvl: 6, cd: 3,  mag: 30, regen: 5,  idle: 90, dmg: 2,  range: 2000, pellets: 1, spread: 0.08 },
  sniper:  { lvl: 9, cd: 30, mag: 1,  regen: 60, idle: 0,  dmg: 30, range: 2000, pellets: 1, spread: 0 },
  mp40:    { lvl: 2, cd: 2,  mag: 30, regen: 5,  idle: 90, dmg: 3,  range: 2000, pellets: 1, spread: 0.06 }
};
const WEP_IDS = Object.keys(WEAPONS);

// Caja de armas de la cima: 35% escopeta, 65% ametralladora. La AWM (sniper) y la MP40 no salen.
const BOX_NAMES = { mp40: 'MP40', shotgun: 'M1887', machine: 'Uzi' };
function rollBoxWeapon() {
  return Math.random() < 0.35 ? 'shotgun' : 'machine';
}
// Puede usar el arma w: por nivel, o porque se la dio la caja (p.gw)
function canUse(p, w) {
  const def = WEAPONS[w];
  if (!def) return false;
  if (w === p.gw) return true;
  return levelOf(save[p.name].xp) >= def.lvl;
}

const levelOf = xp => Math.min(MAX_LVL, Math.floor(Math.sqrt(xp / 50)) + 1);
const loOf = L => 50 * (L - 1) * (L - 1);
const hiOf = L => 50 * L * L;
// Vida: +15% de la base por nivel (nivel 12 = 265). Antes crecia x1.6 por nivel.
const maxHpOf = lvl => Math.round(100 * (1 + 0.15 * (lvl - 1)));
// Daño: +8% por nivel del atacante (nivel 12 = x1.88). La ventaja del nivel alto es el arma + algo mas de vida.
const dmgMulOf = lvl => 1 + 0.08 * (lvl - 1);

const crate = (x, y) => ({ k: 'crate', x, y, w: 40, h: 40 });
const plat = (x, y, w = 120) => ({ k: 'plat', x, y, w, h: 16 });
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
  // parkour dificil hacia la cima (hace falta doble salto)
  plat(500, 350, 60), plat(330, 275, 56), plat(170, 200, 56), plat(30, 125, 56),
  Object.assign(plat(200, 60, 130), { summit: true }),
  crate(1500, 760), crate(1540, 760), crate(1540, 720),
  crate(300, 760), crate(620, 760), crate(1060, 760), plat(1400, 650, 120),   // coberturas y plataforma extra
];
const MOVER_BASE = [
  { x0: 300, y0: 560, w: 110, h: 14, ax: 1, ay: 0, amp: 260, sp: 0.5, ph: 0 },
  { x0: 1000, y0: 280, w: 110, h: 14, ax: 0, ay: 1, amp: 120, sp: 0.6, ph: 1.5 },
  { x0: 620, y0: 600, w: 90, h: 14, ax: 1, ay: 0, amp: 180, sp: 0.8, ph: 3 },
];
const mirror = s => Object.assign({}, s, { x: W - s.x - (s.w || 0) });
const MAP_NAMES = ['Mapa normal', 'Mapa espejo'];

let STRUCTS = BASE_STRUCTS, MOVERS = [], SOLIDS = [], SIDE = [], mapIdx = 0, pendingMap = false, deathsSinceMap = 0, SUMMIT = null;
function applyMap(i) {
  mapIdx = i % 2;
  STRUCTS = mapIdx ? BASE_STRUCTS.map(mirror) : BASE_STRUCTS;
  MOVERS = MOVER_BASE.map(m => {
    const x0 = mapIdx ? W - m.x0 - m.w : m.x0;
    return { k: 'plat', mv: true, x0, y0: m.y0, w: m.w, h: m.h, ax: m.ax, ay: m.ay, amp: m.amp, sp: m.sp, ph: m.ph, x: x0, y: m.y0, px: x0, py: m.y0 };
  });
  SOLIDS = STRUCTS.filter(s => s.solid !== false).concat(MOVERS);
  SIDE = SOLIDS.filter(s => s.k !== 'plat' && s.k !== 'roof');
  const sm = STRUCTS.find(s => s.summit);
  SUMMIT = sm ? { x: sm.x + sm.w / 2, y: sm.y } : null;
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

let nextId = 1, ev = [], rocks = [], mice = [], pu = [], roundEnd = 0, inter = false, interEnd = 0, mpBox = null;
let puAt = Date.now() + PU_EVERY, boxAt = Date.now() + BOX_EVERY;
const players = new Map();

function initGun(p) {
  p.wep = 'pistol'; p.ammo = {}; p.rg = {}; p.idle = {};
  for (const w of WEP_IDS) { p.ammo[w] = WEAPONS[w].mag; p.rg[w] = 0; p.idle[w] = 0; }
  p.rockT = 0; p.cd = 0; p.aimA = 0; p.shootT = 0;
  p.gw = '';
}
function spawn(p) {
  let x = 40;
  for (let i = 0; i < 40; i++) {
    const t = 40 + Math.random() * (W - 80);
    if (!SOLIDS.some(s => hits(t, GROUND, s))) { x = t; break; }
  }
  p.x = x; p.y = GROUND; p.vx = p.vy = 0; p.on = true; p.rid = null;
  p.shield = 0; p.spd = 0;
  for (const w of WEP_IDS) { p.ammo[w] = WEAPONS[w].mag; p.rg[w] = 0; p.idle[w] = 0; }
  p.rockT = 0; p.cd = 0; p.shootT = 0;
  if (!canUse(p, p.wep)) p.wep = 'pistol';   // si el arma ya no esta desbloqueada, vuelve la pistola
  p.hp = maxHpOf(levelOf(save[p.name].xp));
}
function profile(p, extra = {}) {
  const s = save[p.name], L = levelOf(s.xp);
  return { type: 'me', id: p.id, xp: s.xp, level: L, lo: loOf(L), hi: hiOf(L), items: s.items, equip: s.equip,
    wings: !!s.wings, kills: s.kills || 0, deaths: s.deaths || 0, ...extra };
}
function addXp(p, n) {
  const s = save[p.name];
  s.xp = Math.min(MAX_XP, s.xp + n);
  const L = levelOf(s.xp);
  const up = L > (s.lvl || 1);
  s.lvl = L;
  let got = false;
  if (L >= HALO_LEVEL && !s.items.includes('aureola')) { s.items.push('aureola'); s.equip = 'aureola'; got = true; }
  // Al llegar a nivel 2 te dan la MP40 y te la equipan (puedes volver a la pistola cuando quieras)
  if (up && L === WEAPONS.mp40.lvl) p.wep = 'mp40';
  dirty = true;
  if (up) { p.hp = maxHpOf(L); p.ws.send(JSON.stringify(profile(p, { up: true, got }))); }
  else p.ws.send(JSON.stringify(profile(p)));
}
function hurt(p, dmg, o, ex, ey) {
  if (p.shield) { p.shield = 0; ev.push({ t: 'block', x: ex, y: ey }); return; }
  const base = dmg;
  if (o && save[o.name]) dmg = dmg * dmgMulOf(levelOf(save[o.name].xp));
  p.hp -= dmg;
  ev.push({ t: 'hit', id: p.id, x: ex, y: ey, d: dmg });
  if (o) addXp(o, base >= 20 ? 5 : 2);
  if (p.hp <= 0) {
    ev.push({ t: 'ko', x: p.x, y: p.y - 30 });
    ev.push({ t: 'kill', txt: (o ? o.name : 'Alguien') + ' derribo a ' + p.name });
    if (o) { o.k = (o.k || 0) + 1; const so = save[o.name]; so.kills = (so.kills || 0) + 1; addXp(o, 25); }
    p.d = (p.d || 0) + 1;
    const sp = save[p.name]; sp.deaths = (sp.deaths || 0) + 1;
    sp.xp = 0; sp.lvl = 1; dirty = true;
    deathsSinceMap++; if (deathsSinceMap >= MAP_EVERY) pendingMap = true;
    spawn(p);
    p.ws.send(JSON.stringify(profile(p, { reset: true })));
  }
}

// Disparo instantaneo en linea recta.
function traceShot(p, ang, w, ox, oy) {
  const dx = Math.cos(ang), dy = Math.sin(ang);
  let x = ox, y = oy, endX = null, endY = null;
  for (let d = 0; d < w.range; d += 6) {
    x = ox + dx * d; y = oy + dy * d;
    if (y > GROUND || x < 0 || x > W) break;
    if (SOLIDS.some(s => x > s.x && x < s.x + s.w && y > s.y && y < s.y + s.h)) break;
    let hit = null;
    for (const q of players.values()) {
      if (q !== p && Math.abs(x - q.x) < 14 && y > q.y - 55 && y < q.y) { hit = q; break; }
    }
    if (hit) { endX = x; endY = y; hurt(hit, w.dmg, p, x, y); break; }
  }
  if (endX === null) { endX = x; endY = y; }
  ev.push({ t: 'tracer', w: p.wep, x1: ox, y1: oy, x2: endX, y2: endY });
}

function makeRock(p, a, ox, oy) {
  rocks.push({ x: ox, y: oy, vx: Math.cos(a) * 12, vy: Math.sin(a) * 12, owner: p.id, k: save[p.name].equip === 'aureola' ? 2 : 1 });
}

// Aimbot: apunta al enemigo mas cercano dentro de AIM_RANGE. Si no hay nadie, deja la punteria normal.
// Con drop=true (rocas) levanta el tiro para compensar la caida por la gravedad de la roca.
function autoAim(p, a, drop) {
  const cx = p.x, cy = p.y - 35;
  let t = null, bd = AIM_RANGE;
  for (const q of players.values()) {
    if (q === p) continue;
    const d = Math.hypot(q.x - cx, (q.y - 30) - cy);
    if (d < bd) { bd = d; t = q; }
  }
  if (!t) return a;
  const ty = (t.y - 30) - (drop ? (bd * bd) / 960 : 0);
  return Math.atan2(ty - cy, t.x - cx);
}

function fire(p, a) {
  if (inter || p.cd > 0) return;
  if (p.rockT > 0) {
    a = autoAim(p, a, true);   // aimbot tambien para las rocas
    p.aimA = a;
    p.dir = Math.cos(a) >= 0 ? 1 : -1;
    const rx = p.x + Math.cos(a) * 10, ry = p.y - 35 + Math.sin(a) * 10;
    p.cd = ROCK_CD; p.shootT = 10;
    makeRock(p, a, rx, ry);
    ev.push({ t: 'shot', w: 'rock', id: p.id, x: rx, y: ry, a });
    return;
  }
  const w = WEAPONS[p.wep];
  if (!w || !canUse(p, p.wep)) return;
  a = autoAim(p, a, false);
  p.aimA = a;
  p.dir = Math.cos(a) >= 0 ? 1 : -1;
  const ox = p.x + Math.cos(a) * 10, oy = p.y - 35 + Math.sin(a) * 10;
  p.cd = w.cd; p.shootT = 10;   // municion ilimitada: no se gasta nada
  ev.push({ t: 'shot', w: p.wep, id: p.id, x: ox, y: oy, a });
  for (let i = 0; i < w.pellets; i++) {
    let ang = a;
    if (w.pellets > 1) ang = a + (i - (w.pellets - 1) / 2) * (w.spread * 2 / (w.pellets - 1));
    else if (w.spread) ang = a + (Math.random() - 0.5) * 2 * w.spread;
    traceShot(p, ang, w, ox, oy);
  }
}

function broadcastWorld() {
  const msg = worldMsg();
  for (const p of players.values()) if (p.ws.readyState === 1) p.ws.send(msg);
}
// Reinicia el progreso de TODOS los jugadores (tambien los desconectados): xp, nivel, objetos, alas, kills y muertes.
function resetAll() {
  for (const k of Object.keys(save)) save[k] = { xp: 0, lvl: 1, items: [], equip: '', wings: false, kills: 0, deaths: 0 };
  dirty = true;
}
function startRound(fullReset) {
  inter = false; roundEnd = Date.now() + ROUND_MS;
  if (pendingMap) { pendingMap = false; deathsSinceMap = 0; applyMap(mapIdx + 1); broadcastWorld(); }
  if (fullReset) resetAll();
  for (const p of players.values()) {
    p.k = 0; p.d = 0;
    p.gw = ''; p.wep = 'pistol';
    spawn(p);
    if (fullReset && p.ws.readyState === 1) p.ws.send(JSON.stringify(profile(p, { newGame: true })));
  }
  rocks = []; mice = []; pu = [];
  puAt = Date.now() + PU_EVERY; boxAt = Date.now() + BOX_EVERY;
  // caja de armas en la cima con arma al azar
  mpBox = SUMMIT ? { x: SUMMIT.x, y: SUMMIT.y, w: rollBoxWeapon() } : null;
  if (mpBox) ev.push({ t: 'announce', rb: 1, txt: '¡Una caja de armas acaba de aparecer en la cima!' });
}
function pickup(p, u) {
  if (u.t === 'box') {
    const s = save[p.name];
    if (s.wings) return false;
    s.wings = true; dirty = true;
    ev.push({ t: 'pickup', x: u.x, y: GROUND - 20 });
    p.ws.send(JSON.stringify(profile(p, { wingsGot: true })));
    return true;
  }
  if (u.t === 'shield') p.shield = 1;
  else if (u.t === 'rocks') p.rockT = ROCK_TICKS;
  else if (u.t === 'heal') { const mx = maxHpOf(levelOf(save[p.name].xp)); p.hp = Math.min(mx, p.hp + Math.round(mx * 0.3)); }
  else if (u.t === 'speed') p.spd = SPEED_TICKS;
  ev.push({ t: 'pickup', x: u.x, y: GROUND - 20 });
  return true;
}

wss.on('connection', ws => {
  const p = { id: nextId++, ws, name: null, inp: {}, dir: 1, ccd: 0, on: true, k: 0, d: 0, shield: 0, spd: 0, rid: null };
  initGun(p);
  ws.on('message', raw => {
    let m; try { m = JSON.parse(raw); } catch (e) { return; }
    if (m.type === 'join' && !p.name) {
      const nm = String(m.name || '').trim().slice(0, 12);
      if (!nm) { ws.send(JSON.stringify({ type: 'error', msg: 'Escribe un nombre' })); return; }
      for (const q of players.values()) {
        if (q.name && q.name.toLowerCase() === nm.toLowerCase()) {
          ws.send(JSON.stringify({ type: 'error', msg: 'Ese nombre ya esta en uso. Elige otro.' }));
          return;
        }
      }
      p.name = nm;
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
    else if (m.type === 'fire') fire(p, Number(m.a) || 0);
    else if (m.type === 'wep') {
      if (WEAPONS[m.w] && canUse(p, m.w)) p.wep = m.w;
    }
    else if (m.type === 'equip' && save[p.name].items.includes(m.item)) {
      save[p.name].equip = m.item; dirty = true; ws.send(JSON.stringify(profile(p)));
    }
  });
  ws.on('close', () => players.delete(p.id));
});

function gameTick(now) {
  const tt = now / 1000;
  for (const m of MOVERS) {
    m.px = m.x; m.py = m.y;
    const a = Math.sin(tt * m.sp + m.ph) * m.amp;
    m.x = m.x0 + a * m.ax; m.y = m.y0 + a * m.ay;
  }

  for (const p of players.values()) {
    const sp = p.spd ? 1.6 : 1;
    const vx = ((p.inp.r ? MOVE_SPEED : 0) - (p.inp.l ? MOVE_SPEED : 0)) * sp;
    if (vx) p.dir = Math.sign(vx);
    if (p.jb > 0) { p.jb--; if (p.on) { p.jb = 0; p.jreq = true; } }   // salto adelantado
    if (p.jreq) {
      p.jreq = false;
      if (p.on || p.coy > 0) { p.vy = -10; p.on = false; p.coy = 0; p.jc = 1; p.rid = null; ev.push({ t: 'jump', x: p.x, y: p.y }); }
      else if ((p.jc || 0) < 2) { p.vy = -9; p.jc = 2; ev.push({ t: 'jump', x: p.x, y: p.y - 20 }); } else p.jb = 6;
    }
    if (p.on && p.rid) { p.x += p.rid.x - p.rid.px; p.y += p.rid.y - p.rid.py; }

    if (vx) {
      const nx = Math.max(10, Math.min(W - 10, p.x + vx));
      const blk = SIDE.filter(s => hits(nx, p.y, s));
      if (!blk.length) p.x = nx;
      else {
        const top = Math.min(...blk.map(s => s.y)), dh = p.y - top;
        if (dh > 0 && dh <= 64 && !SIDE.some(s => hits(nx, top, s))) { p.x = nx; p.y = top; p.vy = 0; p.on = true; }
      }
    }

    if (save[p.name].wings && p.inp.j && !p.on) p.vy = Math.max(FLY_UP, p.vy - FLY_ACC);
    else p.vy += GRAV;
    let ny = p.y + p.vy;
    if (ny < 40) { ny = 40; p.vy = 0; }
    p.on = false;
    const overX = s => p.x + 12 > s.x && p.x - 12 < s.x + s.w;   // borde permisivo al aterrizar
    if (p.vy < 0) for (const s of SIDE) if (p.x + 9 > s.x && p.x - 9 < s.x + s.w && p.y - PH >= s.y + s.h - 0.01 && ny - PH < s.y + s.h) { ny = s.y + s.h + PH; p.vy = 0; }   // techo de cajas/piedra
    if (p.vy >= 0) {
      let landY = null, landObj = null;
      for (const s of SOLIDS) if (overX(s) && p.y <= s.y + 10 && ny >= s.y && (landY === null || s.y < landY)) { landY = s.y; landObj = s; }
      if (landY === null && ny >= GROUND) { landY = GROUND; landObj = null; }
      if (landY !== null) { ny = landY; p.vy = 0; p.on = true; p.jc = 0; p.rid = landObj && landObj.mv ? landObj : null; }
    }
    if (!p.on) p.rid = null;
    if (p.on) p.coy = 6; else if (p.coy > 0) p.coy--;   // coyote time
    p.y = ny;

    if (p.cd > 0) p.cd--;
    if (p.ccd > 0) p.ccd--;
    if (p.spd > 0) p.spd--;
    if (p.rockT > 0) p.rockT--;
    if (p.shootT > 0) p.shootT--;

    // recarga automatica de cada arma (con municion ilimitada siempre queda llena)
    for (const w of WEP_IDS) {
      const ws2 = WEAPONS[w];
      if (p.ammo[w] < ws2.mag) {
        p.rg[w]++;
        if (p.rg[w] >= ws2.regen) { p.ammo[w]++; p.rg[w] = 0; }
        p.idle[w]++;
        if (ws2.idle && p.idle[w] >= ws2.idle) p.ammo[w] = ws2.mag;
      } else { p.rg[w] = 0; p.idle[w] = 0; }
    }

    // caja de armas en la cima: el primero que llega se lleva el arma que traia
    if (mpBox && Math.abs(p.x - mpBox.x) < 28 && Math.abs(p.y - mpBox.y) < 40) {
      p.gw = mpBox.w; p.wep = mpBox.w;
      ev.push({ t: 'pickup', x: mpBox.x, y: mpBox.y - 20 });
      ev.push({ t: 'announce', txt: p.name + ' consiguio la ' + (BOX_NAMES[mpBox.w] || mpBox.w) });
      mpBox = null;
    }

    if (p.y > GROUND - 120) {
      pu = pu.filter(u => !(Math.abs(u.x - p.x) < 26 && pickup(p, u)));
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
    const a = Math.atan2((t.y - 30) - cy, t.x - cx), sp2 = 14;
    mice.push({ x: cx, y: cy, vx: Math.cos(a) * sp2, vy: Math.sin(a) * sp2, owner: p.id, life: 90 });
    p.ccd = CAT_CD;
  }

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

  if (now >= puAt) {
    puAt = now + PU_EVERY;
    if (pu.filter(u => u.t !== 'box').length < MAX_PU)
      pu.push({ x: 60 + Math.random() * (W - 120), t: PU_TYPES[Math.floor(Math.random() * PU_TYPES.length)] });
  }
  pu = pu.filter(u => u.t !== 'box' || now < u.exp);
  if (now >= boxAt) {
    boxAt = now + BOX_EVERY;
    if (!pu.some(u => u.t === 'box')) pu.push({ x: 120 + Math.random() * (W - 240), t: 'box', exp: now + BOX_LIFE });
  }

  rocks = rocks.filter(r => {
    const k = r.k || 1; r.vy += RGRAV * k;
    for (let i = 0; i < 6; i++) {
      r.x += r.vx * k / 6; r.y += r.vy * k / 6;
      if (r.y > GROUND) { ev.push({ t: 'ground', x: r.x, y: GROUND }); return false; }
      if (r.x < 0 || r.x > W) return false;
      if (SOLIDS.some(s => r.x > s.x && r.x < s.x + s.w && r.y > s.y && r.y < s.y + s.h)) { ev.push({ t: 'wall', x: r.x, y: r.y }); return false; }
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
    pu: pu.map(u => ({ x: u.x, t: u.t })),
    mpb: mpBox,
    movers: MOVERS.map(m => ({ x: m.x, y: m.y, w: m.w, h: m.h })),
    players: [...players.values()].map(p => ({
      id: p.id, name: p.name, x: p.x, y: p.y, hp: p.hp, maxHp: maxHpOf(levelOf(save[p.name].xp)),
      dir: p.dir, on: p.on, level: levelOf(save[p.name].xp), hat: save[p.name].equip || '',
      shield: p.shield, spd: p.spd, wings: !!save[p.name].wings,
      wep: p.wep, mp: p.gw || '', ammo: p.ammo[p.wep], aim: p.aimA, sh: p.shootT > 0 ? 1 : 0,
      rock: p.rockT > 0 ? 1 : 0, rockS: Math.ceil(p.rockT * 0.033),
    })),
    rocks: rocks.map(r => ({ x: r.x, y: r.y, g: r.k > 1 ? 1 : 0 })),
    mice: mice.map(m => ({ x: m.x, y: m.y, a: Math.atan2(m.vy, m.vx) })),
  });
  ev = [];
  for (const p of players.values()) if (p.ws.readyState === 1) p.ws.send(state);
}

startRound(false);   // al arrancar el servidor NO se borra el progreso guardado

setInterval(() => {
  const now = Date.now();
  if (!inter && now >= roundEnd) { inter = true; interEnd = now + INTER_MS; }
  else if (inter && now >= interEnd) startRound(true);   // cada partida nueva reinicia todo
  if (!inter) gameTick(now);
  broadcastState(now);
}, 33);

server.listen(process.env.PORT || 8123, () => console.log('Juego en http://127.0.0.1:8123'));
