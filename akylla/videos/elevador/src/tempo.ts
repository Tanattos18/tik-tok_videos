import transcript from "../public/transcript.json";

// Tempos do elevador: 34 cortes (CENAS) e o grupo 3D de cada um (GRUPOS).
export type Palavra = { text: string; start: number; end: number };
export const PALAVRAS = transcript as Palavra[];
// 0 salão da feira (Nova York, 1854), 1 poço do elevador por dentro, 2 balança (contrapeso x Fusca), 3 armazém antigo
export const CENAS = [0, 2.2, 3.6, 5.4, 7.0, 8.6, 10.0, 11.6, 13.0, 14.2, 15.4, 16.6, 17.9, 18.8, 20.0, 21.6, 23.1, 24.9, 26.6, 27.7, 29.9, 32.1, 34.0, 36.4, 38.0, 39.6, 41.2, 43.0, 44.9, 46.0, 47.1, 48.1, 49.1, 51.1, 52.8, 54.4];
export const GRUPOS = [0, 0, 0, 0, 0, 0, 0, 3, 3, 3, 3, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 2, 2, 0, 0, 0];
export const DURACAO = Math.ceil((PALAVRAS[PALAVRAS.length - 1].end + 1.4) * 30) / 30;
export const cenaEm = (t: number) => { let k = 0; while (k + 1 < CENAS.length && CENAS[k + 1] <= t) k++; return k; };
export const grupoEm = (t: number) => GRUPOS[cenaEm(t)];
// Marcos da história (segundos)
export const CORTE = 18.25;       // o machado corta a corda
export const ROMPE = 37.6;        // o cabo do elevador rompe
export const GARRA = 43.5;        // as garras mordem os trilhos
export const SOBE = 9.8;          // a plataforma sobe na feira
