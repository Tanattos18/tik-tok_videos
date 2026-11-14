import * as THREE from "three";
import { ELOA, criarPessoa } from "../turma/pessoa";
import { Capa, POSE } from "../clipe/Capas";

// Capa do EP 12: a Eloá de boca aberta de alegria, braços para cima, com os balões coloridos da festa
const montar = (r: THREE.Group) => {
  const e = criarPessoa(ELOA);
  e.raiz.rotation.y = 0.15;
  e.aplicar({ ...POSE, boca: 1, alegria: 1, maos: 1, pitch: 0.05 });
  r.add(e.raiz);
  const cores = [0xff4a4a, 0xffd23f, 0x3fdc66, 0x3d8bff, 0xff74c6];
  const lugares: [number, number, number][] = [[-2.2, 3.4, -0.6], [2.0, 3.6, -0.4], [-1.6, 1.6, 0.2], [2.3, 1.9, 0.1], [0.3, 4.3, -1.4]];
  lugares.forEach(([x, y, z], k) => {
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.62, 24, 16), new THREE.MeshLambertMaterial({ color: cores[k], emissive: cores[k], emissiveIntensity: 0.25 }));
    b.scale.set(1, 1.2, 1);
    b.position.set(x, y, z);
    r.add(b);
    const fio = new THREE.Mesh(new THREE.BoxGeometry(0.03, 1.4, 0.03), new THREE.MeshBasicMaterial({ color: 0xffffff }));
    fio.position.set(x, y - 1.45, z);
    r.add(fio);
  });
};
export const CapaEp12 = () => <Capa fundo="#ff5fa2" montar={montar} cam={[0.2, 2.2, 6.2]} alvo={[0.1, 2.0, 0]} fov={44} linhas={["AVENTURA!"]} cores={["#ffd84a"]} lado="esq" />;
