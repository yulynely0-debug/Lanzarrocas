// DRAGON STICK FIGHTERS v22 - todo en un solo archivo (servidor + juego + cuentas + amigos). Ejecutar: node lanzarrocas.js
const http=require('http'),crypto=require('crypto'),fs=require('fs'),path=require('path');
const HTML=`<!DOCTYPE html>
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
body,html{margin:0;height:100%;background:#0b0618;color:#ffe9a8;font-family:Impact,'Arial Black',system-ui,sans-serif;overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none}
#app{position:fixed;left:0;top:0;width:100%;height:100%;display:flex;flex-direction:column;overflow:hidden}
#stage{flex:1;display:flex;align-items:center;justify-content:center;min-height:0;position:relative;overflow:hidden}
canvas{display:block;background:#0b0618}
button{width:58px;height:54px;border-radius:12px;border:2px solid #7a5a2a;background:#2a1a4a;color:#ffe9a8;font:inherit;font-size:14px;line-height:1;padding:0;display:flex;flex-direction:column;align-items:center;justify-content:center;touch-action:none}
button.on{background:#ff9a1f;color:#1a0d00;border-color:#ffd93b}
.ico{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;flex:none}
.cut{position:relative;isolation:isolate;border:0;border-radius:0;background:linear-gradient(135deg,#ffe08a,#8a6420 45%,#ffd93b);clip-path:polygon(0 0,calc(100% - 14px) 0,100% 14px,100% 100%,14px 100%,0 calc(100% - 14px));color:#ffe9a8}
.cut::before{content:"";position:absolute;left:2px;top:2px;right:2px;bottom:2px;z-index:-1;background:linear-gradient(160deg,#2c1654,#120726);clip-path:polygon(0 0,calc(100% - 12px) 0,100% 12px,100% 100%,12px 100%,0 calc(100% - 12px));transition:background .15s}
button.cut:active::before{background:linear-gradient(160deg,#5a2ca0,#2a1254)}
.cut.on,button.cut.on{background:linear-gradient(135deg,#fff2b8,#ffb62e);color:#1a0d00;border:0}
.cut.on::before{background:linear-gradient(180deg,#ffe45a,#ff9a1f)}
#fs{position:fixed;top:62px;left:50%;margin-left:-26px;width:52px;height:36px;z-index:1000;display:flex;flex-direction:row;border-radius:10px;border:2px solid #ffd93b;background:rgba(255,154,31,.9);color:#1a0d00;opacity:.8}
#ov{position:absolute;left:0;top:0;right:0;bottom:0;display:flex;flex-direction:column}
.dim{opacity:.4}
:root{--u:1px}
#pad{flex:none;display:flex;justify-content:space-between;align-items:flex-end;padding:calc(8*var(--u)) calc(12*var(--u)) calc(8px + env(safe-area-inset-bottom));background:linear-gradient(180deg,#0e0724,#07030f);border-top:1px solid rgba(0,229,255,.45);box-shadow:0 -4px 22px rgba(0,229,255,.15);position:relative;z-index:5;pointer-events:none}
.cl{display:flex;align-items:flex-end}
#sd{width:calc(116*var(--u));height:calc(116*var(--u))}
#ra{position:relative;width:calc(190*var(--u));height:calc(176*var(--u))}
.sk{position:absolute;border-radius:50%;color:#fff;display:flex;align-items:center;justify-content:center;touch-action:none;user-select:none;-webkit-user-select:none;cursor:pointer;pointer-events:auto;transition:transform .06s,opacity .15s}
.sk::before{content:"";position:absolute;left:0;top:0;right:0;bottom:0;border-radius:50%;background:conic-gradient(from 200deg,#10172b,#7886a8 12%,#1b2440 26%,#4a5778 50%,#c8d2ea 64%,#1b2440 80%,#7886a8 92%,#10172b);box-shadow:0 0 0 calc(1.5*var(--u)) #c9a24a,0 0 calc(14*var(--u)) var(--g),0 calc(3*var(--u)) calc(6*var(--u)) rgba(0,0,0,.6)}
.sk::after{content:"";position:absolute;left:calc(4*var(--u));top:calc(4*var(--u));right:calc(4*var(--u));bottom:calc(4*var(--u));border-radius:50%;background:radial-gradient(circle at 50% 30%,var(--c1) 0,var(--c2) 46%,var(--c3) 100%);box-shadow:inset 0 calc(2*var(--u)) calc(5*var(--u)) rgba(255,255,255,.4),inset 0 calc(-4*var(--u)) calc(8*var(--u)) rgba(0,0,0,.5)}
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
#stk::before{content:"";position:absolute;left:calc(6*var(--u));top:calc(6*var(--u));right:calc(6*var(--u));bottom:calc(6*var(--u));border-radius:50%;background:radial-gradient(circle,#10305a 0,#081a38 60%,#040c1c 100%);box-shadow:inset 0 0 calc(14*var(--u)) rgba(30,167,255,.45)}
#stk::after{content:"";position:absolute;left:24%;top:24%;right:24%;bottom:24%;border-radius:50%;border:1px dashed rgba(120,200,255,.45)}
#stk .ar{position:absolute;z-index:2;font:400 calc(10*var(--u))/1 system-ui,sans-serif;color:#7fd4ff;opacity:.75;letter-spacing:.05em}
#knob{position:absolute;z-index:3;left:28%;top:28%;width:44%;height:44%;border-radius:50%;background:radial-gradient(circle at 35% 28%,#e3f8ff,#3db4ff 45%,#07407f);box-shadow:0 0 0 calc(1.5*var(--u)) #d9b45c,0 0 calc(14*var(--u)) rgba(60,180,255,.8),inset 0 calc(-4*var(--u)) calc(8*var(--u)) rgba(0,0,40,.45);transition:transform .12s ease-out}
#stk.act{box-shadow:0 0 0 calc(1.5*var(--u)) #ffe08a,0 0 calc(26*var(--u)) rgba(60,180,255,.9),0 calc(3*var(--u)) calc(8*var(--u)) rgba(0,0,0,.6)}
#stk.act #knob{transition:none;box-shadow:0 0 0 calc(1.5*var(--u)) #ffe08a,0 0 calc(24*var(--u)) #5cc8ff,inset 0 calc(-4*var(--u)) calc(8*var(--u)) rgba(0,0,40,.4)}
.ls #pad{position:absolute;left:0;right:0;bottom:0;background:0 0;border:0;box-shadow:none;padding:0 calc(14*var(--u)) calc(8px + env(safe-area-inset-bottom))}
.ls .sk::after{opacity:.9}
input{user-select:text;-webkit-user-select:text}
@keyframes up{from{opacity:0;transform:translateY(16px)}
to{opacity:1;transform:none}
}
@keyframes rt{0%,20%{transform:rotate(0)}
100%,60%{transform:rotate(-90deg)}
}
#ov{align-items:stretch;justify-content:space-between;gap:8px;text-align:left;padding:max(10px,env(safe-area-inset-top)) max(16px,env(safe-area-inset-right)) max(10px,env(safe-area-inset-bottom)) max(16px,env(safe-area-inset-left));background:radial-gradient(ellipse at 50% 55%,rgba(8,3,20,0) 35%,rgba(8,3,20,.6) 100%),linear-gradient(180deg,rgba(8,3,20,.8) 0,rgba(8,3,20,.04) 30%,rgba(8,3,20,.04) 58%,rgba(8,3,20,.9) 100%)}
#ov::after{content:"";position:absolute;left:0;top:0;right:0;bottom:0;background:repeating-linear-gradient(0deg,rgba(255,255,255,.03) 0 1px,transparent 1px 3px);pointer-events:none}
#lbBot,#lbSide,#lbTop{animation:up .5s ease-out both}
#lbSide{animation-delay:.1s}
#lbBot{animation-delay:.2s}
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
#ov #lbMsg h1{margin:0;font-size:36px;font-weight:400;letter-spacing:3px;text-transform:uppercase;background:linear-gradient(180deg,#fff7c2 0,#ffd93b 45%,#ff8a1f 100%);-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent;text-shadow:none;filter:drop-shadow(0 3px 0 #7a1a0c) drop-shadow(0 0 14px rgba(255,150,30,.55))}
#ov #lbMsg p{max-width:none;margin:6px 0 0;font-size:11px;letter-spacing:.22em;text-transform:uppercase;color:#cdb8ff;display:flex;align-items:center;justify-content:center;gap:12px}
#lbMsg p::after,#lbMsg p::before{content:"";height:1px;width:48px;background:linear-gradient(90deg,transparent,#ffd93b)}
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
body:not(.fighting) #pad{display:none}
body:not(.fighting) #fs{display:none}
.scr{position:fixed;left:0;top:0;right:0;bottom:0;z-index:2000;display:flex;background:radial-gradient(ellipse at 50% 25%,rgba(100,36,150,.55),rgba(8,3,20,.97) 70%);overflow-y:auto;touch-action:pan-y;font-family:system-ui,sans-serif}
.box{margin:auto;width:92%;max-width:400px;padding:22px 22px;text-align:center;display:flex;flex-direction:column;gap:10px;align-items:stretch;animation:up .35s ease-out both}
.box.cut::before{background:linear-gradient(160deg,rgba(44,22,84,.97),rgba(12,5,28,.99))}
.box h2{margin:0;font:400 28px Impact,'Arial Black',sans-serif;letter-spacing:2px;text-transform:uppercase;background:linear-gradient(180deg,#fff7c2,#ffd93b 50%,#ff8a1f);-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent;filter:drop-shadow(0 2px 0 #7a1a0c)}
.box p{margin:0;font-size:13px;line-height:1.4;color:#d9c9f5}
.box input{padding:12px;font-size:18px;border-radius:0;border:2px solid #7a5a2a;border-bottom-color:#ffd93b;background:#160b2c;color:#ffe9a8;text-align:center;width:100%;font-family:inherit;outline:0;transition:box-shadow .2s}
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
var cv=document.getElementById("c"),cx=cv.getContext("2d"),ov=document.getElementById("ov"),app=document.getElementById("app"),padEl=document.getElementById("pad"),coarse=!1
;try{coarse=matchMedia("(pointer:coarse)").matches}catch(t){}
var p1,p2,W=800,H=400,GR=350,G=.7,frame=0,mode="menu",fightT=0,koT=0,shake=0,flash=0,freeze=0,timeF=0,fxI=0,gold=0,src={st:{l:0,r:0,u:0,b:0},tb:{u:0,b:0},kb:{
l:0,r:0,u:0,b:0},gp:{l:0,r:0,u:0,b:0}},press={p:0,k:0,s:0,m:0,t:0,x:0,z:0
},projs=[],sparks=[],rings=[],bursts=[],cracks=[],texts=[],paused=!1,aiLv=1,curForm=null,CH={goku:{name:"Goku",col:"#ff7a1a",acc:"#2a62ff",hair:"#15131c",
skin:"#f4c9a0",pow:1,spd:3.2,beam:"Kame",bc:"#6fd0ff",kind:"tele",tpn:"Tele",style:0,armor:0},vegeta:{name:"Vegeta",col:"#2c4fd6",acc:"#ffffff",hair:"#15131c",
skin:"#f4c9a0",pow:1.12,spd:3,beam:"Galick",bc:"#c77dff",kind:"rush",tpn:"Rush",style:1,armor:1}},needR=1;function fit(){needR=1
;var t=innerWidth,e=innerHeight,n=t>1.05*e,a=Math.min(1,t/340);n&&(a=Math.min(a,e/380)),document.documentElement.style.setProperty("--u",a.toFixed(3)+"px"),
app.style.width=t+"px",app.style.height=e+"px",document.body.classList.toggle("ls",n),document.body.classList.toggle("pt",coarse&&!n)
;var o=n?e:e-padEl.offsetHeight,c=W,i=GR;W=n?800:560,H=Math.max(300,Math.min(700,Math.round(W*o/t)));var r=Math.min(t/W,o/H);if(cv.width=W,cv.height=H,
cv.style.width=Math.floor(W*r)+"px",cv.style.height=Math.floor(H*r)+"px",GR=H-50,p1){var l=W/c,s=GR-i;[p1,p2].forEach(function(t){
t.x=Math.max(30,Math.min(W-30,t.x*l)),t.y+=s}),projs.forEach(function(t){t.x*=l,t.y+=s})}}function mk(t,e,n,a){return{d:t,x:e,y:GR,vx:0,vy:0,f:n,hp:100,hpd:100,
ki:50,st:"idle",t:0,hs:0,hit:0,blk:!1,ssj:0,cd:0,inv:0,wk:0,isP:a,combo:0,comboT:0,pop:0,fm:0,dj:0,up0:0,blkT:0,rage:0,dt:25,mv:0,act:"",bt:0,in:{l:0,r:0,u:0,
b:0,p:0,k:0,s:0,m:0,t:0,x:0,z:0}}}function start(t){if(ME){net=null,document.body.classList.remove("net");var e="goku"==t?"vegeta":"goku"
;for(var n in p1=mk(CH[t],.25*W,1,!0),p2=mk(CH[e],.75*W,-1,!1),p1.fm=myForm,p2.fm=randForm(),paused=!1,$("ps").style.display="none",projs=[],sparks=[],rings=[],
bursts=[],cracks=[],texts=[],fightT=0,koT=0,timeF=0,freeze=0,mode="fight",document.getElementById("lbm").textContent=CH[t].beam,
document.getElementById("lbt").textContent=CH[t].tpn,press)press[n]=0;ov.style.display="none",document.body.classList.add("fighting")}}function endMatch(t){
if("over"!=mode){mode="over";var e=t||("ko"==p1.st?p2:"ko"==p2.st||p1.hp>=p2.hp?p1:p2),n=net&&"guest"==net.role?p2:p1
;document.getElementById("tt").textContent=e===n?"¡Ganaste!":"Perdiste",
document.getElementById("sub").textContent=(e.label||e.d.name)+" gana. Elige luchador para otra pelea.",ov.style.display="flex",
document.body.classList.remove("fighting"),resultSent(e,n)}}function spark(t,e,n,a){if(a=Math.ceil((a||8)/2),!(sparks.length>70))for(var o=0;o<a;o++){
var c=6.28*Math.random(),i=2+4*Math.random();sparks.push({x:t,y:e,vx:Math.cos(c)*i,vy:Math.sin(c)*i-1,l:18+10*Math.random(),c:n})}}function dust(t,e){
for(var n=0;n<2;n++)sparks.push({x:t+10*(Math.random()-.5),y:e,vx:1.6*(Math.random()-.5),vy:1.2*-Math.random(),l:14+8*Math.random(),c:"#b79ac9",d:1})}
function rock(t,e){sparks.push({x:t,y:e,vx:1.4*(Math.random()-.5),vy:-2-3*Math.random(),l:40,c:"#7a5a8a",d:2})}function ring(t,e,n,a){rings.push({x:t,y:e,r:6,
v:4,l:14,c:n,sq:a||0})}function burst(t,e,n,a){bursts.push({x:t,y:e,r:n,l:10,c:a,rot:3*Math.random()})}function go(t,e){if(t.st=e,t.t=0,t.hit=0,sfxState(e),
t.isP)for(var n in press)press[n]=0}function hurt(t,e,n,a,o,c,i){if(!("ko"==e.st||e.inv>0||"trans"==e.st)){n*=t.d.pow*(t.ssj>0?1.4:1)*(t.rage?1.25:1)
;var r=e.blk&&(t.x-e.x)*e.f>0;if(r&&!c&&!i&&e.blkT<=8&&"ko"!=t.st)return t.st="hit",t.t=0,t.hs=26,t.vx=7*-t.f,e.ki=Math.min(100,e.ki+12),
spark(e.x,e.y-60,"#9fe8ff",10),ring(e.x,e.y-60,"#9fe8ff"),burst(e.x,e.y-60,18,"#9fe8ff"),shake=5,flash=.15,freeze=6,txtPop(e.x,e.y-120,"¡PARRY!","#9fe8ff",22),
void sfx("parry");r?(n*=c?.25:.15,e.vx=t.f*a*.4,c||(e.ki=Math.min(100,e.ki+1))):(e.st="hit",e.t=0,e.hs=o,e.vx=t.f*a,e.ki=Math.min(100,e.ki+(c?.3:3)),
!c&&(e.y<GR-2||a>8)&&(e.vy=-5)),e.hp=Math.max(0,e.hp-n),!e.rage&&e.hp>0&&e.hp<=25&&(e.rage=1,e.ki=Math.min(100,e.ki+40),
txtPop(e.x,e.y-125,"¡FURIA!","#ff6a4a",24),ring(e.x,e.y-50,"#ff6a4a"),shake=Math.max(shake,6),sfx("rage")),t.ki=Math.min(100,t.ki+(c?.2:r?1:4)),
c||(spark(e.x,e.y-60,r?"#9aa0b5":"#ffcf5a",r?4:13),ring(e.x,e.y-60,r?"#9aa0b5":"#fff4a8"),shake=r?2:7,
txtPop(e.x+20*(Math.random()-.5),e.y-105,""+Math.max(1,Math.round(n)),r?"#9aa0b5":"#ffe14a"),sfx(r?"block":"hit"),r||(burst(e.x,e.y-60,16,"#ff4a2a"),
burst(e.x,e.y-60,9,"#ffffff"),freeze=a>8?7:4,t.combo++,t.comboT=100,t.pop=8,a>8&&(flash=.3,ring(e.x,GR+2,"#ffd0ff",.25),cracks.push({x:e.x,l:90})))),
e.hp<=0&&"ko"!=e.st&&(sfx("ko"),e.st="ko",e.vy=-9,e.vx=5*t.f,e.t=0,flash=.85,freeze=14,cracks.push({x:e.x,l:120}))}}function strike(t,e,n,a,o,c){if(!t.hit){
var i=(e.x-t.x)*t.f;i>-10&&i<n&&Math.abs(e.y-t.y)<75&&(t.hit=1,hurt(t,e,a,o,c))}}function bth(t){
return t<30?0:t<52?Math.min(30,5*(t-30)+10):Math.max(0,4*(58-t))}function upd(t,e){var n=t.in,a=t.d.spd*(t.ssj>0?1.2:1);if(t.t++,"ko"==t.st)return t.vy+=G,
t.x+=t.vx,t.y+=t.vy,t.y>=GR&&(t.y=GR,t.vy=0,t.vx*=.8),t.vx*=.98,void(t.x=Math.max(30,Math.min(W-30,t.x)));t.ssj>0&&(t.ssj--,t.ki=Math.min(100,t.ki+.12)),
t.ki=Math.min(100,t.ki+.06),t.cd>0&&t.cd--,t.inv>0&&t.inv--;var o=t.y>=GR-.5;if(o&&(t.dj=0),t.blk=!1,"idle"==t.st&&n.b||(t.blkT=0),
"idle"==t.st)t.f=e.x>=t.x?1:-1,n.b&&o?(t.blk=!0,t.vx=0,t.blkT++):(t.vx=(n.r-n.l)*a,o&&n.u?t.vy=-13.5:o||!n.u||t.up0||t.dj||(t.dj=1,t.vy=-11.5,
ring(t.x,t.y-4,"#cfe8ff",.3),sfx("jump"))),t.up0=n.u,n.p?go(t,"punch"):n.k?go(t,"kick"):n.s&&t.ki>=8&&0==t.cd?(t.ki-=8,go(t,"shoot")):n.z&&t.ki>=30?(t.ki-=30,
go(t,"barrage")):n.m&&t.ki>=50?(t.ki-=50,go(t,"beam")):n.t&&t.ki>=20?(t.ki-=20,go(t,"tp")):n.x&&t.ki>=60&&0==t.ssj&&(t.ki-=60,
go(t,"trans"));else if("punch"==t.st)t.vx*=.8,t.t>=5&&t.t<=8&&strike(t,e,52,5,6,13),t.t>=16&&(t.st="idle");else if("kick"==t.st)t.vx*=.8,
t.t>=9&&t.t<=12&&strike(t,e,64,8,10,16),t.t>=24&&(t.st="idle");else if("shoot"==t.st)t.vx*=.8,6==t.t&&(projs.push({x:t.x+30*t.f,y:t.y-62,vx:9*t.f,o:t,c:t.d.bc,
r:9}),t.cd=16),t.t>=16&&(t.st="idle");else if("barrage"==t.st)t.vx*=.8,t.t>=6&&t.t<=30&&t.t%4==2&&projs.push({x:t.x+30*t.f,y:t.y-62+5*(7*t.t%5-2),vx:11*t.f,o:t,
c:t.d.bc,r:6,dm:3}),t.t>=38&&(t.st="idle");else if("beam"==t.st){if(t.vx=0,t.t>=31&&t.t<=52){var c=bth(t.t),i=t.y-58
;(e.x-t.x)*t.f>0&&e.y-100<i+c&&e.y>i-c&&hurt(t,e,1.3,3,8,!0)}t.t>=60&&(t.st="idle")}else if("tp"==t.st)if("tele"==t.d.kind){if(1==t.t){var r=e.x>=t.x?1:-1
;spark(t.x,t.y-55,"#9fe8ff",10),t.x=Math.max(30,Math.min(W-30,e.x+58*r)),t.f=-r,t.inv=12,spark(t.x,t.y-55,"#9fe8ff",10),burst(t.x,t.y-55,14,"#9fe8ff")}t.vx=0,
t.t>=14&&(t.st="idle")}else 1==t.t&&(t.vx=15*t.f),t.t<11?strike(t,e,58,7,10,16):t.vx*=.7,t.t>=16&&(t.st="idle");else"trans"==t.st?(t.vx=0,t.inv=2,
shake=Math.max(shake,2),t.t%4==0&&spark(t.x+30*(Math.random()-.5),t.y-10,"#ffe14a",2),t.t%3==0&&rock(t.x+70*(Math.random()-.5),GR),36==t.t&&(t.ssj=720,
spark(t.x,t.y-55,"#ffe14a",22),ring(t.x,t.y-55,"#ffe14a"),ring(t.x,t.y-30,"#fff"),ring(t.x,GR+2,"#ffe14a",.25),burst(t.x,t.y-55,26,"#ffe14a"),shake=10,flash=.7,
cracks.push({x:t.x,l:120})),t.t>=42&&(t.st="idle")):"hit"==t.st&&(t.vx*=.88,t.t>=t.hs&&(t.st="idle"));t.vy+=G,"beam"==t.st&&(t.vy=0),t.x+=t.vx,t.y+=t.vy,
t.y>=GR&&(t.vy>6&&dust(t.x,GR),t.y=GR,t.vy=0),t.x=Math.max(30,Math.min(W-30,t.x)),o&&Math.abs(t.vx)>.5&&(t.wk+=.12*Math.abs(t.vx)),
o&&Math.abs(t.vx)>2&&frame%5==0&&dust(t.x-8*t.f,GR),t.ssj>0&&frame%4==0&&sparks.push({x:t.x+40*(Math.random()-.5),y:t.y-10,vx:.8*(Math.random()-.5),
vy:-1.5-1.5*Math.random(),l:24,c:"#ffe14a"})}function sep(){var t=p2.x-p1.x;if(Math.abs(t)<28&&Math.abs(p1.y-p2.y)<60&&"ko"!=p1.st&&"ko"!=p2.st){
var e=(28-Math.abs(t))/2*(t>=0?1:-1);p1.x-=e,p2.x+=e}}function plIn(t){var e=t.in,n=src;e.l=Math.max(n.st.l,n.kb.l,n.gp.l),e.r=Math.max(n.st.r,n.kb.r,n.gp.r),
e.u=n.st.u||n.tb.u||n.kb.u||n.gp.u?1:0,e.b=n.st.b||n.tb.b||n.kb.b||n.gp.b?1:0,["p","k","s","m","t","x","z"].forEach(function(t){e[t]=press[t]>0?1:0,
press[t]>0&&press[t]--})}var gpPrev={};function pollGP(){var t=src.gp;if(t.l=0,t.r=0,t.u=0,t.b=0,navigator.getGamepads){var e,n=navigator.getGamepads(),a=null
;for(e=0;e<n.length;e++)if(n[e]&&n[e].connected){a=n[e];break}if(a){var o=a.axes[0]||0,c=a.axes[1]||0,i=a.buttons;if(Math.abs(o)>.25){
var r=Math.min(1,(Math.abs(o)-.25)/.6);o<0?t.l=r:t.r=r}d(14)&&(t.l=1),d(15)&&(t.r=1),(c<-.55||d(12)||d(6))&&(t.u=1),(c>.55||d(13)||d(4))&&(t.b=1);var l={0:"p",
1:"k",2:"s",3:"m",5:"t",7:"x"};for(var s in l){var f=d(+s);f&&!gpPrev[s]&&("fight"==mode?press[l[s]]=6:0!=s&&1!=s||start(selCh)),gpPrev[s]=f}}}function d(t){
return!(!i[t]||!i[t].pressed)}}function clr(t){for(var e in t.in)t.in[e]=0}function decide(t,e){var n=Math.abs(e.x-t.x),a=Math.random(),o=!1;t.mv=0,t.act="",
0==aiLv&&a<.35||(projs.forEach(function(n){n.o===e&&(n.x-t.x)*n.vx<0&&Math.abs(n.x-t.x)<200&&(o=!0)}),
"beam"==e.st&&e.t>=12&&e.t<45?t.act=t.ki>=20&&a<.6?"t":"u":o?a<.5?t.bt=24:t.act="u":"hit"==e.st&&n<75&&a<.7?t.act=a<.35?"k":"p":0==t.ssj&&t.ki>=60&&n>140&&a<.4?t.act="x":n>260?t.ki>=50&&a<.35?t.act="m":a<.5&&t.ki>=8?t.act="s":t.mv=1:n>110?a<.3&&t.ki>=8?t.act="s":a<.45&&t.ki>=20?t.act="t":a<.55&&t.ki>=50?t.act="m":a<.66&&t.ki>=30?t.act="z":t.mv=1:a<.35?t.act="p":a<.6?t.act="k":a<.72?t.bt=18:a<.82?t.mv=-1:a<.9?t.act="u":t.ki>=20&&(t.act="t"))
}function aiIn(t,e){var n=t.in;if(clr(t),"idle"==t.st){--t.dt<=0&&(decide(t,e),t.dt=AIP[aiLv][0]+(Math.random()*AIP[aiLv][1]|0));var a=e.x>=t.x?1:-1
;1==t.mv?a>0?n.r=1:n.l=1:-1==t.mv&&(a>0?n.l=1:n.r=1),t.bt>0&&(t.bt--,n.b=1),t.act&&(n[t.act]=1,t.act="")}}
var bS=document.getElementById("bs"),bM=document.getElementById("bm"),bT=document.getElementById("bt"),bX=document.getElementById("bx"),bD=document.getElementById("bd")
;function dimBtns(){if(p1&&"menu"!=mode){var t=net&&"guest"==net.role?p2:p1,e=t.ki;bS.classList.toggle("dim",e<8),bM.classList.toggle("dim",e<50),
bT.classList.toggle("dim",e<20),bX.classList.toggle("dim",e<60||t.ssj>0),bD.classList.toggle("dim",e<30)}}function step(){if(!paused){frame++,
sparks.forEach(function(t){t.x+=t.vx,t.y+=t.vy,t.vy+=1==t.d?-.02:.15,t.l--}),sparks=sparks.filter(function(t){return t.l>0}),rings.forEach(function(t){t.r+=t.v,
t.l--}),rings=rings.filter(function(t){return t.l>0}),bursts.forEach(function(t){t.l--}),bursts=bursts.filter(function(t){return t.l>0}),
cracks.forEach(function(t){t.l--}),cracks=cracks.filter(function(t){return t.l>0}),flash>0&&(flash=Math.max(0,flash-.06));var t=0,e=0
;if(p1&&("beam"==p1.st||"beam"==p2.st||"trans"==p1.st||"trans"==p2.st?t=1:(p1.ssj>0||p2.ssj>0)&&(t=.5),
e=p1.ssj>0||p2.ssj>0||"trans"==p1.st||"trans"==p2.st?1:0),fxI+=.08*(t-fxI),gold+=.05*(e-gold),texts.forEach(function(t){t.y-=.8,t.l--}),
texts=texts.filter(function(t){return t.l>0}),"menu"!=mode)if(frame%6==0&&dimBtns(),
net&&"guest"==net.role)guestStep();else if(freeze>0)freeze--;else if(fightT<50)fightT++;else{koT>0?(clr(p1),clr(p2)):net?(plIn(p1),remoteIn(p2)):(plIn(p1),
aiIn(p2,p1)),upd(p1,p2),upd(p2,p1),sep();for(var n=projs.length-1;n>=0;n--){var a=projs[n];a.x+=a.vx,frame%2==0&&sparks.push({x:a.x,y:a.y+8*(Math.random()-.5),
vx:.1*-a.vx,vy:Math.random()-.5,l:10,c:a.c});var o=a.o===p1?p2:p1
;"ko"!=o.st&&o.inv<=0&&Math.abs(a.x-o.x)<22&&a.y>o.y-105&&a.y<o.y+5?(hurt(a.o,o,a.dm||6,a.dm?3:5,a.dm?9:12,0,1),
projs.splice(n,1)):(a.x<-20||a.x>W+20)&&projs.splice(n,1)}[p1,p2].forEach(function(t){t.comboT>0&&(t.comboT--,0==t.comboT&&(t.combo=0)),t.pop>0&&t.pop--,
t.hpd=Math.max(t.hp,t.hpd-.35)}),"fight"==mode&&0==koT&&++timeF>=5940&&endMatch(),"fight"!=mode||"ko"!=p1.st&&"ko"!=p2.st||++koT>=100&&endMatch()}}}
function dot(t,e,n,a){cx.fillStyle=n,cx.beginPath(),cx.arc(t,e,a,0,7),cx.fill()}function orb(t,e,n,a){var o=cx.globalAlpha;cx.globalAlpha=.45*o,cx.fillStyle=a,
cx.beginPath(),cx.arc(t,e,1.8*n,0,7),cx.fill(),cx.globalAlpha=o,cx.beginPath(),cx.arc(t,e,n,0,7),cx.fill(),cx.fillStyle="#fff",cx.beginPath(),
cx.arc(t,e,.55*n,0,7),cx.fill()}function txt(t,e,n,a,o,c){cx.font=a+"px Impact,Arial Black,sans-serif",cx.textAlign=c||"center",cx.lineWidth=5,
cx.lineJoin="round",cx.strokeStyle="#1a0830",cx.strokeText(t,e,n),cx.fillStyle=o,cx.fillText(t,e,n)}function drawRings(){rings.forEach(function(t){
cx.globalAlpha=Math.max(0,t.l/14),cx.strokeStyle=t.c,cx.lineWidth=3,cx.beginPath(),t.sq?cx.ellipse(t.x,t.y,1.6*t.r,t.r*t.sq,0,0,7):cx.arc(t.x,t.y,t.r,0,7),
cx.stroke()}),cx.globalAlpha=1}function drawBursts(){bursts.forEach(function(t){var e=1-t.l/10,n=t.r*(1+1.8*e);cx.globalAlpha=t.l/10,cx.fillStyle=t.c,
cx.beginPath();for(var a=0;a<12;a++){var o=t.rot+a*Math.PI/6,c=a%2?.3*n:n,i=t.x+Math.cos(o)*c,r=t.y+Math.sin(o)*c;a?cx.lineTo(i,r):cx.moveTo(i,r)}
cx.closePath(),cx.fill()}),cx.globalAlpha=1}function flames(t,e,n,a,o){n=Math.max(2,Math.ceil(n/2)),cx.fillStyle=t;for(var c=0;c<n;c++){
var i=.25*frame+1.7*c,r=o/n*(c-(n-1)/2)*2,l=a*(.6+.4*Math.sin(i))+37*c%11;cx.beginPath(),cx.moveTo(r-9,-2),
cx.quadraticCurveTo(r-6+5*Math.sin(i),.5*-l,r+6*Math.sin(1.3*i),-l),cx.quadraticCurveTo(r+6+5*Math.sin(i),.5*-l,r+9,-2),cx.fill()}}
function crescent(t,e,n,a,o,c,i){var r=(a+o)/2;cx.fillStyle=i,cx.beginPath(),cx.arc(t,e,n,a,o),cx.arc(t-Math.cos(r)*c,e-Math.sin(r)*c,n,o,a,!0),cx.closePath(),
cx.fill()}var SKIN="#f8e0cf";function shade(t,e){var n=parseInt(t.slice(1),16),a=n>>8&255,o=255&n;function c(t){
return Math.max(0,Math.min(255,Math.round(e>0?t+(255-t)*e:t*(1+e))))}return"rgb("+c(n>>16)+","+c(a)+","+c(o)+")"}function ik(t,e,n,a,o,c){
var i=n-t,r=a-e,l=Math.sqrt(i*i+r*r)||1;o=Math.max(o,.52*l);var s=Math.sqrt(Math.max(0,o*o-l*l/4));return[t+i/2+-r/l*s*c,e+r/2+i/l*s*c]}
function tcap(t,e,n,a,o,c,i){var r=n-t,l=a-e,s=Math.sqrt(r*r+l*l)||1,f=-l/s,d=r/s,x=Math.atan2(d,f);cx.beginPath(),cx.moveTo(t+f*o/2,e+d*o/2),
cx.lineTo(n+f*c/2,a+d*c/2),cx.arc(n,a,c/2,x,x-Math.PI,!0),cx.lineTo(t-f*o/2,e-d*o/2),cx.arc(t,e,o/2,x-Math.PI,x-2*Math.PI,!0),cx.closePath(),cx.fillStyle=i,
cx.fill()}function armD(t,e,n,a,o){var c=a.style,i=a.col,r=a.acc,l=c?i:r,s=c?i:SKIN,f=c?"#f4f6ff":r,d=c?"#f4f6ff":SKIN;o&&(l=shade(l,-.3),s=shade(s,-.25),
f=shade(f,-.25),d=shade(d,-.25)),tcap(t[0],t[1],e[0],e[1],7.6,6.4,l),tcap(e[0],e[1],n[0],n[1],6.4,5.2,s),
tcap(n[0]+.34*(e[0]-n[0]),n[1]+.34*(e[1]-n[1]),n[0]+.06*(e[0]-n[0]),n[1]+.06*(e[1]-n[1]),6.8,6.4,f),dot(n[0],n[1],d,4.2)}function legD(t,e,n,a,o,c){
var i=a.style,r=a.col,l=i?"#f4f6ff":a.acc,s=o?shade(r,-.3):r,f=o?shade(l,-.3):l;tcap(t[0],t[1],e[0],e[1],11.5,10,s),tcap(e[0],e[1],n[0],n[1],10,8.2,s)
;var d=n[0]+.3*(e[0]-n[0]),x=n[1]+.3*(e[1]-n[1]);tcap(d,x,n[0],n[1],8.8,8.8,f),tcap(n[0],n[1],n[0]+8*c,n[1]+3.6,7.6,5.6,f),
i||tcap(d,x,d,x,9.6,9.6,o?shade("#ffd93b",-.3):"#ffd93b")}for(var ROCKS=[],ri=0;ri<8;ri++)ROCKS.push({x:131*ri%100/100,y:47*ri%45/100,s:6+ri%4*4,p:1.3*ri})
;var CRK=[[.08,.2,.3],[.3,.5,.7],[.58,.8,.92]],bgC=null,glC=null,vgC=null,bgW=0,bgH=0,bgG=0;function bgBuild(){var t,e=cx,n=W/2,a=GR-90;bgW=W,bgH=H,bgG=GR,
(bgC=document.createElement("canvas")).width=W,bgC.height=H,(glC=document.createElement("canvas")).width=W,glC.height=Math.max(1,GR),
(vgC=document.createElement("canvas")).width=W,vgC.height=H,(t=(cx=bgC.getContext("2d")).createLinearGradient(0,0,0,GR)).addColorStop(0,"#0c051c"),
t.addColorStop(.5,"#27103f"),t.addColorStop(1,"#5a1a6a"),cx.fillStyle=t,cx.fillRect(0,0,W,H),
(t=cx.createRadialGradient(n,a,10,n,a,.6*W)).addColorStop(0,"rgba(200,100,255,.4)"),t.addColorStop(1,"rgba(120,40,200,0)"),cx.fillStyle=t,cx.fillRect(0,0,W,GR),
cx.fillStyle="#1d0b33",cx.beginPath(),cx.moveTo(0,GR),[[.06,70],[.15,110],[.26,45],[.4,130],[.54,60],[.7,120],[.84,55],[1,100]].forEach(function(t){
cx.lineTo(W*t[0],GR-t[1])}),cx.lineTo(W,GR),cx.fill(),cx.fillStyle="#120622",cx.beginPath(),cx.moveTo(0,GR),
[[.04,40],[.12,70],[.2,30],[.33,85],[.46,28],[.62,70],[.76,26],[.9,78],[1,40]].forEach(function(t){cx.lineTo(W*t[0],GR-t[1])}),cx.lineTo(W,GR),cx.fill(),
cx.fillStyle="#1a0a2c",cx.strokeStyle="rgba(190,110,255,.35)",cx.lineWidth=1.5,ROCKS.forEach(function(t){var e=t.x*W,n=t.y*GR+20,a=t.s;cx.beginPath(),
cx.moveTo(e-a,n),cx.lineTo(e-.4*a,n-.7*a),cx.lineTo(e+.6*a,n-.5*a),cx.lineTo(e+a,n+.1*a),cx.lineTo(e+.2*a,n+.8*a),cx.lineTo(e-.7*a,n+.5*a),cx.closePath(),
cx.fill(),cx.stroke()}),(t=cx.createLinearGradient(0,GR-50,0,GR)).addColorStop(0,"rgba(160,70,210,0)"),t.addColorStop(1,"rgba(160,70,210,.35)"),cx.fillStyle=t,
cx.fillRect(0,GR-50,W,50),(t=cx.createLinearGradient(0,GR,0,H)).addColorStop(0,"#241032"),t.addColorStop(1,"#0a0412"),cx.fillStyle=t,cx.fillRect(0,GR,W,H-GR),
cx.fillStyle="#b060e0",cx.fillRect(0,GR,W,2),cx.fillStyle="rgba(200,120,255,.25)",cx.fillRect(0,GR+2,W,5),cx.strokeStyle="rgba(170,90,230,.4)",cx.lineWidth=1.6,
CRK.forEach(function(t){var e=W*t[0];cx.beginPath(),cx.moveTo(e,GR+4),cx.lineTo(e+10,GR+16),cx.lineTo(e+2,GR+26),cx.lineTo(e+14,GR+40),cx.stroke()}),
(t=(cx=glC.getContext("2d")).createRadialGradient(n,a,10,n,a,.6*W)).addColorStop(0,"rgba(220,130,255,.45)"),t.addColorStop(1,"rgba(120,40,200,0)"),
cx.fillStyle=t,cx.fillRect(0,0,W,GR),(t=(cx=vgC.getContext("2d")).createRadialGradient(W/2,H/2,.35*H,W/2,H/2,.72*W)).addColorStop(0,"rgba(0,0,0,0)"),
t.addColorStop(1,"rgba(6,0,18,.55)"),cx.fillStyle=t,cx.fillRect(0,0,W,H),cx=e}function bg(){bgC&&bgW===W&&bgH===H&&bgG===GR||bgBuild(),cx.drawImage(bgC,0,0),
fxI>.03&&(cx.globalAlpha=Math.min(1,fxI),cx.drawImage(glC,0,0),cx.globalAlpha=1),cracks.forEach(function(t){
cx.strokeStyle="rgba(255,170,255,"+Math.min(1,t.l/60)+")",cx.lineWidth=2;for(var e=-1;e<=1;e+=2){cx.beginPath(),cx.moveTo(t.x,GR+3)
;for(var n=1;n<=5;n++)cx.lineTo(t.x+e*n*(11+n%2*4),GR+3+7*n%9+3*n);cx.stroke()}}),gold>.01&&(cx.fillStyle="rgba(255,180,40,"+(.12*gold).toFixed(3)+")",
cx.fillRect(0,0,W,H))}
var HAIR2=[[[-15,6],[-31,-3,1],[-18,-9],[-31,-24,1],[-13,-20],[-19,-43,1],[-5,-27],[0,-52,1],[7,-28],[18,-46,1],[15,-20],[31,-30,1],[17,-6],[16,3],[9,-4],[1,-9],[-6,-4],[-11,-9]],[[-15,6],[-25,-10,1],[-15,-13],[-20,-37,1],[-8,-26],[-5,-60,1],[3,-31],[10,-54,1],[13,-24],[23,-36,1],[16,-8],[15,3],[8,-10],[2,-3],[-4,-10],[-10,-5]]]
;function drawHead(t,e,n,a,o){var c=HAIR2[t.style],i=.8*(e?1.1:1);function r(){cx.beginPath(),c.forEach(function(t,e){var c=(n+t[0]*i)*o,r=a+t[1]*i
;e?cx.lineTo(c,r):cx.moveTo(c,r)}),cx.closePath()}cx.lineJoin="round",cx.lineCap="round",dot((n-10)*o,a+2,shade(SKIN,-.12),2.6),cx.beginPath(),
cx.arc(n*o,a,11,0,7),cx.fillStyle=SKIN,cx.fill(),cx.strokeStyle=shade(SKIN,-.22),cx.lineWidth=1.2,cx.stroke(),r(),cx.fillStyle=e?curForm.hair:"#171a30",
cx.fill(),r(),cx.strokeStyle=e?curForm.edge:"#06060f",cx.lineWidth=1.4,cx.stroke(),cx.strokeStyle=e?curForm.hl:"#8e98d8",cx.lineWidth=1.5,c.forEach(function(t){
if(t[2]&&!(t[1]>-22)){var e=(n+.3*t[0]*i)*o,c=a+.2*t[1]*i,r=(n+.85*t[0]*i)*o,l=a+.88*t[1]*i,s=(n+.5*t[0]*i)*o,f=a+.5*t[1]*i;cx.beginPath(),cx.moveTo(e,c),
cx.quadraticCurveTo(s,f,r,l),cx.stroke()}})}function drawF(t,e){var n=void 0!==e,a=t.d,o=t.f,c=t.st,i=t.t,r=t.ssj>0||"trans"==c,l=a.style
;if(curForm=FORMS[t.fm||0],cx.save(),n&&(cx.globalAlpha=e),!n){var s=Math.max(.4,1-(GR-t.y)/200);cx.fillStyle="rgba(0,0,0,.45)",cx.beginPath(),
cx.ellipse(t.x,GR+4,28*s,6.5*s,0,0,7),cx.fill(),r&&(cx.fillStyle="rgba("+curForm.aura+",.3)",cx.beginPath(),cx.ellipse(t.x,GR+3,52,11,0,0,7),cx.fill())}
if(cx.translate(t.x,t.y),!n)if("trans"==c&&(cx.globalAlpha=.35,cx.fillStyle="#fff3a0",cx.fillRect(-18-.3*i,-420,36+.6*i,420),cx.globalAlpha=1,
cx.strokeStyle="rgba(255,225,70,"+Math.max(0,1-i/42)+")",cx.lineWidth=4,cx.beginPath(),cx.ellipse(0,0,2.2*i,.5*i,0,0,7),cx.stroke()),r){var f=frame%6<3?1:.88
;if(cx.fillStyle="rgba("+curForm.aura+",.22)",cx.beginPath(),cx.ellipse(0,-55,60*f,100*f,0,0,7),cx.fill(),flames(curForm.fl1,"",9,88,40),frame%3==0){
cx.strokeStyle="#bff4ff",cx.lineWidth=2;for(var d=0;d<2;d++){var x=60*(Math.random()-.5),h=-15-90*Math.random();cx.beginPath(),cx.moveTo(x,h),
cx.lineTo(x+22*(Math.random()-.5),h-10),cx.lineTo(x+22*(Math.random()-.5),h-22),cx.stroke()}}
}else"beam"!=c&&"shoot"!=c&&"tp"!=c&&"barrage"!=c||flames(a.bc+"cc",a.bc+"00",6,56,28)
;if(!n&&t.hp<=25&&t.hp>0&&!r&&(cx.fillStyle="rgba(255,60,40,"+(.1+.06*Math.sin(.3*frame)).toFixed(3)+")",cx.beginPath(),cx.ellipse(0,-55,46,86,0,0,7),
cx.fill()),"ko"==c&&cx.rotate(1.45*-o),!n&&"tp"==c&&"rush"==a.kind){cx.strokeStyle="rgba(255,255,255,.55)",cx.lineWidth=3;for(var u=0;u<6;u++)cx.beginPath(),
cx.moveTo(-o*(20+10*u),-10-15*u),cx.lineTo(-o*(80+22*u),-10-15*u),cx.stroke();cx.globalAlpha=.25,cx.fillStyle=a.bc,cx.fillRect(o>0?-90:20,-100,70,100),
cx.globalAlpha=1}!n&&"tp"==c&&"tele"==a.kind&&i<8&&(cx.globalAlpha=.5*(1-i/8),cx.fillStyle="#bff4ff",cx.fillRect(-6,-110,12,110),cx.globalAlpha=1)
;var p=[16,-54],m=[7,-50],v=[13,0],b=[-12,0],g=0,y=0,k=t.y<GR-2;if("idle"==c)if(k)v=[16,-14],b=[-10,-24],p=[18,-62],m=[-10,-56];else if(t.blk)p=[17,-86],
m=[11,-74],g=-2;else if(Math.abs(t.vx)>.5){var M=Math.sin(t.wk),S=Math.cos(t.wk);v=[15*M,-7*Math.max(0,S)],b=[-15*M,-7*Math.max(0,-S)],p=[14-7*M,-52],
m=[4+7*M,-50]}else p=[16,(y=1.5*Math.sin(.14*frame))-54],m=[7,-50+y];else if("punch"==c)m=[-4,-60],p=i<5?[4,-62]:i<11?[46,-72]:[18,-60],
g=i>=5&&i<11?4:0;else if("kick"==c)p=[10,-64],m=[-8,-60],v=i<8?[10,-30]:i<14?[54,-62]:[20,-20],
g=i>=8&&i<14?-4:0;else if("shoot"==c||"barrage"==c)p=i<6?[18,-62]:[40,-66],m=i<6?[14,-66]:[34,-60];else if("beam"==c)i<30?(p=[-6,-62],m=[-14,-66],
g=-3):(p=[38,-62],m=[32,-58],g=3);else if("tp"==c)"tele"==a.kind?(p=[8,-100],m=[-8,-50]):(p=[40,-60],m=[30,-52],v=[26,-6],b=[-22,0],g=8);else if("trans"==c){
var E=frame%2*3-1.5;p=[18+E,-40],m=[-18-E,-40],v=[16,0],b=[-16,0]}else"hit"==c?(p=[10,-86],m=[-14,-80],g=-8,v=[16,0],b=[-8,0]):"ko"==c&&(p=[-20,-72],m=[-6,-40],
v=[14,0],b=[-6,0]);var C=.5*g,T=-76+y,w=g,R=-91+y,F=a.col,L=a.acc,$=C*o,I=T,P=[m[0]*o,m[1]],A=[p[0]*o,p[1]],G=[b[0]*o,b[1]-5],H=[v[0]*o,v[1]-5]
;function j(t,e,n){armD(t,ik(t[0],t[1],e[0],e[1],15,o),e,a,n)}function q(t,e,n){legD(t,ik(t[0],t[1],e[0],e[1],21,-o),e,a,n,o)}if(cx.lineCap="round",
cx.lineJoin="round",q([-2*o,-46],G,!0),j([$,I+3],P,!0),tcap(0,-46,$,I+1,9,15.5,F),tcap(-3.4*o,-48,$-4.6*o,I+3,2.4,3,shade(F,.2)),l){var B=.47*$
;tcap($,I+1,B,-60,14,11,"#f4f6ff"),tcap(B-5.2,-60,B+5.2,-60,2.6,2.6,"#ffd24a"),tcap(-4.6,-47,4.6,-47,6.4,6.4,"#f4f6ff")}else cx.beginPath(),
cx.moveTo($-4.8,I-1),cx.lineTo($+4.8,I-1),cx.lineTo($,I+10),cx.closePath(),cx.fillStyle=L,cx.fill(),tcap(-5.4,-48.5,5.4,-48.5,5.8,5.8,L),
tcap(3*o,-48,5.5*o,-37,2.6,2.1,L);if(tcap($,I,w*o,R+10,6.2,5,SKIN),q([2*o,-46],H,!1),j([$,I+3],A,!1),l&&(cx.beginPath(),cx.ellipse($,I+1.5,6.6,5.2,0,0,7),
cx.fillStyle="#ffd24a",cx.fill(),cx.strokeStyle=shade("#ffd24a",-.3),cx.lineWidth=1.2,cx.stroke()),drawHead(a,r,w,R,o),"hit"==c&&i<3&&!n&&orb(0,-60,22,"#fff"),
!n){if("punch"==c&&i>=4&&i<13){var O=(i-4)/9;cx.save(),cx.scale(o,1),cx.globalAlpha=1-O,crescent(12+10*O,-64,34+14*O,-1,1,13*(1-.5*O),a.bc),
crescent(12+10*O,-64,32+14*O,-.9,.9,5,"#ffffff"),cx.restore()}if("kick"==c&&i>=8&&i<17){var N=(i-8)/9;cx.save(),cx.scale(o,1),cx.globalAlpha=1-N,
crescent(6,-30,48+14*N,-1.5,.15,15*(1-.4*N),a.bc),crescent(6,-30,46+14*N,-1.4,.05,5,"#ffffff"),cx.restore()}if("beam"==c)if(i<30){var D=4+.55*i,_=-14*o
;orb(_,-64,D,a.bc);for(var z=0;z<6;z++){var K=.35*frame+1.05*z,J=1.4*(30-i)+D+8;dot(_+Math.cos(K)*J,Math.sin(K)*J-64,"#fff",1.8)}cx.strokeStyle=a.bc,
cx.lineWidth=2,cx.beginPath(),cx.arc(_,-64,2.2*D+2*Math.sin(.5*frame),0,7),cx.stroke()}else if(i<=58){
var U=bth(i)*(.92+.08*Math.sin(1.3*frame)),X=22*o,Y=o>0?W-t.x+30:-t.x-30,V=Math.min(X,Y),Q=Math.abs(Y-X);cx.fillStyle=a.bc,cx.globalAlpha=.3,
cx.fillRect(V,-58-1.7*U,Q,3.4*U),cx.globalAlpha=.6,cx.fillRect(V,-58-U,Q,2*U),cx.globalAlpha=1,cx.fillStyle="#fff",cx.fillRect(V,-58-.5*U,Q,U),
cx.strokeStyle="rgba(255,255,255,.85)",cx.lineWidth=2;for(var Z=0;Z<1;Z++){cx.beginPath();for(var tt=0;tt<=Q;tt+=16){
var et=Math.sin(.06*tt-.8*frame+3.1*Z)*U*.75-58,nt=X+o*tt;tt?cx.lineTo(nt,et):cx.moveTo(nt,et)}cx.stroke()}cx.fillStyle="rgba(255,255,255,.9)"
;for(var at=0;at<6;at++){var ot=X+o*((25*frame+83*at)%Q),ct=Math.sin(5.3*at)*U*.8-58;cx.fillRect(ot-8,ct,16,2)}orb(34*o,-58,Math.max(6,.9*U),a.bc),
cx.strokeStyle="#fff",cx.lineWidth=2,cx.beginPath(),cx.arc(34*o,-58,1.1*U+4,0,7),cx.stroke(),i<46&&txt(0==l?"¡KAMEHAMEHA!":"¡GALICK GUN!",0,-138,20,a.bc)}}
cx.restore()}function sbar(t,e,n,a,o,c,i,r){function l(){cx.beginPath(),i?(cx.moveTo(t,e),cx.lineTo(t+n,e),cx.lineTo(t+n+8,e+a),
cx.lineTo(t+8,e+a)):(cx.moveTo(t+8,e),cx.lineTo(t+n+8,e),cx.lineTo(t+n,e+a),cx.lineTo(t,e+a)),cx.closePath()}function s(o,c){
var r=(n+8)*Math.max(0,Math.min(1,o));cx.fillStyle=c,cx.fillRect(i?t+n+8-r:t,e,r,a)}cx.save(),l(),cx.fillStyle="rgba(6,2,16,.85)",cx.fill(),cx.clip(),
void 0!==r&&s(r,"#ff8a3a"),s(o,c),cx.fillStyle="rgba(255,255,255,.3)",cx.fillRect(t,e,n+8,Math.max(1,.35*a)),cx.restore(),l(),cx.strokeStyle="#000",
cx.lineWidth=2,cx.stroke(),l(),cx.strokeStyle="rgba(255,255,255,.4)",cx.lineWidth=1,cx.stroke()}function hpc(t){return t>.5?"#5be36a":t>.25?"#ffd93b":"#ff4a3a"}
function portrait(t,e,n,a,o){cx.fillStyle="#000",cx.fillRect(t-3,e-3,n+6,n+6);var c=cx.createLinearGradient(t,e,t,e+n);c.addColorStop(0,"#6a2a8a"),
c.addColorStop(1,"#2a1240"),cx.fillStyle=c,cx.fillRect(t,e,n,n),cx.save(),cx.beginPath(),cx.rect(t,e,n,n),cx.clip();var i=n/66;cx.translate(t+n/2,e+.7*n),
cx.scale(o?-i:i,i);var r=a.ssj>0;curForm=FORMS[a.fm||0],drawHead(a.d,r,0,0,1),cx.restore(),cx.strokeStyle=r?"#ffd93b":"#caa04a",cx.lineWidth=2,
cx.strokeRect(t,e,n,n)}function comboFx(t,e,n){if(!(t.combo<2||t.comboT<=0)){var a=1+.05*Math.max(0,t.pop),o=Math.min(1,t.comboT/20);cx.save(),cx.globalAlpha=o,
cx.translate(e,n),cx.rotate(-.12),cx.scale(a,a),cx.fillStyle="#c4161c",cx.strokeStyle="#ffd93b",cx.lineWidth=2,cx.beginPath();for(var c=0;c<20;c++){
var i=c%2?24:38,r=c*Math.PI/10,l=Math.cos(r)*i*1.5,s=Math.sin(r)*i;c?cx.lineTo(l,s):cx.moveTo(l,s)}cx.closePath(),cx.fill(),cx.stroke(),
txt(t.combo+" Hits!",0,9,24,"#ffe14a"),cx.restore()}}function hud(){var t=Math.min(W/2-80,280);portrait(12,10,44,p1,!1),portrait(W-12-44,10,44,p2,!0),
sbar(64,12,t,16,p1.hp/100,hpc(p1.hp/100),!1,p1.hpd/100),sbar(64,32,.75*t,8,p1.ki/100,p1.ssj>0?"#ffd93b":"#4fc3ff",!1),
sbar(W-64-t-8,12,t,16,p2.hp/100,hpc(p2.hp/100),!0,p2.hpd/100),sbar(W-64-.75*t-8,32,.75*t,8,p2.ki/100,p2.ssj>0?"#ffd93b":"#4fc3ff",!0),
txt((p1.label||p1.d.name)+(p1.ssj>0?" SSJ":""),66,58,14,"#fff","left"),txt((p2.label||p2.d.name)+(p2.ssj>0?" SSJ":""),W-66,58,14,"#fff","right")
;var e=Math.max(0,99-Math.floor(timeF/60));cx.fillStyle="#120a24",cx.strokeStyle="#caa04a",cx.lineWidth=3,cx.beginPath(),cx.arc(W/2,28,22,0,7),cx.fill(),
cx.stroke(),txt(""+e,W/2,37,24,e<=10?"#ff6a5a":"#fff"),comboFx(p1,76,118),comboFx(p2,W-76,118)}function render(){cx.save(),
shake>.3?(cx.translate((Math.random()-.5)*shake*2,(Math.random()-.5)*shake*2),shake*=.85):shake=0,bg(),lobbyOn()?drawPreview():p1&&(drawF(p1),drawF(p2)),
projs.forEach(function(t){orb(t.x,t.y,t.r+1.5*Math.sin(.6*frame),t.c)}),drawRings(),drawBursts(),sparks.forEach(function(t){var e=Math.min(1,t.l/12)
;1==t.d?(cx.globalAlpha=.45*e,cx.fillStyle=t.c,cx.beginPath(),cx.arc(t.x,t.y,3,0,7),cx.fill()):2==t.d?(cx.globalAlpha=Math.min(1,t.l/20),cx.fillStyle=t.c,
cx.fillRect(t.x,t.y,5,5)):(cx.globalAlpha=e,cx.strokeStyle=t.c,cx.lineWidth=2.5,cx.beginPath(),cx.moveTo(t.x,t.y),cx.lineTo(t.x-2.4*t.vx,t.y-2.4*t.vy),
cx.stroke())}),cx.globalAlpha=1,cx.restore(),vgC&&cx.drawImage(vgC,0,0),flash>0&&(cx.globalAlpha=Math.min(1,flash),cx.fillStyle="#fff",cx.fillRect(0,0,W,H),
cx.globalAlpha=1),p1&&"menu"!=mode&&!lobbyOn()&&(hud(),drawTexts(),fightT<50&&txt("¡PELEA!",W/2,.35*H,54+4*Math.sin(.3*fightT),"#ffd93b"),
koT>0&&txt("¡K.O.!",W/2,.35*H,66,"#ff4a3a"))}var last=0,acc=0;function loop(t){var e=Math.min(100,t-last);last=t,acc+=e,pollGP();var n=lobbyOn()
;n!==lobbyLast&&(lobbyLast=n,fit());for(var a=0;acc>=16.67;)acc-=16.67,step(),a++,net&&"host"==net.role&&!net.over&&frame%2==0&&sendState()
;(a||needR)&&(needR=0,render()),requestAnimationFrame(loop)}function vib(t){try{navigator.vibrate&&navigator.vibrate(t)}catch(t){}}
document.querySelectorAll("#pad [data-k]").forEach(function(t){var e=t.dataset.k;t.addEventListener("pointerdown",function(n){n.preventDefault();try{
t.setPointerCapture(n.pointerId)}catch(t){}t.classList.add("on"),press[e]=6,vib(10)}),["pointerup","pointercancel"].forEach(function(e){
t.addEventListener(e,function(){t.classList.remove("on")})}),t.addEventListener("contextmenu",function(t){t.preventDefault()})}),function(){
var t=document.getElementById("bs"),e=document.getElementById("bm"),n=document.getElementById("bt"),a=document.getElementById("bx"),o=document.getElementById("bd"),c=null,i=0,r=0,l=""
;function s(t){t!==l&&(l=t,e.classList.toggle("hot","u"==t),n.classList.toggle("hot","l"==t),a.classList.toggle("hot","r"==t),o.classList.toggle("hot","d"==t),
t&&vib(6))}function f(e,n){if(e.pointerId===c){c=null,t.classList.remove("on");var a=l;s(""),n&&(press["u"==a?"m":"l"==a?"t":"r"==a?"x":"d"==a?"z":"s"]=6)}}
t.addEventListener("pointerdown",function(e){if(null===c){e.preventDefault(),c=e.pointerId;try{t.setPointerCapture(c)}catch(t){}t.classList.add("on"),
i=e.clientX,r=e.clientY,s(""),vib(8)}}),t.addEventListener("pointermove",function(t){if(t.pointerId===c){var e=t.clientX-i,n=t.clientY-r
;Math.sqrt(e*e+n*n)<22?s(""):n<0&&-n>.8*Math.abs(e)?s("u"):n>0&&n>.8*Math.abs(e)?s("d"):Math.abs(e)>.8*Math.abs(n)?s(e<0?"l":"r"):s("")}}),
t.addEventListener("pointerup",function(t){f(t,!0)}),t.addEventListener("pointercancel",function(t){f(t,!1)}),t.addEventListener("contextmenu",function(t){
t.preventDefault()})}(),function(){
var t=document.getElementById("zl"),e=document.getElementById("stk"),n=document.getElementById("knob"),a=document.getElementById("sd"),o=null,c=58,i=0,r=0,l=0,s=0
;function f(t,n){e.style.left=t-c+"px",e.style.top=n-c+"px"}function d(){if(null===o){var t=a.getBoundingClientRect();c=t.width/2||58,e.style.width=2*c+"px",
e.style.height=2*c+"px",f(t.left+c,t.top+c)}}function x(){o=null,e.classList.remove("act"),e.classList.add("ghost"),n.style.transform="";var t=src.st;t.l=0,
t.r=0,t.u=0,t.b=0,d()}function h(t){var e=t.clientX-i,a=t.clientY-r,o=Math.sqrt(e*e+a*a),l=.6*c,s=e,f=a;o>l&&(s=e/o*l,f=a/o*l),
n.style.transform="translate("+s+"px,"+f+"px)";var d=e/c,x=a/c,h=src.st;if(h.l=0,h.r=0,Math.abs(d)>.15){var u=Math.min(1,(Math.abs(d)-.15)/.35);d<0?h.l=u:h.r=u}
h.u=x<-.3&&-x>.55*Math.abs(d)?1:0,h.b=x>.3&&x>.55*Math.abs(d)?1:0}t.addEventListener("pointerdown",function(n){if(null===o){n.preventDefault(),o=n.pointerId
;try{t.setPointerCapture(o)}catch(t){}
i=n.clientX,r=n.clientY,l=Date.now(),s=0,f(Math.max(.8*c,Math.min(.5*innerWidth,i)),Math.max(.8*c,Math.min(innerHeight-.8*c,r))),e.classList.remove("ghost"),
e.classList.add("act"),h(n)}}),t.addEventListener("pointermove",function(t){
t.pointerId===o&&(s=Math.max(s,Math.sqrt((t.clientX-i)*(t.clientX-i)+(t.clientY-r)*(t.clientY-r))),h(t))}),t.addEventListener("pointerup",function(t){
if(t.pointerId===o){var e=Date.now()-l<220&&s<14;x(),e&&(src.tb.u=1,vib(8),setTimeout(function(){src.tb.u=0},110))}}),
t.addEventListener("pointercancel",function(t){t.pointerId===o&&x()}),t.addEventListener("contextmenu",function(t){t.preventDefault()}),window.rstStick=x,
window.dockStick=d,setInterval(d,400),d()}();var KM={ArrowLeft:"l",a:"l",ArrowRight:"r",d:"r",ArrowUp:"u",w:"u",ArrowDown:"b",s:"b",j:"p",k:"k",l:"s",u:"m",
i:"t",o:"x",h:"z"};addEventListener("keydown",function(t){if(!t.target||"INPUT"!=t.target.tagName){var e=KM[t.key];e&&(t.preventDefault(),
"lrub".indexOf(e)>=0?src.kb[e]=1:t.repeat||(press[e]=6))}}),addEventListener("keyup",function(t){var e=KM[t.key];e&&"lrub".indexOf(e)>=0&&(src.kb[e]=0)}),
addEventListener("blur",function(){for(var t in window.rstStick(),src.kb)src.kb[t]=0;src.tb.u=0,src.tb.b=0})
;var fsbs=document.querySelectorAll(".fsb"),de=document.documentElement,noAuto=!1;function isFS(){
return document.fullscreenElement||document.webkitFullscreenElement}function lockLand(){try{
screen.orientation&&screen.orientation.lock&&screen.orientation.lock("landscape").catch(function(){})}catch(t){}}function goLand(){
var t=de.requestFullscreen||de.webkitRequestFullscreen;if(t&&!isFS()){var e;try{e=t.call(de)}catch(t){}e&&e.then?e.then(lockLand).catch(function(){}):lockLand()
}else lockLand()}function toggleFS(){if(isFS()){noAuto=!0;var t=document.exitFullscreen||document.webkitExitFullscreen;t&&t.call(document);try{
screen.orientation.unlock()}catch(t){}}else{
if(noAuto=!1,!de.requestFullscreen&&!de.webkitRequestFullscreen)return void toast("Gira el teléfono en horizontal para jugar");goLand()}}
fsbs.forEach(function(t){t.addEventListener("click",toggleFS)}),coarse&&(["pointerup","touchend","click"].forEach(function(t){
document.addEventListener(t,function(){noAuto||isFS()||goLand()},!0)}),lockLand()),["fullscreenchange","webkitfullscreenchange"].forEach(function(t){
document.addEventListener(t,function(){setTimeout(fit,150),setTimeout(fit,500)})}),addEventListener("resize",fit),
addEventListener("orientationchange",function(){setTimeout(fit,200),setTimeout(fit,600)}),document.addEventListener("contextmenu",function(t){t.preventDefault()
});var ME=null,ws=null,net=null,pendLogin=null,kicked=!1,duelCh="goku",inv=null,ST=["idle","punch","kick","shoot","beam","tp","trans","hit","ko","barrage"]
;function $(t){return document.getElementById(t)}function loadLocal(){try{return JSON.parse(localStorage.getItem("dsf_acc"))}catch(t){return null}}
function saveLocal(){if(ME)try{localStorage.setItem("dsf_acc",JSON.stringify({name:ME.name,id:ME.id,token:ME.token,coins:ME.coins,
friends:ME.friends.map(function(t){return t.id})}))}catch(t){}}function send(t){ws&&1===ws.readyState&&ws.send(JSON.stringify(t))}function toast(t){
var e=$("toast");e.textContent=t,e.style.display="block",clearTimeout(toast.h),toast.h=setTimeout(function(){e.style.display="none"},3500)}function refreshMe(){
ME&&($("av").textContent=ME.name.charAt(0).toUpperCase(),$("mn").textContent=ME.name,$("mid").textContent=ME.id,$("mc").textContent=ME.coins,
$("myid2").textContent=ME.id)}function showGain(t,e){$("sub").textContent+=(t>0?" +"+t+" monedas.":"")+" Tienes "+e+" monedas."}function doLogin(t){
var e=(t.friends||[]).map(function(t){return"string"==typeof t?t:t.id});send({t:"login",name:t.name,token:t.token||"",id:t.id||"",coins:t.coins,friends:e})}
function connect(){var t,e=("https:"==location.protocol?"wss://":"ws://")+location.host;try{t=ws=new WebSocket(e)}catch(t){return void setTimeout(connect,2500)}
t.onopen=function(){var t=pendLogin||ME||loadLocal();t?doLogin(t):$("lmsg").textContent=""},t.onmessage=function(t){var e;try{e=JSON.parse(t.data)}catch(t){
return}onNet(e)},t.onclose=function(){ws===t&&(ws=null),net&&!net.over&&"fight"==mode&&netLost(),kicked||setTimeout(connect,2e3)},t.onerror=function(){}}
function onNet(t){switch(t.t){case"me":pendLogin=null,ME={name:t.name,id:t.id,token:t.token,coins:t.coins,friends:t.friends||[]},
t.own&&(t.own.forEach(function(t){own[t]=1}),saveOwn()),saveLocal(),refreshMe(),renderFriends(),$("lg").style.display="none",$("lmsg").textContent="";break
;case"err":if($("fcan").style.display="none",$("fmm").textContent="",ME)toast(t.m);else if($("lmsg").textContent=t.m,pendLogin=null,"taken"==t.x)try{
localStorage.removeItem("dsf_acc")}catch(t){}"kick"==t.x&&(kicked=!0,ME=null,net&&!net.over&&"fight"==mode&&netLost(),$("lg").style.display="flex",
$("lmsg").textContent=t.m+". Recarga la página para volver a entrar.");break;case"ok":toast(t.m),$("fmsg").textContent=t.m;break;case"friends":
ME&&(ME.friends=t.list,saveLocal(),renderFriends());break;case"st":$("fmsg").textContent=t.m,t.x&&($("fcan").style.display="none");break;case"inv":showInvite(t)
;break;case"invx":$("iv").style.display="none",inv=null;break;case"room":startNet(t);break;case"gi":net&&"host"==net.role&&(net.rin=t.i);break;case"gs":
net&&"guest"==net.role&&!net.over&&"fight"==mode&&applySnap(t.s);break;case"end":onEnd(t);break;case"left":onLeft(t);break;case"daily":ME&&(ME.coins=t.coins,
saveLocal(),refreshMe()),toast("Recompensa diaria: +"+t.gain+" monedas"),sfx("coin");break;case"coins":if(ME&&(ME.coins=t.coins,saveLocal(),refreshMe()),
t.bought){own[t.bought]=1,saveOwn();for(var e=0;e<FORMS.length;e++)FORMS[e].id==t.bought&&equip(e);$("fmm").textContent="¡Forma desbloqueada!",sfx("coin")
}else"over"!=mode||net||showGain(t.gain,t.coins);renderForms()}}function renderFriends(){var t=$("fl");t.textContent="";var e=0
;if((ME&&ME.friends||[]).forEach(function(t){t.on&&e++}),$("fcnt").textContent=e||"",!ME||!ME.friends||!ME.friends.length){var n=document.createElement("p")
;return n.className="mut",n.textContent="Aún no tienes amigos. Pídele su ID y agrégalo.",void t.appendChild(n)}ME.friends.forEach(function(e){
var n=document.createElement("div");n.className="fr";var a=document.createElement("i");a.className="dt"+(e.on?e.busy?" bz":" on":"")
;var o=document.createElement("span");o.className="fn",o.textContent=e.name;var c=document.createElement("button");c.className="wb sm cut",
c.textContent=e.busy?"Ocupado":e.on?"Retar":"Offline",c.disabled=!e.on||e.busy,c.onclick=function(){challenge(e.id)},n.appendChild(a),n.appendChild(o),
n.appendChild(c),t.appendChild(n)})}function challenge(t){send({t:"chal",id:t,ch:duelCh}),$("fmsg").textContent="Enviando reto...",
$("fcan").style.display="inline-flex"}function setDuel(t){duelCh=t,$("dg").classList.toggle("on","goku"==t),$("dv").classList.toggle("on","vegeta"==t)}
function showInvite(t){"fight"!=mode?(inv=t,$("ivt").textContent=t.name+" te reta",
$("ivs").textContent="Quiere pelear contigo 1 contra 1. Peleas como "+CH[duelCh].name+" (cámbialo en Amigos).",$("iv").style.display="flex"):send({t:"dec",
id:t.from})}function startNet(t){var e="host"==t.role;net={role:e?"host":"guest",rin:null,over:!1,last:"",opp:t.opp},p1=mk(CH[t.hch],.25*W,1,e),
p2=mk(CH[t.gch],.75*W,-1,!e),e?p1.fm=myForm:p2.fm=myForm,paused=!1,p1.label=e?ME.name:t.opp,p2.label=e?t.opp:ME.name,projs=[],sparks=[],rings=[],bursts=[],
cracks=[],texts=[],fightT=0,koT=0,timeF=0,freeze=0,mode="fight";var n=CH[e?t.hch:t.gch];for(var a in $("lbm").textContent=n.beam,$("lbt").textContent=n.tpn,
press)press[a]=0;ov.style.display="none",$("fr").style.display="none",$("iv").style.display="none",inv=null,document.body.classList.add("fighting"),
document.body.classList.add("net")}function remoteIn(t){var e=t.in,n=net.rin;for(var a in e)e[a]=0;n&&(e.l=n[0],e.r=n[1],e.u=n[2],e.b=n[3],e.p=n[4],e.k=n[5],
e.s=n[6],e.m=n[7],e.t=n[8],e.x=n[9],e.z=n[10]||0)}function packF(t){function e(t){return Math.round(10*t)/10}
return[e(t.x),e(t.y),e(t.vx),e(t.vy),t.f,e(t.hp),e(t.ki),ST.indexOf(t.st),t.t,t.hs,t.blk?1:0,t.ssj,t.inv,Math.round(100*t.wk)/100,t.combo,t.comboT,t.pop]}
function sendState(){var t=projs.map(function(t){return[Math.round(t.x),Math.round(t.y),t.vx,t.o===p1?0:1]});send({t:"gs",s:{a:packF(p1),b:packF(p2),p:t,
fT:fightT,kT:koT,tF:timeF}})}function aF(t,e){var n=t.st,a=t.hp,o=t.ssj;t.x=e[0],t.y=e[1],t.vx=e[2],t.vy=e[3],t.f=e[4],t.hp=e[5],t.ki=e[6],
t.st=ST[e[7]]||"idle",t.t=e[8],t.hs=e[9],t.blk=!!e[10],t.ssj=e[11],t.inv=e[12],t.wk=e[13],t.combo=e[14],t.comboT=e[15],t.pop=e[16],
"hit"==t.st&&"hit"!=n&&a-t.hp>=3&&(spark(t.x,t.y-60,"#ffcf5a",13),ring(t.x,t.y-60,"#fff4a8"),burst(t.x,t.y-60,16,"#ff4a2a"),burst(t.x,t.y-60,9,"#ffffff"),
shake=7),"ko"==t.st&&"ko"!=n&&(flash=.85,shake=10,cracks.push({x:t.x,l:120})),t.st!=n&&sfxState(t.st),"hit"==t.st&&"hit"!=n&&a-t.hp>=3&&(sfx("hit"),
txtPop(t.x,t.y-105,""+Math.round(a-t.hp),"#ffe14a")),"hit"==t.st&&"hit"!=n&&a-t.hp<.5&&(txtPop(t.x,t.y-120,"¡PARRY!","#9fe8ff",22),sfx("parry")),
t.hp<=25&&t.hp>0&&a>25&&(txtPop(t.x,t.y-125,"¡FURIA!","#ff6a4a",24),sfx("rage")),t.ssj>0&&o<=0&&(spark(t.x,t.y-55,"#ffe14a",22),ring(t.x,t.y-55,"#ffe14a"),
ring(t.x,t.y-30,"#fff"),ring(t.x,GR+2,"#ffe14a",.25),burst(t.x,t.y-55,26,"#ffe14a"),shake=10,flash=.7,cracks.push({x:t.x,l:120})),
"tp"==t.st&&"tp"!=n&&"tele"==t.d.kind&&(spark(t.x,t.y-55,"#9fe8ff",10),burst(t.x,t.y-55,14,"#9fe8ff"))}function applySnap(t){aF(p1,t.a),aF(p2,t.b),
projs=t.p.map(function(t){var e=t[3]?p2:p1;return{x:t[0],y:t[1],vx:t[2],c:e.d.bc,r:9,o:e}}),fightT=t.fT,koT=t.kT,timeF=t.tF}var tmpF={in:{l:0,r:0,u:0,b:0,p:0,
k:0,s:0,m:0,t:0,x:0,z:0}};function sendIn(){var t=tmpF.in;plIn(tmpF);var e=[+t.l.toFixed(2),+t.r.toFixed(2),t.u,t.b,t.p,t.k,t.s,t.m,t.t,t.x,t.z],n=e.join()
;n!==net.last&&(net.last=n,send({t:"gi",i:e}))}function guestStep(){net.over||sendIn(),projs.forEach(function(t){t.x+=t.vx}),[p1,p2].forEach(function(t){t.t++,
t.x+=t.vx,t.vy+=G,t.y+=t.vy,t.y>=GR&&(t.y=GR,t.vy=0),t.x=Math.max(30,Math.min(W-30,t.x)),t.comboT>0&&(t.comboT--,0==t.comboT&&(t.combo=0)),t.pop>0&&t.pop--,
t.hpd=Math.max(t.hp,t.hpd-.35)})}function resultSent(t,e){net?"host"!=net.role||net.over||(net.over=!0,send({t:"over",win:t===p1?"host":"guest"})):send({t:"ai",
win:t===e})}function onEnd(t){ME&&(ME.coins=t.coins,saveLocal(),refreshMe()),net&&(net.over=!0,"over"!=mode&&endMatch("guest"==t.win?p2:p1),
showGain(t.gain,t.coins))}function onLeft(t){ME&&null!=t.coins&&(ME.coins=t.coins,saveLocal(),refreshMe()),net&&!net.over&&(net.over=!0,
"fight"==mode&&(mode="over",$("tt").textContent="¡Ganaste!",$("sub").textContent="Tu rival salió de la pelea.",ov.style.display="flex",
document.body.classList.remove("fighting"),showGain(t.gain,t.coins)))}function netLost(){net.over=!0,mode="over",$("tt").textContent="Conexión perdida",
$("sub").textContent="Se cortó la conexión con el servidor.",ov.style.display="flex",document.body.classList.remove("fighting")}function quitFight(){paused=!1,
$("ps").style.display="none",net&&!net.over&&send({t:"leave"}),net=null,document.body.classList.remove("net"),document.body.classList.remove("fighting"),
p1=mk(CH.goku,.3*W,1,!1),p2=mk(CH.vegeta,.7*W,-1,!1),projs=[],sparks=[],rings=[],bursts=[],cracks=[],texts=[],mode="menu",
$("tt").textContent="Dragon Stick Fighters",$("sub").textContent="Elige tu luchador",ov.style.display="flex"}function copyId(){if(ME)try{
navigator.clipboard.writeText(ME.id).then(function(){toast("ID copiado: "+ME.id)},function(){toast("Tu ID es "+ME.id)})}catch(t){toast("Tu ID es "+ME.id)}}
$("lgo").onclick=function(){var t=$("lname").value.split(" ").filter(Boolean).join(" ").slice(0,12)
;if(t.length<2)$("lmsg").textContent="Escribe un nombre de al menos 2 letras";else{var e=loadLocal()
;pendLogin=e&&e.name&&e.name.toLowerCase()==t.toLowerCase()?e:{name:t,token:""},ws&&1===ws.readyState?($("lmsg").textContent="Entrando...",
doLogin(pendLogin)):$("lmsg").textContent="Conectando con el servidor..."}},$("lname").addEventListener("keydown",function(t){"Enter"==t.key&&$("lgo").click()
}),$("bfr").onclick=function(){ME&&(renderFriends(),$("fmsg").textContent="",$("fcan").style.display="none",$("fr").style.display="flex",send({t:"frl"}))},
$("fback").onclick=function(){$("fr").style.display="none"},$("fadd").onclick=function(){var t=$("fid").value.trim().toUpperCase();6==t.length?(send({t:"addf",
id:t}),$("fid").value=""):$("fmsg").textContent="El ID tiene 6 letras o números"},$("dg").onclick=function(){setDuel("goku")},$("dv").onclick=function(){
setDuel("vegeta")},$("fcan").onclick=function(){send({t:"canc"}),$("fcan").style.display="none",$("fmsg").textContent=""},$("iva").onclick=function(){
inv&&(send({t:"acc",id:inv.from,ch:duelCh}),$("iv").style.display="none",inv=null)},$("ivd").onclick=function(){inv&&send({t:"dec",id:inv.from}),
$("iv").style.display="none",inv=null},$("ex").onclick=quitFight,$("rotb").onclick=function(){noAuto=!1,goLand()},$("blo").onclick=function(){try{
localStorage.removeItem("dsf_acc")}catch(t){}ME=null,ws&&ws.close(),$("lg").style.display="flex",$("lname").value="",$("lmsg").textContent=""},
$("mid").onclick=copyId,$("myid2").onclick=copyId,setInterval(function(){send({t:"p"})},25e3);var sv0=loadLocal();sv0&&sv0.name&&($("lname").value=sv0.name,
$("lmsg").textContent="Entrando..."),connect();var selCh="goku",lobbyF=null;function lobbyOn(){return"fight"!=mode&&"none"!=ov.style.display}
var lobbyLast=!0,HF=[[[0,-46],[5,-30],[13,-44],[14,-27],[26,-36],[19,-15],[31,-13],[17,0],[16,6],[11,-6],[7,-2],[4,-8],[0,-3]],[[0,-58],[6,-34],[12,-52],[13,-28],[22,-44],[17,-14],[16,6],[9,-10],[0,-3]]]
;function headF(t,e,n){var a,o=HF[t.style],c=o.slice(),i=.85*(e?1.1:1);for(a=o.length-2;a>=0;a--)c.push([-o[a][0],o[a][1]]);function r(){cx.beginPath(),
c.forEach(function(t,e){var a=t[0]*i,o=n+t[1]*i;e?cx.lineTo(a,o):cx.moveTo(a,o)}),cx.closePath()}cx.lineJoin="round",cx.lineCap="round",cx.beginPath(),
cx.arc(0,n,11.5,0,7),cx.fillStyle=SKIN,cx.fill(),cx.strokeStyle=shade(SKIN,-.22),cx.lineWidth=1.2,cx.stroke(),r(),cx.fillStyle=e?curForm.hair:"#171a30",
cx.fill(),r(),cx.strokeStyle=e?curForm.edge:"#06060f",cx.lineWidth=1.4,cx.stroke(),cx.strokeStyle=e?curForm.hl:"#8e98d8",cx.lineWidth=1.5,
[[5,-30,12,-44],[-5,-30,-12,-44],[14,-27,25,-35],[-14,-27,-25,-35],[0,-34,0,-45]].forEach(function(t){cx.beginPath(),cx.moveTo(t[0]*i,n+t[1]*i*.6),
cx.lineTo(t[2]*i,n+t[3]*i*.92),cx.stroke()})}function drawFront(t){var e=t.d,n=e.style,a=t.ssj>0,o=e.col,c=e.acc;curForm=FORMS[t.fm||0],cx.save(),
cx.translate(t.x,t.y),cx.fillStyle="rgba(0,0,0,.45)",cx.beginPath(),cx.ellipse(0,4,40,7,0,0,7),cx.fill(),cx.scale(.95,.95)
;var i=frame%6<3?1:.9,r=a?curForm.aura:"120,190,255";cx.fillStyle="rgba("+r+","+(a?.25:.12)+")",cx.beginPath(),cx.ellipse(0,-60,62*i,106*i,0,0,7),cx.fill(),
a?(flames(curForm.fl1,"",9,92,42),flames("rgba(255,255,220,.6)","rgba(255,220,60,0)",5,56,22)):flames(e.bc+"88",e.bc+"00",6,70,34),cx.fillStyle=a?"#fff6a8":e.bc
;for(var l=0;l<9;l++){var s=-(.9*frame+29*l)%130,f=47*l%70-35+5*Math.sin(.05*frame+l);cx.globalAlpha=Math.max(0,1+s/130),cx.fillRect(f,s,2.5,2.5)}
cx.globalAlpha=1,cx.lineCap="round",cx.lineJoin="round",[-1,1].forEach(function(t){legD([5.5*t,-48],[12*t,-27],[16*t,-6],e,!1,.8*t)})
;var d=1.2*Math.sin(.07*frame);cx.save(),cx.translate(0,d),tcap(0,-48,0,-74,9.5,17,o),tcap(-4,-50,-6,-72,2.4,3,shade(o,.2)),
n?(tcap(0,-73,0,-58,16,12,"#f4f6ff"),tcap(-6,-58,6,-58,2.6,2.6,"#ffd24a"),tcap(-5.2,-49,5.2,-49,6.4,6.4,"#f4f6ff"),[-1,1].forEach(function(t){cx.beginPath(),
cx.ellipse(14*t,-74,6.6,5,0,0,7),cx.fillStyle="#ffd24a",cx.fill(),cx.strokeStyle=shade("#ffd24a",-.3),cx.lineWidth=1.2,cx.stroke()})):(cx.beginPath(),
cx.moveTo(-5.4,-75),cx.lineTo(5.4,-75),cx.lineTo(0,-63),cx.closePath(),cx.fillStyle=c,cx.fill(),tcap(-6,-51.5,6,-51.5,5.8,5.8,c),
tcap(3.5,-50,5.5,-40,2.6,2.1,c)),tcap(0,-76,0,-82,6.2,5,SKIN),[-1,1].forEach(function(t){armD([13*t,-73],[20*t,-57],[18*t,-41],e,!1)}),headF(e,a,-91),
cx.restore(),cx.restore()}function drawPreview(){lobbyF&&lobbyF.d===CH[selCh]||(lobbyF=mk(CH[selCh],.5*W,1,!1))
;var t=.5*W,e=W>600?GR:Math.round(.6*H),n=Math.min(2.2,H/260);lobbyF.x=t,lobbyF.y=GR,lobbyF.fm=myForm,lobbyF.ssj=Math.floor(frame/240)%2?9999:0
;var a=.75+.25*Math.sin(.05*frame);cx.fillStyle="rgba(255,170,60,"+(.22*a).toFixed(3)+")",cx.beginPath(),cx.ellipse(t,e+8,110,18,0,0,7),cx.fill(),
cx.strokeStyle="rgba(255,217,59,"+(.5*a).toFixed(3)+")",cx.lineWidth=2,cx.beginPath(),cx.ellipse(t,e+8,96,14,0,0,7),cx.stroke(),cx.save(),cx.translate(t,e),
cx.scale(n,n),cx.translate(-t,-GR),drawFront(lobbyF),cx.restore()}function setSel(t){selCh=t;var e=CH[t];$("pname").textContent=e.name,
$("ptrait").textContent="Rayo "+e.beam+" · "+("tele"==e.kind?"Teletransporte":"Embestida"),$("spw").style.width=Math.round(e.pow/1.2*100)+"%",
$("ssp").style.width=Math.round(e.spd/3.6*100)+"%",setDuel(t);try{localStorage.setItem("dsf_ch",t)}catch(t){}}$("pprev").onclick=function(){
setSel("goku"==selCh?"vegeta":"goku")},$("pnext").onclick=function(){setSel("goku"==selCh?"vegeta":"goku")},$("play").onclick=function(){start(selCh)},
$("bhow").onclick=function(){$("hw").style.display="flex"},$("hwc").onclick=function(){$("hw").style.display="none"};var ch0=null;try{
ch0=localStorage.getItem("dsf_ch")}catch(t){}setSel("vegeta"==ch0?"vegeta":"goku");var FORMS=[{id:"gold",name:"SSJ Dorado",cost:0,hair:"#ffd91a",edge:"#c98a00",
hl:"#fffbd0",aura:"255,225,80",fl1:"rgba(255,240,110,.85)"},{id:"blue",name:"SSJ Azul",cost:150,hair:"#3fc8ff",edge:"#0a6a9a",hl:"#e0f8ff",aura:"80,200,255",
fl1:"rgba(120,215,255,.85)"},{id:"rose",name:"SSJ Rosé",cost:250,hair:"#ff86c0",edge:"#a8366e",hl:"#ffe0f0",aura:"255,130,190",fl1:"rgba(255,150,205,.85)"},{
id:"ui",name:"Instinto Superior",cost:400,hair:"#dfe6f4",edge:"#7a869f",hl:"#ffffff",aura:"210,225,255",fl1:"rgba(225,235,255,.85)"}];curForm=FORMS[0];var own={
gold:1},myForm=0;try{var _o=JSON.parse(localStorage.getItem("dsf_own"));_o&&_o.forEach&&_o.forEach(function(t){own[t]=1})}catch(t){}try{
for(var _f=localStorage.getItem("dsf_form"),_i=0;_i<FORMS.length;_i++)FORMS[_i].id==_f&&own[_f]&&(myForm=_i)}catch(t){}function saveOwn(){try{
localStorage.setItem("dsf_own",JSON.stringify(Object.keys(own)))}catch(t){}}function equip(t){myForm=t;try{localStorage.setItem("dsf_form",FORMS[t].id)
}catch(t){}renderForms()}function randForm(){var t=[];return FORMS.forEach(function(e,n){own[e.id]&&t.push(n)}),t.length?t[Math.random()*t.length|0]:0}
function renderForms(){var t=$("fml");t.textContent="",$("fmc").textContent=ME?ME.coins:0,FORMS.forEach(function(e,n){var a=document.createElement("div")
;a.className="fr";var o=document.createElement("span");o.className="fn",o.textContent=e.name;var c=document.createElement("button");c.className="wb sm cut",
own[e.id]?myForm===n?(c.textContent="Equipada",c.disabled=!0):(c.textContent="Elegir",c.onclick=function(){equip(n)}):(c.textContent="Comprar "+e.cost,
c.onclick=function(){send({t:"buy",id:e.id}),$("fmm").textContent="Comprando..."}),a.appendChild(o),a.appendChild(c),t.appendChild(a)})}
function txtPop(t,e,n,a,o){texts.push({x:t,y:e,s:n,c:a,l:40,z:o||0})}function drawTexts(){texts.forEach(function(t){cx.globalAlpha=Math.min(1,t.l/14),
txt(t.s,t.x,t.y,t.z||18,t.c)}),cx.globalAlpha=1}$("bfm").onclick=function(){renderForms(),$("fmm").textContent="",$("fm").style.display="flex"},
$("fmb").onclick=function(){$("fm").style.display="none"};var AIN=["Fácil","Normal","Difícil"],AIP=[[24,30],[10,14],[5,8]];function setAi(t){aiLv=t,
$("pmode").textContent="IA: "+AIN[t]+" ▸";try{localStorage.setItem("dsf_ai",""+t)}catch(t){}}$("pmode").onclick=function(){setAi((aiLv+1)%3)};var ai0=null;try{
ai0=parseInt(localStorage.getItem("dsf_ai"),10)}catch(t){}setAi(ai0>=0&&ai0<=2?ai0:1),$("pz").onclick=function(){net||"fight"!=mode||(paused=!0,
$("ps").style.display="flex")},$("pcont").onclick=function(){for(var t in paused=!1,$("ps").style.display="none",press)press[t]=0
;window.rstStick&&window.rstStick()},$("pquit").onclick=function(){paused=!1,$("ps").style.display="none",quitFight()},
document.addEventListener("visibilitychange",function(){!document.hidden||"fight"!=mode||net||paused||$("pz").onclick()});var snd_on=!0,AC=null,sfxT={};try{
snd_on="0"!==localStorage.getItem("dsf_snd")}catch(t){}
var SPK='<svg class="ico" viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16 9a4 4 0 010 6M18.5 6.5a8 8 0 010 11"/></svg>',MUT='<svg class="ico" viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M17 9l5 6M22 9l-5 6"/></svg>'
;function ac(){if(!AC)try{AC=new(window.AudioContext||window.webkitAudioContext)}catch(t){AC=null}if(AC&&"suspended"==AC.state)try{AC.resume()}catch(t){}
return AC}function tone(t,e,n,a,o){var c=ac();if(c){var i=c.currentTime,r=c.createOscillator(),l=c.createGain();r.type=a||"square",
r.frequency.setValueAtTime(t,i),r.frequency.exponentialRampToValueAtTime(Math.max(20,e),i+n),l.gain.setValueAtTime(o||.06,i),
l.gain.exponentialRampToValueAtTime(.001,i+n),r.connect(l),l.connect(c.destination),r.start(i),r.stop(i+n+.03)}}function noiz(t,e){var n=ac();if(n){
var a,o=Math.floor(n.sampleRate*t),c=n.createBuffer(1,o,n.sampleRate),i=c.getChannelData(0);for(a=0;a<o;a++)i[a]=(2*Math.random()-1)*(1-a/o)
;var r=n.createBufferSource(),l=n.createGain();r.buffer=c,l.gain.value=e||.06,r.connect(l),l.connect(n.destination),r.start()}}function sfx(t){if(snd_on){
var e=Date.now();if(!(sfxT[t]&&e-sfxT[t]<70)){sfxT[t]=e;try{switch(t){case"swing":tone(320,120,.07,"triangle",.05);break;case"hit":
tone(180,60,.12,"square",.08),noiz(.07,.07);break;case"block":tone(520,300,.06,"square",.05);break;case"parry":tone(900,1600,.14,"sine",.08);break;case"ki":
tone(500,900,.12,"sawtooth",.035);break;case"beam":tone(120,420,.5,"sawtooth",.06);break;case"aura":tone(100,520,.7,"sawtooth",.05);break;case"tp":
tone(1200,300,.12,"sine",.06);break;case"jump":tone(300,640,.08,"sine",.04);break;case"ko":tone(220,40,.55,"sawtooth",.09),noiz(.2,.08);break;case"rage":
tone(80,220,.4,"square",.06);break;case"coin":tone(900,1500,.1,"square",.04)}}catch(t){}}}}function sfxState(t){
"punch"==t||"kick"==t?sfx("swing"):"shoot"==t||"barrage"==t?sfx("ki"):"beam"==t?sfx("beam"):"trans"==t?sfx("aura"):"tp"==t?sfx("tp"):"ko"==t&&sfx("ko")}
function setSnd(t){snd_on=t;try{localStorage.setItem("dsf_snd",t?"1":"0")}catch(t){}$("bsn").innerHTML=t?SPK:MUT,t&&(ac(),sfx("coin"))}
$("bsn").onclick=function(){setSnd(!snd_on)},$("bsn").innerHTML=snd_on?SPK:MUT,document.addEventListener("pointerdown",function(){snd_on&&ac()},!0),fit(),
p1=mk(CH.goku,.3*W,1,!1),p2=mk(CH.vegeta,.7*W,-1,!1),requestAnimationFrame(loop);
</script></script>
</body>
</html>`;
const o=process.env.PORT||8123,e=path.join(__dirname,"cuentas.json");let t={};try{t=JSON.parse(fs.readFileSync(e,"utf8"))}catch(o){}const n={},i={}
;for(const o in t)n[t[o].id]=t[o];let r=null;function c(){r||(r=setTimeout(()=>{r=null,fs.writeFile(e,JSON.stringify(t),()=>{})},1500))}function s(){for(;;){
let o="";for(let e=0;e<6;e++)o+="ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[crypto.randomInt(32)];if(!n[o])return o}}
const a='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff2b8"/><stop offset="1" stop-color="#ff9a1f"/></linearGradient></defs><rect width="512" height="512" rx="96" fill="#1a0a2c"/><path d="M256 70l60 140 150 14-113 100 34 148-131-78-131 78 34-148-113-100 150-14z" fill="url(#g)"/></svg>',l=JSON.stringify({
name:"Dragon Stick Fighters",short_name:"DSF",start_url:"/",display:"fullscreen",orientation:"landscape",background_color:"#0b0618",theme_color:"#0b0618",
icons:[{src:"/icon.svg",sizes:"any",type:"image/svg+xml",purpose:"any"}]}),u=http.createServer((o,e)=>{if("/health"!==o.url){
if("/manifest.json"===o.url)return e.writeHead(200,{"Content-Type":"application/manifest+json"}),void e.end(l);if("/icon.svg"===o.url)return e.writeHead(200,{
"Content-Type":"image/svg+xml"}),void e.end(a);e.writeHead(200,{"Content-Type":"text/html; charset=utf-8","Cache-Control":"no-cache"}),e.end(HTML)
}else e.end("ok")}),f="258EAFA5-E914-47DA-95CA-C5AB0DC85B11";function d(o,e){const t=e.length;let n
;return t<126?n=Buffer.from([128|o,t]):t<65536?(n=Buffer.alloc(4),n[0]=128|o,n[1]=126,n.writeUInt16BE(t,2)):(n=Buffer.alloc(10),n[0]=128|o,n[1]=127,
n.writeBigUInt64BE(BigInt(t),2)),Buffer.concat([n,e])}function g(o,e){o&&!o.sock.destroyed&&o.sock.writable&&o.sock.write(d(1,Buffer.from(JSON.stringify(e))))}
function m(o){for(;;){const e=o.buf;if(e.length<2)return;const t=15&e[0],n=128&e[0],i=128&e[1];let r=127&e[1],c=2;if(126===r){if(e.length<4)return
;r=e.readUInt16BE(2),c=4}else if(127===r){if(e.length<10)return;r=Number(e.readBigUInt64BE(2)),c=10}if(r>2e5)return void o.sock.destroy();const s=i?4:0
;if(e.length<c+s+r)return;let a=e.slice(c+s,c+s+r);if(i){const o=e.slice(c,c+4),t=Buffer.alloc(r);for(let e=0;e<r;e++)t[e]=a[e]^o[3&e];a=t}
if(o.buf=e.slice(c+s+r),8===t)return void o.sock.end();if(9!==t){if((1===t||0===t)&&(1===t?o.frag=[a]:o.frag&&o.frag.push(a),n&&o.frag)){
const e=Buffer.concat(o.frag).toString("utf8");o.frag=null,C(o,e)}}else o.sock.write(d(10,a.slice(0,125)))}}u.on("upgrade",(o,e)=>{
const t=o.headers["sec-websocket-key"];if(!t)return void e.destroy();const n=crypto.createHash("sha1").update(t+f).digest("base64")
;e.write("HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: "+n+"\r\n\r\n"),e.setNoDelay(!0);const i={
sock:e,acc:null,room:null,out:null,inv:null,buf:Buffer.alloc(0),frag:null};e.on("data",o=>{i.buf=Buffer.concat([i.buf,o]);try{m(i)}catch(o){e.destroy()}}),
e.on("close",()=>D(i)),e.on("error",()=>e.destroy())}),setInterval(()=>{for(const o in i){const e=i[o];e.sock.destroyed||e.sock.write(d(9,Buffer.alloc(0)))}
},25e3);const h=["goku","vegeta"],p=25,v=5,y=15e3;function k(o){return o.friends.map(o=>{const e=n[o];if(!e)return null;const t=i[e.id];return{id:e.id,
name:e.name,on:!!t,busy:!(!t||!t.room)}}).filter(Boolean)}function w(o){const e=i[o.id];e&&g(e,{t:"friends",list:k(o)})}function b(o){o.friends.forEach(o=>{
const e=n[o];e&&w(e)})}function B(o,e,t){g(o,{t:"err",m:e,x:t})}function S(o,e){if(!o.out)return;clearTimeout(o.out.t);const t=i[o.out.to]
;t&&t.inv&&o.acc&&t.inv.from===o.acc.id&&(t.inv=null,g(t,{t:"invx"})),o.out=null,e&&g(o,{t:"st",m:e,x:1})}function T(o){const e=o.room;if(!e)return
;e.h.room=null,e.g.room=null;const t=e.h===o?e.g:e.h;if(!e.over){e.over=!0;let o=0;t.acc&&Date.now()-e.t0>=y&&(o=p,t.acc.coins+=o,c()),g(t,{t:"left",gain:o,
coins:t.acc?t.acc.coins:0})}}function x(o){if(o.out&&S(o,null),o.inv&&o.acc){const e=i[o.inv.from];e&&e.out&&e.out.to===o.acc.id&&(clearTimeout(e.out.t),
e.out=null,g(e,{t:"st",m:o.acc.name+" se desconectó",x:1}))}o.inv=null,o.room&&T(o)}function D(o){const e=o.acc;x(o),e&&i[e.id]===o&&(delete i[e.id],b(e)),
o.acc=null}function C(o,e){let r;try{r=JSON.parse(e)}catch(o){return}if(!r||"string"!=typeof r.t)return;if("login"===r.t){if(o.acc)return void g(o,{t:"me",
name:o.acc.name,id:o.acc.id,coins:o.acc.coins,token:o.acc.token,friends:k(o.acc)})
;const e=String(r.name||"").split(" ").filter(Boolean).join(" ").replace(/[<>&"]/g,"").slice(0,12)
;if(e.length<2)return B(o,"El nombre debe tener al menos 2 letras");const a=e.toLowerCase(),l="string"==typeof r.token?r.token.slice(0,64):"";let u=t[a];if(u){
if(u.token!==l)return B(o,"Ese nombre ya está en uso","taken")}else{const o=String(r.id||"").toUpperCase();u={name:e,id:null,token:null,coins:100,friends:[]},
l.length>=16&&/^[A-Z2-9]{6}$/.test(o)&&!n[o]?(u.id=o,u.token=l,"number"==typeof r.coins&&r.coins>=0&&(u.coins=Math.min(1e6,Math.floor(r.coins))),
Array.isArray(r.friends)&&(u.friends=r.friends.filter(e=>"string"==typeof e&&n[e]&&e!==o).slice(0,100))):(u.id=s(),
u.token=crypto.randomBytes(12).toString("hex")),t[a]=u,n[u.id]=u,c()}const f=i[u.id];f&&f!==o&&(x(f),f.acc=null,g(f,{t:"err",
m:"Tu cuenta se abrió en otro lugar",x:"kick"}),f.sock.end()),o.acc=u,i[u.id]=o,g(o,{t:"me",name:u.name,id:u.id,coins:u.coins,token:u.token,friends:k(u),
own:u.own||[]}),b(u);const d=Date.now();return void(d-(u.lastDaily||0)>=72e6&&(u.lastDaily=d,u.coins+=20,c(),g(o,{t:"daily",gain:20,coins:u.coins})))}
const a=o.acc;if(a)if("frl"!==r.t){if("addf"===r.t){const e=String(r.id||"").trim().toUpperCase(),t=n[e];if(!t)return B(o,"No existe ese ID")
;if(t===a)return B(o,"Ese es tu propio ID");if(a.friends.includes(e))return B(o,"Ya es tu amigo");a.friends.push(e),
t.friends.includes(a.id)||t.friends.push(a.id),c(),w(a),w(t),g(o,{t:"ok",m:t.name+" agregado como amigo"});const s=i[t.id];return void(s&&g(s,{t:"ok",
m:a.name+" te agregó como amigo"}))}if("chal"===r.t){const e=String(r.id||"");if(!a.friends.includes(e))return B(o,"Primero agrégalo como amigo");const t=i[e]
;if(!t)return B(o,"Tu amigo no está conectado");if(o.room)return B(o,"Ya estás en una pelea");if(t.room)return B(o,"Tu amigo está en otra pelea")
;if(t.inv)return B(o,"Tu amigo tiene otro reto pendiente");o.out&&S(o,null);const n=h.includes(r.ch)?r.ch:"goku";return o.out={to:e,ch:n,
t:setTimeout(()=>S(o,"No respondió a tiempo"),3e4)},t.inv={from:a.id},g(t,{t:"inv",from:a.id,name:a.name,ch:n}),void g(o,{t:"st",
m:"Reto enviado a "+t.acc.name+". Esperando respuesta..."})}if("canc"!==r.t){if("dec"===r.t){const e=String(r.id||"");if(o.inv&&o.inv.from===e){o.inv=null
;const t=i[e];t&&t.out&&t.out.to===a.id&&(clearTimeout(t.out.t),t.out=null,g(t,{t:"st",m:a.name+" rechazó el reto",x:1}))}return}if("acc"===r.t){
const e=String(r.id||""),t=i[e];if(!o.inv||o.inv.from!==e||!t||!t.out||t.out.to!==a.id||o.room||t.room)return;clearTimeout(t.out.t);const n=t.out.ch;t.out=null,
o.inv=null;let c=h.includes(r.ch)?r.ch:"goku"===n?"vegeta":"goku";c===n&&(c="goku"===n?"vegeta":"goku");const s={h:t,g:o,over:!1,t0:Date.now()};return t.room=s,
o.room=s,g(t,{t:"room",role:"host",opp:a.name,hch:n,gch:c}),g(o,{t:"room",role:"guest",opp:t.acc.name,hch:n,gch:c}),b(a),void b(t.acc)}
if("gi"!==r.t)if("gs"!==r.t){if("over"===r.t){const e=o.room;if(!e||e.h!==o||e.over)return;e.over=!0
;const t="guest"===r.win?"guest":"host",n=Date.now()-e.t0>=y,i=n?"host"===t?p:v:0,s=n?"guest"===t?p:v:0;return e.h.acc.coins+=i,e.g.acc.coins+=s,c(),g(e.h,{
t:"end",win:t,gain:i,coins:e.h.acc.coins}),g(e.g,{t:"end",win:t,gain:s,coins:e.g.acc.coins}),e.h.room=null,e.g.room=null,b(e.h.acc),void b(e.g.acc)}
if("leave"!==r.t){if("buy"===r.t){const e={blue:150,rose:250,ui:400}[r.id];if(!e)return B(o,"Esa forma no existe");if(a.own=a.own||[],!a.own.includes(r.id)){
if(a.coins<e)return B(o,"No te alcanzan las monedas");a.coins-=e,a.own.push(r.id),c()}return void g(o,{t:"coins",coins:a.coins,gain:0,bought:r.id})}
if("ai"===r.t){const e=Date.now();let t=0;return e-(a.lastAi||0)>=2e4&&(a.lastAi=e,t=r.win?10:2,a.coins+=t,c()),void g(o,{t:"coins",coins:a.coins,gain:t})}
}else if(o.room){const e=o.room;if(T(o),b(a),e){const t=e.h===o?e.g:e.h;t.acc&&b(t.acc)}}}else o.room&&o.room.h===o&&!o.room.over&&g(o.room.g,{t:"gs",s:r.s
});else o.room&&o.room.g===o&&!o.room.over&&g(o.room.h,{t:"gi",i:r.i})}else S(o,"Reto cancelado")}else w(a)}u.listen(o,"0.0.0.0",()=>{
console.log("Dragon Stick Fighters en el puerto "+o)});
