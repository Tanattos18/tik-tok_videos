import transcript from "../public/transcript.json";

export type Palavra = { text: string; start: number; end: number };
export const PALAVRAS = transcript as Palavra[];
// Cenas: 0 Seu Zé rico, 1 a conta, 2 2.738 anos, 3 um milhão de dias, 4 Grécia 712 a.C., 5 700 anos, 6 Roma cai,
// 7 caravelas 1500, 8 independência 1822, 9 hoje 2026 (cofre vazio), 10 27 séculos, 11 loop (mil por hora)
export const CENAS = [0, 5.0, 10.4, 14.4, 17.3, 24.8, 28.1, 31.1, 36.0, 41.3, 45.3, 52.8];
export const L = (i: number) => CENAS[i];
export const DURACAO = Math.ceil((PALAVRAS[PALAVRAS.length - 1].end + 1.4) * 30) / 30;
export const cenaEm = (t: number) => { let k = 0; while (k + 1 < CENAS.length && CENAS[k + 1] <= t) k++; return k; };
export const fala = (t: number) => { const p = PALAVRAS.find((w) => t >= w.start && t <= w.end); return p ? 0.3 + 0.7 * Math.abs(Math.sin((t - p.start) * 18)) : 0; };
// Ano da história em cada fala (ano = -712 + anos gastos). [tempo, ano]
export const ANOS: [number, number][] = [[21.3, -712], [27.3, 1], [30.3, 476], [32.7, 1500], [38.4, 1822], [44.5, 2026]];
export const anoEm = (t: number) => {
  if (t <= ANOS[0][0]) return ANOS[0][1];
  for (let i = 1; i < ANOS.length; i++) {
    if (t <= ANOS[i][0]) { const [a, x] = ANOS[i - 1], [b, y] = ANOS[i]; const u = (t - a) / (b - a); return x + (y - x) * (u * u * (3 - 2 * u)); }
  }
  return 2026;
};
