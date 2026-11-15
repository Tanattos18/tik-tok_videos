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
export const MA = "musica_aventura", MF = "musica_final";
export const musicaEm = (t: number) => CENAS.find((c) => c.musica && t >= c.de && t < c.ate);
const sem = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z]/g, "");
export const pf = (id: string, i: number, texto: string, n = 0) => por[id].falas![i].palavras.filter((p) => sem(p.text).startsWith(texto))[n]?.start ?? F(id, i);

// Quintal em x=24: a turma em fila, a torre de blocos entre a Lumi e o Miguel, a árvore das bandeirinhas à esquerda
// (sem velas nem sopro no EP 13: velas/chamas/sopro valem 0; os nomes BOLO/balão vêm do EP 12)
export const BASE = { x: 24, z: 0.2 };
export const HORTA = BASE; // a câmera usa este nome
export const YB = altura(BASE.x, BASE.z);
export const BOLO = { x: 28.8, z: 0.2 };
export const ARVORE = { x: 17.6, z: -2.8 };
// Escadinha do Miguel: 3 degraus ao lado da árvore (a Lumi sobe de lado, sem ficar de costas)
export const DEGRAUS: [number, number, number][] = [[21.6, -1.1, 0.5], [20.8, -1.1, 1.0], [20.0, -1.1, 1.5]];
export const TUCA_FIM = { x: 22.6, z: 2.4 };
export const naHistoria = (t: number) => t >= C("descoberta").de && t < C(MF).de;
const fora = (t: number) => !naHistoria(t);
const d = (i: number) => F("descoberta", i), te = (i: number) => F("tentativas", i), ju = (i: number) => F("juntos", i);
const tA = (i: number) => FA("tentativas", i), jA = (i: number) => FA("juntos", i);

// ---------- Posições: quadros-chave [tempo, x, z, altura extra] ----------
const LUG: Record<Q, [number, number]> = { E: [23.0, 0.5], L: [25.6, 0.8], M: [32.2, -0.1] };
type K = [number, number, number, number?];
const chaves = (q: Q): K[] => {
  const ini = C("descoberta").de;
  const [lx, lz] = LUG[q];
  if (q === "L") {
    const [s1, s2, s3] = DEGRAUS;
    // vai até a árvore pela frente da Eloá (sem atravessar ninguém), volta, sobe a escadinha e amarra os balões no bolo
    return [[ini, lx, lz], [te(3) + 0.3, lx, lz], [te(3) + 1.1, 23.2, 2.3], [te(3) + 2.0, 20.6, 0.9], [tA(5) + 0.3, 20.6, 0.9], [tA(5) + 1.2, 23.2, 2.3], [tA(5) + 2.2, lx, lz],
      [ju(1) + 1.0, lx, lz], [ju(1) + 2.6, 22.6, -1.1], [ju(1) + 3.3, s1[0], s1[1], s1[2]], [ju(1) + 4.0, s2[0], s2[1], s2[2]], [ju(1) + 4.7, s3[0], s3[1], s3[2]],
      [jA(2), s3[0], s3[1], s3[2]], [jA(2) + 0.6, s2[0], s2[1], s2[2]], [jA(2) + 1.2, s1[0], s1[1], s1[2]], [jA(2) + 1.8, 22.6, -1.1],
      [ju(3) + 1.0, 26.6, 1.3], [ju(9) + 0.2, 26.6, 1.3], [ju(9) + 1.2, lx, lz]];
  }
  if (q === "E") {
    return [[ini, lx, lz], [te(6) + 1.0, lx, lz], [te(6) + 1.8, 25.0, 2.5], [te(6) + 2.6, 26.8, 1.6], [tA(11) + 0.2, 26.8, 1.6], [tA(11) + 1.0, 25.0, 2.5], [tA(11) + 1.8, lx, lz],
      [ju(9) + 0.8, lx, lz], [ju(9) + 1.6, 25.0, 2.5], [ju(9) + 2.4, 26.8, 1.6], [jA(10) + 0.3, 26.8, 1.6], [jA(10) + 1.1, 25.0, 2.5], [jA(10) + 1.9, lx, lz]];
  }
  // escadinha perto da árvore e volta por trás do bolo
  return [[ini, lx, lz], [ju(0) + 0.8, lx, lz], [ju(0) + 2.0, 28.8, -2.4], [ju(1) + 0.9, 23.6, -2.4], [ju(2) + 0.6, 23.6, -2.4], [ju(2) + 2.1, 28.8, -2.4], [ju(2) + 3.4, lx, lz]];
};
const CH = { L: chaves("L"), E: chaves("E"), M: chaves("M") };
const xz = (q: Q, t: number): [number, number, number] => {
  if (fora(t)) return [...LUG[q], 0];
  const k = CH[q];
  if (t <= k[0][0]) return [k[0][1], k[0][2], k[0][3] ?? 0];
  for (let i = 0; i + 1 < k.length; i++) {
    if (t <= k[i + 1][0]) {
      const m = liso(t, k[i][0], k[i + 1][0]);
      return [k[i][1] + (k[i + 1][1] - k[i][1]) * m, k[i][2] + (k[i + 1][2] - k[i][2]) * m, (k[i][3] ?? 0) + ((k[i + 1][3] ?? 0) - (k[i][3] ?? 0)) * m];
    }
  }
  const u = k[k.length - 1];
  return [u[1], u[2], u[3] ?? 0];
};
export const pos = (q: Q, t: number): V => {
  const [x, z, h] = xz(q, t);
  return [x, chao(x) + h + pulo(q, t), z];
};
export const andando = (q: Q, t: number) => {
  const p0 = pos(q, t - 0.15), p1 = pos(q, t + 0.15);
  return { vx: (p1[0] - p0[0]) / 0.3, vz: (p1[2] - p0[2]) / 0.3 };
};

// ---------- Tuca: vem devagarinho pela trilha da esquerda ----------
export const tucaPos = (t: number): [number, number] => {
  if (fora(t)) return [TUCA_FIM.x, TUCA_FIM.z];
  const a = d(7), b = ju(15) + 3.0;
  const m = Math.min(1, Math.max(0, (t - a) / (b - a)));
  const x = -6 + (TUCA_FIM.x + 6) * (m < 0.88 ? m * 0.78 / 0.88 : 0.78 + 0.22 * liso(m, 0.88, 1));
  return [x, TUCA_FIM.z];
};
export const tucaAndando = (t: number) => (fora(t) ? 0 : t > d(7) - 0.5 && t < ju(15) + 3.0 ? 1 : 0);

// ---------- Bolo de blocos ----------
// estado: "pilha" (blocos no chão), "torre" (a torre alta da Eloá), "caido" (a torre caiu), "bolo" (os 3 andares do Miguel)
export type EstBolo = "pilha" | "torre" | "caido" | "bolo";
export const TCAI = () => pf("tentativas", 10, "caiu") - 0.15;
export const boloEstado = (t: number): { de: EstBolo; para: EstBolo; m: number; seq: boolean } => {
  if (fora(t)) return { de: "bolo", para: "bolo", m: 1, seq: false };
  if (t < te(7)) return { de: "pilha", para: "pilha", m: 1, seq: false };
  if (t < TCAI()) return { de: "pilha", para: "torre", m: liso(t, te(7) + 0.8, tA(8) - 0.2), seq: true };
  if (t < te(13)) return { de: "torre", para: "caido", m: liso(t, TCAI(), TCAI() + 1.0), seq: false };
  return { de: "caido", para: "bolo", m: liso(t, te(13) + 1.6, tA(13) + 0.3), seq: true };
};
// Balanço da torre antes de cair
export const balanco = (t: number) => (fora(t) ? 0 : Math.sin((t - te(9)) * 3.4) * 0.09 * janela(t, te(9), te(9) + 1.2, TCAI(), TCAI() + 0.05));
// Pintura dos andares (0 de baixo, 1 do meio, 2 de cima) e velinhas
export const pintura = (andar: number, t: number) => {
  if (fora(t)) return 1;
  const w = ["rosa", "amarelo", "azul"][andar];
  const a = pf("juntos", 10, w);
  return liso(t, a - 0.2, a + 0.4);
};
export const velas = (_t: number) => 0; const velasAntigo = (t: number) => (fora(t) ? 1 : liso(t, pf("juntos", 10, "velinhas") - 0.2, pf("juntos", 10, "velinhas") + 0.3));
export const chamas = (_t: number) => 0; const chamasAntigo = (t: number) => (fora(t) ? 1 : velas(t) * (1 - liso(t, pf("juntos", 27, "fuuu") + 0.1, pf("juntos", 27, "fuuu") + 0.5)));
export const sopro = (_t: number) => 0; const soproAntigo = (t: number) => (fora(t) ? 0 : janela(t, pf("juntos", 27, "fuuu") - 0.1, pf("juntos", 27, "fuuu"), pf("juntos", 27, "fuuu") + 0.6, pf("juntos", 27, "fuuu") + 0.9));

// ---------- Escadinha ----------
export const degrau = (k: number, t: number) => {
  if (fora(t)) return 0;
  const a = ju(1) + 1.2 + k * 0.6;
  return liso(t, a - 0.1, a + 0.2);
};

// ---------- Balões ----------
// 0 vermelho, 1 amarelo, 2 verde, 3 azul, 4 rosa
export const CORES_BALAO = [0xff4a4a, 0xffd23f, 0x3fdc66, 0x3d8bff, 0xff74c6];
const enche = (k: number) => {
  const ps = ["vupt", "vupt", "vupt"];
  const base = pf("tentativas", 1, ps[0]);
  return base - 0.2 + k * 0.55;
};
export const balaoTam = (k: number, t: number) => (fora(t) ? 1 : t < te(1) - 0.3 ? 0 : liso(t, enche(k), enche(k) + 0.5));
const n = (id: string, i: number, ps: string[]) => ps.map((p, k): [number, string] => [pf(id, i, p), String(k + 1)]);
export const CONTAGEM: [number, string][] = [...n("juntos", 4, ["um", "dois", "tres", "quatro", "cinco"])];
// "maos" (com a Lumi), "voa" (subindo para a árvore), "arvore", "pega" (com a Lumi de novo), "bolo" (amarrados)
export const balaoFase = (t: number): { fase: "maos" | "voa" | "arvore" | "pega" | "bolo"; m: number } => {
  if (fora(t)) return { fase: "bolo", m: 1 };
  if (t < pf("tentativas", 3, "voltem") - 0.6) return { fase: "maos", m: 1 };
  if (t < te(4) + 4.0) return { fase: "voa", m: liso(t, pf("tentativas", 3, "voltem") - 0.6, te(4) + 3.6) };
  if (t < pf("juntos", 2, "peguei")) return { fase: "arvore", m: 1 };
  if (t < ju(3) + 1.6) return { fase: "pega", m: 1 };
  return { fase: "bolo", m: liso(t, ju(3) + 1.6, ju(3) + 3.0) };
};

// ---------- Sentimentos ----------
export const culpaLumi = (t: number) => (fora(t) ? 0 : janela(t, te(4) + 1, te(4) + 1.5, tA(5), tA(5) + 0.5));
export const tristeEloa = (t: number) => (fora(t) ? 0 : janela(t, TCAI() + 0.6, TCAI() + 1.0, tA(11), tA(11) + 0.6));
export const medoEloa = (t: number) => (fora(t) ? 0 : janela(t, te(9) + 0.4, te(9) + 0.8, TCAI() + 0.5, TCAI() + 0.8));
export const vergonhaMiguel = (t: number) => (fora(t) ? 0 : Math.max(janela(t, te(18), te(18) + 0.5, tA(19), tA(19) + 0.6), 0.6 * janela(t, ju(17), ju(17) + 0.4, ju(20) - 0.3, ju(20))));
export const pensando = (t: number) => (fora(t) ? 0 : janela(t, te(19), te(19) + 0.5, te(21), te(21) + 0.4));
export const alegriaTurma = (t: number) => (fora(t) ? 0 : Math.max(
  janela(t, d(3), d(3) + 0.3, FA("descoberta", 6), FA("descoberta", 6) + 0.4),
  janela(t, te(1), te(1) + 0.3, tA(1), tA(1) + 0.3),
  janela(t, te(22), te(22) + 0.3, 1e4, 1e4 + 1) * (1 - 0.5 * janela(t, ju(15), ju(15) + 0.3, ju(18), ju(18) + 0.2))));
export const surpresa = (t: number) => (fora(t) ? 0 : janela(t, ju(18) - 0.1, ju(18) + 0.1, jA(20) + 1.0, jA(20) + 1.6));
export const tucaFeliz = (t: number) => (fora(t) ? 1 : Math.max(liso(t, ju(18), ju(18) + 0.6), 0.5));

// ---------- Música: gestos puxados pela letra ----------
const marcas = (...textos: string[]) => CENAS.flatMap((c) => (c.palavras ?? []).filter((p) => textos.includes(sem(p.text))).map((p) => p.start));
const PULA = marcas("uo", "uhu", "eee", "viva"), PALMA = marcas("palma", "clap", "adventure", "aventura"), MAOS = marcas("cima", "mao"), GIRA = marcas("gira", "roda"), PE = marcas("dancar", "mexer", "chegou");
const ativo = (lista: number[], t: number, dd = 0.5) => lista.reduce((a, s) => Math.max(a, janela(t, s - 0.1, s, s + dd, s + dd + 0.2)), 0);
export const gestos = (t: number) => ({ maos: Math.max(ativo(PULA, t, 0.45), ativo(MAOS, t, 0.5)), palmas: ativo(PALMA, t, 0.5), pe: ativo(PE, t, 0.45) });
// Giro no "gira, gira, roda, roda": uma volta inteira a cada par de palavras
const GIROS = GIRA.filter((s, i) => i === 0 || s - GIRA[i - 1] > 0.9 || i % 2 === 0);
export const giro = (t: number) => GIROS.reduce((a, s) => a + liso(t, s, s + 0.9) * Math.PI * 2, 0) % (Math.PI * 2);
const hop = (t: number, a: number, h = 0.9, dd = 0.5) => { const s = (t - a) / dd; return s > 0 && s < 1 ? 4 * h * s * (1 - s) : 0; };
const pulo = (q: Q, t: number) => PULA.reduce((a, s) => a + hop(t, s + 0.15, 0.6, 0.42), 0)
  + (naHistoria(t) ? [d(3), FA("juntos", 5), ju(18), ju(19), ju(20), FA("juntos", 22) - 1.4].reduce((a, s) => a + hop(t, s), 0) : 0) * (q === "L" && t > ju(1) && t < ju(3) ? 0 : 1);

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
export const enchendo = (t: number) => (fora(t) ? 0 : janela(t, te(1) - 0.2, te(1), tA(1) - 0.6, tA(1) - 0.2));
export const empilhando = (t: number) => (fora(t) ? 0 : janela(t, te(7) + 0.6, te(7) + 0.9, tA(8) - 0.3, tA(8)));
export const construindoM = (t: number) => (fora(t) ? 0 : Math.max(janela(t, te(13) + 1.4, te(13) + 1.7, tA(13), tA(13) + 0.3), janela(t, ju(1) + 1.0, ju(1) + 1.2, ju(1) + 2.6, ju(1) + 2.9)));
export const pintando = (t: number) => (fora(t) ? 0 : janela(t, ju(10) + 0.4, ju(10) + 0.7, jA(10) - 0.3, jA(10)));
export const segurandoBaloes = (t: number) => { const f = balaoFase(t); return f.fase === "maos" && t > te(1) - 0.3 ? 1 : f.fase === "pega" ? 1 : 0; };
export const TEMPOS = { d, te, ju, tA, jA };

void velasAntigo; void chamasAntigo; void soproAntigo;
