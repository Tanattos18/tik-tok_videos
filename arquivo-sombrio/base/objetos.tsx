import React from "react";
import { COR } from "./paleta";

// Objetos da série. Os pequenos (Lampiao, Lanterna, Celular, Boneca, Bengala) se encaixam na mão do personagem (origem = mão).
// Os de vitrine (Vela, Chave, Fita, Telefone, Pasta, Espelho, Relogio, Radio) ocupam uma caixa de 300x300 centrada em 0,0.

const traco = { stroke: COR.osso, strokeWidth: 4, fill: "none", strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

export const Lampiao: React.FC<{ e?: number }> = ({ e = 1 }) => (
  <g transform={`scale(${e})`}>
    <circle cx={0} cy={34} r={150} fill="url(#brilhoAmbar)" />
    <path d="M-12 0 Q0 -14 12 0" stroke={COR.silhueta} strokeWidth={4} fill="none" />
    <rect x={-14} y={0} width={28} height={8} fill={COR.silhueta} />
    <path d="M-12 8 L-17 52 L17 52 L12 8 Z" fill="url(#vidroLampiao)" />
    <path d="M0 18 Q5 30 0 42 Q-5 30 0 18" fill="#fff8e6" />
    <rect x={-19} y={52} width={38} height={8} rx={2} fill={COR.silhueta} />
    <path d="M-17 52 L-12 8 M17 52 L12 8 M0 8 L0 52" stroke={COR.silhueta} strokeWidth={2.5} />
  </g>
);

// Lanterna de mão com feixe de luz. `ang` em graus (0 = para a direita), `alcance` em px.
export const Lanterna: React.FC<{ ang?: number; alcance?: number; abertura?: number }> = ({ ang = -20, alcance = 600, abertura = 0.3 }) => (
  <g transform={`rotate(${ang})`}>
    <polygon points={`8,-7 ${alcance},${-alcance * abertura} ${alcance},${alcance * abertura} 8,7`} fill="url(#feixe)" />
    <rect x={-26} y={-7} width={34} height={14} rx={3} fill={COR.silhueta} />
    <circle cx={10} cy={0} r={16} fill="url(#brilhoAmbar)" />
  </g>
);

export const Celular: React.FC = () => (
  <g>
    <circle cx={0} cy={-6} r={70} fill="url(#brilhoFrio)" />
    <rect x={-9} y={-24} width={18} height={32} rx={3} fill="#dfe9ff" />
  </g>
);

export const Boneca: React.FC = () => (
  <g fill={COR.silhueta}>
    <circle cx={0} cy={10} r={9} />
    <circle cx={-8} cy={4} r={4} />
    <circle cx={8} cy={4} r={4} />
    <path d="M-10 18 L10 18 L15 46 L-15 46 Z" />
    <path d="M-6 46 L-7 58 M6 46 L7 58" stroke={COR.silhueta} strokeWidth={5} strokeLinecap="round" />
  </g>
);

export const Bengala: React.FC<{ ate: number }> = ({ ate }) => (
  <path d={`M-8 -6 Q0 -16 6 -6 L10 ${ate}`} stroke={COR.silhueta} strokeWidth={7} fill="none" strokeLinecap="round" />
);

// ---------- Objetos de vitrine ----------

export const Vela: React.FC = () => (
  <g>
    <circle cx={0} cy={-70} r={160} fill="url(#brilhoAmbar)" opacity={0.8} />
    <path d="M-30 -40 L-30 110 L30 110 L30 -40 Q15 -48 0 -44 Q-15 -48 -30 -40 Z" fill="#d9ccb4" />
    <path d="M-30 -40 L-30 110 L-12 110 L-12 -42 Z" fill="#000" opacity={0.25} />
    <path d="M18 -42 Q22 -10 16 10 Q12 -10 14 -40 Z M-22 -40 Q-26 -20 -20 -4 Q-14 -22 -16 -42 Z" fill="#efe4cf" />
    <line x1={0} y1={-44} x2={0} y2={-58} stroke="#2a2018" strokeWidth={3} />
    <path d="M0 -112 Q14 -80 0 -58 Q-14 -80 0 -112 Z" fill={COR.ambar} />
    <path d="M0 -96 Q7 -78 0 -62 Q-7 -78 0 -96 Z" fill="#fff4d6" />
    <ellipse cx={0} cy={112} rx={60} ry={10} fill="#1a1410" />
  </g>
);

export const Chave: React.FC = () => (
  <g transform="rotate(-35)">
    <circle cx={-80} cy={0} r={36} {...traco} strokeWidth={14} stroke={COR.ambar} />
    <circle cx={-80} cy={0} r={12} {...traco} strokeWidth={6} stroke={COR.ambar} />
    <line x1={-44} y1={0} x2={110} y2={0} stroke={COR.ambar} strokeWidth={14} strokeLinecap="round" />
    <path d="M70 0 L70 34 L84 34 L84 16 L98 16 L98 34 L110 34 L110 0" fill={COR.ambar} />
  </g>
);

export const Fita: React.FC = () => (
  <g>
    <rect x={-130} y={-82} width={260} height={164} rx={12} fill="#16161a" stroke={COR.ossoEscuro} strokeWidth={3} />
    <rect x={-108} y={-64} width={216} height={70} rx={4} fill={COR.osso} />
    <text x={0} y={-22} textAnchor="middle" fontFamily="Gloock" fontSize={30} fill={COR.sangue}>NÃO OUÇA</text>
    <rect x={-62} y={-8} width={124} height={34} rx={14} fill="#0b0b0e" />
    {[-36, 36].map((x) => (
      <g key={x}>
        <circle cx={x} cy={9} r={14} fill={COR.ossoEscuro} />
        <circle cx={x} cy={9} r={6} fill="#0b0b0e" />
      </g>
    ))}
    <path d="M-80 82 L-64 56 L64 56 L80 82" fill="none" stroke={COR.ossoEscuro} strokeWidth={3} />
  </g>
);

export const Telefone: React.FC = () => (
  <g>
    <path d="M-110 90 L-80 -20 L80 -20 L110 90 Z" fill="#141217" stroke={COR.ossoEscuro} strokeWidth={3} />
    <path d="M-120 -40 Q-120 -78 -84 -78 L84 -78 Q120 -78 120 -40 L94 -40 Q90 -56 70 -56 L-70 -56 Q-90 -56 -94 -40 Z" fill="#1d1a20" stroke={COR.ossoEscuro} strokeWidth={3} />
    <circle cx={0} cy={36} r={46} fill="#0c0b0e" stroke={COR.osso} strokeWidth={3} />
    {Array.from({ length: 10 }, (_, i) => {
      const a = ((i * 28 - 120) * Math.PI) / 180;
      return <circle key={i} cx={Math.cos(a) * 32} cy={36 + Math.sin(a) * 32} r={7} fill="none" stroke={COR.osso} strokeWidth={2} />;
    })}
    <circle cx={0} cy={36} r={12} fill={COR.sangue} />
  </g>
);

export const Pasta: React.FC<{ numero?: string }> = ({ numero = "01" }) => (
  <g transform="rotate(-4)">
    <path d="M-140 -90 L-60 -90 L-44 -110 L40 -110 L56 -90 L140 -90 L140 110 L-140 110 Z" fill="#3b2f22" />
    <rect x={-128} y={-96} width={250} height={200} fill="#cfc2a6" transform="rotate(3)" />
    <path d="M-140 -70 L140 -70 L140 110 L-140 110 Z" fill="#4a3b2a" />
    <text x={-118} y={-20} fontFamily="Gloock" fontSize={40} fill={COR.osso} letterSpacing={3}>ARQUIVO</text>
    <text x={-118} y={30} fontFamily="Gloock" fontSize={44} fill={COR.osso}>Nº {numero}</text>
    <g transform="translate(60 72) rotate(-14)">
      <rect x={-78} y={-20} width={156} height={40} fill="none" stroke="#b3261b" strokeWidth={4} />
      <text x={0} y={10} textAnchor="middle" fontFamily="Gloock" fontSize={24} fill="#b3261b" letterSpacing={2}>CONFIDENCIAL</text>
    </g>
    <path d="M100 -100 L100 -60 Q100 -48 110 -48 Q120 -48 120 -60 L120 -96" fill="none" stroke="#9aa3ad" strokeWidth={4} />
  </g>
);

export const Espelho: React.FC = () => (
  <g>
    <ellipse cx={0} cy={0} rx={96} ry={130} fill="#3a2a1a" stroke={COR.ambar} strokeWidth={6} />
    <ellipse cx={0} cy={0} rx={80} ry={112} fill="#1b2433" />
    <ellipse cx={-20} cy={-30} rx={40} ry={60} fill={COR.lua} opacity={0.12} />
    <ellipse cx={-14} cy={-6} rx={5} ry={2.5} fill="#fff4dc" />
    <ellipse cx={14} cy={-6} rx={5} ry={2.5} fill="#fff4dc" />
    <path d="M30 -90 L10 -40 L34 -10 L6 30 L22 70 M10 -40 L-30 -20 M34 -10 L70 4" {...traco} strokeWidth={2.5} stroke={COR.lua} opacity={0.85} />
    <path d="M0 -130 Q-14 -150 0 -164 Q14 -150 0 -130" fill={COR.ambar} />
  </g>
);

export const Relogio: React.FC = () => (
  <g>
    <path d="M0 -112 Q-30 -150 10 -170 Q50 -190 40 -230" {...traco} strokeWidth={5} stroke={COR.ossoEscuro} strokeDasharray="10 6" />
    <circle cx={0} cy={-108} r={12} fill="none" stroke={COR.ambar} strokeWidth={6} />
    <circle cx={0} cy={0} r={100} fill="#2b2015" stroke={COR.ambar} strokeWidth={8} />
    <circle cx={0} cy={0} r={86} fill="#e5dac4" />
    {Array.from({ length: 12 }, (_, i) => {
      const a = (i * 30 * Math.PI) / 180;
      return <line key={i} x1={Math.sin(a) * 72} y1={-Math.cos(a) * 72} x2={Math.sin(a) * 82} y2={-Math.cos(a) * 82} stroke="#1a1410" strokeWidth={i % 3 === 0 ? 5 : 2} />;
    })}
    <line x1={0} y1={0} x2={0} y2={-60} stroke="#1a1410" strokeWidth={5} strokeLinecap="round" />
    <line x1={0} y1={0} x2={44} y2={0} stroke="#1a1410" strokeWidth={7} strokeLinecap="round" />
    <circle cx={0} cy={0} r={6} fill={COR.sangue} />
    <path d="M-30 -40 L-6 -8 L-40 30" {...traco} strokeWidth={2} stroke="#5a4a38" />
  </g>
);

export const Radio: React.FC = () => (
  <g>
    <path d="M-110 120 L-110 -10 Q-110 -130 0 -130 Q110 -130 110 -10 L110 120 Z" fill="#2a1d12" stroke={COR.ambar} strokeWidth={4} />
    <path d="M-80 60 L-80 -10 Q-80 -96 0 -96 Q80 -96 80 -10 L80 60 Z" fill="#120d09" />
    {[-60, -36, -12, 12, 36, 60].map((x) => (
      <line key={x} x1={x} y1={-80 + Math.abs(x) * 0.55} x2={x} y2={56} stroke="#3a2a1a" strokeWidth={6} />
    ))}
    <circle cx={0} cy={92} r={60} fill="url(#brilhoAmbar)" opacity={0.6} />
    <rect x={-50} y={76} width={100} height={26} rx={4} fill={COR.luz} />
    <line x1={10} y1={78} x2={10} y2={100} stroke={COR.sangue} strokeWidth={3} />
    <circle cx={-80} cy={92} r={12} fill="#0c0906" stroke={COR.ossoEscuro} strokeWidth={2} />
    <circle cx={80} cy={92} r={12} fill="#0c0906" stroke={COR.ossoEscuro} strokeWidth={2} />
  </g>
);
