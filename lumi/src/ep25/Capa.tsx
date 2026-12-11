import * as THREE from "three";
import { ELOA, LUMI, MIGUEL, criarPessoa, type Visual } from "../turma/pessoa";
import { criarOvelha } from "../kit/bichos";
import { criarMultidao, pose, visualFigurante } from "../kit/figurantes";
import { Capa, POSE, caixa } from "../clipe/Capas";

// Capa do EP 25 (Lumi na Bíblia): a turma inteira de turbante e mochila, no campo de Canaã, olhando José erguer a túnica de várias cores.
const turista = (v: Visual): Visual => ({ ...v, turbante: 0xf2ead8, mochila: v.mochila ?? 0x8a5a2a });

const montar = (r: THREE.Group) => {
  // Grama, caminho e colinas ao fundo
  caixa(r, 0x6cc04a, 160, 0.6, 120, 6, -0.5, -30, 0.12);
  caixa(r, 0xd9b77a, 160, 0.06, 4, 6, -0.18, -5, 0.1);
  for (let k = 0; k < 50; k++) caixa(r, k % 2 ? 0x7ccf55 : 0x5eb040, 3 + (k % 4), 0.05, 2 + (k % 3), -30 + ((k * 37) % 70), -0.18, -30 + ((k * 13) % 50), 0.1);
  for (let k = 0; k < 40; k++) caixa(r, [0xffe14a, 0xffffff, 0xff7ab8][k % 3], 0.3, 0.3, 0.3, -14 + ((k * 29) % 46), -0.05, -14 + ((k * 11) % 10), 0.3);
  for (const [x, z, w, h] of [[-26, -92, 30, 10], [14, -94, 34, 12], [0, -96, 26, 8]] as const) caixa(r, 0x3f9a4c, w, h, 12, x, h / 2 - 0.4, z, 0.1);
  // José, com a túnica de várias cores erguendo os braços, e Jacó ao lado
  const jose = criarPessoa({ ...visualFigurante("povo", 21), roupaTipo: "vestido", roupa: 0xe24a3a, roupa2: 0xffd84a, perna: 0x2fa0e0, cabelo: 0x2a1a10, barba: undefined, veu: undefined, cajado: false, escala: 1.5 });
  jose.raiz.position.set(17.5, -0.2, -2.5);
  jose.raiz.rotation.y = -0.5;
  jose.aplicar(pose(1, { boca: 0.7, alegria: 1, ergue: 1, olhaY: 0.3 }));
  const jaco = criarPessoa({ ...visualFigurante("povo", 12), roupaTipo: "vestido", roupa: 0x8a6a4a, roupa2: 0xe0c890, perna: 0x8a6a4a, cabelo: 0x6a6a6a, barba: 0xd8d8d8, veu: 0xe0c890, cajado: true, escala: 1.6 });
  jaco.raiz.position.set(21.5, -0.2, -3.6);
  jaco.raiz.rotation.y = -0.8;
  jaco.aplicar(pose(1, { alegria: 0.8, ergue: 0.5, olhaY: 0.2 }));
  r.add(jose.raiz, jaco.raiz);
  // Irmãos ao fundo e ovelhas
  const md = criarMultidao(10, 33);
  r.add(md.raiz);
  md.atualizar((i) => ({ x: -6 + (i % 5) * 3.4, z: -12 - Math.floor(i / 5) * 2.8, y: -0.4, ry: 0.5, bracos: 0.05 }));
  for (const [x, z] of [[-14, -4], [-9, -8], [26, -9]] as const) { const o = criarOvelha(); o.raiz.position.set(x, -0.2, z); o.raiz.rotation.y = 0.6; o.atualizar(1, 0); r.add(o.raiz); }
  // A turma, de boné virado e binóculo, olhando para cima
  const l = criarPessoa(turista(LUMI));
  l.raiz.position.set(3.2, -0.4, 3.4);
  l.raiz.rotation.y = 0.5;
  l.aplicar({ ...POSE, boca: 1, alegria: 1, maos: 1, pitch: -0.15, luz: 1, ergue: 0.6, olhaY: 0.4 });
  const e = criarPessoa(turista(ELOA));
  e.raiz.position.set(6.0, -0.4, 3.9);
  e.raiz.rotation.y = 0.35;
  e.aplicar({ ...POSE, boca: 0.9, alegria: 0.9, ergue: 1, pitch: -0.15, olhaY: 0.4 });
  const m = criarPessoa(turista(MIGUEL));
  m.raiz.position.set(8.8, -0.4, 3.3);
  m.raiz.rotation.y = 0.2;
  m.aplicar({ ...POSE, boca: 0.8, alegria: 0.9, pitch: -0.15, olhaY: 0.4 });
  r.add(l.raiz, e.raiz, m.raiz);
  // Raios de luz e sol
  caixa(r, 0xffd84a, 6, 6, 1.2, -18, 24, -50, 1).rotation.set(0.2, 0.3, 0.4);
  for (let k = 0; k < 5; k++) {
    const luz = new THREE.Mesh(new THREE.BoxGeometry(1.0 + k * 0.5, 30, 0.2), new THREE.MeshBasicMaterial({ color: 0xfff0b0, transparent: true, opacity: 0.2 }));
    luz.position.set(10 + k * 2.4, 12, -4);
    luz.rotation.z = 0.12 - k * 0.06;
    r.add(luz);
  }
};
export const CapaEp25 = () => <Capa fundo="#e0563a" montar={montar} cam={[12, 4.2, 21]} alvo={[13, 2.4, -3]} fov={46} linhas={["A TÚNICA", "COLORIDA!"]} cores={["#ffffff", "#ffd84a"]} lado="esq" />;
