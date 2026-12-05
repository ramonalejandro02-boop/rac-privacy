// Graba animation.html cuadro por cuadro a 4:5 (1080x1350) para redes.
import {createRequire} from 'module'; const require = createRequire('/opt/node22/lib/node_modules/');
const {chromium} = require('playwright');
import fs from 'fs';
const FPS = 30, out = 'frames';
fs.mkdirSync(out, {recursive: true});
const b = await chromium.launch();
const p = await b.newPage({viewport: {width: 1080, height: 1350}, deviceScaleFactor: 1, colorScheme: 'light'});
await p.goto('file://' + process.cwd() + '/animation.html');
await p.addStyleTag({content: `
  h1,.controls,details{display:none!important}
  html,body{background:var(--stage-bg)!important;margin:0}
  .wrap{max-width:none;padding:0;height:1350px;display:flex;flex-direction:column;justify-content:center}
  .board{border:none;border-radius:0}
  #caption{font-size:46px!important;line-height:1.3;padding:40px 70px 0;min-height:300px;border-top:none;font-weight:700}
  .top{font:900 40px "Inter Display",sans-serif;letter-spacing:4px;color:#0A6FD6;text-align:center;padding:0 0 50px}
`});
await p.evaluate(() => { const d = document.createElement('div'); d.className = 'top'; d.textContent = 'CAMPAÑA · #HONDURASSEPUEDE'; document.querySelector('.board').before(d); });
const total = await p.evaluate(() => parseFloat(document.getElementById('seek').max));
const N = Math.round(total * FPS);
for (let i = 0; i < N; i++) {
  await p.evaluate(t => { const s = document.getElementById('seek'); s.value = t; s.dispatchEvent(new Event('input')); }, i / FPS);
  await p.screenshot({path: `${out}/${String(i).padStart(5, '0')}.png`});
  if (i % 150 === 0) console.log('frame', i, '/', N);
}
await b.close();
console.log('done', N, total);
