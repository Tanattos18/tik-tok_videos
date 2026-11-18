import linha from "./linha.json";
import { janela, liso } from "../mat";
import { altura, chao } from "../tempo";

// EP 15 (série "Lumi na Bíblia"): Jonas e o Grande Peixe. Tudo deriva dos tempos das falas (linha.json, gerado por audio/gerar.py ep15).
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
// "quintal" (casa da turma), "sup" (porto, praia e Nínive, em x = DX) ou "fundo" (debaixo d'água, em x = DX2)
export type Lugar = "quintal" | "sup" | "fundo";
export const VIAGEM_IDA = () => pf("casa", 10, "dentro") - 0.2;
export const VIAGEM_VOLTA = () => C("volta").de;
export const T_FUNDO = () => C("fundo").de; // a turma mergulha
export const T_PRAIA = () => F("fundo", 12); // o peixe leva Jonas à praia (volta à superfície)
export const lugar = (t: number): Lugar => (t < VIAGEM_IDA() || t >= VIAGEM_VOLTA() ? "quintal" : t >= T_FUNDO() && t < T_PRAIA() ? "fundo" : "sup");
export const naBiblia = (t: number) => lugar(t) !== "quintal";
export const naHistoria = (t: number) => t >= C("casa").de && t < C(MF).de;
const fora = (t: number) => !naHistoria(t);

// Quintal: mesa com a Bíblia entre a turma e a câmera
export const BASE = { x: 24, z: 0.2 };
export const YB = altura(BASE.x, BASE.z);
export const MESA = { x: 25.3, z: 2.2 };
export const DX = 3000, DY = 4, DX2 = 6000;
const casa = (i: number) => F("casa", i), na = (i: number) => F("navio", i), fu = (i: number) => F("fundo", i), ni = (i: number) => F("ninive", i);

// ---------- Superfície: porto, tempestade, navio ----------
export const SHORE_Z = 0;
// Navio: no cais, parte no meio da fala 4 e sai para o mar
export const T_EMBARCA = () => pf("navio", 4, "entrou");
export const navioZ = (t: number) => -9 - 21 * liso(t, T_EMBARCA() + 0.5, na(7) + 3);
export const NAVIO_X = -8;
// Tempestade (Jonas 1:4): do vento forte até o mar se acalmar
export const T_VENTO = () => na(7) + 0.2;
export const T_CALMA = () => pf("navio", 13, "acalmou");
export const tempestade = (t: number) => janela(t, T_VENTO(), T_VENTO() + 2.4, T_CALMA() - 0.3, T_CALMA() + 2.2);
// Jonas lançado ao mar (Jonas 1:15)
export const T_LANCA = () => pf("navio", 12, "lancaram");
export const lanca = (t: number) => liso(t, T_LANCA() - 0.2, T_LANCA() + 0.9);
// Voz do Senhor: luz sobre Jonas (Deus nunca com rosto)
export const luzDeus = (t: number) => Math.max(janela(t, na(2) + 0.3, na(2) + 1.2, FA("navio", 2) - 0.6, FA("navio", 2) + 0.2), janela(t, ni(0) + 0.3, ni(0) + 1.2, FA("ninive", 0) - 0.6, FA("ninive", 0) + 0.2));
export const jonasDorme = (t: number) => janela(t, pf("navio", 9, "dormindo") - 1.0, pf("navio", 9, "dormindo") + 0.2, F("navio", 10) + 0.1, F("navio", 10) + 0.8);
export const marinheiroMedo = (t: number) => janela(t, T_VENTO() + 0.5, T_VENTO() + 1.5, T_CALMA(), T_CALMA() + 1);

// ---------- Fundo do mar ----------
export const T_ABRE = () => pf("fundo", 5, "abriu");
export const T_ENGOLE = () => pf("fundo", 5, "engoliu");
export const aproxima = (t: number) => liso(t, fu(2), fu(4) + 2.0);
export const bocaPeixe = (t: number) => janela(t, T_ABRE() - 0.2, T_ABRE() + 0.5, T_ENGOLE() + 0.3, T_ENGOLE() + 0.9);
export const engolido = (t: number) => liso(t, T_ENGOLE() + 0.3, T_ENGOLE() + 1.5);
export const peixeFx = (t: number) => 64 + (-0.5 - 64) * aproxima(t) - 9 * liso(t, T_ENGOLE() + 0.8, T_ENGOLE() + 9);
export const jonasNoPeixe = (t: number) => t >= T_ENGOLE() + 0.3;
export const T_ORA = () => pf("fundo", 10, "aflicao") - 0.1;
export const oracao = (t: number) => janela(t, F("fundo", 9) + 1.0, F("fundo", 10) - 0.2, FA("fundo", 10) + 0.4, FA("fundo", 10) + 0.9);

// ---------- Praia e Nínive ----------
export const T_VOMITA = () => pf("fundo", 12, "vomitou");
export const chegaPeixe = (t: number) => liso(t, F("fundo", 12), T_VOMITA() - 0.2);
export const cospe = (t: number) => liso(t, T_VOMITA(), T_VOMITA() + 1.2);
export const peixeSai = (t: number) => liso(t, T_VOMITA() + 1.6, T_VOMITA() + 5.0);
export const T_NINIVE = () => C("ninive").de;
export const T_CREU = () => pf("ninive", 5, "creu");
export const creu = (t: number) => liso(t, T_CREU(), T_CREU() + 2.0);
export const joelhos = (t: number) => liso(t, pf("ninive", 5, "vestiram"), pf("ninive", 5, "vestiram") + 1.8) ;
export const reiSaco = (t: number) => liso(t, F("ninive", 6) + 2.0, F("ninive", 6) + 3.0);

// ---------- Turma ----------
const LUGQ: Record<Q, [number, number]> = { E: [23.4, 0.5], L: [25.5, 0.7], M: [27.7, 0.4] };
const LUGS: Record<Q, [number, number]> = { E: [22, 6], L: [24.6, 6], M: [27.4, 6] }; // porto e praia
const LUGF: Record<Q, [number, number]> = { E: [24, -4], L: [26.6, -4], M: [29.4, -4] }; // fundo do mar
const LUGN: Record<Q, [number, number]> = { E: [-18, 142], L: [-15.4, 142], M: [-12.6, 142] }; // Nínive
export const NIN = { x: 0, z: 150 };
export const pos = (q: Q, t: number): V => {
  const l = lugar(t);
  if (l === "sup") {
    const [x, z] = t >= T_NINIVE() ? LUGN[q] : LUGS[q];
    return [DX + x, DY + pulo(q, t), z];
  }
  if (l === "fundo") { const [x, z] = LUGF[q]; return [DX2 + x, DY + pulo(q, t) + 0.3 * Math.sin(t * 1.3 + x), z]; }
  const [x, z] = LUGQ[q];
  return [x, chao(x) + pulo(q, t), z];
};
export const andando = (_q: Q, _t: number) => ({ vx: 0, vz: 0 });

// ---------- Contagem: os três dias ----------
const n = (id: string, i: number, ps: string[]) => ps.map((p, k): [number, string] => [pf(id, i, p), String(k + 1)]);
export const CONTAGEM: [number, string][] = [...n("fundo", 8, ["um", "dois", "tres"])];

// ---------- Sentimentos ----------
export const medoTurma = (t: number) => (fora(t) ? 0 : Math.max(janela(t, T_VENTO() + 0.3, T_VENTO() + 1.0, FA("navio", 8), FA("navio", 8) + 0.6), janela(t, pf("fundo", 4, "silencio") - 0.3, pf("fundo", 4, "silencio"), FA("fundo", 6), FA("fundo", 6) + 0.6)) * 0.8);
export const medoMiguel = (t: number) => (fora(t) ? 0 : Math.max(janela(t, na(14), na(14) + 0.4, FA("navio", 14), FA("navio", 14) + 0.5) * 0.6, medoTurma(t) * 0.9));
export const tristeEloa = (t: number) => (fora(t) ? 0 : janela(t, casa(2), casa(2) + 0.4, FA("casa", 4), FA("casa", 4) + 0.5));
export const coragemMiguel = (t: number) => (fora(t) ? 0 : janela(t, F("volta", 4), F("volta", 4) + 0.4, F("volta", 5), F("volta", 5) + 0.5));
export const encanto = (t: number) => (fora(t) ? 0 : Math.max(janela(t, na(0), na(0) + 0.3, FA("navio", 1), FA("navio", 1) + 0.4), janela(t, fu(0), fu(0) + 0.3, FA("fundo", 1), FA("fundo", 1) + 0.4), janela(t, F("fundo", 13), F("fundo", 13) + 0.3, FA("fundo", 13), FA("fundo", 13) + 0.4), janela(t, ni(3), ni(3) + 0.3, FA("ninive", 3), FA("ninive", 3) + 0.4), janela(t, ni(9), ni(9) + 0.3, FA("ninive", 10), FA("ninive", 10) + 0.4)));
export const lendo = (t: number) => (fora(t) ? 0 : janela(t, casa(8) - 0.3, casa(8) + 0.2, VIAGEM_IDA(), VIAGEM_IDA() + 0.1));
export const luzLanterna = (t: number) => (fora(t) ? 0 : Math.max(liso(t, pf("casa", 8, "acendeu") - 0.2, pf("casa", 8, "acendeu") + 0.4) * (1 - liso(t, VIAGEM_IDA(), VIAGEM_IDA() + 0.3)), janela(t, F("ninive", 11) + 0.6, F("ninive", 11) + 1.2, 1e4, 1e4 + 1) * (1 - liso(t, VIAGEM_VOLTA() + 1.0, VIAGEM_VOLTA() + 2.0))));
// Clarão da viagem (ida e volta)
export const clarao = (t: number) => Math.max(janela(t, VIAGEM_IDA() - 1.4, VIAGEM_IDA() - 0.05, VIAGEM_IDA() + 0.05, VIAGEM_IDA() + 1.1), janela(t, VIAGEM_VOLTA() - 1.0, VIAGEM_VOLTA() - 0.05, VIAGEM_VOLTA() + 0.05, VIAGEM_VOLTA() + 1.0));

// ---------- Música: gestos puxados pela letra ----------
const marcas = (...textos: string[]) => CENAS.flatMap((c) => (c.palavras ?? []).filter((p) => textos.includes(sem(p.text))).map((p) => p.start));
const PULA = marcas("uo", "eee", "aleluia"), PALMA = marcas("palma", "louva", "cantar"), MAOS = marcas("cima", "mao", "demais"), PE = marcas("pe", "obedecer");
const ativo = (lista: number[], t: number, dd = 0.5) => lista.reduce((a, s) => Math.max(a, janela(t, s - 0.1, s, s + dd, s + dd + 0.2)), 0);
export const gestos = (t: number) => ({ maos: Math.max(ativo(PULA, t, 0.45), ativo(MAOS, t, 0.5)), palmas: ativo(PALMA, t, 0.5), pe: ativo(PE, t, 0.45) });
const hop = (t: number, a: number, h = 0.9, dd = 0.5) => { const s = (t - a) / dd; return s > 0 && s < 1 ? 4 * h * s * (1 - s) : 0; };
const pulo = (_q: Q, t: number) => PULA.reduce((a, s) => a + hop(t, s + 0.15, 0.6, 0.42), 0)
  + (naHistoria(t) ? [pf("ninive", 9, "perdoou") + 0.2, F("fundo", 13) + 0.3].reduce((a, s) => a + hop(t, s), 0) : 0);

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
export const boca = { L: bocaDe(palavrasDe("L", true)), E: bocaDe(palavrasDe("E", false)), M: bocaDe(palavrasDe("M", false)), J: bocaDe(palavrasDe("J", false)) };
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
export const TEMPOS = { casa, na, fu, ni };
