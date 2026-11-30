import transcript from "../public/transcript.json";

export type Palavra = { text: string; start: number; end: number };
export const PALAVRAS = transcript as Palavra[];
// Início de cada linha da narração (17 linhas, do transcript):
// 0 imagine, 1 João Pessoa-Acre, 2 ano-luz 43 m, 3 cadê o Sistema Solar, 4 metade do caminho, 5 estrela 180 m, 6 dois campos,
// 7 o Sol, 8 invisível, 9 Terra vírus, 10 Netuno 4 cm, 11 palma da mão, 12 país de 4 mil km, 13 pode ser maior,
// 14 pontinho, 15 comenta GALÁXIA, 16 loop
export const CENAS = [0.2, 3.022, 7.093, 9.857, 12.366, 15.269, 18.519, 20.785, 23.491, 25.306, 27.919, 32.199, 34.002, 36.454, 39.252, 41.831, 44.201];
export const L = (i: number) => CENAS[i];
export const DURACAO = Math.ceil((PALAVRAS[PALAVRAS.length - 1].end + 1.4) * 30) / 30;
export const X = (g: number) => g * 400;
