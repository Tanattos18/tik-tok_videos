import { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, Composition, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useFrame, useThree } from "@react-three/fiber";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { fazerCamera, cortesDe, type Cena } from "../../../base/camera";
import { janela, liso, quando } from "../../../base/mat";
import { cada, pontos, texPonto } from "../../../base/tres";
import { aplicarVisual3d, compositor3d, focar } from "../../../base/visual3d";
import { Audios, Escuro } from "../../../base/ui";
import { Assinatura, Capa, Etiqueta, LegendaCurta, Numero, blocosCurtos, fundoEstudio, type Et, type Palavra } from "../../../base/tela";
import { criarCarro } from "../../../base/biblioteca/carro";
import transcript from "../public/transcript.json";

// Carro elétrico em raio-X (carro da biblioteca; 1 unidade ≈ 10 cm, frente em -z, tração traseira):
// bateria no assoalho, inversor, motor com rotor e redução fixa, frenagem regenerativa. Tudo deriva de t.
const DURACAO = 80;
const palavras = transcript as Palavra[];
const blocos = blocosCurtos(palavras);
// Início de cada linha da narração
const LINHAS = [0.2, 4.607, 8.251, 10.32, 16.197, 21.774, 26.98, 33.32, 38.699, 44.218, 49.088, 55.023, 59.106, 65.412, 70.166, 73.474];
const L = (i: number) => LINHAS[i];
const P = (w: string, linha: number) => quando(palavras, w, L(linha) - 0.05);
const T = {
  tonelada: P("meia", 0),
  bateria: P("bateria", 3),
  celulas: P("células", 3),
  volts: P("volts", 3),
  assoalho: P("assoalho", 4),
  continua: P("contínua", 5),
  inversor: P("inversor", 6),
  milhares: P("milhares", 6),
  ondas: P("ondas", 7),
  campo: P("campo", 8),
  rotor: P("rotor", 8),
  hora: P("hora", 9),
  engrenagens: P("engrenagens", 10),
  pe: P("pé", 11),
  gerador: P("gerador", 12),
  freia: P("freia", 13),
  pastilhas: P("pastilhas", 13),
  freio: P("freio", 14),
};

// Velocidade (voltas da roda por segundo, visual) e energia
const rev = (t: number) => 0.5 + 1.1 * liso(t, T.hora - 0.3, T.hora + 1.3) - 1.1 * liso(t, T.pe + 0.2, T.pe + 4.2) + 0.05 * liso(t, L(13) + 2, L(14));
const regen = (t: number) => janela(t, T.pe + 0.3, T.pe + 1.0, L(14) + 1.5, L(14) + 3.2);
const PASSO = 1 / 240;
const integrar = (f: (t: number) => number) => {
  const n = Math.ceil(DURACAO / PASSO) + 2;
  const a = new Float64Array(n);
  for (let i = 1; i < n; i++) a[i] = a[i - 1] + f((i - 0.5) * PASSO) * PASSO;
  return (t: number) => a[Math.min(n - 1, Math.max(0, Math.round(t / PASSO)))];
};
const voltas = integrar(rev); // voltas da roda
const fluxo = integrar((t) => (0.35 + 0.8 * rev(t)) * (1 - 2 * regen(t))); // posição das partículas de energia (volta atrás na regeneração)
const raiox = (t: number) => janela(t, L(1) + 2.2, L(2) + 1.0, L(15) - 0.3, L(15) + 1.6);
const ondas = (t: number) => janela(t, T.ondas - 0.3, T.ondas + 0.4, L(8) - 0.3, L(8) + 0.2);

const CENAS: Cena[] = [
  {
    cena: 1,
    ks: [
      [0, 22, 24, -58, 0, 2, 0, 38],
      [L(1), 32, 26, -48, 0, 2, 0, 38],
      [L(2), 32, 30, -36, 0, 2, 0, 38],
      [L(2) + 1.6, 16, 30, 24, 0, 1, 2, 38],
      [L(3) - 0.2, 6, 40, 20, 0, 1, 1, 38],
    ],
  },
  {
    cena: 2,
    up: [0, 0, -1],
    ks: [
      [L(3), 0, 46, 0.5, 0, 0, 0, 38],
      [T.celulas - 0.4, 0, 44, 1, 0, 0, 0, 38],
      [T.celulas + 0.6, 3, 20, 4, 3, 1, -1, 38],
      [T.volts - 0.1, 3, 17, 4, 3, 1, -1, 38],
      [T.volts + 0.8, 0, 46, 0.5, 0, 0, 0, 38],
      [L(4) - 0.1, 0, 48, 0.5, 0, 0, 0, 38],
    ],
  },
  {
    cena: 3,
    ks: [
      [L(4), 46, 8, -26, 0, 1.6, 0, 38],
      [T.assoalho, 44, 6, -18, 0, 1.6, 0, 38],
      [L(5) - 0.1, 40, 5, -10, 0, 1.6, 0, 38],
    ],
  },
  {
    cena: 4,
    ks: [
      [L(5), 24, 30, -8, 0, 3, 6, 38],
      [T.continua, 20, 26, -2, 0, 3, 7, 38],
      [L(6) - 0.1, 16, 22, 6, 0, 3, 8, 38],
      [T.inversor, 11, 16, 0, 0, 5, 7, 38],
      [T.milhares + 1.4, 9, 15, 4, 0, 5, 7, 38],
      [L(7) - 0.1, 10, 16, 3, 0, 5, 7, 38],
    ],
  },
  {
    cena: 5,
    ks: [
      [L(7), 24, 20, 2, 0, 6, 9, 38],
      [T.ondas, 20, 20, 0, 0, 7, 8, 38],
      [L(8) - 0.2, 18, 18, 4, 0, 6, 9, 38],
    ],
  },
  {
    cena: 6,
    ks: [
      [L(8), 16, 15, 28, 0, 5.4, 13, 38],
      [T.campo, 13, 13, 26, 0, 5.4, 13, 38],
      [T.rotor, 10, 10, 24, 0, 5.4, 13, 38],
      [L(9) - 0.1, 11, 11, 25, 0, 5.4, 13, 38],
    ],
  },
  {
    cena: 7,
    ks: [
      [L(9), 22, 8, 36, 0, 3.5, 13, 38],
      [T.hora + 0.6, 24, 9, 32, 0, 3.5, 13, 38],
      [L(10) - 0.1, 22, 8, 30, 0, 3.5, 13, 38],
    ],
  },
  {
    cena: 8,
    ks: [
      [L(10), 12, 12, 22, 3, 4.4, 13, 38],
      [T.engrenagens, 10, 10, 20, 3, 4.4, 13, 38],
      [L(11) - 0.1, 11, 11, 21, 3, 4.4, 13, 38],
    ],
  },
  {
    cena: 9,
    ks: [
      [L(11), 20, 36, 30, 0, 1, 2, 38],
      [T.gerador, 14, 30, 24, 0, 2, 4, 38],
      [L(12) + 0.6, 12, 22, 18, 0, 3, 8, 38],
      [L(13) - 0.1, 22, 38, 26, 0, 1, 2, 38],
    ],
  },
  {
    cena: 10,
    ks: [
      [L(13), -20, 5, -3, -7.4, 3.1, -13, 38],
      [T.pastilhas, -17, 5.5, -9, -7.4, 3.1, -13, 38],
      [L(14) - 0.1, -16, 5, -11, -7.4, 3.1, -13, 38],
    ],
  },
  {
    cena: 11,
    ks: [
      [L(14), 18, 22, 30, 0, 1, 4, 38],
      [L(15), 22, 24, -58, 0, 2, 0, 38],
      [DURACAO - 0.5, 22, 24, -58, 0, 2, 0, 38],
      [DURACAO, 22, 24, -58, 0, 2, 0, 38],
    ],
  },
];
const estado = fazerCamera(CENAS);

// ---------- Peças ----------
const MARCA = new THREE.Color("#3b6bff");
const FASES = ["#12d6ff", "#8b3dff", "#ffd23d"];
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const tubo = (pts: THREE.Vector3[], r: number, m: THREE.Material, segs = 40) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, "centripetal"), segs, r, 14), m);
const cilX = (r: number, x0: number, x1: number, m: THREE.Material, segs = 40, aberto = false) => {
  const g = new THREE.Mesh(new THREE.CylinderGeometry(r, r, x1 - x0, segs, 1, aberto), m);
  g.rotation.z = Math.PI / 2;
  g.position.x = (x0 + x1) / 2;
  return g;
};
const engrenagem = (r: number, n: number, larg: number, m: THREE.Material) => {
  const g = new THREE.Group();
  g.add(cilX(r, -larg / 2, larg / 2, m, 48));
  cada(n, (i) => {
    const a = (i / n) * Math.PI * 2;
    const d = new THREE.Mesh(new THREE.BoxGeometry(larg, 0.36, 0.34), m);
    d.position.set(0, Math.cos(a) * (r + 0.1), Math.sin(a) * (r + 0.1));
    d.rotation.x = a;
    g.add(d);
  });
  return g;
};
const RY = 5.6; // altura do eixo do motor
const MZ = 13; // z do eixo traseiro
const BAT_Y = 1.1;
const MOD_X = [-2.85, 2.85];
const MOD_Z = [-7.4, -3.7, 0, 3.7, 7.4];
const CEL_X = 12;
const CEL_Z = 7;
const CABO_A = [V(0, 1.6, 8.2), V(0, 2.6, 9.0), V(0, 3.5, 8.9), V(0, 4.4, 8.4)];
const CABO_B = [0, 1, 2].map((k) => [V((k - 1) * 1.2, 5.2, 8.4), V((k - 1) * 1.2, 5.5, 9.5), V((k - 1) * 0.8, RY, 10.5)]);
const amostrar = (pts: THREE.Vector3[], n = 400) => new THREE.CatmullRomCurve3(pts, false, "centripetal").getSpacedPoints(n);
const trilhas = [0, 1, 2].map((k) => {
  const a = amostrar(CABO_A, 200);
  const b = amostrar(CABO_B[k], 120);
  const tudo = [...a, ...b.slice(1)];
  return { pts: tudo, corte: a.length / tudo.length };
});

const construir = (gl: THREE.WebGLRenderer) => {
  const pm = new THREE.PMREMGenerator(gl);
  const ambiente = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  const raiz = new THREE.Group();
  const carro = criarCarro({ cor: "#2f5cff" });
  raiz.add(carro.g);
  // Carroceria que fica transparente no raio-X
  const mats: { m: THREE.Material; op: number }[] = [];
  const vistos = new Set<THREE.Material>();
  carro.corpo.traverse((o) => {
    const me = o as THREE.Mesh;
    if (!me.isMesh) return;
    const m = me.material as THREE.Material;
    if (vistos.has(m)) return;
    vistos.add(m);
    m.transparent = true;
    mats.push({ m, op: m.opacity });
  });

  // ---- Bateria no assoalho: caixa, módulos, células com tampa que brilha ----
  const bat = new THREE.Group();
  const mCaixa = new THREE.MeshStandardMaterial({ color: "#2b3140", metalness: 0.8, roughness: 0.4 });
  bat.add(new THREE.Mesh(new THREE.BoxGeometry(11.8, 0.16, 19.2), mCaixa).translateY(0.62));
  [-1, 1].forEach((s) => bat.add(new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.0, 19.2), mCaixa).translateX(s * 5.9).translateY(1.1)));
  [-1, 1].forEach((s) => bat.add(new THREE.Mesh(new THREE.BoxGeometry(11.8, 1.0, 0.16), mCaixa).translateZ(s * 9.6).translateY(1.1)));
  const mModulo = new THREE.MeshPhysicalMaterial({ color: "#3a4560", metalness: 0.3, roughness: 0.3, transparent: true, opacity: 0.3, depthWrite: false });
  const mCelula = new THREE.MeshStandardMaterial({ color: "#8d9bb5", metalness: 0.9, roughness: 0.3 });
  const mTampa = new THREE.MeshBasicMaterial({ color: "#ffffff", toneMapped: false });
  const nCel = MOD_X.length * MOD_Z.length * CEL_X * CEL_Z;
  const celulas = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.17, 0.17, 0.8, 12), mCelula, nCel);
  const tampas = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.12, 0.12, 0.05, 12), mTampa, nCel);
  const cx: number[] = [];
  const cz: number[] = [];
  const dm = new THREE.Object3D();
  let n = 0;
  MOD_X.forEach((mx) =>
    MOD_Z.forEach((mz) => {
      bat.add(new THREE.Mesh(new THREE.BoxGeometry(5.0, 0.9, 3.4), mModulo).translateX(mx).translateY(1.12).translateZ(mz));
      cada(CEL_X, (i) =>
        cada(CEL_Z, (j) => {
          const x = mx + (i - (CEL_X - 1) / 2) * 0.4;
          const z = mz + (j - (CEL_Z - 1) / 2) * 0.46;
          dm.position.set(x, BAT_Y + 0.05, z);
          dm.updateMatrix();
          celulas.setMatrixAt(n, dm.matrix);
          dm.position.set(x, BAT_Y + 0.47, z);
          dm.updateMatrix();
          tampas.setMatrixAt(n, dm.matrix);
          tampas.setColorAt(n, new THREE.Color("#ffffff"));
          cx.push(x);
          cz.push(z);
          n++;
        }),
      );
    }),
  );
  bat.add(celulas, tampas);
  // O 'aplicarVisual3d' só arredonda caixas; instâncias ficam como estão
  raiz.add(bat);

  // ---- Inversor ----
  const mInv = new THREE.MeshPhysicalMaterial({ color: "#aeb6c2", metalness: 0.8, roughness: 0.3, transparent: true, opacity: 0.32, depthWrite: false });
  const mAlu = new THREE.MeshStandardMaterial({ color: "#c9ced6", metalness: 0.85, roughness: 0.3 });
  const inv = new THREE.Group();
  inv.add(new THREE.Mesh(new THREE.BoxGeometry(5.4, 2.4, 3.6), mInv));
  cada(7, (i) => inv.add(new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.5, 0.18), mAlu).translateY(1.5).translateZ(-1.5 + i * 0.5)));
  const chaves: THREE.MeshStandardMaterial[] = [];
  cada(6, (i) => {
    const m = new THREE.MeshStandardMaterial({ color: "#232733", metalness: 0.2, roughness: 0.5, emissive: new THREE.Color("#12d6ff"), emissiveIntensity: 0 });
    chaves.push(m);
    inv.add(new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.5, 1.1), m).translateX(-1.6 + (i % 3) * 1.6).translateY(-0.4).translateZ(i < 3 ? -0.8 : 0.8));
  });
  inv.position.set(0, 4.8, 6.6);
  raiz.add(inv);

  // ---- Cabos de alta tensão ----
  const mCaboA = new THREE.MeshStandardMaterial({ color: "#e0701a", roughness: 0.5 });
  raiz.add(tubo(CABO_A, 0.22, mCaboA, 30));
  [0, 1, 2].forEach((k) => raiz.add(tubo(CABO_B[k], 0.15, new THREE.MeshStandardMaterial({ color: FASES[k], roughness: 0.5, emissive: new THREE.Color(FASES[k]), emissiveIntensity: 0.25 }), 24)));

  // ---- Motor: carcaça aberta, bobinas do estator, rotor com ímãs, eixo e redução ----
  const motor = new THREE.Group();
  motor.position.set(0, RY, MZ);
  const mCarc = new THREE.MeshPhysicalMaterial({ color: "#aeb6c2", metalness: 0.7, roughness: 0.35, transparent: true, opacity: 0.3, depthWrite: false, side: THREE.DoubleSide });
  motor.add(cilX(2.5, -2.3, 2.3, mCarc, 56));
  cada(2, (i) => motor.add(new THREE.Mesh(new THREE.CylinderGeometry(2.5, 2.5, 0.12, 56), mCarc).rotateZ(Math.PI / 2).translateY(i ? 2.3 : -2.3)));
  const bobinas: THREE.MeshStandardMaterial[] = [];
  cada(6, (k) => {
    const m = new THREE.MeshStandardMaterial({ color: "#3a2a1a", metalness: 0.6, roughness: 0.4, emissive: new THREE.Color(FASES[k % 3]), emissiveIntensity: 0.1 });
    bobinas.push(m);
    const a = (k * Math.PI) / 3;
    const b = new THREE.Mesh(new THREE.BoxGeometry(3.7, 0.7, 1.15), m);
    b.position.set(0, Math.cos(a) * 2.0, Math.sin(a) * 2.0);
    b.rotation.x = a;
    motor.add(b);
  });
  const mRotor = new THREE.MeshStandardMaterial({ color: "#d3d7de", metalness: 1, roughness: 0.22 });
  const rotor = new THREE.Group();
  rotor.add(cilX(1.35, -1.9, 1.9, mRotor, 48));
  rotor.add(cilX(0.35, -2.2, 3.3, mRotor, 24));
  const mIma = [new THREE.MeshStandardMaterial({ color: "#d83a3a", metalness: 0.4, roughness: 0.4 }), new THREE.MeshStandardMaterial({ color: "#3a6bd8", metalness: 0.4, roughness: 0.4 })];
  cada(8, (k) => {
    const a = (k * Math.PI) / 4;
    const b = new THREE.Mesh(new THREE.BoxGeometry(3.7, 0.38, 1.0), mIma[k % 2]);
    b.position.set(0, Math.cos(a) * 1.42, Math.sin(a) * 1.42);
    b.rotation.x = a;
    rotor.add(b);
  });
  motor.add(rotor);
  raiz.add(motor);
  // Eixo traseiro, engrenagens da redução fixa
  const mFerro = new THREE.MeshStandardMaterial({ color: "#8d949f", metalness: 0.9, roughness: 0.3 });
  const eixo = cilX(0.3, -7.4, 7.4, mFerro, 20);
  eixo.position.set(0, 3.1, MZ);
  raiz.add(eixo);
  const g1 = engrenagem(0.8, 8, 0.8, mFerro);
  g1.position.set(3.0, RY, MZ);
  const g2 = engrenagem(1.7, 17, 0.8, mFerro);
  g2.position.set(3.0, 3.1, MZ);
  const caixaRed = new THREE.MeshPhysicalMaterial({ color: "#aeb6c2", metalness: 0.7, roughness: 0.35, transparent: true, opacity: 0.2, depthWrite: false });
  const red = new THREE.Mesh(new THREE.BoxGeometry(1.5, 5.8, 4.6), caixaRed);
  red.position.set(3.0, 4.3, MZ);
  raiz.add(g1, g2, red);

  // ---- Chão com faixas que correm, e fundo ----
  const chao = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.MeshStandardMaterial({ color: "#12151f", metalness: 0.35, roughness: 0.5 }));
  chao.rotation.x = -Math.PI / 2;
  chao.position.y = -0.02;
  raiz.add(chao);
  const mFaixa = new THREE.MeshStandardMaterial({ color: "#8b3dff", emissive: new THREE.Color("#8b3dff"), emissiveIntensity: 0.5, roughness: 0.6 });
  const NF = 16;
  const faixas = new THREE.InstancedMesh(new THREE.BoxGeometry(0.5, 0.04, 6), mFaixa, NF * 2);
  raiz.add(faixas);
  const cupula = new THREE.Mesh(new THREE.SphereGeometry(110, 48, 24), new THREE.MeshBasicMaterial({ map: fundoEstudio(), side: THREE.BackSide, fog: false, toneMapped: false }));
  raiz.add(cupula);

  // ---- Luzes ----
  const hemi = new THREE.HemisphereLight("#ffffff", "#2b2440", 1.1);
  const sol = new THREE.DirectionalLight("#ffffff", 2.4);
  raiz.add(hemi, sol);
  aplicarVisual3d(raiz, { sol: [24, 60, 30], alvo: [0, 0, 0], area: 34, raioMax: 0.03 });
  const contra = new THREE.DirectionalLight("#7fb6ff", 2.0);
  contra.position.set(-20, 30, -40);
  const roxa = new THREE.PointLight("#8b3dff", 40, 70, 1.6);
  roxa.position.set(-22, 8, 14);
  const luzBat = new THREE.PointLight("#12d6ff", 6, 20, 1.8);
  luzBat.position.set(0, 3, 0);
  raiz.add(contra, contra.target, roxa, luzBat);
  chao.receiveShadow = true;
  [celulas, tampas, faixas].forEach((o) => { o.castShadow = false; });

  // ---- Partículas ----
  const tex = texPonto();
  const poeira = pontos(160, 0.2, tex, true);
  const pEn = pontos(420, 0.28, tex, true);
  const pOnda = pontos(210, 0.3, tex, true);
  raiz.add(poeira.obj, pEn.obj, pOnda.obj);

  const destaques = {
    bateria: [mModulo],
    inversor: [mInv],
    motor: [mCarc],
    rotor: [mRotor],
    engrenagens: [mFerro],
  } as Record<string, THREE.MeshStandardMaterial[]>;
  return { raiz, carro, mats, bat, celulas, tampas, mTampa, cx, cz, chaves, bobinas, rotor, g1, g2, inv, faixas, luzBat, poeira, pEn, pOnda, destaques, mInv, mCarc, mModulo, mCaixa, ambiente };
};
type Mundo = ReturnType<typeof construir>;

const realce: [string, number, number][] = [
  ["bateria", T.bateria, T.volts + 2.4],
  ["inversor", T.inversor, T.inversor + 5],
  ["motor", T.campo - 1.8, T.campo + 4.8],
  ["rotor", T.rotor, T.rotor + 3.5],
  ["engrenagens", T.engrenagens, T.engrenagens + 3.5],
];

const frac = (x: number) => x - Math.floor(x);
const jit = (i: number, s: number) => [Math.sin(i * 12.9898) * s, Math.sin(i * 78.233) * s, Math.sin(i * 39.425) * s];
const cor = new THREE.Color();
const dm = new THREE.Object3D();

const atualizar = (m: Mundo, t: number) => {
  const rx = raiox(t);
  const rg = regen(t);
  const va = voltas(t) * Math.PI * 2;
  // Carroceria some no raio-X (a lanterna de freio fica)
  m.mats.forEach(({ m: mt, op }) => {
    mt.opacity = op * (1 - 0.9 * rx);
    mt.depthWrite = rx < 0.05;
  });
  m.carro.mFreio.emissiveIntensity = 0.4 + 2.2 * rg;
  m.carro.rodas.forEach((r) => (r.gira.rotation.x = -va));
  // Motor e redução: rotor gira 17/8 da roda
  const relacao = 17 / 8;
  m.rotor.rotation.x = va * relacao;
  m.g1.rotation.x = va * relacao;
  m.g2.rotation.x = -va;
  const campo = va * relacao + 0.5;
  m.bobinas.forEach((b, k) => {
    const x = 0.5 + 0.5 * Math.cos(campo - (k * Math.PI) / 3);
    b.emissiveIntensity = 0.1 + 2.0 * x ** 3;
  });
  // Inversor liga e desliga rápido
  const ativo = janela(t, T.inversor - 0.2, T.inversor + 0.4, T.milhares + 3.8, T.milhares + 4.4);
  m.chaves.forEach((c, i) => {
    const pisca = Math.sin(t * 38 + i * 2.1) > 0 ? 1 : 0.15;
    c.emissiveIntensity = 0.1 + 1.6 * ativo * pisca;
    c.emissive.set(FASES[i % 3]);
  });
  // Células: onda de carga corre pelo pacote; ciano ao descarregar, verde ao recuperar
  const pulsoCel = janela(t, T.celulas - 0.2, T.celulas + 0.4, T.volts + 2.2, T.volts + 2.8);
  cada(m.cx.length, (i) => {
    const w = 0.5 + 0.5 * Math.sin(m.cz[i] * 0.55 - t * 3.0 * (1 - 2 * rg) + m.cx[i] * 0.3);
    const b = 0.32 + 0.4 * w * (0.4 + pulsoCel) + 0.25 * rg;
    if (rg > 0.05) cor.setRGB(0.15 * b, 1.0 * b, 0.35 * b);
    else cor.setRGB(0.07 * b, 0.8 * b, 1.0 * b);
    m.tampas.setColorAt(i, cor);
  });
  if (m.tampas.instanceColor) m.tampas.instanceColor.needsUpdate = true;
  m.luzBat.color.set(rg > 0.2 ? "#2bff8a" : "#12d6ff");
  m.luzBat.intensity = 3 + 8 * janela(t, T.bateria, T.bateria + 0.5, T.volts + 2, T.volts + 3) + 8 * rg;
  // Peça citada acende
  Object.values(m.destaques).flat().forEach((x) => x.emissive.setRGB(0, 0, 0));
  realce.forEach(([k, a0, a1]) => {
    const s = janela(t, a0, a0 + 0.35, a1 - 0.5, a1);
    if (s <= 0) return;
    m.destaques[k].forEach((x) => x.emissive.copy(MARCA).multiplyScalar(0.7 * s));
  });
  // Opacidade do inversor, módulos e carcaça: mais fortes quando citados
  m.mInv.opacity = 0.3 + 0.2 * janela(t, T.inversor, T.inversor + 0.4, T.inversor + 5, T.inversor + 5.5);
  // Faixas do chão correm para trás
  const dist = voltas(t) * 19.5;
  cada(32, (i) => {
    const lado = i < 16 ? -1 : 1;
    const k = i % 16;
    const z = ((((k * 12 + dist) % 192) + 192) % 192) - 96;
    dm.position.set(lado * 20, 0.02, z);
    dm.updateMatrix();
    m.faixas.setMatrixAt(i, dm.matrix);
  });
  m.faixas.instanceMatrix.needsUpdate = true;
  // Energia pelos cabos: laranja para o motor, verde de volta na regeneração
  const f = fluxo(t);
  const vis = 0.6 + 0.4 * janela(t, T.continua - 0.3, T.continua + 0.5, 99, 100);
  cada(m.pEn.n, (i) => {
    const tr = trilhas[i % 3];
    let k = frac(i * 0.6180339 + f * 0.9);
    const idx = Math.min(tr.pts.length - 1, Math.floor(k * (tr.pts.length - 1)));
    const p = tr.pts[idx];
    const j = jit(i, 0.09);
    m.pEn.p.setXYZ(i, p.x + j[0], p.y + j[1], p.z + j[2]);
    const dc = k < tr.corte;
    const b = (k < 0.04 ? k / 0.04 : k > 0.96 ? (1 - k) / 0.04 : 1) * vis * (1 - 0.7 * (1 - (rx > 0.3 ? 1 : 0.4)));
    if (rg > 0.05) m.pEn.c.setXYZ(i, 0.15 * b, 1.0 * b, 0.4 * b);
    else if (dc) m.pEn.c.setXYZ(i, 1.0 * b, 0.5 * b, 0.1 * b);
    else {
      const c3 = new THREE.Color(FASES[i % 3]);
      m.pEn.c.setXYZ(i, c3.r * b, c3.g * b, c3.b * b);
    }
  });
  m.pEn.p.needsUpdate = m.pEn.c.needsUpdate = true;
  // Três ondas elétricas sobre o inversor: a frequência acompanha a velocidade
  const ow = ondas(t);
  const faseOnda = voltas(t) * Math.PI * 2 * 2.2;
  cada(m.pOnda.n, (i) => {
    const w = i % 3;
    const u = Math.floor(i / 3) / 69;
    const x = -5 + 10 * u;
    const y = 9.2 + 1.5 * Math.sin(u * Math.PI * 4 - faseOnda * 1.0 - (w * Math.PI * 2) / 3);
    m.pOnda.p.setXYZ(i, x, y, 6.6 + (w - 1) * 0.5);
    const c3 = new THREE.Color(FASES[w]);
    const b = ow * Math.min(1, u * 8, (1 - u) * 8);
    m.pOnda.c.setXYZ(i, c3.r * b, c3.g * b, c3.b * b);
  });
  m.pOnda.p.needsUpdate = m.pOnda.c.needsUpdate = true;
  // Poeira do estúdio
  cada(m.poeira.n, (i) => {
    const x = -30 + ((i * 0.618 * 37.7) % 60);
    const y = 0 + ((i * 0.37 * 17.1 + t * 0.4 * (1 + (i % 3))) % 40);
    const z = -30 + ((i * 0.913 * 25.3) % 60);
    m.poeira.p.setXYZ(i, x + 0.4 * Math.sin(t * 0.4 + i), y, z);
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
  pc.far = 400;
  pc.lookAt(c.l);
  pc.updateProjectionMatrix();
  atualizar(m, t);
  focar(composer, c.p.distanceTo(c.l));
  useFrame(() => composer.render(), 1);
  return <primitive object={m.raiz} />;
};

const ETIQUETAS: Et[] = [
  [T.bateria + 0.1, T.bateria + 2.2, "bateria", () => [0, 1.6, 4]],
  [T.celulas + 0.1, T.celulas + 2.4, "células", () => [3, 1.7, -1]],
  [T.assoalho + 0.1, T.assoalho + 2.4, "assoalho", () => [0, 0.6, 0]],
  [T.inversor + 0.1, T.inversor + 2.6, "inversor", () => [0, 6.2, 6.6]],
  [T.campo + 0.1, T.campo + 2.4, "campo magnético", () => [0, RY, MZ]],
  [T.rotor + 0.1, T.rotor + 2.4, "rotor", () => [0, RY, MZ - 1]],
  [T.engrenagens + 0.1, T.engrenagens + 2.6, "engrenagens", () => [3, 4.4, MZ]],
  [T.gerador + 0.1, T.gerador + 2.6, "gerador", () => [0, RY, MZ]],
  [T.pastilhas + 0.2, T.pastilhas + 2.4, "pastilhas", () => [-8.6, 3.1, -13]],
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
      <Capa t={t} ate={4.4} a="MEIA TONELADA" b="NO ASSOALHO" />
      <Etiqueta t={t} lista={ETIQUETAS} cam={c} />
      <Numero t={t} de={T.volts - 0.1} ate={T.volts + 2.4} valor="400 V" unidade="tensão da bateria" />
      <Assinatura t={t} de={L(15) + 3.2} a="O CARRO ELÉTRICO" />
      <LegendaCurta t={t} blocos={blocos} />
      <Escuro t={t} cortes={cortesDe(CENAS)} fim={DURACAO + 1} />
      <Audios volume={0.2} />
    </AbsoluteFill>
  );
};
export const RemotionRoot: React.FC = () => <Composition id="Video" component={Video} durationInFrames={Math.round(DURACAO * 30)} fps={30} width={1080} height={1920} />;
