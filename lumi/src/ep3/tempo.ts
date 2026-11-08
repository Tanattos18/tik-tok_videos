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
export const BATIDA = 0.46;
export const musicaEm = (t: number) => CENAS.find((c) => c.musica && t >= c.de && t < c.ate);
const pf = (id: string, i: number, texto: string, n = 0) => por[id].falas![i].palavras.filter((p) => p.text.toLowerCase().startsWith(texto))[n]?.start ?? F(id, i);
export const palavraFala = pf;
export const MT = "musica_tempo", MF = "musica_final", MB = "musica_bloco";

export const TORRE = { x: 14, z: -4, y: 4 };
const hop = (t: number, a: number, h = 0.9, d = 0.5) => {
  const s = (t - a) / d;
  return s > 0 && s < 1 ? 4 * h * s * (1 - s) : 0;
};

// ---------- Lumi ----------
const chaves: [number, number][] = [
  [0, 0], [C("ideia").de - 0.01, 0], [C("ideia").de, 9.5], [C("tuca").de - 0.01, 9.5], [C("tuca").de, 38], [F("tuca", 1), 43.5], [C(MT).de - 0.01, 43.5], [C(MT).de, 42], [C(MT).ate, 16],
  [C("tentativa").de - 0.01, 16], [C("tentativa").de, 7.5], [C(MF).de - 0.01, 7.5], [C(MF).de, 14], [DUR + 1, 14],
];
export const lumiX = pchip(chaves.map((c) => c[0]), chaves.map((c) => c[1]));
export const velLumi = (t: number) => (lumiX(t + 0.15) - lumiX(t - 0.15)) / 0.3;
const PULAS = [...C(MB).palavras!, ...C(MF).palavras!].filter((p) => p.text === "pula").map((p) => p.start);
const festa = () => [F("construcao", 9), F("construcao", 9) + 0.55, F("construcao", 9) + 1.1, ...PULAS];
export const lumiPos = (t: number): V => {
  const x = lumiX(t);
  return [x, chao(x) + festa().reduce((a, f) => a + hop(t, f, 1, 0.42), 0), 0];
};

// ---------- Torres ----------
export const CAIU = pf("ideia", 7, "caiu");
const J1 = F("ideia", 6) + 1.6;
export const LINHAS1 = [F("ideia", 4) + 1.0, F("ideia", 4) + 2.1, F("ideia", 4) + 3.2, J1 + 1, J1 + 1.05, J1 + 1.1, J1 + 1.15];
export const TORTA = [F("tentativa", 2) + 0.3, F("tentativa", 2) + 0.9, F("tentativa", 2) + 1.5, F("tentativa", 2) + 2.1];
export const DA_TUCA = [F("tentativa", 3) + 1.5, F("tentativa", 4) + 4];
const cont = (s: string) => pf("construcao", 1, s);
export const CONTAS = [cont("um"), cont("dois"), cont("três"), cont("quatro"), cont("cinco")];
const C0 = F("construcao", 0) + 2.4;
const SUBIU = [FA("construcao", 1) + 0.2, F("construcao", 2) + 1.2, F("construcao", 2) + 2.2, F("construcao", 2) + 3.2];
export const POLOC = pf("construcao", 8, "ploc");
export const linhasTorre = (t: number) => {
  if (t < C("construcao").de) return 0;
  let n = 0;
  if (t > C0 + 0.3) n = 6;
  CONTAS.forEach((a) => { if (t > a + 0.3) n += 6; });
  SUBIU.forEach((a, i) => { if (t > a + 0.3) n += i === 0 ? 1 : 3; });
  return n;
};
export const MAX_LINHAS = 46;
export const balanco = (t: number) => janela(t, F("construcao", 4), F("construcao", 4) + 0.6, F("construcao", 7), F("construcao", 8)) * Math.sin(t * 2.6);
export const ouroVisivel = (t: number) => t >= POLOC - 0.02;

// ---------- Bubu ----------
const pulosBubu: [number, number][] = [[0, 0]];
const add = (a: number, h: number, d = 0.75) => { pulosBubu.push([a - 0.02, 0], [a + d * 0.5, h], [a + d, 0]); };
pulosBubu.push([J1 - 0.02, 0], [J1 + 1, 9], [CAIU, 9], [CAIU + 0.5, 0]);
add(F("tuca", 5) + 0.1, 2.2, 0.7);
TORTA.forEach((a) => add(a - 0.3, 3.2, 0.58));
add(C0 - 0.4, 8, 0.8);
const topo = (n: number) => n + 1.2;
let n0 = 6;
CONTAS.forEach((a) => { n0 += 6; add(a - 0.35, topo(n0), 0.72); });
add(SUBIU[0] - 0.35, topo(37), 0.72);
add(SUBIU[1] - 0.35, topo(40), 0.72);
add(SUBIU[2] - 0.35, topo(43), 0.72);
add(SUBIU[3] - 0.35, topo(46), 0.72);
pulosBubu.push([F("construcao", 7) + 0.1, 0], [POLOC - 0.1, 47.2], [POLOC + 0.5, 47.2], [POLOC + 2.4, 0]);
pulosBubu.sort((a, b) => a[0] - b[0]);
const pontos = pulosBubu.filter((p, i) => i === 0 || p[0] > pulosBubu[i - 1][0] + 1e-3);
const extraBubu = pchip(pontos.map((p) => p[0]), pontos.map((p) => Math.max(0, p[1])));
export const bubuX = (t: number) => {
  if (t < C("ideia").de) return t < 5 ? -3.4 : -3.4;
  if (t < C("tuca").de) {
    const m = liso(t, J1, J1 + 1) * (1 - liso(t, CAIU, CAIU + 0.5));
    return 6 + (14 - 6) * m;
  }
  if (t < C("tentativa").de) return lumiX(t - 0.3) - 3.2;
  if (t < C("construcao").de) return 5;
  if (t < C(MF).de) return 10.6 + Math.min(1, extraBubu(t) / 3) * 3.4;
  return 10.3;
};
const festaB = () => [...festa(), F("tuca", 10) + 0.3, F("tentativa", 7)];
const hopMusica = (t: number) => {
  const m = musicaEm(t);
  if (!m) return 0;
  return Math.abs(Math.sin(batidaDe(t) * Math.PI)) * (m.id === MT ? 1.2 : 0.7) * janela(t, m.de + 0.3, m.de + 1, m.ate - 1.5, m.ate - 0.4);
};
export const bubuPos = (t: number): V => {
  const x = bubuX(t);
  return [x, chao(x) + extraBubu(t) + hopMusica(t) + festaB().reduce((a, f) => a + hop(t, f, 1.2, 0.45), 0), 0];
};
export const bubuNoAr = (t: number) => extraBubu(t);

// ---------- Tuca ----------
export const tucaX = (t: number) => {
  if (t < C(MT).de) return 47.5;
  if (t < C("tentativa").de) return lumiX(t - 0.9) + 3.6;
  if (t < C("construcao").de) return 18.4;
  if (t < C(MF).de) return 17.6;
  return 17.8;
};
export const tucaPos = (t: number): V => {
  const x = tucaX(t);
  return [x, chao(x), 0.3];
};
export const tucaVisivel = (t: number) => t >= C("tuca").de;

// ---------- Boca ----------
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
export const bocaLumi = bocaDe(palavrasDe("L", true));
export const bocaBubu = bocaDe(palavrasDe("B", false));
export const bocaTuca = bocaDe(palavrasDe("T", false));
const falas = CENAS.flatMap((c) => c.falas ?? []);
export const falando = (q: string, t: number) => (falas.some((f) => f.quem === q && t >= f.de && t <= f.ate) ? 1 : 0);
export const emMusica = (t: number) => {
  const m = musicaEm(t);
  return m ? janela(t, m.de + 0.2, m.de + 1, m.ate - 1.6, m.ate - 0.3) : 0;
};
// A dança fica lenta no "devagarinho" e rápida no "ligeirinho"
export const batidaDe = (t: number) => {
  const m = musicaEm(t);
  if (!m) return 0;
  const per = m.periodo ?? BATIDA;
  let b = (t - m.de - (m.fase ?? 0)) / per;
  const d = m.palavras?.find((p) => p.text === "devagarinho");
  const l = m.palavras?.find((p) => p.text === "ligeirinho");
  if (d && l) {
    b -= (0.6 * Math.min(Math.max(t - d.start + 0.8, 0), l.start - d.start)) / per;
    b += (0.9 * Math.min(Math.max(t - l.start + 0.8, 0), 3)) / per;
  }
  return b;
};

// ---------- Bloco no corpo, seguindo a letra ----------
export type Lugar = "cabeca" | "barriga" | "nariz";
export const blocoCorpo = (t: number): { de: Lugar; para: Lugar; m: number; v: number } => {
  const mus = musicaEm(t);
  const ativa = mus && mus.id !== MT ? mus : null;
  if (!ativa) return { de: "cabeca", para: "cabeca", m: 1, v: 0 };
  const marcas = ativa.palavras!.filter((p) => ["cabeça", "barriga", "nariz", "pula"].includes(p.text));
  let de: Lugar = "cabeca", para: Lugar = "cabeca", a = 0;
  for (const p of marcas) {
    if (p.start > t) break;
    de = para;
    para = p.text === "barriga" ? "barriga" : p.text === "nariz" ? "nariz" : "cabeca";
    a = p.start;
  }
  return { de, para, m: liso(t, a, a + 0.22), v: janela(t, marcas[0].start - 0.6, marcas[0].start - 0.2, ativa.ate - 1.2, ativa.ate - 0.4) };
};

// ---------- Contagem ----------
export const CONTAGEM: [number, string][] = [
  [pf("ideia", 4, "um"), "1"], [pf("ideia", 4, "dois"), "2"], [pf("ideia", 4, "três"), "3"],
  [CONTAS[0], "1"], [CONTAS[1], "2"], [CONTAS[2], "3"], [CONTAS[3], "4"], [CONTAS[4], "5"],
];
export const ceuTarde = (t: number) => liso(t, C("tentativa").de, F("tentativa", 5));
