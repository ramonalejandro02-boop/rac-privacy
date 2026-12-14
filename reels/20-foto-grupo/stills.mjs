// Renderiza cuadros sueltos para revisar: node stills.mjs 3 4.8 7 ...
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "path";
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const comp = await selectComposition({ serveUrl, id: "Reel" });
for (const s of process.argv.slice(2)) {
  const frame = Math.round(parseFloat(s) * 30);
  await renderStill({ serveUrl, composition: comp, frame, output: `out/st/t_${String(s).padStart(5, "0")}.png` });
  console.log("still", s);
}
