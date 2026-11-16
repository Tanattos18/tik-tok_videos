import linha from "./linha.json";
import { janela, liso } from "../mat";
import { altura, chao } from "../tempo";

// EP 14 (piloto "Lumi na Bíblia"): O Mar se Abriu! Tudo deriva dos tempos das falas (linha.json, gerado por audio/gerar.py ep14).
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

// ---------- Mar: abre, fica aberto, fecha ----------
export const T_ABRE = () => pf("mar", 4, "abriram") - 0.5;
export const abertura = (t: number) => (t < C("mar").de ? 0 : liso(t, T_ABRE(), T_ABRE() + 3.2) * (1 - liso(t, ma(15) + 2.0, ma(15) + 5.5)));
// Noite do vento (Êxodo 14:21): escurece no vento e amanhece quando o mar abre
export const noite = (t: number) => (!naBiblia(t) ? 0 : janela(t, ma(2) - 0.4, ma(2) + 2.0, T_ABRE() + 0.6, T_ABRE() + 3.5));
export const vento = (t: number) => (!naBiblia(t) ? 0 : janela(t, ma(2) - 0.2, ma(2) + 0.6, T_ABRE() + 3.0, ma(5) + 1.5));
// Coluna de nuvem: na frente do povo e depois atrás dele (Êxodo 14:19-20)
export const nuvemAtras = (t: number) => liso(t, de(17) + 0.4, de(17) + 5.0);
// Exército do faraó: aparece lá atrás, avança e para diante da nuvem
export const exercito = (t: number) => (t < de(10) ? 0 : liso(t, de(10), de(17) + 3.0));
// Moisés estende a mão (abrir e fechar)
export const maoMoises = (t: number) => Math.max(janela(t, ma(0) + 1.4, ma(0) + 2.0, T_ABRE() + 3.4, T_ABRE() + 4.2), janela(t, ma(15) + 1.0, ma(15) + 1.6, ma(15) + 5.0, ma(15) + 5.6));

// ---------- Povo: chega na praia, espera, atravessa, comemora ----------
export const CHEGADA = () => [de(0) - 2, de(3) + 2] as const;
export const TRAVESSIA = () => [ma(5) + 0.5, ma(15) + 1.2] as const;
export const festa = (t: number) => (t < ma(17) ? 0 : janela(t, ma(17), ma(17) + 0.6, VIAGEM_VOLTA() - 0.2, VIAGEM_VOLTA()));

// ---------- Turma ----------
const LUGQ: Record<Q, [number, number]> = { E: [23.4, 0.5], L: [25.5, 0.7], M: [27.7, 0.4] };
// No deserto (coordenadas locais do deserto): numa duna baixa ao lado do povo
const LUGD: Record<Q, [number, number]> = { E: [13.8, 4.6], L: [16.0, 4.0], M: [18.3, 4.4] };
// Travessia: entram no corredor, andam devagar olhando os peixes e, no corte, estão do outro lado
const TRILHA: Record<Q, number> = { E: 3.6, L: 5.6, M: 7.6 };
export const OUTRO_LADO = -146;
type K = [number, number, number];
const chavesD = (q: Q): K[] => {
  const [lx, lz] = LUGD[q];
  const x = TRILHA[q];
  return [[ma(10) + 1.5, lx, lz], [ma(11) + 0.4, x, -4], [ma(12) + 0.5, x, -42], [ma(14) + 0.6, x, -58], [maA(14) - 0.2, x, -62]];
};
const CHD = { L: chavesD("L"), E: chavesD("E"), M: chavesD("M") };
const interp = (k: K[], t: number): [number, number] => {
  if (t <= k[0][0]) return [k[0][1], k[0][2]];
  for (let i = 0; i + 1 < k.length; i++) if (t <= k[i + 1][0]) { const m = liso(t, k[i][0], k[i + 1][0]); return [k[i][1] + (k[i + 1][1] - k[i][1]) * m, k[i][2] + (k[i + 1][2] - k[i][2]) * m]; }
  const u = k[k.length - 1];
  return [u[1], u[2]];
};
// Posição no mundo
export const pos = (q: Q, t: number): V => {
  if (naBiblia(t)) {
    let [x, z] = interp(CHD[q], t);
    if (t >= ma(15)) { x = TRILHA[q] + 6; z = OUTRO_LADO - 4 + (q === "L" ? 0 : q === "E" ? 0.6 : 0.4); }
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
// Mãos dadas na travessia
export const maosDadas = (t: number) => (!naBiblia(t) ? 0 : janela(t, ma(11) - 0.2, ma(11) + 0.3, ma(15) - 0.3, ma(15)));

// ---------- Contagem: os três peixes ----------
const n = (id: string, i: number, ps: string[]) => ps.map((p, k): [number, string] => [pf(id, i, p), String(k + 1)]);
export const CONTAGEM: [number, string][] = [...n("mar", 13, ["um", "dois", "tres"])];

// ---------- Sentimentos ----------
export const medoMiguel = (t: number) => (fora(t) ? 0 : Math.max(janela(t, casa(2), casa(2) + 0.4, FA("casa", 4), FA("casa", 4) + 0.6), janela(t, ma(9), ma(9) + 0.4, FA("mar", 10), FA("mar", 10) + 0.8), 0.5 * janela(t, de(9), de(9) + 0.4, FA("deserto", 13), FA("deserto", 13) + 0.5)));
export const medoTurma = (t: number) => (fora(t) ? 0 : janela(t, de(11), de(11) + 0.3, FA("deserto", 12), FA("deserto", 12) + 0.5));
export const coragemMiguel = (t: number) => (fora(t) ? 0 : Math.max(janela(t, ma(14), ma(14) + 0.5, 1e4, 1e4 + 1) * (1 - liso(t, C("volta").de, C("volta").de + 0.1)), janela(t, F("volta", 1), F("volta", 1) + 0.4, 1e4, 1e4 + 1)));
export const encanto = (t: number) => (fora(t) ? 0 : Math.max(janela(t, de(0), de(0) + 0.3, FA("deserto", 7), FA("deserto", 7) + 0.4), janela(t, ma(4), ma(4) + 0.3, FA("mar", 6), FA("mar", 6) + 0.3), janela(t, ma(12), ma(12) + 0.3, FA("mar", 13), FA("mar", 13) + 0.3), janela(t, ma(16), ma(16) + 0.3, FA("mar", 18), FA("mar", 18) + 0.3)));
export const lendo = (t: number) => (fora(t) ? 0 : janela(t, casa(8) - 0.3, casa(8) + 0.2, VIAGEM_IDA(), VIAGEM_IDA() + 0.1));
export const luzLanterna = (t: number) => (fora(t) ? 0 : Math.max(liso(t, pf("casa", 8, "acendeu") - 0.2, pf("casa", 8, "acendeu") + 0.4) * (1 - liso(t, VIAGEM_IDA(), VIAGEM_IDA() + 0.3)), janela(t, F("mar", 19) + 0.6, F("mar", 19) + 1.2, 1e4, 1e4 + 1) * (1 - liso(t, VIAGEM_VOLTA() + 1.0, VIAGEM_VOLTA() + 2.0))));
// Clarão da viagem (ida e volta): a tela fica branca-dourada
export const clarao = (t: number) => Math.max(janela(t, VIAGEM_IDA() - 1.4, VIAGEM_IDA() - 0.05, VIAGEM_IDA() + 0.05, VIAGEM_IDA() + 1.1), janela(t, VIAGEM_VOLTA() - 1.0, VIAGEM_VOLTA() - 0.05, VIAGEM_VOLTA() + 0.05, VIAGEM_VOLTA() + 1.0));

// ---------- Música: gestos puxados pela letra ----------
const marcas = (...textos: string[]) => CENAS.flatMap((c) => (c.palavras ?? []).filter((p) => textos.includes(sem(p.text))).map((p) => p.start));
const PULA = marcas("uo", "eee", "aleluia"), PALMA = marcas("palma", "louva", "cantar"), MAOS = marcas("cima", "mao", "caminho"), PE = marcas("pe", "mar");
const ativo = (lista: number[], t: number, dd = 0.5) => lista.reduce((a, s) => Math.max(a, janela(t, s - 0.1, s, s + dd, s + dd + 0.2)), 0);
export const gestos = (t: number) => ({ maos: Math.max(ativo(PULA, t, 0.45), ativo(MAOS, t, 0.5)), palmas: ativo(PALMA, t, 0.5), pe: ativo(PE, t, 0.45) });
const hop = (t: number, a: number, h = 0.9, dd = 0.5) => { const s = (t - a) / dd; return s > 0 && s < 1 ? 4 * h * s * (1 - s) : 0; };
const pulo = (_q: Q, t: number) => PULA.reduce((a, s) => a + hop(t, s + 0.15, 0.6, 0.42), 0)
  + (naHistoria(t) ? [ma(5) + 0.3, ma(14) + 1.2, ma(18) + 0.2].reduce((a, s) => a + hop(t, s), 0) : 0);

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
export const boca = { L: bocaDe(palavrasDe("L", true)), E: bocaDe(palavrasDe("E", false)), M: bocaDe(palavrasDe("M", false)), O: bocaDe(palavrasDe("O", false)) };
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
