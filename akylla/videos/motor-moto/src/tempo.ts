import transcript from "../public/transcript.json";

// Tempos do motor-moto: início de cada frase da narração e das 17 cenas (uma por frase).
export type Palavra = { text: string; start: number; end: number };
export const PALAVRAS = transcript as Palavra[];
export const LINHAS = [0.2, 4.51, 8.03, 12.61, 15.4, 17.9, 22.32, 27.18, 29.66, 33.79, 38.5, 43.92, 48.7, 51.68, 56.55, 60.51, 66];
export const L = (i: number) => LINHAS[i];
// 0 promessa, 1 Japão 1957, 2 Honda e Fujisawa, 3 engenheiros (por ano), 4 (por mês), 5 fábrica Suzuka, 6 Super Cub nas ruas,
// 7 abrir o motor, 8 cilindro e pistão, 9 virabrequim e corrente, 10 embreagem centrífuga, 11 câmbio sequencial,
// 12 simples e barato, 13 cem milhões, 14 mais produzido, 15 Brasil: CG x Gol, 16 final (volta ao começo)
export const CENAS = [0, 4.51, 8.03, 12.61, 15.4, 17.9, 22.32, 27.18, 29.66, 33.79, 38.5, 43.92, 48.7, 51.68, 56.55, 60.51, 66];
export const DURACAO = Math.ceil((PALAVRAS[PALAVRAS.length - 1].end + 1.4) * 30) / 30;
export const cenaEm = (t: number) => { let k = 0; while (k + 1 < CENAS.length && CENAS[k + 1] <= t) k++; return k; };
export const fala = (t: number) => { const p = PALAVRAS.find((w) => t >= w.start && t <= w.end); return p ? 0.3 + 0.7 * Math.abs(Math.sin((t - p.start) * 18)) : 0; };
