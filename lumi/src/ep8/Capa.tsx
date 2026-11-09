import * as THREE from "three";
import { LUMI, criarPessoa } from "../turma/pessoa";
import { criarBubu } from "../ep2/bubu";
import { Capa, POSE, caixa } from "../clipe/Capas";

// Capa do EP 08: Lumi espantada com blocos voando e o Bubu saindo do cesto
const montar = (r: THREE.Group) => {
  const l = criarPessoa(LUMI);
  l.raiz.rotation.y = -0.2;
  l.aplicar({ ...POSE, boca: 1, alegria: 0.7, maos: 1 });
  r.add(l.raiz);
  [[0xff4a4a, 1.7, 3.7, 0.3, 0.7], [0x46a6ff, -1.6, 3.9, -0.2, 0.6], [0xffc928, 1.9, 2.2, 0.6, 0.5]].forEach(([c, x, y, z, s]) => {
    const b = caixa(r, c, s, s, s, x, y, z, 0.35);
    b.rotation.set(0.4, 0.6 + x, 0.2);
  });
  const bubu = criarBubu();
  bubu.raiz.scale.setScalar(0.55);
  bubu.raiz.position.set(-1.7, 1.5, 0.6);
  bubu.raiz.rotation.y = 0.5;
  bubu.aplicar({ t: 1, boca: 0.8, piscar: 0, encolhido: 0, triste: 0, alegria: 1, estica: 0.4, danca: 0, batida: 0, olhaX: 0 });
  r.add(bubu.raiz);
};
export const CapaEp8 = () => <Capa fundo="#ff9f43" montar={montar} cam={[0.6, 2.55, 4.9]} alvo={[0.1, 2.4, 0]} fov={42} linhas={["ARRUMA,", "ARRUMA!"]} cores={["#ffffff", "#ffd84a"]} lado="esq" />;
