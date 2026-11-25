import transcript from "../public/transcript.json";

export type Palavra = { text: string; start: number; end: number };
export const PALAVRAS = transcript as Palavra[];
// Início de cada frase da narração (do transcript) = início de cada cena (17 cenas):
// 0 loja/6 s, 1 Seu Nando, 2 régua 1,8 m, 3 duas empilhadas, 4 armazém 5 milhões, 5 pilha cresce, 6 mil = 2 Burj,
// 7 cinco mil = Everest, 8 espaço (100 km), 9 ISS (400 km), 10 faltam 5 milhões, 11 nove mil km, 12 mil Everests,
// 13 Brasil x2, 14 desaba (só na imaginação), 15 cinco milhões, 16 loop
export const CENAS = [0, 3.37, 6.85, 9.24, 11.72, 15.16, 18.04, 21.23, 24.1, 26.89, 30.27, 32.88, 35.48, 38.8, 41.55, 45.94, 48.67];
export const L = (i: number) => CENAS[i];
export const DURACAO = Math.ceil((PALAVRAS[PALAVRAS.length - 1].end + 1.4) * 30) / 30;
export const cenaEm = (t: number) => { let k = 0; while (k + 1 < CENAS.length && CENAS[k + 1] <= t) k++; return k; };
