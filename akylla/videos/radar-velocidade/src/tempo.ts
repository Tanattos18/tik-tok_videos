import transcript from "../public/transcript.json";

// radar-velocidade: início de cada frase da narração (do transcript) = início de cada uma das 17 cenas.
export type Palavra = { text: string; start: number; end: number };
export const PALAVRAS = transcript as Palavra[];
export const LINHAS = [0.2, 3.75, 10.09, 14.61, 18.59, 22.95, 26.78, 30.47, 32.84, 38.27, 43.43, 47.0, 51.19, 56.09, 60.55, 63.77, 69.32];
export const L = (i: number) => LINHAS[i];
// 0 pista (gancho), 1 Gatsonides, 2 curva, 3 dois pontos, 4 polícia, 5 empresa 1958, 6 pesadelo, 7 mergulho no asfalto,
// 8 laços, 9 campo muda, 10 dois instantes, 11 conta, 12 flash, 13 Inmetro, 14 não perdoa, 15 não adivinha, 16 volta ao começo
export const CENAS = [0, ...LINHAS.slice(1)];
export const DURACAO = Math.ceil((PALAVRAS[PALAVRAS.length - 1].end + 1.4) * 30) / 30;
export const cenaEm = (t: number) => { let k = 0; while (k + 1 < CENAS.length && CENAS[k + 1] <= t) k++; return k; };
export const fala = (t: number) => { const p = PALAVRAS.find((w) => t >= w.start && t <= w.end); return p ? 0.3 + 0.7 * Math.abs(Math.sin((t - p.start) * 18)) : 0; };
