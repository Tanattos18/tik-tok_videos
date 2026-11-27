import transcript from "../public/transcript.json";

// Tempos do lampada-led: início de cada frase da narração (do transcript) e das 16 cenas.
export type Palavra = { text: string; start: number; end: number };
export const PALAVRAS = transcript as Palavra[];
// Cenas: 0 gancho (Nakamura + bônus), 1 Nichia, 2 LED vermelho/verde (falta o azul), 3 RGB sem azul, 4 chefes mandam parar,
// 5 1993 LED azul, 6 fortunas x bônus, 7 processo e Nobel, 8 abrir a lâmpada, 9 chip e corrente, 10 elétrons caem,
// 11 camada amarela, 12 filamento e calor, 13 9 W x 60 W, 14 menos de 1/6, 15 comentário (volta ao começo)
export const CENAS = [0, 4.53, 9.79, 13.78, 16.48, 19.51, 23.7, 27.18, 32.73, 34.82, 38.51, 43.19, 47.85, 52.34, 56.05, 58.47];
export const DURACAO = Math.ceil((PALAVRAS[PALAVRAS.length - 1].end + 1.4) * 30) / 30;
export const cenaEm = (t: number) => { let k = 0; while (k + 1 < CENAS.length && CENAS[k + 1] <= t) k++; return k; };
export const fala = (t: number) => { const p = PALAVRAS.find((w) => t >= w.start && t <= w.end); return p ? 0.3 + 0.7 * Math.abs(Math.sin((t - p.start) * 18)) : 0; };
// início da primeira palavra (que começa com `txt`) depois de `depois`
export const quando = (txt: string, depois = 0) => PALAVRAS.find((p) => p.start >= depois && p.text.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "").startsWith(txt))?.start ?? depois;
