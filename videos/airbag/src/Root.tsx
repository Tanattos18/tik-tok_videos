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
import { Assinatura, Capa, Etiqueta, LegendaCurta, Numero, blocosCurtos, fundoEstudio, type Et, type Palavra } from "../../../base/tela";
import transcript from "../public/transcript.json";

// Airbag em câmera lenta extrema: posto de dirigir em corte com boneco de teste (desenho próprio), central com
// sensor (chip MEMS ampliado), gerador de gás em corte e bolsa inflando. 1 unidade ≈ 10 cm.
// Tudo deriva do "relógio da batida" ms(t), em milésimos de segundo depois do impacto.
const DURACAO = 88;
const palavras = transcript as Palavra[];
const blocos = blocosCurtos(palavras);
const LINHAS = [0.2, 4.86, 7.27, 10.55, 14.65, 19.85, 24.39, 29.77, 32.9, 37.51, 40.81, 43.56, 48.62, 54.55, 58.69, 64.01, 68.5, 73.59, 78.0, 82.78];
const L = (i: number) => LINHAS[i];
const P = (w: string, linha: number) => quando(palavras, w, L(linha) - 0.05);
const T = {
  zero: P("milésimo", 3),
  bate: P("bate", 3),
  central: P("central", 4),
  sensor: P("sensor", 4),
  silicio: P("silício", 5),
  molas: P("molas", 5),
  quinze: P("quinze", 6),
  decide: P("decide", 6),
  pulso: P("pulso", 7),
  gerador: P("gerador", 8),
  pastilhas: P("pastilhas", 8),
  fio: P("fio", 9),
  espoleta: P("espoleta", 9),
  queimam: P("queimam", 10),
  nitrogenio: P("nitrogênio", 11),
  solido: P("sólido", 12),
  filtro: P("filtro", 13),
  rasga: P("rasga", 14),
  costura: P("costura", 14),
  duzentos: P("duzentos", 14),
  cheia: P("cheia", 15),
  sessenta: P("sessenta", 15),
  po: P("pó", 16),
  furinhos: P("furinhos", 17),
  cinto: P("cinto", 18),
  trinta2: P("trinta", 19),
};

// ---------- Relógio da batida (ms depois do impacto) ----------
const MSK: [number, number][] = [
  [0, 48], [L(1), 49], [L(2) + 0.3, 50], [L(3) - 0.2, 0], [T.bate + 0.5, 1.5], [L(4), 5], [L(5), 9], [T.quinze, 13], [T.decide + 0.6, 15],
  [L(7), 15.4], [L(8), 16], [T.fio, 16.2], [T.espoleta + 0.4, 17], [T.queimam + 0.3, 17.6], [L(11), 18.6], [L(12), 19.6], [L(13), 20.6],
  [L(14), 21.3], [T.rasga + 0.3, 22.6], [T.costura + 0.5, 25.5], [T.duzentos + 0.6, 33], [T.cheia + 0.3, 47], [L(16), 48], [L(17), 52],
  [T.furinhos + 0.6, 72], [L(18) + 1, 88], [L(19), 92], [L(19) + 0.9, 24], [T.trinta2 + 0.3, 24.5], [T.trinta2 + 2.1, 48], [DURACAO, 49],
];
const ms = (() => {
  const k: [number, number][] = [];
  MSK.forEach((x) => { if (!k.length || x[0] > k[k.length - 1][0] + 0.05) k.push(x); });
  return pchip(k.map((x) => x[0]), k.map((x) => x[1]));
})();
const cl = (x: number) => Math.min(1, Math.max(0, x));
const inflar = (m: number) => 1 - (1 - cl((m - 22) / 25)) ** 2.2;
const murchar = (m: number) => liso(m, 55, 100);
const abas = (m: number) => liso(m, 21.8, 25);
const inclina = (m: number) => 0.4 * cl((m - 10) / 50) ** 1.6 - 0.06 * liso(m, 75, 100);
const sensorM = (m: number) => (m <= 0 ? 0 : liso(m, 0, 5) + 0.22 * Math.sin(m * 2.8) * Math.exp(-m / 14));

// ---------- Geometria fixa ----------
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const W0 = V(0, 3.6, 0);
const INCL = -0.35;
const VQ = new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), INCL);
const VM = new THREE.Matrix4().compose(W0, VQ, V(1, 1, 1));
const VMinv = VM.clone().invert();
const paraMundo = (x: number, y: number, z: number): [number, number, number] => {
  const v = V(x, y, z).applyMatrix4(VM);
  return [v.x, v.y, v.z];
};
const QUADRIL = V(0, 0, 4.3);
const RECLINE = 0.12;
const bonecoMatriz = (m: number) => new THREE.Matrix4().compose(QUADRIL, new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), RECLINE - inclina(m)), V(1, 1, 1));
const CABECA = V(0, 6.3, 0.3);
const ACU = V(3.4, -1.2, 2.0);
const C2 = V(-60, 0, 0);
const C4 = V(60, 0, 0);
const MAOS = [210, 330].map((g) => {
  const a = (g * Math.PI) / 180;
  return V(...paraMundo(Math.cos(a) * 1.85, Math.sin(a) * 1.85, 0.05));
});
const CABO = [V(3.4, -1.25, 1.4), V(3.4, -1.3, -0.5), V(3.0, -1.0, -2.6), V(1.5, 0.8, -3.4), V(0.4, 2.0, -3.4), V(0, 2.45, -3.2), V(...paraMundo(0, 0, -1.6)), V(...paraMundo(0, 0, -0.3))];
const curvaCabo = new THREE.CatmullRomCurve3(CABO, false, "centripetal");

// Forma da bolsa (local do volante: z sai do volante para o motorista)
const formaBolsa = (m: number) => {
  const i = inflar(m);
  const d = murchar(m);
  const s = 1 - 0.38 * d;
  const rz = 1.7 * Math.min(1, 0.22 + 1.25 * i) * (1 - 0.3 * d);
  return { i, d, rz, rx: (0.3 + 2.3 * i ** 1.15) * s, ry: (0.3 + 2.6 * i ** 1.15) * s, cz: 0.3 + rz * 0.62, amp: 0.3 * (1 - i) ** 1.4 + 0.02 + 0.09 * d };
};
const pontoBolsa = (f: ReturnType<typeof formaBolsa>, x: number, y: number, z: number, out = V(0, 0, 0)) => {
  out.set(x * f.rx, y * f.ry, f.cz + z * f.rz * (z < 0 ? 0.5 : 1));
  if (out.z < 0.3) out.z = 0.3;
  return out;
};
const VENTS = [V(0.62, 0.3, -0.72).normalize(), V(-0.62, 0.3, -0.72).normalize()];
const ventMundo = (m: number): [number, number, number] => {
  const p = pontoBolsa(formaBolsa(m), VENTS[0].x, VENTS[0].y, VENTS[0].z);
  return paraMundo(p.x, p.y, p.z);
};

// ---------- Câmera ----------
const k = (t: number, a: [number, number, number], d: number, az: number, el: number, fov = 38): K => {
  const A = (az * Math.PI) / 180;
  const E = (el * Math.PI) / 180;
  return [t, a[0] + d * Math.cos(E) * Math.sin(A), a[1] + d * Math.sin(E), a[2] + d * Math.cos(E) * Math.cos(A), a[0], a[1], a[2], fov];
};
const BOLSA: [number, number, number] = [0, 4.6, 2.4];
const acu: [number, number, number] = [ACU.x, ACU.y, ACU.z];
const c2 = (x = 0, y = 0.8, z = 0): [number, number, number] => [C2.x + x, y, C2.z + z];
const c4 = (x = 0, y = 0, z = 0): [number, number, number] => [C4.x + x, y, C4.z + z];
const CENAS: Cena[] = [
  {
    cena: 1,
    ks: [
      k(0, BOLSA, 15, 62, 10),
      k(L(1), BOLSA, 14.5, 70, 11),
      k(L(2) + 0.3, BOLSA, 14, 78, 12),
      k(L(3), [0, 3.2, 2.6], 18, 52, 12),
      k(T.bate + 1.2, [0, 3.2, 2.6], 17, 47, 11),
      k(L(4), [1.5, 1.6, 2.4], 15, 42, 18),
      k(L(4) + 2.4, acu, 6.5, 40, 34),
      k(T.sensor, acu, 4.6, 32, 44),
      k(L(5), acu, 4.0, 28, 50),
    ],
  },
  {
    cena: 2,
    ks: [k(L(5), c2(), 11, 20, 52), k(T.silicio, c2(), 8, 14, 48), k(T.molas, c2(-2.4), 5.5, -8, 42), k(L(6), c2(), 9.5, 0, 58), k(T.decide + 0.5, c2(), 11, -10, 62), k(L(7), c2(), 12, -15, 64)],
  },
  {
    cena: 3,
    ks: [k(L(7), [1.6, 0.6, -0.6], 15, 62, 22), k(L(7) + 1.6, [0.4, 2.4, -1.2], 12.5, 52, 18), k(L(8), [0, 3.6, 0], 7.5, 46, 14)],
  },
  {
    cena: 4,
    ks: [
      k(L(8), c4(), 15, 22, 20),
      k(T.pastilhas, c4(0.4), 11, 18, 18),
      k(L(9), c4(0, -0.1), 7, 10, 12),
      k(T.espoleta, c4(0, 0.1), 5.5, 4, 10),
      k(L(10), c4(), 10, 14, 16),
      k(L(11), c4(), 12, 24, 20),
      k(L(12), c4(), 13, 34, 22),
      k(L(13), c4(-1.6), 7, -20, 16),
      k(L(14) - 0.05, c4(-1.4), 9, -32, 16),
    ],
  },
  {
    cena: 5,
    ks: [
      k(L(14), [0, 4.0, 1.4], 12, 70, 10),
      k(T.duzentos, BOLSA, 14.5, 64, 12),
      k(L(15), BOLSA, 15.5, 57, 13),
      k(L(16), [0, 4.8, 2.0], 11.5, 80, 20),
      k(L(17), [0, 4.8, 2.8], 13, 96, 14),
      k(T.furinhos + 0.4, [0, 4.4, 1.6], 12.5, 118, 14),
      k(L(18), [0, 3.6, 2.8], 18, 98, 12),
      k(T.cinto + 0.4, [0.4, 3.0, 4.0], 12.5, 122, 22),
      k(L(19), BOLSA, 15, 52, 11),
      k(DURACAO, BOLSA, 15, 62, 10),
    ],
  },
];
const estado0 = fazerCamera(CENAS);
const estado = (t: number) => {
  const c = estado0(t);
  const m = ms(t);
  if (c.cena === 1 && m > 0 && m < 14) {
    const a = 0.09 * Math.exp(-m / 3.5);
    const s = V(Math.sin(t * 61), Math.sin(t * 47 + 1), Math.sin(t * 53 + 2)).multiplyScalar(a);
    c.p.add(s);
    c.l.add(s.multiplyScalar(0.5));
  }
  return c;
};

// ---------- Materiais ----------
const MARCA = new THREE.Color("#3b6bff");
const CIANO = new THREE.Color("#12d6ff");
const mat = {
  aco: () => new THREE.MeshStandardMaterial({ color: "#c9ced6", metalness: 1, roughness: 0.25, side: THREE.DoubleSide }),
  aluminio: () => new THREE.MeshStandardMaterial({ color: "#b8bec7", metalness: 0.8, roughness: 0.35 }),
  borracha: (c = "#1b1d22") => new THREE.MeshStandardMaterial({ color: c, metalness: 0, roughness: 0.85 }),
  plastico: (c: string, r = 0.45) => new THREE.MeshStandardMaterial({ color: c, metalness: 0, roughness: r }),
  pintura: (c: string) => new THREE.MeshPhysicalMaterial({ color: c, metalness: 0.2, roughness: 0.4, clearcoat: 0.8, clearcoatRoughness: 0.15 }),
  ouro: () => new THREE.MeshStandardMaterial({ color: "#e2b44a", metalness: 1, roughness: 0.22 }),
};
const caixa = (w: number, h: number, d: number, m: THREE.Material, x = 0, y = 0, z = 0) => {
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
  b.position.set(x, y, z);
  return b;
};
const tubo = (pts: THREE.Vector3[], r: number, m: THREE.Material, segs = 64) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, "centripetal"), segs, r, 16), m);
const CIMA = V(0, 1, 0);
const ligar = (o: THREE.Object3D, a: THREE.Vector3, b: THREE.Vector3) => {
  const d = b.clone().sub(a);
  o.position.copy(a).add(b).multiplyScalar(0.5);
  o.quaternion.setFromUnitVectors(CIMA, d.clone().normalize());
  o.scale.set(1, d.length(), 1);
};
const anel = (r0: number, r1: number, h: number, m: THREE.Material, segs = 96) => {
  const s = new THREE.Shape();
  s.absarc(0, 0, r1, 0, Math.PI * 2, false);
  const p = new THREE.Path();
  p.absarc(0, 0, r0, 0, Math.PI * 2, true);
  s.holes.push(p);
  const g = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: segs }), m);
  g.rotation.x = -Math.PI / 2;
  return g;
};
const texCanvas = (w: number, h: number, f: (c: CanvasRenderingContext2D) => void, rep?: [number, number]) => {
  const cv = document.createElement("canvas");
  cv.width = w;
  cv.height = h;
  f(cv.getContext("2d")!);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (rep) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(rep[0], rep[1]);
  }
  return t;
};
// Luzes de estúdio de um grupo: principal quente com sombra, contraluz fria e roxo da marca
const luzes = (g: THREE.Group, alvo: THREE.Vector3, area: number, roxo: THREE.Vector3) => {
  const hemi = new THREE.HemisphereLight("#ffffff", "#2b2440", 1.0);
  const sol = new THREE.DirectionalLight("#ffffff", 2.5);
  g.add(hemi, sol);
  aplicarVisual3d(g, { sol: [alvo.x + 6, alvo.y + 11, alvo.z + 8], alvo: [alvo.x, alvo.y, alvo.z], area, raioMax: 0.04 });
  const contra = new THREE.DirectionalLight("#7fb6ff", 2.0);
  contra.position.set(alvo.x - 4, alvo.y + 7, alvo.z - 10);
  contra.target.position.copy(alvo);
  const pl = new THREE.PointLight("#8b3dff", 5, area * 2, 1.6);
  pl.position.copy(roxo);
  g.add(contra, contra.target, pl);
};

// ---------- Posto de dirigir ----------
const construirCarro = () => {
  const g = new THREE.Group();
  const destaque: Record<string, THREE.MeshStandardMaterial[]> = {};
  // Chão do carro, túnel central, banco, painel
  const carpete = mat.borracha("#22242c");
  g.add(caixa(14, 0.3, 16, carpete, 0.5, -2.55, 2));
  g.add(caixa(1.6, 1.0, 9, mat.plastico("#2a2d36", 0.6), ACU.x, -1.9, 1.5));
  const tecido = new THREE.MeshStandardMaterial({ color: "#3a3f4c", roughness: 0.9 });
  g.add(caixa(3.2, 0.9, 3.4, tecido, 0, -0.75, 5.0));
  const encosto = caixa(3.2, 6.2, 0.9, tecido, 0, 2.6, 5.95);
  encosto.rotation.x = RECLINE;
  g.add(encosto);
  g.add(caixa(2.0, 1.3, 0.7, tecido, 0, 6.6, 6.55));
  const mPainel = mat.plastico("#2b2f3a", 0.55);
  const painel = caixa(8, 2.4, 3.2, mPainel, 0.5, 3.4, -4.6);
  painel.rotation.x = 0.25;
  g.add(painel);
  g.add(caixa(8, 0.5, 1.4, mat.plastico("#1f222a", 0.4), 0.5, 4.75, -3.2));

  // Volante (grupo local inclinado)
  const vol = new THREE.Group();
  vol.position.copy(W0);
  vol.quaternion.copy(VQ);
  const couro = new THREE.MeshStandardMaterial({ color: "#1d1f25", roughness: 0.62, metalness: 0.05 });
  vol.add(new THREE.Mesh(new THREE.TorusGeometry(1.85, 0.16, 24, 120), couro));
  const mRaio = mat.plastico("#30343e", 0.4);
  [0, Math.PI, -Math.PI / 2].forEach((a) => {
    const r = caixa(1.1, 0.34, 0.16, mRaio);
    r.position.set(Math.cos(a) * 1.25, Math.sin(a) * 1.25, -0.05);
    r.rotation.z = a;
    vol.add(r);
  });
  cada(2, (i) => {
    const c = caixa(0.32, 0.2, 0.08, mat.aco(), (i ? 1 : -1) * 1.3, 0.12, 0.06);
    vol.add(c);
  });
  const mCubo = new THREE.MeshStandardMaterial({ color: "#2a2e37", roughness: 0.5, transparent: true });
  const cubo = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.95, 0.42, 48), mCubo);
  cubo.rotation.x = Math.PI / 2;
  cubo.position.z = 0.05;
  vol.add(cubo);
  // Tampa em duas abas (costura em H)
  const mTampa = new THREE.MeshPhysicalMaterial({ color: "#262a33", roughness: 0.42, clearcoat: 0.5, transparent: true });
  const abaCima = new THREE.Group();
  abaCima.position.set(0, 0.8, 0.36);
  abaCima.add(caixa(1.62, 0.78, 0.2, mTampa, 0, -0.4, 0));
  const abaBaixo = new THREE.Group();
  abaBaixo.position.set(0, -0.8, 0.36);
  abaBaixo.add(caixa(1.62, 0.78, 0.2, mTampa, 0, 0.4, 0));
  vol.add(abaCima, abaBaixo);
  const mLogo = new THREE.MeshBasicMaterial({ map: texCanvas(256, 64, (c) => { c.fillStyle = "#000"; c.fillRect(0, 0, 256, 64); c.fillStyle = "#9aa3b5"; c.font = "bold 40px sans-serif"; c.textAlign = "center"; c.fillText("AIRBAG", 128, 46); }), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
  const logo = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.2), mLogo);
  logo.position.set(0, -0.32, 0.111);
  abaBaixo.children[0].add(logo);
  // Gerador de gás dentro do cubo (aparece no raio-X)
  const mGer = mat.aco();
  const gerador = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.26, 40), mGer);
  gerador.rotation.x = Math.PI / 2;
  gerador.position.z = 0.08;
  vol.add(gerador);
  // Coluna de direção
  const coluna = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.42, 3.4, 32), mat.plastico("#252830", 0.5));
  coluna.rotation.x = Math.PI / 2;
  coluna.position.z = -1.9;
  vol.add(coluna);
  // Bolsa
  const bolsaGeo = new THREE.SphereGeometry(1, 84, 56);
  const bolsaBase = Float32Array.from(bolsaGeo.attributes.position.array as Float32Array);
  const mBolsa = new THREE.MeshPhysicalMaterial({ color: "#ebe7dd", roughness: 0.78, sheen: 1, sheenColor: new THREE.Color("#ffffff"), sheenRoughness: 0.5, side: THREE.DoubleSide });
  const bolsa = new THREE.Mesh(bolsaGeo, mBolsa);
  bolsa.frustumCulled = false;
  vol.add(bolsa);
  g.add(vol);

  // Central do airbag (ECU) no túnel, com tampa que vira raio-X
  const central = new THREE.Group();
  central.position.copy(ACU);
  const mCaixa = new THREE.MeshStandardMaterial({ color: "#aeb5bf", metalness: 0.75, roughness: 0.35, transparent: true });
  central.add(caixa(1.5, 0.12, 1.1, mat.aluminio(), 0, -0.16, 0));
  const tampaAcu = caixa(1.5, 0.3, 1.1, mCaixa, 0, 0.06, 0);
  central.add(tampaAcu);
  central.add(caixa(0.5, 0.26, 0.22, mat.plastico("#f2c230", 0.4), 0, -0.02, -0.62));
  cada(2, (i) => central.add(caixa(0.3, 0.06, 0.3, mat.aluminio(), (i ? 1 : -1) * 0.85, -0.19, 0)));
  const placa = caixa(1.3, 0.04, 0.9, mat.plastico("#1f5b3f", 0.5), 0, -0.07, 0);
  central.add(placa);
  const mChip = new THREE.MeshStandardMaterial({ color: "#16171b", roughness: 0.4 });
  central.add(caixa(0.4, 0.06, 0.4, mChip, -0.3, -0.02, 0.1), caixa(0.18, 0.05, 0.3, mChip, 0.35, -0.025, -0.2));
  const mSensor = new THREE.MeshStandardMaterial({ color: "#16171b", roughness: 0.35 });
  central.add(caixa(0.2, 0.06, 0.2, mSensor, 0.25, -0.02, 0.15));
  g.add(central);
  destaque.central = [mCaixa];
  destaque.sensor = [mSensor];
  // Cabo amarelo do airbag até o volante
  const mCabo = new THREE.MeshStandardMaterial({ color: "#e6b422", roughness: 0.5 });
  g.add(new THREE.Mesh(new THREE.TubeGeometry(curvaCabo, 160, 0.06, 12), mCabo));

  // Boneco de teste (desenho próprio: amarelo com alvos pretos)
  const boneco = new THREE.Group();
  boneco.position.copy(QUADRIL);
  const amarelo = new THREE.MeshPhysicalMaterial({ color: "#f2c230", roughness: 0.45, clearcoat: 0.4 });
  const roupa = new THREE.MeshStandardMaterial({ color: "#2f3542", roughness: 0.75 });
  const tronco = caixa(2.5, 4.6, 1.3, roupa, 0, 2.55, 0);
  boneco.add(tronco);
  boneco.add(caixa(2.9, 0.9, 1.35, roupa, 0, 4.4, 0.05));
  const pescoco = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.9, 24), mat.borracha("#2a2a2e"));
  pescoco.position.set(0, 5.2, 0.15);
  boneco.add(pescoco);
  const texCab = texCanvas(512, 256, (c) => {
    c.fillStyle = "#f2c230";
    c.fillRect(0, 0, 512, 256);
    [0, 256, 512].forEach((x) => {
      cada(4, (q) => {
        c.beginPath();
        c.moveTo(x, 128);
        c.arc(x, 128, 34, (q * Math.PI) / 2, ((q + 1) * Math.PI) / 2);
        c.closePath();
        c.fillStyle = q % 2 ? "#111" : "#f2c230";
        c.fill();
      });
      c.lineWidth = 4;
      c.strokeStyle = "#111";
      c.beginPath();
      c.arc(x, 128, 34, 0, Math.PI * 2);
      c.stroke();
    });
    c.fillStyle = "#3a3320";
    [370, 398].forEach((x) => { c.beginPath(); c.arc(x, 112, 7, 0, Math.PI * 2); c.fill(); });
  });
  const mCab = new THREE.MeshPhysicalMaterial({ map: texCab, roughness: 0.4, clearcoat: 0.5 });
  const cabeca = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 40), mCab);
  cabeca.position.copy(CABECA);
  cabeca.scale.set(0.86, 1.05, 0.95);
  boneco.add(cabeca);
  // Cinto de três pontos
  const mCinto = new THREE.MeshStandardMaterial({ color: "#4b5468", roughness: 0.7 });
  const cinto1 = caixa(0.42, 1, 0.06, mCinto);
  ligar(cinto1, V(-1.05, 4.75, -0.7), V(1.05, 0.35, -0.7));
  const cinto2 = caixa(0.42, 1, 0.06, mCinto);
  ligar(cinto2, V(-1.2, 0.45, -0.7), V(1.2, 0.45, -0.7));
  boneco.add(cinto1, cinto2);
  destaque.cinto = [mCinto];
  // Pernas (fixas)
  [-0.75, 0.75].forEach((x) => {
    const coxa = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.45, 1, 20), roupa);
    ligar(coxa, V(x, -0.2, 4.3), V(x * 1.1, 0.7, 0.9));
    const canela = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.36, 1, 20), roupa);
    ligar(canela, V(x * 1.1, 0.7, 0.9), V(x * 1.15, -2.0, -0.6));
    const joelho = new THREE.Mesh(new THREE.SphereGeometry(0.5, 20, 14), amarelo);
    joelho.position.set(x * 1.1, 0.7, 0.9);
    const pe = caixa(0.6, 0.45, 1.4, mat.borracha(), x * 1.15, -2.1, -1.1);
    g.add(coxa, canela, joelho, pe);
  });
  // Braços: segmentos religados a cada quadro (ombro se move, mão fica no volante)
  const bracos = [0, 1].map(() => {
    const sup = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.34, 1, 18), roupa);
    const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.28, 1, 18), roupa);
    const cot = new THREE.Mesh(new THREE.SphereGeometry(0.36, 18, 12), amarelo);
    const mao = new THREE.Mesh(new THREE.SphereGeometry(0.3, 18, 12), amarelo);
    g.add(sup, ant, cot, mao);
    return { sup, ant, cot, mao };
  });
  g.add(boneco);

  // Partículas: pulso, poeira, pó da bolsa, jatos dos furos
  const tex = texPonto();
  const pulso = pontos(60, 0.22, tex, true);
  const poeira = pontos(160, 0.06, tex, true);
  const po = pontos(700, 0.11, tex, true);
  const jato = pontos(260, 0.16, tex, true);
  g.add(pulso.obj, poeira.obj, po.obj, jato.obj);

  luzes(g, V(0, 2.5, 2.5), 11, V(-6, 4, 6));
  const brilho = new THREE.PointLight("#ffd27a", 0, 7, 2);
  brilho.position.set(...paraMundo(0, 0, 1.2));
  const luzPulso = new THREE.PointLight("#12d6ff", 0, 4, 2);
  g.add(brilho, luzPulso);
  return { g, vol, bolsa, bolsaGeo, bolsaBase, abaCima, abaBaixo, mCubo, mTampa, mLogo, mGer, boneco, bracos, mCaixa, mSensor, mCabo, pulso, poeira, po, jato, brilho, luzPulso, destaque, mBolsa };
};

// ---------- Chip do sensor ampliado (acelerômetro MEMS) ----------
const NDEDO = 7;
const construirChip = () => {
  const g = new THREE.Group();
  g.position.copy(C2);
  const destaque: Record<string, THREE.MeshStandardMaterial[]> = {};
  const pcb = new THREE.MeshStandardMaterial({ color: "#123d2c", roughness: 0.55, metalness: 0.1 });
  g.add(caixa(26, 0.4, 20, pcb, 0, -0.9, 0));
  const mTrilha = new THREE.MeshStandardMaterial({ color: "#c9973c", metalness: 1, roughness: 0.3 });
  const trilhas: THREE.Mesh[] = [];
  cada(14, (i) => {
    const lado = i % 2 ? 1 : -1;
    const z = -4.2 + (Math.floor(i / 2) / 6) * 8.4;
    const t = caixa(6, 0.04, 0.16, mTrilha, lado * 8.5, -0.68, z);
    g.add(t);
    trilhas.push(t);
  });
  // Encapsulamento preto aberto
  const enc = new THREE.MeshStandardMaterial({ color: "#16171c", roughness: 0.5 });
  g.add(caixa(10.4, 0.5, 8, enc, 0, -0.45, 0));
  g.add(caixa(10.4, 0.5, 0.7, enc, 0, 0.05, 3.65), caixa(10.4, 0.5, 0.7, enc, 0, 0.05, -3.65), caixa(0.7, 0.5, 6.6, enc, 5.0, 0.05, 0), caixa(0.7, 0.5, 6.6, enc, -5.0, 0.05, 0));
  const mPerna = mat.aco();
  cada(14, (i) => {
    const lado = i % 2 ? 1 : -1;
    const z = -4.2 + (Math.floor(i / 2) / 6) * 8.4;
    g.add(caixa(0.9, 0.12, 0.3, mPerna, lado * 5.6, -0.62, z));
  });
  // Pastilha de silício (die)
  const silicio = new THREE.MeshPhysicalMaterial({ color: "#5d6a92", metalness: 0.6, roughness: 0.22, iridescence: 0.8, iridescenceIOR: 1.6, clearcoat: 0.6 });
  g.add(caixa(8.2, 0.3, 5.8, silicio, 0, -0.05, 0));
  // Massa de prova com furinhos
  const texFuros = texCanvas(256, 96, (c) => {
    c.fillStyle = "#c3cad8";
    c.fillRect(0, 0, 256, 96);
    c.fillStyle = "#3c4258";
    for (let x = 8; x < 256; x += 16) for (let y = 8; y < 96; y += 16) c.fillRect(x, y, 6, 6);
  });
  const mMassa = new THREE.MeshPhysicalMaterial({ color: "#ffffff", map: texFuros, metalness: 0.7, roughness: 0.25, iridescence: 0.5 });
  const mDedo = new THREE.MeshPhysicalMaterial({ color: "#c3cad8", metalness: 0.7, roughness: 0.25, iridescence: 0.5 });
  const massa = new THREE.Group();
  massa.position.y = 0.32;
  massa.add(caixa(4.0, 0.24, 1.2, mMassa));
  cada(NDEDO, (i) => {
    const x = -1.8 + (i / (NDEDO - 1)) * 3.6;
    massa.add(caixa(0.13, 0.22, 1.1, mDedo, x, 0, 1.15), caixa(0.13, 0.22, 1.1, mDedo, x, 0, -1.15));
  });
  g.add(massa);
  destaque.silicio = [mMassa, mDedo];
  // Dedos fixos (eletrodos) presos nos trilhos
  const mFixo = new THREE.MeshStandardMaterial({ color: "#9aa2b4", metalness: 0.8, roughness: 0.3 });
  cada(2, (s) => {
    const lado = s ? 1 : -1;
    g.add(caixa(4.6, 0.26, 0.3, mFixo, 0, 0.32, lado * 2.05));
    cada(NDEDO - 1, (i) => {
      const x = -1.8 + ((i + 0.5) / (NDEDO - 1)) * 3.6;
      g.add(caixa(0.13, 0.22, 1.15, mFixo, x, 0.32, lado * 1.35));
    });
  });
  // Âncoras e molas em zigue-zague (escala em x segue a massa)
  const mMola = new THREE.MeshPhysicalMaterial({ color: "#d4dae6", metalness: 0.8, roughness: 0.2, iridescence: 0.5 });
  destaque.molas = [mMola];
  const molas = [-1, 1].map((lado) => {
    g.add(caixa(0.5, 0.36, 1.4, mFixo, lado * 3.35, 0.3, 0));
    const pts: THREE.Vector3[] = [];
    cada(13, (i) => pts.push(V(i / 12, 0, i === 0 || i === 12 ? 0 : i % 2 ? 0.45 : -0.45)));
    const mola = new THREE.Group();
    const curva = new THREE.CatmullRomCurve3(pts, false, "catmullrom", 0.05);
    mola.add(new THREE.Mesh(new THREE.TubeGeometry(curva, 120, 0.05, 8), mMola));
    mola.position.set(lado * 3.1, 0.32, 0);
    mola.scale.x = -lado;
    g.add(mola);
    return mola;
  });
  // Fios de ouro do die às perninhas
  const mFio = new THREE.MeshStandardMaterial({ color: "#e8c05a", metalness: 1, roughness: 0.2 });
  cada(12, (i) => {
    const lado = i % 2 ? 1 : -1;
    const z = -2.4 + (Math.floor(i / 2) / 5) * 4.8;
    const a = V(lado * 3.8, 0.12, z);
    const b = V(lado * 4.85, 0.32, z * 1.15);
    g.add(tubo([a, V(lado * 4.2, 0.85, z * 1.05), b], 0.025, mFio, 24));
    g.add(caixa(0.22, 0.04, 0.22, mFio, a.x, 0.11, a.z));
  });
  destaque.fios = [mFio, mTrilha];
  const tex = texPonto();
  const brilho = pontos(220, 0.1, tex, true);
  g.add(brilho.obj);
  luzes(g, V(0, 0, 0), 9, V(-6, 3, 5));
  return { g, massa, molas, mFixo, destaque, brilho, trilhas };
};

// ---------- Gerador de gás em corte ----------
const R_ANEIS = [0.72, 0.92, 1.12, 1.32, 1.5];
const CAMADAS = [-0.3, -0.1, 0.1, 0.3];
const PORTAS = 10;
const construirGerador = (plano: THREE.Plane) => {
  const g = new THREE.Group();
  g.position.copy(C4);
  const cortar = (...ms: THREE.Material[]) => ms.forEach((m) => { m.clippingPlanes = [plano]; m.clipShadows = true; });
  const destaque: Record<string, THREE.MeshStandardMaterial[]> = {};
  const chao = new THREE.Mesh(new THREE.CircleGeometry(30, 64), new THREE.MeshStandardMaterial({ color: "#0a0c16", metalness: 0.2, roughness: 0.6 }));
  chao.rotation.x = -Math.PI / 2;
  chao.position.y = -1.75;
  g.add(chao);
  // Carcaça de aço
  const mCarc = new THREE.MeshStandardMaterial({ color: "#8f959f", metalness: 0.85, roughness: 0.45, side: THREE.DoubleSide });
  cortar(mCarc);
  destaque.gerador = [mCarc];
  g.add(new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, 1.0, 96, 1, true), mCarc));
  const tampaC = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.25, 0.14, 96), mCarc);
  tampaC.position.y = 0.57;
  const fundo = tampaC.clone();
  fundo.position.y = -0.57;
  g.add(tampaC, fundo);
  const flange = anel(2.2, 2.85, 0.1, mCarc);
  flange.position.y = -0.25;
  g.add(flange);
  // Portas de saída (furos) na parte de cima da parede
  const mFuro = new THREE.MeshStandardMaterial({ color: "#050507", roughness: 0.9 });
  cortar(mFuro);
  cada(PORTAS, (i) => {
    const a = Math.PI + ((i + 0.5) / PORTAS) * Math.PI;
    const f = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.06, 20), mFuro);
    f.rotation.z = Math.PI / 2;
    f.rotation.y = -a;
    f.position.set(Math.cos(a) * 2.21, 0.25, Math.sin(a) * 2.21);
    g.add(f);
  });
  // Filtro de tela metálica (dois cilindros com textura vazada)
  const texTela = texCanvas(64, 64, (c) => {
    c.clearRect(0, 0, 64, 64);
    c.strokeStyle = "#fff";
    c.lineWidth = 7;
    c.beginPath();
    c.moveTo(0, 0); c.lineTo(64, 64); c.moveTo(64, 0); c.lineTo(0, 64);
    c.stroke();
  }, [48, 6]);
  const mFiltro = new THREE.MeshStandardMaterial({ color: "#aab2bf", metalness: 0.9, roughness: 0.35, alphaMap: texTela, alphaTest: 0.4, side: THREE.DoubleSide });
  cortar(mFiltro);
  destaque.filtro = [mFiltro];
  [1.7, 1.86, 2.0].forEach((r) => g.add(new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.98, 96, 1, true), mFiltro)));
  // Parede interna furada e espoleta no centro
  const mParede = mat.aco();
  cortar(mParede);
  g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.52, 1.0, 48, 1, true), mParede));
  const mLatao = new THREE.MeshStandardMaterial({ color: "#c79a42", metalness: 1, roughness: 0.28, side: THREE.DoubleSide });
  cortar(mLatao);
  destaque.espoleta = [mLatao];
  g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.62, 32, 1, true), mLatao).translateY(0.05));
  g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.04, 32), mLatao).translateY(0.36));
  const mCarga = new THREE.MeshStandardMaterial({ color: "#4a4038", roughness: 0.95 });
  cortar(mCarga);
  g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.34, 24), mCarga).translateY(0.15));
  // Pinos e fio fininho (ponte) que esquenta
  const mPino = mat.aco();
  [-0.08, 0.08].forEach((x) => g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.3, 10), mPino).translateX(x).translateY(-0.55)));
  const mPonte = new THREE.MeshStandardMaterial({ color: "#d0d0d0", metalness: 0.8, roughness: 0.3, emissive: new THREE.Color("#ff5a10"), emissiveIntensity: 0 });
  const ponte = tubo([V(-0.08, 0.1, 0), V(-0.04, 0.16, 0.0), V(0, 0.1, 0), V(0.04, 0.16, 0), V(0.08, 0.1, 0)], 0.012, mPonte, 32);
  g.add(ponte);
  const mFioExt = new THREE.MeshStandardMaterial({ color: "#e6b422", roughness: 0.5, emissive: new THREE.Color("#12d6ff"), emissiveIntensity: 0 });
  g.add(tubo([V(0, -1.2, 0), V(0.1, -1.6, 0.3), V(0.9, -1.72, 1.2), V(3.0, -1.72, 2.4)], 0.07, mFioExt, 48));
  // Pastilhas (instanciadas) e o brilho delas
  const lista: { p: THREE.Vector3; r: number; rot: THREE.Euler; ini: number }[] = [];
  R_ANEIS.forEach((r, ai) => CAMADAS.forEach((y, ci) => {
    const n = Math.round((Math.PI * 2 * r) / 0.27);
    cada(n, (j) => {
      const a = ((j + (ci % 2) * 0.5) / n) * Math.PI * 2;
      const sem = Math.sin(j * 12.9898 + ai * 78.233 + ci * 3.1) * 43758.5453;
      const rnd = sem - Math.floor(sem);
      lista.push({ p: V(Math.cos(a) * r, y + (rnd - 0.5) * 0.04, Math.sin(a) * r), r, rot: new THREE.Euler((rnd - 0.5) * 0.5, a, (rnd - 0.5) * 0.4), ini: 17.0 + 3.4 * ((r - 0.72) / 0.78) + rnd * 0.5 });
    });
  }));
  const mPast = new THREE.MeshStandardMaterial({ color: "#d8d1c2", roughness: 0.75 });
  cortar(mPast);
  destaque.pastilhas = [mPast];
  const geoP = new THREE.CylinderGeometry(0.11, 0.11, 0.07, 16);
  const past = new THREE.InstancedMesh(geoP, mPast, lista.length);
  const mBrasa = new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
  cortar(mBrasa);
  const brasa = new THREE.InstancedMesh(geoP, mBrasa, lista.length);
  brasa.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(lista.length * 3), 3);
  past.frustumCulled = brasa.frustumCulled = false;
  g.add(past, brasa);
  const tex = texPonto();
  const gas = pontos(1100, 0.09, tex, true);
  const faisca = pontos(160, 0.06, tex, true);
  const clarao = pontos(80, 0.12, tex, true);
  g.add(gas.obj, faisca.obj, clarao.obj);
  luzes(g, V(0, 0, 0), 8, V(-5, 2, -4));
  const fogo = new THREE.PointLight("#ff7a20", 0, 6, 2);
  fogo.position.set(0, 0.2, -0.6);
  g.add(fogo);
  return { g, lista, past, brasa, mPonte, mFioExt, gas, faisca, clarao, fogo, destaque };
};

const construir = (gl: THREE.WebGLRenderer) => {
  const pm = new THREE.PMREMGenerator(gl);
  const ambiente = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  gl.localClippingEnabled = true;
  const plano = new THREE.Plane(V(0, 0, -1), 0);
  const raiz = new THREE.Group();
  const carro = construirCarro();
  const chip = construirChip();
  const ger = construirGerador(plano);
  raiz.add(carro.g, chip.g, ger.g);
  const cupula = new THREE.Mesh(new THREE.SphereGeometry(160, 48, 24), new THREE.MeshBasicMaterial({ map: fundoEstudio(), side: THREE.BackSide, fog: false, toneMapped: false }));
  raiz.add(cupula);
  const destaques = { ...carro.destaque, ...chip.destaque, ...ger.destaque } as Record<string, THREE.MeshStandardMaterial[]>;
  return { raiz, carro, chip, ger, destaques, ambiente };
};
type Mundo = ReturnType<typeof construir>;

const realce: [string, number, number][] = [
  ["central", T.central, T.central + 2.8],
  ["sensor", T.sensor, Math.min(T.sensor + 2.6, L(5))],
  ["silicio", T.silicio, Math.min(T.silicio + 2.4, T.molas)],
  ["molas", T.molas, T.molas + 2.6],
  ["fios", T.decide, T.decide + 2.4],
  ["gerador", T.gerador, Math.min(T.gerador + 2.4, T.pastilhas)],
  ["pastilhas", T.pastilhas, T.pastilhas + 2.6],
  ["espoleta", T.espoleta, T.espoleta + 2.4],
  ["filtro", T.filtro, T.filtro + 2.8],
  ["cinto", T.cinto, T.cinto + 2.6],
];
const frac = (x: number) => x - Math.floor(x);
const rnd = (i: number, s = 1) => frac(Math.sin(i * 12.9898 + s * 78.233) * 43758.5453);
const tmp = V(0, 0, 0);
const tmpM = new THREE.Matrix4();
const tmpQ = new THREE.Quaternion();
const tmpS = V(1, 1, 1);

const atualizarCarro = (w: Mundo["carro"], t: number, m: number) => {
  // Boneco inclina para a frente (o carro para, ele continua)
  const bm = bonecoMatriz(m);
  w.boneco.rotation.x = RECLINE - inclina(m);
  const fb = formaBolsa(m);
  const abre = inflar(m);
  w.bracos.forEach((b, i) => {
    const lado = i ? 1 : -1;
    const ombro = V(lado * 1.3, 4.5, -0.1).applyMatrix4(bm);
    const mao = MAOS[i];
    const cot = ombro.clone().add(mao).multiplyScalar(0.5).add(V(lado * (0.8 + 1.3 * abre), -1.0, 0.4));
    ligar(b.sup, ombro, cot);
    ligar(b.ant, cot, mao);
    b.cot.position.copy(cot);
    b.mao.position.copy(mao);
  });
  // Abas da tampa e bolsa
  const a = abas(m);
  w.abaCima.rotation.x = -1.9 * a;
  w.abaBaixo.rotation.x = 1.9 * a;
  w.bolsa.visible = m > 22.15 && fb.i > 0.003;
  if (w.bolsa.visible) {
    const cab = CABECA.clone().applyMatrix4(bm).applyMatrix4(VMinv);
    const pos = w.bolsaGeo.attributes.position as THREE.BufferAttribute;
    const b = w.bolsaBase;
    for (let q = 0; q < pos.count; q++) {
      const x = b[q * 3];
      const y = b[q * 3 + 1];
      const z = b[q * 3 + 2];
      const ru = fb.amp * (Math.sin(9 * x + 4 * y + 1.3) * Math.sin(7 * y - 5 * z + 0.7) + 0.5 * Math.sin(17 * x - 13 * z + 2.1 + m * 0.04));
      pontoBolsa(fb, x * (1 + ru), y * (1 + ru), z * (1 + ru * 0.6), tmp);
      const dx = tmp.x - cab.x;
      const dy = tmp.y - cab.y;
      const dz = tmp.z - cab.z;
      const dd = Math.sqrt(dx * dx + dy * dy + dz * dz);
      if (dd < 1.05 && dd > 1e-4) tmp.set(cab.x + (dx / dd) * 1.05, cab.y + (dy / dd) * 1.05, cab.z + (dz / dd) * 1.05);
      pos.setXYZ(q, tmp.x, tmp.y, tmp.z);
    }
    pos.needsUpdate = true;
    w.bolsaGeo.computeVertexNormals();
  }
  // Raio-X da central (cena 1) e do volante (fim da cena 3)
  const rxAcu = janela(t, L(4) + 1.6, L(4) + 2.6, L(5) + 0.5, L(5) + 1);
  w.mCaixa.opacity = 1 - 0.85 * rxAcu;
  w.mCaixa.depthWrite = rxAcu < 0.05;
  const rxVol = janela(t, L(7) + 1.6, L(7) + 2.4, L(8) + 0.3, L(8) + 0.6);
  [w.mCubo, w.mTampa].forEach((x) => { x.opacity = 1 - 0.82 * rxVol; x.depthWrite = rxVol < 0.05; });
  w.mLogo.opacity = 1 - rxVol;
  // Pulso elétrico pelo cabo
  const s = liso(t, L(7) + 0.2, L(8) - 0.5);
  const vivo = janela(t, L(7) + 0.1, L(7) + 0.3, L(8) - 0.2, L(8) + 0.2);
  cada(w.pulso.n, (i) => {
    const u = Math.max(0, s - i * 0.004);
    curvaCabo.getPointAt(Math.min(1, u), tmp);
    const j = 0.05 * (i % 6) / 6;
    w.pulso.p.setXYZ(i, tmp.x + j * Math.sin(i), tmp.y + j * Math.cos(i * 1.7), tmp.z + j * Math.sin(i * 2.3));
    const b = vivo * (1 - i / w.pulso.n);
    w.pulso.c.setXYZ(i, 0.3 * b, 0.85 * b, 1.0 * b);
  });
  w.pulso.p.needsUpdate = w.pulso.c.needsUpdate = true;
  curvaCabo.getPointAt(Math.min(1, s), tmp);
  w.luzPulso.position.copy(tmp);
  w.luzPulso.intensity = 3 * vivo;
  w.mCabo.emissive.copy(CIANO).multiplyScalar(0.15 * vivo);
  const chega = janela(t, L(8) - 0.6, L(8) - 0.4, L(8) + 0.2, L(8) + 0.6);
  w.mGer.emissive.copy(CIANO).multiplyScalar(0.5 * chega);
  // Brilho quente quando a bolsa sai
  w.brilho.intensity = 6 * janela(m, 21.5, 23, 27, 34);
  // Pó branco saindo da bolsa
  const forcaPo = (m > 24 ? liso(m, 24, 30) : 0) * (0.35 + 0.65 * janela(t, L(16) - 0.3, L(16) + 0.5, L(17) - 0.5, L(17) + 0.5)) * (w.bolsa.visible ? 1 : 0);
  cada(w.po.n, (i) => {
    const th = rnd(i, 1) * Math.PI * 2;
    const ph = Math.acos(1 - 2 * rnd(i, 2));
    const dx = Math.sin(ph) * Math.cos(th);
    const dy = Math.sin(ph) * Math.sin(th);
    const dz = Math.cos(ph);
    const vida = frac(rnd(i, 3) + t * 0.09);
    pontoBolsa(fb, dx, dy, dz, tmp);
    const sai = 0.15 + vida * 2.2;
    const p = V(tmp.x + dx * sai, tmp.y + dy * sai - vida * 0.8, tmp.z + Math.max(0, dz) * sai).applyMatrix4(VM);
    w.po.p.setXYZ(i, p.x, p.y, p.z);
    const b = forcaPo * (1 - vida) * 0.45;
    w.po.c.setXYZ(i, b, b, 0.95 * b);
  });
  w.po.p.needsUpdate = w.po.c.needsUpdate = true;
  // Jatos de gás pelos furos de trás quando a cabeça chega
  const forcaJato = janela(m, 50, 56, 92, 104) * (w.bolsa.visible ? 1 : 0);
  cada(w.jato.n, (i) => {
    const v = VENTS[i % 2];
    pontoBolsa(fb, v.x, v.y, v.z, tmp);
    const vida = frac(rnd(i, 4) + t * 0.6);
    const esp = 0.12 + vida * 0.5;
    const p = V(tmp.x + v.x * vida * 2.4 + (rnd(i, 5) - 0.5) * esp, tmp.y + v.y * vida * 2.4 + (rnd(i, 6) - 0.5) * esp, tmp.z + v.z * vida * 2.4 + (rnd(i, 7) - 0.5) * esp).applyMatrix4(VM);
    w.jato.p.setXYZ(i, p.x, p.y, p.z);
    const b = forcaJato * (1 - vida) * 0.5;
    w.jato.c.setXYZ(i, b * 0.85, b * 0.92, b);
  });
  w.jato.p.needsUpdate = w.jato.c.needsUpdate = true;
  // Poeira no ar; pula com a batida
  const tranco = m > 0 && m < 20 ? Math.exp(-m / 5) : 0;
  cada(w.poeira.n, (i) => {
    const x = -5 + rnd(i, 8) * 10;
    const y = -2 + ((rnd(i, 9) * 9 + t * 0.06 * (1 + (i % 3))) % 9);
    const z = -3 + rnd(i, 10) * 10;
    w.poeira.p.setXYZ(i, x + 0.15 * Math.sin(t * 0.4 + i), y + tranco * 0.5 * rnd(i, 11), z - tranco * 0.8 * rnd(i, 12));
    const b = 0.14 + 0.08 * Math.sin(i * 1.7 + t) + 0.4 * tranco;
    w.poeira.c.setXYZ(i, b * 0.8, b * 0.8, b);
  });
  w.poeira.p.needsUpdate = w.poeira.c.needsUpdate = true;
};

const atualizarChip = (w: Mundo["chip"], t: number, m: number) => {
  // A massa se desloca com o tranco e balança presa nas molas
  const d = 0.12 * sensorM(m) + 0.006 * Math.sin(t * 9);
  w.massa.position.x = d;
  w.molas[0].scale.x = 1.1 + d;
  w.molas[1].scale.x = -(1.1 - d);
  w.molas[0].position.x = -3.1;
  w.molas[1].position.x = 3.1;
  // Os eletrodos fixos acendem conforme a distância muda (é assim que o chip mede)
  const medida = Math.min(1, Math.abs(d) * 7);
  w.mFixo.emissive.copy(CIANO).multiplyScalar(0.03 + 0.18 * medida);
  // Decisão: sinal saindo pelos fios
  const dec = janela(t, T.decide - 0.1, T.decide + 0.3, T.decide + 1.8, L(7) + 0.2);
  cada(w.brilho.n, (i) => {
    const lado = i % 2 ? 1 : -1;
    const z = -2.4 + (Math.floor((i % 12) / 2) / 5) * 4.8;
    const u = frac(rnd(i, 2) + t * 0.7);
    const x = lado * (3.8 + u * 9);
    const y = u < 0.1 ? 0.12 + u * 6 : u < 0.2 ? 0.72 - (u - 0.1) * 4 : -0.66;
    w.brilho.p.setXYZ(i, x, y, z * (1 + 0.15 * Math.min(1, u * 8)));
    const b = dec * (1 - u) * 0.9;
    w.brilho.c.setXYZ(i, 0.3 * b, 0.85 * b, b);
  });
  w.brilho.p.needsUpdate = w.brilho.c.needsUpdate = true;
};

const atualizarGerador = (w: Mundo["ger"], t: number, m: number) => {
  // Fio fininho esquenta, espoleta estoura, pastilhas queimam de dentro para fora
  const fio = janela(t, T.fio - 0.1, T.fio + 0.6, T.queimam + 0.5, T.queimam + 1.5);
  w.mPonte.emissiveIntensity = 3 * fio;
  w.mFioExt.emissiveIntensity = 0.6 * janela(t, L(8) - 0.2, L(8), T.fio + 0.4, T.fio + 0.9);
  const estouro = janela(m, 16.5, 16.8, 17.2, 18.2);
  let quente = 0;
  w.lista.forEach((p, i) => {
    const b = cl((m - p.ini) / 1.3);
    const vivo = b > 0 && b < 1 ? Math.sin(b * Math.PI) : 0;
    quente += vivo;
    const esc = b >= 1 ? 0 : 1 - 0.75 * b;
    tmpQ.setFromEuler(p.rot);
    tmpS.set(esc, esc, esc);
    tmpM.compose(p.p, tmpQ, tmpS);
    w.past.setMatrixAt(i, tmpM);
    tmpS.set(esc * 1.12, esc * 1.3, esc * 1.12);
    tmpM.compose(p.p, tmpQ, tmpS);
    w.brasa.setMatrixAt(i, tmpM);
    w.brasa.instanceColor!.setXYZ(i, 1.0 * vivo, 0.42 * vivo, 0.08 * vivo);
  });
  w.past.instanceMatrix.needsUpdate = true;
  w.brasa.instanceMatrix.needsUpdate = true;
  w.brasa.instanceColor!.needsUpdate = true;
  const fogo = Math.min(1, quente / 60);
  w.fogo.intensity = 5 * fogo + 8 * estouro;
  // Gás: nasce nas pastilhas queimando, atravessa o filtro (esfria) e sai pelos furos
  const forca = liso(m, 17.1, 18) * (1 - 0.4 * liso(m, 20.8, 22));
  const n = w.gas.n;
  cada(n, (i) => {
    const a = Math.PI + 0.06 + rnd(i, 1) * (Math.PI - 0.12);
    const porta = Math.PI + ((Math.floor((a - Math.PI) / (Math.PI / PORTAS)) + 0.5) / PORTAS) * Math.PI;
    const k0 = frac(rnd(i, 2) + t * 0.22);
    const r = 0.6 + k0 * 3.6;
    const fora = cl((r - 2.0) / 0.3);
    const ang = a + (porta - a) * fora;
    const y0 = -0.4 + rnd(i, 3) * 0.8;
    const y = y0 + (0.25 - y0) * fora;
    w.gas.p.setXYZ(i, Math.cos(ang) * r, y + (fora ? (rnd(i, 4) - 0.5) * 0.2 * (r - 2.2) : 0), Math.sin(ang) * r);
    const vis = i / n < forca ? 1 : 0;
    const quenteG = r < 1.7 ? 1 : r < 2.0 ? 1 - (r - 1.7) / 0.3 : 0;
    const b = vis * (r > 2.2 ? Math.max(0, 1 - (r - 2.2) / 2.0) : 1) * 0.75;
    w.gas.c.setXYZ(i, b * (0.55 + 0.45 * quenteG), b * (0.75 - 0.3 * quenteG), b * (1.0 - 0.85 * quenteG));
  });
  w.gas.p.needsUpdate = w.gas.c.needsUpdate = true;
  // Faíscas presas no filtro
  const forcaF = liso(m, 17.2, 17.8) * (1 - liso(m, 21, 22));
  cada(w.faisca.n, (i) => {
    const a = Math.PI + 0.1 + rnd(i, 5) * (Math.PI - 0.2);
    const k0 = frac(rnd(i, 6) + t * 0.5);
    const r = Math.min(0.6 + k0 * 2.2, 1.66);
    const y = -0.4 + rnd(i, 7) * 0.8;
    w.faisca.p.setXYZ(i, Math.cos(a) * r, y, Math.sin(a) * r);
    const preso = r >= 1.66 ? 1 - (k0 * 2.2 - 1.06) / 1.14 : 1;
    const b = forcaF * Math.max(0, preso);
    w.faisca.c.setXYZ(i, b, 0.6 * b, 0.15 * b);
  });
  w.faisca.p.needsUpdate = w.faisca.c.needsUpdate = true;
  // Clarão da espoleta
  cada(w.clarao.n, (i) => {
    const th = rnd(i, 8) * Math.PI * 2;
    const r = 0.05 + estouro * 0.45 * rnd(i, 9);
    w.clarao.p.setXYZ(i, Math.cos(th) * r, 0.15 + (rnd(i, 10) - 0.5) * 0.4, -Math.abs(Math.sin(th) * r));
    const b = estouro;
    w.clarao.c.setXYZ(i, b, 0.85 * b, 0.5 * b);
  });
  w.clarao.p.needsUpdate = w.clarao.c.needsUpdate = true;
};

const atualizar = (w: Mundo, t: number, cena: number) => {
  const m = ms(t);
  w.carro.g.visible = cena === 1 || cena === 3 || cena === 5;
  w.chip.g.visible = cena === 2;
  w.ger.g.visible = cena === 4;
  // Peça citada acende
  Object.values(w.destaques).flat().forEach((x) => x.emissive.setRGB(0, 0, 0));
  if (w.carro.g.visible) atualizarCarro(w.carro, t, m);
  if (w.chip.g.visible) atualizarChip(w.chip, t, m);
  if (w.ger.g.visible) atualizarGerador(w.ger, t, m);
  realce.forEach(([nome, a0, a1]) => {
    const s = janela(t, a0, a0 + 0.35, a1 - 0.5, a1);
    if (s <= 0) return;
    w.destaques[nome].forEach((x) => { x.emissive.copy(MARCA).lerp(CIANO, 0.4).multiplyScalar(0.5 * s); });
  });
};

const Cena3D: React.FC<{ t: number }> = ({ t }) => {
  const { gl, scene, camera: cam, size } = useThree();
  const w = useMemo(() => construir(gl), [gl]);
  const composer = useMemo(() => {
    const c = compositor3d(gl, scene, cam, size, 0.38);
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = 0.9;
    scene.environment = w.ambiente;
    return c;
  }, [gl, scene, cam, size, w]);
  scene.environmentIntensity = 0.45;
  const c = estado(t);
  const pc = cam as THREE.PerspectiveCamera;
  pc.position.copy(c.p);
  pc.up.copy(c.up);
  pc.fov = c.fov;
  pc.near = 0.05;
  pc.far = 500;
  pc.lookAt(c.l);
  pc.updateProjectionMatrix();
  atualizar(w, t, c.cena);
  focar(composer, c.p.distanceTo(c.l));
  useFrame(() => composer.render(), 1);
  return <primitive object={w.raiz} />;
};

const cintoMundo = (t: number): [number, number, number] => {
  const p = V(0.2, 2.9, -0.75).applyMatrix4(bonecoMatriz(ms(t)));
  return [p.x, p.y, p.z];
};
const ETIQUETAS: Et[] = [
  [T.central + 0.05, Math.min(T.central + 2.6, T.sensor - 0.1), "central", () => [ACU.x, ACU.y + 0.25, ACU.z]],
  [T.sensor + 0.05, Math.min(T.sensor + 2.6, L(5) - 0.35), "sensor", () => [ACU.x + 0.25, ACU.y + 0.02, ACU.z + 0.15]],
  [T.silicio + 0.05, Math.min(T.silicio + 2.4, T.molas - 0.1), "silício", () => [C2.x + 0.4, 0.45, C2.z]],
  [T.molas + 0.05, T.molas + 2.6, "molas", () => [C2.x - 2.6, 0.35, C2.z]],
  [T.gerador + 0.05, Math.min(T.gerador + 2.4, T.pastilhas - 0.1), "gerador de gás", () => [C4.x + 1.2, 0.64, -1.0]],
  [T.pastilhas + 0.05, T.pastilhas + 2.6, "pastilhas", () => [C4.x - 1.0, 0.32, -0.55]],
  [T.fio + 0.05, Math.min(T.fio + 2.2, T.espoleta - 0.05), "fio", () => [C4.x, 0.14, 0]],
  [T.espoleta + 0.05, T.espoleta + 2.4, "espoleta", () => [C4.x, 0.36, -0.05]],
  [T.filtro + 0.05, T.filtro + 2.6, "filtro", () => [C4.x - 1.86, 0.3, -0.25]],
  [T.costura, Math.min(T.costura + 2.2, T.duzentos - 0.25), "costura", () => paraMundo(0.82, 0.8, 0.46)],
  [T.furinhos + 0.05, T.furinhos + 2.6, "furo", (t) => ventMundo(ms(t))],
  [T.cinto + 0.05, T.cinto + 2.6, "cinto", cintoMundo],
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
      <Capa t={t} ate={4.7} a="O AIRBAG ENCHE EM" b="0,03 s" />
      <Etiqueta t={t} lista={ETIQUETAS} cam={c} />
      <Numero t={t} de={T.zero - 0.1} ate={T.zero + 2.6} valor="0 ms" unidade="a batida" />
      <Numero t={t} de={T.quinze - 0.1} ate={T.decide + 1.8} valor="15 ms" unidade="a central decide" />
      <Numero t={t} de={T.nitrogenio - 0.1} ate={T.nitrogenio + 2.6} valor="N₂" unidade="gás nitrogênio" />
      <Numero t={t} de={T.duzentos - 0.1} ate={T.duzentos + 2.4} valor="200 km/h" unidade="a bolsa saindo" />
      <Numero t={t} de={T.sessenta - 0.1} ate={T.sessenta + 2.6} valor="60 L" unidade="de gás na bolsa" />
      <Numero t={t} de={T.trinta2 - 0.1} ate={DURACAO - 1.6} valor="0,03 s" unidade="para encher a bolsa" />
      <Assinatura t={t} de={DURACAO - 1.5} a="O AIRBAG" />
      <LegendaCurta t={t} blocos={blocos} />
      <Escuro t={t} cortes={cortesDe(CENAS)} fim={DURACAO + 1} />
      <Audios volume={0.22} />
    </AbsoluteFill>
  );
};
export const RemotionRoot: React.FC = () => <Composition id="Video" component={Video} durationInFrames={Math.round(DURACAO * 30)} fps={30} width={1080} height={1920} />;
