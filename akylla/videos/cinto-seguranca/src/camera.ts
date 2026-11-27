import * as THREE from "three";
import { X } from "./mundo";
import { CENAS, DURACAO, cenaEm } from "./tempo";

// Câmera: planos de pelo menos 1,5 s, cada um mostrando uma coisa só; dentro do plano a câmera só se aproxima devagar.
type V3 = [number, number, number];
type Shot = [V3, V3, number?];
const S = (px: number, py: number, pz: number, lx: number, ly: number, lz: number, fov = 38): Shot => [[px, py, pz], [lx, ly, lz], fov];

const A = S(0.3, 2.0, 5.6, 0, 1.9, 0, 36); // rosto do Bohlin com o cinto (1º quadro e último: loop)
const SHOTS: Shot[][] = [
  [A, S(-1.4, 1.5, 6.5, 0.2, 1.4, 0, 38)],
  [S(0, 2.8, 12, 0, 2.2, 0, 44), S(-2.2, 2.2, 6.6, -1.4, 2.0, 2.0, 36), S(0.6, 3.2, 7, 0.6, 3.1, -1, 40)],
  [S(0.6, 2.1, 6.2, 0, 1.7, 0, 36), S(-1.6, 1.7, 4.2, 0, 1.6, 0.4, 36)],
  [S(5.5, 2.2, 5.5, 0, 1.4, 0, 40), S(0, 2.4, 8, 0, 1.4, 0.4, 40)],
  [S(0, 2.1, 5.8, 0, 1.7, 0, 36), S(-3.2, 2.1, 4.6, 0, 1.7, 0, 38)],
  [S(0, 4, 15, 0, 2.6, -4, 46), S(5, 2.2, 9, 0, 1.6, 0, 40)],
  [S(0, 6.5, 15, 0, 2, 0, 46), S(0, 1.9, 6.5, 0, 1.9, 0, 40), S(0, 9, 17, 0, 3, 0, 46)],
  [S(0.4, 2.2, 13, 0.4, 1.7, 0, 44)],
  [S(0.4, 2.2, 12.5, 0.4, 1.7, 0, 44), S(-1.5, 2.6, 8.5, 0, 2.0, 0, 40)],
  [S(0.4, 2.2, 12.5, 0.4, 1.7, 0, 44), S(-2.3, 1.6, 8, -1.2, 1.4, 0, 40)],
  [S(0.8, 2.0, 11, 0.8, 1.2, 0, 44), S(0.8, 1.3, 7.5, 0.8, 0.9, 0, 40)],
  [S(0.8, 2.4, 11, 0.8, 1.6, 0, 44), S(1.2, 2.0, 7.5, 1.2, 1.7, 0, 40)],
  [S(0.2, 2.4, 6.2, 0, 1.5, 0, 38), S(0.8, 2.2, 5.2, 0.3, 1.6, 0, 36)],
  [S(-1.2, 2.6, 7.5, 0, 1.9, 0, 40), S(0.3, 2.0, 5.6, 0, 1.9, 0, 36)],
];

type Plano = { t: number; p: V3; l: V3; fov: number };
const PL: Plano[] = [];
const MINIMO = 1.4;
SHOTS.forEach((todos, k) => {
  const fim = k + 1 < CENAS.length ? CENAS[k + 1] : DURACAO;
  const n = Math.max(1, Math.min(todos.length, Math.floor((fim - CENAS[k]) / MINIMO)));
  const lista = n === todos.length ? todos : Array.from({ length: n }, (_, i) => todos[n === 1 ? 0 : Math.round((i * (todos.length - 1)) / (n - 1))]);
  const d = (fim - CENAS[k]) / lista.length;
  lista.forEach(([p, l, fov], i) => PL.push({ t: CENAS[k] + i * d, p, l, fov: fov ?? 38 }));
});
export const CORTES = PL.map((p) => p.t);

export let distanciaFoco = 8;
export const posicionarCamera = (cam: THREE.PerspectiveCamera, t: number) => {
  let i = 0;
  while (i + 1 < PL.length && PL[i + 1].t <= t) i++;
  const a = PL[i];
  const dur = (i + 1 < PL.length ? PL[i + 1].t : DURACAO) - a.t;
  const u = Math.min(1, (t - a.t) / dur);
  const suave = u * u * (3 - 2 * u);
  const dir = new THREE.Vector3(a.l[0] - a.p[0], a.l[1] - a.p[1], a.l[2] - a.p[2]).multiplyScalar(0.07 * suave);
  const ox = X(cenaEm(t));
  cam.position.set(ox + a.p[0] + dir.x, a.p[1] + dir.y, a.p[2] + dir.z);
  cam.lookAt(ox + a.l[0], a.l[1], a.l[2]);
  cam.fov = a.fov;
  cam.near = 0.05; cam.far = 400; cam.updateProjectionMatrix();
  distanciaFoco = Math.hypot(a.p[0] - a.l[0], a.p[1] - a.l[1], a.p[2] - a.l[2]);
};
