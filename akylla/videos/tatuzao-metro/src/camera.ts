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

// 0: Brunel (1º quadro: rosto em close) e o verme na tábua
add(c(0), [0, 2.0, 3.7], [0, 1.95, 0.4], 36);
add(c(0, 2.0), [2.2, 1.9, 3.6], [2.2, 1.6, 0.9], 36);
// 1: estaleiro de Londres, depois Brunel com a lupa
add(c(1), [0, 3.5, 13], [0, 3.2, -2], 40);
add(c(1, 1.5), [-1, 2.4, 5], [-1.2, 2.3, 0.4], 36);
// 2: o verme fura a madeira e forra o buraco
add(c(2), [0, 2.3, 9.5], [0, 2, 0], 38);
add(c(2, 1.4), [-0.2, 2.1, 5], [-0.2, 2.0, 0.5], 36);
add(c(2, 2.8), [0.4, 2.1, 5], [0.4, 2.0, 0.5], 36);
// 3: lousa e a ideia
add(c(3), [0.8, 3.4, 10], [0.8, 3.2, -1.5], 38);
add(c(3, 1.6), [-2.4, 2.7, 5], [-2.4, 2.7, 0.5], 36);
// 4: patente
add(c(4), [0, 3.2, 11], [0, 3.0, -1], 40);
add(c(4, 1.6), [2.4, 2.2, 4.2], [2.4, 2.0, 0.5], 36);
// 5: túnel sob o Tâmisa
add(c(5), [0, 1.8, 13], [0, 1.8, 0], 40);
add(c(5, 1.5), [-0.4, 1.3, 6.5], [-0.4, 1.1, 0.6], 38);
add(c(5, 3.0), [0.5, 4.6, 10], [0.5, 4.9, 0], 38);
// 6: o rio invade
add(c(6), [0, 1.8, 13], [0, 1.8, 0], 40);
add(c(6, 1.8), [0.8, 2.0, 6.5], [0.8, 1.6, 0.5], 38);
add(c(6, 3.6), [1.8, 1.6, 5], [1.8, 1.5, 1.0], 36);
// 7: túnel aberto
add(c(7), [0, 2.6, 9], [0, 2.8, -10], 50);
add(c(7, 1.9), [0, 2.2, 6], [0, 2.2, -8], 44);
// 8: o tatuzão
add(c(8), [-12, 4, 14], [0, 3, 0], 42);
add(c(8, 1.3), [-6, 3.4, 11], [-2.4, 3.2, 3.5], 38);
// 9: a roda gira (corte da terra)
add(c(9), [9, 2.5, 9], [0, 0.5, 4.4], 40);
add(c(9, 1.4), [5.5, 1.2, 8], [0, 0.5, 4.4], 38);
// 10: pistões
add(c(10), [5, 5, 8], [0, 0, 0.5], 40);
add(c(10, 1.4), [-5, 3, 6], [0, 0, 0.5], 40);
add(c(10, 2.8), [3, -1.5, 5], [0, 0, 0.6], 40);
// 11: o anel novo
add(c(11), [0, 0.5, 17], [0, 0, 0], 40);
add(c(11, 1.6), [9, 3, 7], [0, 0, -1], 42);
// 12: roda x prédio de 4 andares
add(c(12), [0, 6, 34], [0, 6, 0], 40);
add(c(12, 1.9), [9, 3, 16], [0, 5.5, 3], 42);
add(c(12, 3.7), [-10, 6, 20], [0, 6, 3], 42);
// 13: tudo nasceu de um verme
add(c(13), [0, 2.8, 12], [0, 2.6, 0], 40);
add(c(13, 1.0), [1.2, 1.3, 4.5], [1.0, 1.2, 0.5], 36);
// 14: comenta VERME
add(c(14), [0.2, 2.4, 9.5], [0.2, 2.2, 1], 36);
add(c(14, 1.0), [-1, 2.1, 4.2], [-1, 2.0, 1], 36);
// 15: volta ao começo (mesmo plano do 1º quadro)
add(c(15), [0, 2.0, 3.7], [0, 1.95, 0.4], 36);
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
