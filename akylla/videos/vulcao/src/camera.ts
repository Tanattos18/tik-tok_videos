import * as THREE from "three";
import { liso } from "../../../base/mat";
import { X } from "./mundo";
import { CENAS, cenaEm } from "./tempo";

// Câmera: planos de 1,3 a 2,5 s, cada um mostrando uma coisa nova; corte seco entre eles (a tela faz o "chicote" leve).
// Dentro do plano só uma aproximação lenta. Largura visível ≈ 0,394 · distância (fov 38 em 9:16).
type V3 = [number, number, number];
type Plano = { t: number; p: V3 | ((t: number) => V3); l: V3 | ((t: number) => V3); fov?: number; corte?: boolean };
const PL: Plano[] = [];
const C = CENAS;
const add = (t: number, p: Plano["p"], l: Plano["l"], fov = 38, corte = true) => PL.push({ t, p, l, fov, corte });

// 0 e 14: rosto do Harry em close; depois a cena aberta e o vulcão
const abertura = (k: number, completa: boolean) => {
  add(C[k], [3, 2.15, 16.6], [3, 2.1, 10], 38);
  if (completa) {
    add(C[k] + 1.5, [2, 2.4, 20], [0, 9, -30], 50);
    add(C[k] + 2.8, [-6, 5, 10], [0, 17, -60], 48);
  }
};
abertura(0, true);
// 1: pousada no lago
add(C[1], [1, 2.0, 15.5], [3.6, 1.7, 9.5], 40);
add(C[1] + 1.8, [8, 3.5, 24], [-2, 3, 5], 46);
add(C[1] + 2.9, [26, 2.5, 28], [0, 12, -50], 52);
// 2: o vulcão acorda (calendário 1980, vulcão, calendário 123 anos)
add(C[2], [0, 4.2, 22.5], [0, 2.2, 6], 38);
add(C[2] + 1.7, [-8, 3, 22], [0, 16, -60], 55);
add(C[2] + 2.6, [0, 4.2, 22.5], [0, 2.2, 6], 38);
// 3: evacuação
add(C[3], [-8, 2.8, 14], [2, 1.5, 0], 42);
// 4: cama no porão, depois o rosto teimoso
add(C[4], [-2, 3, 13], [-2, 1.8, 1.5], 40);
add(C[4] + 1.1, [2.4, 2.1, 9.8], [2.4, 2.0, 3], 38);
// 5: corte do vulcão: magma subindo
add(C[5], [0, 4, 42], [0, 4, 0], 38);
add(C[5] + 1.4, [0, 5, 22], [0, 5, 0], 38);
add(C[5] + 2.6, [10, 9, 20], [10, 9, 0], 38);
// 6: o calombo
add(C[6], [0, 9, 12], [0, 17, -55], 52);
add(C[6] + 1.7, [32, 14, -40], [0, 13, -47], 45);
add(C[6] + 2.9, [14, 12, -22], [0, 13, -47], 45);
// 7: magma com gás, refrigerante sacudido
add(C[7], [2.2, 1.5, 8.3], [2.2, 1.5, 0], 38);
add(C[7] + 1.2, [0.5, 2.2, 16], [0, 1.8, 0], 38);
add(C[7] + 1.7, [-1.2, 1.9, 11], [-1.2, 1.9, 0], 38);
add(C[7] + 2.65, [-1.8, 3.5, 10], [-1.8, 3.8, 0], 38);
// 8: corte: pressão
add(C[8], [0, 4, 42], [0, 4, 0], 38);
add(C[8] + 1.3, [-14.5, 5.5, 17], [-14.5, 3.5, 0.6], 38);
add(C[8] + 2.6, [10, 9, 20], [10, 9, 0], 38);
// 9: 8:32, o calombo rachando, o bloco se solta
add(C[9], [0, 3.2, 29], [0, 1.2, 12.5], 38);
add(C[9] + 1.7, [0, 13, -10], [0, 14, -48], 38);
add(C[9] + 2.65, [34, 12, -30], [0, 12, -45], 50);
add(C[9] + 3.7, [0, 20, -5], [0, 10, -45], 55);
// 10: o deslizamento
add(C[10], [45, 22, -20], [0, 6, -20], 50);
add(C[10] + 1.7, [0, 5, 48], [0, 4, 0], 48);
// 11: a explosão lateral
add(C[11], [40, 12, -35], [0, 14, -52], 50);
add(C[11] + 1.5, [0, 6, 30], [0, 12, -30], 55);
add(C[11] + 3.0, [0, 45, 40], [0, 0, -10], 55);
// 12: a perda de 400 m e o Pão de Açúcar
add(C[12], [0, 30, 30], [0, 28, -60], 38);
add(C[12] + 0.9, [24, 1.5, 6], [0, 25, -60], 50);
add(C[12] + 1.7, [0, 70, -30], [0, 25, -60], 40);
add(C[12] + 2.6, [8, 33, -26], [0, 30, -59], 40);
add(C[12] + 3.4, [18, 31, -35], [0, 29, -60], 40);
// 13: depois
add(C[13], [0, 5, 34], [0, 2, 0], 50);
add(C[13] + 1.0, [-12, 3, 26], [4, 1, 12], 48);
add(C[13] + 2.0, [2, 1.6, 18.5], [2, 0.3, 14], 38);
// 14: volta ao começo (mesmo quadro do 0)
add(C[14], [3, 2.1, 14.8], [3, 2.1, 10], 38);
add(C[14] + 1.9, [3, 2.15, 16.6], [3, 2.1, 10], 38);
PL.sort((a, b) => a.t - b.t);

const V = (v: Plano["p"], t: number): V3 => (typeof v === "function" ? v(t) : v);
export let distanciaFoco = 8;
export const posicionarCamera = (cam: THREE.PerspectiveCamera, t: number) => {
  let i = 0;
  while (i + 1 < PL.length && PL[i + 1].t <= t) i++;
  const a = PL[i];
  const p = V(a.p, t), l = V(a.l, t), fov = a.fov ?? 38;
  const dt = t - a.t;
  const m = liso(dt, 0, 1.0);
  const dir = new THREE.Vector3(l[0] - p[0], l[1] - p[1], l[2] - p[2]).multiplyScalar(Math.min(0.08, dt * 0.03) * m);
  const ox = X(cenaEm(t));
  cam.position.set(ox + p[0] + dir.x, p[1] + dir.y, p[2] + dir.z);
  cam.lookAt(ox + l[0], l[1], l[2]);
  cam.fov = fov; cam.near = 0.05; cam.far = 400; cam.updateProjectionMatrix();
  distanciaFoco = Math.hypot(p[0] - l[0], p[1] - l[1], p[2] - l[2]);
};
export const CORTES = PL.map((p) => p.t).filter((t) => t > 0.1);
