import * as THREE from "three";

// Tuca: tartaruguinha original de blocos, casco azul com pintas amarelas e uma flor na cabeça.
const PELE = 0xb6e36b, PELE2 = 0x8fca4e, CASCO = 0x2f9be6, CASCO2 = 0x1f7cc7, PINTA = 0xffd34d, BARRIGA = 0xf6e7b4, PUPILA = 0x14202c;

const caixa = (w: number, h: number, d: number, cor: number, x: number, y: number, z: number, pai: THREE.Object3D, basico = false) => {
  const c = new THREE.Color(cor);
  const m = basico ? new THREE.MeshBasicMaterial({ color: c }) : new THREE.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: 0.08 });
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
  b.position.set(x, y, z);
  pai.add(b);
  return b;
};
const grupo = (x: number, y: number, z: number, pai: THREE.Object3D) => {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  pai.add(g);
  return g;
};

export type PoseTuca = { t: number; fase: number; andar: number; boca: number; piscar: number; triste: number; alegria: number; danca: number; batida: number; olhaX: number };

export const criarTuca = () => {
  const raiz = new THREE.Group();
  const corpo = grupo(0, 0, 0, raiz);
  caixa(1.9, 0.3, 2.1, BARRIGA, 0, 0.42, 0, corpo);
  const casco = grupo(0, 0, 0, corpo);
  caixa(2, 0.62, 2.2, CASCO, 0, 0.84, 0, casco);
  caixa(1.5, 0.42, 1.7, CASCO2, 0, 1.34, 0, casco);
  caixa(0.9, 0.26, 1, CASCO, 0, 1.66, 0, casco);
  for (const [x, y, z] of [[-1.01, 0.86, 0.5], [-1.01, 0.86, -0.5], [1.01, 0.86, 0.5], [1.01, 0.86, -0.5], [0, 0.86, 1.11], [0, 0.86, -1.11]] as const) {
    caixa(x === 0 ? 0.42 : 0.04, 0.3, x === 0 ? 0.04 : 0.42, PINTA, x, y, z, casco);
  }
  for (const [x, z] of [[-0.35, 0.3], [0.35, -0.3], [0.2, 0.45]] as const) caixa(0.26, 0.04, 0.26, PINTA, x, 1.8, z, casco);
  const pernas = [[-0.76, 0.72], [0.76, 0.72], [-0.76, -0.72], [0.76, -0.72]].map(([x, z]) => {
    const g = grupo(x, 0.42, z, corpo);
    caixa(0.5, 0.42, 0.56, PELE, 0, -0.2, 0, g);
    return g;
  });
  caixa(0.26, 0.2, 0.36, PELE2, 0, 0.45, -1.2, corpo);
  const cabeca = grupo(0, 0.82, 1.08, corpo);
  caixa(0.54, 0.5, 0.5, PELE2, 0, -0.08, 0.05, cabeca);
  caixa(1.12, 0.62, 0.96, PELE, 0, 0.2, 0.52, cabeca);
  const queixo = caixa(0.98, 0.16, 0.86, PELE2, 0, -0.17, 0.52, cabeca);
  const boca = caixa(0.56, 0.05, 0.03, 0x7a2438, 0, -0.03, 1.01, cabeca, true);
  const olhos = [-1, 1].map((s) => {
    const g = grupo(s * 0.29, 0.34, 1.01, cabeca);
    caixa(0.32, 0.36, 0.03, 0xe6ebee, 0, 0, 0, g, true);
    const p = caixa(0.18, 0.24, 0.03, PUPILA, 0, -0.02, 0.02, g, true);
    caixa(0.06, 0.07, 0.02, 0xffffff, 0.04, 0.05, 0.02, p, true);
    const palpebra = caixa(0.36, 0.4, 0.03, PELE2, 0, 0, 0.04, g);
    caixa(0.2, 0.1, 0.02, 0xff9f8e, s * 0.2, -0.27, 0, g, true);
    return { p, palpebra };
  });
  // Flor
  const flor = grupo(0.3, 0.58, 0.45, cabeca);
  for (const [x, z] of [[-0.14, 0], [0.14, 0], [0, -0.14], [0, 0.14]] as const) caixa(0.15, 0.08, 0.15, 0xff74b8, x, 0, z, flor);
  caixa(0.14, 0.1, 0.14, 0xffe36a, 0, 0.02, 0, flor);

  const aplicar = (p: PoseTuca) => {
    const b = p.batida * Math.PI;
    const passo = Math.sin(p.fase) * 0.55 * p.andar;
    pernas.forEach((g, i) => { g.rotation.x = (i === 0 || i === 3 ? passo : -passo) + Math.max(0, Math.sin(b + (i % 2) * Math.PI)) * -0.35 * p.danca; });
    corpo.position.y = Math.abs(Math.sin(b)) * 0.22 * p.danca + Math.abs(Math.sin(p.fase)) * 0.04 * p.andar;
    corpo.rotation.z = Math.sin(b) * 0.12 * p.danca + Math.sin(p.fase) * 0.03 * p.andar;
    casco.scale.y = 1 + Math.sin(p.t * 1.6) * 0.012;
    cabeca.position.z = 1.08 - p.triste * 0.3 + p.alegria * 0.05;
    cabeca.position.y = 0.82 - p.triste * 0.08 + Math.sin(p.t * 1.6) * 0.012;
    cabeca.rotation.x = p.triste * 0.28 - p.alegria * 0.08 + Math.sin(b * 2) * 0.05 * p.danca;
    cabeca.rotation.y = p.olhaX * 0.2 + Math.sin(b) * 0.14 * p.danca;
    queixo.position.y = -0.17 - p.boca * 0.13;
    boca.scale.y = 1 + p.boca * 4.5;
    boca.scale.x = 1 + p.alegria * 0.18 - p.boca * 0.2;
    boca.position.y = -0.03 - p.boca * 0.1;
    olhos.forEach((o) => {
      o.palpebra.visible = p.piscar > 0.25 || p.triste > 0.3;
      o.palpebra.scale.y = p.piscar > 0.25 ? 1 : 0.4;
      o.palpebra.position.y = p.piscar > 0.25 ? 0 : 0.12;
      o.p.position.x = p.olhaX * 0.05;
    });
  };
  return { raiz, aplicar };
};
