import * as THREE from "three";
import { liso } from "../../../base/mat";
import { X } from "./mundo";
import { CENAS, L, cenaEm } from "./tempo";

// Câmera: planos curtos (1 a 3 s) dentro de cada cena, deslizando; corte seco na troca de cena (a tela faz o "chicote").
type V3 = [number, number, number];
type Plano = { t: number; p: V3 | ((t: number) => V3); l: V3 | ((t: number) => V3); fov?: number; corte?: boolean };
const PL: Plano[] = [];
const add = (t: number, p: Plano["p"], l: Plano["l"], fov = 38, corte = false) => PL.push({ t, p, l, fov, corte });
// Planos por cena (coordenadas locais da cena; o X(k) é somado na função de posicionar)
add(CENAS[0], [8.6, 1.6, 4.2], [5.0, 1.8, 0.4], 36, true);
add(CENAS[0] + 1.7, [7.2, 1.9, 2.6], [5.1, 2.2, 0.4], 38);
add(CENAS[1], [14, 7, 24], [0, 2.5, 0], 40, true);
add(CENAS[1] + 1.7, (t) => [-6 + (t - CENAS[1]) * 1.4, 2.4, 11], [0, 1.4, 0], 36, true);
add(CENAS[2], [8.5, 2.2, 5.5], [4.2, 1.2, 0], 38, true);
add(CENAS[2] + 1.6, [4.7, 0.8, 3.0], [3.6, 0.7, 0], 40, true);
add(CENAS[3], [6.6, 1.5, 3.4], [4.2, 1.1, 0], 38, true);
add(CENAS[3] + 1.5, [5.6, 1.1, 2.0], [4.0, 1.0, 0], 44, true);
add(CENAS[3] + 2.4, [8.0, 2.0, 5.0], [5.2, 1.2, 0], 38, true);
add(CENAS[4], [11, 3.0, 10], [3.4, 1.4, 0], 38, true);
add(CENAS[4] + 2.4, [7.2, 1.9, 4.6], [5.0, 1.6, 0.8], 38, true);
add(CENAS[4] + 3.8, [5.5, 1.5, 3.2], [3.2, 1.3, 0], 40, true);
add(CENAS[5], [7.4, 1.5, 3.6], [4.4, 1.2, 0], 38, true);
add(CENAS[5] + 1.4, [6.6, 2.2, 3.2], [5.6, 1.6, 0.2], 36, true);
add(CENAS[6], [4.5, 3.4, 8], [0.5, 1.3, 0], 38, true);
add(CENAS[6] + 2.2, [4.8, 2.6, 5.5], [2.6, 2.2, 1.6], 38, true);
add(CENAS[7], [0, 3, 10], [0, 2.3, 0], 38, true);
add(CENAS[7] + 2.2, [0.8, 3.4, 6.5], [2.0, 3.0, 1.2], 38, true);
add(CENAS[8], [10, 2.5, 9], [-1, 1.0, 0], 38, true);
add(CENAS[8] + 1.9, (t) => [-2 + liso(t, CENAS[8] + 1.5, CENAS[8] + 4.4) * 7 + 6, 1.6, 6.5], (t) => [-2 + liso(t, CENAS[8] + 1.5, CENAS[8] + 4.4) * 7, 0.9, 0.5], 38, true);
add(CENAS[9], [3.5, 2.8, 6.5], [0, 1.9, 0], 36, true);
add(CENAS[9] + 1.4, [1.2, 2.6, 3.8], [0.4, 2.0, 0.4], 38);
add(CENAS[10], [9, 3.4, 9], [1.0, 1.4, 0], 38, true);
add(CENAS[10] + 1.2, [3.0, 4.0, 8], [0.6, 2.2, 0], 40);
add(CENAS[11], [-4.5, 1.4, 7.6], [0, 0.2, 0], 40, true);
add(CENAS[11] + 1.7, [-0.6, 1.2, 3.4], [-0.2, 0.2, 0], 44, true);
add(CENAS[12], [0, 1.8, 11], [2.4, 1.6, 0], 40, true);
add(CENAS[12] + 2.0, [4.4, 2.0, 5.5], [5.4, 1.6, 0], 40, true);
add(CENAS[13], [-1.2, 3.8, 10], [0, 3.1, 0], 40, true);
add(CENAS[13] + 2.0, [-1.0, 3.4, 6.4], [0.8, 3.4, 0], 40);
add(CENAS[14], [0, 5.0, 13], [0, 4.8, 0], 40, true);
add(CENAS[14] + 1.8, [1.5, 3.5, 9], [0, 3.8, 0], 40, true);
add(CENAS[15], [0, 3.4, 11], [0, 3.0, 0], 38, true);
add(CENAS[15] + 1.8, [2.2, 2.8, 7.4], [0.4, 2.8, 0], 40, true);
add(CENAS[16], [-0.5, 3.0, 9], [0, 2.2, 0.4], 38, true);
add(CENAS[16] + 2.4, [3.4, 3.0, 5.4], [1.8, 2.3, 0.6], 38, true);
add(CENAS[17], [-24, 3.6, 14], [-4, 1.8, 0], 40, true);
add(CENAS[17] + 2.4, [4, 2.4, 10], [0, 1.2, 0], 36, true);
add(CENAS[18], [9, 2.4, 9], [0.6, 1.2, 1.4], 38, true);
add(CENAS[18] + 1.9, [7.6, 2.6, 5.2], [2.4, 1.8, 2.6], 38, true);
add(L(17) + 2.4, [7, 2.2, 6.0], [3.2, 1.2, 0.5], 40);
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
