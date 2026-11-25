import transcript from "../public/transcript.json";

// Tempos do grao-a-galaxia: início de cada linha da narração (do transcript) e o mundo 3D de cada trecho.
export type Palavra = { text: string; start: number; end: number };
export const PALAVRAS = transcript as Palavra[];
export const LINHAS = [0.2, 2.58, 4.83, 7.87, 11.12, 13.85, 16.16, 19.05, 22.04, 26.98, 30.09, 34.51, 38.49, 42.01, 45.33, 48.24, 51.22, 55.16];
export const L = (i: number) => LINHAS[i];
export const DURACAO = Math.ceil((PALAVRAS[PALAVRAS.length - 1].end + 1.4) * 30) / 30;
// Mundos: 0 praia, 1 Terra, 2 Sol e Terra, 3 Sistema Solar, 4 Via Láctea (o último trecho volta à praia)
export const MUNDOS = [0, 16.16, 30.09, 34.51, 42.01, 55.16];
export const mundoEm = (t: number) => (t < 16.16 ? 0 : t < 30.09 ? 1 : t < 34.51 ? 2 : t < 42.01 ? 3 : t < 55.16 ? 4 : 0);
// Galáxia gira devagar; o marcador "você está aqui" gira junto (r = 26 mil anos-luz)
export const rotGal = (t: number) => t * 0.04;
export const marcadorGal = (t: number): [number, number, number] => [26 * Math.cos(rotGal(t)), 0, -26 * Math.sin(rotGal(t))];
