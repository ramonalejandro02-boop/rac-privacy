// ============ UN DÍA DE CARRERA: pure motion graphics, kinetic type, beat-driven ============
const TAU=Math.PI*2,RED='#FF2A2A',BLU='#2E8BFF';
const SH=[0,2.5,5,7.5,10,12.5,15.75,17.25,19.75,22,25,29];
function bgd(){g.fillStyle='#030304';g.fillRect(0,0,W,H);}
function glow(x,y,r,col,a){const rg=g.createRadialGradient(x,y,10,x,y,r);rg.addColorStop(0,col.replace('A',a));rg.addColorStop(1,col.replace('A',0));g.fillStyle=rg;g.fillRect(0,0,W,H);}
// kinetic masked line: slides up into a clip box, exits up
function kin(s,x,y,sz,col,t,tin,tout,o){o=o||{};const a=eo5(prog(t,tin,tin+0.45)),b=eio(prog(t,tout-0.3,tout));if(a<=0||b>=1)return;g.save();g.font=F(sz,o.w);const w=g.measureText(s).width;
  g.beginPath();g.rect(x-w/2-40,y-sz*1.05,w+80,sz*1.35);g.clip();g.translate(0,(1-a)*sz*1.2-b*sz*1.2);g.textAlign='center';
  if(o.stroke){g.lineWidth=sz*0.08;g.strokeStyle=o.stroke;g.lineJoin='round';g.strokeText(s,x,y);}g.fillStyle=col;g.fillText(s,x,y);g.restore();}
function bar(x,y,w,h,col,t,tin,tout){const a=eo5(prog(t,tin,tin+0.5)),b=eio(prog(t,tout-0.3,tout));const ww=w*a*(1-b);if(ww<=1)return;g.fillStyle=col;g.beginPath();g.roundRect(x-w/2+(w-ww)*(b>0?1:0),y,ww,h,h/2);g.fill();}
function onLine(fn,d,lw,col){if(d<=0)return;fn();g.setLineDash([3000,3000]);g.lineDashOffset=3000*(1-d);g.lineWidth=lw;g.strokeStyle=col;g.lineJoin='round';g.lineCap='round';g.stroke();g.setLineDash([]);}
function check(x,y,r,p,col){if(p<=0)return;g.save();g.fillStyle=col;g.globalAlpha*=eo5(p);g.beginPath();g.arc(x,y,r,0,TAU);g.fill();g.globalAlpha=1;g.strokeStyle='#fff';g.lineWidth=5;g.lineCap='round';g.lineJoin='round';const q=eio(p);
  const a={x:x-r*0.45,y:y},b={x:x-r*0.1,y:y+r*0.35},c={x:x+r*0.5,y:y-r*0.35};g.beginPath();g.moveTo(a.x,a.y);if(q<0.4){const u=q/0.4;g.lineTo(lerp(a.x,b.x,u),lerp(a.y,b.y,u));}else{g.lineTo(b.x,b.y);const u=(q-0.4)/0.6;g.lineTo(lerp(b.x,c.x,u),lerp(b.y,c.y,u));}g.stroke();g.restore();}
function speedLines(x,y,n,len,sp,a,t){g.save();g.lineCap='round';for(let j=0;j<n;j++){const yy=y-n*14+j*28,L=len*(0.6+0.4*rnd(j));const lg=g.createLinearGradient(x-L,0,x,0);lg.addColorStop(0,'rgba(255,255,255,0)');lg.addColorStop(1,`rgba(255,255,255,${0.55*a})`);g.strokeStyle=lg;g.lineWidth=4;g.beginPath();g.moveTo(x-L,yy);g.lineTo(x,yy);g.stroke();}g.restore();}
// ---- shots ----
function s0(t){glow(540,900,700,'rgba(255,42,42,A)',0.16);
  kin('ESTO ES',540,720,92,'#fff',t,-0.5,2.5);kin('UN DÍA',540,930,220,RED,t,-0.35,2.5,{stroke:'#5a0000'});kin('DE CARRERA',540,1070,120,'#fff',t,-0.2,2.5);
  bar(540,1110,560,10,RED,t,0.2,2.5);
  const u=eio(prog(t,0.2,2.4)),x=lerp(-160,1240,u);speedLines(x-90,1300,5,260,0,clamp(u*3)*(1-clamp((u-0.85)*6)),t);kart(x,1300,0,0.36,null,0);}
function s1(t){const t0=2.5,cx=540,cy=820,R=190;glow(cx,cy,600,'rgba(46,139,255,A)',0.15);
  onLine(()=>{g.beginPath();g.arc(cx,cy,R,-Math.PI/2,Math.PI*1.5);},eio(prog(t,t0-0.1,t0+0.8)),12,'#fff');
  for(let k=0;k<12;k++){const a=k*TAU/12,p=eo5(prog(t,t0+0.3+k*0.03,t0+0.6+k*0.03));if(p<=0)continue;g.strokeStyle=`rgba(255,255,255,${0.6*p})`;g.lineWidth=k%3?3:7;g.beginPath();g.moveTo(cx+Math.cos(a)*(R-22),cy+Math.sin(a)*(R-22));g.lineTo(cx+Math.cos(a)*(R-(k%3?40:55)),cy+Math.sin(a)*(R-(k%3?40:55)));g.stroke();}
  const hp=eio(prog(t,t0+0.4,t0+1.8)),ha=-Math.PI/2+hp*(5/12)*TAU,ma=-Math.PI/2+hp*TAU*5;const ap=eo5(prog(t,t0+0.3,t0+0.7));g.save();g.globalAlpha=ap;g.lineCap='round';
  g.strokeStyle='#fff';g.lineWidth=12;g.beginPath();g.moveTo(cx,cy);g.lineTo(cx+Math.cos(ha)*100,cy+Math.sin(ha)*100);g.stroke();g.strokeStyle=BLU;g.lineWidth=7;g.beginPath();g.moveTo(cx,cy);g.lineTo(cx+Math.cos(ma)*150,cy+Math.sin(ma)*150);g.stroke();g.fillStyle=BLU;g.beginPath();g.arc(cx,cy,14,0,TAU);g.fill();g.restore();
  kin('5:00 AM',540,1190,150,'#fff',t,t0+0.5,5.0);kin('EL DÍA EMPIEZA TEMPRANO',540,1270,40,BLU,t,t0+0.8,5.0,{w:600});}
function s2(t){const t0=5;kin('REVISIÓN',540,560,130,'#fff',t,t0,7.5,{stroke:RED});
  ['LLANTAS','CADENA','FRENOS'].forEach((s,j)=>{const ti=t0+0.4+j*0.5,a=eo5(prog(t,ti,ti+0.4)),b=eio(prog(t,7.2,7.5));if(a<=0)return;const y=720+j*150;g.save();g.globalAlpha=a*(1-b);g.translate((1-a)*160,0);
    g.fillStyle='rgba(20,20,26,0.96)';g.beginPath();g.roundRect(220,y,640,110,55);g.fill();g.strokeStyle='rgba(255,255,255,0.15)';g.lineWidth=3;g.stroke();g.font=F(52);g.fillStyle='#fff';g.textAlign='left';g.fillText(s,290,y+74);g.restore();
    g.save();g.globalAlpha=1-b;check(800,y+55,34,prog(t,ti+0.25,ti+0.6),RED);g.restore();});}
const HELM=()=>{g.beginPath();g.moveTo(-170,90);g.bezierCurveTo(-200,-60,-90,-150,30,-150);g.bezierCurveTo(150,-150,200,-60,190,30);g.quadraticCurveTo(185,90,130,100);g.lineTo(-170,90);g.closePath();};
const VIS=()=>{g.beginPath();g.moveTo(-10,-60);g.quadraticCurveTo(110,-75,185,-30);g.lineTo(190,30);g.quadraticCurveTo(80,35,-10,20);g.closePath();};
function s3(t){const t0=7.5;glow(540,830,600,'rgba(255,42,42,A)',0.16);g.save();g.translate(540,830);g.scale(1.45,1.45);
  const d=eio(prog(t,t0-0.1,t0+0.8));if(d>0){HELM();g.fillStyle=`rgba(240,240,245,${eo5(prog(t,t0+0.5,t0+1.0))})`;g.fill();onLine(HELM,d,7,'#fff');
    g.save();HELM();g.clip();g.fillStyle=RED;g.globalAlpha=eo5(prog(t,t0+0.6,t0+1.0));g.fillRect(-220,-10,440,26);g.restore();
    const v=eio(prog(t,t0+1.0,t0+1.6));g.save();VIS();g.clip();g.fillStyle='#111';g.fillRect(-20,-90,230,40+v*80);const lg=g.createLinearGradient(0,-80,0,40);lg.addColorStop(0,'#ffcf3a');lg.addColorStop(1,'#ff4a1a');g.fillStyle=lg;g.globalAlpha=v;g.fillRect(-20,-90,230,40+v*90);g.restore();onLine(VIS,d,5,'#fff');}
  g.restore();kin('CASCO PUESTO',540,1180,120,'#fff',t,t0+0.6,10,{stroke:RED});kin('MODO CARRERA: ON',540,1260,42,RED,t,t0+1.1,10,{w:600});}
function s4(t){const t0=10;kin('A LA PARRILLA',540,520,110,'#fff',t,t0,12.5,{stroke:BLU});const z=lerp(1,1.06,eio(prog(t,t0,12.5)));g.save();g.translate(540,1000);g.scale(z,z);g.translate(-540,-1000);
  const SL=[[420,700],[660,760],[420,880],[660,940],[420,1060],[660,1120]];SL.forEach(([x,y],j)=>{const p=eo5(prog(t,t0+0.2+j*0.12,t0+0.7+j*0.12));if(p<=0)return;const me=j===1;g.save();g.globalAlpha=p;
    g.strokeStyle=me?BLU:'rgba(255,255,255,0.3)';g.lineWidth=me?5:3;g.beginPath();g.moveTo(x-80,y-55);g.lineTo(x-80,y+50);g.lineTo(x+80,y+50);g.lineTo(x+80,y-55);g.stroke();
    if(me){const rg=g.createRadialGradient(x,y,10,x,y,140);rg.addColorStop(0,'rgba(46,139,255,0.35)');rg.addColorStop(1,'rgba(46,139,255,0)');g.fillStyle=rg;g.fillRect(x-150,y-150,300,300);}
    g.restore();g.save();g.globalAlpha=p;kart(x,y-4+(1-p)*40,-Math.PI/2,0.27,me?null:'grayscale(1) brightness(0.5)',0);g.restore();
    if(me){const q=eo5(prog(t,t0+1.1,t0+1.5));g.save();g.globalAlpha=q;g.fillStyle=BLU;g.beginPath();g.roundRect(x+100,y-30,110,60,30);g.fill();g.font=F(40);g.fillStyle='#fff';g.textAlign='center';g.fillText('#2',x+155,y+14);g.restore();}});g.restore();}
function s5(t){const t0=12.5,LO=15.6;kin('5 LUCES…',540,560,110,'#fff',t,t0,LO,{});const out=t>=LO;
  g.fillStyle='#0e0e12';g.beginPath();g.roundRect(110,760,860,190,95);g.fill();
  [200,370,540,710,880].forEach((x,j)=>{const on=out?0:eo5(prog(t,t0+0.4+j*0.5,t0+0.55+j*0.5));const y=855;g.fillStyle='#17171c';g.beginPath();g.arc(x,y,62,0,TAU);g.fill();
    if(on>0){const rg=g.createRadialGradient(x,y,4,x,y,130);rg.addColorStop(0,`rgba(255,42,42,${0.55*on})`);rg.addColorStop(1,'rgba(255,42,42,0)');g.fillStyle=rg;g.beginPath();g.arc(x,y,130,0,TAU);g.fill();g.fillStyle=`rgba(255,42,42,${on})`;g.beginPath();g.arc(x,y,52,0,TAU);g.fill();g.fillStyle=`rgba(255,255,255,${0.35*on})`;g.beginPath();g.arc(x-16,y-16,13,0,TAU);g.fill();}
    g.strokeStyle='rgba(255,255,255,0.15)';g.lineWidth=3;g.beginPath();g.arc(x,y,62,0,TAU);g.stroke();});
  kin('…Y SE APAGAN',540,1130,70,RED,t,t0+2.6,LO+0.1,{});}
function s6(t){const t0=15.75;g.save();const n=36;for(let j=0;j<n;j++){const a=j*TAU/n+0.05*j,ph=((t-t0)*0.8+rnd(j))%1,r0=120+ph*900,L=120+ph*260;const al=Math.sin(Math.PI*ph)*0.6;g.strokeStyle=`rgba(255,${120+j%3*40},${80+j%2*60},${al})`;g.lineWidth=4+ph*6;g.lineCap='round';
    g.beginPath();g.moveTo(540+Math.cos(a)*r0,900+Math.sin(a)*r0*1.3);g.lineTo(540+Math.cos(a)*(r0+L),900+Math.sin(a)*(r0+L)*1.3);g.stroke();}g.restore();
  glow(540,900,500,'rgba(255,42,42,A)',0.3);const p=eo5(prog(t,t0,t0+0.45));g.save();g.translate(540,960);const sc=lerp(1.35,1,p);g.scale(sc,sc);g.globalAlpha=p;g.font=F(230);g.textAlign='center';
  for(let i=6;i>=1;i--){g.fillStyle=`rgba(0,0,0,${0.14*i})`;g.fillText('¡VAMOS!',i*4,i*5);}g.lineWidth=18;g.strokeStyle='#5a0000';g.lineJoin='round';g.strokeText('¡VAMOS!',0,0);g.fillStyle='#fff';g.fillText('¡VAMOS!',0,0);g.restore();}
function s7(t){const t0=17.25,u=t-t0;g.save();g.fillStyle='#0f0f13';g.fillRect(280,0,520,H);g.strokeStyle='rgba(255,255,255,0.6)';g.lineWidth=5;g.beginPath();g.moveTo(280,0);g.lineTo(280,H);g.moveTo(800,0);g.lineTo(800,H);g.stroke();
  g.fillStyle='rgba(255,255,255,0.35)';const off=(u*900)%160;for(let y=-160+off;y<H;y+=160)g.fillRect(535,y,10,80);
  // kerbs
  for(let y=-160+off;y<H;y+=80){g.fillStyle=((Math.floor((y-off)/80))%2)?RED:'#fff';g.fillRect(262,y,18,80);g.fillRect(800,y,18,80);}
  g.restore();
  const k1y=lerp(820,2050,eio(prog(u,0.2,1.4))),k2y=lerp(720,2050,eio(prog(u,1.0,2.4)));
  kart(420,k1y,-Math.PI/2,0.3,'grayscale(1) brightness(0.55)',0);kart(660,k2y,-Math.PI/2,0.3,'grayscale(1) brightness(0.55)',0);
  const myx=lerp(660,420,eio(prog(u,1.2,1.7)));kart(myx,1180,-Math.PI/2+0.12*Math.sin(Math.PI*prog(u,1.2,1.7))*-1,0.33,null,0);
  kin('CADA METRO',540,400,100,'#fff',t,t0+0.1,19.75,{stroke:RED});kin('CUENTA',540,510,100,RED,t,t0+0.25,19.75,{});}
function s8(t){const t0=19.75;const cols=8,rows=6,s=100,x0=540-cols*s/2+20,y0=640;for(let c=0;c<cols;c++)for(let r=0;r<rows;r++){const p=eio(prog(t,t0+0.1+c*0.07+r*0.03,t0+0.45+c*0.07+r*0.03));if(p<=0)continue;
    const wv=Math.sin((c*0.6)-(t-t0)*3)*8*p;g.save();g.translate(x0+c*s+s/2,y0+r*s+s/2+wv);g.scale(1,p);g.fillStyle=(c+r)%2?'#111':'#fff';g.fillRect(-s/2,-s/2,s,s);g.restore();}
  g.strokeStyle='#fff';g.lineWidth=10;g.lineCap='round';const pp=eo5(prog(t,t0,t0+0.4));g.globalAlpha=pp;g.beginPath();g.moveTo(x0-20,y0-40);g.lineTo(x0-20,y0+rows*s+260);g.stroke();g.globalAlpha=1;
  kin('BANDERA A CUADROS',540,560,96,'#fff',t,t0+0.3,22,{});}
function s9(t){const t0=22;glow(540,1000,700,'rgba(255,42,42,A)',0.14);kin('GANES O PIERDAS,',540,470,96,'#fff',t,t0,25,{});kin('SIEMPRE APRENDES',540,590,110,RED,t,t0+0.4,25,{stroke:'#5a0000'});
  const m=IM.m,mh=500,mw=mh*m.width/m.height,p=eo5(prog(t,t0+0.7,t0+1.4)),b=eio(prog(t,24.7,25));g.save();g.globalAlpha=p*(1-b);g.drawImage(m,540-mw/2,690+(1-p)*30,mw,mh);g.restore();
  kin('¿CUÁNDO FUE TU PRIMERA CARRERA?',540,1290,44,'rgba(255,255,255,0.85)',t,t0+1.6,25,{w:600});}
function s10(t){const st=25.1;const a=eo5(prog(t,st,st+0.7));g.save();g.globalAlpha=a;const lw=700;g.drawImage(IM.mo,W/2-lw/2,300+(1-a)*30,lw,lw*IM.mo.height/IM.mo.width);g.restore();
  const m=IM.m,mh=560;const b=eo5(prog(t,st+0.3,st+1));g.save();g.globalAlpha=b;g.drawImage(m,W/2-mh*m.width/m.height/2,640+(1-b)*30,mh*m.width/m.height,mh);g.restore();
  ribbon(W/2,1250,420,90,RED,eo5(prog(t,st+0.6,st+1.1)),-0.03);title('SÍGUELO',W/2,1280,84,{c:RED,d:'#6b0000'},t,st+0.6);
  const sp=eo5(prog(t,st+1,st+1.5));g.save();g.globalAlpha=sp;g.font=F(24,600);g.fillStyle='rgba(255,255,255,0.5)';g.textAlign='center';g.fillText('EQUIPO',330,1380);g.fillText('ACADEMIA',750,1380);
  g.drawImage(IM.pz,205,1500-125*IM.pz.height/IM.pz.width,250,250*IM.pz.height/IM.pz.width);g.drawImage(IM.wk,750-92*IM.wk.width/IM.wk.height,1408,185*IM.wk.width/IM.wk.height,185);g.restore();}
const SHOTS=[s0,s1,s2,s3,s4,s5,s6,s7,s8,s9,s10];
const WCOL=[RED,'#fff',BLU,'#fff',RED,null,'#fff',RED,'#fff',null];
function render(t){g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;bgd();let k=0;for(let i=0;i<SH.length-1;i++)if(t>=SH[i])k=i;
  // wipe: scene swaps under a curved band at each boundary
  let i=-1;for(let j=1;j<SH.length-1;j++)if(Math.abs(t-SH[j])<0.3)i=j;
  let shown=k;if(i>0&&WCOL[i-1]){shown=t<SH[i]?i-1:i;}
  g.save();SHOTS[shown](t);g.restore();
  if(i>0&&WCOL[i-1]){const p=eio(prog(t,SH[i]-0.3,SH[i]+0.3));const y=lerp(H+900,-900,p);g.save();g.translate(540,y);g.rotate(-0.18);g.fillStyle=WCOL[i-1];g.beginPath();g.roundRect(-1100,-650,2200,1300,650);g.fill();g.restore();}
  if(i===6){} // lights-out cut is hard on purpose (no band)
  if(Math.abs(t-SH[10])<0.35){const q=1-Math.abs(t-SH[10])/0.35;g.fillStyle=`rgba(3,3,4,${eio(q)})`;g.fillRect(0,0,W,H);}
  g.fillStyle='rgba(255,255,255,0.1)';g.fillRect(0,H-6,W,6);g.fillStyle=RED;g.fillRect(0,H-6,W*t/29,6);
  const fo=prog(t,28.4,29);if(fo>0){g.fillStyle=`rgba(0,0,0,${fo})`;g.fillRect(0,0,W,H);}}
