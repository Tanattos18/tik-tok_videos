import * as THREE from "three";
import { bloco, grupo } from "./pecas";

// Bichos de blocos (26/11/2026): ovelha, camelo, burrinho, cachorro, gato, pomba e peixe. Pés em y = 0, frente para +z.
// Cada um devolve { raiz, atualizar(t, andar?) }: parado ele respira e mexe a cabeça; com andar > 0 as pernas balançam.

type Corpo = { tronco: [number, number, number]; cabeca: [number, number, number]; pescoco?: [number, number, number]; pernaH: number; cores: { corpo: number; cabeca: number; perna: number; detalhe?: number } };
const quadrupede = (c: Corpo, extras?: (g: THREE.Group, cab: THREE.Group) => void) => {
  const raiz = new THREE.Group();
  const corpo = grupo(raiz, 0, c.pernaH, 0);
  const [tw, th, td] = c.tronco;
  bloco(corpo, c.cores.corpo, tw, th, td, 0, th / 2, 0);
  const pernas = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sz]) => {
    const p = grupo(corpo, sx * (tw / 2 - 0.25), 0.1, sz * (td / 2 - 0.35));
    bloco(p, c.cores.perna, 0.35, c.pernaH, 0.35, 0, -c.pernaH / 2, 0);
    return p;
  });
  const pesc = c.pescoco;
  const cab = grupo(corpo, 0, th * 0.7 + (pesc ? pesc[1] * 0.6 : 0), td / 2 + (pesc ? pesc[2] / 2 : 0));
  if (pesc) bloco(corpo, c.cores.corpo, pesc[0], pesc[1], pesc[2], 0, th * 0.6 + pesc[1] / 2 - 0.2, td / 2 + 0.1);
  const [cw, ch, cd] = c.cabeca;
  bloco(cab, c.cores.cabeca, cw, ch, cd, 0, 0, cd / 2);
  for (const s of [-1, 1]) {
    bloco(cab, 0xffffff, 0.18, 0.2, 0.05, s * cw * 0.28, ch * 0.12, cd + 0.01);
    bloco(cab, 0x1a1a22, 0.1, 0.12, 0.05, s * cw * 0.28, ch * 0.1, cd + 0.04);
  }
  extras?.(corpo, cab);
  const atualizar = (t: number, andar = 0) => {
    corpo.position.y = c.pernaH + Math.sin(t * 2.2) * 0.03 + Math.abs(Math.sin(t * 7)) * 0.08 * andar;
    cab.rotation.x = Math.sin(t * 0.9) * 0.12; cab.rotation.y = Math.sin(t * 0.5) * 0.25;
    pernas.forEach((p, i) => { p.rotation.x = Math.sin(t * 7 + (i % 3 === 0 ? 0 : Math.PI)) * 0.5 * andar; });
  };
  return { raiz, atualizar };
};

export const criarOvelha = () => quadrupede({ tronco: [1.6, 1.2, 2.2], cabeca: [0.8, 0.8, 0.8], pernaH: 0.7, cores: { corpo: 0xf8f4ec, cabeca: 0x2a2228, perna: 0x2a2228 } }, (corpo) => {
  for (const [x, y, z] of [[-0.6, 1.3, -0.6], [0.5, 1.35, 0.4], [0, 1.4, -0.1], [-0.4, 1.25, 0.7], [0.6, 1.2, -0.8]]) bloco(corpo, 0xffffff, 0.8, 0.6, 0.8, x, y, z);
});
export const criarCamelo = () => quadrupede({ tronco: [1.6, 1.6, 3.4], cabeca: [0.8, 0.8, 1.4], pescoco: [0.7, 2.4, 0.8], pernaH: 2.6, cores: { corpo: 0xd9a86a, cabeca: 0xc9985a, perna: 0xc9985a } }, (corpo) => {
  bloco(corpo, 0xd9a86a, 1.3, 1.2, 1.4, 0, 2.1, -0.3);
  bloco(corpo, 0xb03a48, 1.8, 0.2, 1.6, 0, 1.65, 0.6);
});
export const criarBurrinho = () => quadrupede({ tronco: [1.3, 1.2, 2.6], cabeca: [0.7, 0.8, 1.2], pescoco: [0.6, 1, 0.6], pernaH: 1.4, cores: { corpo: 0x9a9aa6, cabeca: 0x8a8a96, perna: 0x7a7a86 } }, (_c, cab) => {
  for (const s of [-1, 1]) bloco(cab, 0x8a8a96, 0.2, 0.9, 0.2, s * 0.22, 0.75, 0.3);
  bloco(cab, 0xe8e0d8, 0.6, 0.35, 0.3, 0, -0.2, 1.15);
});
export const criarCachorro = (o: { cor?: number } = {}) => quadrupede({ tronco: [0.9, 0.8, 1.6], cabeca: [0.8, 0.75, 0.8], pernaH: 0.6, cores: { corpo: o.cor ?? 0xd9a05a, cabeca: o.cor ?? 0xd9a05a, perna: o.cor ?? 0xd9a05a } }, (corpo, cab) => {
  for (const s of [-1, 1]) bloco(cab, 0x8a5a2a, 0.22, 0.5, 0.3, s * 0.45, 0.1, 0.3);
  bloco(cab, 0x2a1a14, 0.25, 0.2, 0.1, 0, -0.1, 0.85);
  const rabo = grupo(corpo, 0, 0.7, -0.8); bloco(rabo, o.cor ?? 0xd9a05a, 0.18, 0.18, 0.7, 0, 0.2, -0.3); rabo.rotation.x = -0.6;
  bloco(corpo, 0xd93a3a, 0.95, 0.15, 0.3, 0, 0.85, 0.75);
});
export const criarGato = (o: { cor?: number } = {}) => quadrupede({ tronco: [0.7, 0.6, 1.3], cabeca: [0.7, 0.6, 0.6], pernaH: 0.45, cores: { corpo: o.cor ?? 0x9a9aa6, cabeca: o.cor ?? 0x9a9aa6, perna: o.cor ?? 0x9a9aa6 } }, (corpo, cab) => {
  for (const s of [-1, 1]) { const o2 = bloco(cab, o.cor ?? 0x9a9aa6, 0.2, 0.25, 0.1, s * 0.22, 0.4, 0.2); o2.rotation.z = s * 0.3; }
  bloco(corpo, o.cor ?? 0x9a9aa6, 0.15, 0.9, 0.15, 0, 0.9, -0.7);
});

// Pomba (voando em círculos sobre um ponto; boa para o batismo e a paz) e peixe (nadando em vai e vem)
export const criarPomba = (o: { centro?: [number, number, number]; raio?: number } = {}) => {
  const { centro = [0, 8, 0], raio = 3 } = o;
  const raiz = new THREE.Group(), g = grupo(raiz);
  bloco(g, 0xffffff, 0.5, 0.45, 1, 0, 0, 0); bloco(g, 0xffffff, 0.4, 0.4, 0.4, 0, 0.25, 0.55); bloco(g, 0xffb02e, 0.12, 0.1, 0.2, 0, 0.22, 0.82);
  const ae = grupo(g, -0.25, 0.1, 0), ad = grupo(g, 0.25, 0.1, 0);
  bloco(ae, 0xf4f4f8, 1, 0.08, 0.6, -0.5, 0, 0); bloco(ad, 0xf4f4f8, 1, 0.08, 0.6, 0.5, 0, 0);
  const atualizar = (t: number) => {
    const a = t * 0.8;
    g.position.set(centro[0] + Math.cos(a) * raio, centro[1] + Math.sin(t * 1.6) * 0.4, centro[2] + Math.sin(a) * raio);
    g.rotation.y = -a;
    const b = Math.sin(t * 10) * 0.8; ae.rotation.z = b; ad.rotation.z = -b;
  };
  atualizar(0);
  return { raiz, atualizar };
};
export const criarPeixe = (o: { cor?: number; percurso?: number } = {}) => {
  const { cor: c = 0x46c6e6, percurso = 4 } = o;
  const raiz = new THREE.Group(), g = grupo(raiz);
  bloco(g, c, 0.4, 0.6, 1.1, 0, 0, 0);
  const cauda = grupo(g, 0, 0, -0.55); bloco(cauda, c, 0.1, 0.6, 0.4, 0, 0, -0.2);
  bloco(g, 0x1a1a22, 0.42, 0.12, 0.12, 0, 0.12, 0.35);
  const atualizar = (t: number) => {
    g.position.set(0, Math.sin(t * 1.4) * 0.2, Math.sin(t * 0.7) * percurso);
    g.rotation.y = Math.cos(t * 0.7) > 0 ? 0 : Math.PI;
    cauda.rotation.y = Math.sin(t * 12) * 0.5;
  };
  atualizar(0);
  return { raiz, atualizar };
};
