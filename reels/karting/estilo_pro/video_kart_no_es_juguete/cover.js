function render(t){g.setTransform(1,0,0,1,0,0);g.fillStyle='#060302';g.fillRect(0,0,W,H);
  g.save();g.translate(560,1020);for(let i=0;i<16;i++){g.rotate(TAU/16);g.fillStyle=i%2?'rgba(255,122,26,0.10)':'rgba(255,122,26,0.02)';g.beginPath();g.moveTo(0,0);g.lineTo(-80,-1300);g.lineTo(80,-1300);g.closePath();g.fill();}g.restore();
  const rg=g.createRadialGradient(560,1020,40,560,1020,600);rg.addColorStop(0,'rgba(255,122,26,0.5)');rg.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=rg;g.fillRect(0,0,W,H);
  const Tt=(s,y,sz,fill,stroke)=>{g.save();g.translate(540,y);g.rotate(-0.05);g.font=F(sz);g.textAlign='center';for(let i=6;i>=1;i--){g.fillStyle=`rgba(0,0,0,${0.15*i})`;g.fillText(s,i*4,i*5);}g.lineWidth=sz*0.12;g.strokeStyle=stroke;g.lineJoin='round';g.strokeText(s,0,0);g.fillStyle=fill;g.fillText(s,0,0);g.restore();};
  Tt('¿ESTO ES UN',420,130,'#fff','#6b2a00');Tt('JUGUETE?',580,190,'#FF7A1A','#3a1400');
  g.save();for(let j=0;j<7;j++){const y=920+j*40,L=220+((j*53)%4)*70;const lg=g.createLinearGradient(385-L,0,385,0);lg.addColorStop(0,'rgba(255,160,60,0)');lg.addColorStop(1,'rgba(255,190,120,0.8)');g.strokeStyle=lg;g.lineWidth=6;g.lineCap='round';g.beginPath();g.moveTo(385-L,y);g.lineTo(390,y);g.stroke();}g.restore();
  g.save();g.translate(580,1040);g.rotate(-0.12);g.shadowColor='rgba(0,0,0,0.8)';g.shadowBlur=40;kart(0,0,0,1.25,null,0);g.restore();
  g.save();g.translate(800,1360);g.rotate(0.12);g.fillStyle='#fff';g.beginPath();g.arc(0,0,140,0,TAU);g.fill();g.lineWidth=10;g.strokeStyle='#FF7A1A';g.stroke();g.font=F(86);g.fillStyle='#111';g.textAlign='center';g.fillText('+100',0,16);g.font=F(44);g.fillStyle='#FF7A1A';g.fillText('KM/H',0,64);g.restore();
  const m=IM.m,mh=430,mw=mh*m.width/m.height;g.drawImage(m,250-mw/2,1540-mh,mw,mh);
  g.save();g.translate(540,1620);g.rotate(-0.03);g.fillStyle='#FF7A1A';g.beginPath();g.roundRect(-300,-60,600,92,46);g.fill();g.font=F(58);g.fillStyle='#fff';g.textAlign='center';g.fillText('MIRA ESTO',0,12);g.restore();}
