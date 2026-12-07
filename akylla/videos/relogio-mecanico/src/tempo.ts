import transcript from "../public/transcript.json";

// Tempos do relogio-mecanico: 33 cortes (CENAS) e o grupo 3D de cada um (GRUPOS).
export type Palavra = { text: string; start: number; end: number };
export const PALAVRAS = transcript as Palavra[];
// 0 mar à noite, 1 pedras, 2 navegador, 3 prêmio, 4 oficina, 5 mar de dia, 6 mecanismo, 7 estádios
export const CENAS = [0, 1.9, 4.15, 6.5, 8.0, 9.93, 11.6, 13.54, 15.1, 16.76, 18.4, 19.92, 21.6, 23.61, 25.4, 27.0, 29.2, 30.4, 31.72, 33.8, 35.82, 37.2, 38.78, 41.54, 43.8, 46.58, 48.6, 51.13, 52.8, 54.51, 56.2, 58.07, 60.2];
export const GRUPOS = [0, 0, 1, 1, 1, 2, 2, 3, 3, 4, 4, 4, 4, 5, 5, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 7, 7, 4, 0];
export const DURACAO = Math.ceil((PALAVRAS[PALAVRAS.length - 1].end + 1.4) * 30) / 30;
export const cenaEm = (t: number) => { let k = 0; while (k + 1 < CENAS.length && CENAS[k + 1] <= t) k++; return k; };
export const grupoEm = (t: number) => GRUPOS[cenaEm(t)];
// Relógio: o balanço oscila a 1,25 Hz (2,5 batidas por segundo); a roda do escape dá um passo a cada 0,4 s.
export const BATIDA = 0.4;
