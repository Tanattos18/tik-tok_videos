import transcript from "../public/transcript.json";

// Tempos do pulmao: 30 cortes (CENAS) e o grupo 3D de cada um (GRUPOS).
export type Palavra = { text: string; start: number; end: number };
export const PALAVRAS = transcript as Palavra[];
// 0 enfermaria de 1928, 1 vias aéreas (árvore), 2 alvéolo por dentro, 3 os 70 m² e o apartamento
export const CENAS = [0, 2.0, 3.1, 4.5, 6.1, 8.1, 9.8, 11.1, 12.4, 14.3, 15.7, 17.5, 19.2, 21.9, 22.7, 23.7, 24.9, 26.05, 27.3, 29.0, 32.0, 33.7, 35.2, 36.95, 38.3, 39.95, 41.28, 43.0, 44.4, 46.4];
export const GRUPOS = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 2, 3, 3, 3, 0, 0, 0, 0];
export const DURACAO = Math.ceil((PALAVRAS[PALAVRAS.length - 1].end + 1.4) * 30) / 30;
export const cenaEm = (t: number) => { let k = 0; while (k + 1 < CENAS.length && CENAS[k + 1] <= t) k++; return k; };
export const grupoEm = (t: number) => GRUPOS[cenaEm(t)];
export const PULMAO_LIGA = 15.7;  // a menina entra no pulmão de aço
export const O2 = 33.7;           // oxigênio passa pro sangue
export const CO2 = 35.2;          // gás carbônico sai
export const FOLHA = 36.95;       // a folha de 70 m² se abre
