import * as THREE from "three";
import { ELOA, LUMI, MIGUEL, criarPessoa } from "../turma/pessoa";
import { Capa, POSE, caixa } from "../clipe/Capas";

// Capa do EP 14 (piloto Lumi na Bíblia): a turma inteira de turista no meio do mar aberto, com peixes nas paredes de água.
// 16/11/2026: o usuário pediu a Eloá na capa (a 1ª versão tinha só a Lumi e o Miguel).
const montar = (r: THREE.Group) => {
  const l = criarPessoa({ ...LUMI, chapeu: 0xf2e2b0 });
  l.raiz.position.set(0.9, 0, 0.3);
  l.raiz.rotation.y = 0.1;
  l.aplicar({ ...POSE, boca: 1, alegria: 1, maos: 1, pitch: 0.05 });
  const e = criarPessoa({ ...ELOA, chapeu: 0xffe08a });
  e.raiz.position.set(3.0, 0, 0.6);
  e.raiz.rotation.y = -0.2;
  e.aplicar({ ...POSE, boca: 0.9, alegria: 1, medo: 0.15, ergue: 1 });
  const m = criarPessoa({ ...MIGUEL, binoculo: true });
  m.raiz.position.set(4.9, -0.1, -1.3);
  m.raiz.rotation.y = -0.45;
  m.aplicar({ ...POSE, boca: 0.8, alegria: 1, medo: 0.2 });
  r.add(l.raiz, e.raiz, m.raiz);
  const cx = 2.9;
  for (const s of [-1, 1]) {
    const agua = caixa(r, 0x2f8fe0, 2.6, 10, 16, cx + s * 6.4, 3, -4, 0.5);
    (agua.material as THREE.MeshLambertMaterial).transparent = true;
    (agua.material as THREE.MeshLambertMaterial).opacity = 0.85;
    caixa(r, 0xffffff, 2.8, 0.5, 16, cx + s * 6.4, 8.1, -4, 0.5);
    [0xff8a2b, 0xffd23f, 0xff5fa2].forEach((c, k) => caixa(r, c, 0.8, 0.6, 1.4, cx + s * (5.2 + k * 0.4), 1.6 + k * 1.8, -2 - k * 1.6, 0.3));
  }
  caixa(r, 0xc9a06a, 11, 0.4, 18, cx, -0.2, -4, 0.1);
};
export const CapaEp14 = () => <Capa fundo="#2f8fe0" montar={montar} cam={[3.4, 2.5, 9.6]} alvo={[2.9, 2.1, -1]} fov={46} linhas={["O MAR", "ABRIU!"]} cores={["#ffffff", "#ffd84a"]} lado="esq" />;
