import transcript from "../public/transcript.json";

// Tempos do motor-moto: início de cada frase da narração (calculado do transcript) e das 17 cenas (1 por frase).
export type Palavra = { text: string; start: number; end: number };
export const PALAVRAS = transcript as Palavra[];
export const LINHAS = [0.2, 4.21, 10.21, 16.62, 21.61, 26.95, 29.46, 34.35, 39.07, 45.45, 51.2, 54.25, 61.41, 64.74, 68.96, 72.91, 76.53];
export const L = (i: number) => LINHAS[i];
// Cena k: 0 rua/pedido, 1 Japão 1957, 2 Fujisawa, 3 alavanca, 4 Honda refaz, 5 abrir, 6 4 tempos, 7 virabrequim,
// 8 embreagem, 9 câmbio, 10 corrente, 11 4,5 cv, 12 Super Cub 1958, 13 100 milhões, 14 Brasil, 15 macarrão, 16 mão livre
export const CENAS = [0, ...LINHAS.slice(1)];
export const DURACAO = Math.ceil((PALAVRAS[PALAVRAS.length - 1].end + 1.4) * 30) / 30;
export const cenaEm = (t: number) => { let k = 0; while (k + 1 < CENAS.length && CENAS[k + 1] <= t) k++; return k; };
export const fala = (t: number) => { const p = PALAVRAS.find((w) => t >= w.start && t <= w.end); return p ? 0.3 + 0.7 * Math.abs(Math.sin((t - p.start) * 18)) : 0; };
