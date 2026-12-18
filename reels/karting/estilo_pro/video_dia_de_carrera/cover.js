function render(t){g.setTransform(1,0,0,1,0,0);g.fillStyle='#030304';g.fillRect(0,0,W,H);
  g.save();g.translate(540,1250);for(let i=0;i<18;i++){g.rotate(TAU/18);g.fillStyle=i%2?'rgba(255,42,42,0.09)':'rgba(255,42,42,0.02)';g.beginPath();g.moveTo(0,0);g.lineTo(-90,-1500);g.lineTo(90,-1500);g.closePath();g.fill();}g.restore();
  const rg=g.createRadialGradient(540,1150,40,540,1150,650);rg.addColorStop(0,'rgba(255,42,42,0.35)');rg.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=rg;g.fillRect(0,0,W,H);
  g.fillStyle='#0e0e12';g.beginPath();g.roundRect(170,290,740,130,65);g.fill();
  [240,390,540,690,840].forEach(x=>{const r2=g.createRadialGradient(x,355,4,x,355,100);r2.addColorStop(0,'rgba(255,42,42,0.6)');r2.addColorStop(1,'rgba(255,42,42,0)');g.fillStyle=r2;g.beginPath();g.arc(x,355,100,0,TAU);g.fill();g.fillStyle='#FF2A2A';g.beginPath();g.arc(x,355,40,0,TAU);g.fill();g.fillStyle='rgba(255,255,255,0.35)';g.beginPath();g.arc(x-12,343,10,0,TAU);g.fill();});
  const Tt=(s,y,sz,fill,stroke)=>{g.save();g.translate(540,y);g.rotate(-0.05);g.font=F(sz);g.textAlign='center';for(let i=6;i>=1;i--){g.fillStyle=`rgba(0,0,0,${0.15*i})`;g.fillText(s,i*4,i*5);}g.lineWidth=sz*0.1;g.strokeStyle=stroke;g.lineJoin='round';g.strokeText(s,0,0);g.fillStyle=fill;g.fillText(s,0,0);g.restore();};
  Tt('UN DÍA',640,230,'#FF2A2A','#4a0000');Tt('DE CARRERA',790,130,'#fff','#4a0000');
  const m=IM.m,mh=600,mw=mh*m.width/m.height;g.drawImage(m,560-mw/2,880,mw,mh);
  kart(250,1360,-Math.PI/2-0.3,0.42,null,0);
  g.save();g.translate(830,1010);g.rotate(0.12);g.fillStyle='#FF2A2A';g.beginPath();g.arc(0,0,105,0,TAU);g.fill();g.lineWidth=8;g.strokeStyle='#fff';g.stroke();g.font=F(46);g.fillStyle='#fff';g.textAlign='center';g.fillText('30',0,-2);g.font=F(30);g.fillText('SEGUNDOS',0,34);g.restore();
  g.save();g.translate(540,1560);g.rotate(-0.03);g.fillStyle='#fff';g.beginPath();g.roundRect(-300,-60,600,92,46);g.fill();g.font=F(54);g.fillStyle='#b00000';g.textAlign='center';g.fillText('¿LO HAS VIVIDO?',0,12);g.restore();}
