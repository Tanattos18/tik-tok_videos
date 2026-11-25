import transcript from "../public/transcript.json";

// Tempos do bateria-carro: início de cada frase da narração (calculado do transcript) e das 19 cenas.
export type Palavra = { text: string; start: number; end: number };
export const PALAVRAS = transcript as Palavra[];
export const LINHAS = [0.2, 4.25, 10.5, 14.38, 19.7, 22.5, 26.74, 31.89, 36.34, 39.02, 41.5, 45.1, 49.22, 53.65, 57.29, 60.9, 66.01, 70.06];
export const L = (i: number) => LINHAS[i];
// Cena k começa em CENAS[k]: 0 Carter com a mão no queixo, 1 Detroit, 2 girando a manivela, 3 o tranco, 4 a mulher e o carro enguiçado,
// 5 o acidente, 6 hospital/Leland, 7 Leland e Kettering, 8 Cadillac 1912, 9 bateria forte, 10 capô e bateria sobe, 11 placas no ácido,
// 12 elétrons e lâmpada, 13 motor de partida 300 A, 14 doze chuveiros, 15 alternador repõe, 16 Planté 1859, 17 Brasil hoje, 18 final (loop)
export const CENAS = [0, 4.25, 7.5, 10.5, 14.38, 19.7, 22.5, 26.74, 31.89, 36.34, 39.02, 41.5, 45.1, 49.22, 53.65, 57.29, 60.9, 66.01, 70.06];
export const DURACAO = Math.ceil((PALAVRAS[PALAVRAS.length - 1].end + 1.4) * 30) / 30;
export const cenaEm = (t: number) => { let k = 0; while (k + 1 < CENAS.length && CENAS[k + 1] <= t) k++; return k; };
export const fala = (t: number) => { const p = PALAVRAS.find((w) => t >= w.start && t <= w.end); return p ? 0.3 + 0.7 * Math.abs(Math.sin((t - p.start) * 18)) : 0; };
