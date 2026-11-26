import linha from "./linha.json";
import { janela, liso } from "../mat";
import { altura, chao } from "../tempo";

// EP 19 (série "Lumi na Bíblia"): As Muralhas de Jericó (Josué 6). Tudo deriva dos tempos das falas (linha.json, gerado por audio/gerar.py ep19).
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
// "quintal" (casa da turma, mesmo lugar do EP 13) ou "biblia" (Jericó, longe dali, no mesmo mundo)
export const VIAGEM_IDA = () => pf("casa", 12, "dentro") - 0.2; // a luz toma a tela e a turma aparece diante de Jericó
export const VIAGEM_VOLTA = () => C("volta").de;
export const naBiblia = (t: number) => t >= VIAGEM_IDA() && t < VIAGEM_VOLTA();
export const naHistoria = (t: number) => t >= C("casa").de && t < C(MF).de;
const fora = (t: number) => !naHistoria(t);

// Quintal: mesa com a Bíblia entre a turma e a câmera
export const BASE = { x: 24, z: 0.2 };
export const YB = altura(BASE.x, BASE.z);
export const MESA = { x: 25.3, z: 2.2 };
// Castelo de blocos da turma (esquerda da turma)
export const CASTELO = { x: 19.5, z: 0.6 };
// Jericó: grupo deslocado para longe (x = 3000), chão na altura DY. Cidade murada no centro; o povo rodeia por fora.
export const DX = 3000, DY = 4;
export const CIDADE = { x: 0, z: -41 };
export const ELIPSE = { cx: 0, cz: -40, rx: 30, rz: 22 };
const ma = (i: number) => F("marcha", i), mu = (i: number) => F("muralha", i);
const maA = (i: number) => FA("marcha", i), muA = (i: number) => FA("muralha", i);
const casa = (i: number) => F("casa", i), vo = (i: number) => F("volta", i);

// ---------- Procissão: voltas em volta da cidade (1 volta = 1) ----------
// Dia 1: uma volta (fala 10). Dias 2 a 6: voltas em resumo (fala 13). Dia 7: sete voltas, uma por fala (muralha 3 a 9).
const K: [number, number][] = [
  [ma(10) + 0.8, 0], [maA(10) - 0.2, 1],
  [ma(13) + 0.4, 1], [maA(13) - 0.3, 4],
  [mu(3), 4], [mu(4), 5], [mu(5), 6], [mu(6), 7], [mu(7), 8], [mu(8), 9], [mu(9), 10], [mu(10) - 0.3, 11],
];
export const voltas = (t: number) => {
  if (t <= K[0][0]) return K[0][1];
  for (let i = 0; i + 1 < K.length; i++) if (t <= K[i + 1][0]) { const u = (t - K[i][0]) / Math.max(1e-6, K[i + 1][0] - K[i][0]); return K[i][1] + (K[i + 1][1] - K[i][1]) * u; }
  return K[K.length - 1][1];
};
export const velVoltas = (t: number) => (voltas(t + 0.15) - voltas(t - 0.15)) / 0.3; // voltas por segundo
// Trombetas tocando (dia 1 e dia 7) e grito do povo
export const tocando = (t: number) => (!naBiblia(t) ? 0 : Math.max(janela(t, ma(10) + 0.6, ma(10) + 1.0, maA(10) - 0.4, maA(10)), janela(t, mu(3) - 0.2, mu(3), mu(10) - 0.2, mu(10)), janela(t, mu(11) - 0.2, mu(11) + 0.1, mu(11) + 3.2, mu(11) + 3.6)));
export const grito = (t: number) => (!naBiblia(t) ? 0 : janela(t, mu(11) - 0.1, mu(11) + 0.3, mu(11) + 2.4, mu(11) + 3.4));
// A muralha cai (Josué 6:20): começa quando o povo grita, e tudo vem abaixo em segundos
export const QUEDA0 = () => mu(11) + 0.9;
export const queda = (t: number) => liso(t, QUEDA0(), QUEDA0() + 2.6);
// Depois da queda o povo comemora e sobe à cidade (cada um em frente)
export const comemora = (t: number) => (!naBiblia(t) ? 0 : liso(t, mu(11) + 2.6, mu(11) + 3.4) * (1 - 0.0));
export const entra = (t: number) => liso(t, mu(15) + 0.6, mu(15) + 7.0);
// Amanhecer do sétimo dia
export const aurora = (t: number) => (!naBiblia(t) ? 0 : janela(t, C("muralha").de - 0.5, C("muralha").de + 1.0, mu(3) + 1.0, mu(5)) * 0.8);
// Luz de Deus no momento da queda (raios, sem rosto)
export const luzDeus = (t: number) => (!naBiblia(t) ? 0 : janela(t, mu(11) - 0.3, mu(11) + 1.2, mu(12) + 3.0, mu(13) + 4.0));
// Josué ergue o braço ao mandar gritar
export const josueErgue = (t: number) => (!naBiblia(t) ? 0 : janela(t, mu(10), mu(10) + 0.4, muA(10) - 0.1, muA(10) + 0.5));

// ---------- Castelo de blocos (quintal): a torre cai e depois é reconstruída bloco por bloco ----------
export const torreSobe = (t: number) => liso(t, casa(3) + 0.2, casa(3) + 1.8);   // Miguel põe a torre lá em cima
export const torreCai = () => casa(4) + 0.6;
export const reconstroi = (t: number) => liso(t, vo(5) + 0.2, FA("volta", 5) + 4.5);

// ---------- Turma ----------
const LUGQ: Record<Q, [number, number]> = { E: [23.4, 0.5], L: [25.5, 0.7], M: [27.7, 0.4] };
// Em Jericó (coordenadas locais): de lado para a cidade, na frente do caminho do povo
const JER: Record<Q, [number, number]> = { E: [-11.0, -3.0], L: [-8.6, -2.4], M: [-6.2, -3.0] };
export const JOSUE = { x: 9, z: -2.5 };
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

// ---------- Contagem: voltas do sétimo dia (um número por volta) ----------
export const CONTAGEM: [number, string][] = [3, 4, 5, 6, 7, 8, 9].map((i, k) => [mu(i), String(k + 1)] as [number, string]);

// ---------- Sentimentos ----------
export const impaciencia = (t: number) => (fora(t) ? 0 : Math.max(janela(t, casa(1), casa(1) + 0.3, FA("casa", 1), FA("casa", 1) + 0.4), janela(t, casa(3), casa(3) + 0.3, FA("casa", 3), FA("casa", 3) + 0.4), janela(t, ma(9), ma(9) + 0.3, FA("marcha", 9), FA("marcha", 9) + 0.4), janela(t, ma(14), ma(14) + 0.3, FA("marcha", 14), FA("marcha", 14) + 0.4)));
export const tristezaMiguel = (t: number) => (fora(t) ? 0 : janela(t, casa(5), casa(5) + 0.4, FA("casa", 6), FA("casa", 6) + 0.6));
export const medoTurma = (t: number) => 0 * t;
export const coragemMiguel = (t: number) => (fora(t) ? 0 : Math.max(janela(t, vo(1), vo(1) + 0.5, 1e4, 1e4 + 1) * (1 - liso(t, C(MF).de - 0.1, C(MF).de)), 0));
export const encanto = (t: number) => (fora(t) ? 0 : Math.max(janela(t, ma(0), ma(0) + 0.3, FA("marcha", 1), FA("marcha", 1) + 0.4), janela(t, ma(6), ma(6) + 0.3, FA("marcha", 6), FA("marcha", 6) + 0.4), janela(t, mu(12), mu(12) + 0.3, FA("muralha", 14), FA("muralha", 14) + 0.4), janela(t, mu(16), mu(16) + 0.3, FA("muralha", 16), FA("muralha", 16) + 0.3)));
export const lendo = (t: number) => (fora(t) ? 0 : janela(t, casa(10) - 0.3, casa(10) + 0.2, VIAGEM_IDA(), VIAGEM_IDA() + 0.1));
export const luzLanterna = (t: number) => (fora(t) ? 0 : Math.max(liso(t, pf("casa", 10, "acendeu") - 0.2, pf("casa", 10, "acendeu") + 0.4) * (1 - liso(t, VIAGEM_IDA(), VIAGEM_IDA() + 0.3)), janela(t, F("muralha", 17) + 0.6, F("muralha", 17) + 1.2, 1e4, 1e4 + 1) * (1 - liso(t, VIAGEM_VOLTA() + 1.0, VIAGEM_VOLTA() + 2.0))));
// Clarão da viagem (ida e volta): a tela fica branca-dourada
export const clarao = (t: number) => Math.max(janela(t, VIAGEM_IDA() - 1.4, VIAGEM_IDA() - 0.05, VIAGEM_IDA() + 0.05, VIAGEM_IDA() + 1.1), janela(t, VIAGEM_VOLTA() - 1.0, VIAGEM_VOLTA() - 0.05, VIAGEM_VOLTA() + 0.05, VIAGEM_VOLTA() + 1.0));

// ---------- Música: gestos puxados pela letra ----------
const marcas = (...textos: string[]) => CENAS.flatMap((c) => (c.palavras ?? []).filter((p) => textos.includes(sem(p.text))).map((p) => p.start));
const PULA = marcas("uo", "eee", "aleluia"), PALMA = marcas("palma", "louva", "cantar"), MAOS = marcas("cima", "mao", "forca"), PE = marcas("pe", "voltas");
const ativo = (lista: number[], t: number, dd = 0.5) => lista.reduce((a, s) => Math.max(a, janela(t, s - 0.1, s, s + dd, s + dd + 0.2)), 0);
export const gestos = (t: number) => ({ maos: Math.max(ativo(PULA, t, 0.45), ativo(MAOS, t, 0.5)), palmas: ativo(PALMA, t, 0.5), pe: ativo(PE, t, 0.45) });
const hop = (t: number, a: number, h = 0.9, dd = 0.5) => { const s = (t - a) / dd; return s > 0 && s < 1 ? 4 * h * s * (1 - s) : 0; };
const pulo = (_q: Q, t: number) => PULA.reduce((a, s) => a + hop(t, s + 0.15, 0.6, 0.42), 0)
  + (naHistoria(t) ? [mu(12) + 0.3, mu(13) + 0.2, mu(14) + 0.2].reduce((a, s) => a + hop(t, s), 0) : 0);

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
export const TEMPOS = { casa, ma, mu, maA, muA, vo };
