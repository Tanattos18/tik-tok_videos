import React from "react";
import { BALOO } from "./fonte";

// Peças desenhadas do piloto "Por que a janela do avião é redonda?" (2D plano, contorno escuro, sem marca de empresa).
export const TINTA = "#1e1b2e";
export const liso = (t: number, a: number, b: number) => {
  const k = Math.min(1, Math.max(0, (t - a) / (b - a)));
  return k * k * (3 - 2 * k);
};
export const mola = (t: number, f = 7, d = 5) => (t <= 0 ? 0 : 1 - Math.exp(-d * t) * Math.cos(f * t)); // 0 → 1 com leve passada

export const Ceu: React.FC<{ id: string; cima: string; baixo: string }> = ({ id, cima, baixo }) => (
  <>
    <defs>
      <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={cima} />
        <stop offset="1" stopColor={baixo} />
      </linearGradient>
    </defs>
    <rect x={-200} y={-200} width={1480} height={2320} fill={`url(#${id})`} />
  </>
);

export const Nuvem: React.FC<{ x: number; y: number; s: number; op?: number; cor?: string }> = ({ x, y, s, op = 0.95, cor = "#fff" }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={op}>
    <ellipse cx={0} cy={0} rx={90} ry={42} fill={cor} />
    <ellipse cx={-60} cy={12} rx={60} ry={32} fill={cor} />
    <ellipse cx={65} cy={10} rx={70} ry={34} fill={cor} />
    <ellipse cx={10} cy={-28} rx={55} ry={40} fill={cor} />
  </g>
);

export type JanelaForma = "quadrada" | "oval";
const furoJanela = (forma: JanelaForma, x: number, y: number, w: number, h: number) =>
  forma === "oval" ? <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={w / 2} /> : <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={w * 0.06} />;

/** Avião de lado, bico para a direita, centro em (x, y); comprimento 1000·s. quebra 0..1 parte em dois no meio. */
export const Aviao: React.FC<{ x: number; y: number; s: number; janela: JanelaForma; quebra?: number; cor?: string; faixa?: string; inclina?: number }> = ({
  x, y, s, janela, quebra = 0, cor = "#f1f3f6", faixa = "#2f7f9a", inclina = 0,
}) => {
  const jan = Array.from({ length: 11 }, (_, i) => -300 + i * 52);
  const metade = (lado: "tras" | "frente") => (
    <g>
      {lado === "tras" ? (
        <>
          <path d="M-430 -40 L-500 -190 L-430 -190 L-330 -40 Z" fill={cor} stroke={TINTA} strokeWidth={8} strokeLinejoin="round" />
          <path d="M-470 10 L-560 40 L-520 50 L-400 30 Z" fill={cor} stroke={TINTA} strokeWidth={8} strokeLinejoin="round" />
          <path d="M-130 30 L-330 190 L-250 190 L-20 40 Z" fill="#c9ced6" stroke={TINTA} strokeWidth={8} strokeLinejoin="round" />
        </>
      ) : null}
    </g>
  );
  const corpo = (
    <>
      <path d="M-500 -40 L380 -40 Q500 -40 500 20 Q480 70 380 70 L-470 60 Q-520 30 -500 -40 Z" fill={cor} stroke={TINTA} strokeWidth={9} strokeLinejoin="round" />
      <rect x={-490} y={18} width={940} height={14} fill={faixa} />
      <path d="M420 -30 Q470 -26 486 6 L440 6 Z" fill="#3a4a63" stroke={TINTA} strokeWidth={5} />
      <g fill="#9cc9ef" stroke={TINTA} strokeWidth={5}>{jan.map((jx) => <g key={jx}>{furoJanela(janela, jx, -8, 30, janela === "oval" ? 40 : 34)}</g>)}</g>
    </>
  );
  if (quebra <= 0) {
    return (
      <g transform={`translate(${x} ${y}) rotate(${inclina}) scale(${s})`}>
        {metade("tras")}
        {corpo}
      </g>
    );
  }
  // partido: as duas metades se afastam e giram; a linha da quebra é dentada
  const q = quebra;
  const corte = "M-20 -60 L-5 -30 L-28 -5 L-8 20 L-30 45 L-12 80";
  return (
    <g transform={`translate(${x} ${y}) rotate(${inclina}) scale(${s})`}>
      <defs>
        <clipPath id="tras"><path d={`M-700 -300 L-20 -300 ${corte.replace("M", "L")} L-12 300 L-700 300 Z`} /></clipPath>
        <clipPath id="frente"><path d={`M700 -300 L-20 -300 ${corte.replace("M", "L")} L-12 300 L700 300 Z`} /></clipPath>
      </defs>
      <g transform={`translate(${-q * 160} ${q * 260}) rotate(${-q * 28})`} clipPath="url(#tras)">{metade("tras")}{corpo}</g>
      <g transform={`translate(${q * 120} ${q * 180}) rotate(${q * 22})`} clipPath="url(#frente)">{corpo}</g>
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <rect key={i} x={-20 + Math.cos(i * 2.1) * q * 260} y={Math.sin(i * 1.7) * 40 + q * (120 + i * 40)} width={26} height={16} fill="#c9ced6" stroke={TINTA} strokeWidth={4}
          transform={`rotate(${q * 200 * (i % 2 ? 1 : -1)} ${-20 + Math.cos(i * 2.1) * q * 260} ${q * (120 + i * 40)})`} />
      ))}
    </g>
  );
};

/** Janela vista de dentro, bem de perto: moldura, céu e nuvens passando. */
export const JanelaPerto: React.FC<{ forma: JanelaForma; x: number; y: number; w: number; h: number; t: number; ceu?: string; id: string }> = ({ forma, x, y, w, h, t, ceu = "#7fc3f2", id }) => {
  const r = forma === "oval" ? w / 2 : w * 0.05;
  return (
    <g>
      <defs>
        <clipPath id={id}><rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={r} /></clipPath>
      </defs>
      <rect x={x - w / 2 - 46} y={y - h / 2 - 46} width={w + 92} height={h + 92} rx={forma === "oval" ? r + 46 : 40} fill="#e6e2da" stroke={TINTA} strokeWidth={10} />
      <g clipPath={`url(#${id})`}>
        <rect x={x - w / 2} y={y - h / 2} width={w} height={h} fill={ceu} />
        <rect x={x - w / 2} y={y + h * 0.25} width={w} height={h} fill="#cfe6f7" opacity={0.6} />
        {[0, 1, 2].map((i) => <Nuvem key={i} x={x + w * 0.8 - ((t * 140 + i * 260) % (w * 1.9))} y={y - h * 0.15 + i * h * 0.22} s={0.9 + i * 0.3} />)}
      </g>
      <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={r} fill="none" stroke={TINTA} strokeWidth={10} />
      <rect x={x - w / 2 + 18} y={y - h / 2 + 18} width={w * 0.18} height={h * 0.5} rx={forma === "oval" ? w * 0.09 : 6} fill="#fff" opacity={0.25} />
    </g>
  );
};

/** Chapa com furo e "linhas de força" contornando o furo; no canto quadrado elas se apertam e ficam vermelhas. */
export const LinhasForca: React.FC<{ forma: JanelaForma; t: number; x: number; y: number }> = ({ forma, t, x, y }) => {
  const W = 300, H = 360;
  const linhas = Array.from({ length: 9 }, (_, i) => i);
  const aparece = liso(t, 0.1, 1.0);
  const pulso = 0.5 + 0.5 * Math.sin(t * 7);
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-470} y={-560} width={940} height={1120} rx={30} fill="#c9ced6" stroke={TINTA} strokeWidth={10} />
      {linhas.map((i) => {
        const off = (i - 4) * 46;
        const longe = Math.abs(off) > W / 2 + 10;
        let d: string;
        if (longe) d = `M${off} -540 L${off} 540`;
        else {
          const lado = off < 0 ? -1 : 1;
          const bx = lado * (W / 2 + 26 + (4 - Math.abs(i - 4)) * 22);
          d = forma === "oval"
            ? `M${off} -540 L${off} ${-H / 2 - 120} C${off} ${-H / 2 - 40} ${bx} ${-H / 2} ${bx} 0 C${bx} ${H / 2} ${off} ${H / 2 + 40} ${off} ${H / 2 + 120} L${off} 540`
            : `M${off} -540 L${off} ${-H / 2 - 40} L${bx} ${-H / 2 - 6} L${bx} ${H / 2 + 6} L${off} ${H / 2 + 40} L${off} 540`;
        }
        const cor = forma === "oval" || longe ? "#2fae6a" : "#e0503a";
        return <path key={i} d={d} stroke={cor} strokeWidth={9} fill="none" strokeLinecap="round" strokeDasharray="40 22" strokeDashoffset={-t * 90} opacity={aparece} />;
      })}
      {forma === "oval" ? <rect x={-W / 2} y={-H / 2} width={W} height={H} rx={W / 2} fill="#7fc3f2" stroke={TINTA} strokeWidth={10} /> : <rect x={-W / 2} y={-H / 2} width={W} height={H} rx={10} fill="#7fc3f2" stroke={TINTA} strokeWidth={10} />}
      {forma === "quadrada"
        ? [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => (
            <circle key={`${a}${b}`} cx={(a * W) / 2} cy={(b * H) / 2} r={28 + pulso * 26} fill="#ff3b2f" opacity={aparece * (0.35 + pulso * 0.4)} />
          ))
        : null}
    </g>
  );
};

/** Manômetro: ponteiro oscilando (cabine enchendo e esvaziando). */
export const Manometro: React.FC<{ x: number; y: number; t: number }> = ({ x, y, t }) => {
  const a = -60 + 120 * (0.5 - 0.5 * Math.cos(t * 5));
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={260} fill="#f4f1e8" stroke={TINTA} strokeWidth={14} />
      <path d="M-200 60 A210 210 0 0 1 200 60" stroke="#2fae6a" strokeWidth={26} fill="none" />
      <path d="M150 -150 A210 210 0 0 1 205 30" stroke="#e0503a" strokeWidth={26} fill="none" />
      {Array.from({ length: 9 }, (_, i) => -80 + i * 20).map((g) => (
        <line key={g} x1={0} y1={-230} x2={0} y2={-195} stroke={TINTA} strokeWidth={8} transform={`rotate(${g})`} />
      ))}
      <line x1={0} y1={30} x2={0} y2={-190} stroke="#e0503a" strokeWidth={14} strokeLinecap="round" transform={`rotate(${a})`} />
      <circle r={28} fill={TINTA} />
    </g>
  );
};

/** Clipe de papel sendo dobrado (dobra = ângulo); quebrado separa as duas pontas. */
export const Clipe: React.FC<{ x: number; y: number; dobra: number; quebrado: number }> = ({ x, y, dobra, quebrado }) => {
  const d = "M0 0 L0 -300 Q0 -360 -50 -360 Q-100 -360 -100 -300 L-100 120 Q-100 170 -60 170 Q-20 170 -20 120 L-20 -220";
  return (
    <g transform={`translate(${x} ${y})`}>
      <g transform={`translate(${-quebrado * 60} ${quebrado * 90}) rotate(${-quebrado * 20})`}>
        <path d={d} stroke="#9aa3ad" strokeWidth={30} fill="none" strokeLinecap="round" />
        <path d={d} stroke="#dfe4ea" strokeWidth={14} fill="none" strokeLinecap="round" />
      </g>
      <g transform={`rotate(${dobra} 0 0) translate(${quebrado * 80} ${quebrado * 120}) rotate(${quebrado * 30})`}>
        <path d="M0 0 L0 260 Q0 320 60 320 Q120 320 120 260 L120 120" stroke="#9aa3ad" strokeWidth={30} fill="none" strokeLinecap="round" />
        <path d="M0 0 L0 260 Q0 320 60 320 Q120 320 120 260 L120 120" stroke="#dfe4ea" strokeWidth={14} fill="none" strokeLinecap="round" />
      </g>
      {quebrado <= 0 ? <circle r={26 + 10 * Math.abs(Math.sin(dobra / 9))} fill="#ff3b2f" opacity={0.45} /> : null}
    </g>
  );
};

/** Lupa com a rachadura saindo do canto de uma janela quadrada. */
export const Lupa: React.FC<{ x: number; y: number; t: number }> = ({ x, y, t }) => {
  const cresce = liso(t, 0.4, 1.9);
  return (
    <g transform={`translate(${x} ${y})`}>
      <defs>
        <clipPath id="lente"><circle r={330} /></clipPath>
      </defs>
      <g clipPath="url(#lente)">
        <rect x={-400} y={-400} width={800} height={800} fill="#c9ced6" />
        {[-300, -200, -100, 0, 100, 200, 300].map((k) => <circle key={k} cx={k} cy={300} r={9} fill="#8a919b" />)}
        <rect x={-560} y={-560} width={520} height={480} rx={8} fill="#7fc3f2" stroke={TINTA} strokeWidth={14} />
        <path d={`M-40 -80 L${-40 + 60 * cresce} ${-80 + 50 * cresce} L${-40 + 110 * cresce} ${-80 + 60 * cresce} L${-40 + 170 * cresce} ${-80 + 130 * cresce} L${-40 + 260 * cresce} ${-80 + 150 * cresce} L${-40 + 330 * cresce} ${-80 + 240 * cresce}`}
          stroke="#d92b1f" strokeWidth={12} fill="none" strokeLinejoin="round" strokeLinecap="round" />
        <circle cx={-40} cy={-80} r={34 + 10 * Math.sin(t * 8)} fill="#ff3b2f" opacity={0.4} />
      </g>
      <circle r={330} fill="none" stroke={TINTA} strokeWidth={34} />
      <circle r={330} fill="none" stroke="#3d3a52" strokeWidth={18} />
      <path d="M230 230 L420 420" stroke={TINTA} strokeWidth={70} strokeLinecap="round" />
      <path d="M230 230 L420 420" stroke="#7a4a2a" strokeWidth={48} strokeLinecap="round" />
    </g>
  );
};

export const Chip: React.FC<{ x: number; y: number; t: number; txt: string; cor?: string }> = ({ x, y, t, txt, cor = "#ffd23f" }) => {
  const k = mola(t - 0.15);
  const w2 = Math.max(170, txt.length * 27 + 50);
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <rect x={-w2} y={-70} width={w2 * 2} height={140} rx={70} fill={cor} stroke={TINTA} strokeWidth={10} />
      <text x={0} y={30} textAnchor="middle" fontSize={92} fontWeight={800} fill={TINTA} fontFamily={BALOO}>{txt}</text>
    </g>
  );
};

export const Interrogacao: React.FC<{ x: number; y: number; t: number; s?: number }> = ({ x, y, t, s = 1 }) => (
  <text x={x} y={y + Math.sin(t * 4) * 10} textAnchor="middle" fontSize={260 * s} fontWeight={800} fill="#ffd23f" stroke={TINTA} strokeWidth={10} paintOrder="stroke" fontFamily={BALOO}
    transform={`rotate(${Math.sin(t * 3) * 8} ${x} ${y})`}>?</text>
);
