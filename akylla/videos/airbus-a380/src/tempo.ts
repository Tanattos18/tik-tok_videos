import transcript from "../public/transcript.json";
import { liso } from "../../../base/mat";

// Tempos do vídeo "airbus-a380" (a estrada feita só para um avião). Cenas (k): 0 abertura (rosto do engenheiro + estrada),
// 1 fábricas (Inglaterra, Alemanha, Espanha), 2 porto (não cabe no avião de carga, navio), 3 mar e Pauillac, 4 rio, Bordeaux e a ponte,
// 5 Langon (caminhões e 50 m), 6 viaduto e a planta, 7 obras (cruzamentos e trechos novos), 8 240 km x Brasília–Goiânia,
// 9 noite com a vila acordada, 10 anos e 251 aviões, 11 volta ao começo (igual à 0).
export type Palavra = { text: string; start: number; end: number };
export const PALAVRAS = transcript as Palavra[];
export const CENAS = [0, 5.58, 10.05, 14.13, 17.62, 24.01, 30.07, 35.02, 39.6, 43.54, 48.07, 53.39];
export const L = (i: number) => CENAS[i];
export const DURACAO = Math.ceil((PALAVRAS[PALAVRAS.length - 1].end + 1.4) * 30) / 30;
export const cenaEm = (t: number) => { let k = 0; while (k + 1 < CENAS.length && CENAS[k + 1] <= t) k++; return k; };
// aviões contados junto da fala "duzentos e cinquenta e um aviões"
export const N_AVIOES = (t: number) => Math.round(251 * liso(t, 50.2, 52.6));
