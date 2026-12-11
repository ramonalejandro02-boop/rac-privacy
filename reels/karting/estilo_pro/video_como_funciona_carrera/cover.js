function render(t){g.setTransform(1,0,0,1,0,0);bg();
  const rg=g.createRadialGradient(540,1000,30,540,1000,700);rg.addColorStop(0,'rgba(46,139,255,0.28)');rg.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=rg;g.fillRect(0,0,W,H);
  // lights all red + gantry
  g.save();g.fillStyle='#0e0e12';g.beginPath();g.roundRect(190,300,700,140,70);g.fill();[270,450,630,810].forEach(x=>{const y=370;const r2=g.createRadialGradient(x,y,4,x,y,100);r2.addColorStop(0,'rgba(255,42,42,0.6)');r2.addColorStop(1,'rgba(255,42,42,0)');g.fillStyle=r2;g.beginPath();g.arc(x,y,100,0,TAU);g.fill();g.fillStyle='#FF2A2A';g.beginPath();g.arc(x,y,42,0,TAU);g.fill();g.fillStyle='rgba(255,255,255,0.4)';g.beginPath();g.arc(x-13,y-13,11,0,TAU);g.fill();});g.restore();
  titleA('¿CÓMO FUNCIONA',W/2,590,110,BLUE,9,0,1);titleA('UNA CARRERA',W/2,710,110,BLUE,9,0,1);titleA('DE KARTING?',W/2,830,110,BLUE,9,0,1);
  // kart big with speed lines
  g.save();for(let j=0;j<7;j++){const y=1000+j*36,L=200+((j*53)%4)*60;const lg=g.createLinearGradient(420-L,0,420,0);lg.addColorStop(0,'rgba(46,139,255,0)');lg.addColorStop(1,'rgba(120,180,255,0.7)');g.strokeStyle=lg;g.lineWidth=5;g.lineCap='round';g.beginPath();g.moveTo(420-L,y);g.lineTo(425,y);g.stroke();}g.restore();
  kart(560,1105,0,0.95,null,0);
  // badge
  g.save();g.translate(540,1330);g.rotate(-0.04);g.fillStyle='#2E8BFF';g.beginPath();g.roundRect(-250,-60,500,110,55);g.fill();g.font=F(64);g.fillStyle='#fff';g.textAlign='center';g.fillText('4 PASOS',0,22);g.restore();
  g.font=F(36,600);g.fillStyle='rgba(255,255,255,0.85)';g.textAlign='center';g.fillText('DE LA PRÁCTICA AL PODIO',540,1460);
  const lw=300;g.drawImage(IM.mo,W/2-lw/2,1520,lw,lw*IM.mo.height/IM.mo.width);}
