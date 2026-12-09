import React from "react";
import { random } from "remotion";
import { COR } from "./paleta";

// Peças de cenário (SVG). Tudo determinístico: a mesma semente desenha a mesma árvore em todos os quadros.

export const Ceu: React.FC<{ w: number; h: number; id: string; topo?: string; base?: string }> = ({ w, h, id, topo = "#0a0f18", base = COR.azulClaro }) => (
  <>
    <defs>
      <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={topo} />
        <stop offset="1" stopColor={base} />
      </linearGradient>
    </defs>
    <rect width={w} height={h} fill={`url(#${id})`} />
  </>
);

export const Lua: React.FC<{ x: number; y: number; r: number }> = ({ x, y, r }) => (
  <g>
    <circle cx={x} cy={y} r={r * 5} fill="url(#brilhoLua)" />
    <circle cx={x} cy={y} r={r} fill={COR.lua} />
    <circle cx={x - r * 0.3} cy={y - r * 0.2} r={r * 0.22} fill="#aeb8c6" opacity={0.5} />
    <circle cx={x + r * 0.35} cy={y + r * 0.3} r={r * 0.15} fill="#aeb8c6" opacity={0.5} />
    <circle cx={x + r * 0.1} cy={y - r * 0.5} r={r * 0.1} fill="#aeb8c6" opacity={0.4} />
  </g>
);

export const Nuvens: React.FC<{ w: number; y: number; seed: string; n?: number; cor?: string }> = ({ w, y, seed, n = 7, cor = "#0b1019" }) => (
  <g fill={cor}>
    {Array.from({ length: n }, (_, i) => (
      <ellipse key={i} cx={random(`${seed}x${i}`) * w} cy={y + random(`${seed}y${i}`) * 140} rx={140 + random(`${seed}r${i}`) * 220} ry={26 + random(`${seed}h${i}`) * 30} opacity={0.75} />
    ))}
  </g>
);

export const Nevoa: React.FC<{ w: number; y: number; altura: number; seed: string; n?: number; forca?: number }> = ({ w, y, altura, seed, n = 9, forca = 1 }) => (
  <g opacity={forca}>
    {Array.from({ length: n }, (_, i) => (
      <ellipse key={i} cx={random(`${seed}nx${i}`) * w} cy={y + random(`${seed}ny${i}`) * altura} rx={260 + random(`${seed}nr${i}`) * 360} ry={60 + random(`${seed}nh${i}`) * 90} fill="url(#nevoa)" />
    ))}
  </g>
);

// Árvore seca: galhos recursivos a partir da semente.
export const Arvore: React.FC<{ x: number; y: number; alt: number; seed: string; cor?: string }> = ({ x, y, alt, seed, cor = COR.silhueta }) => {
  const galhos: string[] = [];
  let k = 0;
  const ramo = (x0: number, y0: number, ang: number, len: number, w: number, nivel: number) => {
    const x1 = x0 + Math.sin(ang) * len;
    const y1 = y0 - Math.cos(ang) * len;
    galhos.push(`${x0},${y0},${x1},${y1},${w}`);
    if (nivel === 0) return;
    const filhos = 2 + Math.floor(random(`${seed}f${k++}`) * 2);
    for (let i = 0; i < filhos; i++) {
      const desvio = (random(`${seed}a${k++}`) - 0.5) * 1.5;
      ramo(x1, y1, ang + desvio, len * (0.62 + random(`${seed}l${k++}`) * 0.18), w * 0.62, nivel - 1);
    }
  };
  ramo(x, y, (random(`${seed}t`) - 0.5) * 0.15, alt * 0.38, alt * 0.05, 5);
  return (
    <g stroke={cor} strokeLinecap="round">
      {galhos.map((g, i) => {
        const [x0, y0, x1, y1, w] = g.split(",").map(Number);
        return <line key={i} x1={x0} y1={y0} x2={x1} y2={y1} strokeWidth={Math.max(1.5, w)} />;
      })}
    </g>
  );
};

// A casa da Rua 9: sobrado de madeira com uma janela acesa e a janela do sótão com olhos.
export const Casa: React.FC<{ x: number; y: number; e?: number; olhos?: boolean; sotao?: number }> = ({ x, y, e = 1, olhos = true, sotao = 0 }) => {
  const s = COR.silhueta;
  return (
    <g transform={`translate(${x} ${y}) scale(${e})`}>
      <g transform="translate(-4 -4)" opacity={0.6} fill={COR.contraluz}>
        <path d="M-280 0 L-280 -330 L0 -560 L280 -330 L280 0 Z" />
        <rect x={150} y={-560} width={50} height={140} />
      </g>
      <path d="M-280 0 L-280 -330 L0 -560 L280 -330 L280 0 Z" fill={s} />
      <rect x={150} y={-560} width={50} height={140} fill={s} />
      <path d="M-310 -322 L0 -585 L310 -322" fill="none" stroke={s} strokeWidth={18} />
      <path d="M-330 -120 L330 -120 L300 -150 L-300 -150 Z" fill={s} />
      {[-250, -120, 120, 250].map((px) => <rect key={px} x={px - 7} y={-120} width={14} height={120} fill={s} />)}
      <circle cx={-150} cy={-250} r={70} fill="url(#brilhoAmbar)" />
      <rect x={-200} y={-300} width={100} height={110} fill="url(#vidroLampiao)" />
      <path d="M-150 -300 L-150 -190 M-200 -245 L-100 -245" stroke={s} strokeWidth={8} />
      <rect x={100} y={-300} width={100} height={110} fill="#0e131c" />
      <path d="M150 -300 L150 -190 M100 -245 L200 -245" stroke={s} strokeWidth={8} />
      <circle cx={0} cy={-410} r={44} fill="#0e131c" stroke={s} strokeWidth={8} />
      {sotao > 0 && ( // janela redonda acesa (0..1) com a silhueta do Vulto dentro
        <g opacity={sotao}>
          <circle cx={0} cy={-410} r={120} fill="url(#brilhoAmbar)" />
          <circle cx={0} cy={-410} r={40} fill="url(#vidroLampiao)" />
          <ellipse cx={4} cy={-420} rx={9} ry={13} fill={s} />
          <path d="M-14 -372 Q-12 -398 4 -402 Q18 -398 20 -372 Z" fill={s} />
          <path d="M0 -450 L0 -370 M-40 -410 L40 -410" stroke={s} strokeWidth={5} />
        </g>
      )}
      {olhos && (
        <g>
          <circle cx={0} cy={-412} r={46} fill="url(#brilhoAmbar)" opacity={0.5} />
          <ellipse cx={-11} cy={-412} rx={6} ry={3} fill="#fff4dc" />
          <ellipse cx={11} cy={-412} rx={6} ry={3} fill="#fff4dc" />
        </g>
      )}
      <rect x={-40} y={-110} width={80} height={110} fill="#030304" />
      <rect x={-40} y={-110} width={14} height={110} fill={COR.ambar} opacity={0.5} />
    </g>
  );
};

export const Cerca: React.FC<{ x0: number; x1: number; y: number; alt?: number }> = ({ x0, x1, y, alt = 90 }) => {
  const n = Math.floor((x1 - x0) / 34);
  return (
    <g fill={COR.silhueta}>
      <rect x={x0} y={y - alt * 0.7} width={x1 - x0} height={8} />
      <rect x={x0} y={y - alt * 0.3} width={x1 - x0} height={8} />
      {Array.from({ length: n }, (_, i) => (
        <path key={i} d={`M${x0 + i * 34} ${y} L${x0 + i * 34} ${y - alt + (i % 5 === 2 ? 22 : 0)} L${x0 + i * 34 + 9} ${y - alt - 12 + (i % 5 === 2 ? 22 : 0)} L${x0 + i * 34 + 18} ${y - alt + (i % 5 === 2 ? 22 : 0)} L${x0 + i * 34 + 18} ${y} Z`} />
      ))}
    </g>
  );
};
