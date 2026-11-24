import * as THREE from "three";
import { liso } from "../../../base/mat";
import { X } from "./mundo";
import { CENAS, cenaEm } from "./tempo";

// Câmera: planos curtos (1 a 3 s) dentro de cada cena, deslizando; corte seco na troca de cena (a tela faz o "chicote").
type V3 = [number, number, number];
type Plano = { t: number; p: V3 | ((t: number) => V3); l: V3 | ((t: number) => V3); fov?: number; corte?: boolean };
const PL: Plano[] = [];
const add = (t: number, p: Plano["p"], l: Plano["l"], fov = 38, corte = false) => PL.push({ t, p, l, fov, corte });
const C = CENAS;
const ho = (t: number) => -1.4 + Math.min(t - C[0], 4) * 0.9; // posição do entregador na cena 0
add(C[0], [0.2, 2.2, 11], [0.4, 1.5, 0], 38, true);
add(C[0] + 1.6, (t) => [ho(t) + 1.5, 2.2, 5.2], (t) => [ho(t) + 0.2, 2.0, 1.4], 40, true);
add(C[0] + 3.0, [0.5, 1.6, 6.5], [1.4, 1.4, -0.2], 38, true);
const xm = (t: number) => -12 + (t - C[1]) * 5.5;
add(C[1], (t) => [xm(t) + 3.5, 1.7, 7.5], (t) => [xm(t) + 0.5, 1.4, 0], 38, true);
add(C[1] + 2.2, (t) => [xm(t) + 1.2, 2.6, 4.6], (t) => [xm(t) - 0.4, 2.3, 0.3], 40, true);
add(C[1] + 4.0, (t) => [xm(t) - 3, 1.2, 5.5], (t) => [xm(t), 1.5, 0], 40, true);
add(C[2], [0, 2.4, 8], [0, 1.9, 0], 38, true);
add(C[2] + 2.4, [-0.6, 2.4, 4.6], [-1.8, 2.1, 0], 38, true);
add(C[2] + 4.2, [1.6, 2.3, 5.2], [1.8, 2.0, 0], 38, true);
add(C[3], [3.5, 2.0, 5.5], [-1, 1.5, 0], 38, true);
add(C[3] + 1.0, [1.3, 2.3, 1.8], [-0.5, 1.75, -0.8], 40, true);
add(C[3] + 3.0, [-1, 3.0, 8], [-1.3, 1.8, 0.3], 40, true);
add(C[4], [0, 2.6, 7], [0, 2.4, 0], 38, true);
add(C[4] + 2.0, [2.8, 3.1, 5.2], [0, 3.2, -2], 40, true);
add(C[5], [5, 2.2, 7], [0, 1.0, 0], 38, true);
add(C[5] + 1.5, [1.2, 1.0, 3.2], [-0.1, 0.7, 0], 42, true);
add(C[6], [0, 1.7, 6.5], [0, 1.5, 0], 38, true);
add(C[6] + 2.6, [1.2, 2.6, 3.4], [0, 2.0, 0], 40, true);
add(C[7], [-2.6, 0.8, 4.5], [0, 0.6, 0], 40, true);
add(C[7] + 2.4, [0, 1.6, 6.5], [0, 1.4, 0], 38, true);
add(C[8], [3.2, 2.4, 5], [0, 1.4, 0.2], 40, true);
add(C[8] + 2.4, [1.8, 2.0, 5.2], [0, 1.4, 0.3], 40, true);
add(C[9], [2, 1.4, 6.5], [-0.4, 0.9, 0], 38, true);
add(C[9] + 1.3, [4.5, 1.4, 4], [1.5, 0.6, 0.5], 40, true);
add(C[9] + 3.0, [1.5, 1.6, 6], [-0.5, 0.9, 0], 38, true);
add(C[10], [0, 1.6, 8], [0, 1.4, 0], 38, true);
add(C[10] + 1.6, [-3, 1.2, 3.5], [-1.5, 1.4, 0], 40, true);
add(C[10] + 3.2, [3, 1.8, 4], [1.7, 1.4, 0], 40, true);
add(C[11], [0, 2.6, 12], [0, 1.8, 0], 40, true);
add(C[11] + 3.2, [3.4, 3.2, 6.5], [1.2, 2.8, 0], 40, true);
add(C[12], [5, 2.4, 7.5], [0, 1.3, 0], 38, true);
add(C[12] + 1.9, [-3, 1.2, 4.5], [0, 1.0, 0], 40, true);
add(C[13], [0, 9, 13], [0, 0, 0], 40, true);
add(C[13] + 2.0, [-8, 3, 8], [0, 0.3, 0], 40, true);
add(C[14], [0, 6, 16], [0, 1.5, 0], 40, true);
add(C[14] + 2.2, [-6, 2.5, 10], [-4, 1.5, 0], 40, true);
add(C[15], [5, 2.5, 7], [0.5, 1.3, 0.3], 38, true);
add(C[15] + 1.7, [3.5, 1.5, 4.5], [2.2, 1.1, 1.2], 40, true);
const xc = (t: number) => -5 + (t - C[16]) * 3;
add(C[16], (t) => [xc(t) - 2.5, 1.8, 7], (t) => [xc(t) + 0.5, 1.7, 0], 38, true);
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
  cam.fov = fov; cam.near = 0.05; cam.far = 400; cam.updateProjectionMatrix();
  distanciaFoco = Math.hypot(p[0] - l[0], p[1] - l[1], p[2] - l[2]);
};
export const CORTES = PL.filter((p) => p.corte).map((p) => p.t);
