import transcript from "../public/transcript.json";

export type Palavra = { text: string; start: number; end: number };
export const PALAVRAS = transcript as Palavra[];
// Início de cada frase da narração (18 frases, do transcript):
// 0 rei riu, 1 inventor, 2 um grão, 3 dois/quatro, 4 dobrando, 5 casa 20 (13 kg), 6 casa 30 (caminhão), 7 casa 40 (navio),
// 8 casa 50 (14 milhões t), 9 Brasil colhe, 10 casa 64, 11 tabuleiro todo, 12 600 anos, 13 cobrir o Brasil, 14 só na imaginação,
// 15 rei devia pagar, 16 comenta ARROZ, 17 loop
export const CENAS = [0.2, 2.65, 5.4, 7.18, 9.81, 13.04, 15.43, 18.98, 23.04, 26.51, 29.15, 32.35, 36.33, 39.61, 43.62, 47.33, 49.51, 51.95];
export const L = (i: number) => CENAS[i];
export const DURACAO = Math.ceil((PALAVRAS[PALAVRAS.length - 1].end + 1.4) * 30) / 30;
export const cenaEm = (t: number) => { let k = 0; while (k + 1 < CENAS.length && CENAS[k + 1] <= t) k++; return k; };
export const X = (g: number) => g * 400;
