import * as THREE from "three";
import { liso } from "../../../../akylla/base/mat";
import { X } from "./mundo";
import { CENAS, cenaEm } from "./tempo";

// Câmera: planos curtos por cena (coordenadas relativas à cena); corte seco na troca (a tela faz o "chicote").
type V3 = [number, number, number];
type Plano = { t: number; p: V3 | ((t: number) => V3); l: V3 | ((t: number) => V3); fov?: number; corte?: boolean };
const PL: Plano[] = [];
const add = (t: number, p: Plano["p"], l: Plano["l"], fov = 38, corte = false) => PL.push({ t, p, l, fov, corte });
const C = CENAS;
// Vídeo vertical: o campo horizontal é estreito, então afasta a câmera do alvo (1,9× no plano aberto, 1,35× no fechado)
const z = (k: number, p: V3, l: V3, fov = 38, dt = 0) => { const f = dt > 0 ? 1.35 : 1.9; add(C[k] + dt, p.map((v, i) => l[i] + (v - l[i]) * f) as V3, l, fov + 6, true); };
z(0, [4.5, 1.8, 8], [0.0, 1.3, 0.5], 36); z(0, [-0.2, 1.6, 4.2], [-1.0, 1.7, 1.4], 40, 2.4);
z(1, [3.5, 1.9, 7], [0.5, 1.7, 0], 38); z(1, [0.5, 2.0, 4.8], [-1.2, 1.9, 1], 40, 2.7);
z(2, [-2.5, 2.0, 6.5], [0.5, 1.8, 0], 40); z(2, [-1.4, 1.9, 3.8], [-2, 1.9, 1], 42, 2.4);
z(3, [3, 2.0, 7.5], [0, 2.4, 0.5], 42);
z(4, [3.0, 2.0, 5.2], [-0.8, 2.2, 0.5], 40); z(4, [0.5, 1.7, 4.8], [-1.4, 1.8, 1.2], 40, 3.4);
add(C[5], (t) => [3 + (t - C[5]) * 0.3, 2.2, 11], [0.8, 1.8, 1.4], 40, true);
z(6, [4, 2.4, 9], [0, 2.4, -1], 40); z(6, [1.5, 1.8, 5.8], [0, 2.2, 0.8], 42, 1.6);
z(7, [3, 2.2, 6.5], [-0.2, 2.2, -1.5], 40); z(7, [0.9, 2.0, 8.5], [-0.6, 1.8, 2.4], 40, 2.2);
z(8, [-3.5, 3.5, 8.5], [2.8, 5.0, 0], 42); z(8, [2.5, 3.0, 6.0], [0.2, 3.8, 1.4], 42, 2.4);
z(9, [3.5, 2.1, 6.5], [1.0, 1.8, 0.5], 40); z(9, [0.4, 2.0, 4.8], [-1.6, 1.9, 1.8], 42, 2.0);
z(10, [4.5, 2.3, 8.5], [0.2, 1.8, -0.5], 38); z(10, [-0.5, 1.8, 5.0], [-1.0, 1.9, 1.6], 40, 3.3);
z(11, [3.0, 2.2, 6.5], [0.2, 2.4, 0], 40); z(11, [3, 3.4, 5.2], [1.6, 3.4, -1], 42, 3.2);
PL.sort((a, b) => a.t - b.t);

const V = (v: Plano["p"], t: number): V3 => (typeof v === "function" ? v(t) : v);
export let distanciaFoco = 8;
export const posicionarCamera = (cam: THREE.PerspectiveCamera, t: number) => {
  let i = 0;
  while (i + 1 < PL.length && PL[i + 1].t <= t) i++;
  const a = PL[i];
  let p = V(a.p, t), l = V(a.l, t), fov = a.fov ?? 38;
  if (i > 0 && !a.corte) {
    const m = liso(t, a.t, a.t + 0.9);
    const b = PL[i - 1], pb = V(b.p, t), lb = V(b.l, t);
    p = p.map((v, k) => pb[k] + (v - pb[k]) * m) as V3; l = l.map((v, k) => lb[k] + (v - lb[k]) * m) as V3; fov = (b.fov ?? 38) + (fov - (b.fov ?? 38)) * m;
  }
  const dt = t - a.t, ox = X(cenaEm(t));
  const dir = new THREE.Vector3(l[0] - p[0], l[1] - p[1], l[2] - p[2]).multiplyScalar(Math.min(0.08, dt * 0.025));
  cam.position.set(ox + p[0] + dir.x, p[1] + dir.y, p[2] + dir.z);
  cam.lookAt(ox + l[0], l[1], l[2]);
  cam.fov = fov; cam.near = 0.05; cam.far = 600; cam.updateProjectionMatrix();
  distanciaFoco = Math.hypot(p[0] - l[0], p[1] - l[1], p[2] - l[2]);
};
export const CORTES = PL.filter((p) => p.corte).map((p) => p.t);
