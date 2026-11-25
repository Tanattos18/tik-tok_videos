import transcript from "../public/transcript.json";

export type Palavra = { text: string; start: number; end: number };
export const PALAVRAS = transcript as Palavra[];
// Cenas: 0 Dona Cida no banho, 1 quinze minutos, 2 135 litros (baldes), 3 caixa d'água = 7 banhos, 4 um ano (49 caixas),
// 5 dez anos (490), 6 quarenta anos (2.000), 7 a conta não para, 8 75 anos (3,7 milhões de litros), 9 piscina olímpica,
// 10 uma piscina e meia, 11 só na imaginação, 12 chuveiro fraco, 13 banho de 5 min, 14 meia piscina, 15 resumo, 16 loop
export const CENAS = [0, 2.4, 5.6, 9.0, 12.2, 14.8, 17.4, 21.2, 22.8, 27.4, 30.2, 33.7, 35.8, 39.4, 43.2, 44.9, 48.8];
export const L = (i: number) => CENAS[i];
export const DURACAO = Math.ceil((PALAVRAS[PALAVRAS.length - 1].end + 1.4) * 30) / 30;
export const cenaEm = (t: number) => { let k = 0; while (k + 1 < CENAS.length && CENAS[k + 1] <= t) k++; return k; };
