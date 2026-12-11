import linha from "./linha.json";
import { janela, liso } from "../mat";
import { altura, chao } from "../tempo";

// EP 23 (série "Lumi na Bíblia"): Cinco Pães e Dois Peixinhos (João 6:1-14). Tudo deriva dos tempos das falas (linha.json, gerado por audio/gerar.py ep23).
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
// "quintal" (casa da turma, mesmo lugar do EP 13) ou "biblia" (o monte à beira do mar da Galileia, longe dali, no mesmo mundo)
export const VIAGEM_IDA = () => pf("casa", 12, "dentro") - 0.2; // a luz toma a tela e a turma aparece no monte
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
// O monte: grupo deslocado para longe (x = 3000), chão na altura DY (topo da grama em y local -0,4)
export const DX = 3000, DY = 4;
// Jesus no morrinho, a mesa com os pães à frente dele (coordenadas locais do monte)
export const B1 = { x: 6, z: -14, comp: 14 }, B2 = { x: -6, z: -1.5, comp: 9 };
export const MORRO = { x: 6, z: -14, h: 2.4 };
export const MESAP = { x: 6, z: -9.6 };
export const FOCO = { x: MESAP.x, z: MESAP.z };
export const EST = { x: 0, z: 0 };
const c1 = (i: number) => F("c1", i), c2 = (i: number) => F("c2", i), c3 = (i: number) => F("c3", i);
const c1A = (i: number) => FA("c1", i), c2A = (i: number) => FA("c2", i), c3A = (i: number) => FA("c3", i);
const casa = (i: number) => F("casa", i), vo = (i: number) => F("volta", i);

// ---------- A multiplicação dos pães (João 6:1-14): tudo preso às falas ----------
// c1: a multidão chega (1 a 5); Jesus pergunta a Filipe (6); André fala do rapaz (9).
// c2: "Mandai assentar" (1): todos se sentam (2); Jesus toma os pães e dá graças (4); repartem (6); todos comem (7); Jesus manda recolher (10).
// c3: os doze cestos (0); a multidão reconhece o milagre (3).
export const tormenta = (_t: number) => 0;
export const calma = (t: number) => (naBiblia(t) ? 1 : 0);
export const escurecer = (_t: number) => 0;
export const luz = (_t: number) => 1;
export const ceuAzul = (t: number) => (naBiblia(t) ? 1 : 0);
export const claridade = (_t: number) => 1;
export const entardecer = (_t: number) => 0;
export const sol = (t: number) => (naBiblia(t) ? 1 : 0);
// A multidão chega andando (c1 1 a 5) e senta (c2 1 a 2)
export const chegada = (t: number) => liso(t, c1(1) - 1.5, c1(5) + 1.0);
export const sentados = (t: number) => liso(t, c2(1) + 0.5, c2(2) + 3.0);
export const comendo = (t: number) => liso(t, c2(4) + 1.5, c2(7)) * (1 - liso(t, c3(3) + 1.5, c3(3) + 3.0));
// Pães e peixes na mesa (aparecem quando André fala do rapaz) e o rapaz que os traz
export const paesNaMesa = (t: number) => (naBiblia(t) ? liso(t, c1(9) + 2.0, c1(9) + 3.0) : 0);
export const menino = (t: number) => liso(t, c1(9) + 0.2, c1(9) + 5.5);
// Jesus ergue os pães e dá graças (c2 4); depois os pães se multiplicam e os doze cestos enchem (c3 0)
export const graças = (t: number) => (naBiblia(t) ? janela(t, c2(4) + 0.3, c2(4) + 1.0, c2(5) - 0.3, c2(5) + 0.4) : 0);
export const multiplica = (t: number) => (naBiblia(t) ? liso(t, c2(4) + 1.6, c2(6) + 2.0) : 0);
export const cestos = (t: number) => (naBiblia(t) ? liso(t, c3(0) + 0.8, c3A(0) - 0.3) : 0);
export const milagre = (t: number) => (!naBiblia(t) ? 0 : janela(t, c2(4) + 0.2, c2(4) + 1.2, c3A(2) + 0.5, c3A(3) + 1.0));
export const chuva = (_t: number) => 0;
export const relampago = (_t: number) => 0;
export const jesusDeitado = (_t: number) => 0;
export const rolar = (_t: number, _ph: number) => 0;
export const subir = (_t: number, _ph: number) => 0;
export const medoQ = (_q: Q, _t: number) => 0;
export const semCentro = (_t: number) => false;
export const lixo = (_t: number) => 0;

// ---------- Turma ----------
const LUGQ: Record<Q, [number, number]> = { E: [22.4, 0.9], L: [25.5, 1.0], M: [28.0, 0.7] };
// No monte (coordenadas locais): de pé, à frente da multidão sentada, olhando para Jesus
const JER: Record<Q, [number, number]> = { E: [-9.0, -1.6], L: [-6.0, -1.1], M: [-3.0, -1.7] };
export const pos = (q: Q, t: number): V => {
  if (naBiblia(t)) {
    const [x, z] = JER[q];
    return [DX + x, DY - 0.4 + pulo(q, t), z];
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
export const encanto = (t: number) => (fora(t) ? 0 : Math.max(janela(t, c1(0), c1(0) + 0.3, c1A(0), c1A(0) + 0.4), janela(t, c3(1), c3(1) + 0.3, c3A(2), c3A(2) + 0.4), janela(t, c2(7), c2(7) + 0.3, c2A(8), c2A(8) + 0.4), janela(t, vo(1), vo(1) + 0.3, FA("volta", 3), FA("volta", 3) + 0.4), janela(t, vo(5), vo(5) + 0.3, FA("volta", 6), FA("volta", 6) + 0.4), janela(t, vo(9), vo(9) + 0.3, FA("volta", 10), FA("volta", 10) + 0.3)));
export const lendo = (t: number) => (fora(t) ? 0 : janela(t, casa(10) - 0.3, casa(10) + 0.2, VIAGEM_IDA(), VIAGEM_IDA() + 0.1));
export const luzLanterna = (t: number) => (fora(t) ? 0 : Math.max(liso(t, pf("casa", 10, "acendeu") - 0.2, pf("casa", 10, "acendeu") + 0.4) * (1 - liso(t, VIAGEM_IDA(), VIAGEM_IDA() + 0.3)), 0, janela(t, c3(6) + 0.2, c3(6) + 0.8, 1e4, 1e4 + 1) * (1 - liso(t, VIAGEM_VOLTA() + 1.0, VIAGEM_VOLTA() + 2.0))));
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
export const TEMPOS = { casa, c1, c2, c3, vo };
