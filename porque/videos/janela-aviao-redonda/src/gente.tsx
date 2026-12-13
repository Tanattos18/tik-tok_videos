import React from "react";

// Gente do formato "Por que?" (13/12/2026): bonecos 2D de cabeça grande, rosto expressivo, contorno escuro.
// Originais do Akylla Studio (nada copiado de outro canal). Pés em (x, y), altura h.

export type Expr = "normal" | "feliz" | "surpreso" | "assustado" | "pensando" | "bravo" | "rindo";
export type Tipo = "passageiro" | "passageira" | "engenheiro" | "piloto" | "comissaria" | "reporter";

const TINTA = "#1e1b2e";
type Estilo = { pele: string; cabelo: string; roupa: string; roupa2: string };
export const ESTILOS: Record<Tipo, Estilo> = {
  passageiro: { pele: "#f2c9a0", cabelo: "#3b2a20", roupa: "#3f7fbf", roupa2: "#2c5d8f" },
  passageira: { pele: "#c98a5e", cabelo: "#241712", roupa: "#e8735c", roupa2: "#b9543f" },
  engenheiro: { pele: "#f5d2b0", cabelo: "#d8d4cc", roupa: "#f4f1e8", roupa2: "#8a8f99" },
  piloto: { pele: "#e8b58c", cabelo: "#2a1d14", roupa: "#1f2b45", roupa2: "#d9a441" },
  comissaria: { pele: "#f2c9a0", cabelo: "#7a3b1e", roupa: "#2f6f73", roupa2: "#d9a441" },
  reporter: { pele: "#a86e46", cabelo: "#141010", roupa: "#7d5a3c", roupa2: "#5a3f28" },
};

type Braco = [number, number]; // [ombro, cotovelo] em graus; 0 = para baixo, positivo = para fora/cima

export const Pessoa: React.FC<{
  tipo: Tipo; x: number; y: number; h: number; expr?: Expr; t: number; fase?: number;
  olhar?: number; bracoE?: Braco; bracoD?: Braco; flip?: boolean; pula?: number; treme?: number; fala?: number;
}> = ({ tipo, x, y, h, expr = "normal", t, fase = 0, olhar = 0, bracoE = [10, 8], bracoD = [10, 8], flip, pula = 0, treme = 0, fala = 0 }) => {
  const u = h / 100;
  const st = ESTILOS[tipo];
  const resp = Math.sin(t * 2.1 + fase) * 0.8 * u;
  const incl = Math.sin(t * 0.8 + fase * 2) * 2.5 + (treme ? Math.sin(t * 60) * treme * 3 : 0);
  // piscada a cada ~3 s, defasada por personagem
  const ciclo = (t + fase * 1.7) % 3.2;
  const piscar = ciclo < 0.12 ? 1 - Math.abs(ciclo - 0.06) / 0.06 : 0;
  const cabY = -66 * u;
  const R = 30 * u;
  const ombroY = -38 * u;
  const braco = (lado: 1 | -1, [o, c]: Braco) => {
    const sx = lado * 13 * u;
    const a1 = (o * Math.PI) / 180;
    const a2 = ((o + c) * Math.PI) / 180;
    const l = 11 * u;
    const ex = sx + lado * Math.sin(a1) * l;
    const ey = ombroY + Math.cos(a1) * l;
    const hx = ex + lado * Math.sin(a2) * l;
    const hy = ey + Math.cos(a2) * l;
    return `M${sx} ${ombroY} L${ex} ${ey} L${hx} ${hy}`;
  };
  const mao = (lado: 1 | -1, [o, c]: Braco) => {
    const sx = lado * 13 * u;
    const a1 = (o * Math.PI) / 180, a2 = ((o + c) * Math.PI) / 180, l = 11 * u;
    return [sx + lado * (Math.sin(a1) + Math.sin(a2)) * l, ombroY + (Math.cos(a1) + Math.cos(a2)) * l];
  };
  const ol = olhar * 4 * u;
  const olhoAbre = expr === "surpreso" || expr === "assustado" ? 1.35 : expr === "rindo" ? 0.15 : 1;
  const oh = Math.max(0.5 * u, 6.5 * u * olhoAbre * (1 - piscar));
  const pupila = expr === "assustado" ? 1.6 * u : 2.6 * u;
  const bocaY = cabY + 15 * u;
  const abre = Math.max(fala, expr === "surpreso" || expr === "assustado" ? 0.8 : expr === "rindo" ? 0.7 : 0);
  const sobrancelha = (lado: 1 | -1) => {
    const bx = lado * 11 * u + ol * 0.5, by = cabY - 9 * u - (expr === "surpreso" || expr === "assustado" ? 3 * u : 0);
    const inc = expr === "bravo" ? -lado * 4 * u : expr === "pensando" ? lado * 2 * u : expr === "assustado" ? lado * 2.5 * u : 0;
    return `M${bx - 4.5 * u} ${by - inc} L${bx + 4.5 * u} ${by + inc}`;
  };
  return (
    <g transform={`translate(${x} ${y - pula * 18 * u}) scale(${flip ? -1 : 1} 1)`}>
      <ellipse cx={0} cy={pula * 18 * u} rx={20 * u} ry={3 * u} fill="#000" opacity={0.15} />
      {/* pernas */}
      {[-1, 1].map((l) => (
        <g key={l}>
          <path d={`M${l * 6 * u} ${-16 * u} L${l * 6.5 * u} ${-2 * u}`} stroke={TINTA} strokeWidth={9 * u} strokeLinecap="round" />
          <path d={`M${l * 6 * u} ${-16 * u} L${l * 6.5 * u} ${-2 * u}`} stroke={st.roupa2} strokeWidth={6.5 * u} strokeLinecap="round" />
          <ellipse cx={l * 8 * u} cy={-1 * u} rx={5.5 * u} ry={3 * u} fill={TINTA} />
        </g>
      ))}
      <g transform={`translate(0 ${resp})`}>
        {/* corpo */}
        <path d={`M${-15 * u} ${-14 * u} Q${-16 * u} ${-40 * u} 0 ${-42 * u} Q${16 * u} ${-40 * u} ${15 * u} ${-14 * u} Z`} fill={st.roupa} stroke={TINTA} strokeWidth={2.2 * u} strokeLinejoin="round" />
        {tipo === "engenheiro" ? <path d={`M0 ${-41 * u} L${-3 * u} ${-30 * u} M0 ${-41 * u} L${3 * u} ${-30 * u}`} stroke={st.roupa2} strokeWidth={1.4 * u} /> : null}
        {tipo === "engenheiro" ? <rect x={5 * u} y={-34 * u} width={5 * u} height={7 * u} rx={u} fill="#e9eef5" stroke={TINTA} strokeWidth={u} /> : null}
        {tipo === "piloto" || tipo === "reporter" || tipo === "passageiro" ? <path d={`M0 ${-41 * u} L${-2 * u} ${-36 * u} L0 ${-24 * u} L${2 * u} ${-36 * u} Z`} fill={tipo === "piloto" ? st.roupa2 : "#c8453b"} /> : null}
        {tipo === "comissaria" ? <path d={`M${-6 * u} ${-41 * u} L0 ${-36 * u} L${6 * u} ${-41 * u}`} stroke={st.roupa2} strokeWidth={2.5 * u} fill="none" /> : null}
        {/* braços */}
        {([[-1, bracoE], [1, bracoD]] as [1 | -1, Braco][]).map(([l, b]) => {
          const [hx, hy] = mao(l, b);
          return (
            <g key={l}>
              <path d={braco(l, b)} stroke={TINTA} strokeWidth={8.5 * u} fill="none" strokeLinecap="round" strokeLinejoin="round" />
              <path d={braco(l, b)} stroke={st.roupa} strokeWidth={6 * u} fill="none" strokeLinecap="round" strokeLinejoin="round" />
              <circle cx={hx} cy={hy} r={3.6 * u} fill={st.pele} stroke={TINTA} strokeWidth={1.6 * u} />
            </g>
          );
        })}
        <g transform={`rotate(${incl} 0 ${-40 * u})`}>
          {/* cabelo de trás */}
          {tipo === "passageira" || tipo === "comissaria" ? <circle cx={0} cy={cabY + 2 * u} r={R * 1.08} fill={st.cabelo} stroke={TINTA} strokeWidth={2.2 * u} /> : null}
          {tipo === "passageira" ? <circle cx={0} cy={cabY - R * 1.05} r={10 * u} fill={st.cabelo} stroke={TINTA} strokeWidth={2.2 * u} /> : null}
          {/* rosto */}
          <circle cx={0} cy={cabY} r={R} fill={st.pele} stroke={TINTA} strokeWidth={2.4 * u} />
          <ellipse cx={-R * 0.98} cy={cabY + 2 * u} rx={4 * u} ry={6 * u} fill={st.pele} stroke={TINTA} strokeWidth={2 * u} />
          <ellipse cx={R * 0.98} cy={cabY + 2 * u} rx={4 * u} ry={6 * u} fill={st.pele} stroke={TINTA} strokeWidth={2 * u} />
          {/* cabelo da frente / chapéu */}
          {tipo === "passageiro" ? <path d={`M${-R} ${cabY - 4 * u} Q${-R} ${cabY - R * 1.15} ${2 * u} ${cabY - R * 1.05} Q${R * 1.05} ${cabY - R} ${R} ${cabY - 6 * u} Q${10 * u} ${cabY - 20 * u} ${-4 * u} ${cabY - 16 * u} Q${-16 * u} ${cabY - 14 * u} ${-R} ${cabY - 4 * u} Z`} fill={st.cabelo} stroke={TINTA} strokeWidth={2 * u} /> : null}
          {tipo === "passageira" || tipo === "comissaria" ? <path d={`M${-R} ${cabY - 2 * u} Q${-R * 0.9} ${cabY - R * 1.1} ${4 * u} ${cabY - R} Q${R} ${cabY - R * 0.9} ${R} ${cabY} Q${R * 0.4} ${cabY - 22 * u} ${-6 * u} ${cabY - 18 * u} Q${-18 * u} ${cabY - 14 * u} ${-R} ${cabY - 2 * u} Z`} fill={st.cabelo} stroke={TINTA} strokeWidth={2 * u} /> : null}
          {tipo === "engenheiro" ? (
            <g>
              <path d={`M${-R * 0.95} ${cabY - 2 * u} Q${-R} ${cabY - 16 * u} ${-18 * u} ${cabY - 20 * u}`} stroke={st.cabelo} strokeWidth={6 * u} fill="none" strokeLinecap="round" />
              <path d={`M${R * 0.95} ${cabY - 2 * u} Q${R} ${cabY - 16 * u} ${18 * u} ${cabY - 20 * u}`} stroke={st.cabelo} strokeWidth={6 * u} fill="none" strokeLinecap="round" />
              <path d={`M${-12 * u} ${cabY + 22 * u} Q0 ${cabY + 30 * u} ${12 * u} ${cabY + 22 * u} Q${6 * u} ${cabY + 19 * u} 0 ${cabY + 21 * u} Q${-6 * u} ${cabY + 19 * u} ${-12 * u} ${cabY + 22 * u} Z`} fill={st.cabelo} stroke={TINTA} strokeWidth={1.4 * u} />
            </g>
          ) : null}
          {tipo === "piloto" ? (
            <g>
              <path d={`M${-R * 1.05} ${cabY - 10 * u} Q0 ${cabY - R * 1.6} ${R * 1.05} ${cabY - 10 * u} Z`} fill={st.roupa} stroke={TINTA} strokeWidth={2 * u} />
              <rect x={-R * 1.1} y={cabY - 12 * u} width={R * 2.2} height={5 * u} rx={2 * u} fill={TINTA} />
              <circle cx={0} cy={cabY - 20 * u} r={3.5 * u} fill={st.roupa2} />
            </g>
          ) : null}
          {tipo === "reporter" ? (
            <g>
              <ellipse cx={0} cy={cabY - 16 * u} rx={R * 1.3} ry={5 * u} fill="#4a3826" stroke={TINTA} strokeWidth={2 * u} />
              <path d={`M${-R * 0.8} ${cabY - 17 * u} Q${-R * 0.7} ${cabY - R * 1.45} 0 ${cabY - R * 1.45} Q${R * 0.7} ${cabY - R * 1.45} ${R * 0.8} ${cabY - 17 * u} Z`} fill="#4a3826" stroke={TINTA} strokeWidth={2 * u} />
              <rect x={-R * 0.8} y={cabY - 22 * u} width={R * 1.6} height={4 * u} fill="#c8453b" />
            </g>
          ) : null}
          {tipo === "comissaria" ? <rect x={-12 * u} y={cabY - R - 4 * u} width={24 * u} height={7 * u} rx={3 * u} fill={st.roupa} stroke={TINTA} strokeWidth={1.6 * u} /> : null}
          {/* olhos */}
          {[-1, 1].map((l) => (
            <g key={l}>
              {expr === "rindo" || (expr === "feliz" && piscar < 0.5) ? (
                <path d={`M${l * 10 * u - 5 * u + ol} ${cabY + 1 * u} Q${l * 10 * u + ol} ${cabY - 5 * u} ${l * 10 * u + 5 * u + ol} ${cabY + 1 * u}`} stroke={TINTA} strokeWidth={2.4 * u} fill="none" strokeLinecap="round" />
              ) : (
                <g>
                  <ellipse cx={l * 10 * u} cy={cabY} rx={5.5 * u} ry={oh} fill="#fff" stroke={TINTA} strokeWidth={1.8 * u} />
                  {oh > 2 * u ? <circle cx={l * 10 * u + ol} cy={cabY + 0.5 * u} r={pupila} fill={TINTA} /> : null}
                  {oh > 2 * u ? <circle cx={l * 10 * u + ol + 1 * u} cy={cabY - 1 * u} r={0.9 * u} fill="#fff" /> : null}
                </g>
              )}
              <path d={sobrancelha(l as 1 | -1)} stroke={tipo === "engenheiro" ? "#9a958c" : TINTA} strokeWidth={2.4 * u} strokeLinecap="round" />
              <ellipse cx={l * 17 * u} cy={cabY + 9 * u} rx={4 * u} ry={2.2 * u} fill="#ff8a7a" opacity={0.45} />
            </g>
          ))}
          {tipo === "engenheiro" ? (
            <g fill="none" stroke={TINTA} strokeWidth={1.6 * u}>
              <circle cx={-10 * u} cy={cabY} r={7.5 * u} />
              <circle cx={10 * u} cy={cabY} r={7.5 * u} />
              <path d={`M${-2.5 * u} ${cabY} L${2.5 * u} ${cabY}`} />
            </g>
          ) : null}
          {/* nariz e boca */}
          <path d={`M${-1.5 * u} ${cabY + 7 * u} Q0 ${cabY + 9 * u} ${1.5 * u} ${cabY + 7 * u}`} stroke={TINTA} strokeWidth={1.5 * u} fill="none" strokeLinecap="round" />
          {abre > 0.05 ? (
            <ellipse cx={0} cy={bocaY} rx={(expr === "rindo" ? 7 : 4) * u} ry={(1.5 + abre * 4.5) * u} fill="#7a2a2a" stroke={TINTA} strokeWidth={1.6 * u} />
          ) : expr === "feliz" ? (
            <path d={`M${-6 * u} ${bocaY - 1 * u} Q0 ${bocaY + 5 * u} ${6 * u} ${bocaY - 1 * u}`} stroke={TINTA} strokeWidth={2 * u} fill="#fff" strokeLinecap="round" />
          ) : expr === "bravo" || expr === "pensando" ? (
            <path d={`M${-4 * u} ${bocaY + 1 * u} Q0 ${bocaY - 1.5 * u} ${4 * u} ${bocaY + 1 * u}`} stroke={TINTA} strokeWidth={2 * u} fill="none" strokeLinecap="round" />
          ) : (
            <path d={`M${-4 * u} ${bocaY} Q0 ${bocaY + 2.5 * u} ${4 * u} ${bocaY}`} stroke={TINTA} strokeWidth={2 * u} fill="none" strokeLinecap="round" />
          )}
        </g>
      </g>
    </g>
  );
};
