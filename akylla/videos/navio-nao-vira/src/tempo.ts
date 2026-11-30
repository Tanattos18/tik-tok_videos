import transcript from "../public/transcript.json";
import linhas from "./linhas.json";

// Tempos do navio-nao-vira: cada frase da narração (src/linhas.json, tirado do transcript) e cada palavra.
export type Palavra = { text: string; start: number; end: number };
export const PALAVRAS = transcript as Palavra[];
const LIN = linhas as { txt: string; ini: number; fim: number }[];
export const L = (i: number) => LIN[i].ini;
export const LF = (i: number) => LIN[i].fim;
export const DURACAO = Math.ceil((PALAVRAS[PALAVRAS.length - 1].end + 1.6) * 30) / 30;
const limpa = (s: string) => s.toLowerCase().normalize("NFD").replace(/[^a-z0-9]/g, "");
// início da primeira palavra que começa com `txt` depois de `depois`
export const quando = (txt: string, depois = 0) => PALAVRAS.find((p) => p.start >= depois && limpa(p.text).startsWith(limpa(txt)))?.start ?? depois;
