import * as THREE from "three";
import { MIGUEL, criarPessoa } from "../turma/pessoa";
import { Capa, POSE, caixa } from "../clipe/Capas";

// Capa do EP 11: o Miguel triste, olhando para o dinossauro de blocos caído (cabeça do dinossauro no chão)
const montar = (r: THREE.Group) => {
  const m = criarPessoa(MIGUEL);
  m.raiz.rotation.y = 0.2;
  m.aplicar({ ...POSE, boca: 0, triste: 1, alegria: 0, pitch: -0.2, olhaY: -0.4 });
  r.add(m.raiz);
  const VE = 0x51cf66, VE2 = 0x2f9e44;
  // cabeça do dinossauro tombada, com olho e sorriso
  const cab = new THREE.Group();
  caixa(cab, VE, 1.1, 0.75, 0.85, 0, 0, 0, 0.25);
  caixa(cab, 0xffffff, 0.26, 0.26, 0.04, -0.15, 0.13, 0.44, 0.3);
  caixa(cab, 0x1d1a24, 0.13, 0.17, 0.04, -0.2, 0.12, 0.465, 0);
  caixa(cab, 0x1d1a24, 0.36, 0.06, 0.04, -0.3, -0.2, 0.44, 0);
  cab.position.set(1.55, 0.38, 0.6);
  cab.rotation.set(0, -0.5, 0.3);
  r.add(cab);
  caixa(r, VE, 1.4, 0.7, 0.7, -1.5, 0.35, 0.3, 0.25).rotation.y = 0.5;
  caixa(r, VE2, 0.45, 0.7, 0.45, 1.0, 0.23, 1.2, 0.25).rotation.set(0, 0.7, Math.PI / 2);
  caixa(r, VE2, 0.45, 0.7, 0.45, -0.7, 0.23, 1.1, 0.25).rotation.set(0, -0.4, Math.PI / 2);
};
export const CapaEp11 = () => <Capa fundo="#46a6ff" montar={montar} cam={[0.3, 2.1, 5.8]} alvo={[0.1, 1.7, 0]} fov={42} linhas={["TÁ", "TRISTE?"]} cores={["#ffffff", "#ffd84a"]} lado="esq" />;
