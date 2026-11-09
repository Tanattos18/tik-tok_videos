import linha from "./linha.json";
import { janela, liso } from "../mat";
import { chao } from "../tempo";

export type Palavra = { text: string; start: number; end: number; nota?: number; novaLinha?: boolean };
export type Fala = { quem: string; texto: string; de: number; ate: number; palavras: Palavra[] };
export type CenaL = { id: string; de: number; ate: number; falas?: Fala[]; musica?: string; abre?: number; periodo?: number; fase?: number; palavras?: Palavra[] };
type V = [number, number, number];
type Q = "L" | "E" | "M";

export const CENAS = linha.cenas as CenaL[];
export const DUR: number = linha.duracao;
const por = Object.fromEntries(CENAS.map((c) => [c.id, c]));
export const C = (id: string) => por[id];
export const F = (id: string, i: number) => por[id].falas![i].de;
export const FA = (id: string, i: number) => por[id].falas![i].ate;
export const BATIDA = 60 / 120;
export const MA = "musica_arruma", MF = "musica_final";
export const musicaEm = (t: number) => CENAS.find((c) => c.musica && t >= c.de && t < c.ate);
export const pf = (id: string, i: number, texto: string, n = 0) => por[id].falas![i].palavras.filter((p) => p.text.toLowerCase().startsWith(texto))[n]?.start ?? F(id, i);

// Cantinho de brincar em x=24; prateleira atrás da turma, cesto à direita
export const BASE = { x: 24, z: 3.8 };
export const HORTA = BASE; // a câmera do EP 07 usa este nome
export const CESTO: V = [BASE.x + 5.2, 0, 1.2];
export const PRAT = { x: BASE.x, z: -3.6 };
export const TORRE: V = [BASE.x - 5, 0, 1.6];
const LUG: Record<Q, V> = { E: [BASE.x - 3.6, 0, -0.4], L: [BASE.x, 0, 0], M: [BASE.x + 3.6, 0, -0.4] };
const VAI: Record<Q, V> = { L: [CESTO[0] - 1.6, 0, 0.6], E: [TORRE[0] + 1.4, 0, 0.4], M: [PRAT.x + 3.6, 0, -2.0] };
const indo = (q: Q, t: number) => q === "L" ? Math.max(janela(t, F("tentativas", 0) - 0.4, F("tentativas", 0) + 0.4, F("tentativas", 2), F("tentativas", 2) + 0.6), janela(t, F("juntos", 5) - 0.4, F("juntos", 5) + 0.4, F("juntos", 10), F("juntos", 10) + 0.6))
  : q === "E" ? janela(t, F("tentativas", 3) - 0.2, F("tentativas", 3) + 0.6, F("tentativas", 5), F("tentativas", 5) + 0.6)
    : janela(t, F("juntos", 0) - 0.4, F("juntos", 0) + 0.4, F("juntos", 4), F("juntos", 4) + 0.6);
export const pos = (q: Q, t: number): V => {
  const a = LUG[q], b = VAI[q], m = indo(q, t);
  const x = a[0] + (b[0] - a[0]) * m, z = a[2] + (b[2] - a[2]) * m;
  return [x, chao(x) + pulo(q, t), z];
};
export const andando = (q: Q, t: number) => {
  const p0 = pos(q, t - 0.15), p1 = pos(q, t + 0.15);
  return { vx: (p1[0] - p0[0]) / 0.3, vz: (p1[2] - p0[2]) / 0.3 };
};
// Blocos: 3 vermelhos, 4 azuis, 2 amarelos. Na história começam espalhados.
export const BLOCOS: { cor: number; andar: number; i: number; vai: number }[] = [
  ...[0, 1, 2].map((i) => ({ cor: 0xff4a4a, andar: 2, i, vai: pf("juntos", 2, ["um", "dois", "três"][i]) })),
  ...[0, 1, 2, 3].map((i) => ({ cor: 0x46a6ff, andar: 1, i, vai: pf("juntos", 3, ["um", "dois", "três", "quatro"][i]) })),
  ...[0, 1].map((i) => ({ cor: 0xffc928, andar: 0, i, vai: pf("juntos", 4, ["um", "dois"][i]) })),
];
export const naHistoria = (t: number) => t >= C("bagunca").de && t < C(MF).de;
export const jogaNoCesto = (t: number) => janela(t, F("tentativas", 0) + 1.6, F("tentativas", 0) + 2.4, F("tentativas", 1) + 3.2, F("tentativas", 1) + 3.6);
export const torre = (t: number) => ({ sobe: liso(t, F("tentativas", 3) + 1, F("tentativas", 4) + 1), cai: liso(t, F("tentativas", 4) + 3.2, F("tentativas", 4) + 3.9), some: liso(t, F("tentativas", 6), F("tentativas", 6) + 0.5) });
export const prateleira = (t: number) => (t >= C(MF).de || t < C("bagunca").de ? 1 : liso(t, F("juntos", 0) + 0.8, F("juntos", 0) + 3));
export const bubu = (t: number) => (t >= C(MF).de || t < C("bagunca").de ? 1 : liso(t, F("juntos", 7) - 0.2, F("juntos", 7) + 0.4));
export const vergonha = (t: number) => janela(t, F("tentativas", 6), F("tentativas", 6) + 0.5, F("tentativas", 8) + 1, F("tentativas", 8) + 1.6);
export const QUEDAS = [F("tentativas", 1) + 3.3, F("tentativas", 4) + 3.5];

// ---------- Música: gestos puxados pela letra ----------
const marcas = (...textos: string[]) => CENAS.flatMap((c) => (c.palavras ?? []).filter((p) => textos.includes(p.text.toLowerCase())).map((p) => p.start));
const CAVA = marcas("guardar", "guarda"), PLANTA = marcas("palma", "plim"), CRESCE = marcas("eu", "olé", "êêê"), REGA = marcas("pé", "arruma");
const ativo = (lista: number[], t: number, d = 0.5) => lista.reduce((a, s) => Math.max(a, janela(t, s - 0.1, s, s + d, s + d + 0.2)), 0);
export const gestos = (t: number) => ({ toc: ativo(CAVA, t, 0.45), palmas: ativo(PLANTA, t, 0.5), maos: ativo(CRESCE, t, 0.55), pe: ativo(REGA, t, 0.5) });
const hop = (t: number, a: number, h = 0.9, d = 0.5) => { const s = (t - a) / d; return s > 0 && s < 1 ? 4 * h * s * (1 - s) : 0; };
const pulo = (q: Q, t: number) => CRESCE.reduce((a, s) => a + hop(t, s + 0.2, 0.6, 0.42), 0) + [F("bagunca", 0), F("juntos", 7), F("juntos", 10)].reduce((a, s) => a + hop(t, s), 0);

// ---------- Boca e dança ----------
const palavrasDe = (q: string, mus: boolean): Palavra[] => CENAS.flatMap((c) => [...(c.palavras && mus ? c.palavras : []), ...(c.falas ?? []).filter((f) => f.quem === q).flatMap((f) => f.palavras)]);
const bocaDe = (lista: Palavra[]) => (t: number) => {
  for (const p of lista) {
    if (t >= p.start - 0.02 && t <= p.end) {
      const silabas = Math.max(1, Math.round(p.text.length / 2.6));
      const s = (t - p.start) / Math.max(0.05, p.end - p.start);
      return 0.25 + 0.75 * Math.abs(Math.sin(Math.PI * s * silabas));
    }
  }
  return 0;
};
export const boca = { L: bocaDe(palavrasDe("L", true)), E: bocaDe(palavrasDe("E", false)), M: bocaDe(palavrasDe("M", false)) };
const falas = CENAS.flatMap((c) => c.falas ?? []);
export const falando = (q: string, t: number) => (falas.some((f) => f.quem === q && t >= f.de && t <= f.ate) ? 1 : 0);
export const emMusica = (t: number) => {
  const m = musicaEm(t);
  return m ? janela(t, m.de + 0.2, m.de + 1, m.ate - 1.6, m.ate - 0.3) : 0;
};
export const batidaDe = (t: number) => {
  const m = musicaEm(t);
  return m ? (t - m.de - (m.fase ?? 0)) / (m.periodo ?? BATIDA) : t / BATIDA;
};

const n = (id: string, i: number, ps: string[]) => ps.map((p, k): [number, string] => [pf(id, i, p), String(k + 1)]);
export const CONTAGEM: [number, string][] = [...n("juntos", 2, ["um", "dois", "três"]), ...n("juntos", 3, ["um", "dois", "três", "quatro"]), ...n("juntos", 4, ["um", "dois"])];
