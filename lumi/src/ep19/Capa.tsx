import * as THREE from "three";
import { ELOA, LUMI, MIGUEL, criarPessoa, type Visual } from "../turma/pessoa";
import { Capa, POSE, caixa } from "../clipe/Capas";

// Capa do EP 19 (Lumi na Bíblia): a turma inteira de turista (boné de aventureiro e mochila) diante das muralhas de Jericó caindo,
// com o Josué de braços para cima, os sacerdotes tocando as trombetas e poeira no ar.
const JOSUE: Visual = { pele: 0xc98a5e, cabelo: 0x3a2a1e, roupa: 0xa83a3a, roupa2: 0xe8dcc0, perna: 0xa83a3a, tenis: 0x6a4a2a, sola: 0x4a3420, estiloCabelo: "bone", acessorio: 0xe8dcc0, roupaTipo: "vestido", estampa: "estrela", corEstampa: 0, semEstampa: true, barba: 0x3a2a1e, veu: 0xe8dcc0, escala: 1.2 };
const PEDRAS = [0xcdb894, 0xbfa97f, 0xd8c6a2, 0xc4ae88];

const montar = (r: THREE.Group) => {
  const l = criarPessoa({ ...LUMI, chapeu: 0xc9a85a });
  l.raiz.position.set(4.2, 0, 1.2);
  l.raiz.rotation.y = 0.1;
  l.aplicar({ ...POSE, boca: 1, alegria: 1, maos: 1, pitch: 0.05, luz: 1, ergue: 0.6 });
  const e = criarPessoa({ ...ELOA, chapeu: 0xc9a85a, mochila: 0xd9553a, lanterna: true });
  e.raiz.position.set(6.3, 0, 1.6);
  e.raiz.rotation.y = -0.2;
  e.aplicar({ ...POSE, boca: 0.9, alegria: 1, medo: 0.1, ergue: 1 });
  const m = criarPessoa({ ...MIGUEL, chapeu: 0xc9a85a, mochila: 0x3a6ad9, lanterna: true });
  m.raiz.position.set(8.3, 0, 0.8);
  m.raiz.rotation.y = -0.4;
  m.aplicar({ ...POSE, boca: 0.8, alegria: 1, medo: 0.1 });
  const j = criarPessoa(JOSUE);
  j.raiz.position.set(0.2, 0, -2.4);
  j.aplicar({ ...POSE, boca: 0.7, alegria: 1, ergue: 1, maos: 1 });
  r.add(l.raiz, e.raiz, m.raiz, j.raiz);
  const cx = 4.0;
  // Chão de areia
  caixa(r, 0xe2c48e, 60, 0.4, 40, cx, -0.2, -8, 0.1);
  // Muralha desabando ao fundo: lajes tombadas para a frente e pedaços no chão
  for (let k = 0; k < 7; k++) {
    const x = cx - 13 + k * 4.4;
    const tomba = k % 3 === 0 ? 0 : 0.6 + (k % 3) * 0.3;
    const laje = caixa(r, PEDRAS[k % 4], 4.3, 9.5, 2.6, x, 4.4 - tomba * 1.4, -10 + tomba * 2.2, 0.1);
    laje.rotation.x = tomba;
    caixa(r, PEDRAS[(k + 1) % 4], 4.3, 1.1, 2.6, x, 9.8 - tomba * 3.2, -10 + tomba * 5.2, 0.1).rotation.x = tomba;
  }
  for (let k = 0; k < 16; k++) {
    const s = 0.8 + (k % 4) * 0.45;
    const p = caixa(r, PEDRAS[k % 4], s, s * 0.8, s, cx - 12 + ((k * 37) % 25), s * 0.4, -6.5 + ((k * 13) % 7) * 0.5, 0.1);
    p.rotation.y = k;
  }
  // Poeira subindo (nuvens de cubos claros)
  for (let k = 0; k < 26; k++) {
    const s = 1.2 + (k % 5) * 0.7;
    const p = new THREE.Mesh(new THREE.BoxGeometry(s, s, s), new THREE.MeshBasicMaterial({ color: 0xf2e6c8, transparent: true, opacity: 0.5 }));
    p.position.set(cx - 13 + ((k * 29) % 27), 2.2 + (k % 6) * 1.5, -7.5 + (k % 3));
    p.rotation.set(k, k * 2, 0);
    r.add(p);
  }
  // Sacerdotes com trombetas de chifre
  for (let k = 0; k < 4; k++) {
    const sac = criarPessoa({ ...JOSUE, roupa: 0xf6ead2, roupa2: 0xe8b830, perna: 0xf6ead2, veu: 0xf6ead2, escala: 1.1 });
    sac.raiz.position.set(cx - 5.2 + k * 2.1, 0, -4.2);
    sac.raiz.rotation.y = 0.15;
    sac.aplicar({ ...POSE, boca: 0.9, alegria: 1, ergue: 0.9 });
    r.add(sac.raiz);
    const ch = new THREE.Group();
    caixa(ch, 0xd8c8a0, 0.3, 0.3, 0.9, 0, 0, 0.45);
    caixa(ch, 0xc4ae7c, 0.42, 0.42, 0.9, 0, 0.1, 1.3);
    caixa(ch, 0x8a6a40, 0.62, 0.62, 0.7, 0, 0.35, 2.0);
    ch.position.set(sac.raiz.position.x + 0.3, 3.0, -3.4);
    ch.rotation.x = -0.6;
    r.add(ch);
  }
  // Raios de luz do alto (Deus sem rosto)
  for (let k = 0; k < 4; k++) {
    const luz = new THREE.Mesh(new THREE.BoxGeometry(1.2 + k * 0.5, 22, 0.2), new THREE.MeshBasicMaterial({ color: 0xfff0b0, transparent: true, opacity: 0.2 }));
    luz.position.set(cx - 7 + k * 5, 11, -9);
    luz.rotation.z = 0.12 - k * 0.07;
    r.add(luz);
  }
};
export const CapaEp19 = () => <Capa fundo="#d8892f" montar={montar} cam={[4.2, 3.2, 13.5]} alvo={[4.0, 2.8, -1]} fov={46} linhas={["MURALHAS", "CAÍRAM!"]} cores={["#ffffff", "#ffd84a"]} lado="esq" />;
