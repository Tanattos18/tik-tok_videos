import transcript from "../public/transcript.json";

// Tempos do vídeo "pneu": início de cada frase (do transcript) e das 13 cenas.
export type Palavra = { text: string; start: number; end: number };
export const PALAVRAS = transcript as Palavra[];
export const LINHAS = [0.2, 2.91, 6.88, 11.29, 15.82, 18.87, 21.2, 25.81, 29.22, 32.45, 37.56];
export const L = (i: number) => LINHAS[i];
// 0 rua quente, 1 gosma, 2 oficina do Goodyear, 3 cadeia, 4 fogão, 5 bola elástica, 6 pneu inteiro, 7 camadas,
// 8 molde/prensa, 9 teia de moléculas, 10 dívida, 11 estrada, 12 rua (volta ao começo)
export const CENAS = [0, 2.9, 6.88, 9.48, 11.29, 15.82, 18.87, 21.2, 25.81, 29.22, 32.45, 35.0, 37.5];
export const DURACAO = Math.ceil((PALAVRAS[PALAVRAS.length - 1].end + 1.2) * 30) / 30;
export const cenaEm = (t: number) => { let k = 0; while (k + 1 < CENAS.length && CENAS[k + 1] <= t) k++; return k; };
// momento (s) da primeira palavra que começa com `txt` depois de `de`
export const quando = (txt: string, de = 0) => PALAVRAS.find((p) => p.start >= de && p.text.toLowerCase().startsWith(txt))?.start ?? de;
export const fala = (t: number) => { const p = PALAVRAS.find((w) => t >= w.start && t <= w.end); return p ? 0.3 + 0.7 * Math.abs(Math.sin((t - p.start) * 18)) : 0; };
