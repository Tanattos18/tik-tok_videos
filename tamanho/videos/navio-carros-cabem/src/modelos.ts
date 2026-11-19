// Modelos 3D do vídeo (1 unidade = 1 m): avião de quatro motores (nariz em +z) e carros populares em instâncias.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { material } from "../../../../akylla/base/tres";

const fisico = (cor: string, o: Partial<THREE.MeshPhysicalMaterialParameters> = {}) => new THREE.MeshPhysicalMaterial({ color: cor, metalness: 0.3, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.12, ...o });

// Asa: raiz em x=raizX, ponta em x=pontaX; z da borda de ataque e de fuga em cada ponta
const asa = (lado: number, raizX: number, pontaX: number, ataqueR: number, ataqueP: number, fugaP: number, fugaR: number, esp: number, mat: THREE.Material) => {
  const s = new THREE.Shape();
  s.moveTo(raizX, -ataqueR);
  s.lineTo(pontaX, -ataqueP);
  s.lineTo(pontaX, -fugaP);
  s.lineTo(raizX, -fugaR);
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: esp, bevelEnabled: true, bevelSize: 0.12, bevelThickness: 0.12, bevelSegments: 2 });
  const m = new THREE.Mesh(g, mat);
  m.rotation.x = -Math.PI / 2;
  if (lado < 0) m.scale.x = -1;
  return m;
};

export const criarAviao = () => {
  const g = new THREE.Group();
  const branco = fisico("#f4f6fa");
  const cinza = fisico("#d9dde3", { metalness: 0.5, roughness: 0.35 });
  const azul = fisico("#3b6bff", { metalness: 0.2 });
  const vidro = material("#141b2b", { roughness: 0.15, metalness: 0.6 });
  const metal = material("#8e959f", { roughness: 0.3, metalness: 0.85 });
  const borracha = material("#1b1d22", { roughness: 0.9, metalness: 0 });
  const perfil = [[0, -38], [0.5, -37.4], [1.2, -34], [2.2, -28], [3.1, -20], [3.25, -12], [3.25, 22], [3.12, 29], [2.5, 33.5], [1.6, 36.5], [0.6, 38], [0, 38.3]].map(([r, y]) => new THREE.Vector2(r, y));
  const fus = new THREE.Mesh(new THREE.LatheGeometry(perfil, 56), branco);
  fus.rotation.x = Math.PI / 2;
  g.add(fus);
  const corcova = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 20), branco);
  corcova.scale.set(2.5, 2.1, 12);
  corcova.position.set(0, 2.2, 25);
  g.add(corcova);
  const cab = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.5, 1.6), vidro);
  cab.position.set(0, 4.1, 33.5);
  g.add(cab);
  [-1, 1].forEach((l) => {
    const j = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.5, 56), vidro);
    j.position.set(l * 3.17, 0.9, 2);
    const f = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.55, 62), azul);
    f.position.set(l * 3.2, -0.5, 2);
    g.add(j, f);
    const a = asa(l, 2.6, 33, 11, -11, -17.5, -6, 0.7, cinza);
    a.position.y = -1.2;
    a.rotation.z = l * 0.06;
    g.add(a);
    const e = asa(l, 2.4, 12.5, -31, -37.5, -41, -37, 0.4, cinza);
    e.position.y = 1.4;
    g.add(e);
    [[10.5, 6.5, -3.4], [21.5, -1.5, -3.0]].forEach(([x, z, y]) => {
      const m = new THREE.Group();
      const n = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.2, 6.6, 36), cinza);
      n.rotation.x = Math.PI / 2;
      const boca = new THREE.Mesh(new THREE.CircleGeometry(1.1, 32), material("#10141c", { roughness: 0.4, metalness: 0.7 }));
      boca.position.z = 3.32;
      const hub = new THREE.Mesh(new THREE.SphereGeometry(0.4, 16, 12), metal);
      hub.position.z = 3.4;
      const pil = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1.9, 4.5), cinza);
      pil.position.set(0, 1.5, 0.5);
      m.add(n, boca, hub, pil);
      m.position.set(l * x, y, z);
      g.add(m);
    });
    [-1.5, -6.5].forEach((z) => {
      const perna = new THREE.Mesh(new THREE.BoxGeometry(0.4, 3.6, 0.4), metal);
      perna.position.set(l * 5, -4.9, z);
      const r1 = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 0.9, 20), borracha);
      r1.rotation.z = Math.PI / 2;
      r1.position.set(l * 5, -6.7, z);
      const r2 = r1.clone();
      r2.position.x = l * 5 + l * 1.1;
      g.add(perna, r1, r2);
    });
  });
  const sh = new THREE.Shape();
  [[-27, 3], [-37, 17.5], [-41.8, 17.5], [-39.5, 3]].forEach(([a, b], i) => (i ? sh.lineTo(a, b) : sh.moveTo(a, b)));
  const fg = new THREE.ExtrudeGeometry(sh, { depth: 0.6, bevelEnabled: true, bevelSize: 0.1, bevelThickness: 0.1, bevelSegments: 2 });
  fg.translate(0, 0, -0.3);
  const fin = new THREE.Mesh(fg, azul);
  fin.rotation.y = -Math.PI / 2;
  g.add(fin);
  const pn = new THREE.Mesh(new THREE.BoxGeometry(0.35, 3.4, 0.35), metal);
  pn.position.set(0, -4.8, 28);
  const rn = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.8, 20), borracha);
  rn.rotation.z = Math.PI / 2;
  rn.position.set(0, -6.7, 28);
  g.add(pn, rn);
  g.position.y = 7.4;
  const raiz = new THREE.Group();
  raiz.add(g);
  return raiz;
};

// Carros populares em instâncias: carroceria colorida, cabine de vidro e saia escura. 4,0 x 1,75 x 1,5 m.
export const CORES = ["#f2f2f2", "#c9ced6", "#d63b3b", "#2f5cff", "#202328", "#8a9099", "#f2f2f2", "#e8a21c"];
export const criarCarrosInstanciados = (n: number) => {
  const corpo = new THREE.InstancedMesh(new RoundedBoxGeometry(1.75, 0.72, 4.0, 3, 0.2), fisico("#ffffff"), n);
  const cabine = new THREE.InstancedMesh(new RoundedBoxGeometry(1.5, 0.6, 2.1, 3, 0.2), fisico("#ffffff", { metalness: 0.2, roughness: 0.25 }), n);
  const saia = new THREE.InstancedMesh(new THREE.BoxGeometry(1.8, 0.3, 3.5), material("#121418", { roughness: 0.9, metalness: 0 }), n);
  const c = new THREE.Color();
  for (let i = 0; i < n; i++) {
    c.set(CORES[(i * 7 + (i >> 3)) % CORES.length]);
    corpo.setColorAt(i, c);
    cabine.setColorAt(i, c.clone().multiplyScalar(0.55));
  }
  [corpo, cabine, saia].forEach((m) => (m.frustumCulled = false));
  const o = new THREE.Object3D();
  // x,y,z = centro do chão do carro; s = escala (entrada com pop)
  const pos = (i: number, x: number, y: number, z: number, s: number) => {
    o.scale.setScalar(Math.max(s, 0.0001));
    o.position.set(x, y + 0.71 * s, z);
    o.updateMatrix();
    corpo.setMatrixAt(i, o.matrix);
    o.position.set(x, y + 1.33 * s, z + 0.15 * s);
    o.updateMatrix();
    cabine.setMatrixAt(i, o.matrix);
    o.position.set(x, y + 0.25 * s, z);
    o.updateMatrix();
    saia.setMatrixAt(i, o.matrix);
  };
  const fim = (cont: number) => {
    [corpo, cabine, saia].forEach((m) => {
      m.count = cont;
      m.instanceMatrix.needsUpdate = true;
    });
  };
  return { corpo, cabine, saia, pos, fim };
};
