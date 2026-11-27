import { AbsoluteFill, Composition, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { janela, liso } from "../../../../akylla/base/mat";
import { INTER, SPACE } from "../../../../akylla/base/tela";
import { volumeTrilha } from "../../../../akylla/base/ritmo";
import transcript from "../public/transcript.json";

// Quantos países cabem dentro da Amazônia? Mapa estilizado em SVG (áreas proporcionais), países genéricos caindo um a um, Teo reagindo.
type Palavra = { text: string; start: number; end: number };
const PALAVRAS = transcript as Palavra[];
export const DURACAO = Math.ceil((PALAVRAS[PALAVRAS.length - 1].end + 1.4) * 30) / 30;
const tp = (txt: string, n = 0) => PALAVRAS.filter((p) => p.text.toLowerCase().replace(/[^\p{L}]/gu, "") === txt.toLowerCase())[n]?.start ?? 0;

// ---------- Mapa ----------
const W = 450, H = 320;
const amazonia = (() => {
  const pts: [number, number][] = [];
  const R = 130;
  for (let i = 0; i < 180; i++) {
    const a = (i / 180) * Math.PI * 2;
    const c = Math.cos(a), s = Math.sin(a);
    // retângulo arredondado com ondulação suave (borda de floresta)
    const px = Math.sign(c) * Math.min(Math.abs(c) * 1.8, 1) * (W - R);
    const py = Math.sign(s) * Math.min(Math.abs(s) * 1.8, 1) * (H - R);
    const nx = Math.cos(a) * 0.0, ny = 0;
    const ang = Math.atan2(py, px);
    const ox = px + Math.cos(a) * R + nx, oy = py + Math.sin(a) * R + ny;
    const w = 1 + 0.018 * Math.sin(a * 7 + 1) + 0.012 * Math.sin(a * 13 + 2) + 0.0 * ang;
    pts.push([ox * w, oy * w]);
  }
  return pts;
})();
const caminho = (p: [number, number][]) => "M" + p.map((q) => q[0].toFixed(1) + "," + q[1].toFixed(1)).join("L") + "Z";
const area = (p: [number, number][]) => Math.abs(p.reduce((s, q, i) => { const r = p[(i + 1) % p.length]; return s + q[0] * r[1] - r[0] * q[1]; }, 0)) / 2;
const A_PX = area(amazonia); // = 6,0 milhões de km²
const lado = (mkm: number) => Math.sqrt((A_PX * mkm) / 6.0);
type Pais = { id: string; nome: string; km: string; mkm: number; x: number; y: number; cor: string; nasce: number };
const PAISES: Pais[] = [
  { id: "pt", nome: "PORTUGAL", km: "92 MIL KM²", mkm: 0.092, x: 110, y: 85, cor: "#e0453a", nasce: tp("portugal") - 0.15 },
  { id: "uk", nome: "REINO UNIDO", km: "244 MIL KM²", mkm: 0.244, x: -90, y: 100, cor: "#3b6bff", nasce: tp("reino") - 0.1 },
  { id: "it", nome: "ITÁLIA", km: "301 MIL KM²", mkm: 0.301, x: -290, y: 95, cor: "#2fae6a", nasce: tp("itália") - 0.1 },
  { id: "de", nome: "ALEMANHA", km: "358 MIL KM²", mkm: 0.358, x: 180, y: -150, cor: "#f2b705", nasce: tp("alemanha") - 0.1 },
  { id: "es", nome: "ESPANHA", km: "506 MIL KM²", mkm: 0.506, x: -60, y: -160, cor: "#ff8a3d", nasce: tp("espanha") - 0.1 },
  { id: "fr", nome: "FRANÇA", km: "551 MIL KM²", mkm: 0.551, x: -290, y: -150, cor: "#8b3dff", nasce: tp("frança") - 0.1 },
];
const UE = { nasce: tp("união") - 0.1, w: 735, h: 523 };
const queda = (t: number, n: number) => { // 0 = fora (no alto), 1 = pousado, com mola
  const u = (t - n) / 0.55;
  if (u <= 0) return { y: -1500, op: 0 };
  if (u >= 1) return { y: 0, op: 1 };
  const e = 1 - Math.pow(1 - u, 3);
  return { y: -1500 * (1 - e) + (u > 0.8 ? -12 * Math.sin((u - 0.8) * 5 * Math.PI) : 0), op: 1 };
};
const matos = Array.from({ length: 260 }, (_, i) => {
  const a = Math.sin(i * 12.9898) * 43758.5453, b = Math.sin(i * 78.233) * 12345.678;
  return { x: (a - Math.floor(a) - 0.5) * 2 * W, y: (b - Math.floor(b) - 0.5) * 2 * H, r: 14 + ((i * 7) % 13), c: ["#1f7a3f", "#2a9650", "#186a35", "#35a85e"][i % 4] };
});
// Brasil (silhueta genérica, 1000x1000); a Amazônia brasileira = ~49% (IBGE)
const BR: [number, number][] = [[380, 60], [520, 40], [600, 100], [700, 130], [790, 230], [900, 300], [880, 420], [780, 520], [740, 640], [650, 720], [600, 860], [500, 960], [430, 900], [400, 800], [330, 700], [250, 640], [230, 520], [120, 450], [80, 330], [180, 250], [260, 190], [330, 130]];

// ---------- Planos (cortes) ----------
type Plano = { t: number; k: "F" | "M" | "B"; emo?: "pensa" | "surpreso" | "feliz"; x?: number; y?: number; s?: number };
const S = [0.2, 2.91, 5.83, 8.57, 11.57, 13.14, 15.82, 19.45, 21.17, 24.06, 26.54, 30.84, 33.16, 35.92, 39.28, 43.47, 46.12];
const PL: Plano[] = [
  { t: 0, k: "F", emo: "pensa" }, { t: 1.55, k: "M" },
  { t: S[1], k: "F", emo: "pensa" }, { t: 4.3, k: "M", s: 1 },
  { t: S[2], k: "M", x: 0, y: -60, s: 1.3 }, { t: 7.1, k: "M", x: 110, y: 85, s: 2.4 },
  { t: S[3], k: "M" }, { t: 10.0, k: "F", emo: "surpreso" },
  { t: S[4], k: "M", x: -90, y: 100, s: 1.5 }, { t: 12.4, k: "M" },
  { t: S[5], k: "M" }, { t: 14.5, k: "M", x: -100, y: 0, s: 1.5 },
  { t: S[6], k: "F", emo: "surpreso" }, { t: 17.7, k: "M" },
  { t: S[7], k: "M", x: -290, y: -150, s: 1.6 }, { t: 20.4, k: "M" },
  { t: S[8], k: "M" }, { t: 22.7, k: "F", emo: "feliz" },
  { t: S[9], k: "M" }, { t: 25.3, k: "M", x: 0, y: 0, s: 1.45 },
  { t: S[10], k: "M" }, { t: 28.5, k: "M", x: 0, y: 0, s: 1.2 },
  { t: S[11], k: "M" }, { t: 32.0, k: "M", x: 330, y: 220, s: 2.0 },
  { t: S[12], k: "M" }, { t: 34.5, k: "F", emo: "surpreso" },
  { t: S[13], k: "B" }, { t: 37.7, k: "B", s: 1.25 },
  { t: S[14], k: "M" }, { t: 41.3, k: "F", emo: "feliz" },
  { t: S[15], k: "M", x: 0, y: 0, s: 1.1 }, { t: 44.9, k: "F", emo: "feliz" },
  { t: S[16], k: "M", x: 0, y: 0, s: 1.15 }, { t: 47.7, k: "F", emo: "pensa" },
];
const CORTES = PL.map((p) => p.t);
const planoEm = (t: number) => { let i = 0; while (i + 1 < PL.length && PL[i + 1].t <= t) i++; return PL[i]; };

// ---------- Teo ----------
const falando = (t: number) => PALAVRAS.some((p) => t >= p.start && t <= p.end);
const Teo: React.FC<{ t: number; emo: string }> = ({ t, emo }) => {
  const piscar = (t % 3.1) > 3.0 ? 0.1 : 1;
  const boca = falando(t) ? 0.35 + 0.65 * Math.abs(Math.sin(t * 17)) : 0.1;
  const surpreso = emo === "surpreso", feliz = emo === "feliz";
  const olho = surpreso ? 1.25 : 1;
  const bob = Math.sin(t * 2.2) * 6;
  return (
    <svg width="900" height="900" viewBox="-300 -300 600 600" style={{ transform: `translateY(${bob}px) rotate(${Math.sin(t * 1.3) * 2.2}deg)` }}>
      <defs>
        <radialGradient id="pele" cx="40%" cy="35%"><stop offset="0" stopColor="#ffd9a8" /><stop offset="1" stopColor="#e9a96c" /></radialGradient>
      </defs>
      <ellipse cx="0" cy="285" rx="190" ry="26" fill="rgba(0,0,0,.28)" />
      <rect x="-140" y="190" width="280" height="110" rx="50" fill="#3b6bff" />
      <rect x="-26" y="170" width="52" height="46" fill="#e9a96c" />
      <circle cx="0" cy="-20" r="215" fill="url(#pele)" stroke="#0b0d12" strokeWidth="10" />
      <ellipse cx="-208" cy="-10" rx="26" ry="40" fill="#e9a96c" stroke="#0b0d12" strokeWidth="8" />
      <ellipse cx="208" cy="-10" rx="26" ry="40" fill="#e9a96c" stroke="#0b0d12" strokeWidth="8" />
      <path d="M-215 -50 Q-215 -240 0 -240 Q215 -240 215 -50 Q120 -150 0 -140 Q-120 -150 -215 -50Z" fill="#8b3dff" stroke="#0b0d12" strokeWidth="10" strokeLinejoin="round" />
      <path d="M-230 -70 L230 -70 Q250 -60 230 -40 L-230 -40 Q-250 -60 -230 -70Z" fill="#6a2bd0" stroke="#0b0d12" strokeWidth="8" />
      <g transform={`translate(0,-5) scale(1,${piscar})`}>
        <ellipse cx="-78" cy="0" rx={34 * olho} ry={42 * olho} fill="#fff" stroke="#0b0d12" strokeWidth="7" />
        <ellipse cx="78" cy="0" rx={34 * olho} ry={42 * olho} fill="#fff" stroke="#0b0d12" strokeWidth="7" />
        <circle cx={-78 + Math.sin(t * 0.9) * 8} cy="4" r={surpreso ? 11 : 17} fill="#0b0d12" />
        <circle cx={78 + Math.sin(t * 0.9) * 8} cy="4" r={surpreso ? 11 : 17} fill="#0b0d12" />
      </g>
      <path d={surpreso ? "M-120 -75 Q-78 -118 -36 -75 M36 -75 Q78 -118 120 -75" : feliz ? "M-118 -62 Q-78 -90 -38 -66 M38 -66 Q78 -90 118 -62" : "M-120 -66 Q-78 -92 -36 -76 M40 -86 Q80 -66 120 -50"} stroke="#0b0d12" strokeWidth="13" fill="none" strokeLinecap="round" />
      <ellipse cx="-125" cy="85" rx="30" ry="18" fill="#ff8aa0" opacity=".55" /><ellipse cx="125" cy="85" rx="30" ry="18" fill="#ff8aa0" opacity=".55" />
      {feliz && !falando(t) ? <path d="M-70 95 Q0 165 70 95Z" fill="#7a1f2b" stroke="#0b0d12" strokeWidth="8" strokeLinejoin="round" /> :
        <ellipse cx="0" cy="118" rx={surpreso ? 44 : 38 + boca * 14} ry={(surpreso ? 40 : 10) + boca * 42} fill="#7a1f2b" stroke="#0b0d12" strokeWidth="8" />}
    </svg>
  );
};

// ---------- Cenas ----------
const contorno = "0 0 3px #0b0d12, 0 0 3px #0b0d12, 0 5px 0 #0b0d12, 0 8px 20px rgba(0,0,0,.6)";
const borda = { WebkitTextStroke: "9px #0b0d12", paintOrder: "stroke fill" } as React.CSSProperties;
const FundoVerde: React.FC<{ face?: boolean }> = ({ face }) => (
  <AbsoluteFill style={{ background: face ? "radial-gradient(ellipse at 50% 38%, #1f8a4c 0%, #0f4a2a 55%, #07200f 100%)" : "radial-gradient(ellipse at 50% 45%, #14381f 0%, #08180d 70%)" }}>
    {!face && <svg width="1080" height="1920" style={{ position: "absolute", opacity: 0.16 }}>{Array.from({ length: 28 }, (_, i) => <line key={"a" + i} x1={i * 40} y1="0" x2={i * 40} y2="1920" stroke="#6fe09a" strokeWidth="1" />)}{Array.from({ length: 48 }, (_, i) => <line key={"b" + i} x1="0" y1={i * 40} x2="1080" y2={i * 40} stroke="#6fe09a" strokeWidth="1" />)}</svg>}
  </AbsoluteFill>
);
const Mapa: React.FC<{ t: number; cam: { x: number; y: number; s: number } }> = ({ t, cam }) => {
  const euOn = t >= UE.nasce;
  const euQ = queda(t, UE.nasce);
  const paisesOn = t < UE.nasce + 0.2; // a UE substitui os seis países
  const sobra = liso(t, S[12], S[12] + 0.5) * (1 - liso(t, S[13] - 0.3, S[13]));
  return (
    <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: "absolute" }}>
      <g transform={`translate(540,700) scale(${cam.s * 1.07}) translate(${-cam.x},${-cam.y})`}>
        <defs><clipPath id="amz"><path d={caminho(amazonia)} /></clipPath>
          <linearGradient id="vg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#2b9c55" /><stop offset="1" stopColor="#0f5a2c" /></linearGradient></defs>
        <path d={caminho(amazonia)} fill="rgba(0,0,0,.4)" transform="translate(0,22)" />
        <path d={caminho(amazonia)} fill="url(#vg)" stroke="#9cf0b8" strokeWidth="6" />
        <g clipPath="url(#amz)" opacity=".7">{matos.map((m, i) => <circle key={i} cx={m.x} cy={m.y} r={m.r} fill={m.c} />)}</g>
        <path d={caminho(amazonia)} fill="none" stroke="#c9ffd9" strokeWidth="3" opacity=".6" />
        <text x="0" y={H + 52} textAnchor="middle" fontFamily={SPACE} fontWeight={700} fontSize="46" fill="#c9ffd9" stroke="#0b0d12" strokeWidth="9" paintOrder="stroke fill">AMAZÔNIA · ~6 MILHÕES KM²</text>
        {paisesOn && PAISES.map((p) => {
          const q = queda(t, p.nasce);
          if (q.op === 0) return null;
          const l = lado(p.mkm);
          return (
            <g key={p.id} transform={`translate(${p.x},${p.y + q.y})`}>
              <rect x={-l / 2 + 8} y={-l / 2 + 12} width={l} height={l} rx={l * 0.12} fill="rgba(0,0,0,.35)" />
              <rect x={-l / 2} y={-l / 2} width={l} height={l} rx={l * 0.12} fill={p.cor} stroke="#fff" strokeWidth="5" />
              <rect x={-l / 2 + 8} y={-l / 2 + 8} width={l - 16} height={l * 0.32} rx={l * 0.08} fill="rgba(255,255,255,.18)" />
              <text x="0" y={p.id === "pt" ? -2 : -6} textAnchor="middle" fontFamily={SPACE} fontWeight={700} fontSize={p.id === "pt" ? 15 : p.id === "uk" ? 21 : 25} fill="#fff" stroke="#0b0d12" strokeWidth="5" paintOrder="stroke fill">{p.nome}</text>
              <text x="0" y={p.id === "pt" ? 16 : 24} textAnchor="middle" fontFamily={INTER} fontWeight={700} fontSize={p.id === "pt" ? 13 : 19} fill="#fff" stroke="#0b0d12" strokeWidth="4" paintOrder="stroke fill">{p.km}</text>
            </g>
          );
        })}
        {euOn && euQ.op > 0 && (
          <g transform={`translate(0,${euQ.y})`}>
            <rect x={-UE.w / 2 + 10} y={-UE.h / 2 + 16} width={UE.w} height={UE.h} rx="28" fill="rgba(0,0,0,.35)" />
            <rect x={-UE.w / 2} y={-UE.h / 2} width={UE.w} height={UE.h} rx="28" fill="#1d3f9e" stroke="#ffd23f" strokeWidth="7" />
            {Array.from({ length: 27 }, (_, i) => { const c = i % 6, r = Math.floor(i / 6); const cw = (UE.w - 40) / 6, ch = (UE.h - 40) / 5;
              return <rect key={i} x={-UE.w / 2 + 20 + c * cw + 5} y={-UE.h / 2 + 20 + r * ch + 5} width={cw - 10} height={ch - 10} rx="12" fill={["#3b6bff", "#4f84ff", "#2f5ad8", "#6a8bff"][(c + r) % 4]} stroke="rgba(255,255,255,.55)" strokeWidth="3" />; })}
            <rect x="-250" y="-44" width="500" height="96" rx="22" fill="rgba(11,13,18,.82)" />
            <text x="0" y="-4" textAnchor="middle" fontFamily={SPACE} fontWeight={700} fontSize="40" fill="#ffd23f">UNIÃO EUROPEIA</text>
            <text x="0" y="38" textAnchor="middle" fontFamily={INTER} fontWeight={700} fontSize="30" fill="#fff">27 PAÍSES · 4,1 MILHÕES KM²</text>
          </g>
        )}
        {sobra > 0 && (
          <g opacity={sobra}>
            <path d={caminho(amazonia) + `M${-UE.w / 2},${-UE.h / 2}h${UE.w}v${UE.h}h${-UE.w}Z`} fill="#ffd23f" fillOpacity=".5" fillRule="evenodd" stroke="#ffd23f" strokeWidth="6" strokeDasharray="22 12" />
          </g>
        )}
      </g>
    </svg>
  );
};
const Brasil: React.FC<{ t: number; s: number }> = ({ t, s }) => {
  const f = liso(t, S[13] + 0.2, S[13] + 1.2);
  const d = "M" + BR.map((p) => p.join(",")).join("L") + "Z";
  return (
    <svg width="1080" height="1920" style={{ position: "absolute" }}>
      <g transform={`translate(540,700) scale(${0.85 * s}) translate(-500,-500)`}>
        <defs><clipPath id="br"><path d={d} /></clipPath></defs>
        <path d={d} fill="rgba(0,0,0,.4)" transform="translate(0,24)" />
        <path d={d} fill="#d8cf8a" stroke="#fff" strokeWidth="8" strokeLinejoin="round" />
        <rect x="0" y="0" width={720 * f} height="470" clipPath="url(#br)" fill="#1f9a4c" />
        <path d={d} fill="none" stroke="#fff" strokeWidth="8" strokeLinejoin="round" />
        <text x="400" y="330" textAnchor="middle" fontFamily={SPACE} fontWeight={700} fontSize="64" fill="#fff" stroke="#0b0d12" strokeWidth="10" paintOrder="stroke fill" opacity={f}>AMAZÔNIA</text>
        <text x="520" y="800" textAnchor="middle" fontFamily={SPACE} fontWeight={700} fontSize="64" fill="#fff" stroke="#0b0d12" strokeWidth="10" paintOrder="stroke fill">BRASIL</text>
      </g>
    </svg>
  );
};

type Chip = [number, number, string, string?, number?];
const CHIPS: Chip[] = [
  [S[1] + 0.3, 4.3, "CHUTE DO TEO: 3 PAÍSES", "#ffd23f", 60],
  [7.3, S[3] - 0.1, "PORTUGAL: 92 MIL KM²", "#e0453a"],
  [S[3] + 0.3, 9.9, "1,5% DA AMAZÔNIA", "#12d6ff"],
  [10.1, S[4] - 0.1, "CABEM 65 PORTUGAIS", "#ffd23f"],
  [S[4] + 0.3, S[5] - 0.1, "REINO UNIDO: 244 MIL KM²", "#3b6bff", 54],
  [S[6] + 0.3, 17.6, "AINDA NEM CHEGOU NA METADE", "#ff6a5a", 54],
  [17.8, S[7] - 0.1, "6 PAÍSES: 2 MILHÕES KM²", "#12d6ff", 56],
  [S[7] + 0.4, S[8] - 0.1, "FRANÇA: 551 MIL KM²", "#8b3dff"],
  [S[11] + 0.2, S[12] - 0.1, "A UE INTEIRA CABE", "#3fdc66"],
  [S[12] + 0.2, S[13] - 0.1, "SOBRAM ~1,9 MILHÃO KM²", "#ffd23f", 56],
  [S[13] + 1.0, S[14] - 0.1, "QUASE METADE DO BRASIL", "#3fdc66", 56],
  [S[15] + 0.3, S[16] - 0.15, "COMENTA: FLORESTA", "#ffd23f", 80],
];
const Chips: React.FC<{ t: number }> = ({ t }) => {
  const c = CHIPS.find(([a, b]) => t >= a && t < b);
  if (!c) return null;
  const [a, b, txt, cor = "#12d6ff", tam = 64] = c;
  const op = janela(t, a, a + 0.15, b - 0.15, b);
  const s = 0.85 + 0.15 * liso(t, a, a + 0.2) + 0.06 * Math.exp(-(t - a) * 6);
  return (
    <div style={{ position: "absolute", top: 200, left: 40, right: 40, display: "flex", justifyContent: "center", opacity: op, transform: `scale(${s})` }}>
      <div style={{ fontFamily: SPACE, fontWeight: 700, fontSize: tam, color: cor, background: "rgba(11,13,18,.82)", borderRadius: 26, padding: "8px 34px", textAlign: "center", lineHeight: 1.12, whiteSpace: "pre-line" }}>{txt}</div>
    </div>
  );
};
const milhar = (n: number, d = 0) => n.toFixed(d).replace(".", ",").replace(/\B(?=(\d{3})+(?!\d))/g, ".");
type Num = { a: number; b: number; ate: number; fim: number; dec?: number; pre?: string; suf: string; sub: string; cor?: string };
const NUMS: Num[] = [
  { a: S[8] + 0.1, b: S[9] - 0.1, ate: 23.0, fim: 2.05, dec: 2, suf: " MI", sub: "km² dos 6 países juntos", cor: "#ffd23f" },
  { a: S[10] + 0.1, b: 28.6, ate: 27.5, fim: 27, suf: "", sub: "países da União Europeia" },
  { a: 28.7, b: S[11] - 0.1, ate: 29.8, fim: 4.13, dec: 2, suf: " MI", sub: "km² ao todo", cor: "#12d6ff" },
  { a: S[14] + 0.1, b: 41.4, ate: 41.0, fim: 6, dec: 0, suf: " MI", sub: "km² de floresta no total", cor: "#3fdc66" },
];
const Numeros: React.FC<{ t: number }> = ({ t }) => {
  const n = NUMS.find((x) => t >= x.a && t < x.b);
  if (!n) return null;
  const v = n.fim * liso(t, n.a, n.ate);
  const op = janela(t, n.a, n.a + 0.2, n.b - 0.2, n.b);
  return (
    <div style={{ position: "absolute", top: 200, left: 0, right: 0, textAlign: "center", opacity: op }}>
      <div style={{ fontFamily: SPACE, fontWeight: 700, fontSize: 170, lineHeight: 1, color: n.cor ?? "#fff", textShadow: contorno, ...borda, WebkitTextStroke: "10px #0b0d12" }}>{milhar(v, n.dec ?? 0)}{n.suf}</div>
      <div style={{ fontFamily: INTER, fontWeight: 700, fontSize: 52, color: "#fff", textShadow: contorno, ...borda, WebkitTextStroke: "7px #0b0d12" }}>{n.sub}</div>
    </div>
  );
};
const Gancho: React.FC<{ t: number }> = ({ t }) => {
  const op = Math.max(1 - liso(t, 1.4, 1.7), liso(t, DURACAO - 1.3, DURACAO - 1.0));
  if (op <= 0) return null;
  return (
    <div style={{ position: "absolute", top: 190, left: 40, right: 40, textAlign: "center", opacity: op }}>
      <div style={{ fontFamily: SPACE, fontWeight: 700, fontSize: 92, lineHeight: 1.0, color: "#fff", textShadow: contorno }}>QUANTOS PAÍSES</div>
      <div style={{ fontFamily: SPACE, fontWeight: 700, fontSize: 92, lineHeight: 1.05, color: "#ffd23f", textShadow: contorno }}>CABEM NA AMAZÔNIA?</div>
    </div>
  );
};
const blocos = (() => {
  const out: { de: number; ate: number; ps: Palavra[] }[] = [];
  let cur: Palavra[] = [];
  PALAVRAS.forEach((p, i) => {
    cur.push(p);
    const prox = PALAVRAS[i + 1];
    const curto = p.text.replace(/[^\p{L}\p{N}]/gu, "").length <= 3;
    if (!prox || cur.length >= 2 || (!curto && p.text.length > 8) || prox.start - p.end > 0.25 || /[,.:!?]$/.test(p.text)) { out.push({ de: cur[0].start, ate: cur[cur.length - 1].end, ps: cur }); cur = []; }
  });
  return out;
})();
const Legenda: React.FC<{ t: number }> = ({ t }) => {
  const b = blocos.find((x, i) => t >= x.de - 0.05 && t < (blocos[i + 1]?.de ?? x.ate + 0.4));
  if (!b) return null;
  const pop = 1 + 0.12 * Math.exp(-(t - b.de) * 12);
  return (
    <div style={{ position: "absolute", top: 1130, left: 40, right: 40, display: "flex", justifyContent: "center", flexWrap: "wrap", columnGap: 26, transform: `scale(${pop})` }}>
      {b.ps.map((p, i) => (
        <span key={i} style={{ fontFamily: SPACE, fontWeight: 700, fontSize: 104, color: t >= p.start ? "#ffd23f" : "#ffffff", textShadow: contorno, ...borda, textTransform: "uppercase" }}>{p.text.replace(/[,.:!?]$/, "")}</span>
      ))}
    </div>
  );
};

const Video: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const pl = planoEm(t);
  const dt = t - pl.t;
  const base = { x: pl.x ?? 0, y: pl.y ?? 0, s: pl.s ?? 1 };
  const cam = { x: base.x, y: base.y, s: base.s * (1 + 0.012 * dt) }; // só aproximação lenta
  return (
    <AbsoluteFill style={{ background: "#07200f" }}>
      <FundoVerde face={pl.k === "F"} />
      {pl.k === "M" && <Mapa t={t} cam={cam} />}
      {pl.k === "B" && <Brasil t={t} s={base.s * (1 + 0.012 * dt)} />}
      {pl.k === "F" && <div style={{ position: "absolute", top: 300, left: 90, transform: `scale(${1 + 0.015 * dt})` }}><Teo t={t} emo={pl.emo ?? "pensa"} /></div>}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 58%, rgba(0,0,0,.4) 100%)" }} />
      <Gancho t={t} />
      <Chips t={t} />
      <Numeros t={t} />
      <Legenda t={t} />
      {/* Narração: Antônio do Edge (+8%); trilha: curiosidade-1 (biblioteca do canal); efeitos: sons/efeitos.py */}
      <Audio src={staticFile("narracao.wav")} />
      <Audio src={staticFile("trilha.mp3")} volume={(f) => volumeTrilha(f / fps, PALAVRAS, 0.3, 0.5) * liso(f / fps, 0, 0.6) * (1 - liso(f / fps, DURACAO - 1.2, DURACAO))} />
      <Audio src={staticFile("sons.wav")} volume={0.5} />
    </AbsoluteFill>
  );
};
export const RemotionRoot: React.FC = () => <Composition id="Video" component={Video} durationInFrames={Math.round(DURACAO * 30)} fps={30} width={1080} height={1920} />;
export { CORTES, S };
