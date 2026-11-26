import * as THREE from "three";
import { soco } from "../../../base/ritmo";
import { X } from "./mundo";
import { CENAS, DURACAO, cenaEm } from "./tempo";

// Câmera: planos de ~1,3 s (corte seco + chicote na tela) e um soco de zoom no meio de cada plano (base/ritmo.ts).
type V3 = [number, number, number];
type Shot = [V3, V3, number?]; // posição, alvo, fov
const S = (px: number, py: number, pz: number, lx: number, ly: number, lz: number, fov = 38): Shot => [[px, py, pz], [lx, ly, lz], fov];

// Reaproveitados da rua (cena 0 e 13)
const A = S(0.4, 2.2, 9.2, -0.6, 2.1, 5, 36); // rosto do Carter
const B = S(2.0, 2.2, 7.6, 2.0, 2.1, 3.4, 36); // a mulher
const C = S(7, 3.2, 12, 0, 1.2, 3, 38); // rua inteira
const D = S(2.4, 0.9, 6.5, 0, 0.85, 3.5, 40); // manivela

const SHOTS: Shot[][] = [
  [A, B, D],
  [S(8, 3, 10, 0, 1.2, 3.5), S(-2.5, 1.0, 6.2, 0, 0.85, 3.6, 40), S(4, 2.3, 2.4, 1.4, 2.1, 4.7, 36), S(-3, 0.5, 7.5, 0, 1.0, 3.5, 40)],
  [S(-2.5, 1.0, 6.2, 0, 0.85, 3.6, 40), S(4.5, 2.4, 2.0, 1.4, 2.1, 4.7, 34), S(9, 3.5, 9, 2, 1.5, 5, 40), S(9, 2.3, 5.5, 4, 2, 6.2, 36)],
  [S(-1.4, 1.8, 4.2, -1.45, 1.1, 0.2, 38), S(-3.2, 1.2, 3, -1.4, 1.0, 0.2, 34), S(1.5, 2.6, 5.5, -1.4, 1.1, 0.2, 40), S(4, 3.5, 7, 0, 1, 0, 40)],
  [S(0.3, 2.2, 5.2, 0, 2.1, 1, 36), S(2.8, 4.0, 0, 2.8, 4.2, -4.7, 34), S(-0.8, 2.4, 3.2, -0.9, 2.1, 0.2, 36), S(4, 3, 7.5, 0, 1.8, -0.5, 40)],
  [S(0, 2.2, 5.2, -0.4, 2.1, 1, 36), S(-3.6, 4.4, 1, -3.6, 4.4, -4.7, 34), S(2.6, 2.6, 2.8, 1.1, 2.4, -0.5, 36), S(7, 3.2, 8, 1.5, 1.6, -1, 40)],
  [S(2, 2.4, 3.4, 0, 1.4, 0, 40), S(-1.5, 2.3, 5.6, -2.8, 2.1, 1.2, 36), S(5.5, 3.5, 7, 0, 1.5, 0, 40)],
  [S(6.5, 3.5, 8, 0.8, 1.5, 1.5, 38), S(1.6, 1.6, 6, 0.8, 1.4, 1.5, 38), S(2.2, 4.6, 4.6, 0.8, 3.2, 1.5, 36)],
  [S(0, 2.2, 9, 0, 1.8, 0, 38), S(-3, 1.6, 4.2, -0.5, 1.4, 0, 40)],
  [S(-2.2, 4.4, 5.8, -2.2, 4.2, 3.2, 36), S(1, 1.8, 5.2, 0, 1.6, 0, 42), S(2.8, 4.4, 4.2, 2.6, 4.0, 0, 36), S(7, 4, 9, 0, 2, 0, 40)],
  [S(-5.5, 2.0, 5.5, -9, 1.1, 1, 38), S(-1.5, 3.5, 11, -1.5, 3.5, -2, 44), S(-7, 4, 4, -5, 4, -2, 38), S(0, 3.2, 3.5, 0, 4.2, -0.2, 40), S(2.5, 1.6, 4, 1, 2.5, -0.2, 40), S(-6, 5.5, 12, -1, 3.5, -2, 44)],
  [S(2.5, 1.4, 9, 0, 1.1, 2, 40), S(5.6, 1.9, 3.4, 4.6, 1.6, 1.0, 36)],
  [S(0, 2.2, 7.4, -1, 2.1, 3.2, 36), S(-3, 2.4, 6.5, -4.5, 1.6, 2.2, 38), S(6, 3, 9.5, 0.5, 1.4, 1, 40)],
  [C, B, A],
];

type Plano = { t: number; p: V3; l: V3; fov: number };
const PL: Plano[] = [];
SHOTS.forEach((lista, k) => {
  const fim = k + 1 < CENAS.length ? CENAS[k + 1] : DURACAO;
  const d = (fim - CENAS[k]) / lista.length;
  lista.forEach(([p, l, fov], i) => PL.push({ t: CENAS[k] + i * d, p, l, fov: fov ?? 38 }));
});
export const CORTES = PL.map((p) => p.t);
// soco no meio de cada plano
export const SOCOS = PL.flatMap((p, i) => { const d = (i + 1 < PL.length ? PL[i + 1].t : DURACAO) - p.t; return [p.t + d * 0.38, p.t + d * 0.72]; });

export let distanciaFoco = 8;
export const posicionarCamera = (cam: THREE.PerspectiveCamera, t: number) => {
  let i = 0;
  while (i + 1 < PL.length && PL[i + 1].t <= t) i++;
  const a = PL[i];
  const dt = t - a.t;
  const dir = new THREE.Vector3(a.l[0] - a.p[0], a.l[1] - a.p[1], a.l[2] - a.p[2]).multiplyScalar(Math.min(0.08, dt * 0.03));
  const ox = X(cenaEm(t));
  cam.position.set(ox + a.p[0] + dir.x, a.p[1] + dir.y, a.p[2] + dir.z);
  cam.lookAt(ox + a.l[0], a.l[1], a.l[2]);
  cam.fov = a.fov / (1 + soco(t, CORTES, SOCOS, 0.3));
  cam.near = 0.05; cam.far = 400; cam.updateProjectionMatrix();
  distanciaFoco = Math.hypot(a.p[0] - a.l[0], a.p[1] - a.l[1], a.p[2] - a.l[2]);
};
