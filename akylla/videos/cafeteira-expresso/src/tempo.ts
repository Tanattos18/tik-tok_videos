import transcript from "../public/transcript.json";

// Tempos do cafeteira-expresso: início de cada frase da narração (calculado do transcript) e das 16 cenas.
export type Palavra = { text: string; start: number; end: number };
export const PALAVRAS = transcript as Palavra[];
export const LINHAS = [0.2, 4.61, 8.16, 10.49, 14.96, 18.04, 21.95, 25.48, 29.18, 31.61, 35.89, 40.69, 44.24, 50.08, 53.36, 55.43];
export const L = (i: number) => LINHAS[i];
// Cena k começa em CENAS[k]: 0 bar 1901 (cliente de careta), 1 caldeira a vapor, 2 café queimado, 3 Gaggia em Milão, 4 a mola,
// 5 a alavanca, 6 a crema, 7 nove bar no manômetro, 8 abrir a máquina, 9 água quente e pó, 10 pressão, 11 óleo vira crema,
// 12 Faema 1961, 13 bares do mundo, 14 o acaso (dado), 15 volta ao começo
export const CENAS = [0, 4.61, 8.16, 10.49, 14.96, 18.04, 21.95, 25.48, 29.18, 31.61, 35.89, 40.69, 44.24, 50.08, 53.36, 55.43];
export const DURACAO = Math.ceil((PALAVRAS[PALAVRAS.length - 1].end + 1.5) * 30) / 30;
export const cenaEm = (t: number) => { let k = 0; while (k + 1 < CENAS.length && CENAS[k + 1] <= t) k++; return k; };
export const fala = (t: number) => { const p = PALAVRAS.find((w) => t >= w.start && t <= w.end); return p ? 0.3 + 0.7 * Math.abs(Math.sin((t - p.start) * 18)) : 0; };
