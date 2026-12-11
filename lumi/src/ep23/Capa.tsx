import * as THREE from "three";
import { ELOA, LUMI, MIGUEL, criarPessoa, type Visual } from "../turma/pessoa";
import { criarArvoreGrande } from "../kit/biblico";
import { criarMultidao, pose, visualFigurante } from "../kit/figurantes";
import { Capa, POSE, caixa } from "../clipe/Capas";

// Capa do EP 23 (Lumi na Bíblia): a turma inteira de chapéu de piquenique e cesta, na grama, diante de Jesus, que ergue os cinco pães
// de cevada e os dois peixinhos; doze cestos cheios ao lado e a multidão sentada ao fundo, sob raios de luz do alto.
const turista = (v: Visual): Visual => ({ ...v, chapeu: 0xe8c55a });
const cesta = (pai: THREE.Object3D, x: number, y: number, z: number, s = 1) => {
  const c = new THREE.Group();
  c.position.set(x, y, z);
  c.scale.setScalar(s);
  caixa(c, 0xb8883e, 1.0, 0.7, 0.8, 0, 0, 0);
  caixa(c, 0x8a5e24, 1.1, 0.1, 0.9, 0, 0.38, 0);
  caixa(c, 0xe0aa55, 0.9, 0.35, 0.7, 0, 0.6, 0);
  caixa(c, 0x8a5e24, 0.08, 0.6, 0.08, -0.42, 0.7, 0); caixa(c, 0x8a5e24, 0.08, 0.6, 0.08, 0.42, 0.7, 0); caixa(c, 0x8a5e24, 0.92, 0.08, 0.08, 0, 1.0, 0);
  pai.add(c);
  return c;
};

const montar = (r: THREE.Group) => {
  // Grama, areia, mar e colinas ao fundo
  caixa(r, 0x6cc04a, 160, 0.6, 90, 6, -0.5, -20, 0.12);
  for (let k = 0; k < 50; k++) caixa(r, k % 2 ? 0x7ccf55 : 0x5eb040, 3 + (k % 4), 0.05, 2 + (k % 3), -30 + ((k * 37) % 70), -0.18, -30 + ((k * 13) % 50), 0.1);
  for (let k = 0; k < 40; k++) caixa(r, [0xffe14a, 0xffffff, 0xff7ab8][k % 3], 0.3, 0.3, 0.3, -14 + ((k * 29) % 46), -0.05, -8 + ((k * 11) % 20), 0.3);
  caixa(r, 0x3fa8e6, 160, 0.4, 30, 6, -0.4, -70, 0.15);
  for (const [x, z, w, h] of [[-26, -92, 30, 10], [14, -94, 34, 12], [0, -96, 26, 8]] as const) caixa(r, 0x3f9a4c, w, h, 12, x, h / 2 - 0.4, z, 0.1);
  const ag = criarArvoreGrande({ h: 8, semente: 5 });
  ag.raiz.position.set(30, -0.2, -22);
  r.add(ag.raiz);
  // Multidão sentada ao fundo
  const md = criarMultidao(40, 9);
  r.add(md.raiz);
  md.atualizar((i) => ({ x: -12 + (i % 10) * 3.4 + (Math.floor(i / 10) % 2) * 1.5, z: -9 - Math.floor(i / 10) * 2.8, y: -0.4 - 0.7, ry: 0, bracos: 0.3 }));
  // A turma, de chapéu e com a cesta, olhando para Jesus
  const l = criarPessoa(turista(LUMI));
  l.raiz.position.set(6.6, -0.4, 3.4);
  l.raiz.rotation.y = 0.45;
  l.aplicar({ ...POSE, boca: 1, alegria: 1, maos: 1, pitch: 0.05, luz: 1, ergue: 0.6 });
  const e = criarPessoa(turista(ELOA));
  e.raiz.position.set(9.0, -0.4, 3.8);
  e.raiz.rotation.y = 0.3;
  e.aplicar({ ...POSE, boca: 0.9, alegria: 0.9, ergue: 1 });
  const m = criarPessoa(turista(MIGUEL));
  m.raiz.position.set(11.4, -0.4, 3.2);
  m.raiz.rotation.y = 0.1;
  m.aplicar({ ...POSE, boca: 0.8, alegria: 0.9 });
  for (const p of [l, e, m]) cesta(p.raiz, 1.0, 0.9, 0.3);
  r.add(l.raiz, e.raiz, m.raiz);
  // Morrinho com Jesus de pé, os braços erguidos, e a mesa com os cinco pães e os dois peixinhos
  caixa(r, 0x5fae45, 16, 1.2, 11, 15, 0.2, -6, 0.15);
  caixa(r, 0x5aa840, 11, 1.2, 7.5, 15, 1.4, -6, 0.15);
  const jesus = criarPessoa({ ...visualFigurante("povo", 11), roupaTipo: "vestido", barba: 0x4a3020, veu: undefined, roupa: 0xf4efe2, roupa2: 0x5f7fc8, perna: 0xf4efe2, cabelo: 0x4a3020, escala: 1.7 });
  jesus.raiz.position.set(17, 2.0, -5.6);
  jesus.raiz.rotation.y = -0.25;
  jesus.aplicar(pose(1, { fala: 1, boca: 0.4, ergue: 1, alegria: 0.6, olhaY: 0.05 }));
  r.add(jesus.raiz);
  caixa(r, 0xa86a2a, 3.8, 1.0, 1.6, 12.4, 0.1, -2.4);
  caixa(r, 0xf4efe2, 4.0, 0.12, 1.8, 12.4, 0.64, -2.4);
  for (let i = 0; i < 5; i++) caixa(r, 0xd9a14a, 0.7, 0.45, 0.55, 11.1 + i * 0.55, 0.95, -2.4, 0.3);
  for (let i = 0; i < 2; i++) caixa(r, 0x6aa8c8, 0.95, 0.28, 0.42, 13.4 + i * 0.35, 0.85, -2.7 + i * 0.6, 0.3);
  // Doze cestos cheios
  for (let i = 0; i < 12; i++) cesta(r, 18.2 + (i % 6) * 1.8, 0.0, -1.6 - Math.floor(i / 6) * 1.9);
  // Raios de luz e sol
  caixa(r, 0xffd84a, 6, 6, 1.2, -18, 24, -50, 1).rotation.set(0.2, 0.3, 0.4);
  for (let k = 0; k < 5; k++) {
    const luz = new THREE.Mesh(new THREE.BoxGeometry(1.0 + k * 0.5, 30, 0.2), new THREE.MeshBasicMaterial({ color: 0xfff0b0, transparent: true, opacity: 0.2 }));
    luz.position.set(12 + k * 2.4, 12, -4);
    luz.rotation.z = 0.12 - k * 0.06;
    r.add(luz);
  }
};
export const CapaEp23 = () => <Capa fundo="#3aa0e8" montar={montar} cam={[10, 4.6, 16]} alvo={[10, 3.4, -1]} fov={46} linhas={["5 PÃES", "2 PEIXES!"]} cores={["#ffffff", "#ffd84a"]} lado="esq" />;
