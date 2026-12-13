import transcript from "../public/transcript.json";

// Tempos do vídeo "caixa-preta": início de cada frase (do transcript) e das 13 cenas.
export type Palavra = { text: string; start: number; end: number };
export const PALAVRAS = transcript as Palavra[];
export const LINHAS = [0.2, 4.39, 7.95, 11.84, 14.17, 18.32, 20.79, 24.29, 28.07, 31.53, 34.95];
export const L = (i: number) => LINHAS[i];
// 0 convés, 1 fundo do mar, 2 avião e radar, 3 navio e fone, 4 aviso quebrado, 5 robô, 6 caixa inteira, 7 camadas,
// 8 impacto, 9 fogo, 10 sinal e bateria, 11 destroços, 12 convés (volta ao começo)
export const CENAS = [0, 1.7, 4.3, 7.9, 11.7, 14.1, 18.2, 20.7, 24.2, 26.0, 28.0, 31.4, 34.9];
export const DURACAO = Math.ceil((PALAVRAS[PALAVRAS.length - 1].end + 1.2) * 30) / 30;
export const cenaEm = (t: number) => { let k = 0; while (k + 1 < CENAS.length && CENAS[k + 1] <= t) k++; return k; };
// momento (s) da primeira palavra que começa com `txt` depois de `de`
export const quando = (txt: string, de = 0) => PALAVRAS.find((p) => p.start >= de && p.text.toLowerCase().startsWith(txt))?.start ?? de;
export const fala = (t: number) => { const p = PALAVRAS.find((w) => t >= w.start && t <= w.end); return p ? 0.3 + 0.7 * Math.abs(Math.sin((t - p.start) * 18)) : 0; };
