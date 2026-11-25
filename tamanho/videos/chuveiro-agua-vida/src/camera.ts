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
// Planos sem a correção (cenas grandes: campos de caixas e piscinas)
const g = (k: number, p: V3, l: V3, fov = 44, dt = 0, corte = dt === 0) => add(C[k] + dt, p, l, fov, corte);
const CIDA: V3 = [0.6, 2.2, -2.6];
// 0-2 e 12,13,16: banheiro
g(0, [3.0, 3.2, 5.2], [0.6, 2.6, -2.6], 40); g(0, [1.4, 2.9, 0.4], [0.6, 2.7, -2.6], 38, 1.3);
g(1, [-1.8, 3.2, 4.6], [0.6, 2.9, -2.6], 40); g(1, [1.6, 2.7, 1.0], [0.6, 2.7, -2.6], 40, 1.5);
z(2, [3, 2.0, 7], [0, 1.0, 2], 38); z(2, [-1.5, 3.4, 8], [0, 0.6, 3.2], 38, 1.8);
// 3: a caixa d'água de mil litros
z(3, [4, 2.2, 6], [0.4, 1.3, 0], 38); z(3, [-1.8, 3.0, 5], [0.4, 2.4, 0], 40, 1.8);
// 4-8: campos de caixas
g(4, [0.8, 3.0, 11], [0.3, 1.6, -2], 42); g(4, [8, 22, 20], [0, 0, -4], 44, 1.8);
g(5, [0.8, 3.5, 12], [0.3, 1.6, -6], 42); g(5, [18, 60, 40], [0, 0, -14], 44, 1.8);
g(6, [0.8, 3.5, 12], [0.3, 1.6, -8], 42); g(6, [-30, 95, 60], [0, 0, -40], 44, 1.8);
z(7, [3, 2.0, 7], [0.4, 2.2, 0], 40);
g(8, [0.8, 3.8, 12], [0.3, 1.6, -10], 42); g(8, [30, 190, 110], [0, 0, -55], 44, 2.0);
// 9-11, 14, 15: piscinas (eixo longo da piscina em z; deck a 2,8)
g(9, [-12, 5.2, 50], [0, 3.6, 18], 42); g(9, [0, 100, 70], [0, 0, 4], 44, 2.0);
g(10, [0, 215, 95], [0, 0, 0], 44); g(10, [0, 190, 120], [0, 0, 8], 44, 2.5);
g(11, [-9, 5.4, 52], [-17, 3.6, 36], 40); g(11, [-12, 7, 45], [-17, 3.6, 34], 40, 1.2);
g(14, [50, 80, 75], [0, 0, 4], 44); g(14, [30, 55, 60], [0, 1, 4], 44, 1.5);
g(15, [0, 200, 100], [0, 0, 0], 44); g(15, [0, 170, 130], [0, 0, 6], 44, 2.2);
g(12, [2.6, 3.4, 4.6], [0.6, 3.4, -2.7], 40); g(12, [1.0, 3.6, 1.0], [0.6, 3.6, -2.7], 40, 1.7);
g(13, [3.4, 3.2, 5.2], [1.2, 2.7, -2.6], 40); g(13, [2.2, 3.0, 0.8], [1.2, 2.7, -2.6], 40, 2.0);
g(16, [-1.6, 3.2, 4.6], [0.6, 2.9, -2.6], 40); g(16, [1.0, 3.8, 1.0], [0.6, 3.6, -2.7], 40, 1.6);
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
  cam.fov = fov; cam.near = 0.05; cam.far = 900; cam.updateProjectionMatrix();
  distanciaFoco = Math.hypot(p[0] - l[0], p[1] - l[1], p[2] - l[2]);
};
export const CORTES = PL.filter((p) => p.corte).map((p) => p.t);
