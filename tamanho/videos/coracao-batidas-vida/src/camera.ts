import * as THREE from "three";
import { X } from "./mundo";
import { CENAS, cenaEm } from "./tempo";

// Câmera: planos curtos (1,2 a 2,5 s), um assunto por plano; corte seco na troca (a tela faz o "chicote" leve). Posições no sistema de cada grupo.
type V3 = [number, number, number];
type Plano = { t: number; p: V3; l: V3; fov: number };
const PL: Plano[] = [];
const add = (t: number, p: V3, l: V3, fov = 38) => PL.push({ t, p, l, fov });
const C = CENAS;
const ROSTO: [V3, V3] = [[0.2, 2.15, 3.3], [0, 2.05, 0]];
const CORACAO: [V3, V3] = [[2.7, 1.8, 8.6], [2.7, 1.7, 0.4]];
// 0 gancho: rosto e coração
add(C[0], ...ROSTO, 36); add(1.3, ...CORACAO, 38);
// 1 Dona Lúcia no parque
add(C[1], [4, 1.9, 9.5], [1, 1.1, 0], 38); add(C[1] + 1.35, [-0.6, 2.0, 3.6], [0, 2.0, 0], 36);
// 2 berço, coração antes de nascer
add(C[2], [0.5, 2.6, 4.2], [-0.3, 0.9, 0.2], 38); add(C[2] + 1.45, [-0.3, 3.0, 2.8], [-0.3, 2.9, 0.3], 40); add(C[2] + 2.25, [-0.8, 2.5, 0.9], [-0.8, 0.95, -0.6], 38);
// 3 linha da vida
add(C[3], [0.8, 1.5, 5.5], [0, 1.0, 0], 38); add(C[3] + 1.2, [30.6, 2.1, 5.2], [30, 1.9, 0], 38);
// 4 dormindo, correndo, com medo
add(C[4], [1.2, 3.8, 2.4], [0, 0.9, -0.6], 40); add(11.95, [14, 1.6, 5], [14, 1.3, -2], 40); add(12.85, [28, 1.8, 5.2], [28, 1.9, 0], 36);
// 5 cem mil batidas
add(C[5], ...CORACAO, 38); add(C[5] + 1.4, [0.8, 2.4, 9], [1.5, 1.8, 0.4], 40);
// 6 Maracanã
add(C[6], [0, 5, 16], [0, 6, -24], 45); add(C[6] + 1.5, [0, 24, 36], [0, 2, -8], 42);
// 7 um ano
add(C[7], [0, 1.4, 6], [-0.5, 1.5, -1], 38); add(C[7] + 1.25, [0.6, 0.9, 2.8], [0, 0.8, 0], 38);
// 8 a 12: Dona Lúcia em cada idade (rosto em close), dois planos cada
add(C[8], [6, 1.3, 4.4], [6, 0.95, 0], 38); add(C[8] + 1.6, [7.3, 1.0, 3.2], [6, 0.9, 0], 36);
add(C[9], [12, 1.7, 5], [12, 1.5, 0], 38); add(C[9] + 1.5, [10.8, 1.8, 3.6], [12, 1.8, 0], 36);
add(C[10], [18, 2.0, 4.6], [18, 1.9, 0], 38); add(C[10] + 1.3, [19.2, 2.1, 3.3], [18, 2.05, 0], 36);
add(C[11], [24, 2.0, 4.6], [24, 1.9, 0], 38); add(C[11] + 1.4, [22.8, 2.1, 3.3], [24, 2.05, 0], 36);
add(C[12], [30, 2.0, 4.6], [30, 1.9, 0], 38); add(C[12] + 1.5, [28.8, 2.1, 3.2], [30, 2.0, 0], 36);
// 13 catorze voltas no Brasil
add(C[13], [0, 5, 16], [0, 6, -24], 45); add(C[13] + 1.7, [-30, 16, 10], [0, 3, -5], 42); add(C[13] + 3.0, [0, 70, 40], [0, 0, 0], 42);
// 14 sem pedir nada
add(C[14], [1.8, 1.9, 5], [0.4, 1.7, 0], 38); add(C[14] + 1.2, [0.6, 2.1, 3.2], [0, 1.9, 0], 36);
// 15 comenta BATEU
add(C[15], [0.4, 2.0, 4.2], [0.3, 1.9, 0], 38); add(C[15] + 1.4, ...CORACAO, 38);
// 16 loop: termina no mesmo plano do 1º quadro
add(C[16], ...CORACAO, 38); add(47.1, ...ROSTO, 36);
PL.sort((a, b) => a.t - b.t);

export let distanciaFoco = 8;
export const posicionarCamera = (cam: THREE.PerspectiveCamera, t: number) => {
  let i = 0;
  while (i + 1 < PL.length && PL[i + 1].t <= t) i++;
  const a = PL[i];
  const dt = t - a.t;
  const dir = new THREE.Vector3(a.l[0] - a.p[0], a.l[1] - a.p[1], a.l[2] - a.p[2]).multiplyScalar(Math.min(0.06, dt * 0.02));
  const ox = X(cenaEm(t));
  cam.position.set(ox + a.p[0] + dir.x, a.p[1] + dir.y, a.p[2] + dir.z);
  cam.lookAt(ox + a.l[0], a.l[1], a.l[2]);
  cam.fov = a.fov; cam.near = 0.05; cam.far = 6000; cam.updateProjectionMatrix();
  distanciaFoco = Math.max(2, Math.hypot(a.p[0] - a.l[0], a.p[1] - a.l[1], a.p[2] - a.l[2]));
};
export const CORTES = PL.map((p) => p.t);
