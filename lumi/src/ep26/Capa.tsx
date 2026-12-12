import * as THREE from "three";
import { ELOA, LUMI, MIGUEL, criarPessoa, type Visual } from "../turma/pessoa";
import { criarBurrinho } from "../kit/bichos";
import { criarPalmeira } from "../kit/biblico";
import { pose, visualFigurante } from "../kit/figurantes";
import { Capa, POSE, caixa } from "../clipe/Capas";

// Capa do EP 26 (Lumi na Bíblia): a turma inteira de chapéu de sol e kit de primeiros socorros, na estrada de Jericó, vendo o samaritano cuidar do homem ferido.
const turista = (v: Visual): Visual => ({ ...v, chapeu: 0xf2d27a, mochila: 0xe24a3a });

const montar = (r: THREE.Group) => {
  // Grama, caminho e colinas ao fundo
  caixa(r, 0xb59a62, 160, 0.6, 120, 6, -0.5, -30, 0.12);
  caixa(r, 0xd9b77a, 160, 0.06, 4, 6, -0.18, -5, 0.1);
  for (let k = 0; k < 50; k++) caixa(r, k % 2 ? 0x7ccf55 : 0x5eb040, 3 + (k % 4), 0.05, 2 + (k % 3), -30 + ((k * 37) % 70), -0.18, -30 + ((k * 13) % 50), 0.1);
  for (let k = 0; k < 40; k++) caixa(r, [0xffe14a, 0xffffff, 0xff7ab8][k % 3], 0.3, 0.3, 0.3, -14 + ((k * 29) % 46), -0.05, -14 + ((k * 11) % 10), 0.3);
  for (const [x, z, w, h] of [[-26, -92, 30, 10], [14, -94, 34, 12], [0, -96, 26, 8]] as const) caixa(r, 0x3f9a4c, w, h, 12, x, h / 2 - 0.4, z, 0.1);
  // Samaritano cuidando do homem ferido, com o burrinho ao lado
  const homem = criarPessoa({ ...visualFigurante("povo", 21), estiloCabelo: "bone" as const, roupaTipo: "vestido", roupa: 0xc9b48a, roupa2: 0xa8946a, perna: 0xc9b48a, cabelo: 0x2a1a10, barba: undefined, veu: undefined, cajado: false, escala: 1.4 });
  homem.raiz.position.set(17.5, -0.05, -3.2);
  homem.raiz.rotation.set(0, 0, Math.PI / 2);
  homem.aplicar(pose(1, { triste: 0.6 }));
  caixa(r, 0xffffff, 0.7, 0.6, 1.7, 17.5, 0.55, -3.2, 0.1);
  const sam = criarPessoa({ ...visualFigurante("povo", 33), estiloCabelo: "bone" as const, roupaTipo: "vestido", roupa: 0xd9742a, roupa2: 0xf2d27a, perna: 0xd9742a, cabelo: 0x2a1a10, barba: 0x2a1a10, veu: 0xf2d27a, cajado: false, escala: 1.7 });
  sam.raiz.position.set(20.5, -0.2, -2.6);
  sam.raiz.rotation.y = -1.2;
  sam.aplicar(pose(1, { alegria: 0.8, ergue: 0.6, olhaY: -0.4, boca: 0.3 }));
  const burro = criarBurrinho();
  burro.raiz.position.set(25.5, -0.2, -5);
  burro.raiz.rotation.y = -0.9;
  burro.atualizar(1, 0);
  r.add(homem.raiz, sam.raiz, burro.raiz);
  for (const [x, z] of [[-14, -6], [-9, -10]] as const) { const pm = criarPalmeira({ h: 8, semente: x }); pm.position.set(x, -0.2, z); r.add(pm); }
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
export const CapaEp26 = () => <Capa fundo="#1f9a8a" montar={montar} cam={[12, 4.2, 21]} alvo={[13, 2.4, -3]} fov={46} linhas={["O BOM", "SAMARITANO!"]} cores={["#ffffff", "#ffd84a"]} lado="esq" />;
