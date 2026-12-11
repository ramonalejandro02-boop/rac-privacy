function render(t){g.setTransform(1,0,0,1,0,0);g.fillStyle='#03050a';g.fillRect(0,0,W,H);
  // rays from behind the character
  g.save();g.translate(400,1000);for(let i=0;i<14;i++){g.rotate(TAU/14);g.fillStyle=i%2?'rgba(46,139,255,0.10)':'rgba(46,139,255,0.03)';g.beginPath();g.moveTo(0,0);g.lineTo(-90,-1400);g.lineTo(90,-1400);g.closePath();g.fill();}g.restore();
  const rg=g.createRadialGradient(400,1000,40,400,1000,560);rg.addColorStop(0,'rgba(46,139,255,0.55)');rg.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=rg;g.fillRect(0,0,W,H);
  // title
  const T=(s,y,sz,fill,stroke)=>{g.save();g.translate(540,y);g.rotate(-0.05);g.font=F(sz);g.textAlign='center';for(let i=6;i>=1;i--){g.fillStyle=`rgba(0,0,0,${0.15*i})`;g.fillText(s,i*4,i*5);}
    g.lineWidth=sz*0.12;g.strokeStyle=stroke;g.lineJoin='round';g.strokeText(s,0,0);g.fillStyle=fill;g.fillText(s,0,0);g.restore();};
  T('¿TU PRIMERA',420,150,'#fff','#0b3a80');T('CARRERA?',575,190,'#FFD21F','#7a4a00');
  // podium + character
  g.save();const lg=g.createLinearGradient(0,1330,0,1560);lg.addColorStop(0,'#2E8BFF');lg.addColorStop(1,'#08152b');g.fillStyle=lg;g.beginPath();g.roundRect(230,1330,340,230,[30,30,0,0]);g.fill();g.font=F(130);g.fillStyle='#fff';g.textAlign='center';g.fillText('1',400,1490);g.restore();
  const m=IM.m,mh=720,mw=mh*m.width/m.height;g.save();g.shadowColor='rgba(46,139,255,0.9)';g.shadowBlur=60;g.drawImage(m,400-mw/2,1338-mh,mw,mh);g.restore();
  // start lights small vertical on right + sticker
  g.save();g.fillStyle='#0e0e12';g.beginPath();g.roundRect(800,690,120,420,60);g.fill();[760,860,960,1060].forEach((y,j)=>{const c=j<3?'255,42,42':'40,220,90';const r2=g.createRadialGradient(860,y,3,860,y,80);r2.addColorStop(0,`rgba(${c},0.55)`);r2.addColorStop(1,`rgba(${c},0)`);g.fillStyle=r2;g.beginPath();g.arc(860,y,80,0,TAU);g.fill();g.fillStyle=`rgb(${c})`;g.beginPath();g.arc(860,y,36,0,TAU);g.fill();});g.restore();
  g.save();g.translate(790,1300);g.rotate(0.12);g.fillStyle='#FFD21F';g.beginPath();g.arc(0,0,135,0,TAU);g.fill();g.lineWidth=8;g.strokeStyle='#fff';g.stroke();g.font=F(110);g.fillStyle='#111';g.textAlign='center';g.fillText('4',0,22);g.font=F(44);g.fillText('PASOS',0,72);g.restore();
  // bottom line
  g.save();g.translate(540,1630);g.rotate(-0.03);g.fillStyle='#fff';g.beginPath();g.roundRect(-330,-62,660,96,48);g.fill();g.font=F(60);g.fillStyle='#0b3a80';g.textAlign='center';g.fillText('ASÍ FUNCIONA',0,10);g.restore();}
