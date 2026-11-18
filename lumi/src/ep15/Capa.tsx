import * as THREE from "three";
import { ELOA, LUMI, MIGUEL, criarPessoa } from "../turma/pessoa";
import { Capa, POSE, caixa } from "../clipe/Capas";

// Capa do EP 15 (Lumi na Bíblia): a turma inteira de mergulho, debaixo d'água, diante do grande peixe de boca aberta.
const montar = (r: THREE.Group) => {
  const mer = (v: typeof LUMI, c: number, p: number) => ({ ...v, roupa: c, perna: p, roupaTipo: "moletom" as const, mascara: true, nadadeiras: true });
  const l = criarPessoa(mer(LUMI, 0x1f6fd1, 0x14325c));
  l.raiz.position.set(0.9, 0, 0.3);
  l.raiz.rotation.y = 0.1;
  l.aplicar({ ...POSE, boca: 1, alegria: 1, maos: 1, pitch: 0.05 });
  const e = criarPessoa(mer(ELOA, 0xd9368a, 0x6d28c7));
  e.raiz.position.set(3.0, 0, 0.6);
  e.raiz.rotation.y = -0.2;
  e.aplicar({ ...POSE, boca: 0.9, alegria: 1, medo: 0.15, ergue: 1 });
  const m = criarPessoa(mer(MIGUEL, 0x1fa35c, 0x14503a));
  m.raiz.position.set(4.9, -0.1, -1.3);
  m.raiz.rotation.y = -0.45;
  m.aplicar({ ...POSE, boca: 0.8, alegria: 1, medo: 0.2 });
  r.add(l.raiz, e.raiz, m.raiz);
  // Grande peixe ao fundo, de boca aberta
  const peixe = new THREE.Group();
  caixa(peixe, 0x5b7fa8, 9, 4.6, 4.4, 0, 0.3, 0, 0.3);
  caixa(peixe, 0xdfe7ef, 8.4, 1.5, 4, 0, -1.8, 0, 0.3);
  caixa(peixe, 0x8a1f2e, 0.4, 2.8, 3.6, -4.6, 0, 0, 0.4);
  const cima = caixa(peixe, 0x5b7fa8, 3.8, 1.3, 4.2, -6.6, 1.5, 0, 0.3); cima.rotation.z = -0.22;
  const baixo = caixa(peixe, 0xdfe7ef, 3.6, 1.1, 4, -6.4, -1.5, 0, 0.3); baixo.rotation.z = 0.5;
  for (const dz of [-1, 1]) { caixa(peixe, 0xffffff, 0.9, 0.9, 0.1, -3.2, 1.5, dz * 2.25, 0.2); caixa(peixe, 0x1d1633, 0.5, 0.5, 0.12, -3.3, 1.5, dz * 2.3, 0.2); }
  caixa(peixe, 0x4a6a92, 2.4, 1.8, 0.4, 0.5, 3.2, 0, 0.3);
  caixa(peixe, 0x5b7fa8, 3.4, 3.2, 3.2, 6.2, 0, 0, 0.3);
  caixa(peixe, 0x4a6a92, 0.5, 6, 1.4, 8.4, 0, 0, 0.3);
  peixe.position.set(3.4, 4.2, -7);
  peixe.rotation.y = 0.28;
  r.add(peixe);
  // Peixinhos e corais
  [0xff8a2b, 0xffd23f, 0xff5fa2].forEach((c, k) => caixa(r, c, 0.9, 0.8, 1.4, -2.2 + k * 0.9, 3.2 + k * 1.5, -2 - k, 0.3));
  [0xff5fa2, 0xff8a2b, 0xb566ff, 0xffd23f].forEach((c, k) => caixa(r, c, 0.8, 1.2 + (k % 2) * 1.4, 0.8, -3.5 + k * 3.6, 0.7 + (k % 2) * 0.7, -3, 0.2));
  caixa(r, 0xe8d8a8, 16, 0.4, 20, 3.4, -0.2, -4, 0.1);
};
export const CapaEp15 = () => <Capa fundo="#1f78b8" montar={montar} cam={[3.4, 2.6, 9.8]} alvo={[3.1, 2.8, -1]} fov={48} linhas={["O GRANDE", "PEIXE!"]} cores={["#ffffff", "#ffd84a"]} lado="esq" />;
