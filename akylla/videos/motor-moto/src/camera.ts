import * as THREE from "three";
import { liso } from "../../../base/mat";
import { X } from "./mundo";
import { CENAS, L, cenaEm } from "./tempo";

// Câmera: planos curtos (1 a 3 s) em cada cena; corte seco na troca (a tela faz o "chicote").
type V3 = [number, number, number];
type Plano = { t: number; p: V3 | ((t: number) => V3); l: V3 | ((t: number) => V3); fov?: number; corte?: boolean };
const PL: Plano[] = [];
const add = (t: number, p: Plano["p"], l: Plano["l"], fov = 38, corte = false) => PL.push({ t, p, l, fov, corte });
const C = CENAS;
// 0 e 16: Fujisawa diante do quadro da meta
const meta = (t0: number) => {
  add(t0, [0, 2.6, 11], [0, 2.4, 0], 38, true);
  add(t0 + 1.7, [-2.2, 1.7, 5.2], [-1.2, 1.8, 1], 40, true);
  add(t0 + 3.0, [2.8, 0.9, 5.0], [2.6, 0.7, 1.4], 40, true);
};
meta(C[0]);
add(C[1], [10, 6, 20], [0, 2.5, 0], 40, true);
add(C[1] + 1.8, (t) => [-6 + (t - C[1]) * 0.8, 1.9, 9], (t) => [-5 + (t - C[1]) * 0.8, 1.6, 3], 38, true);
add(C[2], [3.6, 2.6, 8.2], [0, 2.2, 0.6], 38, true);
add(C[2] + 2.0, [-1.4, 1.5, 3.6], [0.6, 1.0, 0.8], 40, true);
add(C[3], [0, 2.7, 9], [0, 2.4, 0], 38, true);
add(C[3] + 1.4, [1.5, 2.3, 5.2], [0.5, 2.2, 0.5], 40);
add(C[4], [-3.5, 2.7, 8.5], [0.5, 2.5, 0], 38, true);
add(C[4] + 1.3, [0.5, 3.0, 6.0], [1.5, 3.0, -1.5], 40, true);
add(C[5], [-9, 5, 22], [0, 4, 0], 40, true);
add(C[5] + 2.2, [4, 3.0, 15], [0, 2.4, 3], 38, true);
const xm = (t: number) => -16 + (t - C[6]) * 3.4;
add(C[6], (t) => [xm(t) + 3, 1.5, 8.5], (t) => [xm(t), 1.0, 1.2], 40, true);
add(C[6] + 2.4, (t) => [xm(t) + 4, 1.2, 6], (t) => [xm(t) - 0.5, 1.1, 1.2], 40, true);
add(C[7], [5, 2.2, 5.5], [0, 0.9, 0], 38, true);
add(C[7] + 1.2, [1.6, 0.9, 2.6], [0, 0.55, 0], 44, true);
add(C[8], [3.5, 2.6, 7.5], [0, 2.1, 0], 38, true);
add(C[8] + 2.1, [-2.6, 2.4, 3.6], [0, 2.2, 0], 40, true);
add(C[9], [0, 0.5, 9], [0.2, 0.2, 0], 38, true);
add(L(10) - 1.9, [-3, 0.1, 5], [-2, 0, 0], 40, true);
add(C[10], [-2.6, 1.6, 5.6], [0, 0, 0], 42, true);
add(C[10] + 2.6, [3.4, 0.6, 3.8], [0, 0, 0], 40, true);
add(C[11], [-3.4, 2.0, 5.4], [0, 0.4, 0], 40, true);
add(C[11] + 2.4, [2.4, 0.8, 4.2], [0, 0.4, 0], 42, true);
add(C[12], [3.5, 2.6, 9.5], [0, 1.4, 0], 38, true);
add(C[12] + 1.6, [-0.5, 1.8, 7], [0.2, 1.2, 0.6], 40, true);
add(C[13], [0, 3.2, 13], [0, 1.4, 0], 38, true);
add(C[13] + 2.6, (t) => [-8 + (t - C[13] - 2.6) * 1.2, 1.4, 6], (t) => [-3 + (t - C[13] - 2.6) * 1.2, 1.0, 0], 40, true);
add(C[14], [-9, 9, 14], [0, 0.5, -1], 42, true);
add(C[14] + 2.2, [8, 2.2, 8], [0, 0.8, -2], 40, true);
add(C[15], [0, 4.2, 17], [0, 4.0, 0], 40, true);
add(C[15] + 2.4, [-2.8, 3.8, 12.5], [1.5, 4.2, 0], 40);
meta(C[16]);
PL.sort((a, b) => a.t - b.t);

const V = (v: Plano["p"], t: number): V3 => (typeof v === "function" ? v(t) : v);
export let distanciaFoco = 8;
export const posicionarCamera = (cam: THREE.PerspectiveCamera, t: number) => {
  let i = 0;
  while (i + 1 < PL.length && PL[i + 1].t <= t) i++;
  const a = PL[i];
  let p = V(a.p, t), l = V(a.l, t), fov = a.fov ?? 38;
  // desliza do plano anterior quando não é corte; e sempre um leve avanço dentro do plano
  if (i > 0 && !a.corte) {
    const m = liso(t, a.t, a.t + 0.9);
    const b = PL[i - 1], pb = V(b.p, t), lb = V(b.l, t);
    p = p.map((v, k) => pb[k] + (v - pb[k]) * m) as V3; l = l.map((v, k) => lb[k] + (v - lb[k]) * m) as V3; fov = (b.fov ?? 38) + (fov - (b.fov ?? 38)) * m;
  }
  const dt = t - a.t;
  const ox = X(cenaEm(t));
  const dir = new THREE.Vector3(l[0] - p[0], l[1] - p[1], l[2] - p[2]).multiplyScalar(Math.min(0.08, dt * 0.025));
  cam.position.set(ox + p[0] + dir.x, p[1] + dir.y, p[2] + dir.z);
  cam.lookAt(ox + l[0], l[1], l[2]);
  cam.fov = Math.min(80, fov * 1.5); cam.near = 0.05; cam.far = 400; cam.updateProjectionMatrix();
  distanciaFoco = Math.hypot(p[0] - l[0], p[1] - l[1], p[2] - l[2]);
};
export const CORTES = PL.filter((p) => p.corte).map((p) => p.t);
