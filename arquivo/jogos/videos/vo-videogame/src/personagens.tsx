import React from "react";

// Personagens originais do canal de jogos (desenhados em código, nada copiado):
// Vó Dirce (óculos roxos, coque lilás, casaco rosa), Caio (neto, boné laranja), Rochão (chefão de pedra) e a galera (avatares).
// A cabeça é grande de propósito: o formato pede rosto em close boa parte do tempo.

export type Quem = "vo" | "neto" | "chefao" | "avatar";
export type Expr = "normal" | "feliz" | "surpresa" | "brava" | "desconfiada" | "chorando" | "sono" | "apaixonado" | "concentrada";

const TINTA = "#2a1d2e";
const PELE: Record<Quem, string> = { vo: "#f4c9a8", neto: "#c68b62", chefao: "#77719c", avatar: "#ffd2a8" };

type CabecaProps = {
  quem: Quem;
  cx: number;
  cy: number;
  s: number; // altura da cabeça em px
  expr?: Expr;
  abre?: number; // 0..1 boca (fala)
  piscar?: number; // 0..1
  olhar?: [number, number];
  oculos?: number; // vó: 0 = no lugar, 1 = abaixado na ponta do nariz
  cor?: string; // avatar
  cabelo?: string; // avatar
  pijama?: boolean; // neto de noite: sem boné, cabelo bagunçado
  inclina?: number; // graus
};

const sobrancelhas = (expr: Expr, quem: Quem) => {
  const g = quem === "chefao" ? 7 : 4.5;
  const p = (d: string, k: string) => <path key={k} d={d} stroke={quem === "chefao" ? "#3a3555" : quem === "vo" ? "#a79fc0" : TINTA} strokeWidth={g} fill="none" strokeLinecap="round" />;
  const y = -20;
  switch (expr) {
    case "brava":
      return [p(`M-30 ${y - 6} L-9 ${y + 2}`, "e"), p(`M30 ${y - 6} L9 ${y + 2}`, "d")];
    case "surpresa":
      return [p(`M-29 ${y} Q-19 ${y - 12} -8 ${y - 2}`, "e"), p(`M29 ${y} Q19 ${y - 12} 8 ${y - 2}`, "d")];
    case "desconfiada":
      return [p(`M-29 ${y - 8} Q-19 ${y - 14} -8 ${y - 8}`, "e"), p(`M30 ${y} L9 ${y + 1}`, "d")];
    case "chorando":
    case "sono":
      return [p(`M-29 ${y - 2} L-9 ${y - 7}`, "e"), p(`M29 ${y - 2} L9 ${y - 7}`, "d")];
    case "concentrada":
      return [p(`M-29 ${y - 2} L-9 ${y + 1}`, "e"), p(`M29 ${y - 2} L9 ${y + 1}`, "d")];
    default:
      return [p(`M-28 ${y - 3} Q-19 ${y - 8} -9 ${y - 4}`, "e"), p(`M28 ${y - 3} Q19 ${y - 8} 9 ${y - 4}`, "d")];
  }
};

const olhos = (expr: Expr, piscar: number, olhar: [number, number], quem: Quem) => {
  const ex = 18;
  const ey = -2;
  if (expr === "feliz" && piscar < 0.5 && quem !== "chefao") {
    return [-1, 1].map((l) => <path key={l} d={`M${l * ex - 10} ${ey + 3} Q${l * ex} ${ey - 9} ${l * ex + 10} ${ey + 3}`} stroke={TINTA} strokeWidth={5} fill="none" strokeLinecap="round" />);
  }
  if (expr === "apaixonado") {
    return [-1, 1].map((l) => (
      <path key={l} transform={`translate(${l * ex} ${ey})`} d="M0 9 C-14 -2 -9 -13 0 -6 C9 -13 14 -2 0 9 Z" fill="#ff3d6e" stroke={TINTA} strokeWidth={3} />
    ));
  }
  const sono = expr === "sono" ? 0.55 : 0;
  const ry = (quem === "chefao" ? 9 : expr === "surpresa" ? 15 : 12.5) * (1 - Math.max(piscar, sono));
  const rx = quem === "chefao" ? 12 : expr === "surpresa" ? 12.5 : 11;
  const pup = quem === "chefao" ? 5 : expr === "surpresa" ? 5 : 6.5;
  return [-1, 1].map((l) => (
    <g key={l}>
      <ellipse cx={l * ex} cy={ey} rx={rx} ry={Math.max(1.2, ry)} fill={quem === "chefao" ? "#ff3b3b" : "#fff"} stroke={TINTA} strokeWidth={3} />
      {ry > 3 && quem !== "chefao" ? (
        <g>
          <circle cx={l * ex + olhar[0] * 4} cy={ey + olhar[1] * 4 + (sono ? 3 : 0)} r={Math.min(pup, ry - 1)} fill={TINTA} />
          <circle cx={l * ex + olhar[0] * 4 - 2.5} cy={ey + olhar[1] * 4 - 3} r={2.2} fill="#fff" />
        </g>
      ) : null}
      {ry > 3 && quem === "chefao" ? <circle cx={l * ex + olhar[0] * 3} cy={ey} r={3.5} fill="#ffe7a8" /> : null}
      {expr === "sono" ? <path d={`M${l * ex - 11} ${ey + 9} Q${l * ex} ${ey + 15} ${l * ex + 11} ${ey + 9}`} stroke="#8a6c9a" strokeWidth={3} fill="none" /> : null}
    </g>
  ));
};

const boca = (expr: Expr, abre: number, quem: Quem) => {
  const y = quem === "chefao" ? 30 : 27;
  const base = expr === "surpresa" ? 0.75 : expr === "chorando" ? 0.45 : expr === "feliz" || expr === "apaixonado" ? 0.22 : 0;
  const a = Math.min(1, Math.max(abre, base));
  const w = quem === "chefao" ? 26 : 15;
  if (a < 0.08) {
    const d =
      expr === "brava" || expr === "chorando"
        ? `M${-w * 0.8} ${y + 4} Q0 ${y - 6} ${w * 0.8} ${y + 4}`
        : expr === "sono"
          ? `M${-w * 0.7} ${y} Q${-w * 0.35} ${y - 3} 0 ${y} Q${w * 0.35} ${y + 3} ${w * 0.7} ${y}`
          : expr === "desconfiada" || expr === "concentrada"
            ? `M${-w * 0.6} ${y + 1} L${w * 0.7} ${y - 2}`
            : `M${-w * 0.8} ${y - 2} Q0 ${y + 8} ${w * 0.8} ${y - 2}`;
    return <path d={d} stroke={TINTA} strokeWidth={5} fill="none" strokeLinecap="round" />;
  }
  const h = 4 + a * (quem === "chefao" ? 26 : 20);
  const ww = w * (1.05 - a * 0.2);
  const sorriso = expr === "feliz" || expr === "apaixonado";
  const d = sorriso ? `M${-ww} ${y - 3} L${ww} ${y - 3} Q${ww} ${y - 3 + h * 1.2} 0 ${y - 3 + h * 1.2} Q${-ww} ${y - 3 + h * 1.2} ${-ww} ${y - 3} Z` : undefined;
  return (
    <g>
      {d ? <path d={d} fill="#5b1a2a" stroke={TINTA} strokeWidth={3.5} strokeLinejoin="round" /> : <ellipse cx={0} cy={y + h / 2 - 2} rx={ww} ry={h / 2 + 1} fill="#5b1a2a" stroke={TINTA} strokeWidth={3.5} />}
      {sorriso ? <rect x={-ww * 0.8} y={y - 2} width={ww * 1.6} height={Math.min(5, h * 0.35)} rx={2} fill="#fff" /> : null}
      {h > 9 ? <ellipse cx={0} cy={y + h * (sorriso ? 0.95 : 0.78) - 3} rx={ww * 0.55} ry={Math.min(5, h * 0.22)} fill="#ff7b8a" /> : null}
      {quem === "chefao" ? (
        <g fill="#f3ead2" stroke={TINTA} strokeWidth={2}>
          <path d={`M${-ww * 0.6} ${y - 3} l5 10 l5 -10 Z`} />
          <path d={`M${ww * 0.6 - 10} ${y - 3} l5 10 l5 -10 Z`} />
        </g>
      ) : null}
    </g>
  );
};

export const Cabeca: React.FC<CabecaProps> = ({ quem, cx, cy, s, expr = "normal", abre = 0, piscar = 0, olhar = [0, 0], oculos = 0, cor, cabelo, pijama, inclina = 0 }) => {
  const k = s / 100;
  const pele = quem === "avatar" ? (cor ?? PELE.avatar) : PELE[quem];
  return (
    <g transform={`translate(${cx} ${cy}) rotate(${inclina}) scale(${k})`}>
      {/* atrás da cabeça */}
      {quem === "vo" ? (
        <g fill="#d6cfe8" stroke={TINTA} strokeWidth={3}>
          <circle cx={0} cy={-58} r={21} />
          <path d="M-14 -66 Q0 -76 14 -66" fill="none" stroke="#b4abcc" strokeWidth={3} />
          <rect x={-52} y={-44} width={104} height={86} rx={36} />
          <rect x={10} y={-82} width={4} height={22} rx={2} fill="#ff6b9a" stroke="none" transform="rotate(30 12 -70)" />
        </g>
      ) : null}
      {quem === "chefao" ? (
        <g fill="#efe6cf" stroke={TINTA} strokeWidth={3.5} strokeLinejoin="round">
          <path d="M-46 -30 L-66 -78 L-28 -46 Z" />
          <path d="M46 -30 L66 -78 L28 -46 Z" />
        </g>
      ) : null}
      {/* orelhas */}
      {quem !== "chefao" ? (
        <g fill={pele} stroke={TINTA} strokeWidth={3}>
          <ellipse cx={-45} cy={6} rx={8} ry={11} />
          <ellipse cx={45} cy={6} rx={8} ry={11} />
        </g>
      ) : null}
      {quem === "vo" ? (
        <g fill="#fffaf0" stroke={TINTA} strokeWidth={2}>
          <circle cx={-46} cy={19} r={5} />
          <circle cx={46} cy={19} r={5} />
        </g>
      ) : null}
      {/* rosto */}
      <rect x={quem === "chefao" ? -50 : -44} y={-46} width={quem === "chefao" ? 100 : 88} height={quem === "chefao" ? 96 : 90} rx={quem === "chefao" ? 18 : 30} fill={pele} stroke={TINTA} strokeWidth={3.5} />
      {quem === "chefao" ? (
        <g stroke="#4f4a72" strokeWidth={3} fill="none" strokeLinecap="round">
          <path d="M-36 -40 l10 14 l-6 10" />
          <path d="M30 32 l8 -10 l10 4" />
          <path d="M-46 22 l12 4" />
          <rect x={-50} y={-30} width={100} height={14} rx={4} fill="#625c86" stroke="none" />
        </g>
      ) : null}
      {/* cabelo da frente */}
      {quem === "vo" ? <path d="M-45 -10 Q-48 -44 -16 -48 Q0 -40 10 -49 Q44 -46 45 -10 Q38 -28 22 -30 Q10 -24 0 -32 Q-12 -24 -24 -30 Q-38 -28 -45 -10 Z" fill="#e3dcf2" stroke={TINTA} strokeWidth={3} strokeLinejoin="round" /> : null}
      {quem === "neto" && !pijama ? (
        <g stroke={TINTA} strokeWidth={3} strokeLinejoin="round">
          <path d="M-46 -14 Q-46 -54 0 -54 Q46 -54 46 -14 Z" fill="#ff7a2f" />
          <path d="M-8 -16 L56 -16 Q62 -8 54 -4 L-6 -6 Z" fill="#ff9a55" />
          <circle cx={0} cy={-52} r={5} fill="#ffb27c" />
          <path d="M-46 -14 L-44 -2 Q-40 -10 -34 -12" fill="#3a2418" />
        </g>
      ) : null}
      {quem === "neto" && pijama ? <path d="M-46 -12 Q-50 -50 -10 -52 L-4 -62 L4 -50 L14 -60 L18 -48 Q46 -46 46 -12 Q36 -30 22 -28 Q12 -36 0 -28 Q-14 -36 -30 -26 Q-40 -26 -46 -12 Z" fill="#3a2418" stroke={TINTA} strokeWidth={3} strokeLinejoin="round" /> : null}
      {quem === "avatar" ? <path d="M-45 -12 Q-45 -50 0 -50 Q45 -50 45 -12 Q30 -26 0 -24 Q-30 -26 -45 -12 Z" fill={cabelo ?? "#4a3a8a"} stroke={TINTA} strokeWidth={3} /> : null}
      {/* bochechas e sardas */}
      {quem !== "chefao" ? (
        <g fill="#ff8fa3" opacity={expr === "apaixonado" || expr === "feliz" ? 0.75 : 0.5}>
          <ellipse cx={-27} cy={16} rx={8} ry={5} />
          <ellipse cx={27} cy={16} rx={8} ry={5} />
        </g>
      ) : expr === "apaixonado" || expr === "feliz" ? (
        <g fill="#ff8fb8" opacity={0.7}>
          <ellipse cx={-30} cy={16} rx={10} ry={6} />
          <ellipse cx={30} cy={16} rx={10} ry={6} />
        </g>
      ) : null}
      {quem === "neto" ? (
        <g fill="#8a5a3a">
          {[-30, -24, -27, 24, 30, 27].map((x, i) => (
            <circle key={i} cx={x} cy={8 + (i % 3) * 3} r={1.6} />
          ))}
        </g>
      ) : null}
      {sobrancelhas(expr, quem)}
      {olhos(expr, piscar, olhar, quem)}
      {/* rugas da vó */}
      {quem === "vo" ? (
        <g stroke="#c9957a" strokeWidth={2} fill="none" strokeLinecap="round">
          <path d="M-35 -4 l-5 -3 M-35 1 l-6 1" />
          <path d="M35 -4 l5 -3 M35 1 l6 1" />
        </g>
      ) : null}
      {/* nariz */}
      <ellipse cx={0} cy={quem === "vo" ? 12 + oculos * 2 : 12} rx={quem === "chefao" ? 9 : 6} ry={quem === "chefao" ? 6 : 5} fill={quem === "chefao" ? "#5f5a85" : "#e3a07c"} stroke={TINTA} strokeWidth={2} />
      {boca(expr, abre, quem)}
      {/* óculos da vó (abaixa até a ponta do nariz para "olhar por cima") */}
      {quem === "vo" ? (
        <g transform={`translate(0 ${oculos * 13})`}>
          <path d="M-5 -2 Q0 -6 5 -2" stroke="#8a3fb0" strokeWidth={4} fill="none" />
          {[-1, 1].map((l) => (
            <g key={l}>
              <circle cx={l * 19} cy={-2} r={16.5} fill="#cfeeff" fillOpacity={0.28} stroke="#8a3fb0" strokeWidth={4.5} />
              <path d={`M${l * 19 - 9} ${-10} l6 -3`} stroke="#fff" strokeWidth={3} strokeLinecap="round" opacity={0.8} />
              <path d={`M${l * 35} -4 L${l * 44} -8`} stroke="#8a3fb0" strokeWidth={4} />
            </g>
          ))}
        </g>
      ) : null}
      {expr === "chorando" ? (
        <g fill="#7fd3ff" stroke={TINTA} strokeWidth={2}>
          <path d="M-22 10 q-5 14 0 18 q5 -4 0 -18 Z" />
          <path d="M22 10 q-5 14 0 18 q5 -4 0 -18 Z" />
        </g>
      ) : null}
    </g>
  );
};

// Controle de videogame (invertido = de cabeça pra baixo, como a vó segura no dia 1)
export const Controle: React.FC<{ x: number; y: number; w: number; rot?: number; invertido?: boolean; brilho?: number }> = ({ x, y, w, rot = 0, invertido, brilho = 0 }) => {
  const k = w / 100;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot + (invertido ? 180 : 0)}) scale(${k})`}>
      {brilho > 0 ? <ellipse cx={0} cy={0} rx={70} ry={45} fill="#fff6a8" opacity={0.5 * brilho} /> : null}
      <path d="M-46 -14 Q-50 -26 -32 -26 L32 -26 Q50 -26 46 -14 L52 18 Q54 34 38 32 Q30 30 24 16 L-24 16 Q-30 30 -38 32 Q-54 34 -52 18 Z" fill="#3b3f58" stroke={TINTA} strokeWidth={3.5} strokeLinejoin="round" />
      <g fill="#20223a">
        <rect x={-36} y={-12} width={8} height={22} rx={2} />
        <rect x={-43} y={-5} width={22} height={8} rx={2} />
      </g>
      <circle cx={26} cy={-10} r={5} fill="#ff4d6d" />
      <circle cx={36} cy={-1} r={5} fill="#3ddc97" />
      <circle cx={16} cy={-1} r={5} fill="#4dabff" />
      <circle cx={26} cy={8} r={5} fill="#ffd23f" />
      <rect x={-8} y={-8} width={16} height={5} rx={2.5} fill="#8b90b5" />
    </g>
  );
};

// Corpo inteiro de brinquedo para os planos abertos (pés em x,y; altura h). Cabeça grande, proporção de boneco.
export const Corpo: React.FC<{
  quem: Quem;
  x: number;
  y: number;
  h: number;
  expr?: Expr;
  abre?: number;
  piscar?: number;
  olhar?: [number, number];
  oculos?: number;
  sentada?: boolean;
  controle?: "normal" | "invertido" | "nenhum";
  bracos?: number; // 0 = segurando na frente, 1 = braços para cima (comemora)
  cor?: string;
  cabelo?: string;
  roupa?: string;
  pijama?: boolean;
  flip?: boolean;
  pula?: number; // px para cima
  inclina?: number;
}> = ({ quem, x, y, h, expr, abre, piscar, olhar, oculos, sentada, controle = "nenhum", bracos = 0, cor, cabelo, roupa, pijama, flip, pula = 0, inclina = 0 }) => {
  const k = h / 100;
  const r = roupa ?? (quem === "vo" ? "#e8668c" : quem === "neto" ? (pijama ? "#6b5bd6" : "#3d7cf0") : quem === "chefao" ? "#5f5a85" : "#5bc0be");
  const calca = quem === "vo" ? "#7d6aa8" : quem === "neto" ? (pijama ? "#6b5bd6" : "#2f3a68") : quem === "chefao" ? "#4b4670" : "#3a4a7a";
  const larg = quem === "chefao" ? 1.5 : 1;
  const bY = -38;
  const ang = -20 - bracos * 140;
  const mao = (l: number) => {
    const a = (ang * Math.PI) / 180;
    return [l * 15 * larg + l * Math.sin(-a) * 6 + (bracos ? l * 10 : -l * 6), bY - 4 + Math.cos(a) * 16 * (bracos ? -1.4 : 1) + (bracos ? -6 : 6)];
  };
  return (
    <g transform={`translate(${x} ${y - pula}) scale(${(flip ? -1 : 1) * k} ${k}) rotate(${inclina})`}>
      <ellipse cx={0} cy={pula / k} rx={26 * larg} ry={5} fill="#000" opacity={0.18} />
      {/* pernas */}
      {sentada ? (
        <g fill={calca} stroke={TINTA} strokeWidth={3}>
          <rect x={-16 * larg} y={-16} width={34 * larg} height={13} rx={5} />
          <rect x={10 * larg} y={-14} width={11} height={14} rx={4} />
          <rect x={-12 * larg} y={-14} width={11} height={14} rx={4} />
        </g>
      ) : (
        <g fill={calca} stroke={TINTA} strokeWidth={3}>
          <rect x={-14 * larg} y={-24} width={12 * larg} height={24} rx={4} />
          <rect x={2 * larg} y={-24} width={12 * larg} height={24} rx={4} />
        </g>
      )}
      {/* tronco */}
      <rect x={-18 * larg} y={-46} width={36 * larg} height={sentada ? 32 : 26} rx={9} fill={r} stroke={TINTA} strokeWidth={3} />
      {quem === "vo" ? (
        <g fill="#fff3c4" stroke={TINTA} strokeWidth={1.5}>
          <circle cx={0} cy={-38} r={2} />
          <circle cx={0} cy={-30} r={2} />
          <path d="M-9 -46 L0 -40 L9 -46" fill="none" stroke="#fff3c4" strokeWidth={3} />
        </g>
      ) : null}
      {quem === "neto" && pijama ? (
        <g fill="#ffe27a">
          <circle cx={-8} cy={-38} r={2} />
          <circle cx={7} cy={-30} r={2} />
        </g>
      ) : null}
      {/* braços */}
      {[-1, 1].map((l) => {
        const [mx, my] = mao(l);
        return (
          <g key={l}>
            <path d={`M${l * 15 * larg} ${bY - 4} L${mx} ${my}`} stroke={r} strokeWidth={10} strokeLinecap="round" />
            <path d={`M${l * 15 * larg} ${bY - 4} L${mx} ${my}`} stroke={TINTA} strokeWidth={13} strokeLinecap="round" opacity={0} />
            <circle cx={mx} cy={my} r={5.5} fill={quem === "avatar" ? (cor ?? PELE.avatar) : PELE[quem]} stroke={TINTA} strokeWidth={2.5} />
          </g>
        );
      })}
      {controle !== "nenhum" && bracos < 0.5 ? <Controle x={0} y={bY + 8} w={34} invertido={controle === "invertido"} /> : null}
      <Cabeca quem={quem} cx={0} cy={-46 - 30} s={60} expr={expr} abre={abre} piscar={piscar} olhar={olhar} oculos={oculos} cor={cor} cabelo={cabelo} pijama={pijama} inclina={inclina} />
    </g>
  );
};

// Gato laranja escondido (só a cabeça e o rabo saem do novelo)
export const Gato: React.FC<{ x: number; y: number; s: number; olho?: number }> = ({ x, y, s, olho = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s / 100})`}>
    <path d="M30 20 Q70 10 62 -30 Q60 -40 54 -34 Q58 0 26 8 Z" fill="#ff9d3b" stroke={TINTA} strokeWidth={3.5} />
    <path d="M-34 -6 L-28 -46 L-8 -26 L8 -26 L28 -46 L34 -6 Q34 26 0 26 Q-34 26 -34 -6 Z" fill="#ff9d3b" stroke={TINTA} strokeWidth={3.5} strokeLinejoin="round" />
    <path d="M-24 -36 L-20 -24 M24 -36 L20 -24" stroke="#ffd0a0" strokeWidth={4} />
    <ellipse cx={-12} cy={-4} rx={5} ry={7 * olho + 0.5} fill={TINTA} />
    <ellipse cx={12} cy={-4} rx={5} ry={7 * olho + 0.5} fill={TINTA} />
    <path d="M-4 8 L4 8 L0 12 Z" fill="#ff6b8a" />
    <path d="M-30 8 l-16 -3 M-30 13 l-16 3 M30 8 l16 -3 M30 13 l16 3" stroke={TINTA} strokeWidth={2} />
  </g>
);
