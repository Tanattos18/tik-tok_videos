import React from "react";
import { Gato } from "./personagens";

// Cenários (tudo em 1080x1920). Contorno escuro grosso e cores fortes, como desenho animado.
const T = "#2a1d2e";

/** Fundo de close: raios girando + bolinhas (energia o tempo todo). */
export const Raios: React.FC<{ t: number; c1: string; c2: string; cx?: number; cy?: number }> = ({ t, c1, c2, cx = 540, cy = 900 }) => (
  <g>
    <rect width={1080} height={1920} fill={c1} />
    <g transform={`translate(${cx} ${cy}) rotate(${t * 14})`}>
      {Array.from({ length: 18 }).map((_, i) => (
        <path key={i} d="M0 0 L-140 -2200 L140 -2200 Z" fill={c2} transform={`rotate(${i * 20})`} />
      ))}
    </g>
    {Array.from({ length: 26 }).map((_, i) => {
      const x = (i * 263) % 1080;
      const y = ((i * 431 + t * 60 * (1 + (i % 3))) % 2100) - 90;
      return <circle key={i} cx={x} cy={1920 - y} r={6 + (i % 4) * 4} fill="#fff" opacity={0.18} />;
    })}
  </g>
);

/** Tela do joguinho (plataforma, lava, moedas, a vó em pixel). modo: fase | dificil | vitoria */
export const TelaJogo: React.FC<{ w: number; h: number; t: number; modo?: "fase" | "dificil" | "vitoria"; pula?: number }> = ({ w, h, t, modo = "fase", pula = 0 }) => {
  const k = w / 1080;
  const ch = h / k;
  const lava = ch - 160;
  return (
    <g transform={`scale(${k})`}>
      <defs>
        <linearGradient id="ceuJogo" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={modo === "dificil" ? "#3b1d5e" : "#5fd0ff"} />
          <stop offset="1" stopColor={modo === "dificil" ? "#c8326b" : "#c9f1ff"} />
        </linearGradient>
      </defs>
      <rect width={1080} height={ch} fill="url(#ceuJogo)" />
      {modo !== "dificil"
        ? [0, 1, 2].map((i) => (
            <g key={i} transform={`translate(${((i * 420 - t * 40) % 1400) + 1200 - 1400} ${120 + i * 70})`} fill="#fff" opacity={0.9}>
              <rect x={0} y={0} width={180} height={50} rx={25} />
              <rect x={40} y={-30} width={90} height={60} rx={30} />
            </g>
          ))
        : null}
      {/* lava */}
      <rect y={lava} width={1080} height={200} fill="#ff5a1f" />
      {Array.from({ length: 12 }).map((_, i) => (
        <circle key={i} cx={(i * 97 + t * 50) % 1080} cy={lava + 8 + Math.sin(t * 4 + i) * 6} r={22} fill="#ffb020" />
      ))}
      {/* plataformas de blocos */}
      {[
        [80, lava - 260, 3],
        [420, lava - 420, 3],
        [760, lava - 600, 3],
        [180, lava - 760, 2],
      ].map(([x, y, n], i) => (
        <g key={i}>
          {Array.from({ length: n }).map((_, j) => (
            <g key={j}>
              <rect x={x + j * 90} y={y} width={90} height={70} fill={modo === "dificil" ? "#6b4b8a" : "#7bd35a"} stroke={T} strokeWidth={5} />
              <rect x={x + j * 90} y={y + 22} width={90} height={48} fill={modo === "dificil" ? "#4a3466" : "#a86b3c"} stroke={T} strokeWidth={5} />
            </g>
          ))}
        </g>
      ))}
      {/* moedas */}
      {[
        [470, lava - 500],
        [560, lava - 500],
        [820, lava - 690],
        [230, lava - 850],
      ].map(([x, y], i) => (
        <ellipse key={i} cx={x} cy={y + Math.sin(t * 5 + i) * 8} rx={18 * Math.abs(Math.cos(t * 3 + i)) + 4} ry={22} fill="#ffd23f" stroke={T} strokeWidth={4} />
      ))}
      {/* a vó em pixel (avatar): coque, óculos, casaco rosa */}
      <g transform={`translate(${modo === "vitoria" ? 860 : 520} ${lava - 420 - 150 - pula})`}>
        <rect x={-30} y={60} width={60} height={70} fill="#e8668c" stroke={T} strokeWidth={5} />
        <rect x={-36} y={0} width={72} height={64} fill="#f4c9a8" stroke={T} strokeWidth={5} />
        <rect x={-40} y={-8} width={80} height={22} fill="#e3dcf2" stroke={T} strokeWidth={5} />
        <rect x={-12} y={-30} width={24} height={22} fill="#e3dcf2" stroke={T} strokeWidth={5} />
        <rect x={-26} y={24} width={20} height={16} fill="none" stroke="#8a3fb0" strokeWidth={5} />
        <rect x={6} y={24} width={20} height={16} fill="none" stroke="#8a3fb0" strokeWidth={5} />
        <rect x={-24} y={130} width={18} height={24} fill="#7d6aa8" stroke={T} strokeWidth={5} />
        <rect x={6} y={130} width={18} height={24} fill="#7d6aa8" stroke={T} strokeWidth={5} />
      </g>
      {modo === "vitoria" ? (
        <g transform={`translate(860 ${lava - 650})`}>
          <rect x={-8} y={0} width={16} height={200} fill="#ddd" stroke={T} strokeWidth={4} />
          <path d={`M8 6 L${110 + Math.sin(t * 8) * 10} 40 L8 74 Z`} fill="#3ddc97" stroke={T} strokeWidth={4} />
        </g>
      ) : null}
      {/* placar */}
      <g fontFamily="Lilita One" fontSize={56} fill="#fff" stroke={T} strokeWidth={8} paintOrder="stroke">
        <text x={40} y={80}>★ 0{modo === "vitoria" ? 9 : 3}</text>
        <text x={1040} y={80} textAnchor="end">
          {modo === "dificil" ? "FASE 99" : "FASE 1"}
        </text>
      </g>
    </g>
  );
};

/** Sala da vó: papel de parede, janela, sofá roxo, TV com o jogo, tapete, cesto de novelos. gato: mostra o gato escondido. */
export const Sala: React.FC<{ t: number; tela?: "fase" | "dificil" | "vitoria" | "desligada"; noite?: boolean; gato?: boolean; olhoGato?: number }> = ({ t, tela = "fase", noite, gato, olhoGato = 1 }) => {
  const parede = noite ? "#2b2a5e" : "#ffd39a";
  const listra = noite ? "#33316b" : "#ffc77e";
  return (
    <g>
      <rect width={1080} height={1920} fill={parede} />
      {Array.from({ length: 12 }).map((_, i) => (
        <rect key={i} x={i * 100} y={0} width={46} height={1300} fill={listra} />
      ))}
      {/* janela */}
      <g transform="translate(640 230)">
        <rect width={340} height={360} rx={14} fill={noite ? "#141238" : "#9fe3ff"} stroke={T} strokeWidth={10} />
        {noite ? <circle cx={240} cy={110} r={50} fill="#fff4c2" /> : <circle cx={240} cy={110} r={56} fill="#fff27a" />}
        {noite ? [30, 120, 300, 80].map((x, i) => <circle key={i} cx={x} cy={60 + i * 60} r={5} fill="#fff" />) : null}
        <rect x={164} y={0} width={12} height={360} fill={T} />
        <rect x={0} y={174} width={340} height={12} fill={T} />
      </g>
      {/* quadro do neto */}
      <g transform="translate(120 300) rotate(-4)">
        <rect width={220} height={180} fill="#fff" stroke={T} strokeWidth={8} />
        <circle cx={110} cy={80} r={38} fill="#c68b62" stroke={T} strokeWidth={5} />
        <path d="M72 70 Q110 20 148 70 Z" fill="#ff7a2f" stroke={T} strokeWidth={5} />
        <path d="M95 95 Q110 108 125 95" stroke={T} strokeWidth={5} fill="none" />
      </g>
      {/* chão */}
      <rect y={1300} width={1080} height={620} fill={noite ? "#3d2f4f" : "#c98a52"} />
      {Array.from({ length: 7 }).map((_, i) => (
        <rect key={i} y={1300 + i * 90} width={1080} height={6} fill={noite ? "#2e233d" : "#a86e3c"} />
      ))}
      <ellipse cx={560} cy={1560} rx={470} ry={120} fill={noite ? "#4c3f7a" : "#4fb3a9"} stroke={T} strokeWidth={8} />
      <ellipse cx={560} cy={1560} rx={360} ry={80} fill="none" stroke={noite ? "#5f52a0" : "#7fd3c9"} strokeWidth={14} />
      {/* TV */}
      <g transform="translate(60 690)">
        <rect x={0} y={0} width={560} height={380} rx={26} fill="#2f3148" stroke={T} strokeWidth={10} />
        <g transform="translate(26 26)">
          {tela === "desligada" ? <rect width={508} height={328} fill="#111" /> : <TelaJogo w={508} h={328} t={t} modo={tela} />}
        </g>
        <rect x={200} y={380} width={160} height={30} fill="#2f3148" stroke={T} strokeWidth={8} />
        <rect x={-20} y={410} width={600} height={190} rx={10} fill="#a8683a" stroke={T} strokeWidth={10} />
        <rect x={20} y={440} width={240} height={130} rx={8} fill="#8c5428" stroke={T} strokeWidth={6} />
        <rect x={300} y={440} width={240} height={130} rx={8} fill="#8c5428" stroke={T} strokeWidth={6} />
        {noite ? <rect x={26} y={26} width={508} height={328} fill="#7fd3ff" opacity={0.12} /> : null}
      </g>
      {/* sofá */}
      <g transform="translate(560 900)">
        <rect x={0} y={0} width={500} height={300} rx={60} fill="#8a5cd6" stroke={T} strokeWidth={10} />
        <rect x={-20} y={170} width={540} height={230} rx={50} fill="#9d72e6" stroke={T} strokeWidth={10} />
        <rect x={30} y={150} width={200} height={90} rx={30} fill="#b394ef" stroke={T} strokeWidth={8} />
        <rect x={270} y={150} width={200} height={90} rx={30} fill="#b394ef" stroke={T} strokeWidth={8} />
        <rect x={10} y={400} width={40} height={50} fill={T} />
        <rect x={450} y={400} width={40} height={50} fill={T} />
        {/* almofada de crochê */}
        <rect x={360} y={60} width={110} height={110} rx={24} fill="#ffe27a" stroke={T} strokeWidth={7} transform="rotate(12 415 115)" />
      </g>
      {/* cesto de novelos (o gato se esconde no maior) */}
      <g transform="translate(120 1420)">
        <path d="M0 40 L30 200 L280 200 L310 40 Z" fill="#d9a35b" stroke={T} strokeWidth={9} strokeLinejoin="round" />
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={20 + i * 8} y={70 + i * 34} width={270 - i * 16} height={8} fill="#b97f3a" />
        ))}
        {gato ? <Gato x={150} y={-30} s={95} olho={olhoGato} /> : null}
        <circle cx={60} cy={30} r={60} fill="#ff6b9a" stroke={T} strokeWidth={8} />
        <path d="M20 10 Q60 40 100 10 M14 40 Q60 70 106 40" stroke="#ff9cbc" strokeWidth={6} fill="none" />
        <circle cx={250} cy={20} r={70} fill="#ff9d3b" stroke={T} strokeWidth={8} />
        <path d="M200 0 Q250 35 300 0 M192 35 Q250 70 308 35" stroke="#ffc27a" strokeWidth={6} fill="none" />
        <circle cx={160} cy={50} r={48} fill="#5fd0ff" stroke={T} strokeWidth={8} />
        <path d="M120 70 Q160 90 200 70" stroke="#a8e6ff" strokeWidth={6} fill="none" />
      </g>
      {/* planta e chinelo (distrações para a busca) */}
      <g transform="translate(900 1260)">
        <rect x={-50} y={60} width={100} height={110} rx={10} fill="#e86a4a" stroke={T} strokeWidth={8} />
        {[-50, -20, 10, 40].map((a, i) => (
          <ellipse key={i} cx={a * 0.8} cy={0} rx={22} ry={70} fill={i % 2 ? "#3cb35a" : "#2e9a4a"} stroke={T} strokeWidth={6} transform={`rotate(${a} 0 60)`} />
        ))}
      </g>
      <g transform="translate(760 1700) rotate(-12)">
        <ellipse cx={0} cy={0} rx={80} ry={34} fill="#3ddc97" stroke={T} strokeWidth={7} />
        <path d="M-40 -10 Q0 -50 40 -10" stroke="#ff6b9a" strokeWidth={14} fill="none" />
      </g>
    </g>
  );
};

/** Arena do chefão: castelo roxo, tochas, chão xadrez. */
export const Arena: React.FC<{ t: number; amigo?: boolean }> = ({ t, amigo }) => (
  <g>
    <rect width={1080} height={1920} fill={amigo ? "#ffb3d9" : "#2a1745"} />
    {Array.from({ length: 6 }).map((_, i) => (
      <rect key={i} x={i * 190 - 20} y={200} width={150} height={1000} fill={amigo ? "#ffc8e4" : "#3a2160"} stroke={T} strokeWidth={6} />
    ))}
    {[180, 900].map((x, i) => (
      <g key={i} transform={`translate(${x} 700)`}>
        <rect x={-14} y={0} width={28} height={120} fill="#6b4b2a" stroke={T} strokeWidth={5} />
        <path d={`M0 ${-70 - Math.sin(t * 12 + i) * 14} Q30 -20 0 0 Q-30 -20 0 ${-70 - Math.sin(t * 12 + i) * 14} Z`} fill={amigo ? "#ff6bb5" : "#ffb020"} stroke={T} strokeWidth={4} />
      </g>
    ))}
    {Array.from({ length: 8 }).map((_, i) => (
      <g key={i}>
        {Array.from({ length: 6 }).map((_, j) => (
          <rect key={j} x={j * 180} y={1200 + i * 90} width={180} height={90} fill={(i + j) % 2 ? (amigo ? "#ff8fc6" : "#4a2a78") : amigo ? "#ffd1e8" : "#5c3690"} />
        ))}
      </g>
    ))}
    {amigo
      ? Array.from({ length: 14 }).map((_, i) => (
          <path key={i} transform={`translate(${(i * 157) % 1080} ${1900 - ((i * 211 + t * 160) % 1900)}) scale(1.6)`} d="M0 9 C-14 -2 -9 -13 0 -6 C9 -13 14 -2 0 9 Z" fill="#ff3d6e" opacity={0.7} />
        ))
      : null}
  </g>
);

/** Quarto de noite: o relógio digital marca 03:00, luz azul da TV. */
export const Relogio: React.FC<{ x: number; y: number; s: number; pisca: boolean; hora?: string }> = ({ x, y, s, pisca, hora = "03:00" }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-170} y={-70} width={340} height={140} rx={24} fill="#1b1a2e" stroke={T} strokeWidth={8} />
    <text x={0} y={34} textAnchor="middle" fontFamily="Lilita One" fontSize={100} fill="#ff4d4d" opacity={pisca ? 1 : 0.35}>
      {hora}
    </text>
  </g>
);

/** Cantinho do castigo: o neto sentado de frente para a parede com a plaquinha. */
export const Castigo: React.FC = () => (
  <g>
    <rect width={1080} height={1920} fill="#ffd39a" />
    <path d="M540 0 L540 1300 L0 1700 L0 0 Z" fill="#f7c27f" />
    <path d="M540 1300 L1080 1700 L1080 1920 L0 1920 L0 1700 Z" fill="#c98a52" />
    <g transform="translate(540 520) rotate(-6)">
      <rect x={-220} y={-80} width={440} height={160} rx={16} fill="#fff" stroke={T} strokeWidth={9} />
      <text x={0} y={30} textAnchor="middle" fontFamily="Lilita One" fontSize={92} fill="#e8334a">
        CASTIGO
      </text>
    </g>
  </g>
);
