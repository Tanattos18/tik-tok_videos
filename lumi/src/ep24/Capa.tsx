import * as THREE from "three";
import { ELOA, LUMI, MIGUEL, criarPessoa, type Visual } from "../turma/pessoa";
import { criarArvoreGrande } from "../kit/biblico";
import { criarMultidao, pose, visualFigurante } from "../kit/figurantes";
import { Capa, POSE, caixa } from "../clipe/Capas";

// Capa do EP 24 (Lumi na Bíblia): a turma inteira de boné virado e binóculo, na rua de Jericó, olhando para Zaqueu no sicômoro
// e para Jesus, que o chama pelo nome; multidão ao fundo, sob raios de luz do alto.
const turista = (v: Visual): Visual => ({ ...v, boneVirado: 0xe8c55a, binoculo: true });

const montar = (r: THREE.Group) => {
  // Grama, rua, colinas e casas ao fundo
  caixa(r, 0x6cc04a, 160, 0.6, 120, 6, -0.5, -30, 0.12);
  caixa(r, 0xd9b77a, 160, 0.06, 4, 6, -0.18, -5, 0.1);
  for (let k = 0; k < 50; k++) caixa(r, k % 2 ? 0x7ccf55 : 0x5eb040, 3 + (k % 4), 0.05, 2 + (k % 3), -30 + ((k * 37) % 70), -0.18, -30 + ((k * 13) % 50), 0.1);
  for (let k = 0; k < 40; k++) caixa(r, [0xffe14a, 0xffffff, 0xff7ab8][k % 3], 0.3, 0.3, 0.3, -14 + ((k * 29) % 46), -0.05, -14 + ((k * 11) % 10), 0.3);
  for (const [x, z, w, h] of [[-26, -92, 30, 10], [14, -94, 34, 12], [0, -96, 26, 8]] as const) caixa(r, 0x3f9a4c, w, h, 12, x, h / 2 - 0.4, z, 0.1);
  for (let k = 0; k < 6; k++) { caixa(r, [0xf0d9a8, 0xe8c48a, 0xf4e6c4][k % 3], 8, 5, 6, -20 + k * 12, 2.1, -26, 0.1); caixa(r, 0xb8793a, 8.6, 0.5, 6.6, -20 + k * 12, 4.9, -26, 0.1); }
  // O sicômoro com Zaqueu no galho
  const ag = criarArvoreGrande({ h: 7, semente: 0.8 });
  ag.raiz.position.set(14, -0.2, -8);
  r.add(ag.raiz);
  const zaq = criarPessoa({ ...visualFigurante("sabio", 6), roupaTipo: "vestido", roupa: 0x8a3fb8, roupa2: 0xffd84a, perna: 0x8a3fb8, cabelo: 0x2a1a10, barba: undefined, veu: undefined, cajado: false, escala: 1.5 });
  zaq.raiz.position.set(14 + Math.sin(0.8) * 3.0, 3.85 + 0.2, -8 + Math.cos(0.8) * 3.0);
  zaq.raiz.rotation.y = 0.4;
  zaq.aplicar(pose(1, { boca: 0.7, alegria: 1, ergue: 0.9, olhaY: 0.1 }));
  r.add(zaq.raiz);
  // Multidão de pé ao fundo
  const md = criarMultidao(40, 9);
  r.add(md.raiz);
  md.atualizar((i) => ({ x: -12 + (i % 10) * 3.4 + (Math.floor(i / 10) % 2) * 1.5, z: -11 - Math.floor(i / 10) * 2.8, y: -0.4, ry: 0, bracos: 0.2 }));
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
  // Jesus embaixo da árvore, chamando
  const jesus = criarPessoa({ ...visualFigurante("povo", 11), roupaTipo: "vestido", barba: 0x4a3020, veu: undefined, roupa: 0xf4efe2, roupa2: 0x5f7fc8, perna: 0xf4efe2, cabelo: 0x4a3020, escala: 1.6 });
  jesus.raiz.position.set(19.2, -0.2, -3.4);
  jesus.raiz.rotation.y = -0.6;
  jesus.aplicar(pose(1, { fala: 1, boca: 0.5, ergue: 0.6, alegria: 0.7, olhaY: 0.4 }));
  r.add(jesus.raiz);
  // Raios de luz e sol
  caixa(r, 0xffd84a, 6, 6, 1.2, -18, 24, -50, 1).rotation.set(0.2, 0.3, 0.4);
  for (let k = 0; k < 5; k++) {
    const luz = new THREE.Mesh(new THREE.BoxGeometry(1.0 + k * 0.5, 30, 0.2), new THREE.MeshBasicMaterial({ color: 0xfff0b0, transparent: true, opacity: 0.2 }));
    luz.position.set(10 + k * 2.4, 12, -4);
    luz.rotation.z = 0.12 - k * 0.06;
    r.add(luz);
  }
};
export const CapaEp24 = () => <Capa fundo="#3aa0e8" montar={montar} cam={[11, 4.2, 21]} alvo={[12, 2.4, -3]} fov={46} linhas={["ZAQUEU", "NA ÁRVORE!"]} cores={["#ffffff", "#ffd84a"]} lado="esq" />;
