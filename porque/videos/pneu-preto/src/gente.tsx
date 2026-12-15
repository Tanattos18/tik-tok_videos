import React, { useId } from "react";

// Gente do formato "Por que?" v2 (13/12/2026): bonecos 2D de cabeça grande com acabamento de ilustração
// (luz e sombra em degradê, olhos com brilho, mãos com polegar, suor, boca sincronizada com a fala).
// Originais do Akylla Studio (nada copiado de outro canal). Pés em (x, y), altura h.

export type Expr = "normal" | "feliz" | "surpreso" | "assustado" | "pensando" | "bravo" | "rindo" | "determinado" | "preocupado";
export type Tipo = "passageiro" | "passageira" | "engenheiro" | "hall" | "piloto" | "comissaria" | "reporter" | "senhora" | "bohlin" | "motorista" | "crianca" | "binney";

const TINTA = "#241d33";
type Estilo = { pele: string; cabelo: string; roupa: string; roupa2: string; olho: string };
export const ESTILOS: Record<Tipo, Estilo> = {
  passageiro: { pele: "#f0c49a", cabelo: "#3b2a20", roupa: "#3f7fbf", roupa2: "#2c4f7a", olho: "#5a3a22" },
  passageira: { pele: "#c98a5e", cabelo: "#241712", roupa: "#e8735c", roupa2: "#7a3b2e", olho: "#3b2414" },
  engenheiro: { pele: "#f5d2b0", cabelo: "#d8d4cc", roupa: "#f4f1e8", roupa2: "#5f6670", olho: "#4a6a8a" },
  hall: { pele: "#f3cba6", cabelo: "#4a3626", roupa: "#5d6470", roupa2: "#3a3f48", olho: "#3f5f7f" },
  piloto: { pele: "#e8b58c", cabelo: "#2a1d14", roupa: "#1f2b45", roupa2: "#d9a441", olho: "#3b2a1a" },
  comissaria: { pele: "#f2c9a0", cabelo: "#7a3b1e", roupa: "#2f6f73", roupa2: "#d9a441", olho: "#4a6a3a" },
  reporter: { pele: "#a86e46", cabelo: "#141010", roupa: "#7d5a3c", roupa2: "#4a3424", olho: "#2a1a10" },
  senhora: { pele: "#f5d0b5", cabelo: "#cfc9c2", roupa: "#8e6fb0", roupa2: "#5a4378", olho: "#4a5a7a" },
  bohlin: { pele: "#f3cba6", cabelo: "#d2a94e", roupa: "#2f5f9a", roupa2: "#1f3a5f", olho: "#3f6f9f" },
  motorista: { pele: "#d9a074", cabelo: "#1f1814", roupa: "#6b8f4e", roupa2: "#3f5a2e", olho: "#3b2a1a" },
  binney: { pele: "#f1c7a0", cabelo: "#4a3a2c", roupa: "#7a5a3c", roupa2: "#3f3022", olho: "#3b4a5f" },
  crianca: { pele: "#f0c49a", cabelo: "#8a4a22", roupa: "#ffd23f", roupa2: "#c8453b", olho: "#3b2a1a" },
};

const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
/** mistura a cor c com branco (k>0) ou preto (k<0) */
export const tom = (c: string, k: number) => {
  const [r, g, b] = hex(c);
  const f = (v: number) => Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k));
  return `#${[f(r), f(g), f(b)].map((v) => v.toString(16).padStart(2, "0")).join("")}`;
};

type Braco = [number, number]; // [ombro, cotovelo] em graus; 0 = para baixo, positivo = para fora/cima

export const Pessoa: React.FC<{
  tipo: Tipo; x: number; y: number; h: number; expr?: Expr; t: number; fase?: number;
  olhar?: number; bracoE?: Braco; bracoD?: Braco; flip?: boolean; pula?: number; treme?: number; fala?: number; suor?: boolean;
  segura?: React.ReactNode; // desenho na mão direita (coordenadas da mão, em unidades de h/100)
}> = ({ tipo, x, y, h, expr = "normal", t, fase = 0, olhar = 0, bracoE = [10, 8], bracoD = [10, 8], flip, pula = 0, treme = 0, fala = 0, suor, segura }) => {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const u = h / 100;
  const st = ESTILOS[tipo];
  const kind: Tipo = tipo === "bohlin" || tipo === "binney" ? "hall" : tipo === "motorista" ? "passageiro" : tipo === "crianca" ? "passageira" : tipo;
  const resp = Math.sin(t * 2.1 + fase) * 0.8 * u;
  const incl = Math.sin(t * 0.8 + fase * 2) * 2.5 + (treme ? Math.sin(t * 60) * treme * 2.5 : 0) + fala * Math.sin(t * 9) * 1.5;
  const ciclo = (t + fase * 1.7) % 3.4;
  const piscar = ciclo < 0.12 ? 1 - Math.abs(ciclo - 0.06) / 0.06 : 0;
  const cabY = -66 * u;
  const R = 30 * u;
  const ombroY = -38 * u;
  const pts = (lado: 1 | -1, [o, c]: Braco) => {
    const sx = lado * 13 * u, a1 = (o * Math.PI) / 180, a2 = ((o + c) * Math.PI) / 180, l = 11 * u;
    const ex = sx + lado * Math.sin(a1) * l, ey = ombroY + Math.cos(a1) * l;
    return { sx, ex, ey, hx: ex + lado * Math.sin(a2) * l, hy: ey + Math.cos(a2) * l, a2 };
  };
  const ol = olhar * 3.5 * u;
  const arregala = expr === "surpreso" || expr === "assustado";
  const olhoAbre = arregala ? 1.3 : expr === "rindo" ? 0.15 : expr === "determinado" ? 0.75 : 1;
  const oh = Math.max(0.5 * u, 7 * u * olhoAbre * (1 - piscar));
  const bocaY = cabY + 15 * u;
  const abre = Math.max(fala, arregala ? 0.75 : expr === "rindo" ? 0.7 : 0);
  const sobrancelha = (lado: 1 | -1) => {
    const bx = lado * 11 * u + ol * 0.4, by = cabY - 10.5 * u - (arregala ? 3 * u : 0);
    const inc = expr === "bravo" || expr === "determinado" ? -lado * 3.5 * u : expr === "pensando" ? lado * 2 * u : expr === "assustado" || expr === "preocupado" ? lado * 3 * u : 0;
    return `M${bx - 5 * u} ${by - inc} Q${bx} ${by - 1.6 * u - (expr === "preocupado" ? -u : 0)} ${bx + 5 * u} ${by + inc}`;
  };
  const roupa = `url(#r${id})`;
  return (
    <g transform={`translate(${x} ${y - pula * 18 * u}) scale(${flip ? -1 : 1} 1)`}>
      <defs>
        <radialGradient id={`p${id}`} cx="0.36" cy="0.3" r="0.8">
          <stop offset="0" stopColor={tom(st.pele, 0.28)} />
          <stop offset="0.55" stopColor={st.pele} />
          <stop offset="1" stopColor={tom(st.pele, -0.28)} />
        </radialGradient>
        <linearGradient id={`r${id}`} x1="0.2" y1="0" x2="0.8" y2="1">
          <stop offset="0" stopColor={tom(st.roupa, 0.18)} />
          <stop offset="1" stopColor={tom(st.roupa, -0.3)} />
        </linearGradient>
        <linearGradient id={`c${id}`} x1="0.3" y1="0" x2="0.7" y2="1">
          <stop offset="0" stopColor={tom(st.cabelo, 0.25)} />
          <stop offset="1" stopColor={tom(st.cabelo, -0.25)} />
        </linearGradient>
      </defs>
      <ellipse cx={0} cy={pula * 18 * u} rx={21 * u} ry={3.2 * u} fill="#000" opacity={0.22} />
      {/* pernas e sapatos */}
      {[-1, 1].map((l) => (
        <g key={l}>
          <path d={`M${l * 6 * u} ${-16 * u} L${l * 6.5 * u} ${-2 * u}`} stroke={TINTA} strokeWidth={9.5 * u} strokeLinecap="round" />
          <path d={`M${l * 6 * u} ${-16 * u} L${l * 6.5 * u} ${-2 * u}`} stroke={st.roupa2} strokeWidth={7 * u} strokeLinecap="round" />
          <ellipse cx={l * 8.5 * u} cy={-1.2 * u} rx={6 * u} ry={3.2 * u} fill={TINTA} />
          <ellipse cx={l * 7.5 * u} cy={-2.4 * u} rx={2.5 * u} ry={1 * u} fill="#fff" opacity={0.25} />
        </g>
      ))}
      <g transform={`translate(0 ${resp})`}>
        {/* corpo */}
        <path d={`M${-15.5 * u} ${-14 * u} Q${-17 * u} ${-40 * u} 0 ${-42 * u} Q${17 * u} ${-40 * u} ${15.5 * u} ${-14 * u} Z`} fill={roupa} stroke={TINTA} strokeWidth={2.4 * u} strokeLinejoin="round" />
        <path d={`M${-8 * u} ${-40 * u} Q0 ${-34 * u} ${8 * u} ${-40 * u}`} stroke={tom(st.roupa, -0.35)} strokeWidth={2 * u} fill="none" opacity={0.6} />
        {kind === "engenheiro" ? <rect x={5 * u} y={-34 * u} width={5 * u} height={7 * u} rx={u} fill="#e9eef5" stroke={TINTA} strokeWidth={u} /> : null}
        {kind === "hall" ? (
          <g>
            <path d={`M${-5 * u} ${-41 * u} L0 ${-30 * u} L${5 * u} ${-41 * u} Z`} fill="#f4f1e8" />
            <path d={`M0 ${-40 * u} L${-2 * u} ${-36 * u} L0 ${-24 * u} L${2 * u} ${-36 * u} Z`} fill="#8a2f2f" />
            <path d={`M${-5 * u} ${-41 * u} L${-1 * u} ${-24 * u} M${5 * u} ${-41 * u} L${1 * u} ${-24 * u}`} stroke={TINTA} strokeWidth={1.3 * u} />
            <rect x={-12 * u} y={-33 * u} width={5 * u} height={1.6 * u} fill="#f4f1e8" />
          </g>
        ) : null}
        {kind === "piloto" || kind === "reporter" || kind === "passageiro" ? <path d={`M0 ${-41 * u} L${-2 * u} ${-36 * u} L0 ${-24 * u} L${2 * u} ${-36 * u} Z`} fill={kind === "piloto" ? st.roupa2 : "#c8453b"} /> : null}
        {kind === "comissaria" ? <path d={`M${-6 * u} ${-41 * u} L0 ${-36 * u} L${6 * u} ${-41 * u}`} stroke={st.roupa2} strokeWidth={2.5 * u} fill="none" /> : null}
        {kind === "senhora" ? [0, 1, 2].map((i) => <circle key={i} cx={(i - 1) * 4 * u} cy={-39 * u + Math.abs(i - 1) * u} r={1.4 * u} fill="#f4f1e8" />) : null}
        {/* braços e mãos com polegar */}
        {([[-1, bracoE], [1, bracoD]] as [1 | -1, Braco][]).map(([l, b]) => {
          const p = pts(l, b);
          const d = `M${p.sx} ${ombroY} L${p.ex} ${p.ey} L${p.hx} ${p.hy}`;
          const pol = p.a2 + Math.PI / 2;
          return (
            <g key={l}>
              <path d={d} stroke={TINTA} strokeWidth={9 * u} fill="none" strokeLinecap="round" strokeLinejoin="round" />
              <path d={d} stroke={tom(st.roupa, -0.1)} strokeWidth={6.5 * u} fill="none" strokeLinecap="round" strokeLinejoin="round" />
              <circle cx={p.hx + l * Math.sin(pol) * 3 * u} cy={p.hy + Math.cos(pol) * 3 * u} r={1.9 * u} fill={st.pele} stroke={TINTA} strokeWidth={1.4 * u} />
              <circle cx={p.hx} cy={p.hy} r={4.2 * u} fill={`url(#p${id})`} stroke={TINTA} strokeWidth={1.6 * u} />
              {l === 1 && segura ? <g transform={`translate(${p.hx} ${p.hy}) scale(${u})`}>{segura}</g> : null}
            </g>
          );
        })}
        <g transform={`rotate(${incl} 0 ${-40 * u})`}>
          {/* sombra da cabeça no corpo */}
          <ellipse cx={0} cy={-39 * u} rx={14 * u} ry={3.5 * u} fill="#000" opacity={0.18} />
          {/* cabelo de trás */}
          {kind === "passageira" || kind === "comissaria" ? <path d={`M${-R * 1.1} ${cabY + R * 0.25} A${R * 1.1} ${R * 1.1} 0 0 1 ${R * 1.1} ${cabY + R * 0.25} Z`} fill={`url(#c${id})`} stroke={TINTA} strokeWidth={2.2 * u} strokeLinejoin="round" /> : null}
          {kind === "passageira" ? <circle cx={0} cy={cabY - R * 1.05} r={10 * u} fill={`url(#c${id})`} stroke={TINTA} strokeWidth={2.4 * u} /> : null}
          {kind === "senhora" ? <circle cx={0} cy={cabY - R * 0.95} r={12 * u} fill={`url(#c${id})`} stroke={TINTA} strokeWidth={2.4 * u} /> : null}
          {/* rosto com luz e sombra */}
          <ellipse cx={-R * 0.98} cy={cabY + 2 * u} rx={4.2 * u} ry={6.2 * u} fill={tom(st.pele, -0.12)} stroke={TINTA} strokeWidth={2 * u} />
          <ellipse cx={R * 0.98} cy={cabY + 2 * u} rx={4.2 * u} ry={6.2 * u} fill={tom(st.pele, -0.12)} stroke={TINTA} strokeWidth={2 * u} />
          <circle cx={0} cy={cabY} r={R} fill={`url(#p${id})`} stroke={TINTA} strokeWidth={2.1 * u} />
          <ellipse cx={-R * 0.42} cy={cabY - R * 0.5} rx={R * 0.28} ry={R * 0.16} fill="#fff" opacity={0.18} transform={`rotate(-25 ${-R * 0.42} ${cabY - R * 0.5})`} />
          {/* cabelo da frente / chapéu */}
          {kind === "passageiro" ? <path d={`M${-R} ${cabY - 4 * u} Q${-R} ${cabY - R * 1.15} ${2 * u} ${cabY - R * 1.05} Q${R * 1.05} ${cabY - R} ${R} ${cabY - 6 * u} Q${10 * u} ${cabY - 20 * u} ${-4 * u} ${cabY - 16 * u} Q${-16 * u} ${cabY - 14 * u} ${-R} ${cabY - 4 * u} Z`} fill={`url(#c${id})`} stroke={TINTA} strokeWidth={2 * u} /> : null}
          {kind === "hall" ? <path d={`M${-R * 1.02} ${cabY - 2 * u} Q${-R * 1.05} ${cabY - R * 1.12} ${-4 * u} ${cabY - R * 1.08} Q${R * 1.1} ${cabY - R * 1.05} ${R * 1.02} ${cabY - 4 * u} Q${R * 0.8} ${cabY - 18 * u} ${8 * u} ${cabY - 21 * u} L${-6 * u} ${cabY - 22 * u} Q${-18 * u} ${cabY - 18 * u} ${-R * 1.02} ${cabY - 2 * u} Z`} fill={`url(#c${id})`} stroke={TINTA} strokeWidth={2 * u} /> : null}
          {kind === "passageira" || kind === "comissaria" ? <path d={`M${-R} ${cabY - 2 * u} Q${-R * 0.9} ${cabY - R * 1.1} ${4 * u} ${cabY - R} Q${R} ${cabY - R * 0.9} ${R} ${cabY} Q${R * 0.4} ${cabY - 22 * u} ${-6 * u} ${cabY - 18 * u} Q${-18 * u} ${cabY - 14 * u} ${-R} ${cabY - 2 * u} Z`} fill={`url(#c${id})`} stroke={TINTA} strokeWidth={2 * u} /> : null}
          {kind === "senhora" ? <path d={`M${-R} ${cabY} Q${-R} ${cabY - R * 1.05} 0 ${cabY - R * 1.02} Q${R} ${cabY - R * 1.05} ${R} ${cabY} Q${R * 0.6} ${cabY - 16 * u} 0 ${cabY - 17 * u} Q${-R * 0.6} ${cabY - 16 * u} ${-R} ${cabY} Z`} fill={`url(#c${id})`} stroke={TINTA} strokeWidth={2 * u} /> : null}
          {kind === "engenheiro" ? (
            <g>
              <path d={`M${-R * 0.95} ${cabY - 2 * u} Q${-R} ${cabY - 16 * u} ${-18 * u} ${cabY - 20 * u}`} stroke={st.cabelo} strokeWidth={6 * u} fill="none" strokeLinecap="round" />
              <path d={`M${R * 0.95} ${cabY - 2 * u} Q${R} ${cabY - 16 * u} ${18 * u} ${cabY - 20 * u}`} stroke={st.cabelo} strokeWidth={6 * u} fill="none" strokeLinecap="round" />
            </g>
          ) : null}
          {kind === "piloto" ? (
            <g>
              <path d={`M${-R * 1.05} ${cabY - 10 * u} Q0 ${cabY - R * 1.6} ${R * 1.05} ${cabY - 10 * u} Z`} fill={roupa} stroke={TINTA} strokeWidth={2 * u} />
              <rect x={-R * 1.1} y={cabY - 12 * u} width={R * 2.2} height={5 * u} rx={2 * u} fill={TINTA} />
              <circle cx={0} cy={cabY - 20 * u} r={3.5 * u} fill={st.roupa2} />
            </g>
          ) : null}
          {kind === "reporter" ? (
            <g>
              <ellipse cx={0} cy={cabY - 16 * u} rx={R * 1.3} ry={5 * u} fill="#4a3826" stroke={TINTA} strokeWidth={2 * u} />
              <path d={`M${-R * 0.8} ${cabY - 17 * u} Q${-R * 0.7} ${cabY - R * 1.45} 0 ${cabY - R * 1.45} Q${R * 0.7} ${cabY - R * 1.45} ${R * 0.8} ${cabY - 17 * u} Z`} fill="#4a3826" stroke={TINTA} strokeWidth={2 * u} />
              <rect x={-R * 0.8} y={cabY - 22 * u} width={R * 1.6} height={4 * u} fill="#c8453b" />
            </g>
          ) : null}
          {kind === "comissaria" ? <rect x={-12 * u} y={cabY - R - 4 * u} width={24 * u} height={7 * u} rx={3 * u} fill={roupa} stroke={TINTA} strokeWidth={1.6 * u} /> : null}
          {/* olhos com íris e brilho */}
          {[-1, 1].map((l) => (
            <g key={l}>
              {expr === "rindo" || (expr === "feliz" && piscar < 0.5) ? (
                <path d={`M${l * 10 * u - 5 * u + ol} ${cabY + 1 * u} Q${l * 10 * u + ol} ${cabY - 5 * u} ${l * 10 * u + 5 * u + ol} ${cabY + 1 * u}`} stroke={TINTA} strokeWidth={2.6 * u} fill="none" strokeLinecap="round" />
              ) : (
                <g>
                  <ellipse cx={l * 10 * u} cy={cabY} rx={6 * u} ry={oh} fill="#fff" stroke={TINTA} strokeWidth={2 * u} />
                  {oh > 2 * u ? (
                    <g>
                      <circle cx={l * 10 * u + ol} cy={cabY + 0.8 * u} r={(arregala ? 2.4 : 3.6) * u} fill={st.olho} />
                      <circle cx={l * 10 * u + ol} cy={cabY + 0.8 * u} r={(arregala ? 1.3 : 2) * u} fill={TINTA} />
                      <circle cx={l * 10 * u + ol + 1.3 * u} cy={cabY - 1 * u} r={1.1 * u} fill="#fff" />
                      <circle cx={l * 10 * u + ol - 1 * u} cy={cabY + 2.2 * u} r={0.5 * u} fill="#fff" />
                    </g>
                  ) : null}
                  {piscar > 0.3 || expr === "determinado" ? <path d={`M${l * 10 * u - 6.5 * u} ${cabY - oh * 0.6} Q${l * 10 * u} ${cabY - oh - 1.5 * u} ${l * 10 * u + 6.5 * u} ${cabY - oh * 0.6}`} fill={`url(#p${id})`} stroke={TINTA} strokeWidth={1.2 * u} /> : null}
                </g>
              )}
              <path d={sobrancelha(l as 1 | -1)} stroke={kind === "engenheiro" || kind === "senhora" ? "#9a958c" : tom(st.cabelo, -0.2)} strokeWidth={2.8 * u} strokeLinecap="round" fill="none" />
              <ellipse cx={l * 17.5 * u} cy={cabY + 9 * u} rx={4.2 * u} ry={2.3 * u} fill="#ff7a6a" opacity={0.4} />
            </g>
          ))}
          {kind === "engenheiro" || kind === "hall" || kind === "senhora" ? (
            <g fill="none" stroke={TINTA} strokeWidth={1.25 * u}>
              <circle cx={-10 * u} cy={cabY + 0.5 * u} r={8.6 * u} fill="#dff1ff" fillOpacity={0.15} />
              <circle cx={10 * u} cy={cabY + 0.5 * u} r={8.6 * u} fill="#dff1ff" fillOpacity={0.15} />
              <path d={`M${-1.4 * u} ${cabY - 1 * u} Q0 ${cabY - 2.6 * u} ${1.4 * u} ${cabY - 1 * u}`} />
              <path d={`M${-15 * u} ${cabY - 4 * u} L${-12 * u} ${cabY - 6 * u} M${5 * u} ${cabY - 4 * u} L${8 * u} ${cabY - 6 * u}`} stroke="#fff" strokeOpacity={0.7} strokeWidth={1.1 * u} strokeLinecap="round" />
            </g>
          ) : null}
          {kind === "hall" ? <path d={`M${-7 * u} ${cabY + 11.5 * u} Q0 ${cabY + 9 * u} ${7 * u} ${cabY + 11.5 * u} Q0 ${cabY + 13 * u} ${-7 * u} ${cabY + 11.5 * u} Z`} fill={tom(st.cabelo, -0.1)} /> : null}
          {/* nariz e boca */}
          <path d={`M${-2 * u} ${cabY + 7 * u} Q0 ${cabY + 9.5 * u} ${2 * u} ${cabY + 7 * u}`} stroke={tom(st.pele, -0.4)} strokeWidth={1.7 * u} fill="none" strokeLinecap="round" />
          {abre > 0.05 ? (
            <g>
              <ellipse cx={0} cy={bocaY} rx={(expr === "rindo" ? 7.5 : 4.5) * u} ry={(1.6 + abre * 4.8) * u} fill="#6a2028" stroke={TINTA} strokeWidth={1.8 * u} />
              <ellipse cx={0} cy={bocaY + (1 + abre * 3) * u} rx={2.8 * u} ry={(0.6 + abre * 1.4) * u} fill="#e0707a" />
              {abre > 0.4 ? <rect x={-3.5 * u} y={bocaY - (1.4 + abre * 4.4) * u} width={7 * u} height={1.6 * u} rx={0.6 * u} fill="#fff" /> : null}
            </g>
          ) : expr === "feliz" || expr === "determinado" ? (
            <path d={`M${-6 * u} ${bocaY - 1 * u} Q0 ${bocaY + (expr === "feliz" ? 5 : 3) * u} ${6 * u} ${bocaY - 1 * u}`} stroke={TINTA} strokeWidth={2.2 * u} fill={expr === "feliz" ? "#fff" : "none"} strokeLinecap="round" />
          ) : expr === "bravo" || expr === "pensando" || expr === "preocupado" ? (
            <path d={`M${-4.5 * u} ${bocaY + 1 * u} Q0 ${bocaY - 2 * u} ${4.5 * u} ${bocaY + 1 * u}`} stroke={TINTA} strokeWidth={2.2 * u} fill="none" strokeLinecap="round" />
          ) : (
            <path d={`M${-4 * u} ${bocaY} Q0 ${bocaY + 2.5 * u} ${4 * u} ${bocaY}`} stroke={TINTA} strokeWidth={2.2 * u} fill="none" strokeLinecap="round" />
          )}
          {suor ? [0, 1].map((i) => {
            const k = ((t * 0.9 + i * 0.5) % 1);
            return <path key={i} d={`M${R * (0.7 + i * 0.15)} ${cabY - R * 0.4 + k * R * 0.8} q${-2 * u} ${4 * u} 0 ${5 * u} q${2 * u} ${-1 * u} 0 ${-5 * u} Z`} fill="#9fd7ff" stroke={TINTA} strokeWidth={1.2 * u} opacity={1 - k} />;
          }) : null}
        </g>
      </g>
    </g>
  );
};
