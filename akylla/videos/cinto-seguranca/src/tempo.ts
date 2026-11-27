import transcript from "../public/transcript.json";

// Tempos do cinto-seguranca: início de cada frase da narração (do transcript) e das 14 cenas.
export type Palavra = { text: string; start: number; end: number };
export const PALAVRAS = transcript as Palavra[];
// Cenas: 0 gancho (Bohlin + cinto), 1 Suécia 1959 Volvo, 2 cinto antigo (faixa só), 3 batida, 4 faixa em V, 5 patente aberta,
// 6 um milhão de vidas, 7 abrir o cinto, 8 carretel e roda dentada, 9 puxa devagar, 10 freada: a esfera rola,
// 11 a trava prende a roda, 12 barra firme segura no banco, 13 comentário (volta ao começo)
export const CENAS = [0, 3.65, 10.59, 13.78, 18.08, 21.69, 26.61, 31.27, 33.27, 36.14, 39.07, 42.2, 45.37, 49.7];
export const DURACAO = Math.ceil((PALAVRAS[PALAVRAS.length - 1].end + 1.4) * 30) / 30;
export const cenaEm = (t: number) => { let k = 0; while (k + 1 < CENAS.length && CENAS[k + 1] <= t) k++; return k; };
export const fala = (t: number) => { const p = PALAVRAS.find((w) => t >= w.start && t <= w.end); return p ? 0.3 + 0.7 * Math.abs(Math.sin((t - p.start) * 18)) : 0; };
export const quando = (txt: string, depois = 0) => PALAVRAS.find((p) => p.start >= depois && p.text.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "").startsWith(txt))?.start ?? depois;
