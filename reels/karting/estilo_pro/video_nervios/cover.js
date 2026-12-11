function render(t){g.setTransform(1,0,0,1,0,0);g.fillStyle='#050205';g.fillRect(0,0,W,H);
  const rg=g.createRadialGradient(540,1050,40,540,1050,620);rg.addColorStop(0,'rgba(255,59,92,0.45)');rg.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=rg;g.fillRect(0,0,W,H);
  const Tt=(s,y,sz,fill,stroke)=>{g.save();g.translate(540,y);g.rotate(-0.05);g.font=F(sz);g.textAlign='center';for(let i=6;i>=1;i--){g.fillStyle=`rgba(0,0,0,${0.15*i})`;g.fillText(s,i*4,i*5);}g.lineWidth=sz*0.12;g.strokeStyle=stroke;g.lineJoin='round';g.strokeText(s,0,0);g.fillStyle=fill;g.fillText(s,0,0);g.restore();};
  Tt('¿NERVIOS',420,165,'#fff','#8a0f25');Tt('ANTES DE CORRER?',560,108,'#FF3B5C','#3a0010');
  // heartbeat red -> mint behind character
  g.save();g.lineJoin='round';g.lineCap='round';const lg=g.createLinearGradient(60,0,1020,0);lg.addColorStop(0,'rgba(255,59,92,0)');lg.addColorStop(0.15,'#FF3B5C');lg.addColorStop(0.55,'#FF3B5C');lg.addColorStop(0.75,'#2EE6A8');lg.addColorStop(1,'rgba(46,230,168,0)');
  g.beginPath();for(let x=60;x<=1020;x++){const c=clamp((x-560)/220);const y=1060+(1-c)*140*ecg(x+40)+c*40*Math.sin(TAU*x/380);x===60?g.moveTo(x,y):g.lineTo(x,y);}g.strokeStyle='rgba(255,255,255,0.12)';g.lineWidth=22;g.stroke();g.strokeStyle=lg;g.lineWidth=9;g.stroke();g.restore();
  const m=IM.m,mh=760,mw=mh*m.width/m.height;g.save();g.shadowColor='rgba(255,59,92,0.8)';g.shadowBlur=60;g.drawImage(m,420-mw/2,1520-mh,mw,mh);g.restore();
  g.save();g.translate(800,1290);g.rotate(0.12);g.fillStyle='#2EE6A8';g.beginPath();g.arc(0,0,140,0,TAU);g.fill();g.lineWidth=8;g.strokeStyle='#fff';g.stroke();g.font=F(110);g.fillStyle='#062a1e';g.textAlign='center';g.fillText('3',0,18);g.font=F(46);g.fillText('TRUCOS',0,70);g.restore();
  g.save();g.translate(540,1620);g.rotate(-0.03);g.fillStyle='#fff';g.beginPath();g.roundRect(-360,-60,720,92,46);g.fill();g.font=F(54);g.fillStyle='#8a0f25';g.textAlign='center';g.fillText('PARA CALMARTE YA',0,10);g.restore();}
