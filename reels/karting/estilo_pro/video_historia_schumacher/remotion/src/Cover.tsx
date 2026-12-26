import React from "react";
import { AbsoluteFill } from "remotion";
import { Tire3D, fonts } from "./Story";
const RED = "#FF2B2B";
const T = (sz: number, extra: React.CSSProperties = {}): React.CSSProperties => ({ position: "absolute", left: 0, width: 1080, textAlign: "center", fontFamily: "BC", fontStyle: "italic", fontSize: sz, color: "#fff", lineHeight: 1, textShadow: "0 12px 40px rgba(0,0,0,0.9)", ...extra });
export const Cover: React.FC = () => (
  <AbsoluteFill style={{ background: "linear-gradient(180deg,#0b0f14,#1a1f27 55%,#07080b)" }}>
    <style>{fonts}</style>
    <div style={{ position: "absolute", left: 40, top: 300, width: 1000, height: 900, borderRadius: "50%", background: "radial-gradient(circle,#7fb2ff55 0%,transparent 65%)" }} />
    <Tire3D t={1.2} rimColor={RED} key1={"#7fb2ff"} spin={0.9} y={1.2} scale={0.9} />
    <div style={T(70, { top: 300, fontFamily: "BC6" })}>SACABA LLANTAS…</div>
    <div style={T(170, { top: 1000 })}>DE LA</div>
    <div style={{ position: "absolute", left: 150, top: 1170, width: 760, height: 190, background: RED, rotate: "-3deg", borderRadius: 20 }} />
    <div style={T(170, { top: 1185, rotate: "-3deg" })}>BASURA</div>
    <div style={T(84, { top: 1400, color: "#FFC14D" })}>…Y GANABA</div>
    <div style={{ position: "absolute", left: 650, top: 860, rotate: "8deg", background: "#fff", borderRadius: 40, padding: "12px 26px", fontFamily: "BC", fontStyle: "italic", fontSize: 42, color: RED }}>HISTORIA REAL</div>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.55) 100%)" }} />
  </AbsoluteFill>
);
