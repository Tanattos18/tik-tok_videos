import transcript from "../public/transcript.json";

// Tempos do bateria-carro: início de cada frase da narração (do transcript) e das 14 cenas.
export type Palavra = { text: string; start: number; end: number };
export const PALAVRAS = transcript as Palavra[];
export const LINHAS = [0.2, 3.97, 9.74, 14.85, 17.67, 22.77, 28.47, 32.36, 34.85, 36.36, 39.36, 44.45, 47.24, 50.88, 53.87, 57.43];
export const L = (i: number) => LINHAS[i];
// Cena k começa em CENAS[k]: 0 rua (gancho), 1 manivela, 2 coice, 3 cama, 4 Leland, 5 Kettering, 6 motor de partida,
// 7 bateria por fora, 8 placas, 9 reação, 10 300 A e chuveiros, 11 partida, 12 hoje, 13 volta ao começo
export const CENAS = [0, 3.97, 9.74, 14.85, 17.67, 22.77, 28.47, 32.36, 36.36, 39.36, 44.45, 50.88, 53.87, 57.43];
export const DURACAO = Math.ceil((PALAVRAS[PALAVRAS.length - 1].end + 1.4) * 30) / 30;
export const cenaEm = (t: number) => { let k = 0; while (k + 1 < CENAS.length && CENAS[k + 1] <= t) k++; return k; };
export const fala = (t: number) => { const p = PALAVRAS.find((w) => t >= w.start && t <= w.end); return p ? 0.3 + 0.7 * Math.abs(Math.sin((t - p.start) * 18)) : 0; };
// início da primeira palavra (que começa com `txt`) depois de `depois`
export const quando = (txt: string, depois = 0) => PALAVRAS.find((p) => p.start >= depois && p.text.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "").startsWith(txt))?.start ?? depois;
