import { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, Composition, useCurrentFrame, useVideoConfig, random } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { fazerCamera, cortesDe, type Cena } from "../../../base/camera";
import { janela, liso } from "../../../base/mat";
import { TAU, cada, curva, luzes, material, pontos, texPonto } from "../../../base/tres";
import { AMARELO, Audios, AZUL, Escuro, FUNDO, Fim, Frases, Gancho, INTER, LARANJA, Legenda, Rotulo, fazerBlocos, type Fr, type Palavra, type Rot } from "../../../base/ui";
import transcript from "../public/transcript.json";

const DURACAO = 124;
const Y = [0, 400, 800, 1200, 1600];
const CENAS: Cena[] = [
  { cena: 1, ks: [[0, 4, 2, 13, 0, 0.5, 0, 40], [12.9, -3, 1, 10, 0, 0.5, 0, 40]] },
  { cena: 2, ks: [[12.9, -40, Y[1] + 30, 58, 6, Y[1] - 2, 0, 34], [16.4, -30, Y[1] + 22, 66, 4, Y[1] - 2, 0, 34], [20.7, -16, Y[1] + 10, 70, 0, Y[1] + 4, 0, 34], [27.8, 4, Y[1] - 6, 66, 6, Y[1] - 4, 0, 34], [35.6, 16, Y[1] - 12, 44, 16, Y[1] - 12, 0, 34]] },
  { cena: 3, ks: [[35.6, 14, Y[2] + 12, 32, 0, Y[2] + 1, 0, 34], [44.6, 0, Y[2] + 24, 16, 0, Y[2], 0, 34], [48.9, -12, Y[2] + 8, 26, 0, Y[2] + 1, 0, 34], [55.9, 4, Y[2] + 15, 28, 0, Y[2] + 6, 0, 34]] },
  { cena: 4, ks: [[55.9, 2, Y[3] + 42, 8, 0, Y[3], 0, 34], [65.6, 0, Y[3] + 36, 5, 0, Y[3], 0, 32], [74.1, 0, Y[3] + 26, 3, 6, Y[3], 3, 32], [83.1, 2, Y[3] + 44, 8, 0, Y[3], 0, 34]] },
  { cena: 3, ks: [[83.1, 0, Y[2] + 6, 32, 0, Y[2] - 2, 0, 34], [91.9, 8, Y[2] + 4, 30, 0, Y[2] - 4, 0, 34]] },
  { cena: 5, ks: [[91.9, -36, Y[4] + 12, 44, -20, Y[4] + 8, 0, 34], [94.4, -28, Y[4] + 10, 42, -20, Y[4] + 8, 0, 34], [98.5, -8, Y[4] + 16, 66, 2, Y[4] + 12, 0, 34], [103.5, 26, Y[4] + 16, 66, 36, Y[4] + 11, 0, 34], [107.6, 58, Y[4] + 9, 36, 66, Y[4] + 4, 0, 34]] },
  { cena: 3, ks: [[107.6, 10, Y[2] + 20, 26, 0, Y[2] + 1, 0, 34], [119.2, -8, Y[2] + 22, 22, 0, Y[2] + 1, 0, 34]] },
  { cena: 1, ks: [[119.2, 2, 2, 10, 0, 0.5, 0, 40], [124.5, -3, 2, 12, 0, 0.5, 0, 40]] },
];
const estado = fazerCamera(CENAS);
// Abertura das pás móveis: aumenta quando a demanda sobe
const abertura = (t: number) => 0.55 + 0.45 * liso(t, 113, 116);
const ROTOR = (t: number) => t * 1.3;

const construir = (gl: THREE.WebGLRenderer) => {
  const pm = new THREE.PMREMGenerator(gl);
  const ambiente = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  const raiz = new THREE.Group();
  const ponto = texPonto();
  const grupos = Y.map((y) => {
    const g = new THREE.Group();
    g.position.y = y;
    raiz.add(g);
    return g;
  });
  // ---------- Quarto com a lâmpada ----------
  const q = grupos[0];
  const par = new THREE.Mesh(new THREE.BoxGeometry(40, 40, 40), material("#1b2a3a", { side: THREE.BackSide, roughness: 0.9, metalness: 0 }));
  q.add(par);
  const matLamp = new THREE.MeshBasicMaterial({ color: "#fff4c8", toneMapped: false });
  const bulbo = new THREE.Mesh(new THREE.SphereGeometry(1.25, 28, 20), matLamp);
  bulbo.position.y = 1;
  const rosca = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 1, 18), material("#b8bcc2", { metalness: 0.8 }));
  rosca.position.y = 2.6;
  const fio = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 20, 8), material("#8a929b"));
  fio.position.y = 13;
  const luzQ = new THREE.PointLight("#ffe4a8", 140, 50, 1.3);
  luzQ.position.y = 1;
  const halo = pontos(1, 9, ponto, true, true);
  halo.p.setXYZ(0, 0, 1, 0);
  halo.c.setXYZ(0, 1, 0.85, 0.45);
  q.add(bulbo, rosca, fio, luzQ, halo.obj);

  // ---------- Barragem em corte: x cresce rio abaixo ----------
  const b = grupos[1];
  const ceuB = new THREE.Mesh(new THREE.PlaneGeometry(600, 300), new THREE.MeshBasicMaterial({ color: "#8fd0f0" }));
  ceuB.position.set(0, 60, -60);
  b.add(ceuB);
  const solo = new THREE.Shape([[-200, -60], [200, -60], [200, -24], [34, -24], [-8, -24], [-12, -22], [-200, -22]].map(([x, y]) => new THREE.Vector2(x, y)));
  b.add(new THREE.Mesh(new THREE.ExtrudeGeometry(solo, { depth: 30, bevelEnabled: false }), material("#6b5a45", { roughness: 0.9, metalness: 0 })));
  const barr = new THREE.Shape([[-8, -24], [22, -24], [0, 22], [-5, 22]].map(([x, y]) => new THREE.Vector2(x, y)));
  const barragem = new THREE.Mesh(new THREE.ExtrudeGeometry(barr, { depth: 30, bevelEnabled: false }), material("#c3c8ce", { roughness: 0.85, metalness: 0 }));
  b.add(barragem);
  const lago = new THREE.Mesh(new THREE.BoxGeometry(200, 40, 28), material("#2b83c4", { transparent: true, opacity: 0.88, roughness: 0.3, metalness: 0 }));
  lago.position.set(-106, -3, 15);
  b.add(lago);
  const rio = new THREE.Mesh(new THREE.BoxGeometry(170, 4, 28), material("#3b9ad6", { transparent: true, opacity: 0.88, roughness: 0.3, metalness: 0 }));
  rio.position.set(106, -22, 15);
  b.add(rio);
  // Conduto forçado e casa de força
  const camConduto = curva([[-3, 8, 30], [10, -12, 30], [18, -20, 30]], false, 0.3);
  const conduto = new THREE.Mesh(new THREE.TubeGeometry(camConduto, 40, 2.2, 18), material("#40505f", { transparent: true, opacity: 0.55, metalness: 0.2, roughness: 0.4, depthWrite: false }));
  conduto.renderOrder = 3;
  b.add(conduto);
  const casa = new THREE.Mesh(new THREE.BoxGeometry(16, 10, 28), material("#e6ddc8", { roughness: 0.8, metalness: 0 }));
  casa.position.set(26, -19, 14);
  b.add(casa);
  const gen = new THREE.Mesh(new THREE.CylinderGeometry(4, 4, 3, 28), material("#c86f3c", { metalness: 0.6 }));
  gen.position.set(26, -16, 30.5);
  gen.visible = false;
  b.add(gen);
  const aguaB = pontos(420, 0.75, ponto);
  b.add(aguaB.obj);
  luzes(b, 1.8, 2.1);

  // ---------- Caracol, pás móveis e turbina ----------
  const t3 = grupos[2];
  const corte3 = new THREE.Plane(new THREE.Vector3(0, 0, -1), 0);
  const matCar = material("#5b6d80", { metalness: 0.55, roughness: 0.4, side: THREE.DoubleSide, clippingPlanes: [corte3] });
  const caracol = new THREE.Mesh(new THREE.TorusGeometry(10.5, 3.2, 20, 80), matCar);
  caracol.rotation.x = Math.PI / 2;
  t3.add(caracol);
  const nPas = 20;
  const pasMov = Array.from({ length: nPas }, (_, i) => {
    const a = (i / nPas) * TAU;
    const m = new THREE.Mesh(new THREE.BoxGeometry(1.8, 3.4, 0.14), material("#f2b02c", { metalness: 0.5, roughness: 0.35 }));
    m.position.set(7.2 * Math.cos(a), 0, 7.2 * Math.sin(a));
    t3.add(m);
    return { m, a };
  });
  const rotor = new THREE.Group();
  t3.add(rotor);
  const matRot = material("#d7dde4", { metalness: 0.85, roughness: 0.25, side: THREE.DoubleSide });
  for (let i = 0; i < 13; i++) {
    const a = (i / 13) * TAU;
    const s = new THREE.Shape([[0, 1.8], [4.6, 1.8], [2.8, -2.8], [0.6, -3.2]].map(([x, y]) => new THREE.Vector2(x, y)));
    const pa = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.14, bevelEnabled: false }), matRot);
    pa.position.set(1.3 * Math.cos(a), 0, 1.3 * Math.sin(a));
    pa.rotation.y = -a;
    pa.rotation.x = 0.35;
    rotor.add(pa);
  }
  const eixo = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.25, 26, 28), material("#9aa5b0", { metalness: 0.8 }));
  eixo.position.y = 13;
  rotor.add(eixo);
  const marcaE = new THREE.Mesh(new THREE.BoxGeometry(0.4, 6, 2.6), material("#ef5c44"));
  marcaE.position.y = 12;
  rotor.add(marcaE);
  const tubo = new THREE.Mesh(new THREE.CylinderGeometry(4.8, 6.4, 13, 40, 1, true), material("#3a4653", { side: THREE.DoubleSide, clippingPlanes: [corte3] }));
  tubo.position.y = -8.6;
  t3.add(tubo);
  const aguaT = pontos(1000, 0.55, ponto);
  t3.add(aguaT.obj);
  luzes(t3, 1.9, 2);

  // ---------- Gerador visto de cima ----------
  const g4 = grupos[3];
  const NIM = 12;
  const rotorG = new THREE.Group();
  g4.add(rotorG);
  const disco = new THREE.Mesh(new THREE.CylinderGeometry(9.3, 9.3, 1.4, 64), material("#37414c", { metalness: 0.6, roughness: 0.45 }));
  rotorG.add(disco);
  const eixoG = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 2.2, 28), material("#9aa5b0", { metalness: 0.8 }));
  rotorG.add(eixoG);
  for (let i = 0; i < NIM; i++) {
    const a = (i / NIM) * TAU;
    const im = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.6, 2.6), material(i % 2 ? "#e8473a" : "#3a7ce8", { metalness: 0.4 }));
    im.position.set(9.4 * Math.cos(a), 0, 9.4 * Math.sin(a));
    im.rotation.y = -a;
    rotorG.add(im);
  }
  const NB = 36;
  const bobs: { m: THREE.Mesh; mat: THREE.MeshStandardMaterial; a: number }[] = [];
  for (let i = 0; i < NB; i++) {
    const a = (i / NB) * TAU;
    const mat = material("#c98545", { metalness: 0.7, roughness: 0.3, emissive: "#ffb040", emissiveIntensity: 0 });
    const m = new THREE.Mesh(new THREE.BoxGeometry(1.6, 2.8, 1.1), mat);
    m.position.set(12.4 * Math.cos(a), 0, 12.4 * Math.sin(a));
    m.rotation.y = -a;
    g4.add(m);
    bobs.push({ m, mat, a });
  }
  const anelF = new THREE.Mesh(new THREE.TorusGeometry(14, 0.8, 12, 90), material("#5d6874", { metalness: 0.6 }));
  anelF.rotation.x = Math.PI / 2;
  g4.add(anelF);
  luzes(g4, 1.9, 2);

  // ---------- Linhas de transmissão ----------
  const l5 = grupos[4];
  const chao = new THREE.Mesh(new THREE.PlaneGeometry(500, 200), material("#4f8a48", { roughness: 0.95, metalness: 0 }));
  chao.rotation.x = -Math.PI / 2;
  chao.position.set(30, 0, 0);
  l5.add(chao);
  const trafo = new THREE.Mesh(new THREE.BoxGeometry(8, 7, 7), material("#6a7581", { metalness: 0.5 }));
  trafo.position.set(-22, 3.5, 0);
  l5.add(trafo);
  [-2, 0, 2].forEach((z) => {
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.5, 3, 12), material("#d7c9a6"));
    c.position.set(-22, 8.5, z);
    l5.add(c);
  });
  const matTorre = material("#8d98a4", { metalness: 0.5 });
  [0, 26, 52].forEach((x) => {
    const pe = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 1.4, 22, 4), matTorre);
    pe.position.set(x, 11, 0);
    const br = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.4, 8), matTorre);
    br.position.set(x, 19, 0);
    l5.add(pe, br);
  });
  const linha = curva([[-22, 10, 0], [-12, 16, 0], [0, 19, 0], [13, 15.6, 0], [26, 19, 0], [39, 15.6, 0], [52, 19, 0], [60, 12, 0], [66, 7.4, 0]], false, 0.5);
  [-3, 3].forEach((z) => {
    const fioL = new THREE.Mesh(new THREE.TubeGeometry(linha, 200, 0.07, 6), material("#2b3036"));
    fioL.position.z = z;
    l5.add(fioL);
  });
  const casa5 = new THREE.Mesh(new THREE.BoxGeometry(7, 5, 7), material("#e8d9bd", { metalness: 0 }));
  casa5.position.set(68, 2.5, 0);
  const tel = new THREE.Mesh(new THREE.ConeGeometry(5.8, 3, 4), material("#b85d3a", { metalness: 0 }));
  tel.position.set(68, 6.5, 0);
  tel.rotation.y = Math.PI / 4;
  l5.add(casa5, tel);
  const energia = pontos(160, 0.8, ponto, true, true);
  l5.add(energia.obj);
  luzes(l5, 1.9, 2.2);

  const fundo = new THREE.Color("#0f1a26");
  return { raiz, grupos, aguaB, camConduto, rotor, pasMov, aguaT, rotorG, bobs, linha, energia, ambiente, fundo, matLamp, luzQ, halo };
};

const Cena3D: React.FC<{ t: number }> = ({ t }) => {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const m = useMemo(() => {
    gl.localClippingEnabled = true;
    return construir(gl);
  }, [gl]);
  const c = estado(t);
  camera.position.copy(c.p);
  camera.up.set(0, 1, 0);
  camera.fov = c.fov;
  camera.near = 0.1;
  camera.far = 1800;
  camera.lookAt(c.l);
  camera.updateProjectionMatrix();
  scene.environment = m.ambiente;
  scene.environmentIntensity = 0.5;
  m.fundo.set(c.cena === 5 ? "#8fd0f0" : "#0f1a26");
  scene.background = m.fundo;
  m.grupos.forEach((g, i) => {
    g.visible = c.cena === i + 1;
  });
  if (c.cena === 1) {
    const a = t < 12.9 ? liso(t, 0, 0.1) : 1;
    m.luzQ.intensity = 140 * a;
  } else if (c.cena === 2) {
    cada(m.aguaB.n, (i) => {
      const s = (random(`a${i}`) + t * (0.2 + random(`av${i}`) * 0.1)) % 1;
      const p = m.camConduto.getPointAt(s);
      const j = 1.5;
      m.aguaB.p.setXYZ(i, p.x + (random(`ax${i}`) - 0.5) * j, p.y + (random(`ay${i}`) - 0.5) * j, 30.3);
      const v = 0.5 + s * 0.5;
      m.aguaB.c.setXYZ(i, 0.45 + 0.5 * s, 0.8 + 0.2 * s, 1);
      void v;
    });
    m.aguaB.p.needsUpdate = m.aguaB.c.needsUpdate = true;
  } else if (c.cena === 3) {
    m.rotor.rotation.y = -ROTOR(t) * 1.2;
    const ab = abertura(t);
    m.pasMov.forEach(({ m: p, a }) => {
      p.rotation.y = -a + Math.PI / 2 - ab * 0.95;
    });
    cada(m.aguaT.n, (i) => {
      const s = (random(`t${i}`) + t * 0.26 * (0.6 + 0.4 * ab)) % 1;
      const a0 = random(`ta${i}`) * TAU;
      // Entra girando pelo caracol, aperta para o centro e cai pelo tubo
      const r = s < 0.55 ? 10.5 - (s / 0.55) * 7 : 3.5 - ((s - 0.55) / 0.45) * 0.3;
      const a = a0 + s * 7;
      const y = s < 0.55 ? (random(`ty${i}`) - 0.5) * 3 : -((s - 0.55) / 0.45) * 12 - 1;
      m.aguaT.p.setXYZ(i, r * Math.cos(a), y, r * Math.sin(a));
      const f = 0.55 + 0.45 * Math.min(1, s * 3);
      m.aguaT.c.setXYZ(i, 0.3 * f, 0.72 * f, 1 * f);
    });
    m.aguaT.p.needsUpdate = m.aguaT.c.needsUpdate = true;
  } else if (c.cena === 4) {
    const ang = ROTOR(t);
    m.rotorG.rotation.y = ang;
    const liga = liso(t, 65.5, 66.5);
    m.bobs.forEach((b) => {
      // Brilha quando um ímã passa pela bobina
      const onda = Math.abs(Math.cos(((b.a + ang) * 12) / 2));
      b.mat.emissiveIntensity = liga * onda ** 6 * 1.8;
    });
  } else if (c.cena === 5) {
    cada(m.energia.n, (i) => {
      const lado = i % 2 ? 3 : -3;
      const s = (i / m.energia.n + t * 0.18) % 1;
      const pt = m.linha.getPointAt(s);
      m.energia.p.setXYZ(i, pt.x, pt.y, lado);
      m.energia.c.setXYZ(i, 1, 0.8, 0.28);
    });
    m.energia.p.needsUpdate = m.energia.c.needsUpdate = true;
  }
  return <primitive object={m.raiz} />;
};

const palavras = transcript as Palavra[];
const blocos = fazerBlocos(palavras);
const ROTS: Rot[] = [
  [16.5, 20.5, "a barragem forma o lago", AZUL],
  [27.9, 35.4, "conduto forçado", AZUL],
  [39.2, 44.4, "o caracol", AZUL],
  [44.7, 48.7, "pás móveis"],
  [49, 52.2, "a turbina"],
  [58.7, 61.3, "eletroímãs girando", "#ff7a6b"],
  [61.6, 65.4, "bobinas de cobre paradas", LARANJA],
  [87.7, 91.7, "a água volta para o rio", AZUL],
  [94.5, 98.3, "transformador"],
  [107.7, 109.4, "sua tomada"],
  [109.6, 115, "todo mundo liga ao mesmo tempo", "#ff7a6b"],
  [115.2, 119, "as pás abrem mais"],
];
const FRASES: Fr[] = [
  [3.3, 8.6, "QUASE NADA", "FICA GUARDADO", AMARELO, 88],
  [8.9, 12.7, "COMEÇA COM", "ÁGUA CAINDO", AZUL, 90],
  [20.8, 24.2, "ENERGIA", "GUARDADA NA ALTURA", AZUL, 74],
  [24.5, 27.6, "MAIS QUEDA + MAIS ÁGUA", "MAIS ENERGIA", AMARELO, 64],
  [52.5, 55.7, "ELA SÓ", "GIRA UM EIXO", AMARELO, 88],
  [65.7, 69.9, "ÍMÃ + FIO =", "CORRENTE", AMARELO, 96],
  [70.1, 74, "QUASE", "200 ANOS", AZUL, 100],
  [83.2, 87.5, "ITAIPU: 700 MW", "POR UNIDADE", AMARELO, 78],
  [98.6, 103.3, "ALTA TENSÃO,", "MENOS PERDA", AMARELO, 88],
];
// Corrente alternada: o desenho vem do mesmo ângulo do rotor
const Onda: React.FC<{ t: number }> = ({ t }) => {
  const op = janela(t, 74.2, 74.5, 83, 83.1);
  if (op <= 0) return null;
  const pts = Array.from({ length: 121 }, (_, i) => {
    const x = (i / 120) * 760;
    const y = 90 - 76 * Math.sin((i / 120) * TAU * 3 - ROTOR(t) * 6);
    return `${x},${y}`;
  }).join(" ");
  return (
    <div style={{ position: "absolute", top: 190, left: 110, right: 110, opacity: op, background: FUNDO, borderRadius: 18, padding: "12px 14px", textAlign: "center" }}>
      <svg width={760} height={180} viewBox="0 0 760 180" style={{ width: "100%" }}>
        <polyline points={pts} fill="none" stroke={AMARELO} strokeWidth={7} strokeLinejoin="round" />
        <line x1={0} y1={90} x2={760} y2={90} stroke="rgba(255,255,255,.3)" strokeWidth={2} />
      </svg>
      <div style={{ fontFamily: INTER, fontWeight: 700, fontSize: 32, color: "#fff" }}>corrente alternada</div>
    </div>
  );
};
const Video: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  return (
    <AbsoluteFill style={{ background: "#0f1a26" }}>
      <ThreeCanvas width={width} height={height} linear={false} style={{ position: "absolute" }}>
        <Cena3D t={t} />
      </ThreeCanvas>
      <Gancho t={t} ate={3.1} a="ESTA LUZ" b="FOI GERADA" c="AGORA" tamB={130} tam={104} />
      <Frases t={t} lista={FRASES} />
      <Rotulo t={t} lista={ROTS} />
      <Onda t={t} />
      <Fim t={t} de={119.4} a="A HIDRELÉTRICA" />
      <Legenda t={t} blocos={blocos} />
      <Escuro t={t} cortes={cortesDe(CENAS)} fim={DURACAO} />
      <Audios volume={0.1} />
    </AbsoluteFill>
  );
};
export const RemotionRoot: React.FC = () => <Composition id="Video" component={Video} durationInFrames={Math.round(DURACAO * 30)} fps={30} width={1080} height={1920} />;
