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
import { Assinatura, Capa, Etiqueta, LegendaCurta, blocosCurtos, fundoEstudio, type Et, type Palavra } from "../../../base/tela";
import transcript from "../public/transcript.json";

// Para onde vai a água da descarga. Três mundos:
// A = vaso em corte (caixa, bacia, sifão, coluna e tubo de ventilação), B = terreno em corte (casa, caixa de inspeção,
// rede da rua, estação elevatória e a fossa), C = estação de tratamento (grade, areia, decantador, tanque biológico, UV, rio).
// Todo movimento deriva do tempo: a descarga é uma linha do tempo (FL) e o fluxo é a integral de uma velocidade (tabela S).
const DURACAO = 88.5;
const palavras = transcript as Palavra[];
const blocos = blocosCurtos(palavras);
const LINHAS = [0.2, 5.429, 9.165, 14.429, 19.218, 22.422, 26.91, 31.711, 36.292, 42.134, 47.074, 53.102, 57.787, 63.317, 66.984, 71.646, 76.099, 81.71];
const L = (i: number) => LINHAS[i];
const P = (w: string, linha: number) => quando(palavras, w, L(linha) - 0.05);
const T = {
  sifao: P("sifão", 1),
  tampa: P("tampa", 2),
  caixa: P("caixa", 3),
  alto: P("alto", 4),
  canudo: P("canudo", 5),
  efeito: P("efeito", 6),
  ar: P("ar", 7),
  vent: P("ventilação", 8),
  coluna: P("coluna", 9),
  caixa2: P("caixa", 9),
  rua: P("rua", 10),
  bomba: P("bomba", 10),
  eleva: P("elevatória", 11),
  grade: P("grade", 12),
  areia: P("areia", 12),
  lodo: P("lodo", 13),
  bact: P("bactérias", 14),
  uv: P("ultravioleta", 15),
  rio: P("rio", 15),
  fossa: P("fossas", 16),
};

const cl = (x: number) => Math.min(1, Math.max(0, x));
const frac = (x: number) => x - Math.floor(x);
const rnd = (i: number, s = 1) => frac(Math.sin(i * 12.9898 + s * 78.233) * 43758.5453);
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const TAU = Math.PI * 2;

// ---------- Descarga (mundo A): linha do tempo ----------
type Fl = { solta: number; passa: number; liga: number; desliga: number; volta: number };
const FL: Fl[] = [
  { solta: 0.9, passa: 2.2, liga: 2.7, desliga: 4.2, volta: 5.2 },
  { solta: L(3) + 0.9, passa: L(4) + 0.9, liga: L(5) + 0.3, desliga: L(7) + 0.5, volta: L(7) + 4.0 },
  { solta: L(17) + 0.6, passa: L(17) + 1.9, liga: L(17) + 2.4, desliga: L(17) + 4.3, volta: L(17) + 5.3 },
];
const DRAIN = 0.5;
const estadoF = (t: number, REST: number, UC: number) => {
  const F = [...FL].reverse().find((f) => t >= f.solta);
  if (!F) return { tanque: 1, nivel: REST, e: UC, vel: 0, entra: 0, ar: 0, sif: 0 };
  const { solta, passa, liga, desliga, volta } = F;
  const RISE = REST + 1.5;
  return {
    tanque: 1 - 0.92 * liso(t, solta, passa + 1.0) + 0.92 * liso(t, desliga + 0.5, volta + 3),
    nivel: REST + (RISE - REST) * liso(t, solta + 0.4, passa) - (RISE - DRAIN) * liso(t, liga, desliga - 0.4) + (REST - DRAIN) * liso(t, desliga, volta),
    e: UC + (1 - UC) * liso(t, passa - 0.6, liga) - (1 - UC) * liso(t, desliga, desliga + 0.9),
    vel: 0.55 * liso(t, passa, liga + 0.4) * (1 - liso(t, desliga - 0.5, desliga)),
    entra: janela(t, solta, solta + 0.4, passa, passa + 0.8),
    ar: janela(t, desliga - 0.3, desliga, desliga + 0.8, desliga + 1.4),
    sif: janela(t, liga, liga + 0.3, desliga - 0.3, desliga),
  };
};

// ---------- Tabelas integradas ----------
const DT = 1 / 60;
const NT = Math.ceil(DURACAO / DT) + 2;
const amostra = (a: Float32Array, t: number) => {
  const x = Math.max(0, Math.min(NT - 1.001, t / DT));
  const i = Math.floor(x);
  return a[i] + (a[i + 1] - a[i]) * (x - i);
};
// ciclo da estação elevatória (mundo B): enche devagar, bomba esvazia rápido
const cicloPit = (t: number) => frac((t - L(11)) / 6);
const bombaOn = (t: number) => (t >= L(11) - 0.5 && cicloPit(t) > 0.65 ? 1 : 0);
const nivelPit = (t: number) => {
  const ph = cicloPit(t);
  return -15 + 7 * (ph < 0.65 ? ph / 0.65 : 1 - (ph - 0.65) / 0.35);
};
let tabelas: { A: Float32Array; B2: Float32Array } | null = null;
const tab = (REST: number, UC: number) => {
  if (tabelas) return tabelas;
  const A = new Float32Array(NT);
  const B2 = new Float32Array(NT);
  for (let i = 1; i < NT; i++) {
    const t = i * DT;
    A[i] = A[i - 1] + estadoF(t, REST, UC).vel * DT;
    B2[i] = B2[i - 1] + (0.02 + 0.2 * bombaOn(t)) * DT;
  }
  tabelas = { A, B2 };
  return tabelas;
};

// ---------- Câmera ----------
const k = (t: number, a: [number, number, number], d: number, az: number, el: number, fov = 38): K => {
  const A = (az * Math.PI) / 180;
  const E = (el * Math.PI) / 180;
  return [t, a[0] + d * Math.cos(E) * Math.sin(A), a[1] + d * Math.sin(E), a[2] + d * Math.cos(E) * Math.cos(A), a[0], a[1], a[2], fov];
};
const CB = V(300, 0, 0);
const CC = V(700, 0, 0);
const b = (x: number, y: number, z = 0): [number, number, number] => [CB.x + x, CB.y + y, CB.z + z];
const c = (x: number, y: number, z = 0): [number, number, number] => [CC.x + x, CC.y + y, CC.z + z];
const CENAS: Cena[] = [
  { cena: 1, ks: [k(0.2, [1, 3.2, 0], 36, 18, 8), k(L(1), [1, 3.2, 0], 33, 28, 10)] },
  { cena: 2, ks: [k(L(1), [1.8, 0.2, 0], 26, 12, 6), k(T.tampa, [1.8, 0.2, 0], 18, 10, 6), k(L(3), [1.8, 0.4, 0], 16, 16, 6)] },
  { cena: 3, ks: [k(L(3), [1.2, 4.2, 0], 32, 24, 10), k(L(4), [1, 3.5, 0], 30, 32, 10)] },
  { cena: 4, ks: [k(L(4), [2.4, 1.2, 0], 19, 18, 8), k(L(5), [2.6, 0.4, 0], 20, 24, 8)] },
  { cena: 5, ks: [k(L(5), [2.6, -0.5, 0], 24, 20, 8), k(L(6), [3.4, -2.4, 0], 26, 10, 10), k(L(7), [2.6, -1, 0], 24, 26, 8)] },
  { cena: 6, ks: [k(L(7), [1.4, 0.8, 0], 20, 14, 8), k(L(8), [1.8, 1, 0], 21, 24, 8)] },
  { cena: 7, ks: [k(L(8), [5.5, 6, 0], 46, 10, 8), k(T.vent, [5.5, 8, 0], 42, 4, 8), k(L(9), [5.5, 2, 0], 48, -8, 8)] },
  { cena: 8, ks: [k(L(9), b(6, -1.5), 36, 6, 6), k(T.caixa2, b(11, -3.5), 28, 0, 6), k(L(10), b(12, -3), 30, -6, 6)] },
  { cena: 9, ks: [k(L(10), b(30, -7), 46, 0, 8), k(T.bomba, b(48, -9.5), 46, 0, 8), k(L(11), b(66, -11), 46, 0, 8)] },
  { cena: 10, ks: [k(L(11), b(76, -8), 46, 0, 8), k(T.eleva, b(78, -9), 40, 10, 8), k(L(12), b(80, -8), 46, 0, 8)] },
  { cena: 11, ks: [k(L(12), c(2, 3), 36, 6, 8), k(T.grade, c(7, 3), 28, 10, 8), k(T.areia, c(21, 1.5), 40, 6, 8), k(L(13), c(24, 1.5), 42, 4, 8)] },
  { cena: 12, ks: [k(L(13), c(40, 1.5), 62, 0, 8), k(L(14), c(52, 1.5), 62, 6, 8)] },
  { cena: 13, ks: [k(L(14), c(80, 1.5), 62, 0, 8), k(L(15), c(82, 1.5), 62, 6, 8)] },
  { cena: 14, ks: [k(L(15), c(112, 2.5), 46, 0, 8), k(T.uv, c(112, 2.5), 38, 8, 8), k(T.rio, c(138, 2), 48, 0, 8), k(L(16), c(140, 2), 48, 0, 8)] },
  { cena: 15, ks: [k(L(16), b(-74, -3), 56, 0, 8), k(T.fossa, b(-70, -3), 48, 6, 8), k(L(17), b(-70, -2), 46, 8, 8)] },
  { cena: 16, ks: [k(L(17), [1, 3.2, 0], 34, 30, 9), k(DURACAO, [1, 3.2, 0], 36, 18, 8)] },
];
const estado = fazerCamera(CENAS);
const mundoDe = (cena: number) => ([8, 9, 10, 15].includes(cena) ? "B" : [11, 12, 13, 14].includes(cena) ? "C" : "A");

// ---------- Materiais e ajudantes ----------
const vid = (cor: string, op: number) => new THREE.MeshPhysicalMaterial({ color: cor, metalness: 0.1, roughness: 0.12, transparent: true, opacity: op, depthWrite: false, side: THREE.DoubleSide });
const solido = (cor: string, r = 0.6, m = 0.1) => new THREE.MeshStandardMaterial({ color: cor, roughness: r, metalness: m });
const caixa = (w: number, h: number, d: number, m: THREE.Material, x = 0, y = 0, z = 0) => {
  const bx = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
  bx.position.set(x, y, z);
  return bx;
};
const cilY = (r: number, y0: number, y1: number, m: THREE.Material, x = 0, z = 0, segs = 40) => {
  const cy = new THREE.Mesh(new THREE.CylinderGeometry(r, r, y1 - y0, segs), m);
  cy.position.set(x, (y0 + y1) / 2, z);
  return cy;
};
const curvaDe = (p: number[][], tensao = 0.4) => new THREE.CatmullRomCurve3(p.map((q) => V(q[0], q[1], q[2] ?? 0)), false, "catmullrom", tensao);
const tubo = (cv: THREE.Curve<THREE.Vector3>, r: number, m: THREE.Material, segs = 160) => new THREE.Mesh(new THREE.TubeGeometry(cv, segs, r, 16), m);
const contorno = (w: number, h: number, d: number, x: number, y: number, z = 0, cor = "#8fa0e0") => {
  const l = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(w, h, d)), new THREE.LineBasicMaterial({ color: cor, transparent: true, opacity: 0.7 }));
  l.position.set(x, y, z);
  return l;
};
const luzes = (g: THREE.Group, alvo: THREE.Vector3, area: number, roxo: THREE.Vector3, sol: [number, number, number] = [6, 11, 8]) => {
  g.add(new THREE.HemisphereLight("#ffffff", "#2b2440", 1.0), new THREE.DirectionalLight("#ffffff", 2.6));
  aplicarVisual3d(g, { sol: [alvo.x + sol[0], alvo.y + sol[1], alvo.z + sol[2]], alvo: [alvo.x, alvo.y, alvo.z], area, raioMax: 0.04 });
  const contra = new THREE.DirectionalLight("#7fb6ff", 2.2);
  contra.position.set(alvo.x - 6, alvo.y + 8, alvo.z - 12);
  contra.target.position.copy(alvo);
  const pl = new THREE.PointLight("#8b3dff", 6, area * 2.4, 1.5);
  pl.position.copy(roxo);
  g.add(contra, contra.target, pl);
};
const piso = (g: THREE.Group, x: number, y: number, r: number, cor = "#161a2a") => {
  const p = new THREE.Mesh(new THREE.CircleGeometry(r, 96), new THREE.MeshStandardMaterial({ color: cor, roughness: 0.85, metalness: 0.05, envMapIntensity: 0.2 }));
  p.rotation.x = -Math.PI / 2;
  p.position.set(x, y, 0);
  g.add(p);
};
const mAgua = () => new THREE.MeshStandardMaterial({ color: "#2f8cff", transparent: true, opacity: 0.55, roughness: 0.15, metalness: 0, emissive: new THREE.Color("#0b3a8a"), emissiveIntensity: 0.45, depthWrite: false });
const brilhar = (m: THREE.MeshStandardMaterial, s: number) => {
  m.emissive.set("#12d6ff").multiplyScalar(0.6 * s);
  m.emissiveIntensity = 1;
};
const tmp = V(0, 0, 0);
const sobre = (sys: ReturnType<typeof pontos>, cv: THREE.Curve<THREE.Vector3>, i: number, u: number, jit: number, dy = 0) => {
  cv.getPointAt(Math.min(0.9999, Math.max(0, u)), tmp);
  sys.p.setXYZ(i, tmp.x + (rnd(i, 1) - 0.5) * jit, tmp.y + dy + (rnd(i, 2) - 0.5) * jit, tmp.z + (rnd(i, 3) - 0.5) * jit);
};

// ===================== MUNDO A: o vaso =====================
const rBowl = (y: number) => 1.1 + 0.55 * y;
const BX = -1.0;
const viaPts = [[-1, 0.3, 0], [-0.6, -0.5, 0], [0.6, -1.0, 0], [1.8, -0.2, 0], [2.4, 1.0, 0], [2.9, 1.55, 0], [3.5, 1.0, 0], [3.85, -0.6, 0], [3.85, -2.4, 0], [3.85, -8, 0], [3.85, -14, 0]];
const via = curvaDe(viaPts, 0.35);
const { UC, YM, U4 } = (() => {
  let ym = -99, uc = 0, u4 = 1;
  for (let i = 0; i <= 1000; i++) {
    via.getPointAt(i / 1000, tmp);
    if (tmp.y > ym) { ym = tmp.y; uc = i / 1000; }
  }
  for (let i = Math.round(uc * 1000); i <= 1000; i++) {
    via.getPointAt(i / 1000, tmp);
    if (tmp.y < -4) { u4 = i / 1000; break; }
  }
  return { UC: uc, YM: ym, U4: u4 };
})();
const REST = YM + 0.5;
const ventCv = curvaDe([[5.8, 17.2, 0], [5.8, 8, 0], [5.8, -5, 0], [5.4, -5.9, 0], [4.4, -6.0, 0], [3.85, -6.0, 0]], 0.1);
const entraCv = curvaDe([[1.4, 4.8, 0], [1.4, 4.25, 0], [0.6, 4.0, 0], [-0.2, 3.6, 0], [-0.6, 2.9, 0]], 0.4);
const construirA = () => {
  const g = new THREE.Group();
  const mVid = vid("#bcd0ff", 0.14);
  const mCer = vid("#eef1fa", 0.3);
  const pts: THREE.Vector2[] = [];
  for (let y = 0; y <= 4.2001; y += 0.35) pts.push(new THREE.Vector2(rBowl(y), y));
  const bacia = new THREE.Mesh(new THREE.LatheGeometry(pts, 48, Math.PI / 2, Math.PI), mCer);
  bacia.position.x = BX;
  g.add(bacia);
  const borda = new THREE.Mesh(new THREE.TorusGeometry(rBowl(4.2), 0.2, 12, 40, Math.PI), solido("#f1f3fa", 0.3));
  borda.rotation.x = -Math.PI / 2;
  borda.position.set(BX, 4.2, 0);
  g.add(borda);
  g.add(tubo(via, 0.62, mVid));
  g.add(tubo(ventCv, 0.4, vid("#a9ffd0", 0.2), 100));
  // caixa de descarga em vidro
  g.add(caixa(3.8, 4.4, 4.4, mCer, 2.5, 7.0, 0), contorno(3.8, 4.4, 4.4, 2.5, 7.0, 0));
  const tanqueAgua = caixa(3.5, 4, 4.1, mAgua(), 2.5, 4.95 + 2, 0);
  g.add(tanqueAgua);
  g.add(cilY(0.3, 4.6, 5.0, solido("#c9ced6", 0.3, 1), 1.4));
  // bacia de água e partículas
  const mPool = mAgua();
  const pool = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 0.08, 40), mPool);
  g.add(pool);
  const tex = texPonto();
  const agua = pontos(1500, 0.34, tex, true);
  const bowl = pontos(700, 0.3, tex, true);
  const entra = pontos(160, 0.3, tex, true);
  const cheiro = pontos(90, 0.5, tex, true);
  const ventAr = pontos(130, 0.4, tex, true);
  const bolhas = pontos(70, 0.3, tex, true);
  g.add(agua.obj, bowl.obj, entra.obj, cheiro.obj, ventAr.obj, bolhas.obj);
  // casa: laje, parede e teto (teto só na cena da ventilação)
  g.add(caixa(20, 0.6, 14, vid("#8a93b8", 0.5), -2, -2.0, 0));
  g.add(caixa(2, 32, 14, vid("#a8a0c8", 0.16), 6.4, 1, 0));
  const teto = caixa(20, 0.5, 14, vid("#a8a0c8", 0.22), -2, 14, 0);
  g.add(teto);
  const chapeu = cilY(0.9, 17.2, 17.5, solido("#c9ced6", 0.3, 1), 5.8);
  g.add(chapeu);
  const alvo = V(2, 2, 0);
  luzes(g, alvo, 26, V(6, 3, 8));
  const mSeal = mAgua();
  return { g, pool, mPool, tanqueAgua, agua, bowl, entra, cheiro, ventAr, bolhas, teto, chapeu, mSeal };
};

// ===================== MUNDO B: terreno =====================
const flux1 = curvaDe([[0, 3, 0], [0, -4, 0], [0.4, -4.5, 0], [11, -5, 0], [12.5, -5.6, 0], [13.5, -5.8, 0], [24, -6.2, 0], [68, -13.6, 0], [74, -15, 0]], 0.2);
const flux2 = curvaDe([[76, -16, 0], [81, -15, 0], [81, -5, 0], [86, -4.2, 0], [150, -9, 0]], 0.15);
const flux3 = curvaDe([[-83, 2, 0], [-83, -2, 0], [-79, -3, 0], [-67, -3.6, 0]], 0.2);
const construirB = () => {
  const g = new THREE.Group();
  const mTubo = vid("#bcd0ff", 0.2);
  g.add(caixa(250, 20, 14, vid("#4a3a58", 0.4), 25, -10, 0), contorno(250, 20, 14, 25, -10, 0, "#5a4a78"));
  g.add(caixa(250, 0.3, 14, solido("#2f6b46", 0.9, 0), 25, 0.05, 0));
  // casa
  g.add(caixa(16, 9, 12, vid("#c8c0e8", 0.16), -4, 4.5, 0), contorno(16, 9, 12, -4, 4.5, 0, "#b8a8ff"));
  const telhado = new THREE.Mesh(new THREE.ConeGeometry(11.5, 4, 4), solido("#6b3a52", 0.7, 0.05));
  telhado.rotation.y = Math.PI / 4;
  telhado.position.set(-4, 11, 0);
  g.add(telhado);
  g.add(caixa(2.2, 1.6, 1.8, solido("#eef1fa", 0.3), -2, 1.2, 0));
  g.add(tubo(flux1, 0.55, mTubo, 300));
  // caixa de inspeção
  g.add(cilY(1.3, -6.5, 0, vid("#bcd0ff", 0.25), 12.5, 0, 40), cilY(1.45, 0, 0.25, solido("#3a3f4a", 0.4, 0.8), 12.5, 0, 40));
  // rua e poços de visita
  g.add(caixa(130, 0.3, 14, solido("#2a2d36", 0.8, 0), 90, 0.15, 0));
  for (const x of [28, 52]) g.add(cilY(1.1, -6.2 - (x - 24) * 0.17, 0, vid("#bcd0ff", 0.22), x, 0, 32), cilY(1.25, 0, 0.3, solido("#3a3f4a", 0.4, 0.8), x, 0, 32));
  // estação elevatória
  g.add(cilY(4.6, -18, 0, vid("#bcd0ff", 0.2), 76, 0, 48), cilY(4.8, 0, 0.3, solido("#3a3f4a", 0.4, 0.8), 76, 0, 48));
  g.add(tubo(flux2, 0.5, mTubo, 300));
  const mPit = mAgua();
  const pit = cilY(4.3, 0, 1, mPit, 76, 0, 48);
  g.add(pit);
  const bomba = new THREE.Group();
  bomba.add(cilY(1.1, -17.4, -15.2, solido("#ffb347", 0.35, 0.5)), cilY(0.5, -15.2, -14.6, solido("#c9ced6", 0.3, 1)));
  bomba.position.x = 76;
  g.add(bomba);
  // fossa
  g.add(caixa(14, 8, 12, vid("#c8c0e8", 0.16), -84, 4, 0), contorno(14, 8, 12, -84, 4, 0, "#b8a8ff"));
  const tf = new THREE.Mesh(new THREE.ConeGeometry(10, 3.4, 4), solido("#6b3a52", 0.7, 0.05));
  tf.rotation.y = Math.PI / 4;
  tf.position.set(-84, 9.7, 0);
  g.add(tf);
  g.add(tubo(flux3, 0.5, mTubo, 120));
  g.add(caixa(12, 6, 8, vid("#bcd0ff", 0.22), -61, -5, 0), contorno(12, 6, 8, -61, -5, 0));
  const tex = texPonto();
  const f1 = pontos(520, 0.55, tex, true);
  const f2 = pontos(260, 0.55, tex, true);
  const f3 = pontos(200, 0.5, tex, true);
  const fossa = pontos(320, 0.5, tex, true);
  g.add(f1.obj, f2.obj, f3.obj, fossa.obj);
  luzes(g, V(40, -6, 0), 140, V(40, 10, 14), [10, 30, 22]);
  return { g, pit, mPit, bomba, f1, f2, f3, fossa };
};

// ===================== MUNDO C: estação de tratamento =====================
const TQ = [
  { x0: 0, x1: 14, y0: 0, y1: 5, cor: "#6b4b2a" },
  { x0: 16, x1: 30, y0: -3, y1: 5, cor: "#76562f" },
  { x0: 34, x1: 62, y0: -2, y1: 5, cor: "#7d6a3c" },
  { x0: 66, x1: 96, y0: -2, y1: 5, cor: "#6f8a5c" },
  { x0: 104, x1: 120, y0: 0, y1: 5, cor: "#7fb8d6" },
];
const flux4 = curvaDe([[-12, 3, 0], [-2, 3, 0], [12, 3, 0], [22, 2.6, 0], [32, 3, 0], [48, 2.4, 0], [64, 3, 0], [80, 2.4, 0], [100, 3, 0], [112, 2.6, 0], [124, 2.2, 0], [150, 1.7, 0], [172, 1.7, 0]], 0.25);
const corAgua = (u: number): [number, number, number] => {
  const st: [number, number, number][] = [[0.6, 0.42, 0.22], [0.62, 0.52, 0.3], [0.5, 0.62, 0.45], [0.45, 0.8, 1.0], [0.45, 0.8, 1.0]];
  const x = cl(u) * 4;
  const i = Math.min(3, Math.floor(x));
  const f = x - i;
  return [st[i][0] + (st[i + 1][0] - st[i][0]) * f, st[i][1] + (st[i + 1][1] - st[i][1]) * f, st[i][2] + (st[i + 1][2] - st[i][2]) * f];
};
const construirC = () => {
  const g = new THREE.Group();
  g.add(caixa(210, 3, 14, solido("#2c3144", 0.8, 0), 70, -3.4, 0));
  const aguas: THREE.MeshStandardMaterial[] = [];
  TQ.forEach((q) => {
    const w = q.x1 - q.x0;
    const h = q.y1 - q.y0;
    g.add(caixa(w, h, 10, vid("#9aa4c8", 0.12), q.x0 + w / 2, q.y0 + h / 2, 0), contorno(w, h, 10, q.x0 + w / 2, q.y0 + h / 2, 0));
    const m = new THREE.MeshStandardMaterial({ color: q.cor, transparent: true, opacity: 0.6, roughness: 0.2, depthWrite: false });
    aguas.push(m);
    g.add(caixa(w - 0.4, h - 0.8, 9.6, m, q.x0 + w / 2, q.y0 + (h - 0.8) / 2 + 0.2, 0));
  });
  const mTubo = vid("#bcd0ff", 0.25);
  for (let i = 0; i < 4; i++) {
    const cy = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, TQ[i + 1].x0 - TQ[i].x1 + 1.2, 20), mTubo);
    cy.rotation.z = Math.PI / 2;
    cy.position.set((TQ[i].x1 + TQ[i + 1].x0) / 2, 3, 0);
    g.add(cy);
  }
  const cano = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 14, 20), mTubo);
  cano.rotation.z = Math.PI / 2;
  cano.position.set(-6, 3, 0);
  g.add(cano);
  // grade com lixo preso
  const mBarra = solido("#c9ced6", 0.25, 1);
  cada(12, (i) => g.add(caixa(0.25, 6.2, 0.35, mBarra, 7, 2.9, -3.8 + i * 0.69)));
  const lixo = new THREE.Group();
  const mLixo = solido("#7a5a3a", 0.8, 0);
  cada(9, (i) => lixo.add(caixa(0.6 + rnd(i, 1) * 0.5, 0.5 + rnd(i, 2) * 0.5, 0.6, mLixo, 6.5 - rnd(i, 3) * 0.3, 1.2 + rnd(i, 4) * 3.2, -3.4 + i * 0.85)));
  g.add(lixo);
  // areia e lodo acumulando
  const areiaM = caixa(13, 1, 9.4, solido("#d8bf86", 0.9, 0), 23, -2.5, 0);
  const lodoM = caixa(27, 1, 9.4, solido("#3d2a1d", 0.9, 0), 48, -1.5, 0);
  g.add(areiaM, lodoM);
  // lâmpadas UV
  const mUv = new THREE.MeshStandardMaterial({ color: "#c9a0ff", emissive: new THREE.Color("#a64bff"), emissiveIntensity: 1 });
  const uvs: THREE.Mesh[] = [];
  cada(5, (i) => {
    const l = cilY(0.35, 0.3, 4.4, mUv, 106.5 + i * 3.2, -2 + (i % 2) * 4, 16);
    uvs.push(l);
    g.add(l);
  });
  // rio
  const rio = caixa(50, 0.4, 14, new THREE.MeshStandardMaterial({ color: "#3d9be0", transparent: true, opacity: 0.8, roughness: 0.1, emissive: new THREE.Color("#0b3a8a"), emissiveIntensity: 0.5 }), 150, 1.2, 0);
  g.add(rio, caixa(50, 2.4, 3, solido("#2f6b46", 0.9, 0), 150, 0.2, -5.6), caixa(50, 2.4, 3, solido("#2f6b46", 0.9, 0), 150, 0.2, 5.6));
  g.add(cilY(0.55, 120, 126, mTubo, 0, 0, 20));
  const tex = texPonto();
  const f4 = pontos(800, 0.5, tex, true);
  const areiaP = pontos(160, 0.3, tex, true);
  const lodoP = pontos(240, 0.34, tex, true);
  const bolhas = pontos(320, 0.38, tex, true);
  const bact = pontos(160, 0.5, tex, true);
  g.add(f4.obj, areiaP.obj, lodoP.obj, bolhas.obj, bact.obj);
  luzes(g, V(70, 1, 0), 110, V(70, 12, 14), [10, 30, 22]);
  return { g, aguas, lixo, areiaM, lodoM, uvs, mUv, f4, areiaP, lodoP, bolhas, bact };
};

const construir = (gl: THREE.WebGLRenderer) => {
  const pm = new THREE.PMREMGenerator(gl);
  const ambiente = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  const raiz = new THREE.Group();
  const A = construirA();
  const B = construirB();
  const C = construirC();
  B.g.position.copy(CB);
  C.g.position.copy(CC);
  raiz.add(A.g, B.g, C.g);
  const cupula = new THREE.Mesh(new THREE.SphereGeometry(900, 48, 24), new THREE.MeshBasicMaterial({ map: fundoEstudio(), side: THREE.BackSide, fog: false, toneMapped: false }));
  raiz.add(cupula);
  return { raiz, A, B, C, ambiente };
};
type Mundo = ReturnType<typeof construir>;

const atualizarA = (w: Mundo["A"], t: number, cena: number) => {
  const s = estadoF(t, REST, UC);
  const S = amostra(tab(REST, UC).A, t);
  // caixa
  const hAgua = Math.max(0.2, 4 * s.tanque);
  w.tanqueAgua.scale.y = hAgua / 4;
  w.tanqueAgua.position.y = 4.95 + hAgua / 2;
  // bacia
  const rP = rBowl(s.nivel) - 0.08;
  w.pool.scale.set(rP, 1, rP);
  w.pool.position.set(BX, s.nivel, 0);
  cada(w.bowl.n, (i) => {
    const y = rnd(i, 1) * Math.max(0.02, s.nivel);
    const r = rBowl(y) * 0.9 * Math.sqrt(rnd(i, 2));
    const ang = rnd(i, 3) * TAU + S * TAU * 2.2 * (1.2 - y / 4.2);
    w.bowl.p.setXYZ(i, BX + Math.cos(ang) * r, y, Math.sin(ang) * r);
    const bb = 0.5 + 0.3 * rnd(i, 4);
    w.bowl.c.setXYZ(i, 0.2 * bb, 0.55 * bb, 1.0 * bb);
  });
  w.bowl.p.needsUpdate = w.bowl.c.needsUpdate = true;
  // água no sifão e coluna (a parte da bacia ao crista fica destacada na fala da tampa)
  const hl = cena === 2 ? janela(t, T.tampa - 0.1, T.tampa + 0.4, L(3) - 0.5, L(3)) : 0;
  const agua = w.agua;
  cada(agua.n, (i) => {
    const u = frac(i / agua.n + S) * s.e;
    sobre(agua, via, i, u, 0.9);
    const bb = 0.7 + 0.3 * rnd(i, 4);
    const sel = hl * (u < UC ? 1 : 0);
    agua.c.setXYZ(i, (0.2 + 0.2 * sel) * bb * 1.2, (0.55 + 0.45 * sel) * bb * 1.2, 1.0 * bb * 1.2);
  });
  agua.p.needsUpdate = agua.c.needsUpdate = true;
  // jato da caixa para a bacia
  cada(w.entra.n, (i) => {
    sobre(w.entra, entraCv, i, frac(i / w.entra.n + t * 1.8), 0.35);
    const bb = s.entra;
    w.entra.c.setXYZ(i, 0.25 * bb, 0.65 * bb, bb);
  });
  w.entra.p.needsUpdate = w.entra.c.needsUpdate = true;
  // cheiro do esgoto parado pela água do sifão (só na fala da tampa)
  const vc = cena === 2 ? janela(t, T.sifao + 1.2, T.sifao + 1.8, L(3) - 0.4, L(3)) : 0;
  cada(w.cheiro.n, (i) => {
    const ph = frac(i / w.cheiro.n + t * 0.18);
    sobre(w.cheiro, via, i, U4 - ph * (U4 - UC - 0.03), 0.8);
    const bb = vc * (1 - ph * ph * ph);
    w.cheiro.c.setXYZ(i, 0.55 * bb, 0.9 * bb, 0.15 * bb);
  });
  w.cheiro.p.needsUpdate = w.cheiro.c.needsUpdate = true;
  // ar do tubo de ventilação
  const va = cena === 7 ? liso(t, L(8) + 0.3, L(8) + 1.2) * (1 - liso(t, L(9) - 0.5, L(9))) : 0;
  cada(w.ventAr.n, (i) => {
    sobre(w.ventAr, ventCv, i, frac(i / w.ventAr.n + t * 0.16), 0.5);
    w.ventAr.c.setXYZ(i, 0.75 * va, 0.95 * va, va);
  });
  w.ventAr.p.needsUpdate = w.ventAr.c.needsUpdate = true;
  // bolhas de ar quando a sucção quebra
  cada(w.bolhas.n, (i) => {
    sobre(w.bolhas, via, i, 0.02 + rnd(i, 5) * (UC + 0.04) + 0.03 * Math.sin(t * 9 + i), 0.9);
    w.bolhas.c.setXYZ(i, s.ar, s.ar, s.ar);
  });
  w.bolhas.p.needsUpdate = w.bolhas.c.needsUpdate = true;
  w.teto.visible = cena === 7;
  w.chapeu.visible = cena === 7;
};

const atualizarB = (w: Mundo["B"], t: number, cena: number) => {
  const S2 = amostra(tab(REST, UC).B2, t);
  cada(w.f1.n, (i) => {
    sobre(w.f1, flux1, i, frac(i / w.f1.n + t * 0.1), 0.45, -0.1);
    const bb = 0.85 + 0.3 * rnd(i, 4);
    w.f1.c.setXYZ(i, 0.62 * bb, 0.55 * bb, 0.4 * bb);
  });
  w.f1.p.needsUpdate = w.f1.c.needsUpdate = true;
  cada(w.f2.n, (i) => {
    sobre(w.f2, flux2, i, frac(i / w.f2.n + S2) * 0.999, 0.45, -0.1);
    const bb = 0.85 + 0.3 * rnd(i, 4);
    w.f2.c.setXYZ(i, 0.62 * bb, 0.55 * bb, 0.4 * bb);
  });
  w.f2.p.needsUpdate = w.f2.c.needsUpdate = true;
  const lv = nivelPit(t);
  w.pit.scale.y = Math.max(0.1, lv + 18);
  w.pit.position.y = -18 + Math.max(0.1, lv + 18) / 2;
  w.bomba.position.x = 76 + (bombaOn(t) ? Math.sin(t * 80) * 0.05 : 0);
  // fossa
  const fl = cena === 15 ? 1 : 0.3;
  cada(w.f3.n, (i) => {
    sobre(w.f3, flux3, i, frac(i / w.f3.n + t * 0.12), 0.4, -0.1);
    w.f3.c.setXYZ(i, 0.62 * fl, 0.55 * fl, 0.4 * fl);
  });
  w.f3.p.needsUpdate = w.f3.c.needsUpdate = true;
  const nf = 0.35 + 0.6 * cl((t - L(16)) / 8);
  cada(w.fossa.n, (i) => {
    const y = -7.6 + rnd(i, 1) * 5.2 * nf;
    w.fossa.p.setXYZ(i, -61 + (rnd(i, 2) - 0.5) * 11 + Math.sin(t + i) * 0.1, y, (rnd(i, 3) - 0.5) * 7);
    const baixo = y < -6.8 ? 0.5 : 1;
    w.fossa.c.setXYZ(i, 0.5 * fl * baixo, 0.42 * fl * baixo, 0.28 * fl * baixo);
  });
  w.fossa.p.needsUpdate = w.fossa.c.needsUpdate = true;
};

const atualizarC = (w: Mundo["C"], t: number, cena: number) => {
  const vivo = cena >= 11 ? 1 : 0.6;
  cada(w.f4.n, (i) => {
    const u = frac(i / w.f4.n + t * 0.04);
    sobre(w.f4, flux4, i, u, 1.2);
    const cc = corAgua(u * 1.12 - 0.02);
    const bb = (0.75 + 0.4 * rnd(i, 4)) * vivo;
    w.f4.c.setXYZ(i, cc[0] * bb, cc[1] * bb, cc[2] * bb);
  });
  w.f4.p.needsUpdate = w.f4.c.needsUpdate = true;
  // lixo preso na grade, areia e lodo acumulando
  const el = liso(t, L(12), L(13));
  w.lixo.scale.set(1, 0.25 + 0.75 * el, 1);
  w.lixo.position.y = 0;
  const hAr = 0.2 + 2.6 * liso(t, T.areia, L(13) + 2);
  w.areiaM.scale.y = hAr;
  w.areiaM.position.y = -3 + hAr / 2 + 0.5;
  const hLo = 0.2 + 2.2 * liso(t, L(13), L(14) + 3);
  w.lodoM.scale.y = hLo;
  w.lodoM.position.y = -2 + hLo / 2 + 0.2;
  cada(w.areiaP.n, (i) => {
    const y = 4.5 - frac(i / w.areiaP.n + t * 0.35) * 6.6;
    w.areiaP.p.setXYZ(i, 17 + rnd(i, 1) * 12, y, (rnd(i, 2) - 0.5) * 8);
    const bb = liso(t, T.areia - 0.2, T.areia + 0.5) * 0.8;
    w.areiaP.c.setXYZ(i, 0.9 * bb, 0.75 * bb, 0.45 * bb);
  });
  w.areiaP.p.needsUpdate = w.areiaP.c.needsUpdate = true;
  cada(w.lodoP.n, (i) => {
    const y = 4.2 - frac(i / w.lodoP.n + t * 0.12) * 5.5;
    w.lodoP.p.setXYZ(i, 36 + rnd(i, 1) * 24, y, (rnd(i, 2) - 0.5) * 8);
    const bb = liso(t, L(13) - 0.2, L(13) + 0.6) * 0.75;
    w.lodoP.c.setXYZ(i, 0.55 * bb, 0.38 * bb, 0.22 * bb);
  });
  w.lodoP.p.needsUpdate = w.lodoP.c.needsUpdate = true;
  // tanque biológico: bolhas subindo e bactérias
  const bi = liso(t, L(14) - 0.2, T.bact + 1.5);
  cada(w.bolhas.n, (i) => {
    const y = -1.4 + frac(i / w.bolhas.n + t * 0.3 + rnd(i, 7)) * 6;
    w.bolhas.p.setXYZ(i, 68 + Math.floor(rnd(i, 1) * 15) * 2 + rnd(i, 6) * 0.8 + Math.sin(t * 3 + i) * 0.2, y, (rnd(i, 2) - 0.5) * 8);
    const bb = bi * 0.8;
    w.bolhas.c.setXYZ(i, 0.85 * bb, 0.95 * bb, bb);
  });
  w.bolhas.p.needsUpdate = w.bolhas.c.needsUpdate = true;
  cada(w.bact.n, (i) => {
    w.bact.p.setXYZ(i, 68 + rnd(i, 1) * 26 + Math.sin(t * 1.3 + i) * 0.6, -1 + rnd(i, 2) * 5.2 + Math.cos(t * 1.1 + i * 2) * 0.4, (rnd(i, 3) - 0.5) * 8);
    const bb = bi;
    w.bact.c.setXYZ(i, 1.0 * bb, 0.6 * bb, 0.15 * bb);
  });
  w.bact.p.needsUpdate = w.bact.c.needsUpdate = true;
  const uvOn = liso(t, L(15) - 0.2, L(15) + 0.6);
  w.uvs.forEach((l, i) => ((l.material as THREE.MeshStandardMaterial).emissiveIntensity = uvOn * (0.9 + 0.5 * Math.sin(t * 7 + i))));
  void brilhar;
};

const atualizar = (w: Mundo, t: number, cena: number) => {
  const m = mundoDe(cena);
  w.A.g.visible = m === "A";
  w.B.g.visible = m === "B";
  w.C.g.visible = m === "C";
  if (m === "A") atualizarA(w.A, t, cena);
  if (m === "B") atualizarB(w.B, t, cena);
  if (m === "C") atualizarC(w.C, t, cena);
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
  pc.far = 2000;
  pc.lookAt(e.l);
  pc.updateProjectionMatrix();
  atualizar(w, t, e.cena);
  focar(composer, e.p.distanceTo(e.l));
  useFrame(() => composer.render(), 1);
  return <primitive object={w.raiz} />;
};

const ETIQUETAS: Et[] = [
  [T.sifao + 0.05, T.sifao + 2.0, "sifão", () => [0.6, -1.7, 0]],
  [T.tampa + 0.05, T.tampa + 2.4, "tampa de água", () => [1.8, 0.4, 0]],
  [T.caixa + 0.05, T.caixa + 2.0, "caixa", () => [2.5, 8.6, 0]],
  [T.alto + 0.05, T.alto + 2.2, "ponto mais alto", () => [2.9, YM + 0.6, 0]],
  [T.canudo + 0.05, T.canudo + 2.0, "tubo cheio", () => [3.85, -3, 0]],
  [T.efeito + 0.05, T.efeito + 2.4, "efeito sifão", () => [2.6, 0.6, 0]],
  [T.ar + 0.05, T.ar + 2.0, "entra ar", () => [2.2, 0.6, 0]],
  [T.vent + 0.05, T.vent + 2.6, "ventilação", () => [5.8, 15, 0]],
  [T.coluna + 0.05, T.coluna + 1.8, "coluna", () => b(0, -2)],
  [T.caixa2 + 0.05, T.caixa2 + 2.4, "caixa de inspeção", () => b(12.5, -3)],
  [T.rua + 0.05, T.rua + 1.6, "rede da rua", () => b(36, -9.2)],
  [T.bomba + 0.05, T.bomba + 2.6, "sem bomba", () => b(56, -11)],
  [T.eleva + 0.05, T.eleva + 3.0, "elevatória", () => b(76, -9)],
  [T.grade + 0.05, T.grade + 1.8, "grade", () => c(7, 5.6)],
  [T.areia + 0.05, T.areia + 2.4, "areia", () => c(22, -1.5)],
  [T.lodo + 0.05, T.lodo + 2.2, "lodo", () => c(48, -0.5)],
  [T.bact + 0.05, T.bact + 2.4, "bactérias", () => c(82, 1.5)],
  [T.uv + 0.05, T.uv + 1.8, "luz UV", () => c(112, 4.8)],
  [T.rio + 0.05, T.rio + 2.4, "rio", () => c(140, 1.6)],
  [T.fossa + 0.05, T.fossa + 2.6, "fossa", () => b(-61, -2)],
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
      <Capa t={t} ate={5.4} a="A DESCARGA" b="6 litros" />
      <Etiqueta t={t} lista={ETIQUETAS} cam={e} />
      <Assinatura t={t} de={DURACAO - 1.6} a="A DESCARGA" />
      <LegendaCurta t={t} blocos={blocos} />
      <Escuro t={t} cortes={cortesDe(CENAS)} fim={DURACAO + 1} />
      <Audios volume={0.3} />
    </AbsoluteFill>
  );
};
export const RemotionRoot: React.FC = () => <Composition id="Video" component={Video} durationInFrames={Math.round(DURACAO * 30)} fps={30} width={1080} height={1920} />;
