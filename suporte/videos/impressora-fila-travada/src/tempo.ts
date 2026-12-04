import transcript from "../public/transcript.json";

// Tempos do impressora-fila-travada: início de cada frase da narração e das 12 cenas.
export type Palavra = { text: string; start: number; end: number };
export const PALAVRAS = transcript as Palavra[];
export const LINHAS = [0.2, 4.83, 8.96, 11.97, 15.43, 19.39, 25.55, 30.72, 35.65, 38.14, 40.42, 44.45];
export const L = (i: number) => LINHAS[i];
// Cena k: 0 escritório (problema), 1 spooler por dentro, 2 três passos, 3 passo 1 (cancelar), 4 desligar a impressora,
// 5 passo 2 (services.msc, parar), 6 passo 3 (pasta PRINTERS), 7 seguro (originais ficam), 8 iniciar, 9 pronto, 10 fecho Akylla, 11 WhatsApp/loop
export const CENAS = [0, 4.83, 8.96, 11.97, 15.43, 19.39, 25.55, 30.72, 35.65, 38.14, 40.42, 44.45];
export const DURACAO = Math.ceil((PALAVRAS[PALAVRAS.length - 1].end + 1.4) * 30) / 30;
export const cenaEm = (t: number) => { let k = 0; while (k + 1 < CENAS.length && CENAS[k + 1] <= t) k++; return k; };
export const fala = (t: number) => { const p = PALAVRAS.find((w) => t >= w.start && t <= w.end); return p ? 0.3 + 0.7 * Math.abs(Math.sin((t - p.start) * 18)) : 0; };
