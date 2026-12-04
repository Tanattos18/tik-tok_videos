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
add(C[0] + 1.7, IMP, IMP_L, 40);
add(C[0] + 3.1, [-1.3, 2.9, 5.6], TELA_L, 40);
// 1: por dentro (spooler)
add(C[1], [0, 3.4, 9.5], [0, 0.8, 0], 40);
add(C[1] + 1.7, [2.6, 1.8, 4.8], [1.4, 0.8, 0], 40);
add(C[1] + 3.1, [-2.4, 1.4, 4.6], [-1.6, 0.6, 0], 40);
// 2: três passos
add(C[2], ROSTO, ROSTO_L, 38);
add(C[2] + 1.4, [0, 2.5, 10], [0, 2.4, -0.5], 40);
// 3: passo 1 (cancelar)
add(C[3], TELA, TELA_L, 38);
add(C[3] + 1.6, [0.4, 2.3, 7.2], [0.4, 2.1, 0.8], 38);
add(C[3] + 2.4, [-1.3, 2.9, 5.8], [-1.3, 2.55, -1.2], 36);
// 4: desligar e ligar a impressora
add(C[4], IMP, IMP_L, 40);
add(C[4] + 1.9, [0.4, 2.15, 6.6], ROSTO_L, 38);
add(C[4] + 2.7, [2.4, 2.0, 2.4], [1.9, 1.5, -1], 40);
// 5: passo 2 (services.msc)
add(C[5], [-0.6, 2.6, 5.8], [-0.6, 2.2, -0.8], 38);
add(C[5] + 1.6, TELA, TELA_L, 38);
add(C[5] + 3.4, [-1.3, 2.9, 5.8], [-1.3, 2.55, -1.2], 36);
add(C[5] + 4.7, [0.4, 2.15, 7.0], ROSTO_L, 38);
// 6: passo 3 (pasta PRINTERS)
add(C[6], TELA, TELA_L, 38);
add(C[6] + 2.0, [-1.3, 2.9, 5.8], [-1.3, 2.55, -1.2], 36);
add(C[6] + 3.7, [0.4, 2.15, 6.8], ROSTO_L, 38);
// 7: seguro
add(C[7], ROSTO, ROSTO_L, 38);
add(C[7] + 1.7, TELA, TELA_L, 38);
add(C[7] + 3.2, [0.4, 2.1, 6.6], ROSTO_L, 38);
// 8: iniciar
add(C[8], [-1.3, 2.9, 5.8], [-1.3, 2.55, -1.2], 36);
add(C[8] + 1.2, [0.4, 2.15, 7.0], ROSTO_L, 38);
// 9: pronto, a impressora imprime
add(C[9], IMP, IMP_L, 40);
add(C[9] + 1.0, [0.4, 2.1, 6.6], ROSTO_L, 38);
// 10: fecho
add(C[10], [0, 2.2, 8.8], [0, 2.0, 0], 38);
add(C[10] + 2.0, [0, 3.2, 12.5], [0, 3.4, 0], 40);
// 11: WhatsApp / loop (mesmo plano do começo)
add(C[11], [0.4, 2.15, 6.4], ROSTO_L, 38);
add(C[11] + 1.9, [1.2, 2.2, 5.0], [1.0, 1.9, -1], 40);
add(C[11] + 3.7, ROSTO, ROSTO_L, 38);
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
export const CORTES = PL.map((p) => p.t);
