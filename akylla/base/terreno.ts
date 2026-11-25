import * as THREE from "three";

// Terreno e floresta para cena FORA da cidade (testado na demo Tacoma v2, 25/11/2026). Barato: o terreno é uma malha só
// com cor por vértice, e a floresta é instanciada (4 InstancedMesh para centenas de árvores).

export type OpcoesTerreno = {
  largura: number; profundidade: number; x?: number; z?: number; divisoes?: number; // divisões por 3 unidades por padrão
  altura: (x: number, z: number) => number; // y do chão em coordenadas do grupo
  cor: (x: number, z: number, y: number, c: THREE.Color) => void; // pinta c (areia, rocha, grama...)
};
export const criarTerreno = (o: OpcoesTerreno) => {
  const nx = o.divisoes ?? Math.round(o.largura / 3), nz = Math.round((nx * o.profundidade) / o.largura);
  const geo = new THREE.PlaneGeometry(o.largura, o.profundidade, nx, nz);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position, cores = new Float32Array(pos.count * 3), c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i) + (o.x ?? 0), z = pos.getZ(i) + (o.z ?? 0), y = o.altura(x, z);
    pos.setY(i, y);
    o.cor(x, z, y, c);
    cores.set([c.r, c.g, c.b], i * 3);
  }
  geo.setAttribute("color", new THREE.BufferAttribute(cores, 3));
  geo.computeVertexNormals();
  const malha = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 }));
  malha.position.set(o.x ?? 0, 0, o.z ?? 0);
  return malha;
};

// Sorteio com semente (o mesmo vídeo sai igual em todo render)
export const sorteio = (semente = 12345) => { let a = semente; return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

export type OpcoesFloresta = {
  n: number; area: { x0: number; x1: number; z0: number; z1: number };
  altura: (x: number, z: number) => number; // chão (use a mesma função do terreno)
  evitar?: (x: number, z: number) => boolean; // true = não plantar (estrada, multidão, rio)
  escala?: [number, number]; semente?: number;
};
// Pinheiros: tronco + 3 cones, tamanho e verde diferentes em cada árvore. Pinheiro tem ~10 unidades de altura em escala 1
// (o boneco do kit tem ~2,4). Devolve um grupo; árvore que não achar lugar some (vai para y = -1000).
export const criarFloresta = (o: OpcoesFloresta) => {
  const g = new THREE.Group(), rng = sorteio(o.semente ?? 12345), [e0, e1] = o.escala ?? [0.7, 1.5];
  const partes: [THREE.BufferGeometry, number][] = [[new THREE.CylinderGeometry(0.35, 0.45, 3, 6), 1.5], [new THREE.ConeGeometry(3, 5, 8), 4.5], [new THREE.ConeGeometry(2.3, 4.2, 8), 7], [new THREE.ConeGeometry(1.4, 3.4, 8), 9.3]];
  const ims = partes.map(([geo]) => { const im = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.9 }), o.n); g.add(im); return im; });
  const tronco = new THREE.Color("#5a4330"), m = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), s = new THREE.Vector3();
  for (let i = 0; i < o.n; i++) {
    let x = 0, z = 0, ok = false;
    for (let k = 0; k < 20 && !ok; k++) { x = o.area.x0 + rng() * (o.area.x1 - o.area.x0); z = o.area.z0 + rng() * (o.area.z1 - o.area.z0); ok = !o.evitar?.(x, z); }
    const e = e0 + rng() * (e1 - e0), y = ok ? o.altura(x, z) : -1000, verde = new THREE.Color().setHSL(0.3 + rng() * 0.06, 0.45, 0.16 + rng() * 0.1);
    ims.forEach((im, j) => { m.compose(p.set(x, y + partes[j][1] * e, z), q, s.set(e, e, e)); im.setMatrixAt(i, m); im.setColorAt(i, j === 0 ? tronco : verde); });
  }
  return g;
};
