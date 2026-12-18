// DRAGON STICK FIGHTERS v21 - todo en un solo archivo (servidor + juego + cuentas + amigos).
// Ejecutar:  node lanzarrocas.js   y abrir  http://127.0.0.1:8123
const http = require('http'), crypto = require('crypto'), fs = require('fs'), path = require('path');

const HTML = ['juego1.txt', 'juego2.txt', 'juego3.txt', 'juego4.txt'].map(function (f) { return fs.readFileSync(path.join(__dirname, f), 'utf8'); }).join('');
const PORT = process.env.PORT || 8123;

/* ================= cuentas (se guardan en cuentas.json) ================= */
const DB = path.join(__dirname, 'cuentas.json');
let accounts = {};              // clave: nombre en minusculas
try { accounts = JSON.parse(fs.readFileSync(DB, 'utf8')); } catch (e) {}
const byId = {};                // id -> cuenta
const online = {};              // id -> conexion
for (const k in accounts) byId[accounts[k].id] = accounts[k];
let saveT = null;
function save() {
  if (saveT) return;
  saveT = setTimeout(() => { saveT = null; fs.writeFile(DB, JSON.stringify(accounts), () => {}); }, 1500);
}
function newId() {
  const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  for (;;) {
    let s = '';
    for (let i = 0; i < 6; i++) s += A[crypto.randomInt(A.length)];
    if (!byId[s]) return s;
  }
}

/* ================= servidor HTTP + WebSocket hecho a mano ================= */
const ICON = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff2b8"/><stop offset="1" stop-color="#ff9a1f"/></linearGradient></defs><rect width="512" height="512" rx="96" fill="#1a0a2c"/><path d="M256 70l60 140 150 14-113 100 34 148-131-78-131 78 34-148-113-100 150-14z" fill="url(#g)"/></svg>';
const MANIFEST = JSON.stringify({
  name: 'Dragon Stick Fighters', short_name: 'DSF', start_url: '/', display: 'fullscreen',
  orientation: 'landscape', background_color: '#0b0618', theme_color: '#0b0618',
  icons: [{ src: '/icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' }]
});
const server = http.createServer((req, res) => {
  if (req.url === '/health') { res.end('ok'); return; }
  if (req.url === '/manifest.json') { res.writeHead(200, { 'Content-Type': 'application/manifest+json' }); res.end(MANIFEST); return; }
  if (req.url === '/icon.svg') { res.writeHead(200, { 'Content-Type': 'image/svg+xml' }); res.end(ICON); return; }
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache' });
  res.end(HTML);
});

const GUID = '258EAFA5-E914-47DA-95CA-C5AB0DC85B11';
function frame(op, data) {
  const n = data.length;
  let h;
  if (n < 126) h = Buffer.from([0x80 | op, n]);
  else if (n < 65536) { h = Buffer.alloc(4); h[0] = 0x80 | op; h[1] = 126; h.writeUInt16BE(n, 2); }
  else { h = Buffer.alloc(10); h[0] = 0x80 | op; h[1] = 127; h.writeBigUInt64BE(BigInt(n), 2); }
  return Buffer.concat([h, data]);
}
function snd(c, o) {
  if (!c || c.sock.destroyed || !c.sock.writable) return;
  c.sock.write(frame(1, Buffer.from(JSON.stringify(o))));
}

server.on('upgrade', (req, sock) => {
  const key = req.headers['sec-websocket-key'];
  if (!key) { sock.destroy(); return; }
  const acc = crypto.createHash('sha1').update(key + GUID).digest('base64');
  sock.write('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ' + acc + '\r\n\r\n');
  sock.setNoDelay(true);
  const c = { sock, acc: null, room: null, out: null, inv: null, buf: Buffer.alloc(0), frag: null };
  sock.on('data', d => {
    c.buf = Buffer.concat([c.buf, d]);
    try { parse(c); } catch (e) { sock.destroy(); }
  });
  sock.on('close', () => drop(c));
  sock.on('error', () => sock.destroy());
});

function parse(c) {
  for (;;) {
    const b = c.buf;
    if (b.length < 2) return;
    const op = b[0] & 15, fin = b[0] & 128, masked = b[1] & 128;
    let len = b[1] & 127, off = 2;
    if (len === 126) { if (b.length < 4) return; len = b.readUInt16BE(2); off = 4; }
    else if (len === 127) { if (b.length < 10) return; len = Number(b.readBigUInt64BE(2)); off = 10; }
    if (len > 200000) { c.sock.destroy(); return; }
    const mk = masked ? 4 : 0;
    if (b.length < off + mk + len) return;
    let data = b.slice(off + mk, off + mk + len);
    if (masked) {
      const m = b.slice(off, off + 4), o = Buffer.alloc(len);
      for (let i = 0; i < len; i++) o[i] = data[i] ^ m[i & 3];
      data = o;
    }
    c.buf = b.slice(off + mk + len);
    if (op === 8) { c.sock.end(); return; }
    if (op === 9) { c.sock.write(frame(10, data.slice(0, 125))); continue; }
    if (op === 1 || op === 0) {
      if (op === 1) c.frag = [data]; else if (c.frag) c.frag.push(data);
      if (fin && c.frag) {
        const s = Buffer.concat(c.frag).toString('utf8');
        c.frag = null;
        onMsg(c, s);
      }
    }
  }
}
setInterval(() => { for (const id in online) { const c = online[id]; if (!c.sock.destroyed) c.sock.write(frame(9, Buffer.alloc(0))); } }, 25000);

/* ================= logica ================= */
const CHS = ['goku', 'vegeta'];
const WIN = 25, LOSE = 5, MINMS = 15000;

function friendsOf(a) {
  return a.friends.map(id => {
    const f = byId[id];
    if (!f) return null;
    const c = online[f.id];
    return { id: f.id, name: f.name, on: !!c, busy: !!(c && c.room) };
  }).filter(Boolean);
}
function pushFriends(a) { const c = online[a.id]; if (c) snd(c, { t: 'friends', list: friendsOf(a) }); }
function tellFriends(a) { a.friends.forEach(id => { const f = byId[id]; if (f) pushFriends(f); }); }
function err(c, m, x) { snd(c, { t: 'err', m, x }); }

function cancelChal(c, msg) {
  if (!c.out) return;
  clearTimeout(c.out.t);
  const tg = online[c.out.to];
  if (tg && tg.inv && c.acc && tg.inv.from === c.acc.id) { tg.inv = null; snd(tg, { t: 'invx' }); }
  c.out = null;
  if (msg) snd(c, { t: 'st', m: msg, x: 1 });
}
function leaveRoom(c) {
  const r = c.room;
  if (!r) return;
  r.h.room = null; r.g.room = null;
  const o = r.h === c ? r.g : r.h;
  if (!r.over) {
    r.over = true;
    let gain = 0;
    if (o.acc && Date.now() - r.t0 >= MINMS) { gain = WIN; o.acc.coins += gain; save(); }
    snd(o, { t: 'left', gain, coins: o.acc ? o.acc.coins : 0 });
  }
}
function cleanup(c) {
  if (c.out) cancelChal(c, null);
  if (c.inv && c.acc) {
    const hc = online[c.inv.from];
    if (hc && hc.out && hc.out.to === c.acc.id) { clearTimeout(hc.out.t); hc.out = null; snd(hc, { t: 'st', m: c.acc.name + ' se desconectó', x: 1 }); }
  }
  c.inv = null;
  if (c.room) leaveRoom(c);
}
function drop(c) {
  const a = c.acc;
  cleanup(c);
  if (a && online[a.id] === c) { delete online[a.id]; tellFriends(a); }
  c.acc = null;
}

function onMsg(c, s) {
  let d;
  try { d = JSON.parse(s); } catch (e) { return; }
  if (!d || typeof d.t !== 'string') return;

  if (d.t === 'login') {
    if (c.acc) { snd(c, { t: 'me', name: c.acc.name, id: c.acc.id, coins: c.acc.coins, token: c.acc.token, friends: friendsOf(c.acc) }); return; }
    const name = String(d.name || '').split(' ').filter(Boolean).join(' ').replace(/[<>&"]/g, '').slice(0, 12);
    if (name.length < 2) return err(c, 'El nombre debe tener al menos 2 letras');
    const k = name.toLowerCase();
    const tok = typeof d.token === 'string' ? d.token.slice(0, 64) : '';
    let a = accounts[k];
    if (a) {
      if (a.token !== tok) return err(c, 'Ese nombre ya está en uso', 'taken');
    } else {
      const rid = String(d.id || '').toUpperCase();
      a = { name, id: null, token: null, coins: 100, friends: [] };
      if (tok.length >= 16 && /^[A-Z2-9]{6}$/.test(rid) && !byId[rid]) {
        // cuenta que el celular recuerda y el servidor perdió (Render borra los archivos al reiniciar)
        a.id = rid; a.token = tok;
        if (typeof d.coins === 'number' && d.coins >= 0) a.coins = Math.min(1000000, Math.floor(d.coins));
        if (Array.isArray(d.friends)) a.friends = d.friends.filter(x => typeof x === 'string' && byId[x] && x !== rid).slice(0, 100);
      } else {
        a.id = newId(); a.token = crypto.randomBytes(12).toString('hex');
      }
      accounts[k] = a; byId[a.id] = a; save();
    }
    const old = online[a.id];
    if (old && old !== c) {
      cleanup(old);
      old.acc = null;
      snd(old, { t: 'err', m: 'Tu cuenta se abrió en otro lugar', x: 'kick' });
      old.sock.end();
    }
    c.acc = a; online[a.id] = c;
    snd(c, { t: 'me', name: a.name, id: a.id, coins: a.coins, token: a.token, friends: friendsOf(a), own: a.own || [] });
    tellFriends(a);
    const nowD = Date.now();
    if (nowD - (a.lastDaily || 0) >= 20 * 3600 * 1000) {
      a.lastDaily = nowD; a.coins += 20; save();
      snd(c, { t: 'daily', gain: 20, coins: a.coins });
    }
    return;
  }

  const a = c.acc;
  if (!a) return;

  if (d.t === 'frl') { pushFriends(a); return; }

  if (d.t === 'addf') {
    const id = String(d.id || '').trim().toUpperCase();
    const f = byId[id];
    if (!f) return err(c, 'No existe ese ID');
    if (f === a) return err(c, 'Ese es tu propio ID');
    if (a.friends.includes(id)) return err(c, 'Ya es tu amigo');
    a.friends.push(id);
    if (!f.friends.includes(a.id)) f.friends.push(a.id);
    save();
    pushFriends(a); pushFriends(f);
    snd(c, { t: 'ok', m: f.name + ' agregado como amigo' });
    const fc = online[f.id];
    if (fc) snd(fc, { t: 'ok', m: a.name + ' te agregó como amigo' });
    return;
  }

  if (d.t === 'chal') {
    const id = String(d.id || '');
    if (!a.friends.includes(id)) return err(c, 'Primero agrégalo como amigo');
    const fc = online[id];
    if (!fc) return err(c, 'Tu amigo no está conectado');
    if (c.room) return err(c, 'Ya estás en una pelea');
    if (fc.room) return err(c, 'Tu amigo está en otra pelea');
    if (fc.inv) return err(c, 'Tu amigo tiene otro reto pendiente');
    if (c.out) cancelChal(c, null);
    const ch = CHS.includes(d.ch) ? d.ch : 'goku';
    c.out = { to: id, ch, t: setTimeout(() => cancelChal(c, 'No respondió a tiempo'), 30000) };
    fc.inv = { from: a.id };
    snd(fc, { t: 'inv', from: a.id, name: a.name, ch });
    snd(c, { t: 'st', m: 'Reto enviado a ' + fc.acc.name + '. Esperando respuesta...' });
    return;
  }

  if (d.t === 'canc') { cancelChal(c, 'Reto cancelado'); return; }

  if (d.t === 'dec') {
    const hid = String(d.id || '');
    if (c.inv && c.inv.from === hid) {
      c.inv = null;
      const hc = online[hid];
      if (hc && hc.out && hc.out.to === a.id) { clearTimeout(hc.out.t); hc.out = null; snd(hc, { t: 'st', m: a.name + ' rechazó el reto', x: 1 }); }
    }
    return;
  }

  if (d.t === 'acc') {
    const hid = String(d.id || '');
    const hc = online[hid];
    if (!c.inv || c.inv.from !== hid || !hc || !hc.out || hc.out.to !== a.id || c.room || hc.room) return;
    clearTimeout(hc.out.t);
    const hch = hc.out.ch;
    hc.out = null; c.inv = null;
    let gch = CHS.includes(d.ch) ? d.ch : (hch === 'goku' ? 'vegeta' : 'goku');
    if (gch === hch) gch = hch === 'goku' ? 'vegeta' : 'goku';
    const r = { h: hc, g: c, over: false, t0: Date.now() };
    hc.room = r; c.room = r;
    snd(hc, { t: 'room', role: 'host', opp: a.name, hch, gch });
    snd(c, { t: 'room', role: 'guest', opp: hc.acc.name, hch, gch });
    tellFriends(a); tellFriends(hc.acc);
    return;
  }

  if (d.t === 'gi') { if (c.room && c.room.g === c && !c.room.over) snd(c.room.h, { t: 'gi', i: d.i }); return; }
  if (d.t === 'gs') { if (c.room && c.room.h === c && !c.room.over) snd(c.room.g, { t: 'gs', s: d.s }); return; }

  if (d.t === 'over') {
    const r = c.room;
    if (!r || r.h !== c || r.over) return;
    r.over = true;
    const win = d.win === 'guest' ? 'guest' : 'host';
    const ok = Date.now() - r.t0 >= MINMS;
    const gh = ok ? (win === 'host' ? WIN : LOSE) : 0;
    const gg = ok ? (win === 'guest' ? WIN : LOSE) : 0;
    r.h.acc.coins += gh; r.g.acc.coins += gg; save();
    snd(r.h, { t: 'end', win, gain: gh, coins: r.h.acc.coins });
    snd(r.g, { t: 'end', win, gain: gg, coins: r.g.acc.coins });
    r.h.room = null; r.g.room = null;
    tellFriends(r.h.acc); tellFriends(r.g.acc);
    return;
  }

  if (d.t === 'leave') { if (c.room) { const x = c.room; leaveRoom(c); tellFriends(a); if (x) { const o = x.h === c ? x.g : x.h; if (o.acc) tellFriends(o.acc); } } return; }

  if (d.t === 'buy') {
    const PR = { blue: 150, rose: 250, ui: 400 };
    const cost = PR[d.id];
    if (!cost) return err(c, 'Esa forma no existe');
    a.own = a.own || [];
    if (!a.own.includes(d.id)) {
      if (a.coins < cost) return err(c, 'No te alcanzan las monedas');
      a.coins -= cost; a.own.push(d.id); save();
    }
    snd(c, { t: 'coins', coins: a.coins, gain: 0, bought: d.id });
    return;
  }

  if (d.t === 'ai') {
    const now = Date.now();
    let gain = 0;
    if (now - (a.lastAi || 0) >= 20000) { a.lastAi = now; gain = d.win ? 10 : 2; a.coins += gain; save(); }
    snd(c, { t: 'coins', coins: a.coins, gain });
    return;
  }
}

server.listen(PORT, '0.0.0.0', () => {
  console.log('Dragon Stick Fighters en el puerto ' + PORT);
});
