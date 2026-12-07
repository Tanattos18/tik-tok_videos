import * as THREE from "three";
import { CENAS, GRUPOS, cenaEm } from "./tempo";

// Câmera: um plano por corte (CENAS[k]), parado ou se aproximando devagar; corte seco (a tela faz o chicote leve).
type V3 = [number, number, number];
const PL: { p: V3; l: V3; fov: number }[] = [];
const P = (k: number, p: V3, l: V3, fov = 38) => { PL[k] = { p, l, fov }; };
// ---- 1947 ----
P(0, [2.0, 7.2, 6.4], [2.0, 7.0, 2.5], 30);
P(1, [30, 4, 60], [0, 6, -10], 36);
P(2, [-16, 7, 22], [0, 9, 0], 38);
P(3, [60, 8, -18], [60, 8, -40], 38);
P(4, [-16, 3.4, 10.5], [-16, 0.3, 60], 40);
P(5, [-12, 2.6, 9], [0, 6, 0], 40);
P(6, [-62, 9, -22], [-62, 9, -40], 40);
P(7, [-24, 3, 13], [-16, 2.6, 7], 36);
P(8, [0, 7.2, 10], [-3, 6.4, 2], 36);
P(9, [6, 9, 14], [3.0, 11, 0.5], 40);
P(10, [-1.5, 7, 6.5], [2, 7, 2.5], 32);
P(11, [22, 8, 24], [0, 8, 0], 38);
// ---- hoje ----
P(12, [60, 18, 48], [0, 6, 0], 40);
P(13, [-30, 16, 36], [-8, 8, 0], 40);
P(14, [0, 40, 100], [0, 40, 0], 42);
P(15, [0, 16, 50], [0, 14, 0], 40);
P(16, [10, 3, 26], [4, 6, 0], 38);
P(17, [26, 1.2, 16], [16, -1, 4], 40);
P(18, [6, 50, 22], [0, 52, 4], 38);
P(19, [2, 60, 16], [0, 58, 4], 38);
P(20, [-14, 9, 22], [0, 2, 0], 44);
P(21, [40, 7, 22], [40, 4, 0], 42);
P(22, [6, 12, 38], [-6, 5, -8], 40);
P(23, [-4, 19, 28], [-17, 14, 5], 40);
P(24, [-60, 3.0, 7.5], [-60, 2.1, 0], 38);
P(25, [-130, 24, 30], [-130, 0.5, 0], 40);
P(26, [56, 10, -38], [0, 6, 0], 40);
P(27, [34, 6, 15], [15, 14, 0], 42);
P(28, [0, 40, 18], [0, 0, 0], 40);
P(29, [-6, 12, 10], [-3, 0, 2], 38);
P(30, [-1.5, 7, 6.5], [2, 7, 2.5], 32);
P(31, [2.0, 7.2, 6.4], [2.0, 7.0, 2.5], 30);

export let distanciaFoco = 8;
export const X = (g: number) => g * 400;
export const posicionarCamera = (cam: THREE.PerspectiveCamera, t: number) => {
  const k = cenaEm(t);
  const a = PL[k];
  const dt = t - CENAS[k];
  const p = a.p, l = a.l;
  const f = Math.min(0.07, dt * 0.022); // aproximação lenta dentro do plano
  const ox = X(GRUPOS[k]);
  const dir = new THREE.Vector3(l[0] - p[0], l[1] - p[1], l[2] - p[2]).multiplyScalar(f);
  cam.position.set(ox + p[0] + dir.x, p[1] + dir.y, p[2] + dir.z);
  cam.lookAt(ox + l[0], l[1], l[2]);
  cam.fov = a.fov; cam.near = 0.05; cam.far = 400; cam.updateProjectionMatrix();
  distanciaFoco = Math.hypot(p[0] - l[0], p[1] - l[1], p[2] - l[2]);
};
export const CORTES = CENAS.slice(1);
