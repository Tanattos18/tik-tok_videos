import * as THREE from "three";
import { criarPessoa, type Pose, type Visual } from "../turma/pessoa";
import { caixaG, rnd } from "./pecas";

// Gente nas histórias bíblicas (26/11/2026). Dois jeitos:
// 1) criarFigurante(tipo, semente): pessoa completa (mesmo boneco da turma), para quem aparece perto da câmera.
//    Anime com f.aplicar(pose(t, { ... })): pose() já vem com todos os campos zerados.
// 2) criarMultidao(n): dezenas de pessoas simples instanciadas (corpo, cabeça, pano/cabelo e braços), barato no render.
//    A cada quadro: m.atualizar((i) => ({ x, z, ry, pulo, bracos })); bracos 0 = abaixados, 1 = erguidos (festa).

const PELES = [0xc98a5e, 0xd9a07a, 0xa86d48, 0xe0b48e, 0x8a5a3a];
const ROUPAS = [0x7a3aa8, 0x3a6aa8, 0xa8505a, 0x5a8a4a, 0xb88a3a, 0x4a4a8a, 0xd98a3a, 0x3a8a8a];
const PANOS = [0xf2ead8, 0xe0c890, 0xb04848, 0x5a78b0, 0xf5f0e6, 0xcf9a4a];

export type TipoFigurante = "povo" | "mulher" | "soldado" | "pastor" | "sabio" | "crianca";
export const visualFigurante = (tipo: TipoFigurante, s = 1): Visual => {
  const pele = PELES[Math.floor(rnd(s) * PELES.length)], roupa = ROUPAS[Math.floor(rnd(s * 3.1) * ROUPAS.length)], pano = PANOS[Math.floor(rnd(s * 5.7) * PANOS.length)];
  const base: Visual = { pele, cabelo: 0x2a1a10, roupa, roupa2: pano, perna: roupa, tenis: 0x6a4a2a, sola: 0x4a3020, estiloCabelo: "cachos", roupaTipo: "camiseta", estampa: "estrela", corEstampa: pano, semEstampa: true };
  switch (tipo) {
    case "mulher": return { ...base, roupaTipo: "vestido", veu: pano };
    case "soldado": return { ...base, roupa: 0xa8505a, roupa2: 0xc8a050, perna: 0x6a3a2a, chapeu: 0x9a9aa6, barba: rnd(s) > 0.5 ? 0x2a1a10 : undefined };
    case "pastor": return { ...base, roupa: 0x8a6a4a, roupa2: 0xe0c890, perna: 0x8a6a4a, veu: pano, cajado: true, barba: 0x3a2a1e };
    case "sabio": return { ...base, roupa: 0x5a3aa8, roupa2: 0xe8b830, perna: 0x5a3aa8, veu: 0xe8b830, barba: 0xd8d8d8 };
    case "crianca": return { ...base, escala: 0.8 };
    default: return { ...base, barba: rnd(s * 9) > 0.6 ? 0x2a1a10 : undefined, veu: rnd(s * 4) > 0.5 ? pano : undefined };
  }
};
export const pose = (t: number, extra: Partial<Pose> = {}): Pose => ({
  fase: 0, andar: 0, danca: 0, batida: 0, fala: 0, boca: 0, ergue: 0, aceno: 0, piscar: 0, medo: 0, triste: 0, alegria: 0,
  pitch: 0, olhaX: 0, olhaY: 0, luz: 0, t, salto: 0, ...extra,
});
export const criarFigurante = (tipo: TipoFigurante, semente = 1) => criarPessoa(visualFigurante(tipo, semente));

// Multidão instanciada: n pessoas de blocos (≈ 2,9 de altura), com cores sorteadas por semente
export const criarMultidao = (n: number, semente = 7) => {
  const raiz = new THREE.Group();
  const mat = () => new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x222222, emissiveIntensity: 0.1 });
  const partes = {
    corpo: new THREE.InstancedMesh(caixaG(0.9, 1.4, 0.6), mat(), n),
    cabeca: new THREE.InstancedMesh(caixaG(0.8, 0.78, 0.76), mat(), n),
    pano: new THREE.InstancedMesh(caixaG(0.88, 0.36, 0.84), mat(), n),
    pernas: new THREE.InstancedMesh(caixaG(0.8, 0.7, 0.5), mat(), n),
    bracoE: new THREE.InstancedMesh(caixaG(0.3, 1.1, 0.3), mat(), n),
    bracoD: new THREE.InstancedMesh(caixaG(0.3, 1.1, 0.3), mat(), n),
  };
  const c = new THREE.Color();
  for (let i = 0; i < n; i++) {
    const s = semente + i * 1.37, roupa = ROUPAS[Math.floor(rnd(s) * ROUPAS.length)], pele = PELES[Math.floor(rnd(s * 2.3) * PELES.length)], pano = PANOS[Math.floor(rnd(s * 4.1) * PANOS.length)];
    partes.corpo.setColorAt(i, c.set(roupa)); partes.cabeca.setColorAt(i, c.set(pele)); partes.pano.setColorAt(i, c.set(pano));
    partes.pernas.setColorAt(i, c.set(roupa).multiplyScalar(0.8)); partes.bracoE.setColorAt(i, c.set(roupa)); partes.bracoD.setColorAt(i, c.set(roupa));
  }
  Object.values(partes).forEach((m) => { m.frustumCulled = false; raiz.add(m); });
  const m4 = new THREE.Matrix4(), base = new THREE.Matrix4(), local = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), um = new THREE.Vector3(1, 1, 1);
  const por = (im: THREE.InstancedMesh, i: number, x: number, y: number, z: number, rx = 0, rz = 0) => {
    local.compose(v.set(x, y, z), q.setFromEuler(e.set(rx, 0, rz)), um);
    im.setMatrixAt(i, m4.multiplyMatrices(base, local));
  };
  const atualizar = (pos: (i: number) => { x: number; z: number; ry?: number; pulo?: number; bracos?: number; andar?: number; y?: number }) => {
    for (let i = 0; i < n; i++) {
      const p = pos(i), anda = p.andar ?? 0, ph = i * 0.7;
      base.compose(v.set(p.x, (p.y ?? 0) + (p.pulo ?? 0), p.z), q.setFromEuler(e.set(0, p.ry ?? 0, 0)), um);
      const passo = Math.sin(ph + (p.x + p.z) * 1.3) * 0.25 * anda;
      por(partes.pernas, i, 0, 0.35, 0, passo);
      por(partes.corpo, i, 0, 1.4, 0);
      por(partes.cabeca, i, 0, 2.5, 0);
      por(partes.pano, i, 0, 2.86, 0);
      const ergue = (p.bracos ?? 0) * 2.6;
      por(partes.bracoE, i, -0.6, 1.6 + ergue * 0.25, 0, -passo, -ergue * 0.55 - 0.05);
      por(partes.bracoD, i, 0.6, 1.6 + ergue * 0.25, 0, passo, ergue * 0.55 + 0.05);
    }
    Object.values(partes).forEach((m) => { m.instanceMatrix.needsUpdate = true; });
  };
  atualizar((i) => ({ x: i * 1.5, z: 0 }));
  return { raiz, atualizar };
};
