import linha from "./linha.json";
import { janela, liso } from "../mat";
import { chao } from "../tempo";

export type Palavra = { text: string; start: number; end: number; nota?: number; novaLinha?: boolean };
export type Fala = { quem: string; texto: string; de: number; ate: number; palavras: Palavra[] };
export type CenaL = { id: string; de: number; ate: number; falas?: Fala[]; musica?: string; abre?: number; periodo?: number; fase?: number; palavras?: Palavra[] };
type V = [number, number, number];
type Q = "L" | "E" | "M";

export const CENAS = linha.cenas as CenaL[];
export const DUR: number = linha.duracao;
const por = Object.fromEntries(CENAS.map((c) => [c.id, c]));
export const C = (id: string) => por[id];
export const F = (id: string, i: number) => por[id].falas![i].de;
export const FA = (id: string, i: number) => por[id].falas![i].ate;
export const BATIDA = 60 / 72;
export const MA = "musica_ninar", MF = "musica_final";
export const musicaEm = (t: number) => CENAS.find((c) => c.musica && t >= c.de && t < c.ate);
export const pf = (id: string, i: number, texto: string, n = 0) => por[id].falas![i].palavras.filter((p) => p.text.toLowerCase().startsWith(texto))[n]?.start ?? F(id, i);

// Acampamento no quintal da Lumi
export const ACAMP = { x: 4, z: 0 };
export const BARRACA = { x: 4.2, z: -6 };
export const FOGO = { x: 4.2, z: -1.6 };
export const ESTACAS = [pf("barraca", 5, "uma"), pf("barraca", 5, "duas"), pf("barraca", 5, "três"), pf("barraca", 5, "quatro")];
export const MONTA = [F("barraca", 4) + 0.5, F("barraca", 4) + 4];

// Lugares: em pé perto da fogueira; deitados olhando o céu; dentro da barraca no fim
const EM_PE: Record<Q, V> = { L: [0.4, 0, 1.4], E: [-2.4, 0, 0.8], M: [3.2, 0, 1.0] };
const DEITADO: Record<Q, V> = { L: [3, 0, 3.2], E: [0.4, 0, 3.4], M: [5.8, 0, 3.4] };
export const deitado = (t: number) => janela(t, C("estrelas").de, C("estrelas").de + 1, C("medo").de + 3, C("medo").de + 4.5);
export const dentro = (t: number) => liso(t, F("dormir", 0), F("dormir", 0) + 2.5) * (1 - liso(t, C(MF).ate - 4, C(MF).ate - 1));
export const pos = (q: Q, t: number): V => {
  const a = EM_PE[q], b = DEITADO[q];
  const d = deitado(t);
  const x = ACAMP.x + a[0] + (b[0] - a[0]) * d, z = a[2] + (b[2] - a[2]) * d;
  const dd = dentro(t);
  const xd = x + (BARRACA.x - 1.6 + ["L", "E", "M"].indexOf(q) * 1.6 - x) * dd, zd = z + (BARRACA.z - z) * dd;
  return [xd, chao(xd), zd];
};

// Vagalumes: vêm quando a Lumi acende a lanterna
const vg = (s: string) => pf("medo", 8, s);
export const LANTERNA = F("medo", 6) + 2.4;
export const vagalumesAtivos = (t: number) => {
  const marcas: [number, number][] = [[vg("um"), 1], [vg("dois"), 2], [vg("três"), 3], [vg("cinco"), 5], [vg("dez"), 10], [vg("dez") + 2, 60]];
  let n = 0;
  for (const [a, k] of marcas) if (t >= a) n = k;
  return t < F("medo", 7) ? 0 : n;
};
export const escuridao = (t: number) => janela(t, F("medo", 0) + 1, F("medo", 0) + 4, F("medo", 7), F("medo", 9));
export const fogo = (t: number) => (t < MONTA[1] ? 0 : 1 - 0.75 * liso(t, F("medo", 0), F("medo", 0) + 3) + 0.4 * liso(t, F("medo", 9), F("medo", 10)));

// ---------- Boca e música ----------
const palavrasDe = (q: string, mus: boolean): Palavra[] => CENAS.flatMap((c) => [...(c.palavras && mus ? c.palavras : []), ...(c.falas ?? []).filter((f) => f.quem === q).flatMap((f) => f.palavras)]);
const bocaDe = (lista: Palavra[]) => (t: number) => {
  for (const p of lista) {
    if (t >= p.start - 0.02 && t <= p.end) {
      const silabas = Math.max(1, Math.round(p.text.length / 2.6));
      const s = (t - p.start) / Math.max(0.05, p.end - p.start);
      return 0.25 + 0.75 * Math.abs(Math.sin(Math.PI * s * silabas));
    }
  }
  return 0;
};
export const boca = { L: bocaDe(palavrasDe("L", true)), E: bocaDe(palavrasDe("E", false)), M: bocaDe(palavrasDe("M", false)) };
const falas = CENAS.flatMap((c) => c.falas ?? []);
export const falando = (q: string, t: number) => (falas.some((f) => f.quem === q && t >= f.de && t <= f.ate) ? 1 : 0);
export const emMusica = (t: number) => {
  const m = musicaEm(t);
  return m ? janela(t, m.de + 0.2, m.de + 1.5, m.ate - 2.5, m.ate - 0.5) : 0;
};
export const batidaDe = (t: number) => {
  const m = musicaEm(t);
  return m ? (t - m.de - (m.fase ?? 0)) / (m.periodo ?? BATIDA) : t / BATIDA;
};

export const CONTAGEM: [number, string][] = [
  ...ESTACAS.map((a, i): [number, string] => [a, String(i + 1)]),
  [vg("um"), "1"], [vg("dois"), "2"], [vg("três"), "3"], [vg("cinco"), "5"], [vg("dez"), "10"],
];
