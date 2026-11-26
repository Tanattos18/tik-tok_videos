import * as THREE from "three";
import { bloco, caixaG, cor, grupo, rnd } from "./pecas";

// Céu e vida de fundo (26/11/2026): nuvens de blocos passando devagar, passarinhos e borboletas.
// Cada peça devolve { raiz, atualizar(t) }; chame atualizar a cada quadro com o tempo do vídeo.

// Nuvens: cachos de cubos brancos no alto, andando devagar no eixo x e voltando do outro lado
export const criarNuvens = (o: { n?: number; x0?: number; x1?: number; z0?: number; z1?: number; y?: number; velocidade?: number } = {}) => {
  const raiz = new THREE.Group();
  const { n = 14, x0 = -200, x1 = 320, z0 = -260, z1 = -60, y = 55, velocidade = 1.2 } = o;
  const branco = new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0.35 });
  const nuvens = Array.from({ length: n }, (_, i) => {
    const g = grupo(raiz);
    const partes = 4 + Math.floor(rnd(i * 3.1) * 5);
    for (let k = 0; k < partes; k++) {
      const w = 4 + rnd(i * 7 + k) * 6, h = 2 + rnd(i * 11 + k) * 2.5, d = 3 + rnd(i * 13 + k) * 4;
      bloco(g, branco, w, h, d, (k - partes / 2) * 3.2 + rnd(i + k * 5) * 2, rnd(i * 2 + k) * 1.5, rnd(i * 17 + k) * 3 - 1.5);
    }
    return { g, x: x0 + rnd(i * 5.3) * (x1 - x0), y: y + rnd(i * 9.7) * 25, z: z0 + rnd(i * 4.1) * (z1 - z0), v: velocidade * (0.6 + rnd(i * 2.9) * 0.8) };
  });
  const atualizar = (t: number) => {
    const L = x1 - x0;
    for (const c of nuvens) c.g.position.set(x0 + ((((c.x - x0 + c.v * t) % L) + L) % L), c.y, c.z);
  };
  atualizar(0);
  return { raiz, atualizar };
};

// Passarinhos: bando em voo circular, batendo asa (asas são dois blocos que giram)
export const criarPassaros = (o: { n?: number; centro?: [number, number, number]; raio?: number; corCorpo?: number } = {}) => {
  const raiz = new THREE.Group();
  const { n = 7, centro = [20, 30, -60], raio = 40, corCorpo = 0x3a3f5a } = o;
  const aves = Array.from({ length: n }, (_, i) => {
    const g = grupo(raiz);
    bloco(g, corCorpo, 0.5, 0.35, 0.9, 0, 0, 0);
    bloco(g, 0xffb02e, 0.18, 0.12, 0.25, 0, 0, 0.55);
    const ae = grupo(g, -0.25, 0.1, 0), ad = grupo(g, 0.25, 0.1, 0);
    bloco(ae, corCorpo, 0.9, 0.08, 0.5, -0.45, 0, 0);
    bloco(ad, corCorpo, 0.9, 0.08, 0.5, 0.45, 0, 0);
    return { g, ae, ad, fase: i * 0.9, r: raio * (0.75 + rnd(i * 3.3) * 0.5), h: rnd(i * 7.1) * 6 };
  });
  const atualizar = (t: number) => {
    for (const a of aves) {
      const ang = t * 0.25 + a.fase;
      a.g.position.set(centro[0] + Math.cos(ang) * a.r, centro[1] + a.h + Math.sin(t * 1.3 + a.fase) * 1.2, centro[2] + Math.sin(ang) * a.r * 0.5);
      a.g.rotation.y = -ang;
      const bate = Math.sin(t * 14 + a.fase * 3) * 0.7;
      a.ae.rotation.z = bate; a.ad.rotation.z = -bate;
    }
  };
  atualizar(0);
  return { raiz, atualizar };
};

// Borboletas: voam em oito perto do chão, em volta de um ponto (flores do quintal)
export const criarBorboletas = (o: { n?: number; centro?: [number, number, number]; raio?: number } = {}) => {
  const raiz = new THREE.Group();
  const { n = 6, centro = [0, 2, 0], raio = 8 } = o;
  const cores = [0xffd23f, 0xff74c6, 0x46e6ff, 0xffffff, 0xb27bff];
  const asa = caixaG(0.35, 0.04, 0.3);
  const bs = Array.from({ length: n }, (_, i) => {
    const g = grupo(raiz);
    const m = cor(cores[i % cores.length], 0.4);
    const ae = new THREE.Mesh(asa, m), ad = new THREE.Mesh(asa, m);
    ae.position.x = -0.18; ad.position.x = 0.18;
    g.add(ae, ad);
    bloco(g, 0x2a2238, 0.06, 0.06, 0.3, 0, 0, 0);
    return { g, ae, ad, fase: i * 1.7, r: raio * (0.4 + rnd(i * 5.1) * 0.6) };
  });
  const atualizar = (t: number) => {
    for (const b of bs) {
      const a = t * 0.6 + b.fase;
      b.g.position.set(centro[0] + Math.sin(a) * b.r, centro[1] + Math.sin(a * 2.3) * 0.6 + 0.4, centro[2] + Math.sin(a * 2) * b.r * 0.5);
      b.g.rotation.y = a;
      const bate = Math.abs(Math.sin(t * 18 + b.fase)) * 1.1;
      b.ae.rotation.z = bate; b.ad.rotation.z = -bate;
    }
  };
  atualizar(0);
  return { raiz, atualizar };
};
