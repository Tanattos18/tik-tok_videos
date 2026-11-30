import * as THREE from "three";
import { liso } from "../../../base/mat";
import { X } from "./mundo";
import { CENAS, cenaEm } from "./tempo";

// Câmera: planos de 1,5 a 2,5 s dentro de cada cena; corte seco na troca (a tela faz o "chicote" leve). Sem zoom brusco.
type V3 = [number, number, number];
type Plano = { t: number; p: V3; l: V3; fov: number; corte: boolean };
const PL: Plano[] = [];
const add = (t: number, p: V3, l: V3, fov = 38) => PL.push({ t, p, l, fov, corte: PL.length === 0 || cenaEm(t) !== cenaEm(PL[PL.length - 1].t) });
const c = (k: number, dt = 0) => CENAS[k] + dt;

// 0: bar de 1901. 1º quadro: rosto do cliente fazendo careta, em close
add(c(0), [0.9, 2.0, 3.7], [0.9, 1.9, 0.4], 36);
add(c(0, 2.0), [-2, 2.6, 4.5], [-2.5, 2.4, -2.5], 38);
// 1: caldeira a vapor, manômetro em 1,5 bar
add(c(1), [0.5, 3.4, 10], [0, 2.8, 0], 38);
add(c(1, 1.7), [1.6, 2.9, 6.2], [1.6, 2.8, 0.6], 36);
// 2: café queimado
add(c(2), [-1.8, 2.6, 2.9], [-1.8, 2.2, -1.5], 38);
add(c(2, 1.1), [1.3, 2.0, 4.0], [1.3, 1.95, 0.8], 36);
// 3: Gaggia no bar de Milão
add(c(3), [0, 3.2, 10], [0, 3.8, 0], 40);
add(c(3, 2.2), [0, 2.0, 3.8], [0, 1.95, 0.5], 36);
// 4: a mola e a ideia
add(c(4), [0.8, 2.9, 4.2], [0.8, 2.5, 0.3], 36);
add(c(4, 1.5), [-0.2, 2.6, 6.5], [-0.6, 2.5, 0.8], 38);
// 5: a alavanca
add(c(5), [3, 3.0, 8.5], [0.2, 2.4, -0.6], 38);
add(c(5, 1.5), [3.2, 4.2, 4.8], [1.6, 4.2, -1.4], 38);
add(c(5, 2.4), [2.0, 2.6, 1.6], [1.4, 2.1, -0.7], 36);
// 6: a crema
add(c(6), [-0.4, 3.1, 3.8], [-0.4, 2.8, -1.3], 36);
add(c(6, 1.7), [2.4, 2.0, 4.2], [2.4, 1.95, 1], 36);
// 7: nove bar
add(c(7), [-1.0, 3.6, 5.0], [-1.0, 3.4, -2.2], 38);
add(c(7, 1.6), [2.8, 2.2, 4.8], [2.8, 2.5, 0.3], 38);
// 8: abrir a máquina
add(c(8), [3, 3.2, 10], [0, 1.8, 0], 38);
add(c(8, 1.0), [4.2, 2.4, 6.5], [1.6, 1.8, 0.2], 38);
// 9: água quente e pó
add(c(9), [-3.6, 1.6, 6], [-4.2, 1.2, 0], 38);
add(c(9, 1.9), [0, 0.3, 7.5], [0, -0.2, 0], 40);
add(c(9, 3.1), [1.8, 0.4, 6], [0, -0.2, 0], 40);
// 10: pressão
add(c(10), [0, 1.0, 9], [0, 1.4, 0], 40);
add(c(10, 1.0), [-3, 0.8, 7], [0, 0.6, 0], 40);
add(c(10, 2.0), [0, 0, 6.5], [0, -0.2, 0], 42);
add(c(10, 3.3), [2, 0.2, 5], [0, -0.2, 0], 42);
// 11: óleo vira crema
add(c(11), [0, 3.5, 5], [0, 3.8, -0.5], 38);
add(c(11, 1.6), [0, 2.6, 4.2], [0, 2.3, -1], 36);
// 12: Faema 1961
add(c(12), [0, 3.4, 9], [0, 3.0, 0], 38);
add(c(12, 1.2), [-3, 2.6, 6], [-1, 2.4, 0], 38);
add(c(12, 2.4), [3.6, 2.2, 5], [2.2, 1.9, 0], 38);
add(c(12, 3.9), [1, 2.0, 3.4], [1.5, 1.9, 0], 38);
// 13: bares do mundo
add(c(13), [0, 3.0, 11], [0, 2.4, -2], 38);
add(c(13, 1.6), [-2.5, 1.6, 1.5], [-2.9, 1.3, -2.0], 36);
// 14: o acaso
add(c(14), [-2.2, 2.4, 6], [-2.4, 1.2, 0], 38);
add(c(14, 1.2), [3.4, 2.2, 4.8], [3.4, 1.9, 0.8], 36);
// 15: volta ao começo (mesmo plano do 1º quadro)
add(c(15), [0.9, 2.0, 3.7], [0.9, 1.9, 0.4], 36);
add(c(15, 1.3), [-0.8, 2.3, 4.6], [0.3, 1.9, 0.4], 36);
add(c(15, 2.7), [0.9, 2.0, 3.7], [0.9, 1.9, 0.4], 36);
PL.sort((a, b) => a.t - b.t);

export let distanciaFoco = 8;
export const posicionarCamera = (cam: THREE.PerspectiveCamera, t: number) => {
  let i = 0;
  while (i + 1 < PL.length && PL[i + 1].t <= t) i++;
  const a = PL[i];
  let p = a.p, l = a.l, fov = a.fov;
  const mesma = i > 0 && cenaEm(PL[i - 1].t) === cenaEm(a.t);
  if (mesma) { // dentro da cena: desliza do plano anterior
    const m = liso(t, a.t, a.t + 0.1);
    const b = PL[i - 1];
    p = p.map((v, k) => b.p[k] + (v - b.p[k]) * m) as V3; l = l.map((v, k) => b.l[k] + (v - b.l[k]) * m) as V3; fov = b.fov + (fov - b.fov) * m;
  }
  // aproximação lenta e suave dentro do plano (no máximo 8%)
  const dir = new THREE.Vector3(l[0] - p[0], l[1] - p[1], l[2] - p[2]).multiplyScalar(Math.min(0.08, (t - a.t) * 0.025));
  const ox = X(cenaEm(t));
  cam.position.set(ox + p[0] + dir.x, p[1] + dir.y, p[2] + dir.z);
  cam.lookAt(ox + l[0], l[1], l[2]);
  cam.fov = fov; cam.near = 0.05; cam.far = 400; cam.updateProjectionMatrix();
  distanciaFoco = Math.hypot(p[0] - l[0], p[1] - l[1], p[2] - l[2]);
};
export const CORTES = PL.filter((p) => p.corte).map((p) => p.t);
