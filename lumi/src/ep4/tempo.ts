import linha from "./linha.json";
import { janela, liso, pchip } from "../mat";
import { chao } from "../tempo";

export type Palavra = { text: string; start: number; end: number; nota?: number; novaLinha?: boolean };
export type Fala = { quem: string; texto: string; de: number; ate: number; palavras: Palavra[] };
export type CenaL = { id: string; de: number; ate: number; falas?: Fala[]; musica?: string; abre?: number; periodo?: number; fase?: number; palavras?: Palavra[] };
type V = [number, number, number];

export const CENAS = linha.cenas as CenaL[];
export const DUR: number = linha.duracao;
const por = Object.fromEntries(CENAS.map((c) => [c.id, c]));
export const C = (id: string) => por[id];
export const F = (id: string, i: number) => por[id].falas![i].de;
export const FA = (id: string, i: number) => por[id].falas![i].ate;
export const BATIDA = 0.462;
export const MA = "musica_toc", MF = "musica_final";
export const musicaEm = (t: number) => CENAS.find((c) => c.musica && t >= c.de && t < c.ate);
export const pf = (id: string, i: number, texto: string, n = 0) => por[id].falas![i].palavras.filter((p) => p.text.toLowerCase().startsWith(texto))[n]?.start ?? F(id, i);

// Casa nova: em x=24, ao lado da trilha
export const CASA = { x: 24, z: -8, y: 4, larg: 9, prof: 6, alt: 4 };
export const PAREDES = [pf("casa", 4, "uma"), pf("casa", 4, "duas"), pf("casa", 4, "três"), pf("casa", 4, "quatro")];
export const TELHADO = F("casa", 5) + 0.5;
export const JANELAS = [F("casa", 6) + 1.2, F("casa", 6) + 2.0];
export const PORTA = F("miguel", 4) + 2.6;
export const CAMINHAO = (t: number) => {
  const a = F("chegada", 0) + 0.5, b = F("chegada", 0) + 4.5;
  const x = t < C("chegada").de ? 999 : 72 - 34 * liso(t, a, b);
  return x;
};

// ---------- Posições ----------
const keys = (pares: [number, number][]) => pchip(pares.map((p) => p[0]), pares.map((p) => p[1]));
const fim = DUR + 1;
const ABERTURA = { L: 0, E: -3.2, M: 3 };
const FINAL = { L: 23, E: 20, M: 26 };
const lumiXk = keys([[0, ABERTURA.L], [C("chegada").de - 0.01, ABERTURA.L], [C("chegada").de, 18], [C(MF).de - 0.01, 18], [C(MF).de, FINAL.L], [fim, FINAL.L]]);
const eloaXk = keys([[0, ABERTURA.E], [C("chegada").de - 0.01, ABERTURA.E], [C("chegada").de, 33.5], [F("chegada", 2) + 0.4, 33.5], [F("chegada", 3) - 0.3, 22.4], [C(MF).de - 0.01, 22.4], [C(MF).de, FINAL.E], [fim, FINAL.E]]);
const migXk = keys([[0, ABERTURA.M], [C("chegada").de - 0.01, ABERTURA.M], [C("chegada").de, 35], [F("chegada", 2) + 0.9, 35], [F("chegada", 3), 24.2], [F("chegada", 5) + 0.2, 24.2], [F("chegada", 5) + 1.2, 23.4], [F("miguel", 0), 23.4], [F("miguel", 2) - 0.4, 24.6],
  [F("miguel", 4) + 0.5, 24.6], [F("miguel", 4) + 2.3, 24.2], [F("miguel", 4) + 3.6, 24.2], [F("miguel", 5) + 0.4, 25.2], [C(MF).de - 0.01, 25.2], [C(MF).de, FINAL.M], [fim, FINAL.M]]);
// Miguel se esconde atrás da irmã e depois vai até a porta
const migZk = keys([[0, 0], [F("chegada", 5) + 0.2, 0], [F("chegada", 5) + 1.2, -1.6], [F("miguel", 0), -1.6], [F("miguel", 2) - 0.4, 0.4], [F("miguel", 4) + 0.5, 0.4], [F("miguel", 4) + 2.3, -4.2], [F("miguel", 4) + 3.6, -4.2], [F("miguel", 5) + 0.4, 0.4], [C(MF).de - 0.01, 0.4], [C(MF).de, 0], [fim, 0]]);
const vel = (f: (t: number) => number) => (t: number) => (f(t + 0.15) - f(t - 0.15)) / 0.3;
export const X = { L: lumiXk, E: eloaXk, M: migXk };
export const VX = { L: vel(lumiXk), E: vel(eloaXk), M: vel(migXk) };
export const VZM = vel(migZk);
const pulos = () => [F("casa", 3), F("casa", 11), F("miguel", 5), F("miguel", 7), F("miguel", 8)];
const hop = (t: number, a: number, h = 0.9, d = 0.5) => { const s = (t - a) / d; return s > 0 && s < 1 ? 4 * h * s * (1 - s) : 0; };
export const pos = (q: "L" | "E" | "M", t: number): V => {
  const x = X[q](t);
  const z = q === "M" ? migZk(t) : q === "E" ? 0.2 : 0;
  const extra = (q === "M" ? 0 : pulos().reduce((a, f) => a + hop(t, f), 0)) + gestoPulo(t);
  return [x, chao(x) + extra, z];
};
export const visivel = (q: "E" | "M", t: number) => t < C("chegada").de || t >= F("chegada", 2) + 0.3;

// ---------- Boca e músicas ----------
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
  return m ? (t - m.de - (m.fase ?? 0)) / (m.periodo ?? BATIDA) : 0;
};
// Gestos puxados pela letra: "toc" bate na porta, "mão" bate palmas, "pé" bate o pé
const marcas = (texto: string) => CENAS.flatMap((c) => (c.palavras ?? []).filter((p) => p.text.toLowerCase() === texto).map((p) => p.start));
const TOCS = marcas("toc"), MAOS = marcas("mão"), PES = marcas("pé"), OLES = marcas("olé");
const ativo = (lista: number[], t: number, d = 0.55) => lista.reduce((a, s) => Math.max(a, janela(t, s - 0.12, s, s + d, s + d + 0.2)), 0);
export const gestos = (t: number) => ({ toc: ativo(TOCS, t), palmas: ativo(MAOS, t, 0.9), pe: ativo(PES, t, 0.9) });
const gestoPulo = (t: number) => OLES.reduce((a, s) => a + hop(t, s, 1.2, 0.5), 0);

export const CAIXAS = [pf("casa", 10, "uma"), pf("casa", 10, "duas"), pf("casa", 10, "três")];
export const CONTAGEM: [number, string][] = [...PAREDES.map((a, i): [number, string] => [a, String(i + 1)]), ...CAIXAS.map((a, i): [number, string] => [a, String(i + 1)])];
