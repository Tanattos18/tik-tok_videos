import * as THREE from "three";
import { ELOA, LUMI, MIGUEL, criarPessoa, type Visual } from "../turma/pessoa";
import { Capa, POSE, caixa } from "../clipe/Capas";

// Capa do EP 16 (Lumi na Bíblia): a turma inteira de capa de chuva amarela e galochas, a arca, os bichos de dois em dois e o arco-íris.
const capa = (v: Visual, galocha: number): Visual => ({ ...v, roupa: 0xffd23f, roupa2: 0xe0a800, roupaTipo: "moletom", semEstampa: true, chapeu: 0xffd23f, tenis: galocha, sola: 0x1d3f7a, mochila: undefined });
const montar = (r: THREE.Group) => {
  const l = criarPessoa(capa(LUMI, 0x2f7de6));
  l.raiz.position.set(0.9, 0, 0.3);
  l.raiz.rotation.y = 0.1;
  l.aplicar({ ...POSE, boca: 1, alegria: 1, maos: 1, pitch: 0.05 });
  const e = criarPessoa(capa(ELOA, 0xff4a8a));
  e.raiz.position.set(3.0, 0, 0.6);
  e.raiz.rotation.y = -0.2;
  e.aplicar({ ...POSE, boca: 0.9, alegria: 1, medo: 0.1, ergue: 1 });
  const m = criarPessoa(capa(MIGUEL, 0x27a85a));
  m.raiz.position.set(4.9, -0.1, -1.0);
  m.raiz.rotation.y = -0.45;
  m.aplicar({ ...POSE, boca: 0.8, alegria: 1 });
  r.add(l.raiz, e.raiz, m.raiz);
  // Chão
  caixa(r, 0x7cc65a, 40, 0.4, 30, 3, -0.2, -8, 0.1);
  // Arco-íris grande atrás de tudo
  const cores = [0xff3b3b, 0xff8a2b, 0xffd23f, 0x3fdc66, 0x3fb8ff, 0x4a5aff, 0xb566ff];
  cores.forEach((c, i) => {
    const R = 11.5 - i * 0.62;
    for (let k = 0; k < 30; k++) {
      const ang = Math.PI * (k / 29);
      const b = caixa(r, c, 0.9, 0.7, 0.7, 5 + Math.cos(ang) * R, 0.3 + Math.sin(ang) * R * 0.8, -9, 0.6);
      b.rotation.z = ang - Math.PI / 2;
    }
  });
  // A arca ao fundo, à esquerda do arco-íris
  [0xa8743c, 0x9a6a3a, 0xb07e44].forEach((c, k) => caixa(r, c, 9, 0.9, 3.2, 8.2, 0.65 + k * 0.9, -5.2, 0.12));
  caixa(r, 0xb88a52, 4.6, 1.2, 2.2, 8.2, 3.9, -5.2, 0.12);
  const tel = caixa(r, 0x7a3a22, 4.6, 1.5, 1.5, 8.2, 4.9, -5.2, 0.12);
  tel.rotation.x = Math.PI / 4;
  caixa(r, 0x2a1a10, 1.0, 1.4, 0.2, 8.2, 1.4, -3.55, 0.05);
  // Casal de elefantes e casal de girafas
  const bicho = (x: number, z: number, c: number, alto: boolean) => {
    caixa(r, c, 1.6, 1.4, 2.3, x, 1.5, z, 0.12);
    caixa(r, c, 1.1, 1.1, 1.0, x, alto ? 3.9 : 1.9, z + 1.4, 0.12);
    if (alto) caixa(r, c, 0.5, 2.4, 0.5, x, 2.9, z + 1.0, 0.12); else caixa(r, 0x8a939d, 0.45, 1.2, 0.45, x, 1.2, z + 2.0, 0.12);
    for (const [dx, dz] of [[-0.5, -0.7], [0.5, -0.7], [-0.5, 0.7], [0.5, 0.7]]) caixa(r, c, 0.5, 1.0, 0.5, x + dx, 0.5, z + dz, 0.1);
  };
  bicho(7.6, -1.2, 0x9aa3ad, false); bicho(9.4, -2.0, 0x9aa3ad, false);
  bicho(-0.9, -2.6, 0xf2c24a, true); bicho(-2.4, -3.2, 0xf2c24a, true);
};
export const CapaEp16 = () => <Capa fundo="#46a8e8" montar={montar} cam={[3.4, 2.6, 9.8]} alvo={[3.4, 2.5, -1]} fov={46} linhas={["A ARCA", "DE NOÉ!"]} cores={["#ffffff", "#ffd84a"]} lado="esq" />;
