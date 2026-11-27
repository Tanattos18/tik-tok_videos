import transcript from "../public/transcript.json";

export type Palavra = { text: string; start: number; end: number };
export const PALAVRAS = transcript as Palavra[];
// Início de cada frase da narração (do transcript) = início de cada cena (17 cenas):
// 0 gancho (rosto+coração), 1 Dona Lúcia no parque, 2 berço (coração antes de nascer), 3 linha da vida, 4 dormindo/correndo/medo,
// 5 cem mil por dia, 6 Maracanã, 7 um ano, 8 dez anos, 9 vinte, 10 quarenta, 11 sessenta, 12 setenta e sete,
// 13 catorze voltas no Brasil, 14 sem pedir nada, 15 comenta BATEU, 16 loop
export const CENAS = [0, 2.6, 5.3, 8.4, 10.75, 13.85, 16.5, 19.55, 21.95, 25.05, 28.05, 30.6, 33.45, 36.7, 40.9, 43.2, 45.95];
export const L = (i: number) => CENAS[i];
export const DURACAO = Math.ceil((PALAVRAS[PALAVRAS.length - 1].end + 1.4) * 30) / 30;
export const cenaEm = (t: number) => { let k = 0; while (k + 1 < CENAS.length && CENAS[k + 1] <= t) k++; return k; };
