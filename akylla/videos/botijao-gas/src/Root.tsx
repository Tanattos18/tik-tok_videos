import { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, Composition, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useFrame, useThree } from "@react-three/fiber";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { fazerCamera, cortesDe, type Cena } from "../../../base/camera";
import { janela, liso } from "../../../base/mat";
import { cada, pontos, texPonto } from "../../../base/tres";
import { aplicarVisual3d, compositor3d, focar } from "../../../base/visual3d";
import { Audios, Escuro } from "../../../base/ui";
import { Assinatura, Capa, Etiqueta, LegendaCurta, Numero, blocosCurtos, fundoEstudio, type Et, type Palavra } from "../../../base/tela";
import transcript from "../public/transcript.json";

// Botijão P13 em corte, de pé: casca de aço pintada, líquido (propano+butano) embaixo e gás em cima, válvula de latão,
// regulador com mola e membrana, mangueira e queimador. Desenho próprio; tudo deriva de t.
const DURACAO = 70.4;
const palavras = transcript as Palavra[];
const blocos = blocosCurtos(palavras);
// Início de cada linha da narração
const LINHAS = [0.0, 4.58, 8.76, 11.04, 14.74, 19.62, 24.8, 28.16, 31.94, 33.98, 37.48, 40.82, 42.62, 45.76, 51.5, 56.94, 63.02, 66.78];
const L = (i: number) => LINHAS[i];
const FIM = palavras[palavras.length - 1].end + 0.3;
const FECHA = [66.0, 67.0];

const fechado = (t: number) => 1 - janela(t, L(2) + 0.4, L(2) + 1.8, FECHA[0], FECHA[1]);
const nivel = (t: number) => 0.85 - 0.13 * liso(t, L(9) + 1, L(13));
const fluxo = (t: number) => liso(t, L(8) + 1.0, L(8) + 1.8) * (1 - liso(t, FECHA[0], FECHA[1]));
const chama = (t: number) => fluxo(t);
const gelo = (t: number) => liso(t, 47.5, 52.5) * (1 - liso(t, 62, 63));
const cheiro = (t: number) => janela(t, 58.5, 59.2, 62.8, 63.4);
const bolhas = (t: number) => janela(t, L(11) + 0.3, L(11) + 1.0, L(13) - 0.3, L(13) + 0.6) + 0.35 * janela(t, L(13) + 0.6, L(13) + 1.2, FECHA[0], FECHA[1]);

const CENAS: Cena[] = [
  {
    cena: 1,
    ks: [
      [0, 4.5, 1.0, 10, 0.6, 0.5, 0, 38],
      [L(1), 3.0, 0.8, 10, 0.5, 0.5, 0, 38],
      [L(2), 1.2, 0.6, 9.2, 0.3, 0.4, 0, 38],
      [L(2) + 1.8, 0.4, 0.4, 7.8, 0, 0.3, 0, 38],
      [L(3) + 0.3, 0.5, 0.4, 7.6, 0, 0.45, 0, 38],
      [L(5), -0.6, 0.5, 7.6, 0, 0.4, 0, 38],
      [L(7), 0.0, 0.2, 7.6, 0.2, 0.2, 0, 38],
      [L(8) - 0.3, 1.0, 0.6, 9.5, 0.9, 0.2, 0, 38],
      [L(9), 1.6, 1.3, 7.8, 0.9, 1.0, 0, 38],
      [L(10), 0.8, 0.6, 8.2, 0.4, 0.4, 0, 38],
      [L(11), 0.3, 0.3, 7.2, 0, 0.3, 0, 38],
      [L(13) - 0.2, 1.1, -0.9, 6.6, 0, -0.7, 0, 38],
      [L(13) + 3.5, 1.4, -0.8, 6.4, 0.1, -0.7, 0, 38],
      [L(14) - 0.4, 1.8, 0.2, 9, 0.5, 0.3, 0, 38],
    ],
  },
  {
    cena: 2,
    ks: [
      [L(14) - 0.2, 1.1, 2.5, 4.2, 0.1, 2.3, 0, 38],
      [L(14) + 3.0, 0.5, 2.5, 3.8, 0.1, 2.3, 0, 38],
      [L(15) - 0.4, -0.4, 2.5, 3.6, 0.1, 2.3, 0, 38],
    ],
  },
  {
    cena: 3,
    ks: [
      [L(15) - 0.2, 3.0, 1.0, 10, 1.0, 0.8, 0, 38],
      [L(16) - 0.2, 0.8, 0.5, 8.5, 0.3, 0.3, 0, 38],
      [L(17) - 0.2, 1.5, 0.6, 9.5, 0.4, 0.4, 0, 38],
      [DURACAO, 4.2, 1.0, 10, 0.6, 0.5, 0, 38],
    ],
  },
];
const estado = fazerCamera(CENAS);

// ---------- Peças ----------
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const alea = (i: number, s: number) => {
  const x = Math.sin(i * 12.9898 + s * 78.233) * 43758.5453;
  return x - Math.floor(x);
};
const frac = (x: number) => x - Math.floor(x);
// Raio interno do botijão em y (corpo r=0,9; cúpulas encolhendo)
const rIn = (y: number) => (y > 1.15 ? Math.max(0.2, 0.9 - (y - 1.15) * 2.4) : y < -1.15 ? Math.max(0.2, 0.9 - (-1.15 - y) * 0.9) : 0.9);
// Percurso do gás: do topo do tanque, pela válvula e regulador, até o queimador
const CURVA = new THREE.CatmullRomCurve3([V(0, 0.9, 0), V(0, 1.6, 0), V(0, 2.3, 0), V(0.5, 2.3, 0), V(1.2, 2.45, 0), V(1.7, 1.6, 0), V(1.7, 0.2, 0), V(1.65, -1.3, 0), V(1.85, -1.62, 0)], false, "catmullrom", 0.3);
const CAM = CURVA.getPoints(300);
const MANGUEIRA = new THREE.CatmullRomCurve3(CAM.slice(100).filter((_, i) => i % 4 === 0), false, "catmullrom", 0.3);

const construir = (gl: THREE.WebGLRenderer) => {
  const pm = new THREE.PMREMGenerator(gl);
  const ambiente = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  gl.localClippingEnabled = true;
  const plano = new THREE.Plane(new THREE.Vector3(0, 0, -1), 0);
  const raiz = new THREE.Group();
  const cortar = (...ms: THREE.Material[]) => ms.forEach((m) => { m.clippingPlanes = [plano]; m.clipShadows = true; });

  // Casca de aço pintada (pé, corpo com cúpulas, pescoço)
  const mPintura = new THREE.MeshStandardMaterial({ color: "#c8402a", metalness: 0.45, roughness: 0.32, side: THREE.DoubleSide });
  const perfil = [[0.02, -1.45], [0.55, -1.45], [0.9, -1.35], [1.0, -1.15], [1.0, 1.15], [0.9, 1.35], [0.55, 1.45], [0.3, 1.52], [0.3, 1.6]].map(([r, y]) => new THREE.Vector2(r, y));
  raiz.add(new THREE.Mesh(new THREE.LatheGeometry(perfil, 72), mPintura));
  // Geada na parte de baixo (até a altura do líquido)
  const mGelo = new THREE.MeshStandardMaterial({ color: "#eaf6ff", roughness: 0.9, metalness: 0, transparent: true, opacity: 0, side: THREE.DoubleSide });
  const perfilG = [[0.02, -1.452], [0.55, -1.452], [0.905, -1.352], [1.012, -1.15], [1.012, 0.75]].map(([r, y]) => new THREE.Vector2(r, y));
  raiz.add(new THREE.Mesh(new THREE.LatheGeometry(perfilG, 72), mGelo));
  // Pé (anel) e protetor da válvula (anel com 3 colunas)
  const mAco = new THREE.MeshStandardMaterial({ color: "#aeb4bd", metalness: 0.9, roughness: 0.3, side: THREE.DoubleSide });
  const pe = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.86, 0.3, 48, 1, true), mAco);
  pe.position.y = -1.6;
  const anel = new THREE.Mesh(new THREE.TorusGeometry(0.66, 0.05, 12, 48), mAco);
  anel.rotation.x = Math.PI / 2;
  anel.position.y = 1.72;
  raiz.add(pe, anel);
  for (let k = 0; k < 3; k++) {
    const a = (k * 2 * Math.PI) / 3 + 0.5;
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.34, 10), mAco);
    col.position.set(0.66 * Math.cos(a), 1.55, 0.66 * Math.sin(a));
    raiz.add(col);
  }
  // Válvula de latão
  const mLatao = new THREE.MeshStandardMaterial({ color: "#c8a24a", metalness: 0.95, roughness: 0.28, emissive: new THREE.Color("#000000"), side: THREE.DoubleSide });
  const valvula = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.45, 32), mLatao);
  valvula.position.y = 1.72;
  raiz.add(valvula);
  // Regulador: corpo azul, tampa, saída, mola e membrana (visíveis no corte)
  const mCorpo = new THREE.MeshStandardMaterial({ color: "#2f5fe0", metalness: 0.2, roughness: 0.45, side: THREE.DoubleSide });
  const regulador = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.6, 40, 1, true), mCorpo);
  regulador.position.y = 2.25;
  const tampa = new THREE.Mesh(new THREE.SphereGeometry(0.4, 40, 12, 0, Math.PI * 2, 0, Math.PI / 2), mCorpo);
  tampa.scale.y = 0.55;
  tampa.position.y = 2.55;
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.3, 0.12, 40), mCorpo);
  base.position.y = 1.99;
  const saida = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.3, 16), mLatao);
  saida.rotation.z = Math.PI / 2;
  saida.position.set(0.5, 2.3, 0);
  raiz.add(regulador, tampa, base, saida);
  const mMola = new THREE.MeshStandardMaterial({ color: "#d9dde3", metalness: 1, roughness: 0.2, emissive: new THREE.Color("#000000") });
  const helice: THREE.Vector3[] = [];
  for (let k = 0; k <= 80; k++) helice.push(V(0.16 * Math.cos(k * 0.5), 2.18 + (k / 80) * 0.36, 0.16 * Math.sin(k * 0.5)));
  raiz.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(helice), 240, 0.022, 8), mMola));
  const mMembrana = new THREE.MeshStandardMaterial({ color: "#efe6cf", metalness: 0, roughness: 0.7, emissive: new THREE.Color("#000000") });
  const membrana = new THREE.Mesh(new THREE.CylinderGeometry(0.37, 0.37, 0.03, 40), mMembrana);
  membrana.position.y = 2.12;
  raiz.add(membrana);
  cortar(mPintura, mGelo, mAco, mLatao, mCorpo, mMola, mMembrana);

  // Líquido (corte em z=0) e gás (cor suave): faces do corte
  const mLiq = new THREE.MeshStandardMaterial({ color: "#2a6bff", transparent: true, opacity: 0.34, emissive: new THREE.Color("#12308a"), roughness: 0.3, depthWrite: false });
  const liq = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1), mLiq);
  const mTopo = new THREE.MeshBasicMaterial({ color: "#7fd6ff", toneMapped: false });
  const topo = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.025, 0.02), mTopo);
  const mGas = new THREE.MeshBasicMaterial({ color: "#bfe9ff", transparent: true, opacity: 0.08, depthWrite: false, toneMapped: false });
  const gas = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1), mGas);
  raiz.add(liq, topo, gas);

  // Mangueira e queimador com chama
  const mMangueira = new THREE.MeshStandardMaterial({ color: "#16181d", roughness: 0.6, transparent: true, opacity: 0.5 });
  raiz.add(new THREE.Mesh(new THREE.TubeGeometry(MANGUEIRA, 120, 0.055, 12), mMangueira));
  const queimador = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.3, 0.14, 32), new THREE.MeshStandardMaterial({ color: "#2a2d36", metalness: 0.8, roughness: 0.4 }));
  queimador.position.set(2.05, -1.68, 0);
  const mChama = new THREE.MeshBasicMaterial({ color: "#4aa8ff", transparent: true, opacity: 0.85, toneMapped: false });
  const chamaM = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.55, 20), mChama);
  chamaM.position.set(2.05, -1.35, 0);
  const miolo = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.3, 16), new THREE.MeshBasicMaterial({ color: "#d9f1ff", transparent: true, opacity: 0.9, toneMapped: false }));
  miolo.position.set(2.05, -1.43, 0);
  raiz.add(queimador, chamaM, miolo);

  // Chão e cúpula de fundo
  const chao = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.MeshStandardMaterial({ color: "#151826", metalness: 0.3, roughness: 0.55 }));
  chao.rotation.x = -Math.PI / 2;
  chao.position.y = -1.75;
  raiz.add(chao);
  raiz.add(new THREE.Mesh(new THREE.SphereGeometry(60, 48, 24), new THREE.MeshBasicMaterial({ map: fundoEstudio(), side: THREE.BackSide, fog: false, toneMapped: false })));

  // Luzes: principal quente, contraluz fria, roxo da marca, luz da chama
  const hemi = new THREE.HemisphereLight("#ffffff", "#2b2440", 1.1);
  const sol = new THREE.DirectionalLight("#ffffff", 2.6);
  raiz.add(hemi, sol);
  aplicarVisual3d(raiz, { sol: [5, 10, 8], alvo: [0, 0, 0], area: 9, raioMax: 0.03 });
  const contra = new THREE.DirectionalLight("#7fb6ff", 2.2);
  contra.position.set(-3, 6, -9);
  const roxa = new THREE.PointLight("#8b3dff", 2.5, 16, 1.6);
  roxa.position.set(-5, 1, 5);
  const luzChama = new THREE.PointLight("#4aa8ff", 0, 6, 2);
  luzChama.position.set(2.05, -1.2, 0.8);
  raiz.add(contra, contra.target, roxa, luzChama);
  liq.castShadow = topo.castShadow = gas.castShadow = false;

  // Partículas: líquido, gás do topo, bolhas, fluxo pela válvula e poeira do estúdio
  const tex = texPonto();
  const pLiq = pontos(800, 0.06, tex, true);
  const pGas = pontos(260, 0.09, tex, true);
  const pBol = pontos(90, 0.14, tex, true);
  const pFlux = pontos(220, 0.1, tex, true);
  const poeira = pontos(120, 0.05, tex, true);
  raiz.add(pLiq.obj, pGas.obj, pBol.obj, pFlux.obj, poeira.obj);
  const destaques = { mola: [mMola], membrana: [mMembrana], valvula: [mLatao] } as Record<string, THREE.MeshStandardMaterial[]>;
  return { raiz, plano, mGelo, liq, topo, gas, chamaM, miolo, mChama, luzChama, pLiq, pGas, pBol, pFlux, poeira, destaques, ambiente };
};
type Mundo = ReturnType<typeof construir>;

const realce: [string, number, number, string][] = [
  ["mola", 54.98, 55.5, "#12d6ff"],
  ["membrana", 55.52, 56.9, "#e04bff"],
  ["valvula", 35.52, 36.2, "#ffb347"],
  ["valvula", 65.38, 66.7, "#ffb347"],
];
// Ponto dentro de um semidisco (z <= 0, o lado que o corte mostra) a partir de dois números pseudo-aleatórios
const noDisco = (i: number, s: number, raio: number): [number, number] => {
  const a = Math.PI + alea(i, s) * Math.PI;
  const r = raio * Math.sqrt(alea(i, s + 1));
  return [r * Math.cos(a), r * Math.sin(a) * 0.95];
};

const atualizar = (m: Mundo, t: number, dist: number) => {
  m.plano.constant = 0.02 + 6 * fechado(t);
  const nv = nivel(t);
  const tam = Math.min(0.14, Math.max(0.032, 0.011 * dist));
  // Faces do corte: líquido e gás
  const hl = nv + 1.25;
  m.liq.scale.set(1, hl, 1);
  m.liq.position.set(0, -1.25 + hl / 2, -0.001);
  m.topo.position.set(0, nv, 0.0);
  const hg = 1.2 - nv;
  m.gas.scale.set(1, hg, 1);
  m.gas.position.set(0, nv + hg / 2, -0.001);
  // Geada e chama
  m.mGelo.opacity = 0.4 * gelo(t);
  const f = chama(t);
  const tr = 1 + 0.12 * Math.sin(t * 23) + 0.08 * Math.sin(t * 37);
  m.chamaM.scale.set(f * (1 + 0.06 * Math.sin(t * 19)), Math.max(0.001, f * tr), f);
  m.chamaM.position.y = -1.61 + 0.275 * f * tr;
  m.miolo.scale.set(f, Math.max(0.001, f * tr), f);
  m.miolo.position.y = -1.61 + 0.15 * f * tr;
  m.luzChama.intensity = 2.2 * f;
  // Peça citada acende
  Object.values(m.destaques).flat().forEach((x) => x.emissive.setRGB(0, 0, 0));
  realce.forEach(([k, a0, a1, cor]) => {
    const s = janela(t, a0, a0 + 0.3, a1 - 0.2, a1);
    if (s > 0) m.destaques[k].forEach((x) => x.emissive.set(cor).multiplyScalar(0.8 * s));
  });
  // Líquido: pontos parados como água (leve tremor), azuis em dois tons (propano e butano)
  m.pLiq.mat.size = tam * 0.7;
  cada(m.pLiq.n, (i) => {
    const y = -1.2 + alea(i, 2) * (nv + 1.2);
    const [x, z] = noDisco(i, 5, Math.max(0.1, rIn(y) - 0.06));
    m.pLiq.p.setXYZ(i, x + 0.015 * Math.sin(t * 2 + i), y + 0.015 * Math.sin(t * 2.3 + i * 1.3), z + 0.015 * Math.cos(t * 1.7 + i));
    const tom = i % 2 ? [0.1, 0.28, 0.5] : [0.16, 0.42, 0.55];
    m.pLiq.c.setXYZ(i, tom[0], tom[1], tom[2]);
  });
  // Gás em cima: poucas moléculas, rápidas
  m.pGas.mat.size = tam;
  const agita = 1 - 0.3 * janela(t, L(10), L(10) + 0.6, L(11) + 0.2, L(11) + 1.0);
  cada(m.pGas.n, (i) => {
    const y0 = nv + 0.05 + alea(i, 3) * (1.22 - nv);
    const [x, z] = noDisco(i, 9, Math.max(0.1, rIn(y0) - 0.08));
    const k = 0.1 * agita;
    m.pGas.p.setXYZ(i, x + k * Math.sin(t * 3.1 + i * 2.1), y0 + k * 0.7 * Math.sin(t * 2.7 + i * 1.7), z * 0.9 + k * 0.5 * Math.cos(t * 3.3 + i));
    m.pGas.c.setXYZ(i, 0.55, 0.78, 0.9);
  });
  // Bolhas: o líquido ferve e sobe como gás
  m.pBol.mat.size = tam * 1.4;
  const bo = bolhas(t);
  cada(m.pBol.n, (i) => {
    const u = frac(alea(i, 11) + t * (0.25 + 0.15 * alea(i, 12)));
    const y = -1.15 + u * (nv + 1.15);
    const [x, z] = noDisco(i, 14, Math.max(0.1, rIn(y) - 0.12));
    m.pBol.p.setXYZ(i, x + 0.04 * Math.sin(t * 4 + i), y, z);
    const b = bo * (u > 0.93 ? (1 - u) / 0.07 : u < 0.05 ? u / 0.05 : 1) * 0.55;
    m.pBol.c.setXYZ(i, 0.8 * b, 0.95 * b, b);
  });
  // Fluxo pela válvula, regulador e mangueira (amarelado no "cheiro")
  m.pFlux.mat.size = tam * 0.8;
  const fx = fluxo(t);
  const ch = cheiro(t);
  cada(m.pFlux.n, (i) => {
    const u = frac(i * 0.6180339 + t * 0.2);
    const p = CAM[Math.min(CAM.length - 1, Math.floor(u * (CAM.length - 1)))];
    m.pFlux.p.setXYZ(i, p.x + 0.02 * Math.sin(t * 6 + i), p.y, p.z + 0.02 * Math.cos(t * 5 + i));
    const b = fx * (u < 0.04 ? u / 0.04 : u > 0.96 ? (1 - u) / 0.04 : 1) * 0.8;
    m.pFlux.c.setXYZ(i, (0.75 + 0.2 * ch) * b, (0.92 + 0.03 * ch) * b, (1 - 0.75 * ch) * b);
  });
  m.pLiq.p.needsUpdate = m.pLiq.c.needsUpdate = m.pGas.p.needsUpdate = m.pGas.c.needsUpdate = true;
  m.pBol.p.needsUpdate = m.pBol.c.needsUpdate = m.pFlux.p.needsUpdate = m.pFlux.c.needsUpdate = true;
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

const ETIQUETAS: Et[] = [
  [11.84, 13.4, "líquido", () => [0.3, -0.4, -0.2]],
  [13.9, 14.7, "gás", () => [0.0, 1.0, -0.2]],
  [17.48, 19.4, "pressão", () => [0.0, 1.0, -0.2]],
  [21.08, 21.6, "propano", () => [-0.3, -0.2, -0.2]],
  [21.64, 23.1, "butano", () => [0.3, -0.5, -0.2]],
  [33.28, 34.0, "fogão", () => [2.05, -1.45, 0]],
  [35.52, 36.4, "válvula", () => [0.0, 1.75, 0.2]],
  [36.52, 37.4, "mangueira", () => [1.7, 0.3, 0]],
  [42.62, 44.0, "ferve", () => [0.0, 0.3, -0.2]],
  [49.94, 51.4, "gelo", () => [0.95, -0.8, 0.3]],
  [53.84, 54.9, "regulador", () => [0.0, 2.65, 0]],
  [54.98, 55.5, "mola", () => [0.0, 2.35, -0.1]],
  [55.52, 56.9, "membrana", () => [0.0, 2.12, -0.1]],
  [58.7, 61.0, "cheiro", () => [1.7, 0.3, 0]],
  [63.02, 64.1, "líquido", () => [0.3, -0.4, -0.2]],
  [64.18, 65.2, "gás", () => [0.0, 1.0, -0.2]],
  [65.38, 66.7, "válvula", () => [0.0, 1.75, 0.2]],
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
      <Capa t={t} ate={4.5} a="13 KG" b="DE GÁS" />
      <Etiqueta t={t} lista={ETIQUETAS} cam={c} />
      <Numero t={t} de={4.7} ate={8.4} valor="24 L" unidade="de líquido lá dentro" />
      <Numero t={t} de={24.9} ate={28.0} valor="×250" unidade="de líquido para gás" />
      <Assinatura t={t} de={FIM} a="O BOTIJÃO" />
      <LegendaCurta t={t} blocos={blocos} />
      <Escuro t={t} cortes={cortesDe(CENAS)} fim={DURACAO + 1} />
      <Audios volume={0.2} />
    </AbsoluteFill>
  );
};
export const RemotionRoot: React.FC = () => <Composition id="Video" component={Video} durationInFrames={Math.round(DURACAO * 30)} fps={30} width={1080} height={1920} />;
