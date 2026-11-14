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
import { criarCarro } from "../../../base/biblioteca/carro";
import transcript from "../public/transcript.json";

// Injeção eletrônica por dentro. Três mundos: B = bico injetor gigante de pé (raio-X: bobina, agulha, mola, névoa),
// C = cabeçote em corte com cilindro, válvulas, flauta com 4 bicos, escapamento com sonda lambda e central,
// A = carro em raio-X com tanque, bomba, linha de combustível, sensores e central. Desenho próprio.
// Todo movimento deriva do tempo: pulsos do bico (abertoB), fase do motor (fase), tabelas de fluxo integradas.
const DURACAO = 90;
const palavras = transcript as Palavra[];
const blocos = blocosCurtos(palavras);
const LINHAS = [0.2, 6.031, 10.762, 14.348, 19.392, 23.232, 27.57, 31.294, 35.331, 39.912, 44.852, 49.931, 56.607, 62.368, 67.771, 73.459, 77.735, 82.305];
const L = (i: number) => LINHAS[i];
const P = (w: string, linha: number) => quando(palavras, w, L(linha) - 0.05);
const T = {
  injetor: P("injetor", 1),
  central1: P("central", 1),
  bomba: P("bomba", 2),
  flauta: P("flauta", 3),
  porta: P("porta", 3),
  bobina: P("bobina", 4),
  agulha4: P("agulha", 4),
  mola: P("mola", 4),
  pulso: P("pulso", 5),
  ima: P("ímã", 5),
  puxa: P("puxa", 5),
  agulha6: P("agulha", 6),
  decimo: P("décimo", 6),
  furinhos: P("furinhos", 7),
  nevoa: P("névoa", 7),
  valvula: P("válvula", 8),
  entra8: P("entra", 8),
  tempo9: P("tempo", 9),
  aberto9: P("aberto", 9),
  lenta: P("lenta", 10),
  tres: P("três", 10),
  pisando: P("pisando", 10),
  sensores: P("sensores", 11),
  ar11: P("ar", 11),
  rotacao: P("rotação", 11),
  temperatura: P("temperatura", 11),
  pedal: P("pedal", 11),
  mistura: P("mistura", 12),
  quase: P("quase", 12),
  sonda: P("sonda", 13),
  oxigenio: P("oxigênio", 13),
  pobre: P("pobre", 14),
  aberto14: P("aberto", 14),
  rica: P("rica", 15),
  fecha: P("fecha", 15),
  flex: P("flex", 16),
  etanol: P("etanol", 16),
  gasolina16: P("gasolina", 16),
  cinquenta17: P("cinquenta", 17),
};

const cl = (x: number) => Math.min(1, Math.max(0, x));
const frac = (x: number) => x - Math.floor(x);
const rnd = (i: number, s = 1) => frac(Math.sin(i * 12.9898 + s * 78.233) * 43758.5453);
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

// ---------- Pulsos do bico (mundo B) ----------
// pulso de frequência f com tempo aberto d (s), bordas de 25 ms
const trem = (t: number, f: number, d: number, fase = 0) => {
  const u = frac(t * f + fase) / f;
  return janela(u, 0, 0.025, d, d + 0.025);
};
const abertoB = (t: number) => {
  if (t < L(4)) return trem(t, 2.2, 0.2);
  if (t < L(8)) return liso(t, T.puxa - 0.05, T.puxa + 0.08) * (1 - liso(t, L(8) - 0.3, L(8) - 0.2));
  if (t < L(10)) return trem(t - L(9), 1.4, 0.16);
  if (t < L(11)) return t < T.pisando ? trem(t - L(10), 1.4, 0.05) : trem(t - T.pisando, 1.4, 0.42);
  return trem(t - L(17), 2.2, 0.2);
};
// sinal no cabo chega antes ao lado da central
const sinalB = (t: number, u: number) => abertoB(t + 0.22 * (1 - u));
const xrB = (t: number) => janela(t, L(4) - 0.2, L(4) + 0.6, L(8) - 0.4, L(8));

// ---------- Motor (mundo C) ----------
const RPS = 0.42; // ciclos (2 voltas) por segundo na tela
const fase = (t: number) => frac(t * RPS + 0.62);
// dosagem: normal, pobre (abre mais) e rica (fecha cedo)
const dose = (t: number) => {
  if (t < T.pobre - 0.3) return 0.1;
  if (t < L(15)) return 0.1 + 0.08 * liso(t, T.aberto14 - 0.3, T.aberto14 + 0.3);
  return 0.18 - 0.12 * liso(t, T.fecha - 0.2, T.fecha + 0.3);
};
// oxigênio sobrando no escapamento: normal, muito (pobre) e quase nada (rica)
const oxi = (t: number) => {
  if (t < L(14)) return 0.12;
  if (t < L(15)) return 0.12 + 0.3 * liso(t, L(14) - 0.2, L(14) + 0.6) - 0.3 * liso(t, T.aberto14 + 0.6, T.aberto14 + 1.6);
  return 0.12 - 0.11 * liso(t, L(15) + 0.2, L(15) + 0.8);
};
const injC = (t: number, desloc = 0) => {
  const f = frac(fase(t) + desloc);
  const d = dose(t);
  return janela(f, 0.78, 0.785, 0.78 + d, 0.785 + d);
};
const valvA = (f: number) => (f < 0.27 ? Math.sin((Math.PI * f) / 0.27) : 0);
const valvE = (f: number) => (f > 0.73 ? Math.sin((Math.PI * (f - 0.73)) / 0.27) : 0);
const RC = 2.2;
const LB = 6.5;
const pinoY = (f: number) => {
  const a = f * 4 * Math.PI;
  return -7 + RC * Math.cos(a) + Math.sqrt(LB * LB - RC * RC * Math.sin(a) ** 2);
};

// ---------- Tabelas integradas ----------
const DT = 1 / 120;
const NT = Math.ceil(DURACAO / DT) + 2;
const tab = (() => {
  const ar = new Float32Array(NT);
  const esc = new Float32Array(NT);
  for (let i = 1; i < NT; i++) {
    const t = i * DT;
    const f = fase(t);
    ar[i] = ar[i - 1] + (0.04 + 0.9 * valvA(f)) * DT;
    esc[i] = esc[i - 1] + (0.06 + 0.9 * valvE(f)) * DT;
  }
  return { ar, esc };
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
const CB = V(-240, 0, 0);
const CC = V(240, 0, 0);
const b = (x: number, y: number, z: number): [number, number, number] => [CB.x + x, CB.y + y, CB.z + z];
const c = (x: number, y: number, z: number): [number, number, number] => [CC.x + x, CC.y + y, CC.z + z];
const ECU_B: [number, number, number] = [4.6, 10.6, -3];
const CENAS: Cena[] = [
  { cena: 1, ks: [k(0, b(0, 3.8, 0), 44, 24, 6), k(T.injetor, b(0, 3.2, 0), 37, 40, 8), k(T.central1, b(1.6, 3.6, -1.2), 39, 40, 12), k(L(2), b(1.8, 3.6, -1.4), 40, 30, 14)] },
  { cena: 2, ks: [k(L(2), [1, 3.4, 5], 44, 150, 32), k(T.bomba, [1.5, 3.4, 5], 36, 140, 34), k(L(3), [1, 4, -3], 60, 150, 32)] },
  { cena: 3, ks: [k(L(3), c(-9, 11, -13), 62, -40, 30), k(T.flauta, c(-9, 11.5, -13), 54, -50, 32), k(L(4), c(-9, 11.5, -13), 50, -58, 34)] },
  {
    cena: 4,
    ks: [
      k(L(4), b(0, 4.8, 0), 22, -34, 8),
      k(T.bobina, b(0, 5.2, 0), 15, -22, 6),
      k(L(5), b(0, 5.6, 0), 15, -12, 6),
      k(T.pulso, b(2.6, 6.6, -1.6), 22, 4, 10),
      k(T.puxa, b(0, 4.8, 0), 13, 12, 5),
      k(L(6), b(0, 2.2, 0), 10, 18, 4),
      k(T.decimo, b(0, 0.7, 0), 6.5, 24, 3),
      k(L(7), b(0, 0, 0), 8, 30, 0),
      k(T.nevoa, b(0, -2.2, 0), 12.5, 36, -2),
      k(L(8), b(0, -2.6, 0), 14, 40, -4),
    ],
  },
  { cena: 5, ks: [k(L(8), c(-2.5, 4.5, 0), 34, -8, 6), k(T.valvula, c(-2.8, 5.6, 0), 26, -4, 4), k(T.entra8, c(-1.5, 3, 0), 26, 4, 4), k(L(9), c(-1.5, 2.8, 0), 28, 8, 4)] },
  { cena: 6, ks: [k(L(9), b(0, 2.9, 0), 35, 70, 6), k(L(10), b(0, 2.9, 0), 34, 84, 4), k(T.pisando, b(0, 2.6, 0), 35, 96, 4), k(L(11), b(0, 2.4, 0), 36, 106, 4)] },
  { cena: 7, ks: [k(L(11), [0, 4.5, -11], 46, 150, 40), k(T.temperatura, [0, 4.5, -11], 40, 140, 42), k(L(12), [0, 4.5, -10], 38, 134, 44)] },
  {
    cena: 8,
    ks: [
      k(L(12), c(-0.5, 1.5, 0), 31, 6, 6),
      k(T.quase, c(-0.5, 1.5, 0), 27, 0, 6),
      k(L(13), c(4, 2, 0), 34, 8, 6),
      k(T.sonda, c(9.6, 0.5, 0), 15, 20, 8),
      k(L(14), c(9.6, 0.5, 0), 15, 28, 8),
      k(T.pobre, c(2, 8, 0), 44, 12, 8),
      k(L(15), c(2, 8, 0), 44, 2, 8),
      k(T.rica, c(9.6, 0.5, 0), 17, 22, 8),
      k(T.fecha, c(2, 8, 0), 44, 0, 8),
      k(L(16), c(2, 8, 0), 44, -8, 8),
    ],
  },
  { cena: 9, ks: [k(L(16), [0, 4, 2], 96, 170, 30), k(T.etanol, [0, 4, 2], 90, 164, 32), k(L(17), [0, 4, 2], 88, 160, 32)] },
  { cena: 10, ks: [k(L(17), b(0, 3.0, 0), 38, 12, 7), k(T.cinquenta17 - 0.2, b(0, 3.6, 0), 43, 26, 7), k(DURACAO, b(0, 3.8, 0), 44, 34, 8)] },
];
const estado = fazerCamera(CENAS);
const mundoDe = (cena: number) => ([1, 4, 6, 10].includes(cena) ? "B" : [3, 5, 8].includes(cena) ? "C" : "A");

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

// ---------- Bico injetor (reaproveitado nos 3 mundos) ----------
// Eixo y, ponta em y = 0 (borrifa para -y), entrada em cima (y = 10.8). Conector do lado +x em y = 7.8.
const CONECTOR = V(2.25, 7.8, 0);
type Bico = ReturnType<typeof criarBico>;
const criarBico = (o: { spray?: number; tamPonto?: number; jato?: number; interno?: boolean } = {}) => {
  const g = new THREE.Group();
  const casca: THREE.MeshStandardMaterial[] = [];
  const mAco = mat.aco({ transparent: true });
  const mCorpo = mat.aco({ color: "#d3d7de", roughness: 0.22, transparent: true });
  const mPlast = new THREE.MeshPhysicalMaterial({ color: "#1d2433", roughness: 0.4, clearcoat: 0.4, transparent: true });
  casca.push(mAco, mCorpo, mPlast);
  // ponta e placa de furos
  g.add(cilY(0.5, 0, 0.55, mAco));
  const mPlaca = new THREE.MeshStandardMaterial({ color: "#3a3f48", metalness: 0.9, roughness: 0.3 });
  g.add(cilY(0.36, -0.03, 0.02, mPlaca, 32));
  cada(4, (i) => {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const f = cilY(0.06, -0.05, 0.0, new THREE.MeshBasicMaterial({ color: "#05060a" }), 12);
    f.position.x = Math.cos(a) * 0.17;
    f.position.z = Math.sin(a) * 0.17;
    g.add(f);
  });
  // corpo inferior, anel de vedação, carcaça da bobina
  g.add(cilY(0.62, 0.55, 3.0, mCorpo));
  g.add(anel(0.66, 0.13, mat.borracha("#2b2f2c"), 2.55));
  g.add(cilY(0.9, 3.0, 3.3, mPlast));
  const mCarcaca = mat.aco({ color: "#b9bfc8", roughness: 0.3, transparent: true });
  casca.push(mCarcaca);
  g.add(cilY(1.15, 3.3, 6.6, mCarcaca, 64));
  g.add(anel(1.15, 0.06, mCarcaca, 3.45), anel(1.15, 0.06, mCarcaca, 6.45));
  // sobremolde plástico com conector
  g.add(cilY(0.98, 6.6, 9.2, mPlast, 48));
  const con = caixa(1.7, 1.5, 1.25, mPlast, 1.45, 7.8, 0);
  g.add(con);
  g.add(caixa(0.3, 0.9, 0.9, mPlast, 2.25, 7.8, 0));
  // entrada de combustível com anel de vedação e filtro
  g.add(cilY(0.62, 9.2, 10.8, mAco));
  g.add(anel(0.66, 0.13, mat.borracha("#2f6b46"), 10.15));
  // Internos (vistos no raio-X)
  const mBob = new THREE.MeshStandardMaterial({ color: "#c46a2c", metalness: 1, roughness: 0.32, emissive: new THREE.Color("#12d6ff"), emissiveIntensity: 0 });
  const bob = new THREE.Group();
  if (o.interno !== false) {
    const nucleo = cilY(0.96, 3.6, 6.3, mBob, 48);
    (nucleo.material as THREE.Material).side = THREE.DoubleSide;
    bob.add(nucleo);
    cada(12, (i) => bob.add(anel(0.98, 0.05, mBob, 3.75 + i * 0.22)));
    bob.add(cilY(1.02, 3.5, 3.62, mat.plastico("#e8e2d0"), 48), cilY(1.02, 6.28, 6.4, mat.plastico("#e8e2d0"), 48));
    g.add(bob);
  }
  const agulha = new THREE.Group();
  const mAgulha = mat.aco({ color: "#e6e9ee", roughness: 0.15 });
  const mArmadura = mat.aco({ color: "#9aa3b0", roughness: 0.3 });
  const mMola = mat.aco({ color: "#dfe3ea", roughness: 0.2 });
  if (o.interno !== false) {
    agulha.add(cilY(0.1, 0.3, 4.3, mAgulha, 16));
    const esfera = new THREE.Mesh(new THREE.SphereGeometry(0.2, 24, 16), mAgulha);
    esfera.position.y = 0.26;
    agulha.add(esfera);
    agulha.add(cilY(0.44, 4.3, 5.3, mArmadura, 40));
    g.add(agulha);
  }
  const mola = helice(0.26, 9, 0.045, mMola);
  if (o.interno !== false) g.add(mola);
  // tubo central (núcleo fixo) de vidro escuro para ver a mola
  if (o.interno !== false) g.add(cilY(0.36, 7.4, 9.2, mat.vidro("#6f7f9a", 0.3), 24));
  // combustível descendo pelo centro
  const tex = texPonto();
  const fuel = pontos(o.interno !== false ? 160 : 1, 0.16, tex, true);
  g.add(fuel.obj);
  const spray = pontos(o.spray ?? 900, o.tamPonto ?? 0.13, tex, true);
  g.add(spray.obj);
  return { g, casca, mPlast, mBob, mAgulha, mArmadura, mMola, agulha, mola, fuel, spray, jato: o.jato ?? 1 };
};
const SPRAY_VIDA = 0.5;
const atualizarBico = (bc: Bico, t: number, aberto: (t: number) => number, raiox: number, brilho = 1) => {
  bc.casca.forEach((m) => {
    m.opacity = 1 - (m === bc.mPlast ? 0.84 : 0.88) * raiox;
    m.depthWrite = raiox < 0.05;
  });
  const a = aberto(t);
  const sobe = 0.32 * a;
  bc.agulha.position.y = sobe;
  bc.mola.position.y = 5.3 + sobe;
  bc.mola.scale.y = 2.0 - sobe;
  bc.mBob.emissiveIntensity = 1.4 * a * raiox;
  // combustível no centro (só no raio-X)
  const f = bc.fuel;
  cada(f.n, (i) => {
    const u = frac(i / f.n + t * (0.15 + 0.6 * a));
    const y = 10.7 - u * 10.3;
    const r = y > 5.3 ? 0.18 : 0.28;
    f.p.setXYZ(i, Math.cos(i * 2.4) * r * rnd(i, 3), y, Math.sin(i * 2.4) * r * rnd(i, 3));
    const bb = raiox * (0.35 + 0.6 * a) * (0.7 + 0.3 * rnd(i, 4));
    f.c.setXYZ(i, bb, 0.7 * bb, 0.28 * bb);
  });
  f.p.needsUpdate = f.c.needsUpdate = true;
  // névoa: 4 jatos, cada partícula nasce em t - idade e só existe se o bico estava aberto
  const s = bc.spray;
  cada(s.n, (i) => {
    const idade = frac(rnd(i, 1) + t / SPRAY_VIDA) * SPRAY_VIDA;
    const on = aberto(t - idade);
    const jj = i % 4;
    const ang = (jj / 4) * Math.PI * 2 + Math.PI / 4;
    const abre = 0.13 + 0.12 * rnd(i, 2);
    const dist = bc.jato * 13 * idade * (1 - 0.55 * idade);
    const esp = 0.03 + idade * 1.4 * rnd(i, 5);
    const x = Math.cos(ang) * abre * dist + (rnd(i, 6) - 0.5) * esp;
    const z = Math.sin(ang) * abre * dist + (rnd(i, 7) - 0.5) * esp;
    const y = -0.08 - dist + (rnd(i, 8) - 0.5) * esp;
    s.p.setXYZ(i, x, y, z);
    const bb = on > 0.5 ? brilho * Math.pow(1 - idade / SPRAY_VIDA, 0.8) * (0.55 + 0.45 * rnd(i, 9)) : 0;
    s.c.setXYZ(i, bb, 0.72 * bb, 0.32 * bb);
  });
  s.p.needsUpdate = s.c.needsUpdate = true;
};

// ---------- Central (ECU) ----------
const criarCentral = () => {
  const g = new THREE.Group();
  const mTampa = new THREE.MeshStandardMaterial({ color: "#2b2f38", metalness: 0.5, roughness: 0.35, transparent: true });
  g.add(caixa(4.2, 0.8, 3.0, mTampa, 0, 0, 0));
  g.add(caixa(1.6, 0.6, 0.8, mat.plastico("#3a3e48"), 1.0, 0, 1.75));
  g.add(caixa(3.8, 0.06, 2.6, mat.plastico("#1f5b3f", 0.5), 0, -0.25, 0));
  const mChip = new THREE.MeshStandardMaterial({ color: "#121318", roughness: 0.4, emissive: new THREE.Color("#12d6ff"), emissiveIntensity: 0 });
  g.add(caixa(1.0, 0.1, 1.0, mChip, -0.7, -0.17, -0.2), caixa(0.6, 0.1, 0.5, mChip, 0.9, -0.17, -0.6));
  const mLed = new THREE.MeshStandardMaterial({ color: "#00131a", emissive: new THREE.Color("#12d6ff"), emissiveIntensity: 0 });
  g.add(caixa(0.22, 0.12, 0.22, mLed, 1.6, 0.42, 1.1));
  return { g, mTampa, mChip, mLed };
};
type Central = ReturnType<typeof criarCentral>;
const atualizarCentral = (e: Central, ativo: number, raiox: number) => {
  e.mTampa.opacity = 1 - 0.8 * raiox;
  e.mTampa.depthWrite = raiox < 0.05;
  e.mChip.emissiveIntensity = 1.6 * ativo;
  e.mLed.emissiveIntensity = 3 * ativo;
};

// ---------- Mundo B: bico gigante + central ----------
const construirB = () => {
  const g = new THREE.Group();
  g.position.copy(CB);
  const bico = criarBico({ spray: 1400, tamPonto: 0.14 });
  g.add(bico.g);
  const ecu = criarCentral();
  ecu.g.position.set(...ECU_B);
  ecu.g.rotation.y = 0.35;
  g.add(ecu.g);
  const cabo = curvaDe([[CONECTOR.x + 0.1, CONECTOR.y, 0], [3.4, 7.8, 0], [4.6, 8.4, -1.2], [5.4, 9.1, -2.6], [ECU_B[0] - 1.6, ECU_B[1] - 0.05, ECU_B[2] + 1.4]], 0.5);
  g.add(tubo(cabo, 0.11, new THREE.MeshStandardMaterial({ color: "#20232b", roughness: 0.55 }), 160));
  const pulsos = pontos(200, 0.32, texPonto(), true);
  g.add(pulsos.obj);
  luzes(g, V(0, 4, 0), 14, V(-8, 6, 7), [7, 12, 9]);
  return { g, bico, ecu, cabo, pulsos };
};

// ---------- Mundo C: cabeçote em corte ----------
const VA = V(-1.75, 3.65, 0); // sede da válvula de admissão
const VE = V(1.75, 3.65, 0);
const TIP = V(-5.2, 8.35, 0); // ponta do bico no duto de admissão
const DIR_BICO = V(-1.9, 4.6, 0).sub(TIP).normalize(); // para onde ele borrifa
const ROT_BICO = Math.atan2(-DIR_BICO.x, -DIR_BICO.y) * -1;
const ESC_BICO = 0.45;
const ZS = [0, -9, -18, -27];
const ECU_C: [number, number, number] = [4.5, 17.5, -1];
const portaAdm = (z: number) => curvaDe([[-1.75, 4.1, z], [-3.2, 5.9, z], [-5.4, 7.4, z], [-8.5, 8.6, z], [-12.5, 9.0, z], [-15.5, 9.0, z]], 0.4);
const portaEsc = curvaDe([[1.75, 4.1, 0], [3.3, 5.8, 0], [6.0, 6.7, 0], [8.4, 5.6, 0], [9.2, 2.6, 0], [9.2, -3, 0], [9.6, -12, 0]], 0.4);
const SONDA = V(9.2, 0.6, 0);
const construirC = () => {
  const g = new THREE.Group();
  g.position.copy(CC);
  const destaque: Record<string, THREE.MeshStandardMaterial[]> = {};
  // bloco e cabeçote: trecho da frente transparente (corte), resto opaco
  const mBlocoV = new THREE.MeshPhysicalMaterial({ color: "#aeb6c4", metalness: 0.6, roughness: 0.25, transparent: true, opacity: 0.2, depthWrite: false });
  const mBloco = mat.aluminio({ color: "#9aa1ab" });
  g.add(caixa(10.5, 12.6, 9, mBlocoV, 0, -2.7, 0));
  g.add(caixa(13, 4.6, 9, mBlocoV, -0.5, 5.9, 0));
  g.add(caixa(10.5, 12.6, 27, mBloco, 0, -2.7, -18));
  g.add(caixa(13, 4.6, 27, mBloco, -0.5, 5.9, -18));
  // tampa de válvulas
  g.add(caixa(12.4, 1.6, 27, mat.plastico("#1c2130", 0.35), -0.5, 9.0, -18), caixa(12.4, 1.6, 9, mat.vidro("#8b93a8", 0.15), -0.5, 9.0, 0));
  // cárter
  g.add(caixa(10, 3, 36, mat.aluminio({ color: "#6f7681" }), 0, -10.5, -13.5));
  // camisa do cilindro (vidro)
  g.add(cilY(3.95, -3.2, 3.6, mat.vidro("#9fb4d8", 0.16), 64));
  // pistão com anéis, biela e virabrequim
  const pistao = new THREE.Group();
  const mPistao = mat.aluminio({ color: "#cfd4db", roughness: 0.3 });
  pistao.add(cilY(3.85, -1.2, 1.5, mPistao, 64));
  cada(3, (i) => pistao.add(anel(3.86, 0.07, mat.aco({ color: "#7d838d" }), 1.15 - i * 0.35)));
  pistao.add(cil(0.45, 3.2, mat.aco(), "z", 0, 0, 0, 24));
  g.add(pistao);
  const biela = caixa(0.9, LB, 0.8, mat.aco({ color: "#a5acb6" }));
  g.add(biela);
  const vira = new THREE.Group();
  vira.position.set(0, -7, 0);
  vira.add(cil(1.0, 4.2, mat.aco(), "z", 0, 0, -1.2, 32));
  vira.add(caixa(1.6, 3.6, 0.7, mat.aco({ color: "#8d949e" }), 0, 0.9, 0.9), caixa(1.6, 3.6, 0.7, mat.aco({ color: "#8d949e" }), 0, 0.9, -0.9));
  vira.add(cil(0.65, 2.4, mat.aco(), "z", 0, RC, 0, 24));
  g.add(vira);
  // válvulas (haste inclinada) com molas
  const valvula = (sede: THREE.Vector3, lado: number) => {
    const vg = new THREE.Group();
    vg.position.copy(sede);
    vg.rotation.z = lado * -0.18;
    const mV = mat.aco({ color: "#d8dce2", emissive: new THREE.Color("#000000") });
    const mov = new THREE.Group();
    const cab = cil(0.5, 0.25, mV, "y", 0, 0, 0, 40, 1.3);
    cab.position.y = 0.15;
    mov.add(cab, cilY(0.16, 0.2, 6.6, mV, 16));
    mov.add(cilY(0.65, 6.4, 6.6, mat.aco({ color: "#8d949e" }), 24));
    vg.add(mov);
    const mola = helice(0.55, 7, 0.07, mat.aco({ color: "#8fc0ff", metalness: 0.7 }));
    mola.position.y = 4.0;
    vg.add(mola);
    g.add(vg);
    return { vg, mov, mola, mV };
  };
  const vAdm = valvula(VA, -1);
  const vEsc = valvula(VE, 1);
  destaque.valvula = [vAdm.mV];
  // vela
  const vela = new THREE.Group();
  vela.add(cilY(0.32, 3.5, 4.4, mat.aco()), cilY(0.55, 4.4, 5.6, mat.aco({ color: "#9aa1ab" })), cilY(0.42, 5.6, 9.8, mat.plastico("#f1efe8", 0.3)));
  g.add(vela);
  // dutos de admissão (4) e plenum
  const mDuto = mat.vidro("#b9c6dd", 0.18);
  const mDutoOpaco = mat.aluminio({ color: "#7c8590" });
  ZS.forEach((z, i) => g.add(tubo(portaAdm(z), 1.0, i === 0 ? mDuto : mDutoOpaco, 80)));
  g.add(caixa(3.4, 6, 37, mat.plastico("#262b38", 0.4), -17, 9.5, -13.5));
  // escapamento
  g.add(tubo(portaEsc, 1.0, mDuto, 140));
  // sonda lambda (sai do cano para +x)
  const mSonda = mat.aco({ color: "#b5bcc6", emissive: new THREE.Color("#000000") });
  destaque.sonda = [mSonda];
  const sonda = new THREE.Group();
  sonda.position.copy(SONDA);
  const hex = cil(0.7, 0.8, mSonda, "x", 1.25, 0, 0, 6);
  const corpoS = cil(0.42, 1.6, mSonda, "x", 2.3, 0, 0, 24);
  const mPontaS = new THREE.MeshStandardMaterial({ color: "#6f7681", metalness: 0.8, roughness: 0.3, emissive: new THREE.Color("#000000") });
  const ponta = cil(0.32, 1.0, mPontaS, "x", 0.55, 0, 0, 24);
  sonda.add(hex, corpoS, ponta, cil(0.2, 0.5, mat.borracha(), "x", 3.3, 0, 0, 16));
  g.add(sonda);
  // flauta (galeria) e 4 bicos
  const bicos: Bico[] = [];
  ZS.forEach((z, i) => {
    const bc = criarBico({ spray: i === 0 ? 700 : 140, tamPonto: 0.1, jato: 2.0, interno: false });
    bc.g.scale.setScalar(ESC_BICO);
    bc.g.position.set(TIP.x, TIP.y, z);
    bc.g.rotation.z = ROT_BICO;
    g.add(bc.g);
    bicos.push(bc);
  });
  bicos[0].g.updateMatrixWorld(true);
  const topo = V(0, 10.8, 0).applyMatrix4(new THREE.Matrix4().compose(V(TIP.x, TIP.y, 0), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, ROT_BICO)), V(ESC_BICO, ESC_BICO, ESC_BICO)));
  const conC = CONECTOR.clone().applyMatrix4(new THREE.Matrix4().compose(V(TIP.x, TIP.y, 0), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, ROT_BICO)), V(ESC_BICO, ESC_BICO, ESC_BICO)));
  const RAIL = V(topo.x - 0.15, topo.y + 0.5, 0);
  const mFlauta = mat.aco({ color: "#c7ccd4", emissive: new THREE.Color("#000000") });
  destaque.flauta = [mFlauta];
  g.add(cil(0.75, 33, mFlauta, "z", RAIL.x, RAIL.y, -13.5, 32));
  g.add(cil(0.85, 0.5, mFlauta, "z", RAIL.x, RAIL.y, 3.0, 32), cil(0.85, 0.5, mFlauta, "z", RAIL.x, RAIL.y, -30.0, 32));
  ZS.forEach((z) => g.add(cil(0.55, 0.9, mFlauta, "y", topo.x, topo.y + 0.1, z, 20)));
  // linha de entrada da flauta
  const linhaF = curvaDe([[RAIL.x, RAIL.y, 3.2], [RAIL.x, RAIL.y + 0.4, 6], [RAIL.x - 3, RAIL.y + 1.2, 9], [RAIL.x - 7, RAIL.y + 1, 10]], 0.5);
  g.add(tubo(linhaF, 0.3, mat.aco({ color: "#b48a5a" }), 60));
  const flautaCv = curvaDe([[RAIL.x - 7, RAIL.y + 1, 10], [RAIL.x - 3, RAIL.y + 1.2, 9], [RAIL.x, RAIL.y + 0.4, 6], [RAIL.x, RAIL.y, 3.0], [RAIL.x, RAIL.y, -13.5], [RAIL.x, RAIL.y, -30]], 0.2);
  // central e fios (sonda -> central -> bico)
  const ecu = criarCentral();
  ecu.g.position.set(...ECU_C);
  ecu.g.rotation.y = -0.25;
  g.add(ecu.g);
  const fioSonda = curvaDe([[SONDA.x + 3.5, SONDA.y, 0], [13.5, 3, -0.5], [12.5, 10, -1], [9.5, 15.5, -1.2], [ECU_C[0] + 2.1, ECU_C[1] - 0.2, ECU_C[2]]], 0.5);
  const fioBico = curvaDe([[ECU_C[0] - 2.1, ECU_C[1] - 0.2, ECU_C[2]], [-1, 17, -0.6], [-4.5, 15.5, -0.2], [conC.x + 0.3, conC.y + 0.4, 0]], 0.5);
  const mFio = new THREE.MeshStandardMaterial({ color: "#20232b", roughness: 0.55, transparent: true });
  const fio1 = tubo(fioSonda, 0.12, mFio, 120);
  const fio2 = tubo(fioBico, 0.12, mFio, 120);
  g.add(fio1, fio2);
  // partículas: ar, mistura no cilindro, gás de escape, combustível na flauta, sinais nos fios
  const tex = texPonto();
  const ar = pontos(420, 0.32, tex, true);
  const mix = pontos(360, 0.3, tex, true);
  const gas = pontos(360, 0.36, tex, true);
  const fuelF = pontos(260, 0.3, tex, true);
  const sinais = pontos(240, 0.32, tex, true);
  g.add(ar.obj, mix.obj, gas.obj, fuelF.obj, sinais.obj);
  const fogo = new THREE.PointLight("#ff8a2a", 0, 14, 1.6);
  fogo.position.set(0, 3.2, 1.5);
  g.add(fogo);
  luzes(g, V(-1, 4, 0), 24, V(-12, 6, 10), [8, 16, 14]);
  return { g, pistao, biela, vira, vAdm, vEsc, bicos, ecu, fioSonda, fioBico, flautaCv, ar, mix, gas, fuelF, sinais, fogo, mPontaS, mFio, destaque };
};

// ---------- Mundo A: carro em raio-X ----------
const SENS: { nome: string; p: [number, number, number] }[] = [
  { nome: "ar", p: [-5.5, 6.0, -17] },
  { nome: "rotação", p: [1.5, 2.4, -11.6] },
  { nome: "temperatura", p: [-2.5, 6.3, -13.5] },
  { nome: "pedal", p: [-3.2, 3.2, -6] },
];
const ECU_A: [number, number, number] = [5.2, 5.6, -9.6];
const LAMBDA_A: [number, number, number] = [1.5, 1.9, -9];
const construirA = () => {
  const g = new THREE.Group();
  piso(g, 0, 400, "#0c0f1c");
  const carro = criarCarro({ cor: "#2f5cff" });
  g.add(carro.g);
  carro.mPintura.transparent = true;
  carro.mPintura.opacity = 0.11;
  carro.mPintura.depthWrite = false;
  carro.mVidro.opacity = 0.12;
  carro.mVidro.depthWrite = false;
  // motor transversal com flauta e 4 bicos pequenos
  const mMotor = mat.aluminio({ color: "#8f97a3" });
  g.add(caixa(10, 3.4, 6, mMotor, 0, 3.6, -15));
  g.add(caixa(10.6, 1.4, 6.4, mat.plastico("#1c2130", 0.35), 0, 6.0, -15));
  g.add(caixa(3.4, 3.2, 5, mat.aluminio({ color: "#6f7681" }), 6.4, 3.4, -15));
  const mFlauta = mat.aco({ color: "#8d949e", roughness: 0.45 });
  g.add(cil(0.3, 9, mFlauta, "x", 0, 6.9, -12.6, 20));
  [-3.3, -1.1, 1.1, 3.3].forEach((x) => g.add(cil(0.22, 1.0, mat.plastico("#1d2433"), "y", x, 6.4, -12.6, 16)));
  // tanque com combustível e bomba
  const mTanque = mat.vidro("#9fb4d8", 0.28);
  g.add(caixa(11, 2.6, 6, mTanque, 0, 3.3, 7));
  const mComb = new THREE.MeshStandardMaterial({ color: "#ffb347", emissive: new THREE.Color("#ff9a2a"), emissiveIntensity: 0.35, transparent: true, opacity: 0.75, roughness: 0.2 });
  g.add(caixa(10.6, 1.4, 5.6, mComb, 0, 2.75, 7));
  const mBomba = mat.aco({ color: "#c9ced6", emissive: new THREE.Color("#000000") });
  const bomba = new THREE.Group();
  bomba.position.set(2.5, 3.3, 7);
  bomba.add(cil(0.75, 2.2, mBomba, "y", 0, 0, 0, 32), cil(0.95, 0.3, mat.plastico("#222833"), "y", 0, 1.3, 0, 32));
  g.add(bomba);
  // linha de combustível: bomba -> flauta
  const linha = curvaDe([[2.5, 4.5, 7], [2.5, 5.0, 4.6], [2.6, 2.1, 3.4], [2.6, 1.9, -4], [4.6, 2.4, -9], [5.4, 5.6, -11.6], [4.6, 6.9, -12.6]], 0.5);
  g.add(tubo(linha, 0.16, mat.aco({ color: "#b48a5a" }), 160));
  // escapamento com sonda lambda
  const esc = curvaDe([[1.5, 3.0, -18.5], [1.5, 1.6, -15], [1.5, 1.4, -9], [1.5, 1.4, 12], [1.5, 1.7, 21.5]], 0.3);
  g.add(tubo(esc, 0.45, mat.aco({ color: "#8d949e", roughness: 0.4 }), 160));
  const mLambda = mat.aco({ color: "#b5bcc6", emissive: new THREE.Color("#000000") });
  g.add(cil(0.3, 1.2, mLambda, "y", LAMBDA_A[0], LAMBDA_A[1] + 0.4, LAMBDA_A[2], 6));
  // central e sensores com fios
  const ecu = criarCentral();
  ecu.g.scale.setScalar(0.6);
  ecu.g.position.set(...ECU_A);
  g.add(ecu.g);
  const mFio = new THREE.MeshStandardMaterial({ color: "#20232b", roughness: 0.55 });
  const fios = [...SENS.map((s) => s.p), LAMBDA_A].map((p) => {
    const cv = curvaDe([[p[0], p[1] + 0.3, p[2]], [(p[0] + ECU_A[0]) / 2, Math.max(p[1], ECU_A[1]) + 1.2, (p[2] + ECU_A[2]) / 2], [ECU_A[0], ECU_A[1] + 0.3, ECU_A[2]]], 0.5);
    g.add(tubo(cv, 0.07, mFio, 60));
    return cv;
  });
  const mHalo = SENS.map(() => new THREE.MeshBasicMaterial({ color: "#12d6ff", transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
  SENS.forEach((s, i) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.7, 20, 14), mat.plastico("#2a2f3a"));
    m.position.set(...s.p);
    const h = new THREE.Mesh(new THREE.SphereGeometry(1.7, 24, 16), mHalo[i]);
    h.position.set(...s.p);
    g.add(m, h);
  });
  const tex = texPonto();
  const fluxo = pontos(320, 0.4, tex, true);
  const sinais = pontos(300, 0.32, tex, true);
  g.add(fluxo.obj, sinais.obj);
  luzes(g, V(0, 4, -4), 30, V(-18, 8, -20), [-14, 30, -10]);
  return { g, carro, linha, mComb, mBomba, bomba, ecu, fios, mHalo, mLambda, fluxo, sinais };
};

const construir = (gl: THREE.WebGLRenderer) => {
  const pm = new THREE.PMREMGenerator(gl);
  const ambiente = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  const raiz = new THREE.Group();
  const A = construirA();
  const B = construirB();
  const C = construirC();
  raiz.add(A.g, B.g, C.g);
  const cupula = new THREE.Mesh(new THREE.SphereGeometry(700, 48, 24), new THREE.MeshBasicMaterial({ map: fundoEstudio(), side: THREE.BackSide, fog: false, toneMapped: false }));
  raiz.add(cupula);
  return { raiz, A, B, C, ambiente };
};
type Mundo = ReturnType<typeof construir>;

const tmp = V(0, 0, 0);
const brilhar = (m: THREE.MeshStandardMaterial, s: number) => {
  if (s <= 0) return;
  m.emissive.copy(MARCA).lerp(CIANO, 0.4).multiplyScalar(0.6 * s);
  m.emissiveIntensity = 1;
};

const atualizarB = (w: Mundo["B"], t: number) => {
  const rx = xrB(t);
  atualizarBico(w.bico, t, abertoB, rx);
  // realces
  w.bico.mBob.emissive.set("#12d6ff");
  const sBob = janela(t, T.bobina, T.bobina + 0.3, T.mola - 0.2, T.mola + 0.2);
  if (sBob > 0) w.bico.mBob.emissiveIntensity = Math.max(w.bico.mBob.emissiveIntensity, 0.8 * sBob);
  w.bico.mAgulha.emissive.setRGB(0, 0, 0);
  w.bico.mArmadura.emissive.setRGB(0, 0, 0);
  w.bico.mMola.emissive.setRGB(0, 0, 0);
  brilhar(w.bico.mAgulha, janela(t, T.agulha4, T.agulha4 + 0.3, T.agulha4 + 0.9, T.agulha4 + 1.2) + janela(t, T.agulha6, T.agulha6 + 0.3, T.decimo + 1.4, T.decimo + 1.8));
  brilhar(w.bico.mArmadura, janela(t, T.agulha4, T.agulha4 + 0.3, T.agulha4 + 0.9, T.agulha4 + 1.2));
  brilhar(w.bico.mMola, janela(t, T.mola, T.mola + 0.3, T.mola + 1.6, T.mola + 2.0));
  w.bico.casca.forEach((m) => m.emissive.setRGB(0, 0, 0));
  const sInj = janela(t, T.injetor, T.injetor + 0.3, T.injetor + 1.4, T.injetor + 1.8);
  w.bico.casca.forEach((m) => brilhar(m, sInj * 0.6));
  // central e sinal no cabo
  const ecuOn = janela(t, T.central1 - 0.2, T.central1 + 0.3, L(2) - 0.5, L(2)) + (t > L(5) && t < L(6) ? 1 : 0);
  atualizarCentral(w.ecu, Math.max(cl(ecuOn), 0.25 * abertoB(t + 0.2)), 0);
  w.ecu.mTampa.emissive.setRGB(0, 0, 0);
  brilhar(w.ecu.mTampa, janela(t, T.central1 - 0.1, T.central1 + 0.3, T.central1 + 1.6, T.central1 + 2.0) * 0.7);
  const n = w.pulsos.n;
  const mostraSinal = t >= T.pulso - 0.1 && t < L(6) ? 1 : t < L(4) || t >= L(9) ? 0.7 : 0;
  cada(n, (i) => {
    const u = i / (n - 1);
    w.cabo.getPointAt(1 - u, tmp);
    w.pulsos.p.setXYZ(i, tmp.x, tmp.y, tmp.z);
    let bb = 0;
    if (t >= T.pulso - 0.1 && t < L(6)) bb = janela(t - (T.pulso + 0.05) - (1 - u) * 0.3, -0.1, 0, 0.12, 0.25) + 0.25 * abertoB(t);
    else bb = sinalB(t, u) * mostraSinal * 0.8;
    w.pulsos.c.setXYZ(i, 0.3 * bb, 0.85 * bb, bb);
  });
  w.pulsos.p.needsUpdate = w.pulsos.c.needsUpdate = true;
};

const atualizarC = (w: Mundo["C"], t: number, cena: number) => {
  const f = fase(t);
  // pistão, biela, virabrequim
  const a = f * 4 * Math.PI;
  const py = pinoY(f);
  w.pistao.position.y = py;
  const cx = -RC * Math.sin(a);
  const cy = -7 + RC * Math.cos(a);
  w.vira.rotation.z = a;
  w.biela.position.set(cx / 2, (py + cy) / 2, 0);
  w.biela.rotation.z = Math.atan2(cx, py - cy);
  // válvulas
  const ia = valvA(f);
  const ie = valvE(f);
  w.vAdm.mov.position.y = -0.9 * ia;
  w.vAdm.mola.scale.y = 2.5 - 0.9 * ia;
  w.vEsc.mov.position.y = -0.9 * ie;
  w.vEsc.mola.scale.y = 2.5 - 0.9 * ie;
  // bicos (o da frente acompanha o ciclo; os outros na ordem 1-3-4-2)
  const desl = [0, 0.75, 0.25, 0.5];
  w.bicos.forEach((bc, i) => atualizarBico(bc, t, (tt) => injC(tt, desl[i]), 0, i === 0 ? 1 : 0.8));
  // explosão
  const quei = janela(f, 0.5, 0.51, 0.55, 0.62);
  w.fogo.intensity = 60 * quei;
  // ar no duto de admissão
  const sa = amostra(tab.ar, t);
  const cvA = portaAdm(0);
  cada(w.ar.n, (i) => {
    const u = frac(i / w.ar.n - sa * 0.55);
    cvA.getPointAt(1 - u * 0.999, tmp);
    const j = 0.75;
    w.ar.p.setXYZ(i, tmp.x + (rnd(i, 1) - 0.5) * j, tmp.y + (rnd(i, 2) - 0.5) * j, tmp.z + (rnd(i, 3) - 0.5) * j);
    const bb = 0.32 + 0.4 * ia;
    w.ar.c.setXYZ(i, 0.25 * bb, 0.7 * bb, bb);
  });
  w.ar.p.needsUpdate = w.ar.c.needsUpdate = true;
  // mistura no cilindro: enche na admissão, aperta na compressão, queima e sai
  const topo = 3.55;
  const fundo = py + 1.5;
  const encher = f < 0.27 ? liso(f, 0, 0.25) : f < 0.5 ? 1 : f < 0.75 ? 1 : 1 - liso(f, 0.75, 0.98);
  const queimado = f >= 0.5;
  const nComb = Math.round(w.mix.n / 15.7);
  cada(w.mix.n, (i) => {
    const ang = rnd(i, 1) * Math.PI * 2;
    const r = Math.sqrt(rnd(i, 2)) * 3.55;
    const y = fundo + rnd(i, 3) * Math.max(0.1, topo - fundo) + Math.sin(t * 3 + i) * 0.05;
    w.mix.p.setXYZ(i, Math.cos(ang) * r, y, Math.sin(ang) * r);
    const vis = rnd(i, 4) < encher ? 1 : 0;
    let cor: [number, number, number];
    if (queimado) {
      const q = 1 - liso(f, 0.5, 0.74);
      cor = [0.9 * q + 0.35 * (1 - q), 0.42 * q + 0.35 * (1 - q), 0.1 * q + 0.38 * (1 - q)];
    } else cor = i < nComb ? [1, 0.68, 0.22] : [0.22, 0.62, 0.95];
    const bb = vis * (i < nComb && !queimado ? 1 : 0.55);
    w.mix.c.setXYZ(i, cor[0] * bb, cor[1] * bb, cor[2] * bb);
  });
  w.mix.p.needsUpdate = w.mix.c.needsUpdate = true;
  // gás de escape com oxigênio sobrando (pontos ciano)
  const se = amostra(tab.esc, t);
  const ox = oxi(t);
  cada(w.gas.n, (i) => {
    const u = frac(i / w.gas.n + se * 0.5);
    portaEsc.getPointAt(u * 0.999, tmp);
    const j = 0.75;
    w.gas.p.setXYZ(i, tmp.x + (rnd(i, 1) - 0.5) * j, tmp.y + (rnd(i, 2) - 0.5) * j, tmp.z + (rnd(i, 3) - 0.5) * j);
    const o2 = rnd(i, 5) < ox;
    const bb = 0.3 + 0.35 * ie;
    if (o2) w.gas.c.setXYZ(i, 0.3, 0.95, 1.1);
    else w.gas.c.setXYZ(i, 0.55 * bb, 0.5 * bb, 0.5 * bb);
  });
  w.gas.p.needsUpdate = w.gas.c.needsUpdate = true;
  // ponta da sonda: azul quando sobra oxigênio, laranja quando falta
  const lam = cl((ox - 0.12) / 0.3) - cl((0.12 - ox) / 0.11);
  const vivoS = liso(t, T.sonda - 0.3, T.sonda + 0.3);
  w.mPontaS.emissive.copy(lam >= 0 ? CIANO : AMBAR).multiplyScalar(vivoS * (0.4 + 1.4 * Math.abs(lam)));
  w.mPontaS.emissiveIntensity = 1;
  // combustível na flauta
  cada(w.fuelF.n, (i) => {
    const u = frac(i / w.fuelF.n + t * 0.12);
    w.flautaCv.getPointAt(u, tmp);
    w.fuelF.p.setXYZ(i, tmp.x + (rnd(i, 1) - 0.5) * 0.35, tmp.y + (rnd(i, 2) - 0.5) * 0.35, tmp.z + (rnd(i, 3) - 0.5) * 0.35);
    const bb = cena === 3 ? 0.9 : 0.35;
    w.fuelF.c.setXYZ(i, bb, 0.7 * bb, 0.28 * bb);
  });
  w.fuelF.p.needsUpdate = w.fuelF.c.needsUpdate = true;
  // fios: sonda -> central -> bico (só no trecho da sonda)
  const fios = cena === 8 && t > L(13) ? liso(t, T.sonda, T.sonda + 0.6) : 0;
  w.mFio.opacity = cena === 8 ? 0.15 + 0.85 * liso(t, L(13), T.sonda) : 0;
  w.mFio.depthWrite = w.mFio.opacity > 0.95;
  w.ecu.g.visible = cena === 8 && t > L(13) - 0.1;
  atualizarCentral(w.ecu, fios * (0.4 + 0.6 * injC(t + 0.15)), 0);
  const n = w.sinais.n;
  cada(n, (i) => {
    const deS = i < n / 2;
    const u = (i % (n / 2)) / (n / 2 - 1);
    (deS ? w.fioSonda : w.fioBico).getPointAt(u, tmp);
    w.sinais.p.setXYZ(i, tmp.x, tmp.y, tmp.z);
    const onda = deS ? 0.5 + 0.5 * Math.sin((u * 6 - t * 3) * Math.PI) : injC(t + 0.25 * (1 - u));
    const bb = fios * (deS ? 0.25 + 0.6 * onda : onda);
    if (deS) w.sinais.c.setXYZ(i, bb * (lam >= 0 ? 0.3 : 1), bb * (lam >= 0 ? 0.85 : 0.6), bb * (lam >= 0 ? 1 : 0.2));
    else w.sinais.c.setXYZ(i, 0.3 * bb, 0.85 * bb, bb);
  });
  w.sinais.p.needsUpdate = w.sinais.c.needsUpdate = true;
  // realces
  Object.values(w.destaque).flat().forEach((m) => m.emissive.setRGB(0, 0, 0));
  brilhar(w.destaque.flauta[0], janela(t, T.flauta, T.flauta + 0.3, T.flauta + 2.2, T.flauta + 2.6));
  brilhar(w.destaque.valvula[0], janela(t, T.valvula, T.valvula + 0.3, T.valvula + 2.2, T.valvula + 2.6));
  brilhar(w.destaque.sonda[0], janela(t, T.sonda, T.sonda + 0.3, T.sonda + 2.2, T.sonda + 2.6));
};

const atualizarA = (w: Mundo["A"], t: number, cena: number) => {
  // bomba e fluxo
  const sb = janela(t, T.bomba - 0.1, T.bomba + 0.3, T.bomba + 2.0, T.bomba + 2.4);
  w.mBomba.emissive.setRGB(0, 0, 0);
  brilhar(w.mBomba, sb);
  w.bomba.position.x = 2.5 + (cena === 2 ? Math.sin(t * 90) * 0.02 : 0);
  // combustível: gasolina (âmbar) troca para etanol (azul-claro) e volta no fim da frase
  const troca = cena === 9 ? janela(t, T.etanol - 0.2, T.etanol + 0.3, T.gasolina16 - 0.1, T.gasolina16 + 0.4) : 0;
  const corComb = new THREE.Color("#ffb347").lerp(new THREE.Color("#9fe6ff"), troca);
  w.mComb.color.copy(corComb);
  w.mComb.emissive.copy(corComb).multiplyScalar(0.5);
  const fl = w.fluxo;
  cada(fl.n, (i) => {
    const u = frac(i / fl.n + t * 0.16);
    w.linha.getPointAt(u, tmp);
    fl.p.setXYZ(i, tmp.x + (rnd(i, 1) - 0.5) * 0.2, tmp.y + (rnd(i, 2) - 0.5) * 0.2, tmp.z + (rnd(i, 3) - 0.5) * 0.2);
    const bb = cena === 2 ? 1 : 0.5;
    fl.c.setXYZ(i, corComb.r * bb, corComb.g * bb, corComb.b * bb);
  });
  fl.p.needsUpdate = fl.c.needsUpdate = true;
  // sensores acendem um a um e mandam sinal à central
  const ts = [T.ar11, T.rotacao, T.temperatura, T.pedal];
  const liga = ts.map((x) => (cena === 7 ? liso(t, x - 0.1, x + 0.25) : 0));
  liga.forEach((s, i) => (w.mHalo[i].opacity = 0.9 * s * (0.75 + 0.25 * Math.sin(t * 8 + i))));
  const lamb = cena === 9 ? liso(t, T.flex - 0.6, T.flex) : 0;
  w.mLambda.emissive.setRGB(0, 0, 0);
  brilhar(w.mLambda, lamb * (0.7 + 0.3 * Math.sin(t * 6)));
  const sg = w.sinais;
  const por = sg.n / 5;
  cada(sg.n, (i) => {
    const f = Math.floor(i / por);
    const u = (i % por) / (por - 1);
    w.fios[f].getPointAt(u, tmp);
    sg.p.setXYZ(i, tmp.x, tmp.y, tmp.z);
    const on = f < 4 ? liga[f] : lamb;
    const bb = on * (0.2 + 0.8 * Math.pow(0.5 + 0.5 * Math.sin((u * 5 - t * 2.5 - f) * Math.PI), 3));
    sg.c.setXYZ(i, 0.3 * bb, 0.85 * bb, bb);
  });
  sg.p.needsUpdate = sg.c.needsUpdate = true;
  const ecuOn = cena === 7 ? liso(t, T.sensores - 0.2, T.sensores + 0.3) : lamb;
  atualizarCentral(w.ecu, ecuOn, 0);
  // rodas paradas, leve respiro na suspensão
  w.carro.corpo.position.y = Math.sin(t * 1.3) * 0.02;
};

const atualizar = (w: Mundo, t: number, cena: number) => {
  const m = mundoDe(cena);
  w.A.g.visible = m === "A";
  w.B.g.visible = m === "B";
  w.C.g.visible = m === "C";
  if (m === "A") atualizarA(w.A, t, cena);
  if (m === "B") atualizarB(w.B, t);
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
  pc.far = 1600;
  pc.lookAt(e.l);
  pc.updateProjectionMatrix();
  atualizar(w, t, e.cena);
  focar(composer, e.p.distanceTo(e.l));
  useFrame(() => composer.render(), 1);
  return <primitive object={w.raiz} />;
};

const ETIQUETAS: Et[] = [
  [T.injetor + 0.05, T.injetor + 1.6, "bico injetor", () => b(1.1, 8.6, 0)],
  [T.central1 + 0.05, T.central1 + 2.2, "central", () => [CB.x + ECU_B[0], ECU_B[1] + 0.5, ECU_B[2]]],
  [T.bomba + 0.05, T.bomba + 2.3, "bomba", () => [2.5, 4.6, 7]],
  [T.flauta + 0.05, T.flauta + 2.5, "flauta", () => c(-8.4, 12.9, -9)],
  [T.bobina + 0.05, T.agulha4 + 1.3, "bobina", () => b(0.9, 5.6, 0.6)],
  [T.agulha6 + 0.05, T.decimo - 0.15, "agulha", () => b(0, 1.6, 0)],
  [T.decimo, T.decimo + 2.0, "0,1 mm", () => b(0, 0.35, 0)],
  [T.valvula + 0.05, T.valvula + 2.4, "válvula de admissão", () => c(-1.9, 3.4, 0)],
  [T.sensores + 0.05, T.sensores + 2.2, "sensores", () => [-5.5, 6.6, -17]],
  [T.sonda + 0.05, T.sonda + 2.6, "sonda lambda", () => c(SONDA.x + 2.0, SONDA.y + 0.4, 0)],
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
      <Capa t={t} ate={5.4} a="ESTE BICO BORRIFA" b="50x/s" />
      <Etiqueta t={t} lista={ETIQUETAS} cam={e} />
      <Numero t={t} de={T.tres - 0.1} ate={T.pisando - 0.05} valor="3 ms" unidade="aberto em marcha lenta" />
      <Numero t={t} de={T.quase - 0.1} ate={L(13) - 0.2} valor="14,7 : 1" unidade="ar para gasolina pura" />
      <Numero t={t} de={T.cinquenta17 - 0.1} ate={DURACAO - 1.6} valor="50x/s" unidade="borrifadas por segundo" />
      <Assinatura t={t} de={DURACAO - 1.5} a="A INJEÇÃO" />
      <LegendaCurta t={t} blocos={blocos} />
      <Escuro t={t} cortes={cortesDe(CENAS)} fim={DURACAO + 1} />
      <Audios volume={0.3} />
    </AbsoluteFill>
  );
};
export const RemotionRoot: React.FC = () => <Composition id="Video" component={Video} durationInFrames={Math.round(DURACAO * 30)} fps={30} width={1080} height={1920} />;
