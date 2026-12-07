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

// 0 e 11: rosto do engenheiro em close; depois a estrada e o caminhão
const abertura = (k: number, completa: boolean) => {
  add(C[k], [3, 2.15, 16.6], [3, 2.1, 10], 38);
  if (completa) {
    add(C[k] + 1.5, [-6, 3.5, 30], [-14, 2.5, 0], 48);
    add(C[k] + 3.0, [4, 3.5, 16], [-10, 2.5, 0], 52);
    add(C[k] + 4.3, [-14, 1.6, 13], [-7.5, 3, 0], 45);
  } else {
    add(C[k] + 1.3, [-6, 3.5, 30], [-14, 2.5, 0], 48);
    add(C[k] + 2.6, [3, 2.15, 14.8], [3, 2.1, 10], 38);
  }
};
abertura(0, true);
// 1: fábricas (Inglaterra: asa; Alemanha: fuselagem; Espanha: cauda)
add(C[1], [-34, 10, 22], [-34, 1.5, 3], 42);
add(7.2, [0, 8, 24], [0, 2, 3], 42);
add(8.7, [34, 8, 24], [34, 3.5, 3], 42);
// 2: não cabe no avião de carga; o caminhão chega ao navio; o navio
add(C[2], [-26, 9, 40], [-26, 2.5, 13], 40);
add(12.0, [-12, 5, 20], [-14, 2.5, -2], 48);
add(13.15, [8, 10, 38], [8, 5, -9], 50);
// 3: o navio no mar, o porto de Pauillac, a bandeira
add(C[3], [-30, 10, 24], [-38, 4, -14], 46);
add(15.4, [28, 7, 32], [40, 4, 4], 46);
add(16.5, [44, 6, 26], [44, 6, 6], 40);
// 4: barcaça no rio, a ponte de Bordeaux, o vão baixo, a régua da maré
add(C[4], [-30, 6, 17], [-31, 2, 0], 46);
add(19.77, [-26, 9, 15], [0, 5, -2], 54);
add(21.4, [-6, 3.5, 14], [-3, 3, 0], 44);
add(22.7, [17, 3.8, 13], [2.9, 2.6, 5.5], 42);
// 5: Langon (cais), caminhão com a carga, 50 m, meio campo
add(C[5], [-14, 9, 34], [-12, 3, -6], 50);
add(25.4, [18, 5, 18], [7, 3, 2], 42);
add(26.95, [8, 6.5, 24], [8, 5, 2], 40);
add(28.4, [60.5, 22, 14], [60.9, 0, 0], 44);
// 6: viaduto baixo, a planta e o engenheiro
add(C[6], [-14, 4.5, 24], [-3, 3, 0], 46);
add(31.98, [38, 3.2, 24], [38, 2.8, 6], 42);
add(33.5, [40, 3.7, 22], [40, 3.7, 6], 38);
// 7: obras: poste caído, escavadeira, trecho novo para comboios
add(C[7], [4, 4, 22], [5, 2, 5], 42);
add(36.2, [-9, 5, 31], [-3, 2.2, 13], 42);
add(37.8, [-2, 3.8, 2], [-8, 2.4, -17], 48);
// 8: 240 km x Brasília–Goiânia
add(C[8], [0, 4.6, 26], [0, 4.6, 0], 38);
add(41.5, [0, 4.0, 22], [0, 4.0, 0], 38);
add(42.6, [-5.5, 2.4, 10], [-5.5, 2.3, 3], 38);
// 9: noite: comboio, polícia, a vila acordada
add(C[9], [-12, 4, 24], [-12, 2.6, 0], 42);
add(44.8, [14, 2.6, 12], [12, 1.5, 3.4], 42);
add(46.1, [4, 5.5, 20], [5, 2, -4], 42);
// 10: calendário, aviões chegando, a frota vista de cima
add(C[10], [-60, 4, 24], [-60, 3.8, 0], 38);
add(49.95, [-6, 4, 16], [-6, 0.5, 2], 44);
add(51.55, [0, 40, 38], [0, 0, 2], 44);
// 11: volta ao começo (mesmo quadro do 0)
abertura(11, false);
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
