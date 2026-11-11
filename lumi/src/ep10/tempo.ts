import linha from "./linha.json";
import { janela, liso } from "../mat";
import { altura, chao } from "../tempo";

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
export const BATIDA = 60 / 120;
export const MA = "musica_fazenda", MF = "musica_final";
export const musicaEm = (t: number) => CENAS.find((c) => c.musica && t >= c.de && t < c.ate);
const sem = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z]/g, "");
export const pf = (id: string, i: number, texto: string, n = 0) => por[id].falas![i].palavras.filter((p) => sem(p.text).startsWith(texto))[n]?.start ?? F(id, i);

// Fazenda em x=24: vaca à direita, lama do porquinho à esquerda, galinheiro atrás à esquerda, ninho na frente
export const BASE = { x: 24, z: 3.8 };
export const HORTA = BASE; // a câmera usa este nome
export const YB = altura(BASE.x, BASE.z);
export const VACA = { x: 34.2, z: 1.0 };
export const LAMA = { x: 17.0, z: 1.6 };
export const GALINHEIRO = { x: 20.6, z: -5.4 };
export const NINHO: V = [24, 0, 2.7];
const LUG: Record<Q, V> = { E: [BASE.x - 3.6, 0, -0.4], L: [BASE.x, 0, 0], M: [BASE.x + 3.6, 0, -0.4] };
const VAI: Record<Q, V> = { L: [VACA.x - 4.4, 0, 2.2], E: [LAMA.x + 2.4, 0, 1.4], M: [NINHO[0] + 2.6, 0, 1.0] };
const indo = (q: Q, t: number) => q === "L" ? janela(t, F("tentativas", 0) + 0.6, F("tentativas", 1) + 0.6, F("tentativas", 8), F("tentativas", 8) + 1.6)
  : q === "E" ? janela(t, F("tentativas", 9) + 1.2, F("tentativas", 10), F("tentativas", 18), F("tentativas", 18) + 1.4)
    : janela(t, F("juntos", 2) + 1.2, F("juntos", 3), F("juntos", 22), F("juntos", 22) + 1.4);
export const pos = (q: Q, t: number): V => {
  const a = LUG[q], b = VAI[q], m = indo(q, t);
  const x = a[0] + (b[0] - a[0]) * m, z = a[2] + (b[2] - a[2]) * m;
  return [x, chao(x) + pulo(q, t), z];
};
export const andando = (q: Q, t: number) => {
  const p0 = pos(q, t - 0.15), p1 = pos(q, t + 0.15);
  return { vx: (p1[0] - p0[0]) / 0.3, vz: (p1[2] - p0[2]) / 0.3 };
};
export const naHistoria = (t: number) => t >= C("descoberta").de && t < C(MF).de;
const fora = (t: number) => t >= C(MF).de || t < C("descoberta").de;

// ---------- Bichos ----------
// Pintinho perdido: aparece no "piu, piu", vai no colo da Lumi até a vaca, volta e no fim corre para a mamãe
export const pintoAparece = (t: number) => (fora(t) ? 1 : liso(t, F("descoberta", 4) + 0.8, F("descoberta", 4) + 1.3));
export const noColo = (t: number) => (fora(t) ? 0 : janela(t, F("tentativas", 0) + 0.3, F("tentativas", 0) + 0.6, F("tentativas", 8) + 1.6, F("tentativas", 8) + 2.0));
export const pintoParaMae = (t: number) => (fora(t) ? 1 : liso(t, F("juntos", 15) + 0.4, F("juntos", 15) + 1.8));
// Vaca: "muuu" depois da fala da narradora
export const MUUS = [FA("tentativas", 3) + 0.1];
// Porquinho dormindo na lama, acorda com a cantoria da Eloá
export const porcoAcorda = (t: number) => (fora(t) ? 1 : liso(t, FA("tentativas", 11) - 0.4, FA("tentativas", 11) + 0.2));
export const OINCS = [FA("tentativas", 12) + 0.1];
// Ninho de palha do Miguel e as flores da Eloá
export const ninho = (t: number) => (fora(t) ? 1 : liso(t, F("juntos", 3) + 0.6, FA("juntos", 3)));
export const flores = (t: number) => (fora(t) ? 1 : liso(t, F("juntos", 4) + 0.6, FA("juntos", 4)));
// Mamãe galinha: responde de dentro do galinheiro, sai correndo e chega perto do ninho
export const CO = [FA("juntos", 9) + 0.1];
export const galinhaSai = (t: number) => (fora(t) ? 1 : liso(t, F("juntos", 10) + 0.2, F("juntos", 11)));
export const irmaos = (t: number) => (fora(t) ? 1 : liso(t, pf("juntos", 15, "atras") - 0.2, FA("juntos", 15)));
export const bubu = (t: number) => (t < C(MF).de && t >= C("descoberta").de ? liso(t, F("juntos", 18) + 0.6, F("juntos", 18) + 1.0) : 0);
export const pulaBubu = (t: number) => liso(t, F("juntos", 18) + 1.0, F("juntos", 18) + 2.2);
export const vergonha = (t: number) => janela(t, F("tentativas", 22), F("tentativas", 22) + 0.5, F("juntos", 2), F("juntos", 2) + 0.6);
export const QUEDAS: number[] = [];

// ---------- Música: gestos puxados pela letra ----------
const marcas = (...textos: string[]) => CENAS.flatMap((c) => (c.palavras ?? []).filter((p) => textos.includes(sem(p.text))).map((p) => p.start));
const CAVA = marcas("oinc"), PLANTA = marcas("palma", "bate", "co"), CRESCE = marcas("ole", "eee", "achou"), REGA = marcas("muuu", "muu");
const ativo = (lista: number[], t: number, d = 0.5) => lista.reduce((a, s) => Math.max(a, janela(t, s - 0.1, s, s + d, s + d + 0.2)), 0);
export const gestos = (t: number) => ({ toc: ativo(CAVA, t, 0.45), palmas: ativo(PLANTA, t, 0.5), maos: ativo(CRESCE, t, 0.55), pe: ativo(REGA, t, 0.5) });
export const MUSICA_MUU = REGA, MUSICA_OINC = CAVA, MUSICA_CO = marcas("co");
const hop = (t: number, a: number, h = 0.9, d = 0.5) => { const s = (t - a) / d; return s > 0 && s < 1 ? 4 * h * s * (1 - s) : 0; };
const pulo = (q: Q, t: number) => CRESCE.reduce((a, s) => a + hop(t, s + 0.2, 0.6, 0.42), 0) + [F("descoberta", 5), F("juntos", 11), F("juntos", 17)].reduce((a, s) => a + hop(t, s), 0) + (q === "M" ? hop(t, F("juntos", 20) + 0.6) : 0);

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

const n = (id: string, i: number, ps: string[]) => ps.map((p, k): [number, string] => [pf(id, i, p), String(k + 1)]);
export const CONTAGEM: [number, string][] = [...n("juntos", 16, ["um", "dois", "tres"])];
