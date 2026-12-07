import transcript from "../public/transcript.json";

// Tempos do pc-lento-inicializacao: início das 11 cenas.
export type Palavra = { text: string; start: number; end: number };
export const PALAVRAS = transcript as Palavra[];
// Cena k: 0 problema, 1 por dentro (3D), 2 três passos, 3 passo 1 (Ctrl+Shift+Esc), 4 aba de inicialização, 5 passo 2 (impacto alto),
// 6 botão direito > Desativar, 7 não apaga / na dúvida não mexa, 8 passo 3 (reiniciar), 9 pronto, 10 fecho
export const CENAS = [0, 5.23, 18.15, 20.51, 26.02, 31.77, 36.0, 40.39, 47.46, 50.74, 56.25];
export const DURACAO = Math.ceil((PALAVRAS[PALAVRAS.length - 1].end + 1.4) * 30) / 30;
export const cenaEm = (t: number) => { let k = 0; while (k + 1 < CENAS.length && CENAS[k + 1] <= t) k++; return k; };
export const fala = (t: number) => { const p = PALAVRAS.find((w) => t >= w.start && t <= w.end); return p ? 0.3 + 0.7 * Math.abs(Math.sin((t - p.start) * 18)) : 0; };
