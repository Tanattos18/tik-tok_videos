import transcript from "../public/transcript.json";

// Tempos do catalisador-historia: início de cada frase da narração (calculado do transcript) e das 15 cenas.
export type Palavra = { text: string; start: number; end: number };
export const PALAVRAS = transcript as Palavra[];
export const LINHAS = [0.2, 4.03, 8.25, 13.06, 17.62, 21.17, 25.38, 28.31, 32.6, 35.82, 38.3, 42.16, 45.7, 50.31, 57.58, 60.79, 65.52, 68.83, 73.98];
export const L = (i: number) => LINHAS[i];
// Cena k começa em CENAS[k] (0 rua/ladrão, 1 LA anos 50, 2 multidão, 3 escapamento, 4 oficina, 5 patente, 6 ninguém usou,
// 7 chumbo, 8 calendário, 9 elevador, 10 por dentro, 11 metais x ouro, 12 ladrão correndo, 13 fábrica no Brasil, 14 volta ao começo)
export const CENAS = [0, 4.03, 8.25, 13.06, 17.62, 21.17, 25.38, 28.31, 32.6, 35.82, 38.3, 57.58, 65.52, 68.83, 73.98];
export const DURACAO = Math.ceil((PALAVRAS[PALAVRAS.length - 1].end + 1.4) * 30) / 30;
export const cenaEm = (t: number) => { let k = 0; while (k + 1 < CENAS.length && CENAS[k + 1] <= t) k++; return k; };
// boca aberta enquanto a narração fala (usado de leve nos personagens que "pensam alto")
export const fala = (t: number) => { const p = PALAVRAS.find((w) => t >= w.start && t <= w.end); return p ? 0.3 + 0.7 * Math.abs(Math.sin((t - p.start) * 18)) : 0; };
