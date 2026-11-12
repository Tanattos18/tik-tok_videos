import { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, Composition, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useFrame, useThree } from "@react-three/fiber";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { fazerCamera, cortesDe, type Cena, type K } from "../../../base/camera";
import { janela, liso, pchip, quando } from "../../../base/mat";
import { cada, pontos, texPonto } from "../../../base/tres";
import { aplicarVisual3d, compositor3d, focar } from "../../../base/visual3d";
import { Audios, Escuro } from "../../../base/ui";
import { Assinatura, Capa, Etiqueta, Numero, LegendaCurta, blocosCurtos, fundoEstudio, type Et, type Palavra } from "../../../base/tela";
import { criarCarro } from "../../../base/biblioteca/carro";
import transcript from "../public/transcript.json";

// Freio ABS por dentro. Três mundos: A = carro na estrada molhada (origem), B = anel dentado + sensor + central
// (ampliados), C = unidade hidráulica em raio-X com pedal, cilindro-mestre e pinça. 1 unidade ≈ 10 cm no mundo A.
// Todo movimento deriva do tempo: distância do carro, ângulo de cada roda, ângulo do anel e estado das válvulas,
// integrados uma vez em tabelas (passo de 1/120 s).
const DURACAO = 90;
const palavras = transcript as Palavra[];
const blocos = blocosCurtos(palavras);
const LINHAS = [0.2, 6.53, 10.34, 14.6, 19.02, 23.56, 28.59, 33.43, 37.31, 41.75, 46.15, 50.54, 54.96, 59.6, 64.21, 69.87, 73.93, 78.0, 82.43, 85.97];
const L = (i: number) => LINHAS[i];
const P = (w: string, linha: number) => quando(palavras, w, L(linha) - 0.05);
const T = {
  pedal0: P("pedal", 0),
  quinze0: P("quinze", 0),
  travar1: P("travar", 1),
  para: P("para", 2),
  escorrega: P("escorrega", 2),
  volante: P("volante", 3),
  reto: P("reto", 3),
  anel: P("anel", 4),
  sensor: P("sensor", 5),
  dente: P("dente", 5),
  pulso: P("pulso", 5),
  central: P("central", 6),
  velocidade: P("velocidade", 6),
  rapido: P("rápido", 7),
  travar7: P("travar", 7),
  unidade: P("unidade", 8),
  bloco: P("bloco", 8),
  valvulas: P("válvulas", 8),
  entrar: P("entrar", 9),
  sair: P("sair", 9),
  fecha: P("fecha", 10),
  parada: P("parada", 10),
  abre: P("abre", 11),
  alivia: P("alivia", 11),
  bombinha: P("bombinha", 12),
  pedal12: P("pedal", 12),
  girar: P("girar", 13),
  aperta: P("aperta", 13),
  recomeca: P("recomeça", 13),
  segura: P("segura", 14),
  varias: P("várias", 14),
  cada: P("cada", 14),
  limite: P("limite", 15),
  terra: P("terra", 16),
  longa: P("longa", 16),
  desviar: P("desviar", 17),
  firme: P("firme", 18),
  quinze19: P("quinze", 19),
};

const cl = (x: number) => Math.min(1, Math.max(0, x));
const frac = (x: number) => x - Math.floor(x);
const rnd = (i: number, s = 1) => frac(Math.sin(i * 12.9898 + s * 78.233) * 43758.5453);
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

// ---------- Ciclo do ABS: segura, alivia, aperta ----------
// u em [0,1): 0–0.2 aperta (pressão sobe), 0.2–0.4 segura, 0.4–0.6 alivia, 0.6–1 volta a apertar devagar
const cicloP = (u: number) => {
  if (u < 0.2) return 0.55 + 0.45 * liso(u, 0, 0.2);
  if (u < 0.4) return 1;
  if (u < 0.6) return 1 - 0.7 * liso(u, 0.4, 0.6);
  return 0.3 + 0.25 * liso(u, 0.6, 1);
};
// escorregamento da roda acompanha a pressão com atraso
const cicloS = (u: number) => 0.06 + 0.5 * cicloP(frac(u - 0.12)) ** 3;

// ---------- Mundo A: carro ----------
const R = 3.1;
const FASE = [0, 0.37, 0.61, 0.83];
type Modo = { abs: number; f: number; trava: number };
const modo = (t: number): Modo => {
  if (t < L(1)) return { abs: 1, f: 3, trava: 0 };
  if (t < T.travar1) return { abs: 0, f: 0, trava: 0 };
  if (t < L(4)) return { abs: 0, f: 0, trava: liso(t, T.travar1, T.travar1 + 0.35) };
  if (t < L(16)) return { abs: 1, f: 3.5, trava: 0 };
  if (t < L(17)) return { abs: 1, f: 2.5, trava: 0 };
  return { abs: 1, f: 3, trava: 0 };
};
const pressaoRoda = (t: number, i: number) => {
  const m = modo(t);
  if (m.abs) return cicloP(frac(t * m.f + FASE[i]));
  return m.trava;
};
const slipRoda = (t: number, i: number) => {
  const m = modo(t);
  if (m.abs) return cicloS(frac(t * m.f + FASE[i]));
  return m.trava;
};
const velA = pchip([0, L(1) - 0.01, L(1), T.travar1, L(4), L(14), L(16), L(17), L(18), L(19), DURACAO], [26, 20, 34, 32, 14, 22, 18, 26, 20, 24, 20]);

// Desvio no fim: o carro vai para a esquerda e volta, freando com ABS
const D0 = L(17) + 0.2;
const latX = (t: number) => -9 * (liso(t, D0, D0 + 1.6) - liso(t, D0 + 1.9, D0 + 3.6));
const latV = (t: number) => (latX(t + 0.01) - latX(t - 0.01)) / 0.02;
const yaw = (t: number) => Math.atan2(-latV(t), Math.max(5, velA(t)));
const esterco = (t: number) => {
  const reto = 0.42 * janela(t, T.volante - 0.2, T.volante + 0.4, L(4) - 0.3, L(4));
  return reto + 1.6 * yaw(t + 0.25);
};

// ---------- Mundo B: anel dentado ----------
const CB = V(-220, 0, 0);
const DENTES = 44;
const wB = pchip([L(4), T.rapido - 0.2, T.rapido + 0.7, L(8)], [1.5, 1.5, 0.12, 0.08]);

// ---------- Mundo C: unidade hidráulica ----------
const CC = V(220, 0, 0);
// estados das válvulas (1 = aberta) e pressão na roda
const KE: [number, number][] = [[0, 1], [T.fecha + 0.1, 1], [T.fecha + 0.45, 0], [T.aperta - 0.1, 0], [T.aperta + 0.3, 1], [DURACAO, 1]];
const KS: [number, number][] = [[0, 0], [T.abre + 0.1, 0], [T.abre + 0.45, 1], [T.girar - 0.4, 1], [T.girar, 0], [DURACAO, 0]];
const KB: [number, number][] = [[0, 0], [T.bombinha - 0.2, 0], [T.bombinha + 0.3, 1], [L(14), 1], [DURACAO, 1]];
const KP: [number, number][] = [[0, 0.35], [L(8), 0.35], [T.valvulas + 0.6, 1], [T.abre + 0.2, 1], [T.alivia + 0.3, 0.3], [T.aperta, 0.3], [T.recomeca, 0.97], [T.recomeca + 0.5, 1]];
const lin = (k: [number, number][]) => (t: number) => {
  if (t <= k[0][0]) return k[0][1];
  for (let i = 0; i < k.length - 1; i++) if (t < k[i + 1][0]) return k[i][1] + (k[i + 1][1] - k[i][1]) * liso(t, k[i][0], k[i + 1][0]);
  return k[k.length - 1][1];
};
const entradaC = lin(KE);
const saidaC0 = lin(KS);
const bombaC = lin(KB);
const pW0 = lin(KP);
const FIM_EXPL = T.recomeca + 0.8;
const pressaoC = (t: number) => (t < FIM_EXPL ? pW0(t) : t < L(18) ? 1 : cicloP(frac((t - FIM_EXPL) * 1.4 + 0.25)));
const saidaC = (t: number) => (t < FIM_EXPL ? saidaC0(t) : t < L(18) ? 0 : janela(frac((t - FIM_EXPL) * 1.4 + 0.25), 0.38, 0.42, 0.58, 0.62));
const entradaCt = (t: number) => (t < FIM_EXPL ? entradaC(t) : t < L(18) ? 1 : 1 - janela(frac((t - FIM_EXPL) * 1.4 + 0.25), 0.18, 0.22, 0.58, 0.62));
const pedalVibra = (t: number) => (t < L(18) ? bombaC(t) * (t < FIM_EXPL + 0.5 ? 1 : 0) : 1);

// ---------- Tabelas integradas ----------
const DT = 1 / 120;
const NT = Math.ceil(DURACAO / DT) + 2;
const tab = (() => {
  const d = new Float32Array(NT);
  const phi = [0, 1, 2, 3].map(() => new Float32Array(NT));
  const aB = new Float32Array(NT);
  const aC = new Float32Array(NT);
  const fM = new Float32Array(NT);
  const fO = new Float32Array(NT);
  const fP = new Float32Array(NT);
  const pump = new Float32Array(NT);
  for (let i = 1; i < NT; i++) {
    const t = i * DT;
    const v = velA(t);
    d[i] = d[i - 1] + v * DT;
    for (let w = 0; w < 4; w++) phi[w][i] = phi[w][i - 1] + ((1 - slipRoda(t, w)) * v * DT) / R;
    aB[i] = aB[i - 1] + wB(t) * DT;
    const p = pressaoC(t);
    const dp = (p - pressaoC(t - DT)) / DT;
    aC[i] = aC[i - 1] + 2.2 * (1 - 0.95 * liso(p, 0.55, 1)) * DT;
    fM[i] = fM[i - 1] + (entradaCt(t) * Math.max(0, dp) * 0.9 + 0.02 * entradaCt(t)) * DT;
    fO[i] = fO[i - 1] + saidaC(t) * (Math.max(0, -dp) * 0.9 + 0.15) * DT;
    fP[i] = fP[i - 1] + bombaC(t) * 0.35 * DT;
    pump[i] = pump[i - 1] + bombaC(t) * 9 * DT;
  }
  return { d, phi, aB, aC, fM, fO, fP, pump };
})();
const amostra = (a: Float32Array, t: number) => {
  const x = Math.max(0, Math.min(NT - 1.001, t / DT));
  const i = Math.floor(x);
  return a[i] + (a[i + 1] - a[i]) * (x - i);
};

// ---------- Câmera ----------
const k = (t: number, a: [number, number, number], d: number, az: number, el: number, fov = 38): K => {
  const A = (az * Math.PI) / 180;
  const E = (el * Math.PI) / 180;
  return [t, a[0] + d * Math.cos(E) * Math.sin(A), a[1] + d * Math.sin(E), a[2] + d * Math.cos(E) * Math.cos(A), a[0], a[1], a[2], fov];
};
const b = (x: number, y: number, z: number): [number, number, number] => [CB.x + x, CB.y + y, CB.z + z];
const c = (x: number, y: number, z: number): [number, number, number] => [CC.x + x, CC.y + y, CC.z + z];
const SENSOR_B: [number, number, number] = [-1.5, 3.4, 0];
const ECU_B: [number, number, number] = [-6, 9.5, -5];
const CENAS: Cena[] = [
  { cena: 1, ks: [k(0, [-7.4, 5.8, -13], 21, -124, 6), k(L(1), [-7.4, 5.0, -13], 17, -106, 7)] },
  {
    cena: 2,
    ks: [
      k(L(1), [-2, 5, -6], 110, -146, 22),
      k(T.travar1, [-2, 5, -8], 95, -138, 18),
      k(L(2), [-6, 3.5, -14], 30, -120, 9),
      k(T.escorrega + 1, [-6, 3.5, -12], 28, -108, 8),
      k(L(3), [-9, 3, -40], 112, -152, 20),
      k(T.reto + 1, [-8, 3, -34], 104, -158, 18),
    ],
  },
  {
    cena: 3,
    ks: [
      k(L(4), b(-1.5, 0.5, 0), 17, 58, 12),
      k(T.anel + 1.2, b(-1.5, 0.8, 0), 12.5, 48, 18),
      k(L(5), b(...SENSOR_B), 9.5, 40, 22),
      k(T.pulso, b(-2.5, 4.8, -1.2), 11, 30, 26),
      k(L(6), b(-4, 6.5, -3), 14, 22, 26),
      k(T.velocidade, b(...ECU_B), 10, 14, 30),
      k(L(7), b(-3.5, 5.5, -2.5), 20, 34, 18),
      k(L(8), b(-3, 4.5, -2), 18.5, 42, 16),
    ],
  },
  {
    cena: 4,
    ks: [
      k(L(8), c(0, 0, 0), 30, 34, 14),
      k(T.bloco + 0.6, c(0, 0, 0), 19, 22, 10),
      k(L(9), c(-0.5, 0, 0), 15, 12, 6),
      k(T.entrar, c(-2, 1.4, 0), 10, 8, 4),
      k(T.sair, c(0.6, -1.6, 0), 10, 14, 2),
      k(L(10), c(1, -3.5, 0), 34, 16, 6),
      k(L(11), c(1.5, -4.5, 0), 32, 22, 6),
      k(L(12), c(-0.5, -2.8, 0), 13, 18, 4),
      k(T.pedal12, c(-5.5, 7.5, 0), 22, -38, 8),
      k(L(13), c(0.5, -1.5, 0), 48, 18, 6),
      k(L(14), c(0.5, -1.5, 0), 50, 26, 8),
    ],
  },
  {
    cena: 5,
    ks: [k(L(14), [0, 2, 0], 125, -24, 66), k(T.cada, [0, 2, 0], 118, -10, 70), k(L(15), [-7.4, 2.6, -13], 13, -98, 4), k(L(16), [-7.4, 3.0, -13], 12, -84, 6)],
  },
  { cena: 6, ks: [k(L(16), [-7.4, 2.6, -14], 20, -52, 9), k(L(17), [-7.4, 2.8, -16], 17, -38, 10)] },
  { cena: 7, ks: [k(L(17), [-4, 4, -24], 135, -8, 30), k(D0 + 1.8, [-5, 4, -20], 128, -2, 28), k(L(18), [-3, 4, -16], 122, 6, 26)] },
  { cena: 8, ks: [k(L(18), c(0.5, -1.2, 0), 46, 12, 6), k(L(19), c(0.5, -1.2, 0), 44, 22, 6)] },
  { cena: 9, ks: [k(L(19), [-7.4, 5.8, -13], 21, -124, 6), k(DURACAO, [-7.4, 5.2, -13], 18, -110, 7)] },
];
const estado0 = fazerCamera(CENAS);
const estado = (t: number) => {
  const e = estado0(t);
  // Tremidinha leve no carro quando trava
  if (e.cena === 2 && t > T.travar1 && t < T.travar1 + 1.2) {
    const a = 0.12 * (1 - liso(t, T.travar1, T.travar1 + 1.2));
    const s = V(Math.sin(t * 61), Math.sin(t * 47 + 1), Math.sin(t * 53 + 2)).multiplyScalar(a);
    e.p.add(s);
  }
  // Pedal tremendo (cena 8): câmera sente junto
  if (e.cena === 8) {
    const s = V(0, Math.sin(t * 55) * 0.03, 0);
    e.p.add(s);
  }
  return e;
};
const mundoDe = (cena: number) => (cena === 3 ? "B" : cena === 4 || cena === 8 ? "C" : "A");

// ---------- Materiais e ajudantes ----------
const MARCA = new THREE.Color("#3b6bff");
const CIANO = new THREE.Color("#12d6ff");
const LARANJA = new THREE.Color("#ff8a2a");
const mat = {
  aco: () => new THREE.MeshStandardMaterial({ color: "#c9ced6", metalness: 1, roughness: 0.25 }),
  aluminio: (o: Partial<THREE.MeshStandardMaterialParameters> = {}) => new THREE.MeshStandardMaterial({ color: "#b8bec7", metalness: 0.8, roughness: 0.35, ...o }),
  borracha: (c = "#1b1d22") => new THREE.MeshStandardMaterial({ color: c, metalness: 0, roughness: 0.85 }),
  plastico: (c: string, r = 0.45) => new THREE.MeshStandardMaterial({ color: c, metalness: 0, roughness: r }),
  cobre: () => new THREE.MeshStandardMaterial({ color: "#c46a2c", metalness: 1, roughness: 0.3 }),
};
const caixa = (w: number, h: number, d: number, m: THREE.Material, x = 0, y = 0, z = 0) => {
  const bx = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
  bx.position.set(x, y, z);
  return bx;
};
const cil = (r: number, h: number, m: THREE.Material, eixo: "x" | "y" | "z", x = 0, y = 0, z = 0, segs = 40) => {
  const cy = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, segs), m);
  if (eixo === "x") cy.rotation.z = Math.PI / 2;
  if (eixo === "z") cy.rotation.x = Math.PI / 2;
  cy.position.set(x, y, z);
  return cy;
};
const curvaDe = (p: number[][], tensao = 0.05) => new THREE.CatmullRomCurve3(p.map((q) => V(q[0], q[1], q[2] ?? 0)), false, "catmullrom", tensao);
const tubo = (cv: THREE.Curve<THREE.Vector3>, r: number, m: THREE.Material, segs = 120) => new THREE.Mesh(new THREE.TubeGeometry(cv, segs, r, 14), m);
const texCanvas = (w: number, h: number, f: (c: CanvasRenderingContext2D) => void, rep?: [number, number]) => {
  const cv = document.createElement("canvas");
  cv.width = w;
  cv.height = h;
  f(cv.getContext("2d")!);
  const tx = new THREE.CanvasTexture(cv);
  tx.colorSpace = THREE.SRGBColorSpace;
  tx.anisotropy = 8;
  if (rep) {
    tx.wrapS = tx.wrapT = THREE.RepeatWrapping;
    tx.repeat.set(rep[0], rep[1]);
  }
  return tx;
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

// ---------- Mundo A: estrada e carro ----------
const ESTRADA = { x0: -37, x1: 14, z0: -460, z1: 260 };
const TILE = 20;
const construirEstrada = () => {
  const g = new THREE.Group();
  const lx = ESTRADA.x1 - ESTRADA.x0;
  const lz = ESTRADA.z1 - ESTRADA.z0;
  const texAsf = texCanvas(512, 512, (c) => {
    c.fillStyle = "#2a2d34";
    c.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 9000; i++) {
      const v = 30 + Math.floor(rnd(i, 1) * 50);
      c.fillStyle = `rgb(${v},${v + 2},${v + 6})`;
      c.fillRect(rnd(i, 2) * 512, rnd(i, 3) * 512, 1 + rnd(i, 4) * 3, 1 + rnd(i, 5) * 3);
    }
    // poças escuras e brilhantes
    for (let i = 0; i < 14; i++) {
      c.fillStyle = "rgba(10,12,18,.35)";
      c.beginPath();
      c.ellipse(rnd(i, 6) * 512, rnd(i, 7) * 512, 30 + rnd(i, 8) * 60, 14 + rnd(i, 9) * 30, rnd(i, 10) * 3, 0, Math.PI * 2);
      c.fill();
    }
  }, [lx / TILE, lz / TILE]);
  const texRug = texCanvas(256, 256, (c) => {
    c.fillStyle = "#555";
    c.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 10; i++) {
      c.fillStyle = "#111";
      c.beginPath();
      c.ellipse(rnd(i, 6) * 256, rnd(i, 7) * 256, 15 + rnd(i, 8) * 30, 7 + rnd(i, 9) * 15, rnd(i, 10) * 3, 0, Math.PI * 2);
      c.fill();
    }
  }, [lx / TILE, lz / TILE]);
  texRug.colorSpace = THREE.NoColorSpace;
  const texCasc = texCanvas(512, 512, (c) => {
    c.fillStyle = "#6b5a46";
    c.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 2600; i++) {
      const v = 70 + Math.floor(rnd(i, 11) * 90);
      c.fillStyle = `rgb(${v + 10},${v},${v - 14})`;
      c.beginPath();
      c.ellipse(rnd(i, 12) * 512, rnd(i, 13) * 512, 2 + rnd(i, 14) * 6, 2 + rnd(i, 15) * 4, rnd(i, 16) * 3, 0, Math.PI * 2);
      c.fill();
    }
  }, [lx / TILE, lz / TILE]);
  const mAsf = new THREE.MeshPhysicalMaterial({ color: "#ffffff", map: texAsf, roughness: 1, roughnessMap: texRug, metalness: 0.15, clearcoat: 0.6, clearcoatRoughness: 0.15 });
  const mCasc = new THREE.MeshStandardMaterial({ color: "#ffffff", map: texCasc, roughness: 0.95 });
  const pista = new THREE.Mesh<THREE.PlaneGeometry, THREE.Material>(new THREE.PlaneGeometry(lx, lz), mAsf);
  pista.rotation.x = -Math.PI / 2;
  pista.position.set((ESTRADA.x0 + ESTRADA.x1) / 2, 0, (ESTRADA.z0 + ESTRADA.z1) / 2);
  g.add(pista);
  const chao = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), new THREE.MeshStandardMaterial({ color: "#11131c", roughness: 0.9 }));
  chao.rotation.x = -Math.PI / 2;
  chao.position.y = -0.05;
  g.add(chao);
  // faixas: bordas contínuas e tracejado no meio
  const mFaixa = new THREE.MeshStandardMaterial({ color: "#e8e8e2", roughness: 0.5 });
  const mAmarela = new THREE.MeshStandardMaterial({ color: "#f2c230", roughness: 0.5 });
  [ESTRADA.x1 - 1.2, ESTRADA.x0 + 1.2].forEach((x) => g.add(caixa(0.5, 0.04, lz, mFaixa, x, 0.02, pista.position.z)));
  const NTR = 34;
  const tracos = new THREE.InstancedMesh(new THREE.BoxGeometry(0.45, 0.04, 5), mAmarela, NTR);
  tracos.frustumCulled = false;
  g.add(tracos);
  // cones
  const mCone = new THREE.MeshPhysicalMaterial({ color: "#ff6a1a", roughness: 0.4, clearcoat: 0.6 });
  const mFaixaCone = new THREE.MeshStandardMaterial({ color: "#f4f4f4", roughness: 0.3 });
  const cone = () => {
    const o = new THREE.Group();
    const cn = new THREE.Mesh(new THREE.ConeGeometry(1.3, 4.4, 40, 1, true), mCone);
    cn.position.y = 2.6;
    const faixa = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.86, 0.7, 40, 1, true), mFaixaCone);
    faixa.position.y = 3.0;
    o.add(cn, faixa, caixa(3, 0.4, 3, mat.borracha("#222"), 0, 0.2, 0));
    return o;
  };
  const cone2 = cone();
  const cone6 = cone();
  g.add(cone2, cone6);
  return { g, mAsf, mCasc, pista, tracos, cone2, cone6, texs: [texAsf, texRug, texCasc] };
};

const construirA = () => {
  const g = new THREE.Group();
  const est = construirEstrada();
  g.add(est.g);
  const carro = criarCarro({ cor: "#2f5cff" });
  g.add(carro.g);
  // halo de cada roda na vista de cima (pulsa com a pressão do freio dela)
  const halos = carro.rodas.map((r) => {
    const m = new THREE.MeshBasicMaterial({ color: "#12d6ff", transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, toneMapped: false });
    const h = new THREE.Mesh(new THREE.TorusGeometry(R + 0.5, 0.35, 12, 64), m);
    h.rotation.y = Math.PI / 2;
    h.renderOrder = 8;
    r.g.add(h);
    return m;
  });
  // marcas de pneu (caixas finas pretas)
  const mMarca = new THREE.MeshStandardMaterial({ color: "#050506", roughness: 0.9, transparent: true, opacity: 0.85 });
  const marcas = [0, 1, 2, 3].map(() => {
    const m = caixa(1.8, 0.03, 1, mMarca);
    g.add(m);
    return m;
  });
  const tex = texPonto();
  const spray = pontos(900, 0.55, tex, true);
  spray.mat.opacity = 0.55;
  const pedras = pontos(260, 0.35, tex, false);
  g.add(spray.obj, pedras.obj);
  luzes(g, V(0, 4, -6), 30, V(-18, 8, -24), [-14, 30, -10]);
  return { g, est, carro, marcas, spray, pedras, halos };
};

// ---------- Mundo B: anel dentado, sensor, central ----------
const construirB = () => {
  const g = new THREE.Group();
  g.position.copy(CB);
  const destaque: Record<string, THREE.MeshStandardMaterial[]> = {};
  const gira = new THREE.Group();
  g.add(gira);
  // semieixo, cubo, disco fantasma
  const mAco = mat.aco();
  gira.add(cil(0.75, 9, mAco, "x", -7, 0, 0));
  const mCubo = mat.aluminio();
  gira.add(cil(2.2, 0.7, mCubo, "x", 0.4, 0, 0, 64));
  cada(5, (i) => {
    const a = (i / 5) * Math.PI * 2;
    gira.add(cil(0.16, 1.4, mAco, "x", 1.2, Math.cos(a) * 1.5, Math.sin(a) * 1.5, 16));
  });
  const mFant = new THREE.MeshStandardMaterial({ color: "#9fb4d8", metalness: 0.6, roughness: 0.3, transparent: true, opacity: 0.16, depthWrite: false });
  gira.add(cil(5.2, 0.5, mFant, "x", 1.3, 0, 0, 72));
  // anel dentado (roda fônica)
  const s = new THREE.Shape();
  const r0 = 2.35;
  const r1 = 2.9;
  cada(DENTES, (i) => {
    const a0 = (i / DENTES) * Math.PI * 2;
    const p = (Math.PI * 2) / DENTES;
    const pts = [
      [r0, a0],
      [r1, a0 + p * 0.08],
      [r1, a0 + p * 0.47],
      [r0, a0 + p * 0.55],
    ];
    pts.forEach(([r, a], j) => (i === 0 && j === 0 ? s.moveTo(Math.cos(a) * r, Math.sin(a) * r) : s.lineTo(Math.cos(a) * r, Math.sin(a) * r)));
  });
  s.closePath();
  const furo = new THREE.Path();
  furo.absarc(0, 0, 1.6, 0, Math.PI * 2, true);
  s.holes.push(furo);
  const mAnel = new THREE.MeshStandardMaterial({ color: "#d4d8de", metalness: 1, roughness: 0.28 });
  destaque.anel = [mAnel];
  const anelGeo = new THREE.ExtrudeGeometry(s, { depth: 0.9, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, curveSegments: 4 });
  anelGeo.translate(0, 0, -0.45);
  const anel = new THREE.Mesh(anelGeo, mAnel);
  anel.rotation.y = Math.PI / 2;
  anel.position.x = -1.5;
  gira.add(anel);
  // sensor: corpo preto, ponta com ímã, suporte e cabo até a central
  const mSensor = new THREE.MeshStandardMaterial({ color: "#1d1f26", roughness: 0.45 });
  destaque.sensor = [mSensor];
  const sensor = new THREE.Group();
  sensor.position.set(-1.5, 3.05, 0);
  sensor.add(cil(0.36, 1.8, mSensor, "y", 0, 0.95, 0));
  sensor.add(caixa(1.6, 0.25, 1.0, mSensor, 0, 1.3, 0));
  sensor.add(cil(0.12, 0.25, mAco, "y", 0.55, 1.5, 0, 12));
  const mPonta = new THREE.MeshStandardMaterial({ color: "#8a8f99", metalness: 0.7, roughness: 0.3, emissive: new THREE.Color("#12d6ff"), emissiveIntensity: 0 });
  sensor.add(cil(0.3, 0.12, mPonta, "y", 0, 0.03, 0));
  const anelBorr = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.06, 10, 32), mat.borracha("#2a3a6a"));
  anelBorr.rotation.x = Math.PI / 2;
  anelBorr.position.y = 0.55;
  sensor.add(anelBorr);
  g.add(sensor);
  // suporte da manga (fixo)
  g.add(caixa(1.2, 0.5, 2.4, mat.aluminio({ color: "#7d838d" }), -1.5, 4.55, 0.4));
  // cabo
  const caboCurva = curvaDe([[-1.5, 5.0, 0], [-1.6, 6.2, 0], [-2.2, 7.4, -0.8], [-3.8, 8.6, -2.6], [-5.0, 9.3, -4.0], [ECU_B[0] + 0.9, ECU_B[1] - 0.05, ECU_B[2] + 0.6]], 0.4);
  const mCabo = new THREE.MeshStandardMaterial({ color: "#20232b", roughness: 0.55 });
  g.add(tubo(caboCurva, 0.11, mCabo, 200));
  // central (módulo do ABS) com tampa que vira raio-X
  const ecu = new THREE.Group();
  ecu.position.set(...ECU_B);
  ecu.rotation.y = 0.5;
  const mTampa = new THREE.MeshStandardMaterial({ color: "#2b2f38", metalness: 0.4, roughness: 0.4, transparent: true });
  destaque.central = [mTampa];
  ecu.add(caixa(3.4, 0.7, 2.6, mTampa, 0, 0, 0));
  ecu.add(caixa(1.0, 0.5, 0.7, mat.plastico("#3a3e48"), 0.9, 0, 1.45));
  const placa = caixa(3.0, 0.06, 2.2, mat.plastico("#1f5b3f", 0.5), 0, -0.22, 0);
  ecu.add(placa);
  const mChip = new THREE.MeshStandardMaterial({ color: "#121318", roughness: 0.4, emissive: new THREE.Color("#12d6ff"), emissiveIntensity: 0 });
  ecu.add(caixa(0.9, 0.1, 0.9, mChip, -0.5, -0.15, -0.2), caixa(0.5, 0.1, 0.4, mChip, 0.7, -0.15, -0.5));
  const mLed = new THREE.MeshStandardMaterial({ color: "#331100", emissive: new THREE.Color("#ff8a2a"), emissiveIntensity: 0 });
  ecu.add(caixa(0.2, 0.12, 0.2, mLed, 1.1, -0.12, 0.6));
  g.add(ecu);
  // pulsos no cabo
  const tex = texPonto();
  const pulsos = pontos(260, 0.32, tex, true);
  g.add(pulsos.obj);
  luzes(g, V(-2, 3, 0), 14, V(-9, 6, 6), [7, 12, 9]);
  return { g, gira, caboCurva, pulsos, mPonta, mTampa, mChip, mLed, destaque };
};

// ---------- Mundo C: pedal, cilindro-mestre, unidade hidráulica, pinça ----------
const IV = V(-2, 1.6, 0.4);
const OV = V(0.6, -1.8, 0.4);
const PUMP = V(-1.2, -3.2, 0.4);
const ACU = V(2.6, -2.5, 0.4);
const DISCO_C = V(2.4, -11.2, 0);
const PIVO = V(-6.5, 13, 0);
const caminhos = {
  M: curvaDe([[-0.5, 9.6, 0], [-0.5, 7.4, 0], [-1.2, 5.6, 0], [-2, 4.6, 0], [-2, 3.6, 0.4], [-2, 2.3, 0.4]]),
  W: curvaDe([[-2, 1.0, 0.4], [-2, -0.6, 0.4], [1.5, -0.6, 0.4], [5, -0.6, 0.4], [6.6, -0.8, 0], [7.0, -3.5, 0], [6.4, -6.6, 0], [4.4, -7.9, 0], [3.4, -8.25, 0]]),
  O: curvaDe([[0.6, -0.6, 0.4], [0.6, -1.3, 0.4], [0.6, -2.4, 0.4], [1.6, -2.5, 0.4], [2.1, -2.5, 0.4]]),
  P: curvaDe([[2.6, -3.3, 0.4], [1.0, -3.3, 0.4], [-0.4, -3.25, 0.4], [-2.2, -3.25, 0.4], [-3.8, -3.3, 0.4], [-3.8, 0, 0.4], [-3.8, 2.8, 0.4], [-2.2, 2.85, 0.4]]),
};
const construirC = () => {
  const g = new THREE.Group();
  g.position.copy(CC);
  const destaque: Record<string, THREE.MeshStandardMaterial[]> = {};
  // Bloco de alumínio (casca que vira raio-X), com portas em cima e motor atrás
  const mBloco = new THREE.MeshStandardMaterial({ color: "#c3c9d2", metalness: 0.85, roughness: 0.3, transparent: true });
  destaque.bloco = [mBloco];
  const bloco = caixa(10, 8, 4.4, mBloco, 0, 0, 0);
  g.add(bloco);
  const mPorta = mat.aluminio({ color: "#9aa1ab" });
  [-3.4, -2, -0.6, 0.8, 2.2, 3.6].forEach((x) => g.add(cil(0.38, 0.5, mPorta, "y", x, 4.2, -0.6, 24)));
  const mMotor = new THREE.MeshStandardMaterial({ color: "#2a2d35", metalness: 0.5, roughness: 0.4 });
  g.add(cil(1.9, 3.6, mMotor, "z", -1.2, -3.2, -4.0, 48));
  g.add(cil(1.95, 0.3, mat.aluminio(), "z", -1.2, -3.2, -2.35, 48));
  // canais internos (vidro escuro)
  const mCanal = new THREE.MeshPhysicalMaterial({ color: "#3a4a6e", roughness: 0.15, metalness: 0.1, transparent: true, opacity: 0.32, depthWrite: false });
  g.add(tubo(caminhos.W, 0.24, mCanal, 200), tubo(caminhos.O, 0.24, mCanal), tubo(caminhos.P, 0.24, mCanal, 200), tubo(caminhos.M, 0.24, mCanal));
  // canos de freio de aço por fora do bloco (trechos externos)
  const mCano = new THREE.MeshStandardMaterial({ color: "#b48a5a", metalness: 0.9, roughness: 0.35 });
  g.add(tubo(curvaDe([[-0.5, 9.0, -0.35], [-0.5, 7.4, -0.35], [-1.2, 5.6, -0.35], [-2, 4.6, -0.35], [-2, 4.1, -0.35]]), 0.16, mCano));
  g.add(tubo(curvaDe([[5, -0.6, -0.35], [6.6, -0.8, -0.35], [7.0, -3.5, -0.35], [6.4, -6.6, -0.35], [4.4, -7.9, -0.35]]), 0.16, mCano));
  // válvulas solenoides
  const valvula = (pos: THREE.Vector3, nome: string) => {
    const vg = new THREE.Group();
    vg.position.copy(pos);
    const mBob = new THREE.MeshStandardMaterial({ color: "#c46a2c", metalness: 1, roughness: 0.32, emissive: new THREE.Color("#12d6ff"), emissiveIntensity: 0 });
    destaque[nome] = [mBob];
    const bob = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 1.1, 40, 1, true), mBob);
    bob.position.y = 0.95;
    bob.material.side = THREE.DoubleSide;
    vg.add(bob);
    cada(6, (i) => {
      const espira = new THREE.Mesh(new THREE.TorusGeometry(0.64, 0.035, 8, 40), mBob);
      espira.rotation.x = Math.PI / 2;
      espira.position.y = 0.5 + i * 0.18;
      vg.add(espira);
    });
    const mCam = mat.aco();
    vg.add(cil(0.3, 1.9, new THREE.MeshStandardMaterial({ color: "#9fb4d8", metalness: 0.3, roughness: 0.1, transparent: true, opacity: 0.3, depthWrite: false }), "y", 0, 0.8, 0, 24));
    const embolo = cil(0.22, 1.0, mCam, "y", 0, 0.8, 0, 24);
    vg.add(embolo);
    const sede = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.07, 10, 28), mat.aluminio({ color: "#e0e4ea" }));
    sede.rotation.x = Math.PI / 2;
    sede.position.y = 0.0;
    vg.add(sede);
    g.add(vg);
    return { vg, embolo, mBob };
  };
  const vIn = valvula(IV.clone().add(V(0, -0.2, 0)), "entrada");
  const vOut = valvula(OV.clone().add(V(0, -0.3, 0)), "saida");
  // bomba: pistão empurrado por excêntrico do motor
  const mBomba = new THREE.MeshStandardMaterial({ color: "#d2d6dc", metalness: 1, roughness: 0.22 });
  destaque.bomba = [mBomba];
  const pistaoB = cil(0.36, 1.2, mBomba, "x", PUMP.x, PUMP.y, PUMP.z, 24);
  g.add(pistaoB);
  const exc = new THREE.Group();
  exc.position.set(PUMP.x - 1.6, PUMP.y, PUMP.z);
  const excDisco = cil(0.55, 0.5, mat.aco(), "z", 0.22, 0, 0, 32);
  exc.add(excDisco);
  g.add(exc);
  // acumulador com pistão e mola
  const mAcu = new THREE.MeshStandardMaterial({ color: "#9fb4d8", metalness: 0.3, roughness: 0.1, transparent: true, opacity: 0.35, depthWrite: false });
  g.add(cil(0.62, 1.6, mAcu, "y", ACU.x, ACU.y, ACU.z, 32));
  const pistaoA = cil(0.55, 0.3, mat.aco(), "y", ACU.x, ACU.y, ACU.z, 32);
  g.add(pistaoA);
  const pm: THREE.Vector3[] = [];
  cada(80, (i) => pm.push(V(Math.cos(i * 0.6) * 0.42, i / 79, Math.sin(i * 0.6) * 0.42)));
  const mola = tubo(new THREE.CatmullRomCurve3(pm), 0.04, mat.aco(), 300);
  mola.position.set(ACU.x, ACU.y - 0.8, ACU.z);
  g.add(mola);
  // Pedal, servo-freio e cilindro-mestre com reservatório
  const servo = cil(2.6, 2.2, new THREE.MeshStandardMaterial({ color: "#1b1d22", metalness: 0.6, roughness: 0.35 }), "x", -3.2, 10, 0, 64);
  g.add(servo);
  const mMestre = mat.aluminio();
  g.add(cil(0.8, 5.2, mMestre, "x", 0.7, 10, 0, 40));
  g.add(caixa(3.2, 1.3, 1.4, new THREE.MeshPhysicalMaterial({ color: "#efe7d0", roughness: 0.3, transparent: true, opacity: 0.75 }), 0.9, 11.4, 0));
  g.add(cil(0.45, 0.4, mat.plastico("#222"), "y", 0.9, 12.2, 0, 24));
  const mPedal = new THREE.MeshStandardMaterial({ color: "#9aa1ad", metalness: 0.9, roughness: 0.3 });
  destaque.pedal = [mPedal];
  const pedal = new THREE.Group();
  pedal.position.copy(PIVO);
  const braco = caixa(0.45, 8.4, 0.5, mPedal, 0, -4.2, 0);
  braco.rotation.z = -0.04;
  pedal.add(braco);
  const sapata = caixa(2.4, 0.5, 2.0, mat.borracha("#33363e"), -0.3, -8.4, 0);
  sapata.rotation.z = 0.5;
  pedal.add(sapata);
  pedal.add(cil(0.35, 1.0, mat.aco(), "z", 0, 0, 0, 20));
  g.add(pedal);
  const haste = cil(0.14, 1.9, mat.aco(), "x", -5.3, 10, 0, 12);
  g.add(haste);
  // Disco e pinça (vistos de frente)
  const discoG = new THREE.Group();
  discoG.position.copy(DISCO_C);
  const texFuros = texCanvas(256, 256, (c) => {
    c.fillStyle = "#fff";
    c.fillRect(0, 0, 256, 256);
    c.fillStyle = "#000";
    for (let i = 0; i < 30; i++) {
      const a = (i / 30) * Math.PI * 2;
      const r = 80 + (i % 3) * 14;
      c.beginPath();
      c.arc(128 + Math.cos(a) * r, 128 + Math.sin(a) * r, 5, 0, Math.PI * 2);
      c.fill();
    }
    c.beginPath();
    c.arc(128, 128, 40, 0, Math.PI * 2);
    c.fill();
  });
  const mDisco = new THREE.MeshStandardMaterial({ color: "#c2c6cc", metalness: 1, roughness: 0.32, alphaMap: texFuros, alphaTest: 0.5, emissive: new THREE.Color("#ff5a10"), emissiveIntensity: 0 });
  const disco = cil(3.0, 0.4, mDisco, "z", 0, 0, 0, 80);
  discoG.add(disco);
  const cuboD = cil(1.3, 1.0, mat.aluminio(), "z", 0, 0, 0.2, 40);
  discoG.add(cuboD);
  cada(5, (i) => {
    const a = (i / 5) * Math.PI * 2;
    discoG.add(cil(0.14, 1.4, mat.aco(), "z", Math.cos(a) * 0.8, Math.sin(a) * 0.8, 0.5, 12));
  });
  g.add(discoG);
  const mPinca = new THREE.MeshStandardMaterial({ color: "#d8262f", metalness: 0.3, roughness: 0.35 });
  destaque.pinca = [mPinca];
  const pinca = new THREE.Group();
  pinca.position.set(DISCO_C.x, DISCO_C.y + 2.55, 0);
  pinca.add(caixa(2.6, 1.3, 0.55, mPinca, 0, 0, 0.95), caixa(2.6, 1.3, 0.55, mPinca, 0, 0, -0.95), caixa(2.6, 0.5, 2.4, mPinca, 0, 0.75, 0));
  const mPast = mat.plastico("#4a4038", 0.9);
  const pastF = caixa(2.2, 1.0, 0.3, mPast, 0, -0.05, 0.6);
  const pastT = caixa(2.2, 1.0, 0.3, mPast, 0, -0.05, -0.6);
  pinca.add(pastF, pastT);
  g.add(pinca);
  // Fluido: partículas por caminho
  const tex = texPonto();
  const fluido = {
    M: pontos(90, 0.32, tex, true),
    W: pontos(200, 0.32, tex, true),
    O: pontos(50, 0.32, tex, true),
    P: pontos(150, 0.32, tex, true),
  };
  Object.values(fluido).forEach((f) => g.add(f.obj));
  const luzPinca = new THREE.PointLight("#ff7a20", 0, 8, 2);
  luzPinca.position.set(DISCO_C.x, DISCO_C.y + 2.5, 2);
  g.add(luzPinca);
  const luzPedal = new THREE.PointLight("#bcd4ff", 14, 14, 1.5);
  luzPedal.position.set(-11, 8, 5);
  g.add(luzPedal);
  luzes(g, V(0, -1, 0), 20, V(-10, 2, 10), [8, 14, 12]);
  return { g, mBloco, vIn, vOut, pistaoB, exc, pistaoA, mola, pedal, discoG, mDisco, pinca, pastF, pastT, fluido, luzPinca, destaque };
};

const construir = (gl: THREE.WebGLRenderer) => {
  const pm = new THREE.PMREMGenerator(gl);
  const ambiente = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  const raiz = new THREE.Group();
  const A = construirA();
  const B = construirB();
  const C = construirC();
  raiz.add(A.g, B.g, C.g);
  const cupula = new THREE.Mesh(new THREE.SphereGeometry(600, 48, 24), new THREE.MeshBasicMaterial({ map: fundoEstudio(), side: THREE.BackSide, fog: false, toneMapped: false }));
  raiz.add(cupula);
  const nevoa = new THREE.Fog("#141833", 160, 460);
  const destaques = { ...B.destaque, ...C.destaque } as Record<string, THREE.MeshStandardMaterial[]>;
  return { raiz, A, B, C, destaques, ambiente, nevoa };
};
type Mundo = ReturnType<typeof construir>;

const realce: [string, number, number][] = [
  ["anel", T.anel, T.anel + 2.6],
  ["sensor", T.sensor, T.sensor + 2.4],
  ["central", T.central, T.central + 2.6],
  ["bloco", T.bloco, T.bloco + 2.4],
  ["entrada", T.entrar, Math.min(T.entrar + 2.2, T.sair - 0.1)],
  ["saida", T.sair, T.sair + 2.2],
  ["bomba", T.bombinha, T.bombinha + 2.4],
  ["pedal", T.pedal12, T.pedal12 + 2.2],
];
const tmp = V(0, 0, 0);

const atualizarA = (w: Mundo["A"], t: number, cena: number) => {
  const d = amostra(tab.d, t);
  // estrada rola por baixo do carro (carro para -z)
  w.est.texs.forEach((tx) => (tx.offset.y = d / TILE));
  const casc = t >= L(16) && t < L(17);
  w.est.pista.material = (casc ? w.est.mCasc : w.est.mAsf) as THREE.Material;
  const span = 340;
  cada(34, (i) => {
    const z = ((((i * 10 + d) % span) + span) % span) - 240;
    tmp.set(-12, 0.02, z);
    const mm = new THREE.Matrix4().makeTranslation(tmp.x, tmp.y, tmp.z);
    w.est.tracos.setMatrixAt(i, mm);
  });
  w.est.tracos.instanceMatrix.needsUpdate = true;
  // cones: cena 2 (o carro travado segue reto rumo ao cone) e cena 7 (desvio)
  const z2 = -38 - amostra(tab.d, L(4)) + d;
  w.est.cone2.position.set(0, 0, z2);
  w.est.cone2.visible = cena === 2 && t > L(3) - 2;
  const z6 = -amostra(tab.d, D0 + 1.75) + d;
  w.est.cone6.position.set(6, 0, z6);
  w.est.cone6.visible = cena === 7 || cena === 6;
  // carro
  const car = w.carro;
  car.g.position.x = latX(t);
  car.g.rotation.y = yaw(t);
  const freando = t < L(1) || t >= T.travar1 - 0.1;
  car.mFreio.emissiveIntensity = freando ? 2.2 : 0.4;
  // leve mergulho da frente ao frear
  car.corpo.rotation.x = freando ? -0.012 : 0;
  car.corpo.position.y = freando ? -0.1 : 0;
  const rxc = cena === 5 ? janela(t, L(14) + 0.3, L(14) + 1.0, L(15) - 0.6, L(15)) : 0;
  car.mPintura.transparent = rxc > 0.01;
  car.mPintura.opacity = 1 - 0.8 * rxc;
  car.mPintura.depthWrite = rxc < 0.05;
  car.mVidro.opacity = 0.92 * (1 - 0.85 * rxc);
  const st = esterco(t);
  car.rodas.forEach((r, i) => {
    r.gira.rotation.x = -amostra(tab.phi[i], t);
    if (i < 2) r.g.rotation.y = st;
    const p = pressaoRoda(t, i);
    const abs = modo(t).abs;
    r.mPinca.emissive.copy(abs ? CIANO : LARANJA).multiplyScalar((abs ? 0.55 + 1.2 * rxc : 0.35) * p);
    r.pinca.scale.setScalar(1 + 0.6 * rxc);
    w.halos[i].opacity = rxc * (0.15 + 0.85 * liso(p, 0.5, 1));
    r.mPneu.transparent = rxc > 0.01;
    r.mPneu.opacity = 1 - 0.75 * rxc;
    r.mPneu.depthWrite = rxc < 0.05;
  });
  // marcas de pneu enquanto travado
  const travado = t >= T.travar1 && t < L(4) + 0.5;
  w.marcas.forEach((m, i) => {
    m.visible = travado;
    if (!travado) return;
    const r = car.rodas[i];
    const zf = r.g.position.z + R * 0.2;
    const comp = Math.max(0.1, d - amostra(tab.d, T.travar1 + 0.2));
    m.position.set(r.g.position.x, 0.03, zf + comp / 2);
    m.scale.z = comp;
  });
  // spray de água (mais forte quando escorrega) ou cascalho
  const sp = w.spray;
  cada(sp.n, (i) => {
    const roda = i % 4;
    const r = car.rodas[roda];
    const vida = frac(rnd(i, 1) + t * (0.9 + 0.5 * rnd(i, 2)));
    const s = slipRoda(t, roda);
    const forca = casc ? 0 : 0.25 + 0.75 * s;
    const x = r.g.position.x + latX(t) + (rnd(i, 3) - 0.5) * 2.2 + (rnd(i, 4) - 0.5) * vida * 3;
    const y = 0.3 + vida * (1.5 + 2.5 * rnd(i, 5)) * (0.5 + s);
    const z = r.g.position.z + R * 0.7 + vida * (6 + 10 * rnd(i, 6));
    sp.p.setXYZ(i, x, y, z);
    const bb = forca * (1 - vida) * 0.8;
    sp.c.setXYZ(i, bb * 0.85, bb * 0.9, bb);
  });
  sp.p.needsUpdate = sp.c.needsUpdate = true;
  // cascalho: pedrinhas empurradas para a frente da roda dianteira (cunha que alonga a freada)
  const pe = w.pedras;
  pe.obj.visible = casc;
  cada(pe.n, (i) => {
    const r = car.rodas[i % 2];
    const vida = frac(rnd(i, 7) + t * (0.6 + 0.4 * rnd(i, 8)));
    const x = r.g.position.x + latX(t) + (rnd(i, 9) - 0.5) * 2.4;
    const z = r.g.position.z - R * 0.85 - vida * 1.5 - rnd(i, 10) * 0.8;
    const y = 0.15 + Math.sin(vida * Math.PI) * 0.9 * rnd(i, 11);
    pe.p.setXYZ(i, x, y, z);
    const bb = casc ? 0.7 : 0;
    pe.c.setXYZ(i, bb * 0.62, bb * 0.52, bb * 0.4);
  });
  pe.p.needsUpdate = pe.c.needsUpdate = true;
};

const atualizarB = (w: Mundo["B"], t: number) => {
  const a = amostra(tab.aB, t);
  w.gira.rotation.x = -a;
  // dente sob o sensor (sensor no alto, y+): fase do dente em relação ao topo
  const fase = (aa: number) => frac(((aa + Math.PI / 2) * DENTES) / (Math.PI * 2));
  const pulso = (aa: number) => janela(fase(aa), 0.05, 0.12, 0.42, 0.5);
  const vivo = liso(t, T.sensor - 0.4, T.sensor + 0.2);
  w.mPonta.emissiveIntensity = 2.5 * pulso(a) * vivo;
  const n = w.pulsos.n;
  cada(n, (i) => {
    const u = i / (n - 1);
    w.caboCurva.getPointAt(u, tmp);
    const tau = t - u * 1.3;
    const bb = pulso(amostra(tab.aB, tau)) * vivo * (tau > T.sensor - 0.3 ? 1 : 0);
    w.pulsos.p.setXYZ(i, tmp.x, tmp.y, tmp.z);
    w.pulsos.c.setXYZ(i, 0.3 * bb, 0.85 * bb, bb);
  });
  w.pulsos.p.needsUpdate = w.pulsos.c.needsUpdate = true;
  // central: raio-X ao ser citada, chip pisca com os pulsos, LED laranja quando a roda vai travar
  const rx = janela(t, T.central - 0.2, T.central + 0.6, L(8), L(8) + 1);
  w.mTampa.opacity = 1 - 0.8 * rx;
  w.mTampa.depthWrite = rx < 0.05;
  w.mChip.emissiveIntensity = 1.2 * pulso(amostra(tab.aB, t - 1.3)) * vivo;
  w.mLed.emissiveIntensity = 4 * janela(t, T.travar7 - 0.6, T.travar7 - 0.3, L(8), L(8) + 1) * (0.6 + 0.4 * Math.sin(t * 30));
};

const atualizarC = (w: Mundo["C"], t: number) => {
  const rx = liso(t, T.bloco - 0.1, T.bloco + 0.8);
  w.mBloco.opacity = 1 - 0.86 * rx;
  w.mBloco.depthWrite = rx < 0.05;
  const e = entradaCt(t);
  const s = saidaC(t);
  const p = pressaoC(t);
  const bmb = bombaC(t);
  // válvula de entrada: aberta = êmbolo em cima; fecha descendo na sede. Bobina acende quando energizada.
  w.vIn.embolo.position.y = 0.8 - 0.42 * (1 - e);
  w.vIn.mBob.emissive.copy(CIANO);
  w.vOut.mBob.emissive.copy(CIANO);
  w.vIn.mBob.emissiveIntensity = 0.9 * (1 - e);
  // válvula de saída: fechada = êmbolo embaixo; abre subindo
  w.vOut.embolo.position.y = 0.38 + 0.42 * s;
  w.vOut.mBob.emissiveIntensity = 0.9 * s;
  // bomba
  const ang = amostra(tab.pump, t);
  w.exc.rotation.z = ang;
  w.pistaoB.position.x = PUMP.x + 0.22 * Math.sin(ang) * (bmb > 0.01 ? 1 : 0);
  // acumulador enche quando a saída abre e esvazia com a bomba
  const nivel = cl(0.25 + 0.7 * s - 0.0);
  w.pistaoA.position.y = ACU.y - 0.35 + 0.5 * nivel;
  w.mola.scale.y = 0.45 + 0.5 * nivel;
  // pedal treme quando a bomba devolve o fluido
  const vib = pedalVibra(t);
  w.pedal.rotation.z = 0.05 * p + vib * 0.035 * Math.sin(t * 2 * Math.PI * 7);
  // disco: gira devagar quando a pressão é alta (quase trava), pastilhas apertam
  w.discoG.rotation.z = -amostra(tab.aC, t);
  const aperto = liso(p, 0.25, 1);
  w.pastF.position.z = 0.6 - 0.22 * aperto;
  w.pastT.position.z = -0.6 + 0.22 * aperto;
  w.mDisco.emissiveIntensity = 0.25 * aperto;
  w.luzPinca.intensity = 3 * aperto;
  // fluido
  const quente = (bb: number, f: Mundo["C"]["fluido"]["M"], i: number) => f.c.setXYZ(i, bb, 0.62 * bb, 0.18 * bb);
  const pinta = (nome: keyof typeof caminhos, desloc: number, brilho: (u: number) => number) => {
    const f = w.fluido[nome];
    const cv = caminhos[nome];
    cada(f.n, (i) => {
      const u = frac(i / f.n + desloc);
      cv.getPointAt(u, tmp);
      const j = 0.09;
      f.p.setXYZ(i, tmp.x + (rnd(i, 1) - 0.5) * j, tmp.y + (rnd(i, 2) - 0.5) * j, tmp.z + (rnd(i, 3) - 0.5) * j);
      quente(brilho(u) * (0.75 + 0.25 * rnd(i, 4)), f, i);
    });
    f.p.needsUpdate = f.c.needsUpdate = true;
  };
  const vis = liso(t, T.bloco, T.bloco + 0.8) * 0.9 + 0.1;
  pinta("M", amostra(tab.fM, t) * 0.9, () => 0.9 * vis);
  pinta("W", amostra(tab.fM, t) * 0.6 - amostra(tab.fO, t) * 0.3, () => (0.25 + 0.7 * p) * vis);
  pinta("O", amostra(tab.fO, t), () => (0.15 + 0.6 * s) * vis);
  pinta("P", amostra(tab.fP, t), () => (0.18 + 0.5 * bmb) * vis);
};

const atualizar = (w: Mundo, t: number, cena: number) => {
  const m = mundoDe(cena);
  w.A.g.visible = m === "A";
  w.B.g.visible = m === "B";
  w.C.g.visible = m === "C";
  Object.values(w.destaques).flat().forEach((x) => x.emissive && x.emissive.setRGB(0, 0, 0));
  if (m === "A") atualizarA(w.A, t, cena);
  if (m === "B") atualizarB(w.B, t);
  if (m === "C") atualizarC(w.C, t);
  realce.forEach(([nome, a0, a1]) => {
    const s = janela(t, a0, a0 + 0.35, a1 - 0.5, a1);
    if (s <= 0) return;
    w.destaques[nome].forEach((x) => {
      const base = x.emissive.clone();
      x.emissive.copy(MARCA).lerp(CIANO, 0.4).multiplyScalar(0.55 * s).add(base);
      if (x.emissiveIntensity === 0) x.emissiveIntensity = 1;
    });
  });
};

const Cena3D: React.FC<{ t: number }> = ({ t }) => {
  const { gl, scene, camera: cam, size } = useThree();
  const w = useMemo(() => construir(gl), [gl]);
  const composer = useMemo(() => {
    const c0 = compositor3d(gl, scene, cam, size, 0.36);
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = 0.95;
    scene.environment = w.ambiente;
    return c0;
  }, [gl, scene, cam, size, w]);
  scene.environmentIntensity = 0.5;
  const e = estado(t);
  scene.fog = mundoDe(e.cena) === "A" ? w.nevoa : null;
  const pc = cam as THREE.PerspectiveCamera;
  pc.position.copy(e.p);
  pc.up.copy(e.up);
  pc.fov = e.fov;
  pc.near = 0.05;
  pc.far = 1400;
  pc.lookAt(e.l);
  pc.updateProjectionMatrix();
  atualizar(w, t, e.cena);
  focar(composer, e.p.distanceTo(e.l));
  useFrame(() => composer.render(), 1);
  return <primitive object={w.raiz} />;
};

const fl = (t: number): [number, number, number] => [-7.4 + latX(t), 6.6, -13];
const ETIQUETAS: Et[] = [
  [T.para + 0.05, T.para + 2.4, "roda travada", () => [-7.4, 6.4, -13]],
  [T.anel + 0.05, T.anel + 2.6, "anel dentado", () => b(-1.5, 2.6, 1.2)],
  [T.sensor + 0.05, T.sensor + 2.4, "sensor", () => b(-1.5, 4.0, 0.4)],
  [T.central + 0.05, T.central + 2.6, "central", () => [CB.x + ECU_B[0], ECU_B[1] + 0.4, ECU_B[2]]],
  [T.bloco + 0.3, T.bloco + 2.6, "unidade hidráulica", () => c(0, 4.1, 0)],
  [T.entrar + 0.05, Math.min(T.entrar + 2.2, T.sair - 0.1), "entrada", () => c(IV.x, IV.y + 1.4, IV.z)],
  [T.sair + 0.05, T.sair + 2.2, "saída", () => c(OV.x, OV.y + 1.1, OV.z)],
  [T.parada + 0.05, Math.min(T.parada + 2.0, T.abre - 0.1), "pinça", () => c(DISCO_C.x, DISCO_C.y + 3.4, 0)],
  [T.bombinha + 0.05, Math.min(T.bombinha + 2.2, T.pedal12 - 0.1), "bomba", () => c(PUMP.x, PUMP.y + 0.4, PUMP.z)],
  [T.pedal12 + 0.05, T.pedal12 + 2.4, "pedal", () => c(PIVO.x - 0.4, PIVO.y - 7.6, 0)],
  [T.terra + 0.05, T.terra + 2.6, "cascalho", (t) => [fl(t)[0], 0.6, -13 - R - 1.2]],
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
      <Capa t={t} ate={4.9} a="O ABS SOLTA A RODA" b="15x/s" />
      <Etiqueta t={t} lista={ETIQUETAS} cam={e} />
      <Numero t={t} de={T.quinze19 - 0.1} ate={DURACAO - 1.6} valor="15x/s" unidade="solta e aperta a roda" />
      <Assinatura t={t} de={DURACAO - 1.5} a="O FREIO ABS" />
      <LegendaCurta t={t} blocos={blocos} />
      <Escuro t={t} cortes={cortesDe(CENAS)} fim={DURACAO + 1} />
      <Audios volume={0.24} />
    </AbsoluteFill>
  );
};
export const RemotionRoot: React.FC = () => <Composition id="Video" component={Video} durationInFrames={Math.round(DURACAO * 30)} fps={30} width={1080} height={1920} />;
