import * as THREE from "three";

// Peças de blocos comuns do kit da Lumi (26/11/2026). Mesmo estilo do EP 18: material Lambert com brilho próprio leve
// (cores vivas mesmo na sombra) e caixas do tamanho real (o visual 3D arredonda as quinas).
const mats = new Map<number, THREE.Material>();
export const cor = (c: number, brilho = 0.12) => {
  const k = c * 10 + Math.round(brilho * 100);
  if (!mats.has(k)) mats.set(k, new THREE.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: brilho }));
  return mats.get(k)!;
};
export const luz = (c: number, forca = 1.6) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(forca), toneMapped: false });
const geos = new Map<string, THREE.BoxGeometry>();
export const caixaG = (w: number, h: number, d: number) => {
  const k = `${w}|${h}|${d}`;
  if (!geos.has(k)) geos.set(k, new THREE.BoxGeometry(w, h, d));
  return geos.get(k)!;
};
export const bloco = (pai: THREE.Object3D, c: number | THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number) => {
  const m = new THREE.Mesh(caixaG(w, h, d), typeof c === "number" ? cor(c) : c);
  m.position.set(x, y, z);
  pai.add(m);
  return m;
};
export const grupo = (pai: THREE.Object3D, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); pai.add(g); return g; };
// Sorteio repetível (o mesmo vídeo sai igual em todo render)
export const rnd = (s: number) => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
// Variação de tom de uma cor (0,85 a 1,1)
export const tom = (c: number, s: number) => new THREE.Color(c).multiplyScalar(0.85 + rnd(s) * 0.25).getHex();
export const liso = (x: number, a: number, b: number) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
