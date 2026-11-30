import * as THREE from "three";
import { CENAS as C, X } from "./tempo";

// Câmera: planos curtos (1,4 a 2,5 s), um por corte; cada plano mostra UMA coisa nova. Nada de zoom brusco.
// g = estação: 0 galáxia-Brasil (mapa), 1 campo de futebol, 2 micro (régua e vírus), 3 palma da mão, 4 Teo diante do espaço.
type V3 = [number, number, number];
type Plano = { t: number; g: number; p: V3; l: V3; fov: number };
const PL: Plano[] = [];
const add = (t: number, g: number, p: V3, l: V3, fov = 38) => PL.push({ t, g, p, l, fov });
const TOPO: V3 = [6, 205, 2];
const TOPO_L: V3 = [6, 0, 0];
// 0 imagine a Via Láctea do tamanho do Brasil (rosto de Teo em close, depois o mapa-galáxia)
add(C[0], 4, [0.5, 2.2, 3.6], [0, 2.1, 0], 34);
add(C[0] + 1.5, 0, TOPO, TOPO_L, 40);
// 1 de João Pessoa até o Acre
add(C[1], 0, [38, 14, -4], [44.4, 3, -13.6], 36);
add(C[1] + 1.4, 0, [-27, 14, -4], [-33, 3, -13.4], 36);
add(C[1] + 2.8, 0, [6, 150, 60], [6, 0, -8], 42);
// 2 cada ano-luz vira 43 metros
add(C[2], 1, [-14, 4, -3], [60, 3, 0], 40);
add(C[2] + 1.4, 1, [20, 3, 14], [0, 2.2, 0], 36);
// 3 cadê o Sistema Solar
add(C[3], 4, [-0.9, 2.3, 3.9], [0, 2.1, 0], 36);
add(C[3] + 1.3, 0, [-50, 60, 70], [8, 0, -5], 42);
// 4 na metade do caminho entre o centro e a borda
add(C[4], 0, [10, 16, 45], [11, 0, 13], 40);
add(C[4] + 1.5, 0, [11, 28, 16], [11, 0, 13], 40);
// 5 a estrela mais próxima fica a 180 metros
add(C[5], 1, [-18, 5, -6], [251, 8, 0], 34);
add(C[5] + 1.7, 1, [236, 4, 12], [251, 4, 0], 38);
// 6 quase dois campos de futebol
add(C[6], 1, [-60, 40, 110], [130, 0, -5], 46);
add(C[6] + 1.3, 1, [120, 8, 60], [150, 3, 0], 50);
// 7 e o Sol, seis milésimos de milímetro
add(C[7], 2, [0.8, 0.95, 1.2], [0.5, 0.32, -0.1], 30);
add(C[7] + 1.5, 2, [-0.6, 0.8, 1.6], [0.3, 0.32, -0.1], 30);
// 8 invisível a olho nu
add(C[8], 4, [1.4, 1.4, 3.6], [0, 2.2, 0], 36);
// 9 a Terra, do tamanho de um vírus
add(C[9], 2, [30.5, 1.8, 4.6], [30, 1.4, 0], 36);
add(C[9] + 1.3, 2, [27.5, 2.6, 3.5], [30, 1.4, 0], 36);
// 10 o Sistema Solar inteiro, até Netuno, mede 4 cm
add(C[10], 3, [0, 15, 3], [0, 0, -0.5], 36);
add(C[10] + 1.5, 3, [3, 4.8, 6], [0, 0, -1], 36);
add(C[10] + 3.0, 3, [0, 5, 5.4], [0, 0, 2.7], 34);
// 11 cabe na palma da sua mão
add(C[11], 3, [-7, 13, 12], [0, -0.5, -1.5], 40);
// 12 num país de 4 mil quilômetros
add(C[12], 0, [11, 10, 28], [11, 2, 13], 40);
add(C[12] + 1.2, 0, TOPO, TOPO_L, 40);
// 13 e olha que a Via Láctea pode ser ainda maior
add(C[13], 0, [8, 240, 60], [8, 0, -3], 44);
add(C[13] + 1.4, 4, [0.5, 2.2, 3.6], [0, 2.1, 0], 34);
// 14 tudo o que você já viu cabe nesse pontinho
add(C[14], 0, [11, 7, 19], [11, 1, 13], 36);
add(C[14] + 1.3, 3, [0.25, 0.9, 0.7], [0, 0.05, -0.5], 36);
// 15 comenta GALÁXIA
add(C[15], 4, [1.4, 1.4, 3.6], [0, 2.2, 0], 36);
add(C[15] + 1.2, 4, [-0.9, 2.3, 3.9], [0, 2.1, 0], 36);
// 16 e tudo isso cabe no Brasil (loop: termina no rosto do começo)
add(C[16], 0, TOPO, TOPO_L, 40);
add(C[16] + 1.3, 4, [0.5, 2.2, 3.6], [0, 2.1, 0], 34);
PL.sort((a, b) => a.t - b.t);

const idx = (t: number) => { let i = 0; while (i + 1 < PL.length && PL[i + 1].t <= t) i++; return i; };
export const grupoEm = (t: number) => PL[idx(t)].g;
export let distanciaFoco = 8;
export const posicionarCamera = (cam: THREE.PerspectiveCamera, t: number) => {
  const a = PL[idx(t)];
  const dt = t - a.t;
  const d = Math.hypot(a.p[0] - a.l[0], a.p[1] - a.l[1], a.p[2] - a.l[2]);
  const dir = new THREE.Vector3(a.l[0] - a.p[0], a.l[1] - a.p[1], a.l[2] - a.p[2]).multiplyScalar(Math.min(0.07, dt * 0.022));
  const ox = X(a.g);
  cam.position.set(ox + a.p[0] + dir.x, a.p[1] + dir.y, a.p[2] + dir.z);
  cam.lookAt(ox + a.l[0], a.l[1], a.l[2]);
  cam.fov = a.fov; cam.near = Math.max(0.004, Math.min(0.05, d * 0.04)); cam.far = 20000; cam.updateProjectionMatrix();
  distanciaFoco = Math.max(0.25, d);
};
export const CORTES = PL.map((p) => p.t);
