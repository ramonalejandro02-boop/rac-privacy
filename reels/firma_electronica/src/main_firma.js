function main(){
 const T=TL.total;
 const chepe={shirt:'#e8833a',pants:'#2a3550',skin:C.skin2,hair:'#2b211c',helmet:true};
 const sarB=(x,y,label,s=1)=>`<g transform="translate(${x},${y}) scale(${s})"><rect x="0" y="60" width="320" height="300" fill="#fff" stroke="${C.ink}" stroke-width="6"/><rect x="-10" y="20" width="340" height="56" rx="8" fill="${C.blue}" stroke="${C.ink}" stroke-width="6"/><text x="160" y="60" text-anchor="middle" style="font:900 34px Inter;fill:#fff">${label}</text>${[30,120,210].map(c=>`<rect x="${c}" y="110" width="80" height="80" fill="#cfe3ff" stroke="${C.ink}" stroke-width="4"/>`).join('')}<rect x="125" y="240" width="70" height="120" fill="${C.ink}"/></g>`;
 const congress=(x,y,s=1)=>`<g transform="translate(${x},${y}) scale(${s})"><path d="M-20 90 L170 0 L360 90 Z" fill="#e9eef8" stroke="${C.ink}" stroke-width="6"/><rect x="0" y="90" width="340" height="24" fill="#fff" stroke="${C.ink}" stroke-width="5"/>${[20,90,160,230,300].map(c=>`<rect x="${c}" y="114" width="24" height="200" fill="#fff" stroke="${C.ink}" stroke-width="4"/>`).join('')}<rect x="-10" y="314" width="360" height="26" fill="#fff" stroke="${C.ink}" stroke-width="5"/><text x="170" y="74" text-anchor="middle" style="font:900 26px Inter;fill:${C.ink}">CONGRESO</text></g>`;
 const book=(id,x,y,title,sub,s=1)=>`<g id="${id}" transform="translate(${x},${y}) scale(${s})"><rect x="-150" y="-110" width="300" height="220" rx="14" fill="${C.blue}" stroke="${C.ink}" stroke-width="6"/><rect x="-130" y="-92" width="260" height="184" rx="8" fill="none" stroke="#fff" stroke-width="3" opacity=".6"/><text x="0" y="-20" text-anchor="middle" style="font:800 34px Fraunces;fill:#fff">${title}</text><text x="0" y="40" text-anchor="middle" style="font:900 52px Inter;fill:#fff">${sub}</text></g>`;
 const price=(id,x,y,amt,lbl)=>`<div id="${id}" class="abs" style="left:${x}px;top:${y}px;width:270px;padding:26px 0;background:#fff;border:5px solid var(--ink);border-radius:22px;box-shadow:9px 9px 0 var(--ink);text-align:center;opacity:0"><div style="font:800 26px Mono;letter-spacing:.08em;color:var(--mute)">${lbl}</div><div style="font:900 66px Inter;margin-top:8px;color:var(--blue)">${amt}</div></div>`;
 // ===== SC1 pulpería =====
 let a=0,b=S.s2.start-.05;
 shot(`<svg class="sc" viewBox="0 0 1080 1920">${floor(1250)}
   <g transform="translate(560,700)"><rect x="0" y="120" width="460" height="430" fill="#fff6e6" stroke="${C.ink}" stroke-width="6"/>${[0,1,2,3,4,5].map(i=>`<path d="M${i*80-10} 70 h80 v60 q-40 30 -80 0z" fill="${i%2?'#fff':C.coral}" stroke="${C.ink}" stroke-width="4"/>`).join('')}<rect x="40" y="0" width="380" height="72" rx="10" fill="${C.ink}"/><text x="230" y="50" text-anchor="middle" style="font:900 40px Inter;fill:#fff">PULPERÍA</text><rect x="40" y="200" width="380" height="24" fill="#8b5e3c"/>${[60,130,200,270,340].map((c,i)=>`<rect x="${c}" y="${150+(i%2)*8}" width="50" height="${50-(i%2)*8}" rx="6" fill="${['#3a7bd5','#f2b84b','#2e9e6b','#e2574c','#9c6ade'][i]}"/>`).join('')}<rect x="60" y="300" width="340" height="250" fill="#e3d6c3" stroke="${C.ink}" stroke-width="5"/></g>
   ${place('pD',-220,645,1.5,person(chepe))}
   <g id="ph1" transform="translate(470,700)" opacity="0"><rect x="-75" y="-125" width="150" height="250" rx="22" fill="${C.ink}"/><rect x="-62" y="-105" width="124" height="200" rx="10" fill="#fff"/><rect x="-54" y="-70" width="108" height="84" rx="10" fill="${C.blue}"/><text x="0" y="-36" text-anchor="middle" style="font:900 22px Inter;fill:#fff">FIRMA</text><text x="0" y="-8" text-anchor="middle" style="font:900 22px Inter;fill:#fff">ELECTRÓNICA</text><text x="0" y="56" text-anchor="middle" style="font:900 40px Inter;fill:${C.coral}">L ???</text></g></svg>
   <div class="ttl" style="top:330px"><span class="mask"><span class="t1">Imagine a</span></span><span class="mask"><span class="t1" style="color:var(--blue)">Don Chepe</span></span></div>
   <div id="tg1" class="tag" style="left:80px;top:540px;background:var(--ink);opacity:0">⚡ Electricista</div>`,a,b);
 up('.t1',.1); tl.fromTo('#tg1',{opacity:0,x:-80},{opacity:1,x:0,duration:.4,ease:B,immediateRender:false},wt('s1','electricista')-.1);
 walk('#pD',260,.2,2.0); mood('#pD','happy',0); blinks('#pD',a,b);
 tl.to(['.t1','#tg1'],{opacity:0,duration:.3},wt('s1','ahora')-.3);
 tl.to('#ph1',{opacity:1,duration:.01},wt('s1','ahora')-.1); tl.from('#ph1',{scale:0,y:200,transformOrigin:'50% 50%',duration:.45,ease:B},wt('s1','ahora')-.1); hit(wt('s1','ahora'),.8);
 arm('#pD','R',-70,wt('s1','ahora')-.1); mood('#pD','o',wt('s1','pagar')); hit(wt('s1','pagar'),.9,8);
 tl.fromTo('#ph1',{rotation:-4},{rotation:4,transformOrigin:'50% 50%',duration:.08,repeat:7,yoyo:true,immediateRender:false},wt('s1','firma'));
 // ===== SC2 prices + 3 years =====
 a=b; b=S.s3.start-.05;
 shot(`<svg class="sc" viewBox="0 0 1080 1920"><g id="cal2" transform="translate(300,1030)" opacity="0"><rect x="-170" y="-150" width="340" height="300" rx="22" fill="#fff" stroke="${C.ink}" stroke-width="6"/><rect x="-170" y="-150" width="340" height="80" rx="22" fill="${C.blue}"/><text x="0" y="-95" text-anchor="middle" style="font:800 36px Inter;fill:#fff">VENCE EN</text><text x="0" y="60" text-anchor="middle" style="font:800 150px Fraunces;fill:${C.ink}">3</text><text x="0" y="120" text-anchor="middle" style="font:700 34px Mono;fill:${C.ink};letter-spacing:4px">AÑOS</text></g>
   <g id="loop2" transform="translate(720,1030)" opacity="0"><path d="M-110 0 A110 110 0 1 1 0 110" fill="none" stroke="${C.coral}" stroke-width="22" stroke-linecap="round"/><path d="M-40 90 L0 110 L-30 145" fill="none" stroke="${C.coral}" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"/><text x="0" y="16" text-anchor="middle" style="font:900 40px Inter;fill:${C.coral}">L</text></g></svg>
   <div class="ttl" style="top:335px;font-size:76px"><span class="mask"><span class="t2">Lo que cobra</span></span><span class="mask"><span class="t2" style="color:var(--blue)">el SAR</span></span></div>
   ${price('p1',80,520,'L 350','PEQUEÑOS')}${price('p2',380,520,'L 700','MEDIANOS')}${price('p3',680,520,'L 1,500','GRANDES')}
   <div id="t2b" class="abs" style="left:560px;top:1200px;width:340px;text-align:center;font:900 46px/1.1 Inter;color:var(--coral);opacity:0">¡Pagar otra vez!</div>`,a,b);
 up('.t2',a+.05);
 [['#p1','trescientos'],['#p2','setecientos'],['#p3','mil']].forEach(([s,w])=>{tl.fromTo(s,{opacity:0,y:80,scale:.6},{opacity:1,y:0,scale:1,duration:.45,ease:B,immediateRender:false},wt('s2',w)-.15);hit(wt('s2',w),.7)});
 tl.to('#cal2',{opacity:1,duration:.01},wt('s2','vence')-.15);tl.from('#cal2',{scale:0,transformOrigin:'50% 50%',duration:.45,ease:B},wt('s2','vence')-.15);hit(wt('s2','tres'),.9,6);
 tl.to('#loop2',{opacity:1,duration:.2},wt('s2','volver')-.2);tl.fromTo('#loop2',{rotation:0},{rotation:360,transformOrigin:'50% 50%',duration:1.2,ease:'power2.inOut',immediateRender:false},wt('s2','volver')-.2);
 tl.to('#t2b',{opacity:1,duration:.2},wt('s2','pagar')-.1);tl.from('#t2b',{scale:1.6,duration:.35,ease:B},wt('s2','pagar')-.1);hit(wt('s2','pagar'),1,10);
 // ===== SC3 who decided =====
 a=b; b=S.s4.start-.05;
 shot(`<svg class="sc" viewBox="0 0 1080 1920">${floor(1250)}${congress(70,870,1.0)}${sarB(640,880,'SAR',1.05)}</svg>
   <div class="ttl" style="top:320px;font-size:96px"><span class="mask"><span class="t3">¿Quién decidió</span></span><span class="mask"><span class="t3" style="color:var(--blue)">esos precios?</span></span></div>
   <div id="q3" class="abs" style="left:470px;top:560px;font:900 160px Inter;color:var(--coral);opacity:0">?</div>
   <div id="s3a" class="stamp" style="left:90px;top:1000px;color:var(--coral);opacity:0;font-size:50px">NO LO VOTÓ</div>
   <div id="s3b" class="abs" style="left:620px;top:760px;padding:14px 24px;background:var(--coral);color:#fff;border:5px solid var(--ink);border-radius:16px;font:900 40px Inter;transform:rotate(6deg);opacity:0">L 350 · 700 · 1,500</div>
   <div id="s3c" class="tag" style="left:560px;top:1280px;background:var(--ink);opacity:0;font-size:32px">📖 Ley: cobrar por servicios</div>`,a,b);
 up('.t3',a+.05); pop('#q3',wt('s3','precios')); hit(wt('s3','precios'),.6);
 tl.fromTo('#s3a',{opacity:0,scale:2.4},{opacity:1,scale:1,duration:.22,ease:'power4.in',immediateRender:false},wt('s3','votó')); hit(wt('s3','votó')+.22,1.1,12);
 tl.fromTo('#s3b',{opacity:0,y:-120},{opacity:1,y:0,duration:.45,ease:'bounce.out',immediateRender:false},wt('s3','fijó')-.1); hit(wt('s3','fijó')+.3,.8);
 tl.fromTo('#s3c',{opacity:0,x:120},{opacity:1,x:0,duration:.4,ease:B,immediateRender:false},wt('s3','ley')-.1);
 // ===== SC4 Constitution 351, balance =====
 a=b; b=S.s5.start-.05;
 shot(`<svg class="sc" viewBox="0 0 1080 1920">${book('bk4',540,560,'Constitución','Art. 351',1.15)}
   <g transform="translate(540,880)"><path d="M0 0 V330 M-120 330 H120" stroke="${C.ink}" stroke-width="10" stroke-linecap="round"/><circle cx="0" cy="0" r="18" fill="${C.blue}"/>
    <g id="beam4"><path d="M-330 0 H330" stroke="${C.ink}" stroke-width="10" stroke-linecap="round"/>
     <g id="panL"><path d="M-330 0 L-400 170 M-330 0 L-260 170" stroke="${C.ink}" stroke-width="5"/><path d="M-430 170 H-230 Q-330 230 -430 170Z" fill="${C.blue}" stroke="${C.ink}" stroke-width="5"/><g transform="translate(-372,6) scale(.42)">${person(chepe)}</g></g>
     <g id="panR"><path d="M330 0 L260 170 M330 0 L400 170" stroke="${C.ink}" stroke-width="5"/><path d="M230 170 H430 Q330 230 230 170Z" fill="${C.blue}" stroke="${C.ink}" stroke-width="5"/><g transform="translate(330,120)"><rect x="-80" y="-10" width="160" height="60" fill="#fff" stroke="${C.ink}" stroke-width="5"/><rect x="-60" y="-70" width="120" height="60" fill="#fff" stroke="${C.ink}" stroke-width="5"/><text x="0" y="30" text-anchor="middle" style="font:900 22px Inter;fill:${C.ink}">EMPRESA</text></g></g></g></g></svg>
   <div id="w4a" class="tag" style="left:90px;top:1240px;background:var(--blue);opacity:0">Proporcional</div>
   <div id="w4b" class="tag" style="left:620px;top:1240px;background:var(--blue);opacity:0">Equitativo</div>
   <div id="w4c" class="ttl" style="top:330px;font-size:64px;opacity:0;text-align:center">Según su capacidad económica</div>`,a,b);
 tl.from('#bk4',{y:-300,opacity:0,duration:.5,ease:B},a); hit(wt('s4','artículo'),.7);
    pop('#w4a',wt('s4','proporcionales')-.1); pop('#w4b',wt('s4','equitativos')-.1); hit(wt('s4','proporcionales'),.6); hit(wt('s4','equitativos'),.6);
 tl.to('#bk4',{opacity:0,duration:.25},wt('s4','según')-.3); tl.to('#w4c',{opacity:1,duration:.3},wt('s4','según')-.1); tl.from('#w4c',{y:40,duration:.4,ease:E},wt('s4','según')-.1);
 // ===== SC5 SAR must assist =====
 a=b; b=S.s6.start-.05;
 shot(`<svg class="sc" viewBox="0 0 1080 1920">${floor(1250)}
   ${place('pO5',660,700,1.15,person({shirt:'#2e9e6b',pants:'#1f3a2e',skin:C.skin1,hair:'#3b2a20',hairStyle:'long'}))}
   <g transform="translate(500,960)"><rect x="0" y="0" width="520" height="290" rx="14" fill="#fff" stroke="${C.ink}" stroke-width="6"/><rect x="20" y="40" width="480" height="64" rx="10" fill="${C.blue}"/><text x="260" y="84" text-anchor="middle" style="font:900 28px Inter;fill:#fff">ATENCIÓN AL CONTRIBUYENTE</text></g>
   ${place('pD5',90,645,1.5,person(chepe))}
   <g id="lap5" transform="translate(560,820)" opacity="0"><rect x="-110" y="-150" width="220" height="140" rx="10" fill="${C.ink}"/><rect x="-98" y="-138" width="196" height="116" fill="#cfe3ff"/><text x="0" y="-92" text-anchor="middle" style="font:900 26px Inter;fill:${C.ink}">DECLARAR</text><text x="0" y="-48" text-anchor="middle" style="font:900 34px Inter;fill:${C.green}">✓ GRATIS</text><rect x="-130" y="-10" width="260" height="14" rx="7" fill="#33405e"/></g></svg>
   <div id="tg5" class="tag" style="left:80px;top:320px;background:var(--ink);opacity:0;font-size:34px">Código Tributario · Arts. 55 y 56</div>
   <div id="rtn5" class="abs" style="left:560px;top:420px;width:340px;padding:24px;background:#fff;border:5px solid var(--ink);border-radius:20px;box-shadow:9px 9px 0 var(--ink);opacity:0"><div style="font:800 26px Mono;color:var(--mute)">RTN</div><div style="font:900 44px Inter;color:var(--green)">GRATIS</div><div style="font:600 26px Inter">la primera vez</div></div>`,a,b);
 idle('#pD5',a,b); idle('#pO5',a,b); mood('#pD5','neutral',a); mood('#pO5','happy',a);
 tl.fromTo('#tg5',{opacity:0,y:-40},{opacity:1,y:0,duration:.4,ease:B,immediateRender:false},wt('s5','código')-.1);
 arm('#pO5','R',-60,wt('s5','asistencia')-.2); wave('#pO5',wt('s5','asistencia')); mood('#pD5','happy',wt('s5','asistencia'));
 tl.to('#lap5',{opacity:1,duration:.01},wt('s5','programas')-.15); tl.from('#lap5',{scale:0,transformOrigin:'50% 50%',duration:.4,ease:B},wt('s5','programas')-.15); hit(wt('s5','gratis'),.8);
 tl.fromTo('#rtn5',{opacity:0,scale:.5,rotation:-10},{opacity:1,scale:1,rotation:0,duration:.45,ease:B,immediateRender:false},wt('s5','rtn')-.15); hit(wt('s5','rtn'),.8);
 // ===== SC6 today vs Jan 6 =====
 a=b; b=S.s7.start-.05;
 shot(`<svg class="sc" viewBox="0 0 1080 1920"><rect x="60" y="330" width="960" height="400" rx="30" fill="#ddf1e7" stroke="${C.ink}" stroke-width="5"/><rect x="60" y="770" width="960" height="500" rx="30" fill="#fbe3df" stroke="${C.ink}" stroke-width="5"/>
   <g id="cal6" transform="translate(250,1010)"><rect x="-130" y="-140" width="260" height="280" rx="20" fill="#fff" stroke="${C.ink}" stroke-width="6"/><rect x="-130" y="-140" width="260" height="70" rx="20" fill="${C.coral}"/><text x="0" y="-92" text-anchor="middle" style="font:900 34px Inter;fill:#fff">ENERO</text><text x="0" y="70" text-anchor="middle" style="font:800 150px Fraunces;fill:${C.ink}">6</text></g>
   <g id="inv6" transform="translate(720,1010)"><rect x="-150" y="-190" width="300" height="380" rx="14" fill="#fff" stroke="${C.ink}" stroke-width="6"/><text x="0" y="-130" text-anchor="middle" style="font:900 32px Inter;fill:${C.ink}">FACTURA</text><text x="0" y="-95" text-anchor="middle" style="font:700 22px Mono;fill:${C.mute||'#7a7468'}">ELECTRÓNICA</text>${[-50,-10,30].map(y=>`<rect x="-110" y="${y}" width="220" height="14" rx="7" fill="#d9d2c3"/>`).join('')}<g id="seal6"><circle cx="70" cy="125" r="50" fill="none" stroke="${C.blue}" stroke-width="8"/><path d="M45 125 L63 143 L98 106" fill="none" stroke="${C.blue}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/></g></g></svg>
   <div class="tag" style="left:90px;top:350px;background:var(--green)">HOY</div>
   <div id="t6a" class="abs" style="left:110px;top:450px;width:860px;font:900 64px/1.1 Inter;opacity:0">La firma <span style="color:var(--green)">no es obligatoria</span> para todos</div>
   <div class="tag" style="left:90px;top:790px;background:var(--coral)">DESDE EL 6 DE ENERO</div>
   <div id="t6b" class="tag" style="left:470px;top:1290px;background:var(--ink);opacity:0;font-size:32px">Profesionales independientes</div>`,a,b,{cam:.6});
 tl.fromTo('#t6a',{opacity:0,y:30},{opacity:1,y:0,duration:.4,ease:E,immediateRender:false},wt('s6','firma')-.1); hit(wt('s6','obligatoria'),.7);
 tl.from('#cal6',{scale:0,transformOrigin:'50% 50%',duration:.4,ease:B},wt('s6','seis')-.15); hit(wt('s6','seis'),.9,6);
 tl.from('#inv6',{x:300,opacity:0,duration:.45,ease:E},wt('s6','factura')-.1);
 tl.fromTo('#t6b',{opacity:0,x:-60},{opacity:1,x:0,duration:.4,ease:B,immediateRender:false},wt('s6','profesionales')-.1);
 tl.fromTo('#seal6',{scale:2.5,opacity:0,transformOrigin:'70px 125px'},{scale:1,opacity:1,duration:.25,ease:'power4.in',immediateRender:false},wt('s6','firma',2)-.1); hit(wt('s6','firma',2)+.15,1,10);
 // ===== SC7 question =====
 a=b; b=T;
 shot(`<svg class="sc" viewBox="0 0 1080 1920">${floor(1250)}${place('pD7',300,645,1.5,person(chepe))}
   <g id="cm7" transform="translate(800,800)" opacity="0"><path d="M-110 -80 H110 Q140 -80 140 -50 V40 Q140 70 110 70 H-20 L-70 120 L-60 70 H-110 Q-140 70 -140 40 V-50 Q-140 -80 -110 -80Z" fill="#fff" stroke="${C.ink}" stroke-width="6"/><circle cx="-60" cy="-5" r="14" fill="${C.ink}"/><circle cx="0" cy="-5" r="14" fill="${C.ink}"/><circle cx="60" cy="-5" r="14" fill="${C.ink}"/></g></svg>
   <div class="ttl" style="top:320px;font-size:110px"><span class="mask"><span class="t7">¿Le parece</span></span><span class="mask"><span class="t7" style="color:var(--coral)">justo?</span></span></div>
   <div id="d7" class="abs" style="left:80px;width:820px;top:1505px;text-align:center;font:400 24px/1.35 Inter;color:var(--mute);opacity:0">Don Chepe es un ejemplo. Fuentes: sar.gob.hn, Código Tributario (arts. 55 y 56), Constitución (art. 351), Acuerdo 739-2026. Información general; no es asesoría legal.</div>`,a,b);
 idle('#pD7',a,b); mood('#pD7','sad',a); arm('#pD7','R',-150,a+.2,.4);
 tl.fromTo('#pD7 .armR',{rotation:-150},{rotation:-135,transformOrigin:'50% 6%',duration:.25,repeat:6,yoyo:true,immediateRender:false},a+.6);
 up('.t7',wt('s7','justo')-.25); hit(wt('s7','justo'),1.1,10);
 tl.to('#cm7',{opacity:1,duration:.01},wt('s7','déjenos')-.15); tl.from('#cm7',{scale:0,transformOrigin:'50% 50%',duration:.45,ease:B},wt('s7','déjenos')-.15); hit(wt('s7','déjenos'),.8);
 tl.to('#d7',{opacity:1,duration:.4},wt('s7','opinión'));
 tl.to('#stage',{opacity:0,duration:.4},T-.4);
 SHOTS.forEach(([d,t0])=>hit(t0+.02,.8));
 // captions
 const NUM={'trescientos cincuenta y uno':'351','trescientos cincuenta':'L 350','setecientos':'L 700','mil quinientos':'L 1,500','tres':'3','seis':'6'};
 let words=[];TL.scenes.forEach(s=>s.words.forEach(w=>words.push({...w,sc:s.id})));
 for(const [k,v] of Object.entries(NUM).sort((x,y)=>y[0].split(' ').length-x[0].split(' ').length)){const p=k.split(' ');for(let i=0;i+p.length<=words.length;i++){if(p.every((q,j)=>clean(words[i+j].w)===q)){const last=words[i+p.length-1].w,tail=(last.match(/[,.?:;!]+$/)||[''])[0];words.splice(i,p.length,{w:v+tail,s:words[i].s,e:words[i+p.length-1].e,sc:words[i].sc})}}}
 let cur=[];words.forEach((w,i)=>{cur.push(w);const n=words[i+1];if(/[,.?:]$/.test(w.w)||cur.map(x=>x.w).join(' ').length>17||!n||n.sc!==w.sc||n.s-w.e>.35){chunks.push(cur);cur=[]}});
 // cover
 $('#cover').innerHTML=`<svg class="abs" style="left:0;top:0" width="1080" height="1920" viewBox="0 0 1080 1920"><circle cx="720" cy="1040" r="330" fill="#2d5fd0"/>${place('cv',440,560,2.0,person(chepe))}</svg>
  <div class="abs" style="left:80px;top:300px;width:900px;font:900 132px/0.92 Inter;letter-spacing:-.045em;color:#fff;text-transform:uppercase">¿Pagar<br>por firmar?</div>
  <div class="abs" style="left:80px;top:1320px;padding:18px 34px;background:#fff;color:var(--ink);border-radius:18px;font:900 70px Inter;box-shadow:10px 10px 0 #0d1a3a">L 350 <span style="color:var(--coral)">cada 3 años</span></div>`;
 $('#cover .m-happy').style.opacity=0;$('#cover .m-sad').style.opacity=1;$('#cover .browL').setAttribute('transform','rotate(-14 94 75)');$('#cover .browR').setAttribute('transform','rotate(14 106 75)');
}
