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
add(3.0, [-1.3, 2.9, 5.6], TELA_L, 40);
// 1: por dentro (dez programas, processador e memória)
add(C[1], [-1, 2.8, 15], [-1, 1.2, 0.6], 40);
add(8.0, [-3.5, 1.6, 7.5], [-3.5, 0.9, 0.6], 40);
add(10.78, [1.2, 2.4, 9], [1.0, 0.9, 0.6], 40);
add(13.93, [3.6, 2.4, 10], [3.6, 1.8, 0.6], 40);
add(16.1, [0, 3.2, 17], [0, 1.4, 0.6], 40);
// 2: três passos
add(C[2], ROSTO, ROSTO_L, 38);
// 3: passo 1
add(C[3], [0.4, 2.15, 6.6], ROSTO_L, 38);
add(23.2, TELA, TELA_L, 36);
// 4: aba
add(C[4], TELA, TELA_L, 36);
add(28.76, [-1.3, 2.8, 5.0], [-1.3, 2.5, -1.2], 36);
// 5: impacto alto
add(C[5], TELA, TELA_L, 36);
add(34.0, [0.4, 2.15, 6.8], ROSTO_L, 38);
// 6: desativar
add(C[6], TELA, TELA_L, 36);
add(38.2, [0.4, 2.15, 6.4], ROSTO_L, 38);
// 7: não apaga / na dúvida
add(C[7], TELA, TELA_L, 36);
add(43.0, [0.4, 2.15, 6.8], ROSTO_L, 38);
// 8: reiniciar
add(C[8], TELA, TELA_L, 36);
// 9: pronto
add(C[9], TELA, TELA_L, 36);
add(53.14, [0.4, 2.1, 6.6], ROSTO_L, 38);
// 10: fecho
add(C[10], [0, 2.4, 8.8], [0.4, 2.1, 0.8], 38);
add(58.0, [0.4, 2.15, 7.0], ROSTO_L, 38);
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
export const CORTES = [C[1], C[2], C[10]];
