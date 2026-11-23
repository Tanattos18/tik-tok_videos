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
import { Assinatura, Capa, Etiqueta, LegendaCurta, blocosCurtos, fundoEstudio, type Et, type Palavra } from "../../../base/tela";
import transcript from "../public/transcript.json";

// Direção elétrica (EPS de coluna): volante, coluna, sensor de torque, central, motor com engrenagem, pinhão e cremalheira
// com as duas rodas. Desenho próprio; todo o movimento deriva de theta(t) (volante) e do esforço do motor.
const DURACAO = 79.8;
const palavras = transcript as Palavra[];
const blocos = blocosCurtos(palavras);
const LINHAS = [0.2, 5.14, 9.3, 11.78, 15.4, 19.92, 23.51, 27.71, 30.6, 36.3, 39.74, 43.27, 45.83, 51.27, 56.09, 62.18, 69.14, 74.2];
const FIM = palavras[palavras.length - 1].end + 0.3;

const PR = 0.27; // raio do pinhão: a cremalheira anda PR * ângulo
const theta = (t: number) => 1.6 * Math.sin(0.55 * t);
const dTheta = (t: number) => Math.cos(0.55 * t);
// Esforço da mão medido pelo sensor (torção) e ajuda do motor
const ajuda = (t: number) => {
  const amp = 1 - 0.75 * liso(t, 56.0, 57.0) * (1 - liso(t, 62.2, 63.5));
  const falha = 1 - liso(t, 69.2, 69.8) * (1 - liso(t, 74.2, 74.8));
  return liso(t, 45.8, 47.2) * amp * falha * Math.abs(dTheta(t));
};
const torcao = (t: number) => 0.45 * dTheta(t) * liso(t, 30.0, 31.5) * (1 - 0.65 * ajuda(t));
const fluxoA = (t: number) => janela(t, 39.9, 40.4, 68.8, 69.4);
const fluxoB = (t: number) => janela(t, 46.9, 47.4, 68.8, 69.4) * (0.3 + 0.7 * Math.abs(dTheta(t)));
const bomba = (t: number) => janela(t, 66.0, 66.6, 68.8, 69.4);

const CENAS: Cena[] = [
  {
    cena: 1,
    ks: [
      [0, 5.5, 2.6, 15.5, 0, -0.4, 0, 38],
      [5.14, 3.5, 1.6, 14.5, 0, -0.2, 0, 38],
      [9.3, 2.2, 1.2, 13.5, 0, -0.3, 0, 38],
      [11.78, 2.6, 3.4, 8.2, 0, 2.3, 0, 38],
      [14.5, -2.6, 1.6, 8.0, 0, 1.4, 0, 38],
      [17.5, 1.8, 0.0, 5.6, 0, -1.0, 0.3, 38],
      [21.5, 2.4, 0.3, 6.6, 0, -1.2, 0.3, 38],
      [25.5, 0.0, 0.6, 14.5, 0, -1.8, 0, 38],
      [29.5, 3.5, 1.5, 13.5, 0, -0.7, 0, 38],
      [33.0, 2.3, 1.0, 5.4, 0, 0.3, 0, 38],
      [38.5, -1.8, 0.8, 5.4, 0, 0.3, 0, 38],
      [41.5, -3.6, 1.2, 6.8, -1.0, 0.3, 0, 38],
      [44.5, -3.4, 1.6, 8.0, -0.9, 0.2, 0, 38],
      [48.0, 3.0, -0.4, 5.8, 0.55, -0.6, 0, 38],
      [53.0, 4.0, 1.5, 14.0, 0, -0.5, 0, 38],
      [58.0, -3.0, 1.8, 14.0, 0, -0.7, 0, 38],
      [64.0, 0.5, 1.5, 12.5, 0, -1.0, 0, 38],
      [67.0, -4.5, 1.2, 10.5, -1.2, -1.3, 0, 38],
      [71.0, 3.0, 2.0, 14.0, 0, -0.5, 0, 38],
      [76.5, 4.5, 2.5, 15.5, 0, -0.4, 0, 38],
      [DURACAO, 5.5, 3.0, 16.0, 0, -0.4, 0, 38],
    ],
  },
];
const estado = fazerCamera(CENAS);

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const frac = (x: number) => x - Math.floor(x);
const CURVA_A = new THREE.CatmullRomCurve3([V(-0.34, 0.3, 0.05), V(-0.7, 0.35, 0.1), V(-1.05, 0.3, 0.1)], false, "catmullrom", 0.3);
const CURVA_B = new THREE.CatmullRomCurve3([V(-1.5, 0.02, 0.1), V(-1.45, -0.5, -0.3), V(-0.8, -0.85, -0.6), V(0.2, -0.8, -0.6), V(0.62, -0.75, -0.28)], false, "catmullrom", 0.3);
const PA = CURVA_A.getPoints(60);
const PB = CURVA_B.getPoints(120);

const engrenagem = (r: number, dentes: number, h: number, mat: THREE.Material) => {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new THREE.CylinderGeometry(r * 0.88, r * 0.88, h, 36), mat));
  for (let k = 0; k < dentes; k++) {
    const a = (k * 2 * Math.PI) / dentes;
    const d = new THREE.Mesh(new THREE.BoxGeometry(((2 * Math.PI * r) / dentes) * 0.5, h, r * 0.2), mat);
    d.position.set(r * 0.95 * Math.sin(a), 0, r * 0.95 * Math.cos(a));
    d.rotation.y = a;
    g.add(d);
  }
  return g;
};

const construir = (gl: THREE.WebGLRenderer) => {
  const pm = new THREE.PMREMGenerator(gl);
  const ambiente = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  const raiz = new THREE.Group();
  const em = () => new THREE.Color("#000000");
  const mAco = new THREE.MeshStandardMaterial({ color: "#b4bac4", metalness: 0.92, roughness: 0.28, emissive: em() });
  const mEixo = new THREE.MeshStandardMaterial({ color: "#d3d8df", metalness: 0.95, roughness: 0.22, emissive: em() });
  const mBorracha = new THREE.MeshStandardMaterial({ color: "#16181d", metalness: 0.05, roughness: 0.85 });
  const mPlastico = new THREE.MeshStandardMaterial({ color: "#23262e", metalness: 0.1, roughness: 0.5 });
  const mPinhao = new THREE.MeshStandardMaterial({ color: "#c8a24a", metalness: 0.95, roughness: 0.3, emissive: em() });
  const mRack = new THREE.MeshStandardMaterial({ color: "#aab2bd", metalness: 0.92, roughness: 0.3, emissive: em() });
  const mMotor = new THREE.MeshStandardMaterial({ color: "#2f5fe0", metalness: 0.35, roughness: 0.35, emissive: em() });
  const mSensor = new THREE.MeshStandardMaterial({ color: "#e8eef7", metalness: 0.5, roughness: 0.3, emissive: em() });
  const mEcu = new THREE.MeshStandardMaterial({ color: "#1d6b4a", metalness: 0.3, roughness: 0.45, emissive: em() });
  const mCapa = new THREE.MeshStandardMaterial({ color: "#c8402a", metalness: 0.4, roughness: 0.35 });

  // Volante (anel inclinado) com 3 raios e cubo, preso ao topo da coluna
  const volP = new THREE.Group();
  volP.position.set(0, 2.9, 0);
  volP.rotation.x = 0.45;
  const volG = new THREE.Group();
  volP.add(volG);
  const anel = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.1, 18, 64), mPlastico);
  anel.rotation.x = Math.PI / 2;
  volG.add(anel);
  for (let k = 0; k < 3; k++) {
    const a = (k * 2 * Math.PI) / 3 + Math.PI / 2;
    const raio = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.07, 0.12), mPlastico);
    raio.position.set(0.5 * Math.cos(a), 0, 0.5 * Math.sin(a));
    raio.rotation.y = -a;
    volG.add(raio);
  }
  const cubo = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.24, 0.18, 32), mCapa);
  volG.add(cubo);
  const marca = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.13, 0.22), new THREE.MeshBasicMaterial({ color: "#12d6ff", toneMapped: false }));
  marca.position.set(0, 0, 0.98);
  volG.add(marca);
  raiz.add(volP);
  raiz.add(new THREE.Mesh(new THREE.SphereGeometry(0.15, 24, 16), mAco).translateY(2.9));

  // Coluna: parte de cima (gira com a mão, theta) e parte de baixo (gira com o pinhão, theta - torção)
  const chave = (g: THREE.Group, ys: number[]) =>
    ys.forEach((y) => {
      const c = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.18, 0.05), new THREE.MeshBasicMaterial({ color: "#ffb347", toneMapped: false }));
      c.position.set(0.09, y, 0);
      g.add(c);
    });
  const eixoSup = new THREE.Group();
  const cs = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 2.3, 24), mEixo);
  cs.position.y = 1.75;
  eixoSup.add(cs);
  const discoSup = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.05, 40), mSensor);
  discoSup.position.y = 0.6;
  const barraSup = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.3, 16), mEixo);
  barraSup.position.y = 0.45;
  const marcaSup = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.07, 0.1), new THREE.MeshBasicMaterial({ color: "#12d6ff", toneMapped: false }));
  marcaSup.position.set(0.26, 0.6, 0);
  eixoSup.add(discoSup, barraSup, marcaSup);
  chave(eixoSup, [1.2, 1.9, 2.5]);
  raiz.add(eixoSup);

  const eixoInf = new THREE.Group();
  const ci = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 1.3, 24), mEixo);
  ci.position.y = -0.55;
  const discoInf = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.05, 40), mSensor);
  discoInf.position.y = 0.0;
  const barraInf = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.3, 16), mEixo);
  barraInf.position.y = 0.15;
  const marcaInf = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.07, 0.1), new THREE.MeshBasicMaterial({ color: "#ff4bd8", toneMapped: false }));
  marcaInf.position.set(0.26, 0.0, 0);
  eixoInf.add(ci, discoInf, barraInf, marcaInf);
  chave(eixoInf, [-0.3, -0.8]);
  const grande = engrenagem(0.36, 14, 0.1, mMotor);
  grande.position.y = -0.45;
  eixoInf.add(grande);
  const pinhao = engrenagem(0.3, 9, 0.2, mPinhao);
  pinhao.position.y = -1.2;
  eixoInf.add(pinhao);
  raiz.add(eixoInf);
  // Carcaça transparente e anel do sensor de torque
  const carc = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.8, 40, 1, true), new THREE.MeshStandardMaterial({ color: "#9fb4d8", transparent: true, opacity: 0.12, roughness: 0.2, side: THREE.DoubleSide, depthWrite: false }));
  carc.position.y = 0.3;
  const aneis = new THREE.Mesh(new THREE.TorusGeometry(0.37, 0.03, 12, 48), mSensor);
  aneis.rotation.x = Math.PI / 2;
  aneis.position.y = 0.3;
  raiz.add(carc, aneis);

  // Motor elétrico (vertical) com engrenagenzinha que encosta na engrenagem da coluna
  const motor = new THREE.Group();
  motor.position.set(0.56, 0, 0);
  const corpo = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.6, 36), mMotor);
  corpo.position.y = -0.88;
  const tampaM = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.08, 36), mCapa);
  tampaM.position.y = -1.22;
  motor.add(corpo, tampaM);
  [-1.0, -0.88, -0.76].forEach((y) => {
    const f = new THREE.Mesh(new THREE.TorusGeometry(0.265, 0.018, 8, 40), mAco);
    f.rotation.x = Math.PI / 2;
    f.position.y = y;
    motor.add(f);
  });
  const eixoM = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.2, 12), mEixo);
  eixoM.position.y = -0.5;
  motor.add(eixoM);
  const pequena = engrenagem(0.2, 8, 0.1, mPinhao);
  pequena.position.y = -0.45;
  motor.add(pequena);
  raiz.add(motor);

  // Central (placa verde com chip e LED) e fios
  const ecu = new THREE.Group();
  ecu.position.set(-1.5, 0.3, 0.1);
  ecu.add(new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.55, 0.12), mEcu));
  const chip = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.22, 0.05), mPlastico);
  chip.position.set(-0.08, 0, 0.08);
  ecu.add(chip);
  const led = new THREE.Mesh(new THREE.SphereGeometry(0.05, 16, 12), new THREE.MeshBasicMaterial({ color: "#ffd24a", toneMapped: false }));
  led.position.set(0.28, 0.18, 0.08);
  ecu.add(led);
  raiz.add(ecu);
  const mFio = new THREE.MeshStandardMaterial({ color: "#2a2d36", roughness: 0.6 });
  raiz.add(new THREE.Mesh(new THREE.TubeGeometry(CURVA_A, 40, 0.025, 8), mFio), new THREE.Mesh(new THREE.TubeGeometry(CURVA_B, 80, 0.025, 8), mFio));

  // Cremalheira (barra com dentes) e rodas nas pontas
  const rack = new THREE.Group();
  rack.position.set(0, -1.2, 0.46);
  rack.add(new THREE.Mesh(new THREE.BoxGeometry(3.7, 0.2, 0.2), mRack));
  for (let k = 0; k < 19; k++) {
    const d = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.16, 0.06), mRack);
    d.position.set(-1.7 + k * 0.188, 0, -0.12);
    rack.add(d);
  }
  const rodas: THREE.Group[] = [];
  [-1, 1].forEach((s) => {
    const haste = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.5, 10), mAco);
    haste.rotation.z = Math.PI / 2;
    haste.position.x = s * 2.0;
    rack.add(haste);
    const g = new THREE.Group();
    const pneu = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.5, 48), mBorracha);
    pneu.rotation.z = Math.PI / 2;
    const aro = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.52, 36), mAco);
    aro.rotation.z = Math.PI / 2;
    g.add(pneu, aro);
    g.position.set(s * 2.2, -1.0, 0);
    rodas.push(g);
    raiz.add(g);
  });
  raiz.add(rack);

  // Bomba da direção hidráulica antiga (aparece só na comparação)
  const bombaG = new THREE.Group();
  bombaG.position.set(-2.3, -0.9, -0.2);
  const cb = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.5, 32), new THREE.MeshStandardMaterial({ color: "#9a3a2a", metalness: 0.5, roughness: 0.4 }));
  cb.rotation.x = Math.PI / 2;
  const polia = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.1, 32), mAco);
  polia.rotation.x = Math.PI / 2;
  polia.position.z = 0.32;
  const raioP = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.06, 0.04), mPlastico);
  raioP.position.z = 0.39;
  bombaG.add(cb, polia, raioP);
  bombaG.scale.setScalar(0.001);
  raiz.add(bombaG);

  // Chão e fundo
  const chao = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.MeshStandardMaterial({ color: "#151826", metalness: 0.3, roughness: 0.55 }));
  chao.rotation.x = -Math.PI / 2;
  chao.position.y = -1.75;
  raiz.add(chao);
  raiz.add(new THREE.Mesh(new THREE.SphereGeometry(60, 48, 24), new THREE.MeshBasicMaterial({ map: fundoEstudio(), side: THREE.BackSide, fog: false, toneMapped: false })));

  // Luzes: principal, contraluz fria, roxo da marca, luz do motor
  raiz.add(new THREE.HemisphereLight("#ffffff", "#2b2440", 1.1), new THREE.DirectionalLight("#ffffff", 2.6));
  aplicarVisual3d(raiz, { sol: [5, 10, 8], alvo: [0, 0, 0], area: 11, raioMax: 0.03 });
  const contra = new THREE.DirectionalLight("#7fb6ff", 2.2);
  contra.position.set(-3, 6, -9);
  const roxa = new THREE.PointLight("#8b3dff", 2.5, 18, 1.6);
  roxa.position.set(-5, 1, 5);
  const luzMotor = new THREE.PointLight("#4a8bff", 0, 5, 2);
  luzMotor.position.set(1.0, -0.8, 0.9);
  raiz.add(contra, contra.target, roxa, luzMotor);

  const tex = texPonto();
  const pA = pontos(60, 0.1, tex, true);
  const pB = pontos(110, 0.1, tex, true);
  const poeira = pontos(120, 0.05, tex, true);
  raiz.add(pA.obj, pB.obj, poeira.obj);
  const destaques = { sensor: [mSensor], ecu: [mEcu], motor: [mMotor], pinhao: [mPinhao], rack: [mRack], coluna: [mEixo] } as Record<string, THREE.MeshStandardMaterial[]>;
  return { raiz, volG, eixoSup, eixoInf, pinhao, grande, pequena, rack, rodas, motor, led, bombaG, polia, raioP, luzMotor, pA, pB, poeira, destaques, ambiente };
};
type Mundo = ReturnType<typeof construir>;

const realce: [string, number, number, string][] = [
  ["coluna", 13.8, 15.0, "#12d6ff"],
  ["pinhao", 19.0, 20.6, "#ffb347"],
  ["rack", 22.4, 24.0, "#12d6ff"],
  ["sensor", 31.2, 33.0, "#12d6ff"],
  ["ecu", 40.7, 42.4, "#7dffb0"],
  ["ecu", 44.2, 45.6, "#7dffb0"],
  ["motor", 47.2, 49.0, "#3b6bff"],
  ["sensor", 74.2, 75.0, "#12d6ff"],
  ["ecu", 75.1, 75.7, "#7dffb0"],
  ["motor", 75.7, 76.6, "#3b6bff"],
];

const atualizar = (m: Mundo, t: number, dist: number) => {
  const th = theta(t);
  const tw = torcao(t);
  const thp = th - tw;
  const aj = ajuda(t);
  m.volG.rotation.y = th;
  m.eixoSup.rotation.y = th;
  m.eixoInf.rotation.y = thp;
  m.pequena.rotation.y = -thp * 1.8;
  m.rack.position.x = PR * thp;
  m.rodas.forEach((r, i) => {
    r.position.x = (i ? 2.2 : -2.2) + PR * thp;
    r.rotation.y = thp * 0.18;
  });
  // Motor aceso quando ajuda
  m.luzMotor.intensity = 3.0 * aj;
  m.led.scale.setScalar(1 + 0.5 * (t > 39.7 ? Math.max(0, Math.sin(t * 9)) : 0));
  // Bomba antiga: gira sempre, aparece só na comparação
  const b = bomba(t);
  m.bombaG.scale.setScalar(Math.max(0.001, b));
  m.polia.rotation.y = t * 6;
  m.raioP.rotation.z = t * 6;
  // Peça citada acende
  Object.values(m.destaques).flat().forEach((x) => x.emissive.setRGB(0, 0, 0));
  realce.forEach(([k, a0, a1, cor]) => {
    const s = janela(t, a0, a0 + 0.3, a1 - 0.2, a1);
    if (s > 0) m.destaques[k].forEach((x) => x.emissive.set(cor).multiplyScalar(0.7 * s));
  });
  m.destaques.motor.forEach((x) => x.emissive.add(new THREE.Color("#2a5cff").multiplyScalar(0.5 * aj)));
  // Sinais pelos fios
  const tam = Math.min(0.14, Math.max(0.04, 0.011 * dist));
  m.pA.mat.size = tam;
  const fa = fluxoA(t);
  cada(m.pA.n, (i) => {
    const u = frac(i * 0.6180339 + t * 0.45);
    const p = PA[Math.min(PA.length - 1, Math.floor(u * (PA.length - 1)))];
    m.pA.p.setXYZ(i, p.x, p.y + 0.015 * Math.sin(t * 7 + i), p.z);
    const k = fa * (u < 0.08 ? u / 0.08 : u > 0.92 ? (1 - u) / 0.08 : 1);
    m.pA.c.setXYZ(i, 0.2 * k, 0.85 * k, k);
  });
  m.pB.mat.size = tam;
  const fb = fluxoB(t);
  cada(m.pB.n, (i) => {
    const u = frac(i * 0.6180339 + t * 0.4);
    const p = PB[Math.min(PB.length - 1, Math.floor(u * (PB.length - 1)))];
    m.pB.p.setXYZ(i, p.x, p.y + 0.015 * Math.sin(t * 7 + i), p.z);
    const k = fb * (u < 0.05 ? u / 0.05 : u > 0.95 ? (1 - u) / 0.05 : 1);
    m.pB.c.setXYZ(i, 0.9 * k, 0.4 * k, k);
  });
  m.pA.p.needsUpdate = m.pA.c.needsUpdate = m.pB.p.needsUpdate = m.pB.c.needsUpdate = true;
  cada(m.poeira.n, (i) => {
    const x = -6 + ((i * 0.618 * 13.7) % 11);
    const y = -3.5 + ((i * 0.37 * 7.1 + t * 0.05 * (1 + (i % 3))) % 8);
    const z = -3 + ((i * 0.913 * 5.3) % 7);
    m.poeira.p.setXYZ(i, x + 0.15 * Math.sin(t * 0.4 + i), y, z);
    const k = 0.16 + 0.1 * Math.sin(i * 1.7 + t);
    m.poeira.c.setXYZ(i, k * 0.8, k * 0.8, k);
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

const rackX = (t: number) => PR * (theta(t) - torcao(t));
const ETIQUETAS: Et[] = [
  [13.8, 15.2, "coluna", () => [0, 1.7, 0]],
  [19.0, 20.6, "pinhão", () => [0, -1.2, 0.3]],
  [22.4, 24.0, "cremalheira", (t) => [rackX(t) + 0.6, -1.2, 0.6]],
  [26.7, 28.2, "rodas", (t) => [2.2 + rackX(t), -1.0, 0.4]],
  [31.2, 33.0, "sensor de torque", () => [0, 0.3, 0.37]],
  [40.7, 42.4, "central", () => [-1.5, 0.3, 0.2]],
  [44.2, 45.7, "velocidade", () => [-1.5, 0.3, 0.2]],
  [47.2, 49.2, "motor elétrico", () => [0.56, -0.9, 0.27]],
  [66.2, 68.8, "bomba antiga", () => [-2.3, -0.9, 0.1]],
  [74.2, 75.0, "sensor", () => [0, 0.3, 0.37]],
  [75.1, 75.7, "central", () => [-1.5, 0.3, 0.2]],
  [75.7, 76.6, "motor", () => [0.56, -0.9, 0.27]],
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
      <Capa t={t} ate={4.5} a="O VOLANTE" b="TEM AJUDA" />
      <Etiqueta t={t} lista={ETIQUETAS} cam={c} />
      <Assinatura t={t} de={FIM} a="A DIREÇÃO" />
      <LegendaCurta t={t} blocos={blocos} />
      <Escuro t={t} cortes={cortesDe(CENAS)} fim={DURACAO + 1} />
      <Audios volume={0.2} />
    </AbsoluteFill>
  );
};
export const RemotionRoot: React.FC = () => <Composition id="Video" component={Video} durationInFrames={Math.round(DURACAO * 30)} fps={30} width={1080} height={1920} />;
