import { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, Composition, useCurrentFrame, useVideoConfig, random } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { fazerCamera, cortesDe, type Cena } from "../../../base/camera";
import { janela, liso } from "../../../base/mat";
import { TAU, cada, curva, luzes, material, pontos, texPonto } from "../../../base/tres";
import { AMARELO, Audios, AZUL, Escuro, Fim, Frases, Gancho, LARANJA, Legenda, Rotulo, fazerBlocos, type Fr, type Palavra, type Rot } from "../../../base/ui";
import transcript from "../public/transcript.json";

const DURACAO = 118;
const Y2 = 400;
const Y3 = 800;
const CENAS: Cena[] = [
  { cena: 2, ks: [[0, -4, Y2 - 2, 25, 0, Y2 - 2, 0, 34], [9.4, 3, Y2 + 1, 26, 0, Y2, 0, 34]] },
  { cena: 1, ks: [[9.4, -2, 7, 92, 0, 7, 0, 34], [18.1, -8, 13, 52, -8, 12.5, 0, 34], [20.8, 11, 3, 52, 10, 3, 0, 34], [24.6, 2, 7, 90, 0, 7, 0, 34], [34.4, 0, 7, 86, 0, 7, 0, 34]] },
  { cena: 2, ks: [[34.4, 2, Y2 + 2, 28, 0, Y2 + 1, 0, 34], [52.5, -3, Y2 + 1, 24, 0, Y2, 0, 34], [56.3, 2, Y2 - 1, 22, 0, Y2 - 2, 0, 34], [67.9, -3, Y2 - 2, 26, 0, Y2 - 2, 0, 34]] },
  { cena: 1, ks: [[67.9, -2, 7, 84, 0, 7, 0, 34], [72.2, 8, 3, 54, 9, 3, 0, 34]] },
  { cena: 3, ks: [[72.2, 4, Y3 + 5, 48, -1, Y3, 0, 34], [85.3, -4, Y3 + 4, 48, 0, Y3, 0, 34], [88.5, -2, Y3 + 4, 50, 0, Y3 + 1, 0, 34]] },
  { cena: 1, ks: [[88.5, 2, 7, 90, 0, 7, 0, 34], [99.9, 0, 7, 84, 0, 7, 0, 34], [107.6, 2, 7, 86, 0, 7, 0, 34], [112.4, -2, 7, 84, 0, 7, 0, 34], [118.5, 2, 7, 90, 0, 7, 0, 34]] },
];
const estado = fazerCamera(CENAS);
// Direção do fluido: troca no inverno, depois de 103.7
const inverso = (t: number) => liso(t, 103.7, 105.6);

// Circuito: unidade de dentro (x<0, alto), atravessa a parede (x=0), unidade de fora (x>0, baixo)
const CIRC = curva(
  [[-13, 14, 1], [-3, 14, 1], [-1, 14, 1], [1, 13, 1], [2, 8, 1], [4, 3, 1], [7, 1.8, 1], [10, 1.8, 1], [15, 3.5, 1], [15, 6, 1], [9, 6.5, 1], [5, 4.6, 1], [3.2, 9, 1], [1, 12, 1], [-1, 12, 1], [-3, 12, 1], [-13, 12, 1]],
  true,
  0.4,
);

const construir = (gl: THREE.WebGLRenderer) => {
  const pm = new THREE.PMREMGenerator(gl);
  const ambiente = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  const raiz = new THREE.Group();
  const ponto = texPonto();
  // ---------- Parede, dentro e fora ----------
  const c1 = new THREE.Group();
  raiz.add(c1);
  const salaF = new THREE.Mesh(new THREE.BoxGeometry(40, 60, 1), material("#e8a968", { metalness: 0, roughness: 0.9 }));
  salaF.position.set(-20.6, 10, -3);
  const ruaF = new THREE.Mesh(new THREE.BoxGeometry(40, 60, 1), material("#58aee0", { metalness: 0, roughness: 0.9 }));
  ruaF.position.set(20.6, 10, -3);
  const parede = new THREE.Mesh(new THREE.BoxGeometry(1.4, 60, 6), material("#b98a68", { metalness: 0, roughness: 0.9 }));
  parede.position.set(0, 10, 0);
  const piso = new THREE.Mesh(new THREE.BoxGeometry(100, 1, 12), material("#8f7a62", { metalness: 0, roughness: 0.9 }));
  piso.position.set(0, -6, 0);
  c1.add(salaF, ruaF, parede, piso);
  // Unidade de dentro
  const unid = new THREE.Mesh(new THREE.BoxGeometry(13, 4.4, 3), material("#f6f8fb", { metalness: 0.1, roughness: 0.35, transparent: true, opacity: 0.92 }));
  unid.position.set(-8.4, 13, 0.4);
  c1.add(unid);
  const venI = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 11, 18), material("#6d7884", { metalness: 0.4 }));
  venI.rotation.z = Math.PI / 2;
  venI.position.set(-8.4, 13.2, 1.9);
  venI.visible = false;
  c1.add(venI);
  // Unidade de fora
  const ext = new THREE.Mesh(new THREE.BoxGeometry(14, 8, 3), material("#eef1f4", { metalness: 0.15, roughness: 0.4, transparent: true, opacity: 0.72, depthWrite: false }));
  ext.position.set(9.6, 4, 0.2);
  ext.renderOrder = 4;
  c1.add(ext);
  const compressor = new THREE.Mesh(new THREE.CapsuleGeometry(1.2, 1.3, 8, 18), material("#23262b", { metalness: 0.5 }));
  compressor.position.set(6.2, 2.3, 0.4);
  c1.add(compressor);
  const pas1: THREE.Group = new THREE.Group();
  pas1.position.set(12, 4.3, 1.8);
  for (let i = 0; i < 4; i++) {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.9, 2.6, 0.1), material("#5f6d7c"));
    p.position.y = 1.4;
    const o = new THREE.Group();
    o.rotation.z = (i / 4) * TAU;
    o.add(p);
    pas1.add(o);
  }
  c1.add(pas1);
  const canos = new THREE.Mesh(new THREE.TubeGeometry(CIRC, 400, 0.24, 8, true), material("#c98050", { metalness: 0.65, roughness: 0.3 }));
  canos.renderOrder = 5;
  c1.add(canos);
  const fluido = pontos(220, 0.85, ponto, false, true);
  const arDentro = pontos(160, 1.05, ponto, false);
  const arFora = pontos(180, 1.1, ponto, false);
  c1.add(fluido.obj, arDentro.obj, arFora.obj);
  const lg = luzes(c1, 1.7, 2.1);
  const sol = new THREE.Mesh(new THREE.SphereGeometry(2.2, 20, 14), new THREE.MeshBasicMaterial({ color: "#ffe28a", toneMapped: false }));
  sol.position.set(14, 20, -2);
  c1.add(sol);
  // Sala: sofá e planta, para ler como ambiente
  const sofa = new THREE.Mesh(new THREE.BoxGeometry(11, 3.4, 3), material("#5a6f8c", { metalness: 0, roughness: 0.85 }));
  sofa.position.set(-8.5, -3.8, 0);
  const encosto = new THREE.Mesh(new THREE.BoxGeometry(11, 4.4, 1), material("#4d607b", { metalness: 0, roughness: 0.85 }));
  encosto.position.set(-8.5, -1.8, -1.3);
  c1.add(sofa, encosto);
  const copa = new THREE.Mesh(new THREE.IcosahedronGeometry(5, 1), material("#4f9a5c", { metalness: 0, flatShading: true }));
  copa.position.set(13, 13, -1.8);
  const tronco = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.8, 16, 10), material("#6b4a2e", { metalness: 0 }));
  tronco.position.set(13, 2, -1.9);
  void copa;
  void tronco;

  // ---------- Serpentina de dentro de perto, com as gotas ----------
  const c2 = new THREE.Group();
  c2.position.y = Y2;
  raiz.add(c2);
  const matAleta = material("#d4dbe2", { metalness: 0.7, roughness: 0.32 });
  const nA = 24;
  const aletas = new THREE.InstancedMesh(new THREE.BoxGeometry(0.1, 8, 3), matAleta, nA);
  const o0 = new THREE.Object3D();
  for (let i = 0; i < nA; i++) {
    o0.position.set(-9.2 + i * 0.8, 1, -1);
    o0.updateMatrix();
    aletas.setMatrixAt(i, o0.matrix);
  }
  aletas.frustumCulled = false;
  c2.add(aletas);
  const tuboS = curva([[-10, 4, 0.4], [10, 4, 0.4], [10, 1, 0.4], [-10, 1, 0.4], [-10, -2, 0.4], [10, -2, 0.4]], false, 0.05);
  c2.add(new THREE.Mesh(new THREE.TubeGeometry(tuboS, 300, 0.42, 12), material("#8ccdf0", { metalness: 0.6, roughness: 0.25, emissive: "#3aa7e8", emissiveIntensity: 0.4 })));
  const bandeja = new THREE.Mesh(new THREE.BoxGeometry(22, 0.6, 5), material("#a7b2bd", { metalness: 0.4 }));
  bandeja.position.y = -4.7;
  c2.add(bandeja);
  const borda = new THREE.Mesh(new THREE.BoxGeometry(22, 1, 0.3), material("#a7b2bd", { metalness: 0.4 }));
  borda.position.set(0, -4.1, 2.4);
  c2.add(borda);
  const mang = new THREE.Mesh(new THREE.TubeGeometry(curva([[9.8, -5, 0], [10, -7, 0], [9.2, -10, 0], [9.6, -16, 0]]), 40, 0.5, 12), material("#e9eef2", { roughness: 0.4, metalness: 0 }));
  c2.add(mang);
  const vapor = pontos(380, 0.34, ponto);
  const ND = 40;
  const gotas = new THREE.InstancedMesh(new THREE.SphereGeometry(0.28, 14, 10), new THREE.MeshStandardMaterial({ color: "#6fc4ff", roughness: 0.1, metalness: 0.1, transparent: true, opacity: 0.92 }), ND);
  gotas.frustumCulled = false;
  c2.add(vapor.obj, gotas);
  const arFrioP = pontos(280, 0.42, ponto);
  c2.add(arFrioP.obj);
  luzes(c2, 1.9, 2);

  // ---------- Compressor e ventilador de fora ----------
  const c3 = new THREE.Group();
  c3.position.y = Y3;
  raiz.add(c3);
  const fundoC3 = new THREE.Mesh(new THREE.BoxGeometry(32, 20, 1), material("#58636e", { metalness: 0.3 }));
  fundoC3.position.z = -2.5;
  c3.add(fundoC3);
  const cCil = new THREE.Mesh(new THREE.CapsuleGeometry(2.8, 4, 10, 30), material("#2a2d32", { metalness: 0.55, roughness: 0.4 }));
  cCil.position.set(-7.5, -1.6, 0);
  c3.add(cCil);
  const ser = curva([[-5, 3.8, 1.4], [8, 8, 1.4], [8, 6, 1.4], [-3, 5, 1.4], [8, 3.6, 1.4], [8, 1.5, 1.4], [-3, 2.5, 1.4], [8, -0.5, 1.4], [8, -2.5, 1.4], [-4, -6, 1.4]], false, 0.2);
  const matSer = material("#3a3f46", { metalness: 0.5, emissive: "#ff5a12", emissiveIntensity: 0.8 });
  c3.add(new THREE.Mesh(new THREE.TubeGeometry(ser, 300, 0.32, 10), matSer));
  const ven = new THREE.Group();
  ven.position.set(3.2, 0.5, 2.8);
  for (let i = 0; i < 4; i++) {
    const p = new THREE.Mesh(new THREE.BoxGeometry(1.8, 6, 0.1), material("#d8dee4", { metalness: 0.3, side: THREE.DoubleSide, transparent: true, opacity: 0.8 }));
    p.position.y = 3.2;
    p.rotation.y = 0.45;
    const o = new THREE.Group();
    o.rotation.z = (i / 4) * TAU;
    o.add(p);
    ven.add(o);
  }
  c3.add(ven);
  const bafo = pontos(300, 0.7, ponto, true, true);
  c3.add(bafo.obj);
  luzes(c3, 1.9, 2);

  const fundo = new THREE.Color("#1a242f");
  return { raiz, c1, c2, c3, fluido, arDentro, arFora, pas1, salaF, ruaF, sol, lg, vapor, gotas, arFrioP, ven, bafo, ambiente, fundo, o: new THREE.Object3D() };
};

const QUENTE: [number, number, number] = [1, 0.42, 0.14];
const FRIO: [number, number, number] = [0.3, 0.72, 1];
const COR_RUA_VERAO = new THREE.Color("#58aee0");
const COR_RUA_INV = new THREE.Color("#7f8fa3");
const COR_SALA_VERAO = new THREE.Color("#e8a968");
const COR_SALA_INV = new THREE.Color("#f0b878");

const Cena3D: React.FC<{ t: number }> = ({ t }) => {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const m = useMemo(() => construir(gl), [gl]);
  const c = estado(t);
  camera.position.copy(c.p);
  camera.up.set(0, 1, 0);
  camera.fov = c.fov;
  camera.near = 0.1;
  camera.far = 900;
  camera.lookAt(c.l);
  camera.updateProjectionMatrix();
  scene.environment = m.ambiente;
  scene.environmentIntensity = 0.5;
  scene.background = m.fundo;
  m.c1.visible = c.cena === 1;
  m.c2.visible = c.cena === 2;
  m.c3.visible = c.cena === 3;
  const inv = inverso(t);
  if (c.cena === 1) {
    (m.salaF.material as THREE.MeshStandardMaterial).color.copy(COR_SALA_VERAO).lerp(COR_SALA_INV, inv);
    (m.ruaF.material as THREE.MeshStandardMaterial).color.copy(COR_RUA_VERAO).lerp(COR_RUA_INV, inv);
    m.sol.visible = inv < 0.5;
    m.pas1.rotation.z = -t * 3;
    const sentido = 1 - 2 * inv;
    cada(m.fluido.n, (i) => {
      const s = (((i / m.fluido.n + t * 0.05 * sentido) % 1) + 1) % 1;
      const p = CIRC.getPointAt(s);
      m.fluido.p.setXYZ(i, p.x, p.y, p.z + 0.15);
      // De dentro para fora esquenta; volta fria
      const ida = s > 0.08 && s < 0.52;
      const k = ida ? 1 : 0;
      const q = inv > 0.5 ? 1 - k : k;
      m.fluido.c.setXYZ(i, FRIO[0] + (QUENTE[0] - FRIO[0]) * q, FRIO[1] + (QUENTE[1] - FRIO[1]) * q, FRIO[2] + (QUENTE[2] - FRIO[2]) * q);
    });
    m.fluido.p.needsUpdate = m.fluido.c.needsUpdate = true;
    // Ar soprado na sala e na rua
    const on = liso(t, 24.6, 26);
    m.arDentro.obj.visible = m.arFora.obj.visible = on > 0.01;
    (m.arDentro.mat as THREE.PointsMaterial).opacity = (m.arFora.mat as THREE.PointsMaterial).opacity = on * 0.85;
    cada(160, (i) => {
      const s = (random(`d${i}`) + t * 0.32) % 1;
      m.arDentro.p.setXYZ(i, -14 + random(`dx${i}`) * 11, 10.4 - s * 9, 1.2 + random(`dz${i}`) * 2);
      const q = inv;
      m.arDentro.c.setXYZ(i, FRIO[0] + (QUENTE[0] - FRIO[0]) * q, FRIO[1] + (QUENTE[1] - FRIO[1]) * q, FRIO[2] + (QUENTE[2] - FRIO[2]) * q);
    });
    cada(180, (i) => {
      const s = (random(`f${i}`) + t * 0.32) % 1;
      m.arFora.p.setXYZ(i, 16 + s * 14, 1.4 + random(`fy${i}`) * 6 + s * 2, 1.3);
      const q = 1 - inv;
      m.arFora.c.setXYZ(i, FRIO[0] + (QUENTE[0] - FRIO[0]) * q, FRIO[1] + (QUENTE[1] - FRIO[1]) * q, FRIO[2] + (QUENTE[2] - FRIO[2]) * q);
    });
    m.arDentro.p.needsUpdate = m.arDentro.c.needsUpdate = m.arFora.p.needsUpdate = m.arFora.c.needsUpdate = true;
  } else if (c.cena === 2) {
    // Vapor invisível aparece ao se aproximar; vira gota no metal
    cada(380, (i) => {
      const s = (random(`v${i}`) + t * 0.26) % 1;
      const x = -11 + random(`vx${i}`) * 22;
      const yb = -3 + random(`vy${i}`) * 8;
      m.vapor.p.setXYZ(i, x + (random(`vd${i}`) - 0.5) * 0.3, yb, 5 - s * 4.6);
      const g = 0.35 + 0.55 * s;
      m.vapor.c.setXYZ(i, g * 0.85, g * 0.92, g);
    });
    m.vapor.p.needsUpdate = m.vapor.c.needsUpdate = true;
    cada(40, (i) => {
      const s = (random(`g${i}`) + t * 0.14) % 1;
      const x = -9 + random(`gx${i}`) * 18;
      const y = 3.5 - s * 8;
      const cresce = Math.min(1, s * 3);
      m.o.position.set(x, y, 0.9);
      m.o.scale.setScalar(0.5 + cresce);
      m.o.updateMatrix();
      m.gotas.setMatrixAt(i, m.o.matrix);
    });
    m.gotas.instanceMatrix.needsUpdate = true;
    const frioOn = janela(t, 49.8, 50.4, 52.2, 52.5);
    m.arFrioP.obj.visible = frioOn > 0.01;
    cada(280, (i) => {
      const s = (random(`a${i}`) + t * 0.5) % 1;
      m.arFrioP.p.setXYZ(i, -10 + random(`ax${i}`) * 20, -4 + random(`ay${i}`) * 9, -2 + s * 10);
      m.arFrioP.c.setXYZ(i, FRIO[0], FRIO[1], FRIO[2]);
    });
    m.arFrioP.p.needsUpdate = m.arFrioP.c.needsUpdate = true;
  } else {
    m.ven.rotation.z = -t * 7;
    const on = liso(t, 80.5, 81.5);
    m.bafo.obj.visible = on > 0.01;
    cada(300, (i) => {
      const s = (random(`b${i}`) + t * 0.55) % 1;
      m.bafo.p.setXYZ(i, 3.2 + (random(`bx${i}`) - 0.5) * 12 * (0.5 + s), 0.5 + (random(`by${i}`) - 0.5) * 12 * (0.5 + s), 1 + s * 18);
      const f = (1 - s) * on;
      m.bafo.c.setXYZ(i, QUENTE[0] * f, QUENTE[1] * f, QUENTE[2] * f);
    });
    m.bafo.p.needsUpdate = m.bafo.c.needsUpdate = true;
  }
  return <primitive object={m.raiz} />;
};

const palavras = transcript as Palavra[];
const blocos = fazerBlocos(palavras);
const ROTS: Rot[] = [
  [18.2, 20.6, "unidade de dentro", AZUL],
  [20.9, 24.4, "unidade de fora", LARANJA],
  [24.7, 29.6, "fluido refrigerante"],
  [34.5, 38.6, "ventilador puxa o ar da sala"],
  [38.9, 42.2, "serpentina com aletas", AZUL],
  [46.5, 49.6, "evaporar rouba calor", AZUL],
  [61.8, 65.4, "bandeja e mangueira", AZUL],
  [72.3, 76.5, "compressor"],
  [80.6, 85.1, "o calor vai embora", LARANJA],
  [88.6, 93.8, "válvula: a pressão cai", AZUL],
  [103.8, 107.4, "dentro quente, fora frio", LARANJA],
];
const FRASES: Fr[] = [
  [6.9, 9.2, "É SÓ UM", "DOS TRUQUES", AMARELO, 90],
  [13.2, 17.9, "DUAS CAIXAS,", "CANOS NA PAREDE", AMARELO, 84],
  [29.9, 34.2, "ELE NÃO TRAZ AR DA RUA:", "SÓ LEVA O CALOR", LARANJA, 66],
  [52.6, 56.1, "VAPOR", "INVISÍVEL", AZUL, 104],
  [56.4, 61.5, "COMO NO COPO", "DE REFRIGERANTE", AZUL, 80],
  [65.7, 67.7, "SALA", "MAIS SECA", AZUL, 100],
  [76.8, 80.3, "MAIS QUENTE", "QUE A RUA", LARANJA, 92],
  [85.4, 88.3, "O BAFO QUENTE", "VEM DAQUI", LARANJA, 88],
  [94.1, 97.1, "E O CICLO", "RECOMEÇA", AZUL, 92],
  [97.4, 103.5, "A MÁQUINA", "INVERTE", AMARELO, 110],
  [107.7, 112.2, "AQUECE TIRANDO CALOR", "DO AR FRIO", LARANJA, 66],
];
const Video: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  return (
    <AbsoluteFill style={{ background: "#1a242f" }}>
      <ThreeCanvas width={width} height={height} linear={false} style={{ position: "absolute" }}>
        <Cena3D t={t} />
      </ThreeCanvas>
      <Gancho t={t} ate={6.7} a="ESSA ÁGUA" b="ESTAVA NO AR" c="DA SUA SALA" tamB={118} tam={96} cor={AZUL} />
      <Frases t={t} lista={FRASES} />
      <Rotulo t={t} lista={ROTS} />
      <Fim t={t} de={112.6} a="O AR-CONDICIONADO" />
      <Legenda t={t} blocos={blocos} />
      <Escuro t={t} cortes={cortesDe(CENAS)} fim={DURACAO} />
      <Audios volume={0.1} />
    </AbsoluteFill>
  );
};
export const RemotionRoot: React.FC = () => <Composition id="Video" component={Video} durationInFrames={Math.round(DURACAO * 30)} fps={30} width={1080} height={1920} />;
