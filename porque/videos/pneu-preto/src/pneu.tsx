import React from "react";
import { TINTA, liso, mola } from "./arte";
import { BALOO } from "./fonte";
import { tom } from "./gente";

// Peças novas do "Por que o pneu é preto?" (14/12/2026), no estilo do arte.tsx: contorno escuro, cores chapadas.

export const CLARO = "#e9dfc4";
export const PRETO = "#2a2a33";

/** mistura duas cores hex (k 0..1) */
export const mistura = (a: string, b: string, k: number) => {
  const p = (c: string, i: number) => parseInt(c.slice(i, i + 2), 16);
  const f = (i: number) => Math.round(p(a, i) + (p(b, i) - p(a, i)) * k).toString(16).padStart(2, "0");
  return `#${f(1)}${f(3)}${f(5)}`;
};

/** Pneu de frente com roda. desgaste 0..1 apaga os sulcos. faixa = faixa branca na lateral. */
export const Pneu: React.FC<{ x: number; y: number; r?: number; cor?: string; desgaste?: number; faixa?: boolean; rot?: number }> = ({ x, y, r = 300, cor = PRETO, desgaste = 0, faixa, rot = 0 }) => {
  const n = 30, dente = r * 0.09 * (1 - desgaste);
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx={0} cy={r + 14} rx={r * 1.05} ry={r * 0.08} fill="#000" opacity={0.25} />
      <g transform={`rotate(${(rot * 180) / Math.PI})`}>
        {dente > 1 ? Array.from({ length: n }, (_, i) => <rect key={i} x={-r * 0.07} y={-r - dente} width={r * 0.14} height={dente + 6} rx={4} fill={tom(cor, -0.3)} stroke={TINTA} strokeWidth={5} transform={`rotate(${(360 / n) * i})`} />) : null}
        <circle r={r} fill={cor} stroke={TINTA} strokeWidth={12} />
        <circle r={r * 0.93} fill="none" stroke={tom(cor, 0.25)} strokeWidth={5} opacity={0.6} strokeDasharray={`${r * 0.9} ${r * 0.5}`} />
        {faixa ? <circle r={r * 0.78} fill="none" stroke="#f4f1e8" strokeWidth={r * 0.14} /> : null}
        <circle r={r * 0.62} fill="#c9ced6" stroke={TINTA} strokeWidth={9} />
        {[0, 72, 144, 216, 288].map((a) => <line key={a} x1={0} y1={0} x2={0} y2={-r * 0.54} stroke={TINTA} strokeWidth={r * 0.06} strokeLinecap="round" transform={`rotate(${a})`} />)}
        <circle r={r * 0.12} fill={TINTA} />
        {desgaste > 0.7 ? <path d={`M${-r * 0.8} ${-r * 0.5} l${r * 0.1} ${r * 0.06} l${-r * 0.04} ${r * 0.08} l${r * 0.1} ${r * 0.05}`} stroke={TINTA} strokeWidth={6} fill="none" /> : null}
      </g>
      <path d={`M${-r * 0.8} ${-r * 0.45} A${r * 0.9} ${r * 0.9} 0 0 1 ${-r * 0.3} ${-r * 0.85}`} stroke="#fff" strokeWidth={10} fill="none" opacity={0.25} strokeLinecap="round" />
    </g>
  );
};

/** Monte de pó preto. */
export const Monte: React.FC<{ x: number; y: number; s?: number; cor?: string }> = ({ x, y, s = 1, cor = "#33323e" }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={6} rx={330} ry={26} fill="#000" opacity={0.22} />
    <path d="M-320 0 Q-250 -90 -140 -150 Q-60 -250 0 -250 Q80 -240 150 -150 Q260 -90 320 0 Z" fill={cor} stroke={TINTA} strokeWidth={10} strokeLinejoin="round" />
    <path d="M-120 -140 Q-60 -220 -10 -226" stroke="#fff" strokeWidth={9} fill="none" opacity={0.18} strokeLinecap="round" />
    {Array.from({ length: 14 }, (_, i) => <circle key={i} cx={-260 + i * 40 + (i % 3) * 8} cy={-14 - (i % 4) * 8} r={6 + (i % 3) * 3} fill={tom(cor, -0.25)} />)}
  </g>
);

/** Saco de fuligem com a etiqueta. */
export const Saco: React.FC<{ x: number; y: number; s?: number; rot?: number; txt?: string }> = ({ x, y, s = 1, rot = 0, txt = "FULIGEM" }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M-120 0 Q-150 -120 -110 -230 L-60 -270 L60 -270 L110 -230 Q150 -120 120 0 Z" fill="#c7a770" stroke={TINTA} strokeWidth={9} strokeLinejoin="round" />
    <path d="M-62 -268 L-40 -310 L40 -310 L62 -268" fill="#b3935d" stroke={TINTA} strokeWidth={8} strokeLinejoin="round" />
    <rect x={-92} y={-190} width={184} height={84} rx={10} fill="#f4efe2" stroke={TINTA} strokeWidth={6} />
    <text x={0} y={-130} textAnchor="middle" fontSize={34} fontWeight={800} fill={TINTA} fontFamily={BALOO}>{txt}</text>
    <path d="M-100 -60 Q0 -40 100 -60" stroke={TINTA} strokeWidth={5} fill="none" opacity={0.4} />
  </g>
);

/** Seringueira sangrando látex branco numa tigela. */
export const Seringueira: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <rect x={-100} y={1350} width={1280} height={670} fill="#6f9a4e" />
    <rect x={-100} y={1350} width={1280} height={18} fill={TINTA} opacity={0.4} />
    <path d="M470 1420 Q500 1000 480 600 L610 600 Q590 1000 640 1420 Z" fill="#8a6038" stroke={TINTA} strokeWidth={12} strokeLinejoin="round" />
    {[[300, 560, 230], [540, 400, 270], [790, 560, 230], [430, 700, 200], [680, 700, 200]].map(([cx, cy, rr], i) => <circle key={i} cx={cx} cy={cy} r={rr} fill={["#3f8a4f", "#4aa062", "#2f7a46", "#3f8a4f", "#4aa062"][i]} stroke={TINTA} strokeWidth={10} />)}
    <path d="M500 1010 L590 1060" stroke={TINTA} strokeWidth={10} strokeLinecap="round" />
    <path d="M545 1040 Q545 1100 550 1160" stroke="#fff" strokeWidth={12} strokeLinecap="round" strokeDasharray="30 22" strokeDashoffset={-t * 90} />
    <path d="M490 1190 L610 1190 L596 1260 L504 1260 Z" fill="#c9ced6" stroke={TINTA} strokeWidth={8} />
    <ellipse cx={550} cy={1190} rx={60} ry={12} fill="#f7f3ea" stroke={TINTA} strokeWidth={6} />
  </g>
);

/** Cuba de mistura: prog 0 = borracha clara, 1 = borracha preta. Pó cai de cima na cor do que está sendo misturado. */
export const Misturador: React.FC<{ x: number; y: number; t: number; prog: number; po?: string; s?: number }> = ({ x, y, t, prog, po = "#e9e9ef", s = 1 }) => {
  const massa = mistura(CLARO, PRETO, Math.max(0, Math.min(1, prog)));
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={4} rx={380} ry={26} fill="#000" opacity={0.22} />
      <path d="M-330 -330 L330 -330 L250 0 L-250 0 Z" fill="#9aa3ad" stroke={TINTA} strokeWidth={12} strokeLinejoin="round" />
      <ellipse cx={0} cy={-330} rx={330} ry={64} fill={massa} stroke={TINTA} strokeWidth={12} />
      {[0, 1, 2].map((i) => <ellipse key={i} cx={-130 + i * 130 + Math.sin(t * 3 + i * 2) * 40} cy={-330 + Math.cos(t * 3 + i) * 12} rx={60} ry={14} fill={tom(massa, -0.2)} opacity={0.7} />)}
      <g transform={`rotate(${Math.sin(t * 3) * 14} 0 -330)`}>
        <rect x={-10} y={-640} width={20} height={330} fill="#7a828d" stroke={TINTA} strokeWidth={7} />
        <rect x={-140} y={-346} width={280} height={30} rx={14} fill="#7a828d" stroke={TINTA} strokeWidth={7} />
      </g>
      {Array.from({ length: 10 }, (_, i) => {
        const k = (t * 1.4 + i * 0.1) % 1;
        return <circle key={i} cx={-150 + ((i * 97) % 300)} cy={-900 + k * 560} r={10 + (i % 3) * 4} fill={po} stroke={TINTA} strokeWidth={4} opacity={k < 0.95 ? 1 : 0} />;
      })}
      <rect x={-210} y={-890} width={420} height={70} rx={14} fill="#c9ced6" stroke={TINTA} strokeWidth={9} />
    </g>
  );
};

/** Fornalha de gás: chama sob uma barra de metal onde a fuligem vai grudando (o "canal"). */
export const Fornalha: React.FC<{ x: number; y: number; t: number; s?: number }> = ({ x, y, t, s = 1 }) => {
  const acum = liso(t, 0.2, 3.2);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-380} y={-40} width={760} height={50} rx={10} fill="#6d727b" stroke={TINTA} strokeWidth={10} />
      {[-240, -80, 80, 240].map((cx, i) => {
        const a = 1 + 0.18 * Math.sin(t * 14 + i * 2);
        return (
          <g key={i} transform={`translate(${cx} -40) scale(${a} ${a})`}>
            <path d="M0 0 Q-62 -70 0 -230 Q60 -110 0 0 Z" fill="#ff8a3d" stroke={TINTA} strokeWidth={8} />
            <path d="M0 -10 Q-26 -50 0 -130 Q28 -60 0 -10 Z" fill="#ffd23f" />
          </g>
        );
      })}
      <path d="M-330 -330 L330 -330 L330 -290 L-330 -290 Z" fill="#9aa3ad" stroke={TINTA} strokeWidth={10} />
      <path d={`M-320 -290 Q0 ${-290 + 90 * acum} 320 -290 Z`} fill="#1d1c24" stroke={TINTA} strokeWidth={8} />
      {[0, 1, 2, 3].map((i) => {
        const k = (t * 0.5 + i * 0.25) % 1;
        return <ellipse key={i} cx={-210 + i * 140 + Math.sin(k * 6 + i) * 30} cy={-340 - k * 260} rx={40 + k * 40} ry={26 + k * 24} fill="#3a3945" opacity={0.7 * (1 - k)} />;
      })}
    </g>
  );
};

/** Giz de cera deitados em fila. */
export const Gizes: React.FC<{ x: number; y: number; t: number }> = ({ x, y, t }) => (
  <g transform={`translate(${x} ${y})`}>
    {["#e8453c", "#ff9f43", "#ffd23f", "#4aa062", "#3f7fbf", "#7a5cc8", "#1e1b2e"].map((c, i) => {
      const k = mola(t - 0.1 - i * 0.12);
      return (
        <g key={i} transform={`translate(${(i - 3) * 118} ${(1 - k) * 200}) rotate(${(i - 3) * 4})`}>
          <path d="M-42 0 L-42 -330 L0 -400 L42 -330 L42 0 Z" fill={c} stroke={TINTA} strokeWidth={9} strokeLinejoin="round" />
          <rect x={-42} y={-290} width={84} height={190} fill="#f4efe2" stroke={TINTA} strokeWidth={8} />
          <rect x={-30} y={-240} width={60} height={22} rx={6} fill={c} />
          <path d="M-30 -330 L-6 -380" stroke="#fff" strokeWidth={7} opacity={0.35} strokeLinecap="round" />
        </g>
      );
    })}
  </g>
);

/** Lata de tinta de impressão preta com respingo. */
export const LataTinta: React.FC<{ x: number; y: number; t: number; s?: number }> = ({ x, y, t, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={6} rx={240} ry={22} fill="#000" opacity={0.22} />
    <path d="M-200 0 L-200 -300 Q0 -340 200 -300 L200 0 Q0 30 -200 0 Z" fill="#c9ced6" stroke={TINTA} strokeWidth={10} strokeLinejoin="round" />
    <ellipse cx={0} cy={-300} rx={200} ry={38} fill="#1d1c24" stroke={TINTA} strokeWidth={10} />
    <rect x={-140} y={-230} width={280} height={150} rx={14} fill="#f4efe2" stroke={TINTA} strokeWidth={7} />
    <text x={0} y={-150} textAnchor="middle" fontSize={50} fontWeight={800} fill={TINTA} fontFamily={BALOO}>TINTA</text>
    <path d={`M-30 -300 Q-10 ${-260 + 20 * Math.sin(t * 4)} -20 -230`} stroke="#1d1c24" strokeWidth={22} strokeLinecap="round" fill="none" />
  </g>
);

/** Barras de durabilidade: sem o pó (curta) x com o pó (10x). */
export const Durabilidade: React.FC<{ t: number }> = ({ t }) => {
  const k = liso(t, 0.3, 1.8);
  return (
    <g>
      <rect x={60} y={620} width={960} height={900} rx={36} fill="#f4efe2" stroke={TINTA} strokeWidth={12} />
      <text x={540} y={720} textAnchor="middle" fontSize={64} fontWeight={800} fill={TINTA} fontFamily={BALOO}>QUANTO O PNEU DURA</text>
      <rect x={120} y={780} width={820 * 0.1} height={120} rx={20} fill={CLARO} stroke={TINTA} strokeWidth={10} />
      <text x={120 + 820 * 0.1 + 30} y={860} fontSize={60} fontWeight={800} fill={TINTA} fontFamily={BALOO}>SEM O PÓ</text>
      <rect x={120} y={930} width={Math.max(30, 820 * k)} height={120} rx={20} fill={PRETO} stroke={TINTA} strokeWidth={10} />
      <text x={150} y={1010} fontSize={60} fontWeight={800} fill="#fff" fontFamily={BALOO}>{k > 0.5 ? "COM O PÓ" : ""}</text>
      <text x={540} y={1440} textAnchor="middle" fontSize={110} fontWeight={800} fill="#2f9e5a" stroke={TINTA} strokeWidth={10} paintOrder="stroke" fontFamily={BALOO} opacity={k}>~10x MAIS</text>
    </g>
  );
};

/** Calendário com ano que passa de a até b. */
export const Calendario: React.FC<{ x: number; y: number; t: number; de: number; ate: number; dur?: number }> = ({ x, y, t, de, ate, dur = 1.8 }) => {
  const ano = Math.round(de + (ate - de) * liso(t, 0.2, dur));
  return (
    <g transform={`translate(${x} ${y}) rotate(-3) scale(${mola(t)})`}>
      <rect x={-300} y={-280} width={600} height={560} rx={30} fill="#f4efe2" stroke={TINTA} strokeWidth={12} />
      <rect x={-300} y={-280} width={600} height={140} rx={30} fill="#c8453b" stroke={TINTA} strokeWidth={12} />
      {[-180, 180].map((cx) => <rect key={cx} x={cx - 14} y={-330} width={28} height={90} rx={14} fill="#c9ced6" stroke={TINTA} strokeWidth={8} />)}
      <text x={0} y={60} textAnchor="middle" fontSize={190} fontWeight={800} fill={TINTA} fontFamily={BALOO}>{ano}</text>
      {Array.from({ length: 12 }, (_, i) => <rect key={i} x={-230 + (i % 6) * 80} y={110 + Math.floor(i / 6) * 60} width={50} height={26} rx={6} fill="#cfc7b2" />)}
    </g>
  );
};

/** Barra da "receita" do pneu: o pó preto ocupa uma fatia grande. */
export const Receita: React.FC<{ t: number }> = ({ t }) => {
  const k = liso(t, 0.2, 1.4);
  const seg: [number, string, string][] = [[0.42, "#d9b88a", "BORRACHA"], [0.3, PRETO, "PÓ PRETO"], [0.28, "#7fa6c8", "OUTROS"]];
  let x0 = 90;
  return (
    <g>
      <rect x={50} y={760} width={980} height={560} rx={36} fill="#f4efe2" stroke={TINTA} strokeWidth={12} />
      <text x={540} y={860} textAnchor="middle" fontSize={70} fontWeight={800} fill={TINTA} fontFamily={BALOO}>RECEITA DO PNEU</text>
      {seg.map(([f, c, rot], i) => {
        const w = 900 * f * k, x = x0;
        x0 += w;
        return (
          <g key={i}>
            <rect x={x} y={930} width={w} height={220} fill={c} stroke={TINTA} strokeWidth={9} />
            {w > 200 ? <text x={x + w / 2} y={1060} textAnchor="middle" fontSize={rot === "PÓ PRETO" ? 56 : 44} fontWeight={800} fill={c === PRETO ? "#ffd23f" : TINTA} fontFamily={BALOO}>{rot}</text> : null}
          </g>
        );
      })}
      <text x={540} y={1250} textAnchor="middle" fontSize={50} fontWeight={800} fill="#6a6f78" fontFamily={BALOO}>(proporção ilustrativa)</text>
    </g>
  );
};

/** Sol forte rachando a borracha (usado como apoio). */
export const Estrada: React.FC<{ y?: number }> = ({ y = 1500 }) => (
  <g>
    <rect x={-100} y={y} width={1280} height={600} fill="#4a4f5a" />
    <rect x={-100} y={y} width={1280} height={16} fill={TINTA} opacity={0.5} />
  </g>
);
