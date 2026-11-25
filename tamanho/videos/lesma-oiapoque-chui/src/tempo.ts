import transcript from "../public/transcript.json";

export type Palavra = { text: string; start: number; end: number };
export const PALAVRAS = transcript as Palavra[];
// Cenas: 0 Tito na escola, 1 lesma sai do Oiapoque, 2 destino Chuí (mapa), 3 4.200 km (mapa), 4 carro, 5 pessoa a pé,
// 6 lesma 48 m/h, 7 um dia, 8 um ano (mapa), 9 cinco anos (mapa), 10 quase dez anos (mapa), 11 chega ao Chuí,
// 12 só na imaginação, 13 foge do sol, 14 pergunta, 15 quase dez anos, 16 e o Tito
export const CENAS = [0, 3.0, 6.0, 9.5, 13.4, 16.5, 19.8, 24.4, 27.0, 29.4, 32.1, 35.5, 39.0, 41.1, 45.6, 48.6, 50.2];
export const L = (i: number) => CENAS[i];
export const DURACAO = Math.ceil((PALAVRAS[PALAVRAS.length - 1].end + 1.4) * 30) / 30;
export const cenaEm = (t: number) => { let k = 0; while (k + 1 < CENAS.length && CENAS[k + 1] <= t) k++; return k; };
