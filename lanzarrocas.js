// DRAGON STICK FIGHTERS v21 - todo en un solo archivo (servidor + juego + cuentas + amigos).
// Ejecutar:  node lanzarrocas.js   y abrir  http://127.0.0.1:8123
const http = require('http'), crypto = require('crypto'), fs = require('fs'), path = require('path');

const HTML = `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, user-scalable=no, viewport-fit=cover">
<meta name="theme-color" content="#0b0618">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<link rel="manifest" href="/manifest.json">
<title>Dragon Stick Fighters</title>
<style>
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
html,body{margin:0;height:100%;background:#0b0618;color:#ffe9a8;font-family:Impact,'Arial Black',system-ui,sans-serif;overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none}
#app{position:fixed;left:0;top:0;width:100%;height:100%;display:flex;flex-direction:column;overflow:hidden}
#stage{flex:1;display:flex;align-items:center;justify-content:center;min-height:0;position:relative;overflow:hidden}
canvas{display:block;background:#0b0618}
button{width:58px;height:54px;border-radius:12px;border:2px solid #7a5a2a;background:#2a1a4a;color:#ffe9a8;font:inherit;font-size:14px;line-height:1;padding:0;display:flex;flex-direction:column;align-items:center;justify-content:center;touch-action:none}
button i{font-style:normal;font-size:10px;opacity:.7;margin-top:2px;font-family:system-ui,sans-serif}
button.on{background:#ff9a1f;color:#1a0d00;border-color:#ffd93b}
.ico{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;flex:none}

/* panel biselado dorado reutilizable */
.cut{position:relative;isolation:isolate;border:0;border-radius:0;background:linear-gradient(135deg,#ffe08a,#8a6420 45%,#ffd93b);clip-path:polygon(0 0,calc(100% - 14px) 0,100% 14px,100% 100%,14px 100%,0 calc(100% - 14px));color:#ffe9a8}
.cut::before{content:"";position:absolute;left:2px;top:2px;right:2px;bottom:2px;z-index:-1;background:linear-gradient(160deg,#2c1654,#120726);clip-path:polygon(0 0,calc(100% - 12px) 0,100% 12px,100% 100%,12px 100%,0 calc(100% - 12px));transition:background .15s}
button.cut:active::before{background:linear-gradient(160deg,#5a2ca0,#2a1254)}
.cut.on,button.cut.on{background:linear-gradient(135deg,#fff2b8,#ffb62e);color:#1a0d00;border:0}
.cut.on::before{background:linear-gradient(180deg,#ffe45a,#ff9a1f)}

#fs{position:fixed;top:62px;left:50%;margin-left:-26px;width:52px;height:36px;z-index:1000;display:flex;flex-direction:row;border-radius:10px;border:2px solid #ffd93b;background:rgba(255,154,31,.9);color:#1a0d00;opacity:.8}
#ov{position:absolute;left:0;top:0;right:0;bottom:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;background:rgba(10,4,24,.82);text-align:center;padding:16px}
.dim{opacity:.4}
:root{--u:1px}
#pad{flex:none;display:flex;justify-content:space-between;align-items:flex-end;padding:calc(8*var(--u)) calc(12*var(--u)) calc(8px + env(safe-area-inset-bottom));background:linear-gradient(180deg,#0e0724,#07030f);border-top:1px solid rgba(0,229,255,.45);box-shadow:0 -4px 22px rgba(0,229,255,.15);position:relative;z-index:5;pointer-events:none}
.cl{display:flex;align-items:flex-end}
#sd{width:calc(116*var(--u));height:calc(116*var(--u))}
#ra{position:relative;width:calc(190*var(--u));height:calc(176*var(--u))}
.sk{position:absolute;border-radius:50%;color:#fff;display:flex;align-items:center;justify-content:center;touch-action:none;user-select:none;-webkit-user-select:none;cursor:pointer;pointer-events:auto;transition:transform .06s,opacity .15s}
.sk::before{content:"";position:absolute;left:0;top:0;right:0;bottom:0;border-radius:50%;background:conic-gradient(from 200deg,#10172b,#7886a8 12%,#1b2440 26%,#4a5778 50%,#c8d2ea 64%,#1b2440 80%,#7886a8 92%,#10172b);box-shadow:0 0 0 calc(1.5*var(--u)) #c9a24a,0 0 calc(14*var(--u)) var(--g),0 calc(3*var(--u)) calc(6*var(--u)) rgba(0,0,0,.6)}
.sk::after{content:"";position:absolute;left:calc(4*var(--u));top:calc(4*var(--u));right:calc(4*var(--u));bottom:calc(4*var(--u));border-radius:50%;background:radial-gradient(circle at 50% 30%,var(--c1) 0%,var(--c2) 46%,var(--c3) 100%);box-shadow:inset 0 calc(2*var(--u)) calc(5*var(--u)) rgba(255,255,255,.4),inset 0 calc(-4*var(--u)) calc(8*var(--u)) rgba(0,0,0,.5)}
.sk svg{position:relative;z-index:2;width:calc(26*var(--u));height:calc(26*var(--u));fill:none;stroke:#fff;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round;filter:drop-shadow(0 0 calc(3*var(--u)) rgba(255,255,255,.7))}
.sk span{position:absolute;z-index:2;top:100%;left:50%;transform:translateX(-50%);margin-top:calc(1*var(--u));white-space:nowrap;font:400 calc(10*var(--u))/1 Impact,'Arial Black',sans-serif;color:#fff;letter-spacing:.03em;text-shadow:0 0 calc(3*var(--u)) #000,0 calc(1*var(--u)) calc(2*var(--u)) #000}
.sk em{position:absolute;z-index:3;top:calc(-4*var(--u));right:calc(-4*var(--u));min-width:calc(17*var(--u));height:calc(17*var(--u));padding:0 calc(3*var(--u));border-radius:calc(9*var(--u));background:linear-gradient(#ffe08a,#c98f1a);border:1px solid #fff2b8;color:#2a1700;font:700 calc(9*var(--u))/calc(15*var(--u)) system-ui,sans-serif;font-style:normal;text-align:center}
.sk.on{transform:scale(.93)}
.sk.on::after{filter:brightness(1.45) saturate(1.2)}
#bp{left:calc(110*var(--u));top:calc(82*var(--u));width:calc(80*var(--u));height:calc(80*var(--u));box-shadow:0 0 calc(20*var(--u)) var(--g)}
#bp::before{clip-path:polygon(30% 0,70% 0,100% 30%,100% 70%,70% 100%,30% 100%,0 70%,0 30%);border-radius:0;box-shadow:none;background:linear-gradient(135deg,#f7de9a,#a9822f 35%,#f3d786 55%,#7a5a1e)}
#bp::after{left:calc(5*var(--u));top:calc(5*var(--u));right:calc(5*var(--u));bottom:calc(5*var(--u));clip-path:polygon(30% 0,70% 0,100% 30%,100% 70%,70% 100%,30% 100%,0 70%,0 30%);border-radius:0}
#bp svg{width:calc(36*var(--u));height:calc(36*var(--u))}
#bp span{font-size:calc(11*var(--u))}
#bk{left:calc(37*var(--u));top:calc(93*var(--u));width:calc(58*var(--u));height:calc(58*var(--u))}
#bs{left:calc(71*var(--u));top:calc(22*var(--u));width:calc(62*var(--u));height:calc(62*var(--u))}
.hn{position:absolute;padding:calc(2*var(--u)) calc(6*var(--u));border-radius:calc(9*var(--u));background:rgba(8,6,26,.72);border:1px solid var(--c);font:400 calc(8*var(--u))/1 Impact,'Arial Black',sans-serif;font-style:normal;text-transform:uppercase;letter-spacing:.04em;white-space:nowrap;color:var(--c);opacity:.7;pointer-events:none;transition:opacity .1s,transform .1s,box-shadow .1s}
.hn b{font:inherit}
.hn.u{left:50%;bottom:calc(100% + 5*var(--u));transform:translateX(-50%)}
.hn.l{right:calc(100% + 5*var(--u));top:50%;margin-top:calc(-7*var(--u))}
.hn.r{left:calc(100% + 5*var(--u));top:50%;margin-top:calc(-7*var(--u))}
.hn.dim{opacity:.3}
.hn.hot{opacity:1;box-shadow:0 0 calc(10*var(--u)) var(--c);background:rgba(8,6,26,.9)}
.hn.hot.dim{opacity:.5}
.hn.u.hot{transform:translateX(-50%) scale(1.25)}
.hn.l.hot,.hn.r.hot{transform:scale(1.25)}
.hn.d{left:50%;top:calc(100% + 14*var(--u));transform:translateX(-50%);opacity:0}
.sk.on .hn.d{opacity:.75}
.hn.d.hot{opacity:1;transform:translateX(-50%) scale(1.25);box-shadow:0 0 calc(10*var(--u)) var(--c);background:rgba(8,6,26,.9)}
#zl{position:fixed;left:0;top:70px;bottom:0;width:50vw;z-index:4;touch-action:none;pointer-events:none}
body.fighting #zl{pointer-events:auto}
#stk{position:fixed;z-index:6;display:none;width:calc(116*var(--u));height:calc(116*var(--u));border-radius:50%;background:conic-gradient(from 200deg,#10172b,#7886a8 12%,#1b2440 26%,#4a5778 50%,#c8d2ea 64%,#1b2440 80%,#7886a8 92%,#10172b);box-shadow:0 0 0 calc(1.5*var(--u)) #c9a24a,0 0 calc(16*var(--u)) rgba(30,167,255,.5),0 calc(3*var(--u)) calc(8*var(--u)) rgba(0,0,0,.6);pointer-events:none;transition:opacity .2s}
body.fighting #stk{display:block}
#stk.ghost{opacity:.55}
#stk::before{content:"";position:absolute;left:calc(6*var(--u));top:calc(6*var(--u));right:calc(6*var(--u));bottom:calc(6*var(--u));border-radius:50%;background:radial-gradient(circle,#10305a 0%,#081a38 60%,#040c1c 100%);box-shadow:inset 0 0 calc(14*var(--u)) rgba(30,167,255,.45)}
#stk::after{content:"";position:absolute;left:24%;top:24%;right:24%;bottom:24%;border-radius:50%;border:1px dashed rgba(120,200,255,.45)}
#stk .ar{position:absolute;z-index:2;font:400 calc(10*var(--u))/1 system-ui,sans-serif;color:#7fd4ff;opacity:.75;letter-spacing:.05em}
#knob{position:absolute;z-index:3;left:28%;top:28%;width:44%;height:44%;border-radius:50%;background:radial-gradient(circle at 35% 28%,#e3f8ff,#3db4ff 45%,#07407f);box-shadow:0 0 0 calc(1.5*var(--u)) #d9b45c,0 0 calc(14*var(--u)) rgba(60,180,255,.8),inset 0 calc(-4*var(--u)) calc(8*var(--u)) rgba(0,0,40,.45);transition:transform .12s ease-out}
#stk.act{box-shadow:0 0 0 calc(1.5*var(--u)) #ffe08a,0 0 calc(26*var(--u)) rgba(60,180,255,.9),0 calc(3*var(--u)) calc(8*var(--u)) rgba(0,0,0,.6)}
#stk.act #knob{transition:none;box-shadow:0 0 0 calc(1.5*var(--u)) #ffe08a,0 0 calc(24*var(--u)) #5cc8ff,inset 0 calc(-4*var(--u)) calc(8*var(--u)) rgba(0,0,40,.4)}
.ls #pad{position:absolute;left:0;right:0;bottom:0;background:transparent;border:0;box-shadow:none;padding:0 calc(14*var(--u)) calc(8px + env(safe-area-inset-bottom))}
.ls .sk::after{opacity:.9}
input{user-select:text;-webkit-user-select:text}

/* ---------- lobby ---------- */
@keyframes up{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:none}}
@keyframes shine{0%{left:-60%}55%,100%{left:130%}}
@keyframes glow{50%{filter:drop-shadow(0 0 24px rgba(255,217,59,.95))}}
@keyframes rt{0%,20%{transform:rotate(0)}60%,100%{transform:rotate(-90deg)}}
#ov{align-items:stretch;justify-content:space-between;gap:8px;text-align:left;padding:max(10px,env(safe-area-inset-top)) max(16px,env(safe-area-inset-right)) max(10px,env(safe-area-inset-bottom)) max(16px,env(safe-area-inset-left));background:radial-gradient(ellipse at 50% 55%,rgba(8,3,20,0) 35%,rgba(8,3,20,.6) 100%),linear-gradient(180deg,rgba(8,3,20,.8) 0,rgba(8,3,20,.04) 30%,rgba(8,3,20,.04) 58%,rgba(8,3,20,.9) 100%)}
#ov::after{content:"";position:absolute;left:0;top:0;right:0;bottom:0;background:repeating-linear-gradient(0deg,rgba(255,255,255,.03) 0 1px,transparent 1px 3px);pointer-events:none}
#lbTop,#lbSide,#lbBot{animation:up .5s ease-out both}
#lbSide{animation-delay:.1s}#lbBot{animation-delay:.2s}
#lbTop{display:flex;align-items:center;gap:10px;font-family:system-ui,sans-serif}
#prof{display:flex;align-items:center;gap:10px;padding:5px 18px 5px 7px;min-width:0}
#av{flex:none;width:40px;height:40px;clip-path:polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%);background:linear-gradient(135deg,#fff2b8,#ff9a1f 50%,#b3341c);display:flex;align-items:center;justify-content:center;font:400 21px Impact,'Arial Black',sans-serif;color:#1a0d00}
#prof b{display:block;font-size:15px;color:#ffe9a8;line-height:1.1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#prof small{font-size:11px;color:#bba8e0;letter-spacing:.05em}
.chip{display:flex;align-items:center;gap:8px;padding:0 20px 0 12px;height:44px;font-size:17px;color:#ffd93b;font-weight:700}
.coin{width:18px;height:18px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff2a8,#f0b020 55%,#8a5a00);border:1px solid #fff2b8;box-shadow:0 0 8px rgba(255,200,40,.7)}
.sp{flex:1}
.cp{color:#ffd93b;letter-spacing:.12em;font-size:18px;cursor:pointer}
#prof .cp{font-size:15px}
.ib{width:44px;height:42px;font-size:14px;flex-direction:row;gap:6px;font-family:system-ui,sans-serif;font-weight:700}
#blo{width:auto;padding:0 16px}
#lbMid{flex:1;display:flex;min-height:0;gap:10px}
#lbSide{display:flex;flex-direction:column;gap:8px;width:156px;font-family:system-ui,sans-serif}
.side{width:100%;height:40px;flex-direction:row;justify-content:flex-start;gap:10px;padding:0 14px;font-size:15px;font-weight:700}
.side em{margin-left:auto;min-width:20px;height:20px;border-radius:10px;background:#4cff6a;color:#06240c;font:700 12px/20px system-ui,sans-serif;font-style:normal;text-align:center;padding:0 5px;box-shadow:0 0 10px rgba(76,255,106,.7)}
.side em:empty{display:none}
#lbMsg{flex:1;text-align:center;align-self:flex-start;margin-right:166px}
#ov #lbMsg h1{margin:0;font-size:36px;font-weight:normal;letter-spacing:3px;text-transform:uppercase;background:linear-gradient(180deg,#fff7c2 0%,#ffd93b 45%,#ff8a1f 100%);-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent;text-shadow:none;filter:drop-shadow(0 3px 0 #7a1a0c) drop-shadow(0 0 14px rgba(255,150,30,.55))}
#ov #lbMsg p{max-width:none;margin:6px 0 0;font-size:11px;letter-spacing:.22em;text-transform:uppercase;color:#cdb8ff;display:flex;align-items:center;justify-content:center;gap:12px}
#lbMsg p::before,#lbMsg p::after{content:"";height:1px;width:48px;background:linear-gradient(90deg,transparent,#ffd93b)}
#lbMsg p::after{transform:scaleX(-1)}
#lbBot{display:flex;align-items:flex-end;justify-content:space-between;gap:14px}
#lbPick{display:flex;align-items:center;gap:10px;padding:10px 14px;font-family:system-ui,sans-serif}
.arw{width:42px;height:42px;border-radius:50%;border:2px solid #c9a24a;background:radial-gradient(circle at 50% 30%,#4a2a86,#1a0d36);color:#ffd93b;flex:none;box-shadow:0 0 10px rgba(255,200,60,.35)}
.arw:active{background:#ff9a1f;color:#1a0d00}
.arw .ico{width:22px;height:22px;stroke-width:2.6}
#pinfo{min-width:170px;display:flex;flex-direction:column;gap:4px}
#pname{font:400 26px Impact,'Arial Black',sans-serif;color:#ffd93b;letter-spacing:1px;text-shadow:0 2px 0 #7a1a0c}
#ptrait{font-size:11px;color:#bba8e0;letter-spacing:.04em}
.bar{display:flex;align-items:center;gap:8px;font-size:10px;color:#d9c9f5;text-transform:uppercase;letter-spacing:.08em}
.bar span{width:64px}
.bar u{flex:1;height:7px;background:#1a0d33;border-radius:4px;overflow:hidden;text-decoration:none;box-shadow:inset 0 0 0 1px rgba(255,217,59,.25)}
.bar i{display:block;height:100%;background:linear-gradient(90deg,#ff5a1a,#ffd93b);box-shadow:0 0 8px rgba(255,170,40,.9);transition:width .35s}
#lbPlay{display:flex;flex-direction:column;align-items:flex-end;gap:6px;font-family:system-ui,sans-serif}
#pmode{font-size:11px;color:#ffe9a8;letter-spacing:.12em;text-transform:uppercase;cursor:pointer;padding:5px 12px;border:1px solid rgba(255,217,59,.55);border-radius:10px;background:rgba(8,6,26,.65);touch-action:manipulation}
#pw{filter:drop-shadow(0 0 12px rgba(255,154,31,.7))}
#play{width:min(42vw,270px);height:62px;font-size:32px;letter-spacing:4px;flex-direction:row;font-family:Impact,'Arial Black',sans-serif;color:#1a0d00;background:linear-gradient(135deg,#fff7c2,#ffb62e);overflow:hidden;text-shadow:0 1px 0 rgba(255,255,255,.55)}
#play::before{background:linear-gradient(180deg,#ffe45a,#ff9a1f 60%,#e8710f)}
#play::after{content:"";position:absolute;top:0;bottom:0;width:36%;left:-60%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.75),transparent);transform:skewX(-20deg);display:none}
body:not(.fighting) #pad{display:none}
body:not(.fighting) #fs{display:none}

/* ---------- pantallas ---------- */
.scr{position:fixed;left:0;top:0;right:0;bottom:0;z-index:2000;display:flex;background:radial-gradient(ellipse at 50% 25%,rgba(100,36,150,.55),rgba(8,3,20,.97) 70%);overflow-y:auto;touch-action:pan-y;font-family:system-ui,sans-serif}
.box{margin:auto;width:92%;max-width:400px;padding:22px 22px;text-align:center;display:flex;flex-direction:column;gap:10px;align-items:stretch;animation:up .35s ease-out both}
.box.cut::before{background:linear-gradient(160deg,rgba(44,22,84,.97),rgba(12,5,28,.99))}
.box h2{margin:0;font:400 28px Impact,'Arial Black',sans-serif;letter-spacing:2px;text-transform:uppercase;background:linear-gradient(180deg,#fff7c2,#ffd93b 50%,#ff8a1f);-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent;filter:drop-shadow(0 2px 0 #7a1a0c)}
.box p{margin:0;font-size:13px;line-height:1.4;color:#d9c9f5}
.box input{padding:12px;font-size:18px;border-radius:0;border:2px solid #7a5a2a;border-bottom-color:#ffd93b;background:#160b2c;color:#ffe9a8;text-align:center;width:100%;font-family:inherit;outline:none;transition:box-shadow .2s}
.box input:focus{box-shadow:0 0 14px rgba(255,217,59,.5)}
.wb{width:auto;height:44px;padding:0 18px;font-size:16px;letter-spacing:1px;flex-direction:row;font-family:Impact,'Arial Black',sans-serif;touch-action:manipulation}
.wb.big{height:52px;font-size:20px;color:#1a0d00;background:linear-gradient(135deg,#fff7c2,#ffb62e)}
.wb.big::before{background:linear-gradient(180deg,#ffe45a,#ff9a1f 60%,#e8710f)}
.wb.sm{height:34px;padding:0 14px;font-size:14px}
.wb:disabled{opacity:.4}
.ln{display:flex;gap:8px;justify-content:center;align-items:center}
.ln input{flex:1;min-width:0}
.err{color:#ff8a7a!important}
.mut{opacity:.75}
#fl,#fml{max-height:34vh;overflow-y:auto}
.fr{display:flex;align-items:center;gap:10px;padding:6px 2px;border-bottom:1px solid rgba(255,217,59,.18)}
.fn{flex:1;text-align:left;color:#ffe9a8;font-size:16px}
.dt{width:10px;height:10px;border-radius:50%;background:#555;display:inline-block}
.dt.on{background:#4cff6a;box-shadow:0 0 8px #4cff6a}
.dt.bz{background:#ffb02e;box-shadow:0 0 8px #ffb02e}
#toast{position:fixed;left:50%;bottom:90px;transform:translateX(-50%);background:#1d0f36;border:2px solid #ffd93b;color:#ffe9a8;padding:8px 14px;border-radius:12px;font:14px system-ui,sans-serif;z-index:3000;display:none;max-width:88%;text-align:center;box-shadow:0 0 18px rgba(255,217,59,.4)}
#ex{display:none;position:fixed;top:62px;right:10px;width:62px;height:34px;z-index:1000;font-size:14px;border-radius:10px;border:2px solid #ff6a5a;background:#7a1a14;color:#fff;flex-direction:row}
body.net.fighting #ex{display:flex}
#pz{display:none;position:fixed;top:62px;right:10px;z-index:1000;height:34px;padding:0 12px;font-size:14px}
body.fighting:not(.net) #pz{display:flex}

/* aviso de girar el telefono */
#rot{display:none;position:fixed;left:0;top:0;right:0;bottom:0;z-index:5000;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:24px;text-align:center;background:radial-gradient(ellipse at 50% 35%,#4a1c78,#0b0618 70%);font-family:system-ui,sans-serif;touch-action:none}
body.pt #rot{display:flex}
#rot .ph{width:96px;height:96px;fill:none;stroke:#ffd93b;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round;animation:rt 2.6s ease-in-out infinite;filter:drop-shadow(0 0 10px rgba(255,200,60,.7))}
#rot h2{margin:0;font:400 30px Impact,'Arial Black',sans-serif;letter-spacing:2px;text-transform:uppercase;color:#ffd93b;text-shadow:0 3px 0 #b3341c}
#rot p{margin:0;font-size:14px;color:#d9c9f5;max-width:300px;line-height:1.45}
#rot button{margin-top:6px}
</style>
</head>
<body>
<button id="fs" class="fsb" title="Pantalla completa"><svg class="ico" viewBox="0 0 24 24"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></button>
<div id="rot">
  <svg class="ph" viewBox="0 0 64 64"><rect x="20" y="6" width="24" height="46" rx="4"/><path d="M28 46h8"/></svg>
  <h2>Gira tu teléfono</h2>
  <p>Dragon Stick Fighters se juega en horizontal. Toca el botón para activar el modo gamer en pantalla completa.</p>
  <button id="rotb" class="wb big cut">Modo horizontal</button>
</div>
<div id="zl"></div>
<div id="stk" class="ghost"><span class="ar" style="top:5%;left:0;right:0;text-align:center;font-size:calc(7*var(--u))">&#9650; SALTO</span><span class="ar" style="bottom:5%;left:0;right:0;text-align:center;font-size:calc(7*var(--u))">&#9660; GUARDIA</span><span class="ar" style="left:6%;top:calc(50% - 5px)">&#9664;</span><span class="ar" style="right:6%;top:calc(50% - 5px)">&#9654;</span><div id="knob"></div></div>
<div id="app">
  <div id="stage">
    <canvas id="c"></canvas>
    <div id="ov">
      <div id="lbTop">
        <div id="prof" class="cut"><div id="av">?</div><div><b id="mn">-</b><small>ID <span id="mid" class="cp">------</span></small></div></div>
        <div class="chip cut"><i class="coin"></i><span id="mc">0</span></div>
        <div class="sp"></div>
        <button id="bsn" class="ib cut" title="Sonido"><svg class="ico" viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16 9a4 4 0 010 6M18.5 6.5a8 8 0 010 11"/></svg></button>
        <button class="ib fsb cut" title="Pantalla completa"><svg class="ico" viewBox="0 0 24 24"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></button>
        <button id="blo" class="ib cut" title="Salir de cuenta"><svg class="ico" viewBox="0 0 24 24"><path d="M10 4H5v16h5M15 8l4 4-4 4M19 12H9"/></svg><span>Salir</span></button>
      </div>
      <div id="lbMid">
        <div id="lbSide">
          <button id="bfr" class="side cut"><svg class="ico" viewBox="0 0 24 24"><circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.4 2.7-6 6-6s6 2.6 6 6"/><circle cx="17" cy="9" r="2.4"/><path d="M16.5 14.2c2.7.2 4.5 2.4 4.5 5"/></svg><span>Amigos</span><em id="fcnt"></em></button>
          <button id="bhow" class="side cut"><svg class="ico" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.6 2.6 0 015 .8c0 1.8-2.5 2.2-2.5 4M12 17.2v.1"/></svg><span>Cómo jugar</span></button>
          <button id="bfm" class="side cut"><svg class="ico" viewBox="0 0 24 24"><path d="M12 2.8l2.4 5.4 5.8.6-4.4 3.9 1.3 5.7L12 15.4 6.9 18.4l1.3-5.7L3.8 8.8l5.8-.6z"/></svg><span>Formas</span></button>
        </div>
        <div id="lbMsg"><h1 id="tt">Dragon Stick Fighters</h1><p id="sub">Elige tu luchador y pulsa JUGAR</p></div>
      </div>
      <div id="lbBot">
        <div id="lbPick" class="cut">
          <button id="pprev" class="arw"><svg class="ico" viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button>
          <div id="pinfo"><b id="pname">Goku</b><small id="ptrait"></small>
            <div class="bar"><span>Poder</span><u><i id="spw"></i></u></div>
            <div class="bar"><span>Velocidad</span><u><i id="ssp"></i></u></div>
          </div>
          <button id="pnext" class="arw"><svg class="ico" viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button>
        </div>
        <div id="lbPlay"><small id="pmode">IA: Normal ▸</small><div id="pw"><button id="play" class="cut">JUGAR</button></div></div>
      </div>
    </div>
  </div>
  <div id="pad">
    <div class="cl"><div id="sd"></div></div>
    <div id="ra">
      <div class="sk" id="bp" data-k="p" style="--c1:#ffd27a;--c2:#ff7a1f;--c3:#8a1c00;--g:rgba(255,110,30,.55)"><svg viewBox="0 0 24 24"><path fill="rgba(255,255,255,.25)" d="M12 2.8l2.4 5.4 5.8.6-4.4 3.9 1.3 5.7L12 15.4 6.9 18.4l1.3-5.7L3.8 8.8l5.8-.6z"/></svg><span>Puño</span></div>
      <div class="sk" id="bk" data-k="k" style="--c1:#ffb3e0;--c2:#ff3d9a;--c3:#7a0a47;--g:rgba(255,61,154,.5)"><svg viewBox="0 0 24 24"><path d="M4 19c6-1 12-7 15-14"/><path d="M9 20c5-1 10-6 12-12"/></svg><span>Patada</span></div>
      <div class="sk" id="bs" style="--c1:#a8ecff;--c2:#1ea7ff;--c3:#063d8f;--g:rgba(30,167,255,.55)"><svg viewBox="0 0 24 24"><circle fill="rgba(255,255,255,.25)" cx="12" cy="12" r="4.2"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3"/></svg><span>Ki</span><em>8</em>
        <i class="hn u" id="bm" style="--c:#c79bff">&#8593; <b id="lbm">Kame</b> 50</i>
        <i class="hn l" id="bt" style="--c:#5dffd9">&#8592; <b id="lbt">Tele</b> 20</i>
        <i class="hn r" id="bx" style="--c:#ffd93b">&#8594; SSJ 60</i>
        <i class="hn d" id="bd" style="--c:#ff8a5a">&#8595; Ráfaga 30</i>
      </div>
    </div>
  </div>
</div>
<div class="scr" id="lg">
  <div class="box cut">
    <h2>Crea tu cuenta</h2>
    <p>Escribe el nombre que quieras. Empiezas con 100 monedas y recibes un ID para que tus amigos te agreguen.</p>
    <input id="lname" maxlength="12" placeholder="Tu nombre" autocomplete="off">
    <button id="lgo" class="wb big cut">Entrar</button>
    <p id="lmsg" class="err"></p>
  </div>
</div>
<div class="scr" id="fr" style="display:none">
  <div class="box cut">
    <h2>Amigos</h2>
    <p>Tu ID: <b id="myid2" class="cp">------</b> (toca para copiar)</p>
    <div class="ln"><input id="fid" maxlength="6" placeholder="ID del amigo" autocapitalize="characters" autocomplete="off"><button id="fadd" class="wb cut">Agregar</button></div>
    <p>Pelear como:</p>
    <div class="ln"><button id="dg" class="wb cut on">Goku</button><button id="dv" class="wb cut">Vegeta</button></div>
    <div id="fl"></div>
    <p id="fmsg"></p>
    <button id="fcan" class="wb cut" style="display:none;align-self:center">Cancelar reto</button>
    <p class="mut">Duelo: ganas 25 monedas y pierdes con 5. Contra la IA: 10 y 2.</p>
    <button id="fback" class="wb cut">Volver</button>
  </div>
</div>
<div class="scr" id="iv" style="display:none;background:rgba(10,4,24,.8)">
  <div class="box cut">
    <h2 id="ivt">Reto</h2>
    <p id="ivs"></p>
    <div class="ln"><button id="iva" class="wb big cut">Aceptar</button><button id="ivd" class="wb cut">Rechazar</button></div>
  </div>
</div>
<div class="scr" id="hw" style="display:none">
  <div class="box cut">
    <h2>Cómo jugar</h2>
    <p>Izquierda: toca para saltar o arrastra para sacar la palanca (arriba salta, abajo guarda).</p>
    <p>Derecha: Puño y Patada.</p>
    <p>Ki: toca para lanzar una bola de ki. Desliza hacia arriba para el Rayo, a la izquierda para Tele, a la derecha para SSJ y hacia abajo para la Ráfaga.</p>
    <p>Guardia justo antes del golpe = PARRY: el rival queda aturdido. Salta otra vez en el aire para el doble salto. Con poca vida entras en FURIA.</p>
    <p class="mut">En PC: A y D mover, W saltar, S guardia, J puño, K patada, L ki, U rayo, I tele, O SSJ, H ráfaga.</p>
    <button id="hwc" class="wb big cut">Entendido</button>
  </div>
</div>
<div class="scr" id="ps" style="display:none">
  <div class="box cut">
    <h2>Pausa</h2>
    <button id="pcont" class="wb big cut">Continuar</button>
    <button id="pquit" class="wb cut">Salir al menú</button>
  </div>
</div>
<div class="scr" id="fm" style="display:none">
  <div class="box cut">
    <h2>Formas</h2>
    <p>Gasta tus monedas en transformaciones nuevas. Cambian el color del pelo y del aura cuando usas SSJ.</p>
    <p>Monedas: <b id="fmc">0</b></p>
    <div id="fml"></div>
    <p id="fmm"></p>
    <button id="fmb" class="wb cut">Volver</button>
  </div>
</div>
<button id="ex">Salir</button>
<button id="pz" class="wb cut">Pausa</button>
<div id="toast"></div>
<script>
var cv=document.getElementById('c'),cx=cv.getContext('2d'),ov=document.getElementById('ov');
var app=document.getElementById('app'),padEl=document.getElementById('pad');
var coarse=false;try{coarse=matchMedia('(pointer:coarse)').matches;}catch(e){}
var W=800,H=400,GR=350,G=0.7,frame=0,mode='menu',fightT=0,koT=0,shake=0,flash=0,freeze=0,timeF=0,fxI=0,gold=0;
var src={st:{l:0,r:0,u:0,b:0},tb:{u:0,b:0},kb:{l:0,r:0,u:0,b:0},gp:{l:0,r:0,u:0,b:0}},press={p:0,k:0,s:0,m:0,t:0,x:0,z:0};
var projs=[],sparks=[],rings=[],bursts=[],cracks=[],p1,p2;
var texts=[],paused=false,aiLv=1,curForm=null;

var CH={
  goku:{name:'Goku',col:'#ff7a1a',acc:'#2a62ff',hair:'#15131c',skin:'#f4c9a0',pow:1,spd:3.2,beam:'Kame',bc:'#6fd0ff',kind:'tele',tpn:'Tele',style:0,armor:0},
  vegeta:{name:'Vegeta',col:'#2c4fd6',acc:'#ffffff',hair:'#15131c',skin:'#f4c9a0',pow:1.12,spd:3.0,beam:'Galick',bc:'#c77dff',kind:'rush',tpn:'Rush',style:1,armor:1}
};

var needR=1;
function fit(){needR=1;
  var vw=innerWidth,vh=innerHeight,land=vw>vh*1.05;
  var uk=Math.min(1,vw/340);if(land)uk=Math.min(uk,vh/380);
  document.documentElement.style.setProperty('--u',uk.toFixed(3)+'px');
  app.style.width=vw+'px';app.style.height=vh+'px';
  document.body.classList.toggle('ls',land);
  document.body.classList.toggle('pt',coarse&&!land);
  var ah=land?vh:vh-padEl.offsetHeight;
  var oW=W,oGR=GR;
  W=land?800:560;
  H=Math.max(300,Math.min(700,Math.round(W*ah/vw)));
  var sc=Math.min(vw/W,ah/H);
  cv.width=W;cv.height=H;
  cv.style.width=Math.floor(W*sc)+'px';cv.style.height=Math.floor(H*sc)+'px';
  GR=H-50;
  if(p1){
    var r=W/oW,dy=GR-oGR;
    [p1,p2].forEach(function(f){f.x=Math.max(30,Math.min(W-30,f.x*r));f.y+=dy;f.tr=[];});
    projs.forEach(function(q){q.x*=r;q.y+=dy;});
  }
}

function mk(d,x,f,isP){
  return {d:d,x:x,y:GR,vx:0,vy:0,f:f,hp:100,hpd:100,ki:50,st:'idle',t:0,hs:0,hit:0,blk:false,ssj:0,cd:0,inv:0,wk:0,isP:isP,
    combo:0,comboT:0,pop:0,tr:[],fm:0,dj:0,up0:0,blkT:0,rage:0,
    dt:25,mv:0,act:'',bt:0,in:{l:0,r:0,u:0,b:0,p:0,k:0,s:0,m:0,t:0,x:0,z:0}};
}

function start(me){
  if(!ME)return;
  net=null;document.body.classList.remove('net');
  var other=me=='goku'?'vegeta':'goku';
  p1=mk(CH[me],W*0.25,1,true);p2=mk(CH[other],W*0.75,-1,false);
  p1.fm=myForm;p2.fm=randForm();paused=false;$('ps').style.display='none';
  projs=[];sparks=[];rings=[];bursts=[];cracks=[];texts=[];fightT=0;koT=0;timeF=0;freeze=0;mode='fight';
  document.getElementById('lbm').textContent=CH[me].beam;
  document.getElementById('lbt').textContent=CH[me].tpn;
  for(var pk in press)press[pk]=0;
  ov.style.display='none';
  document.body.classList.add('fighting');
}

function endMatch(forced){
  if(mode=='over')return;
  mode='over';
  var w=forced||(p1.st=='ko'?p2:(p2.st=='ko'?p1:(p1.hp>=p2.hp?p1:p2)));
  var mine=(net&&net.role=='guest')?p2:p1;
  document.getElementById('tt').textContent=w===mine?'¡Ganaste!':'Perdiste';
  document.getElementById('sub').textContent=(w.label||w.d.name)+' gana. Elige luchador para otra pelea.';
  ov.style.display='flex';
  document.body.classList.remove('fighting');
  resultSent(w,mine);
}

function spark(x,y,c,n){
  n=Math.ceil((n||8)/2);if(sparks.length>70)return;
  for(var i=0;i<n;i++){var a=Math.random()*6.28,v=2+Math.random()*4;
    sparks.push({x:x,y:y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-1,l:18+Math.random()*10,c:c});}
}
function dust(x,y){
  for(var i=0;i<2;i++)sparks.push({x:x+(Math.random()-.5)*10,y:y,vx:(Math.random()-.5)*1.6,vy:-Math.random()*1.2,l:14+Math.random()*8,c:'#b79ac9',d:1});
}
function rock(x,y){
  sparks.push({x:x,y:y,vx:(Math.random()-.5)*1.4,vy:-2-Math.random()*3,l:40,c:'#7a5a8a',d:2});
}
function ring(x,y,c,sq){rings.push({x:x,y:y,r:6,v:4,l:14,c:c,sq:sq||0});}
function burst(x,y,r,c){bursts.push({x:x,y:y,r:r,l:10,c:c,rot:Math.random()*3});}

function go(f,s){
  f.st=s;f.t=0;f.hit=0;sfxState(s);
  if(f.isP){for(var k in press)press[k]=0;}
}

function hurt(a,d,dmg,kb,stun,cont,rng){
  if(d.st=='ko'||d.inv>0||d.st=='trans')return;
  dmg*=a.d.pow*(a.ssj>0?1.4:1)*(a.rage?1.25:1);
  var blk=d.blk&&((a.x-d.x)*d.f)>0;
  if(blk&&!cont&&!rng&&d.blkT<=8&&a.st!='ko'){
    a.st='hit';a.t=0;a.hs=26;a.vx=-a.f*7;
    d.ki=Math.min(100,d.ki+12);
    spark(d.x,d.y-60,'#9fe8ff',10);ring(d.x,d.y-60,'#9fe8ff');burst(d.x,d.y-60,18,'#9fe8ff');
    shake=5;flash=0.15;freeze=6;
    txtPop(d.x,d.y-120,'¡PARRY!','#9fe8ff',22);sfx('parry');
    return;
  }
  if(blk){
    dmg*=cont?0.25:0.15;d.vx=a.f*kb*0.4;
    if(!cont)d.ki=Math.min(100,d.ki+1);
  }else{
    d.st='hit';d.t=0;d.hs=stun;d.vx=a.f*kb;
    d.ki=Math.min(100,d.ki+(cont?0.3:3));
    if(!cont&&(d.y<GR-2||kb>8))d.vy=-5;
  }
  d.hp=Math.max(0,d.hp-dmg);
  if(!d.rage&&d.hp>0&&d.hp<=25){d.rage=1;d.ki=Math.min(100,d.ki+40);txtPop(d.x,d.y-125,'¡FURIA!','#ff6a4a',24);ring(d.x,d.y-50,'#ff6a4a');shake=Math.max(shake,6);sfx('rage');}
  a.ki=Math.min(100,a.ki+(cont?0.2:(blk?1:4)));
  if(!cont){
    spark(d.x,d.y-60,blk?'#9aa0b5':'#ffcf5a',blk?4:13);
    ring(d.x,d.y-60,blk?'#9aa0b5':'#fff4a8');
    shake=blk?2:7;
    txtPop(d.x+(Math.random()-.5)*20,d.y-105,''+Math.max(1,Math.round(dmg)),blk?'#9aa0b5':'#ffe14a');sfx(blk?'block':'hit');
    if(!blk){
      burst(d.x,d.y-60,16,'#ff4a2a');burst(d.x,d.y-60,9,'#ffffff');
      freeze=kb>8?7:4;
      a.combo++;a.comboT=100;a.pop=8;
      if(kb>8){flash=0.3;ring(d.x,GR+2,'#ffd0ff',0.25);cracks.push({x:d.x,l:90});}
    }
  }
  if(d.hp<=0&&d.st!='ko'){sfx('ko');d.st='ko';d.vy=-9;d.vx=a.f*5;d.t=0;flash=0.85;freeze=14;cracks.push({x:d.x,l:120});}
}

function strike(f,o,reach,dmg,kb,stun){
  if(f.hit)return;
  var dx=(o.x-f.x)*f.f;
  if(dx>-10&&dx<reach&&Math.abs(o.y-f.y)<75){f.hit=1;hurt(f,o,dmg,kb,stun);}
}

function bth(t){return t<30?0:(t<52?Math.min(30,(t-30)*5+10):Math.max(0,(58-t)*4));}

function upd(f,o){
  var I=f.in,sp=f.d.spd*(f.ssj>0?1.2:1);
  f.t++;
  if(f.st=='ko'){
    f.vy+=G;f.x+=f.vx;f.y+=f.vy;
    if(f.y>=GR){f.y=GR;f.vy=0;f.vx*=0.8;}
    f.vx*=0.98;f.x=Math.max(30,Math.min(W-30,f.x));
    return;
  }
  if(f.ssj>0){f.ssj--;f.ki=Math.min(100,f.ki+0.12);}
  f.ki=Math.min(100,f.ki+0.06);
  if(f.cd>0)f.cd--;
  if(f.inv>0)f.inv--;
  var gr=f.y>=GR-0.5;
  if(gr)f.dj=0;
  f.blk=false;
  if(f.st!='idle'||!I.b)f.blkT=0;
  if(f.st=='idle'){
    f.f=o.x>=f.x?1:-1;
    if(I.b&&gr){f.blk=true;f.vx=0;f.blkT++;}
    else{f.vx=(I.r-I.l)*sp;if(gr&&I.u)f.vy=-13.5;else if(!gr&&I.u&&!f.up0&&!f.dj){f.dj=1;f.vy=-11.5;ring(f.x,f.y-4,'#cfe8ff',0.3);sfx('jump');}}
    f.up0=I.u;
    if(I.p)go(f,'punch');
    else if(I.k)go(f,'kick');
    else if(I.s&&f.ki>=8&&f.cd==0){f.ki-=8;go(f,'shoot');}
    else if(I.z&&f.ki>=30){f.ki-=30;go(f,'barrage');}
    else if(I.m&&f.ki>=50){f.ki-=50;go(f,'beam');}
    else if(I.t&&f.ki>=20){f.ki-=20;go(f,'tp');}
    else if(I.x&&f.ki>=60&&f.ssj==0){f.ki-=60;go(f,'trans');}
  }
  else if(f.st=='punch'){
    f.vx*=0.8;
    if(f.t>=5&&f.t<=8)strike(f,o,52,5,6,13);
    if(f.t>=16)f.st='idle';
  }
  else if(f.st=='kick'){
    f.vx*=0.8;
    if(f.t>=9&&f.t<=12)strike(f,o,64,8,10,16);
    if(f.t>=24)f.st='idle';
  }
  else if(f.st=='shoot'){
    f.vx*=0.8;
    if(f.t==6){projs.push({x:f.x+f.f*30,y:f.y-62,vx:f.f*9,o:f,c:f.d.bc,r:9});f.cd=16;}
    if(f.t>=16)f.st='idle';
  }
  else if(f.st=='barrage'){
    f.vx*=0.8;
    if(f.t>=6&&f.t<=30&&f.t%4==2)projs.push({x:f.x+f.f*30,y:f.y-62+((f.t*7)%5-2)*5,vx:f.f*11,o:f,c:f.d.bc,r:6,dm:3});
    if(f.t>=38)f.st='idle';
  }
  else if(f.st=='beam'){
    f.vx=0;
    if(f.t>=31&&f.t<=52){
      var th=bth(f.t),bY=f.y-58,dx=(o.x-f.x)*f.f;
      if(dx>0&&o.y-100<bY+th&&o.y>bY-th)hurt(f,o,1.3,3,8,true);
    }
    if(f.t>=60)f.st='idle';
  }
  else if(f.st=='tp'){
    if(f.d.kind=='tele'){
      if(f.t==1){
        var dir=o.x>=f.x?1:-1;
        spark(f.x,f.y-55,'#9fe8ff',10);
        f.x=Math.max(30,Math.min(W-30,o.x+dir*58));
        f.f=-dir;f.inv=12;
        spark(f.x,f.y-55,'#9fe8ff',10);
        burst(f.x,f.y-55,14,'#9fe8ff');
      }
      f.vx=0;
      if(f.t>=14)f.st='idle';
    }else{
      if(f.t==1)f.vx=f.f*15;
      if(f.t<11)strike(f,o,58,7,10,16);else f.vx*=0.7;
      if(f.t>=16)f.st='idle';
    }
  }
  else if(f.st=='trans'){
    f.vx=0;f.inv=2;shake=Math.max(shake,2);
    if(f.t%4==0)spark(f.x+(Math.random()-.5)*30,f.y-10,'#ffe14a',2);
    if(f.t%3==0)rock(f.x+(Math.random()-.5)*70,GR);
    if(f.t==36){f.ssj=720;spark(f.x,f.y-55,'#ffe14a',22);ring(f.x,f.y-55,'#ffe14a');ring(f.x,f.y-30,'#fff');ring(f.x,GR+2,'#ffe14a',0.25);burst(f.x,f.y-55,26,'#ffe14a');shake=10;flash=0.7;cracks.push({x:f.x,l:120});}
    if(f.t>=42)f.st='idle';
  }
  else if(f.st=='hit'){
    f.vx*=0.88;
    if(f.t>=f.hs)f.st='idle';
  }
  f.vy+=G;
  if(f.st=='beam')f.vy=0;
  f.x+=f.vx;f.y+=f.vy;
  if(f.y>=GR){if(f.vy>6)dust(f.x,GR);f.y=GR;f.vy=0;}
  f.x=Math.max(30,Math.min(W-30,f.x));
  if(gr&&Math.abs(f.vx)>0.5)f.wk+=Math.abs(f.vx)*0.12;
  if(gr&&Math.abs(f.vx)>2&&frame%5==0)dust(f.x-f.f*8,GR);
  if(f.ssj>0&&frame%4==0)sparks.push({x:f.x+(Math.random()-.5)*40,y:f.y-10,vx:(Math.random()-.5)*.8,vy:-1.5-Math.random()*1.5,l:24,c:'#ffe14a'});
}

function sep(){
  var dx=p2.x-p1.x;
  if(Math.abs(dx)<28&&Math.abs(p1.y-p2.y)<60&&p1.st!='ko'&&p2.st!='ko'){
    var push=(28-Math.abs(dx))/2*(dx>=0?1:-1);
    p1.x-=push;p2.x+=push;
  }
}

function plIn(f){
  var I=f.in,S=src;
  I.l=Math.max(S.st.l,S.kb.l,S.gp.l);
  I.r=Math.max(S.st.r,S.kb.r,S.gp.r);
  I.u=(S.st.u||S.tb.u||S.kb.u||S.gp.u)?1:0;
  I.b=(S.st.b||S.tb.b||S.kb.b||S.gp.b)?1:0;
  ['p','k','s','m','t','x','z'].forEach(function(k){I[k]=press[k]>0?1:0;if(press[k]>0)press[k]--;});
}
var gpPrev={};
function pollGP(){
  var g=src.gp;g.l=0;g.r=0;g.u=0;g.b=0;
  if(!navigator.getGamepads)return;
  var ps=navigator.getGamepads(),p=null,i;
  for(i=0;i<ps.length;i++){if(ps[i]&&ps[i].connected){p=ps[i];break;}}
  if(!p)return;
  var ax=p.axes[0]||0,ay=p.axes[1]||0,B=p.buttons;
  function on(n){return !!(B[n]&&B[n].pressed);}
  if(Math.abs(ax)>0.25){var v=Math.min(1,(Math.abs(ax)-0.25)/0.6);if(ax<0)g.l=v;else g.r=v;}
  if(on(14))g.l=1;
  if(on(15))g.r=1;
  if(ay<-0.55||on(12)||on(6))g.u=1;
  if(ay>0.55||on(13)||on(4))g.b=1;
  var map={0:'p',1:'k',2:'s',3:'m',5:'t',7:'x'};
  for(var n in map){
    var d=on(+n);
    if(d&&!gpPrev[n]){
      if(mode=='fight')press[map[n]]=6;
      else if(n==0||n==1)start(selCh);
    }
    gpPrev[n]=d;
  }
}
function clr(f){for(var k in f.in)f.in[k]=0;}

function decide(f,o){
  var d=Math.abs(o.x-f.x),r=Math.random(),inc=false;
  f.mv=0;f.act='';
  if(aiLv==0&&r<0.35)return;
  projs.forEach(function(q){if(q.o===o&&(q.x-f.x)*q.vx<0&&Math.abs(q.x-f.x)<200)inc=true;});
  if(o.st=='beam'&&o.t>=12&&o.t<45){f.act=(f.ki>=20&&r<0.6)?'t':'u';return;}
  if(inc){if(r<0.5)f.bt=24;else f.act='u';return;}
  if(o.st=='hit'&&d<75&&r<0.7){f.act=r<0.35?'k':'p';return;}
  if(f.ssj==0&&f.ki>=60&&d>140&&r<0.4){f.act='x';return;}
  if(d>260){
    if(f.ki>=50&&r<0.35)f.act='m';
    else if(r<0.5&&f.ki>=8)f.act='s';
    else f.mv=1;
  }else if(d>110){
    if(r<0.3&&f.ki>=8)f.act='s';
    else if(r<0.45&&f.ki>=20)f.act='t';
    else if(r<0.55&&f.ki>=50)f.act='m';
    else if(r<0.66&&f.ki>=30)f.act='z';
    else f.mv=1;
  }else{
    if(r<0.35)f.act='p';
    else if(r<0.6)f.act='k';
    else if(r<0.72)f.bt=18;
    else if(r<0.82)f.mv=-1;
    else if(r<0.9)f.act='u';
    else if(f.ki>=20)f.act='t';
  }
}
function aiIn(f,o){
  var I=f.in;clr(f);
  if(f.st!='idle')return;
  if(--f.dt<=0){decide(f,o);f.dt=AIP[aiLv][0]+((Math.random()*AIP[aiLv][1])|0);}
  var dir=o.x>=f.x?1:-1;
  if(f.mv==1){if(dir>0)I.r=1;else I.l=1;}
  else if(f.mv==-1){if(dir>0)I.l=1;else I.r=1;}
  if(f.bt>0){f.bt--;I.b=1;}
  if(f.act){I[f.act]=1;f.act='';}
}

var bS=document.getElementById('bs'),bM=document.getElementById('bm'),bT=document.getElementById('bt'),bX=document.getElementById('bx'),bD=document.getElementById('bd');
function dimBtns(){
  if(!p1||mode=='menu')return;
  var me0=(net&&net.role=='guest')?p2:p1,k=me0.ki;
  bS.classList.toggle('dim',k<8);
  bM.classList.toggle('dim',k<50);
  bT.classList.toggle('dim',k<20);
  bX.classList.toggle('dim',k<60||me0.ssj>0);
  bD.classList.toggle('dim',k<30);
}

function step(){
  if(paused)return;
  frame++;
  sparks.forEach(function(s){s.x+=s.vx;s.y+=s.vy;s.vy+=(s.d==1?-0.02:0.15);s.l--;});
  sparks=sparks.filter(function(s){return s.l>0;});
  rings.forEach(function(r){r.r+=r.v;r.l--;});
  rings=rings.filter(function(r){return r.l>0;});
  bursts.forEach(function(b){b.l--;});
  bursts=bursts.filter(function(b){return b.l>0;});
  cracks.forEach(function(c){c.l--;});
  cracks=cracks.filter(function(c){return c.l>0;});
  if(flash>0)flash=Math.max(0,flash-0.06);
  var want=0,wg=0;
  if(p1){
    if(p1.st=='beam'||p2.st=='beam'||p1.st=='trans'||p2.st=='trans')want=1;
    else if(p1.ssj>0||p2.ssj>0)want=0.5;
    wg=(p1.ssj>0||p2.ssj>0||p1.st=='trans'||p2.st=='trans')?1:0;
  }
  fxI+=(want-fxI)*0.08;gold+=(wg-gold)*0.05;
  texts.forEach(function(t){t.y-=0.8;t.l--;});texts=texts.filter(function(t){return t.l>0;});
  if(mode=='menu')return;
  if(frame%6==0)dimBtns();
  if(net&&net.role=='guest'){guestStep();return;}
  if(freeze>0){freeze--;return;}
  if(fightT<50){fightT++;return;}
  if(koT>0){clr(p1);clr(p2);}else if(net){plIn(p1);remoteIn(p2);}else{plIn(p1);aiIn(p2,p1);}
  upd(p1,p2);upd(p2,p1);sep();
  for(var i=projs.length-1;i>=0;i--){
    var q=projs[i];q.x+=q.vx;
    if(frame%2==0)sparks.push({x:q.x,y:q.y+(Math.random()-.5)*8,vx:-q.vx*0.1,vy:(Math.random()-.5),l:10,c:q.c});
    var d=q.o===p1?p2:p1;
    if(d.st!='ko'&&d.inv<=0&&Math.abs(q.x-d.x)<22&&q.y>d.y-105&&q.y<d.y+5){
      hurt(q.o,d,q.dm||6,q.dm?3:5,q.dm?9:12,0,1);projs.splice(i,1);continue;
    }
    if(q.x<-20||q.x>W+20)projs.splice(i,1);
  }
  [p1,p2].forEach(function(f){
    var fast=f.st=='tp'||Math.abs(f.vx)>5||(f.st=='kick'&&f.t>=6&&f.t<=14)||(f.st=='punch'&&f.t>=3&&f.t<=10);
    f.tr.forEach(function(g){g.l--;});
    f.tr=f.tr.filter(function(g){return g.l>0;});
    if(f.comboT>0){f.comboT--;if(f.comboT==0)f.combo=0;}
    if(f.pop>0)f.pop--;
    f.hpd=Math.max(f.hp,f.hpd-0.35);
  });
  if(mode=='fight'&&koT==0){timeF++;if(timeF>=5940)endMatch();}
  if(mode=='fight'&&(p1.st=='ko'||p2.st=='ko')){koT++;if(koT>=100)endMatch();}
}

/* ---------- dibujo ---------- */
function dot(x,y,c,r){cx.fillStyle=c;cx.beginPath();cx.arc(x,y,r,0,7);cx.fill();}
function orb(x,y,r,c){
  var a0=cx.globalAlpha;
  cx.globalAlpha=a0*0.45;cx.fillStyle=c;cx.beginPath();cx.arc(x,y,r*1.8,0,7);cx.fill();
  cx.globalAlpha=a0;cx.beginPath();cx.arc(x,y,r,0,7);cx.fill();
  cx.fillStyle='#fff';cx.beginPath();cx.arc(x,y,r*0.55,0,7);cx.fill();
}
function txt(s,x,y,size,col,al){
  cx.font=size+'px Impact,Arial Black,sans-serif';cx.textAlign=al||'center';
  cx.lineWidth=5;cx.lineJoin='round';cx.strokeStyle='#1a0830';cx.strokeText(s,x,y);
  cx.fillStyle=col;cx.fillText(s,x,y);
}
function drawRings(){
  rings.forEach(function(r){
    cx.globalAlpha=Math.max(0,r.l/14);cx.strokeStyle=r.c;cx.lineWidth=3;cx.beginPath();
    if(r.sq)cx.ellipse(r.x,r.y,r.r*1.6,r.r*r.sq,0,0,7);else cx.arc(r.x,r.y,r.r,0,7);
    cx.stroke();
  });
  cx.globalAlpha=1;
}
function drawBursts(){
  bursts.forEach(function(b){
    var u=1-b.l/10,R=b.r*(1+u*1.8);
    cx.globalAlpha=b.l/10;cx.fillStyle=b.c;cx.beginPath();
    for(var i=0;i<12;i++){var an=b.rot+i*Math.PI/6,rr=(i%2?R*0.3:R);var X=b.x+Math.cos(an)*rr,Y=b.y+Math.sin(an)*rr;if(i)cx.lineTo(X,Y);else cx.moveTo(X,Y);}
    cx.closePath();cx.fill();
  });
  cx.globalAlpha=1;
}
function flames(c1,c2,n,h,w){
  n=Math.max(2,Math.ceil(n/2));
  cx.fillStyle=c1;
  for(var i=0;i<n;i++){
    var ph=frame*0.25+i*1.7,ax=(i-(n-1)/2)*(w/n)*2,hh=h*(0.6+0.4*Math.sin(ph))+((i*37)%11);
    cx.beginPath();cx.moveTo(ax-9,-2);
    cx.quadraticCurveTo(ax-6+Math.sin(ph)*5,-hh*0.5,ax+Math.sin(ph*1.3)*6,-hh);
    cx.quadraticCurveTo(ax+6+Math.sin(ph)*5,-hh*0.5,ax+9,-2);cx.fill();
  }
}
function crescent(x,y,r,a0,a1,th,c){
  var m=(a0+a1)/2;
  cx.fillStyle=c;cx.beginPath();
  cx.arc(x,y,r,a0,a1);
  cx.arc(x-Math.cos(m)*th,y-Math.sin(m)*th,r,a1,a0,true);
  cx.closePath();cx.fill();
}

var OL='#120818',SKIN='#f8e0cf';
function shade(c,a){
  var n=parseInt(c.slice(1),16),r=n>>16,g=(n>>8)&255,b=n&255;
  function m(v){return Math.max(0,Math.min(255,Math.round(a>0?v+(255-v)*a:v*(1+a))));}
  return 'rgb('+m(r)+','+m(g)+','+m(b)+')';
}
function ik(x1,y1,x2,y2,l,bend){
  var dx=x2-x1,dy=y2-y1,dd=Math.sqrt(dx*dx+dy*dy)||1;
  l=Math.max(l,dd*0.52);
  var h=Math.sqrt(Math.max(0,l*l-dd*dd/4));
  return [x1+dx/2+(-dy/dd)*h*bend,y1+dy/2+(dx/dd)*h*bend];
}
/* capsula cónica de color plano (estilo stick fighters): ancho w1 en el inicio y w2 en el final */
function tcap(x1,y1,x2,y2,w1,w2,c){
  var dx=x2-x1,dy=y2-y1,l=Math.sqrt(dx*dx+dy*dy)||1,nx=-dy/l,ny=dx/l,a=Math.atan2(ny,nx);
  cx.beginPath();
  cx.moveTo(x1+nx*w1/2,y1+ny*w1/2);
  cx.lineTo(x2+nx*w2/2,y2+ny*w2/2);
  cx.arc(x2,y2,w2/2,a,a-Math.PI,true);
  cx.lineTo(x1-nx*w1/2,y1-ny*w1/2);
  cx.arc(x1,y1,w1/2,a-Math.PI,a-2*Math.PI,true);
  cx.closePath();cx.fillStyle=c;cx.fill();
}
/* brazo: manga/antebrazo/muñequera/mano. P hombro, K codo, Q mano */
function armD(P,K,Q,d,dk){
  var V=d.style,C=d.col,A=d.acc;
  var up=V?C:A,lo=V?C:SKIN,gl=V?'#f4f6ff':A,hd=V?'#f4f6ff':SKIN;
  if(dk){up=shade(up,-0.3);lo=shade(lo,-0.25);gl=shade(gl,-0.25);hd=shade(hd,-0.25);}
  tcap(P[0],P[1],K[0],K[1],7.6,6.4,up);
  tcap(K[0],K[1],Q[0],Q[1],6.4,5.2,lo);
  var wx1=Q[0]+(K[0]-Q[0])*0.34,wy1=Q[1]+(K[1]-Q[1])*0.34;
  var wx2=Q[0]+(K[0]-Q[0])*0.06,wy2=Q[1]+(K[1]-Q[1])*0.06;
  tcap(wx1,wy1,wx2,wy2,6.8,6.4,gl);
  dot(Q[0],Q[1],hd,4.2);
}
/* pierna: pantalon largo, bota y pie. P cadera, K rodilla, Q tobillo, s = hacia donde mira el pie */
function legD(P,K,Q,d,dk,s){
  var V=d.style,C=d.col,boot=V?'#f4f6ff':d.acc;
  var cp=dk?shade(C,-0.3):C,cb=dk?shade(boot,-0.3):boot;
  tcap(P[0],P[1],K[0],K[1],11.5,10,cp);
  tcap(K[0],K[1],Q[0],Q[1],10,8.2,cp);
  var bx=Q[0]+(K[0]-Q[0])*0.3,by2=Q[1]+(K[1]-Q[1])*0.3;
  tcap(bx,by2,Q[0],Q[1],8.8,8.8,cb);
  tcap(Q[0],Q[1],Q[0]+8*s,Q[1]+3.6,7.6,5.6,cb);
  if(!V)tcap(bx,by2,bx,by2,9.6,9.6,dk?shade('#ffd93b',-0.3):'#ffd93b');
}

/* ---------- fondo: cueva morada con energia ---------- */
var ROCKS=[];for(var ri=0;ri<8;ri++)ROCKS.push({x:(ri*131%100)/100,y:(ri*47%45)/100,s:6+(ri%4)*4,p:ri*1.3});
var CRK=[[0.08,0.2,0.3],[0.3,0.5,0.7],[0.58,0.8,0.92]];
var bgC=null,glC=null,vgC=null,bgW=0,bgH=0,bgG=0;
function bgBuild(){
  var sv=cx,g,ox=W/2,oy=GR-90;
  bgW=W;bgH=H;bgG=GR;
  bgC=document.createElement('canvas');bgC.width=W;bgC.height=H;
  glC=document.createElement('canvas');glC.width=W;glC.height=Math.max(1,GR);
  vgC=document.createElement('canvas');vgC.width=W;vgC.height=H;
  cx=bgC.getContext('2d');
  g=cx.createLinearGradient(0,0,0,GR);
  g.addColorStop(0,'#0c051c');g.addColorStop(0.5,'#27103f');g.addColorStop(1,'#5a1a6a');
  cx.fillStyle=g;cx.fillRect(0,0,W,H);
  g=cx.createRadialGradient(ox,oy,10,ox,oy,W*0.6);
  g.addColorStop(0,'rgba(200,100,255,.4)');g.addColorStop(1,'rgba(120,40,200,0)');
  cx.fillStyle=g;cx.fillRect(0,0,W,GR);
  cx.fillStyle='#1d0b33';cx.beginPath();cx.moveTo(0,GR);
  [[0.06,70],[0.15,110],[0.26,45],[0.4,130],[0.54,60],[0.7,120],[0.84,55],[1,100]].forEach(function(p){cx.lineTo(W*p[0],GR-p[1]);});
  cx.lineTo(W,GR);cx.fill();
  cx.fillStyle='#120622';cx.beginPath();cx.moveTo(0,GR);
  [[0.04,40],[0.12,70],[0.2,30],[0.33,85],[0.46,28],[0.62,70],[0.76,26],[0.9,78],[1,40]].forEach(function(p){cx.lineTo(W*p[0],GR-p[1]);});
  cx.lineTo(W,GR);cx.fill();
  cx.fillStyle='#1a0a2c';cx.strokeStyle='rgba(190,110,255,.35)';cx.lineWidth=1.5;
  ROCKS.forEach(function(r){
    var x=r.x*W,y=r.y*GR+20,s=r.s;
    cx.beginPath();cx.moveTo(x-s,y);cx.lineTo(x-s*0.4,y-s*0.7);cx.lineTo(x+s*0.6,y-s*0.5);cx.lineTo(x+s,y+s*0.1);cx.lineTo(x+s*0.2,y+s*0.8);cx.lineTo(x-s*0.7,y+s*0.5);cx.closePath();cx.fill();cx.stroke();
  });
  g=cx.createLinearGradient(0,GR-50,0,GR);g.addColorStop(0,'rgba(160,70,210,0)');g.addColorStop(1,'rgba(160,70,210,.35)');
  cx.fillStyle=g;cx.fillRect(0,GR-50,W,50);
  g=cx.createLinearGradient(0,GR,0,H);g.addColorStop(0,'#241032');g.addColorStop(1,'#0a0412');
  cx.fillStyle=g;cx.fillRect(0,GR,W,H-GR);
  cx.fillStyle='#b060e0';cx.fillRect(0,GR,W,2);
  cx.fillStyle='rgba(200,120,255,.25)';cx.fillRect(0,GR+2,W,5);
  cx.strokeStyle='rgba(170,90,230,.4)';cx.lineWidth=1.6;
  CRK.forEach(function(c){
    var x=W*c[0];cx.beginPath();cx.moveTo(x,GR+4);cx.lineTo(x+10,GR+16);cx.lineTo(x+2,GR+26);cx.lineTo(x+14,GR+40);cx.stroke();
  });
  cx=glC.getContext('2d');
  g=cx.createRadialGradient(ox,oy,10,ox,oy,W*0.6);
  g.addColorStop(0,'rgba(220,130,255,.45)');g.addColorStop(1,'rgba(120,40,200,0)');
  cx.fillStyle=g;cx.fillRect(0,0,W,GR);
  cx=vgC.getContext('2d');
  g=cx.createRadialGradient(W/2,H/2,H*0.35,W/2,H/2,W*0.72);
  g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(6,0,18,.55)');
  cx.fillStyle=g;cx.fillRect(0,0,W,H);
  cx=sv;
}
function bg(){
  if(!bgC||bgW!==W||bgH!==H||bgG!==GR)bgBuild();
  cx.drawImage(bgC,0,0);
  if(fxI>0.03){cx.globalAlpha=Math.min(1,fxI);cx.drawImage(glC,0,0);cx.globalAlpha=1;}
  cracks.forEach(function(c){
    cx.strokeStyle='rgba(255,170,255,'+Math.min(1,c.l/60)+')';cx.lineWidth=2;
    for(var sd=-1;sd<=1;sd+=2){
      cx.beginPath();cx.moveTo(c.x,GR+3);
      for(var k=1;k<=5;k++)cx.lineTo(c.x+sd*k*(11+(k%2)*4),GR+3+((k*7)%9)+k*3);
      cx.stroke();
    }
  });
  if(gold>0.01){cx.fillStyle='rgba(255,180,40,'+(gold*0.12).toFixed(3)+')';cx.fillRect(0,0,W,H);}
}

/* ---------- personajes: muñeco largo y delgado, colores planos, cabeza lisa SIN cara, pelo grande en picos ---------- */
/* Puntos del pelo (x, y) respecto al centro de la cabeza, mirando a la derecha. 3er valor 1 = punta */
var HAIR2=[
  [[-15,6],[-31,-3,1],[-18,-9],[-31,-24,1],[-13,-20],[-19,-43,1],[-5,-27],[0,-52,1],[7,-28],[18,-46,1],[15,-20],[31,-30,1],[17,-6],[16,3],[9,-4],[1,-9],[-6,-4],[-11,-9]],
  [[-15,6],[-25,-10,1],[-15,-13],[-20,-37,1],[-8,-26],[-5,-60,1],[3,-31],[10,-54,1],[13,-24],[23,-36,1],[16,-8],[15,3],[8,-10],[2,-3],[-4,-10],[-10,-5]]
];
function hairFill(ss,hy,k){return ss?curForm.hair:'#171a30';}
function drawHead(d,ss,hx,hy,s){
  var P=HAIR2[d.style],k=(ss?1.1:1)*0.8;
  cx.lineJoin='round';cx.lineCap='round';
  // oreja
  dot((hx-10)*s,hy+2,shade(SKIN,-0.12),2.6);
  // cabeza lisa
  cx.beginPath();cx.arc(hx*s,hy,11,0,7);cx.fillStyle=SKIN;cx.fill();cx.strokeStyle=shade(SKIN,-0.22);cx.lineWidth=1.2;cx.stroke();
  function path(){
    cx.beginPath();
    P.forEach(function(p,i){var X=(hx+p[0]*k)*s,Y=hy+p[1]*k;if(i)cx.lineTo(X,Y);else cx.moveTo(X,Y);});
    cx.closePath();
  }
  path();cx.fillStyle=hairFill(ss,hy,k);cx.fill();
  path();cx.strokeStyle=ss?curForm.edge:'#06060f';cx.lineWidth=1.4;cx.stroke();
  cx.strokeStyle=ss?curForm.hl:'#8e98d8';cx.lineWidth=1.5;
  P.forEach(function(p){
    if(!p[2]||p[1]>-22)return;
    var X0=(hx+p[0]*0.3*k)*s,Y0=hy+p[1]*0.2*k,X1=(hx+p[0]*0.85*k)*s,Y1=hy+p[1]*0.88*k,QX=(hx+p[0]*0.5*k)*s,QY=hy+p[1]*0.5*k;
    cx.beginPath();cx.moveTo(X0,Y0);cx.quadraticCurveTo(QX,QY,X1,Y1);cx.stroke();
  });
}

function drawF(f,ga){
  var gh=ga!==undefined;
  var d=f.d,s=f.f,st=f.st,t=f.t,ssj=f.ssj>0||st=='trans',V=d.style;
  curForm=FORMS[f.fm||0];
  cx.save();
  if(gh)cx.globalAlpha=ga;
  if(!gh){
    var sh=Math.max(0.4,1-(GR-f.y)/200);
    cx.fillStyle='rgba(0,0,0,.45)';cx.beginPath();cx.ellipse(f.x,GR+4,28*sh,6.5*sh,0,0,7);cx.fill();
    if(ssj){cx.fillStyle='rgba('+curForm.aura+',.3)';cx.beginPath();cx.ellipse(f.x,GR+3,52,11,0,0,7);cx.fill();}
  }
  cx.translate(f.x,f.y);
  if(!gh){
    if(st=='trans'){
      cx.globalAlpha=0.35;cx.fillStyle='#fff3a0';cx.fillRect(-18-t*0.3,-420,36+t*0.6,420);cx.globalAlpha=1;
      cx.strokeStyle='rgba(255,225,70,'+Math.max(0,1-t/42)+')';cx.lineWidth=4;cx.beginPath();cx.ellipse(0,0,t*2.2,t*0.5,0,0,7);cx.stroke();
    }
    if(ssj){
      var fl=(frame%6<3)?1:0.88;
      cx.fillStyle='rgba('+curForm.aura+',.22)';cx.beginPath();cx.ellipse(0,-55,60*fl,100*fl,0,0,7);cx.fill();
      flames(curForm.fl1,'',9,88,40);
      if(frame%3==0){
        cx.strokeStyle='#bff4ff';cx.lineWidth=2;
        for(var j=0;j<2;j++){var bx=(Math.random()-.5)*60,by2=-15-Math.random()*90;
          cx.beginPath();cx.moveTo(bx,by2);cx.lineTo(bx+(Math.random()-.5)*22,by2-10);cx.lineTo(bx+(Math.random()-.5)*22,by2-22);cx.stroke();}
      }
    }else if(st=='beam'||st=='shoot'||st=='tp'||st=='barrage'){
      flames(d.bc+'cc',d.bc+'00',6,56,28);
    }
  }
  if(!gh&&f.hp<=25&&f.hp>0&&!ssj){cx.fillStyle='rgba(255,60,40,'+(0.1+0.06*Math.sin(frame*0.3)).toFixed(3)+')';cx.beginPath();cx.ellipse(0,-55,46,86,0,0,7);cx.fill();}
  if(st=='ko')cx.rotate(-s*1.45);
  if(!gh&&st=='tp'&&d.kind=='rush'){
    cx.strokeStyle='rgba(255,255,255,.55)';cx.lineWidth=3;
    for(var i=0;i<6;i++){cx.beginPath();cx.moveTo(-s*(20+i*10),-10-i*15);cx.lineTo(-s*(80+i*22),-10-i*15);cx.stroke();}
    cx.globalAlpha=0.25;cx.fillStyle=d.bc;cx.fillRect(s>0?-90:20,-100,70,100);cx.globalAlpha=1;
  }
  if(!gh&&st=='tp'&&d.kind=='tele'&&t<8){cx.globalAlpha=0.5*(1-t/8);cx.fillStyle='#bff4ff';cx.fillRect(-6,-110,12,110);cx.globalAlpha=1;}
  // ---- pose ----
  var fh=[16,-54],bh=[7,-50],ff=[13,0],bf=[-12,0],lean=0,by=0;
  var air=f.y<GR-2;
  if(st=='idle'){
    if(air){ff=[16,-14];bf=[-10,-24];fh=[18,-62];bh=[-10,-56];}
    else if(f.blk){fh=[17,-86];bh=[11,-74];lean=-2;}
    else if(Math.abs(f.vx)>0.5){
      var w=Math.sin(f.wk),c=Math.cos(f.wk);
      ff=[15*w,-7*Math.max(0,c)];bf=[-15*w,-7*Math.max(0,-c)];fh=[14-w*7,-52];bh=[4+w*7,-50];
    }else{by=Math.sin(frame*0.14)*1.5;fh=[16,-54+by];bh=[7,-50+by];}
  }
  else if(st=='punch'){bh=[-4,-60];fh=t<5?[4,-62]:(t<11?[46,-72]:[18,-60]);lean=t>=5&&t<11?4:0;}
  else if(st=='kick'){fh=[10,-64];bh=[-8,-60];ff=t<8?[10,-30]:(t<14?[54,-62]:[20,-20]);lean=t>=8&&t<14?-4:0;}
  else if(st=='shoot'||st=='barrage'){fh=t<6?[18,-62]:[40,-66];bh=t<6?[14,-66]:[34,-60];}
  else if(st=='beam'){
    if(t<30){fh=[-6,-62];bh=[-14,-66];lean=-3;}
    else{fh=[38,-62];bh=[32,-58];lean=3;}
  }
  else if(st=='tp'){
    if(d.kind=='tele'){fh=[8,-100];bh=[-8,-50];}
    else{fh=[40,-60];bh=[30,-52];ff=[26,-6];bf=[-22,0];lean=8;}
  }
  else if(st=='trans'){var q=(frame%2)*3-1.5;fh=[18+q,-40];bh=[-18-q,-40];ff=[16,0];bf=[-16,0];}
  else if(st=='hit'){fh=[10,-86];bh=[-14,-80];lean=-8;ff=[16,0];bf=[-8,0];}
  else if(st=='ko'){fh=[-20,-72];bh=[-6,-40];ff=[14,0];bf=[-6,0];}
  var sx=lean*0.5,sy=-76+by,hx=lean,hy=-91+by,C=d.col,A=d.acc,HP=-46;
  var SHx=sx*s,SHy=sy;
  var bhP=[bh[0]*s,bh[1]],fhP=[fh[0]*s,fh[1]];
  var bfP=[bf[0]*s,bf[1]-5],ffP=[ff[0]*s,ff[1]-5];
  function arm(P,Q,dk){armD(P,ik(P[0],P[1],Q[0],Q[1],15,s),Q,d,dk);}
  function leg(P,Q,dk){legD(P,ik(P[0],P[1],Q[0],Q[1],21,-s),Q,d,dk,s);}
  cx.lineCap='round';cx.lineJoin='round';
  // atras
  leg([-2*s,HP],bfP,true);
  arm([SHx,SHy+3],bhP,true);
  // torso: hombros anchos, cintura fina
  tcap(0,HP,SHx,SHy+1,9,15.5,C);
  tcap(-3.4*s,HP-2,SHx-4.6*s,SHy+3,2.4,3,shade(C,0.2));
  if(V){
    var ax=SHx*0.47;
    tcap(SHx,SHy+1,ax,-60,14,11,'#f4f6ff');
    tcap(ax-5.2,-60,ax+5.2,-60,2.6,2.6,'#ffd24a');
    tcap(-4.6,HP-1,4.6,HP-1,6.4,6.4,'#f4f6ff');
  }else{
    cx.beginPath();cx.moveTo(SHx-4.8,SHy-1);cx.lineTo(SHx+4.8,SHy-1);cx.lineTo(SHx,SHy+10);cx.closePath();cx.fillStyle=A;cx.fill();
    tcap(-5.4,HP-2.5,5.4,HP-2.5,5.8,5.8,A);
    tcap(3*s,HP-2,5.5*s,HP+9,2.6,2.1,A);
  }
  // cuello
  tcap(SHx,SHy,hx*s,hy+10,6.2,5,SKIN);
  // frente
  leg([2*s,HP],ffP,false);
  arm([SHx,SHy+3],fhP,false);
  if(V){cx.beginPath();cx.ellipse(SHx,SHy+1.5,6.6,5.2,0,0,7);cx.fillStyle='#ffd24a';cx.fill();cx.strokeStyle=shade('#ffd24a',-0.3);cx.lineWidth=1.2;cx.stroke();}
  // cabeza y pelo (sin cara)
  drawHead(d,ssj,hx,hy,s);
  if(st=='hit'&&t<3&&!gh)orb(0,-60,22,'#fff');
  if(!gh){
    if(st=='punch'&&t>=4&&t<13){
      var u=(t-4)/9;cx.save();cx.scale(s,1);cx.globalAlpha=1-u;
      crescent(12+u*10,-64,34+u*14,-1.0,1.0,13*(1-u*0.5),d.bc);
      crescent(12+u*10,-64,32+u*14,-0.9,0.9,5,'#ffffff');
      cx.restore();
    }
    if(st=='kick'&&t>=8&&t<17){
      var u2=(t-8)/9;cx.save();cx.scale(s,1);cx.globalAlpha=1-u2;
      crescent(6,-30,48+u2*14,-1.5,0.15,15*(1-u2*0.4),d.bc);
      crescent(6,-30,46+u2*14,-1.4,0.05,5,'#ffffff');
      cx.restore();
    }
    if(st=='beam'){
      if(t<30){
        var rr=4+t*0.55,ox=-14*s,oy=-64;
        orb(ox,oy,rr,d.bc);
        for(var i2=0;i2<6;i2++){var an=frame*0.35+i2*1.05,ds=(30-t)*1.4+rr+8;dot(ox+Math.cos(an)*ds,oy+Math.sin(an)*ds,'#fff',1.8);}
        cx.strokeStyle=d.bc;cx.lineWidth=2;cx.beginPath();cx.arc(ox,oy,rr*2.2+Math.sin(frame*0.5)*2,0,7);cx.stroke();
      }else if(t<=58){
        var th=bth(t)*(0.92+0.08*Math.sin(frame*1.3)),xa=22*s,xb=s>0?(W-f.x+30):(-f.x-30);
        var x0=Math.min(xa,xb),ww=Math.abs(xb-xa);
        cx.fillStyle=d.bc;cx.globalAlpha=0.3;cx.fillRect(x0,-58-th*1.7,ww,th*3.4);
        cx.globalAlpha=0.6;cx.fillRect(x0,-58-th,ww,th*2);
        cx.globalAlpha=1;
        cx.fillStyle='#fff';cx.fillRect(x0,-58-th*0.5,ww,th);
        cx.strokeStyle='rgba(255,255,255,.85)';cx.lineWidth=2;
        for(var q2=0;q2<1;q2++){cx.beginPath();for(var xx=0;xx<=ww;xx+=16){var yy=-58+Math.sin(xx*0.06-frame*0.8+q2*3.1)*th*0.75,X=xa+s*xx;if(xx)cx.lineTo(X,yy);else cx.moveTo(X,yy);}cx.stroke();}
        cx.fillStyle='rgba(255,255,255,.9)';
        for(var i3=0;i3<6;i3++){var px=xa+s*((frame*25+i3*83)%ww),py=-58+Math.sin(i3*5.3)*th*0.8;cx.fillRect(px-8,py,16,2);}
        orb(34*s,-58,Math.max(6,th*0.9),d.bc);
        cx.strokeStyle='#fff';cx.lineWidth=2;cx.beginPath();cx.arc(34*s,-58,th*1.1+4,0,7);cx.stroke();
        if(t<46)txt(V==0?'¡KAMEHAMEHA!':'¡GALICK GUN!',0,-138,20,d.bc);
      }
    }
  }
  cx.restore();
}

/* ---------- HUD ---------- */
function sbar(x,y,w,h,v,c,rev,trail){
  var sk=8;
  function sp(){
    cx.beginPath();
    if(!rev){cx.moveTo(x+sk,y);cx.lineTo(x+w+sk,y);cx.lineTo(x+w,y+h);cx.lineTo(x,y+h);}
    else{cx.moveTo(x,y);cx.lineTo(x+w,y);cx.lineTo(x+w+sk,y+h);cx.lineTo(x+sk,y+h);}
    cx.closePath();
  }
  cx.save();sp();cx.fillStyle='rgba(6,2,16,.85)';cx.fill();cx.clip();
  function seg2(vv,col){var fw=(w+sk)*Math.max(0,Math.min(1,vv));cx.fillStyle=col;cx.fillRect(rev?x+w+sk-fw:x,y,fw,h);}
  if(trail!==undefined)seg2(trail,'#ff8a3a');
  seg2(v,c);
  cx.fillStyle='rgba(255,255,255,.3)';cx.fillRect(x,y,w+sk,Math.max(1,h*0.35));
  cx.restore();
  sp();cx.strokeStyle='#000';cx.lineWidth=2;cx.stroke();
  sp();cx.strokeStyle='rgba(255,255,255,.4)';cx.lineWidth=1;cx.stroke();
}
function hpc(v){return v>0.5?'#5be36a':(v>0.25?'#ffd93b':'#ff4a3a');}
function portrait(x,y,sz,f,rev){
  cx.fillStyle='#000';cx.fillRect(x-3,y-3,sz+6,sz+6);
  var g=cx.createLinearGradient(x,y,x,y+sz);g.addColorStop(0,'#6a2a8a');g.addColorStop(1,'#2a1240');
  cx.fillStyle=g;cx.fillRect(x,y,sz,sz);
  cx.save();cx.beginPath();cx.rect(x,y,sz,sz);cx.clip();
  var kk=sz/66;
  cx.translate(x+sz/2,y+sz*0.7);cx.scale(rev?-kk:kk,kk);
  var ss=f.ssj>0;
  curForm=FORMS[f.fm||0];
  drawHead(f.d,ss,0,0,1);
  cx.restore();
  cx.strokeStyle=ss?'#ffd93b':'#caa04a';cx.lineWidth=2;cx.strokeRect(x,y,sz,sz);
}
function comboFx(f,x,y){
  if(f.combo<2||f.comboT<=0)return;
  var sc=1+Math.max(0,f.pop)*0.05,a=Math.min(1,f.comboT/20);
  cx.save();cx.globalAlpha=a;cx.translate(x,y);cx.rotate(-0.12);cx.scale(sc,sc);
  cx.fillStyle='#c4161c';cx.strokeStyle='#ffd93b';cx.lineWidth=2;cx.beginPath();
  for(var i=0;i<20;i++){var r=(i%2?24:38),an=i*Math.PI/10,X=Math.cos(an)*r*1.5,Y=Math.sin(an)*r;if(i)cx.lineTo(X,Y);else cx.moveTo(X,Y);}
  cx.closePath();cx.fill();cx.stroke();
  txt(f.combo+' Hits!',0,9,24,'#ffe14a');
  cx.restore();
}
function hud(){
  var bw=Math.min(W/2-80,280),sz=44;
  portrait(12,10,sz,p1,false);
  portrait(W-12-sz,10,sz,p2,true);
  sbar(64,12,bw,16,p1.hp/100,hpc(p1.hp/100),false,p1.hpd/100);
  sbar(64,32,bw*0.75,8,p1.ki/100,p1.ssj>0?'#ffd93b':'#4fc3ff',false);
  sbar(W-64-bw-8,12,bw,16,p2.hp/100,hpc(p2.hp/100),true,p2.hpd/100);
  sbar(W-64-bw*0.75-8,32,bw*0.75,8,p2.ki/100,p2.ssj>0?'#ffd93b':'#4fc3ff',true);
  txt((p1.label||p1.d.name)+(p1.ssj>0?' SSJ':''),66,58,14,'#fff','left');
  txt((p2.label||p2.d.name)+(p2.ssj>0?' SSJ':''),W-66,58,14,'#fff','right');
  var tm=Math.max(0,99-Math.floor(timeF/60));
  cx.fillStyle='#120a24';cx.strokeStyle='#caa04a';cx.lineWidth=3;cx.beginPath();cx.arc(W/2,28,22,0,7);cx.fill();cx.stroke();
  txt(''+tm,W/2,37,24,tm<=10?'#ff6a5a':'#fff');
  comboFx(p1,76,118);
  comboFx(p2,W-76,118);
}

function render(){
  cx.save();
  if(shake>0.3){cx.translate((Math.random()-0.5)*shake*2,(Math.random()-0.5)*shake*2);shake*=0.85;}else shake=0;
  bg();
  if(lobbyOn()){drawPreview();}
  else if(p1){
    drawF(p1);drawF(p2);
  }
  projs.forEach(function(q){orb(q.x,q.y,q.r+Math.sin(frame*0.6)*1.5,q.c);});
  drawRings();
  drawBursts();
  sparks.forEach(function(s){
    var a=Math.min(1,s.l/12);
    if(s.d==1){cx.globalAlpha=a*0.45;cx.fillStyle=s.c;cx.beginPath();cx.arc(s.x,s.y,3,0,7);cx.fill();}
    else if(s.d==2){cx.globalAlpha=Math.min(1,s.l/20);cx.fillStyle=s.c;cx.fillRect(s.x,s.y,5,5);}
    else{cx.globalAlpha=a;cx.strokeStyle=s.c;cx.lineWidth=2.5;cx.beginPath();cx.moveTo(s.x,s.y);cx.lineTo(s.x-s.vx*2.4,s.y-s.vy*2.4);cx.stroke();}
  });
  cx.globalAlpha=1;
  cx.restore();
  if(vgC)cx.drawImage(vgC,0,0);
  if(flash>0){cx.globalAlpha=Math.min(1,flash);cx.fillStyle='#fff';cx.fillRect(0,0,W,H);cx.globalAlpha=1;}
  if(p1&&mode!='menu'&&!lobbyOn()){
    hud();
    drawTexts();
    if(fightT<50)txt('¡PELEA!',W/2,H*0.35,54+Math.sin(fightT*0.3)*4,'#ffd93b');
    if(koT>0)txt('¡K.O.!',W/2,H*0.35,66,'#ff4a3a');
  }
}

var last=0,acc=0;
function loop(ts){
  var dt=Math.min(100,ts-last);last=ts;acc+=dt;
  pollGP();
  var lo0=lobbyOn();if(lo0!==lobbyLast){lobbyLast=lo0;fit();}
  var ns=0;
  while(acc>=16.67){acc-=16.67;step();ns++;if(net&&net.role=='host'&&!net.over&&frame%2==0)sendState();}
  if(ns||needR){needR=0;render();}
  requestAnimationFrame(loop);
}

/* ---------- controles ---------- */
function vib(n){try{if(navigator.vibrate)navigator.vibrate(n);}catch(e){}}
document.querySelectorAll('#pad [data-k]').forEach(function(b){
  var k=b.dataset.k;
  b.addEventListener('pointerdown',function(e){
    e.preventDefault();try{b.setPointerCapture(e.pointerId);}catch(x){}
    b.classList.add('on');press[k]=6;vib(10);
  });
  ['pointerup','pointercancel'].forEach(function(n){
    b.addEventListener(n,function(){b.classList.remove('on');});
  });
  b.addEventListener('contextmenu',function(e){e.preventDefault();});
});
(function(){
  var b=document.getElementById('bs'),hu=document.getElementById('bm'),hl=document.getElementById('bt'),hr=document.getElementById('bx'),hd=document.getElementById('bd');
  var pid=null,x0=0,y0=0,dir='';
  function setDir(d){
    if(d===dir)return;dir=d;
    hu.classList.toggle('hot',d=='u');hl.classList.toggle('hot',d=='l');hr.classList.toggle('hot',d=='r');hd.classList.toggle('hot',d=='d');
    if(d)vib(6);
  }
  b.addEventListener('pointerdown',function(e){
    if(pid!==null)return;e.preventDefault();pid=e.pointerId;
    try{b.setPointerCapture(pid);}catch(x){}
    b.classList.add('on');x0=e.clientX;y0=e.clientY;setDir('');vib(8);
  });
  b.addEventListener('pointermove',function(e){
    if(e.pointerId!==pid)return;
    var dx=e.clientX-x0,dy=e.clientY-y0;
    if(Math.sqrt(dx*dx+dy*dy)<22){setDir('');return;}
    if(dy<0&&-dy>Math.abs(dx)*0.8)setDir('u');
    else if(dy>0&&dy>Math.abs(dx)*0.8)setDir('d');
    else if(Math.abs(dx)>Math.abs(dy)*0.8)setDir(dx<0?'l':'r');
    else setDir('');
  });
  function fin(e,ok){
    if(e.pointerId!==pid)return;
    pid=null;b.classList.remove('on');
    var d=dir;setDir('');
    if(ok)press[d=='u'?'m':(d=='l'?'t':(d=='r'?'x':(d=='d'?'z':'s')))]=6;
  }
  b.addEventListener('pointerup',function(e){fin(e,true);});
  b.addEventListener('pointercancel',function(e){fin(e,false);});
  b.addEventListener('contextmenu',function(e){e.preventDefault();});
})();
(function(){
  var zl=document.getElementById('zl'),stk=document.getElementById('stk'),kn=document.getElementById('knob'),sd=document.getElementById('sd');
  var pid=null,sx=0,sy=0,R=58,tx=0,ty=0,tD=0,mvd=0;
  function put(x,y){stk.style.left=(x-R)+'px';stk.style.top=(y-R)+'px';sx=x;sy=y;}
  function dock(){
    if(pid!==null)return;
    var r=sd.getBoundingClientRect();
    R=r.width/2||58;
    stk.style.width=(R*2)+'px';stk.style.height=(R*2)+'px';
    put(r.left+R,r.top+R);
  }
  function jump(){src.tb.u=1;vib(8);setTimeout(function(){src.tb.u=0;},110);}
  function rst(){
    pid=null;stk.classList.remove('act');stk.classList.add('ghost');kn.style.transform='';
    var s=src.st;s.l=0;s.r=0;s.u=0;s.b=0;dock();
  }
  function mv(e){
    var dx=e.clientX-tx,dy=e.clientY-ty;
    var m=Math.sqrt(dx*dx+dy*dy),mx=R*0.6,nx=dx,ny=dy;
    if(m>mx){nx=dx/m*mx;ny=dy/m*mx;}
    kn.style.transform='translate('+nx+'px,'+ny+'px)';
    var ux=dx/R,uy=dy/R,s=src.st;
    s.l=0;s.r=0;
    if(Math.abs(ux)>0.15){var v=Math.min(1,(Math.abs(ux)-0.15)/0.35);if(ux<0)s.l=v;else s.r=v;}
    s.u=(uy<-0.3&&-uy>Math.abs(ux)*0.55)?1:0;
    s.b=(uy>0.3&&uy>Math.abs(ux)*0.55)?1:0;
  }
  zl.addEventListener('pointerdown',function(e){
    if(pid!==null)return;e.preventDefault();pid=e.pointerId;
    try{zl.setPointerCapture(pid);}catch(x){}
    tx=e.clientX;ty=e.clientY;tD=Date.now();mvd=0;
    var x=Math.max(R*0.8,Math.min(innerWidth*0.5,tx)),y=Math.max(R*0.8,Math.min(innerHeight-R*0.8,ty));
    put(x,y);stk.classList.remove('ghost');stk.classList.add('act');mv(e);
  });
  zl.addEventListener('pointermove',function(e){
    if(e.pointerId!==pid)return;
    mvd=Math.max(mvd,Math.sqrt((e.clientX-tx)*(e.clientX-tx)+(e.clientY-ty)*(e.clientY-ty)));
    mv(e);
  });
  zl.addEventListener('pointerup',function(e){
    if(e.pointerId!==pid)return;
    var tap=(Date.now()-tD<220&&mvd<14);
    rst();if(tap)jump();
  });
  zl.addEventListener('pointercancel',function(e){if(e.pointerId===pid)rst();});
  zl.addEventListener('contextmenu',function(e){e.preventDefault();});
  window.rstStick=rst;window.dockStick=dock;
  setInterval(dock,400);dock();
})();
var KM={ArrowLeft:'l',a:'l',ArrowRight:'r',d:'r',ArrowUp:'u',w:'u',ArrowDown:'b',s:'b',j:'p',k:'k',l:'s',u:'m',i:'t',o:'x',h:'z'};
addEventListener('keydown',function(e){
  if(e.target&&e.target.tagName=='INPUT')return;var k=KM[e.key];if(!k)return;e.preventDefault();
  if('lrub'.indexOf(k)>=0)src.kb[k]=1;else if(!e.repeat)press[k]=6;
});
addEventListener('keyup',function(e){var k=KM[e.key];if(k&&'lrub'.indexOf(k)>=0)src.kb[k]=0;});
addEventListener('blur',function(){
  window.rstStick();
  for(var g in src.kb)src.kb[g]=0;
  src.tb.u=0;src.tb.b=0;
});

/* ---------- pantalla completa + modo horizontal automatico ---------- */
var fsbs=document.querySelectorAll('.fsb'),de=document.documentElement,noAuto=false;
function isFS(){return document.fullscreenElement||document.webkitFullscreenElement;}
function lockLand(){try{if(screen.orientation&&screen.orientation.lock)screen.orientation.lock('landscape').catch(function(){});}catch(e){}}
function goLand(){
  var rq=de.requestFullscreen||de.webkitRequestFullscreen;
  if(rq&&!isFS()){
    var pr;try{pr=rq.call(de);}catch(e){}
    if(pr&&pr.then)pr.then(lockLand).catch(function(){});else lockLand();
  }else lockLand();
}
function toggleFS(){
  if(!isFS()){
    noAuto=false;
    var rq=de.requestFullscreen||de.webkitRequestFullscreen;
    if(!rq){toast('Gira el teléfono en horizontal para jugar');return;}
    goLand();
  }else{
    noAuto=true;
    var ex=document.exitFullscreen||document.webkitExitFullscreen;
    if(ex)ex.call(document);
    try{screen.orientation.unlock();}catch(e){}
  }
}
fsbs.forEach(function(b){b.addEventListener('click',toggleFS);});
if(coarse){
  ['pointerup','touchend','click'].forEach(function(n){
    document.addEventListener(n,function(){if(!noAuto&&!isFS())goLand();},true);
  });
  lockLand();
}
['fullscreenchange','webkitfullscreenchange'].forEach(function(n){
  document.addEventListener(n,function(){setTimeout(fit,150);setTimeout(fit,500);});
});

addEventListener('resize',fit);
addEventListener('orientationchange',function(){setTimeout(fit,200);setTimeout(fit,600);});
document.addEventListener('contextmenu',function(e){e.preventDefault();});

/* ---------- cuenta, monedas, amigos y duelos en linea ---------- */
var ME=null,ws=null,net=null,pendLogin=null,kicked=false,duelCh='goku',inv=null;
var ST=['idle','punch','kick','shoot','beam','tp','trans','hit','ko','barrage'];
function $(i){return document.getElementById(i);}
function loadLocal(){try{return JSON.parse(localStorage.getItem('dsf_acc'));}catch(e){return null;}}
function saveLocal(){
  if(!ME)return;
  try{localStorage.setItem('dsf_acc',JSON.stringify({name:ME.name,id:ME.id,token:ME.token,coins:ME.coins,friends:ME.friends.map(function(f){return f.id;})}));}catch(e){}
}
function send(o){if(ws&&ws.readyState===1)ws.send(JSON.stringify(o));}
function toast(m){var t=$('toast');t.textContent=m;t.style.display='block';clearTimeout(toast.h);toast.h=setTimeout(function(){t.style.display='none';},3500);}
function refreshMe(){if(!ME)return;$('av').textContent=ME.name.charAt(0).toUpperCase();$('mn').textContent=ME.name;$('mid').textContent=ME.id;$('mc').textContent=ME.coins;$('myid2').textContent=ME.id;}
function showGain(g,c){$('sub').textContent+=(g>0?' +'+g+' monedas.':'')+' Tienes '+c+' monedas.';}

function doLogin(s){
  var fr=(s.friends||[]).map(function(f){return typeof f=='string'?f:f.id;});
  send({t:'login',name:s.name,token:s.token||'',id:s.id||'',coins:s.coins,friends:fr});
}
function connect(){
  var u=(location.protocol=='https:'?'wss://':'ws://')+location.host;
  var me;
  try{me=ws=new WebSocket(u);}catch(e){setTimeout(connect,2500);return;}
  me.onopen=function(){
    var s=pendLogin||ME||loadLocal();
    if(s)doLogin(s);else $('lmsg').textContent='';
  };
  me.onmessage=function(e){var d;try{d=JSON.parse(e.data);}catch(x){return;}onNet(d);};
  me.onclose=function(){
    if(ws===me)ws=null;
    if(net&&!net.over&&mode=='fight')netLost();
    if(!kicked)setTimeout(connect,2000);
  };
  me.onerror=function(){};
}
function onNet(d){
  switch(d.t){
  case 'me':
    pendLogin=null;
    ME={name:d.name,id:d.id,token:d.token,coins:d.coins,friends:d.friends||[]};
    if(d.own){d.own.forEach(function(i){own[i]=1;});saveOwn();}
    saveLocal();refreshMe();renderFriends();
    $('lg').style.display='none';$('lmsg').textContent='';
    break;
  case 'err':
    $('fcan').style.display='none';$('fmm').textContent='';
    if(!ME){
      $('lmsg').textContent=d.m;pendLogin=null;
      if(d.x=='taken'){try{localStorage.removeItem('dsf_acc');}catch(e){}}
    }else toast(d.m);
    if(d.x=='kick'){
      kicked=true;ME=null;
      if(net&&!net.over&&mode=='fight')netLost();
      $('lg').style.display='flex';$('lmsg').textContent=d.m+'. Recarga la página para volver a entrar.';
    }
    break;
  case 'ok':
    toast(d.m);$('fmsg').textContent=d.m;
    break;
  case 'friends':
    if(ME){ME.friends=d.list;saveLocal();renderFriends();}
    break;
  case 'st':
    $('fmsg').textContent=d.m;
    if(d.x)$('fcan').style.display='none';
    break;
  case 'inv':
    showInvite(d);
    break;
  case 'invx':
    $('iv').style.display='none';inv=null;
    break;
  case 'room':
    startNet(d);
    break;
  case 'gi':
    if(net&&net.role=='host')net.rin=d.i;
    break;
  case 'gs':
    if(net&&net.role=='guest'&&!net.over&&mode=='fight')applySnap(d.s);
    break;
  case 'end':
    onEnd(d);
    break;
  case 'left':
    onLeft(d);
    break;
  case 'daily':
    if(ME){ME.coins=d.coins;saveLocal();refreshMe();}
    toast('Recompensa diaria: +'+d.gain+' monedas');sfx('coin');
    break;
  case 'coins':
    if(ME){ME.coins=d.coins;saveLocal();refreshMe();}
    if(d.bought){own[d.bought]=1;saveOwn();for(var fi=0;fi<FORMS.length;fi++)if(FORMS[fi].id==d.bought)equip(fi);$('fmm').textContent='¡Forma desbloqueada!';sfx('coin');}
    else if(mode=='over'&&!net)showGain(d.gain,d.coins);
    renderForms();
    break;
  }
}

/* ----- amigos ----- */
function renderFriends(){
  var box=$('fl');box.textContent='';
  var onl=0;((ME&&ME.friends)||[]).forEach(function(f){if(f.on)onl++;});$('fcnt').textContent=onl?onl:'';
  if(!ME||!ME.friends||!ME.friends.length){
    var p=document.createElement('p');p.className='mut';p.textContent='Aún no tienes amigos. Pídele su ID y agrégalo.';box.appendChild(p);return;
  }
  ME.friends.forEach(function(f){
    var r=document.createElement('div');r.className='fr';
    var dt=document.createElement('i');dt.className='dt'+(f.on?(f.busy?' bz':' on'):'');
    var n=document.createElement('span');n.className='fn';n.textContent=f.name;
    var b=document.createElement('button');b.className='wb sm cut';
    b.textContent=f.busy?'Ocupado':(f.on?'Retar':'Offline');
    b.disabled=!f.on||f.busy;
    b.onclick=function(){challenge(f.id);};
    r.appendChild(dt);r.appendChild(n);r.appendChild(b);box.appendChild(r);
  });
}
function challenge(id){
  send({t:'chal',id:id,ch:duelCh});
  $('fmsg').textContent='Enviando reto...';$('fcan').style.display='inline-flex';
}
function setDuel(c){duelCh=c;$('dg').classList.toggle('on',c=='goku');$('dv').classList.toggle('on',c=='vegeta');}
function showInvite(d){
  if(mode=='fight'){send({t:'dec',id:d.from});return;}
  inv=d;
  $('ivt').textContent=d.name+' te reta';
  $('ivs').textContent='Quiere pelear contigo 1 contra 1. Peleas como '+CH[duelCh].name+' (cámbialo en Amigos).';
  $('iv').style.display='flex';
}

/* ----- duelo en linea: el que reta es el anfitrion y simula la pelea ----- */
function startNet(d){
  var host=d.role=='host';
  net={role:host?'host':'guest',rin:null,over:false,last:'',opp:d.opp};
  p1=mk(CH[d.hch],W*0.25,1,host);p2=mk(CH[d.gch],W*0.75,-1,!host);
  if(host)p1.fm=myForm;else p2.fm=myForm;paused=false;
  p1.label=host?ME.name:d.opp;p2.label=host?d.opp:ME.name;
  projs=[];sparks=[];rings=[];bursts=[];cracks=[];texts=[];fightT=0;koT=0;timeF=0;freeze=0;mode='fight';
  var mine=CH[host?d.hch:d.gch];
  $('lbm').textContent=mine.beam;$('lbt').textContent=mine.tpn;
  for(var k in press)press[k]=0;
  ov.style.display='none';$('fr').style.display='none';$('iv').style.display='none';inv=null;
  document.body.classList.add('fighting');document.body.classList.add('net');
}
function remoteIn(f){
  var I=f.in,r=net.rin;
  for(var k in I)I[k]=0;
  if(!r)return;
  I.l=r[0];I.r=r[1];I.u=r[2];I.b=r[3];I.p=r[4];I.k=r[5];I.s=r[6];I.m=r[7];I.t=r[8];I.x=r[9];I.z=r[10]||0;
}
function packF(f){
  function q(v){return Math.round(v*10)/10;}
  return [q(f.x),q(f.y),q(f.vx),q(f.vy),f.f,q(f.hp),q(f.ki),ST.indexOf(f.st),f.t,f.hs,f.blk?1:0,f.ssj,f.inv,Math.round(f.wk*100)/100,f.combo,f.comboT,f.pop];
}
function sendState(){
  var pr=projs.map(function(q){return [Math.round(q.x),Math.round(q.y),q.vx,q.o===p1?0:1];});
  send({t:'gs',s:{a:packF(p1),b:packF(p2),p:pr,fT:fightT,kT:koT,tF:timeF}});
}
function aF(f,a){
  var os=f.st,oh=f.hp,oss=f.ssj;
  f.x=a[0];f.y=a[1];f.vx=a[2];f.vy=a[3];f.f=a[4];f.hp=a[5];f.ki=a[6];f.st=ST[a[7]]||'idle';f.t=a[8];f.hs=a[9];
  f.blk=!!a[10];f.ssj=a[11];f.inv=a[12];f.wk=a[13];f.combo=a[14];f.comboT=a[15];f.pop=a[16];
  if(f.st=='hit'&&os!='hit'&&oh-f.hp>=3){
    spark(f.x,f.y-60,'#ffcf5a',13);ring(f.x,f.y-60,'#fff4a8');burst(f.x,f.y-60,16,'#ff4a2a');burst(f.x,f.y-60,9,'#ffffff');shake=7;
  }
  if(f.st=='ko'&&os!='ko'){flash=0.85;shake=10;cracks.push({x:f.x,l:120});}
  if(f.st!=os)sfxState(f.st);
  if(f.st=='hit'&&os!='hit'&&oh-f.hp>=3){sfx('hit');txtPop(f.x,f.y-105,''+Math.round(oh-f.hp),'#ffe14a');}
  if(f.st=='hit'&&os!='hit'&&oh-f.hp<0.5){txtPop(f.x,f.y-120,'¡PARRY!','#9fe8ff',22);sfx('parry');}
  if(f.hp<=25&&f.hp>0&&oh>25){txtPop(f.x,f.y-125,'¡FURIA!','#ff6a4a',24);sfx('rage');}
  if(f.ssj>0&&oss<=0){
    spark(f.x,f.y-55,'#ffe14a',22);ring(f.x,f.y-55,'#ffe14a');ring(f.x,f.y-30,'#fff');ring(f.x,GR+2,'#ffe14a',0.25);
    burst(f.x,f.y-55,26,'#ffe14a');shake=10;flash=0.7;cracks.push({x:f.x,l:120});
  }
  if(f.st=='tp'&&os!='tp'&&f.d.kind=='tele'){spark(f.x,f.y-55,'#9fe8ff',10);burst(f.x,f.y-55,14,'#9fe8ff');}
}
function applySnap(s){
  aF(p1,s.a);aF(p2,s.b);
  projs=s.p.map(function(q){var o=q[3]?p2:p1;return {x:q[0],y:q[1],vx:q[2],c:o.d.bc,r:9,o:o};});
  fightT=s.fT;koT=s.kT;timeF=s.tF;
}
var tmpF={in:{l:0,r:0,u:0,b:0,p:0,k:0,s:0,m:0,t:0,x:0,z:0}};
function sendIn(){
  var I=tmpF.in;plIn(tmpF);
  var a=[+I.l.toFixed(2),+I.r.toFixed(2),I.u,I.b,I.p,I.k,I.s,I.m,I.t,I.x,I.z],s=a.join();
  if(s!==net.last){net.last=s;send({t:'gi',i:a});}
}
function guestStep(){
  if(!net.over)sendIn();
  projs.forEach(function(q){q.x+=q.vx;});
  [p1,p2].forEach(function(f){
    f.t++;f.x+=f.vx;f.vy+=G;f.y+=f.vy;
    if(f.y>=GR){f.y=GR;f.vy=0;}
    f.x=Math.max(30,Math.min(W-30,f.x));
    var fast=f.st=='tp'||Math.abs(f.vx)>5||(f.st=='kick'&&f.t>=6&&f.t<=14)||(f.st=='punch'&&f.t>=3&&f.t<=10);
    f.tr.forEach(function(g){g.l--;});
    f.tr=f.tr.filter(function(g){return g.l>0;});
    if(f.comboT>0){f.comboT--;if(f.comboT==0)f.combo=0;}
    if(f.pop>0)f.pop--;
    f.hpd=Math.max(f.hp,f.hpd-0.35);
  });
}
function resultSent(w,mine){
  if(!net){send({t:'ai',win:w===mine});return;}
  if(net.role=='host'&&!net.over){net.over=true;send({t:'over',win:w===p1?'host':'guest'});}
}
function onEnd(d){
  if(ME){ME.coins=d.coins;saveLocal();refreshMe();}
  if(!net)return;
  net.over=true;
  if(mode!='over'){endMatch(d.win=='guest'?p2:p1);}
  showGain(d.gain,d.coins);
}
function onLeft(d){
  if(ME&&d.coins!=null){ME.coins=d.coins;saveLocal();refreshMe();}
  if(!net||net.over)return;
  net.over=true;
  if(mode=='fight'){
    mode='over';
    $('tt').textContent='¡Ganaste!';$('sub').textContent='Tu rival salió de la pelea.';
    ov.style.display='flex';document.body.classList.remove('fighting');
    showGain(d.gain,d.coins);
  }
}
function netLost(){
  net.over=true;mode='over';
  $('tt').textContent='Conexión perdida';$('sub').textContent='Se cortó la conexión con el servidor.';
  ov.style.display='flex';document.body.classList.remove('fighting');
}
function quitFight(){
  paused=false;$('ps').style.display='none';
  if(net&&!net.over)send({t:'leave'});
  net=null;document.body.classList.remove('net');document.body.classList.remove('fighting');
  p1=mk(CH.goku,W*0.3,1,false);p2=mk(CH.vegeta,W*0.7,-1,false);
  projs=[];sparks=[];rings=[];bursts=[];cracks=[];texts=[];
  mode='menu';$('tt').textContent='Dragon Stick Fighters';$('sub').textContent='Elige tu luchador';
  ov.style.display='flex';
}

/* ----- botones de las pantallas ----- */
$('lgo').onclick=function(){
  var n=$('lname').value.split(' ').filter(Boolean).join(' ').slice(0,12);
  if(n.length<2){$('lmsg').textContent='Escribe un nombre de al menos 2 letras';return;}
  var sv=loadLocal();
  pendLogin=(sv&&sv.name&&sv.name.toLowerCase()==n.toLowerCase())?sv:{name:n,token:''};
  if(ws&&ws.readyState===1){$('lmsg').textContent='Entrando...';doLogin(pendLogin);}
  else $('lmsg').textContent='Conectando con el servidor...';
};
$('lname').addEventListener('keydown',function(e){if(e.key=='Enter')$('lgo').click();});
$('bfr').onclick=function(){
  if(!ME)return;
  renderFriends();$('fmsg').textContent='';$('fcan').style.display='none';$('fr').style.display='flex';send({t:'frl'});
};
$('fback').onclick=function(){$('fr').style.display='none';};
$('fadd').onclick=function(){
  var id=$('fid').value.trim().toUpperCase();
  if(id.length!=6){$('fmsg').textContent='El ID tiene 6 letras o números';return;}
  send({t:'addf',id:id});$('fid').value='';
};
$('dg').onclick=function(){setDuel('goku');};
$('dv').onclick=function(){setDuel('vegeta');};
$('fcan').onclick=function(){send({t:'canc'});$('fcan').style.display='none';$('fmsg').textContent='';};
$('iva').onclick=function(){if(!inv)return;send({t:'acc',id:inv.from,ch:duelCh});$('iv').style.display='none';inv=null;};
$('ivd').onclick=function(){if(inv)send({t:'dec',id:inv.from});$('iv').style.display='none';inv=null;};
$('ex').onclick=quitFight;
$('rotb').onclick=function(){noAuto=false;goLand();};
$('blo').onclick=function(){
  try{localStorage.removeItem('dsf_acc');}catch(e){}
  ME=null;if(ws)ws.close();
  $('lg').style.display='flex';$('lname').value='';$('lmsg').textContent='';
};
function copyId(){
  if(!ME)return;
  try{navigator.clipboard.writeText(ME.id).then(function(){toast('ID copiado: '+ME.id);},function(){toast('Tu ID es '+ME.id);});}
  catch(e){toast('Tu ID es '+ME.id);}
}
$('mid').onclick=copyId;$('myid2').onclick=copyId;
setInterval(function(){send({t:'p'});},25000);
var sv0=loadLocal();
if(sv0&&sv0.name){$('lname').value=sv0.name;$('lmsg').textContent='Entrando...';}
connect();

/* ---------- lobby: personaje de frente, sin cara ---------- */
var selCh='goku',lobbyF=null;
function lobbyOn(){return mode!='fight'&&ov.style.display!='none';}
var lobbyLast=true;
var HF=[
 [[0,-46],[5,-30],[13,-44],[14,-27],[26,-36],[19,-15],[31,-13],[17,0],[16,6],[11,-6],[7,-2],[4,-8],[0,-3]],
 [[0,-58],[6,-34],[12,-52],[13,-28],[22,-44],[17,-14],[16,6],[9,-10],[0,-3]]
];
function headF(d,ss,hy){
  var Hh=HF[d.style],P=Hh.slice(),i,k=(ss?1.1:1)*0.85;
  for(i=Hh.length-2;i>=0;i--)P.push([-Hh[i][0],Hh[i][1]]);
  cx.lineJoin='round';cx.lineCap='round';
  cx.beginPath();cx.arc(0,hy,11.5,0,7);cx.fillStyle=SKIN;cx.fill();cx.strokeStyle=shade(SKIN,-0.22);cx.lineWidth=1.2;cx.stroke();
  function path(){cx.beginPath();P.forEach(function(p,j){var X=p[0]*k,Y=hy+p[1]*k;if(j)cx.lineTo(X,Y);else cx.moveTo(X,Y);});cx.closePath();}
  path();cx.fillStyle=hairFill(ss,hy,k);cx.fill();
  path();cx.strokeStyle=ss?curForm.edge:'#06060f';cx.lineWidth=1.4;cx.stroke();
  cx.strokeStyle=ss?curForm.hl:'#8e98d8';cx.lineWidth=1.5;
  [[5,-30,12,-44],[-5,-30,-12,-44],[14,-27,25,-35],[-14,-27,-25,-35],[0,-34,0,-45]].forEach(function(l){
    cx.beginPath();cx.moveTo(l[0]*k,hy+l[1]*k*0.6);cx.lineTo(l[2]*k,hy+l[3]*k*0.92);cx.stroke();
  });
}
function drawFront(f){
  var d=f.d,V=d.style,ss=f.ssj>0,C=d.col,A=d.acc;
  curForm=FORMS[f.fm||0];
  cx.save();cx.translate(f.x,f.y);
  cx.fillStyle='rgba(0,0,0,.45)';cx.beginPath();cx.ellipse(0,4,40,7,0,0,7);cx.fill();
  cx.scale(0.95,0.95);
  var fl=(frame%6<3)?1:0.9,gc=ss?curForm.aura:'120,190,255';
  cx.fillStyle='rgba('+gc+','+(ss?0.25:0.12)+')';cx.beginPath();cx.ellipse(0,-60,62*fl,106*fl,0,0,7);cx.fill();
  if(ss){flames(curForm.fl1,'',9,92,42);flames('rgba(255,255,220,.6)','rgba(255,220,60,0)',5,56,22);}
  else flames(d.bc+'88',d.bc+'00',6,70,34);
  cx.fillStyle=ss?'#fff6a8':d.bc;
  for(var i=0;i<9;i++){var py=-((frame*0.9+i*29)%130),px=((i*47)%70)-35+Math.sin(frame*0.05+i)*5;cx.globalAlpha=Math.max(0,1+py/130);cx.fillRect(px,py,2.5,2.5);}
  cx.globalAlpha=1;
  cx.lineCap='round';cx.lineJoin='round';
  // piernas largas, ligeramente abiertas
  [-1,1].forEach(function(sd){
    legD([sd*5.5,-48],[sd*12,-27],[sd*16,-6],d,false,sd*0.8);
  });
  // cuerpo (respira)
  var br=Math.sin(frame*0.07)*1.2;
  cx.save();cx.translate(0,br);
  tcap(0,-48,0,-74,9.5,17,C);
  tcap(-4,-50,-6,-72,2.4,3,shade(C,0.2));
  if(!V){
    cx.beginPath();cx.moveTo(-5.4,-75);cx.lineTo(5.4,-75);cx.lineTo(0,-63);cx.closePath();cx.fillStyle=A;cx.fill();
    tcap(-6,-51.5,6,-51.5,5.8,5.8,A);
    tcap(3.5,-50,5.5,-40,2.6,2.1,A);
  }else{
    tcap(0,-73,0,-58,16,12,'#f4f6ff');
    tcap(-6,-58,6,-58,2.6,2.6,'#ffd24a');
    tcap(-5.2,-49,5.2,-49,6.4,6.4,'#f4f6ff');
    [-1,1].forEach(function(sd){cx.beginPath();cx.ellipse(sd*14,-74,6.6,5,0,0,7);cx.fillStyle='#ffd24a';cx.fill();cx.strokeStyle=shade('#ffd24a',-0.3);cx.lineWidth=1.2;cx.stroke();});
  }
  // cuello
  tcap(0,-76,0,-82,6.2,5,SKIN);
  // brazos colgando
  [-1,1].forEach(function(sd){
    armD([sd*13,-73],[sd*20,-57],[sd*18,-41],d,false);
  });
  headF(d,ss,-91);
  cx.restore();
  cx.restore();
}
function drawPreview(){
  if(!lobbyF||lobbyF.d!==CH[selCh])lobbyF=mk(CH[selCh],W*0.5,1,false);
  var x=W*0.5,gy=W>600?GR:Math.round(H*0.6),k=Math.min(2.2,H/260);
  lobbyF.x=x;lobbyF.y=GR;
  lobbyF.fm=myForm;
  lobbyF.ssj=(Math.floor(frame/240)%2)?9999:0;
  var pul=0.75+0.25*Math.sin(frame*0.05);
  cx.fillStyle='rgba(255,170,60,'+(0.22*pul).toFixed(3)+')';cx.beginPath();cx.ellipse(x,gy+8,110,18,0,0,7);cx.fill();
  cx.strokeStyle='rgba(255,217,59,'+(0.5*pul).toFixed(3)+')';cx.lineWidth=2;
  cx.beginPath();cx.ellipse(x,gy+8,96,14,0,0,7);cx.stroke();
  cx.save();cx.translate(x,gy);cx.scale(k,k);cx.translate(-x,-GR);
  drawFront(lobbyF);cx.restore();
}
function setSel(c){
  selCh=c;var d=CH[c];
  $('pname').textContent=d.name;
  $('ptrait').textContent='Rayo '+d.beam+' · '+(d.kind=='tele'?'Teletransporte':'Embestida');
  $('spw').style.width=Math.round(d.pow/1.2*100)+'%';
  $('ssp').style.width=Math.round(d.spd/3.6*100)+'%';
  setDuel(c);
  try{localStorage.setItem('dsf_ch',c);}catch(e){}
}
$('pprev').onclick=function(){setSel(selCh=='goku'?'vegeta':'goku');};
$('pnext').onclick=function(){setSel(selCh=='goku'?'vegeta':'goku');};
$('play').onclick=function(){start(selCh);};
$('bhow').onclick=function(){$('hw').style.display='flex';};
$('hwc').onclick=function(){$('hw').style.display='none';};
var ch0=null;try{ch0=localStorage.getItem('dsf_ch');}catch(e){}
setSel(ch0=='vegeta'?'vegeta':'goku');

/* ---------- extras: sonido, formas, pausa, dificultad ---------- */
var FORMS=[
 {id:'gold',name:'SSJ Dorado',cost:0,hair:'#ffd91a',edge:'#c98a00',hl:'#fffbd0',aura:'255,225,80',fl1:'rgba(255,240,110,.85)'},
 {id:'blue',name:'SSJ Azul',cost:150,hair:'#3fc8ff',edge:'#0a6a9a',hl:'#e0f8ff',aura:'80,200,255',fl1:'rgba(120,215,255,.85)'},
 {id:'rose',name:'SSJ Rosé',cost:250,hair:'#ff86c0',edge:'#a8366e',hl:'#ffe0f0',aura:'255,130,190',fl1:'rgba(255,150,205,.85)'},
 {id:'ui',name:'Instinto Superior',cost:400,hair:'#dfe6f4',edge:'#7a869f',hl:'#ffffff',aura:'210,225,255',fl1:'rgba(225,235,255,.85)'}
];
curForm=FORMS[0];
var own={gold:1},myForm=0;
try{var _o=JSON.parse(localStorage.getItem('dsf_own'));if(_o&&_o.forEach)_o.forEach(function(i){own[i]=1;});}catch(e){}
try{var _f=localStorage.getItem('dsf_form');for(var _i=0;_i<FORMS.length;_i++)if(FORMS[_i].id==_f&&own[_f])myForm=_i;}catch(e){}
function saveOwn(){try{localStorage.setItem('dsf_own',JSON.stringify(Object.keys(own)));}catch(e){}}
function equip(i){myForm=i;try{localStorage.setItem('dsf_form',FORMS[i].id);}catch(e){}renderForms();}
function randForm(){var a=[];FORMS.forEach(function(f,i){if(own[f.id])a.push(i);});return a.length?a[(Math.random()*a.length)|0]:0;}
function renderForms(){
  var box=$('fml');box.textContent='';$('fmc').textContent=ME?ME.coins:0;
  FORMS.forEach(function(f,i){
    var r=document.createElement('div');r.className='fr';
    var n=document.createElement('span');n.className='fn';n.textContent=f.name;
    var b=document.createElement('button');b.className='wb sm cut';
    if(own[f.id]){
      if(myForm===i){b.textContent='Equipada';b.disabled=true;}
      else{b.textContent='Elegir';b.onclick=function(){equip(i);};}
    }else{
      b.textContent='Comprar '+f.cost;
      b.onclick=function(){send({t:'buy',id:f.id});$('fmm').textContent='Comprando...';};
    }
    r.appendChild(n);r.appendChild(b);box.appendChild(r);
  });
}
$('bfm').onclick=function(){renderForms();$('fmm').textContent='';$('fm').style.display='flex';};
$('fmb').onclick=function(){$('fm').style.display='none';};

function txtPop(x,y,s,c,sz){texts.push({x:x,y:y,s:s,c:c,l:40,z:sz||0});}
function drawTexts(){
  texts.forEach(function(t){cx.globalAlpha=Math.min(1,t.l/14);txt(t.s,t.x,t.y,t.z||18,t.c);});
  cx.globalAlpha=1;
}

var AIN=['Fácil','Normal','Difícil'],AIP=[[24,30],[10,14],[5,8]];
function setAi(l){aiLv=l;$('pmode').textContent='IA: '+AIN[l]+' ▸';try{localStorage.setItem('dsf_ai',''+l);}catch(e){}}
$('pmode').onclick=function(){setAi((aiLv+1)%3);};
var ai0=null;try{ai0=parseInt(localStorage.getItem('dsf_ai'),10);}catch(e){}
setAi(ai0>=0&&ai0<=2?ai0:1);

$('pz').onclick=function(){if(net||mode!='fight')return;paused=true;$('ps').style.display='flex';};
$('pcont').onclick=function(){paused=false;$('ps').style.display='none';for(var k in press)press[k]=0;if(window.rstStick)window.rstStick();};
$('pquit').onclick=function(){paused=false;$('ps').style.display='none';quitFight();};
document.addEventListener('visibilitychange',function(){if(document.hidden&&mode=='fight'&&!net&&!paused)$('pz').onclick();});

var snd_on=true,AC=null,sfxT={};
try{snd_on=localStorage.getItem('dsf_snd')!=='0';}catch(e){}
var SPK='<svg class="ico" viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16 9a4 4 0 010 6M18.5 6.5a8 8 0 010 11"/></svg>';
var MUT='<svg class="ico" viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M17 9l5 6M22 9l-5 6"/></svg>';
function ac(){
  if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)();}catch(e){AC=null;}}
  if(AC&&AC.state=='suspended'){try{AC.resume();}catch(e){}}
  return AC;
}
function tone(f0,f1,d,ty,v){
  var a=ac();if(!a)return;
  var t=a.currentTime,o=a.createOscillator(),g=a.createGain();
  o.type=ty||'square';o.frequency.setValueAtTime(f0,t);
  o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+d);
  g.gain.setValueAtTime(v||0.06,t);g.gain.exponentialRampToValueAtTime(0.001,t+d);
  o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+d+0.03);
}
function noiz(d,v){
  var a=ac();if(!a)return;
  var n=Math.floor(a.sampleRate*d),b=a.createBuffer(1,n,a.sampleRate),x=b.getChannelData(0),i;
  for(i=0;i<n;i++)x[i]=(Math.random()*2-1)*(1-i/n);
  var s=a.createBufferSource(),g=a.createGain();s.buffer=b;g.gain.value=v||0.06;s.connect(g);g.connect(a.destination);s.start();
}
function sfx(n){
  if(!snd_on)return;
  var now=Date.now();if(sfxT[n]&&now-sfxT[n]<70)return;sfxT[n]=now;
  try{
    switch(n){
    case 'swing':tone(320,120,0.07,'triangle',0.05);break;
    case 'hit':tone(180,60,0.12,'square',0.08);noiz(0.07,0.07);break;
    case 'block':tone(520,300,0.06,'square',0.05);break;
    case 'parry':tone(900,1600,0.14,'sine',0.08);break;
    case 'ki':tone(500,900,0.12,'sawtooth',0.035);break;
    case 'beam':tone(120,420,0.5,'sawtooth',0.06);break;
    case 'aura':tone(100,520,0.7,'sawtooth',0.05);break;
    case 'tp':tone(1200,300,0.12,'sine',0.06);break;
    case 'jump':tone(300,640,0.08,'sine',0.04);break;
    case 'ko':tone(220,40,0.55,'sawtooth',0.09);noiz(0.2,0.08);break;
    case 'rage':tone(80,220,0.4,'square',0.06);break;
    case 'coin':tone(900,1500,0.1,'square',0.04);break;
    }
  }catch(e){}
}
function sfxState(s){
  if(s=='punch'||s=='kick')sfx('swing');
  else if(s=='shoot'||s=='barrage')sfx('ki');
  else if(s=='beam')sfx('beam');
  else if(s=='trans')sfx('aura');
  else if(s=='tp')sfx('tp');
  else if(s=='ko')sfx('ko');
}
function setSnd(v){snd_on=v;try{localStorage.setItem('dsf_snd',v?'1':'0');}catch(e){}$('bsn').innerHTML=v?SPK:MUT;if(v){ac();sfx('coin');}}
$('bsn').onclick=function(){setSnd(!snd_on);};
$('bsn').innerHTML=snd_on?SPK:MUT;
document.addEventListener('pointerdown',function(){if(snd_on)ac();},true);

fit();
p1=mk(CH.goku,W*0.3,1,false);p2=mk(CH.vegeta,W*0.7,-1,false);
requestAnimationFrame(loop);
</script>
</body>
</html>`;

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
    snd(c, { t: 'room', role: 'guest', opp: hc.acc 