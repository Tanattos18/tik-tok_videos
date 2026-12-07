import transcript from "../public/transcript.json";

// Tempos da plataforma-petroleo: 32 cortes (CENAS) e o grupo 3D de cada um (GRUPOS).
export type Palavra = { text: string; start: number; end: number };
export const PALAVRAS = transcript as Palavra[];
// 0 mar do Golfo do México 1947, 1 mar de hoje (FPSO), 2 corte da terra (mar, sal, reservatório), 3 convés do FPSO por dentro, 4 piscinas olímpicas
export const CENAS = [0, 2.2, 3.8, 5.86, 7.9, 10.02, 12.2, 14.87, 16.1, 17.63, 19.0, 20.68, 23.28, 25.65, 27.3, 29.3, 31.51, 33.0, 35.14, 36.7, 38.59, 40.3, 42.67, 44.58, 46.4, 48.2, 50.7, 52.5, 54.7, 55.9, 56.97, 58.5];
export const GRUPOS = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 2, 2, 1, 1, 2, 2, 3, 3, 1, 1, 3, 3, 1, 1, 4, 4, 0, 0];
export const DURACAO = Math.ceil((PALAVRAS[PALAVRAS.length - 1].end + 1.4) * 30) / 30;
export const cenaEm = (t: number) => { let k = 0; while (k + 1 < CENAS.length && CENAS[k + 1] <= t) k++; return k; };
export const grupoEm = (t: number) => GRUPOS[cenaEm(t)];
export const HELI = 44.6;     // o helicóptero pousa no heliponto
export const TANQUE = 40.3;   // o óleo começa a encher o tanque
export const POCOS = 54.7;    // as piscinas começam a encher
