import { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, Composition, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { fazerCamera, cortesDe, type Cena } from "../../../base/camera";
import { janela, liso } from "../../../base/mat";
import { cada, luzes, material, pontos, texPonto } from "../../../base/tres";
import { AMARELO, Audios, AZUL, Escuro, Fim, Frases, Gancho, LARANJA, Legenda, Rotulo, fazerBlocos, type Fr, type Palavra, type Rot } from "../../../base/ui";
import transcript from "../public/transcript.json";

// Jumbo de quatro motores montado por etapas (desenho próprio, 1 unidade = 1 m). Tudo deriva de t.
const DURACAO = 76;
const Y2 = 400, Y3 = 800;
const CENAS: Cena[] = [
  { cena: 1, ks: [[0, 84, 7, 46, 0, 1, 0, 40], [7.9, 78, 5, 42, 0, 1, 0, 40]] },
  { cena: 2, ks: [[7.9, 110, Y2 + 50, 170, 0, Y2, 0, 40], [14.9, 70, Y2 + 16, 36, 0, Y2, 0, 40], [20, 62, Y2 + 12, 32, 2, Y2 + 1, 0, 40], [26.6, 30, Y2 + 6, 18, 4, Y2, 0, 40], [31.5, 70, Y2 + 55, 80, -4, Y2, 0, 40], [33.3, 14, Y2 + 26, 62, -10, Y2 - 1, 22, 40], [37.9, 18, Y2 - 7, 24, 0, Y2 - 2, 4, 40], [43.1, 44, Y2 + 6, 22, 0, Y2, 0, 40], [47.8, 34, Y2 + 2, 52, 0, Y2 - 4, 0, 40], [53.3, 14, Y2 - 2, 52, -8, Y2 - 4, 15, 40], [57.6, 80, Y2 + 24, 104, 0, Y2, 0, 40], [60.8, 84, Y2 + 26, 110, 0, Y2, 0, 40]] },
  { cena: 3, ks: [[60.8, 58, Y3 + 10, 32, 0, Y3, 0, 40], [70.8, 48, Y3 + 5, 28, 0, Y3, 0, 40]] },
  { cena: 1, ks: [[70.8, 80, 5, -44, 0, 1, 0, 40], [76, 88, 7, -50, 0, 1, 0, 40]] },
];
const estado = fazerCamera(CENAS);
const JUNTAS = [22, 4, -14];

const cil = (r1: number, r2: number, x0: number, x1: number, mat: THREE.Material) => {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r2, r1, x1 - x0, 40), mat);
  m.rotation.z = -Math.PI / 2;
  m.position.x = (x0 + x1) / 2;
  return m;
};
const asa = (lado: number, mat: THREE.Material) => {
  const s = new THREE.Shape();
  [[9, 3], [-7, 3], [-21, 33], [-16, 33]].forEach(([x, z], i) => (i ? s.lineTo(x, -lado * z) : s.moveTo(x, -lado * z)));
  const m = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 1.1, bevelEnabled: false }), mat);
  m.rotation.x = -Math.PI / 2;
  m.position.y = -2.4;
  return m;
};
const aviao = (primer: THREE.Material, branco: THREE.Material) => {
  const g = new THREE.Group();
  const secoes = [0, 1, 2, 3].map(() => new THREE.Group());
  const corpo = [primer, branco];
  // Nariz com corcova, duas seções do meio e cauda com deriva
  secoes[0].add(cil(3.2, 3.2, 22, 30, primer), cil(3.2, 0.6, 30, 37, primer));
  const corcova = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, 14, 32), primer);
  corcova.rotation.z = -Math.PI / 2;
  corcova.position.set(25, 2.4, 0);
  secoes[0].add(corcova);
  secoes[1].add(cil(3.2, 3.2, 4, 22, primer));
  secoes[2].add(cil(3.2, 3.2, -14, 4, primer));
  secoes[3].add(cil(1.0, 3.2, -36, -14, primer));
  const deriva = new THREE.Mesh(new THREE.BoxGeometry(9, 12, 0.6), primer);
  deriva.position.set(-31, 7, 0);
  deriva.rotation.z = 0.5;
  const prof = new THREE.Mesh(new THREE.BoxGeometry(6, 0.5, 22), primer);
  prof.position.set(-32, 1, 0);
  secoes[3].add(deriva, prof);
  secoes.forEach((s) => g.add(s));
  const tanqueMat = new THREE.MeshStandardMaterial({ color: "#ff9a3c", emissive: "#ff7a10", emissiveIntensity: 0.8, transparent: true, opacity: 0 });
  const asas = [1, -1].map((l) => {
    const a = new THREE.Group();
    a.add(asa(l, primer));
    const tq = new THREE.Mesh(new THREE.BoxGeometry(8, 0.8, 22), tanqueMat);
    tq.position.set(-8, -1.85, l * 16);
    tq.rotation.y = l * 0.42;
    a.add(tq);
    g.add(a);
    return a;
  });
  const motores = [[-6, 11], [-13, 21], [-6, -11], [-13, -21]].map(([x, z]) => {
    const m = new THREE.Group();
    const n = cil(1.4, 1.2, x - 3, x + 3, branco);
    const boca = new THREE.Mesh(new THREE.CircleGeometry(1.2, 32), material("#22262e"));
    boca.rotation.y = Math.PI / 2;
    boca.position.x = x + 3.02;
    m.add(n, boca);
    m.position.set(0, -4.2, z);
    g.add(m);
    return m;
  });
  const trem = new THREE.Group();
  const roda = material("#1e2126", { roughness: 0.8 });
  [[-2, 2.2], [-2, -2.2], [-6, 2.2], [-6, -2.2], [28, 0]].forEach(([x, z]) => {
    const perna = new THREE.Mesh(new THREE.BoxGeometry(0.5, 3, 0.5), material("#9aa0a8", { metalness: 0.7 }));
    perna.position.set(x, -4.5, z);
    const r = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 1.4, 20), roda);
    r.rotation.x = Math.PI / 2;
    r.position.set(x, -6.4, z);
    trem.add(perna, r);
  });
  g.add(trem);
  return { g, secoes, asas, tanqueMat, motores, trem, corpo };
};

const construir = (gl: THREE.WebGLRenderer) => {
  const pm = new THREE.PMREMGenerator(gl);
  const ambiente = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  const raiz = new THREE.Group();
  const tex = texPonto();
  const primer = material("#8fcf9f", { roughness: 0.5, metalness: 0.2 });
  const pintado = material("#f4f6f9", { roughness: 0.35, metalness: 0.25 });

  // 1: fora da fábrica
  const c1 = new THREE.Group();
  raiz.add(c1);
  const patio = new THREE.Mesh(new THREE.BoxGeometry(600, 1, 600), material("#7d838c", { roughness: 0.9, metalness: 0 }));
  patio.position.y = -7.5;
  const predio = new THREE.Mesh(new THREE.BoxGeometry(260, 34, 120), material("#e8ecf0", { roughness: 0.7 }));
  predio.position.set(0, 10, -110);
  const porta = new THREE.Mesh(new THREE.BoxGeometry(120, 26, 1), material("#3a6fb0", { roughness: 0.5 }));
  porta.position.set(0, 6, -49.6);
  const a1 = aviao(pintado, pintado);
  const faixa1 = new THREE.Mesh(new THREE.BoxGeometry(60, 0.8, 6.5), material("#2f6fd0"));
  faixa1.position.y = 0.2;
  a1.g.add(faixa1);
  c1.add(patio, predio, porta, a1.g);
  luzes(c1, 1.7, 2.6);

  // 2: dentro do hangar
  const c2 = new THREE.Group();
  c2.position.y = Y2;
  raiz.add(c2);
  const piso = new THREE.Mesh(new THREE.BoxGeometry(320, 1, 240), material("#c9ccd1", { roughness: 0.6 }));
  piso.position.y = -7.5;
  const fundo = new THREE.Mesh(new THREE.BoxGeometry(320, 70, 1), material("#3b4250", { roughness: 0.8 }));
  fundo.position.set(0, 26, -90);
  c2.add(piso, fundo);
  cada(8, (i) => {
    const v = new THREE.Mesh(new THREE.BoxGeometry(320, 1.2, 1.2), material("#565e6c"));
    v.position.set(0, 58, -80 + i * 22);
    const l = new THREE.Mesh(new THREE.BoxGeometry(8, 0.4, 3), new THREE.MeshBasicMaterial({ color: "#fff6dc", toneMapped: false }));
    l.position.set(-60 + (i % 4) * 40, 57, -70 + i * 20);
    c2.add(v, l);
  });
  const ponte = new THREE.Mesh(new THREE.BoxGeometry(3, 2, 120), material("#ffc928", { metalness: 0.4 }));
  ponte.position.set(0, 30, 0);
  const cabo = new THREE.Mesh(new THREE.BoxGeometry(0.2, 26, 0.2), material("#20242c"));
  c2.add(ponte, cabo);
  const a2 = aviao(primer, pintado);
  const apoios = [26, 12, -4, -24].map((x) => {
    const b = new THREE.Mesh(new THREE.BoxGeometry(4, 4.3, 6), material("#ffc928", { metalness: 0.3 }));
    b.position.set(x, -5.2, 0);
    c2.add(b);
    return b;
  });
  const rebites = pontos(900, 0.35, tex, true);
  cada(900, (i) => { const j = JUNTAS[i % 3], a = (i / 3) * 0.13; rebites.p.setXYZ(i, j + ((i >> 6) % 3) * 0.4 - 0.4, Math.cos(a) * 3.25, Math.sin(a) * 3.25); });
  const fios = pontos(1200, 0.9, tex, true);
  c2.add(a2.g, rebites.obj, fios.obj);
  luzes(c2, 1.5, 2.2, "#fff6e8", "#40485a");

  // 3: voo de teste
  const c3 = new THREE.Group();
  c3.position.y = Y3;
  raiz.add(c3);
  const a3 = aviao(pintado, pintado);
  a3.trem.visible = false;
  const faixa3 = faixa1.clone();
  a3.g.add(faixa3);
  const nuvens = pontos(160, 46, tex);
  (nuvens.mat as THREE.PointsMaterial).opacity = 0.55;
  cada(160, (i) => nuvens.c.setXYZ(i, 1, 1, 1));
  c3.add(a3.g, nuvens.obj);
  luzes(c3, 1.8, 2.6);
  return { raiz, c1, c2, c3, a2, a3, apoios, ponte, cabo, rebites, fios, nuvens, pintado, ambiente };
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
  [m.c1, m.c2, m.c3].forEach((g, i) => (g.visible = c.cena === i + 1));
  const ceu = new THREE.Color("#9cc8f0");
  if (c.cena === 2) {
    ceu.set("#2a303b");
    const a = m.a2;
    // Seções chegam afastadas e são alinhadas pelo guindaste, uma por vez
    a.secoes.forEach((s, i) => {
      s.visible = t > 14.9 + i * 0.5;
      const junta = liso(t, 20 + i * 1.2, 21.4 + i * 1.2);
      s.position.set((i - 1.5) * 9 * (1 - junta), 6 * janela(t, 20 + i * 1.2, 20.4 + i * 1.2, 21 + i * 1.2, 21.4 + i * 1.2), 0);
    });
    const ativa = Math.min(3, Math.max(0, Math.floor((t - 20) / 1.2)));
    m.ponte.position.x = t < 20 ? 40 : a.secoes[ativa].position.x + [30, 13, -5, -25][ativa];
    m.cabo.position.set(m.ponte.position.x, 30 - 13 + a.secoes[ativa].position.y * 0.3, 0);
    m.cabo.visible = t > 19.5 && t < 25.5;
    const rb = liso(t, 26.6, 31);
    cada(m.rebites.n, (i) => { const v = i / m.rebites.n < rb ? 1 : 0; m.rebites.c.setXYZ(i, v, 0.85 * v, 0.4 * v); });
    m.rebites.c.needsUpdate = true;
    m.rebites.obj.visible = t > 26.5 && t < 43;
    // Asas entram pelos lados; tanque aparece por dentro
    a.asas.forEach((g, i) => {
      g.visible = t > 31.5;
      g.position.z = (i ? -1 : 1) * 40 * (1 - liso(t, 31.6, 34));
    });
    a.tanqueMat.opacity = 0.85 * janela(t, 33.5, 34.2, 37.6, 38);
    // Fios correndo pelo corpo
    const fi = janela(t, 43.1, 43.6, 47.4, 47.8);
    m.fios.obj.visible = fi > 0;
    cada(m.fios.n, (i) => {
      const k = (i % 300) / 300, linha = Math.floor(i / 300);
      const x = -34 + 68 * k, prog = liso(t, 43.1 + k * 2.4, 43.4 + k * 2.4);
      m.fios.p.setXYZ(i, x, [-1.5, 1.8, 0.2, -2.6][linha], [1.8, -1.6, 2.4, -0.6][linha] + (linha === 3 ? 0 : 0));
      const v = fi * prog;
      linha % 2 ? m.fios.c.setXYZ(i, v, 0.55 * v, 0.15 * v) : m.fios.c.setXYZ(i, 0.3 * v, 0.8 * v, v);
    });
    m.fios.p.needsUpdate = m.fios.c.needsUpdate = true;
    const pr = a.corpo[0] as THREE.MeshStandardMaterial;
    pr.transparent = true;
    pr.opacity = 1 - 0.7 * fi;
    // Trem de pouso: o avião sai dos apoios
    a.trem.visible = t > 47.8;
    a.trem.position.y = 2.5 * (1 - liso(t, 47.8, 49.5));
    m.apoios.forEach((b) => (b.visible = t < 50.5));
    // Motores sobem até as asas
    a.motores.forEach((mo, i) => {
      mo.visible = t > 53.3 + i * 0.4;
      mo.position.y = -4.2 - 8 * (1 - liso(t, 53.3 + i * 0.4, 54.8 + i * 0.4));
    });
    // Pintura: do verde de proteção ao branco
    const pt = liso(t, 57.8, 59.8);
    const p = a.corpo[0] as THREE.MeshStandardMaterial;
    p.color.set("#8fcf9f").lerp(new THREE.Color("#f4f6f9"), pt);
  } else if (c.cena === 3) {
    ceu.set("#7fb8ee");
    m.a3.g.rotation.z = 0.05 + 0.02 * Math.sin(t * 0.8);
    m.a3.g.position.y = Math.sin(t * 0.6) * 0.8;
    cada(m.nuvens.n, (i) => {
      const x = ((i * 97) % 600) - 300 - ((t * 60) % 600);
      m.nuvens.p.setXYZ(i, ((x + 900) % 600) - 300, -48 + ((i * 13) % 10), ((i * 61) % 400) - 260);
    });
    m.nuvens.p.needsUpdate = true;
  }
  scene.background = ceu;
  return <primitive object={m.raiz} />;
};

const palavras = transcript as Palavra[];
const blocos = fazerBlocos(palavras);
const ROTS: Rot[] = [
  [10, 14.7, "fábrica de Everett (EUA)"],
  [15, 19.8, "seções da fuselagem", LARANJA],
  [24, 26.4, "folga: frações de milímetro"],
  [26.7, 31.3, "rebites", AMARELO],
  [33.4, 37.8, "tanque de combustível na asa", LARANJA],
  [43.2, 47.6, "fios e tubos"],
  [47.9, 53.1, "trem de pouso"],
  [53.4, 57.4, "4 motores"],
];
const FRASES: Fr[] = [
  [38, 43, "AS ASAS SEGURAM", "O PESO DO VOO", AZUL, 82],
  [61, 64.6, "VOO DE TESTE", undefined, AZUL, 110],
  [64.9, 70.6, "1.574 AVIÕES", "ÚLTIMO EM 2023", AMARELO, 92],
];
const Video: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  return (
    <AbsoluteFill style={{ background: "#2a303b" }}>
      <ThreeCanvas width={width} height={height} linear={false} style={{ position: "absolute" }}>
        <Cena3D t={t} />
      </ThreeCanvas>
      <Gancho t={t} ate={7.6} a="6 MILHÕES" b="DE PEÇAS" c="EM UM AVIÃO" tamB={150} tam={104} />
      <Frases t={t} lista={FRASES} />
      <Rotulo t={t} lista={ROTS} />
      <Fim t={t} de={71} a="O BOEING 747" />
      <Legenda t={t} blocos={blocos} />
      <Escuro t={t} cortes={cortesDe(CENAS)} fim={DURACAO} />
      <Audios volume={0.12} />
    </AbsoluteFill>
  );
};
export const RemotionRoot: React.FC = () => <Composition id="Video" component={Video} durationInFrames={Math.round(DURACAO * 30)} fps={30} width={1080} height={1920} />;
