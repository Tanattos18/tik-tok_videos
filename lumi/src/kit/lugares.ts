import * as THREE from "three";
import { bloco, grupo, luz, rnd, tom } from "./pecas";

// Lugares da "vida real" da turma (26/11/2026), para o momento do dia a dia de cada história não voltar sempre ao mesmo
// quintal. Cada um é um cômodo aberto na frente (+z, onde fica a câmera), chão em y = 0, uns 16 x 12, centrado no 0.
// Devolve { raiz, luzes }: ponha os personagens dentro (entre z = -3 e z = 4) e câmera em z ~ 14.

const parede = (g: THREE.Object3D, cor: number, w: number, h: number, d: number) => {
  bloco(g, cor, w, h, 0.4, 0, h / 2, -d / 2);
  for (const s of [-1, 1]) bloco(g, tom(cor, s + 9), 0.4, h, d, s * (w / 2), h / 2, 0);
};
const janela = (g: THREE.Object3D, x: number, y: number, z: number, w = 3, h = 2.4) => {
  bloco(g, luz(0xbfe6ff, 1.2), w, h, 0.1, x, y, z);
  bloco(g, 0xf8f2e6, w + 0.4, 0.3, 0.3, x, y - h / 2 - 0.1, z + 0.1);
  bloco(g, 0xf8f2e6, 0.2, h, 0.15, x, y, z + 0.06);
};
const luzes = (g: THREE.Object3D, cor = 0xffe2b0) => {
  const l = new THREE.PointLight(cor, 60, 30, 1.6);
  l.position.set(0, 7, 2);
  g.add(l);
  return [l];
};

// Sala: sofá, tapete, TV, mesinha, quadro, planta e janela
export const criarSala = () => {
  const g = new THREE.Group();
  const w = 16, d = 12, h = 8;
  bloco(g, 0xc89a6a, w, 0.3, d, 0, -0.15, 0);
  for (let i = 0; i < 8; i++) bloco(g, tom(0xb8885a, i), w / 8 - 0.05, 0.02, d, -w / 2 + w / 16 + i * (w / 8), 0.01, 0);
  parede(g, 0xf3d9b0, w, h, d);
  janela(g, -4, 4.2, -d / 2 + 0.25);
  bloco(g, 0xff9a7a, 6, 0.05, 4, 0, 0.05, 1); // tapete
  const sofa = grupo(g, 0, 0, -3.6);
  bloco(sofa, 0x3f7fd9, 6, 1, 2, 0, 0.9, 0); bloco(sofa, 0x356fc0, 6, 1.8, 0.6, 0, 1.6, -0.8);
  for (const s of [-1, 1]) bloco(sofa, 0x356fc0, 0.6, 1.4, 2, s * 3.2, 1, 0);
  for (const [x, c] of [[-1.6, 0xffd23f], [1.6, 0xff74c6]] as const) bloco(sofa, c, 1.2, 1, 0.4, x, 1.7, -0.3);
  bloco(g, 0x8a5a2a, 3, 0.25, 1.6, 0, 1, 1.2); bloco(g, 0x6b4422, 2.6, 0.9, 1.2, 0, 0.45, 1.2); // mesinha
  bloco(g, 0x2a2a34, 4, 2.4, 0.2, 5, 4.2, -d / 2 + 0.35); bloco(g, luz(0x6ab8ff, 1.1), 3.6, 2, 0.05, 5, 4.2, -d / 2 + 0.48); // TV
  bloco(g, 0x7a5030, 4, 1.2, 1.2, 5, 0.6, -d / 2 + 1); // rack
  bloco(g, 0xe8b830, 2.2, 1.6, 0.15, -6.5, 5, -d / 2 + 0.3); bloco(g, 0x46c6e6, 1.8, 1.2, 0.05, -6.5, 5, -d / 2 + 0.4); // quadro
  bloco(g, 0xc0683a, 1, 1, 1, w / 2 - 1.2, 0.5, -d / 2 + 1.2); for (let k = 0; k < 6; k++) bloco(g, tom(0x3fae4a, k), 0.6, 1.4, 0.6, w / 2 - 1.2 + (rnd(k) - 0.5), 1.6 + rnd(k * 3) * 0.8, -d / 2 + 1.2 + (rnd(k * 5) - 0.5));
  return { raiz: g, luzes: luzes(g) };
};

// Quarto: cama com colcha, travesseiro, criado-mudo com abajur, estante de brinquedos, tapete redondo e janela
export const criarQuarto = (o: { corColcha?: number } = {}) => {
  const { corColcha = 0xb27bff } = o;
  const g = new THREE.Group();
  const w = 16, d = 12, h = 8;
  bloco(g, 0xb89a7a, w, 0.3, d, 0, -0.15, 0);
  parede(g, 0xcfe8ff, w, h, d);
  janela(g, 3, 4.4, -d / 2 + 0.25);
  const cama = grupo(g, -4, 0, -2.5);
  bloco(cama, 0x8a5a2a, 4, 0.8, 6, 0, 0.4, 0); bloco(cama, 0xffffff, 3.8, 0.6, 5.8, 0, 1.1, 0); bloco(cama, corColcha, 3.9, 0.3, 3.8, 0, 1.5, 0.9);
  bloco(cama, 0xfff6dc, 2.6, 0.5, 1.2, 0, 1.6, -2.1); bloco(cama, 0x8a5a2a, 4, 2.4, 0.4, 0, 1.2, -3);
  bloco(g, 0x7a5030, 1.4, 1.6, 1.4, -0.6, 0.8, -5); bloco(g, 0xffd23f, 0.5, 0.8, 0.5, -0.6, 2, -5); bloco(g, luz(0xfff0b0, 1.4), 1, 0.7, 1, -0.6, 2.6, -5); // abajur
  const est = grupo(g, 6, 0, -5);
  bloco(est, 0xf2ead8, 3, 5, 1.2, 0, 2.5, 0);
  const brinq = [0xff6b4a, 0x46e6ff, 0xffd23f, 0x3fbf6a, 0xff74c6];
  for (let p = 0; p < 3; p++) { bloco(est, 0xd8c8a8, 2.8, 0.15, 1.1, 0, 1 + p * 1.5, 0.05); for (let k = 0; k < 3; k++) bloco(est, brinq[(p * 3 + k) % 5], 0.6, 0.6, 0.6, -0.8 + k * 0.8, 1.4 + p * 1.5, 0.2); }
  const t = bloco(g, 0x7ad9c0, 5, 0.05, 5, 2, 0.05, 1.5); t.rotation.y = Math.PI / 4; // tapete
  return { raiz: g, luzes: luzes(g, 0xfff0d0) };
};

// Igrejinha (salão da escola bíblica): bancos, púlpito com Bíblia aberta, cruz na parede, vitrais coloridos e flores
export const criarIgrejinha = () => {
  const g = new THREE.Group();
  const w = 18, d = 14, h = 10;
  bloco(g, 0xa8784a, w, 0.3, d, 0, -0.15, 0);
  parede(g, 0xfff3dc, w, h, d);
  const cruz = grupo(g, 0, 5.5, -d / 2 + 0.3);
  bloco(cruz, 0x8a5a2a, 0.7, 4.5, 0.3, 0, 0, 0); bloco(cruz, 0x8a5a2a, 2.8, 0.7, 0.3, 0, 0.9, 0);
  for (const [x, c] of [[-6, 0x46c6e6], [-3, 0xffd23f], [3, 0xff74c6], [6, 0x7ad96a]] as const) bloco(g, luz(c, 1.2), 1.4, 3, 0.1, x, 6, -d / 2 + 0.25);
  bloco(g, 0x8a5a2a, 2.4, 2.4, 1.4, 0, 1.2, -d / 2 + 2.4); bloco(g, 0xfff6dc, 1.6, 0.15, 1, 0, 2.5, -d / 2 + 2.4); // púlpito e Bíblia
  bloco(g, 0x8a2a2a, 1.4, 0.18, 1.1, 0, 2.43, -d / 2 + 2.4);
  for (let fila = 0; fila < 2; fila++) for (const s of [-1, 1]) { const b = grupo(g, s * 4.5, 0, 0.5 + fila * 3.2); bloco(b, 0x9a6a3a, 6, 0.4, 1.4, 0, 1, 0); bloco(b, 0x9a6a3a, 6, 1.2, 0.3, 0, 1.8, -0.6); for (const p of [-2.6, 2.6]) bloco(b, 0x6b4422, 0.4, 1, 1.2, p, 0.5, 0); }
  for (const s of [-1, 1]) { bloco(g, 0xc0683a, 1, 1, 1, s * 3, 0.5, -d / 2 + 2.4); for (let k = 0; k < 4; k++) bloco(g, [0xffffff, 0xff74c6, 0xffd23f][k % 3], 0.5, 0.5, 0.5, s * 3 + (rnd(k + s) - 0.5) * 0.8, 1.3 + k * 0.15, -d / 2 + 2.4 + (rnd(k * 3) - 0.5) * 0.8); }
  return { raiz: g, luzes: luzes(g, 0xfff0d0) };
};
