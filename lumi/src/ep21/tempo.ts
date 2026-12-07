import linha from "./linha.json";
import { janela, liso } from "../mat";
import { altura, chao } from "../tempo";

// EP 21 (série "Lumi na Bíblia"): Deus Criou Tudo (Gênesis 1 e 2). Tudo deriva dos tempos das falas (linha.json, gerado por audio/gerar.py ep21).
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
// "quintal" (casa da turma, mesmo lugar do EP 13) ou "biblia" (a criação do mundo, longe dali, no mesmo mundo)
export const VIAGEM_IDA = () => pf("casa", 12, "dentro") - 0.2; // a luz toma a tela e a turma aparece no escuro, sobre as águas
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
// A criação: grupo deslocado para longe (x = 3000), chão na altura DY
export const DX = 3000, DY = 4;
export const FOCO = { x: 0, z: -14 };
export const EST = { x: 0, z: 0 };
const d1 = (i: number) => F("dias1", i), d2 = (i: number) => F("dias2", i), d3 = (i: number) => F("dias3", i);
const d1A = (i: number) => FA("dias1", i), d2A = (i: number) => FA("dias2", i), d3A = (i: number) => FA("dias3", i);
const casa = (i: number) => F("casa", i), vo = (i: number) => F("volta", i);

// ---------- Os seis dias (Gênesis 1 e 2): tudo preso às falas ----------
// Dia 1: a luz (voz de Deus: dias1 fala 4). Dia 2: o céu (7). Dia 3: terra e mares (9) e plantas (11). Dia 4: sol, lua e estrelas (dias2 0 e 1).
// Dia 5: peixes, baleia e aves (dias2 5 e 6). Dia 6: bichos (dias3 0) e o homem e a mulher (dias3 3). Dia 7: descanso (dias3 6).
export const luz = (t: number) => (!naBiblia(t) ? 0 : liso(t, d1(4) - 0.1, d1(4) + 1.6));
export const ceuAzul = (t: number) => (!naBiblia(t) ? 0 : liso(t, d1(7) + 0.6, d1(7) + 3.2));
export const terra = (t: number) => (!naBiblia(t) ? 0 : liso(t, d1(9) + 1.0, d1(9) + 5.0));
export const flora = (t: number) => (!naBiblia(t) ? 0 : liso(t, d1(11) + 0.2, d1(11) + 4.0));
export const astros = (t: number) => (!naBiblia(t) ? 0 : liso(t, d2(0) + 1.2, d2(1) + 2.0));
// o céu escurece um pouco depois do dia 4 para mostrar lua e estrelas, e volta ao dia no dia 6
export const entardecer = (t: number) => (!naBiblia(t) ? 0 : liso(t, d2(0) - 0.4, d2(0) + 1.4) * (1 - liso(t, d2(4) + 0.5, d2(4) + 3.5)));
export const aguaViva = (t: number) => (!naBiblia(t) ? 0 : liso(t, d2(5) + 0.4, d2(5) + 2.4));
export const baleia = (t: number) => (!naBiblia(t) ? 0 : liso(t, d2(6) + 0.2, d2(6) + 2.4));
export const aves = (t: number) => (!naBiblia(t) ? 0 : liso(t, d2(6) - 1.0, d2(6) + 1.2));
export const bichos = (t: number) => (!naBiblia(t) ? 0 : liso(t, d3(0) + 0.5, d3(0) + 3.5));
export const gente = (t: number) => (!naBiblia(t) ? 0 : liso(t, d3(3) + 1.2, d3(3) + 3.4));
export const descanso = (t: number) => (!naBiblia(t) ? 0 : liso(t, d3(6) + 0.2, d3(6) + 3.0));
// A voz de Deus: pulsos de luz nos momentos "e disse Deus"
const FALAS_DEUS: number[] = [];
export const palavraDeDeus = (t: number) => {
  if (!naBiblia(t)) return 0;
  if (!FALAS_DEUS.length) FALAS_DEUS.push(d1(4), d1(7), d1(9), d2(0), d2(5), d3(0), d3(3), d3(6));
  return FALAS_DEUS.reduce((a, s) => Math.max(a, janela(t, s - 0.1, s + 0.2, s + 1.2, s + 2.6)), 0);
};
// Claridade geral do mundo da criação (0 = trevas, 1 = dia)
export const claridade = (t: number) => (!naBiblia(t) ? 1 : Math.max(0.0, 0.18 * luz(t) + 0.82 * ceuAzul(t)) * (1 - 0.45 * entardecer(t)));
// Câmeras de céu: a mira não é puxada para a turma
export const semCentro = (t: number) => naBiblia(t) && (
  janela(t, d1(4) - 0.3, d1(4), d1A(4) + 2.4, d1A(4) + 3.0) > 0 || janela(t, d1(7) - 0.3, d1(7), d1A(7), d1A(7) + 0.5) > 0 ||
  janela(t, d2(0) - 0.3, d2(0), d2A(1), d2A(1) + 0.5) > 0 || janela(t, d2(5) - 0.3, d2(5), d2A(6), d2A(6) + 0.5) > 0 ||
  janela(t, d3(6) - 0.3, d3(6), d3A(6), d3A(6) + 0.5) > 0 || janela(t, d1(9) - 0.3, d1(9), d1A(9), d1A(9) + 0.5) > 0);
// Lixo do quintal: aparece na cena da casa (fala 2) e some quando a turma recolhe (volta 3)
export const lixo = (t: number) => (t < casa(2) + 0.4 ? 0 : t < vo(3) ? 1 : 1 - liso(t, vo(3) + 0.3, vo(3) + 3.5));

// ---------- Turma ----------
const LUGQ: Record<Q, [number, number]> = { E: [22.4, 0.9], L: [25.5, 1.0], M: [28.0, 0.7] };
// Na criação (coordenadas locais): numa ilhota de pedra, de lado para a luz, a turma toda no mesmo lugar o episódio inteiro
const JER: Record<Q, [number, number]> = { E: [-11.0, -3.0], L: [-8.6, -2.4], M: [-6.2, -3.0] };
export const pos = (q: Q, t: number): V => {
  if (naBiblia(t)) {
    const [x, z] = JER[q];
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

// ---------- Contagem (este episódio não conta nada) ----------
export const CONTAGEM: [number, string][] = [];

// ---------- Sentimentos ----------
export const impaciencia = (_t: number) => 0;
export const tristezaMiguel = (t: number) => (fora(t) ? 0 : janela(t, F("dias3", 8), F("dias3", 8) + 0.5, FA("dias3", 8), FA("dias3", 8) + 0.6) * 0.8);
export const medoTurma = (t: number) => (fora(t) ? 0 : janela(t, d1(0), d1(0) + 0.3, d1A(1), d1A(1) + 0.4));
export const coragemMiguel = (_t: number) => 0;
export const encanto = (t: number) => (fora(t) ? 0 : Math.max(janela(t, d1(5), d1(5) + 0.3, d1A(6), d1A(6) + 0.4), janela(t, d1(8), d1(8) + 0.3, d1A(8), d1A(8) + 0.4), janela(t, d1(10), d1(10) + 0.3, d1A(10), d1A(10) + 0.4), janela(t, d1(12), d1(12) + 0.3, d1A(12), d1A(12) + 0.4), janela(t, d2(2), d2(2) + 0.3, d2A(3), d2A(3) + 0.4), janela(t, d2(7), d2(7) + 0.3, d2A(8), d2A(8) + 0.4), janela(t, d3(1), d3(1) + 0.3, d3A(2), d3A(2) + 0.4), janela(t, d3(5), d3(5) + 0.3, d3A(5), d3A(5) + 0.4), janela(t, d3(7), d3(7) + 0.3, d3A(7), d3A(7) + 0.4), janela(t, vo(3), vo(3) + 0.3, FA("volta", 4), FA("volta", 4) + 0.3)));
export const lendo = (t: number) => (fora(t) ? 0 : janela(t, casa(10) - 0.3, casa(10) + 0.2, VIAGEM_IDA(), VIAGEM_IDA() + 0.1));
export const luzLanterna = (t: number) => (fora(t) ? 0 : Math.max(liso(t, pf("casa", 10, "acendeu") - 0.2, pf("casa", 10, "acendeu") + 0.4) * (1 - liso(t, VIAGEM_IDA(), VIAGEM_IDA() + 0.3)), (naBiblia(t) ? 1 - luz(t) * 0.8 : 0) * liso(t, VIAGEM_IDA() + 0.2, VIAGEM_IDA() + 1.0), janela(t, d3(9) + 0.6, d3(9) + 1.2, 1e4, 1e4 + 1) * (1 - liso(t, VIAGEM_VOLTA() + 1.0, VIAGEM_VOLTA() + 2.0))));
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
export const TEMPOS = { casa, d1, d2, d3, vo };
