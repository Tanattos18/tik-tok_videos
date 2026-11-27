import * as THREE from "three";
import { X } from "./mundo";
import { CENAS, DURACAO, cenaEm } from "./tempo";

// Câmera: planos de pelo menos 1,6 s para dar tempo de entender, cada um mostrando uma coisa só; dentro do plano a câmera
// só se aproxima devagar (sem zoom brusco: o usuário reprovou em 26/11/2026).
type V3 = [number, number, number];
type Shot = [V3, V3, number?]; // posição, alvo, fov
const S = (px: number, py: number, pz: number, lx: number, ly: number, lz: number, fov = 38): Shot => [[px, py, pz], [lx, ly, lz], fov];

const A = S(0.2, 2.2, 6.8, -0.5, 2.1, 2.6, 36); // rosto do Nakamura (1º quadro e último: loop)
const BANCO = S(2.7, 2.1, 5.6, 2.7, 1.9, 0.8, 38); // bônus e lâmpada na bancada

const SHOTS: Shot[][] = [
  [A, BANCO],
  [S(0.5, 3.2, 12.5, 0.5, 3.0, -1, 50), S(-0.8, 2.3, 7.4, -1.2, 2.1, 3.4, 36), S(0.5, 4.3, 6.6, 0.5, 4.3, -0.9, 44)],
  [S(0, 2.4, 8.8, 0, 2.0, 0.3, 40), S(1.2, 2.3, 4.4, 1.2, 2.1, 0.3, 36)],
  [S(0, 2.9, 8.0, 0, 2.9, 0, 40)],
  [S(-0.9, 2.3, 6.8, -1.6, 2.2, 2.5, 36), S(2.4, 2.2, 6.6, 1.8, 2.1, 2.5, 36)],
  [S(0, 3.1, 4.2, 0, 3.2, -1.5, 40), S(0.2, 2.1, 7.2, 0.15, 2.0, 2.8, 38)],
  [S(0, 2.6, 10.5, 0, 2.4, -1.2, 44), S(0.5, 2.0, 6.6, 0.1, 1.8, 2.8, 36)],
  [S(-8, 1.9, 5.0, -8, 1.5, 0.2, 38), S(0, 2.6, 8.6, 0, 2.6, 0, 44), S(8.2, 1.9, 6.0, 8, 1.8, 2.4, 36)],
  [S(0, 2.1, 6.8, 0, 1.9, 0, 38)],
  [S(0, 2.5, 8.5, 0, 2.4, 0, 38), S(10, 2.2, 6.5, 10, 0.5, 0, 40)],
  [S(0, 2.5, 10.5, 0, 2.5, 0, 40), S(0, 2.4, 6.2, 0, 2.4, 0, 38), S(0, 1.6, 5.2, 0, 1.6, 0, 38)],
  [S(0, 1.4, 5.6, 0, 0.7, 0, 36), S(0, 2.0, 6.8, 0, 0.9, 0, 38), S(0, 2.4, 9.5, 0, 1.0, 0, 40)],
  [S(0, 2.6, 8.2, 0, 2.4, 0, 38), S(0, 2.7, 3.6, 0, 2.7, 0, 36), S(0, 4.6, 9, 0, 4.6, 0, 40)],
  [S(-1.1, 2.0, 4.6, -1.1, 1.6, 0.2, 38), S(0, 2.0, 8.5, 0, 1.7, 0.2, 40)],
  [S(0, 2.6, 10, 0, 2.4, 0, 40)],
  [BANCO, A],
];

type Plano = { t: number; p: V3; l: V3; fov: number };
const PL: Plano[] = [];
const MINIMO = 1.45; // segundos por plano
SHOTS.forEach((todos, k) => {
  const fim = k + 1 < CENAS.length ? CENAS[k + 1] : DURACAO;
  const n = Math.max(1, Math.min(todos.length, Math.floor((fim - CENAS[k]) / MINIMO)));
  // se a cena é curta para todos os planos, fica com n deles espalhados (o 1º e o último sempre)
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
  const suave = u * u * (3 - 2 * u); // aproximação lenta e contínua (até 7% da distância), nunca um salto
  const dir = new THREE.Vector3(a.l[0] - a.p[0], a.l[1] - a.p[1], a.l[2] - a.p[2]).multiplyScalar(0.07 * suave);
  const ox = X(cenaEm(t));
  cam.position.set(ox + a.p[0] + dir.x, a.p[1] + dir.y, a.p[2] + dir.z);
  cam.lookAt(ox + a.l[0], a.l[1], a.l[2]);
  cam.fov = a.fov;
  cam.near = 0.05; cam.far = 400; cam.updateProjectionMatrix();
  distanciaFoco = Math.hypot(a.p[0] - a.l[0], a.p[1] - a.l[1], a.p[2] - a.l[2]);
};
