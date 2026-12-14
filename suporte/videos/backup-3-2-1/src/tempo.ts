import transcript from "../public/transcript.json";

// Tempos do backup-3-2-1: início das 13 cenas.
export type Palavra = { text: string; start: number; end: number };
export const PALAVRAS = transcript as Palavra[];
// Cena k: 0 problema, 1 por dentro (3D), 2 regra 3-2-1, 3 passo 1 (3 cópias), 4 se uma falhar, 5 passo 2 (2 tipos), 6 HD externo + nuvem,
// 7 passo 3 (1 fora), 8 nuvem ou casa, 9 incêndio/roubo, 10 teste, 11 resumo, 12 fecho
export const CENAS = [0, 5.11, 18.74, 23.58, 30.49, 33.63, 37.2, 43.81, 46.98, 50.7, 55.5, 60.84, 66.06];
export const DURACAO = Math.ceil((PALAVRAS[PALAVRAS.length - 1].end + 1.4) * 30) / 30;
export const cenaEm = (t: number) => { let k = 0; while (k + 1 < CENAS.length && CENAS[k + 1] <= t) k++; return k; };
export const fala = (t: number) => { const p = PALAVRAS.find((w) => t >= w.start && t <= w.end); return p ? 0.3 + 0.7 * Math.abs(Math.sin((t - p.start) * 18)) : 0; };
