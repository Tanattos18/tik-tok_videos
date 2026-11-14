import * as THREE from "three";

export const TAU = Math.PI * 2;
export const texPonto = () => {
  const cv = document.createElement("canvas");
  cv.width = cv.height = 64;
  const c = cv.getContext("2d")!;
  const g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.5, "rgba(255,255,255,.82)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  c.fillStyle = g;
  c.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(cv);
};
export const pontos = (n: number, tam: number, tex: THREE.Texture, aditivo = false, semProf = false) => {
  const geo = new THREE.BufferGeometry();
  const p = new THREE.BufferAttribute(new Float32Array(n * 3), 3);
  const c = new THREE.BufferAttribute(new Float32Array(n * 3), 3);
  geo.setAttribute("position", p);
  geo.setAttribute("color", c);
  const mat = new THREE.PointsMaterial({ size: tam, map: tex, vertexColors: true, transparent: true, depthWrite: false, depthTest: !semProf, blending: aditivo ? THREE.AdditiveBlending : THREE.NormalBlending, toneMapped: false });
  const obj = new THREE.Points(geo, mat);
  obj.frustumCulled = false;
  obj.renderOrder = 6;
  return { obj, p, c, mat, n };
};
export type Pontos = ReturnType<typeof pontos>;
export const cada = (n: number, fn: (i: number) => void) => {
  for (let i = 0; i < n; i++) fn(i);
};
export const material = (cor: string, o: Partial<THREE.MeshStandardMaterialParameters> = {}) => new THREE.MeshStandardMaterial({ color: cor, roughness: 0.5, metalness: 0.2, ...o });
export const curva = (p: number[][], fechada = false, t = 0.4) => new THREE.CatmullRomCurve3(p.map((q) => new THREE.Vector3(q[0], q[1], q[2])), fechada, "catmullrom", t);
export const luzes = (g: THREE.Object3D, h = 1.8, d = 2, cimaCor = "#ffffff", baixoCor = "#2b3a48") => {
  const a = new THREE.HemisphereLight(cimaCor, baixoCor, h);
  const b = new THREE.DirectionalLight("#ffffff", d);
  b.position.set(-10, 20, 24);
  g.add(a, b, b.target);
  return { a, b };
};
