import { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, Composition, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { fazerCamera, cortesDe, type Cena } from "../../../base/camera";
import { janela, liso } from "../../../base/mat";
import { cada, luzes, material, pontos, texPonto } from "../../../base/tres";
import { AMARELO, Audios, AZUL, Escuro, Fim, Frases, Gancho, Legenda, Rotulo, VERMELHO, fazerBlocos, type Fr, type Palavra, type Rot } from "../../../base/ui";
import transcript from "../public/transcript.json";

// Torre em Y com recuos em espiral (desenho próprio, escala 1 unidade = 10 m). Tudo deriva de t.
const DURACAO = 77;
const Y2 = 400, Y3 = 800, Y4 = 1200, Y5 = 1600;
const CENAS: Cena[] = [
  { cena: 1, ks: [[0, 30, 6, 120, 0, 44, 0, 36], [8.8, 20, 4, 100, 0, 50, 0, 36]] },
  { cena: 2, ks: [[8.8, 0, Y2 + 20, 150, 0, Y2 - 10, 0, 34], [17.7, 30, Y2 - 10, 110, 0, Y2 - 22, 0, 34], [21.8, 0, Y2 + 10, 130, 0, Y2 - 6, 0, 34], [26.5, -10, Y2 + 26, 120, 0, Y2 + 4, 0, 34]] },
  { cena: 3, up: [0, 0, -1], ks: [[26.5, 0, Y3 + 200, 1, 0, Y3, 0, 22], [35.3, 0, Y3 + 180, 1, 0, Y3, 0, 22]] },
  { cena: 3, ks: [[35.3, 60, Y3 + 10, 90, 0, Y3 + 30, 0, 36], [40.4, -40, Y3 + 70, 90, 0, Y3 + 50, 0, 36]] },
  { cena: 4, ks: [[40.4, 0, Y4 + 40, 150, 0, Y4 + 36, 0, 36], [48.5, 0, Y4 + 40, 150, 0, Y4 + 36, 0, 36], [54.7, 10, Y4 + 42, 150, 0, Y4 + 36, 0, 36]] },
  { cena: 5, ks: [[54.7, 40, Y5 + 30, 110, 0, Y5 + 40, 0, 36], [60.6, 30, Y5 + 50, 100, 0, Y5 + 50, 0, 36], [65.2, 14, Y5 + 66, 50, 0, Y5 + 64, 0, 36], [70.4, 10, Y5 + 70, 46, 0, Y5 + 70, 0, 36]] },
  { cena: 1, ks: [[70.4, -30, 8, 120, 0, 46, 0, 36], [77, -20, 6, 140, 0, 42, 0, 36]] },
];
const estado = fazerCamera(CENAS);

const NT = 27, HT = 2.2;
const larg = (i: number, k: number) => Math.max(0, 11 - 0.42 * k - (k >= 4 + i * 3 ? 1.2 * Math.floor((k - i * 3) / 9 + 0.34) : 0));
const torre = (vidro: THREE.Material, nucleo: THREE.Material) => {
  const g = new THREE.Group();
  const geo = new THREE.BoxGeometry(1, 1, 1);
  const andares: THREE.Mesh[][] = [];
  cada(NT, (k) => {
    const linha: THREE.Mesh[] = [];
    cada(3, (i) => {
      const L = larg(i, k);
      if (L < 0.6) return;
      const m = new THREE.Mesh(geo, vidro);
      const a = (i * 2 * Math.PI) / 3 + Math.PI / 2;
      m.scale.set(L, HT * 0.96, 4.2 - k * 0.06);
      m.rotation.y = -a;
      m.position.set((Math.cos(a) * L) / 2, k * HT + HT / 2, (Math.sin(a) * L) / 2);
      g.add(m);
      linha.push(m);
    });
    andares.push(linha);
  });
  const nucleoM = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 2.8, 66, 6), nucleo);
  nucleoM.position.y = 33;
  const ponta = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 1.2, 18, 12), material("#d8dde4", { metalness: 0.9, roughness: 0.2 }));
  ponta.position.y = 66 + 9;
  g.add(nucleoM, ponta);
  return { g, andares, nucleoM, ponta };
};

const construir = (gl: THREE.WebGLRenderer) => {
  const pm = new THREE.PMREMGenerator(gl);
  const ambiente = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  const raiz = new THREE.Group();
  const tex = texPonto();
  const vidro = material("#9fb8d0", { metalness: 0.9, roughness: 0.16 });
  const conc = material("#c9c3b8", { roughness: 0.85, metalness: 0 });
  const areia = material("#e2c48a", { roughness: 0.95, metalness: 0 });

  // 1: deserto e cidade
  const c1 = new THREE.Group();
  raiz.add(c1);
  const chao = new THREE.Mesh(new THREE.CylinderGeometry(500, 500, 1, 64), areia);
  chao.position.y = -0.5;
  const t1 = torre(vidro, vidro);
  const predios = new THREE.Group();
  cada(40, (i) => {
    const a = i * 2.4, r = 30 + (i * 37) % 60, h = 6 + (i * 13) % 18;
    const p = new THREE.Mesh(new THREE.BoxGeometry(5, h, 5), material(i % 2 ? "#8fa2b8" : "#b8c2cc", { metalness: 0.6, roughness: 0.3 }));
    p.position.set(Math.cos(a) * r, h / 2, Math.sin(a) * r - 30);
    predios.add(p);
  });
  const janelas = pontos(900, 0.5, tex, true);
  cada(900, (i) => { const k = i % NT, a = (i * 2.39) % (Math.PI * 2); janelas.p.setXYZ(i, Math.cos(a) * 2.6, k * HT + 1 + (i % 3) * 0.6, Math.sin(a) * 2.6); janelas.c.setXYZ(i, 1, 0.85, 0.5); });
  c1.add(chao, t1.g, predios, janelas.obj);
  const l1 = luzes(c1, 1.6, 2.6, "#ffe6c0", "#8a6a40");

  // 2: corte do terreno, estacas e laje (aqui 1 unidade = 1 m)
  const c2 = new THREE.Group();
  c2.position.y = Y2;
  raiz.add(c2);
  const camadas = ["#e8cc90", "#d4b077", "#bf9a64", "#a88456"].map((c, i) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(110, 12, 40), material(c, { roughness: 0.95, metalness: 0, transparent: true, opacity: 0.55 }));
    m.position.set(0, -6 - i * 12, -20);
    c2.add(m);
    return m;
  });
  const estacas: THREE.Mesh[] = [];
  cada(10, (x) => cada(4, (z) => {
    const e = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 43, 16), conc.clone());
    e.position.set(-36 + x * 8, -21.5 - 3.7, -4 - z * 8);
    c2.add(e);
    estacas.push(e);
  }));
  const laje = new THREE.Mesh(new THREE.BoxGeometry(84, 3.7, 34), conc);
  laje.position.set(0, -1.85, -16);
  const base2 = new THREE.Mesh(new THREE.CylinderGeometry(10, 12, 30, 6), vidro);
  base2.position.set(0, 15, -16);
  const atrito = pontos(400, 0.9, tex, true);
  c2.add(laje, base2, atrito.obj);
  luzes(c2, 1.5, 2.4, "#fff2dc", "#3a2a1a");

  // 3: a forma vista de cima e de lado
  const c3 = new THREE.Group();
  c3.position.y = Y3;
  raiz.add(c3);
  const t3 = torre(vidro, material("#b8b2a8", { roughness: 0.6, emissive: "#ff8a00", emissiveIntensity: 0 }));
  const piso3 = new THREE.Mesh(new THREE.CylinderGeometry(40, 40, 0.5, 48), areia);
  piso3.position.y = -0.3;
  c3.add(t3.g, piso3);
  luzes(c3, 1.6, 2.6);

  // 4: vento: cilindro comum balançando x torre em Y
  const c4 = new THREE.Group();
  c4.position.y = Y4;
  raiz.add(c4);
  const cil = new THREE.Mesh(new THREE.CylinderGeometry(6, 6, 70, 40), material("#9aa3ad", { metalness: 0.6, roughness: 0.35 }));
  cil.position.y = 35;
  const pivoCil = new THREE.Group();
  pivoCil.add(cil);
  const t4 = torre(vidro, vidro);
  const vento = pontos(1400, 1.0, tex, true);
  c4.add(pivoCil, t4.g, vento.obj);
  luzes(c4, 1.6, 2.4);

  // 5: obra à noite: bomba de concreto e a ponta subindo
  const c5 = new THREE.Group();
  c5.position.y = Y5;
  raiz.add(c5);
  const t5 = torre(vidro, conc);
  const guindaste = new THREE.Group();
  const gm = material("#ffc928", { metalness: 0.4 });
  const mastro = new THREE.Mesh(new THREE.BoxGeometry(0.8, 10, 0.8), gm);
  mastro.position.y = 5;
  const lanca = new THREE.Mesh(new THREE.BoxGeometry(18, 0.6, 0.6), gm);
  lanca.position.set(5, 10, 0);
  guindaste.add(mastro, lanca);
  const tubo = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 66, 10), material("#e8e8e8", { metalness: 0.5 }));
  tubo.position.set(3.4, 33, 1.5);
  const massa = pontos(300, 0.9, tex, true);
  c5.add(t5.g, guindaste, tubo, massa.obj);
  luzes(c5, 0.9, 1.4, "#9fb8ff", "#101828");

  return { raiz, c1, c2, c3, c4, c5, t1, t3, t4, t5, l1, janelas, estacas, laje, base2, atrito, camadas, pivoCil, vento, guindaste, massa, ambiente };
};

const Cena3D: React.FC<{ t: number }> = ({ t }) => {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const m = useMemo(() => construir(gl), [gl]);
  const c = estado(t);
  camera.position.copy(c.p);
  camera.up.copy(c.up);
  camera.fov = c.fov;
  camera.near = 0.5;
  camera.far = 3000;
  camera.lookAt(c.l);
  camera.updateProjectionMatrix();
  scene.environment = m.ambiente;
  scene.environmentIntensity = 0.8;
  [m.c1, m.c2, m.c3, m.c4, m.c5].forEach((g, i) => (g.visible = c.cena === i + 1));
  const ceu = new THREE.Color("#9cc8f0");
  if (c.cena === 1) {
    const noite = liso(t, 70.4, 72.5);
    ceu.set("#f6b97a").lerp(new THREE.Color("#0c1230"), noite);
    m.l1.b.intensity = 2.6 - 2 * noite;
    m.janelas.obj.visible = noite > 0.05;
    (m.janelas.mat as THREE.PointsMaterial).opacity = noite;
  } else if (c.cena === 2) {
    ceu.set("#1a1f27");
    m.estacas.forEach((e, i) => {
      const a = 11.2 + i * 0.15;
      const k = liso(t, a, a + 0.6);
      e.visible = t > a;
      e.position.y = -21.5 - 3.7 + 50 * (1 - k);
      (e.material as THREE.MeshStandardMaterial).emissive.set("#ffb02e");
      (e.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.5 * janela(t, 17.7, 18.3, 21.3, 21.8);
    });
    const lj = liso(t, 21.8, 23);
    m.laje.visible = lj > 0.01;
    m.laje.scale.set(1, Math.max(0.01, lj), 1);
    m.base2.visible = t > 24.5;
    m.base2.scale.y = Math.max(0.01, liso(t, 24.5, 26.4));
    m.base2.position.y = 15 * m.base2.scale.y;
    const at = janela(t, 17.7, 18.3, 21.3, 21.8);
    cada(m.atrito.n, (i) => {
      const e = m.estacas[i % m.estacas.length];
      const k = ((t * 0.6 + i * 0.013) % 1);
      m.atrito.p.setXYZ(i, e.position.x + (i % 2 ? 0.9 : -0.9), -46 + k * 43, e.position.z + 0.8);
      m.atrito.c.setXYZ(i, at, at * 0.7, at * 0.2);
    });
    m.atrito.p.needsUpdate = m.atrito.c.needsUpdate = true;
  } else if (c.cena === 3) {
    const nm = m.t3.nucleoM.material as THREE.MeshStandardMaterial;
    nm.emissiveIntensity = 0.9 * janela(t, 31.1, 31.6, 34.8, 35.3);
    m.t3.g.rotation.y = t > 35.3 ? (t - 35.3) * 0.25 : 0;
    m.t3.andares.forEach((linha, k) => linha.forEach((a) => (a.visible = t < 35.3 || k * HT < 8 + (t - 35.3) * 14)));
  } else if (c.cena === 4) {
    ceu.set("#a8d0f0");
    const cilindro = t < 48.5;
    m.pivoCil.visible = cilindro;
    m.t4.g.visible = !cilindro;
    m.pivoCil.rotation.z = cilindro ? 0.05 * Math.sin((t - 42.8) * 3.2) * liso(t, 42.8, 44) : 0;
    m.t4.g.rotation.z = 0.004 * Math.sin(t * 7);
    cada(m.vento.n, (i) => {
      const y = 4 + (i % 70);
      const k = (t * 0.25 + (i * 0.618) % 1) % 1;
      const x = -70 + k * 140;
      const atras = Math.max(0, x);
      const lado = Math.floor(i / 70) % 2 ? 1 : -1;
      let z = lado * (7 + ((i * 7) % 11) * 1.4) * Math.min(1, Math.abs(x) / 10 + 0.4);
      if (cilindro) z += atras > 0 ? 9 * Math.sin(atras * 0.18 - t * 3.2) * Math.min(1, atras / 12) * liso(t, 42.8, 44) : 0;
      else z += atras > 0 ? 1.6 * Math.sin(atras * 0.9 + y * 0.7 - t * 4) : 0;
      m.vento.p.setXYZ(i, x, y, z);
      const v = 0.75 * Math.sin(Math.PI * k);
      m.vento.c.setXYZ(i, v * 0.8, v * 0.9, v);
    });
    m.vento.p.needsUpdate = m.vento.c.needsUpdate = true;
  } else {
    ceu.set("#0e1630");
    const topo = 54 + (t - 54.7) * 0.6;
    m.t5.andares.forEach((linha, k) => linha.forEach((a) => (a.visible = k * HT < topo)));
    m.t5.nucleoM.scale.y = Math.min(1, (topo + 6) / 66);
    m.t5.nucleoM.position.y = 33 * m.t5.nucleoM.scale.y;
    m.guindaste.position.y = Math.min(66, topo + 6);
    m.guindaste.rotation.y = t * 0.2;
    m.t5.ponta.position.y = 66 + 9 - 17 * (1 - liso(t, 66.5, 70));
    const bomb = janela(t, 60.6, 61.2, 64.8, 65.2);
    cada(m.massa.n, (i) => {
      const k = (t * 0.7 + i / m.massa.n) % 1;
      m.massa.p.setXYZ(i, 3.4, k * 66, 1.9);
      m.massa.c.setXYZ(i, bomb * 0.9, bomb * 0.85, bomb * 0.7);
    });
    m.massa.p.needsUpdate = m.massa.c.needsUpdate = true;
  }
  scene.background = ceu;
  return <primitive object={m.raiz} />;
};

const palavras = transcript as Palavra[];
const blocos = fazerBlocos(palavras);
const ROTS: Rot[] = [
  [11.3, 17.5, "estacas: 1,5 m de grossura, 40+ m de fundo"],
  [17.8, 21.6, "atrito com o solo", AMARELO],
  [21.9, 26.3, "laje de 3,7 m"],
  [31.2, 35.1, "núcleo de concreto", AMARELO],
  [65.3, 70.2, "a ponta subindo por dentro"],
];
const FRASES: Fr[] = [
  [28.3, 31, "VISTO DE CIMA:", "UM Y", AMARELO, 110],
  [42.9, 48.3, "FORMA SIMPLES", "= BALANÇA", VERMELHO, 92],
  [48.6, 54.5, "FORMA EM DEGRAUS", "= VENTO CONFUSO", AZUL, 84],
  [54.8, 60.4, "CONCRETO COM GELO", "E À NOITE", AZUL, 84],
  [60.7, 65, "BOMBEADO A", "+600 METROS", AMARELO, 96],
];
const Video: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  return (
    <AbsoluteFill style={{ background: "#1a1f27" }}>
      <ThreeCanvas width={width} height={height} linear={false} style={{ position: "absolute" }}>
        <Cena3D t={t} />
      </ThreeCanvas>
      <Gancho t={t} ate={6} a="828 METROS" b="EM CIMA" c="DE AREIA" tamB={150} tam={104} />
      <Frases t={t} lista={FRASES} />
      <Rotulo t={t} lista={ROTS} />
      <Fim t={t} de={72.2} a="O BURJ KHALIFA" />
      <Legenda t={t} blocos={blocos} />
      <Escuro t={t} cortes={cortesDe(CENAS)} fim={DURACAO} />
      <Audios volume={0.12} />
    </AbsoluteFill>
  );
};
export const RemotionRoot: React.FC = () => <Composition id="Video" component={Video} durationInFrames={Math.round(DURACAO * 30)} fps={30} width={1080} height={1920} />;
