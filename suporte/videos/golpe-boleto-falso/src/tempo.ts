import transcript from "../public/transcript.json";

// Tempos do golpe-boleto-falso: início de cada frase da narração e das 12 cenas.
export type Palavra = { text: string; start: number; end: number };
export const PALAVRAS = transcript as Palavra[];
export const LINHAS = [0.2, 5.29, 9.81, 12.25, 16.56, 19.71, 25.44, 28.37, 34.38, 36.95, 39.85, 43.95];
export const L = (i: number) => LINHAS[i];
// Cena k: 0 e-mail com boleto (problema), 1 dinheiro desviado por dentro, 2 três passos, 3 passo 1 (beneficiário), 4 comparar com a empresa,
// 5 passo 2 (3 primeiros números), 6 banco diferente = alerta, 7 passo 3 (ligar), 8 não pague, 9 pronto, 10 fecho Akylla, 11 WhatsApp/loop
export const CENAS = [0, 5.29, 9.81, 12.25, 16.56, 19.71, 25.44, 28.37, 34.38, 36.95, 39.85, 43.95];
export const DURACAO = Math.ceil((PALAVRAS[PALAVRAS.length - 1].end + 1.4) * 30) / 30;
export const cenaEm = (t: number) => { let k = 0; while (k + 1 < CENAS.length && CENAS[k + 1] <= t) k++; return k; };
export const fala = (t: number) => { const p = PALAVRAS.find((w) => t >= w.start && t <= w.end); return p ? 0.3 + 0.7 * Math.abs(Math.sin((t - p.start) * 18)) : 0; };
