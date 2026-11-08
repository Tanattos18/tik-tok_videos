import * as THREE from "three";
import { liso } from "../mat";
import { altura } from "../tempo";
import { hop, pop, X0, Y0, type Clipe, type Ctx, type Musica } from "./motor";
import musica from "../../audio/ace/vaquinha.json";

// "A Vaquinha Quadrada": a vaca de blocos acha as manchas uma a uma; os bichos da fazenda aparecem quando são cantados.
const VACA = { x: X0 + 4.2, z: -1.4 };

const bicho = (ctx: Ctx, partes: [number, number, number, number, number, number, number][], x: number, z: number, rot = 0) => {
  const g = new THREE.Group();
  partes.forEach(([cor, w, h, d, px, py, pz]) => ctx.peca(g, cor, w, h, d, px, py, pz));
  g.position.set(x, altura(Math.round(x), Math.round(z)), z);
  g.rotation.y = rot;
  ctx.raiz.add(g);
  return g;
};

const cenografia = (ctx: Ctx) => {
  const { raiz, peca, T, explodir, tipos } = ctx;
  // Vaca de lado, cabeça para a direita (+x), olhando para a câmera
  const vaca = new THREE.Group();
  vaca.position.set(VACA.x, altura(Math.round(VACA.x), Math.round(VACA.z)), VACA.z);
  raiz.add(vaca);
  const BR = 0xf6f3ec, ROSA = 0xffa3b8, CHIF = 0xf2e2b0, PRETO = 0x1d1a24;
  peca(vaca, BR, 3.2, 1.7, 1.6, 0, 1.75, 0);
  for (const [lx, lz] of [[-1.15, -0.5], [-1.15, 0.5], [1.15, -0.5], [1.15, 0.5]]) {
    peca(vaca, BR, 0.5, 1.0, 0.5, lx, 0.5, lz);
    peca(vaca, PRETO, 0.52, 0.18, 0.52, lx, 0.09, lz);
  }
  const rabo = peca(vaca, BR, 0.16, 1.0, 0.16, -1.7, 1.9, 0);
  const ubre = peca(vaca, ROSA, 0.7, 0.3, 0.7, -0.3, 0.8, 0);
  void ubre;
  const cab = new THREE.Group();
  cab.position.set(1.9, 2.3, 0);
  vaca.add(cab);
  peca(cab, BR, 1.3, 1.3, 1.3, 0.2, 0.15, 0);
  const focinho = peca(cab, ROSA, 0.6, 0.7, 1.1, 0.95, -0.15, 0);
  peca(cab, PRETO, 0.06, 0.16, 0.16, 1.26, -0.05, 0.25);
  peca(cab, PRETO, 0.06, 0.16, 0.16, 1.26, -0.05, -0.25);
  // Olhos voltados para a câmera (lado +z)
  for (const ox of [-0.05, 0.5]) {
    peca(cab, 0xffffff, 0.34, 0.34, 0.04, ox, 0.35, 0.66);
    peca(cab, PRETO, 0.18, 0.22, 0.04, ox + 0.04, 0.33, 0.69);
  }
  peca(cab, CHIF, 0.2, 0.45, 0.2, 0.1, 0.95, 0.45);
  peca(cab, CHIF, 0.2, 0.45, 0.2, 0.1, 0.95, -0.45);
  peca(cab, BR, 0.5, 0.2, 0.3, -0.2, 0.55, 0.8).rotation.x = 0.4;
  peca(cab, BR, 0.5, 0.2, 0.3, -0.2, 0.55, -0.8).rotation.x = -0.4;
  // Manchas: marrom, pretinha e a terceira na contagem
  const conta = T.naLinha(21).filter((p) => /^(uma|duas|tres)$/.test(p.text.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, ""))).map((p) => p.start);
  const tMancha = [T.em(5, "marrom"), T.em(7, "pretinha"), conta[2] ?? T.linhaIni(21) + 1.2];
  const manchas = [
    peca(vaca, 0x8a4f2a, 1.1, 0.9, 0.06, -0.6, 1.9, 0.82),
    peca(vaca, PRETO, 0.9, 0.7, 0.06, 0.7, 2.1, 0.82),
    peca(vaca, 0x8a4f2a, 0.8, 0.6, 0.06, 0.1, 1.2, 0.82),
  ];
  tMancha.forEach((a) => explodir({ t: a, p: [VACA.x, Y0 + 2, VACA.z + 1.2], n: 50, v: 5, vida: 1, cor: [0x8a4f2a, 0xffffff, 0xffd84a], g: 4, s: 0.18 }));
  const muuu = T.marcas("muuu*", "muu*", "mu");

  // Fazenda: cerca com portão, balde de leite, celeiro ao fundo
  const cerca = new THREE.Group();
  raiz.add(cerca);
  for (let i = -9; i <= 10; i++) {
    if (i >= 1 && i <= 2) continue;
    const x = X0 + i * 1.2, z = -5.4;
    peca(cerca, tipos.tronco, 0.24, 1.3, 0.24, x, altura(Math.round(x), -5) + 0.65, z);
  }
  peca(cerca, tipos.tabua, 24, 0.18, 0.14, X0 + 0.6, Y0 + 1.0, -5.4);
  peca(cerca, tipos.tabua, 24, 0.18, 0.14, X0 + 0.6, Y0 + 0.5, -5.4);
  const portao = peca(cerca, 0xd9a35a, 2.2, 1.1, 0.12, X0 + 1.8, Y0 + 0.75, -5.3);
  void portao;
  const balde = new THREE.Group();
  peca(balde, 0x6f86b0, 0.7, 0.8, 0.7, 0, 0.4, 0);
  peca(balde, 0x4f6690, 0.78, 0.1, 0.78, 0, 0.78, 0);
  peca(balde, 0xffffff, 0.58, 0.06, 0.58, 0, 0.8, 0);
  peca(balde, 0x4f6690, 0.06, 0.5, 0.06, -0.36, 1.05, 0);
  peca(balde, 0x4f6690, 0.06, 0.5, 0.06, 0.36, 1.05, 0);
  peca(balde, 0x4f6690, 0.78, 0.06, 0.06, 0, 1.3, 0);
  balde.position.set(X0 + 7.4, altura(X0 + 7, 1), 1.0);
  raiz.add(balde);
  const celeiro = new THREE.Group();
  peca(celeiro, 0xd8423a, 7, 5, 5, 0, 2.5, 0);
  peca(celeiro, 0xffffff, 2.4, 3, 0.1, 0, 1.5, 2.52);
  const telhado = peca(celeiro, 0x7a4a3a, 5.4, 5.4, 5.4, 0, 5.2, 0);
  telhado.rotation.z = Math.PI / 4;
  telhado.scale.set(3.8, 3.8, 5.4);
  celeiro.position.set(X0 - 4, altura(X0 - 4, -14), -14);
  raiz.add(celeiro);

  // Bichos do 2º verso
  const porco = bicho(ctx, [[0xff9cb4, 1.4, 0.9, 0.9, 0, 0.75, 0], [0xff9cb4, 0.8, 0.8, 0.8, 0.9, 0.95, 0], [0xff6f96, 0.2, 0.3, 0.4, 1.35, 0.85, 0], [0xff9cb4, 0.25, 0.4, 0.25, -0.45, 0.2, 0.3], [0xff9cb4, 0.25, 0.4, 0.25, 0.45, 0.2, 0.3], [0xff9cb4, 0.25, 0.4, 0.25, -0.45, 0.2, -0.3], [0xff9cb4, 0.25, 0.4, 0.25, 0.45, 0.2, -0.3], [0x1d1a24, 0.1, 0.12, 0.04, 1.0, 1.1, 0.42], [0x1d1a24, 0.1, 0.12, 0.04, 0.7, 1.1, 0.42]], X0 - 6.8, 1.6, 0.5);
  const pinto = bicho(ctx, [[0xffe14a, 0.6, 0.6, 0.6, 0, 0.45, 0], [0xffe14a, 0.45, 0.45, 0.45, 0.25, 0.9, 0], [0xff8a2b, 0.2, 0.12, 0.2, 0.55, 0.88, 0], [0x1d1a24, 0.08, 0.1, 0.04, 0.35, 1.0, 0.23], [0xff8a2b, 0.1, 0.18, 0.1, -0.1, 0.08, 0], [0xff8a2b, 0.1, 0.18, 0.1, 0.1, 0.08, 0]], X0 + 1.6, 2.4, -0.3);
  const cavalo = bicho(ctx, [[0x9a5a32, 2.4, 1.2, 1.0, 0, 1.6, 0], [0x9a5a32, 0.7, 1.4, 0.7, 1.3, 2.5, 0], [0x9a5a32, 0.6, 0.6, 1.0, 1.6, 3.0, 0], [0x3a2418, 0.2, 1.2, 0.3, 0.95, 2.8, 0], [0x3a2418, 0.2, 0.9, 0.2, -1.3, 1.6, 0], ...[[-0.9, -0.35], [-0.9, 0.35], [0.9, -0.35], [0.9, 0.35]].map(([x, z]): [number, number, number, number, number, number, number] => [0x9a5a32, 0.35, 1.1, 0.35, x, 0.55, z]), [0x1d1a24, 0.1, 0.12, 0.04, 1.7, 3.15, 0.52]], X0 + 9.6, -3.4, -0.3);
  const animais = [{ g: porco, a: T.em(13, "porquinho") }, { g: pinto, a: T.em(14, "pintinho") }, { g: cavalo, a: T.em(15, "cavalinho") }];
  animais.forEach(({ g, a }) => explodir({ t: a, p: [g.position.x, g.position.y + 1, g.position.z], n: 50, v: 5, vida: 1, g: 4, s: 0.18 }));

  return {
    foco: [VACA.x, Y0 + 2, VACA.z] as [number, number, number],
    eventos: [...tMancha, ...animais.map((a) => a.a), ...muuu.slice(0, 1)],
    atualizar: (t: number) => {
      const bt = T.batida(t);
      const mu = muuu.reduce((a, s) => Math.max(a, liso(t, s - 0.05, s + 0.1) * (1 - liso(t, s + 0.5, s + 0.8))), 0);
      cab.rotation.z = 0.35 * mu + Math.sin(bt * Math.PI) * 0.05;
      focinho.position.y = -0.15 - 0.12 * mu;
      rabo.rotation.z = Math.sin(t * 4) * 0.35;
      vaca.position.y = altura(Math.round(VACA.x), Math.round(VACA.z)) + Math.abs(Math.sin(bt * Math.PI)) * 0.12;
      manchas.forEach((m, i) => {
        const s = pop(t, tMancha[i], 0.4);
        m.visible = s > 0.01;
        m.scale.x = [1.1, 0.9, 0.8][i] * s;
        m.scale.y = [0.9, 0.7, 0.6][i] * s;
      });
      animais.forEach(({ g, a }, i) => {
        const s = pop(t, a, 0.45);
        g.visible = s > 0.01;
        g.scale.setScalar(s);
        g.position.y = altura(Math.round(g.position.x), Math.round(g.position.z)) + hop(t, a + 0.45, 0.6) + Math.abs(Math.sin(bt * Math.PI + i)) * 0.15 * s;
      });
    },
  };
};

export const VAQUINHA: Clipe = {
  id: "vaquinha", nome: "A Vaquinha Quadrada", musica: musica as Musica, audio: "clipe-vaquinha.mp3",
  trio: { E: [X0 - 4.6, 0.6], L: [X0 - 2.0, 1.2], M: [X0 + 0.6, 0.8] },
  gestos: { palmas: ["palma", "bate"], maos: ["achei", "achou", "alegria", "completinha"], pulo: ["achei", "achou"], olha: ["cade"], toc: ["procurar"], triste: ["perdeu"] },
  cantam: ["L", "E"], contagem: [{ linha: 21, palavras: ["uma", "duas", "tres"] }], confete: 23, cenografia, short: 1,
};
