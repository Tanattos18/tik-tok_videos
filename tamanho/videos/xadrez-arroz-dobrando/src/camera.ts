import * as THREE from "three";
import { CENAS as C, X } from "./tempo";

// Câmera: planos curtos (1,3 a 3 s), um por corte; cada plano mostra UMA coisa nova. Nada de zoom brusco.
// g = estação: 0 trono, 1 mesa/tabuleiro, 2 armazém (saco), 3 estrada (caminhão), 4 porto (navio), 5 fazenda (monte + silos),
// 6 gráfico (barras), 7 lavoura (600 anos), 8 mapa do Brasil.
type V3 = [number, number, number];
type Plano = { t: number; g: number; p: V3; l: V3; fov: number };
const PL: Plano[] = [];
const add = (t: number, g: number, p: V3, l: V3, fov = 38) => PL.push({ t, g, p, l, fov });
// 0 rei riu
add(C[0], 0, [0.6, 2.9, 5.2], [0, 2.7, 0], 34);
add(C[0] + 1.45, 0, [-7, 3.2, 9], [0.5, 2.0, -2], 40);
// 1 inventor queria só arroz
add(C[1], 1, [-2, 3.0, -2.2], [-1.5, 1.7, -8.5], 34);
add(C[1] + 1.2, 1, [7, 2.6, 5.5], [4.2, 1.0, 1.2], 38);
// 2 um grão na 1ª casa (macro, casa 1 em x=-3.5, z=-3.5)
add(C[2], 1, [-3.1, 0.34, -2.75], [-3.5, 0.08, -3.5], 34);
// 3 dois na segunda, quatro na terceira
add(C[3], 1, [-2.1, 0.55, -2.5], [-2.5, 0.05, -3.5], 36);
add(C[3] + 1.2, 1, [-0.9, 0.7, -2.4], [-1.5, 0.05, -3.5], 36);
// 4 sempre dobrando (reveal 4..64 com zoom-out de escala)
add(C[4], 1, [0, 9.5, 9.5], [0, 0, 0], 40);
add(C[4] + 1.0, 1, [35, 14, 70], [0, 4.5, 0], 46);
// 5 casa 20 (treze quilos)
add(C[5], 2, [3.4, 1.9, 6.2], [0, 1.3, 0], 36);
add(C[5] + 1.0, 2, [0.9, 1.6, 3.2], [0, 1.5, 0.8], 36);
// 6 casa 30 caminhão
add(C[6], 3, [14, 3.2, 17], [0, 2.4, 0], 40);
add(C[6] + 1.7, 3, [-9, 4.5, 7], [-1.5, 2.8, 0], 40);
// 7 casa 40 navio
add(C[7], 4, [-110, 38, 190], [0, 6, 0], 40);
add(C[7] + 1.7, 4, [55, 22, 60], [0, 10, 0], 44);
// 8 casa 50 monte de 200 m ao lado de silos
add(C[8], 5, [300, 60, 950], [0, 95, 0], 56);
add(C[8] + 1.5, 5, [-250, 40, 600], [-30, 70, 100], 50);
// 9 Brasil colhe: barras
add(C[9], 6, [0, 7, 34], [0, 6.3, 0], 38);
add(C[9] + 1.15, 6, [-14, 5, 24], [0, 6, 0], 40);
// 10 casa 64
add(C[10], 1, [10, 3, 52], [0, 4.2, 0], 50);
add(C[10] + 1.4, 1, [-30, 14, 28], [0, 4.5, 0], 46);
// 11 tabuleiro todo
add(C[11], 1, [34, 24, 40], [0, 3.5, 0], 48);
add(C[11] + 1.0, 1, [-34, 2.5, 26], [0, 4.2, 0], 46);
add(C[11] + 2.2, 1, [0, 70, 8], [0, 0, 0], 44);
// 12 600 anos
add(C[12], 7, [10, 3.2, 14], [0, 1.6, 0], 40);
add(C[12] + 1.4, 7, [-3.5, 3.4, 12], [-4.4, 3.2, -1], 36);
// 13 cobrir o Brasil
add(C[13], 8, [2.7, 88, 8], [2.7, 0, 0], 40);
add(C[13] + 1.8, 8, [100.4, 0.8, 6.4], [100.5, 0.55, 3.2], 30);
add(C[13] + 0.9, 8, [2.7, 50, 30], [2.7, 0, 0], 42);
// 14 só na imaginação
add(C[14], 0, [-1.4, 2.8, 5.0], [0, 2.7, 0], 34);
add(C[14] + 0.9, 0, [2.6, 1.2, 6.0], [0, 2.2, 0], 38);
add(C[14] + 1.7, 0, [9, 3.4, 10], [-1, 2.2, -3], 40);
// 15 rei devia pagar
add(C[15], 0, [1.2, 2.8, 5.2], [0, 2.7, 0], 34);
add(C[15] + 1.1, 0, [-1.6, 2.6, 4.2], [0.3, 2.5, 0], 36);
// 16 comenta ARROZ
add(C[16], 1, [-3.2, 2.8, -1.5], [-1.5, 1.6, -8.5], 34);
add(C[16] + 1.2, 1, [3.6, 2.6, -1.0], [-1.5, 1.7, -8.5], 36);
// 17 loop: um grão
add(C[17], 1, [-3.1, 0.34, -2.75], [-3.5, 0.08, -3.5], 34);
add(C[17] + 1.3, 1, [-4.4, 1.1, -1.6], [-3.5, 0.1, -3.5], 40);
PL.sort((a, b) => a.t - b.t);

const idx = (t: number) => { let i = 0; while (i + 1 < PL.length && PL[i + 1].t <= t) i++; return i; };
export const grupoEm = (t: number) => PL[idx(t)].g;
export let distanciaFoco = 8;
export const posicionarCamera = (cam: THREE.PerspectiveCamera, t: number) => {
  const a = PL[idx(t)];
  const dt = t - a.t;
  const ox = X(a.g);
  const dir = new THREE.Vector3(a.l[0] - a.p[0], a.l[1] - a.p[1], a.l[2] - a.p[2]).multiplyScalar(Math.min(0.07, dt * 0.022));
  cam.position.set(ox + a.p[0] + dir.x, a.p[1] + dir.y, a.p[2] + dir.z);
  cam.lookAt(ox + a.l[0], a.l[1], a.l[2]);
  const d = Math.hypot(a.p[0] - a.l[0], a.p[1] - a.l[1], a.p[2] - a.l[2]);
  cam.fov = a.fov; cam.near = Math.max(0.004, Math.min(0.05, d * 0.04)); cam.far = 20000; cam.updateProjectionMatrix();
  distanciaFoco = Math.max(0.25, d);
};
export const CORTES = PL.map((p) => p.t);
