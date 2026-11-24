import * as THREE from "three";
import { liso } from "../../../base/mat";
import { X } from "./mundo";
import { CENAS, cenaEm } from "./tempo";

// Câmera: planos curtos (1 a 3 s) dentro de cada cena, deslizando; corte seco na troca de cena (a tela faz o "chicote").
type V3 = [number, number, number];
type Plano = { t: number; p: V3 | ((t: number) => V3); l: V3 | ((t: number) => V3); fov?: number; corte?: boolean };
const PL: Plano[] = [];
const add = (t: number, p: Plano["p"], l: Plano["l"], fov = 38, corte = false) => PL.push({ t, p, l, fov, corte });
type P3 = [number, number, number];
// plano dentro da cena k, dt segundos depois do início (todo plano é um corte)
const c = (k: number, dt: number, p: P3, l: P3, fov = 38) => add(CENAS[k] + dt, p, l, fov, true);
const G = 1.5; // altura do centro do "por dentro"
const I = (x: number, y: number, z = 0): P3 => [x, y + G, z];
// 0: quarto de 1924
c(0, 0, [0.3, 3.2, 9], [0.3, 2.6, 0]); c(0, 1.5, [-3.2, 3.4, -1.0], [-3.2, 3.2, -5.5], 40); c(0, 2.9, [3.6, 2.7, 5.2], [2.6, 2.3, 1.2], 40);
// 1: fábrica
c(1, 0, [0, 3.5, 10], [0, 2.5, 0]); c(1, 1.5, [-0.2, 2.6, 5.5], [0, 2.4, 1.4], 40); c(1, 3.1, [0, 8.5, 7], [0, 10, -5.7], 40);
// 2: casa e fusível
c(2, 0, [-24, 4, 14], [-30, 3.5, 0], 40); c(2, 1.3, [-27, 2.5, 6], [-30, 2, 3], 40); c(2, 2.4, [3, 2.2, 8], [0, 1.9, 0]); c(2, 3.5, [-1.5, 1.3, 3.8], [0, 1.9, 0.5], 40);
// 3: o curto derrete o fio
c(3, 0, [0.5, 2.0, 5], [0, 1.9, 0.4], 40); c(3, 0.95, [-1.8, 2.4, 3.6], [0, 1.9, 0.5], 40); c(3, 2.0, [-24, 3.5, 14], [-30, 4, 0], 40); c(3, 3.0, [-33, 2, 7], [-30, 3, 3], 40); c(3, 4.0, [3, 2, 8], [0, 1.9, 0]);
// 4: lixo
c(4, 0, [0, 4, 9], [0, 1.5, 0]); c(4, 1.4, [-2.4, 1.0, 4.5], [-2.4, 0.6, 2]); c(4, 2.4, [4, 2.4, 6], [2.8, 2.2, 1.6], 40);
// 5: lousa e a ideia
c(5, 0, [0, 4, 10], [0, 3, 0]); c(5, 1.8, [-1.7, 3.0, 6], [-1.7, 2.6, 1.2], 40); c(5, 3.6, [0, 5, 7], [-1.7, 4.4, 1], 40); c(5, 4.4, [0, 3.6, 11], [0, 3, 0]);
// 6: patente
c(6, 0, [0, 5, 14], [0, 4.8, 0], 40); c(6, 1.6, [0.4, 5, 8], [0.6, 4.6, 0.2], 40); c(6, 2.6, [1.0, 3.6, 7.5], [1.4, 3.2, 0.3], 40); c(6, 3.6, [0, 5.5, 6], [0, 5.2, 0], 40);
// 7: quadro de luz
c(7, 0, [4, 3.8, 5], [0, 4, -5], 40); c(7, 1.0, [-0.9, 4.3, 1.5], [-0.9, 4.1, -5.2], 40);
// 8: sobrecarga na casa
c(8, 0, [0, 4, 12], [0, 2.5, 0]); c(8, 1.6, [-6, 4, 0], [-6.5, 4, -5], 40); c(8, 2.4, [5.5, 2.5, 2.5], [5.6, 1.8, -3.4], 40); c(8, 3.3, [2.6, 1.3, 3.5], [2.6, 0.4, 0.6], 40); c(8, 4.0, [0, 1.8, 3], [0, 1.4, -5.6], 40);
// 9: por dentro, a lâmina (liga em ~39,4; esquenta 40,3; entorta 45,6; desarma 47,4)
c(9, 0, [0, 3, 17], I(0, 0.3)); c(9, 2.4, I(2.5, -0.3, 6), I(1.3, 0.1)); c(9, 5.0, I(-2.2, 1, 7), I(-1, -0.9)); c(9, 6.2, I(3, 1.7, 5.5), I(1.1, 1.2)); c(9, 7.6, I(0, 1.9, 9), I(0, 1.6)); c(9, 8.7, I(-0.5, -0.7, 8), I(-0.6, -1.2)); c(9, 10.4, [0, 3, 17], I(0, 0.3));
// 10: curto na tomada
c(10, 0, [0, 3, 10], [0, 2, 0]); c(10, 1.5, [0, 2.8, 3.8], [0, 2.7, -2.2], 40); c(10, 2.4, [2, 3, 7], [0, 2.8, -2]); c(10, 3.2, [4, 2.6, 6.5], [2.8, 2.2, 2.2], 40);
// 11: por dentro, o ímã
c(11, 0, I(-3, 1.2, 7), I(-1.5, 1)); c(11, 1.6, [0, 3, 17], I(0, 0.3)); c(11, 2.8, I(1, 1.9, 7), I(0, 1.7)); c(11, 3.9, I(-1, -0.5, 9), I(-0.8, -1)); 
// 12: duas proteções
c(12, 0, I(2.6, -0.2, 6.5), I(1.3, 0.1)); c(12, 1.7, I(-3, 1.2, 7), I(-1.5, 1)); c(12, 3.2, [0, 3, 17], I(0, 0.3));
// 13: Brasil, as barras
c(13, 0, [0, 5, 20], [0, 4, 0]); c(13, 2.0, [6, 2, 8], [3, 4, 0], 40); c(13, 3.5, [0, 10, 12], [3, 8.5, 0], 40); c(13, 4.6, [-4, 3, 9], [-3, 3, 0], 40);
// 14: quase três por dia
c(14, 0, [0, 7, 22], [0, 5, 0]); c(14, 1.2, [-5, 5, 12], [-9, 5.5, -1], 40); c(14, 2.0, [9, 6, 15], [9, 5, -1], 40); c(14, 2.9, [0, 10, 12], [0, 9.5, 2.2], 40);
// 15: disjuntor trabalhando
c(15, 0, [1, 3.2, 9], [-1, 3.5, -3]); c(15, 0.4, [-3.4, 4.2, 0.4], [-3.4, 4.0, -5.2], 40); c(15, 2.4, [1, 3.4, 8], [-0.5, 3, -2]);
// 16: disjuntor maior
c(16, 0, [2, 3.5, 9], [1.5, 2.5, -4]); c(16, 1.2, [4.0, 2.8, 0.5], [4.0, 2.2, -5], 40); c(16, 2.4, [0, 2, 8], [1.5, 1.5, -4.2]); c(16, 3.2, [-2, 1.5, 3], [1.5, 1, -4.5], 40);
// 17: volta ao começo, agora com alavanca
c(17, 0, [-3.4, 4, 2.5], [-3.4, 4, -5], 40); c(17, 1.8, [-4.0, 4.0, -0.2], [-4.0, 3.8, -5.3], 40); c(17, 3.4, [0, 3.5, 12], [0, 3, 0]);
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
  cam.fov = Math.min(85, fov * 1.45); // retrato 9:16 é estreito: abre o campo de visão cam.near = 0.05; cam.far = 400; cam.updateProjectionMatrix();
  distanciaFoco = Math.hypot(p[0] - l[0], p[1] - l[1], p[2] - l[2]);
};
export const CORTES = PL.filter((p) => p.corte).map((p) => p.t);
