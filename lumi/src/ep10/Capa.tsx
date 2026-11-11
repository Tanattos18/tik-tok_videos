import * as THREE from "three";
import { LUMI, criarPessoa } from "../turma/pessoa";
import { Capa, POSE, caixa } from "../clipe/Capas";

// Capa do EP 10: Lumi espantada com o pintinho perdido no colo; a mamãe galinha espia do lado
const pinto = (r: THREE.Object3D, x: number, y: number, z: number, s: number, rot: number) => {
  const g = new THREE.Group();
  const A = 0xffe14a;
  caixa(g, A, 0.6, 0.55, 0.55, 0, 0.42, 0, 0.3);
  caixa(g, A, 0.45, 0.45, 0.45, 0.22, 0.86, 0, 0.3);
  caixa(g, 0xff8a2b, 0.18, 0.1, 0.16, 0.5, 0.84, 0, 0.3);
  for (const k of [-1, 1]) { caixa(g, 0x1d1a24, 0.08, 0.1, 0.04, 0.32, 0.95, k * 0.23, 0); caixa(g, 0xffd21a, 0.3, 0.25, 0.06, -0.05, 0.45, k * 0.3, 0.3); }
  caixa(g, A, 0.12, 0.14, 0.12, 0.2, 1.14, 0, 0.3);
  g.position.set(x, y, z);
  g.scale.setScalar(s);
  g.rotation.y = rot;
  r.add(g);
};
const galinha = (r: THREE.Object3D) => {
  const g = new THREE.Group();
  const B = 0xfff6e6;
  caixa(g, B, 1.2, 1.0, 0.95, 0, 1.15, 0, 0.25);
  caixa(g, B, 0.5, 0.7, 0.8, -0.65, 1.55, 0, 0.25).rotation.z = 0.5;
  caixa(g, B, 0.6, 0.65, 0.6, 0.55, 1.95, 0, 0.25);
  caixa(g, 0xff3b3b, 0.4, 0.28, 0.14, 0.55, 2.35, 0, 0.3);
  caixa(g, 0xffa21f, 0.26, 0.16, 0.22, 0.95, 1.95, 0, 0.3);
  caixa(g, 0xff3b3b, 0.12, 0.24, 0.12, 0.88, 1.72, 0, 0.3);
  for (const k of [-1, 1]) { caixa(g, 0xffffff, 0.2, 0.2, 0.04, 0.7, 2.05, k * 0.31, 0.3); caixa(g, 0x1d1a24, 0.11, 0.13, 0.04, 0.74, 2.05, k * 0.33, 0); }
  caixa(g, 0xf1e2c8, 0.8, 0.5, 0.1, -0.1, 1.4, 0.5, 0.2).rotation.x = -0.7;
  for (const k of [-1, 1]) caixa(g, 0xffa21f, 0.1, 0.65, 0.1, 0.05, 0.33, k * 0.22, 0.3);
  g.position.set(-2.1, 0.2, 0.3);
  g.rotation.y = -0.55;
  g.scale.setScalar(0.85);
  r.add(g);
};
const montar = (r: THREE.Group) => {
  const l = criarPessoa(LUMI);
  l.raiz.rotation.y = -0.15;
  l.aplicar({ ...POSE, boca: 1, alegria: 0.6, carrega: 1 });
  r.add(l.raiz);
  pinto(r, 0.05, 1.15, 0.75, 0.75, -1.2);
  galinha(r);
};
export const CapaEp10 = () => <Capa fundo="#ff9f1c" montar={montar} cam={[0.4, 2.2, 5.6]} alvo={[-0.3, 1.9, 0]} fov={42} linhas={["CADÊ A", "MAMÃE?"]} cores={["#ffffff", "#1b1650"]} lado="dir" />;
