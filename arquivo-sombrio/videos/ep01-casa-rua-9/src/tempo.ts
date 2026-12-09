import palavras from "../public/transcript.json";

// Tempo do episódio vem da narração (scripts/vozes.py): cada palavra sabe quem fala e em que linha do narracao.txt está.
export type Palavra = { text: string; start: number; end: number; quem: string; linha: number };
export const P = palavras as Palavra[];
export const FPS = 30;
export const FIM_FALA = P[P.length - 1].end;
export const SEGURA_FINAL = 4.5; // o cartão "continua" fica na tela depois da última fala
export const DURACAO = FIM_FALA + SEGURA_FINAL;

const linhas = new Map<number, { ini: number; fim: number; quem: string }>();
for (const p of P) {
  const l = linhas.get(p.linha);
  if (!l) linhas.set(p.linha, { ini: p.start, fim: p.end, quem: p.quem });
  else l.fim = p.end;
}
const ULTIMA = Math.max(...linhas.keys());

// Linhas "[pausa]" não têm palavras: começam onde a anterior termina.
export function ini(n: number): number {
  const l = linhas.get(n);
  if (l) return l.ini;
  return n === 0 ? 0 : fim(n - 1) + 0.2;
}
export function fim(n: number): number {
  const l = linhas.get(n);
  if (l) return l.fim;
  return n >= ULTIMA ? DURACAO : ini(n + 1) - 0.1;
}
export const quem = (n: number) => linhas.get(n)?.quem ?? "pausa";
