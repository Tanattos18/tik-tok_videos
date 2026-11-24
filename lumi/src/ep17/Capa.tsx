import * as THREE from "three";
import { ELOA, LUMI, MIGUEL, criarPessoa } from "../turma/pessoa";
import { Capa, POSE, caixa } from "../clipe/Capas";

// Capa do EP 17 (Lumi na Bíblia): a turma inteira de pastor, com o gigante Golias ao fundo.
// 16/11/2026: o usuário pediu a Eloá na capa (a 1ª versão tinha só a Lumi e o Miguel).
const montar = (r: THREE.Group) => {
  const l = criarPessoa({ ...LUMI, chapeu: 0xb8935a });
  l.raiz.position.set(0.9, 0, 0.3);
  l.raiz.rotation.y = 0.1;
  l.aplicar({ ...POSE, boca: 1, alegria: 1, maos: 1, pitch: 0.05 });
  const e = criarPessoa({ ...ELOA, chapeu: 0xa8834a, cajado: true });
  e.raiz.position.set(3.0, 0, 0.6);
  e.raiz.rotation.y = -0.2;
  e.aplicar({ ...POSE, boca: 0.9, alegria: 1, medo: 0.15, ergue: 1 });
  const m = criarPessoa({ ...MIGUEL, chapeu: 0xc0a064, cajado: true });
  m.raiz.position.set(4.9, -0.1, -1.3);
  m.raiz.rotation.y = -0.45;
  m.aplicar({ ...POSE, boca: 0.8, alegria: 1, medo: 0.2 });
  r.add(l.raiz, e.raiz, m.raiz);
  const cx = 2.9;
  // Golias ao fundo (gigante de bronze) e Davi pequenininho com a funda
  const BR = 0xc08a3a, BR2 = 0xe0b050, PELE = 0xd9a07a;
  for (const s of [-1, 1]) { caixa(r, 0x7a5232, 1.5, 2.0, 1.5, 19 + s * 1.0, 1.0, -30, 0.3); caixa(r, BR, 1.7, 2.1, 1.7, 19 + s * 1.0, 3.0, -30, 0.3); }
  caixa(r, BR, 4.4, 3.6, 2.5, 19, 5.9, -30, 0.4); caixa(r, BR2, 4.5, 0.35, 2.6, 19, 6.6, -30, 0.3); caixa(r, 0x6a3a22, 4.5, 0.5, 2.6, 19, 4.3, -30, 0.3);
  caixa(r, PELE, 2.2, 2.2, 2.2, 19, 8.8, -30, 0.4); caixa(r, BR, 2.5, 1.0, 2.5, 19, 10.1, -30, 0.4); caixa(r, 0xc0392b, 0.4, 0.9, 2.2, 19, 10.9, -30, 0.3);
  caixa(r, 0x7a5232, 0.5, 8, 0.5, 22, 7, -29, 0.2); caixa(r, 0xd8d8e0, 0.9, 1.8, 0.9, 22, 11.4, -29, 0.2);
  caixa(r, 0x3fae5a, 60, 0.4, 60, cx, -0.2, -20, 0.1);
};
export const CapaEp17 = () => <Capa fundo="#4aa8e8" montar={montar} cam={[3.4, 2.5, 9.6]} alvo={[2.9, 2.1, -1]} fov={46} linhas={["DAVI E", "GOLIAS!"]} cores={["#ffffff", "#ffd84a"]} lado="esq" />;
