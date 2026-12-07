import * as THREE from "three";
import { ELOA, LUMI, MIGUEL, criarPessoa, type Visual } from "../turma/pessoa";
import { criarBarco } from "../kit/biblico";
import { pose, visualFigurante } from "../kit/figurantes";
import { Capa, POSE, caixa } from "../clipe/Capas";

// Capa do EP 22 (Lumi na Bíblia): a turma inteira de colete salva-vidas num barquinho, ao lado do barco de Jesus, que ergue a mão
// e acalma a tempestade: nuvens escuras de um lado, sol e mar calmo do outro, com raios de luz do alto.
const colete = (v: Visual): Visual => ({ ...v, colete: true });

const montar = (r: THREE.Group) => {
  // Mar (azul com espuma) e colinas ao fundo
  caixa(r, 0x2f8ae0, 140, 0.6, 90, 6, -0.5, -20, 0.12);
  for (let k = 0; k < 40; k++) caixa(r, 0xeaf6ff, 1.2 + (k % 3) * 0.5, 0.2, 0.7, -14 + ((k * 37) % 44), 0.0 + (k % 2) * 0.05, -10 + ((k * 13) % 14) * 1.6, 0.2);
  for (const [x, z, w, h] of [[-22, -50, 28, 8], [14, -52, 32, 10], [0, -54, 24, 6]] as const) caixa(r, 0x3f9a4c, w, h, 12, x, h / 2 - 0.4, z, 0.1);
  // Barquinho da turma
  const bt = new THREE.Group();
  bt.position.set(6.4, 0, 1.4);
  bt.rotation.x = 0.05;
  r.add(bt);
  caixa(bt, 0x8a5a2a, 9, 0.6, 4.2, 0, 0.3, 0);
  for (const sz of [-1, 1]) { caixa(bt, 0x6b4422, 9, 1.3, 0.4, 0, 1.15, sz * 2.1); caixa(bt, 0xff7a1a, 9, 0.18, 0.44, 0, 1.75, sz * 2.1); }
  for (const sx of [-1, 1]) caixa(bt, 0x6b4422, 1.6, 1.7, 4.4, sx * 4.9, 1.15, 0).rotation.z = -sx * 0.3;
  // A turma, de colete, olhando para Jesus
  const l = criarPessoa(colete(LUMI));
  l.raiz.position.set(4.2, 0.6, 1.4);
  l.raiz.rotation.y = 0.35;
  l.aplicar({ ...POSE, boca: 1, alegria: 1, maos: 1, pitch: 0.05, luz: 1, ergue: 0.6 });
  const e = criarPessoa(colete(ELOA));
  e.raiz.position.set(6.4, 0.6, 1.6);
  e.raiz.rotation.y = 0.25;
  e.aplicar({ ...POSE, boca: 0.9, alegria: 0.9, ergue: 1 });
  const m = criarPessoa(colete(MIGUEL));
  m.raiz.position.set(8.5, 0.6, 1.2);
  m.raiz.rotation.y = 0.1;
  m.aplicar({ ...POSE, boca: 0.8, alegria: 0.9 });
  r.add(l.raiz, e.raiz, m.raiz);
  // Barco de Jesus, ao fundo à direita, com Jesus de pé e a mão erguida
  const bj = criarBarco({ comprimento: 14, corVela: 0xf2ead8 });
  bj.raiz.position.set(17, -0.2, -9);
  bj.raiz.rotation.y = -0.35;
  r.add(bj.raiz);
  const jesus = criarPessoa({ ...visualFigurante("povo", 11), roupaTipo: "vestido", barba: 0x4a3020, veu: undefined, roupa: 0xf4efe2, roupa2: 0x5f7fc8, perna: 0xf4efe2, cabelo: 0x4a3020, escala: 1.25 });
  jesus.raiz.position.set(3.4, 0.6, 0);
  jesus.aplicar(pose(1, { fala: 1, boca: 0.4, ergue: 1, alegria: 0.4, olhaY: 0.05 }));
  bj.raiz.add(jesus.raiz);
  // Tempestade que passa: nuvens escuras à esquerda, sol à direita, raios de luz do alto sobre o barco de Jesus
  for (let k = 0; k < 9; k++) caixa(r, 0x4a5568, 7 + (k % 3) * 2, 2.6, 4, -10 + k * 2.6, 17 + (k % 2) * 2, -22, 0.05);
  for (let k = 0; k < 5; k++) caixa(r, 0x6a7588, 5, 2, 3, -6 + k * 3.4, 14.5, -20, 0.05);
  for (let k = 0; k < 14; k++) caixa(r, 0xcfe0ff, 0.08, 2.2, 0.08, -9 + k * 1.7, 11 - (k % 3) * 2, -14, 0.5).rotation.z = 0.15;
  const relamp = caixa(r, 0xfff2a0, 0.5, 4, 0.5, -3.6, 12.5, -21, 1.4);
  relamp.rotation.z = 0.5;
  caixa(r, 0xffd84a, 6, 6, 1.2, 25, 15, -24, 1).rotation.set(0.2, 0.3, 0.4);
  for (let k = 0; k < 5; k++) {
    const luz = new THREE.Mesh(new THREE.BoxGeometry(1.0 + k * 0.5, 30, 0.2), new THREE.MeshBasicMaterial({ color: 0xfff0b0, transparent: true, opacity: 0.2 }));
    luz.position.set(13 + k * 2.4, 12, -7);
    luz.rotation.z = 0.12 - k * 0.06;
    r.add(luz);
  }
};
export const CapaEp22 = () => <Capa fundo="#0e6fb0" montar={montar} cam={[7, 4.2, 17]} alvo={[8, 3.4, -1]} fov={46} linhas={["JESUS", "ACALMA!"]} cores={["#ffffff", "#ffd84a"]} lado="esq" />;
