function render(t){g.setTransform(1,0,0,1,0,0);g.fillStyle='#030502';g.fillRect(0,0,W,H);
  g.save();g.translate(540,1150);for(let i=0;i<16;i++){g.rotate(TAU/16);g.fillStyle=i%2?'rgba(198,255,61,0.08)':'rgba(198,255,61,0.02)';g.beginPath();g.moveTo(0,0);g.lineTo(-80,-1400);g.lineTo(80,-1400);g.closePath();g.fill();}g.restore();
  const rg=g.createRadialGradient(540,1050,40,540,1050,600);rg.addColorStop(0,'rgba(198,255,61,0.32)');rg.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=rg;g.fillRect(0,0,W,H);
  const Tt=(s,y,sz,fill,stroke)=>{g.save();g.translate(540,y);g.rotate(-0.05);g.font=F(sz);g.textAlign='center';for(let i=6;i>=1;i--){g.fillStyle=`rgba(0,0,0,${0.15*i})`;g.fillText(s,i*4,i*5);}g.lineWidth=sz*0.12;g.strokeStyle=stroke;g.lineJoin='round';g.strokeText(s,0,0);g.fillStyle=fill;g.fillText(s,0,0);g.restore();};
  Tt('¿POR QUÉ LEVANTA',410,112,'#fff','#2a3a00');Tt('UNA LLANTA?',560,150,'#C6FF3D','#2a3a00');
  g.strokeStyle='rgba(255,255,255,0.4)';g.lineWidth=4;g.beginPath();g.moveTo(100,1280);g.lineTo(980,1280);g.stroke();
  rear(500,1280,0.15,1.15,1);
  const wy=1280-Math.sin(0.15)*621;g.save();g.strokeStyle='#C6FF3D';g.lineWidth=12;g.lineCap='round';g.beginPath();g.moveTo(930,wy-20);g.lineTo(930,wy-180);g.stroke();g.fillStyle='#C6FF3D';g.beginPath();g.moveTo(930,wy-215);g.lineTo(895,wy-160);g.lineTo(965,wy-160);g.closePath();g.fill();g.restore();
  g.save();g.translate(220,800);g.rotate(-0.12);g.fillStyle='#C6FF3D';g.beginPath();g.arc(0,0,110,0,TAU);g.fill();g.lineWidth=8;g.strokeStyle='#fff';g.stroke();g.font=F(44);g.fillStyle='#1a2400';g.textAlign='center';g.fillText('DATO',0,-5);g.fillText('CURIOSO',0,40);g.restore();
  g.save();g.translate(540,1440);g.rotate(-0.03);g.fillStyle='#C6FF3D';g.beginPath();g.roundRect(-310,-60,620,92,46);g.fill();g.font=F(56);g.fillStyle='#1a2400';g.textAlign='center';g.fillText('TE LO EXPLICO',0,12);g.restore();}
