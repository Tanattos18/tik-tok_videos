import * as THREE from "three";
import { liso } from "../../../base/mat";
import { X } from "./mundo";
import { CENAS, cenaEm } from "./tempo";

// Câmera: planos de 1,5 a 2,5 s, cada um mostrando uma coisa; corte seco (a tela faz o "chicote"); só aproximação lenta dentro do plano.
type V3 = [number, number, number];
type Plano = { t: number; p: V3; l: V3; fov?: number; corte?: boolean };
const PL: Plano[] = [];
const add = (t: number, p: V3, l: V3, fov = 38, corte = true) => PL.push({ t, p, l, fov, corte });
const C = CENAS;
// 0 e 12 convés: rosto do investigador em close com a caixa laranja
add(C[0], [0.4, 2.0, 5.2], [0.2, 1.9, 0], 34);
// 1 fundo do mar: a caixa esquecida
add(C[1], [3.5, 2.2, 7.0], [0, 0.6, 0], 40);
add(C[1] + 1.3, [1.2, 1.2, 3.0], [0, 0.6, 0], 40);
// 2 avião cruza o céu, depois o radar perde o ponto
add(C[2], [-4, 3.5, 26], [-4, 3.2, 0], 38);
add(C[2] + 1.7, [40.8, 3.0, 15], [40.8, 2.5, 0], 44);
// 3 navio escutando; operador de fone
add(C[3], [0, 3.0, 28], [0, 2.0, 0], 38);
add(C[3] + 1.6, [40.3, 2.1, 4.5], [40, 2.05, 0.6], 30);
// 4 o aviso falhou
add(C[4], [-2.2, 2.3, 6.0], [-3, 2.1, 2.2], 32);
add(C[4] + 1.25, [0, 2.8, 9], [0, 2.6, 0.6], 40);
// 5 o robô desce e acha
add(C[5], [0, 3.0, 16], [-3, 3.2, 2], 40);
add(C[5] + 1.5, [-4.5, 2.5, 9], [-3, 1.8, 3], 38);
add(C[5] + 2.8, [2.5, 1.2, 4.5], [0, 0.5, 0], 36);
// 6 caixa inteira
add(C[6], [3.5, 2.2, 8], [0, 1.4, 0], 38);
add(C[6] + 1.3, [1.0, 1.8, 3.4], [-0.4, 1.3, 0], 38);
// 7 camadas (tampas saem; vista de cima mostra as 4 camadas)
add(C[7], [3, 3.5, 9], [0, 1.2, 0], 38);
add(C[7] + 1.3, [0.2, 6.0, 3.5], [0, 1.0, 0], 40);
add(C[7] + 2.3, [1.8, 2.6, 3.4], [1.2, 1.0, 0.3], 36);
// 8 impacto
add(C[8], [0, 2.5, 30], [0, 1.0, 0], 38);
add(C[8] + 1.0, [2, 1.4, 7], [4.2, 0.9, 0.4], 36);
// 9 fogo
add(C[9], [4, 2.4, 9], [0, 1.6, 0], 40);
add(C[9] + 1.1, [-1.5, 1.4, 4.5], [0, 0.9, 0], 38);
// 10 sinal e bateria
add(C[10], [0, 2.4, 10], [0, 1.5, 0], 40);
add(C[10] + 1.5, [7.5, 2.5, 12], [7.5, 2.3, 0], 36);
// 11 destroços: a laranja se destaca
add(C[11], [1, 3.2, 12], [0, 1.0, 0], 40);
add(C[11] + 1.5, [1.8, 1.3, 4.0], [0, 0.6, 0], 36);
add(C[11] + 2.6, [-0.5, 3.0, 13.5], [-2.0, 1.4, 2.0], 40);
// 12 volta ao começo
add(C[12], [0.4, 2.0, 5.2], [0.2, 1.9, 0], 34);
add(C[12] + 1.8, [-1.8, 1.7, 7.0], [0.2, 1.4, 0.9], 36);
PL.sort((a, b) => a.t - b.t);

export let distanciaFoco = 8;
export const posicionarCamera = (cam: THREE.PerspectiveCamera, t: number) => {
  let i = 0;
  while (i + 1 < PL.length && PL[i + 1].t <= t) i++;
  const a = PL[i];
  const dt = t - a.t;
  const ox = X(cenaEm(t));
  const f = Math.min(0.07, dt * 0.022); // aproximação lenta dentro do plano
  const p = a.p.map((v, k) => v + (a.l[k] - v) * f) as V3;
  cam.position.set(ox + p[0], p[1], p[2]);
  cam.lookAt(ox + a.l[0], a.l[1], a.l[2]);
  cam.fov = a.fov ?? 38; cam.near = 0.05; cam.far = 400; cam.updateProjectionMatrix();
  distanciaFoco = Math.hypot(p[0] - a.l[0], p[1] - a.l[1], p[2] - a.l[2]);
};
export const CORTES = PL.filter((p) => p.t > 0.1).map((p) => p.t);
void liso;
