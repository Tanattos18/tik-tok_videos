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
export const BATIDA = 60 / 132;
export const MA = "musica_estatua", MF = "musica_final";
export const musicaEm = (t: number) => CENAS.find((c) => c.musica && t >= c.de && t < c.ate);
export const pf = (id: string, i: number, texto: string, n = 0) => por[id].falas![i].palavras.filter((p) => p.text.toLowerCase().startsWith(texto))[n]?.start ?? F(id, i);

// Clareira das flores
export const CENTRO = 34;
const LUG = { L: CENTRO, E: CENTRO - 3.2, M: CENTRO + 3.2 };
type Q = "L" | "E" | "M";
export const pos = (q: Q, t: number): V => {
  const x = LUG[q];
  return [x, chao(x) + pulo(q, t), q === "M" ? -0.4 : 0];
};

// ---------- Rodadas de estátua (fora das músicas) ----------
export const DANCA1 = [F("rodada", 0), pf("rodada", 1, "estátua")];
export const DANCA2 = [F("bubu", 2), pf("bubu", 2, "estátua")];
export const SOLTA1 = { L: F("rodada", 7), E: F("rodada", 5), M: F("rodada", 6) + 0.6 };
export const SOLTA2 = F("bubu", 6);
const dancando = (t: number) => janela(t, DANCA1[0], DANCA1[0] + 0.5, DANCA1[1] - 0.15, DANCA1[1]) + janela(t, DANCA2[0], DANCA2[0] + 0.5, DANCA2[1] - 0.15, DANCA2[1]);
export const congelado = (q: Q | "B", t: number) => {
  const r1 = q === "B" ? 0 : janela(t, DANCA1[1] - 0.05, DANCA1[1] + 0.05, SOLTA1[q as Q] - 0.1, SOLTA1[q as Q] + 0.15);
  const r2 = janela(t, DANCA2[1] - 0.05, DANCA2[1] + 0.05, SOLTA2 - 0.1, SOLTA2 + 0.2);
  return Math.max(r1, r2);
};

// ---------- Bubu ----------
export const BUBU_CHEGA = F("bubu", 1) - 1.2;
export const bubuVisivel = (t: number) => (t >= BUBU_CHEGA && t < C(MF).ate) || t >= C(MF).de;
const bubuXk = pchip([0, BUBU_CHEGA, F("bubu", 1) + 0.2, 1e5], [46, 46, CENTRO + 6.4, CENTRO + 6.4]);
const BUBU_PULO = pf("bubu", 2, "estátua") - 0.55;
export const bubuPos = (t: number): V => {
  const x = bubuXk(t);
  let y = chao(x);
  if (t > BUBU_CHEGA && t < F("bubu", 1) + 0.2) y += Math.abs(Math.sin((t - BUBU_CHEGA) * 5.5)) * 1.3;
  // Pula e congela no ar, até todo mundo rir
  const s = (t - BUBU_PULO) / 0.55;
  if (s > 0 && t < SOLTA2) y += 3.6 * Math.min(1, 1 - (1 - Math.min(1, s)) ** 2);
  else if (t >= SOLTA2 && t < SOLTA2 + 0.5) y += 3.6 * (1 - ((t - SOLTA2) / 0.5) ** 2);
  const m = musicaEm(t);
  if (m) y += Math.abs(Math.sin(batidaDe(t) * Math.PI)) * 0.9 * emMusica(t) * (1 - congeladoMusica(t));
  return [x, y, 0.3];
};
export const bubuNoAr = (t: number) => t > BUBU_PULO && t < SOLTA2 + 0.5;

// ---------- Música: gestos puxados pela letra ----------
const marcas = (texto: string) => CENAS.flatMap((c) => (c.palavras ?? []).filter((p) => p.text.toLowerCase().replace(/[^a-zà-ú]/g, "") === texto).map((p) => p.start));
const ESTATUAS = marcas("estátua"), GIRAS = marcas("gira"), PULAS = marcas("pula"), PALMAS = marcas("palma"), PES = marcas("pé"), JOELHOS = marcas("joelho");
const ativo = (lista: number[], t: number, d = 0.5) => lista.reduce((a, s) => Math.max(a, janela(t, s - 0.1, s, s + d, s + d + 0.2)), 0);
export const congeladoMusica = (t: number) => ativo(ESTATUAS, t, 1.3);
export const ultimaEstatua = (t: number) => { const l = ESTATUAS.filter((s) => s <= t + 0.1); return l.length ? l[l.length - 1] : null; };
export const gestos = (t: number) => ({ palmas: Math.max(ativo(PALMAS, t, 0.9), ativo(JOELHOS, t, 0.9)), pe: ativo(PES, t, 0.9), gira: GIRAS.reduce((a, s) => a + liso(t, s, s + 0.7), 0) * Math.PI * 2 });
const hop = (t: number, a: number, h = 0.9, d = 0.5) => { const s = (t - a) / d; return s > 0 && s < 1 ? 4 * h * s * (1 - s) : 0; };
const pulo = (q: Q, t: number) => PULAS.reduce((a, s) => a + hop(t, s, 0.9, 0.42), 0) + [F("licao", 2), F("licao", 5)].reduce((a, s) => a + (q === "E" || q === "M" ? hop(t, s) : 0), 0);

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
export const boca = { L: bocaDe(palavrasDe("L", true)), E: bocaDe(palavrasDe("E", false)), M: bocaDe(palavrasDe("M", false)), B: bocaDe(palavrasDe("B", false)) };
const falas = CENAS.flatMap((c) => c.falas ?? []);
export const falando = (q: string, t: number) => (falas.some((f) => f.quem === q && t >= f.de && t <= f.ate) ? 1 : 0);
export const emMusica = (t: number) => {
  const m = musicaEm(t);
  return m ? janela(t, m.de + 0.2, m.de + 1, m.ate - 1.6, m.ate - 0.3) : 0;
};
export const batidaDe = (t: number) => {
  const m = musicaEm(t);
  if (m) return (t - m.de - (m.fase ?? 0)) / (m.periodo ?? BATIDA);
  return t / BATIDA;
};
export const dancaDe = (t: number) => Math.max(emMusica(t) * (1 - congeladoMusica(t)), dancando(t));

// ---------- Contagens até dez ----------
const ate10 = (id: string, i: number) => ["um", "dois", "três", "quatro", "cinco", "seis", "sete", "oito", "nove", "dez"].map((p, k): [number, string] => [pf(id, i, p), String(k + 1)]);
export const CONTAGEM: [number, string][] = [...ate10("rodada", 8), ...ate10("bubu", 8)];
