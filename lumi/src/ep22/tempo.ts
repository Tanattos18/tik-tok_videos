import linha from "./linha.json";
import { janela, liso } from "../mat";
import { altura, chao } from "../tempo";

// EP 22 (série "Lumi na Bíblia"): Jesus Acalma a Tempestade (Marcos 4:35-41). Tudo deriva dos tempos das falas (linha.json, gerado por audio/gerar.py ep22).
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
// "quintal" (casa da turma, mesmo lugar do EP 13) ou "biblia" (o mar da Galileia, longe dali, no mesmo mundo)
export const VIAGEM_IDA = () => pf("casa", 12, "dentro") - 0.2; // a luz toma a tela e a turma aparece num barquinho, no mar
export const VIAGEM_VOLTA = () => C("volta").de;
export const naBiblia = (t: number) => t >= VIAGEM_IDA() && t < VIAGEM_VOLTA();
export const naHistoria = (t: number) => t >= C("casa").de && t < C(MF).de;
const fora = (t: number) => !naHistoria(t);
export const noEstabulo = (_t: number) => false;
export const passagem = (_t: number) => 0;

// Quintal: mesa com a Bíblia entre a turma e a câmera
export const BASE = { x: 24, z: 0.2 };
export const YB = altura(BASE.x, BASE.z);
export const MESA = { x: 25.3, z: 2.2 };
// O mar: grupo deslocado para longe (x = 3000), água na altura DY
export const DX = 3000, DY = 4;
// Barco de Jesus (14 de comprimento) e barquinho da turma (9), em coordenadas locais do mar
export const B1 = { x: 6, z: -9, comp: 14 }, B2 = { x: -8.6, z: -3, comp: 9 };
export const FOCO = { x: B1.x, z: B1.z };
export const EST = { x: 0, z: 0 };
const m1 = (i: number) => F("mar1", i), m2 = (i: number) => F("mar2", i), m3 = (i: number) => F("mar3", i);
const m1A = (i: number) => FA("mar1", i), m3A = (i: number) => FA("mar3", i);
const casa = (i: number) => F("casa", i), vo = (i: number) => F("volta", i);

// ---------- A tempestade (Marcos 4:35-41): tudo preso às falas ----------
// mar1: Jesus diz "Passemos para o outro lado" (2); o barco se afasta, o céu escurece (6); o vento começa (8).
// mar2: o temporal (0); Jesus dorme na popa (4); os discípulos o despertam (6); Jesus acorda (8) e manda o mar se aquietar (9).
// mar3: o vento cessa, grande bonança (0); "Por que estais tão temerosos?" (4).
export const tormenta = (t: number) => (!naBiblia(t) ? 0 : liso(t, m1(8) + 0.8, m2(0) + 2.6) * (1 - liso(t, m2(9) + 0.7, m2(9) + 2.4)));
export const calma = (t: number) => (!naBiblia(t) ? 0 : liso(t, m2(9) + 1.0, m2(9) + 3.6));
export const escurecer = (t: number) => (!naBiblia(t) ? 0 : liso(t, m1(5), m1(8) + 3));
export const luz = (_t: number) => 1;
export const ceuAzul = (t: number) => (naBiblia(t) ? 1 - tormenta(t) : 0);
export const claridade = (t: number) => (!naBiblia(t) ? 1 : Math.min(1, Math.max(0.1, 0.8 - 0.15 * escurecer(t) - 0.68 * tormenta(t) + 0.2 * calma(t))));
export const entardecer = (_t: number) => 0;
export const sol = (t: number) => (!naBiblia(t) ? 0 : calma(t));
// milagre: raios de luz sobre o barco de Jesus depois do "Cala-te, aquieta-te"
export const milagre = (t: number) => (!naBiblia(t) ? 0 : janela(t, m2(9) + 0.6, m2(9) + 1.8, m3A(5) + 2.0, m3A(6) + 1.0));
// Chuva: no quintal (casa e começo da volta) e no mar (com a tormenta)
export const chuva = (t: number) => {
  if (naBiblia(t)) return Math.max(0, tormenta(t) * 1.0 - 0.05);
  if (t < casa(0)) return 0;
  if (t < VIAGEM_IDA()) return 0.9 * liso(t, casa(0), casa(0) + 1.5);
  if (t < VIAGEM_VOLTA()) return 0;
  return 0.9 * (1 - liso(t, vo(2), vo(3) + 3.5)) * (t > vo(4) + 2 ? 0 : 1);
};
// Relâmpagos (a trovoada soa no mesmo instante, em audio/ep22/historia.py)
const RELAMPAGOS = () => [casa(1) - 0.05, m2(0) + 0.9, m2(2) + 0.2, m2(5) + 0.4, m2(7) + 0.1];
export const relampago = (t: number) => RELAMPAGOS().reduce((a, s) => Math.max(a, janela(t, s, s + 0.04, s + 0.1, s + 0.2), 0.7 * janela(t, s + 0.22, s + 0.26, s + 0.3, s + 0.42)), 0);
// Jesus: de pé, dorme na popa (mar1 6), acorda e se levanta (mar2 8)
export const jesusDeitado = (t: number) => (!naBiblia(t) ? 0 : liso(t, m1(6) + 0.5, m1(6) + 2.2) * (1 - liso(t, m2(8) + 0.3, m2(8) + 1.7)));
// Balanço dos barcos: pequeno no mar calmo, enorme na tempestade (ph = fase de cada barco)
export const rolar = (t: number, ph: number) => {
  const a = 0.03 + 0.2 * tormenta(t) * (1 - 0.0);
  return a * Math.sin(t * 1.5 + ph) + a * 0.4 * Math.sin(t * 2.3 + ph * 2 + 1);
};
export const subir = (t: number, ph: number) => (0.08 + 0.7 * tormenta(t)) * Math.sin(t * 1.1 + ph * 1.7);
// Medo de cada um da turma (a Eloá tem medo de trovão: mais forte)
export const medoQ = (q: Q, t: number) => (!naBiblia(t) ? (q === "E" ? 0.9 * janela(t, casa(1) - 0.1, casa(1) + 0.2, casa(5), casa(5) + 0.5) : 0) : tormenta(t) * (q === "E" ? 1 : q === "M" ? 0.7 : 0.35));
// Câmeras de céu: a mira não é puxada para a turma (este episódio não tem)
export const semCentro = (_t: number) => false;
export const lixo = (_t: number) => 0;

// ---------- Turma ----------
const LUGQ: Record<Q, [number, number]> = { E: [22.4, 0.9], L: [25.5, 1.0], M: [28.0, 0.7] };
// No mar (coordenadas locais): de pé no barquinho, o episódio inteiro
const JER: Record<Q, [number, number]> = { E: [-11.0, -3.0], L: [-8.6, -2.4], M: [-6.2, -3.0] };
export const pos = (q: Q, t: number): V => {
  if (naBiblia(t)) {
    const [x, z] = JER[q];
    return [DX + x, DY - 0.4 + subir(t, 1) - (z - B2.z) * Math.sin(rolar(t, 1)) + pulo(q, t), z];
  }
  const [x, z] = LUGQ[q];
  return [x, chao(x) + pulo(q, t), z];
};
export const andando = (q: Q, t: number) => {
  const p0 = pos(q, t - 0.15), p1 = pos(q, t + 0.15);
  if (Math.abs(p1[0] - p0[0]) > 20 || Math.abs(p1[2] - p0[2]) > 20) return { vx: 0, vz: 0 }; // corte da viagem
  return { vx: (p1[0] - p0[0]) / 0.3, vz: (p1[2] - p0[2]) / 0.3 };
};

// ---------- Contagem (este episódio não conta nada) ----------
export const CONTAGEM: [number, string][] = [];

// ---------- Sentimentos ----------
export const impaciencia = (_t: number) => 0;
export const tristezaMiguel = (_t: number) => 0;
export const medoTurma = (t: number) => tormenta(t);
export const coragemMiguel = (_t: number) => 0;
export const encanto = (t: number) => (fora(t) ? 0 : Math.max(janela(t, m1(0), m1(0) + 0.3, m1A(0), m1A(0) + 0.4), janela(t, m3(1), m3(1) + 0.3, m3A(2), m3A(2) + 0.4), janela(t, m3(7), m3(7) + 0.3, m3A(8), m3A(8) + 0.4), janela(t, vo(1), vo(1) + 0.3, FA("volta", 2), FA("volta", 2) + 0.4), janela(t, vo(5), vo(5) + 0.3, FA("volta", 5), FA("volta", 5) + 0.4), janela(t, vo(10), vo(10) + 0.3, FA("volta", 11), FA("volta", 11) + 0.3)));
export const lendo = (t: number) => (fora(t) ? 0 : janela(t, casa(10) - 0.3, casa(10) + 0.2, VIAGEM_IDA(), VIAGEM_IDA() + 0.1));
export const luzLanterna = (t: number) => (fora(t) ? 0 : Math.max(liso(t, pf("casa", 10, "acendeu") - 0.2, pf("casa", 10, "acendeu") + 0.4) * (1 - liso(t, VIAGEM_IDA(), VIAGEM_IDA() + 0.3)), (naBiblia(t) ? 0.4 * tormenta(t) : 0) * liso(t, VIAGEM_IDA() + 0.2, VIAGEM_IDA() + 1.0), janela(t, m3(8) + 0.6, m3(8) + 1.2, 1e4, 1e4 + 1) * (1 - liso(t, VIAGEM_VOLTA() + 1.0, VIAGEM_VOLTA() + 2.0))));
// Clarão da viagem (ida e volta): a tela fica branca-dourada
export const clarao = (t: number) => Math.max(janela(t, VIAGEM_IDA() - 1.4, VIAGEM_IDA() - 0.05, VIAGEM_IDA() + 0.05, VIAGEM_IDA() + 1.1), janela(t, VIAGEM_VOLTA() - 1.0, VIAGEM_VOLTA() - 0.05, VIAGEM_VOLTA() + 0.05, VIAGEM_VOLTA() + 1.0));

// ---------- Música: gestos puxados pela letra ----------
const marcas = (...textos: string[]) => CENAS.flatMap((c) => (c.palavras ?? []).filter((p) => textos.includes(sem(p.text))).map((p) => p.start));
const PULA = marcas("uo", "eee", "aleluia"), PALMA = marcas("palma", "beleza", "cantar"), MAOS = marcas("cima", "mao", "tudo"), PE = marcas("pe", "flores");
const ativo = (lista: number[], t: number, dd = 0.5) => lista.reduce((a, s) => Math.max(a, janela(t, s - 0.1, s, s + dd, s + dd + 0.2)), 0);
export const gestos = (t: number) => ({ maos: Math.max(ativo(PULA, t, 0.45), ativo(MAOS, t, 0.5)), palmas: ativo(PALMA, t, 0.5), pe: ativo(PE, t, 0.45) });
const hop = (t: number, a: number, h = 0.9, dd = 0.5) => { const s = (t - a) / dd; return s > 0 && s < 1 ? 4 * h * s * (1 - s) : 0; };
const pulo = (_q: Q, t: number) => PULA.reduce((a, s) => a + hop(t, s + 0.15, 0.6, 0.42), 0)
  + 0;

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
export const boca = { L: bocaDe(palavrasDe("L", true)), E: bocaDe(palavrasDe("E", false)), M: bocaDe(palavrasDe("M", false)), A: bocaDe(palavrasDe("A", false)) };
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
export const TEMPOS = { casa, m1, m2, m3, vo };
