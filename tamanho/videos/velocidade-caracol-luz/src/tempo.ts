import transcript from "../public/transcript.json";

export type Palavra = { text: string; start: number; end: number };
export const PALAVRAS = transcript as Palavra[];
// Cenas: 0 SP+Dani, 1 estrada SP-Rio, 2 caracol perto, 3 pessoa, 4 carro, 5 avião, 6 foguete, 7 "parece o limite", 8 a luz, 9 luz SP-Rio, 10 passinho x 750, 11 loop
export const CENAS = [0, 2.6, 9.4, 12.0, 17.7, 20.3, 22.5, 26.4, 29.4, 32.9, 37.4, 42.4];
export const L = (i: number) => CENAS[i];
export const DURACAO = Math.ceil((PALAVRAS[PALAVRAS.length - 1].end + 1.4) * 30) / 30;
export const cenaEm = (t: number) => { let k = 0; while (k + 1 < CENAS.length && CENAS[k + 1] <= t) k++; return k; };
export const fala = (t: number) => { const p = PALAVRAS.find((w) => t >= w.start && t <= w.end); return p ? 0.3 + 0.7 * Math.abs(Math.sin((t - p.start) * 18)) : 0; };
