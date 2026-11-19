import linha from "./linha.json";
import { janela, liso } from "../mat";
import { altura, chao } from "../tempo";

// EP 16 ("Lumi na Bíblia"): A Arca de Noé! Tudo deriva dos tempos das falas (linha.json, gerado por audio/gerar.py ep16).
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
// "quintal" (casa da turma, mesmo lugar do EP 13) ou "biblia" (a arca, longe dali, no mesmo mundo)
export const VIAGEM_IDA = () => pf("casa", 10, "dentro") - 0.2; // a luz toma a tela e a turma aparece junto da arca
export const VIAGEM_VOLTA = () => C("volta").de;
export const naBiblia = (t: number) => t >= VIAGEM_IDA() && t < VIAGEM_VOLTA();
export const naHistoria = (t: number) => t >= C("casa").de && t < C(MF).de;
const fora = (t: number) => !naHistoria(t);

// Quintal: mesa com a Bíblia entre a turma e a câmera
export const BASE = { x: 24, z: 0.2 };
export const YB = altura(BASE.x, BASE.z);
export const MESA = { x: 25.3, z: 2.2 };
// A arca: grupo deslocado para longe (x = 3000); o chão fica na altura 4, a mesma do terreno plano
export const DX = 3000, DY = 4;
const casa = (i: number) => F("casa", i), ar = (i: number) => F("arca", i), ch = (i: number) => F("chuva", i);
const arA = (i: number) => FA("arca", i), chA = (i: number) => FA("chuva", i);

// ---------- A arca (Gênesis 6 a 9) ----------
export const ARCA_Z = -30, DECK = 12; // centro da arca (z local) e altura do convés
// Construção: já está alta quando a turma chega e termina de ser levantada enquanto a narradora fala dela
export const construcao = (t: number) => liso(t, ar(0), ar(7) + 2.0);
export const cabine = (t: number) => liso(t, ar(4) - 0.5, ar(7) + 1.5);
export const martelo = (t: number) => (t < ar(6) - 0.2 || t > arA(6) + 0.4 ? 0 : 1);
// Fila dos bichos: cada casal entra pela porta (e_k) e anda uns 12 s pelo caminho até lá
export const NCASAIS = 6, CAMINHADA = 12;
export const TD = () => pf("arca", 17, "fechou"); // o Senhor fecha a porta (Gênesis 7:16)
export const entra = (k: number) => TD() - 1.4 - (NCASAIS - 1 - k) * 2.0; // instante em que o casal k chega à porta
// Chuva, dilúvio e fim da água
export const W_MAX = 24;
export const chuvaI = (t: number) => liso(t, ar(19) + 0.3, ch(0) + 0.8) * (1 - liso(t, ch(6) + 2, ch(7) + 0.2));
export const tempestade = (t: number) => 0.85 * liso(t, ar(19) - 0.6, ar(19) + 3) * (1 - liso(t, ch(6) + 2.5, ch(7) + 2.5));
export const agua = (t: number) => W_MAX * liso(t, ch(0) + 3, ch(3) + 1.5) * (1 - liso(t, ch(6) + 1, ch(8) + 3));
export const arcaY = (t: number) => Math.max(0, agua(t) - 0.4);
// Saída: bichos e família descem da arca (Gênesis 8:15-19)
export const SAIDA = () => ch(12) + 0.7;
// Arco-íris (Gênesis 9:13): cresce quando a narradora fala "arco"
export const arco = (t: number) => (t < C("chuva").de ? 0 : liso(t, pf("chuva", 14, "arco") - 0.2, pf("chuva", 14, "arco") + 4.0));
// Pomba (Gênesis 8:8-12): sai, volta, sai de novo e volta com a folha de oliveira
export const VOOS: [number, number][] = [[pf("chuva", 10, "soltou", 0), pf("chuva", 10, "voltou", 0) + 0.5], [pf("chuva", 10, "soltou", 1), pf("chuva", 10, "voltou", 1) + 0.9]];
export const folhaOliveira = (t: number) => (t >= VOOS[1][1] - 1.2 && t < ch(12) + 4 ? 1 : 0);
export const festaB = (t: number) => (t < ch(13) ? 0 : janela(t, ch(13), ch(13) + 0.6, VIAGEM_VOLTA() - 0.2, VIAGEM_VOLTA()));
export const sol = (t: number) => (t < ch(7) ? 0 : liso(t, ch(7), ch(7) + 2));

// ---------- Turma ----------
const LUGQ: Record<Q, [number, number]> = { E: [23.4, 0.5], L: [25.5, 0.7], M: [27.7, 0.4] };
// Junto da arca (coordenadas locais): na frente, ao lado do caminho dos bichos
const LUGA: Record<Q, [number, number]> = { E: [-17, -3.2], L: [-14.2, -3.6], M: [-11.4, -3.2] };
// Durante a chuva: no convés da arca, que boia
const LUGD: Record<Q, [number, number]> = { E: [13, -25.2], L: [16, -25.8], M: [19, -25.2] };
export const noConves = (t: number) => t >= ch(0) - 0.3;
// Posição no mundo
export const pos = (q: Q, t: number): V => {
  if (naBiblia(t)) {
    if (noConves(t)) { const [x, z] = LUGD[q]; return [DX + x, DY + DECK + arcaY(t) + pulo(q, t), z]; }
    const [x, z] = LUGA[q];
    return [DX + x, DY + pulo(q, t), z];
  }
  const [x, z] = LUGQ[q];
  return [x, chao(x) + pulo(q, t), z];
};
export const andando = (q: Q, t: number) => {
  const p0 = pos(q, t - 0.15), p1 = pos(q, t + 0.15);
  if (Math.abs(p1[0] - p0[0]) > 20 || Math.abs(p1[2] - p0[2]) > 20) return { vx: 0, vz: 0 }; // corte da viagem
  return { vx: (p1[0] - p0[0]) / 0.3, vz: (p1[2] - p0[2]) / 0.3 };
};
export const maosDadas = (_t: number) => 0;

// ---------- Contagem: os casais de bichos ----------
const n = (id: string, i: number, ps: string[]) => ps.map((p, k): [number, string] => [pf(id, i, p), String(k + 1)]);
export const CONTAGEM: [number, string][] = [...n("arca", 14, ["um", "dois", "tres"])];

// ---------- Sentimentos ----------
export const medoMiguel = (t: number) => (fora(t) ? 0 : Math.max(janela(t, casa(2), casa(2) + 0.4, FA("casa", 4), FA("casa", 4) + 0.6), 0.5 * janela(t, ar(9), ar(9) + 0.4, FA("arca", 9), FA("arca", 9) + 0.5)));
export const medoTurma = (t: number) => (fora(t) ? 0 : 0.6 * janela(t, ar(19), ar(19) + 0.3, ch(1), ch(1) + 0.4));
export const coragemMiguel = (t: number) => (fora(t) ? 0 : Math.max(janela(t, ch(3), ch(3) + 0.5, chA(5), chA(5) + 0.5), janela(t, F("volta", 1), F("volta", 1) + 0.4, 1e4, 1e4 + 1)));
export const encanto = (t: number) => (fora(t) ? 0 : Math.max(janela(t, ar(0), ar(0) + 0.3, FA("arca", 3), FA("arca", 3) + 0.4), janela(t, ar(13), ar(13) + 0.3, FA("arca", 14), FA("arca", 14) + 0.3), janela(t, ch(7), ch(7) + 0.3, chA(7), chA(7) + 0.3), janela(t, ch(13), ch(13) + 0.3, chA(17), chA(17) + 0.3)));
export const lendo = (t: number) => (fora(t) ? 0 : janela(t, casa(8) - 0.3, casa(8) + 0.2, VIAGEM_IDA(), VIAGEM_IDA() + 0.1));
export const luzLanterna = (t: number) => (fora(t) ? 0 : Math.max(liso(t, pf("casa", 8, "acendeu") - 0.2, pf("casa", 8, "acendeu") + 0.4) * (1 - liso(t, VIAGEM_IDA(), VIAGEM_IDA() + 0.3)), janela(t, F("chuva", 18) + 0.6, F("chuva", 18) + 1.2, 1e4, 1e4 + 1) * (1 - liso(t, VIAGEM_VOLTA() + 1.0, VIAGEM_VOLTA() + 2.0))));
// Clarão da viagem (ida e volta): a tela fica branca-dourada
export const clarao = (t: number) => Math.max(janela(t, VIAGEM_IDA() - 1.4, VIAGEM_IDA() - 0.05, VIAGEM_IDA() + 0.05, VIAGEM_IDA() + 1.1), janela(t, VIAGEM_VOLTA() - 1.0, VIAGEM_VOLTA() - 0.05, VIAGEM_VOLTA() + 0.05, VIAGEM_VOLTA() + 1.0));

// ---------- Música: gestos puxados pela letra ----------
const marcas = (...textos: string[]) => CENAS.flatMap((c) => (c.palavras ?? []).filter((p) => textos.includes(sem(p.text))).map((p) => p.start));
const PULA = marcas("uo", "eee", "aleluia"), PALMA = marcas("palma", "louva", "cantar"), MAOS = marcas("cima", "arca"), PE = marcas("pe");
const ativo = (lista: number[], t: number, dd = 0.5) => lista.reduce((a, s) => Math.max(a, janela(t, s - 0.1, s, s + dd, s + dd + 0.2)), 0);
export const gestos = (t: number) => ({ maos: Math.max(ativo(PULA, t, 0.45), ativo(MAOS, t, 0.5)), palmas: ativo(PALMA, t, 0.5), pe: ativo(PE, t, 0.45) });
const hop = (t: number, a: number, h = 0.9, dd = 0.5) => { const s = (t - a) / dd; return s > 0 && s < 1 ? 4 * h * s * (1 - s) : 0; };
const pulo = (_q: Q, t: number) => PULA.reduce((a, s) => a + hop(t, s + 0.15, 0.6, 0.42), 0)
  + (naHistoria(t) ? [ch(15) + 0.2, ch(17) + 0.3].reduce((a, s) => a + hop(t, s), 0) : 0);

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
export const TEMPOS = { casa, ar, ch, arA, chA };
