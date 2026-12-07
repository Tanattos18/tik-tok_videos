import * as THREE from "three";
import { CENAS, GRUPOS, cenaEm } from "./tempo";

// Câmera: um plano por corte (CENAS[k]), parado ou se aproximando devagar; corte seco (a tela faz o chicote leve).
type V3 = [number, number, number];
const PL: { p: V3; l: V3; fov: number }[] = [];
const P = (k: number, p: V3, l: V3, fov = 38) => { PL[k] = { p, l, fov }; };
// ---- enfermaria 1928 (cama em x=-6, pulmão de aço em x=7; cabeça para a esquerda, rosto para cima) ----
P(0, [-8.4, 3.6, 4.2], [-8.0, 1.5, 2.0], 32);   // rosto da menina em close (1º quadro)
P(1, [-1, 10, 28], [-1, 2.2, 0], 48);              // enfermaria inteira
P(2, [-8.2, 3.3, 4.6], [-8.0, 1.5, 2.0], 32);   // rosto, sem ar
P(3, [-7.5, 6, 18], [-7.5, 1.6, 0], 36);     // enfermeira e médico em volta da cama
P(4, [-7.0, 5.2, 8.6], [-7.0, 1.5, 2.0], 34);   // peito parado
P(5, [22, 7, 26], [22, 6.5, -6], 36);           // placa do hospital na parede
P(6, [0.75, 3.6, 17], [0.75, 2.0, 3.4], 36);       // os dois engenheiros
P(7, [8, 6, 24], [8, 2, 2], 40);          // a caixa de metal
P(8, [0.75, 3.3, 11], [0.75, 2.2, 3.4], 36);         // Drinker e Shaw (close)
P(9, [10, 6, 20], [8, 2, 2], 40);         // pulmão de aço inteiro
P(10, [12, 5, 16], [12, 1.8, 2], 38);        // o fole puxando o ar
P(11, [4.0, 5.0, 6.0], [4.0, 2.0, 2.0], 34);    // rosto da menina respirando
// ---- vias aéreas ----
P(12, [0, -6, 26], [0, -9, 0], 42);             // pulmões inteiros
P(13, [0.5, 3.2, 5.5], [0, 0.5, 0], 38);        // entrada da traqueia
P(14, [2.8, -3, 6.5], [0, -3, 0], 36);          // traqueia descendo
P(15, [3.5, -6.5, 8], [0, -7, 0], 38);          // primeira divisão
P(16, [-9, -12, 9], [-4, -13, 0], 40);          // tubos menores
// ---- alvéolo ----
P(17, [10, 4, 18], [0, 0, 0], 40);              // cacho de alvéolos
P(18, [7, 2, 11], [0, 0.4, 0], 38);        // um saquinho
P(19, [80, 22, 90], [80, 0, 0], 44);            // muitos (300 milhões)
P(20, [4.5, 0.8, 8.2], [0, 0, 2.2], 34);        // parede e capilar
P(21, [-3, 1.2, 8.5], [0, 0.2, 2.4], 36);     // oxigênio entrando no sangue
P(22, [3, -0.5, 8.5], [0, 0.2, 2.4], 36);     // gás carbônico saindo
// ---- 70 m² ----
P(23, [-6, 16, 16], [-1, 0, 1], 38);            // a folha se abre
P(24, [0, 24, 14], [0, 0, 1], 40);              // de cima: 70 m²
P(25, [14, 13, 17], [0, 0.5, 0], 40);           // o apartamento
// ---- fecho (volta ao começo) ----
P(26, [8, 5, 17], [8, 2.2, 2], 40);
P(27, [5.6, 4.0, 5.4], [4.2, 2.0, 2.0], 34);
P(28, [-4, 5, 15], [-8.5, 1.6, 1], 36);
P(29, [-8.4, 3.6, 4.2], [-8.0, 1.5, 2.0], 32);  // igual ao 1º quadro

export let distanciaFoco = 8;
export const X = (g: number) => g * 400;
export const posicionarCamera = (cam: THREE.PerspectiveCamera, t: number) => {
  const k = cenaEm(t);
  const a = PL[k];
  const dt = t - CENAS[k];
  const p = a.p, l = a.l;
  const f = Math.min(0.07, dt * 0.022); // aproximação lenta dentro do plano
  const ox = X(GRUPOS[k]);
  const dir = new THREE.Vector3(l[0] - p[0], l[1] - p[1], l[2] - p[2]).multiplyScalar(f);
  cam.position.set(ox + p[0] + dir.x, p[1] + dir.y, p[2] + dir.z);
  cam.lookAt(ox + l[0], l[1], l[2]);
  cam.fov = a.fov; cam.near = 0.05; cam.far = 400; cam.updateProjectionMatrix();
  distanciaFoco = Math.hypot(p[0] - l[0], p[1] - l[1], p[2] - l[2]);
};
export const CORTES = CENAS.slice(1);
