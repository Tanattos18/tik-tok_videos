import transcript from "../public/transcript.json";

// Tempos do wifi-lento-escritorio: início de cada frase da narração e das 12 cenas.
export type Palavra = { text: string; start: number; end: number };
export const PALAVRAS = transcript as Palavra[];
export const LINHAS = [0.2, 5.03, 11.28, 13.5, 18.45, 21.31, 26.36, 29.1, 35.22, 38.91, 42.19, 46.29];
export const L = (i: number) => LINHAS[i];
// Cena k: 0 problema (Wi-Fi caindo), 1 por dentro (sinal bate nos obstáculos), 2 três passos, 3 passo 1 (roteador alto e no meio), 4 nunca no chão,
// 5 passo 2 (afastar micro-ondas e aquário), 6 três metros, 7 passo 3 (2º ponto com cabo), 8 repetidor, 9 pronto, 10 fecho Akylla, 11 WhatsApp/loop
export const CENAS = [0, 5.03, 11.28, 13.5, 18.45, 21.31, 26.36, 29.1, 35.22, 38.91, 42.19, 46.29];
export const DURACAO = Math.ceil((PALAVRAS[PALAVRAS.length - 1].end + 1.4) * 30) / 30;
export const cenaEm = (t: number) => { let k = 0; while (k + 1 < CENAS.length && CENAS[k + 1] <= t) k++; return k; };
export const fala = (t: number) => { const p = PALAVRAS.find((w) => t >= w.start && t <= w.end); return p ? 0.3 + 0.7 * Math.abs(Math.sin((t - p.start) * 18)) : 0; };
