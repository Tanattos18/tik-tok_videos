import linha from "./linha.json";
import { janela, liso } from "../mat";
import { altura, chao } from "../tempo";

// EP 20 (série "Lumi na Bíblia"): O Nascimento de Jesus (Lucas 2). Tudo deriva dos tempos das falas (linha.json, gerado por audio/gerar.py ep20).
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
// "quintal" (casa da turma, mesmo lugar do EP 13) ou "biblia" (campo de Belém e estábulo, longe dali, no mesmo mundo)
export const VIAGEM_IDA = () => pf("casa", 12, "dentro") - 0.2; // a luz toma a tela e a turma aparece no campo, de noite
export const VIAGEM_VOLTA = () => C("volta").de;
export const naBiblia = (t: number) => t >= VIAGEM_IDA() && t < VIAGEM_VOLTA();
export const naHistoria = (t: number) => t >= C("casa").de && t < C(MF).de;
const fora = (t: number) => !naHistoria(t);
// No estábulo a partir da cena "estabulo" (um fundo preto rápido cobre a troca de lugar)
export const noEstabulo = (t: number) => t >= C("estabulo").de && naBiblia(t);
export const passagem = (t: number) => janela(t, C("estabulo").de - 1.0, C("estabulo").de - 0.15, C("estabulo").de + 0.15, C("estabulo").de + 0.9);

// Quintal: mesa com a Bíblia entre a turma e a câmera
export const BASE = { x: 24, z: 0.2 };
export const YB = altura(BASE.x, BASE.z);
export const MESA = { x: 25.3, z: 2.2 };
// Árvore de Natal da turma (esquerda da turma)
export const ARVORE = { x: 19.5, z: 0.6 };
// Belém: grupo deslocado para longe (x = 3000), chão na altura DY. Campo com fogueira em FOGO; estábulo mais adiante em +x.
export const DX = 3000, DY = 4;
export const FOGO = { x: 0, z: -13 };
export const EST = { x: 62, z: -16 };
const ca = (i: number) => F("campo", i), es = (i: number) => F("estabulo", i);
const caA = (i: number) => FA("campo", i), esA = (i: number) => FA("estabulo", i);
const casa = (i: number) => F("casa", i), vo = (i: number) => F("volta", i);

// ---------- Anjo e exército celestial (só luz e voz; Lucas 2:9-14) ----------
// O anjo aparece (fala 4), fala (6 a 8) e fica até o exército celestial cantar (9 a 12); depois tudo some no céu (13)
export const anjo = (t: number) => (!naBiblia(t) || noEstabulo(t) ? 0 : liso(t, ca(4) - 0.2, ca(4) + 1.4) * (1 - liso(t, ca(13) - 0.3, ca(13) + 1.8)));
export const exercito = (t: number) => (!naBiblia(t) || noEstabulo(t) ? 0 : liso(t, ca(9) + 0.4, ca(9) + 2.6) * (1 - liso(t, ca(13) - 0.3, ca(13) + 2.5)));
export const luzAnjo = (t: number) => Math.max(anjo(t) * 0.8, exercito(t));
// Pastores: medo quando a luz aparece, alegria com o canto, e saem apressados rumo a Belém
export const medoPastores = (t: number) => (!naBiblia(t) ? 0 : janela(t, ca(4) + 0.3, ca(4) + 1.2, ca(6) + 0.4, ca(6) + 1.6));
export const alegriaPastores = (t: number) => (!naBiblia(t) ? 0 : liso(t, ca(9) + 0.8, ca(9) + 2.0) * (noEstabulo(t) ? 0 : 1));
export const partida = (t: number) => liso(t, ca(14) - 0.2, caA(14) + 1.6); // os pastores saem andando
// Estrela de Belém acesa sobre o estábulo; luz do bebê
export const estrela = (t: number) => (noEstabulo(t) ? liso(t, es(0) - 0.4, es(0) + 1.2) : 0);
export const luzBebe = (t: number) => (noEstabulo(t) ? liso(t, es(0), es(0) + 1.6) : 0);
// Os pastores se maravilham (estábulo 4 a 6) e voltam louvando (6)
export const maravilha = (t: number) => (noEstabulo(t) ? janela(t, es(4), es(4) + 0.5, esA(6), esA(6) + 0.6) : 0);

// ---------- Turma ----------
const LUGQ: Record<Q, [number, number]> = { E: [23.4, 0.5], L: [25.5, 0.7], M: [27.7, 0.4] };
// No campo (coordenadas locais): de lado para a fogueira, longe dos pastores
const JER: Record<Q, [number, number]> = { E: [-11.0, -3.0], L: [-8.6, -2.4], M: [-6.2, -3.0] };
// No estábulo: de frente, um pouco afastada, olhando a manjedoura
const JES: Record<Q, [number, number]> = { E: [EST.x - 3.2, EST.z + 10.2], L: [EST.x - 0.4, EST.z + 10.8], M: [EST.x + 2.4, EST.z + 10.2] };
export const pos = (q: Q, t: number): V => {
  if (naBiblia(t)) {
    const [x, z] = noEstabulo(t) ? JES[q] : JER[q];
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
export const tristezaMiguel = (_t: number) => 0;
export const medoTurma = (_t: number) => 0;
export const coragemMiguel = (_t: number) => 0;
export const encanto = (t: number) => (fora(t) ? 0 : Math.max(janela(t, ca(0), ca(0) + 0.3, caA(1), caA(1) + 0.4), janela(t, ca(5), ca(5) + 0.3, caA(5), caA(5) + 0.4), janela(t, ca(11), ca(11) + 0.3, caA(12), caA(12) + 0.4), janela(t, es(1), es(1) + 0.3, esA(3), esA(3) + 0.4), janela(t, es(7), es(7) + 0.3, esA(7), esA(7) + 0.4), janela(t, vo(3), vo(3) + 0.3, FA("volta", 5), FA("volta", 5) + 0.3)));
export const lendo = (t: number) => (fora(t) ? 0 : janela(t, casa(10) - 0.3, casa(10) + 0.2, VIAGEM_IDA(), VIAGEM_IDA() + 0.1));
export const luzLanterna = (t: number) => (fora(t) ? 0 : Math.max(liso(t, pf("casa", 10, "acendeu") - 0.2, pf("casa", 10, "acendeu") + 0.4) * (1 - liso(t, VIAGEM_IDA(), VIAGEM_IDA() + 0.3)), janela(t, F("estabulo", 8) + 0.6, F("estabulo", 8) + 1.2, 1e4, 1e4 + 1) * (1 - liso(t, VIAGEM_VOLTA() + 1.0, VIAGEM_VOLTA() + 2.0))));
// Clarão da viagem (ida e volta): a tela fica branca-dourada
export const clarao = (t: number) => Math.max(janela(t, VIAGEM_IDA() - 1.4, VIAGEM_IDA() - 0.05, VIAGEM_IDA() + 0.05, VIAGEM_IDA() + 1.1), janela(t, VIAGEM_VOLTA() - 1.0, VIAGEM_VOLTA() - 0.05, VIAGEM_VOLTA() + 0.05, VIAGEM_VOLTA() + 1.0));

// ---------- Música: gestos puxados pela letra ----------
const marcas = (...textos: string[]) => CENAS.flatMap((c) => (c.palavras ?? []).filter((p) => textos.includes(sem(p.text))).map((p) => p.start));
const PULA = marcas("uo", "eee", "aleluia"), PALMA = marcas("palma", "gloria", "cantar"), MAOS = marcas("cima", "mao", "salvador"), PE = marcas("pe", "estrela");
const ativo = (lista: number[], t: number, dd = 0.5) => lista.reduce((a, s) => Math.max(a, janela(t, s - 0.1, s, s + dd, s + dd + 0.2)), 0);
export const gestos = (t: number) => ({ maos: Math.max(ativo(PULA, t, 0.45), ativo(MAOS, t, 0.5)), palmas: ativo(PALMA, t, 0.5), pe: ativo(PE, t, 0.45) });
const hop = (t: number, a: number, h = 0.9, dd = 0.5) => { const s = (t - a) / dd; return s > 0 && s < 1 ? 4 * h * s * (1 - s) : 0; };
const pulo = (_q: Q, t: number) => PULA.reduce((a, s) => a + hop(t, s + 0.15, 0.6, 0.42), 0)
  + (naHistoria(t) ? [ca(11) + 0.2, ca(12) + 0.2].reduce((a, s) => a + hop(t, s), 0) : 0);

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
export const TEMPOS = { casa, ca, es, caA, esA, vo };
