import * as THREE from "three";
import { L, DURACAO } from "./tempo";

// Câmera da maquete: poucos lugares, sempre com passagem suave de ~1 s entre eles (nada de zoom brusco nem corte seco:
// o usuário reprovou em 26/11/2026). Cada lugar mostra UMA coisa: o navio inteiro, o corte de frente, o fundo, as aletas.
type V3 = [number, number, number];
type Ponto = { t: number; p: V3; l: V3; fov: number };
const A: Omit<Ponto, "t"> = { p: [34, 30, 66], l: [0, 3, 2], fov: 38 }; // navio pronto, 3/4 de frente (1º e último quadro)

const PONTOS: Ponto[] = [
  { t: 0, ...A },
  { t: L(1), p: [34, 1.2, 62], l: [2, 2.5, 4], fov: 36 }, // na linha d'água: o que fica embaixo e em cima
  { t: L(2), p: [28, 22, 56], l: [0, 3, 2], fov: 38 },
  { t: L(3), p: [42, 36, 70], l: [0, -1, 0], fov: 38 }, // mar vazio, de longe
  { t: L(4) + 0.8, p: [32, 24, 56], l: [0, 0, 0], fov: 38 }, // o casco sendo montado
  { t: L(5), p: [0, 1.5, 46], l: [0, -1.5, 0], fov: 38 }, // de frente: a água empurrando
  { t: L(6), p: [30, 24, 56], l: [0, 4, 0], fov: 38 }, // os andares caindo
  { t: L(7), p: [0, 5.5, 50], l: [0, 4, 0], fov: 40 }, // de frente: tomba
  { t: L(11), p: [30, 22, 54], l: [0, 4, 0], fov: 38 }, // os andares pesam
  { t: L(12), p: [30, -0.6, 0.3], l: [0, -1.2, 0.3], fov: 26 }, // por dentro, no fundo
  { t: L(14), p: [0, 5.5, 50], l: [0, 4, 0], fov: 40 }, // de frente: balanço
  { t: L(15), p: [22, -3.8, 15], l: [5.5, -1.3, 6], fov: 36 }, // por baixo d'água: as aletas
  { t: L(17), p: [44, 26, 30], l: [0, 3, 2], fov: 38 }, // pronto, girando em volta
];

const suave = (x: number) => x * x * (3 - 2 * x);
const mistura = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];

export let distanciaFoco = 40;
export const posicionarCamera = (cam: THREE.PerspectiveCamera, t: number) => {
  let i = 0;
  while (i + 1 < PONTOS.length && PONTOS[i + 1].t <= t) i++;
  const a = PONTOS[i];
  const ant = PONTOS[Math.max(0, i - 1)];
  const k = i === 0 ? 1 : suave(Math.min(1, (t - a.t) / 1.1)); // passa do anterior para este em 1,1 s
  let p = mistura(ant.p, a.p, k);
  let l = mistura(ant.l, a.l, k);
  let fov = ant.fov + (a.fov - ant.fov) * k;
  // no fim, gira devagar em volta do navio e termina exatamente no plano do começo (o vídeo emenda)
  if (t >= PONTOS[PONTOS.length - 1].t) {
    const u = suave(Math.min(1, (t - PONTOS[PONTOS.length - 1].t) / (DURACAO - 0.4 - PONTOS[PONTOS.length - 1].t)));
    p = mistura(PONTOS[PONTOS.length - 1].p, A.p, u);
    l = mistura(PONTOS[PONTOS.length - 1].l, A.l, u);
    fov = 38;
  }
  // respiração lenta da câmera (sem salto)
  p = [p[0] + Math.sin(t * 0.3) * 0.4, p[1] + Math.sin(t * 0.23) * 0.2, p[2]];
  cam.position.set(...p);
  cam.lookAt(...l);
  cam.fov = fov;
  cam.near = 0.1;
  cam.far = 900;
  cam.updateProjectionMatrix();
  distanciaFoco = Math.hypot(p[0] - l[0], p[1] - l[1], p[2] - l[2]);
};
// momentos de troca de lugar (para o som de passagem)
export const TROCAS = PONTOS.slice(1).map((x) => x.t);
