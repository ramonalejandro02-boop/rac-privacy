// Montaje: escoge la escena según el tiempo, agrega cortinas en los cortes, marca y subtítulos.
import React from "react";
import { AbsoluteFill, useCurrentFrame, staticFile, delayRender, continueRender } from "remotion";
import { FPS, at, C } from "./lib";
import { Hook, Diagrama, Pleito, Tension, Regla, Mito, Solucion, Pasos, Final, Cierre } from "./Scenes";
import { Captions, BrandPill, Wipe, Grain } from "./UI";

const font = new FontFace("Brand", `url(${staticFile("Montserrat.woff2")}) format("woff2")`, { weight: "100 900" });
const h = delayRender("font");
font.load().then((f) => { document.fonts.add(f); continueRender(h); });

const S = (scene: string) => at(scene).t - 0.25;
const SCENES: [number, React.FC<{ t: number }>, string][] = [
  [0, Hook, C.violet], [S("diagrama"), Diagrama, C.sky], [S("pleito"), Pleito, C.coral], [S("tension"), Tension, C.sun],
  [S("regla"), Regla, C.mint], [S("mito"), Mito, C.coral], [S("solucion"), Solucion, C.sky], [S("pasos"), Pasos, C.sun], [S("final"), Final, C.pink], [S("cierre"), Cierre, C.green],
];

export const Reel: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  let i = 0; for (let k = 0; k < SCENES.length; k++) if (t >= SCENES[k][0]) i = k;
  const Scene = SCENES[i][1];
  const cierre = t >= S("cierre");
  const dur = (useCurrentFrame() && 0) || 0;
  const fade = Math.max(0, Math.min(1, (t - (at("cierre").end + 2.6)) / 0.6));
  return (
    <AbsoluteFill style={{ background: C.navy, overflow: "hidden" }}>
      <AbsoluteFill style={{ scale: `${1 + 0.02 * Math.sin(t * 0.5) + dur}` }}><Scene t={t} /></AbsoluteFill>
      {SCENES.slice(1).map(([s, , col], k) => <Wipe key={k} t={t} at={s} col={col} />)}
      {!cierre && <BrandPill logo={staticFile("conafeph-logo.png")} />}
      {!cierre && <Captions t={t} />}
      <Grain t={t} />
      <AbsoluteFill style={{ background: "#000", opacity: fade }} />
    </AbsoluteFill>
  );
};
