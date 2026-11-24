import linha from "./linha.json";
import { janela, liso } from "../mat";
import { altura, chao } from "../tempo";

// EP 17 (série "Lumi na Bíblia"): Davi e Golias! Tudo deriva dos tempos das falas (linha.json, gerado por audio/gerar.py ep17).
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
export const BATIDA = 60 / 116;
export const MA = "musica_abertura", MF = "musica_final";
export const musicaEm = (t: number) => CENAS.find((c) => c.musica && t >= c.de && t < c.ate);
const sem = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z]/g, "");
export const pf = (id: string, i: number, texto: string, n = 0) => por[id].falas![i].palavras.filter((p) => sem(p.text).startsWith(texto))[n]?.start ?? F(id, i);

// ---------- Onde a turma está ----------
// "quintal" (casa da turma, mesmo lugar do EP 13) ou "biblia" (o deserto e o mar, longe dali, no mesmo mundo)
export const VIAGEM_IDA = () => pf("casa", 10, "dentro") - 0.2; // a luz toma a tela e a turma aparece no deserto
export const VIAGEM_VOLTA = () => C("volta").de;
export const naBiblia = (t: number) => t >= VIAGEM_IDA() && t < VIAGEM_VOLTA();
export const naHistoria = (t: number) => t >= C("casa").de && t < C(MF).de;
const fora = (t: number) => !naHistoria(t);

// Quintal: mesa com a Bíblia entre a turma e a câmera
export const BASE = { x: 24, z: 0.2 };
export const YB = altura(BASE.x, BASE.z);
export const MESA = { x: 25.3, z: 2.2 };
// Deserto: grupo deslocado para longe (x = 3000); o chão do deserto fica na altura 4, a mesma do terreno plano
export const DX = 3000, DY = 4;
const casa = (i: number) => F("casa", i), de = (i: number) => F("deserto", i), ma = (i: number) => F("mar", i);
const maA = (i: number) => FA("mar", i);

// ---------- Vale de Elá (1 Samuel 17): Golias, Davi, a funda e a pedra ----------
const lerp = (a: number, b: number, m: number) => a + (b - a) * m;
export const noite = (_t: number) => 0;
export const ZG = { fila: -100, para: -64, encontro: -52 }; // onde Golias está (z local do vale)
export const T_GIRA = () => pf("mar", 10, "girou");
export const T_ATIRA = () => F("mar", 11) - 0.05;
export const T_HIT = () => pf("mar", 12, "testa");
export const golZ = (t: number) => (t < ma(8) ? lerp(ZG.fila, ZG.para, liso(t, de(4) - 0.2, de(4) + 4)) : lerp(ZG.para, ZG.encontro, liso(t, ma(8), T_ATIRA())));
export const golAparece = (t: number) => naBiblia(t) && t > de(4) - 1;
export const golAnda = (t: number) => (Math.abs(golZ(t + 0.2) - golZ(t - 0.2)) > 0.05 ? 1 : 0);
export const golGrita = (t: number) => Math.max(janela(t, de(9), de(9) + 0.4, FA("deserto", 9), FA("deserto", 9) + 0.4), janela(t, ma(3), ma(3) + 0.3, FA("mar", 3), FA("mar", 3) + 0.4));
export const golQueda = (t: number) => liso(t, T_HIT() + 0.1, T_HIT() + 1.4);
// Pedra: voa da funda de Davi até a testa de Golias (câmera lenta: chega junto da fala "acertou a testa")
export const voo = (t: number) => Math.min(1, Math.max(0, (t - T_ATIRA()) / (T_HIT() - T_ATIRA())));
export const gira = (t: number) => janela(t, T_GIRA(), T_GIRA() + 0.2, T_ATIRA(), T_ATIRA() + 0.05);
// Davi: no meio do exército, depois no riacho (pega as pedras) e depois corre ao gigante
export const daviAparece = (t: number) => naBiblia(t) && t > de(12) - 0.3;
type K = [number, number, number];
const CHD: K[] = [[0, -8, -7], [ma(0) + 0.5, -8, -7], [ma(0) + 6, 0, -29], [ma(8) + 0.5, 0, -30], [ma(10) - 0.6, 0, -35], [1e5, 0, -35]];
const interp = (k: K[], t: number): [number, number] => {
  if (t <= k[0][0]) return [k[0][1], k[0][2]];
  for (let i = 0; i + 1 < k.length; i++) if (t <= k[i + 1][0]) { const m = liso(t, k[i][0], k[i + 1][0]); return [k[i][1] + (k[i + 1][1] - k[i][1]) * m, k[i][2] + (k[i + 1][2] - k[i][2]) * m]; }
  return [k[k.length - 1][1], k[k.length - 1][2]];
};
export const daviPos = (t: number) => interp(CHD, t);
export const daviAnda = (t: number) => { const a = daviPos(t - 0.2), b = daviPos(t + 0.2); return { vx: (b[0] - a[0]) / 0.4, vz: (b[1] - a[1]) / 0.4 }; };
// Filisteus fogem e Israel comemora
export const foge = (t: number) => liso(t, pf("mar", 14, "sairam"), pf("mar", 14, "sairam") + 4);
export const festa = (t: number) => (t < pf("mar", 14, "gritou") ? 0 : janela(t, pf("mar", 14, "gritou"), pf("mar", 14, "gritou") + 0.6, VIAGEM_VOLTA() - 0.2, VIAGEM_VOLTA()));

// ---------- Turma ----------
const LUGQ: Record<Q, [number, number]> = { E: [23.4, 0.5], L: [25.5, 0.7], M: [27.7, 0.4] };
// No vale (coordenadas locais): na beira do vale, ao lado do exército de Israel, olhando para o gigante
const LUGD: Record<Q, [number, number]> = { E: [11.8, -12.6], L: [14.0, -13.2], M: [16.3, -12.5] };
// Pulos de alegria da turma
export const pos = (q: Q, t: number): V => {
  if (naBiblia(t)) { const [x, z] = LUGD[q]; return [DX + x, DY + pulo(q, t), z]; }
  const [x, z] = LUGQ[q];
  return [x, chao(x) + pulo(q, t), z];
};
export const andando = (q: Q, t: number) => {
  const p0 = pos(q, t - 0.15), p1 = pos(q, t + 0.15);
  if (Math.abs(p1[0] - p0[0]) > 20 || Math.abs(p1[2] - p0[2]) > 20) return { vx: 0, vz: 0 }; // corte da viagem
  return { vx: (p1[0] - p0[0]) / 0.3, vz: (p1[2] - p0[2]) / 0.3 };
};

// ---------- Contagem: os três peixes ----------
const n = (id: string, i: number, ps: string[]) => ps.map((p, k): [number, string] => [pf(id, i, p), String(k + 1)]);
export const CONTAGEM: [number, string][] = [];
void n;

// ---------- Sentimentos ----------
export const tristezaEloa = (t: number) => (fora(t) ? 0 : Math.max(janela(t, casa(2), casa(2) + 0.4, FA("casa", 4), FA("casa", 4) + 0.6), janela(t, F("volta", 4), F("volta", 4) + 0.3, FA("volta", 4), FA("volta", 4) + 0.5)));
export const medoTurma = (t: number) => (fora(t) ? 0 : janela(t, de(10), de(10) + 0.3, FA("deserto", 11), FA("deserto", 11) + 0.5));
export const coragemEloa = (t: number) => (fora(t) ? 0 : Math.max(janela(t, ma(15), ma(15) + 0.5, 1e4, 1e4 + 1) * (1 - liso(t, C("volta").de, C("volta").de + 0.1)), janela(t, F("volta", 7), F("volta", 7) + 0.4, 1e4, 1e4 + 1)));
export const encanto = (t: number) => (fora(t) ? 0 : Math.max(janela(t, de(0), de(0) + 0.3, FA("deserto", 1), FA("deserto", 1) + 0.4), janela(t, de(4), de(4) + 0.3, FA("deserto", 5), FA("deserto", 5) + 0.3), janela(t, ma(13), ma(13) + 0.3, FA("mar", 15), FA("mar", 15) + 0.3)));
export const lendo = (t: number) => (fora(t) ? 0 : janela(t, casa(8) - 0.3, casa(8) + 0.2, VIAGEM_IDA(), VIAGEM_IDA() + 0.1));
export const luzLanterna = (t: number) => (fora(t) ? 0 : Math.max(liso(t, pf("casa", 8, "acendeu") - 0.2, pf("casa", 8, "acendeu") + 0.4) * (1 - liso(t, VIAGEM_IDA(), VIAGEM_IDA() + 0.3)), janela(t, F("mar", 16) + 0.6, F("mar", 16) + 1.2, 1e4, 1e4 + 1) * (1 - liso(t, VIAGEM_VOLTA() + 1.0, VIAGEM_VOLTA() + 2.0))));
// Clarão da viagem (ida e volta): a tela fica branca-dourada
export const clarao = (t: number) => Math.max(janela(t, VIAGEM_IDA() - 1.4, VIAGEM_IDA() - 0.05, VIAGEM_IDA() + 0.05, VIAGEM_IDA() + 1.1), janela(t, VIAGEM_VOLTA() - 1.0, VIAGEM_VOLTA() - 0.05, VIAGEM_VOLTA() + 0.05, VIAGEM_VOLTA() + 1.0));

// ---------- Música: gestos puxados pela letra ----------
const marcas = (...textos: string[]) => CENAS.flatMap((c) => (c.palavras ?? []).filter((p) => textos.includes(sem(p.text))).map((p) => p.start));
const PULA = marcas("uo", "eee", "aleluia"), PALMA = marcas("palma", "louva", "cantar"), MAOS = marcas("cima", "mao", "posso"), PE = marcas("pe", "fortalece");
const ativo = (lista: number[], t: number, dd = 0.5) => lista.reduce((a, s) => Math.max(a, janela(t, s - 0.1, s, s + dd, s + dd + 0.2)), 0);
export const gestos = (t: number) => ({ maos: Math.max(ativo(PULA, t, 0.45), ativo(MAOS, t, 0.5)), palmas: ativo(PALMA, t, 0.5), pe: ativo(PE, t, 0.45) });
const hop = (t: number, a: number, h = 0.9, dd = 0.5) => { const s = (t - a) / dd; return s > 0 && s < 1 ? 4 * h * s * (1 - s) : 0; };
const pulo = (_q: Q, t: number) => PULA.reduce((a, s) => a + hop(t, s + 0.15, 0.6, 0.42), 0)
  + (naHistoria(t) ? [ma(13) + 0.3, ma(15) + 0.3].reduce((a, s) => a + hop(t, s), 0) : 0);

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
export const boca = { L: bocaDe(palavrasDe("L", true)), E: bocaDe(palavrasDe("E", false)), M: bocaDe(palavrasDe("M", false)), G: bocaDe(palavrasDe("G", false)), D: bocaDe(palavrasDe("D", false)) };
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
export const TEMPOS = { casa, de, ma, maA };
