import { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, Composition, getInputProps, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useFrame, useThree } from "@react-three/fiber";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { fazerCamera, cortesDe, type Cena } from "../../../base/camera";
import { janela, liso, quando } from "../../../base/mat";
import { cada, material, pontos, texPonto } from "../../../base/tres";
import { aplicarVisual3d, compositor3d, focar } from "../../../base/visual3d";
import { Assinatura, Capa, Etiqueta, LegendaCurta, Numero, blocosCurtos, fundoEstudio, type Et, type Palavra } from "../../../base/tela";
import { Audios, Escuro } from "../../../base/ui";
import transcript from "../public/transcript.json";
import tempos from "./tempos.json";

// Chuveiro elétrico brasileiro: braço na parede, corpo vertical com a resistência blindada dentro, pá embaixo.
// O corte (cena 2) usa o corpo em vidro para ver o fio de níquel-cromo e a água passando por fora dele.
const DURACAO = 79;
const palavras = transcript as Palavra[];
const blocos = blocosCurtos(palavras);
const LIN = tempos.LINHAS;
const L = (i: number) => LIN[i];
const P = (w: string, linha: number) => quando(palavras, w, L(linha) - 0.05);
const T = {
  pesado: P("pesado", 0),
  segundo: P("segundo", 1),
  segredo: P("segredo", 4),
  blindada: P("blindada", 4),
  tubo: P("tubo", 4),
  metal: P("metal", 4),
  nunca: P("nunca", 5),
  escorre: P("escorre", 5),
  calor: P("calor", 5),
  fluxo: P("fluxo", 6),
  inverno: P("inverno", 7),
  duas: P("duas", 8),
  seletora: P("seletora", 8),
  juntas: P("juntas", 9),
  verao: P("verao", 10),
  metade: P("metade", 10),
  sozinho: P("sozinho", 11),
  grosso: P("grosso", 12),
  disjuntor: P("disjuntor", 12),
  passa: P("passa", 13),
  vermelho: P("vermelho", 14),
  estica: P("estica", 15),
  queimada: P("queimada", 15),
  regra: P("regra", 16),
  agua: P("agua", 16),
};
const CORTE1 = L(3);
const CORTE2 = L(7);
const CORTE3 = L(13);
const CORTE4 = L(16);

// Calor da resistência: sobe com a fala e explode quando não há água
const calor2 = (t: number) =>
  Math.max(
    0.55 * janela(t, T.segundo, T.segundo + 1, CORTE1 - 0.6, CORTE1),
    0.75 * janela(t, T.calor, T.calor + 1.2, CORTE2 - 0.6, CORTE2),
    1 * janela(t, T.vermelho, T.vermelho + 0.9, T.queimada + 1.4, T.queimada + 2.6),
    0.8 * janela(t, T.regra + 0.6, T.regra + 1.4, DURACAO, DURACAO + 1),
  );
// Fio arde, estica e quebra: quebrado=0 → fio inteiro vermelho; quebrado=1 → fio partido afundado
const fimDeVida = (t: number) => liso(t, T.estica + 2.0, T.estica + 2.8);

const CENAS: Cena[] = [
  {
    cena: 1,
    ks: [
      [0, 3.6, 5.4, 9.8, 1.4, 5.0, -3.5, 40],
      [2.6, 4.6, 5.8, 10.8, 1.4, 5.2, -3.7, 40],
      [6.2, 2.6, 5.0, 11.2, 1.4, 4.8, -3.3, 40],
      [CORTE1 - 0.8, 2.0, 5.8, 10.0, 1.4, 5.2, -3.6, 40],
    ],
  },
  {
    cena: 2,
    ks: [
      [CORTE1, 20.8, 0.7, 8.8, 18, 0.15, 0, 40],
      [T.blindada + 0.4, 20.2, 0.2, 7.6, 18, 0.35, 0, 40],
      [T.escorre + 0.4, 15.8, 0.6, 8.0, 18, 0.1, 0, 40],
      [T.calor + 0.6, 20.4, -0.2, 7.4, 18, -0.2, 0, 40],
      [T.fluxo + 1.4, 19.4, 0.6, 9.2, 18, 0.25, 0, 40],
      [CORTE2 - 0.8, 20.6, 0.8, 8.2, 18, 0.35, 0, 40],
    ],
  },
  {
    cena: 3,
    ks: [
      [CORTE2, -17.6, 1.7, 5.6, -20.6, 1.1, 0.7, 40],
      [T.seletora + 0.4, -17.9, 1.4, 4.8, -20.6, 1.1, 0.7, 40],
      [T.juntas + 0.8, -15.2, 2.0, 8.4, -15.3, 1.05, 0.5, 40],
      [T.verao + 1.0, -15.0, 1.5, 5.6, -14.3, 1.0, 0.55, 40],
      [T.sozinho + 1.2, -13.6, 1.7, 6.4, -14.1, 1.0, 0.55, 40],
      [T.grosso + 0.6, -9.2, 1.7, 8.8, -12.9, 1.05, 2.2, 40],
      [CORTE3 - 0.8, -9.4, 1.9, 9.2, -13.0, 1.05, 2.2, 40],
    ],
  },
  {
    cena: 4,
    ks: [
      [CORTE3, 1.5, 0.7, 4.6, 0, 0.1, 18, 40],
      [T.passa + 1.2, -1.1, 0.3, 3.9, 0, 0.0, 18, 40],
      [T.vermelho + 0.8, 0.8, 0.0, 3.5, 0, -0.1, 18, 40],
      [T.queimada + 0.6, -1.3, -0.2, 3.7, 0, -0.2, 18, 40],
      [CORTE4 - 0.8, 1.7, 0.5, 4.9, 0, 0.1, 18, 40],
    ],
  },
  {
    cena: 1,
    ks: [
      [CORTE4, -2.6, 4.6, 9.4, 1.4, 4.8, -3.4, 40],
      [T.regra + 1.6, 3.4, 6.2, 10.8, 1.4, 5.0, -3.6, 40],
      [DURACAO, 2.2, 6.8, 11.6, 1.4, 5.2, -3.8, 40],
    ],
  },
];
const estado = fazerCamera(CENAS);

// ---------- Materiais ----------
const M = {
  plastico: (c: string, r = 0.5) => material(c, { roughness: r, metalness: 0 }),
  metal: (c: string, r = 0.35) => material(c, { metalness: 0.9, roughness: r }),
  ceramica: () => material("#f3efe6", { roughness: 0.85, metalness: 0 }),
};
const matFio = () => new THREE.MeshStandardMaterial({ color: "#7d6046", metalness: 0.7, roughness: 0.5, emissive: new THREE.Color("#ff4a08") });
const texAzulejo = () => {
  const cv = document.createElement("canvas");
  cv.width = cv.height = 512;
  const c = cv.getContext("2d")!;
  c.fillStyle = "#c9d2cf";
  c.fillRect(0, 0, 512, 512);
  c.fillStyle = "#bfc9c6";
  for (let i = 0; i < 800; i++) {
    const v = 185 + ((i * 7919) % 30);
    c.fillStyle = `rgba(${v},${v + 6},${v + 4},.25)`;
    c.fillRect((i * 61) % 512, (i * 97) % 512, 3, 3);
  }
  c.strokeStyle = "#a9b4b1";
  c.lineWidth = 5;
  for (let i = 0; i <= 4; i++) {
    c.beginPath(); c.moveTo((i * 512) / 4, 0); c.lineTo((i * 512) / 4, 512); c.stroke();
    c.beginPath(); c.moveTo(0, (i * 512) / 4); c.lineTo(512, (i * 512) / 4); c.stroke();
  }
  const tx = new THREE.CanvasTexture(cv);
  tx.colorSpace = THREE.SRGBColorSpace;
  tx.wrapS = tx.wrapT = THREE.RepeatWrapping;
  return tx;
};
const texParesP = () => {
  const cv = document.createElement("canvas");
  cv.width = cv.height = 128;
  const c = cv.getContext("2d")!;
  c.fillStyle = "#f4f1ea";
  c.fillRect(0, 0, 128, 128);
  c.fillStyle = "#9aa3a1";
  for (let i = 0; i < 5; i++)
    for (let j = 0; j < 5; j++) {
      c.beginPath();
      c.arc(14 + i * 25, 14 + j * 25, 4.4, 0, Math.PI * 2);
      c.fill();
    }
  const tx = new THREE.CanvasTexture(cv);
  tx.colorSpace = THREE.SRGBColorSpace;
  return tx;
};

// Fio helicoidal ao longo de um eixo (y ou x)
const helice = (comp: number, raio: number, voltas: number, fio: number, m: THREE.Material, eixo: "y" | "x" = "y") => {
  const pts: THREE.Vector3[] = [];
  const n = voltas * 22;
  for (let i = 0; i <= n; i++) {
    const a = (i / 22) * Math.PI * 2;
    const s = (i / n - 0.5) * comp;
    pts.push(new THREE.Vector3(eixo === "y" ? Math.cos(a) * raio : s, eixo === "y" ? s : Math.cos(a) * raio, Math.sin(a) * raio));
  }
  return new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n, fio, 6), m);
};
const cilY = (r: number, comp: number, m: THREE.Material, segs = 48) => new THREE.Mesh(new THREE.CylinderGeometry(r, r, comp, segs), m);

// Resistência blindada em pé: tubo (metálico ou de vidro) com o fio dentro, tampas de cerâmica e fios saindo do topo.
const construirResistencia = (mf: THREE.MeshStandardMaterial, vidro = false) => {
  const g = new THREE.Group();
  const mTubo = vidro
    ? new THREE.MeshPhysicalMaterial({ color: "#dfe9ee", metalness: 0, roughness: 0.08, transparent: true, opacity: 0.25, side: THREE.DoubleSide, depthWrite: false })
    : M.metal("#c6cad0");
  const tubo = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 3.9, 48), mTubo);
  tubo.position.y = 0.2;
  const fio = helice(3.4, 0.15, 26, 0.032, mf);
  fio.position.y = 0.2;
  const tampaInf = cilY(0.38, 0.3, M.ceramica());
  tampaInf.position.y = -1.85;
  const tampaSup = cilY(0.38, 0.34, M.ceramica());
  tampaSup.position.y = 2.3;
  const saida1 = cilY(0.05, 0.8, mf, 12);
  saida1.position.set(0.09, 2.85, 0);
  const saida2 = saida1.clone();
  saida2.position.x = -0.09;
  g.add(tubo, fio, tampaInf, tampaSup, saida1, saida2);
  return { g, tubo, fio, mFio: mf, mTubo };
};

// Chuveiro montado: braço, corpo (vidro se vidro=true), resistência dentro e pá embaixo.
const construirChuveiro = (vidro: boolean) => {
  const g = new THREE.Group();
  const mCorpo = vidro
    ? new THREE.MeshPhysicalMaterial({ color: "#dfe9ee", metalness: 0, roughness: 0.08, transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false })
    : M.plastico("#efe9dc", 0.45);
  const corpo = cilY(0.62, 4.6, mCorpo, 40);
  corpo.position.y = 0.4;
  const anelTopo = cilY(0.66, 0.28, M.plastico("#e2dacc"));
  anelTopo.position.y = 2.6;
  const anelBase = cilY(0.68, 0.3, M.plastico("#e2dacc"));
  anelBase.position.y = -1.7;
  const braco = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 1.5, 20), M.metal("#d8d2c6", 0.3));
  braco.rotation.z = Math.PI / 2;
  braco.position.set(-0.7, 2.75, 0);
  const curvaBraco = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.16, 16, 32, Math.PI / 2), M.metal("#d8d2c6", 0.3));
  curvaBraco.position.set(-1.45, 2.75, 0);
  curvaBraco.rotation.z = -Math.PI / 2;
  const baseBraco = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 0.4), M.metal("#cfc9bd", 0.3));
  baseBraco.position.set(-1.7, 2.6, 0);
  // Pá: disco furado apontando para baixo
  const pa = new THREE.Group();
  const paCorpo = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 0.85, 0.4, 40), M.plastico("#f2efe8", 0.42));
  paCorpo.position.y = -0.2;
  const paFace = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 1.12, 0.1, 40), new THREE.MeshStandardMaterial({ map: texParesP(), roughness: 0.55 }));
  paFace.position.y = -0.42;
  const paAnel = new THREE.Mesh(new THREE.TorusGeometry(1.12, 0.05, 12, 40), M.plastico("#e6e1d5", 0.5));
  paAnel.rotation.x = Math.PI / 2;
  paAnel.position.y = -0.42;
  pa.add(paCorpo, paFace, paAnel);
  pa.position.y = -1.9;
  g.add(corpo, anelTopo, anelBase, braco, curvaBraco, baseBraco, pa);
  const res = construirResistencia(matFio());
  if (vidro) g.add(res.g);
  return { g, pa, res, corpo };
};

const construir = (gl: THREE.WebGLRenderer) => {
  const pm = new THREE.PMREMGenerator(gl);
  const ambiente = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  const raiz = new THREE.Group();

  // ---------- Cena 1: banheiro (na origem; as paredes só ficam visíveis na cena 1) ----------
  const banheiro = new THREE.Group();
  const chaoB = new THREE.Mesh(new THREE.BoxGeometry(26, 0.4, 18), M.plastico("#d7d3c8", 0.4));
  chaoB.position.y = -0.2;
  const txAz = texAzulejo();
  txAz.repeat.set(5, 3);
  const mAzulejo = new THREE.MeshStandardMaterial({ map: txAz, roughness: 0.35, metalness: 0.05 });
  const parede = new THREE.Mesh(new THREE.BoxGeometry(26, 15, 0.5), mAzulejo);
  parede.position.set(0, 7.5, -5.4);
  const txAz2 = texAzulejo();
  txAz2.repeat.set(4, 3);
  const paredeLado = new THREE.Mesh(new THREE.BoxGeometry(18, 15, 0.5), new THREE.MeshStandardMaterial({ map: txAz2, roughness: 0.35, metalness: 0.05 }));
  paredeLado.rotation.y = Math.PI / 2;
  paredeLado.position.set(-9, 7.5, 3.5);
  const box = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.6, 1.6), M.plastico("#e8e4d8", 0.4));
  box.position.set(4.5, 0.8, -4.2);
  const descarga = new THREE.Mesh(new THREE.BoxGeometry(1.3, 2.2, 0.4), M.plastico("#eae6da", 0.35));
  descarga.position.set(3.2, 9.6, -5.1);
  banheiro.add(chaoB, parede, paredeLado, box, descarga);
  const chuveiro = construirChuveiro(false);
  chuveiro.g.position.set(1.4, 7.4, -4.3);
  banheiro.add(chuveiro.g);

  // ---------- Cena 2: corte (x = 18) ----------
  const corte = new THREE.Group();
  corte.position.set(18, 0, 0);
  const corteChuveiro = construirChuveiro(true);
  corte.add(corteChuveiro.g);

  // ---------- Cena 3: chave, duas resistências e disjuntor (x = -18) ----------
  const painel = new THREE.Group();
  painel.position.set(-18, 0, 0);
  const placa = new THREE.Mesh(new THREE.BoxGeometry(9.5, 4.4, 0.5), M.plastico("#c3c7cd", 0.55));
  placa.position.y = 1.3;
  painel.add(placa);
  const rInverno = construirResistencia(matFio());
  rInverno.g.position.set(1.6, 1.0, 0.55);
  rInverno.g.scale.setScalar(0.62);
  const rVerao = construirResistencia(matFio());
  rVerao.g.position.set(3.9, 1.0, 0.55);
  rVerao.g.scale.setScalar(0.62);
  // Chave seletora: disco com seletor em 3 posições
  const chave = new THREE.Group();
  const chBase = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.6, 0.5), M.plastico("#2b2e34", 0.5));
  chBase.position.set(-2.6, 1.1, 0.55);
  const chPino = cilY(0.55, 0.5, M.plastico("#f0ede4", 0.4));
  chPino.rotation.x = Math.PI / 2;
  chPino.position.set(-2.6, 1.1, 0.95);
  const seta = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.3, 0.14), M.plastico("#ff4a08", 0.4));
  const pivSeta = new THREE.Group();
  pivSeta.position.set(-2.6, 1.1, 1.16);
  seta.position.y = 0.62;
  pivSeta.add(seta);
  const marcas = new THREE.Group();
  cada(3, (i) => {
    const tr = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.1, 0.06), M.plastico("#9aa0a8"));
    const a = (i - 1) * 1.2;
    tr.position.set(-2.6 + Math.sin(a) * 1.15, 1.1 + Math.cos(a) * 1.15, 0.84);
    tr.rotation.z = -a;
    marcas.add(tr);
  });
  chave.add(chBase, chPino, pivSeta, marcas);
  // Fios: disjuntor (locais: painel está em x=-18) → chave → resistências
  const mFioPreto = M.plastico("#26282e", 0.7);
  const mFioVermelho = M.plastico("#c8452e", 0.65);
  const fioCam = new THREE.CatmullRomCurve3([new THREE.Vector3(7.6, 4.8, 2.35), new THREE.Vector3(6.2, 3.7, 2.4), new THREE.Vector3(5.4, 2.6, 2.4), new THREE.Vector3(5.2, 2.2, 2.35)]);
  const fioGrosso = new THREE.Mesh(new THREE.TubeGeometry(fioCam, 40, 0.14, 10), mFioPreto);
  const disjuntor = new THREE.Group();
  const disCaixa = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.2, 1.1), M.plastico("#7a8088", 0.5));
  const disTrilho = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.16, 1.4), M.metal("#9ba1a8", 0.4));
  disTrilho.position.y = -1.15;
  const disAlavanca = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.75, 0.5), M.plastico("#1a1c20", 0.4));
  disAlavanca.position.set(0, 0.4, 0);
  const disPiv = new THREE.Group();
  disPiv.position.set(0, 0.3, 0.62);
  disPiv.add(disAlavanca);
  disjuntor.add(disCaixa, disTrilho, disPiv);
  disjuntor.position.set(5.2, 1.1, 2.3);
  const fioD1 = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(5.15, 0.4, 2.2), new THREE.Vector3(2.4, 0.1, 1.6), new THREE.Vector3(-0.8, 0.45, 1.1), new THREE.Vector3(-2.3, 1.0, 0.9)]), 40, 0.09, 10), mFioVermelho);
  const fioD2 = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(-2.2, 1.4, 0.8), new THREE.Vector3(0.2, 0.6, 0.8), new THREE.Vector3(1.6, 1.0, 0.55)]), 30, 0.08, 10), mFioVermelho);
  const fioD3 = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(-2.6, 1.1, 0.8), new THREE.Vector3(0.6, 1.9, 0.8), new THREE.Vector3(3.9, 1.0, 0.55)]), 30, 0.08, 10), mFioVermelho);
  painel.add(rInverno.g, rVerao.g, chave, fioGrosso, disjuntor, fioD1, fioD2, fioD3);

  // ---------- Cena 4: a resistência sem água (z = 18) ----------
  const semAgua = new THREE.Group();
  semAgua.position.set(0, 0, 18);
  const tuboSozinho = cilY(0.62, 4.2, new THREE.MeshPhysicalMaterial({ color: "#dfe9ee", metalness: 0, roughness: 0.08, transparent: true, opacity: 0.18, side: THREE.DoubleSide, depthWrite: false }), 40);
  const rSola = construirResistencia(matFio(), true);
  rSola.g.position.y = -0.2;
  // Fio sagrado queimado: curva afundada com uma quebra (vira visível no fim)
  const matQueimado = matFio();
  const pontosQ1: THREE.Vector3[] = [];
  for (let i = 0; i <= 26; i++) {
    const u = i / 26;
    const y = 2.2 - u * 1.9 - Math.sin(u * 1.4) * 0.5 * u;
    pontosQ1.push(new THREE.Vector3(Math.cos(u * 14) * 0.16, y, Math.sin(u * 14) * 0.16));
  }
  const pontosQ2: THREE.Vector3[] = [];
  for (let i = 0; i <= 26; i++) {
    const u = i / 26;
    const y = 2.2 - 1.9 - 1.15 - u * 0.6 - Math.sin(u * 2.2) * 0.15;
    pontosQ2.push(new THREE.Vector3(Math.cos(14 + u * 14) * 0.16 + 0.03 * u, y - 0.22 * u * u, Math.sin(14 + u * 14) * 0.16));
  }
  const queimaA = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pontosQ1), 60, 0.036, 6), matQueimado);
  const queimaB = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pontosQ2), 60, 0.036, 6), matQueimado);
  const bolaA = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 10), matQueimado);
  bolaA.position.copy(pontosQ1[26]);
  const bolaB = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 10), matQueimado);
  bolaB.position.copy(pontosQ2[0]);
  const queimaG = new THREE.Group();
  queimaG.add(queimaA, queimaB, bolaA, bolaB);
  queimaG.position.y = -0.2;
  semAgua.add(tuboSozinho, rSola.g, queimaG);
  raiz.add(banheiro, corte, painel, semAgua);

  // ---------- Chão do estúdio + cúpula ----------
  const chao = new THREE.Mesh(new THREE.PlaneGeometry(90, 90), new THREE.MeshStandardMaterial({ color: "#1c2338", metalness: 0.05, roughness: 0.88 }));
  chao.rotation.x = -Math.PI / 2;
  chao.position.y = 0;
  raiz.add(chao);
  const cupula = new THREE.Mesh(new THREE.SphereGeometry(60, 48, 24), new THREE.MeshBasicMaterial({ map: fundoEstudio(), side: THREE.BackSide, fog: false, toneMapped: false }));
  raiz.add(cupula);

  // ---------- Luzes ----------
  const hemi = new THREE.HemisphereLight("#ffffff", "#2b2440", 1.1);
  const sol = new THREE.DirectionalLight("#ffffff", 2.6);
  raiz.add(hemi, sol);
  aplicarVisual3d(raiz, { sol: [6, 12, 9], alvo: [0, 2, 0], area: 34, raioMax: 0.06 });
  // Contraluz azulada entra DEPOIS do aplicarVisual3d (que reconfigura toda DirectionalLight)
  const contra = new THREE.DirectionalLight("#7fb6ff", 2.0);
  contra.position.set(-4, 6, -8);
  const roxa = new THREE.PointLight("#8b3dff", 5, 14, 1.6);
  roxa.position.set(-5, 2, 5);
  const preenche = new THREE.PointLight("#9ec4ff", 3.5, 11, 1.5);
  preenche.position.set(2.5, 3, 4);
  raiz.add(contra, contra.target, roxa, preenche);

  // ---------- Partículas ----------
  const tex = texPonto();
  const gotas = pontos(520, 0.085, tex, true);
  const fluxo = pontos(420, 0.075, tex, true);
  const fogo = pontos(260, 0.18, tex, true);
  const fumaca = pontos(150, 0.14, tex, true);
  raiz.add(gotas.obj, fluxo.obj, fogo.obj, fumaca.obj);

  return { raiz, banheiro, chuveiro, corte, corteChuveiro, painel, rInverno, rVerao, chave, pivSeta, disPiv, semAgua, rSola, queimaG, matQueimado, gotas, fluxo, fogo, fumaca, ambiente };
};
type Mundo = ReturnType<typeof construir>;

// Pivô da chave: -1 = verão (uma resistência), +1 = inverno (as duas juntas)
const posChave = (t: number) => {
  if (t < T.juntas) return -1;
  if (t < T.verao) return -1 + 2 * liso(t, T.juntas, T.juntas + 0.7);
  return 1 - 2 * liso(t, T.verao + 0.4, T.verao + 1.1);
};

const realce = (t: number) => {
  const pulso = 0.85 + 0.15 * Math.sin(t * 2 * Math.PI * 3.1);
  const duas = janela(t, T.duas + 0.3, T.duas + 1.0, T.verao, T.verao + 0.5);
  const uma = janela(t, T.verao + 0.6, T.verao + 1.3, T.grosso, T.grosso + 0.4);
  return { r1: duas * pulso, r2: Math.max(duas, uma) * pulso };
};

const atualizar = (m: Mundo, t: number) => {
  const c1 = t < CORTE1 || t >= CORTE4;
  const c2 = t >= CORTE1 && t < CORTE2;
  const c3 = t >= CORTE2 && t < CORTE3;
  const c4 = t >= CORTE3 && t < CORTE4;
  m.banheiro.visible = c1;
  m.corte.visible = c2;
  m.painel.visible = c3;
  m.semAgua.visible = c4;

  // Cena 1 e reprise: água caindo da pá
  cada(m.gotas.n, (i) => {
    const vida = 0.95;
    const k = ((t * 0.85 + i * 0.0061 * 7.3) % vida) / vida;
    const a = i * 2.399;
    const r = 0.85 * Math.sqrt((i * 0.618) % 1);
    const x = 1.4 + Math.cos(a) * r;
    const z = -4.3 + Math.sin(a) * r;
    const y = 6.15 - k * 6.05;
    m.gotas.p.setXYZ(i, x + 0.06 * Math.sin(t * 1.3 + i), y, z);
    const f = (c1 ? 1 : 0) * (1 - k * k) * (0.5 + 0.5 * Math.sin(i * 12.9));
    m.gotas.c.setXYZ(i, f * 0.55, f * 0.75, f);
  });
  m.gotas.p.needsUpdate = m.gotas.c.needsUpdate = true;

  // Cena 2: fluxo descendo por fora da resistência, saindo pela pá
  cada(m.fluxo.n, (i) => {
    const vida = 1.5;
    const k = ((t * 0.75 + i * 0.0071 * 5.1) % vida) / vida;
    const a = i * 2.399 + t * 1.2;
    const r = 0.46 + 0.07 * Math.sin(i * 3.1);
    const y = 2.4 - k * 4.6;
    m.fluxo.p.setXYZ(i, 18 + Math.cos(a) * r, y, Math.sin(a) * r);
    const saida = y < -1.6 ? 1 - liso(y, -2.2, -3.4) : 1;
    const f = (c2 ? 1 : 0) * (1 - k * k) * saida;
    m.fluxo.c.setXYZ(i, f * 0.55, f * 0.75, f);
  });
  m.fluxo.p.needsUpdate = m.fluxo.c.needsUpdate = true;
  const h2 = calor2(t);
  // Resistência do corte acende com o calor (o tubo blindado fica em brasa)
  m.corteChuveiro.res.mTubo.emissive.setRGB(1, 0.3, 0.05).multiplyScalar(0.85 * h2);
  m.corteChuveiro.res.mFio.emissive.setRGB(1, 0.28, 0.04).multiplyScalar(0.9 * h2);
  m.corteChuveiro.res.fio.rotation.y = t * 0.35;

  // Cena 3: chave gira, resistências brilham conforme quem trabalha
  if (c3) {
    m.pivSeta.rotation.z = -1.15 * posChave(t);
    const b = realce(t);
    m.rInverno.mTubo.emissive.setRGB(1.6, 0.35, 0.03).multiplyScalar(b.r1);
    m.rInverno.mFio.emissive.setRGB(1.6, 0.35, 0.03).multiplyScalar(b.r1);
    m.rVerao.mTubo.emissive.setRGB(1.6, 0.35, 0.03).multiplyScalar(b.r2);
    m.rVerao.mFio.emissive.setRGB(1.6, 0.35, 0.03).multiplyScalar(b.r2);
  }
  m.disPiv.rotation.z = janela(t, T.disjuntor, T.disjuntor + 0.4, T.disjuntor + 1.6, T.disjuntor + 2) * 0.7;

  // Cena 4: sem água → fio fica vermelho, afunda e arde
  const q = fimDeVida(t);
  m.rSola.mFio.emissive.setRGB(1, 0.24, 0.03).multiplyScalar(1.25 * h2 * (0.35 + 0.65 * (1 - q)));
  m.rSola.fio.rotation.y = t * 0.5;
  m.queimaG.visible = c4 && q > 0.5;
  m.rSola.fio.visible = !m.queimaG.visible;
  if (m.queimaG.visible) m.matQueimado.emissive.setRGB(1, 0.2, 0.03).multiplyScalar(0.5);
  // Fogo subindo em volta do fio
  const fFogo = (c4 ? 1 : 0) * janela(t, T.vermelho, T.vermelho + 0.6, T.queimada + 1.5, T.queimada + 2.3) * (0.45 + 0.55 * (1 - q));
  cada(m.fogo.n, (i) => {
    const vida = 0.8;
    const k = ((t * 1.1 + i * 0.0059 * 6.1) % vida) / vida;
    const a = i * 2.399;
    const r = 0.3 * Math.sqrt((i * 0.517) % 1) + k * 0.35;
    const y = -1.4 + k * 3.4;
    m.fogo.p.setXYZ(i, Math.cos(a) * r, y, 18 + Math.sin(a) * r);
    const f = fFogo * (1 - k) * (0.6 + 0.6 * Math.sin(i * 9.7));
    m.fogo.c.setXYZ(i, f, f * 0.5 * (1 - k * 0.6), f * 0.15);
  });
  m.fogo.p.needsUpdate = m.fogo.c.needsUpdate = true;
  // Fumaça depois da queima
  const fFum = (c4 ? 1 : 0) * janela(t, T.estica + 2.2, T.estica + 2.7, CORTE4 - 0.4, CORTE4) * 0.3;
  cada(m.fumaca.n, (i) => {
    const vida = 2.2;
    const k = ((t * 0.45 + i * 0.0091 * 4.3) % vida) / vida;
    const a = i * 2.399;
    const x = ((i * 0.37) % 1 - 0.5) * 1.6;
    m.fumaca.p.setXYZ(i, x + 0.2 * Math.sin(t * 0.7 + i), -1.2 + k * 3.6, 18 + Math.sin(a) * 0.4);
    const f = fFum * Math.sin(Math.PI * k) * (0.5 + 0.5 * Math.sin(i * 7.3));
    m.fumaca.c.setXYZ(i, f, f, f * 1.05);
  });
  m.fumaca.p.needsUpdate = m.fumaca.c.needsUpdate = true;

  // Vibração leve do chuveiro ligado (cena 1)
  const vibra = c1 ? 0.006 + 0.004 * h2 : 0;
  m.chuveiro.g.position.y = 7.4 + vibra * Math.sin(t * 2 * Math.PI * 11);
  m.corteChuveiro.g.position.y = 0.4 + (c2 ? 0.005 * Math.sin(t * 2 * Math.PI * 9) : 0);
};

const Cena3D: React.FC<{ t: number }> = ({ t }) => {
  const { gl, scene, camera: cam, size } = useThree();
  const m = useMemo(() => construir(gl), [gl]);
  const composer = useMemo(() => {
    const c = compositor3d(gl, scene, cam, size, 0.3);
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = 0.9;
    scene.environment = m.ambiente;
    return c;
  }, [gl, scene, cam, size, m]);
  scene.environmentIntensity = 0.42;
  const c = estado(t);
  const pc = cam as THREE.PerspectiveCamera;
  pc.position.copy(c.p);
  pc.up.copy(c.up);
  pc.fov = c.fov;
  pc.near = 0.1;
  pc.far = 300;
  pc.lookAt(c.l);
  pc.updateProjectionMatrix();
  atualizar(m, t);
  focar(composer, c.p.distanceTo(c.l));
  useFrame(() => composer.render(), 1);
  return <primitive object={m.raiz} />;
};

// Etiquetas: pontos no mundo (cena 2 x=18, cena 3 x=-18, cena 4 z=18, banheiro z=-14)
const ETIQUETAS: Et[] = [
  [T.blindada + 0.3, T.blindada + 2.9, "resistência blindada", () => [18, 0.5, 0.45]],
  [T.tubo, T.tubo + 2.4, "tubo de metal", () => [18, 1.6, 0.55]],
  [T.escorre + 0.3, T.escorre + 2.7, "a água leva o calor", (t) => [18, 1.7 - 0.9 * ((t * 0.75) % 1.5), 0.46]],
  [T.seletora + 0.3, T.seletora + 2.9, "chave seletora", () => [-20.6, 1.1, 1.0]],
  [T.disjuntor + 0.3, T.disjuntor + 2.7, "disjuntor exclusivo", () => [-12.8, 1.6, 2.4]],
  [T.queimada + 0.3, Math.min(T.queimada + 2.5, CORTE4 - 0.1), "resistência queimada", () => [0, 0.2, 18.2]],
  [T.regra + 0.4, T.regra + 2.6, "só com a água correndo", () => [1.4, 6.1, -4.3]],
];

const Video: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  const c = estado(t);
  const debux = (getInputProps() as { debux?: [number, number, number, number, number, number] }).debux;
  if (debux) {
    c.p.set(debux[0], debux[1], debux[2]);
    c.l.set(debux[3], debux[4], debux[5]);
    c.fov = 55;
  }
  return (
    <AbsoluteFill style={{ background: "#0b0d12" }}>
      <ThreeCanvas width={width} height={height} style={{ position: "absolute" }} shadows gl={{ antialias: true }}>
        <Cena3D t={t} />
      </ThreeCanvas>
      <Capa t={t} ate={5.3} a="5 500 WATTS" b="SÓ UM CHUVEIRO" />
      <Numero t={t} de={L(9) - 0.2} ate={L(10) + 0.3} valor="5 500" unidade="watts no inverno" />
      <Numero t={t} de={L(10) + 0.8} ate={L(11) + 1.3} valor="2 750" unidade="watts no verão" />
      <Etiqueta t={t} lista={ETIQUETAS} cam={c} />
      <Assinatura t={t} de={L(17) + 2.6} a="O CHUVEIRO ELÉTRICO" />
      <LegendaCurta t={t} blocos={blocos} />
      <Escuro t={t} cortes={cortesDe(CENAS)} fim={DURACAO + 1} />
      <Audios volume={0.2} />
    </AbsoluteFill>
  );
};
export const RemotionRoot: React.FC = () => <Composition id="Video" component={Video} durationInFrames={Math.round(DURACAO * 30)} fps={30} width={1080} height={1920} />;
