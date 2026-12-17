// Renderiza escena.html cuadro por cuadro y lo codifica con ffmpeg.
// Uso: node render.js                -> video completo (build/reel_final.mp4)
//      node render.js --stills 1,20  -> capturas de prueba en build/still_*.png
const { chromium } = require('playwright');
const { spawn, execFileSync } = require('child_process');
const fs = require('fs'), path = require('path');

const DIR = __dirname, BUILD = path.join(DIR, 'build');
const FPS = 30, WORKERS = 4, COVER = 0.35; // debe coincidir con COVER de estudio/motor.js
const tl = JSON.parse(fs.readFileSync(path.join(BUILD, 'timeline.json'), 'utf8'));
const ICONS = Object.fromEntries((fs.existsSync(path.join(DIR, 'icons')) ? fs.readdirSync(path.join(DIR, 'icons')) : []).filter(f => f.endsWith('.svg')).map(f => [f.slice(0, -4), fs.readFileSync(path.join(DIR, 'icons', f), 'utf8')]));

async function openPage(browser) {
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  await page.goto('file://' + path.join(DIR, 'escena.html'));
  await page.evaluate(async () => { await document.fonts.load('900 64px Nunito'); await document.fonts.load('italic 64px Serif'); await document.fonts.load('700 30px Mono'); await document.fonts.ready; });
  await page.evaluate(([tl, ic]) => window.__setup(tl, ic), [tl, ICONS]);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(300);
  fs.writeFileSync(path.join(BUILD, 'events.json'), JSON.stringify(await page.evaluate(() => window.__events ? window.__events() : [])));
  return page;
}

async function stills(times) {
  const browser = await chromium.launch();
  const page = await openPage(browser);
  for (const t of times) {
    await page.evaluate(t => window.__render(t), t);
    await page.screenshot({ path: path.join(BUILD, `still_${String(t).replace('.', '_')}.png`) });
  }
  await browser.close();
}

async function segment(browser, w, f0, f1) {
  const page = await openPage(browser);
  const out = path.join(BUILD, `seg_${w}.mp4`);
  const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-pix_fmt', 'yuv420p', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let f = f0; f < f1; f++) {
    await page.evaluate(t => window.__render(t), f / FPS);
    const buf = await page.screenshot({ type: 'jpeg', quality: 92 });
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (w === 0 && f % 150 === 0) console.log(`  ${Math.round(100 * (f - f0) / (f1 - f0))}%`);
  }
  ff.stdin.end();
  await new Promise(r => ff.on('close', r));
  return out;
}

async function full() {
  const total = Math.ceil((tl.total + COVER) * FPS);
  await stills([0]); fs.copyFileSync(path.join(BUILD, 'still_0.png'), path.join(BUILD, 'portada.png'));
  execFileSync('python3', [path.join(DIR, '..', 'estudio', 'sfx.py'), DIR], { stdio: 'inherit' });
  const browser = await chromium.launch();
  const per = Math.ceil(total / WORKERS);
  const segs = await Promise.all(Array.from({ length: WORKERS }, (_, w) =>
    segment(browser, w, w * per, Math.min(total, (w + 1) * per))));
  await browser.close();
  fs.writeFileSync(path.join(BUILD, 'segs.txt'), segs.map(s => `file '${s}'`).join('\n'));
  // video + voz + música (con ducking bajo la voz) + efectos
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', path.join(BUILD, 'portada.png'), '-q:v', '2', path.join(BUILD, 'portada.jpg')]);
  const ms = Math.round(COVER * 1000);
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', path.join(BUILD, 'segs.txt'),
    '-i', path.join(BUILD, 'voz.wav'), '-i', path.join(BUILD, 'sfx.wav'), '-i', path.join(BUILD, 'portada.jpg'),
    '-filter_complex', `[1:a]aformat=channel_layouts=stereo,adelay=${ms}:all=1[v];[2:a]volume=0.55[fx];[v][fx]amix=inputs=2:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11[a]`,
    '-map', '0:v', '-map', '[a]', '-map', '3:v', '-c:v:0', 'copy', '-c:v:1', 'mjpeg', '-disposition:v:1', 'attached_pic',
    '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-t', String(total / FPS),
    '-movflags', '+faststart', path.join(DIR, 'reel_pluma_hoyos.mp4')], { stdio: 'inherit' });
  console.log('listo: reel_pluma_hoyos.mp4');
}

const i = process.argv.indexOf('--stills');
(i > 0 ? stills(process.argv[i + 1].split(',').map(Number)) : full()).catch(e => { console.error(e); process.exit(1); });
