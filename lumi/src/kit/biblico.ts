import * as THREE from "three";
import { bloco, grupo, luz, rnd, tom } from "./pecas";

// Kit de cenário bíblico de blocos (26/11/2026). Cada função monta uma peça num THREE.Group com os pés em y = 0 e a frente
// virada para +z. Medidas na escala da turma (a Lumi tem ~3,4 de altura). Use, posicione e gire no mundo do episódio.

const AREIA = 0xe2c48e, TIJOLO = 0xd8a86a, TIJOLO2 = 0xc28e55, PEDRA = 0xcdb894, MADEIRA = 0x8a5a2a, MADEIRA2 = 0x6b4422, PALHA = 0xe8c86a;

// Casa de tijolo de barro com telhado plano, porta, janela, escadinha lateral e mureta no terraço
export const criarCasaTijolo = (o: { w?: number; d?: number; h?: number; semente?: number; corPorta?: number } = {}) => {
  const { w = 7, d = 6, h = 5, semente = 1, corPorta = 0x2f6fb3 } = o;
  const g = new THREE.Group();
  const c = tom(TIJOLO, semente);
  bloco(g, c, w, h, d, 0, h / 2, 0);
  bloco(g, tom(TIJOLO2, semente + 1), w + 0.4, 0.5, d + 0.4, 0, h + 0.25, 0);
  for (const s of [-1, 1]) bloco(g, c, w, 0.7, 0.4, 0, h + 0.85, s * (d / 2));
  bloco(g, corPorta, 1.6, 2.6, 0.2, -w * 0.18, 1.3, d / 2 + 0.05);
  bloco(g, 0x3a2a1e, 1.3, 1.1, 0.2, w * 0.25, h * 0.62, d / 2 + 0.05);
  bloco(g, MADEIRA, 1.6, 0.25, 0.5, w * 0.25, h * 0.62 - 0.7, d / 2 + 0.2);
  for (let k = 0; k < 4; k++) bloco(g, tom(TIJOLO2, semente + k), 1.2, (k + 1) * (h / 4), 1.2, w / 2 + 0.6, ((k + 1) * (h / 4)) / 2, -d / 2 + 0.8 + k * 1.2);
  return g;
};

// Muralha com ameias, feita em SEGMENTOS (cada um é um grupo com o pivô no pé): para derrubar (Jericó), anime
// segmentos[i].rotation.x e .position.y. comprimento em x, centrada no 0.
export const criarMuralha = (o: { comprimento?: number; altura?: number; espessura?: number; seg?: number; semente?: number } = {}) => {
  const { comprimento = 60, altura = 10, espessura = 4, seg = 6, semente = 3 } = o;
  const g = new THREE.Group();
  const n = Math.max(1, Math.round(comprimento / seg));
  const segmentos: THREE.Group[] = [];
  for (let i = 0; i < n; i++) {
    const s = grupo(g, -comprimento / 2 + seg * (i + 0.5), 0, 0);
    // fiadas de pedra com tons diferentes (parece pedra empilhada)
    for (let f = 0; f < Math.ceil(altura / 2); f++) bloco(s, tom(PEDRA, semente + i * 7 + f), seg - 0.05, Math.min(2, altura - f * 2), espessura, 0, f * 2 + Math.min(2, altura - f * 2) / 2, 0);
    for (let a = 0; a < 3; a++) bloco(s, tom(PEDRA, semente + i + a * 3), seg / 4, 1.2, espessura, -seg / 2 + seg / 8 + a * (seg / 3) + seg / 12, altura + 0.6, 0);
    if (i % 2 === 0) bloco(s, 0x3a2a1e, 0.6, 1, 0.2, 0, altura * 0.6, espessura / 2 + 0.05);
    segmentos.push(s);
  }
  return { raiz: g, segmentos };
};

// Portão em arco com duas folhas de madeira (abrem com folhaE/folhaD.rotation.y) e torres dos lados
export const criarPortao = (o: { largura?: number; altura?: number; semente?: number } = {}) => {
  const { largura = 6, altura = 12, semente = 5 } = o;
  const g = new THREE.Group();
  for (const s of [-1, 1]) {
    bloco(g, tom(PEDRA, semente + s), 4, altura + 2, 5, s * (largura / 2 + 2), (altura + 2) / 2, 0);
    for (let a = 0; a < 2; a++) bloco(g, tom(PEDRA, semente + a + s * 3), 1.4, 1.2, 5, s * (largura / 2 + 2) + (a ? 1.3 : -1.3), altura + 2.6, 0);
  }
  bloco(g, tom(PEDRA, semente + 9), largura + 0.2, 2.2, 5, 0, altura - 1.1, 0);
  const folhaE = grupo(g, -largura / 2, 0, 2.6), folhaD = grupo(g, largura / 2, 0, 2.6);
  bloco(folhaE, MADEIRA, largura / 2, altura - 2.2, 0.4, largura / 4, (altura - 2.2) / 2, 0);
  bloco(folhaD, MADEIRA, largura / 2, altura - 2.2, 0.4, -largura / 4, (altura - 2.2) / 2, 0);
  for (const f of [folhaE, folhaD]) for (let k = 0; k < 3; k++) bloco(f, 0x4a4a52, largura / 2, 0.25, 0.5, (f === folhaE ? 1 : -1) * largura / 4, 1.5 + k * ((altura - 4) / 2), 0);
  return { raiz: g, folhaE, folhaD };
};

// Palmeira: tronco em gomos levemente curvo e folhas compridas em leque
export const criarPalmeira = (o: { h?: number; semente?: number } = {}) => {
  const { h = 9, semente = 2 } = o;
  const g = new THREE.Group();
  const curva = (rnd(semente) - 0.5) * 0.12;
  let topo = new THREE.Vector3();
  for (let k = 0; k < h; k++) { topo = new THREE.Vector3(k * k * curva * 0.3, k + 0.5, 0); bloco(g, k % 2 ? 0x9a6a3a : 0x8a5c30, 0.8, 1, 0.8, topo.x, topo.y, 0); }
  for (let f = 0; f < 7; f++) {
    const a = (f / 7) * Math.PI * 2 + semente, fol = grupo(g, topo.x, topo.y + 0.5, 0);
    fol.rotation.y = a;
    for (let k = 0; k < 5; k++) bloco(fol, tom(0x3fae4a, semente + f * 5 + k), 1.1, 0.25, 0.9, 0, -k * k * 0.12, 0.9 + k * 1);
  }
  for (let k = 0; k < 3; k++) bloco(g, 0x7a4a22, 0.6, 0.6, 0.6, topo.x + (k - 1) * 0.6, topo.y - 0.2, 0.5);
  return g;
};

// Dunas e chão de areia: montinhos de blocos (bom para fundo de deserto). area em x/z, centrada no 0
export const criarDunas = (o: { largura?: number; profundidade?: number; n?: number; semente?: number } = {}) => {
  const { largura = 200, profundidade = 120, n = 40, semente = 7 } = o;
  const g = new THREE.Group();
  for (let i = 0; i < n; i++) {
    const x = (rnd(semente + i * 3.1) - 0.5) * largura, z = (rnd(semente + i * 5.7) - 0.5) * profundidade;
    const r = 4 + rnd(i * 9.1) * 9, h = 1 + rnd(i * 2.3) * 3;
    for (let k = 0; k < 3; k++) bloco(g, tom(AREIA, i * 3 + k), r * 2 * (1 - k * 0.3), h * (1 - k * 0.2), r * 1.4 * (1 - k * 0.3), x, (h * (1 - k * 0.2)) / 2 + k * h * 0.5, z);
  }
  return g;
};

// Estábulo de madeira com telhado de palha e manjedoura com feno (Nascimento de Jesus)
export const criarEstabulo = (o: { w?: number; d?: number; h?: number } = {}) => {
  const { w = 12, d = 8, h = 6 } = o;
  const g = new THREE.Group();
  for (const [x, z] of [[-w / 2, -d / 2], [w / 2, -d / 2], [-w / 2, d / 2], [w / 2, d / 2]]) bloco(g, MADEIRA2, 0.7, h, 0.7, x, h / 2, z);
  bloco(g, MADEIRA, w + 0.4, 4, 0.4, 0, 2, -d / 2);
  for (const s of [-1, 1]) bloco(g, MADEIRA, 0.4, 2.5, d, s * w / 2, 1.25, 0);
  for (const s of [-1, 1]) { const t = bloco(g, PALHA, w + 2, 0.5, d / 2 + 1.6, 0, h + 0.9, s * (d / 4 + 0.4)); t.rotation.x = s * 0.45; }
  bloco(g, 0xd9b35a, w - 1, 0.3, d - 1, 0, 0.15, 0);
  const manjedoura = criarManjedoura();
  manjedoura.position.set(0, 0, 0.5);
  g.add(manjedoura);
  // estrela de Belém pendurada acima (brilha)
  bloco(g, luz(0xfff2a8, 1.8), 0.9, 0.9, 0.2, 0, h + 5, 0);
  return { raiz: g, manjedoura };
};
export const criarManjedoura = () => {
  const g = new THREE.Group();
  for (const s of [-1, 1]) { const p = bloco(g, MADEIRA2, 0.3, 1.4, 0.3, s * 1.1, 0.7, 0.6); p.rotation.z = s * 0.25; const q = bloco(g, MADEIRA2, 0.3, 1.4, 0.3, s * 1.1, 0.7, -0.6); q.rotation.z = s * 0.25; }
  bloco(g, MADEIRA, 2.6, 0.7, 1.4, 0, 1.3, 0);
  bloco(g, PALHA, 2.4, 0.3, 1.2, 0, 1.75, 0);
  for (let k = 0; k < 6; k++) bloco(g, 0xf0d070, 0.3, 0.2, 0.08, -1 + k * 0.4, 1.95, (rnd(k) - 0.5) * 0.8);
  return g;
};

// Barco de pesca de madeira com mastro e vela (Jesus acalma a tempestade). Anime a vela com vela.scale.x
export const criarBarco = (o: { comprimento?: number; corVela?: number } = {}) => {
  const { comprimento = 12, corVela = 0xf2ead8 } = o;
  const g = new THREE.Group();
  bloco(g, MADEIRA2, comprimento, 0.6, 4, 0, 0.3, 0);
  for (const s of [-1, 1]) bloco(g, MADEIRA, comprimento, 1.4, 0.4, 0, 1.2, s * 2);
  for (const s of [-1, 1]) { const p = bloco(g, MADEIRA, 1.6, 1.8, 4.4, s * (comprimento / 2 + 0.4), 1.2, 0); p.rotation.z = -s * 0.3; }
  for (let k = -2; k <= 2; k++) bloco(g, 0xa87a4a, 0.5, 0.25, 3.6, k * (comprimento / 5), 1.4, 0);
  bloco(g, MADEIRA2, 0.4, 9, 0.4, 0, 5, 0);
  const vela = grupo(g, 0, 5.5, 0);
  bloco(vela, corVela, 0.15, 6, 4.5, 0, 0, 1.5);
  return { raiz: g, vela };
};

// Árvore grande e copada com galhos baixos (Zaqueu sobe nela). galho = ponto onde alguém senta
export const criarArvoreGrande = (o: { h?: number; semente?: number } = {}) => {
  const { h = 9, semente = 4 } = o;
  const g = new THREE.Group();
  for (let y = 0; y < h; y++) bloco(g, y % 2 ? 0x7a5230 : 0x6e4a2a, 2 - y * 0.06, 1, 2 - y * 0.06, 0, y + 0.5, 0);
  const galhos: THREE.Vector3[] = [];
  for (let k = 0; k < 4; k++) {
    const a = (k / 4) * Math.PI * 2 + semente, yy = h * 0.55 + k * 0.8;
    const ga = grupo(g, 0, yy, 0); ga.rotation.y = a;
    bloco(ga, 0x6e4a2a, 0.8, 0.8, 4, 0, 0, 2);
    galhos.push(new THREE.Vector3(Math.sin(a) * 3.5, yy + 0.4, Math.cos(a) * 3.5));
  }
  for (let i = 0; i < 70; i++) {
    const a = rnd(semente + i) * Math.PI * 2, r = rnd(semente + i * 3) * 7, y = h + rnd(i * 5.1) * 5;
    bloco(g, tom(0x4fae3a, i + semente), 2.4, 2, 2.4, Math.cos(a) * r, y, Math.sin(a) * r * 0.9);
  }
  return { raiz: g, galhos };
};

// Peças de palácio e templo
export const criarColuna = (o: { h?: number; corFaixa?: number } = {}) => {
  const { h = 10, corFaixa = 0xe8b830 } = o;
  const g = new THREE.Group();
  bloco(g, 0xf2ead8, 1.8, 0.6, 1.8, 0, 0.3, 0);
  bloco(g, 0xf8f2e6, 1.3, h - 1.2, 1.3, 0, h / 2, 0);
  bloco(g, corFaixa, 1.4, 0.3, 1.4, 0, h * 0.75, 0);
  bloco(g, 0xf2ead8, 1.9, 0.6, 1.9, 0, h - 0.3, 0);
  return g;
};
// Tocha com fogo que tremula (chame atualizar(t))
export const criarTocha = () => {
  const g = new THREE.Group();
  bloco(g, MADEIRA2, 0.3, 1.6, 0.3, 0, 0.8, 0);
  bloco(g, 0x4a4a52, 0.6, 0.3, 0.6, 0, 1.6, 0);
  const fogo = bloco(g, luz(0xffa030, 2), 0.45, 0.7, 0.45, 0, 2.05, 0);
  const miolo = bloco(g, luz(0xfff0a0, 2.2), 0.25, 0.4, 0.25, 0, 1.95, 0);
  const atualizar = (t: number) => { const s = 1 + Math.sin(t * 17) * 0.12 + Math.sin(t * 29) * 0.08; fogo.scale.set(1, s, 1); miolo.scale.set(1, 2 - s, 1); };
  return { raiz: g, atualizar };
};
// Tapeçaria pendurada com faixas e um losango no meio
export const criarTapecaria = (o: { w?: number; h?: number; cor?: number; corDetalhe?: number } = {}) => {
  const { w = 3, h = 5, cor: c = 0xb03a48, corDetalhe = 0xe8b830 } = o;
  const g = new THREE.Group();
  bloco(g, MADEIRA2, w + 0.6, 0.3, 0.3, 0, h, 0);
  bloco(g, c, w, h - 0.3, 0.1, 0, (h - 0.3) / 2, 0);
  for (const y of [0.6, h - 1.2]) bloco(g, corDetalhe, w, 0.25, 0.12, 0, y, 0);
  const l = bloco(g, corDetalhe, 1, 1, 0.12, 0, h / 2, 0); l.rotation.z = Math.PI / 4;
  return g;
};
// Vaso/jarro de barro
export const criarVaso = (o: { cor?: number; h?: number } = {}) => {
  const { cor: c = 0xc0683a, h = 1.4 } = o;
  const g = new THREE.Group();
  bloco(g, c, 0.7, 0.2, 0.7, 0, 0.1, 0);
  bloco(g, c, 1, h * 0.55, 1, 0, h * 0.35, 0);
  bloco(g, c, 0.6, h * 0.3, 0.6, 0, h * 0.75, 0);
  bloco(g, 0x8a4a2a, 0.75, 0.15, 0.75, 0, h * 0.92, 0);
  bloco(g, 0xe8d0a0, 1.02, 0.12, 1.02, 0, h * 0.45, 0);
  return g;
};

// Cidade antiga: casas de tijolo e palmeiras espalhadas numa área, sem cobrir uma rua central (|z| < rua)
export const criarCidadeAntiga = (o: { largura?: number; profundidade?: number; casas?: number; rua?: number; semente?: number } = {}) => {
  const { largura = 80, profundidade = 50, casas = 14, rua = 6, semente = 11 } = o;
  const g = new THREE.Group();
  for (let i = 0; i < casas; i++) {
    const lado = i % 2 ? 1 : -1;
    const x = -largura / 2 + (i / casas) * largura + rnd(semente + i) * 4;
    const z = lado * (rua + 3 + rnd(semente + i * 3) * (profundidade / 2 - rua - 6));
    const c = criarCasaTijolo({ w: 6 + rnd(i * 2) * 3, d: 5 + rnd(i * 5) * 2, h: 4 + Math.floor(rnd(i * 7) * 3), semente: semente + i, corPorta: [0x2f6fb3, 0x3a8a5a, 0xb05a3a][i % 3] });
    c.position.set(x, 0, z);
    c.rotation.y = lado > 0 ? Math.PI : 0;
    g.add(c);
    if (i % 3 === 0) { const p = criarPalmeira({ h: 7 + Math.floor(rnd(i) * 4), semente: i }); p.position.set(x + 5, 0, z - lado * 2); g.add(p); }
  }
  return g;
};
