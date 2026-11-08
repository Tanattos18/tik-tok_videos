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
export const BATIDA = 60 / 92;
export const MA = "musica_horta", MF = "musica_final";
export const musicaEm = (t: number) => CENAS.find((c) => c.musica && t >= c.de && t < c.ate);
export const pf = (id: string, i: number, texto: string, n = 0) => por[id].falas![i].palavras.filter((p) => p.text.toLowerCase().startsWith(texto))[n]?.start ?? F(id, i);

// Horta em x=24, atrás da turma
export const HORTA = { x: 24, z: 3.8 };
export const CANTEIROS = [HORTA.x - 3.2, HORTA.x, HORTA.x + 3.2];
const LUG: Record<Q, V> = { E: [HORTA.x - 3.6, 0, -0.4], L: [HORTA.x, 0, 0], M: [HORTA.x + 3.6, 0, -0.4] };
// Durante o trabalho, cada um vai até o seu canteiro
const TRABALHO: Record<Q, V> = { M: [HORTA.x, 0, 1.3], E: [HORTA.x - 1.6, 0, 1.3], L: [HORTA.x + 1.6, 0, 1.3] };
const trabalha = (q: Q, t: number) => q === "M" ? janela(t, F("sementes", 5) - 0.6, F("sementes", 5), F("sementes", 6) - 0.2, F("sementes", 6) + 0.4)
  : q === "E" ? janela(t, F("sementes", 6) - 0.6, F("sementes", 6), F("sementes", 7) - 0.2, F("sementes", 7) + 0.4)
    : janela(t, F("sementes", 8) - 0.6, F("sementes", 8), C("sementes").ate - 0.3, C("sementes").ate);
const colhe = (q: Q, t: number) => janela(t, F("colheita", 3) - 0.8, F("colheita", 3) - 0.2, F("colheita", 6), F("colheita", 6) + 0.6) * (q === "L" ? 1 : q === "M" ? 1 : 0.6);
export const pos = (q: Q, t: number): V => {
  const a = LUG[q], b = TRABALHO[q];
  const m = Math.max(trabalha(q, t), colhe(q, t));
  const x = a[0] + (b[0] - a[0]) * m, z = a[2] + (b[2] - a[2]) * m;
  return [x, chao(x) + pulo(q, t), z];
};
export const andando = (q: Q, t: number) => {
  const p0 = pos(q, t - 0.15), p1 = pos(q, t + 0.15);
  return { vx: (p1[0] - p0[0]) / 0.3, vz: (p1[2] - p0[2]) / 0.3 };
};
export const cavando = (t: number) => janela(t, F("sementes", 5) + 0.2, F("sementes", 5) + 0.5, F("sementes", 6) - 0.5, F("sementes", 6) - 0.2);
export const semeando = (t: number) => janela(t, F("sementes", 6) + 0.2, F("sementes", 6) + 0.5, F("sementes", 7) - 0.5, F("sementes", 7) - 0.2);
export const regando = (t: number) => janela(t, F("sementes", 8) + 0.2, F("sementes", 8) + 0.7, C("sementes").ate - 0.6, C("sementes").ate - 0.2);
export const BURACOS = [pf("sementes", 5, "um"), pf("sementes", 5, "dois"), pf("sementes", 5, "três")];

// Crescimento: 0 = só terra, 1 = broto, 2 = planta, 3 = com frutos
export const crescimento = (t: number) => {
  if (t < C("sementes").de) return 3;
  if (t < C(MF).de) {
    const broto = liso(t, F("espera", 8) - 0.3, F("espera", 8) + 0.6) + liso(t, F("espera", 9), F("espera", 9) + 0.6) * 0.0;
    const planta = liso(t, F("colheita", 0), FA("colheita", 0));
    const fruto = liso(t, F("colheita", 1), F("colheita", 1) + 1.5);
    return broto + planta + fruto;
  }
  return 3;
};
export const chuva = (t: number) => janela(t, F("espera", 7) - 0.3, F("espera", 7) + 0.3, F("espera", 8) - 0.3, F("espera", 8));
export const solForte = (t: number) => janela(t, F("espera", 6), F("espera", 6) + 0.5, F("espera", 7) - 0.5, F("espera", 7));
export const colhidos = (t: number) => ({ cenoura: t >= C("colheita").de && t < C(MF).de ? [pf("colheita", 3, "uma"), pf("colheita", 3, "duas"), pf("colheita", 3, "três")].filter((a) => t > a).length : 0, tomate: t >= C("colheita").de && t < C(MF).de ? [pf("colheita", 4, "um"), pf("colheita", 4, "dois"), pf("colheita", 4, "três"), pf("colheita", 4, "quatro")].filter((a) => t > a).length : 0 });

// ---------- Música: gestos puxados pela letra ----------
const marcas = (...textos: string[]) => CENAS.flatMap((c) => (c.palavras ?? []).filter((p) => textos.includes(p.text.toLowerCase())).map((p) => p.start));
const CAVA = marcas("cava"), PLANTA = marcas("planta", "põe"), CRESCE = marcas("cresce"), REGA = marcas("rega", "chuva");
const ativo = (lista: number[], t: number, d = 0.5) => lista.reduce((a, s) => Math.max(a, janela(t, s - 0.1, s, s + d, s + d + 0.2)), 0);
export const gestos = (t: number) => ({ toc: ativo(CAVA, t, 0.45), palmas: ativo(PLANTA, t, 0.5), maos: ativo(CRESCE, t, 0.55), pe: ativo(REGA, t, 0.5) });
const hop = (t: number, a: number, h = 0.9, d = 0.5) => { const s = (t - a) / d; return s > 0 && s < 1 ? 4 * h * s * (1 - s) : 0; };
const pulo = (q: Q, t: number) => CRESCE.reduce((a, s) => a + hop(t, s + 0.2, 0.6, 0.42), 0) + [F("espera", 8), F("colheita", 6), F("sementes", 1)].reduce((a, s) => a + (q === "E" || s !== F("sementes", 1) ? hop(t, s) : 0), 0);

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
export const CONTAGEM: [number, string][] = [...n("sementes", 5, ["um", "dois", "três"]), ...n("colheita", 3, ["uma", "duas", "três"]), ...n("colheita", 4, ["um", "dois", "três", "quatro"])];
