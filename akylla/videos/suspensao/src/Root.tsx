import { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, Composition, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useFrame, useThree } from "@react-three/fiber";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { fazerCamera, cortesDe, type Cena } from "../../../base/camera";
import { janela, liso, quando } from "../../../base/mat";
import { cada, pontos, texPonto } from "../../../base/tres";
import { aplicarVisual3d, compositor3d, focar } from "../../../base/visual3d";
import { Audios, Escuro } from "../../../base/ui";
import { Assinatura, Capa, Etiqueta, LegendaCurta, Numero, blocosCurtos, fundoEstudio, type Et, type Palavra } from "../../../base/tela";
import transcript from "../public/transcript.json";

// Suspensão de um canto do carro (modelo de 1/4), vista de lado: roda, mola e amortecedor em corte.
// Todo o movimento deriva de uma simulação massa-mola-amortecedor tabelada (x(t)) sobre o perfil da pista. 1 unidade ≈ 20 cm.
const DURACAO = 68;
const palavras = transcript as Palavra[];
const blocos = blocosCurtos(palavras);
const LINHAS = [0.2, 4.13, 8.79, 13.07, 15.07, 19.53, 24.31, 28.64, 32.87, 36.51, 41.23, 45.54, 51.1, 56.12, 62.68];
const L = (i: number) => LINHAS[i];
const P = (w: string, linha: number) => quando(palavras, w, L(linha) - 0.05);
const T = {
  trezentos: P("trezentos", 1),
  mola: P("mola", 2),
  lombada: P("lombada", 4),
  amortecedor: P("amortecedor", 6),
  pistao: P("pistão", 6),
  furos: P("furos", 7),
  calor: P("calor", 9),
  gas: P("gás", 10),
  vaza: P("vaza", 12),
  aperte: P("aperte", 13),
  solte: P("solte", 13),
};

// ---------- Dinâmica ----------
const V = 4; // velocidade da pista (u/s)
const LARG = 1.2; // meia largura da lombada
const BUMPS: [number, number][] = [[1.6, 0.3], [16.5, 0.32], [29.6, 0.3], [34.0, 0.3], [38.6, 0.3], [46.6, 0.32], [55.5, 0.32], [64.2, 0.3]];
const alt = (t: number) => {
  let h = 0;
  for (const [tc, H] of BUMPS) {
    const d = V * (t - tc);
    if (Math.abs(d) < LARG) h += H * 0.5 * (1 + Math.cos((Math.PI * d) / LARG));
  }
  return h;
};
const W0 = 2 * Math.PI * 1.3;
const zeta = (t: number) => 0.04 + 0.5 * Math.max(0, Math.min(1, liso(t, L(6) + 0.9, L(6) + 1.7) - liso(t, L(12) + 0.3, L(12) + 1.3) + liso(t, L(14) - 0.4, L(14) + 0.4)));
const empurra = (t: number) => 24 * liso(t, T.aperte + 0.1, T.aperte + 0.7) * (1 - liso(t, T.solte, T.solte + 0.04));
const PASSO = 1 / 480;
const tab = (() => {
  const n = Math.ceil(DURACAO / PASSO) + 2;
  const X = new Float64Array(n);
  const U = new Float64Array(n);
  const Q = new Float64Array(n);
  let x = 0, v = 0, q = 0;
  for (let i = 1; i < n; i++) {
    const t = i * PASSO;
    const ay = (alt(t + PASSO) - 2 * alt(t) + alt(t - PASSO)) / (PASSO * PASSO);
    const z = zeta(t);
    const a = -W0 * W0 * x - 2 * z * W0 * v - ay + empurra(t);
    v += a * PASSO;
    x += v * PASSO;
    q += (2 * z * W0 * v * v * 2.2 - q * 0.22) * PASSO;
    X[i] = x; U[i] = v; Q[i] = q;
  }
  let qmax = 1e-9;
  for (let i = 0; i < n; i++) qmax = Math.max(qmax, Q[i]);
  for (let i = 0; i < n; i++) Q[i] /= qmax;
  return { X, U, Q };
})();
const amostra = (a: Float64Array, t: number) => {
  const f = Math.max(0, Math.min(a.length - 2, t / PASSO));
  const i = Math.floor(f);
  return a[i] + (a[i + 1] - a[i]) * (f - i);
};
const desl = (t: number) => 0.55 * Math.tanh(amostra(tab.X, t) / 0.55); // deslocamento da carroceria em relação ao equilíbrio
const vel = (t: number) => amostra(tab.U, t);
const calor = (t: number) => amostra(tab.Q, t);
const roda_y = (t: number) => 0.9 + alt(t);
const corpo_y = (t: number) => roda_y(t) + 2.5 + desl(t); // fundo da carroceria
const entra = (t: number) => liso(t, L(6), L(6) + 0.9); // amortecedor entra
const corte = (t: number) => 1 - janela(t, L(6) + 1.0, L(6) + 1.8, L(13) - 0.5, L(13) - 0.1); // 1 = peça inteira
const oleoNivel = (t: number) => 1 - 0.5 * janela(t, L(12) + 0.6, L(12) + 3.0, L(14) - 0.6, L(14) - 0.1);
const vaza = (t: number) => janela(t, L(12) + 0.4, L(12) + 1.0, L(14) - 0.8, L(14) - 0.2);

const CENAS: Cena[] = [
  {
    cena: 1,
    ks: [
      [0, 6, 3.6, 15, 0, 2.5, 0, 38],
      [4, 4.5, 3.0, 13.5, 0, 2.5, 0, 38],
      [8, 3.2, 2.8, 12, 0, 2.4, 0, 38],
      [T.mola, 2.2, 2.4, 5.8, 0, 2.2, 0, 38],
      [L(3) - 0.2, 2.6, 2.6, 6.8, 0, 2.3, 0, 38],
      [L(3) + 1.2, 3.8, 3.2, 10, 0, 2.4, 0, 38],
      [L(4) + 0.3, 4.6, 1.8, 9.5, 0.2, 1.5, 0, 38],
      [T.lombada + 0.9, 1.8, 2.4, 5.2, 0, 2.1, 0, 38],
      [L(5), 3.6, 2.8, 9.8, 0, 2.4, 0, 38],
      [L(6) - 0.5, 5, 3.4, 12, 0, 2.5, 0, 38],
    ],
  },
  {
    cena: 2,
    ks: [
      [L(6), 2.4, 2.6, 6.4, 0, 2.3, 0, 38],
      [L(6) + 3, 1.8, 2.4, 4.8, 0, 2.3, 0, 38],
      [L(7), 1.3, 2.3, 3.3, 0, 2.1, 0, 38],
      [L(8), 1.0, 2.2, 2.7, 0, 2.1, 0, 38],
      [L(9) - 0.3, 2.4, 2.2, 5.2, 0, 2.0, 0, 38],
      [L(10) - 0.6, 2.2, 2.0, 5.0, 0, 1.9, 0, 38],
    ],
  },
  {
    cena: 3,
    ks: [
      [L(10), 1.6, 1.6, 3.5, 0, 1.4, 0, 38],
      [L(10) + 3.2, 1.3, 2.0, 3.9, 0, 1.8, 0, 38],
    ],
  },
  {
    cena: 4,
    ks: [
      [L(11), 5, 3.0, 13, 0, 2.5, 0, 38],
      [L(12) - 1, 4, 2.8, 11, 0, 2.4, 0, 38],
      [L(12) + 1.2, 1.8, 2.7, 4.6, 0, 2.5, 0, 38],
      [L(12) + 3.4, 2.2, 2.4, 6.4, 0, 2.2, 0, 38],
      [L(13) - 1.2, 4.8, 3.2, 12, 0, 2.5, 0, 38],
    ],
  },
  {
    cena: 5,
    ks: [
      [L(13), 6, 3.2, 13, 0, 2.6, 0, 38],
      [L(14), 5.2, 3.4, 14, 0, 2.5, 0, 38],
      [DURACAO, 6, 3.6, 15, 0, 2.5, 0, 38],
    ],
  },
];
const estado0 = fazerCamera(CENAS);
// Planos abertos chegam mais perto (1ª folha: o conjunto ficava pequeno no quadro)
const estado = (t: number) => {
  const c = estado0(t);
  const d = c.p.distanceTo(c.l);
  c.p.sub(c.l).multiplyScalar(1 - 0.38 * liso(d, 6, 11)).add(c.l);
  return c;
};

// ---------- Peças ----------
const MARCA = new THREE.Color("#3b6bff");
const V3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const cilY = (r: number, y0: number, y1: number, m: THREE.Material, segs = 40, aberto = false) => {
  const g = new THREE.Mesh(new THREE.CylinderGeometry(r, r, y1 - y0, segs, 1, aberto), m);
  g.position.y = (y0 + y1) / 2;
  return g;
};
// Cilindro de altura 1 com a base em y=0 (escala em y muda a altura)
const cilBase = (r: number, m: THREE.Material) => {
  const g = new THREE.CylinderGeometry(r, r, 1, 48);
  g.translate(0, 0.5, 0);
  return new THREE.Mesh(g, m);
};
const helice = (R: number, r: number, h: number, voltas: number, m: THREE.Material) => {
  const pts: THREE.Vector3[] = [];
  const N = voltas * 24;
  for (let i = 0; i <= N; i++) {
    const u = i / N;
    pts.push(V3(Math.cos(u * voltas * Math.PI * 2) * R, u * h, Math.sin(u * voltas * Math.PI * 2) * R));
  }
  return new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), N * 3, r, 12), m);
};
const perfilLombada = (H: number) => {
  const s = new THREE.Shape();
  s.moveTo(-LARG, 0);
  for (let i = 0; i <= 24; i++) {
    const x = -LARG + (i / 24) * 2 * LARG;
    s.lineTo(x, H * 0.5 * (1 + Math.cos((Math.PI * x) / LARG)));
  }
  s.lineTo(LARG, 0);
  const g = new THREE.ExtrudeGeometry(s, { depth: 3.2, bevelEnabled: false });
  g.translate(0, 0, -1.6);
  return g;
};
const RAIO_R = 0.9;

const construir = (gl: THREE.WebGLRenderer) => {
  const pm = new THREE.PMREMGenerator(gl);
  const ambiente = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  gl.localClippingEnabled = true;
  const plano = new THREE.Plane(new THREE.Vector3(0, 0, -1), 0);
  const raiz = new THREE.Group();
  const cortar = (...ms: THREE.Material[]) => ms.forEach((m) => { m.clippingPlanes = [plano]; m.clipShadows = true; });

  // Pista com lombadas e faixas
  const mAsfalto = new THREE.MeshStandardMaterial({ color: "#2a2d36", metalness: 0.1, roughness: 0.75 });
  const pista = new THREE.Mesh(new THREE.BoxGeometry(60, 0.3, 3.2), mAsfalto);
  pista.position.y = -0.15;
  raiz.add(pista);
  const mFaixa = new THREE.MeshStandardMaterial({ color: "#e9e6da", roughness: 0.6 });
  const faixas: THREE.Mesh[] = [];
  cada(12, () => {
    const f = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.02, 0.12), mFaixa);
    f.position.set(0, 0.005, 1.35);
    raiz.add(f);
    faixas.push(f);
  });
  const mLomb = new THREE.MeshStandardMaterial({ color: "#e8b830", metalness: 0.1, roughness: 0.55, emissive: new THREE.Color("#ffb400"), emissiveIntensity: 0.08 });
  const lombadas = BUMPS.map(([, H]) => {
    const m = new THREE.Mesh(perfilLombada(H), mLomb);
    raiz.add(m);
    return m;
  });

  // Roda: pneu, aro, miolo com raios e disco de freio
  const roda = new THREE.Group();
  const mPneu = new THREE.MeshStandardMaterial({ color: "#16181d", roughness: 0.9, metalness: 0 });
  roda.add(new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.28, 24, 64), mPneu));
  const mAro = new THREE.MeshStandardMaterial({ color: "#d3d7de", metalness: 1, roughness: 0.22 });
  const aro = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.58, 0.46, 48, 1, true), mAro);
  aro.rotation.x = Math.PI / 2;
  roda.add(aro);
  const miolo = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.5, 32), mAro);
  miolo.rotation.x = Math.PI / 2;
  roda.add(miolo);
  cada(5, (i) => {
    const g = new THREE.Group();
    g.rotation.z = (i / 5) * Math.PI * 2;
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.62, 0.08), mAro);
    b.position.set(0, 0.32, 0.2);
    g.add(b);
    roda.add(g);
  });
  const disco = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.05, 40), new THREE.MeshStandardMaterial({ color: "#8c9097", metalness: 0.9, roughness: 0.4 }));
  disco.rotation.x = Math.PI / 2;
  disco.position.z = -0.1;
  roda.add(disco);
  raiz.add(roda);
  const mFerro = new THREE.MeshStandardMaterial({ color: "#5d636c", metalness: 0.75, roughness: 0.5, side: THREE.DoubleSide });
  const manga = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.9, 0.34), mFerro); // mangote ligado ao cubo
  raiz.add(manga);

  // Carroceria (só o canto do carro)
  const mPintura = new THREE.MeshPhysicalMaterial({ color: "#3b4fa8", metalness: 0.35, roughness: 0.35, clearcoat: 0.9, clearcoatRoughness: 0.1 });
  const carro = new THREE.Group();
  const baixo = new THREE.Mesh(new RoundedBoxGeometry(3.8, 0.5, 1.8, 6, 0.12), mPintura);
  baixo.position.y = 0.3;
  const cabine = new THREE.Mesh(new RoundedBoxGeometry(2.4, 0.9, 1.6, 6, 0.3), mPintura);
  cabine.position.y = 1.0;
  const vidro = new THREE.Mesh(new RoundedBoxGeometry(2.2, 0.62, 1.64, 4, 0.2), new THREE.MeshStandardMaterial({ color: "#10151f", metalness: 0.9, roughness: 0.1 }));
  vidro.position.y = 1.05;
  const placa = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.18, 1.2), mFerro);
  placa.position.y = -0.1;
  carro.add(baixo, cabine, vidro, placa);
  raiz.add(carro);

  // ---- Mola (hélice de aço) ----
  const mMola = new THREE.MeshStandardMaterial({ color: "#c33a2c", metalness: 0.65, roughness: 0.3, side: THREE.DoubleSide, emissive: new THREE.Color("#000000") });
  cortar(mMola);
  const molaG = new THREE.Group();
  molaG.add(helice(0.36, 0.045, 2.2, 8, mMola));
  raiz.add(molaG);

  // ---- Amortecedor (base na altura do cubo) ----
  const am = new THREE.Group();
  raiz.add(am);
  const mTubo = new THREE.MeshStandardMaterial({ color: "#aeb4bd", metalness: 0.85, roughness: 0.3, side: THREE.DoubleSide, emissive: new THREE.Color("#000000") });
  cortar(mTubo, mFerro);
  am.add(cilY(0.18, 0, 1.7, mTubo, 48, true));
  const capa = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.05, 48), mTubo);
  capa.position.y = -0.02;
  const topo = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.08, 48), mTubo);
  topo.position.y = 1.72;
  const olho = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.34, 20), mTubo);
  olho.rotation.x = Math.PI / 2;
  olho.position.y = -0.1;
  am.add(capa, topo, olho);
  const mOleo = new THREE.MeshPhysicalMaterial({ color: "#e0a02a", metalness: 0, roughness: 0.15, transparent: true, opacity: 0.3, emissive: new THREE.Color("#b86a00"), emissiveIntensity: 0.1, depthWrite: false });
  cortar(mOleo);
  const oleo = cilBase(0.165, mOleo);
  am.add(oleo);
  const mGas = new THREE.MeshPhysicalMaterial({ color: "#6fc4ff", metalness: 0, roughness: 0.2, transparent: true, opacity: 0.4, emissive: new THREE.Color("#000000"), depthWrite: false });
  cortar(mGas);
  const gas = cilBase(0.165, mGas);
  am.add(gas);
  const flutua = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.05, 48), mFerro);
  am.add(flutua);
  // Pistão com furos
  const mPist = new THREE.MeshStandardMaterial({ color: "#f2f4f8", metalness: 0.55, roughness: 0.35, emissive: new THREE.Color("#000000"), side: THREE.DoubleSide });
  cortar(mPist);
  const pistao = new THREE.Group();
  pistao.add(new THREE.Mesh(new THREE.CylinderGeometry(0.168, 0.168, 0.12, 48), mPist));
  const mFuro = new THREE.MeshBasicMaterial({ color: "#07080c" });
  cada(8, (i) => {
    const a = (i / 8) * Math.PI * 2 + 0.2;
    const f = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.13, 12), mFuro);
    f.position.set(Math.cos(a) * 0.1, 0, Math.sin(a) * 0.1);
    pistao.add(f);
  });
  am.add(pistao);
  const mHaste = new THREE.MeshStandardMaterial({ color: "#f2f4f8", metalness: 0.5, roughness: 0.3, emissive: new THREE.Color("#000000") });
  const haste = cilBase(0.045, mHaste);
  am.add(haste);

  // Seta da mão que aperta o canto do carro
  const seta = new THREE.Group();
  const mSeta = new THREE.MeshBasicMaterial({ color: "#12d6ff", transparent: true, toneMapped: false });
  const corpoS = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.9, 20), mSeta);
  corpoS.position.y = 0.55;
  const pontaS = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.45, 24), mSeta);
  pontaS.rotation.x = Math.PI;
  pontaS.position.y = 0;
  seta.add(corpoS, pontaS);
  raiz.add(seta);

  // Chão e cúpula
  const chao = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), new THREE.MeshStandardMaterial({ color: "#0b0d17", metalness: 0.2, roughness: 0.8 }));
  chao.rotation.x = -Math.PI / 2;
  chao.position.y = -0.31;
  raiz.add(chao);
  const cupula = new THREE.Mesh(new THREE.SphereGeometry(60, 48, 24), new THREE.MeshBasicMaterial({ map: fundoEstudio(), side: THREE.BackSide, fog: false, toneMapped: false }));
  raiz.add(cupula);

  // Luzes
  const hemi = new THREE.HemisphereLight("#ffffff", "#2b2440", 1.1);
  const sol = new THREE.DirectionalLight("#ffffff", 2.6);
  raiz.add(hemi, sol);
  aplicarVisual3d(raiz, { sol: [5, 10, 8], alvo: [0, 2, 0], area: 7, raioMax: 0.03 });
  const contra = new THREE.DirectionalLight("#7fb6ff", 2.2);
  contra.position.set(-3, 6, -9);
  const roxa = new THREE.PointLight("#8b3dff", 6, 14, 1.6);
  roxa.position.set(-5, 1, 5);
  const brasa = new THREE.PointLight("#ff6a1a", 0, 4, 2);
  brasa.position.set(0.6, 2, 0.8);
  raiz.add(contra, contra.target, roxa, brasa);
  seta.traverse((o) => { (o as THREE.Mesh).castShadow = false; });
  [oleo, gas].forEach((o) => { o.castShadow = false; });

  // Partículas
  const tex = texPonto();
  const poeira = pontos(120, 0.05, tex, true);
  const pOleo = pontos(120, 0.04, tex, true);
  const pGota = pontos(40, 0.07, tex, true);
  raiz.add(poeira.obj, pOleo.obj, pGota.obj);

  const destaques = { mola: [mMola], amortecedor: [mTubo, mHaste], pistao: [mPist], gas: [mGas] } as Record<string, THREE.MeshStandardMaterial[]>;
  return { raiz, plano, roda, manga, carro, molaG, mMola, am, mTubo, oleo, mOleo, gas, mGas, flutua, pistao, haste, seta, mSeta, faixas, lombadas, brasa, poeira, pOleo, pGota, destaques, ambiente };
};
type Mundo = ReturnType<typeof construir>;

const realce: [string, number, number][] = [
  ["mola", T.mola, T.mola + 2.8],
  ["amortecedor", T.amortecedor, T.amortecedor + 2.6],
  ["pistao", T.pistao, T.pistao + 2.4],
  ["gas", T.gas, T.gas + 3],
];

const frac = (x: number) => x - Math.floor(x);

const atualizar = (m: Mundo, t: number) => {
  const wy = roda_y(t);
  const zb = corpo_y(t);
  const xv = vel(t);
  const rel = desl(t);
  m.plano.constant = 0.02 + 6 * corte(t);
  // Pista, lombadas e faixas em movimento
  m.lombadas.forEach((l, i) => {
    const x = V * (BUMPS[i][0] - t);
    l.position.x = x;
    l.visible = Math.abs(x) < 16;
  });
  m.faixas.forEach((f, i) => {
    f.position.x = ((((i * 5 - t * V) % 60) + 60) % 60) - 30;
  });
  // Roda, mangote, carroceria
  m.roda.position.set(0, wy, 0);
  m.roda.rotation.z = -(V * t) / RAIO_R;
  m.manga.position.set(0, wy + 0.5, 0);
  m.carro.position.y = zb + 0.15;
  // Mola: do cubo até a carroceria
  const base = wy + 0.3;
  m.molaG.position.y = base;
  m.molaG.scale.y = (zb - base) / 2.2;
  // Amortecedor
  const e = entra(t);
  m.am.visible = e > 0.001;
  m.am.position.set(3.2 * (1 - e) * (1 - e), wy + 0.1, 0);
  const alto = zb - (wy + 0.1); // altura da carroceria em relação à base do tubo
  const pLocal = alto - 1.3; // o pistão fica 1,3 abaixo da carroceria
  m.pistao.position.y = pLocal;
  m.haste.position.y = pLocal;
  m.haste.scale.y = alto - pLocal;
  const nivel = oleoNivel(t);
  const flut = 0.42 + 0.08 * (rel / 0.55);
  m.flutua.position.y = flut;
  m.gas.position.y = 0.02;
  m.gas.scale.y = flut - 0.02;
  const topoOleo = 0.5 + 1.15 * nivel;
  m.oleo.position.y = flut + 0.025;
  m.oleo.scale.y = Math.max(0.01, topoOleo - flut - 0.025);
  // Calor no tubo
  const q = calor(t);
  m.mTubo.emissive.set("#ff4a10");
  m.mTubo.emissiveIntensity = 0.02 + 0.55 * q;
  m.brasa.intensity = 3.5 * q * e;
  m.brasa.position.set(0.6, wy + 1.0, 0.8);
  // Peça citada acende
  Object.values(m.destaques).flat().forEach((x) => { if (x !== m.mTubo) x.emissive.setRGB(0, 0, 0); });
  realce.forEach(([k, a0, a1]) => {
    const s = janela(t, a0, a0 + 0.35, a1 - 0.5, a1);
    if (s <= 0) return;
    m.destaques[k].forEach((x) => {
      if (x === m.mTubo) x.emissive.lerp(MARCA, s);
      else x.emissive.copy(MARCA).multiplyScalar(0.7 * s);
    });
  });
  // Seta da mão (aperta o canto do carro)
  const sv = empurra(t) / 24;
  const vis = janela(t, T.aperte - 0.1, T.aperte + 0.3, T.solte - 0.1, T.solte + 0.3);
  m.seta.visible = vis > 0.01;
  m.mSeta.opacity = vis;
  m.seta.position.set(1.4, zb + 1.5 + 0.3 * (1 - sv), 0.0);

  // Óleo passando pelos furos do pistão: o deslocamento relativo move as partículas
  const vo = janela(t, L(6) + 1.8, L(6) + 2.4, L(11) - 0.4, L(11) + 0.2) * e;
  const cima = wy + 0.1 + pLocal;
  cada(m.pOleo.n, (i) => {
    const k = frac(i * 0.618 - rel * 2.4);
    const ring = 0.06 + 0.09 * frac(i * 0.37);
    const f = 0.35 + 0.65 * Math.abs(2 * k - 1);
    const a = i * 2.399;
    m.pOleo.p.setXYZ(i, Math.cos(a) * ring * f, cima + (k - 0.5) * 1.1, Math.sin(a) * ring * f);
    const b = vo * Math.min(1, 0.25 + Math.abs(xv) * 0.6) * (1 - Math.pow(Math.abs(2 * k - 1), 3));
    m.pOleo.c.setXYZ(i, b, b * (0.62 - 0.35 * q), b * 0.1);
  });
  m.pOleo.p.needsUpdate = m.pOleo.c.needsUpdate = true;
  // Gotas de óleo vazando do retentor
  const vz = vaza(t);
  cada(m.pGota.n, (i) => {
    const k = frac(i * 0.618 + t * 0.55 * (0.6 + 0.4 * frac(i * 0.37)));
    const x0 = 0.17 * Math.cos(i * 2.1);
    const z0 = 0.17 * Math.sin(i * 2.1);
    m.pGota.p.setXYZ(i, x0 + 0.25 * (frac(i * 0.7) - 0.5), wy + 1.8 - k * k * 2.0, z0 + 0.12);
    const b = vz * (1 - k) * (i % 3 === 0 ? 1 : 0.5);
    m.pGota.c.setXYZ(i, 0.95 * b, 0.55 * b, 0.05 * b);
  });
  m.pGota.p.needsUpdate = m.pGota.c.needsUpdate = true;
  // Poeira do estúdio
  cada(m.poeira.n, (i) => {
    const x = -6 + ((i * 0.618 * 13.7) % 12);
    const y = -0.2 + ((i * 0.37 * 7.1 + t * 0.05 * (1 + (i % 3))) % 7);
    const z = -3 + ((i * 0.913 * 5.3) % 7);
    m.poeira.p.setXYZ(i, x + 0.15 * Math.sin(t * 0.4 + i), y, z);
    const b = 0.16 + 0.1 * Math.sin(i * 1.7 + t);
    m.poeira.c.setXYZ(i, b * 0.8, b * 0.8, b);
  });
  m.poeira.p.needsUpdate = m.poeira.c.needsUpdate = true;
};

const Cena3D: React.FC<{ t: number }> = ({ t }) => {
  const { gl, scene, camera: cam, size } = useThree();
  const m = useMemo(() => construir(gl), [gl]);
  const composer = useMemo(() => {
    const c = compositor3d(gl, scene, cam, size, 0.4);
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = 0.85;
    scene.environment = m.ambiente;
    return c;
  }, [gl, scene, cam, size, m]);
  scene.environmentIntensity = 0.45;
  const c = estado(t);
  const pc = cam as THREE.PerspectiveCamera;
  pc.position.copy(c.p);
  pc.up.copy(c.up);
  pc.fov = c.fov;
  pc.near = 0.05;
  pc.far = 200;
  pc.lookAt(c.l);
  pc.updateProjectionMatrix();
  atualizar(m, t);
  focar(composer, c.p.distanceTo(c.l));
  useFrame(() => composer.render(), 1);
  return <primitive object={m.raiz} />;
};

const ETIQUETAS: Et[] = [
  [T.mola + 0.1, T.mola + 2.8, "mola", (t) => [0.36, (roda_y(t) + 0.3 + corpo_y(t)) / 2, 0.1]],
  [T.amortecedor + 0.1, T.amortecedor + 2.6, "amortecedor", (t) => [0.18, roda_y(t) + 0.9, 0.1]],
  [T.pistao + 0.1, T.pistao + 2.4, "pistão", (t) => [0.17, corpo_y(t) - 1.3, 0.05]],
  [T.furos + 0.1, T.furos + 2.6, "furos", (t) => [0.1, corpo_y(t) - 1.3, 0.06]],
  [T.calor + 0.1, T.calor + 2.6, "calor", (t) => [0.18, roda_y(t) + 0.7, 0.1]],
  [T.gas + 0.1, T.gas + 2.8, "gás", (t) => [0.0, roda_y(t) + 0.3, 0.05]],
  [T.vaza + 0.1, T.vaza + 2.4, "óleo vaza", (t) => [0.18, roda_y(t) + 1.6, 0.17]],
];

const Video: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  const c = estado(t);
  return (
    <AbsoluteFill style={{ background: "#0b0d12" }}>
      <ThreeCanvas width={width} height={height} style={{ position: "absolute" }} shadows gl={{ antialias: true }}>
        <Cena3D t={t} />
      </ThreeCanvas>
      <Capa t={t} ate={4.0} a="SEM AMORTECEDOR" b="QUICA" />
      <Etiqueta t={t} lista={ETIQUETAS} cam={c} />
      <Numero t={t} de={T.trezentos - 0.1} ate={T.trezentos + 2.2} valor="300 kg" unidade="em cada roda" />
      <Assinatura t={t} de={T.solte + 4.8} a="A SUSPENSÃO" />
      <LegendaCurta t={t} blocos={blocos} />
      <Escuro t={t} cortes={cortesDe(CENAS)} fim={DURACAO + 1} />
      <Audios volume={0.2} />
    </AbsoluteFill>
  );
};
export const RemotionRoot: React.FC = () => <Composition id="Video" component={Video} durationInFrames={Math.round(DURACAO * 30)} fps={30} width={1080} height={1920} />;
