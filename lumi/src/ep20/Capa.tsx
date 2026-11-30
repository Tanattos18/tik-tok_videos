import * as THREE from "three";
import { ELOA, LUMI, MIGUEL, criarPessoa, type Visual } from "../turma/pessoa";
import { criarFigurante } from "../kit/figurantes";
import { criarEstabulo } from "../kit/biblico";
import { criarOvelha } from "../kit/bichos";
import { Capa, POSE, caixa } from "../clipe/Capas";

// Capa do EP 20 (Lumi na Bíblia): a turma inteira de touca e cachecol diante do estábulo de Belém, com o bebê Jesus na manjedoura,
// a luz da estrela, os anjos de luz no céu (sem rosto) e um pastor com uma ovelha.
const frio = (v: Visual, touca: number, cachecol: number): Visual => ({ ...v, touca, cachecol });

const anjoLuz = (r: THREE.Group, x: number, y: number, z: number, s: number) => {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.scale.setScalar(s);
  r.add(g);
  caixa(g, 0xfff4d0, 1.0, 1.7, 0.6, 0, 0, 0, 1);
  caixa(g, 0xffe28a, 0.8, 0.8, 0.7, 0, 1.3, 0, 1);
  caixa(g, 0xffd84a, 1.0, 0.1, 1.0, 0, 1.9, 0, 1);
  for (const sg of [-1, 1]) for (let k = 0; k < 3; k++) caixa(g, 0xffffff, 1.3 - k * 0.25, 0.4, 0.12, sg * (0.95 + k * 0.4), 0.5 - k * 0.38, -0.2, 1).rotation.z = sg * (0.4 - k * 0.1);
};

const montar = (r: THREE.Group) => {
  const l = criarPessoa(frio(LUMI, 0xd9423a, 0xffd84a));
  l.raiz.position.set(4.2, 0, 1.4);
  l.raiz.rotation.y = -0.15;
  l.aplicar({ ...POSE, boca: 1, alegria: 1, maos: 1, pitch: 0.05, luz: 1, ergue: 0.6 });
  const e = criarPessoa(frio(ELOA, 0xff74b8, 0x46a6ff));
  e.raiz.position.set(6.4, 0, 1.8);
  e.raiz.rotation.y = -0.3;
  e.aplicar({ ...POSE, boca: 0.9, alegria: 1, ergue: 1 });
  const m = criarPessoa(frio(MIGUEL, 0x3a6ad9, 0xff9a3a));
  m.raiz.position.set(8.4, 0, 1.0);
  m.raiz.rotation.y = -0.5;
  m.aplicar({ ...POSE, boca: 0.8, alegria: 1 });
  r.add(l.raiz, e.raiz, m.raiz);
  // Chão do campo à noite
  caixa(r, 0x2f6a4c, 70, 0.4, 44, 4, -0.2, -10, 0.1);
  // Estábulo com a manjedoura, o menino e a luz
  const est = criarEstabulo({ w: 12, d: 8, h: 6 });
  est.raiz.position.set(2.0, 0, -6);
  r.add(est.raiz);
  const bebe = new THREE.Group();
  bebe.position.set(2.0, 2.0, -5.5);
  r.add(bebe);
  caixa(bebe, 0xf4ecd8, 1.7, 0.45, 0.75, 0.15, 0.22, 0, 0.6);
  caixa(bebe, 0xe0b48e, 0.62, 0.55, 0.6, -0.78, 0.5, 0, 0.6);
  caixa(bebe, 0xf4ecd8, 0.66, 0.2, 0.64, -0.78, 0.8, 0, 0.6);
  const brilho = new THREE.PointLight(0xffe9a8, 90, 30, 1.3);
  brilho.position.set(2.0, 4.5, -3);
  r.add(brilho);
  // Raios da estrela de Belém descendo sobre o estábulo
  for (let k = 0; k < 5; k++) {
    const luz = new THREE.Mesh(new THREE.BoxGeometry(0.9 + k * 0.4, 26, 0.2), new THREE.MeshBasicMaterial({ color: 0xfff0b0, transparent: true, opacity: 0.2 }));
    luz.position.set(-1 + k * 2.4, 14, -6.5);
    luz.rotation.z = 0.1 - k * 0.05;
    r.add(luz);
  }
  // Anjos de luz no céu
  [[-4, 9.6, -10, 1.3], [0.5, 11, -11, 1.5], [6, 9.8, -10, 1.3], [10, 11, -11, 1.2], [-1.5, 8.6, -8, 1.0], [8, 8.4, -8, 1.0]].forEach(([x, y, z, s]) => anjoLuz(r, x, y, z, s));
  // Pastor e ovelhas
  const p = criarFigurante("pastor", 11);
  p.raiz.position.set(11.4, 0, -3.2);
  p.raiz.rotation.y = -0.9;
  p.aplicar({ ...POSE, boca: 0.4, alegria: 1, ergue: 0.8 });
  r.add(p.raiz);
  for (const [x, z, ry] of [[-6.2, -1.5, 0.5], [-8.4, -4, 0.9]] as const) { const o = criarOvelha(); o.raiz.position.set(x, 0, z); o.raiz.rotation.y = ry; r.add(o.raiz); }
  // Estrelas pequenas
  for (let k = 0; k < 22; k++) caixa(r, 0xffffff, 0.22, 0.22, 0.22, -14 + ((k * 37) % 40) * 0.8, 9 + ((k * 13) % 9), -14, 1);
};
export const CapaEp20 = () => <Capa fundo="#17297a" montar={montar} cam={[4.4, 3.4, 14.5]} alvo={[4.2, 3.4, -1]} fov={46} linhas={["NASCEU", "JESUS!"]} cores={["#ffffff", "#ffd84a"]} lado="esq" />;
