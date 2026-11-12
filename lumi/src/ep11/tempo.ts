import linha from "./linha.json";
import { janela, liso } from "../mat";
import { altura, chao } from "../tempo";

export type Palavra = { text: string; start: number; end: number; nota?: number; novaLinha?: boolean };
export type Fala = { quem: string; texto: string; de: number; ate: number; palavras: Palavra[] };
export type CenaL = { id: string; de: number; ate: number; falas?: Fala[]; musica?: string; abre?: number; periodo?: number; fase?: number; palavras?: Palavra[] };
type V = [number, number, number];
export type Q = "L" | "E" | "M";

export const CENAS = linha.cenas as CenaL[];
export const DUR: number = linha.duracao;
const por = Object.fromEntries(CENAS.map((c) => [c.id, c]));
export const C = (id: string) => por[id];
export const F = (id: string, i: number) => por[id].falas![i].de;
export const FA = (id: string, i: number) => por[id].falas![i].ate;
export const BATIDA = 60 / 120;
export const MA = "musica_sentir", MF = "musica_final";
export const musicaEm = (t: number) => CENAS.find((c) => c.musica && t >= c.de && t < c.ate);
const sem = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z]/g, "");
export const pf = (id: string, i: number, texto: string, n = 0) => por[id].falas![i].palavras.filter((p) => sem(p.text).startsWith(texto))[n]?.start ?? F(id, i);

// Quintal em x=24: a turma em fila, o dinossauro de blocos do Miguel à direita (cabeça virada para a turma)
export const BASE = { x: 24, z: 0.2 };
export const HORTA = BASE; // a câmera usa este nome
export const YB = altura(BASE.x, BASE.z);
export const DINO = { x: 30.6, z: 0.4 };
export const naHistoria = (t: number) => t >= C("descoberta").de && t < C(MF).de;
const fora = (t: number) => !naHistoria(t);

// ---------- Posições: quadros-chave [tempo, x, z] ----------
const LUG: Record<Q, [number, number]> = { E: [20.8, -0.2], L: [24.2, 0.5], M: [27.4, -0.5] };
type K = [number, number, number];
const chaves = (q: Q): K[] => {
  const d = (i: number) => F("descoberta", i), t = (i: number) => F("tentativas", i), j = (i: number) => F("juntos", i);
  const ini = C("descoberta").de;
  const [lx, lz] = LUG[q];
  if (q === "L") {
    const bate = pf("descoberta", 7, "cataploft");
    return [[ini, 39.5, 2.6], [d(5) + 0.6, 39.5, 2.6], [bate - 0.15, 31.2, 2.0], [bate + 0.6, 32.6, 2.0], [t(0) + 1.2, 32.6, 2.0], [t(1) + 0.4, 33.4, -1.5], [FA("tentativas", 5) + 0.2, 33.4, -1.5], [FA("tentativas", 5) + 2.0, 28.6, -2.3], [FA("tentativas", 5) + 3.4, lx, lz],
      [j(0) + 0.4, lx, lz], [j(1), 25.9, 0.1], [FA("juntos", 2), 25.9, 0.1], [j(4), 33.2, -1.6], [j(17), 33.2, -1.6], [j(17) + 2.4, lx, lz]];
  }
  if (q === "E") {
    return [[ini, lx, lz], [t(6) + 1.6, lx, lz], [t(7) + 0.4, 25.0, 1.3], [t(11) + 0.4, 25.0, 1.3], [t(11) + 2.2, lx, lz],
      [j(0) + 0.4, lx, lz], [j(1), 28.9, -0.3], [FA("juntos", 2), 28.9, -0.3], [j(7) - 0.2, 34.2, 0.9], [j(17), 34.2, 0.9], [j(17) + 2.6, lx, lz]];
  }
  return [[ini, lx, lz]];
};
const CH = { L: chaves("L"), E: chaves("E"), M: chaves("M") };
const xz = (q: Q, t: number): [number, number] => {
  if (fora(t)) return LUG[q];
  const k = CH[q];
  if (t <= k[0][0]) return [k[0][1], k[0][2]];
  for (let i = 0; i + 1 < k.length; i++) {
    if (t <= k[i + 1][0]) {
      const m = liso(t, k[i][0], k[i + 1][0]);
      return [k[i][1] + (k[i + 1][1] - k[i][1]) * m, k[i][2] + (k[i + 1][2] - k[i][2]) * m];
    }
  }
  const u = k[k.length - 1];
  return [u[1], u[2]];
};
export const pos = (q: Q, t: number): V => {
  const [x, z] = xz(q, t);
  return [x, chao(x) + pulo(q, t), z];
};
export const andando = (q: Q, t: number) => {
  const p0 = pos(q, t - 0.15), p1 = pos(q, t + 0.15);
  return { vx: (p1[0] - p0[0]) / 0.3, vz: (p1[2] - p0[2]) / 0.3 };
};

// ---------- Dinossauro de blocos ----------
// estado: "monta" (peças surgindo), "cai" (de pé → chão), "torto" (chão → torre da Lumi), "junto" (torre → de pé)
export const TCAI = () => pf("descoberta", 7, "cataploft") - 0.1;
export const dinoEstado = (t: number): { de: "pe" | "chao" | "torto"; para: "pe" | "chao" | "torto"; m: number; seq: boolean } => {
  if (fora(t)) return { de: "pe", para: "pe", m: 1, seq: false };
  if (t < TCAI()) return { de: "pe", para: "pe", m: 1, seq: false };
  if (t < F("tentativas", 1) + 0.6) return { de: "pe", para: "chao", m: liso(t, TCAI(), TCAI() + 1.0), seq: false };
  if (t < F("juntos", 4)) return { de: "chao", para: "torto", m: liso(t, F("tentativas", 1) + 0.6, FA("tentativas", 1) + 0.2), seq: true };
  return { de: "torto", para: "pe", m: liso(t, F("juntos", 4) + 0.4, pf("juntos", 6, "cima") + 0.2), seq: true };
};
// Peças surgindo no começo (o Miguel terminando o dinossauro); a cabeça entra no "Pronto!"
export const pecaSurge = (i: number, n: number, cabeca: boolean, t: number) => {
  if (fora(t)) return 1;
  if (cabeca) return liso(t, pf("descoberta", 2, "pronto") - 0.15, pf("descoberta", 2, "pronto") + 0.15);
  const a = C("descoberta").de + 0.6, b = F("descoberta", 2) - 0.4;
  const s = a + ((b - a) * i) / n;
  return liso(t, s, s + 0.35);
};
const n = (id: string, i: number, ps: string[]) => ps.map((p, k): [number, string] => [pf(id, i, p), String(k + 1)]);
export const CONTAGEM: [number, string][] = [...n("juntos", 9, ["um", "dois", "tres", "quatro", "cinco"])];
export const espinho = (k: number, t: number) => (fora(t) ? 1 : liso(t, CONTAGEM[k][0] - 0.1, CONTAGEM[k][0] + 0.15));
export const bubu = (t: number) => (naHistoria(t) ? liso(t, F("juntos", 15) + 1.2, F("juntos", 15) + 1.6) : 0);
export const pulaBubu = (t: number) => liso(t, F("juntos", 15) + 1.6, F("juntos", 15) + 2.6);

// ---------- Sentimentos ----------
const d = (i: number) => F("descoberta", i), te = (i: number) => F("tentativas", i), ju = (i: number) => F("juntos", i);
export const tristeMiguel = (t: number) => (fora(t) ? 0 : janela(t, TCAI() + 0.8, TCAI() + 1.6, te(25) + 1.0, te(25) + 2.6) * (1 - 0.4 * janela(t, te(18), te(18) + 1, 1e4, 1e4 + 1)));
export const culpaLumi = (t: number) => (fora(t) ? 0 : Math.max(janela(t, d(9), d(9) + 0.4, d(14) + 2, d(14) + 2.6), janela(t, te(4), te(4) + 0.4, te(6), te(6) + 0.4), janela(t, te(22), te(22) + 0.3, te(25), te(25) + 0.5)));
export const tristeEloa = (t: number) => (fora(t) ? 0 : Math.max(janela(t, d(8), d(8) + 0.3, d(14), d(14) + 0.6), janela(t, te(9) + 0.6, te(10), te(12), te(12) + 0.5)));
export const caretaEloa = (t: number) => (fora(t) ? 0 : janela(t, te(6) + 1.2, te(6) + 1.5, FA("tentativas", 8), FA("tentativas", 8) + 0.3));
export const dancaEloa = (t: number) => (fora(t) ? 0 : janela(t, te(7) + 0.2, te(7) + 0.6, FA("tentativas", 8), FA("tentativas", 8) + 0.3));
export const abraco = (t: number) => (fora(t) ? 0 : janela(t, ju(1) - 0.2, ju(1) + 0.3, FA("juntos", 2) - 0.6, FA("juntos", 2)));
export const alegriaTurma = (t: number) => (fora(t) ? 0 : Math.max(janela(t, d(1), d(1) + 0.3, d(5), d(5) + 0.4), janela(t, d(6), d(6) + 0.2, TCAI(), TCAI() + 0.2), janela(t, te(25) + 1.2, te(25) + 2, 1e4, 1e4 + 1)));

// ---------- Música: gestos puxados pela letra ----------
const marcas = (...textos: string[]) => CENAS.flatMap((c) => (c.palavras ?? []).filter((p) => textos.includes(sem(p.text))).map((p) => p.start));
const PULA = marcas("pula", "ie", "eee"), PALMA = marcas("feliz", "happy", "friends"), PE = marcas("bate", "pe", "tum"), ABRACO = marcas("abraco", "vem", "ca"), BUA = marcas("bua", "triste");
const ativo = (lista: number[], t: number, dd = 0.5) => lista.reduce((a, s) => Math.max(a, janela(t, s - 0.1, s, s + dd, s + dd + 0.2)), 0);
export const gestos = (t: number) => ({ maos: ativo(PULA, t, 0.45), palmas: ativo(PALMA, t, 0.5), pe: ativo(PE, t, 0.45), abraco: ativo(ABRACO, t, 0.6), bua: ativo(BUA, t, 0.5) });
const hop = (t: number, a: number, h = 0.9, dd = 0.5) => { const s = (t - a) / dd; return s > 0 && s < 1 ? 4 * h * s * (1 - s) : 0; };
const pulo = (q: Q, t: number) => PULA.reduce((a, s) => a + hop(t, s + 0.15, 0.6, 0.42), 0)
  + (naHistoria(t) ? [pf("descoberta", 2, "pronto"), F("juntos", 10), F("juntos", 12)].reduce((a, s) => a + (q === "M" || s !== pf("descoberta", 2, "pronto") ? hop(t, s) : 0), 0) : 0);

// ---------- Boca e dança ----------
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
  return m ? janela(t, m.de + 0.2, m.de + 1, m.ate - 1.6, m.ate - 0.3) : 0;
};
export const batidaDe = (t: number) => {
  const m = musicaEm(t);
  return m ? (t - m.de - (m.fase ?? 0)) / (m.periodo ?? BATIDA) : t / BATIDA;
};
