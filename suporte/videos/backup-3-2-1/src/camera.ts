import * as THREE from "three";
import { liso } from "../../../../akylla/base/mat";
import { X } from "./mundo";
import { CENAS, cenaEm } from "./tempo";

// Câmera: planos curtos (1,5 a 2,5 s), cada um mostra uma coisa; corte seco na troca (sem zoom brusco).
// Escritório: dono em (0.4, 0, 0.8); monitor em (-1.3, 2.3, -1.2); impressora em (1.9, 1.6, -1).
type V3 = [number, number, number];
type Plano = { t: number; p: V3 | ((t: number) => V3); l: V3 | ((t: number) => V3); fov?: number; corte?: boolean };
const PL: Plano[] = [];
const add = (t: number, p: Plano["p"], l: Plano["l"], fov = 38, corte = true) => PL.push({ t, p, l, fov, corte });
const C = CENAS;
// Posições de referência
const ROSTO: V3 = [0.4, 2.15, 7.4], ROSTO_L: V3 = [0.4, 2.1, 0.8];
const TELA: V3 = [-1.3, 2.9, 6.0], TELA_L: V3 = [-1.3, 2.55, -1.2];
const IMP: V3 = [2.0, 2.0, 3.8], IMP_L: V3 = [2.0, 1.7, -1];
// 0: problema
add(C[0], ROSTO, ROSTO_L, 38);
add(2.9, [-1.3, 2.9, 5.6], TELA_L, 40);
// 1: por dentro (o HD gira, para, e os arquivos somem)
add(C[1], [0, 2.8, 20], [0, 1.8, 0.6], 40);
add(8.0, [0.8, 2.4, 11.5], [0.8, 0.9, 0.6], 40);
add(10.52, [-1.5, 3.2, 19], [-0.8, 2.0, 0.6], 40);
add(13.9, [0.6, 3.0, 17], [0.8, 1.6, 0.6], 40);
add(16.4, [3.2, 1.1, 8.5], [0.6, 1.3, 0.6], 34);
// 2: regra 3-2-1
add(C[2], ROSTO, ROSTO_L, 38);
add(21.0, [0, 3.4, 11.5], [0, 3.8, -2.6], 38);
// 3: passo 1 (3 cópias)
add(C[3], [0.4, 2.15, 6.6], ROSTO_L, 38);
add(26.8, TELA, TELA_L, 36);
// 4: se uma falhar
add(C[4], TELA, TELA_L, 36);
// 5: passo 2
add(C[5], [0.4, 2.15, 6.8], ROSTO_L, 38);
// 6: HD externo + nuvem
add(C[6], [3.6, 2.5, 4.2], [0.8, 1.5, -0.5], 38);
add(39.9, [2.4, 3.6, 7.5], [2.8, 4.0, -2.6], 38);
add(42.0, TELA, TELA_L, 36);
// 7: passo 3
add(C[7], [0.4, 2.15, 6.6], ROSTO_L, 38);
// 8: nuvem ou casa
add(C[8], TELA, TELA_L, 36);
// 9: incêndio, enchente, roubo
add(C[9], TELA, TELA_L, 36);
add(52.9, [0.4, 2.15, 6.8], ROSTO_L, 38);
// 10: teste
add(C[10], TELA, TELA_L, 36);
add(58.0, [-1.3, 2.8, 5.0], [-1.3, 2.5, -1.2], 36);
// 11: resumo
add(C[11], [0, 3.4, 11.5], [0, 3.8, -2.6], 38);
add(63.0, [0.4, 2.1, 6.6], ROSTO_L, 38);
// 12: fecho
add(C[12], [0, 2.4, 8.8], [0.4, 2.1, 0.8], 38);
add(68.2, [0.4, 2.15, 7.0], ROSTO_L, 38);
PL.sort((a, b) => a.t - b.t);

const V = (v: Plano["p"], t: number): V3 => (typeof v === "function" ? v(t) : v);
export let distanciaFoco = 8;
export const posicionarCamera = (cam: THREE.PerspectiveCamera, t: number) => {
  let i = 0;
  while (i + 1 < PL.length && PL[i + 1].t <= t) i++;
  const a = PL[i];
  const p = V(a.p, t), l = V(a.l, t);
  const dt = t - a.t;
  // só um avanço lento dentro do plano (nada de zoom brusco)
  const dir = new THREE.Vector3(l[0] - p[0], l[1] - p[1], l[2] - p[2]).multiplyScalar(Math.min(0.06, dt * 0.02));
  const ox = X(cenaEm(t));
  cam.position.set(ox + p[0] + dir.x, p[1] + dir.y, p[2] + dir.z);
  cam.lookAt(ox + l[0], l[1], l[2]);
  cam.fov = a.fov ?? 38; cam.near = 0.05; cam.far = 400; cam.updateProjectionMatrix();
  distanciaFoco = Math.hypot(p[0] - l[0], p[1] - l[1], p[2] - l[2]);
  void liso;
};
// Chicote (borrão) só na troca de bloco: problema → por dentro → solução → fecho
export const CORTES = [C[1], C[2], C[12]];
