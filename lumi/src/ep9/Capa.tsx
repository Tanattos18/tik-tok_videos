import * as THREE from "three";
import { LUMI, criarPessoa } from "../turma/pessoa";
import { criarBubu } from "../ep2/bubu";
import { Capa, POSE, caixa } from "../clipe/Capas";

// Capa do EP 09: Lumi espantada com as três formas e o Bubu
const montar = (r: THREE.Group) => {
  const l = criarPessoa(LUMI);
  l.raiz.rotation.y = -0.2;
  l.aplicar({ ...POSE, boca: 1, alegria: 0.7, maos: 1 });
  r.add(l.raiz);
  // quadrado azul, triângulo amarelo em degraus e círculo vermelho de blocos
  caixa(r, 0x46a6ff, 0.8, 0.8, 0.25, -1.75, 3.2, 0.3, 0.35).rotation.set(0.2, 0.4, 0.15);
  [[0.9, 0], [0.6, 0.3], [0.3, 0.6]].forEach(([w, y]) => caixa(r, 0xffc928, w, 0.3, 0.25, 1.85, 2.75 + y, 0.2, 0.35));
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; caixa(r, 0xff4a4a, 0.16, 0.16, 0.2, 1.95 + Math.cos(a) * 0.42, 1.75 + Math.sin(a) * 0.42, 0.5, 0.35); }
  const bubu = criarBubu();
  bubu.raiz.scale.setScalar(0.55);
  bubu.raiz.position.set(-1.7, 1.5, 0.6);
  bubu.raiz.rotation.y = 0.5;
  bubu.aplicar({ t: 1, boca: 0.8, piscar: 0, encolhido: 0, triste: 0, alegria: 1, estica: 0.4, danca: 0, batida: 0, olhaX: 0 });
  r.add(bubu.raiz);
};
export const CapaEp9 = () => <Capa fundo="#4fb4ff" montar={montar} cam={[0.6, 2.55, 4.9]} alvo={[0.1, 2.4, 0]} fov={42} linhas={["AS FORMAS", "DA LUMI!"]} cores={["#ffffff", "#ffd84a"]} lado="esq" />;
