import linha from "./linha.json";
import { janela, liso, pchip } from "../mat";
import { altura, chao } from "../tempo";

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
export const BATIDA = 0.6;
export const TOPO_X = 178;
export const TOPO_Y = altura(TOPO_X, 0);
export const musicaEm = (t: number) => CENAS.find((c) => c.musica && t >= c.de && t < c.ate);
export const palavraFala = (id: string, i: number, texto: string, n = 0) => por[id].falas![i].palavras.filter((p) => p.text.toLowerCase().startsWith(texto))[n]?.start ?? F(id, i);
export const lerp = (a: V, b: V, m: number): V => [a[0] + (b[0] - a[0]) * m, a[1] + (b[1] - a[1]) * m, a[2] + (b[2] - a[2]) * m];

// ---------- Lumi ----------
const chaves: [number, number][] = [
  [0, 0], [F("busca", 0) + 0.5, 0], [F("busca", 1) - 0.4, 20], [F("busca", 3) + 0.2, 20], [F("busca", 4) - 0.4, 31], [F("lagoa", 0) + 0.2, 31], [F("lagoa", 0) + 3.6, 50],
  [C("musica_pula").de - 0.01, 50], [C("musica_pula").de, 74], [C("musica_pula").ate, 104], [F("floresta", 1) - 1.2, 104], [F("floresta", 1) - 0.3, 105.2], [F("arvore", 0) + 0.2, 105.2], [F("arvore", 0) + 4.2, 124],
  [C("topo").de - 0.01, 124], [C("topo").de, 168], [F("topo", 1) - 0.2, TOPO_X], [DUR + 1, TOPO_X],
];
export const lumiX = pchip(chaves.map((c) => c[0]), chaves.map((c) => c[1]));
export const velocidade = (t: number) => Math.abs(lumiX(t + 0.15) - lumiX(t - 0.15)) / 0.3;
const hop = (t: number, a: number, h = 0.9, d = 0.5) => {
  const s = (t - a) / d;
  return s > 0 && s < 1 ? 4 * h * s * (1 - s) : 0;
};
const festa = () => [F("busca", 1), F("busca", 4), F("floresta", 1), FA("arvore", 9), FA("arvore", 9) + 0.55, F("topo", 11), F("topo", 11) + 0.55, F("topo", 11) + 1.1];
export const lumiPos = (t: number): V => {
  const x = lumiX(t);
  return [x, chao(x) + festa().reduce((a, f) => a + hop(t, f), 0), 0];
};

// ---------- Bubu ----------
export const BUBU_LAGOA = 58;
export const J_LAGOA = F("lagoa", 5) + 0.1;
export const J_ARVORE = palavraFala("arvore", 7, "pula");
export const PICO_ARVORE = FA("arvore", 8) - 0.4;
export const POUSO_ARVORE = F("arvore", 9) + 0.1;
export const SOBE_TORRE = F("topo", 6) + 2.1;
export const J_ARCO = F("topo", 8) + 0.1;
export const PICO_ARCO = F("topo", 10) - 0.05;
export const POUSO_ARCO = F("topo", 11) + 0.3;
export const TORRE = { x: 183, z: -2 };
export const ROXO_LOC: V = [131, 35, -6];
const ESQ = -3.2;
const baseBubu = (t: number): V => {
  if (t < J_LAGOA) return [BUBU_LAGOA, 4.32, 0];
  if (t < J_LAGOA + 0.7) {
    const s = (t - J_LAGOA) / 0.7;
    return [BUBU_LAGOA + (53 - BUBU_LAGOA) * s, 4.32 + (chao(53) - 4.32) * s + 4 * 3 * s * (1 - s), 0];
  }
  if (t < C("musica_pula").de) return [53, chao(53), 0];
  const x = lumiX(t - 0.3) + ESQ;
  return [x, chao(x), 0];
};
export const bubuPos = (t: number): V => {
  // Na abertura, o Bubu aparece com o título e sai pulando
  if (t < 5) return [-3.4 - liso(t, 4.4, 5) * 6, chao(-3) + Math.abs(Math.sin(t * 3.2)) * 0.5 + liso(t, 4.4, 5) * 22, 0];
  const b = baseBubu(t);
  // Pulo da árvore
  if (t >= J_ARVORE && t < POUSO_ARVORE) {
    const alvo: V = [ROXO_LOC[0] - 0.3, ROXO_LOC[1] - 1.6, ROXO_LOC[2]];
    if (t < PICO_ARVORE) {
      const s = (t - J_ARVORE) / (PICO_ARVORE - J_ARVORE);
      return lerp(b, alvo, 1 - (1 - s) ** 2.4);
    }
    const s = (t - PICO_ARVORE) / (POUSO_ARVORE - PICO_ARVORE);
    return lerp(alvo, b, s ** 2.2);
  }
  // Sobe na torre e pula até o alto do arco-íris
  const topoTorre: V = [TORRE.x, TOPO_Y + 3, TORRE.z];
  if (t >= SOBE_TORRE - 0.6 && t < J_ARCO) {
    const s = liso(t, SOBE_TORRE - 0.6, SOBE_TORRE);
    const p = lerp(b, topoTorre, s);
    return [p[0], p[1] + 4 * 2.5 * s * (1 - s), p[2]];
  }
  if (t >= J_ARCO && t < POUSO_ARCO) {
    const alvo: V = [ARCO.x, ARCO.y + ARCO.r[4] + 3.2, ARCO.z];
    if (t < PICO_ARCO) {
      const s = (t - J_ARCO) / (PICO_ARCO - J_ARCO);
      const p = lerp(topoTorre, alvo, 1 - (1 - s) ** 1.7);
      return [p[0], p[1] + 14 * Math.sin(Math.PI * s) * 0.4, p[2]];
    }
    const s = (t - PICO_ARCO) / (POUSO_ARCO - PICO_ARCO);
    return lerp(alvo, b, s ** 1.8);
  }
  return [b[0], b[1] + hopBubu(t), b[2]];
};
const hopBubu = (t: number) => {
  const m = musicaEm(t);
  const v = Math.abs(lumiX(t + 0.1 - 0.3) - lumiX(t - 0.1 - 0.3)) / 0.2;
  const parado = festa().reduce((a, f) => a + hop(t, f, 1.3), 0);
  if (t < C("musica_pula").de && t > J_LAGOA) return parado;
  if (m && m.id !== "musica_tema") {
    const b = (t - m.de - (m.fase ?? 0)) / (m.periodo ?? BATIDA);
    return Math.abs(Math.sin(b * Math.PI)) * (m.id === "musica_pula" ? 1.5 : 1.0) * janela(t, m.de + 0.3, m.de + 1, m.ate - 1.5, m.ate - 0.4);
  }
  return Math.abs(Math.sin(t * 6.2)) * 1.1 * liso(v, 0.2, 0.8) + parado;
};
export const bubuVisivel = (t: number) => t < 5 || t > C("chuva").de;

// ---------- Arco-íris ----------
export const ARCO = { x: 110, y: 0, z: -42, r: [72, 69.8, 67.6, 65.4, 63.2] };
export const CORES_ARCO = [0xff3b3b, 0xffc928, 0x3bdc5a, 0x3b8bff, 0xa44bff];
const ANG = [28, 41, 54, 67, 90].map((g) => (g * Math.PI) / 180);
export const LARGURA_VAO = (4.6 * Math.PI) / 180;
export const anguloVao = ANG;
export const vaoPos = (i: number): V => [ARCO.x + Math.cos(ANG[i]) * ARCO.r[i], ARCO.y + Math.sin(ANG[i]) * ARCO.r[i], ARCO.z];
const QUEBRA = () => F("chuva", 6) - 0.2;
export const quebraEm = QUEBRA;
const LOCAIS: V[] = [[22.4, altura(22, 0) + 0.85, -0.6], [33.4, altura(33, 0) + 0.85, -0.6], [BUBU_LAGOA, 3.65, 0], [107.2, altura(107, 0) + 0.85, -0.6], ROXO_LOC];
const NOMES = [["vermelho", "#ff4a4a"], ["amarelo", "#ffd23b"], ["verde", "#46e36b"], ["azul", "#4a9bff"], ["roxo", "#b566ff"]];
export const BLOCOS = NOMES.map(([nome, css], i) => ({ nome, css, q: QUEBRA() + i * 0.55, cor: CORES_ARCO[i] }));
const PEGA = [F("busca", 1), F("busca", 4), F("lagoa", 6) + 0.3, F("floresta", 1), PICO_ARVORE];
export const pegaEm = (i: number) => PEGA[i];
const PREENCHE = [1, 2, 3, 4].map((k) => F("topo", k) + 1.2);
export const preencheEm = (i: number) => (i < 4 ? PREENCHE[i] : PICO_ARCO);
const orbita = (i: number, t: number): V => {
  const p = lumiPos(t - 0.12);
  const a = t * 1.3 + (i * Math.PI * 2) / 5;
  return [p[0] + Math.cos(a) * 1.55, p[1] + 3.75 + Math.sin(t * 2.2 + i) * 0.14, p[2] + Math.sin(a) * 1.25];
};
export const blocoEstado = (i: number, t: number): { p: V; s: number; v: boolean } => {
  const { q } = BLOCOS[i];
  const pega = PEGA[i];
  const pre = preencheEm(i);
  if (t < q || t >= pre) return { p: LOCAIS[i], s: 0, v: false };
  if (t < q + 2.3) {
    const s = (t - q) / 2.3;
    const e = s * s;
    const mid: V = [(vaoPos(i)[0] + LOCAIS[i][0]) / 2, vaoPos(i)[1] + 5, (vaoPos(i)[2] + LOCAIS[i][2]) / 2];
    const a = lerp(vaoPos(i), mid, e), b = lerp(mid, LOCAIS[i], e);
    return { p: lerp(a, b, e), s: 2, v: true };
  }
  if (t < pega) return { p: [LOCAIS[i][0], LOCAIS[i][1] + 0.12 * Math.sin(t * 2.4 + i), LOCAIS[i][2]], s: i === 2 ? 1.25 : 1.5, v: true };
  if (i === 4) {
    if (t < POUSO_ARVORE) { const b = bubuPos(t); return { p: [b[0], b[1] + 2.5, b[2]], s: 1.2, v: true }; }
    if (t >= SOBE_TORRE - 0.6) { const b = bubuPos(t); return { p: [b[0], b[1] + 2.5, b[2]], s: 1.0, v: true }; }
  }
  if (i < 4 && t >= F("topo", i + 1) + 0.1) {
    const m = (t - F("topo", i + 1) - 0.1) / 1.1;
    const e = m * m * (3 - 2 * m);
    const a = lerp(orbita(i, t), vaoPos(i), e);
    return { p: [a[0], a[1] + Math.sin(e * Math.PI) * 6, a[2]], s: 0.62 + 1.4 * e, v: true };
  }
  const base = i === 4 ? bubuPos(POUSO_ARVORE) : LOCAIS[i];
  return { p: lerp(base, orbita(i, t), liso(t, i === 4 ? POUSO_ARVORE : pega, (i === 4 ? POUSO_ARVORE : pega) + 0.75)), s: 0.62 + 0.8 * (1 - liso(t, pega, pega + 0.75)), v: true };
};
export const arcoCompleto = (t: number) => liso(t, PICO_ARCO, PICO_ARCO + 0.6);

// ---------- Tempo e chuva ----------
export const nublado = (t: number) => janela(t, C("chuva").de - 0.2, C("chuva").de, F("chuva", 1) + 0.5, F("chuva", 1) + 3);
export const chuva = (t: number) => janela(t, C("chuva").de - 0.2, C("chuva").de, F("chuva", 1) - 0.3, F("chuva", 1) + 1.6);
export const relampago = (t: number) => {
  const d = t - (F("chuva", 0) + 1.5);
  return d > 0 && d < 0.5 ? Math.exp(-d * 9) * (0.7 + 0.3 * Math.sin(d * 70)) : 0;
};
export const ventania = (t: number) => janela(t, F("chuva", 4), F("chuva", 4) + 0.6, F("chuva", 6) + 2, F("chuva", 7));

// ---------- Boca ----------
const palavrasDe = (q: string, sMus: (id: string) => boolean): Palavra[] => CENAS.flatMap((c) => [...(c.palavras && sMus(c.id) ? c.palavras : []), ...(c.falas ?? []).filter((f) => f.quem === q).flatMap((f) => f.palavras)]);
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
export const bocaLumi = bocaDe(palavrasDe("L", () => true));
export const bocaBubu = bocaDe(palavrasDe("B", () => false)); // quem canta é a Lumi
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

// ---------- Textos na tela ----------
export const CONTAGEM: [number, string][] = [
  [palavraFala("busca", 2, "um"), "1"], [palavraFala("busca", 5, "dois"), "2"],
  [palavraFala("arvore", 7, "um"), "1"], [palavraFala("arvore", 7, "dois"), "2"], [palavraFala("arvore", 7, "três"), "3"],
  [palavraFala("topo", 7, "um"), "1"], [palavraFala("topo", 7, "dois"), "2"], [palavraFala("topo", 7, "três"), "3"],
];
export const POP: [number, string, string][] = [
  ...BLOCOS.map((b): [number, string, string] => [palavraFala("chuva", 3, b.nome), b.nome, b.css]),
  [palavraFala("busca", 1, "vermelho"), "vermelho", BLOCOS[0].css], [palavraFala("busca", 4, "amarelo"), "amarelo", BLOCOS[1].css],
  [palavraFala("floresta", 1, "azul"), "azul", BLOCOS[3].css], [palavraFala("arvore", 8, "roxo"), "roxo", BLOCOS[4].css],
  [F("topo", 1), "vermelho", BLOCOS[0].css], [F("topo", 2), "amarelo", BLOCOS[1].css], [F("topo", 3), "verde", BLOCOS[2].css], [F("topo", 4), "azul", BLOCOS[3].css],
];
