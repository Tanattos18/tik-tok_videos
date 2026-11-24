import * as THREE from "three";
import { liso } from "../../../base/mat";
import { X } from "./mundo";
import { CENAS, L, cenaEm } from "./tempo";

// Câmera: planos curtos (1 a 3 s) dentro de cada cena, deslizando; corte seco na troca de cena (a tela faz o "chicote").
type V3 = [number, number, number];
type Plano = { t: number; p: V3 | ((t: number) => V3); l: V3 | ((t: number) => V3); fov?: number; corte?: boolean };
const PL: Plano[] = [];
const add = (t: number, p: Plano["p"], l: Plano["l"], fov = 38, corte = false) => PL.push({ t, p, l, fov, corte });
const rua = (t0: number) => {
  add(t0, [5.2, 2.4, 9], [0, 0.9, 0], 36, true);
  add(t0 + 1.35, [3.8, 1.8, 7.4], [0, 0.6, 0.5], 36);
  add(t0 + 1.45, [1.2, 0.28, 5.2], [-0.4, 0.35, 1.4], 40, true);
  add(t0 + 2.85, [0.8, 0.26, 4.6], [-0.4, 0.35, 1.4], 40);
  add(t0 + 2.9, (t) => [-0.6 + Math.max(0, t - t0 - 3.3) * 6, 1.7, 6.8], (t) => [1.4 + Math.max(0, t - t0 - 3.3) * 6, 1.1, 1.8], 40, true);
};
rua(CENAS[0]);
add(CENAS[1], [12, 9, 24], [0, 4, 0], 40, true);
add(CENAS[1] + 1.6, (t) => [-3 + (t - CENAS[1]) * 0.9 + 3.2, 2.0, 12.2], (t) => [-3 + (t - CENAS[1]) * 0.9, 1.7, 7.2], 36, true);
add(CENAS[2], [0, 22, 30], [0, 2, -2], 40, true);
add(CENAS[2] + 2.2, [-3.5, 3.0, 12], [-5, 1.6, -1], 36, true);
add(CENAS[2] + 3.6, [3, 2.8, 12], [1, 1.6, -1], 36);
add(CENAS[3], [-7, 2.6, 8.5], [0, 1.4, 0.5], 38, true);
add(L(3) + 2.0, [-4.2, 1.1, 3.8], [-1, 0.9, 0.6], 40, true);
add(CENAS[4], [0, 2.8, 7.4], [0.2, 2.2, 0.5], 38, true);
add(L(4) + 1.1, [1.4, 3.0, 7.2], [0.2, 3.7, 1.4], 38);
add(CENAS[5], [0, 4.6, 13], [0, 4.5, 0], 40, true);
add(CENAS[5] + 2.2, [0.6, 3.9, 10.5], [0.5, 3.6, 0.3], 40);
add(CENAS[6], [0, 2.8, 9.5], [0, 1.6, 0], 38, true);
add(CENAS[6] + 1.6, [0.6, 2.2, 6.6], [0, 1.7, 0.5], 38);
add(CENAS[7], [0, 2.6, 11], [0, 2.1, 0], 38, true);
add(CENAS[7] + 2.0, [2.6, 2.2, 4.4], [1.3, 1.5, 0.6], 40, true);
add(CENAS[8], [0, 5.4, 14], [0, 4.9, -1.6], 40, true);
add(CENAS[9], [5.5, 2.4, 7.5], [0, 2, 0], 38, true);
add(CENAS[9] + 1.2, [1.4, 1.35, 2.3], [0.6, 2.05, 0.2], 44);
add(CENAS[10], [0, 1.2, 8.5], [0, 0, -0.6], 40, true);
add(L(10) + 1.9, [-1.6, 0.45, 2.4], [0, 0.2, -0.5], 40, true);
add(L(11), [-0.7, -0.55, 1.3], [-0.2, -0.9, -0.4], 42, true);
add(L(12), [3.2, 1.6, 5.2], [0, 0, -0.6], 40, true);
add(L(12) + 2.4, [-3.3, 0.12, 0.9], [0, 0.1, -0.5], 46, true);
add(L(13), [-4.2, 0.3, 0.4], [2, 0.2, -0.5], 50, true);
add(L(13) + 3.4, [5, 0.6, 3.2], [0, 0, -0.5], 40, true);
add(CENAS[11], [0, 1.6, 6.2], [0, 0.5, 2.5], 36, true);
add(L(15), [0, 3.4, 14.5], [0, 4.3, 0], 40, true);
add(L(15) + 2.4, [-1.4, 3.6, 14.2], [0.2, 4.4, 0], 40);
add(CENAS[12], (t) => [-10 + (t - CENAS[12]) * 7 - 3.4, 2.1, 8.2], (t) => [-10 + (t - CENAS[12]) * 7 + 0.6, 1.3, 1], 38, true);
add(CENAS[13], [6.5, 2.6, 9.5], [0, 1.5, 0], 38, true);
add(CENAS[13] + 2.4, [2.4, 1.3, 6.6], [0, 0.6, 2], 40);
rua(CENAS[14]);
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
