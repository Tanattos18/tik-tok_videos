import * as THREE from "three";
import { ELOA, LUMI, MIGUEL, criarPessoa, type Visual } from "../turma/pessoa";
import { Capa, POSE, caixa } from "../clipe/Capas";

// Capa do EP 18 (Lumi na Bíblia): a turma inteira de turista (capacete de explorador e lanterna) na cova dos leões,
// com o Daniel de braços para cima no meio da luz do anjo e os leões deitadinhos.
const DANIEL: Visual = { pele: 0xc98a5e, cabelo: 0x3a2a1e, roupa: 0x3d6ad9, roupa2: 0xe8dcc0, perna: 0x3d6ad9, tenis: 0x6a4a2a, sola: 0x4a3420, estiloCabelo: "bone", acessorio: 0xe8dcc0, roupaTipo: "vestido", estampa: "estrela", corEstampa: 0, semEstampa: true, barba: 0x3a2a1e, veu: 0xe8dcc0, escala: 1.2 };

const leao = (r: THREE.Group, x: number, z: number, giro: number, k: number) => {
  const g = new THREE.Group();
  const pel = [0xd9a24a, 0xc8903a, 0xe0b05a][k], juba = [0x8a5a2a, 0x6a4020, 0x9a6a30][k];
  caixa(g, pel, 1.6, 1.0, 3.2, 0, 0.6, 0);
  for (const [px, pz] of [[-0.55, 1.1], [0.55, 1.1], [-0.55, -1.1], [0.55, -1.1]]) caixa(g, pel, 0.5, 0.5, 0.5, px, 0.25, pz);
  caixa(g, juba, 2.3, 2.1, 1.0, 0, 1.1, 1.7);
  caixa(g, pel, 1.35, 1.15, 1.2, 0, 0.8, 2.3);
  caixa(g, 0xf5e6c8, 0.9, 0.5, 0.45, 0, 0.5, 2.9);
  caixa(g, 0x2a1a10, 0.3, 0.2, 0.1, 0, 0.75, 3.15);
  for (const s of [-1, 1]) caixa(g, 0x1a1010, 0.2, 0.2, 0.1, s * 0.38, 1.15, 2.92);
  caixa(g, pel, 0.3, 0.3, 1.8, 0.7, 0.4, -2.0);
  g.position.set(x, 0, z);
  g.rotation.y = giro;
  r.add(g);
};

const montar = (r: THREE.Group) => {
  const l = criarPessoa({ ...LUMI, chapeu: 0xd9c98a });
  l.raiz.position.set(4.2, 0, 1.0);
  l.raiz.rotation.y = 0.1;
  l.aplicar({ ...POSE, boca: 1, alegria: 1, maos: 1, pitch: 0.05, luz: 1, ergue: 0.6 });
  const e = criarPessoa({ ...ELOA, chapeu: 0xc9b27a, lanterna: true });
  e.raiz.position.set(6.3, 0, 1.4);
  e.raiz.rotation.y = -0.2;
  e.aplicar({ ...POSE, boca: 0.9, alegria: 1, medo: 0.1, ergue: 1 });
  const m = criarPessoa({ ...MIGUEL, chapeu: 0xc9b27a, lanterna: true });
  m.raiz.position.set(8.3, 0, 0.6);
  m.raiz.rotation.y = -0.4;
  m.aplicar({ ...POSE, boca: 0.8, alegria: 1, medo: 0.1 });
  const d = criarPessoa(DANIEL);
  d.raiz.position.set(0.4, 0, -3.0);
  d.aplicar({ ...POSE, boca: 0.7, alegria: 1, ergue: 1, maos: 1 });
  r.add(l.raiz, e.raiz, m.raiz, d.raiz);
  const cx = 4.0;
  // Cova: paredes de pedra, fundo escuro e chão de terra
  for (const s of [-1, 1]) caixa(r, 0x8a7660, 3.4, 11, 10, cx + s * 11, 5.4, -8, 0.1);
  caixa(r, 0x4a3f33, 30, 11, 1.4, cx, 5.4, -11, 0.1);
  caixa(r, 0x7a6a50, 34, 0.4, 30, cx, -0.2, -4, 0.1);
  caixa(r, 0x6a5a46, 34, 2.4, 14, cx, 12, -6, 0.1);
  // Luz do anjo (coluna dourada) atrás de Daniel
  const luz = new THREE.Mesh(new THREE.BoxGeometry(4.4, 12, 3), new THREE.MeshBasicMaterial({ color: 0xfff0b0, transparent: true, opacity: 0.55 }));
  luz.position.set(0.4, 6, -6.0);
  r.add(luz);
  // Leões deitados e quietinhos
  leao(r, -3.6, -2.4, 0.9, 0);
  leao(r, 4.2, -5.6, -0.7, 1);
  leao(r, -2.4, -6.4, 0.4, 2);
};
export const CapaEp18 = () => <Capa fundo="#c8892f" montar={montar} cam={[4.2, 3.0, 12.5]} alvo={[4.0, 2.3, -1]} fov={46} linhas={["LEÕES", "QUIETOS!"]} cores={["#ffffff", "#ffd84a"]} lado="esq" />;
