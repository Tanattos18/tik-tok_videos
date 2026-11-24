import * as THREE from "three";
import { liso } from "../../../../akylla/base/mat";
import { X } from "./mundo";
import { CENAS, cenaEm } from "./tempo";

// Câmera: planos curtos por cena (coordenadas relativas à cena); corte seco na troca (a tela faz o "chicote").
type V3 = [number, number, number];
type Plano = { t: number; p: V3 | ((t: number) => V3); l: V3 | ((t: number) => V3); fov?: number; corte?: boolean };
const PL: Plano[] = [];
const add = (t: number, p: Plano["p"], l: Plano["l"], fov = 38, corte = false) => PL.push({ t, p, l, fov, corte });
const C = CENAS;
const sp = (t0: number) => { add(t0, [4.5, 1.6, 8], [-0.5, 1, 1], 36, true); add(t0 + 1.2, [1.0, 0.45, 4.2], [0.6, 0.35, 1.8], 40, true); };
sp(C[0]);
add(C[1], [-6, 1.8, 7], [1, 0.4, 0], 38, true);
add(C[1] + 3.2, (t) => [-2 + (t - C[1]) * 0.35 - 2.4, 0.5, 2.6], (t) => [-2 + (t - C[1]) * 0.35, 0.3, 0.5], 40, true);
add(C[2], [1.8, 0.5, 3.2], [0, 0.35, 0], 38, true);
add(C[2] + 1.6, [-1.4, 0.3, 2.2], [0.3, 0.45, 0], 42, true);
add(C[3], (t) => [-14 + (t - C[3]) * 5 + 1.5, 1.6, 7], (t) => [-14 + (t - C[3]) * 5, 1.1, 1.2], 38, true);
add(C[3] + 2.6, [3, 1.3, 7], [0, 0.4, 0], 38, true);
add(C[4], (t) => [-45 + (t - C[4]) * 40 - 7, 2, 11], (t) => [-45 + (t - C[4]) * 40 + 2, 1.2, 0], 40, true);
add(C[5], (t) => [-80 + (t - C[5]) * 90 - 6, 0.5, 28], (t) => [-80 + (t - C[5]) * 90 + 1, 0, 0], 42, true);
add(C[6], (t) => [14, Math.pow(t - C[6], 2) * 3 - 6, 22], (t) => [0, Math.pow(t - C[6], 2) * 3 - 5, 0], 42, true);
add(C[7], [0, 1.6, 6.5], [0, 1.6, 0], 38, true);
add(C[7] + 1.4, [0.4, 1.9, 3.2], [0, 1.8, 0], 40, true);
add(C[8], [0, 1.6, 9], [0, 1.5, 0], 44, true);
add(C[9], [0, 1.6, 21], [0, 1.4, 0], 40, true);
add(C[10], [0.3, 1.4, 9], [0.3, 1.4, 0], 40, true);
sp(C[11]);
PL.sort((a, b) => a.t - b.t);

const V = (v: Plano["p"], t: number): V3 => (typeof v === "function" ? v(t) : v);
export let distanciaFoco = 8;
export const posicionarCamera = (cam: THREE.PerspectiveCamera, t: number) => {
  let i = 0;
  while (i + 1 < PL.length && PL[i + 1].t <= t) i++;
  const a = PL[i];
  let p = V(a.p, t), l = V(a.l, t), fov = a.fov ?? 38;
  if (i > 0 && !a.corte) {
    const m = liso(t, a.t, a.t + 0.9);
    const b = PL[i - 1], pb = V(b.p, t), lb = V(b.l, t);
    p = p.map((v, k) => pb[k] + (v - pb[k]) * m) as V3; l = l.map((v, k) => lb[k] + (v - lb[k]) * m) as V3; fov = (b.fov ?? 38) + (fov - (b.fov ?? 38)) * m;
  }
  const dt = t - a.t, ox = X(cenaEm(t));
  const dir = new THREE.Vector3(l[0] - p[0], l[1] - p[1], l[2] - p[2]).multiplyScalar(Math.min(0.08, dt * 0.025));
  cam.position.set(ox + p[0] + dir.x, p[1] + dir.y, p[2] + dir.z);
  cam.lookAt(ox + l[0], l[1], l[2]);
  cam.fov = fov; cam.near = 0.05; cam.far = 600; cam.updateProjectionMatrix();
  distanciaFoco = Math.hypot(p[0] - l[0], p[1] - l[1], p[2] - l[2]);
};
export const CORTES = PL.filter((p) => p.corte).map((p) => p.t);
