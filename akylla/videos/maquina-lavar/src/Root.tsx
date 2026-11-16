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

// Máquina de lavar (carga frontal) por dentro. Um só objeto, câmera em volta: água entra -> tambor -> bomba -> centrifugação -> molas.
// Todo movimento deriva do tempo: nível da água, ângulo do tambor (theta), desequilíbrio (desq) e amortecimento (amort).
const DURACAO = 80;
const palavras = transcript as Palavra[];
const blocos = blocosCurtos(palavras);
const LINHAS = [0.2, 5.556, 9.906, 13.734, 18.408, 22.619, 27.003, 32.29, 35.354, 40.537, 44.956, 48.264, 53.238, 58.248, 62.597, 67.016, 72.569];
const L = (i: number) => LINHAS[i];
const P = (w: string, linha: number) => quando(palavras, w, L(linha) - 0.05);
const T = {
  mil: P("mil", 0),
  torneira: P("torneira", 1),
  valvula: P("válvula", 1),
  gaveta: P("gaveta", 2),
  cuba: P("cuba", 2),
  sensor: P("sensor", 3),
  basta: P("basta", 3),
  tambor: P("tambor", 4),
  motor: P("motor", 5),
  correia: P("correia", 5),
  pas: P("pás", 6),
  queda: P("queda", 6),
  bomba: P("bomba", 7),
  helice: P("hélice", 8),
  filtro: P("filtro", 9),
  acel: P("acelera", 10),
  furinhos: P("furinhos", 11),
  grav: P("gravidade", 11),
  desq: P("desequilibrado", 12),
  molas: P("molas", 13),
  amort: P("amortecedores", 13),
  blocos: P("blocos", 14),
  amonto: P("amontoa", 15),
  devagar: P("devagar", 15),
  fim: P("molas", 16),
};

const frac = (x: number) => x - Math.floor(x);
const rnd = (i: number, s = 1) => frac(Math.sin(i * 12.9898 + s * 78.233) * 43758.5453);
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

// ---------- Geometria (cm de brincadeira) ----------
const C = V(0, 46, 0); // centro do tambor
const RD = 22.5; // raio do tambor
const RC = 25.5; // raio da cuba
const RW = 21.2; // raio da água
const ZB = -15; // fundo do tambor
const ZF = 13; // boca do tambor
const NIVEL_MAX = 15;

// ---------- Estado ----------
const xrCasca = (t: number) => liso(t, 3.4, 4.9) * (1 - liso(t, L(16) + 3.2, L(16) + 5.2));
const fluxoIn = (t: number) => janela(t, T.torneira + 0.1, T.torneira + 1.0, T.basta + 0.2, T.basta + 1.2);
const nivel = (t: number) => liso(t, T.cuba + 0.4, T.basta + 0.3) * (1 - liso(t, T.helice - 0.2, L(10) - 0.2)) * 0.92 + 0.08 * liso(t, T.cuba + 0.4, T.basta + 0.3) * (1 - liso(t, T.helice - 0.2, L(10) - 0.2));
const bombaOn = (t: number) => janela(t, T.bomba + 0.2, T.bomba + 1.0, L(10) - 0.3, L(10) + 0.4) + janela(t, T.acel + 1.4, T.acel + 2.4, T.desq + 2.0, T.desq + 3.0);
const bombaAng = (t: number) => 22 * (cl2(t, T.bomba + 0.2, L(10)) + cl2(t, T.acel + 1.4, T.desq + 3.0));
function cl2(t: number, a: number, b: number) {
  return Math.min(b, Math.max(a, t)) - a;
}
const sensorOn = (t: number) => janela(t, T.sensor - 0.1, T.sensor + 0.5, T.basta + 0.6, T.basta + 1.4);
const lavOn = (t: number) => liso(t, T.motor + 1.2, T.motor + 2.6) * (1 - liso(t, T.bomba - 0.8, T.bomba + 0.4));
const centOn = (t: number) => liso(t, T.acel + 0.6, T.acel + 2.2) * (1 - liso(t, T.devagar + 0.2, T.devagar + 2.4));
const bolhasOn = (t: number) => janela(t, T.cuba + 1.0, T.cuba + 3.0, T.pas + 4.5, T.bomba + 1.0);
const omegaS = (t: number) => 18 * liso(t, T.acel, T.acel + 3.6) * (1 - liso(t, T.devagar - 0.2, T.devagar + 1.6)) + 2.4 * liso(t, T.devagar, T.devagar + 1.6);
const thetaW = (t: number) => 2.2 * Math.sin(((t - T.motor) * 2 * Math.PI) / 4.2) * liso(t, T.motor, T.motor + 1) * (1 - liso(t, T.bomba - 1.2, T.bomba - 0.2));
const integral = (t: number) => {
  let s = 0;
  for (let u = T.acel - 0.1; u < t; u += 0.05) s += omegaS(u) * Math.min(0.05, t - u);
  return s;
};
const theta = (t: number) => thetaW(t) + integral(t);
const desq = (t: number) => liso(t, T.desq, T.desq + 1.6) * (1 - liso(t, T.devagar + 0.4, T.devagar + 3.6));
const amort = (t: number) => liso(t, T.molas + 0.3, T.molas + 2.2);
const spinF = (t: number) => omegaS(t) / 18;
const sprayOn = (t: number) => janela(t, T.furinhos - 0.2, T.furinhos + 0.6, T.desq + 1.0, T.desq + 2.2);

// ---------- Câmera ----------
const k = (t: number, a: [number, number, number], d: number, az: number, el: number, fov = 38): K => {
  d *= 2.3;
  const A = (az * Math.PI) / 180;
  const E = (el * Math.PI) / 180;
  return [t, a[0] + d * Math.cos(E) * Math.sin(A), a[1] + d * Math.sin(E), a[2] + d * Math.cos(E) * Math.cos(A), a[0], a[1], a[2], fov];
};
const aM: [number, number, number] = [0, 44, 0];
const CENAS: Cena[] = [
  { cena: 1, ks: [k(0, aM, 128, -30, 10), k(3.2, aM, 120, -16, 8), k(L(1), aM, 112, -28, 12)] },
  { cena: 2, ks: [k(L(1), [-34, 72, -16], 62, -48, 12), k(T.valvula, [-26, 74, -22], 48, -40, 14), k(L(2), [-24, 74, 0], 66, -44, 14)] },
  { cena: 3, ks: [k(L(2), [-16, 68, 14], 58, -30, 18), k(T.cuba, [-8, 50, 8], 78, -22, 16), k(L(3), [-4, 44, 4], 100, -26, 12)] },
  { cena: 4, ks: [k(L(3), [20, 52, 8], 76, 36, 14), k(T.basta, [14, 42, 6], 82, 30, 10), k(L(4), [8, 44, 4], 96, 22, 8)] },
  { cena: 5, ks: [k(L(4), [0, 46, 12], 80, -14, 6), k(T.tambor, [0, 46, 12], 66, 10, 6), k(L(5), [0, 46, 0], 76, 18, 8)] },
  { cena: 6, ks: [k(L(5), [-2, 30, -20], 84, 150, 8), k(T.correia, [-3, 30, -21], 60, 160, 6), k(L(6), [0, 40, -14], 90, 120, 6)] },
  { cena: 7, ks: [k(L(6), [0, 46, 4], 82, -20, 4), k(T.pas, [0, 46, 6], 66, -8, 4), k(T.queda, [0, 46, 6], 64, 6, 4), k(L(7), [0, 46, 4], 78, 0, 6)] },
  { cena: 8, ks: [k(L(7), [14, 22, 8], 86, 30, 18), k(T.bomba, [22, 12, 6], 56, 34, 18), k(L(8), [22, 10, 4], 48, 24, 14)] },
  { cena: 9, ks: [k(L(8), [22, 9, 4], 44, 10, 10), k(T.helice, [22, 8, 3], 34, 4, 6), k(L(9), [26, 30, -2], 80, 40, 20)] },
  { cena: 10, ks: [k(L(9), [22, 11, 12], 44, 26, 16), k(T.filtro, [22, 10, 14], 36, 18, 12), k(L(10), [16, 20, 12], 60, 20, 10)] },
  { cena: 11, ks: [k(L(10), [0, 46, 8], 88, -10, 4), k(T.acel, [0, 46, 8], 80, 4, 4), k(L(11), [0, 46, 4], 78, 14, 4)] },
  { cena: 12, ks: [k(L(11), [0, 46, 2], 74, 14, 2), k(T.furinhos, [8, 46, 2], 60, 42, 10), k(T.grav, [0, 46, 2], 72, 28, 8), k(L(12), [0, 46, 2], 84, 20, 6)] },
  { cena: 13, ks: [k(L(12), aM, 124, -22, 6), k(T.desq, aM, 118, -26, 6), k(L(13), aM, 112, -20, 8)] },
  { cena: 14, ks: [k(L(13), [-22, 62, -3], 66, -42, 14), k(T.molas, [-23, 64, -3], 52, -38, 12), k(T.amort, [17, 18, 4], 56, 32, 10), k(L(14), [10, 20, 4], 70, 28, 10)] },
  { cena: 15, ks: [k(L(14), [0, 62, 0], 84, -28, 22), k(T.blocos, [0, 64, 0], 72, -20, 24), k(L(15), [0, 54, 0], 100, -24, 14)] },
  { cena: 16, ks: [k(L(15), aM, 112, -20, 8), k(T.amonto, aM, 106, -16, 6), k(T.devagar, [0, 46, 4], 84, -6, 4), k(L(16), aM, 112, -22, 8)] },
  { cena: 17, ks: [k(L(16), aM, 112, -22, 8), k(T.fim, aM, 124, -32, 10), k(DURACAO, aM, 134, -36, 12)] },
];
const estado = fazerCamera(CENAS);

// ---------- Materiais e ajudantes ----------
const MARCA = new THREE.Color("#3b6bff");
const CIANO = new THREE.Color("#12d6ff");
const mat = {
  aco: (o: Partial<THREE.MeshStandardMaterialParameters> = {}) => new THREE.MeshStandardMaterial({ color: "#c9ced6", metalness: 1, roughness: 0.25, ...o }),
  borracha: (c = "#1b1d22") => new THREE.MeshStandardMaterial({ color: c, metalness: 0, roughness: 0.85 }),
  plastico: (c: string, r = 0.45) => new THREE.MeshStandardMaterial({ color: c, metalness: 0, roughness: r }),
  cobre: () => new THREE.MeshStandardMaterial({ color: "#c46a2c", metalness: 1, roughness: 0.3 }),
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
const curvaDe = (p: number[][], tensao = 0.4) => new THREE.CatmullRomCurve3(p.map((q) => V(q[0], q[1], q[2] ?? 0)), false, "catmullrom", tensao);
const tubo = (cv: THREE.Curve<THREE.Vector3>, r: number, m: THREE.Material, segs = 80) => new THREE.Mesh(new THREE.TubeGeometry(cv, segs, r, 14), m);
const mT = <M extends THREE.Material>(m: M) => {
  m.transparent = true;
  return m;
};
const bril = (m: THREE.MeshStandardMaterial, s: number) => {
  if (s <= 0.001) {
    m.emissive.setRGB(0, 0, 0);
    return;
  }
  m.emissive.copy(MARCA).lerp(CIANO, 0.4).multiplyScalar(0.7 * s);
  m.emissiveIntensity = 1;
};
// grupo unitário (eixo y) que vai do ponto a ao ponto b
const liga = (g: THREE.Object3D, a: THREE.Vector3, b: THREE.Vector3) => {
  const d = b.clone().sub(a);
  const len = d.length();
  g.position.copy(a).addScaledVector(d, 0.5);
  g.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize());
  return len;
};
const mola = (len: number, r: number, voltas: number, tb: number, m: THREE.Material) => {
  const pm: THREE.Vector3[] = [];
  const n = voltas * 18;
  cada(n + 1, (i) => pm.push(V(Math.cos((i / 18) * Math.PI * 2) * r, (i / n - 0.5) * len, Math.sin((i / 18) * Math.PI * 2) * r)));
  return new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pm), n * 3, tb, 8), m);
};
const luzes = (g: THREE.Group, alvo: THREE.Vector3, area: number, roxo: THREE.Vector3, sol: [number, number, number]) => {
  const hemi = new THREE.HemisphereLight("#ffffff", "#2b2440", 1.0);
  const s = new THREE.DirectionalLight("#ffffff", 2.6);
  g.add(hemi, s);
  aplicarVisual3d(g, { sol: [alvo.x + sol[0], alvo.y + sol[1], alvo.z + sol[2]], alvo: [alvo.x, alvo.y, alvo.z], area, raioMax: 0.04 });
  const contra = new THREE.DirectionalLight("#7fb6ff", 2.2);
  contra.position.set(alvo.x - 20, alvo.y + 24, alvo.z - 40);
  contra.target.position.copy(alvo);
  const pl = new THREE.PointLight("#8b3dff", 8, area * 2.4, 1.5);
  pl.position.copy(roxo);
  g.add(contra, contra.target, pl);
};
const furos = () => {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const x = c.getContext("2d")!;
  x.fillStyle = "#fff";
  x.fillRect(0, 0, 128, 128);
  x.fillStyle = "#000";
  for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) {
    x.beginPath();
    x.arc(16 + i * 32 + (j % 2) * 16, 16 + j * 32, 5.5, 0, 7);
    x.fill();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(24, 9);
  return t;
};

// ---------- Mundo ----------
const NR = 15;
const CORES_ROUPA = ["#ff6b8a", "#ffd166", "#06d6a0", "#4dabff", "#b388ff", "#f4f1de"];
const PHI0 = (i: number) => (i / NR) * Math.PI * 2 + rnd(i, 4) * 0.4;
const RAIO_ROUPA = (i: number) => 11 + 8 * rnd(i, 5);
const ZR = (i: number) => -10 + 21 * frac(i * 0.381 + 0.1);
const REPOUSO = (i: number): [number, number, number] => [(rnd(i, 6) - 0.5) * 26 * (1 - 0.0), -RD + 3.6 + (i % 3) * 2.3 + rnd(i, 7) * 1.2 - 1.5 * 0, ZR(i)];

const construir = (gl: THREE.WebGLRenderer) => {
  gl.localClippingEnabled = true;
  const pm = new THREE.PMREMGenerator(gl);
  const ambiente = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  const raiz = new THREE.Group();
  const g = new THREE.Group();
  raiz.add(g);
  const maq = new THREE.Group(); // tudo que balança junto com o gabinete
  g.add(maq);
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

  const chao = new THREE.Mesh(new THREE.CircleGeometry(160, 96), new THREE.MeshStandardMaterial({ color: "#141829", roughness: 0.85, metalness: 0.05, envMapIntensity: 0.2 }));
  chao.rotation.x = -Math.PI / 2;
  chao.position.y = -0.2;
  g.add(chao);

  // ---- Gabinete ----
  const mGab = casc(new THREE.MeshStandardMaterial({ color: "#e9edf3", metalness: 0.25, roughness: 0.35 }));
  maq.add(
    semSombra(caixa(0.8, 85, 63, mGab, -30.4, 42.5, -0.5)),
    semSombra(caixa(0.8, 85, 63, mGab, 30.4, 42.5, -0.5)),
    semSombra(caixa(61.6, 85, 0.8, mGab, 0, 42.5, -32.4)),
    semSombra(caixa(61.6, 0.8, 63, mGab, 0, 85.4, -0.5)),
  );
  maq.add(caixa(62, 4, 64, mat.plastico("#232733", 0.6), 0, 2, -0.5));
  [[-26, -28], [26, -28], [-26, 26], [26, 26]].forEach(([x, z]) => maq.add(cil(2.5, 1.6, mat.borracha("#101216"), "y", x, -0.2, z, 16)));
  const forma = new THREE.Shape();
  forma.moveTo(-30, 0);
  forma.lineTo(31, 0);
  forma.lineTo(31, 85);
  forma.lineTo(-30, 85);
  forma.lineTo(-30, 0);
  const furo = new THREE.Path();
  furo.absarc(0, 46, 19.5, 0, Math.PI * 2, true);
  forma.holes.push(furo);
  const fronte = new THREE.Mesh(new THREE.ExtrudeGeometry(forma, { depth: 1.2, bevelEnabled: false, curveSegments: 48 }), mGab);
  fronte.position.set(-0.5, 0, 29.8);
  maq.add(semSombra(fronte));
  // painel, botão, gaveta
  const mTela = new THREE.MeshStandardMaterial({ color: "#12d6ff", emissive: new THREE.Color("#12d6ff"), emissiveIntensity: 0.9 });
  maq.add(caixa(11, 4.4, 0.5, mTela, 14, 77, 31.2), cil(3.6, 1.2, mat.aco({ color: "#8d949f" }), "z", 25, 77, 31.4, 32));
  const mGavetaF = mat.plastico("#cfd5df", 0.4);
  maq.add(caixa(20, 9, 0.8, mGavetaF, -17, 77, 31.3), caixa(8, 1.2, 1.2, mat.plastico("#4b5160"), -17, 75, 32));
  // porta
  const mAnelPorta = mat.aco({ color: "#dfe3ea", roughness: 0.2 });
  const anelPorta = new THREE.Mesh(new THREE.TorusGeometry(20.4, 2.2, 16, 64), mAnelPorta);
  anelPorta.position.set(0, 46, 31.6);
  maq.add(semSombra(anelPorta));
  const mVidro = new THREE.MeshPhysicalMaterial({ color: "#9fb4d8", metalness: 0.2, roughness: 0.08, transparent: true, opacity: 0.26, depthWrite: false });
  const vidro = cil(19.4, 0.5, mVidro, "z", 0, 46, 31.2, 64);
  maq.add(semSombra(vidro));

  // ---- Conjunto da cuba (balança sobre molas) ----
  const tubG = new THREE.Group();
  tubG.position.copy(C);
  maq.add(tubG);
  const mCuba = new THREE.MeshPhysicalMaterial({ color: "#8f98a8", metalness: 0.6, roughness: 0.3, transparent: true, opacity: 0.3, side: THREE.DoubleSide, depthWrite: false });
  const cuba = new THREE.Mesh(new THREE.CylinderGeometry(RC, RC, 32, 64, 1, true), mCuba);
  cuba.rotation.x = Math.PI / 2;
  cuba.position.z = -1;
  tubG.add(semSombra(cuba));
  const fundoCuba = cil(RC, 0.8, new THREE.MeshStandardMaterial({ color: "#7e8796", metalness: 0.7, roughness: 0.35 }), "z", 0, 0, -17.2, 64);
  tubG.add(fundoCuba);
  const mFole = casc(new THREE.MeshStandardMaterial({ color: "#1b1d22", roughness: 0.9, side: THREE.DoubleSide }));
  const fole = new THREE.Mesh(new THREE.CylinderGeometry(19.8, 22.4, 15, 56, 1, true), mFole);
  fole.rotation.x = Math.PI / 2;
  fole.position.z = 22.5;
  tubG.add(semSombra(fole));

  // tambor
  const drumG = new THREE.Group();
  tubG.add(drumG);
  const mTamb = new THREE.MeshStandardMaterial({ color: "#d3d8e0", metalness: 1, roughness: 0.28, side: THREE.DoubleSide, alphaMap: furos(), alphaTest: 0.5 });
  const tambor = new THREE.Mesh(new THREE.CylinderGeometry(RD, RD, ZF - ZB, 72, 1, true), mTamb);
  tambor.rotation.x = Math.PI / 2;
  tambor.position.z = (ZF + ZB) / 2;
  drumG.add(semSombra(tambor));
  drumG.add(cil(RD, 0.8, mat.aco({ color: "#aab2be", roughness: 0.35 }), "z", 0, 0, ZB, 72));
  const rim = new THREE.Mesh(new THREE.TorusGeometry(RD, 0.7, 12, 72), mat.aco({ color: "#eef1f5", roughness: 0.2 }));
  rim.position.z = ZF;
  drumG.add(rim);
  cada(3, (i) => {
    const a = (i / 3) * Math.PI * 2 + 0.3;
    const pa = caixa(3.2, 4.2, ZF - ZB - 2, mat.aco({ color: "#f2f4f8", roughness: 0.3 }), Math.cos(a) * (RD - 2), Math.sin(a) * (RD - 2), (ZF + ZB) / 2);
    pa.rotation.z = a - Math.PI / 2;
    drumG.add(pa);
    const rad = caixa(RD, 1.6, 1.2, mat.aco({ color: "#8d949f" }), Math.cos(a + 0.5) * RD * 0.5, Math.sin(a + 0.5) * RD * 0.5, ZB - 0.8);
    rad.rotation.z = a + 0.5;
    drumG.add(rad);
  });
  drumG.add(cil(3, 8, mat.aco({ color: "#6e7684" }), "z", 0, 0, ZB - 4, 24));
  // polia grande e correia
  const poliaG = new THREE.Group();
  poliaG.position.z = -21;
  const mPolia = mat.aco({ color: "#9aa2ae", roughness: 0.35 });
  poliaG.add(cil(9.2, 2.6, mPolia, "z", 0, 0, 0, 48), cil(10, 0.5, mPolia, "z", 0, 0, 1.4, 48), cil(10, 0.5, mPolia, "z", 0, 0, -1.4, 48));
  cada(6, (i) => {
    const a = (i / 6) * Math.PI * 2;
    poliaG.add(caixa(1.4, 6, 3, mat.aco({ color: "#4b5160" }), Math.cos(a) * 5.4, Math.sin(a) * 5.4, 0.6)).rotation.z = 0;
    poliaG.children[poliaG.children.length - 1].rotation.z = a - Math.PI / 2;
  });
  drumG.add(poliaG);
  const MX = -8, MY = -31;
  const polia2 = new THREE.Group();
  polia2.position.set(MX, MY, -21);
  const mP2 = mat.aco({ color: "#9aa2ae", roughness: 0.35 });
  polia2.add(cil(3.6, 2.6, mP2, "z", 0, 0, 0, 24), cil(4.1, 0.4, mP2, "z", 0, 0, 1.3, 24), cil(4.1, 0.4, mP2, "z", 0, 0, -1.3, 24), caixa(1, 5, 3, mat.aco({ color: "#4b5160" }), 0, 0, 0.5));
  tubG.add(polia2);
  const d12 = Math.hypot(MX, MY);
  const al = Math.atan2(MY, MX);
  const ac = Math.acos((9.2 - 3.6) / d12);
  const big = Array.from({ length: 17 }, (_, i) => {
    const a = al + ac + (i / 16) * (2 * Math.PI - 2 * ac);
    return V(Math.cos(a) * 9.9, Math.sin(a) * 9.9, -21);
  });
  const peq = Array.from({ length: 9 }, (_, i) => {
    const a = al - ac + (i / 8) * 2 * ac;
    return V(MX + Math.cos(a) * 4.3, MY + Math.sin(a) * 4.3, -21);
  });
  const correia = tubo(new THREE.CatmullRomCurve3([...big, ...peq], true, "centripetal"), 0.55, mat.borracha("#15171b"), 160);
  tubG.add(semSombra(correia));
  // motor
  const mMotor = new THREE.MeshStandardMaterial({ color: "#4d5563", metalness: 0.7, roughness: 0.4, emissive: new THREE.Color("#000000") });
  const motorG = new THREE.Group();
  motorG.position.set(MX, MY, -27);
  motorG.add(cil(6.6, 8, mMotor, "z", 0, 0, 0, 40), cil(6.9, 1.2, mat.cobre(), "z", 0, 0, 3.2, 40), cil(6.9, 1.2, mat.cobre(), "z", 0, 0, -3.2, 40), cil(1.2, 6, mat.aco(), "z", 0, 0, 5, 16));
  tubG.add(motorG);
  // bocal de saída da cuba (para a bomba) e do sensor
  tubG.add(cil(1.9, 6, mat.borracha("#2a2d34"), "y", 4, -27.5, 4, 20));
  const mPress = new THREE.MeshStandardMaterial({ color: "#2d6bff", metalness: 0.3, roughness: 0.4 });
  const pressG = new THREE.Group();
  pressG.position.set(22, 32, 14);
  pressG.add(cil(4.2, 3.4, mPress, "y", 0, 0, 0, 32), caixa(5, 1.2, 2.4, mat.plastico("#f2f4f8"), 0, 2.2, 0));
  tubG.add(pressG);
  const curvaSensor = curvaDe([[25.2, -9, 6], [28.4, -2, 8], [28.6, 22, 10], [24, 30, 13], [22, 31, 14]], 0.5);
  tubG.add(tubo(curvaSensor, 0.55, mat.plastico("#7fd7ff", 0.3), 80));
  const arP = pontos(26, 0.8, texPonto(), true);
  tubG.add(arP.obj);
  // contrapesos de concreto
  const mConc = new THREE.MeshStandardMaterial({ color: "#8d8f93", roughness: 0.95, metalness: 0, emissive: new THREE.Color("#000000") });
  tubG.add(caixa(40, 9, 26, mConc, 0, 30, 0), caixa(30, 8, 22, mConc, 0, -31, 4));
  // encaixes das molas e dos amortecedores
  tubG.add(caixa(3, 3, 3, mat.aco(), -23.5, 10, -3), caixa(3, 3, 3, mat.aco(), 23.5, 10, -3));

  // roupa (blobs)
  const roupas: THREE.Mesh[] = [];
  cada(NR, (i) => {
    const toalha = i < 5;
    const r = toalha ? 4.4 : 3.2 + rnd(i, 8) * 1.0;
    const m = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 16), new THREE.MeshStandardMaterial({ color: toalha ? "#f6f1e6" : CORES_ROUPA[i % 6], roughness: 0.95, metalness: 0 }));
    m.scale.set(1.15, 0.8, 1.0);
    tubG.add(m);
    roupas.push(m);
  });

  // água
  const planoAgua = new THREE.Plane(V(0, -1, 0), 0);
  const mAgua = new THREE.MeshPhysicalMaterial({ color: "#3aa8ff", roughness: 0.1, metalness: 0, transparent: true, opacity: 0.42, side: THREE.DoubleSide, depthWrite: false, clippingPlanes: [planoAgua] });
  const aguaCil = new THREE.Mesh(new THREE.CylinderGeometry(RW, RW, 32, 56, 1, true), mAgua);
  aguaCil.rotation.x = Math.PI / 2;
  aguaCil.position.z = 0;
  const aguaTampaT = new THREE.Mesh(new THREE.CircleGeometry(RW, 56), mAgua);
  aguaTampaT.position.z = -16;
  const aguaTampaF = new THREE.Mesh(new THREE.CircleGeometry(RW, 56), mAgua);
  aguaTampaF.position.z = 16;
  const mSuperf = new THREE.MeshPhysicalMaterial({ color: "#8fd0ff", roughness: 0.05, transparent: true, opacity: 0.6, side: THREE.DoubleSide, depthWrite: false });
  const superf = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mSuperf);
  superf.rotation.x = -Math.PI / 2;
  const aguaG = new THREE.Group();
  aguaG.add(aguaCil, aguaTampaT, aguaTampaF, superf);
  tubG.add(semSombra(aguaG));
  aguaG.traverse((o) => (o.castShadow = false));
  const bolhas = pontos(60, 1.1, texPonto(), true);
  tubG.add(bolhas.obj);
  const spray = pontos(150, 0.8, texPonto(), true);
  tubG.add(spray.obj);

  // ---- Molas e amortecedores (fixos no gabinete, esticam com a cuba) ----
  const mMola = new THREE.MeshStandardMaterial({ color: "#e8c547", metalness: 0.8, roughness: 0.3, emissive: new THREE.Color("#000000") });
  const molas = [-23.5, 23.5].map((x) => {
    const m = mola(30, 2.6, 7, 0.45, mMola);
    const gg = new THREE.Group();
    gg.add(m);
    maq.add(gg);
    return { gg, x };
  });
  const mAmort = new THREE.MeshStandardMaterial({ color: "#d94f4f", metalness: 0.6, roughness: 0.35, emissive: new THREE.Color("#000000") });
  const amorts = [-17, 17].map((x) => {
    const haste = new THREE.Group();
    haste.add(cil(1.0, 1, mat.aco({ color: "#eef1f5" }), "y", 0, 0, 0, 14));
    const luva = new THREE.Group();
    luva.add(cil(2.0, 1, mAmort, "y", 0, 0, 0, 20));
    maq.add(haste, luva);
    return { haste, luva, x };
  });

  // ---- Água que entra: torneira, mangueira, válvula, gaveta ----
  const mTorn = mat.aco({ color: "#e3e6eb", roughness: 0.2 });
  maq.add(cil(1.8, 12, mTorn, "x", -53, 78, -22, 20), new THREE.Mesh(new THREE.SphereGeometry(2.0, 16, 12), mTorn).translateX(-47).translateY(78).translateZ(-22), cil(1.4, 6, mTorn, "y", -47, 74.8, -22, 16));
  maq.add(caixa(1, 18, 22, mat.plastico("#2a2f3d"), -59.5, 74, -22));
  const curvaMang = curvaDe([[-47, 72, -22], [-47, 64, -26], [-38, 66, -28], [-29, 73, -27], [-24, 75, -26]], 0.5);
  maq.add(tubo(curvaMang, 1.0, mat.plastico("#3a6ea8", 0.5), 80));
  const mValv = new THREE.MeshStandardMaterial({ color: "#2f3340", roughness: 0.5, metalness: 0.2, emissive: new THREE.Color("#000000") });
  const valvG = new THREE.Group();
  valvG.position.set(-24, 75, -26);
  valvG.add(caixa(8, 6, 8, mValv), cil(2.6, 5, mat.cobre(), "y", 0, 5, 0, 24), cil(1.0, 3, mat.aco(), "y", 0, 8.5, 0, 12));
  maq.add(valvG);
  const mGav = new THREE.MeshStandardMaterial({ color: "#d7dce6", roughness: 0.4, transparent: true, emissive: new THREE.Color("#000000") });
  cascas.push(mGav);
  const gavetaG = new THREE.Group();
  gavetaG.position.set(-17, 76, 18);
  gavetaG.add(caixa(20, 8, 20, mGav));
  gavetaG.add(caixa(5, 0.6, 14, mat.plastico("#4dabff"), -5, 4.2, 0), caixa(5, 0.6, 14, mat.plastico("#06d6a0"), 1.5, 4.2, 0), caixa(5, 0.6, 14, mat.plastico("#ffd166"), 8, 4.2, 0));
  maq.add(gavetaG);
  const mTub = mat.plastico("#6fa6dd", 0.35);
  const curvaVG = curvaDe([[-24, 75, -26], [-24, 80, -8], [-22, 80, 8], [-19, 78, 16]], 0.5);
  maq.add(tubo(curvaVG, 1.0, mTub, 80));
  const curvaGC = curvaDe([[-14, 72, 18], [-12, 68, 19], [-10, 66.5, 18]], 0.5);
  maq.add(tubo(curvaGC, 1.0, mTub, 30));
  const curvaIn = curvaDe([[-47, 72, -22], [-47, 64, -26], [-38, 66, -28], [-29, 73, -27], [-24, 75, -26], [-24, 80, -8], [-22, 80, 8], [-19, 78, 16], [-14, 72, 18], [-10, 66.5, 18], [-10, 58, 17], [-10, 40, 17], [-10, 28, 16.5]], 0.5);
  const goteira = pontos(60, 1.0, texPonto(), true);
  maq.add(goteira.obj);

  // ---- Bomba de drenagem (fixa no gabinete) ----
  const mBombaCasa = new THREE.MeshPhysicalMaterial({ color: "#aab3c2", metalness: 0.2, roughness: 0.2, transparent: true, opacity: 0.35, depthWrite: false, emissive: new THREE.Color("#000000") });
  const bombaG = new THREE.Group();
  bombaG.position.set(22, 8, 3);
  const volute = cil(7.2, 5, mBombaCasa, "z", 0, 0, 0, 48);
  bombaG.add(semSombra(volute));
  const helG = new THREE.Group();
  const mHel = new THREE.MeshStandardMaterial({ color: "#ff9f43", metalness: 0.4, roughness: 0.35, emissive: new THREE.Color("#000000") });
  helG.add(cil(1.8, 4, mHel, "z", 0, 0, 0, 20));
  cada(6, (i) => {
    const a = (i / 6) * Math.PI * 2;
    const pa = caixa(5, 1.0, 3.6, mHel, Math.cos(a) * 3.2, Math.sin(a) * 3.2, 0);
    pa.rotation.z = a;
    helG.add(pa);
  });
  bombaG.add(helG);
  bombaG.add(caixa(10, 10, 8, mat.aco({ color: "#4d5563", roughness: 0.5 }), 0, 0, -7), cil(2.2, 6, mat.aco({ color: "#c9ced6" }), "z", 0, 0, -2.5, 16));
  maq.add(bombaG);
  const mCamara = new THREE.MeshPhysicalMaterial({ color: "#aab3c2", metalness: 0.2, roughness: 0.2, transparent: true, opacity: 0.3, depthWrite: false, emissive: new THREE.Color("#000000") });
  const camara = cil(4.8, 17, mCamara, "z", 22, 8, 14.5, 32);
  maq.add(semSombra(camara));
  const mTampaFiltro = mat.plastico("#2f3340", 0.5);
  const tampaFiltro = cil(5.2, 2.4, mTampaFiltro, "z", 22, 8, 24.2, 24);
  maq.add(tampaFiltro, caixa(7, 1.4, 1.0, mat.plastico("#5a6070"), 22, 8, 25.8));
  const mTelaF = new THREE.MeshStandardMaterial({ color: "#3a4150", metalness: 0.8, roughness: 0.4, wireframe: true });
  maq.add(cil(3.6, 10, mTelaF, "z", 22, 8, 15, 14));
  // o que o filtro segura: meia, moeda, fiapos
  const coisas = new THREE.Group();
  coisas.position.set(22, 8, 15);
  const meia = caixa(5.5, 1.8, 1.6, mat.plastico("#ff6b8a", 0.95), 0, -1.6, 0);
  meia.rotation.z = 0.35;
  const moeda = cil(1.2, 0.35, mat.aco({ color: "#e0b341", roughness: 0.25 }), "x", 0.4, 1.0, 1.2, 24);
  const fiapo1 = new THREE.Mesh(new THREE.SphereGeometry(1.0, 10, 8), mat.plastico("#dcd7c9", 1));
  fiapo1.position.set(-1.4, 0.4, -1.5);
  const fiapo2 = fiapo1.clone();
  fiapo2.position.set(1.8, -0.4, 1.8);
  fiapo2.scale.setScalar(0.7);
  coisas.add(meia, moeda, fiapo1, fiapo2);
  maq.add(coisas);
  // mangueiras da bomba
  const curvaEnt = curvaDe([[4, 17, 4], [6, 13, 6], [12, 10, 9], [18, 8.5, 11], [20, 8, 12]], 0.5);
  maq.add(tubo(curvaEnt, 1.7, mat.borracha("#262a33"), 60));
  const curvaSai = curvaDe([[22, 8, 3], [26, 9.5, 2], [30, 10, -2], [31, 24, -14], [30, 50, -26], [36, 60, -31], [48, 60, -31]], 0.5);
  maq.add(tubo(curvaSai, 1.7, mat.borracha("#262a33"), 100));
  const curvaOut = curvaDe([[4, 24, 4], [4, 17, 4], [6, 13, 6], [12, 10, 9], [18, 8.5, 11], [22, 8, 8], [22, 8, 3], [26, 9.5, 2], [30, 10, -2], [31, 24, -14], [30, 50, -26], [36, 60, -31], [48, 60, -31]], 0.5);
  const saida = pontos(80, 1.0, texPonto(), true);
  maq.add(saida.obj);

  luzes(g, V(0, 46, 0), 90, V(-40, 60, 50), [24, 44, 34]);
  let sol: THREE.DirectionalLight | null = null;
  g.traverse((o) => {
    const l = o as THREE.DirectionalLight;
    if (l.isDirectionalLight && l.castShadow) sol = l;
    if (o.userData.semSombra) o.castShadow = false;
  });
  aguaG.traverse((o) => (o.castShadow = false));
  const cupula = new THREE.Mesh(new THREE.SphereGeometry(700, 48, 24), new THREE.MeshBasicMaterial({ map: fundoEstudio(), side: THREE.BackSide, fog: false, toneMapped: false }));
  raiz.add(cupula);
  return { raiz, g, maq, ambiente, cascas, sol: sol as THREE.DirectionalLight | null, tubG, drumG, roupas, planoAgua, aguaG, superf, mAgua, mVidro, mFole, bolhas, spray, arP, curvaSensor, mPress, mConc, molas, amorts, mMola, mAmort, curvaIn, goteira, valvG, mValv, mGav, helG, mHel, mBombaCasa, mCamara, curvaOut, saida, poliaG, polia2, mMotor, mTela };
};
type Mundo = ReturnType<typeof construir>;

const tmpA = V(0, 0, 0);
const tmpB = V(0, 0, 0);
const atualizar = (w: Mundo, t: number, foco: THREE.Vector3) => {
  const xr = xrCasca(t);
  w.cascas.forEach((m) => {
    m.opacity = 1 - 0.9 * xr;
    m.depthWrite = m.opacity > 0.95;
  });
  w.mVidro.opacity = 0.26 * (1 - xr) + 0.05 * xr;

  // ---- vibração ----
  const th = theta(t);
  const sp = spinF(t);
  const dq = desq(t);
  const am = amort(t);
  const A = 0.15 * sp + 2.6 * dq * sp * (1 - 0.86 * am);
  const As = 1.5 * dq * sp * (1 - am);
  const ox = A * Math.cos(th);
  const oy = 0.5 * A * Math.sin(th);
  w.maq.position.set(As * Math.cos(th + 1.3), 0.4 * As * Math.abs(Math.sin(th)), 0.6 * As * Math.sin(th * 0.5));
  w.tubG.position.set(C.x + ox, C.y + oy, 0);
  w.drumG.rotation.z = th;
  w.poliaG.rotation.z = 0;
  w.polia2.rotation.z = -th * 2.6;
  w.drumG.children.forEach(() => 0);

  // ---- água ----
  const nv = nivel(t);
  const lvRel = -RW + NIVEL_MAX * nv;
  w.planoAgua.constant = C.y + oy + lvRel;
  w.aguaG.visible = nv > 0.005;
  const chord = Math.sqrt(Math.max(0.01, RW * RW - lvRel * lvRel));
  w.superf.position.set(0, lvRel, 0);
  w.superf.scale.set(2 * chord, 32, 1);
  w.superf.rotation.z = 0.04 * Math.sin(t * 3) * lavOn(t);
  w.mAgua.opacity = 0.42;
  const tint = janela(t, T.bomba, T.bomba + 1, T.bomba + 4, T.bomba + 6) * 0.5;
  w.mAgua.color.set("#3aa8ff").lerp(new THREE.Color("#7f9a6a"), tint);

  // ---- roupas ----
  const lw = lavOn(t);
  const cw = centOn(t);
  const phiC = 1.1 - th * 0; // ângulo do monte no tambor, em relação ao tambor
  w.roupas.forEach((m, i) => {
    const rp = REPOUSO(i);
    // lavagem: sobe de um lado e cai
    const per = 3.0 + rnd(i, 9) * 0.5;
    const u = frac((t - T.motor) / per + i * 0.173);
    const r = RAIO_ROUPA(i);
    let lx: number, ly: number;
    if (u < 0.7) {
      const al2 = (u / 0.7) * 2.5;
      lx = r * Math.sin(al2) * (i % 2 ? 1 : 1);
      ly = -r * Math.cos(al2);
    } else {
      const s = (u - 0.7) / 0.3;
      const p0x = r * Math.sin(2.5), p0y = -r * Math.cos(2.5);
      const p1x = -6 + 10 * rnd(i, 10), p1y = -RD + 4.4 + rnd(i, 11) * 2;
      lx = p0x + (p1x - p0x) * s;
      ly = p0y + (p1y - p0y) * s * s;
    }
    // centrifugação: gruda na parede (monte de toalhas de um lado quando desequilibrado)
    const fi = PHI0(i);
    const fiD = fi + (phiC - fi) * (i < 5 ? dq : 0);
    const ang = th + fiD;
    const rc = RD - 3.0 + (i < 5 ? 0.3 : 0);
    const cx = Math.cos(ang) * rc;
    const cy = Math.sin(ang) * rc;
    const x = rp[0] * (1 - lw - cw) + lx * lw + cx * cw;
    const y = rp[1] * (1 - lw - cw) + ly * lw + cy * cw;
    m.position.set(x, y, ZR(i) * (i < 5 ? 1 : 1) + (i < 5 ? 0 : 0));
    m.rotation.z = (cw > 0.5 ? ang : 0) + i;
  });

  // ---- gotas (entrada) ----
  const fi2 = fluxoIn(t);
  const nG = w.goteira.n;
  cada(nG, (i) => {
    const u = frac(t * 0.28 + i / nG);
    const q = w.curvaIn.getPointAt(Math.min(0.999, u));
    w.goteira.p.setXYZ(i, q.x, q.y, q.z);
    const b = fi2 * (0.5 + 0.5 * Math.sin(i * 1.7 + t * 6));
    w.goteira.c.setXYZ(i, 0.2 * b, 0.65 * b, 1.0 * b);
  });
  w.goteira.p.needsUpdate = w.goteira.c.needsUpdate = true;

  // ---- pressostato: pulsos de ar ----
  const so = sensorOn(t);
  cada(w.arP.n, (i) => {
    const u = frac(t * 0.5 + i / w.arP.n);
    const q = w.curvaSensor.getPointAt(Math.min(0.999, u));
    w.arP.p.setXYZ(i, q.x, q.y, q.z);
    w.arP.c.setXYZ(i, 0.9 * so, 0.95 * so, 1.0 * so);
  });
  w.arP.p.needsUpdate = w.arP.c.needsUpdate = true;
  bril(w.mPress, so);

  // ---- saída da bomba ----
  const bo = bombaOn(t);
  cada(w.saida.n, (i) => {
    const u = frac(t * 0.3 + i / w.saida.n);
    const q = w.curvaOut.getPointAt(Math.min(0.999, u));
    w.saida.p.setXYZ(i, q.x, q.y, q.z);
    const b = bo * (0.6 + 0.4 * Math.sin(i * 2.3 + t * 5));
    w.saida.c.setXYZ(i, 0.3 * b, 0.7 * b, 1.0 * b);
  });
  w.saida.p.needsUpdate = w.saida.c.needsUpdate = true;
  w.helG.rotation.z = bombaAng(t);
  const abre = janela(t, T.bomba + 0.6, T.bomba + 1.4, L(10) - 0.4, L(10) + 0.2);
  w.mBombaCasa.opacity = 0.35 - 0.2 * abre * 0.5;
  w.mCamara.opacity = 0.3;
  bril(w.mHel, janela(t, T.helice - 0.3, T.helice + 0.4, L(9) - 0.2, L(9) + 0.3) * 0.8);
  bril(w.mBombaCasa, janela(t, T.bomba, T.bomba + 0.6, L(8) - 0.2, L(8) + 0.2) * 0.8);
  bril(w.mCamara, janela(t, T.filtro - 0.2, T.filtro + 0.5, L(10) - 0.4, L(10)) * 0.9);

  // ---- bolhas de sabão ----
  const bb = bolhasOn(t);
  cada(w.bolhas.n, (i) => {
    const u = frac(t * 0.22 + rnd(i, 12));
    w.bolhas.p.setXYZ(i, (rnd(i, 13) - 0.5) * 30, lvRel * 0.9 + u * (NIVEL_MAX * nv + 2), (rnd(i, 14) - 0.5) * 26);
    const b2 = bb * nv * Math.sin(u * Math.PI) * 0.8;
    w.bolhas.c.setXYZ(i, b2, b2, b2);
  });
  w.bolhas.p.needsUpdate = w.bolhas.c.needsUpdate = true;

  // ---- jatos pelos furinhos ----
  const sg = sprayOn(t);
  cada(w.spray.n, (i) => {
    const a = rnd(i, 15) * Math.PI * 2;
    const u = frac(t * 1.6 + rnd(i, 16));
    const rr = RD + (RC - RD - 0.6) * u;
    w.spray.p.setXYZ(i, Math.cos(a) * rr, Math.sin(a) * rr - 6 * u * u, ZB + 2 + rnd(i, 17) * (ZF - ZB - 4));
    const b3 = sg * (1 - u);
    w.spray.c.setXYZ(i, 0.35 * b3, 0.75 * b3, 1.0 * b3);
  });
  w.spray.p.needsUpdate = w.spray.c.needsUpdate = true;

  // ---- molas e amortecedores ----
  const topo = 39.2 + C.y - 46;
  w.molas.forEach((m, j) => {
    const a = V(m.x, 85 - 0.4, -3);
    const b = V(m.x * 1 + ox, 10 + C.y + oy, -3);
    tmpA.copy(a);
    const len = liga(m.gg, a, b);
    m.gg.scale.y = len / 30;
    void j;
  });
  void topo;
  w.amorts.forEach((m) => {
    const baixo = V(m.x, 4, 4);
    const alto = V(m.x * 0.98 + ox, C.y - 28 + oy, 4);
    const len = liga(m.haste, baixo, alto);
    m.haste.scale.y = len;
    tmpB.copy(baixo).addScaledVector(alto.clone().sub(baixo).normalize(), 6);
    m.luva.position.copy(baixo).addScaledVector(alto.clone().sub(baixo).normalize(), 6);
    m.luva.quaternion.copy(m.haste.quaternion);
    m.luva.scale.y = 12;
  });
  bril(w.mMola, janela(t, T.molas - 0.1, T.molas + 0.5, T.amort - 0.3, T.amort + 0.2) * 0.9);
  bril(w.mAmort, janela(t, T.amort - 0.1, T.amort + 0.5, L(14) - 0.3, L(14) + 0.1) * 0.9);
  bril(w.mConc, janela(t, T.blocos - 0.1, T.blocos + 0.6, L(15) - 0.5, L(15)) * 0.7);
  bril(w.mValv, janela(t, T.valvula - 0.1, T.valvula + 0.5, L(2) - 0.4, L(2) + 0.1) * 0.9);
  bril(w.mGav, janela(t, T.gaveta - 0.1, T.gaveta + 0.5, T.cuba - 0.1, T.cuba + 0.2) * 0.5);
  bril(w.mMotor, janela(t, T.motor - 0.1, T.motor + 0.5, T.correia + 1.8, T.correia + 2.3) * 0.7);

  // sol segue o foco da câmera
  if (w.sol) {
    w.sol.target.position.copy(foco);
    w.sol.position.set(foco.x + 24, foco.y + 44, foco.z + 34);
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
  [T.torneira + 0.05, T.torneira + 1.8, "torneira", () => [-47, 83, -22]],
  [T.valvula + 0.05, T.valvula + 2.0, "válvula", () => [-24, 85, -26]],
  [T.gaveta + 0.05, T.gaveta + 1.8, "gaveta", () => [-17, 83, 20]],
  [T.cuba + 0.05, T.cuba + 2.0, "cuba", () => [0, 74, 8]],
  [T.sensor + 0.05, T.sensor + 2.0, "sensor de nível", () => [22, 80, 14]],
  [T.tambor + 0.05, T.tambor + 1.9, "tambor", () => [0, 60, 14]],
  [T.motor + 0.05, T.motor + 1.8, "motor", () => [-8, 12, -26]],
  [T.correia + 0.05, T.correia + 1.6, "correia", () => [0, 46, -21]],
  [T.pas + 0.05, T.pas + 1.8, "pás", () => [0, 66, 6]],
  [T.bomba + 0.05, T.bomba + 1.9, "bomba", () => [22, 16, 3]],
  [T.helice + 0.05, T.helice + 1.9, "hélice", () => [22, 13, 3]],
  [T.filtro + 0.05, T.filtro + 1.9, "filtro", () => [22, 14, 14]],
  [T.furinhos + 0.05, T.furinhos + 1.7, "furinhos", () => [0, 70, 6]],
  [T.molas + 0.05, T.molas + 1.3, "molas", () => [-23.5, 78, -3]],
  [T.amort + 0.05, T.amort + 1.8, "amortecedor", () => [17, 14, 4]],
  [T.blocos + 0.05, T.blocos + 1.9, "concreto", () => [0, 82, 0]],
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
      <Capa t={t} ate={T.mil - 0.2} a="DENTRO DA MÁQUINA DE LAVAR" b="o tambor" />
      <Etiqueta t={t} lista={ETIQUETAS} cam={e} />
      <Numero t={t} de={T.mil - 0.1} ate={L(1) - 0.2} valor="+1.000" unidade="voltas por minuto" />
      <Assinatura t={t} de={DURACAO - 1.5} a="A MÁQUINA DE LAVAR" />
      <LegendaCurta t={t} blocos={blocos} />
      <Escuro t={t} cortes={cortesDe(CENAS)} fim={DURACAO + 1} />
      <Audios volume={0.3} />
    </AbsoluteFill>
  );
};
export const RemotionRoot: React.FC = () => <Composition id="Video" component={Video} durationInFrames={Math.round(DURACAO * 30)} fps={30} width={1080} height={1920} />;
