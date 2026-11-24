import linha from "./linha.json";
import { janela, liso } from "../mat";
import { altura, chao } from "../tempo";

// EP 18 (série "Lumi na Bíblia"): Daniel na Cova dos Leões (Daniel 6). Tudo deriva dos tempos das falas (linha.json, gerado por audio/gerar.py ep18).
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
// "quintal" (casa da turma, mesmo lugar do EP 13) ou "biblia" (o palácio e a cova, longe dali, no mesmo mundo)
export const VIAGEM_IDA = () => pf("casa", 10, "dentro") - 0.2; // a luz toma a tela e a turma aparece no palácio
export const VIAGEM_VOLTA = () => C("volta").de;
export const naBiblia = (t: number) => t >= VIAGEM_IDA() && t < VIAGEM_VOLTA();
export const naHistoria = (t: number) => t >= C("casa").de && t < C(MF).de;
const fora = (t: number) => !naHistoria(t);

// Quintal: mesa com a Bíblia entre a turma e a câmera
export const BASE = { x: 24, z: 0.2 };
export const YB = altura(BASE.x, BASE.z);
export const MESA = { x: 25.3, z: 2.2 };
// Babilônia: grupo deslocado para longe (x = 3000); o palácio fica em x ~ 0 e a cova dos leões em x ~ CX
export const DX = 3000, DY = 4, CX = 300;
const casa = (i: number) => F("casa", i), pa = (i: number) => F("palacio", i), co = (i: number) => F("cova", i);
const paA = (i: number) => FA("palacio", i), coA = (i: number) => FA("cova", i);
export const noPalacio = (t: number) => naBiblia(t) && t < C("cova").de;

// ---------- Cova: noite, anjo, pedra, corda ----------
// Noite na cova (Daniel 6:18-19): escurece quando o rei vai dormir e amanhece quando ele sai correndo
export const noite = (t: number) => (!naBiblia(t) ? 0 : janela(t, co(6) - 0.4, co(6) + 2.0, co(11) - 0.2, co(11) + 2.5));
export const vento = (t: number) => (!naBiblia(t) ? 0 : janela(t, co(6) - 0.2, co(6) + 1.0, co(7) + 1.5, co(8)));
// Anjo (luz, sem rosto): fecha a boca dos leões (Daniel 6:22)
export const anjo = (t: number) => (!naBiblia(t) ? 0 : janela(t, co(8) - 0.2, co(8) + 1.4, co(11) - 0.4, co(11) + 1.6));
// Pedra na boca da cova: 0 aberta, 1 fechada (selada com o anel do rei)
export const pedra = (t: number) => (t < C("cova").de ? 0 : liso(t, co(3) + 0.3, co(3) + 2.8) * (1 - liso(t, co(11) + 1.2, co(11) + 3.4)));
export const anel = (t: number) => janela(t, co(3) + 3.0, co(3) + 3.3, co(3) + 4.4, co(3) + 4.8);
// Corda: Daniel desce até o fundo da cova
export const desce = (t: number) => (t < C("cova").de ? 0 : liso(t, co(0) + 2.6, co(0) + 6.0));
// Leões: andam em volta de Daniel e, com o anjo, deitam quietinhos
export const leoesQuietos = (t: number) => liso(t, co(8) + 0.2, co(8) + 2.6);
export const leoesPerto = (t: number) => liso(t, co(7) - 0.2, co(7) + 2.2) * (1 - leoesQuietos(t) * 0.4);

// ---------- Palácio: oração de Daniel, príncipes ----------
export const CASA_D = { x: -36, z: -8 }; // quarto de Daniel (aberto para a câmera), janela do lado direito virada para Jerusalém
export const TRONO = { x: 0, z: -38 };
// Daniel ajoelhado, orando três vezes ao dia (Daniel 6:10)
export const ajoelha = (t: number) => (!noPalacio(t) ? 0 : janela(t, pa(12) - 0.2, pa(12) + 0.7, paA(14) + 0.2, paA(14) + 0.9));
export const reverencia = (t: number) => (!noPalacio(t) ? 0 : [0, 1, 2].reduce((a, k) => a + janela(t, pa(12) + 1.0 + k * 1.9, pa(12) + 1.5 + k * 1.9, pa(12) + 1.8 + k * 1.9, pa(12) + 2.4 + k * 1.9), 0));
export const reiTriste = (t: number) => (!noPalacio(t) ? 0 : janela(t, pa(16) - 0.2, pa(16) + 0.4, paA(18), paA(18) + 0.8));
export const reiDeUm = (t: number) => noPalacio(t) && t > pa(18) - 0.3; // o rei se levanta para mandar levar Daniel

// ---------- Turma ----------
const LUGQ: Record<Q, [number, number]> = { E: [23.4, 0.5], L: [25.5, 0.7], M: [27.7, 0.4] };
// Palácio (coordenadas locais): de lado para o trono, junto da corte; e na frente do quarto de Daniel
const PAL: Record<Q, [number, number]> = { E: [9.0, 6.0], L: [11.4, 6.6], M: [13.8, 6.0] };
const QUARTO: Record<Q, [number, number]> = { E: [-31.0, 5.0], L: [-28.6, 5.6], M: [-26.2, 5.0] };
// Cova: do lado direito da entrada, olhando para dentro
const COVA: Record<Q, [number, number]> = { E: [CX + 8.0, 3.0], L: [CX + 10.4, 3.6], M: [CX + 12.8, 3.0] };
type K = [number, number, number];
const chavesP = (q: Q): K[] => [[pa(10) + 0.2, ...PAL[q]], [pa(11) + 3.0, ...QUARTO[q]], [pa(16) - 0.6, ...QUARTO[q]], [pa(16) + 3.6, ...PAL[q]]];
const CHP = { L: chavesP("L"), E: chavesP("E"), M: chavesP("M") };
const interp = (k: K[], t: number): [number, number] => {
  if (t <= k[0][0]) return [k[0][1], k[0][2]];
  for (let i = 0; i + 1 < k.length; i++) if (t <= k[i + 1][0]) { const m = liso(t, k[i][0], k[i + 1][0]); return [k[i][1] + (k[i + 1][1] - k[i][1]) * m, k[i][2] + (k[i + 1][2] - k[i][2]) * m]; }
  const u = k[k.length - 1];
  return [u[1], u[2]];
};
// Posição no mundo
export const pos = (q: Q, t: number): V => {
  if (naBiblia(t)) {
    const [x, z] = t < C("cova").de ? interp(CHP[q], t) : COVA[q];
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
// A turma ora de olhos fechados e mãos juntas (volta para casa)
export const orando = (t: number) => (!naHistoria(t) || naBiblia(t) ? 0 : janela(t, F("volta", 5) - 0.3, F("volta", 5) + 0.2, FA("volta", 5) + 0.2, FA("volta", 5) + 0.9));

// ---------- Contagem: sem contagem neste episódio ----------
export const CONTAGEM: [number, string][] = [];

// ---------- Sentimentos ----------
export const medoMiguel = (t: number) => (fora(t) ? 0 : Math.max(janela(t, co(1), co(1) + 0.4, coA(1), coA(1) + 0.6), 0.8 * janela(t, co(7), co(7) + 0.4, coA(7), coA(7) + 0.5)));
export const medoTurma = (t: number) => (fora(t) ? 0 : Math.max(janela(t, pa(8), pa(8) + 0.3, paA(8), paA(8) + 0.5), 0.6 * janela(t, co(7), co(7) + 0.3, coA(7), coA(7) + 0.5)));
export const coragemMiguel = (t: number) => (fora(t) ? 0 : Math.max(janela(t, co(15), co(15) + 0.5, 1e4, 1e4 + 1) * (1 - liso(t, C("volta").de, C("volta").de + 0.1)), janela(t, F("volta", 1), F("volta", 1) + 0.4, 1e4, 1e4 + 1)));
export const encanto = (t: number) => (fora(t) ? 0 : Math.max(janela(t, pa(0), pa(0) + 0.3, paA(1), paA(1) + 0.4), janela(t, pa(4), pa(4) + 0.3, paA(4), paA(4) + 0.3), janela(t, co(9), co(9) + 0.3, coA(10), coA(10) + 0.3), janela(t, co(15), co(15) + 0.3, coA(16), coA(16) + 0.3)));
export const lendo = (t: number) => (fora(t) ? 0 : janela(t, casa(8) - 0.3, casa(8) + 0.2, VIAGEM_IDA(), VIAGEM_IDA() + 0.1));
export const luzLanterna = (t: number) => (fora(t) ? 0 : Math.max(liso(t, pf("casa", 8, "acendeu") - 0.2, pf("casa", 8, "acendeu") + 0.4) * (1 - liso(t, VIAGEM_IDA(), VIAGEM_IDA() + 0.3)), janela(t, F("cova", 18) + 0.6, F("cova", 18) + 1.2, 1e4, 1e4 + 1) * (1 - liso(t, VIAGEM_VOLTA() + 1.0, VIAGEM_VOLTA() + 2.0))));
// Clarão da viagem (ida e volta): a tela fica branca-dourada
export const clarao = (t: number) => Math.max(janela(t, VIAGEM_IDA() - 1.4, VIAGEM_IDA() - 0.05, VIAGEM_IDA() + 0.05, VIAGEM_IDA() + 1.1), janela(t, VIAGEM_VOLTA() - 1.0, VIAGEM_VOLTA() - 0.05, VIAGEM_VOLTA() + 0.05, VIAGEM_VOLTA() + 1.0));

// ---------- Música: gestos puxados pela letra ----------
const marcas = (...textos: string[]) => CENAS.flatMap((c) => (c.palavras ?? []).filter((p) => textos.includes(sem(p.text))).map((p) => p.start));
const PULA = marcas("uo", "eee", "aleluia"), PALMA = marcas("palma", "louva", "cantar"), MAOS = marcas("cima", "mao", "sempre"), PE = marcas("pe", "joelhos");
const ativo = (lista: number[], t: number, dd = 0.5) => lista.reduce((a, s) => Math.max(a, janela(t, s - 0.1, s, s + dd, s + dd + 0.2)), 0);
export const gestos = (t: number) => ({ maos: Math.max(ativo(PULA, t, 0.45), ativo(MAOS, t, 0.5)), palmas: ativo(PALMA, t, 0.5), pe: ativo(PE, t, 0.45) });
const hop = (t: number, a: number, h = 0.9, dd = 0.5) => { const s = (t - a) / dd; return s > 0 && s < 1 ? 4 * h * s * (1 - s) : 0; };
const pulo = (_q: Q, t: number) => PULA.reduce((a, s) => a + hop(t, s + 0.15, 0.6, 0.42), 0)
  + (naHistoria(t) ? [co(9) + 0.3, co(15) + 0.2, co(16) + 0.2].reduce((a, s) => a + hop(t, s), 0) : 0);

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
export const boca = { L: bocaDe(palavrasDe("L", true)), E: bocaDe(palavrasDe("E", false)), M: bocaDe(palavrasDe("M", false)), O: bocaDe(palavrasDe("O", false)), R: bocaDe(palavrasDe("R", false)) };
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
export const TEMPOS = { casa, pa, co, paA, coA };
