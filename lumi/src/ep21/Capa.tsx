import * as THREE from "three";
import { ELOA, LUMI, MIGUEL, criarPessoa, type Visual } from "../turma/pessoa";
import { criarOvelha, criarCachorro, criarBurrinho } from "../kit/bichos";
import { criarArvoreGrande } from "../kit/biblico";
import { Capa, POSE, caixa } from "../clipe/Capas";

// Capa do EP 21 (Lumi na Bíblia): a turma inteira de jaleco de cientista e lupa diante da criação: sol, lua, estrelas, mar com baleia,
// árvores, flores e bichos, com raios de luz do alto (Deus sem rosto).
const cient = (v: Visual, lupa: boolean): Visual => ({ ...v, jaleco: true, lupa });

const montar = (r: THREE.Group) => {
  const l = criarPessoa(cient(LUMI, false));
  l.raiz.position.set(4.2, 0, 1.4);
  l.raiz.rotation.y = -0.15;
  l.aplicar({ ...POSE, boca: 1, alegria: 1, maos: 1, pitch: 0.05, luz: 1, ergue: 0.6 });
  const e = criarPessoa(cient(ELOA, true));
  e.raiz.position.set(6.4, 0, 1.8);
  e.raiz.rotation.y = -0.3;
  e.aplicar({ ...POSE, boca: 0.9, alegria: 1, ergue: 1 });
  const m = criarPessoa(cient(MIGUEL, true));
  m.raiz.position.set(8.4, 0, 1.0);
  m.raiz.rotation.y = -0.5;
  m.aplicar({ ...POSE, boca: 0.8, alegria: 1 });
  r.add(l.raiz, e.raiz, m.raiz);
  // Chão verde, mar azul ao fundo e colinas
  caixa(r, 0x4fb04a, 80, 0.4, 26, 4, -0.2, -2, 0.1);
  caixa(r, 0x2f8ae0, 120, 0.4, 40, 4, -0.25, -34, 0.1);
  for (const [x, z, w, h] of [[-18, -52, 26, 8], [16, -54, 30, 10], [-2, -56, 22, 6]] as const) caixa(r, 0x3f9a4c, w, h, 12, x, h / 2, z, 0.1);
  // Sol, lua e estrelas
  caixa(r, 0xffd84a, 6, 6, 1.2, -14, 15, -16, 1).rotation.set(0.2, 0.3, 0.4);
  caixa(r, 0xf6f0d0, 3.6, 3.6, 0.8, 22, 13, -16, 1).rotation.set(0.3, 0.4, 0.2);
  for (let k = 0; k < 18; k++) caixa(r, 0xffffff, 0.22, 0.22, 0.22, -2 + ((k * 37) % 30) * 0.8, 10 + ((k * 13) % 8), -18, 1);
  // Baleia e peixe no mar
  caixa(r, 0x3a5a9a, 6, 3.4, 12, 15, 0.6, -18, 1);
  caixa(r, 0xcfe0f4, 5.6, 1, 10, 15, -0.5, -17.6, 1);
  caixa(r, 0x3a5a9a, 7, 0.8, 2, 15, 1.4, -10.4, 1);
  for (const x of [-0.4, 0.2, 0.8]) caixa(r, 0xeaf6ff, 0.6, 2 + x, 0.6, 15 + x, 3.4, -22.5, 1);
  // Árvores e bichos
  [[-12, -6, 9, 1], [-6, -10, 8, 3], [20, -7, 9, 2], [26, -3, 7, 4]].forEach(([x, z, h, s]) => { const a = criarArvoreGrande({ h, semente: s }); a.raiz.position.set(x, 0, z); r.add(a.raiz); });
  const bichos = [criarOvelha(), criarCachorro(), criarBurrinho(), criarOvelha()];
  [[-3.4, 2.2, 0.5], [11.8, 2.4, -0.7], [-6.4, -1.4, 0.3], [14.4, -0.6, -0.5]].forEach(([x, z, ry], i) => { const b = bichos[i]; b.raiz.position.set(x, 0, z); b.raiz.rotation.y = ry; b.raiz.scale.setScalar(1.3); r.add(b.raiz); });
  // Flores
  const FL = [0xff4a6a, 0xffd84a, 0xff74b8, 0xffffff, 0xb06aff];
  for (let k = 0; k < 26; k++) { const x = -8 + ((k * 29) % 36) * 0.8, z = -4 + ((k * 7) % 11) * 0.7; caixa(r, 0x2f8a3a, 0.12, 0.6, 0.12, x, 0.3, z, 1); caixa(r, FL[k % 5], 0.45, 0.24, 0.45, x, 0.7, z, 1); }
  // Raios de luz descendo do alto
  for (let k = 0; k < 5; k++) {
    const luz = new THREE.Mesh(new THREE.BoxGeometry(1.0 + k * 0.5, 30, 0.2), new THREE.MeshBasicMaterial({ color: 0xfff0b0, transparent: true, opacity: 0.18 }));
    luz.position.set(-4 + k * 3.2, 14, -9);
    luz.rotation.z = 0.12 - k * 0.06;
    r.add(luz);
  }
};
export const CapaEp21 = () => <Capa fundo="#1f78d8" montar={montar} cam={[4.4, 3.6, 15]} alvo={[4.2, 3.6, -1]} fov={46} linhas={["DEUS CRIOU", "TUDO!"]} cores={["#ffffff", "#ffd84a"]} lado="esq" />;
