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
import transcript from "../public/transcript.json";

// Catalisador em corte, de pé (gás entra por cima e sai por baixo): carcaça de aço, manta isolante e colmeia de
// cerâmica feita de paredes finas de verdade (canais de 0,1), com a camada porosa e os grãos de platina, paládio
// e ródio na parede. Desenho próprio; tudo deriva de t.
const DURACAO = 70.5;
const palavras = transcript as Palavra[];
const blocos = blocosCurtos(palavras);
// Início de cada linha da narração
const LINHAS = [0.2, 5.07, 9.454, 11.327, 15.364, 21.82, 26.25, 31.236, 35.262, 40.722, 43.764, 49.572, 53.551, 57.09, 63.28];
const L = (i: number) => LINHAS[i];
const P = (w: string, linha: number, depois = L(linha) - 0.05) => quando(palavras, w, depois);
const T = {
  catalisador: P("catalisador", 1),
  colmeia: P("colmeia", 3),
  monoxido: P("monóxido", 4),
  combustivel: 0,
  oxidos: P("óxidos", 4),
  platina: P("platina", 6),
  paladio: P("paládio", 6),
  rodio: P("ródio", 6),
  carbonico: P("carbônico", 9),
  vapor: P("vapor", 9),
  rodio2: P("ródio", 10),
  nitrogenio: 0,
  trezentos: P("trezentos", 11),
  sonda: P("sonda", 13),
  fim: palavras[palavras.length - 1].end + 0.3,
};
T.combustivel = P("combustível", 4, T.monoxido + 0.1);
T.nitrogenio = P("nitrogênio", 10, P("devolve", 10));

// Geometria fixa (1 unidade ≈ 4 cm): colmeia de raio R com canais de lado PASSO, de MY0 a MY1
const R = 0.9;
const PASSO = 0.1;
const ESP = 0.026;
const MY0 = -1.8;
const MY1 = 1.0;
const rCasca = (y: number) => {
  const a = Math.abs(y);
  return a >= 3.3 ? 0.45 : a <= 2.2 ? 1.05 : 0.45 + (0.6 * (3.3 - a)) / 1.1;
};
// Canais: centros em x = (i+0,5)·PASSO e z = k·PASSO (a fileira z=0 aparece no corte)
const CANAIS: [number, number][] = [];
for (let i = -9; i <= 8; i++) for (let k = -8; k <= 8; k++) if (Math.hypot((i + 0.5) * PASSO, k * PASSO) < 0.8) CANAIS.push([(i + 0.5) * PASSO, k * PASSO]);
const FILEIRA = CANAIS.filter((c) => c[1] === 0);

// Corte, frio/quente e velocidade do gás
const fechado = (t: number) => 1 - janela(t, L(2) + 0.4, L(2) + 1.8, L(14) - 1.2, L(14) - 0.3);
const ef = (t: number) => 1 - 0.9 * janela(t, L(11) + 0.8, L(11) + 1.6, L(12) + 3.0, L(12) + 4.8);
const entra = (t: number) => liso(t, L(4) - 0.2, L(4) + 0.6);
const lento = (t: number) => 1 - 0.8 * janela(t, L(5), L(5) + 1.5, L(10) + 1.5, L(10) + 3.0);
const PASSO_T = 1 / 120;
const tabFase = (() => {
  const n = Math.ceil(DURACAO / PASSO_T) + 2;
  const a = new Float64Array(n);
  for (let i = 1; i < n; i++) a[i] = a[i - 1] + 2.6 * lento((i - 0.5) * PASSO_T) * PASSO_T;
  return a;
})();
const fase = (t: number) => tabFase[Math.min(tabFase.length - 1, Math.max(0, Math.round(t / PASSO_T)))];

const CENAS: Cena[] = [
  {
    cena: 1,
    ks: [
      [0, 4.2, 0.8, 15.5, 0, 0.2, 0, 38],
      [4.6, 3.2, 1.0, 15, 0, 0.2, 0, 38],
      [L(1) + 0.5, 2.4, 0.5, 13.5, 0, 0.2, 0, 38],
      [L(2), 1.0, 0.3, 15, 0, 0.0, 0, 38],
      [L(2) + 1.8, 0.4, 0.4, 12.5, 0, -0.2, 0, 38],
      [L(3) + 0.2, 0.3, 3.4, 3.4, 0, 0.9, 0, 38],
      [L(3) + 3.0, 0.2, 2.4, 2.3, 0, 0.7, 0, 38],
      [L(4), 0.6, 2.0, 6.4, 0, 1.4, 0, 38],
      [L(5) - 0.3, 0.5, 1.2, 4.4, 0, 0.8, 0, 38],
    ],
  },
  {
    cena: 2,
    ks: [
      [L(5) - 0.2, 0.2, 1.6, 2.2, 0, 1.0, -0.05, 38],
      [L(5) + 2.0, 0.15, 0.6, 1.2, 0, 0.5, -0.05, 38],
      [L(6), 0.0, -0.25, 0.95, 0, -0.3, -0.05, 38],
      [L(8) + 3.0, 0.0, -0.45, 0.85, 0, -0.5, -0.05, 38],
      [L(9) - 0.2, 0.0, -0.9, 1.0, 0, -0.9, -0.05, 38],
      [L(9) + 0.8, 0.5, -1.9, 2.8, 0, -2.0, 0, 38],
      [L(10) + 3.4, 0.5, -2.0, 3.0, 0, -2.2, 0, 38],
    ],
  },
  {
    cena: 3,
    ks: [
      [L(11) - 0.2, 4.4, 0.8, 15.5, 0, 0, 0, 38],
      [L(12), 3.4, 0.6, 14.5, 0, -0.2, 0, 38],
      [L(13) - 0.5, 1.8, 0.4, 12.5, 0, -0.2, 0, 38],
    ],
  },
  {
    cena: 4,
    ks: [
      [L(13) - 0.2, 2.8, 3.6, 3.8, 0.6, 2.9, 0, 38],
      [T.sonda + 1.0, 2.3, 3.3, 3.2, 0.7, 2.95, 0, 38],
      [L(14) - 0.4, 2.0, 3.2, 3.6, 0.5, 2.8, 0, 38],
    ],
  },
  {
    cena: 5,
    ks: [
      [L(14) - 0.2, -3.0, 0.8, 15.5, 0, 0.2, 0, 38],
      [L(14) + 3.0, 0.0, 0.8, 15, 0, 0.2, 0, 38],
      [DURACAO, 4.2, 0.8, 15.5, 0, 0.2, 0, 38],
    ],
  },
];
const estado = fazerCamera(CENAS);

// ---------- Peças ----------
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const MARCA = new THREE.Color("#3b6bff");
const anelY = (r0: number, r1: number, y: number, h: number, m: THREE.Material) => {
  const s = new THREE.Shape();
  s.absarc(0, 0, r1, 0, Math.PI * 2, false);
  const p = new THREE.Path();
  p.absarc(0, 0, r0, 0, Math.PI * 2, true);
  s.holes.push(p);
  const g = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 72 }), m);
  g.rotation.x = -Math.PI / 2;
  g.position.y = y;
  return g;
};
const alea = (i: number, s: number) => {
  const x = Math.sin(i * 12.9898 + s * 78.233) * 43758.5453;
  return x - Math.floor(x);
};

const construir = (gl: THREE.WebGLRenderer) => {
  const pm = new THREE.PMREMGenerator(gl);
  const ambiente = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  gl.localClippingEnabled = true;
  const plano = new THREE.Plane(new THREE.Vector3(0, 0, -1), 0);
  const raiz = new THREE.Group();
  const cortar = (...ms: THREE.Material[]) => ms.forEach((m) => { m.clippingPlanes = [plano]; m.clipShadows = true; });

  // Carcaça de aço (tubo de entrada, cone, corpo, cone, tubo de saída)
  const mAco = new THREE.MeshStandardMaterial({ color: "#aeb4bd", metalness: 0.9, roughness: 0.3, side: THREE.DoubleSide });
  const perfil = [[0.45, 5.2], [0.45, 3.3], [1.05, 2.2], [1.05, -2.2], [0.45, -3.3], [0.45, -5.2]].map(([r, y]) => new THREE.Vector2(r, y));
  const casca = new THREE.Mesh(new THREE.LatheGeometry(perfil, 72), mAco);
  raiz.add(casca);
  [2.2, -2.3].forEach((y) => raiz.add(anelY(1.0, 1.1, y, 0.1, mAco)));
  [5.0, -5.1].forEach((y) => raiz.add(anelY(0.4, 0.6, y, 0.1, mAco)));
  cortar(mAco);

  // Manta isolante e borda da colmeia
  const mManta = new THREE.MeshStandardMaterial({ color: "#b9a46c", metalness: 0, roughness: 0.95, side: THREE.DoubleSide });
  const manta = new THREE.Mesh(new THREE.CylinderGeometry(0.985, 0.985, MY1 - MY0 + 0.1, 64, 1, true), mManta);
  manta.position.y = (MY0 + MY1) / 2;
  const mBorda = new THREE.MeshStandardMaterial({ color: "#e3d6b8", metalness: 0, roughness: 0.8, side: THREE.DoubleSide, emissive: new THREE.Color("#ff4a10"), emissiveIntensity: 0 });
  const borda = new THREE.Mesh(new THREE.CylinderGeometry(R + 0.03, R + 0.03, MY1 - MY0, 64, 1, true), mBorda);
  borda.position.y = (MY0 + MY1) / 2;
  raiz.add(manta, borda);
  cortar(mManta, mBorda);

  // Colmeia: paredes finas (x = k·PASSO e z = (k+0,5)·PASSO) com o corte de cada parede pelo círculo
  const mCeramica = new THREE.MeshStandardMaterial({ color: "#e3d6b8", metalness: 0, roughness: 0.8, emissive: new THREE.Color("#ff4a10"), emissiveIntensity: 0 });
  const H = MY1 - MY0;
  const ym = (MY0 + MY1) / 2;
  for (let k = -9; k <= 9; k++) {
    const x = k * PASSO;
    const h = Math.sqrt(R * R - x * x);
    if (h < 0.05) continue;
    const w = new THREE.Mesh(new THREE.BoxGeometry(ESP, H, 2 * h), mCeramica);
    w.position.set(x, ym, 0);
    raiz.add(w);
  }
  for (let k = -9; k <= 8; k++) {
    const z = (k + 0.5) * PASSO;
    const h = Math.sqrt(R * R - z * z);
    const w = new THREE.Mesh(new THREE.BoxGeometry(2 * h, H, ESP), mCeramica);
    w.position.set(0, ym, z);
    raiz.add(w);
  }
  // Camada porosa (washcoat) na parede z = -0,05 que aparece no corte
  const mCamada = new THREE.MeshStandardMaterial({ color: "#8d8372", metalness: 0, roughness: 1, emissive: new THREE.Color("#ff4a10"), emissiveIntensity: 0 });
  const camada = new THREE.Mesh(new THREE.BoxGeometry(2 * Math.sqrt(R * R - 0.0025), H, 0.008), mCamada);
  camada.position.set(0, ym, -0.05 + ESP / 2 + 0.004);
  raiz.add(camada);
  cortar(mCeramica, mCamada);

  // Grãos de metal precioso na camada porosa: platina, paládio e ródio (3 conjuntos)
  const esfera = new THREE.SphereGeometry(1, 12, 8);
  const metal = (cor: string, sem: number, heroi: [number, number]) => {
    const m = new THREE.MeshStandardMaterial({ color: cor, metalness: 1, roughness: 0.18, emissive: new THREE.Color("#000000"), transparent: true, opacity: 0 });
    cortar(m);
    const N = 240;
    const im = new THREE.InstancedMesh(esfera, m, N + 1);
    const mt = new THREE.Matrix4();
    const zc = -0.05 + ESP / 2 + 0.008 + 0.006;
    for (let i = 0; i <= N; i++) {
      let x = i === N ? heroi[0] : (alea(i, sem) - 0.5) * 0.9;
      const y = i === N ? heroi[1] : MY0 + 0.1 + alea(i, sem + 7) * (H - 0.2);
      if (i < N && Math.abs(x / PASSO - Math.round(x / PASSO)) * PASSO < 0.022) x += 0.03; // não cair dentro de uma parede
      const r = i === N ? 0.022 : 0.009 + 0.006 * alea(i, sem + 3);
      mt.compose(V(x, y, zc), new THREE.Quaternion(), V(r, r, r));
      im.setMatrixAt(i, mt);
    }
    raiz.add(im);
    return m;
  };
  const mPlatina = metal("#f1f4fb", 1, [-0.05, -0.35]);
  const mPaladio = metal("#aebdd8", 2, [0.05, -0.45]);
  const mRodio = metal("#ffb347", 3, [-0.05, -0.58]);

  // Sonda de oxigênio na entrada: corpo com porca sextavada, ponta dentro do tubo e cabo
  const mSonda = new THREE.MeshStandardMaterial({ color: "#c9d0da", metalness: 0.9, roughness: 0.25, emissive: new THREE.Color("#000000") });
  const sonda = new THREE.Group();
  const corpo = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.8, 24), mSonda);
  corpo.rotation.z = Math.PI / 2;
  corpo.position.x = 0.62;
  const porca = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.1, 6), mSonda);
  porca.rotation.z = Math.PI / 2;
  porca.position.x = 0.7;
  const cabo = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(1.0, 0, 0), V(1.5, 0.3, 0.1), V(1.7, 1.0, 0.2), V(1.7, 1.9, 0.1)]), 40, 0.035, 10), new THREE.MeshStandardMaterial({ color: "#16181d", roughness: 0.7 }));
  sonda.add(corpo, porca, cabo);
  sonda.position.set(0, 2.95, 0);
  raiz.add(sonda);

  // Chão e cúpula de fundo
  const chao = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.MeshStandardMaterial({ color: "#151826", metalness: 0.3, roughness: 0.55 }));
  chao.rotation.x = -Math.PI / 2;
  chao.position.y = -5.45;
  raiz.add(chao);
  raiz.add(new THREE.Mesh(new THREE.SphereGeometry(60, 48, 24), new THREE.MeshBasicMaterial({ map: fundoEstudio(), side: THREE.BackSide, fog: false, toneMapped: false })));

  // Luzes: principal quente, contraluz fria, roxo da marca, brasa da colmeia
  const hemi = new THREE.HemisphereLight("#ffffff", "#2b2440", 1.1);
  const sol = new THREE.DirectionalLight("#ffffff", 2.6);
  raiz.add(hemi, sol);
  aplicarVisual3d(raiz, { sol: [5, 10, 8], alvo: [0, 0, 0], area: 12, raioMax: 0.03 });
  const contra = new THREE.DirectionalLight("#7fb6ff", 2.2);
  contra.position.set(-3, 6, -9);
  const roxa = new THREE.PointLight("#8b3dff", 2.5, 16, 1.6);
  roxa.position.set(-5, 1, 5);
  const brasa = new THREE.PointLight("#ff5a14", 0, 5, 2);
  brasa.position.set(0, -0.4, 0.5);
  raiz.add(contra, contra.target, roxa, brasa);
  // Sem sombra na brasa e na camada fina (evita ruído)
  camada.castShadow = false;

  // Partículas: gás (colorido por tipo e por quanto já reagiu) e poeira do estúdio
  const tex = texPonto();
  const poeira = pontos(120, 0.05, tex, true);
  const pGas = pontos(2400, 0.13, tex, true);
  raiz.add(poeira.obj, pGas.obj);
  const destaques = { platina: [mPlatina], paladio: [mPaladio], rodio: [mRodio], sonda: [mSonda] } as Record<string, THREE.MeshStandardMaterial[]>;
  return { raiz, plano, mCeramica, mCamada, mBorda, brasa, poeira, pGas, destaques, ambiente };
};
type Mundo = ReturnType<typeof construir>;

const realce: [string, number, number, string][] = [
  ["platina", T.platina, T.paladio, "#e04bff"],
  ["paladio", T.paladio, T.rodio, "#12d6ff"],
  ["rodio", T.rodio, T.rodio + 1.6, "#ff8a1f"],
  ["rodio", T.rodio2, T.rodio2 + 1.6, "#ff8a1f"],
  ["sonda", T.sonda, T.sonda + 2.8, "#3b6bff"],
];
const frac = (x: number) => x - Math.floor(x);
// Cores do gás: sujo → limpo (CO → gás carbônico, combustível → água, óxido de nitrogênio → nitrogênio)
const SUJO = [[1.0, 0.36, 0.1], [0.95, 0.8, 0.15], [0.85, 0.25, 0.55]];
const LIMPO = [[0.8, 0.84, 0.92], [0.3, 0.75, 1.0], [0.25, 0.45, 1.0]];

const atualizar = (m: Mundo, t: number, dist: number) => {
  // Corte da carcaça (plano z <= c): fechado = sem corte
  m.plano.constant = 0.02 + 6 * fechado(t);
  const q = ef(t);
  const brilho = 0.12 * q;
  m.mCeramica.emissiveIntensity = brilho;
  m.mCamada.emissiveIntensity = brilho * 0.8;
  m.mBorda.emissiveIntensity = brilho;
  m.brasa.intensity = 3 * q * (1 - fechado(t));
  // Peça citada acende
  Object.values(m.destaques).flat().forEach((x) => x.emissive.setRGB(0, 0, 0));
  realce.forEach(([k, a0, a1, cor]) => {
    const s = janela(t, a0, a0 + 0.3, a1 - 0.2, a1);
    if (s <= 0) return;
    m.destaques[k].forEach((x) => x.emissive.set(cor).multiplyScalar(0.9 * s));
  });
  // Grãos de metal só aparecem quando a narração chega neles
  (["platina", "paladio", "rodio"] as const).forEach((k) => (m.destaques[k][0].opacity = liso(t, L(6) - 0.4, L(6) + 0.2)));
  // Gás
  const ph = fase(t);
  const ent = entra(t);
  m.pGas.mat.size = Math.min(0.14, Math.max(0.032, 0.011 * dist));
  cada(m.pGas.n, (i) => {
    const c = i % 10 < 6 ? FILEIRA[i % FILEIRA.length] : CANAIS[(i * 7) % CANAIS.length];
    const u = frac(i * 0.6180339 + ph / 10);
    const y = 5.0 - 10 * u;
    const dentro = Math.min(1, (0.85 * rCasca(y)) / 0.9);
    const jx = (alea(i, 5) - 0.5) * 0.03;
    const jz = (alea(i, 6) - 0.5) * 0.03;
    m.pGas.p.setXYZ(i, c[0] * dentro + jx, y, c[1] * dentro + jz);
    const tipo = i % 3;
    const r = liso(-y, -MY1 + 0.15, -MY0 - 0.5) * q;
    const b = ent * (u < 0.03 ? u / 0.03 : u > 0.97 ? (1 - u) / 0.03 : 1);
    const s = SUJO[tipo];
    const l = LIMPO[tipo];
    m.pGas.c.setXYZ(i, (s[0] + (l[0] - s[0]) * r) * b, (s[1] + (l[1] - s[1]) * r) * b, (s[2] + (l[2] - s[2]) * r) * b);
  });
  m.pGas.p.needsUpdate = m.pGas.c.needsUpdate = true;
  // Poeira do estúdio
  cada(m.poeira.n, (i) => {
    const x = -6 + ((i * 0.618 * 13.7) % 11);
    const y = -3.5 + ((i * 0.37 * 7.1 + t * 0.05 * (1 + (i % 3))) % 8);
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
  const dist = c.p.distanceTo(c.l);
  atualizar(m, t, dist);
  focar(composer, dist);
  useFrame(() => composer.render(), 1);
  return <primitive object={m.raiz} />;
};

const fimDe = (ini: number, prox: number, max = 2.6) => Math.min(ini + max, prox - 0.05);
const ETIQUETAS: Et[] = [
  [T.catalisador + 0.1, fimDe(T.catalisador, L(2), 2.6), "catalisador", () => [1.05, 0.3, 0.2]],
  [T.colmeia + 0.1, T.colmeia + 2.6, "colmeia", () => [0.35, -0.35, 0]],
  [T.monoxido + 0.05, T.combustivel - 0.05, "monóxido", () => [0.2, 1.9, 0]],
  [T.combustivel + 0.05, T.oxidos - 0.05, "combustível", () => [-0.1, 1.5, 0]],
  [T.oxidos + 0.05, T.oxidos + 1.6, "óxidos", () => [0.1, 1.1, 0]],
  [T.platina + 0.05, T.paladio - 0.05, "platina", () => [-0.05, -0.35, -0.02]],
  [T.paladio + 0.05, T.rodio - 0.05, "paládio", () => [0.05, -0.45, -0.02]],
  [T.rodio + 0.05, T.rodio + 1.5, "ródio", () => [-0.05, -0.58, -0.02]],
  [T.carbonico + 0.05, T.vapor - 0.05, "gás carbônico", () => [0.0, -2.3, 0]],
  [T.vapor + 0.05, T.vapor + 1.6, "vapor de água", () => [0.2, -2.6, 0]],
  [T.rodio2 + 0.05, T.nitrogenio - 0.05, "ródio", () => [0.0, -1.2, 0]],
  [T.nitrogenio + 0.05, T.nitrogenio + 1.8, "nitrogênio", () => [0.2, -2.3, 0]],
  [T.sonda + 0.1, T.sonda + 2.6, "sonda de oxigênio", () => [1.0, 2.95, 0]],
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
      <Capa t={t} ate={4.6} a="3 METAIS" b="PRECIOSOS" />
      <Etiqueta t={t} lista={ETIQUETAS} cam={c} />
      <Numero t={t} de={T.trezentos - 0.1} ate={T.trezentos + 2.6} valor="300 °C" unidade="para começar a limpar" />
      <Assinatura t={t} de={T.fim} a="O CATALISADOR" />
      <LegendaCurta t={t} blocos={blocos} />
      <Escuro t={t} cortes={cortesDe(CENAS)} fim={DURACAO + 1} />
      <Audios volume={0.2} />
    </AbsoluteFill>
  );
};
export const RemotionRoot: React.FC = () => <Composition id="Video" component={Video} durationInFrames={Math.round(DURACAO * 30)} fps={30} width={1080} height={1920} />;
