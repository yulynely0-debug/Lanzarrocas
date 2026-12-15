// PARCHE visual para Dragon Stick Fighters.
// Uso (en la misma carpeta que lanzarrocas.js):  node parche.js
// Hace copia de seguridad en lanzarrocas.js.bak
const fs = require('fs');
const FILE = 'lanzarrocas.js';
let src = fs.readFileSync(FILE, 'utf8');

const HELPERS = `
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
`;

const BODY = `  var O='#120818',armC=d.style?C:d.acc,boot=d.acc,glove=d.style?'#ffffff':d.skin;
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
  var k=ssj?1.2:1,hcol=d.hair;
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
`;

function cut(startMark, endMark, rep) {
  const a = src.indexOf(startMark);
  const b = src.indexOf(endMark);
  if (a < 0 || b < 0 || b < a) { console.error('No encuentro el marcador: ' + startMark.trim()); process.exit(1); }
  src = src.slice(0, a) + rep + src.slice(b);
}

if (src.indexOf('function limb2(') >= 0) { console.log('Ya estaba parcheado.'); process.exit(0); }
fs.writeFileSync(FILE + '.bak', src);

const h = src.indexOf('function drawF(f){');
if (h < 0) { console.error('No encuentro drawF'); process.exit(1); }
src = src.slice(0, h) + HELPERS + '\n' + src.slice(h);

cut('  // atras', '  // estelas de golpe', BODY);
src = src.split('versión 4').join('versión 5');

fs.writeFileSync(FILE, src);
console.log('Listo. Reinicia: node lanzarrocas.js');
