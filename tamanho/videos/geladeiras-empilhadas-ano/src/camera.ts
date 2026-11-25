import * as THREE from "three";
import { liso } from "../../../../akylla/base/mat";
import { X } from "./mundo";
import { CENAS, cenaEm } from "./tempo";

// Câmera: planos curtos (1 a 3 s) dentro de cada cena; corte seco na troca (a tela faz o "chicote"). Posições no sistema de cada cena.
type V3 = [number, number, number];
type Plano = { t: number; p: V3 | ((t: number) => V3); l: V3 | ((t: number) => V3); fov?: number; corte?: boolean };
const PL: Plano[] = [];
const add = (t: number, p: Plano["p"], l: Plano["l"], fov = 38, corte = false) => PL.push({ t, p, l, fov, corte });
const C = CENAS;
const lojaCam = (t0: number) => {
  add(t0, [4, 2.2, 13], [-0.5, 1.2, 0.5], 38, true);
  add(t0 + 1.5, [-1.5, 1.1, 9.5], [-3, 1.0, 1], 40, true);
  add(t0 + 3.0, [2, 1.6, 8.5], [-1.2, 1.6, 3], 38, true);
};
lojaCam(C[0]);
add(C[1], [3.2, 1.8, 9], [0, 1.2, 0], 36, true);
add(C[1] + 1.7, [-1.4, 1.3, 5.2], [-0.9, 1.9, 1.5], 38, true);
add(C[2], [4, 1.5, 6.5], [0, 0.9, 1], 36, true);
add(C[2] + 1.2, [0.2, 0.4, 4.4], [0.4, 1.1, 1], 40, true);
add(C[3], [6, 2.5, 12], [0.5, 1.8, 0], 36, true);
add(C[3] + 1.3, [3.5, 1.2, 6.8], [1.2, 3.0, 1], 40, true);
add(C[4], [0, 6, 22], [0, 2, -8], 40, true);
add(C[4] + 1.7, [-11, 3, 7], [0, 1.5, -8], 40, true);
add(C[5], [8, 0.8, 9], [0, 6, 0], 40, true);
add(C[5] + 1.4, [12, 2, 26], [0, 35, 0], 42, true);
add(C[6], [30, 6, 40], [0, 8, 0], 38, true);
add(C[6] + 1.6, [20, 2, 26], [0, 12, 0], 40, true);
add(C[7], [150, 25, 220], [8, 40, 0], 38, true);
add(C[7] + 1.5, [60, 15, 100], [10, 60, 10], 40, true);
add(C[8], [-9, 66, 16], [0, 64.4, 0], 40, true);
add(C[8] + 1.4, [-6, 65.5, 9], [0, 65, 0], 40, true);
add(C[9], [-8, 66, 14], [0, 66, 0], 40, true);
add(C[9] + 1.7, [-5, 67.5, 10], [0, 66.5, 0], 40, true);
add(C[10], [140, 100, 170], [0, 60, 0], 45, true);
add(C[10] + 1.3, [120, 130, 200], [0, 70, 0], 45, true);
add(C[11], [165, 85, 185], [0, 62, 0], 44, true);
// 12: sobe junto com a torre de montanhas
const topo = (t: number) => 1017 * liso(t - C[12], 0.15, 2.6);
add(C[12], (t) => [70 + topo(t) * 0.08, topo(t) * 0.85 + 30, 150 + topo(t) * 0.35], (t) => [0, topo(t) * 0.8 + 10, 0], 42, true);
add(C[13], [4, 150, 78], [4, 0, 42], 40, true);
add(C[13] + 1.4, [-30, 60, 34], [0, 0, 45], 42, true);
add(C[14], [30, 6, 40], [0, 25, 0], 40, true);
add(C[14] + 1.8, [34, 3, 30], [0, 20, 0], 40, true);
add(C[14] + 3.0, [45, 12, 45], [8, 10, 0], 40, true);
add(C[15], [0, 9, 24], [0, 2, -8], 40, true);
add(C[15] + 1.3, [-14, 5, 12], [0, 2, -10], 40, true);
lojaCam(C[16]);
PL.sort((a, b) => a.t - b.t);

const Vv = (v: Plano["p"], t: number): V3 => (typeof v === "function" ? v(t) : v);
export let distanciaFoco = 8;
export const posicionarCamera = (cam: THREE.PerspectiveCamera, t: number) => {
  let i = 0;
  while (i + 1 < PL.length && PL[i + 1].t <= t) i++;
  const a = PL[i];
  const p = Vv(a.p, t), l = Vv(a.l, t), fov = a.fov ?? 38;
  const dt = t - a.t;
  const ox = X(cenaEm(t));
  const dir = new THREE.Vector3(l[0] - p[0], l[1] - p[1], l[2] - p[2]).multiplyScalar(Math.min(0.08, dt * 0.025));
  cam.position.set(ox + p[0] + dir.x, p[1] + dir.y, p[2] + dir.z);
  cam.lookAt(ox + l[0], l[1], l[2]);
  cam.fov = fov; cam.near = 0.05; cam.far = 6000; cam.updateProjectionMatrix();
  distanciaFoco = Math.max(2, Math.hypot(p[0] - l[0], p[1] - l[1], p[2] - l[2]));
};
export const CORTES = PL.filter((p) => p.corte).map((p) => p.t);
