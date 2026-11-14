import { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, Composition, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useFrame, useThree } from "@react-three/fiber";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { fazerCamera, cortesDe, type Cena, type K } from "../../../base/camera";
import { janela, liso, quando } from "../../../base/mat";
import { cada, pontos, texPonto } from "../../../base/tres";
import { aplicarVisual3d, compositor3d, focar } from "../../../base/visual3d";
import { Audios, Escuro } from "../../../base/ui";
import { Assinatura, Capa, Etiqueta, Numero, LegendaCurta, blocosCurtos, fundoEstudio, type Et, type Palavra } from "../../../base/tela";
import transcript from "../public/transcript.json";

// Micro-ondas por dentro. Um só mundo em fila: transformador -> magnetron (raio-X) -> guia de onda -> câmara -> comida (moléculas de água).
// Todo movimento deriva do tempo: onda (cavOn), campo elétrico (Ef), calor (casca/miolo), gelo, giro do prato.
const DURACAO = 89.3;
const palavras = transcript as Palavra[];
const blocos = blocosCurtos(palavras);
const LINHAS = [0.2, 6.147, 9.744, 14.383, 18.477, 23.533, 27.593, 33.019, 37.426, 42.586, 47.919, 52.951, 59.454, 62.761, 67.007, 72.838, 77.477, 82.729];
const L = (i: number) => LINHAS[i];
const P = (w: string, linha: number) => quando(palavras, w, L(linha) - 0.05);
const T = {
  agua0: P("água", 0),
  magnetron: P("magnetron", 1),
  trafo: P("transformador", 2),
  fila: P("filamento", 3),
  ima: P("ímã", 4),
  cav: P("cavidade", 5),
  vibra: P("vibra", 5),
  onda6: P("2,45", 6),
  guia: P("guia", 7),
  paredes: P("paredes", 8),
  telinha: P("telinha", 9),
  luz: P("luz", 9),
  molecula: P("molécula", 10),
  campo: P("campo", 11),
  gira: P("girando", 11),
  atrito: P("atrito", 12),
  cm: P("centímetros", 13),
  cond: P("condução", 13),
  pontos: P("pontos", 14),
  prato: P("prato", 14),
  gelo: P("gelo", 15),
  presas: P("presas", 15),
  garfo: P("garfo", 16),
  faisca: P("faíscas", 16),
  fim: P("atrito", 17),
};

const cl = (x: number) => Math.min(1, Math.max(0, x));
const frac = (x: number) => x - Math.floor(x);
const rnd = (i: number, s = 1) => frac(Math.sin(i * 12.9898 + s * 78.233) * 43758.5453);
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const tri = (u: number) => Math.abs((((u % 2) + 2) % 2) - 1); // onda triangular 0..1..0 (reflexão)

// ---------- Geometria ----------
const MAG = V(-13, 8, 0);
const TRAFO = V(-28, 5, 0);
const YG = 8; // altura da guia de onda
const CX0 = 1, CX1 = 24, CY0 = 0.6, CY1 = 14, CZ = 9; // câmara (interior)
const PLATE = V(12.5, 1.5, 0);
const FOOD = V(15.5, 3.1, 0);

// ---------- Estado ----------
const xrCasca = (t: number) => janela(t, L(1) + 1.2, L(1) + 2.2, L(17) - 0.9, L(17) - 0.2);
const magAberto = (t: number) => janela(t, L(2) + 3.2, L(3) + 0.4, L(6) + 1.5, L(6) + 3.0);
const eOn = (t: number) => janela(t, L(3) + 0.3, L(3) + 1.6, L(7) - 0.5, L(7) + 0.6);
const vibraOn = (t: number) => janela(t, T.vibra - 0.3, T.vibra + 0.4, L(7) - 0.5, L(7) + 0.4);
const guiOn = (t: number) => liso(t, L(6) + 0.6, L(6) + 1.6) * (1 - liso(t, L(17) - 0.6, L(17) - 0.1));
const cavOn = (t: number) => {
  const base = liso(t, T.guia + 1.2, T.guia + 2.4) * (1 - liso(t, L(17) - 0.6, L(17) - 0.1));
  const baixo = 1 - 0.78 * janela(t, L(10) - 0.4, L(10) + 0.1, L(13) - 0.3, L(13) + 0.4) - 0.7 * janela(t, L(15) - 0.3, L(15), L(16) - 0.5, L(16) - 0.1);
  return base * baixo;
};
const molOn = (t: number) => janela(t, L(10) + 0.5, L(10) + 1.6, L(13) - 0.4, L(13) - 0.1) + janela(t, L(15) + 0.3, L(15) + 1.2, L(16) - 0.7, L(16) - 0.2);
const moleculaVis = (t: number) => Math.min(1, molOn(t));
const FREQ = 1.15; // Hz do campo mostrado em câmera lenta
const Ef = (t: number) => Math.cos(2 * Math.PI * FREQ * (t - T.campo)) * liso(t, T.campo - 0.4, T.campo + 0.5);
const campoVis = (t: number) => janela(t, T.campo - 0.5, T.campo + 0.4, L(13) - 0.5, L(13) - 0.2);
const gelo = (t: number) => janela(t, T.gelo - 0.2, T.gelo + 1.2, L(16) - 0.9, L(16) - 0.3);
const calorCasca = (t: number) => liso(t, T.atrito, T.atrito + 3.5) * (1 - gelo(t));
const calorMiolo = (t: number) => liso(t, T.cond, L(14) + 1.0) * (1 - gelo(t));
const vapor = (t: number) => liso(t, T.atrito + 2.5, T.cm + 1) * (1 - liso(t, L(15) - 0.5, L(15) + 0.3));
const giraPrato = (t: number) => Math.PI * 2 * (liso(t, 0.6, 5.2) + liso(t, L(14) + 0.5, L(14) + 4.6));
const hotspots = (t: number) => janela(t, T.pontos - 0.2, T.pontos + 0.5, L(15) - 0.8, L(15) - 0.3);
const garfoOn = (t: number) => janela(t, T.garfo - 0.2, T.garfo + 0.4, L(17) - 0.8, L(17) - 0.3);
const faiscaOn = (t: number) => janela(t, T.faisca - 0.1, T.faisca + 0.2, L(17) - 0.8, L(17) - 0.4);
const luzPorta = (t: number) => janela(t, T.luz - 1.4, T.luz - 0.9, T.luz + 2.2, T.luz + 2.7);

// ---------- Câmera ----------
const k = (t: number, a: [number, number, number], d: number, az: number, el: number, fov = 38): K => {
  d *= 1.45;
  const A = (az * Math.PI) / 180;
  const E = (el * Math.PI) / 180;
  return [t, a[0] + d * Math.cos(E) * Math.sin(A), a[1] + d * Math.sin(E), a[2] + d * Math.cos(E) * Math.cos(A), a[0], a[1], a[2], fov];
};
const aMAG: [number, number, number] = [MAG.x, MAG.y, 0];
const aTRAFO: [number, number, number] = [-27, 5, 0];
const aFOOD: [number, number, number] = [FOOD.x, FOOD.y, 0];
const aCAV: [number, number, number] = [12, 7, 0];
const CENAS: Cena[] = [
  { cena: 1, ks: [k(0, aCAV, 38, 34, 14), k(3.2, aCAV, 33, 42, 14), k(L(1), [-4, 8, 0], 40, 36, 12)] },
  { cena: 2, ks: [k(L(1), aMAG, 34, 36, 14), k(T.magnetron, aMAG, 26, 22, 10), k(L(2), aMAG, 24, 14, 8)] },
  { cena: 3, ks: [k(L(2), aTRAFO, 34, 30, 12), k(T.trafo, aTRAFO, 26, 38, 12), k(L(3), [-22, 6, 0], 30, 22, 10)] },
  { cena: 4, ks: [k(L(3), aMAG, 20, 12, 6), k(T.fila, aMAG, 13, 4, 3), k(L(4), aMAG, 12, 0, 0)] },
  { cena: 5, ks: [k(L(4), aMAG, 15, 34, 10), k(T.ima, aMAG, 12.5, 14, 4), k(L(5), aMAG, 12, 4, 2)] },
  { cena: 6, ks: [k(L(5), aMAG, 13, 0, 0), k(T.cav, aMAG, 10.5, 0, 0), k(L(6), aMAG, 11, 0, 0)] },
  { cena: 7, ks: [k(L(6), [-9, 8, 0], 24, 22, 10), k(T.onda6, [-8, 8, 0], 21, 18, 8), k(L(7), [-6, 8, 0], 28, 22, 10)] },
  { cena: 8, ks: [k(L(7), [-6, 8, 0], 27, -20, 16), k(T.guia, [-4, 8, 0], 24, -16, 14), k(L(8), [0, 8, 0], 26, -10, 12)] },
  { cena: 9, ks: [k(L(8), aCAV, 36, 46, 16), k(T.paredes, aCAV, 32, 52, 14), k(L(9), aCAV, 34, 40, 12)] },
  { cena: 10, ks: [k(L(9), [12, 7, 9], 30, 16, 6), k(T.telinha, [12, 7, 9.5], 21, 12, 4), k(T.luz, [12, 7, 9.5], 24, 8, 4), k(L(10), [12, 6, 9], 28, 12, 6)] },
  { cena: 11, ks: [k(L(10), aFOOD, 22, 28, 16), k(T.molecula, aFOOD, 12.5, 12, 6), k(L(11), aFOOD, 11, 4, 2)] },
  { cena: 12, ks: [k(L(11), aFOOD, 11, 2, 0), k(T.campo, aFOOD, 10, 0, 0), k(L(12), aFOOD, 10.5, 0, 0)] },
  { cena: 13, ks: [k(L(12), aFOOD, 10.5, 0, 0), k(T.atrito, aFOOD, 9, -4, 2), k(L(13), aFOOD, 11, -6, 4)] },
  { cena: 14, ks: [k(L(13), aFOOD, 14, 10, 28), k(T.cm, aFOOD, 12, 0, 32), k(T.cond, aFOOD, 12, 0, 34), k(L(14), aFOOD, 14, 0, 30)] },
  { cena: 15, ks: [k(L(14), [12.5, 3, 0], 34, 10, 52), k(T.pontos, [12.5, 3, 0], 28, 6, 60), k(T.prato, [12.5, 2, 0], 26, 4, 62), k(L(15), [12.5, 2, 0], 30, 8, 56)] },
  { cena: 16, ks: [k(L(15), aFOOD, 16, 20, 14), k(T.gelo, aFOOD, 11, 6, 6), k(L(16), aFOOD, 11, 2, 2)] },
  { cena: 17, ks: [k(L(16), [20, 5, 0], 30, 40, 14), k(T.garfo, [21, 5, 1], 17, 34, 10), k(T.faisca, [21, 5.5, 1], 15, 26, 8), k(L(17), [21, 5, 0], 20, 30, 10)] },
  { cena: 18, ks: [k(L(17), aCAV, 44, 36, 14), k(T.fim, aCAV, 40, 30, 12), k(DURACAO, aCAV, 36, 28, 12)] },
];
const estado = fazerCamera(CENAS);

// ---------- Materiais e ajudantes ----------
const MARCA = new THREE.Color("#3b6bff");
const CIANO = new THREE.Color("#12d6ff");
const AMBAR = new THREE.Color("#ffb347");
const mat = {
  aco: (o: Partial<THREE.MeshStandardMaterialParameters> = {}) => new THREE.MeshStandardMaterial({ color: "#c9ced6", metalness: 1, roughness: 0.25, ...o }),
  aluminio: (o: Partial<THREE.MeshStandardMaterialParameters> = {}) => new THREE.MeshStandardMaterial({ color: "#b8bec7", metalness: 0.8, roughness: 0.35, ...o }),
  borracha: (c = "#1b1d22") => new THREE.MeshStandardMaterial({ color: c, metalness: 0, roughness: 0.85 }),
  plastico: (c: string, r = 0.45) => new THREE.MeshStandardMaterial({ color: c, metalness: 0, roughness: r }),
  cobre: () => new THREE.MeshStandardMaterial({ color: "#c46a2c", metalness: 1, roughness: 0.3 }),
  vidro: (c = "#9fb4d8", op = 0.22) => new THREE.MeshPhysicalMaterial({ color: c, metalness: 0.2, roughness: 0.12, transparent: true, opacity: op, depthWrite: false }),
};
const caixa = (w: number, h: number, d: number, m: THREE.Material, x = 0, y = 0, z = 0) => {
  const bx = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
  bx.position.set(x, y, z);
  return bx;
};
const cil = (r: number, h: number, m: THREE.Material, eixo: "x" | "y" | "z", x = 0, y = 0, z = 0, segs = 40, r2?: number) => {
  const cy = new THREE.Mesh(new THREE.CylinderGeometry(r, r2 ?? r, h, segs), m);
  if (eixo === "x") cy.rotation.z = Math.PI / 2;
  if (eixo === "z") cy.rotation.x = Math.PI / 2;
  cy.position.set(x, y, z);
  return cy;
};
// cilindro entre y0 e y1 no eixo y
const cilY = (r: number, y0: number, y1: number, m: THREE.Material, segs = 48, r2?: number) => cil(r, y1 - y0, m, "y", 0, (y0 + y1) / 2, 0, segs, r2);
const anel = (r: number, tb: number, m: THREE.Material, y: number) => {
  const a = new THREE.Mesh(new THREE.TorusGeometry(r, tb, 12, 48), m);
  a.rotation.x = Math.PI / 2;
  a.position.y = y;
  return a;
};
const curvaDe = (p: number[][], tensao = 0.4) => new THREE.CatmullRomCurve3(p.map((q) => V(q[0], q[1], q[2] ?? 0)), false, "catmullrom", tensao);
const tubo = (cv: THREE.Curve<THREE.Vector3>, r: number, m: THREE.Material, segs = 120) => new THREE.Mesh(new THREE.TubeGeometry(cv, segs, r, 16), m);
const helice = (r: number, voltas: number, tb: number, m: THREE.Material) => {
  const pm: THREE.Vector3[] = [];
  const n = voltas * 24;
  cada(n + 1, (i) => pm.push(V(Math.cos((i / 24) * Math.PI * 2) * r, i / n, Math.sin((i / 24) * Math.PI * 2) * r)));
  return tubo(new THREE.CatmullRomCurve3(pm), tb, m, n * 3);
};
const luzes = (g: THREE.Group, alvo: THREE.Vector3, area: number, roxo: THREE.Vector3, sol: [number, number, number] = [6, 11, 8]) => {
  const hemi = new THREE.HemisphereLight("#ffffff", "#2b2440", 1.0);
  const s = new THREE.DirectionalLight("#ffffff", 2.6);
  g.add(hemi, s);
  aplicarVisual3d(g, { sol: [alvo.x + sol[0], alvo.y + sol[1], alvo.z + sol[2]], alvo: [alvo.x, alvo.y, alvo.z], area, raioMax: 0.04 });
  const contra = new THREE.DirectionalLight("#7fb6ff", 2.2);
  contra.position.set(alvo.x - 6, alvo.y + 8, alvo.z - 12);
  contra.target.position.copy(alvo);
  const pl = new THREE.PointLight("#8b3dff", 6, area * 2.4, 1.5);
  pl.position.copy(roxo);
  g.add(contra, contra.target, pl);
};
const piso = (g: THREE.Group, y: number, r: number, cor = "#161a2a") => {
  const p = new THREE.Mesh(new THREE.CircleGeometry(r, 96), new THREE.MeshStandardMaterial({ color: cor, roughness: 0.85, metalness: 0.05, envMapIntensity: 0.2 }));
  p.rotation.x = -Math.PI / 2;
  p.position.y = y;
  g.add(p);
  return p;
};


// ---------- Ajudantes novos ----------
const mT = (m: THREE.MeshStandardMaterial | THREE.MeshPhysicalMaterial) => {
  m.transparent = true;
  return m;
};
// cilindro unitário no eixo x entre x0 e x1 (raio fixo)
const eixoX = (r: number, m: THREE.Material, y: number, z = 0, segs = 40) => {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1, segs), m));
  g.rotation.z = Math.PI / 2;
  g.position.set(0, y, z);
  const set = (x0: number, x1: number) => {
    g.position.x = (x0 + x1) / 2;
    g.scale.set(1, Math.max(0.001, x1 - x0), 1);
  };
  return { g, set };
};
// cilindro unitário no eixo z entre z0 e z1
const brilhar = (m: THREE.MeshStandardMaterial, s: number) => {
  if (s <= 0) return;
  m.emissive.copy(MARCA).lerp(CIANO, 0.4).multiplyScalar(0.6 * s);
  m.emissiveIntensity = 1;
};


// ---------- Mundo ----------
const NMOL = 16;
const base = (i: number): [number, number, number] => [(i % 4 - 1.5) * 0.95 + (rnd(i, 1) - 0.5) * 0.4, (Math.floor(i / 4) % 4 - 1.5) * 0.7 + (rnd(i, 2) - 0.5) * 0.3, (rnd(i, 3) - 0.5) * 1.8];
const rede = (i: number): [number, number, number] => [((i % 4) - 1.5) * 0.95, (Math.floor(i / 4) % 2 - 0.5) * 1.3, (Math.floor(i / 8) - 0.5) * 1.3];
const COBRE = "#c46a2c";

const construir = (gl: THREE.WebGLRenderer) => {
  const pm = new THREE.PMREMGenerator(gl);
  const ambiente = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  const raiz = new THREE.Group();
  const g = new THREE.Group();
  raiz.add(g);
  const cascas: THREE.MeshStandardMaterial[] = [];
  const casc = (m: THREE.MeshStandardMaterial) => {
    mT(m);
    cascas.push(m);
    return m;
  };
  const semSombra = (o: THREE.Object3D) => {
    o.userData.semSombra = true;
    return o;
  };

  const chao = piso(g, -0.7, 140, "#141829");
  chao.position.x = 0;

  // ---- Transformador ----
  const trafoG = new THREE.Group();
  trafoG.position.copy(TRAFO);
  g.add(trafoG);
  trafoG.add(caixa(11, 9, 7, mat.aco({ color: "#5d636d", roughness: 0.45 }), 0, 0, 0));
  const mBobina = new THREE.MeshStandardMaterial({ color: COBRE, metalness: 1, roughness: 0.3 });
  [-2.9, 2.9].forEach((x) => trafoG.add(cil(3.3, 8.8, mBobina, "z", x, 0, 0, 40)));
  trafoG.add(caixa(12, 0.8, 8, mat.aco({ color: "#3a4150" }), 0, -4.8, 0));
  const cabo = curvaDe([[-24, 3, 3.6], [-21, 6, 5.5], [-18.5, 9, 5.8], [-16.8, 9.6, 4.2]], 0.5);
  g.add(tubo(cabo, 0.35, mat.plastico("#c43b3b", 0.5), 60));
  const caboP = pontos(26, 0.5, texPonto(), true);
  g.add(caboP.obj);
  const tomada = curvaDe([[-40, -0.2, 5], [-34, 0.4, 5.5], [-33, 2, 4]], 0.5);
  g.add(tubo(tomada, 0.4, mat.plastico("#16181d", 0.7), 40));

  // ---- Magnetron ----
  const magG = new THREE.Group();
  magG.position.copy(MAG);
  g.add(magG);
  const magMats: THREE.MeshStandardMaterial[] = [];
  const cm = (m: THREE.MeshStandardMaterial) => {
    mT(m);
    magMats.push(m);
    return m;
  };
  const mTubo = cm(new THREE.MeshStandardMaterial({ color: "#aeb4bd", metalness: 0.85, roughness: 0.3, side: THREE.DoubleSide }));
  const tubo4 = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.2, 5, 64, 1, true), mTubo);
  tubo4.rotation.x = Math.PI / 2;
  magG.add(semSombra(tubo4));
  const mTampa = new THREE.MeshStandardMaterial({ color: "#3b6bff", metalness: 0.5, roughness: 0.35, emissive: new THREE.Color("#000000") });
  const mCostas = new THREE.MeshStandardMaterial({ color: "#c43b3b", metalness: 0.5, roughness: 0.35, emissive: new THREE.Color("#000000") });
  const tampaF = cil(4.4, 0.5, mTampa, "z", 0, 0, 2.7, 64);
  mT(mTampa);
  magMats.push(mTampa);
  magG.add(semSombra(tampaF), cil(4.4, 0.5, mCostas, "z", 0, 0, -2.7, 64));
  const mAleta = cm(new THREE.MeshStandardMaterial({ color: "#8f96a1", metalness: 0.8, roughness: 0.35, side: THREE.DoubleSide }));
  cada(6, (i) => {
    const f = new THREE.Mesh(new THREE.RingGeometry(4.2, 5.5, 64), mAleta);
    f.position.z = -1.8 + i * 0.72;
    magG.add(semSombra(f));
  });
  const mVane = new THREE.MeshStandardMaterial({ color: COBRE, metalness: 1, roughness: 0.3, emissive: new THREE.Color("#000000") });
  cada(8, (i) => {
    const v = new THREE.Group();
    v.rotation.z = (i / 8) * Math.PI * 2;
    v.add(caixa(1.9, 0.4, 5, mVane, 2.55, 0, 0));
    magG.add(v);
  });
  const mCat = new THREE.MeshStandardMaterial({ color: "#6a5a4a", metalness: 0.6, roughness: 0.4, emissive: new THREE.Color("#ff6a1a"), emissiveIntensity: 0 });
  magG.add(cil(0.85, 5.2, mCat, "z", 0, 0, 0, 24));
  const eletr = pontos(160, 0.34, texPonto(), true);
  magG.add(eletr.obj);
  const campoM = pontos(70, 0.3, texPonto(), true);
  magG.add(campoM.obj);
  const antena = eixoX(0.4, mat.aco({ color: "#e3e6eb", roughness: 0.2 }), YG);
  antena.set(-14, -5);
  g.add(antena.g);

  // ---- Guia de onda ----
  const mGuia = casc(new THREE.MeshStandardMaterial({ color: "#aab3bf", metalness: 0.85, roughness: 0.32 }));
  const guia = caixa(10, 5, 6.4, mGuia, -4, YG, 0);
  g.add(semSombra(guia));
  const guiaP = pontos(150, 0.36, texPonto(), true);
  g.add(guiaP.obj);

  // ---- Câmara ----
  const mParede = casc(new THREE.MeshStandardMaterial({ color: "#b9bfc9", metalness: 0.85, roughness: 0.3 }));
  const W = CX1 - CX0 + 1, H = CY1 - CY0 + 1.2;
  const cx = (CX0 + CX1) / 2;
  g.add(
    semSombra(caixa(W, H, 0.5, mParede, cx, 7.3, -CZ - 0.25)),
    semSombra(caixa(0.5, H, 2 * CZ + 1, mParede, CX0 - 0.25, 7.3, 0)),
    semSombra(caixa(0.5, H, 2 * CZ + 1, mParede, CX1 + 0.25, 7.3, 0)),
    semSombra(caixa(W, 0.5, 2 * CZ + 1, mParede, cx, CY1 + 0.25, 0)),
    caixa(W, 0.6, 2 * CZ + 1, mParede, cx, CY0 - 0.3, 0),
  );
  const mPainel = casc(new THREE.MeshStandardMaterial({ color: "#1c2030", metalness: 0.4, roughness: 0.4 }));
  g.add(semSombra(caixa(7.4, 15.2, 19, mPainel, 28.2, 7.3, -0.2)));
  g.add(caixa(4, 1.6, 0.2, new THREE.MeshStandardMaterial({ color: "#12d6ff", emissive: new THREE.Color("#12d6ff"), emissiveIntensity: 0.8 }), 28.2, 11.5, 9.4));
  g.add(cil(1.1, 0.5, mat.aco({ color: "#8d949f" }), "z", 28.2, 6.5, 9.6, 32));
  // porta
  const mMoldura = casc(new THREE.MeshStandardMaterial({ color: "#15171d", roughness: 0.5 }));
  const zp = CZ + 0.5;
  g.add(
    semSombra(caixa(W + 0.6, 1.1, 1, mMoldura, cx, CY1 + 0.55, zp)),
    semSombra(caixa(W + 0.6, 1.1, 1, mMoldura, cx, CY0 - 0.55, zp)),
    semSombra(caixa(1.1, H, 1, mMoldura, CX0 - 0.25, 7.3, zp)),
    semSombra(caixa(1.1, H, 1, mMoldura, CX1 + 0.25, 7.3, zp)),
  );
  const mVidroPorta = new THREE.MeshStandardMaterial({ color: "#10131c", metalness: 0.3, roughness: 0.15, transparent: true, opacity: 0.3, depthWrite: false });
  g.add(semSombra(caixa(CX1 - CX0, CY1 - CY0, 0.15, mVidroPorta, cx, (CY0 + CY1) / 2, zp)));
  const mGrade = new THREE.MeshStandardMaterial({ color: "#3a4150", metalness: 0.9, roughness: 0.35, transparent: true });
  const grade = new THREE.Group();
  for (let i = 0; i <= 23; i++) grade.add(caixa(0.05, CY1 - CY0, 0.1, mGrade, CX0 + i + 0.0, (CY0 + CY1) / 2, zp + 0.1));
  for (let j = 0; j <= 13; j++) grade.add(caixa(CX1 - CX0, 0.05, 0.1, mGrade, cx, CY0 + j + 0.0, zp + 0.1));
  g.add(semSombra(grade));
  g.add(semSombra(caixa(0.5, 6, 0.6, casc(new THREE.MeshStandardMaterial({ color: "#cfd4db", metalness: 1, roughness: 0.25 })), CX1 + 1.6, 7, zp + 0.6)));
  // lâmpada interna
  const lamp = new THREE.PointLight("#ffd9a0", 14, 40, 1.6);
  lamp.position.set(12, 12.8, 3);
  g.add(lamp);

  // ---- Prato giratório, tigela e comida ----
  const plateG = new THREE.Group();
  plateG.position.copy(PLATE);
  g.add(plateG);
  const mPrato = new THREE.MeshPhysicalMaterial({ color: "#bcd0e6", metalness: 0.1, roughness: 0.1, transparent: true, opacity: 0.55, depthWrite: false });
  plateG.add(cil(7.5, 0.3, mPrato, "y", 0, 0, 0, 72));
  const arco = new THREE.Mesh(new THREE.TorusGeometry(7.5, 0.14, 10, 72), mPrato);
  arco.rotation.x = Math.PI / 2;
  plateG.add(arco);
  const rolete = new THREE.Group();
  cada(3, (i) => {
    const a = (i / 3) * Math.PI * 2;
    rolete.add(cil(0.7, 0.6, mat.aco({ color: "#6e7580" }), "y", Math.cos(a) * 4.6, -0.6, Math.sin(a) * 4.6, 24));
    rolete.add(caixa(4.6, 0.25, 0.5, mat.aco({ color: "#5d636d" }), Math.cos(a) * 2.3, -0.4, Math.sin(a) * 2.3));
    rolete.children[rolete.children.length - 1].rotation.y = -a;
  });
  plateG.add(rolete);
  const bowlG = new THREE.Group();
  bowlG.position.set(FOOD.x - PLATE.x, 0, 0);
  plateG.add(bowlG);
  const mTigela = new THREE.MeshStandardMaterial({ color: "#f1ede6", roughness: 0.3, metalness: 0.05, side: THREE.DoubleSide, transparent: true });
  const tigela = new THREE.Mesh(new THREE.CylinderGeometry(3.5, 2.4, 2.8, 48, 1, true), mTigela);
  tigela.position.y = 1.55;
  const fundoT = cil(2.4, 0.2, mTigela, "y", 0, 0.25, 0, 40);
  bowlG.add(tigela, fundoT);
  const mCasca = new THREE.MeshStandardMaterial({ color: "#ff9a3c", roughness: 0.2, transparent: true, opacity: 0.55, depthWrite: false, emissive: new THREE.Color("#ff4a12"), emissiveIntensity: 0 });
  const mMiolo = new THREE.MeshStandardMaterial({ color: "#ff8030", roughness: 0.25, transparent: true, opacity: 0.85, emissive: new THREE.Color("#ff4a12"), emissiveIntensity: 0 });
  bowlG.add(cil(3.05, 2.2, mCasca, "y", 0, 1.6, 0, 48, 2.6));
  bowlG.add(cil(1.6, 1.8, mMiolo, "y", 0, 1.6, 0, 32, 1.35));
  const vaporP = pontos(90, 0.9, texPonto(), true);
  g.add(vaporP.obj);
  const penP = pontos(90, 0.3, texPonto(), true);
  g.add(penP.obj);
  const luzP = pontos(70, 0.45, texPonto(), true);
  g.add(luzP.obj);
  const cavP = pontos(300, 0.38, texPonto(), true);
  g.add(cavP.obj);
  // pontos fortes e fracos
  const spots: { m: THREE.MeshBasicMaterial; x: number; z: number }[] = [];
  [5, 10, 15, 20].forEach((x, ix) =>
    [-5, 0, 5].forEach((z, iz) => {
      const m = new THREE.MeshBasicMaterial({ color: "#12d6ff", transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
      const s = new THREE.Mesh(new THREE.SphereGeometry(1.7, 24, 16), m);
      s.position.set(x, 3.2, z);
      s.renderOrder = 7;
      g.add(s);
      spots.push({ m, x: ix, z: iz });
    }),
  );

  // ---- Moléculas de água (grandes, só na comida) ----
  const molG = new THREE.Group();
  molG.position.copy(FOOD);
  g.add(molG);
  const mO = new THREE.MeshStandardMaterial({ color: "#3b8bff", roughness: 0.25, emissive: new THREE.Color("#1c4fd0"), emissiveIntensity: 0.6 });
  const mH = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.3, emissive: new THREE.Color("#ff5a4a"), emissiveIntensity: 0.55 });
  const mols = [] as THREE.Group[];
  cada(NMOL, (i) => {
    const m = new THREE.Group();
    const o = new THREE.Mesh(new THREE.SphereGeometry(0.36, 24, 16), mO);
    const h1 = new THREE.Mesh(new THREE.SphereGeometry(0.21, 20, 14), mH);
    const h2 = new THREE.Mesh(new THREE.SphereGeometry(0.21, 20, 14), mH);
    h1.position.set(-0.42, 0.34, 0);
    h2.position.set(0.42, 0.34, 0);
    m.add(o, h1, h2);
    molG.add(m);
    mols.push(m);
  });
  const mPlacaE = [0, 1].map(() => new THREE.MeshStandardMaterial({ color: "#c43b3b", emissive: new THREE.Color("#ff3b3b"), emissiveIntensity: 0.8, transparent: true, opacity: 0, depthWrite: false }));
  const placaE = [-3.2, 3.2].map((dx, i) => {
    const p = caixa(0.25, 4.4, 4.4, mPlacaE[i], FOOD.x + dx, FOOD.y, 0);
    g.add(p);
    return p;
  });
  const fagulhas = pontos(100, 0.28, texPonto(), true);
  g.add(fagulhas.obj);

  // ---- Garfo ----
  const garfoG = new THREE.Group();
  garfoG.position.set(21.4, CY0, 2);
  g.add(garfoG);
  const mGarfo = mat.aco({ color: "#e8ebf0", roughness: 0.15, emissive: new THREE.Color("#8fb4ff"), emissiveIntensity: 0 });
  garfoG.add(cil(0.28, 6, mGarfo, "y", 0, 3, 0, 16), caixa(1.3, 0.25, 0.22, mGarfo, 0, 6.1, 0));
  [-0.55, -0.18, 0.18, 0.55].forEach((x) => garfoG.add(caixa(0.12, 1.9, 0.18, mGarfo, x, 7.1, 0)));
  const faiscas = pontos(60, 0.5, texPonto(), true);
  g.add(faiscas.obj);
  const luzFaisca = new THREE.PointLight("#bcd4ff", 0, 30, 1.6);
  luzFaisca.position.set(21.4, 8.2, 2.5);
  g.add(luzFaisca);

  luzes(g, V(-2, 7, 0), 38, V(-8, 12, 14), [10, 20, 14]);
  let sol: THREE.DirectionalLight | null = null;
  g.traverse((o) => {
    const l = o as THREE.DirectionalLight;
    if (l.isDirectionalLight && l.castShadow) sol = l;
    if (o.userData.semSombra) o.castShadow = false;
  });
  const cupula = new THREE.Mesh(new THREE.SphereGeometry(700, 48, 24), new THREE.MeshBasicMaterial({ map: fundoEstudio(), side: THREE.BackSide, fog: false, toneMapped: false }));
  raiz.add(cupula);
  return { raiz, g, ambiente, cascas, magMats, sol: sol as THREE.DirectionalLight | null, trafoG, mBobina, caboP, cabo, mTampa, mCostas, mVane, mCat, eletr, campoM, antena, guiaP, mVidroPorta, mGrade, lamp, plateG, mTigela, mCasca, mMiolo, vaporP, penP, luzP, cavP, spots, molG, mols, mPlacaE, mO, mH, fagulhas, garfoG, mGarfo, faiscas, luzFaisca };
};
type Mundo = ReturnType<typeof construir>;

const tmp = V(0, 0, 0);
const CORES_ESQ = new THREE.Color("#ff3b3b");
const CORES_DIR = new THREE.Color("#3b6bff");
const atualizar = (w: Mundo, t: number, foco: THREE.Vector3) => {
  const xr = xrCasca(t);
  w.cascas.forEach((m) => {
    m.opacity = 1 - 0.88 * xr;
    m.depthWrite = m.opacity > 0.95;
  });
  const mg = magAberto(t);
  w.magMats.forEach((m) => {
    m.opacity = 1 - 0.92 * mg;
    m.depthWrite = m.opacity > 0.95;
  });
  const telinha = janela(t, L(9) - 0.2, L(9) + 0.3, L(10) - 0.2, L(10) + 0.3);
  w.mVidroPorta.opacity = 0.3 * (1 - xr) + 0.04 * xr;
  w.mGrade.opacity = Math.max(0.5 * (1 - xr), telinha);
  w.mGrade.depthWrite = w.mGrade.opacity > 0.95;

  // transformador e cabo
  const tz = janela(t, L(2), L(2) + 0.4, L(3) - 0.2, L(3) + 0.3);
  w.mBobina.emissive.set("#ff7a2a").multiplyScalar(0);
  w.mBobina.emissive.set("#ff7a2a");
  w.mBobina.emissiveIntensity = 0.6 * tz;
  cada(w.caboP.n, (i) => {
    const u = frac(i / w.caboP.n + t * 0.5);
    w.cabo.getPointAt(u, tmp);
    w.caboP.p.setXYZ(i, tmp.x, tmp.y, tmp.z);
    const bb = tz * 1.0 + 0.0;
    w.caboP.c.setXYZ(i, 1.0 * bb, 0.6 * bb, 0.15 * bb);
  });
  w.caboP.p.needsUpdate = w.caboP.c.needsUpdate = true;

  // magnetron: filamento, elétrons em espiral, ímãs, cavidades
  const fil = liso(t, L(3), L(3) + 1.0) * (1 - liso(t, L(7), L(7) + 0.6));
  w.mCat.emissiveIntensity = 2.2 * fil;
  const eo = eOn(t);
  cada(w.eletr.n, (i) => {
    const bunch = i % 8;
    const u = frac(rnd(i, 3) + t * 0.45);
    const r = 0.95 + 2.4 * u;
    const a = t * 3.2 + (bunch / 8) * Math.PI * 2 - (r - 0.95) * 0.9 + (rnd(i, 4) - 0.5) * 0.25;
    w.eletr.p.setXYZ(i, Math.cos(a) * r, Math.sin(a) * r, (rnd(i, 5) - 0.5) * 4.4);
    const bb = eo * (u < 0.1 ? u * 10 : 1);
    w.eletr.c.setXYZ(i, 0.5 * bb, 0.85 * bb, 1.0 * bb);
  });
  w.eletr.p.needsUpdate = w.eletr.c.needsUpdate = true;
  const imaB = janela(t, L(4), L(4) + 0.4, L(5) - 0.4, L(5));
  w.mTampa.emissive.set("#3b6bff").multiplyScalar(0.5 * imaB);
  w.mCostas.emissive.set("#ff3b3b").multiplyScalar(0.5 * imaB);
  cada(w.campoM.n, (i) => {
    const u = frac(rnd(i, 7) + t * 0.6);
    const a = rnd(i, 8) * Math.PI * 2;
    const r = 3.6 * Math.sqrt(rnd(i, 9));
    w.campoM.p.setXYZ(i, Math.cos(a) * r, Math.sin(a) * r, -2.8 + 5.6 * u);
    const bb = imaB * 0.9;
    w.campoM.c.setXYZ(i, 0.55 * bb, 0.25 * bb, 1.0 * bb);
  });
  w.campoM.p.needsUpdate = w.campoM.c.needsUpdate = true;
  const vb = vibraOn(t);
  w.mVane.emissive.set("#12d6ff").multiplyScalar(vb * (0.5 + 0.5 * Math.sin(t * 22)) * 0.9);

  // onda na guia: cresce a partir da antena
  const go = guiOn(t);
  cada(w.guiaP.n, (i) => {
    const u = frac(i / w.guiaP.n + t * 0.22);
    const x = -8.6 + 9.6 * u;
    const y = YG + 1.3 * Math.sin(2 * Math.PI * (u * 3.2 - t * 0.9));
    w.guiaP.p.setXYZ(i, x, y, (rnd(i, 2) - 0.5) * 2.4);
    const bb = go * (u < 0.06 ? u / 0.06 : 1);
    w.guiaP.c.setXYZ(i, 0.3 * bb, 0.8 * bb, 1.0 * bb);
  });
  w.guiaP.p.needsUpdate = w.guiaP.c.needsUpdate = true;

  // ondas quicando na câmara
  const co = cavOn(t);
  const WX = CX1 - CX0 - 0.8, WY = CY1 - CY0 - 0.8, WZ = 2 * CZ - 0.8;
  cada(w.cavP.n, (i) => {
    const a = frac(t * 0.11 + rnd(i, 1)) * 9;
    const s = 8 + 6 * rnd(i, 2);
    let dx = 0.3 + 0.7 * rnd(i, 3), dy = (rnd(i, 4) - 0.5) * 1.2, dz = (rnd(i, 5) - 0.5) * 1.5;
    const n = Math.hypot(dx, dy, dz);
    dx /= n; dy /= n; dz /= n;
    const x = CX0 + 0.4 + WX * tri(dx * s * a / WX + 0.0);
    const y = CY0 + 0.4 + WY * tri((YG - CY0 - 0.4) / WY + (dy * s * a) / WY);
    const z = -CZ + 0.4 + WZ * tri(0.5 + (dz * s * a) / WZ);
    w.cavP.p.setXYZ(i, x, y, z);
    const bb = co * Math.sin(Math.PI * (a / 9)) * 0.95;
    if (i % 2) w.cavP.c.setXYZ(i, 0.3 * bb, 0.8 * bb, 1.0 * bb);
    else w.cavP.c.setXYZ(i, 0.55 * bb, 0.28 * bb, 1.0 * bb);
  });
  w.cavP.p.needsUpdate = w.cavP.c.needsUpdate = true;

  // luz passando pela porta (e a onda ficando de fora)
  const lp = luzPorta(t);
  cada(w.luzP.n, (i) => {
    const u = frac(t * 0.5 + rnd(i, 3));
    const x0 = 3 + 19 * rnd(i, 4), y0 = 2 + 10 * rnd(i, 5);
    const z = 3 + u * 16;
    w.luzP.p.setXYZ(i, x0 + (x0 - 12.5) * u * 0.25, y0 + (y0 - 7) * u * 0.2, z);
    const bb = lp * (u > 0.85 ? 1 - (u - 0.85) / 0.15 : 1);
    w.luzP.c.setXYZ(i, 1.0 * bb, 0.9 * bb, 0.55 * bb);
  });
  w.luzP.p.needsUpdate = w.luzP.c.needsUpdate = true;

  // prato e comida
  w.plateG.rotation.y = giraPrato(t);
  const gl = gelo(t);
  const mv = moleculaVis(t);
  const cc = calorCasca(t), cmi = calorMiolo(t);
  w.mCasca.color.set("#ff9a3c").lerp(new THREE.Color("#bfe9ff"), gl);
  w.mCasca.emissive.set("#ff4a12");
  w.mCasca.emissiveIntensity = 1.5 * cc;
  w.mCasca.opacity = (0.55 - 0.45 * mv) * 1;
  w.mMiolo.color.set("#ff8030").lerp(new THREE.Color("#a8dcf5"), gl);
  w.mMiolo.emissiveIntensity = 1.3 * cmi;
  w.mMiolo.opacity = 0.85 - 0.78 * mv;
  w.mTigela.opacity = 1 - 0.93 * mv;
  w.mTigela.depthWrite = mv < 0.05;
  w.mMiolo.depthWrite = mv < 0.05;

  // vapor sobe da tigela
  const vp = vapor(t);
  cada(w.vaporP.n, (i) => {
    const u = frac(t * 0.28 + rnd(i, 1));
    w.vaporP.p.setXYZ(i, FOOD.x + (rnd(i, 2) - 0.5) * 3.8 + Math.sin(t + i) * 0.4 * u, FOOD.y + 1.2 + u * 5, (rnd(i, 3) - 0.5) * 3.8);
    const bb = vp * 0.5 * Math.sin(Math.PI * u);
    w.vaporP.c.setXYZ(i, 0.85 * bb, 0.9 * bb, 1.0 * bb);
  });
  w.vaporP.p.needsUpdate = w.vaporP.c.needsUpdate = true;

  // penetração da onda (poucos cm) e condução do calor
  const pen = janela(t, L(13) - 0.1, L(13) + 0.4, T.cond - 0.3, T.cond + 0.2);
  const cond = janela(t, T.cond, T.cond + 0.5, L(14) - 0.5, L(14) - 0.1);
  cada(w.penP.n, (i) => {
    const a = rnd(i, 1) * Math.PI * 2;
    const u = frac(t * 0.5 + rnd(i, 2));
    const isCond = i % 3 === 0;
    const r = isCond ? 3.0 - 2.6 * u : 3.5 - 1.5 * u;
    w.penP.p.setXYZ(i, FOOD.x + Math.cos(a) * r, FOOD.y + (rnd(i, 3) - 0.5) * 1.8, Math.sin(a) * r);
    if (isCond) {
      const bb = cond * Math.sin(Math.PI * u);
      w.penP.c.setXYZ(i, 1.0 * bb, 0.5 * bb, 0.12 * bb);
    } else {
      const bb = pen * (1 - u);
      w.penP.c.setXYZ(i, 0.3 * bb, 0.8 * bb, 1.0 * bb);
    }
  });
  w.penP.p.needsUpdate = w.penP.c.needsUpdate = true;

  // pontos fortes e fracos
  const hs = hotspots(t);
  w.spots.forEach((s) => {
    const forte = (s.x + s.z) % 2 === 0;
    w.spots[0] && (s.m.opacity = hs * (forte ? 0.5 + 0.12 * Math.sin(t * 4) : 0.1));
    s.m.color.set(forte ? "#ff7a3c" : "#3b6bff");
  });

  // moléculas
  const e = Ef(t);
  const jit = liso(t, T.atrito - 0.3, T.atrito + 2.5) * (1 - liso(t, L(13) - 0.3, L(13) + 0.2));
  w.molG.visible = mv > 0.01;
  w.mols.forEach((m, i) => {
    const b = base(i), r = rede(i);
    const px = b[0] + (r[0] - b[0]) * gl, py = b[1] + (r[1] - b[1]) * gl, pz = b[2] + (r[2] - b[2]) * gl;
    const dr = (1 - 0.92 * gl) * (0.14 + 0.12 * jit) * 2.2;
    const wob = 1 + 3 * jit;
    m.position.set(
      px + dr * Math.sin(t * 0.9 * wob + i * 2.1) + 0.05 * jit * Math.sin(t * 17 + i),
      py + dr * Math.cos(t * 0.8 * wob + i * 1.3) + 0.05 * jit * Math.sin(t * 19 + i * 2),
      pz,
    );
    const lag = Ef(t - 0.05 * rnd(i, 6));
    m.rotation.z = (-(Math.PI / 2) * 0.82 * lag + Math.sin(t * 9 + i) * 0.35 * jit) * (1 - gl) + Math.sin(t * 11 + i) * 0.05 * gl;
    m.scale.setScalar(Math.max(0.001, mv));
  });
  w.mO.emissiveIntensity = 0.6;
  const cv = campoVis(t);
  const mixE = 0.5 + 0.5 * Math.max(-1, Math.min(1, e * 1.4));
  w.mPlacaE[0].color.copy(CORES_DIR).lerp(CORES_ESQ, mixE);
  w.mPlacaE[0].emissive.copy(CORES_DIR).lerp(CORES_ESQ, mixE);
  w.mPlacaE[1].color.copy(CORES_ESQ).lerp(CORES_DIR, mixE);
  w.mPlacaE[1].emissive.copy(CORES_ESQ).lerp(CORES_DIR, mixE);
  w.mPlacaE.forEach((m) => (m.opacity = 0.6 * cv));
  // fagulhas do atrito
  const fa = janela(t, T.atrito - 0.2, T.atrito + 0.4, L(13) - 0.2, L(13) + 0.3);
  cada(w.fagulhas.n, (i) => {
    const bI = base(i % NMOL);
    const u = frac(t * 1.6 + rnd(i, 1));
    const a = rnd(i, 2) * Math.PI * 2, el = (rnd(i, 3) - 0.5) * 2;
    w.fagulhas.p.setXYZ(i, FOOD.x + bI[0] + Math.cos(a) * u * 0.9, FOOD.y + bI[1] + Math.sin(a) * u * 0.9, bI[2] + el * u * 0.6);
    const bb = fa * (1 - u);
    w.fagulhas.c.setXYZ(i, 1.0 * bb, 0.5 * bb, 0.1 * bb);
  });
  w.fagulhas.p.needsUpdate = w.fagulhas.c.needsUpdate = true;

  // garfo e faíscas
  const go2 = garfoOn(t);
  w.garfoG.visible = go2 > 0.01;
  w.garfoG.scale.set(1, Math.max(0.01, go2), 1);
  const fo = faiscaOn(t);
  const flick = (k2: number) => (rnd(Math.floor(t * 20) + k2, 5) > 0.4 ? 1 : 0.15);
  w.mGarfo.emissiveIntensity = 1.4 * fo * flick(0);
  cada(w.faiscas.n, (i) => {
    const pt = [-0.55, -0.18, 0.18, 0.55][i % 4];
    const u = frac(t * 7 + rnd(i, 1));
    w.faiscas.p.setXYZ(i, 21.4 + pt + (rnd(i, 2) - 0.5) * 1.6 * u, CY0 + 8.0 + (rnd(i, 3) - 0.2) * 1.6 * u, 2 + (rnd(i, 4) - 0.5) * 1.2 * u);
    const bb = fo * flick(i % 7) * (1 - u);
    w.faiscas.c.setXYZ(i, 0.85 * bb, 0.92 * bb, 1.0 * bb);
  });
  w.faiscas.p.needsUpdate = w.faiscas.c.needsUpdate = true;
  w.luzFaisca.intensity = 90 * fo * flick(3);

  // sol segue o foco da câmera
  if (w.sol) {
    w.sol.target.position.copy(foco);
    w.sol.position.set(foco.x + 10, foco.y + 20, foco.z + 14);
    w.sol.target.updateMatrixWorld();
  }
};

const Cena3D: React.FC<{ t: number }> = ({ t }) => {
  const { gl, scene, camera: cam, size } = useThree();
  const w = useMemo(() => construir(gl), [gl]);
  const composer = useMemo(() => {
    const c0 = compositor3d(gl, scene, cam, size, 0.4);
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = 0.95;
    scene.environment = w.ambiente;
    return c0;
  }, [gl, scene, cam, size, w]);
  scene.environmentIntensity = 0.5;
  const e = estado(t);
  const pc = cam as THREE.PerspectiveCamera;
  pc.position.copy(e.p);
  pc.up.copy(e.up);
  pc.fov = e.fov;
  pc.near = 0.05;
  pc.far = 1600;
  pc.lookAt(e.l);
  pc.updateProjectionMatrix();
  atualizar(w, t, e.l);
  focar(composer, e.p.distanceTo(e.l));
  useFrame(() => composer.render(), 1);
  return <primitive object={w.raiz} />;
};

const ETIQUETAS: Et[] = [
  [T.agua0 + 0.1, T.agua0 + 1.8, "água", () => [FOOD.x, FOOD.y + 1.4, 3.2]],
  [T.magnetron + 0.05, T.magnetron + 2.0, "magnetron", () => [MAG.x, MAG.y + 4.6, 0]],
  [T.trafo + 0.05, T.trafo + 2.2, "transformador", () => [TRAFO.x, TRAFO.y + 5, 0]],
  [T.fila + 0.05, T.fila + 2.0, "filamento", () => [MAG.x, MAG.y + 0.9, 2.8]],
  [T.ima + 0.05, T.ima + 1.8, "ímã", () => [MAG.x, MAG.y - 4.6, 0]],
  [T.cav + 0.05, T.cav + 1.9, "cavidades", () => [MAG.x + 2.8, MAG.y + 2.8, 2.8]],
  [T.guia + 0.05, T.guia + 2.2, "guia de onda", () => [-4, YG + 2.8, 0]],
  [T.paredes + 0.05, T.paredes + 2.1, "paredes de metal", () => [17, 13, 0]],
  [T.telinha + 0.05, T.telinha + 2.0, "tela de furos", () => [12.5, 12.6, CZ + 1]],
  [T.molecula + 0.05, T.molecula + 2.0, "molécula de água", () => [FOOD.x, FOOD.y + 2.0, 0]],
  [T.atrito + 0.05, T.atrito + 1.8, "atrito", () => [FOOD.x, FOOD.y + 1.8, 0]],
  [T.cm + 0.05, T.cm + 1.9, "poucos cm", () => [FOOD.x + 3.0, FOOD.y + 1.2, 0]],
  [T.cond + 0.05, T.cond + 2.0, "condução", () => [FOOD.x, FOOD.y + 0.9, 0]],
  [T.pontos + 0.05, T.pontos + 1.9, "pontos fortes", () => [10, 4.2, 0]],
  [T.gelo + 0.05, T.gelo + 1.8, "gelo", () => [FOOD.x, FOOD.y + 2.0, 0]],
  [T.garfo + 0.05, T.garfo + 1.9, "garfo", () => [21.4, 9.4, 2]],
  [T.faisca + 0.05, T.faisca + 1.9, "faíscas", () => [21.4, 8.6, 3]],
];

const Video: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  const e = estado(t);
  return (
    <AbsoluteFill style={{ background: "#0b0d12" }}>
      <ThreeCanvas width={width} height={height} style={{ position: "absolute" }} shadows gl={{ antialias: true }}>
        <Cena3D t={t} />
      </ThreeCanvas>
      <Capa t={t} ate={5.4} a="DENTRO DO MICRO-ONDAS" b="a água" />
      <Etiqueta t={t} lista={ETIQUETAS} cam={e} />
      <Numero t={t} de={T.onda6 - 0.1} ate={L(7) - 0.3} valor="2,45 bi" unidade="ciclos por segundo" />
      <Assinatura t={t} de={DURACAO - 1.5} a="O MICRO-ONDAS" />
      <LegendaCurta t={t} blocos={blocos} />
      <Escuro t={t} cortes={cortesDe(CENAS)} fim={DURACAO + 1} />
      <Audios volume={0.3} />
    </AbsoluteFill>
  );
};
export const RemotionRoot: React.FC = () => <Composition id="Video" component={Video} durationInFrames={Math.round(DURACAO * 30)} fps={30} width={1080} height={1920} />;
