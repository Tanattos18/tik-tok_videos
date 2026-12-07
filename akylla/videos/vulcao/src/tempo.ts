import transcript from "../public/transcript.json";

// Tempos do vídeo "vulcao" (Harry Truman e o Monte Santa Helena). Cenas (k): 0 abertura (rosto do Harry), 1 pousada no lago,
// 2 o vulcão acorda (calendário), 3 evacuação, 4 cama no porão, 5 corte: magma subindo, 6 o calombo, 7 refrigerante sacudido,
// 8 corte: pressão, 9 relógio 8:32 e a rachadura, 10 o deslizamento, 11 a explosão lateral, 12 a perda de 400 m (Pão de Açúcar),
// 13 depois (Harry soterrado), 14 volta ao começo (igual à 0).
export type Palavra = { text: string; start: number; end: number };
export const PALAVRAS = transcript as Palavra[];
export const CENAS = [0, 4.128, 8.385, 13.176, 14.756, 16.968, 20.532, 24.425, 28.183, 31.985, 36.709, 39.977, 44.814, 49.344, 53.192];
export const L = (i: number) => CENAS[i];
export const DURACAO = Math.ceil((PALAVRAS[PALAVRAS.length - 1].end + 1.4) * 30) / 30;
export const cenaEm = (t: number) => { let k = 0; while (k + 1 < CENAS.length && CENAS[k + 1] <= t) k++; return k; };
export const fala = (t: number) => { const p = PALAVRAS.find((w) => t >= w.start && t <= w.end); return p ? 0.3 + 0.7 * Math.abs(Math.sin((t - p.start) * 18)) : 0; };
