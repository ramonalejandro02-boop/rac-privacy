// Graba escenas.html cuadro por cuadro y lo pasa a ffmpeg.
//   node render.js datos.json salida_sin_audio.mp4 [fps] [desde] [hasta]
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

(async () => {
  const [datos, salida, fpsArg, desdeArg, hastaArg] = process.argv.slice(2);
  const fps = parseInt(fpsArg || '30');
  const d = JSON.parse(fs.readFileSync(datos, 'utf8'));
  const total = d.escenas.reduce((m, e) => Math.max(m, e.t0 + e.dur), 0);
  const desde = parseFloat(desdeArg || '0'), hasta = Math.min(total, parseFloat(hastaArg || String(total)));
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.goto('file://' + path.join(__dirname, 'escenas.html'));
  await p.evaluate(x => window.cargar(x), d);
  await p.evaluate(() => document.fonts.ready);
  await p.evaluate(() => window.render(0.5));          // calienta fuentes (emoji)
  await p.waitForTimeout(300);
  if (salida.endsWith('.png')) {                        // vista previa: un cuadro por tiempo pedido
    const ts = (desdeArg || '1').split(',').map(Number);
    for (const [k, t] of ts.entries()) {
      await p.evaluate(t => window.render(t), t);
      await p.screenshot({ path: salida.replace('.png', `_${k}.png`) });
    }
    await b.close();
    return;
  }
  const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-i', '-',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', salida], { stdio: ['pipe', 'inherit', 'inherit'] });
  const n = Math.round((hasta - desde) * fps);
  for (let i = 0; i < n; i++) {
    await p.evaluate(t => window.render(t), desde + i / fps);
    const img = await p.screenshot({ type: 'jpeg', quality: 92 });
    if (!ff.stdin.write(img)) await new Promise(r => ff.stdin.once('drain', r));
    if (i % 150 === 0) console.log(`cuadro ${i}/${n}`);
  }
  ff.stdin.end();
  await new Promise(r => ff.on('close', r));
  await b.close();
})();
