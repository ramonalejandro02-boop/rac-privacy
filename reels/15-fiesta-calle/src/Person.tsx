// Personaje vectorial plano con articulaciones (hombro/codo), parpadeo, cejas y boca sincronizada.
import React from "react";

export type Look = {
  skin: string; hair: string; shirt: string; pants: string; shoes?: string;
  hairStyle?: "short" | "long" | "bun" | "curly" | "bald" | "ponytail";
  dress?: boolean; beard?: boolean; mustache?: boolean; glasses?: boolean; partyHat?: string; belly?: boolean; collar?: string;
};
type Arm = [number, number]; // [ángulo del brazo, ángulo del antebrazo] en grados, 0 = hacia abajo, + = hacia afuera
export const POSES: Record<string, { l: Arm; r: Arm }> = {
  idle: { l: [8, 4], r: [8, 4] },
  point: { l: [8, 4], r: [88, 0] },
  wave: { l: [8, 4], r: [150, 25] },
  cheer: { l: [155, 10], r: [155, 10] },
  akimbo: { l: [42, -105], r: [42, -105] },
  shrug: { l: [35, 95], r: [35, 95] },
  stop: { l: [8, 4], r: [70, 85] },
  thumb: { l: [8, 4], r: [25, 120] },
  present: { l: [8, 4], r: [60, 40] },
};
const mix = (a: Arm, b: Arm, k: number): Arm => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];

export const Person: React.FC<{
  x: number; y: number; s?: number; flip?: boolean; look: Look; t: number;
  pose?: string; pose2?: string; poseK?: number; talk?: number; mood?: "happy" | "angry" | "worried" | "neutral"; seed?: number;
}> = ({ x, y, s = 1, flip = false, look, t, pose = "idle", pose2, poseK = 0, talk = 0, mood = "neutral", seed = 0 }) => {
  const P = POSES[pose] || POSES.idle, P2 = pose2 ? POSES[pose2] || P : P;
  const wv = pose === "wave" || pose2 === "wave" ? Math.sin(t * 9 + seed) * 18 : 0;
  const L = mix(P.l, P2.l, poseK), R = mix(P.r, P2.r, poseK);
  R[1] += wv;
  const bob = Math.sin(t * 2.2 + seed) * 4 + talk * 3;
  const blink = ((t + seed * 0.37) % 3.7) < 0.12;
  const tilt = Math.sin(t * 1.3 + seed) * 2 + talk * Math.sin(t * 11) * 2;
  const skinD = shade(look.skin, 0.85);
  const shoulderY = -440, hipY = -225;
  const arm = (side: 1 | -1, [a1, a2]: Arm, col: string) => {
    const r1 = ((side * a1) * Math.PI) / 180, r2 = ((side * (a1 + a2)) * Math.PI) / 180;
    const sx = side * 70, sy = shoulderY + 14;
    const ex = sx + Math.sin(r1) * 105, ey = sy + Math.cos(r1) * 105;
    const hx = ex + Math.sin(r2) * 98, hy = ey + Math.cos(r2) * 98;
    return (
      <g>
        <path d={`M${sx} ${sy} L${ex} ${ey}`} stroke={col} strokeWidth={42} strokeLinecap="round" />
        <path d={`M${ex} ${ey} L${hx} ${hy}`} stroke={look.skin} strokeWidth={34} strokeLinecap="round" />
        <circle cx={hx} cy={hy} r={21} fill={look.skin} />
      </g>
    );
  };
  const brow = mood === "angry" ? 14 : mood === "worried" ? -12 : mood === "happy" ? -4 : 0;
  const mOpen = talk > 0.05;
  return (
    <g transform={`translate(${x} ${y}) scale(${(flip ? -1 : 1) * s} ${s})`}>
      <ellipse cx={0} cy={4} rx={110} ry={18} fill="rgba(10,10,30,0.28)" />
      <g transform={`translate(0 ${-bob * 0.3})`}>
        {/* piernas */}
        <rect x={-58} y={hipY} width={48} height={225} rx={22} fill={look.pants} />
        <rect x={10} y={hipY} width={48} height={225} rx={22} fill={shade(look.pants, 0.9)} />
        <ellipse cx={-38} cy={-6} rx={40} ry={16} fill={look.shoes || "#2B2B3A"} />
        <ellipse cx={38} cy={-6} rx={40} ry={16} fill={look.shoes || "#2B2B3A"} />
      </g>
      <g transform={`translate(0 ${-bob})`}>
        {/* brazo de atrás */}
        {arm(-1, L, shade(look.shirt, 0.86))}
        {/* torso */}
        {look.dress ? (
          <path d={`M-72 ${shoulderY} Q0 ${shoulderY - 18} 72 ${shoulderY} L110 -120 Q0 -96 -110 -120 Z`} fill={look.shirt} />
        ) : (
          <path d={`M-76 ${shoulderY} Q0 ${shoulderY - 18} 76 ${shoulderY} L${look.belly ? 96 : 82} ${hipY + 30} Q0 ${hipY + 52} ${look.belly ? -96 : -82} ${hipY + 30} Z`} fill={look.shirt} />
        )}
        <path d={`M-76 ${shoulderY} Q0 ${shoulderY - 18} 76 ${shoulderY} L70 ${shoulderY + 40} Q0 ${shoulderY + 20} -70 ${shoulderY + 40} Z`} fill="rgba(255,255,255,0.12)" />
        {look.collar && <path d={`M-30 ${shoulderY - 6} L0 ${shoulderY + 36} L30 ${shoulderY - 6} Z`} fill={look.collar} />}
        {/* cuello y cabeza */}
        <rect x={-22} y={shoulderY - 44} width={44} height={50} rx={14} fill={skinD} />
        <g transform={`rotate(${tilt} 0 -520)`}>
          {(look.hairStyle === "long" || look.hairStyle === "ponytail") && <rect x={-82} y={-640} width={164} height={look.hairStyle === "long" ? 190 : 120} rx={70} fill={look.hair} />}
          {look.hairStyle === "ponytail" && <ellipse cx={-92} cy={-560} rx={28} ry={58} fill={look.hair} />}
          <circle cx={-72} cy={-552} r={16} fill={skinD} />
          <circle cx={72} cy={-552} r={16} fill={skinD} />
          <ellipse cx={0} cy={-560} rx={74} ry={80} fill={look.skin} />
          {/* pelo */}
          {look.hairStyle === "short" && <path d="M-76 -566 Q-80 -652 0 -648 Q80 -652 76 -566 Q60 -612 0 -606 Q-50 -610 -76 -566 Z" fill={look.hair} />}
          {(look.hairStyle === "long" || look.hairStyle === "ponytail") && <path d="M-78 -560 Q-78 -650 0 -646 Q78 -650 78 -560 Q40 -616 -20 -600 Q-60 -590 -78 -560 Z" fill={look.hair} />}
          {look.hairStyle === "bun" && (<><circle cx={0} cy={-652} r={36} fill={look.hair} /><path d="M-76 -566 Q-80 -648 0 -644 Q80 -648 76 -566 Q40 -610 0 -606 Q-40 -610 -76 -566 Z" fill={look.hair} /></>)}
          {look.hairStyle === "curly" && [-60, -30, 0, 30, 60, -72, 72].map((cx, i) => <circle key={i} cx={cx} cy={i > 4 ? -590 : -628 + Math.abs(cx) * 0.25} r={i > 4 ? 26 : 34} fill={look.hair} />)}
          {look.partyHat && (<g><path d="M-36 -628 L14 -760 L44 -620 Z" fill={look.partyHat} /><circle cx={14} cy={-762} r={14} fill="#FFF" /><path d="M-20 -660 L32 -676 M-8 -700 L26 -708" stroke="#FFF" strokeWidth={7} /></g>)}
          {/* cejas */}
          <path d={`M-42 ${-596 + brow * 0.4} L-14 ${-596 - brow * 0.4}`} stroke={look.hairStyle === "bald" ? "#3A2A22" : look.hair === "#E8E4DA" ? "#8A8478" : look.hair} strokeWidth={8} strokeLinecap="round" />
          <path d={`M42 ${-596 + brow * 0.4} L14 ${-596 - brow * 0.4}`} stroke={look.hairStyle === "bald" ? "#3A2A22" : look.hair === "#E8E4DA" ? "#8A8478" : look.hair} strokeWidth={8} strokeLinecap="round" />
          {/* ojos */}
          {blink ? (<><path d="M-36 -568 L-18 -568" stroke="#1A1A2A" strokeWidth={6} strokeLinecap="round" /><path d="M18 -568 L36 -568" stroke="#1A1A2A" strokeWidth={6} strokeLinecap="round" /></>) : (
            <><ellipse cx={-27} cy={-568} rx={9} ry={12} fill="#1A1A2A" /><ellipse cx={27} cy={-568} rx={9} ry={12} fill="#1A1A2A" /><circle cx={-24} cy={-572} r={3} fill="#FFF" /><circle cx={30} cy={-572} r={3} fill="#FFF" /></>
          )}
          {look.glasses && (<g fill="none" stroke="#1A1A2A" strokeWidth={5}><circle cx={-27} cy={-568} r={22} /><circle cx={27} cy={-568} r={22} /><path d="M-5 -568 L5 -568" /></g>)}
          <ellipse cx={-46} cy={-536} rx={13} ry={8} fill="rgba(255,110,110,0.25)" />
          <ellipse cx={46} cy={-536} rx={13} ry={8} fill="rgba(255,110,110,0.25)" />
          {/* boca */}
          {mOpen ? (
            <g><ellipse cx={0} cy={-522} rx={17 + talk * 4} ry={5 + talk * 15} fill="#6B1F2A" /><ellipse cx={0} cy={-516 + talk * 6} rx={9} ry={3 + talk * 4} fill="#E0606E" /></g>
          ) : mood === "happy" ? (
            <path d="M-24 -530 Q0 -504 24 -530 Z" fill="#6B1F2A" />
          ) : mood === "angry" || mood === "worried" ? (
            <path d="M-18 -518 Q0 -530 18 -518" stroke="#6B1F2A" strokeWidth={7} fill="none" strokeLinecap="round" />
          ) : (
            <path d="M-16 -524 Q0 -516 16 -524" stroke="#6B1F2A" strokeWidth={7} fill="none" strokeLinecap="round" />
          )}
          {look.mustache && <path d="M-30 -540 Q-14 -552 0 -542 Q14 -552 30 -540 Q14 -532 0 -538 Q-14 -532 -30 -540 Z" fill={look.hair} />}
          {look.beard && <path d="M-72 -560 Q-70 -470 0 -466 Q70 -470 72 -560 Q56 -514 30 -512 Q0 -500 -30 -512 Q-56 -514 -72 -560 Z" fill={look.hair} opacity={0.95} />}
        </g>
        {/* brazo de adelante */}
        {arm(1, R, look.shirt)}
      </g>
    </g>
  );
};

export function shade(hex: string, k: number) {
  const n = parseInt(hex.slice(1), 16);
  const f = (v: number) => Math.max(0, Math.min(255, Math.round(v * k)));
  return `rgb(${f((n >> 16) & 255)},${f((n >> 8) & 255)},${f(n & 255)})`;
}
