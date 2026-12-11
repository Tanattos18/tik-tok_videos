import { AbsoluteFill, useCurrentFrame } from "remotion";
import { loadFont } from "@remotion/google-fonts/Baloo2";
import { janela, liso } from "../mat";
import { C, CENAS, CONTAGEM, DUR, F, FA, MF, clarao, naBiblia, passagem, pf, relampago, type Palavra } from "./tempo";

const BALOO = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

// Letras de blocos, desenho próprio (5x7)
const FONTE: Record<string, string[]> = {
  L: ["#....", "#....", "#....", "#....", "#....", "#....", "#####"],
  U: ["#...#", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."],
  M: ["#...#", "##.##", "#.#.#", "#.#.#", "#...#", "#...#", "#...#"],
  I: ["#####", "..#..", "..#..", "..#..", "..#..", "..#..", "#####"],
  F: ["#####", "#....", "#....", "####.", "#....", "#....", "#...."],
  B: ["####.", "#...#", "#...#", "####.", "#...#", "#...#", "####."],
  1: ["..#..", ".##..", "..#..", "..#..", "..#..", "..#..", ".###."],
  2: [".###.", "#...#", "....#", "...#.", "..#..", ".#...", "#####"],
  3: [".###.", "#...#", "....#", "..##.", "....#", "#...#", ".###."],
  4: ["...#.", "..##.", ".#.#.", "#..#.", "#####", "...#.", "...#."],
  5: ["#####", "#....", "####.", "....#", "....#", "#...#", ".###."],
  6: [".###.", "#....", "#....", "####.", "#...#", "#...#", ".###."],
  7: ["#####", "....#", "...#.", "..#..", ".#...", ".#...", ".#..."],
  8: [".###.", "#...#", "#...#", ".###.", "#...#", "#...#", ".###."],
  9: [".###.", "#...#", "#...#", ".####", "....#", "....#", ".###."],
  0: [".###.", "#...#", "#..##", "#.#.#", "##..#", "#...#", ".###."],
};
const CORES = ["#ffd84a", "#ff8a5c", "#ff5fa2", "#46e6ff", "#7dff9a"];

const Letra = ({ c, tam, cor, atraso = 0, sai = 0, t }: { c: string; tam: number; cor: string; atraso?: number; sai?: number; t: number }) => (
  <div style={{ display: "grid", gridTemplateColumns: `repeat(5, ${tam}px)`, gridAutoRows: `${tam}px` }}>
    {FONTE[c].flatMap((l, y) => [...l].map((p, x) => {
      if (p !== "#") return <div key={`${x}${y}`} />;
      const fuga = sai ? liso(t, sai + ((x + y * 2) % 7) * 0.04, sai + ((x + y * 2) % 7) * 0.04 + 0.5) : 0;
      const b = atraso ? 1 + 0.05 * Math.sin(t * 6 + x + y) : 1;
      return <div key={`${x}${y}`} style={{ background: cor, boxShadow: `inset -${tam * 0.14}px -${tam * 0.14}px 0 rgba(0,0,0,.28), inset ${tam * 0.1}px ${tam * 0.1}px 0 rgba(255,255,255,.4), 0 0 ${tam * 0.5}px ${cor}66`, transform: `translateY(${fuga * (y - 9) * 42}px) scale(${b * (1 - fuga)})` }} />;
    }))}
  </div>
);

const Titulo = ({ t }: { t: number }) => {
  if (t > 5.6) return null;
  const sai = 4.4;
  return (
    <AbsoluteFill style={{ alignItems: "center", paddingTop: 120 }}>
      <div style={{ display: "flex", gap: 36, filter: "drop-shadow(0 0 5px #15103f) drop-shadow(0 0 5px #15103f) drop-shadow(0 8px 0 #15103f)" }}>
        {"LUMI".split("").map((c, i) => <Letra key={i} c={c} tam={36} cor={CORES[i]} sai={sai} atraso={1} t={t} />)}
      </div>
      <div style={{ marginTop: 26, fontFamily: BALOO, fontWeight: 800, fontSize: 70, color: "#fff", WebkitTextStroke: "3px #1b1650", paintOrder: "stroke fill", textShadow: "0 6px 0 #1b1650", opacity: 1 - liso(t, sai, sai + 0.5) }}>José e a Túnica Colorida</div>
      <div style={{ marginTop: 6, fontFamily: BALOO, fontWeight: 800, fontSize: 40, color: "#ffd84a", WebkitTextStroke: "2px #1b1650", paintOrder: "stroke fill", opacity: 1 - liso(t, sai, sai + 0.5) }}>Lumi na Bíblia · Gênesis 37 e 45</div>
    </AbsoluteFill>
  );
};

// Legenda da fala: discreta e baixa
export const Legenda = ({ t }: { t: number }) => {
  const f = CENAS.flatMap((c) => c.falas ?? []).find((x) => t >= x.de - 0.1 && t <= x.ate + 0.25);
  if (!f) return null;
  const op = janela(t, f.de - 0.1, f.de + 0.05, f.ate + 0.1, f.ate + 0.25);
  return (
    <div style={{ position: "absolute", left: 240, right: 240, bottom: 42, textAlign: "center", fontFamily: BALOO, fontWeight: 600, fontSize: 38, lineHeight: 1.18, color: "#fff", opacity: op, textShadow: "0 2px 8px rgba(0,0,0,.95), 0 0 3px rgba(0,0,0,.9)" }}>
      {f.texto}
    </div>
  );
};

// Letra da música: a palavra cantada acende e pula
const frases = (lista: Palavra[]) => {
  const out: Palavra[][] = [];
  let at: Palavra[] = [];
  lista.forEach((p) => {
    if (at.length && p.novaLinha) { out.push(at); at = []; }
    at.push(p);
  });
  if (at.length) out.push(at);
  return out;
};
const FRASES = CENAS.filter((c) => c.palavras).flatMap((c) => frases(c.palavras!.filter((p) => p.start < c.ate - 0.6)));
const Karaoke = ({ t }: { t: number }) => {
  const i = FRASES.findIndex((f) => t >= f[0].start - 0.45 && t <= f[f.length - 1].end + 0.25);
  if (i < 0) return null;
  const f = FRASES[i];
  const op = janela(t, f[0].start - 0.45, f[0].start - 0.25, f[f.length - 1].end + 0.05, f[f.length - 1].end + 0.25);
  return (
    <div style={{ position: "absolute", left: 60, right: 60, bottom: 46, display: "flex", flexWrap: "wrap", justifyContent: "center", columnGap: 26, opacity: op, fontFamily: BALOO, fontWeight: 800, fontSize: 66 }}>
      {f.map((p, k) => {
        const on = t >= p.start;
        const s = janela(t, p.start - 0.02, p.start + 0.06, p.start + 0.12, p.start + 0.34);
        return <span key={k} style={{ color: on ? "#ffd84a" : "#fff", transform: `translateY(${-14 * s}px) scale(${1 + 0.14 * s})`, WebkitTextStroke: "3px #15103f", paintOrder: "stroke fill", textShadow: "0 5px 0 #15103f" }}>{p.text.toLowerCase()}</span>;
      })}
    </div>
  );
};

// Número grande da contagem, feito de blocos
const Contagem = ({ t }: { t: number }) => {
  const c = [...CONTAGEM].reverse().find(([a]) => t >= a && t < a + 1.5);
  if (!c) return null;
  const s = liso(t, c[0], c[0] + 0.14) * (1 - liso(t, c[0] + 1.2, c[0] + 1.5));
  const n = 1 + 0.2 * Math.exp(-(t - c[0]) * 6);
  return (
    <div style={{ position: "absolute", top: 110, right: 150, transform: `scale(${s * n}) rotate(${(1 - s) * -25}deg)` }}>
      <div style={{ display: "flex", gap: 24 }}>{[...c[1]].map((d, i) => <Letra key={i} c={d} tam={38} cor={["#ff4a4a", "#ffd23f", "#3fdc66", "#3d8bff", "#ff74c6"][Number(c[1]) - 1] ?? "#ffd84a"} t={t} />)}</div>
    </div>
  );
};

// Transição: a tela se fecha em blocos
const CORTES = [C("casa").de, C(MF).de];
const Blocos = ({ t }: { t: number }) => {
  const c = CORTES.find((a) => Math.abs(t - a) < 0.62);
  if (c === undefined) return null;
  const P = 60;
  const cols = 32, lins = 18;
  const q: React.ReactNode[] = [];
  for (let y = 0; y < lins; y++) for (let x = 0; x < cols; x++) {
    const atraso = ((x + y) / (cols + lins)) * 0.32;
    const s = t < c ? liso(t, c - 0.6 + atraso, c - 0.28 + atraso) : 1 - liso(t, c + 0.0 + atraso, c + 0.28 + atraso);
    if (s <= 0) continue;
    q.push(<div key={`${x}-${y}`} style={{ position: "absolute", left: x * P, top: y * P, width: P, height: P, transform: `scale(${s * 1.02})`, background: (x + y) % 2 ? "#141045" : "#1c1659", boxShadow: "inset 0 0 0 2px rgba(120,110,255,.18)" }} />);
  }
  return <AbsoluteFill>{q}</AbsoluteFill>;
};

const Fim = ({ t }: { t: number }) => {
  const op = liso(t, DUR - 2.4, DUR - 1.8);
  if (op <= 0) return null;
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", background: `rgba(10,8,44,${op * 0.82})`, opacity: op }}>
      <div style={{ display: "flex", gap: 30 }}>{"FIM".split("").map((c, i) => <Letra key={i} c={c} tam={30} cor={CORES[i]} atraso={1} t={t} />)}</div>
      <div style={{ marginTop: 30, fontFamily: BALOO, fontWeight: 600, fontSize: 48, color: "#fff" }}>Até a próxima história da Bíblia!</div>
      <div style={{ marginTop: 8, fontFamily: BALOO, fontWeight: 800, fontSize: 40, color: "#ffd84a" }}>Lumi Bloquinhos</div>
    </AbsoluteFill>
  );
};


// Quadro "Versículo da Lumi" (substitui o "Lumi ensina" na série bíblica)
const V_DE = () => F("volta", 6) - 0.2, V_ATE = () => FA("volta", 8) + 0.8;
const Versiculo = ({ t }: { t: number }) => {
  const a = V_DE(), b = V_ATE();
  if (t < a || t > b) return null;
  const op = Math.min(liso(t, a, a + 0.4), 1 - liso(t, b - 0.5, b));
  const s = 1 + 0.12 * Math.exp(-(t - a) * 5);
  const palavras = "Sede bondosos uns para com os outros, perdoando-vos".split(" ");
  return (
    <AbsoluteFill style={{ alignItems: "center", paddingTop: 60, opacity: op }}>
      <div style={{ background: "rgba(27,22,80,.8)", borderRadius: 22, padding: "4px 22px", fontFamily: BALOO, fontWeight: 800, fontSize: 36, color: "#ffd84a" }}>Versículo da Lumi</div>
      <div style={{ transform: `scale(${s}) rotate(-2deg)`, marginTop: 8, display: "flex", flexWrap: "wrap", justifyContent: "center", maxWidth: 1500, columnGap: 24, fontFamily: BALOO, fontWeight: 800, fontSize: 88, color: "#fff", WebkitTextStroke: "4px #1b1650", paintOrder: "stroke fill", textShadow: "0 8px 0 #1b1650" }}>
        {palavras.map((p, k) => <span key={k} style={{ color: ["#ffd84a", "#7dff9a", "#46e6ff", "#ff8a5c", "#ff5fa2", "#ffffff"][k % 6], opacity: liso(t, a + k * 0.12, a + k * 0.12 + 0.25) }}>{p}</span>)}
      </div>
      <div style={{ marginTop: 6, background: "rgba(255,255,255,.92)", borderRadius: 20, padding: "4px 22px", fontFamily: BALOO, fontWeight: 800, fontSize: 40, color: "#1b1650" }}>Efésios 4:32</div>
    </AbsoluteFill>
  );
};
// Referência bíblica no canto, durante a história
const Referencia = ({ t }: { t: number }) => {
  const ab = pf("casa", 10, "genesis") - 0.2;
  const op = Math.max(naBiblia(t) ? 1 : 0, t > ab && t < ab + 4 ? 1 : 0) * (1 - clarao(t));
  if (op <= 0) return null;
  return (
    <div style={{ position: "absolute", top: 40, left: 46, display: "flex", alignItems: "center", gap: 12, background: "rgba(27,22,80,.72)", borderRadius: 18, padding: "6px 18px", opacity: op * 0.95 }}>
      <div style={{ width: 26, height: 32, background: "#6a1f2a", borderRadius: 4, boxShadow: "inset -4px 0 0 #ffd84a" }} />
      <div style={{ fontFamily: BALOO, fontWeight: 800, fontSize: 34, color: "#fff" }}>Gênesis 37 e 45</div>
    </div>
  );
};
// Clarão da lanterna: a turma entra na história e volta para casa
const Clarao = ({ t }: { t: number }) => {
  const c = clarao(t);
  if (c <= 0) return null;
  return <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 55%, rgba(255,255,240,${c}) 0%, rgba(255,226,140,${c}) ${30 + 50 * c}%, rgba(255,200,90,${c * 0.85}) 100%)` }} />;
};

// Relâmpago: a tela pisca em branco-azulado
const Relampago = ({ t }: { t: number }) => {
  const r = relampago(t);
  return r > 0.01 ? <AbsoluteFill style={{ background: `rgba(225,235,255,${0.55 * r})` }} /> : null;
};

const Escuro = ({ t }: { t: number }) => {
  const p = passagem(t);
  return p > 0 ? <AbsoluteFill style={{ background: `rgba(6,8,30,${p})` }} /> : null;
};

export const Interface = () => {
  const t = useCurrentFrame() / 30;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 62%, rgba(4,2,30,.22) 100%)" }} />
      <Titulo t={t} />
      <Versiculo t={t} />
      <Referencia t={t} />
      <Contagem t={t} />
      {/* Sem legenda das falas desde 16/11/2026 (pedido do usuário); a letra do louvor continua (Karaoke) */}
      <Karaoke t={t} />
      <Relampago t={t} />
      <Clarao t={t} />
      <Escuro t={t} />
      <Blocos t={t} />
      <Fim t={t} />
    </AbsoluteFill>
  );
};
