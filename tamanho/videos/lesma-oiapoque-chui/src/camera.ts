import * as THREE from "three";
import { liso } from "../../../../akylla/base/mat";
import { X } from "./mundo";
import { CENAS, cenaEm } from "./tempo";

type V3 = [number, number, number];
type Plano = { t: number; p: V3; l: V3; fov: number; corte: boolean };
const PL: Plano[] = [];
// add(cena, posição, alvo, fov, atraso): atraso 0 = corte seco (chicote); atraso > 0 = movimento suave a partir do plano anterior
const add = (k: number, p: V3, l: V3, fov = 40, dt = 0) => PL.push({ t: CENAS[k] + dt, p, l, fov, corte: dt === 0 });
add(0, [2.5, 2.2, 6.5], [0, 1.4, 0]); add(0, [1.0, 1.8, 4.2], [0, 1.4, 0], 38, 1.5);
add(1, [-1, 1.2, 6.5], [0, 0.6, 0]); add(1, [0.4, 0.8, 3.8], [0.2, 0.5, 0], 38, 1.6);
[2, 3, 8, 9, 10].forEach((k) => add(k, [0, 3, 10], [0, 1, 0]));
add(4, [3, 1.4, 7], [0, 0.5, 0]); add(4, [-3, 1.2, 6], [0, 0.6, 0], 40, 1.5);
add(5, [2, 1.8, 6.5], [0, 1.2, 0]); add(5, [4, 1.4, 4.5], [0, 1.2, 0], 40, 1.5);
add(6, [1.5, 1.2, 5.5], [0, 0.5, 0]); add(6, [0, 0.7, 3.6], [0.3, 0.4, 0], 38, 2.0);
add(7, [2.5, 2, 7.5], [0, 1, 0]); add(7, [-2, 1.5, 5.5], [0, 0.9, 0], 40, 1.3);
add(11, [0, 2, 8.5], [0.8, 1.2, 0]); add(11, [1.5, 1.8, 6], [1, 1.5, 0], 38, 1.8);
add(12, [1, 1.5, 5.5], [0, 0.5, 0]); add(12, [0, 0.9, 3.6], [0, 0.5, 0], 38, 1.2);
add(13, [3, 2.5, 7.5], [0, 1, 0]); add(13, [1, 1.5, 4.8], [0, 0.8, 0], 40, 1.5);
add(14, [-1, 1.2, 6.5], [0, 0.6, 0]); add(14, [0, 0.8, 3.8], [0.3, 0.5, 0], 38, 1.5);
add(15, [0, 2.2, 8], [0, 0.6, 0]);
add(16, [1.5, 2.2, 6.5], [0, 1.5, 0]); add(16, [0.6, 2.0, 4.6], [0, 1.5, 0], 38, 1.8);
PL.sort((a, b) => a.t - b.t);

export let distanciaFoco = 8;
export const posicionarCamera = (cam: THREE.PerspectiveCamera, t: number) => {
  let i = 0;
  while (i + 1 < PL.length && PL[i + 1].t <= t) i++;
  const a = PL[i];
  let p = a.p, l = a.l, fov = a.fov;
  if (i > 0 && !a.corte) {
    const m = liso(t, a.t, a.t + 0.9), b = PL[i - 1];
    p = p.map((v, k) => b.p[k] + (v - b.p[k]) * m) as V3; l = l.map((v, k) => b.l[k] + (v - b.l[k]) * m) as V3; fov = b.fov + (fov - b.fov) * m;
  }
  const dt = t - a.t, ox = X(cenaEm(t));
  const dir = new THREE.Vector3(l[0] - p[0], l[1] - p[1], l[2] - p[2]).multiplyScalar(Math.min(0.08, dt * 0.025));
  cam.position.set(ox + p[0] + dir.x, p[1] + dir.y, p[2] + dir.z);
  cam.lookAt(ox + l[0], l[1], l[2]);
  cam.fov = fov + 6; cam.near = 0.05; cam.far = 400; cam.updateProjectionMatrix();
  distanciaFoco = Math.hypot(p[0] - l[0], p[1] - l[1], p[2] - l[2]);
};
export const CORTES = PL.filter((p) => p.corte).map((p) => p.t);
