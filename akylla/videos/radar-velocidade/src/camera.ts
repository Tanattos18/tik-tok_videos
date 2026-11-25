import * as THREE from "three";
import { liso } from "../../../base/mat";
import { X } from "./mundo";
import { CENAS, cenaEm } from "./tempo";

// Câmera: planos curtos (1 a 3 s) dentro de cada cena, deslizando; corte seco na troca de cena (a tela faz o "chicote").
type V3 = [number, number, number];
type Plano = { t: number; p: V3 | ((t: number) => V3); l: V3 | ((t: number) => V3); fov?: number; corte?: boolean };
const PL: Plano[] = [];
const add = (t: number, p: Plano["p"], l: Plano["l"], fov = 38, corte = false) => PL.push({ t, p, l, fov, corte });
const C = CENAS;
// 0 pista (carro passa de x=-30 a 30 em 3,2 s)
add(C[0], [-2, 1.6, 9], [4, 0.9, 0], 38, true);
add(C[0] + 1.4, (t) => [-30 + liso(t, C[0], C[0] + 3.2) * 60 - 6, 1.2, 7], (t) => [-30 + liso(t, C[0], C[0] + 3.2) * 60, 0.9, 0.5], 40, true);
// 1 Gatsonides ao lado do carro
add(C[1], [3, 1.8, 10.5], [-3, 1.2, 4.2], 38, true);
add(C[1] + 2.4, [2.2, 1.4, 8], [5, 1.0, 2.2], 38, true);
// 2 curva
add(C[2], [0, 7, 14], [0, 0.5, 0], 40, true);
add(C[2] + 2.0, (t) => [-30 + liso(t, C[2], C[2] + 5) * 60 - 8, 2.2, 8], (t) => [-30 + liso(t, C[2], C[2] + 5) * 60, 0.9, 0.5], 38, true);
add(C[2] + 4.0, [-2, 1.8, 6], [-3, 1.5, 4.2], 36, true);
// 3 dois pontos
add(C[3], [-12, 4.5, 11], [0, 1.6, 0], 40, true);
add(C[3] + 2.2, [0, 1.2, 9], [0, 1.4, 0], 38, true);
// 4 policial
add(C[4], [-1, 1.8, 3.5], [3, 1.6, -4.5], 38, true);
add(C[4] + 1.8, [8, 1.6, 6], [0, 1.0, 0], 40, true);
// 5 empresa 1958
add(C[5], [0, 4.2, 12], [0, 4.2, -5], 38, true);
add(C[5] + 2.0, [0, 3.2, 4.5], [0.8, 3.6, -5], 40, true);
// 6 pesadelo: rodovia
add(C[6], [-9, 2.4, 11], [2, 1.2, 0], 40, true);
add(C[6] + 1.6, [4, 4, 7.5], [4.4, 5.1, -4.5], 40, true);
// 7 abrir o asfalto: mergulha até o chão
add(C[7], [8, 3.2, 8], [1, 0.5, 1.8], 40, true);
add(C[7] + 1.2, (t) => [4 - (t - C[7] - 1.2) * 1.5, 1.0 - (t - C[7] - 1.2) * 0.4, 5], [1, 0, 1.8], 44);
// 8 laços por dentro
add(C[8], [-3, 5.5, 7], [-3, 0, 0], 38, true);
add(C[8] + 2.4, [0, 1.8, 6.5], [0, 0.2, 0], 40, true);
// 9 carro passa por cima, campo muda
add(C[9], [-6.5, 1.8, 5.5], [-3, 0.1, 0], 38, true);
add(C[9] + 2.6, [-1, 2.8, 7.5], [-2.5, 0.1, 0], 38);
// 10 dois instantes
add(C[10], [0, 9, 7], [0, 0, 0], 42, true);
add(C[10] + 2.2, [0, 2.2, 9], [0, 0.4, 0], 40, true);
// 11 conta
add(C[11], [0, 1.2, 8], [0, 0.4, 0], 36, true);
add(C[11] + 1.8, [6, 3, 8], [0, 0.4, 0], 38, true);
// 12 câmera dispara
add(C[12], [9, 3.2, 8], [2, 1.6, 1.8], 40, true);
add(C[12] + 2.2, [7, 4.4, 4], [5.4, 5.2, -4.4], 40, true);
// 13 Inmetro: placa 100
add(C[13], [-1, 2.6, 7], [-6, 3.2, -3.5], 36, true);
add(C[13] + 2.2, [5, 1.8, 9], [0, 0.6, 1.8], 40, true);
// 14 não perdoa
add(C[14], [-9, 2.2, 10], [2, 1.2, 0], 40, true);
add(C[14] + 1.8, [0.5, 2.0, 4], [-4, 1.4, -2.6], 36, true);
// 15 não adivinha
add(C[15], [-1, 1.8, 3.5], [-4, 1.5, -2.6], 38, true);
add(C[15] + 2.2, [8, 3, 9], [1, 1, 1.8], 40, true);
// 16 volta ao começo
add(C[16], [-2, 1.6, 9], [4, 0.9, 0], 38, true);
add(C[16] + 1.3, (t) => [-30 + liso(t, C[16], C[16] + 3.2) * 60 - 6, 1.2, 7], (t) => [-30 + liso(t, C[16], C[16] + 3.2) * 60, 0.9, 0.5], 40, true);
PL.sort((a, b) => a.t - b.t);

const V = (v: Plano["p"], t: number): V3 => (typeof v === "function" ? v(t) : v);
export let distanciaFoco = 8;
export const posicionarCamera = (cam: THREE.PerspectiveCamera, t: number) => {
  let i = 0;
  while (i + 1 < PL.length && PL[i + 1].t <= t) i++;
  const a = PL[i];
  let p = V(a.p, t), l = V(a.l, t), fov = a.fov ?? 38;
  // desliza do plano anterior quando não é corte; e sempre um leve avanço dentro do plano
  if (i > 0 && !a.corte) {
    const m = liso(t, a.t, a.t + 0.9);
    const b = PL[i - 1], pb = V(b.p, t), lb = V(b.l, t);
    p = p.map((v, k) => pb[k] + (v - pb[k]) * m) as V3; l = l.map((v, k) => lb[k] + (v - lb[k]) * m) as V3; fov = (b.fov ?? 38) + (fov - (b.fov ?? 38)) * m;
  }
  const dt = t - a.t;
  const ox = X(cenaEm(t));
  const dir = new THREE.Vector3(l[0] - p[0], l[1] - p[1], l[2] - p[2]).multiplyScalar(Math.min(0.08, dt * 0.025));
  cam.position.set(ox + p[0] + dir.x, p[1] + dir.y, p[2] + dir.z);
  cam.lookAt(ox + l[0], l[1], l[2]);
  cam.fov = fov; cam.near = 0.05; cam.far = 400; cam.updateProjectionMatrix();
  distanciaFoco = Math.hypot(p[0] - l[0], p[1] - l[1], p[2] - l[2]);
};
export const CORTES = PL.filter((p) => p.corte).map((p) => p.t);
