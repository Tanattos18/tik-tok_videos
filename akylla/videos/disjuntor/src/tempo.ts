import transcript from "../public/transcript.json";

// Tempos do disjuntor: início de cada linha da narração (do transcript) e das 18 cenas.
export type Palavra = { text: string; start: number; end: number };
export const PALAVRAS = transcript as Palavra[];
export const LINHAS = [0.2, 4.83, 9.08, 13.79, 18.58, 21.95, 27.1, 31.9, 34.37, 39.39, 43.42, 48.38, 52.31, 57.0, 62.22, 66.84, 72.84, 76.53, 80.64, 84.37];
export const L = (i: number) => LINHAS[i];
// Cena k: 0 quarto 1924 (fusível queima), 1 fábrica Stotz, 2 casa + fusível, 3 curto derrete o fio, 4 lixo de fusíveis, 5 lousa da ideia,
// 6 patente, 7 quadro de luz abre, 8 cozinha (sobrecarga), 9 por dentro: lâmina, 10 curto na tomada, 11 por dentro: ímã,
// 12 duas proteções, 13 Brasil: barras, 14 três por dia, 15 "está trabalhando", 16 disjuntor maior, 17 volta ao começo
export const CENAS = [0, 4.83, 9.08, 13.79, 18.58, 21.95, 27.1, 31.9, 34.37, 39.39, 52.31, 57.0, 62.22, 66.84, 72.84, 76.53, 80.64, 84.37];
export const DURACAO = Math.ceil((PALAVRAS[PALAVRAS.length - 1].end + 1.4) * 30) / 30;
export const cenaEm = (t: number) => { let k = 0; while (k + 1 < CENAS.length && CENAS[k + 1] <= t) k++; return k; };
const lim = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
// início da palavra `txt` (a n-ésima ocorrência, a partir de 0)
export const tw = (txt: string, n = 0) => { const ps = PALAVRAS.filter((w) => lim(w.text) === lim(txt)); return (ps[n] ?? PALAVRAS[0]).start; };
export const fala = (t: number) => { const p = PALAVRAS.find((w) => t >= w.start && t <= w.end); return p ? 0.3 + 0.7 * Math.abs(Math.sin((t - p.start) * 18)) : 0; };
