import * as THREE from "three";
import { liso } from "../../../base/mat";
import { X } from "./mundo";
import { CENAS, cenaEm } from "./tempo";

// Câmera: planos de 1,5 a 2,5 s, cada um mostrando uma coisa; corte seco (a tela faz o "chicote"); só aproximação lenta dentro do plano.
type V3 = [number, number, number];
type Plano = { t: number; p: V3; l: V3; fov?: number; corte?: boolean };
const PL: Plano[] = [];
const add = (t: number, p: V3, l: V3, fov = 38, corte = true) => PL.push({ t, p, l, fov, corte });
const C = CENAS;
// 0 rua: rosto do boneco em close, depois o pneu
const rua = (t0: number, k: number) => { void k; add(t0, [0.4, 2.0, 5.2], [0.2, 1.9, 0], 34); add(t0 + 1.45, [3.6, 1.6, 5.6], [0, 1.4, 0], 38); };
rua(C[0], 0);
// 1 gosma
add(C[1], [3.2, 2.4, 6.2], [0, 1.0, 0], 38);
add(C[1] + 1.7, [1.2, 1.0, 3.4], [0, 0.7, 0], 40);
// 2 oficina: rosto do Goodyear, depois a bancada bagunçada
add(C[2], [0.6, 2.9, 4.6], [0, 2.7, 0], 34);
add(C[2] + 1.35, [-3.4, 2.6, 6.5], [0.5, 1.2, 0], 38);
// 3 cadeia
add(C[3], [0, 2.2, 7.5], [0, 2.0, 0], 38);
// 4 fogão
add(C[4], [-0.8, 2.4, 4.2], [-1.3, 2.15, 1.3], 34);
add(C[4] + 1.65, [3.5, 3.3, 6.0], [1.2, 2.3, 0], 38);
add(C[4] + 3.1, [2.2, 2.9, 3.4], [1.3, 1.9, 0], 40);
// 5 bola elástica
add(C[5], [0.2, 2.2, 6.6], [0, 1.4, 0], 38);
add(C[5] + 1.05, [-0.6, 2.6, 5.0], [-1.6, 2.2, 0], 34);
// 6 pneu inteiro girando
add(C[6], [3.5, 2.0, 7.5], [0, 1.4, 0], 38);
// 7 camadas (cada plano mostra uma camada; a face do corte olha para +z, no topo do pneu em y ~2,05)
add(C[7], [2.8, 2.4, 6.5], [0, 1.4, 0], 38);
add(C[7] + 1.0, [-0.5, 2.5, 2.7], [0, 2.05, 0], 40);
add(C[7] + 2.0, [0.4, 2.3, 2.5], [0, 2.1, 0], 40);
add(C[7] + 2.9, [0.1, 2.0, 2.3], [0, 2.05, 0], 40);
// 8 molde
add(C[8], [5.5, 3.0, 9.0], [0, 2.0, 0], 38);
add(C[8] + 1.6, [2.0, 2.8, 5.0], [0, 2.0, 0], 40);
// 9 teia
add(C[9], [0, 2.0, 6.5], [0, 2.0, 0], 40);
add(C[9] + 1.4, [0.8, 2.1, 4.0], [0, 2.0, 0], 40);
// 10 dívida
add(C[10], [0.5, 2.6, 5.0], [0, 2.4, 0], 34);
add(C[10] + 1.35, [-3.0, 3.0, 8.5], [1.5, 1.8, 0], 40);
// 11 estrada
add(C[11], [-3.0, 1.2, 6.0], [0, 0.7, 0], 40);
add(C[11] + 1.25, [5.0, 2.2, 8.0], [0, 0.8, 0], 38);
// 12 volta ao começo
rua(C[12], 12);
PL.sort((a, b) => a.t - b.t);

export let distanciaFoco = 8;
export const posicionarCamera = (cam: THREE.PerspectiveCamera, t: number) => {
  let i = 0;
  while (i + 1 < PL.length && PL[i + 1].t <= t) i++;
  const a = PL[i];
  const dt = t - a.t;
  const ox = X(cenaEm(t));
  const f = Math.min(0.07, dt * 0.022); // aproximação lenta dentro do plano
  const p = a.p.map((v, k) => v + (a.l[k] - v) * f) as V3;
  cam.position.set(ox + p[0], p[1], p[2]);
  cam.lookAt(ox + a.l[0], a.l[1], a.l[2]);
  cam.fov = a.fov ?? 38; cam.near = 0.05; cam.far = 400; cam.updateProjectionMatrix();
  distanciaFoco = Math.hypot(p[0] - a.l[0], p[1] - a.l[1], p[2] - a.l[2]);
};
export const CORTES = PL.filter((p) => p.t > 0.1).map((p) => p.t);
void liso;
