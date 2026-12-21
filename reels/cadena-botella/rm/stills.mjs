import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition, openBrowser } from "@remotion/renderer";
import path from "path";
const secs = process.argv.slice(2).map(Number);
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const browser = await openBrowser("chrome", { browserExecutable: "/opt/pw-browsers/chromium", chromiumOptions: { gl: "swangle" } });
const composition = await selectComposition({ serveUrl, id: "Reel", puppeteerInstance: browser });
for (const s of secs) {
  await renderStill({ composition, serveUrl, puppeteerInstance: browser, frame: Math.round(s * 30), output: `/tmp/claude-0/s/437936619837/scratchpad/st/f${String(s).padStart(5, "0")}.png`, scale: 0.4 });
}
await browser.close({ silent: true });
console.log("ok");
