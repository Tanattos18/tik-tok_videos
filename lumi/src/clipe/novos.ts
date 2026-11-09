import { B, clipePalco, olhos, type Objeto, type Parte } from "./palco";
import pulo from "../../audio/ace/pulo.json";
import dez from "../../audio/ace/dez.json";
import trem from "../../audio/ace/trem.json";
import bomdia from "../../audio/ace/bomdia.json";
import feira from "../../audio/ace/feira.json";
import chuva from "../../audio/ace/chuva.json";
import bichos from "../../audio/ace/bichos.json";
import formas from "../../audio/ace/formas.json";
import futebol from "../../audio/ace/futebol.json";
import parabens from "../../audio/ace/parabens.json";
import natal from "../../audio/ace/natal.json";
import dormir from "../../audio/ace/dormir.json";

// Objetos de blocos (desenho próprio). pos = [dx a partir do centro da turma, z, altura extra]
const VERDE = 0x3fdc66, VERM = 0xff4a4a, AMAR = 0xffc928, AZUL = 0x46a6ff, ROXO = 0xb566ff, LARANJA = 0xff8a2b, BRANCO = 0xf6f3ec, MARROM = 0x8a5a32, ROSA = 0xff9cb4, PRETO = 0x1d1a24;
const sapo: Parte[] = [B(VERDE, 1.4, 0.9, 1.1), B(VERDE, 1.1, 0.7, 0.9, 0, 0.8), ...olhos(0, 1.65, 0.46, 0.5, 0.2), B(0x2fb24f, 0.4, 0.3, 0.4, -0.55, 0, 0.4), B(0x2fb24f, 0.4, 0.3, 0.4, 0.55, 0, 0.4)];
const coelho: Parte[] = [B(BRANCO, 1.0, 1.1, 0.8), B(BRANCO, 0.8, 0.7, 0.7, 0, 1.1), B(BRANCO, 0.22, 0.8, 0.15, -0.2, 1.8), B(BRANCO, 0.22, 0.8, 0.15, 0.2, 1.8), B(ROSA, 0.12, 0.5, 0.06, -0.2, 1.95, 0.06), B(ROSA, 0.12, 0.5, 0.06, 0.2, 1.95, 0.06), ...olhos(0, 1.55, 0.36, 0.34, 0.12)];
const canguru: Parte[] = [B(0xc98a4a, 1.0, 1.6, 0.8), B(0xc98a4a, 0.7, 0.7, 0.7, 0, 1.6), B(0xc98a4a, 0.3, 0.3, 1.1, 0, 0.2, -0.8), B(0xe8b07a, 0.5, 0.5, 0.1, 0, 0.6, 0.42), ...olhos(0, 2.05, 0.36, 0.3, 0.12)];
const bloco = (c: number, y: number): Parte => B(c, 1.1, 1.1, 1.1, 0, y);
const vagao = (c: number, carga: number): Parte[] => [B(c, 1.6, 1.0, 1.0, 0, 0.3), B(PRETO, 0.4, 0.4, 0.4, -0.5, 0, 0.45), B(PRETO, 0.4, 0.4, 0.4, 0.5, 0, 0.45), B(carga, 0.6, 0.6, 0.6, 0, 1.3)];
const loco: Parte[] = [B(VERM, 2.0, 1.4, 1.1, 0, 0.3), B(0x2f7de6, 0.8, 0.8, 1.0, -0.5, 1.7), B(PRETO, 0.35, 0.9, 0.35, 0.6, 1.7), B(PRETO, 0.5, 0.5, 0.5, -0.6, 0, 0.5), B(PRETO, 0.5, 0.5, 0.5, 0.6, 0, 0.5), B(AMAR, 0.2, 0.3, 0.1, 1.0, 0.9, 0)];
const sol: Parte[] = [B(AMAR, 2.0, 2.0, 0.6), B(0xffe14a, 0.6, 0.6, 0.4, 0, 2.2), B(0xffe14a, 0.6, 0.6, 0.4, 0, -0.8), B(0xffe14a, 0.6, 0.6, 0.4, -1.5, 0.7), B(0xffe14a, 0.6, 0.6, 0.4, 1.5, 0.7), ...olhos(0, 1.15, 0.32, 0.6, 0.16)];
const lua: Parte[] = [B(0xfff3b0, 1.8, 1.8, 0.5), B(0x2a2560, 1.0, 1.4, 0.55, 0.55, 0.2)];
const estrela = (c = AMAR): Parte[] => [B(c, 0.5, 0.5, 0.3, 0, 0.5), B(c, 1.3, 0.35, 0.3, 0, 0.58), B(c, 0.35, 1.3, 0.3, 0, 0.1)];
const nuvem: Parte[] = [B(0xb8c4d8, 2.6, 0.9, 1.2), B(0xc8d2e4, 1.4, 0.7, 1.0, -0.3, 0.8)];
const arco: Parte[] = [VERM, LARANJA, AMAR, VERDE, AZUL, ROXO].flatMap((c, i) => [B(c, 0.35, 2.6 - i * 0.3, 0.4, -2.2 + i * 0.35, 0), B(c, 0.35, 2.6 - i * 0.3, 0.4, 2.2 - i * 0.35, 0), B(c, 4.4 - i * 0.7, 0.35, 0.4, 0, 2.6 - i * 0.3)]);
const guarda: Parte[] = [B(VERM, 2.2, 0.4, 2.2, 0, 2.0), B(0xff7a7a, 1.4, 0.3, 1.4, 0, 2.4), B(PRETO, 0.12, 2.0, 0.12)];
const planta: Parte[] = [B(MARROM, 0.8, 0.6, 0.8), B(VERDE, 0.2, 0.8, 0.2, 0, 0.6), B(VERDE, 0.6, 0.35, 0.2, -0.3, 1.2), B(VERDE, 0.6, 0.35, 0.2, 0.3, 1.0)];
const fruta = (c: number, w = 0.8, h = 0.8, cab = 0x2fb24f): Parte[] => [B(c, w, h, w), B(cab, 0.15, 0.3, 0.15, 0, h)];
const banana: Parte[] = [B(AMAR, 0.4, 0.4, 1.4), B(AMAR, 0.4, 0.4, 0.4, 0, 0.35, 0.7), B(MARROM, 0.15, 0.2, 0.15, 0, 0.75, 0.75)];
const melancia: Parte[] = [B(0x2fa84f, 1.8, 1.2, 1.2), B(VERM, 1.6, 0.9, 0.06, 0, 0.15, 0.62), B(PRETO, 0.1, 0.15, 0.04, -0.3, 0.6, 0.66), B(PRETO, 0.1, 0.15, 0.04, 0.3, 0.5, 0.66)];
const abacaxi: Parte[] = [B(0xe8a92a, 0.9, 1.2, 0.9), B(VERDE, 0.25, 0.7, 0.25, 0, 1.2), B(VERDE, 0.25, 0.5, 0.25, -0.25, 1.15), B(VERDE, 0.25, 0.5, 0.25, 0.25, 1.15)];
const barraca: Parte[] = [B(MARROM, 4.0, 0.9, 1.2), B(0xffffff, 0.15, 2.6, 0.15, -1.9, 0), B(0xffffff, 0.15, 2.6, 0.15, 1.9, 0), B(VERM, 4.4, 0.3, 1.6, 0, 2.6), B(0xffffff, 1.0, 0.31, 1.61, -1.2, 2.6), B(0xffffff, 1.0, 0.31, 1.61, 1.2, 2.6)];
const tucano: Parte[] = [B(PRETO, 0.8, 1.1, 0.7), B(0xffffff, 0.5, 0.5, 0.05, 0, 0.6, 0.36), B(LARANJA, 0.9, 0.35, 0.3, 0.75, 0.85), B(PRETO, 0.12, 0.12, 0.04, 0.15, 1.0, 0.36), B(MARROM, 0.25, 1.4, 0.25, 0, -1.4)];
const capivara: Parte[] = [B(0x9a6a3e, 1.8, 1.0, 1.0, 0, 0.3), B(0x9a6a3e, 0.8, 0.7, 0.8, 1.1, 0.6), B(0x6a4628, 0.25, 0.25, 0.1, 1.2, 1.3, 0.25), B(PRETO, 0.1, 0.12, 0.04, 1.2, 1.0, 0.42), ...[[-0.6, -0.3], [0.6, -0.3], [-0.6, 0.3], [0.6, 0.3]].map(([x, z]) => B(0x9a6a3e, 0.3, 0.35, 0.3, x, 0, z))];
const tatu: Parte[] = [B(0x8a8a9a, 1.4, 0.8, 0.9), B(0x6e6e80, 1.45, 0.2, 0.95, 0, 0.5), B(0x6e6e80, 1.45, 0.2, 0.95, 0, 0.2), B(0x8a8a9a, 0.5, 0.4, 0.4, 0.85, 0.1), B(0x8a8a9a, 0.15, 0.4, 0.15, 0.85, 0.5, 0.1)];
const macaco: Parte[] = [B(MARROM, 0.9, 1.0, 0.7), B(MARROM, 0.8, 0.7, 0.7, 0, 1.0), B(0xe0b080, 0.55, 0.45, 0.1, 0, 1.1, 0.36), ...olhos(0, 1.5, 0.36, 0.3, 0.12), B(MARROM, 0.25, 0.9, 0.25, -0.6, 0.6), B(MARROM, 0.25, 0.9, 0.25, 0.6, 0.6)];
const circulo = (c: number): Parte[] => [B(c, 1.0, 2.0, 0.5, 0, 0), B(c, 2.0, 1.0, 0.5, 0, 0.5), B(c, 1.6, 1.6, 0.5, 0, 0.2)];
const triangulo = (c: number): Parte[] => [B(c, 2.4, 0.6, 0.6), B(c, 1.6, 0.6, 0.6, 0, 0.6), B(c, 0.8, 0.6, 0.6, 0, 1.2)];
const gol: Parte[] = [B(0xffffff, 0.2, 2.2, 0.2, -2.2, 0), B(0xffffff, 0.2, 2.2, 0.2, 2.2, 0), B(0xffffff, 4.6, 0.2, 0.2, 0, 2.1), B(0xdfe6f0, 4.4, 2.0, 0.05, 0, 0, -1.0)];
const bola: Parte[] = [B(0xffffff, 0.9, 0.9, 0.9), B(PRETO, 0.4, 0.4, 0.92, 0, 0.25)];
const bolo: Parte[] = [B(ROSA, 2.0, 0.8, 2.0), B(0xffffff, 2.05, 0.15, 2.05, 0, 0.75), B(ROSA, 1.4, 0.7, 1.4, 0, 0.9), ...[-0.4, 0, 0.4].flatMap((x) => [B(AZUL, 0.12, 0.5, 0.12, x, 1.6), B(AMAR, 0.1, 0.15, 0.1, x, 2.1)])];
const balao = (c: number): Parte[] => [B(c, 0.9, 1.1, 0.9, 0, 1.4), B(0xffffff, 0.04, 1.4, 0.04)];
const presente = (c: number, l: number): Parte[] => [B(c, 1.2, 1.0, 1.2), B(l, 0.2, 1.02, 1.22), B(l, 1.22, 1.02, 0.2), B(l, 0.6, 0.3, 0.2, 0, 1.0)];
const arvore: Parte[] = [B(MARROM, 0.5, 0.7, 0.5), B(0x2fa84f, 2.6, 0.9, 2.6, 0, 0.7), B(0x2fa84f, 1.9, 0.9, 1.9, 0, 1.6), B(0x2fa84f, 1.2, 0.9, 1.2, 0, 2.5), ...estrela().map((p): Parte => [p[0], p[1], p[2], p[3], p[4], p[5] + 3.4, p[6]])];
const enfeite = (c: number): Parte[] => [B(c, 0.5, 0.5, 0.5), B(AMAR, 0.15, 0.15, 0.15, 0, 0.5)];
const escova: Parte[] = [B(AZUL, 0.25, 1.6, 0.25), B(0xffffff, 0.35, 0.45, 0.3, 0, 1.6)];
const xicara: Parte[] = [B(0xffffff, 0.8, 0.8, 0.8), B(MARROM, 0.62, 0.05, 0.62, 0, 0.8), B(0xffffff, 0.15, 0.4, 0.15, 0.5, 0.2)];
const cama: Parte[] = [B(MARROM, 2.4, 0.5, 1.4), B(AZUL, 2.2, 0.3, 1.3, 0, 0.5), B(0xffffff, 0.7, 0.3, 1.0, -0.7, 0.8), B(MARROM, 0.2, 1.4, 1.4, -1.2, 0)];

const o = (palavras: string[], partes: Parte[], pos: [number, number, number?], x: Partial<Objeto> = {}): Objeto => ({ palavras, partes, pos, ...x });
const NUM = ["um", "dois", "tres", "quatro", "cinco", "seis", "sete", "oito", "nove", "dez"];
const CORES = [VERM, LARANJA, AMAR, VERDE, AZUL, ROXO, ROSA, 0x25d6c6, VERM, AMAR];

export const NOVOS = [
  ["Pulo", clipePalco("pulo", "Dança do Pulo", pulo, [o(["sapinho"], sapo, [-6.2, -1.4]), o(["coelho"], coelho, [6.2, -1.4]), o(["canguru"], canguru, [7.8, -3.4]), o(["sapinho"], estrela(VERDE), [-1.5, -3, 4.5], { gira: true })])],
  ["Dez", clipePalco("dez", "Contando Até Dez", dez, [...NUM.map((w, i) => o([w], [bloco(CORES[i], i * 1.12)], [i < 5 ? -6.4 : 6.4, -2.2])), o(["torre"], estrela(), [0, -3.5, 5.5], { gira: true })], { contagem: [{ linha: 1, palavras: NUM.slice(0, 5) }] })],
  ["Trem", clipePalco("trem", "O Trem das Cores", trem, [o(["trem", "piui"], loco, [-7.5, -2.6]), ...[[["vermelho"], VERM, VERM], [["laranja"], LARANJA, 0xd9a35a], [["amarelo"], AMAR, AMAR], [["verde"], VERDE, VERDE], [["azul"], AZUL, 0x9fd8ff], [["roxo"], ROXO, ROXO]].map(([w, c, k], i) => o(w as string[], vagao(c as number, k as number), [-5.3 + i * 2.1, -3.2]))])],
  ["BomDia", clipePalco("bomdia", "Bom Dia, Bloquinho!", bomdia, [o(["sol"], sol, [-5, -4, 6]), o(["escova"], escova, [5.6, -1.2]), o(["cafe", "pao"], xicara, [6.8, -2.4]), o(["cama"], cama, [-6.2, -1.6])])],
  ["Feira", clipePalco("feira", "Feira da Lumi", feira, [o(["feira"], barraca, [6.2, -3.2]), o(["banana"], banana, [-5.2, -1.2]), o(["maca", "macas"], fruta(VERM), [-6.6, -2.2]), o(["laranjas"], fruta(LARANJA), [4.6, -1.2]), o(["uvas", "uva"], fruta(ROXO, 0.7), [5.6, -1.0]), o(["morangos"], fruta(0xff3a5a, 0.6), [7.2, -1.4]), o(["melancia"], melancia, [-7.4, -3.4]), o(["abacaxi"], abacaxi, [8.2, -2.4])])],
  ["Chuva", clipePalco("chuva", "A Chuva de Blocos", chuva, [o(["chuva", "chove"], nuvem, [-3, -4, 6.5]), o(["guarda"], guarda, [-6.0, -1.6]), o(["horta", "plantinha"], planta, [6.0, -1.4]), o(["arco"], arco, [0, -6.5, 2]), o(["azul"], [bloco(AZUL, 0)], [-7.6, -2.4]), o(["amarelo"], [bloco(AMAR, 0)], [7.6, -2.4])])],
  ["Bichos", clipePalco("bichos", "Os Bichos da Floresta", bichos, [o(["tucano"], tucano, [-6.0, -2.0, 1.4]), o(["capivara"], capivara, [6.0, -1.4]), o(["tatu"], tatu, [-6.4, -0.4]), o(["macaco"], macaco, [7.2, -3.0, 1.2])])],
  ["Formas", clipePalco("formas", "As Formas da Lumi", formas, [o(["quadrado"], [B(AZUL, 1.6, 1.6, 1.6)], [-6.0, -1.8]), o(["circulo", "redondinho"], circulo(AMAR), [0, -4.5, 4.5]), o(["triangulo", "telhado"], triangulo(VERM), [6.0, -1.8])])],
  ["Futebol", clipePalco("futebol", "Futebol de Blocos", futebol, [o(["gol", "goool", "gooool"], gol, [0, -4.6]), o(["bola"], bola, [-5.0, -0.8], { gira: true }), o(["goleiro"], [B(0xff8a2b, 0.9, 1.6, 0.6), B(0xd9a07a, 0.7, 0.7, 0.7, 0, 1.6)], [6.0, -2.0])])],
  ["Parabens", clipePalco("parabens", "Parabéns, Miguel!", parabens, [o(["bolo"], bolo, [-6.0, -1.8]), o(["baloes", "balao"], balao(VERM), [6.0, -2.4]), o(["baloes", "balao"], balao(AZUL), [7.2, -1.6]), o(["vela", "velas", "velinhas"], estrela(), [0, -4, 5], { gira: true }), o(["presente"], presente(ROXO, AMAR), [5.0, -0.6])])],
  ["Natal", clipePalco("natal", "Natal no Bloquinho", natal, [o(["arvore"], arvore, [-6.0, -2.4]), o(["estrela"], estrela(), [0, -4, 5.5], { gira: true }), o(["vermelha"], enfeite(VERM), [5.2, -1.0]), o(["azul"], enfeite(AZUL), [6.4, -1.6]), o(["presente"], presente(VERM, VERDE), [7.2, -0.4])])],
  ["Dormir", clipePalco("dormir", "Hora de Dormir, Lumi", dormir, [o(["lua"], lua, [-4.5, -5, 6]), o(["estrela", "estrelas"], estrela(), [3.5, -5, 7], { gira: true }), o(["estrelas"], estrela(0xfff3b0), [6.5, -4, 5.5], { gira: true }), o(["travesseiro", "cama", "dorme"], cama, [6.2, -1.6])], { gestos: { maos: ["boa"] } }, 0.85)],
] as const;
