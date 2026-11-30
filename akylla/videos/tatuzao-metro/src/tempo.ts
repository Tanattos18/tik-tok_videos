import transcript from "../public/transcript.json";

// Tempos do tatuzao-metro: início de cada frase da narração e das 16 cenas.
export type Palavra = { text: string; start: number; end: number };
export const PALAVRAS = transcript as Palavra[];
// Cena k: 0 Brunel e o verme (close), 1 estaleiro de Londres, 2 verme na madeira, 3 lousa cava+protege, 4 patente 1818,
// 5 túnel sob o Tâmisa 1825, 6 o rio invade, 7 túnel aberto 1843, 8 abrir o tatuzão, 9 a roda gira, 10 pistões,
// 11 o anel novo, 12 roda vs prédio, 13 tudo nasceu de um verme, 14 comenta VERME, 15 volta ao começo
export const CENAS = [0, 3.685, 6.59, 10.79, 13.979, 17.305, 21.857, 27.376, 31.224, 33.675, 36.489, 40.791, 44.003, 49.635, 51.654, 53.6];
export const DURACAO = Math.ceil((PALAVRAS[PALAVRAS.length - 1].end + 1.5) * 30) / 30;
export const cenaEm = (t: number) => { let k = 0; while (k + 1 < CENAS.length && CENAS[k + 1] <= t) k++; return k; };
export const fala = (t: number) => { const p = PALAVRAS.find((w) => t >= w.start && t <= w.end); return p ? 0.3 + 0.7 * Math.abs(Math.sin((t - p.start) * 18)) : 0; };
