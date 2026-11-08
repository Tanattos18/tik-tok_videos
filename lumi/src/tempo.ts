import linha from "./linha.json";
import { janela, liso, pchip } from "./mat";

export type Palavra = { text: string; start: number; end: number; nota?: number; novaLinha?: boolean };
export type Fala = { quem: string; texto: string; de: number; ate: number; palavras: Palavra[] };
export type CenaL = { id: string; de: number; ate: number; falas?: Fala[]; musica?: string; abre?: number; periodo?: number; fase?: number; palavras?: Palavra[] };

export const CENAS = linha.cenas as CenaL[];
export const DUR: number = linha.duracao;
const por = Object.fromEntries(CENAS.map((c) => [c.id, c]));
export const C = (id: string) => por[id];
export const F = (id: string, i: number) => por[id].falas![i].de;
export const FA = (id: string, i: number) => por[id].falas![i].ate;
export const BATIDA = 0.6;

export const cenaEm = (t: number) => CENAS.find((c) => t < c.ate) ?? CENAS[CENAS.length - 1];
export const musicaEm = (t: number) => CENAS.find((c) => c.musica && t >= c.de && t < c.ate);
export const palavraMusica = (id: string, texto: string, n = 0) => por[id].palavras!.filter((p) => p.text === texto)[n].start;
export const palavraFala = (id: string, i: number, texto: string) => por[id].falas![i].palavras.find((p) => p.text.toLowerCase().startsWith(texto))?.start ?? F(id, i);

export const LAGO = { x: 62, nivel: 3.4 };
export const altura = (x: number, z: number) => {
  const az = Math.abs(z);
  const faixa = liso(az, 5, 12);
  const ruido = (Math.sin(x * 0.13 + z * 0.07) + Math.sin(x * 0.041 - z * 0.19 + 2) + 0.6 * Math.sin(x * 0.31 + z * 0.23)) * 1.3;
  let h = 4 + Math.round(ruido * faixa * (1 - liso(x, 44, 52) * (1 - liso(x, 72, 80))));
  const m = (x - 138) * 0.62;
  if (x > 138) {
    const topo = Math.min(22, m) - Math.max(0, x - 188) * 0.7;
    h = Math.max(h, 4 + Math.round(Math.max(0, topo) * (1 - az / 48)));
  }
  const d = ((x - LAGO.x) / 11) ** 2 + (z / 34) ** 2;
  if (d < 1) h = 1;
  return h;
};

// Pontos da história
export const J = [0, 1, 2].map((i) => F("lagoa", 3 + i) + 0.62);
export const J4 = F("lagoa", 6) - 0.75;
export const JD = 0.55;
export const TOPO_X = 178;
const X0 = 0;
const chaves: [number, number][] = [
  [0, X0], [F("queda", 4), X0], [C("queda").ate + 0.8, 30], [F("clareira", 1), 31.2], [F("clareira", 7) + 1, 31.2], [F("lagoa", 0) + 1.5, 50],
  [J[0], 50], [J[0] + JD, 56], [J[1], 56], [J[1] + JD, 62], [J[2], 62], [J[2] + JD, 68], [J4, 68], [J4 + JD, 74],
  [F("lagoa", 8), 74], [C("musica_conta").ate, 124], [C("morro").de + 0.6, 124], [F("morro", 3) - 0.5, 160], [F("morro", 5) + 0.6, 160], [F("morro", 6), TOPO_X], [DUR + 1, TOPO_X],
];
export const lumiX = pchip(chaves.map((c) => c[0]), chaves.map((c) => c[1]));
const saltos = [...J.map((a) => [a, 2.2]), [J4, 2.2]] as [number, number][];
export const noSalto = (t: number) => {
  for (const [a, h] of saltos) {
    const s = (t - a) / JD;
    if (s > 0 && s < 1) return { h: 4 * h * s * (1 - s), s };
  }
  return null;
};
export const chao = (x: number) => {
  if (x > 50 && x < 74) return 4;
  const a = altura(Math.floor(x), 0);
  const b = altura(Math.floor(x) + 1, 0);
  return a + (b - a) * liso(x - Math.floor(x), 0.3, 0.7);
};
export const lumiPos = (t: number): [number, number, number] => {
  const x = lumiX(t);
  return [x, chao(x) + (noSalto(t)?.h ?? 0), 0];
};
export const velocidade = (t: number) => Math.abs(lumiX(t + 0.15) - lumiX(t - 0.15)) / 0.3;

// Luz do mundo
const brilhoCh: [number, number][] = [
  [0, 1], [C("casa").de, 1], [C("casa").de + 0.1, 0.9], [C("clareira").de, 0.72], [C("lagoa").de, 0.78], [C("musica_conta").de, 0.9], [C("arvore").de, 0.75],
  [C("morro").de, 0.55], [F("morro", 6), 0.26], [F("morro", 9), 0.26], [C("ceu").de + 1, 1.05], [F("ceu", 2), 1.25], [C("musica_final").de, 1.2], [DUR + 1, 1.1],
];
export const brilhoMundo = pchip(brilhoCh.map((c) => c[0]), brilhoCh.map((c) => c[1]));
export const clima = (t: number) => liso(t, F("morro", 9) + 2, C("ceu").de + 3); // o morro acende

export const luzLanterna = (t: number) => {
  const acende = F("casa", 3) + 1.5;
  if (t < C("casa").de) return 1;
  if (t < acende) return 0;
  const pisca = liso(t, acende, acende + 0.15);
  const ergue = liso(t, F("morro", 6), F("morro", 6) + 1.5);
  return pisca * (0.5 + 0.8 * ergue + 0.03 * Math.sin(t * 13));
};

// Estrelinha
const S0: [number, number, number] = [42, 36, -42];
export const ESTRELA_CHAO: [number, number, number] = [34, altura(34, -2) + 0.85, -2];
const QUEDA = () => [F("queda", 2) + 0.4, F("queda", 2) + 4] as const;
const seguir = (t: number): [number, number, number] => {
  const p = lumiPos(t - 0.15);
  return [p[0] - 1.7, p[1] + 3.5 + Math.sin(t * 2.1) * 0.18, 0.6 + Math.cos(t * 1.4) * 0.15];
};
export const estrelaPos = (t: number): [number, number, number] => {
  const [q0, q1] = QUEDA();
  if (t < q0) return S0;
  if (t < q1) {
    const s = (t - q0) / (q1 - q0);
    const e = s * s * (1.6 - 0.6 * s);
    const ctrl = [8, 34, -28];
    const a = (1 - e) ** 2, b = 2 * e * (1 - e), c = e * e;
    return [a * S0[0] + b * ctrl[0] + c * ESTRELA_CHAO[0], a * S0[1] + b * ctrl[1] + c * ESTRELA_CHAO[1], a * S0[2] + b * ctrl[2] + c * ESTRELA_CHAO[2]];
  }
  const pega = F("clareira", 7) + 0.3;
  const sobe = F("ceu", 2) + 0.5;
  if (t < pega) return [ESTRELA_CHAO[0], ESTRELA_CHAO[1] + 0.1 * Math.sin(t * 2), ESTRELA_CHAO[2]];
  if (t < sobe) {
    const m = liso(t, pega, pega + 1.2);
    const s = seguir(t);
    return [ESTRELA_CHAO[0] + (s[0] - ESTRELA_CHAO[0]) * m, ESTRELA_CHAO[1] + (s[1] - ESTRELA_CHAO[1]) * m, ESTRELA_CHAO[2] + (s[2] - ESTRELA_CHAO[2]) * m];
  }
  const s = seguir(sobe);
  const fim: [number, number, number] = [TOPO_X - 6, 74, -44];
  const m = liso(t, sobe, F("ceu", 4) + 3);
  return [s[0] + (fim[0] - s[0]) * m + Math.sin(m * 9) * 3 * (1 - m), s[1] + (fim[1] - s[1]) * m, s[2] + (fim[2] - s[2]) * m];
};
const pulso = (t: number, c: number, l = 0.09) => Math.exp(-(((t - c) / l) ** 2));
const piscadas = () => [F("clareira", 2) + 0.6, F("clareira", 2) + 1.1, F("clareira", 4) + 0.6, F("clareira", 4) + 1.1, F("ceu", 5) + 1.2, F("ceu", 5) + 1.8];
export const estrelaOlho = (t: number) => {
  const lenta = janela(t, F("arvore", 4) + 1.2, F("arvore", 4) + 1.6, F("arvore", 4) + 2.6, F("arvore", 4) + 3);
  const ps = piscadas().reduce((a, p) => Math.max(a, pulso(t, p)), 0);
  const natural = pulso((t % 3.7), 3.4, 0.06);
  return 1 - Math.max(lenta, ps, natural);
};
export const estrelaBrilho = (t: number) => {
  const flash = piscadas().reduce((a, p) => a + pulso(t, p + 0.12, 0.13), 0);
  let b = 1.1;
  if (t > QUEDA()[1]) b = 0.75;
  b = b * (1 - 0.65 * liso(t, C("morro").de, F("morro", 3)));
  b += 1.6 * liso(t, F("ceu", 0), F("ceu", 3));
  return b + flash * 1.4;
};

// Boca: abre nas sílabas da fala ou do canto
const palavrasDaLumi: Palavra[] = CENAS.flatMap((c) => [...(c.palavras ?? []), ...(c.falas ?? []).filter((f) => f.quem === "L").flatMap((f) => f.palavras)]);
export const boca = (t: number) => {
  for (const p of palavrasDaLumi) {
    if (t >= p.start - 0.02 && t <= p.end) {
      const silabas = Math.max(1, Math.round(p.text.length / 2.6));
      const s = (t - p.start) / Math.max(0.05, p.end - p.start);
      return 0.25 + 0.75 * Math.abs(Math.sin(Math.PI * s * silabas));
    }
  }
  return 0;
};
export const falandoLumi = (t: number) => (CENAS.flatMap((c) => c.falas ?? []).some((f) => f.quem === "L" && t >= f.de && t <= f.ate) ? 1 : 0);
export const emMusica = (t: number) => {
  const m = musicaEm(t);
  return m ? janela(t, m.de + 0.2, m.de + 1, m.ate - 1.6, m.ate - 0.3) : 0;
};
export const batidaDe = (t: number) => {
  const m = musicaEm(t);
  return m ? (t - m.de - (m.fase ?? 0)) / (m.periodo ?? BATIDA) : 0;
};

// Contagem na tela: [tempo, número]
export const CONTAGEM: [number, string][] = [
  [F("lagoa", 3), "1"], [F("lagoa", 4), "2"], [F("lagoa", 5), "3"],
  [palavraMusica("musica_conta", "Um", 0), "1"], [palavraMusica("musica_conta", "Dois", 0), "2"], [palavraMusica("musica_conta", "Três"), "3"], [palavraMusica("musica_conta", "Quatro"), "4"], [palavraMusica("musica_conta", "cinco"), "5"],
];

// Vagalumes
export const N_VAGA = 420;
export const vagalumeAtivo = (i: number) => {
  const conta = (p: string, n = 0) => palavraMusica("musica_conta", p, n);
  const liga1 = i < 1 ? conta("Um") : i < 2 ? conta("Dois") : i < 3 ? conta("Três") : i < 4 ? conta("Quatro") : i < 5 ? conta("cinco") : i < 12 ? conta("amigo") + (i - 5) * 0.2 : 1e9;
  const desl1 = F("arvore", 0) + 2 + i * 0.1;
  const m = C("morro").falas![9];
  const pv = (s: string) => m.palavras.find((w) => w.text.toLowerCase().startsWith(s))?.start ?? m.de;
  const liga2 = i < 1 ? pv("primeiro") : i < 3 ? pv("dois") : i < 8 ? pv("cinco") : pv("muitos") + ((i * 0.618) % 1) * 6;
  return { liga1, desl1, liga2 };
};
