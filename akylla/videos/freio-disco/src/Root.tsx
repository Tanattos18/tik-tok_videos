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

// Freio a disco por dentro. Um só mundo, em fila: pedal -> servofreio -> cilindro mestre -> tubo -> disco e pinça (raio-X).
// Todo movimento deriva do tempo: aperto do pedal (apertoPe), pressão no fluido (pres), giro do disco (ang), calor (calor).
const DURACAO = 89.5;
const palavras = transcript as Palavra[];
const blocos = blocosCurtos(palavras);
const LINHAS = [0.2, 6.922, 11.619, 16.339, 20.329, 24.297, 28.45, 31.85, 36.489, 42.204, 47.792, 51.076, 56.097, 61.523, 68.126, 72.603, 77.531, 82.818];
const L = (i: number) => LINHAS[i];
const P = (w: string, linha: number) => quando(palavras, w, L(linha) - 0.05);
const T = {
  pedal0: P("pedal", 0),
  aperta0: P("aperta", 0),
  oleo0: P("óleo", 0),
  alavanca: P("alavanca", 1),
  servo: P("servofreio", 2),
  vacuo: P("vácuo", 2),
  mestre: P("mestre", 3),
  fluido4: P("fluido", 4),
  pressao5: P("pressão", 5),
  tubos: P("tubos", 6),
  pinca: P("pinça", 7),
  largos: P("largos", 7),
  area: P("área", 8),
  pastilhas: P("pastilhas", 9),
  disco9: P("disco", 9),
  atrito: P("atrito", 10),
  desacelera: P("desacelera", 10),
  calor: P("calor", 11),
  centenas: P("centenas", 11),
  ventilados: P("ventilados", 12),
  canais: P("canais", 12),
  soltou: P("pedal", 13),
  vedacao: P("vedação", 13),
  gasta: P("gasta", 14),
  agua: P("água", 15),
  bolha: P("bolha", 16),
  mole: P("mole", 16),
  magica: P("mágica", 17),
};

const cl = (x: number) => Math.min(1, Math.max(0, x));
const frac = (x: number) => x - Math.floor(x);
const rnd = (i: number, s = 1) => frac(Math.sin(i * 12.9898 + s * 78.233) * 43758.5453);
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

// ---------- Estado do sistema ----------
const apertoPe = (t: number) =>
  Math.max(
    janela(t, T.pedal0 - 0.15, T.pedal0 + 0.6, L(1) - 0.7, L(1) - 0.15),
    janela(t, L(1) + 1.2, L(1) + 2.0, L(2) - 0.9, L(2) - 0.3),
    janela(t, L(2) + 1.6, L(2) + 2.4, L(3) - 0.9, L(3) - 0.3),
    janela(t, L(3) + 1.5, L(3) + 2.3, L(4) - 0.8, L(4) - 0.3),
    janela(t, L(4) + 1.6, L(4) + 2.4, L(12) - 1.2, L(12) - 0.5),
    janela(t, L(13) - 1.2, L(13) - 0.5, T.soltou - 0.1, T.soltou + 0.5),
    janela(t, L(14) + 0.2, L(14) + 1.0, L(14) + 2.6, L(14) + 3.3),
    janela(t, T.bolha - 1.6, T.bolha - 0.8, L(17) - 0.4, L(17) + 0.2),
    janela(t, L(17) + 1.2, L(17) + 2.2, DURACAO - 0.6, DURACAO),
  );
const bolhaF = (t: number) => liso(t, T.bolha - 0.3, T.bolha + 0.6) * (1 - liso(t, L(17) - 0.5, L(17) - 0.1));
const pedalCurso = (t: number) => apertoPe(t) * (1 + 0.55 * bolhaF(t));
const pres = (t: number) => cl(apertoPe(t) * (1 - 0.68 * bolhaF(t)));
const desgaste = (t: number) => liso(t, L(14) + 0.5, L(14) + 3.5);
const agua = (t: number) => liso(t, T.agua, T.agua + 3.5);
const omega = (t: number) => 2.4 - 1.9 * liso(t, T.atrito, T.desacelera + 2.4) * (1 - liso(t, L(12) - 0.5, L(12) + 1.0));
const calor = (t: number) => liso(t, T.atrito + 0.5, T.centenas + 2.0) * (1 - 0.92 * liso(t, T.canais - 0.5, T.canais + 4.2));
const DT = 1 / 60;
const NT = Math.ceil(DURACAO / DT) + 2;
const angTab = (() => {
  const a = new Float32Array(NT);
  for (let i = 1; i < NT; i++) a[i] = a[i - 1] + omega(i * DT) * DT;
  return a;
})();
const ang = (t: number) => {
  const x = Math.max(0, Math.min(NT - 1.001, t / DT));
  const i = Math.floor(x);
  return angTab[i] + (angTab[i + 1] - angTab[i]) * (x - i);
};
const xrCasca = (t: number) =>
  Math.max(janela(t, 3.4, 4.1, L(1) - 0.2, L(1) + 0.1), janela(t, L(7) - 0.1, L(7) + 0.4, L(12) - 0.2, L(12) + 0.2), janela(t, L(13) - 0.1, L(13) + 0.3, L(15) - 0.2, L(15)));
const xrDisco = (t: number) => janela(t, T.ventilados - 0.2, T.canais - 0.3, L(13) - 0.5, L(13) - 0.1);

// ---------- Geometria do sistema ----------
const GAP = 0.4; // folga entre pastilha e disco em repouso
const PIV = V(-34, 17, 0); // pivô do pedal (em cima)
const BRACO = 16;
const ATTACH = 10; // onde a haste prende (distância abaixo do pivô)
const YE = 7; // altura do eixo servo/mestre
const RP = 1.27; // raio do pistão do mestre
const RPINCA = 2.2; // raio do pistão da pinça (área 3x)
const CD = V(66, 7, 0); // centro do disco
const RD = 9;
const tuboCv = new THREE.CatmullRomCurve3([V(4.4, YE, 0), V(10, YE, 0), V(16, 3.5, 3), V(30, 1.5, 5), V(46, 1.5, 5), V(56, 4, 3.5), V(60.4, 13, 5.6), V(61.4, 14.5, 5.6)], false, "catmullrom", 0.4);

// ---------- Câmera ----------
const k = (t: number, a: [number, number, number], d: number, az: number, el: number, fov = 38): K => {
  d *= 1.45;
  const A = (az * Math.PI) / 180;
  const E = (el * Math.PI) / 180;
  return [t, a[0] + d * Math.cos(E) * Math.sin(A), a[1] + d * Math.sin(E), a[2] + d * Math.cos(E) * Math.cos(A), a[0], a[1], a[2], fov];
};
const PEDAL: [number, number, number] = [-31, 8, 0];
const SERVO: [number, number, number] = [-15, 7, 0];
const MESTRE: [number, number, number] = [-2, 7.5, 0];
const PINCA: [number, number, number] = [66, 13.5, 0];
const DISCO: [number, number, number] = [66, 7.5, 0];
const CENAS: Cena[] = [
  { cena: 1, ks: [k(0, PEDAL, 52, 30, 8), k(T.pedal0 + 0.6, PEDAL, 44, 36, 8), k(3.5, PEDAL, 40, 42, 8)] },
  { cena: 2, ks: [k(3.5, PINCA, 50, 32, 14), k(T.oleo0, PINCA, 38, 38, 16), k(L(1), PINCA, 34, 44, 16)] },
  { cena: 3, ks: [k(L(1), PEDAL, 40, 70, 4), k(T.alavanca, PEDAL, 36, 78, 4), k(L(2), [-31, 9, 0], 33, 84, 4)] },
  { cena: 4, ks: [k(L(2), [-22, 7, 0], 46, -34, 14), k(T.servo, SERVO, 38, -30, 14), k(T.vacuo, [-14, 9, 0], 34, -18, 20), k(L(3), [-14, 8, 0], 36, -10, 18)] },
  { cena: 5, ks: [k(L(3), MESTRE, 34, -22, 14), k(T.mestre, MESTRE, 27, -14, 12), k(L(4), MESTRE, 24, -6, 10)] },
  { cena: 6, ks: [k(L(4), [-3, 7.5, 0], 22, 14, 6), k(T.fluido4, [-3, 8, 0], 18, 22, 6), k(L(5), [-2, 7.2, 0], 18, 28, 6)] },
  { cena: 7, ks: [k(L(5), [3, 7, 0], 26, 60, 8), k(T.pressao5, [6, 6, 0], 30, 54, 8), k(L(6), [14, 5, 1], 34, 48, 8)] },
  { cena: 8, ks: [k(L(6), [14, 4, 2], 36, 18, 18), k(T.tubos, [28, 3, 4], 36, 14, 16), k(L(7) - 0.3, [48, 4, 4], 38, 8, 14)] },
  { cena: 9, ks: [k(L(7), PINCA, 34, 38, 16), k(T.pinca, PINCA, 28, 48, 16), k(T.largos, [66, 12, 3], 22, 56, 14), k(L(8), [66, 12, 3], 20, 64, 12)] },
  { cena: 10, ks: [k(L(8), [-5, 7.5, 0], 22, 16, 8), k(T.area - 0.4, [-4, 7.5, 0], 19, 22, 8)] },
  { cena: 11, ks: [k(T.area - 0.3, [66, 12, 3.5], 20, 64, 10), k(L(9), [66, 12, 3.5], 17, 74, 8)] },
  { cena: 12, ks: [k(L(9), [66, 13, 0], 24, 44, 12), k(T.pastilhas, [66, 13.5, 0], 20, 58, 10), k(T.disco9, [66, 12.5, 0], 24, 70, 8), k(L(10), [66, 12, 0], 30, 80, 8)] },
  { cena: 13, ks: [k(L(10), [66, 12, 0], 34, 88, 10), k(T.atrito, [66, 12.5, 0], 30, 80, 12), k(T.desacelera, DISCO, 34, 60, 14), k(L(11), DISCO, 36, 48, 14)] },
  { cena: 14, ks: [k(L(11), DISCO, 36, 22, 12), k(T.calor, DISCO, 33, 16, 10), k(T.centenas, DISCO, 31, 8, 8), k(L(12), DISCO, 30, 2, 6)] },
  { cena: 15, ks: [k(L(12), DISCO, 32, -26, 14), k(T.ventilados, DISCO, 30, -30, 16), k(T.canais, DISCO, 26, -18, 24), k(L(13), DISCO, 26, 12, 22)] },
  { cena: 16, ks: [k(L(13), [66, 13, 3.5], 22, 58, 12), k(T.soltou, [66, 13, 3.5], 20, 66, 12), k(T.vedacao, [66, 12, 3.8], 15, 74, 8), k(L(14), [66, 12, 3.8], 15, 78, 8)] },
  { cena: 17, ks: [k(L(14), [66, 13.5, 0], 22, 80, 4), k(T.gasta, [66, 13.5, 0], 17, 86, 2), k(L(15), [66, 13.5, 0], 17, 92, 2)] },
  { cena: 18, ks: [k(L(15), [-4, 8, 0], 24, 18, 22), k(T.agua, [-3, 9, 0], 20, 10, 24), k(L(16), [-3, 9, 0], 20, -2, 22)] },
  { cena: 19, ks: [k(L(16), [20, 4, 3], 36, 20, 14), k(T.bolha, [30, 2.5, 5], 22, 26, 10), k(T.mole, [-30, 8, 0], 44, 36, 8), k(L(17), [-30, 8, 0], 42, 40, 8)] },
  { cena: 20, ks: [k(L(17), PEDAL, 40, 40, 8), k(T.magica, PEDAL, 46, 34, 8), k(DURACAO, PEDAL, 52, 30, 8)] },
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
const eixoZ = (r: number, m: THREE.Material, x: number, y: number, segs = 40) => {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1, segs), m));
  g.rotation.x = Math.PI / 2;
  g.position.set(x, y, 0);
  const set = (z0: number, z1: number) => {
    g.position.z = (z0 + z1) / 2;
    g.scale.set(1, Math.max(0.001, Math.abs(z1 - z0)), 1);
  };
  return { g, set };
};
const OLEO = "#ffb347";
const mOleo = (op = 0.5) => new THREE.MeshStandardMaterial({ color: OLEO, emissive: new THREE.Color("#ff8a1f"), emissiveIntensity: 0.15, roughness: 0.15, transparent: true, opacity: op, depthWrite: false });
const brilhar = (m: THREE.MeshStandardMaterial, s: number) => {
  if (s <= 0) return;
  m.emissive.copy(MARCA).lerp(CIANO, 0.4).multiplyScalar(0.6 * s);
  m.emissiveIntensity = 1;
};

// ---------- Mundo ----------
const construir = (gl: THREE.WebGLRenderer) => {
  const pm = new THREE.PMREMGenerator(gl);
  const ambiente = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  const raiz = new THREE.Group();
  const g = new THREE.Group();
  raiz.add(g);
  const cascas: THREE.MeshStandardMaterial[] = []; // vão ficando transparentes no raio-X
  const casc = (m: THREE.MeshStandardMaterial) => {
    mT(m);
    cascas.push(m);
    return m;
  };

  // piso de estúdio
  const chao = piso(g, -2.2, 130, "#141829");
  chao.position.x = 18;

  // ---- Pedal e pé ----
  const pedalG = new THREE.Group();
  pedalG.position.copy(PIV);
  g.add(pedalG);
  const mPedal = mat.aco({ color: "#8d949f", roughness: 0.35 });
  pedalG.add(caixa(1.6, BRACO, 1.2, mPedal, 0, -BRACO / 2, 0));
  pedalG.add(caixa(5.2, 0.8, 3.8, mat.borracha("#25272d"), 1.0, -BRACO, 0));
  for (let i = 0; i < 5; i++) pedalG.add(caixa(4.6, 0.12, 0.2, mat.borracha("#3a3d45"), 1.0, -BRACO + 0.45, -1.4 + i * 0.7));
  const mSapato = new THREE.MeshStandardMaterial({ color: "#22252d", roughness: 0.55, metalness: 0.05 });
  pedalG.add(caixa(8.4, 1.0, 3.5, mat.borracha("#101114"), -2.4, -BRACO + 1.0, 0));
  pedalG.add(caixa(7.2, 2.7, 3.3, mSapato, -2.9, -BRACO + 2.7, 0));
  const perna = cil(1.6, 18, new THREE.MeshStandardMaterial({ color: "#2f3b5c", roughness: 0.8 }), "y", -8.4, -BRACO + 11.6, 0);
  perna.rotation.z = 0.32;
  pedalG.add(perna);
  g.add(caixa(1.2, 5, 3.2, mat.aco({ color: "#6e7580" }), PIV.x, PIV.y + 1.6, 0)); // suporte
  g.add(cil(0.7, 3.8, mat.aco({ color: "#cfd4db" }), "z", PIV.x, PIV.y, 0));
  const haste = eixoX(0.42, mat.aco({ color: "#e3e6eb", roughness: 0.2 }), YE);
  g.add(haste.g);

  // ---- Servofreio ----
  const mServoA = casc(new THREE.MeshStandardMaterial({ color: "#3a4150", metalness: 0.7, roughness: 0.4 }));
  const mServoB = casc(new THREE.MeshStandardMaterial({ color: "#59606e", metalness: 0.7, roughness: 0.38 }));
  const mFlange = casc(new THREE.MeshStandardMaterial({ color: "#2a2f3a", metalness: 0.8, roughness: 0.4 }));
  g.add(cil(6.5, 6.4, mServoA, "x", -18.9, YE, 0, 64));
  g.add(cil(6.5, 6.6, mServoB, "x", -12.3, YE, 0, 64));
  g.add(cil(7.0, 0.7, mFlange, "x", -15.5, YE, 0, 64));
  const mMembrana = new THREE.MeshStandardMaterial({ color: "#c64a2a", roughness: 0.7, side: THREE.DoubleSide });
  const membrana = cil(5.9, 0.35, mMembrana, "x", -15.5, YE, 0, 64);
  const placaMem = cil(4.2, 0.5, mat.aco({ color: "#aeb4bd" }), "x", -15.5, YE, 0, 48);
  g.add(membrana, placaMem);
  const entrada = eixoX(0.5, mat.aco({ color: "#e3e6eb", roughness: 0.2 }), YE);
  g.add(entrada.g);
  const saida = eixoX(0.6, mat.aco({ color: "#e3e6eb", roughness: 0.2 }), YE);
  g.add(saida.g);
  // mangueira de vácuo: sai do alto do servo e vai para o motor
  const vacCv = curvaDe([[-14, YE + 6.4, 0], [-14, YE + 9.5, -1], [-17, YE + 11.5, -4], [-23, YE + 11, -6]], 0.5);
  g.add(tubo(vacCv, 0.5, mat.borracha("#17191e"), 80));
  const vacuo = pontos(120, 0.34, texPonto(), true);
  g.add(vacuo.obj);

  // ---- Cilindro mestre ----
  const mMestre = casc(new THREE.MeshStandardMaterial({ color: "#aeb4bd", metalness: 0.85, roughness: 0.3 }));
  g.add(cil(1.9, 12, mMestre, "x", -3, YE, 0, 48));
  g.add(cil(0.5, 1.6, mMestre, "x", 3.8, YE, 0, 24));
  g.add(cil(2.3, 0.5, mMestre, "x", -9, YE, 0, 48));
  const mVidroRes = new THREE.MeshPhysicalMaterial({ color: "#d9c9a0", roughness: 0.1, transparent: true, opacity: 0.3, depthWrite: false });
  g.add(caixa(5, 3.8, 3.8, mVidroRes, -3, YE + 3.9, 0));
  const nivel = caixa(4.6, 2.6, 3.4, mOleo(0.62), -3, YE + 3.3, 0);
  const mNivel = nivel.material as THREE.MeshStandardMaterial;
  g.add(nivel);
  g.add(caixa(5.4, 0.7, 4.2, mat.plastico("#16181d", 0.5), -3, YE + 6.15, 0));
  g.add(cil(0.45, 1.2, mMestre, "y", -5, YE + 1.3, 0, 16), cil(0.45, 1.2, mMestre, "y", -1.3, YE + 1.3, 0, 16));
  const mFluidoM = mOleo(0.5);
  const fluidoM = eixoX(1.62, mFluidoM, YE, 0, 36);
  g.add(fluidoM.g);
  const pistaoM = eixoX(RP, mat.aco({ color: "#eef0f3", roughness: 0.18 }), YE, 0, 36);
  g.add(pistaoM.g);
  const tuboOut = new THREE.MeshStandardMaterial({ color: "#c9ced6", metalness: 1, roughness: 0.25, transparent: true, opacity: 0.4, depthWrite: false });
  const mFluidoTubo = mOleo(0.9);
  g.add(tubo(tuboCv, 0.55, tuboOut, 220), tubo(tuboCv, 0.34, mFluidoTubo, 220));
  const ponteCv = curvaDe([[61.4, 14.5, 5.6], [62.2, 16.8, 4.5], [62.2, 16.8, -4.5], [61.4, 14.5, -5.6]], 0.5);
  g.add(tubo(ponteCv, 0.55, tuboOut, 80), tubo(ponteCv, 0.34, mFluidoTubo, 80));
  const fluxo = pontos(260, 0.42, texPonto(), true);
  g.add(fluxo.obj);
  // bolhas de ar no trecho final do tubo
  const mBolha = new THREE.MeshStandardMaterial({ color: "#eaf6ff", roughness: 0.05, metalness: 0, transparent: true, opacity: 0.85, emissive: new THREE.Color("#7fb6ff"), emissiveIntensity: 0.9, depthTest: false });
  const bolhas = [0.4, 0.47, 0.54, 0.61].map((u, i) => {
    const b = new THREE.Mesh(new THREE.SphereGeometry(1.05 + 0.06 * i, 20, 14), mBolha);
    b.renderOrder = 9;
    tuboCv.getPointAt(u, b.position);
    g.add(b);
    return b;
  });
  const gotas = pontos(70, 0.45, texPonto(), true);
  g.add(gotas.obj);

  // ---- Disco ventilado ----
  const discoG = new THREE.Group();
  discoG.position.copy(CD);
  g.add(discoG);
  const mPlaca = new THREE.MeshStandardMaterial({ color: "#8e949e", metalness: 0.85, roughness: 0.38, emissive: new THREE.Color("#ff4a12"), emissiveIntensity: 0, transparent: true });
  const mVane = new THREE.MeshStandardMaterial({ color: "#7d838d", metalness: 0.85, roughness: 0.4, emissive: new THREE.Color("#ff4a12"), emissiveIntensity: 0 });
  discoG.add(cil(RD, 0.6, mPlaca, "z", 0, 0, 1.2, 96), cil(RD, 0.6, mPlaca, "z", 0, 0, -1.2, 96));
  cada(36, (i) => {
    const a = (i / 36) * Math.PI * 2;
    const v = new THREE.Group();
    v.rotation.z = a;
    v.add(caixa(4.4, 0.34, 1.8, mVane, 6.8, 0, 0));
    discoG.add(v);
  });
  [5.4, 6.6, 7.8].forEach((r) => {
    [1.52, -1.52].forEach((z) => {
      const rg = new THREE.Mesh(new THREE.TorusGeometry(r, 0.04, 8, 96), mat.aco({ color: "#5d636d", roughness: 0.5 }));
      rg.position.z = z;
      discoG.add(rg);
    });
  });
  discoG.add(cil(3.2, 3.6, mat.aco({ color: "#4b515b", roughness: 0.45 }), "z", 0, 0, 0, 48), cil(1.1, 4.6, mat.aco({ color: "#b8bec7" }), "z", 0, 0, 0, 24));
  cada(5, (i) => {
    const a = (i / 5) * Math.PI * 2;
    discoG.add(cil(0.4, 3.9, mat.aco({ color: "#d8dce2", roughness: 0.2 }), "z", Math.cos(a) * 2.1, Math.sin(a) * 2.1, 0, 6));
  });
  const arCanais = pontos(260, 0.3, texPonto(), true);
  g.add(arCanais.obj);
  const brasas = pontos(120, 0.4, texPonto(), true);
  g.add(brasas.obj);

  // ---- Pinça, pistões e pastilhas (dos dois lados do disco) ----
  const mPad = new THREE.MeshStandardMaterial({ color: "#5a483a", roughness: 0.9, emissive: new THREE.Color("#ff4a12"), emissiveIntensity: 0 });
  const mCostas = mat.aco({ color: "#7e8590", roughness: 0.4 });
  const mPistaoP = mat.aco({ color: "#eef0f3", roughness: 0.18 });
  const mCorpoP = casc(new THREE.MeshStandardMaterial({ color: "#c43b3b", metalness: 0.3, roughness: 0.3 }));
  const mPonte = casc(new THREE.MeshStandardMaterial({ color: "#c43b3b", metalness: 0.3, roughness: 0.3 }));
  const mOleoP = mOleo(0.55);
  const mVedacao = new THREE.MeshStandardMaterial({ color: "#d4442e", roughness: 0.6, emissive: new THREE.Color("#ff3b1f"), emissiveIntensity: 0 });
  const lados = [1, -1].map((s) => {
    const pad = new THREE.Group();
    const atrito = caixa(6, 4.4, 0.9, mPad, 0, 0, 0);
    pad.add(atrito, caixa(6.2, 4.6, 0.22, mCostas, 0, 0, s * 0.56));
    pad.position.set(CD.x, 13.7, 0);
    g.add(pad);
    const pistao = eixoZ(RPINCA, mPistaoP, CD.x, 13.7, 48);
    const oleoP = eixoZ(RPINCA + 0.12, mOleoP, CD.x, 13.7, 48);
    g.add(pistao.g, oleoP.g);
    const vedacao = new THREE.Mesh(new THREE.TorusGeometry(RPINCA + 0.02, 0.2, 10, 48), mVedacao);
    vedacao.position.set(CD.x, 13.7, s * 2.4);
    g.add(vedacao);
    g.add(caixa(8.4, 8.6, 4.2, mCorpoP, CD.x, 13.3, s * 4.4));
    return { s, pad, atrito, pistao, oleoP, vedacao };
  });
  g.add(caixa(8.4, 1.5, 13, mPonte, CD.x, 16.95, 0));
  g.add(caixa(1.4, 1.2, 1.2, mat.aco({ color: "#d8dce2" }), 61.5, 15.0, 5.7), caixa(1.4, 1.2, 1.2, mat.aco({ color: "#d8dce2" }), 61.5, 15.0, -5.7));
  g.add(cil(0.4, 1.2, mat.aco({ color: "#d8dce2" }), "y", 68.2, 18.3, 5.0, 12));

  luzes(g, V(20, 7, 0), 24, V(-20, 12, 14), [10, 20, 14]);
  let sol: THREE.DirectionalLight | null = null;
  g.traverse((o) => {
    const l = o as THREE.DirectionalLight;
    if (l.isDirectionalLight && l.castShadow) sol = l;
  });
  const cupula = new THREE.Mesh(new THREE.SphereGeometry(700, 48, 24), new THREE.MeshBasicMaterial({ map: fundoEstudio(), side: THREE.BackSide, fog: false, toneMapped: false }));
  raiz.add(cupula);
  return { raiz, g, ambiente, cascas, sol: sol as THREE.DirectionalLight | null, pedalG, haste, membrana, placaMem, entrada, saida, vacuo, vacCv, fluidoM, pistaoM, mFluidoTubo, mFluidoM, mNivel, fluxo, bolhas, gotas, discoG, mPlaca, mVane, arCanais, brasas, lados, mPad, mVedacao, mPedal, mOleoP };
};
type Mundo = ReturnType<typeof construir>;

const tmp = V(0, 0, 0);
const atualizar = (w: Mundo, t: number, foco: THREE.Vector3) => {
  const curso = pedalCurso(t);
  const pr = pres(t);
  const phi = curso * 0.2;
  w.pedalG.rotation.z = phi;
  const sA = ATTACH * Math.sin(phi);
  // haste do pedal entra no servofreio
  w.haste.set(PIV.x + sA, -22.3 + sA);
  // servo: diafragma anda junto (a ajuda do vácuo soma o empurrão)
  const sServo = sA * 1.25;
  const xMem = -15.5 + sServo * 0.6;
  w.membrana.position.x = xMem;
  w.placaMem.position.x = xMem;
  w.entrada.set(-23.5 + sA, xMem);
  const sM = sA * 1.3;
  const XP = -6 + sM; // frente do pistão do mestre
  w.saida.set(xMem, XP - 3);
  w.pistaoM.set(XP - 3, XP);
  w.fluidoM.set(XP, 3.2);
  // óleo no reservatório turva com a água
  const ag = agua(t);
  w.mNivel.color.set(OLEO).lerp(new THREE.Color("#b9c4c8"), ag * 0.7);
  w.mNivel.emissive.set("#ff8a1f").lerp(new THREE.Color("#7a8a90"), ag);
  w.mNivel.emissiveIntensity = 0.15 + 0.4 * pr;
  // fluido brilha com a pressão
  const brilho = 0.15 + 1.1 * pr;
  w.mFluidoTubo.emissiveIntensity = brilho;
  w.mFluidoM.emissiveIntensity = brilho;
  w.mOleoP.emissiveIntensity = brilho;
  // raio-X das cascas (ordem: servoA, servoB, flange, mestre, corpo da pinça, ponte)
  const xrS = janela(t, L(2) - 0.1, L(2) + 0.5, L(3) - 0.4, L(3));
  const xrM = janela(t, L(3) - 0.1, L(3) + 0.4, L(6) - 0.3, L(6));
  const xrP = xrCasca(t);
  w.cascas[0].opacity = w.cascas[1].opacity = w.cascas[2].opacity = 1 - 0.85 * xrS;
  w.cascas[3].opacity = 1 - 0.88 * xrM;
  w.cascas[4].opacity = w.cascas[5].opacity = 1 - 0.8 * xrP;
  w.cascas.forEach((m) => (m.depthWrite = m.opacity > 0.95));
  // vácuo fluindo pela mangueira
  const vSucc = janela(t, T.vacuo - 0.2, T.vacuo + 0.4, L(3) - 0.2, L(3));
  cada(w.vacuo.n, (i) => {
    const u = frac(i / w.vacuo.n + t * 0.35);
    w.vacCv.getPointAt(u, tmp);
    w.vacuo.p.setXYZ(i, tmp.x + (rnd(i, 1) - 0.5) * 0.3, tmp.y + (rnd(i, 2) - 0.5) * 0.3, tmp.z + (rnd(i, 3) - 0.5) * 0.3);
    const bb = vSucc * 0.8;
    w.vacuo.c.setXYZ(i, 0.35 * bb, 0.8 * bb, bb);
  });
  w.vacuo.p.needsUpdate = w.vacuo.c.needsUpdate = true;
  // pressão correndo pelo tubo: ondas que partem do mestre e vão até a pinça
  const emFluxo = Math.max(janela(t, L(5) - 0.2, L(5) + 0.5, L(8) - 0.2, L(8)), pr * 0.6);
  cada(w.fluxo.n, (i) => {
    const u = frac(i / w.fluxo.n + t * 0.07 * (0.5 + pr));
    tuboCv.getPointAt(u, tmp);
    w.fluxo.p.setXYZ(i, tmp.x + (rnd(i, 1) - 0.5) * 0.3, tmp.y + (rnd(i, 2) - 0.5) * 0.3, tmp.z + (rnd(i, 3) - 0.5) * 0.3);
    const onda = 0.45 + 0.55 * Math.pow(0.5 + 0.5 * Math.sin((u * 14 - t * 2.4) * Math.PI), 2);
    const bb = emFluxo * onda * (1 - 0.5 * bolhaF(t));
    w.fluxo.c.setXYZ(i, 1.0 * bb, 0.62 * bb, 0.18 * bb);
  });
  w.fluxo.p.needsUpdate = w.fluxo.c.needsUpdate = true;
  // bolhas: aparecem e se comprimem com o pedal
  w.bolhas.forEach((b, i) => {
    const s = bolhaF(t) * (1 - 0.5 * apertoPe(t)) * (1 + 0.1 * Math.sin(t * 3 + i));
    b.visible = s > 0.02;
    b.scale.set(Math.max(0.01, s), Math.max(0.01, s) * (1 - 0.15 * apertoPe(t)), Math.max(0.01, s));
  });
  // gotas de água entrando no reservatório
  const gotasOn = janela(t, T.agua - 0.1, T.agua + 0.5, L(16) - 0.8, L(16) - 0.2);
  cada(w.gotas.n, (i) => {
    const u = frac(t * 0.5 + rnd(i, 4));
    const x = -3 + (rnd(i, 5) - 0.5) * 3.6;
    const y = YE + 12 - u * 6.6;
    w.gotas.p.setXYZ(i, x + Math.sin(t * 2 + i) * 0.3, y, (rnd(i, 6) - 0.5) * 2.4);
    const bb = gotasOn * (u < 0.92 ? 0.9 : 0);
    w.gotas.c.setXYZ(i, 0.35 * bb, 0.8 * bb, bb);
  });
  w.gotas.p.needsUpdate = w.gotas.c.needsUpdate = true;
  // disco
  w.discoG.rotation.z = -ang(t);
  const h = calor(t);
  w.mPlaca.emissiveIntensity = 1.6 * h;
  w.mVane.emissiveIntensity = 1.6 * h;
  const xd = xrDisco(t);
  w.mPlaca.opacity = 1 - 0.85 * xd;
  w.mPlaca.depthWrite = xd < 0.05;
  // pastilhas e pistões
  const des = desgaste(t);
  const th = 0.9 - 0.45 * des;
  const face = 1.5 + GAP * (1 - pr);
  w.mPad.emissiveIntensity = 1.4 * h * pr;
  w.mVedacao.emissiveIntensity = 2.2 * janela(t, T.vedacao, T.vedacao + 0.3, T.vedacao + 2.0, T.vedacao + 2.4);
  w.lados.forEach((ld) => {
    ld.pad.position.z = ld.s * (face + th / 2);
    ld.atrito.scale.z = th / 0.9;
    ld.pistao.set(ld.s * (face + th), ld.s * (face + th + 2.6));
    ld.oleoP.set(ld.s * (face + th + 2.6), ld.s * 6.3);
  });
  // ar nos canais do disco (sai pela borda)
  cada(w.arCanais.n, (i) => {
    const u = frac(t * 0.9 + rnd(i, 7));
    const r = 4.6 + 4.6 * u;
    const a = (i / w.arCanais.n) * Math.PI * 2 - ang(t) + rnd(i, 9) * 0.05;
    w.arCanais.p.setXYZ(i, CD.x + Math.cos(a) * r, CD.y + Math.sin(a) * r, (rnd(i, 8) - 0.5) * 1.3);
    const bb = xd * (u < 0.9 ? 1 : 0) * (0.5 + 0.5 * (1 - u));
    w.arCanais.c.setXYZ(i, 0.3 * bb, 0.8 * bb, bb);
  });
  w.arCanais.p.needsUpdate = w.arCanais.c.needsUpdate = true;
  // brasas subindo do disco quente
  cada(w.brasas.n, (i) => {
    const u = frac(t * 0.5 + rnd(i, 11));
    const a = rnd(i, 12) * Math.PI * 2;
    w.brasas.p.setXYZ(i, CD.x + Math.cos(a) * 9.1 + (rnd(i, 13) - 0.5) * 0.8, CD.y + Math.sin(a) * 9.1 + u * 4.5, (rnd(i, 14) - 0.5) * 3);
    const bb = Math.max(0, h - 0.15) * (1 - u) * 1.2;
    w.brasas.c.setXYZ(i, bb, 0.42 * bb, 0.08 * bb);
  });
  w.brasas.p.needsUpdate = w.brasas.c.needsUpdate = true;
  // realce do pedal na frase da alavanca
  w.mPedal.emissive.setRGB(0, 0, 0);
  brilhar(w.mPedal, janela(t, T.alavanca, T.alavanca + 0.3, T.alavanca + 2.2, T.alavanca + 2.6));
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

const tuboPt = (u: number) => tuboCv.getPointAt(u).toArray() as [number, number, number];
const ETIQUETAS: Et[] = [
  [T.pedal0 + 0.1, T.pedal0 + 1.9, "pedal", () => [PIV.x + 1, 1.6, 1.8]],
  [T.oleo0 + 0.1, T.oleo0 + 1.7, "óleo", () => [CD.x, 13.7, 5.6]],
  [T.alavanca + 0.05, T.alavanca + 2.0, "alavanca", () => [PIV.x + 0.5, 12, 0.7]],
  [T.servo + 0.05, T.servo + 2.0, "servofreio", () => [-15.5, YE + 7.2, 0]],
  [T.mestre + 0.05, T.mestre + 2.3, "cilindro mestre", () => [-1, YE + 2.2, 0]],
  [T.fluido4 + 0.05, T.fluido4 + 2.2, "fluido de freio", () => [-3, YE + 4.2, 0]],
  [T.tubos + 0.05, T.tubos + 2.0, "tubos de aço", () => tuboPt(0.45)],
  [T.pinca + 0.05, T.pinca + 1.8, "pinça", () => [CD.x + 1, 17.8, 4.4]],
  [T.largos + 0.05, T.largos + 1.7, "pistão largo", () => [CD.x, 13.7, 4.3]],
  [T.pastilhas + 0.05, T.pastilhas + 1.5, "pastilhas", () => [CD.x, 15.4, 2.2]],
  [T.disco9 + 0.5, T.disco9 + 2.2, "disco", () => [CD.x - 6.3, CD.y + 6.3, 1.5]],
  [T.canais + 0.05, T.canais + 2.1, "canais", () => [CD.x - 6.5, CD.y - 1.5, 1.5]],
  [T.vedacao + 0.05, T.vedacao + 2.0, "vedação", () => [CD.x - 2.2, 13.7, 2.5]],
  [T.gasta + 0.05, T.gasta + 2.2, "pastilha gasta", () => [CD.x + 3, 15.5, 1.9]],
  [T.agua + 0.05, T.agua + 2.2, "água do ar", () => [-3, YE + 8.5, 0]],
  [T.bolha + 0.1, T.bolha + 1.4, "bolhas", () => tuboPt(0.5)],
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
      <Capa t={t} ate={5.4} a="DO PEDAL À PINÇA" b="o óleo" />
      <Etiqueta t={t} lista={ETIQUETAS} cam={e} />
      <Numero t={t} de={T.area - 0.1} ate={L(9) - 0.3} valor="3×" unidade="área maior = força maior" />
      <Numero t={t} de={T.centenas - 0.1} ate={L(12) - 0.2} valor="300 °C+" unidade="numa freada forte" />
      <Assinatura t={t} de={DURACAO - 1.5} a="O FREIO" />
      <LegendaCurta t={t} blocos={blocos} />
      <Escuro t={t} cortes={cortesDe(CENAS)} fim={DURACAO + 1} />
      <Audios volume={0.3} />
    </AbsoluteFill>
  );
};
export const RemotionRoot: React.FC = () => <Composition id="Video" component={Video} durationInFrames={Math.round(DURACAO * 30)} fps={30} width={1080} height={1920} />;
