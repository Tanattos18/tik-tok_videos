import * as THREE from "three";

// Bubu: sapinho original de blocos. Encolhido, parece um bloco verde; a boca abre como uma tampa.
const VERDE = 0x2fce4e, VERDE2 = 0x27b545, BARRIGA = 0xf4e27a, LENCO = 0xff8a2b, BOCA = 0xb3243a, LINGUA = 0xff7d8e, PUPILA = 0x142018;

const caixa = (w: number, h: number, d: number, cor: number, x: number, y: number, z: number, pai: THREE.Object3D, basico = false) => {
  const c = new THREE.Color(cor);
  const m = basico ? new THREE.MeshBasicMaterial({ color: c }) : new THREE.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: 0.06 });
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

export type PoseBubu = { t: number; boca: number; piscar: number; encolhido: number; triste: number; alegria: number; estica: number; danca: number; batida: number; olhaX: number };

export const criarBubu = () => {
  const raiz = new THREE.Group();
  const corpo = grupo(0, 0, 0, raiz);
  // Parte de baixo
  caixa(1.5, 0.72, 1.4, VERDE, 0, 0.42, 0, corpo);
  caixa(1.1, 0.5, 0.04, BARRIGA, 0, 0.36, 0.71, corpo);
  caixa(1.42, 0.03, 1.3, BOCA, 0, 0.79, 0.02, corpo, true);
  const lingua = caixa(0.6, 0.05, 0.8, LINGUA, 0, 0.82, 0.12, corpo, true);
  caixa(1.54, 0.14, 1.44, LENCO, 0, 0.14, 0, corpo);
  // Tampa: cabeça que abre pela nuca
  const cabeca = grupo(0, 0.78, -0.7, corpo);
  caixa(1.5, 0.56, 1.4, VERDE, 0, 0.28, 0.7, cabeca);
  caixa(1.42, 0.03, 1.3, BOCA, 0, 0.0, 0.72, cabeca, true);
  caixa(0.1, 0.05, 0.04, VERDE2, -0.2, 0.3, 1.41, cabeca, true);
  caixa(0.1, 0.05, 0.04, VERDE2, 0.2, 0.3, 1.41, cabeca, true);
  const bochechas = [-1, 1].map((s) => caixa(0.22, 0.12, 0.03, 0xff9c8a, s * 0.56, 0.17, 1.41, cabeca, true));
  const risco = caixa(1.12, 0.05, 0.03, VERDE2, 0, 0.03, 1.41, cabeca, true);
  const olhos = [-1, 1].map((s) => {
    const g = grupo(s * 0.44, 0.56, 1.06, cabeca);
    caixa(0.56, 0.56, 0.56, VERDE, 0, 0.2, -0.05, g);
    const branco = caixa(0.42, 0.42, 0.03, 0xe8ecef, 0, 0.2, 0.24, g, true);
    const pupila = caixa(0.24, 0.28, 0.03, PUPILA, 0, 0.18, 0.26, g, true);
    caixa(0.08, 0.08, 0.02, 0xffffff, 0.05, 0.25, 0.28, g, true);
    const palpebra = caixa(0.46, 0.46, 0.04, VERDE2, 0, 0.2, 0.28, g);
    return { g, branco, pupila, palpebra };
  });
  // Pernas
  const coxas = [-1, 1].map((s) => {
    const g = grupo(s * 0.86, 0.46, -0.28, corpo);
    caixa(0.42, 0.5, 0.84, VERDE2, 0, -0.04, 0, g);
    const pe = grupo(0, -0.26, 0.12, g);
    caixa(0.5, 0.14, 0.95, 0xd8e860, 0, -0.1, 0.18, pe);
    return { g, pe };
  });
  const bracos = [-1, 1].map((s) => {
    const g = grupo(s * 0.62, 0.5, 0.58, corpo);
    caixa(0.24, 0.5, 0.24, VERDE2, 0, -0.2, 0, g);
    caixa(0.34, 0.1, 0.36, 0xd8e860, 0, -0.45, 0.04, g);
    return g;
  });

  const aplicar = (p: PoseBubu) => {
    const enc = p.encolhido;
    const fora = 1 - enc;
    const b = p.batida * Math.PI;
    cabeca.rotation.x = -p.boca * 0.42 - p.alegria * 0.1 * fora - (p.danca * Math.max(0, Math.sin(b)) * 0.12);
    lingua.visible = p.boca > 0.3;
    risco.visible = true;
    const respira = 1 + Math.sin(p.t * 2.6) * 0.016 * fora;
    const est = p.estica;
    corpo.scale.set((2 - respira) * (1 - est * 0.14), respira * (1 + est * 0.3), (2 - respira) * (1 - est * 0.14));
    corpo.rotation.z = Math.sin(b) * 0.12 * p.danca;
    corpo.rotation.x = -p.triste * -0.14 + est * -0.15;
    olhos.forEach((o, i) => {
      o.g.scale.setScalar(1 - enc * 0.82);
      o.g.position.y = 0.56 - enc * 0.2;
      const fechado = Math.max(p.piscar, enc);
      o.palpebra.visible = fechado > 0.3 || p.triste > 0.3;
      o.palpebra.scale.y = fechado > 0.3 ? 1 : 0.42;
      o.palpebra.position.y = fechado > 0.3 ? 0.2 : 0.32;
      o.pupila.position.x = p.olhaX * 0.07;
      void i;
    });
    bochechas.forEach((c) => { c.visible = enc < 0.5; });
    coxas.forEach((c) => {
      c.g.visible = enc < 0.98;
      c.g.scale.setScalar(fora);
      c.g.rotation.x = est * 1.25;
      c.pe.rotation.x = est * 0.5;
      c.g.position.y = 0.46 - est * 0.15;
    });
    bracos.forEach((g, i) => {
      g.visible = enc < 0.98;
      g.scale.setScalar(fora);
      const lado = i === 0 ? -1 : 1;
      g.rotation.z = lado * (est * 1.4 + p.danca * (0.5 + 0.9 * Math.max(0, Math.sin(b * 1 + (i ? 0 : Math.PI)))) + p.alegria * 0.3);
      g.rotation.x = -est * 0.5;
    });
  };
  return { raiz, aplicar };
};
