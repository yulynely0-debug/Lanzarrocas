// DRAGON STICK FIGHTERS - todo en un solo archivo (servidor + juego).
// Ejecutar:  node lanzarrocas.js   y abrir  http://127.0.0.1:8123
// El juego (HTML/JS del cliente) esta dentro de la constante HTML.
const http = require('http');

const HTML = `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, user-scalable=no, viewport-fit=cover">
<title>Dragon Stick Fighters</title>
<style>
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
html,body{margin:0;height:100%;background:#120a24;color:#ffe9a8;font-family:Impact,'Arial Black',system-ui,sans-serif;overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none}
#app{position:fixed;left:0;top:0;width:100%;height:100%;display:flex;flex-direction:column;overflow:hidden}
#stage{flex:1;display:flex;align-items:center;justify-content:center;min-height:0;position:relative;overflow:hidden}
canvas{display:block;background:#120a24}
#pad{flex:none;display:flex;justify-content:space-between;align-items:center;padding:6px 10px calc(6px + env(safe-area-inset-bottom));background:#0b0618;border-top:2px solid #3b2260}
.g{display:grid;gap:6px}
#L{grid-template-columns:repeat(2,58px)}
#R{grid-template-columns:repeat(3,58px)}
button{width:58px;height:54px;border-radius:12px;border:2px solid #7a5a2a;background:#2a1a4a;color:#ffe9a8;font:inherit;font-size:14px;line-height:1;padding:0;display:flex;flex-direction:column;align-items:center;justify-content:center;touch-action:none}
button i{font-style:normal;font-size:10px;opacity:.7;margin-top:2px;font-family:system-ui,sans-serif}
button.on{background:#ff9a1f;color:#1a0d00;border-color:#ffd93b}
button.dim{opacity:.45}
#fs{position:fixed;top:44px;left:50%;margin-left:-26px;width:52px;height:40px;z-index:1000;display:flex;font-size:24px;border-radius:10px;border:2px solid #ffd93b;background:#ff9a1f;color:#1a0d00;font-family:system-ui,sans-serif}
#fs2{width:auto;height:48px;padding:0 20px;flex-direction:row;font-size:18px;border:3px solid #ffd93b;background:#ff9a1f;color:#1a0d00}
#ov{position:absolute;left:0;top:0;right:0;bottom:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;background:rgba(10,4,24,.8);text-align:center;padding:16px}
#ov h1{margin:0;font-size:34px;font-weight:normal;letter-spacing:1px;color:#ffd93b;text-shadow:3px 3px 0 #b3341c}
#ov p{margin:0;font-family:system-ui,sans-serif;font-size:13px;max-width:320px;line-height:1.45;color:#d9c9f5}
.pick{display:flex;gap:12px}
.pick button{width:130px;height:84px;font-size:26px;border-width:3px}
#pg{border-color:#ff7a1a;color:#ffb066}
#pv{border-color:#4a6bff;color:#a9b8ff}

/* modo horizontal: controles encima del juego */
.ls #pad{position:absolute;left:0;right:0;bottom:0;background:transparent;border:0;pointer-events:none;align-items:flex-end;padding:0 14px calc(8px + env(safe-area-inset-bottom))}
.ls #pad .g{pointer-events:none}
.ls #pad button{pointer-events:auto;width:58px;height:50px;background:rgba(42,26,74,.7)}
.ls #pad button.on{background:#ff9a1f}
.ls #ov{gap:6px;padding:8px}
.ls #ov h1{font-size:26px}
.ls #ov p{max-width:560px;font-size:12px;line-height:1.3}
.ls .pick button{width:120px;height:56px;font-size:22px}
</style>
</head>
<body>
<button id="fs" class="fsb" title="Pantalla completa">&#x26F6;</button>
<div id="app">
  <div id="stage">
    <canvas id="c"></canvas>
    <div id="ov">
      <h1 id="tt">Dragon Stick Fighters</h1>
      <p id="sub">Elige tu luchador</p>
      <div class="pick"><button id="pg">Goku</button><button id="pv">Vegeta</button></div>
      <button id="fs2" class="fsb">&#x26F6; Pantalla completa</button>
      <p>Puño y patada. Ki (8): bola de energía. Rayo (50): Kamehameha o Galick Gun. Tele (20): Goku aparece detrás, Vegeta embiste. SSJ (60): más daño por 12 segundos. Guardia bloquea casi todo.</p>
      <p style="opacity:.5;font-size:11px">versión 5</p>
    </div>
  </div>
  <div id="pad">
    <div class="g" id="L">
      <button data-k="u">Salto</button><button data-k="b">Guardia</button>
      <button data-k="l">◀</button><button data-k="r">▶</button>
    </div>
    <div class="g" id="R">
      <button data-k="p">Puño</button><button data-k="k">Patada</button><button data-k="s" id="bs">Ki<i>8</i></button>
      <button data-k="m" id="bm">Rayo<i>50</i></button><button data-k="t" id="bt">Tele<i>20</i></button><button data-k="x" id="bx">SSJ<i>60</i></button>
    </div>
  </div>
</div>
<script>
var cv=document.getElementById('c'),cx=cv.getContext('2d'),ov=document.getElementById('ov');
var app=document.getElementById('app'),padEl=document.getElementById('pad');
var W=800,H=400,GR=350,G=0.7,frame=0,mode='menu',fightT=0,koT=0,shake=0;
var hold={l:0,r:0,u:0,b:0},press={p:0,k:0,s:0,m:0,t:0,x:0};
var projs=[],sparks=[],rings=[],p1,p2;

var CH={
  goku:{name:'Goku',col:'#ff7a1a',acc:'#2a62ff',hair:'#15131c',skin:'#f4c9a0',pow:1,spd:3.2,beam:'Kame',bc:'#6fd0ff',kind:'tele',tpn:'Tele',style:0,armor:0},
  vegeta:{name:'Vegeta',col:'#2c4fd6',acc:'#ffffff',hair:'#15131c',skin:'#f4c9a0',pow:1.12,spd:3.0,beam:'Galick',bc:'#c77dff',kind:'rush',tpn:'Rush',style:1,armor:1}
};

function fit(){
  var vw=innerWidth,vh=innerHeight,land=vw>vh*1.05;
  app.style.width=vw+'px';app.style.height=vh+'px';
  document.body.classList.toggle('ls',land);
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
    [p1,p2].forEach(function(f){f.x=Math.max(30,Math.min(W-30,f.x*r));f.y+=dy;});
    projs.forEach(function(q){q.x*=r;q.y+=dy;});
  }
}

function mk(d,x,f,isP){
  return {d:d,x:x,y:GR,vx:0,vy:0,f:f,hp:100,ki:50,st:'idle',t:0,hs:0,hit:0,blk:false,ssj:0,cd:0,inv:0,wk:0,isP:isP,
    dt:25,mv:0,act:'',bt:0,in:{l:0,r:0,u:0,b:0,p:0,k:0,s:0,m:0,t:0,x:0}};
}

function start(me){
  var other=me=='goku'?'vegeta':'goku';
  p1=mk(CH[me],W*0.25,1,true);p2=mk(CH[other],W*0.75,-1,false);
  projs=[];sparks=[];rings=[];fightT=0;koT=0;mode='fight';
  document.getElementById('bm').firstChild.nodeValue=CH[me].beam;
  document.getElementById('bt').firstChild.nodeValue=CH[me].tpn;
  ov.style.display='none';
}

function endMatch(){
  mode='over';
  var w=p1.st=='ko'?p2:p1;
  document.getElementById('tt').textContent=w===p1?'¡Ganaste!':'Perdiste';
  document.getElementById('sub').textContent=w.d.name+' gana. Elige luchador para otra pelea.';
  ov.style.display='flex';
}

function spark(x,y,c,n){
  for(var i=0;i<(n||8);i++){var a=Math.random()*6.28,v=2+Math.random()*4;
    sparks.push({x:x,y:y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-1,l:18+Math.random()*10,c:c});}
}
function ring(x,y,c){rings.push({x:x,y:y,r:6,v:4,l:14,c:c});}

function go(f,s){
  f.st=s;f.t=0;f.hit=0;
  if(f.isP){for(var k in press)press[k]=0;}
}

function hurt(a,d,dmg,kb,stun,cont){
  if(d.st=='ko'||d.inv>0||d.st=='trans')return;
  dmg*=a.d.pow*(a.ssj>0?1.4:1);
  var blk=d.blk&&((a.x-d.x)*d.f)>0;
  if(blk){
    dmg*=cont?0.25:0.15;d.vx=a.f*kb*0.4;
    if(!cont)d.ki=Math.min(100,d.ki+1);
  }else{
    d.st='hit';d.t=0;d.hs=stun;d.vx=a.f*kb;
    d.ki=Math.min(100,d.ki+(cont?0.3:3));
    if(!cont&&(d.y<GR-2||kb>8))d.vy=-5;
  }
  d.hp=Math.max(0,d.hp-dmg);
  a.ki=Math.min(100,a.ki+(cont?0.2:(blk?1:4)));
  if(!cont){spark(d.x,d.y-60,blk?'#9aa0b5':'#fff4a8',blk?4:9);ring(d.x,d.y-60,blk?'#9aa0b5':'#fff4a8');shake=blk?2:6;}
  if(d.hp<=0&&d.st!='ko'){d.st='ko';d.vy=-9;d.vx=a.f*5;d.t=0;}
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
  f.blk=false;
  if(f.st=='idle'){
    f.f=o.x>=f.x?1:-1;
    if(I.b&&gr){f.blk=true;f.vx=0;}
    else{f.vx=(I.r-I.l)*sp;if(gr&&I.u)f.vy=-13.5;}
    if(I.p)go(f,'punch');
    else if(I.k)go(f,'kick');
    else if(I.s&&f.ki>=8&&f.cd==0){f.ki-=8;go(f,'shoot');}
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
    if(f.t==36){f.ssj=720;spark(f.x,f.y-55,'#ffe14a',20);ring(f.x,f.y-55,'#ffe14a');ring(f.x,f.y-30,'#fff');shake=10;}
    if(f.t>=42)f.st='idle';
  }
  else if(f.st=='hit'){
    f.vx*=0.88;
    if(f.t>=f.hs)f.st='idle';
  }
  f.vy+=G;
  if(f.st=='beam')f.vy=0;
  f.x+=f.vx;f.y+=f.vy;
  if(f.y>=GR){f.y=GR;f.vy=0;}
  f.x=Math.max(30,Math.min(W-30,f.x));
  if(gr&&Math.abs(f.vx)>0.5)f.wk+=Math.abs(f.vx)*0.12;
}

function sep(){
  var dx=p2.x-p1.x;
  if(Math.abs(dx)<28&&Math.abs(p1.y-p2.y)<60&&p1.st!='ko'&&p2.st!='ko'){
    var push=(28-Math.abs(dx))/2*(dx>=0?1:-1);
    p1.x-=push;p2.x+=push;
  }
}

function plIn(f){
  var I=f.in;
  I.l=hold.l;I.r=hold.r;I.u=hold.u;I.b=hold.b;
  ['p','k','s','m','t','x'].forEach(function(k){I[k]=press[k]>0?1:0;if(press[k]>0)press[k]--;});
}
function clr(f){for(var k in f.in)f.in[k]=0;}

function decide(f,o){
  var d=Math.abs(o.x-f.x),r=Math.random(),inc=false;
  f.mv=0;f.act='';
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
  if(--f.dt<=0){decide(f,o);f.dt=10+((Math.random()*14)|0);}
  var dir=o.x>=f.x?1:-1;
  if(f.mv==1){if(dir>0)I.r=1;else I.l=1;}
  else if(f.mv==-1){if(dir>0)I.l=1;else I.r=1;}
  if(f.bt>0){f.bt--;I.b=1;}
  if(f.act){I[f.act]=1;f.act='';}
}

var bS=document.getElementById('bs'),bM=document.getElementById('bm'),bT=document.getElementById('bt'),bX=document.getElementById('bx');
function dimBtns(){
  if(!p1||mode=='menu')return;
  var k=p1.ki;
  bS.classList.toggle('dim',k<8);
  bM.classList.toggle('dim',k<50);
  bT.classList.toggle('dim',k<20);
  bX.classList.toggle('dim',k<60||p1.ssj>0);
}

function step(){
  frame++;
  sparks.forEach(function(s){s.x+=s.vx;s.y+=s.vy;s.vy+=0.15;s.l--;});
  sparks=sparks.filter(function(s){return s.l>0;});
  rings.forEach(function(r){r.r+=r.v;r.l--;});
  rings=rings.filter(function(r){return r.l>0;});
  if(mode=='menu')return;
  if(frame%6==0)dimBtns();
  if(fightT<50){fightT++;return;}
  if(koT>0){clr(p1);clr(p2);}else{plIn(p1);aiIn(p2,p1);}
  upd(p1,p2);upd(p2,p1);sep();
  for(var i=projs.length-1;i>=0;i--){
    var q=projs[i];q.x+=q.vx;
    var d=q.o===p1?p2:p1;
    if(d.st!='ko'&&d.inv<=0&&Math.abs(q.x-d.x)<22&&q.y>d.y-105&&q.y<d.y+5){
      hurt(q.o,d,6,5,12);projs.splice(i,1);continue;
    }
    if(q.x<-20||q.x>W+20)projs.splice(i,1);
  }
  if(mode=='fight'&&(p1.st=='ko'||p2.st=='ko')){koT++;if(koT>=100)endMatch();}
}

/* ---------- dibujo ---------- */
function limb(x1,y1,x2,y2,b){
  var mx=(x1+x2)/2,my=(y1+y2)/2,dx=x2-x1,dy=y2-y1,l=Math.sqrt(dx*dx+dy*dy)||1;
  mx+=-dy/l*b;my+=dx/l*b;
  cx.beginPath();cx.moveTo(x1,y1);cx.quadraticCurveTo(mx,my,x2,y2);cx.stroke();
}
function dot(x,y,c,r){cx.fillStyle=c;cx.beginPath();cx.arc(x,y,r,0,7);cx.fill();}
function orb(x,y,r,c){
  var g=cx.createRadialGradient(x,y,1,x,y,r*2);
  g.addColorStop(0,'#fff');g.addColorStop(0.4,c);g.addColorStop(1,'rgba(0,0,0,0)');
  cx.fillStyle=g;cx.beginPath();cx.arc(x,y,r*2,0,7);cx.fill();
}
function txt(s,x,y,size,col,al){
  cx.font=size+'px Impact,Arial Black,sans-serif';cx.textAlign=al||'center';
  cx.lineWidth=5;cx.strokeStyle='#1a0830';cx.strokeText(s,x,y);
  cx.fillStyle=col;cx.fillText(s,x,y);
}
function drawRings(){
  rings.forEach(function(r){cx.globalAlpha=Math.max(0,r.l/14);cx.strokeStyle=r.c;cx.lineWidth=3;cx.beginPath();cx.arc(r.x,r.y,r.r,0,7);cx.stroke();});
  cx.globalAlpha=1;
}
function bone(x1,y1,x2,y2,b,w,c){
  cx.lineWidth=w+4;cx.strokeStyle='#120818';limb(x1,y1,x2,y2,b);
  cx.lineWidth=w;cx.strokeStyle=c;limb(x1,y1,x2,y2,b);
}
function pt(x,y,c,r){dot(x,y,'#120818',r+1.6);dot(x,y,c,r);}
function flames(c1,c2,n,h,w){
  for(var i=0;i<n;i++){
    var ph=frame*0.25+i*1.7,ax=(i-(n-1)/2)*(w/n)*2,hh=h*(0.6+0.4*Math.sin(ph))+((i*37)%11);
    var g=cx.createLinearGradient(0,-5,0,-5-hh);g.addColorStop(0,c1);g.addColorStop(1,c2);
    cx.fillStyle=g;cx.beginPath();cx.moveTo(ax-9,-2);
    cx.quadraticCurveTo(ax-6+Math.sin(ph)*5,-hh*0.5,ax+Math.sin(ph*1.3)*6,-hh);
    cx.quadraticCurveTo(ax+6+Math.sin(ph)*5,-hh*0.5,ax+9,-2);cx.fill();
  }
}

/* --- ayudas para el nuevo estilo stick man --- */
function shade(c,a){
  var n=parseInt(c.slice(1),16),r=n>>16,g=(n>>8)&255,b=n&255;
  function m(v){return Math.round(a>0?v+(255-v)*a:v*(1+a));}
  return 'rgb('+m(r)+','+m(g)+','+m(b)+')';
}
function ik(x1,y1,x2,y2,l,bend){
  var dx=x2-x1,dy=y2-y1,dd=Math.sqrt(dx*dx+dy*dy)||1;
  l=Math.max(l,dd*0.52);
  var h=Math.sqrt(Math.max(0,l*l-dd*dd/4));
  return [x1+dx/2+(-dy/dd)*h*bend,y1+dy/2+(dx/dd)*h*bend];
}
function limb2(x1,y1,x2,y2,l,bend,w1,w2,c){
  var k=ik(x1,y1,x2,y2,l,bend),O='#120818';
  cx.lineCap='round';cx.lineJoin='round';
  cx.strokeStyle=O;
  cx.lineWidth=w1+3.5;cx.beginPath();cx.moveTo(x1,y1);cx.lineTo(k[0],k[1]);cx.stroke();
  cx.lineWidth=w2+3.5;cx.beginPath();cx.moveTo(k[0],k[1]);cx.lineTo(x2,y2);cx.stroke();
  cx.strokeStyle=c;
  cx.lineWidth=w1;cx.beginPath();cx.moveTo(x1,y1);cx.lineTo(k[0],k[1]);cx.stroke();
  cx.lineWidth=w2;cx.beginPath();cx.moveTo(k[0],k[1]);cx.lineTo(x2,y2);cx.stroke();
  cx.strokeStyle=shade(c,0.3);cx.lineWidth=Math.max(1.5,w2*0.3);
  cx.beginPath();cx.moveTo(x1-1,y1-1);cx.lineTo(k[0]-1,k[1]-1);cx.lineTo(x2-1,y2-1);cx.stroke();
}
function bootD(x,y,s,c){
  cx.lineCap='round';
  cx.strokeStyle='#120818';cx.lineWidth=11;
  cx.beginPath();cx.moveTo(x-3*s,y-3);cx.lineTo(x+7*s,y-3);cx.stroke();
  cx.strokeStyle=c;cx.lineWidth=7.5;
  cx.beginPath();cx.moveTo(x-3*s,y-3);cx.lineTo(x+7*s,y-3);cx.stroke();
  cx.strokeStyle=shade(c,0.35);cx.lineWidth=2;
  cx.beginPath();cx.moveTo(x-2*s,y-5);cx.lineTo(x+5*s,y-5);cx.stroke();
}
function thick(x1,y1,x2,y2,w,c){
  cx.lineCap='round';
  cx.strokeStyle='#120818';cx.lineWidth=w+3.5;
  cx.beginPath();cx.moveTo(x1,y1);cx.lineTo(x2,y2);cx.stroke();
  cx.strokeStyle=c;cx.lineWidth=w;
  cx.beginPath();cx.moveTo(x1,y1);cx.lineTo(x2,y2);cx.stroke();
}

function bg(){
  var g=cx.createLinearGradient(0,0,0,GR);
  g.addColorStop(0,'#1b0f3b');g.addColorStop(0.6,'#8a2f5e');g.addColorStop(1,'#ff9a4a');
  cx.fillStyle=g;cx.fillRect(0,0,W,H);
  cx.fillStyle='#ffd27a';cx.beginPath();cx.arc(W*0.72,GR-80,46,0,7);cx.fill();
  cx.fillStyle='#4a1d4a';cx.beginPath();cx.moveTo(0,GR);
  [[0.1,90],[0.22,40],[0.38,125],[0.52,50],[0.68,105],[0.85,45],[1,85]].forEach(function(p){cx.lineTo(W*p[0],GR-p[1]);});
  cx.lineTo(W,GR);cx.fill();
  cx.fillStyle='#2d1236';cx.beginPath();cx.moveTo(0,GR);
  [[0.05,30],[0.18,70],[0.3,25],[0.46,60],[0.62,20],[0.78,75],[0.92,30],[1,50]].forEach(function(p){cx.lineTo(W*p[0],GR-p[1]);});
  cx.lineTo(W,GR);cx.fill();
  cx.fillStyle='#2a1620';cx.fillRect(0,GR,W,H-GR);
  cx.fillStyle='#6b3a2a';cx.fillRect(0,GR,W,3);
  cx.strokeStyle='#4a2a22';cx.lineWidth=2;
  for(var i=0;i<8;i++){var x=W*(i+0.5)/8;cx.beginPath();cx.moveTo(x,GR+6);cx.lineTo(x+14,GR+22);cx.lineTo(x+4,GR+38);cx.stroke();}
}

var HAIR=[
  [[-12,0],[-15,-14],[-8,-11],[-9,-27],[-1,-15],[3,-32],[7,-15],[15,-24],[12,-7],[12,0]],
  [[-12,0],[-13,-20],[-6,-17],[-4,-42],[2,-24],[6,-36],[10,-18],[13,-22],[12,0],[4,-6],[0,-2]]
];

function drawF(f){
  var d=f.d,s=f.f,st=f.st,t=f.t,ssj=f.ssj>0||st=='trans';
  cx.save();
  var sh=Math.max(0.4,1-(GR-f.y)/200);
  cx.fillStyle='rgba(0,0,0,.35)';cx.beginPath();cx.ellipse(f.x,GR+4,26*sh,6*sh,0,0,7);cx.fill();
  cx.translate(f.x,f.y);
  if(st=='trans'){
    cx.globalAlpha=0.35;cx.fillStyle='#fff3a0';cx.fillRect(-18-t*0.3,-420,36+t*0.6,420);cx.globalAlpha=1;
    cx.strokeStyle='rgba(255,225,70,'+Math.max(0,1-t/42)+')';cx.lineWidth=4;cx.beginPath();cx.ellipse(0,0,t*2.2,t*0.5,0,0,7);cx.stroke();
  }
  if(ssj){
    var fl=(frame%6<3)?1:0.88;
    var g=cx.createRadialGradient(0,-55,6,0,-55,80*fl);
    g.addColorStop(0,'rgba(255,240,120,.6)');g.addColorStop(1,'rgba(255,190,30,0)');
    cx.fillStyle=g;cx.beginPath();cx.ellipse(0,-55,56*fl,92*fl,0,0,7);cx.fill();
    flames('rgba(255,235,90,.8)','rgba(255,150,20,0)',7,72,34);
    if(frame%2==0){
      cx.strokeStyle='#bff4ff';cx.lineWidth=2;
      for(var j=0;j<2;j++){var bx=(Math.random()-.5)*56,by2=-15-Math.random()*85;
        cx.beginPath();cx.moveTo(bx,by2);cx.lineTo(bx+(Math.random()-.5)*22,by2-10);cx.lineTo(bx+(Math.random()-.5)*22,by2-22);cx.stroke();}
    }
  }else if(st=='beam'||st=='shoot'||st=='tp'){
    flames(d.bc+'aa',d.bc+'00',5,50,26);
  }
  if(st=='ko')cx.rotate(-s*1.45);
  if(st=='tp'&&d.kind=='rush'){
    cx.strokeStyle='rgba(255,255,255,.55)';cx.lineWidth=3;
    for(var i=0;i<5;i++){cx.beginPath();cx.moveTo(-s*(20+i*10),-15-i*16);cx.lineTo(-s*(70+i*22),-15-i*16);cx.stroke();}
  }
  if(st=='tp'&&d.kind=='tele'&&t<8){cx.globalAlpha=0.5*(1-t/8);cx.fillStyle='#bff4ff';cx.fillRect(-6,-110,12,110);cx.globalAlpha=1;}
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
  else if(st=='shoot'){fh=t<6?[18,-62]:[40,-66];bh=t<6?[14,-66]:[34,-60];}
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
  var sx=lean*0.5,sy=-72+by,hx=lean,hy=-92+by,C=d.col;
  cx.lineCap='round';cx.lineJoin='round';
  var O='#120818',armC=d.style?C:d.acc,boot=d.acc,glove=d.style?'#ffffff':d.skin;
  var SHx=sx*s,SHy=sy,mx=SHx*0.5,my=(SHy-40)/2;
  var bhP=[bh[0]*s,bh[1]],fhP=[fh[0]*s,fh[1]],bfP=[bf[0]*s,bf[1]],ffP=[ff[0]*s,ff[1]];
  // atras: pierna y brazo
  limb2(-2*s,-40,bfP[0],bfP[1],24,-s,9,8,C);
  bootD(bfP[0],bfP[1],s,boot);
  limb2(SHx-1*s,SHy+1,bhP[0],bhP[1],20,s,7,6,armC);
  pt(bhP[0],bhP[1],glove,4.4);
  // torso (cintura mas fina que el pecho)
  thick(0,-40,mx,my,11,C);
  thick(mx,my,SHx,SHy,15,C);
  cx.strokeStyle=shade(C,0.3);cx.lineWidth=2.5;cx.lineCap='round';
  cx.beginPath();cx.moveTo(-3*s,-42);cx.lineTo(SHx-4*s,SHy+3);cx.stroke();
  if(d.armor){
    thick(mx*0.8,my-4,SHx,SHy+1,11,'#f4f6ff');
    pt(SHx,SHy+1,'#ffd93b',6);
    cx.strokeStyle='#bfc6e8';cx.lineWidth=2;
    cx.beginPath();cx.moveTo(SHx-3*s,SHy+6);cx.lineTo(mx*0.9-2*s,my+2);cx.stroke();
  }else{
    thick(SHx,SHy-1,SHx+0.5*s,SHy+7,8,d.acc);
    pt(SHx,SHy+1,d.acc,5.5);
  }
  // cinturon
  thick(-7,-41,7,-41,5,d.armor?'#ffd93b':d.acc);
  // cuello
  thick(SHx,SHy,hx*s,hy+10,5,d.skin);
  // frente: pierna y brazo
  limb2(2*s,-40,ffP[0],ffP[1],24,-s,9,8,C);
  bootD(ffP[0],ffP[1],s,boot);
  limb2(SHx+1*s,SHy+1,fhP[0],fhP[1],20,s,7.5,6.5,armC);
  pt(fhP[0],fhP[1],glove,4.6);
  // cabeza
  cx.fillStyle=d.skin;cx.strokeStyle=O;cx.lineWidth=3;
  cx.beginPath();cx.arc((hx-10)*s,hy+3,3,0,7);cx.fill();cx.stroke();
  cx.beginPath();cx.arc(hx*s,hy,13,0,7);cx.fill();cx.stroke();
  var k=ssj?1.2:1;
  if(ssj){var hg=cx.createLinearGradient(0,hy-45,0,hy);hg.addColorStop(0,'#fff7a8');hg.addColorStop(1,'#ffc400');cx.fillStyle=hg;}
  else cx.fillStyle=d.hair;
  cx.strokeStyle=O;cx.lineWidth=2.4;cx.lineJoin='round';
  cx.beginPath();
  HAIR[d.style].forEach(function(p,i){var X=(hx+p[0])*s,Y=hy+p[1]*k;if(i)cx.lineTo(X,Y);else cx.moveTo(X,Y);});
  cx.closePath();cx.fill();cx.stroke();
  // brillo del pelo
  cx.strokeStyle=ssj?'#fffbd0':'#4d5382';cx.lineWidth=1.8;cx.lineCap='round';
  HAIR[d.style].forEach(function(p){
    if(p[1]<-24){cx.beginPath();cx.moveTo((hx+p[0]*0.75)*s,hy+p[1]*k*0.5);cx.lineTo((hx+p[0]*0.93)*s,hy+p[1]*k*0.88);cx.stroke();}
  });
  // cara
  var open=(st=='hit'||st=='ko'||st=='beam'||st=='trans');
  cx.strokeStyle=ssj?'#8a5a00':'#111';cx.lineWidth=2.8;cx.lineCap='round';
  cx.beginPath();cx.moveTo((hx+1)*s,hy-3.5);cx.lineTo((hx+10)*s,hy);cx.stroke();
  cx.fillStyle='#fff';cx.strokeStyle=O;cx.lineWidth=1.4;
  cx.beginPath();cx.ellipse((hx+6)*s,hy+3.5,3.6,3.2,0,0,7);cx.fill();cx.stroke();
  dot((hx+7.2)*s,hy+3.6,ssj?'#1fd1b3':'#111',1.9);
  if(open){cx.fillStyle='#5a1020';cx.beginPath();cx.ellipse((hx+6)*s,hy+9.5,2.6,2.2,0,0,7);cx.fill();}
  else{cx.strokeStyle='#5a1a1a';cx.lineWidth=1.6;cx.beginPath();cx.moveTo((hx+3)*s,hy+9.5);cx.lineTo((hx+8)*s,hy+9);cx.stroke();}
  if(st=='hit'&&t<3)orb(0,-60,22,'#fff');
  // estelas de golpe
  cx.strokeStyle='rgba(255,255,255,.85)';cx.lineWidth=5;
  if(st=='punch'&&t>=5&&t<12)limb(0,-62,(fh[0]+10)*s,fh[1],-8);
  if(st=='kick'&&t>=8&&t<16)limb(4*s,-30,(ff[0]+10)*s,ff[1],8);
  // ki / rayo
  if(st=='beam'){
    if(t<30){
      var rr=4+t*0.55,ox=-14*s,oy=-64;
      orb(ox,oy,rr,d.bc);
      for(var i=0;i<6;i++){var an=frame*0.35+i*1.05,ds=(30-t)*1.4+rr+8;dot(ox+Math.cos(an)*ds,oy+Math.sin(an)*ds,'#fff',1.8);}
      cx.strokeStyle=d.bc;cx.lineWidth=2;cx.beginPath();cx.arc(ox,oy,rr*2.2+Math.sin(frame*0.5)*2,0,7);cx.stroke();
    }else if(t<=58){
      var th=bth(t)*(0.92+0.08*Math.sin(frame*1.3)),xa=22*s,xb=s>0?(W-f.x+30):(-f.x-30);
      var x0=Math.min(xa,xb),ww=Math.abs(xb-xa);
      cx.fillStyle=d.bc;cx.globalAlpha=0.3;cx.fillRect(x0,-58-th*1.5,ww,th*3);
      cx.globalAlpha=0.65;cx.fillRect(x0,-58-th,ww,th*2);
      cx.globalAlpha=1;cx.fillStyle='#fff';cx.fillRect(x0,-58-th*0.5,ww,th);
      for(var i=0;i<10;i++){var px=xa+s*((frame*25+i*83)%ww),py=-58+Math.sin(i*5.3)*th*0.8;cx.fillRect(px-7,py,14,2);}
      orb(34*s,-58,Math.max(6,th*0.9),d.bc);
      cx.strokeStyle='#fff';cx.lineWidth=2;cx.beginPath();cx.arc(34*s,-58,th*1.1+4,0,7);cx.stroke();
      if(t<46)txt(d.style==0?'¡KAMEHAMEHA!':'¡GALICK GUN!',0,-128,20,d.bc);
    }
  }
  cx.restore();
}

function bar(x,y,w,h,v,c,rev){
  cx.fillStyle='rgba(8,4,20,.8)';cx.fillRect(x-2,y-2,w+4,h+4);
  var fw=w*Math.max(0,Math.min(1,v));
  cx.fillStyle=c;cx.fillRect(rev?x+w-fw:x,y,fw,h);
}
function hpc(v){return v>0.5?'#5be36a':(v>0.25?'#ffd93b':'#ff4a3a');}
function hud(){
  var bw=Math.min(W/2-24,300);
  bar(14,14,bw,14,p1.hp/100,hpc(p1.hp/100),false);
  bar(14,34,bw*0.7,7,p1.ki/100,p1.ssj>0?'#ffd93b':'#4fc3ff',false);
  bar(W-14-bw,14,bw,14,p2.hp/100,hpc(p2.hp/100),true);
  bar(W-14-bw*0.7,34,bw*0.7,7,p2.ki/100,p2.ssj>0?'#ffd93b':'#4fc3ff',true);
  txt(p1.d.name+(p1.ssj>0?' SSJ':''),14,64,16,'#fff','left');
  txt(p2.d.name+(p2.ssj>0?' SSJ':''),W-14,64,16,'#fff','right');
}

function render(){
  cx.save();
  if(shake>0.3){cx.translate((Math.random()-0.5)*shake*2,(Math.random()-0.5)*shake*2);shake*=0.85;}else shake=0;
  bg();
  if(p1){drawF(p1);drawF(p2);}
  projs.forEach(function(q){orb(q.x,q.y,q.r,q.c);});
  drawRings();
  sparks.forEach(function(s){cx.globalAlpha=Math.min(1,s.l/12);cx.fillStyle=s.c;cx.fillRect(s.x,s.y,4,4);});
  cx.globalAlpha=1;
  cx.restore();
  if(p1&&mode!='menu'){
    hud();
    if(fightT<50)txt('¡PELEA!',W/2,H*0.35,54+Math.sin(fightT*0.3)*4,'#ffd93b');
    if(koT>0)txt('¡K.O.!',W/2,H*0.35,66,'#ff4a3a');
  }
}

var last=0,acc=0;
function loop(ts){
  var dt=Math.min(100,ts-last);last=ts;acc+=dt;
  while(acc>=16.67){acc-=16.67;step();}
  render();
  requestAnimationFrame(loop);
}

/* ---------- controles ---------- */
document.querySelectorAll('#pad button').forEach(function(b){
  var k=b.dataset.k,h='lrub'.indexOf(k)>=0;
  b.addEventListener('pointerdown',function(e){e.preventDefault();b.classList.add('on');if(h)hold[k]=1;else press[k]=6;});
  ['pointerup','pointercancel','pointerleave'].forEach(function(n){
    b.addEventListener(n,function(){b.classList.remove('on');if(h)hold[k]=0;});
  });
  b.addEventListener('contextmenu',function(e){e.preventDefault();});
});
var KM={ArrowLeft:'l',a:'l',ArrowRight:'r',d:'r',ArrowUp:'u',w:'u',ArrowDown:'b',s:'b',j:'p',k:'k',l:'s',u:'m',i:'t',o:'x'};
addEventListener('keydown',function(e){
  var k=KM[e.key];if(!k)return;e.preventDefault();
  if('lrub'.indexOf(k)>=0)hold[k]=1;else if(!e.repeat)press[k]=6;
});
addEventListener('keyup',function(e){var k=KM[e.key];if(k&&'lrub'.indexOf(k)>=0)hold[k]=0;});
document.getElementById('pg').onclick=function(){start('goku');};
document.getElementById('pv').onclick=function(){start('vegeta');};

/* ---------- pantalla completa ---------- */
var fsbs=document.querySelectorAll('.fsb'),de=document.documentElement;
function isFS(){return document.fullscreenElement||document.webkitFullscreenElement;}
fsbs.forEach(function(b){b.addEventListener('click',toggleFS);});
function toggleFS(){
  if(!isFS()){
    var rq=de.requestFullscreen||de.webkitRequestFullscreen;
    if(!rq){alert('Tu navegador no permite pantalla completa aqui. Gira el telefono en horizontal.');return;}
    var lock=function(){try{screen.orientation.lock('landscape').catch(function(){});}catch(e){}};
    var pr;
    try{pr=rq.call(de);}catch(e){}
    if(pr&&pr.then)pr.then(lock).catch(function(){});else lock();
  }else{
    var ex=document.exitFullscreen||document.webkitExitFullscreen;
    if(ex)ex.call(document);
    try{screen.orientation.unlock();}catch(e){}
  }
}
['fullscreenchange','webkitfullscreenchange'].forEach(function(n){
  document.addEventListener(n,function(){setTimeout(fit,150);setTimeout(fit,500);});
});

addEventListener('resize',fit);
addEventListener('orientationchange',function(){setTimeout(fit,200);setTimeout(fit,600);});
document.addEventListener('contextmenu',function(e){e.preventDefault();});

fit();
p1=mk(CH.goku,W*0.3,1,false);p2=mk(CH.vegeta,W*0.7,-1,false);
requestAnimationFrame(loop);
</script>
</body>
</html>`;

const PORT = process.env.PORT || 8123;

http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache' });
  res.end(HTML);
}).listen(PORT, '0.0.0.0', () => {
  console.log('Dragon Stick Fighters en el puerto ' + PORT);
});
