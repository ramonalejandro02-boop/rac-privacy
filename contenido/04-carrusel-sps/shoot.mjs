import {createRequire} from 'module'; const require = createRequire('/opt/node22/lib/node_modules/');
const {chromium} = require('playwright');
const b = await chromium.launch(); const p = await b.newPage({viewport:{width:1080,height:1350}});
await p.goto('file://' + process.cwd() + '/carrusel.html'); await p.evaluate(() => document.fonts.ready);
for (let i = 1; i <= 5; i++) await p.locator('#s' + i).screenshot({path: `slide-${i}.png`});
await b.close(); console.log('ok');
