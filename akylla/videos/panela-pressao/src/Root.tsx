import { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, Composition, getInputProps, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useFrame, useThree } from "@react-three/fiber";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { fazerCamera, cortesDe, type Cena } from "../../../base/camera";
import { janela, liso, quando } from "../../../base/mat";
import { cada, material, pontos, texPonto, type Pontos } from "../../../base/tres";
import { aplicarVisual3d, compositor3d, focar } from "../../../base/visual3d";
import { Assinatura, Capa, Etiqueta, LegendaCurta, Numero, blocosCurtos, fundoEstudio, type Et, type Palavra } from "../../../base/tela";
import { Audios, Escuro } from "../../../base/ui";
import transcript from "../public/transcript.json";
import tempos from "./tempos.json";

// Panela de pressão de alumínio (modelo brasileiro: cabo comprido de baquelite, pino no centro da tampa com peso).
// Cena 2 é a mesma panela em corte (fatia aberta de frente): primeiro sem tampa (100 °C, vapor fugindo),
// depois a tampa desce e o vapor fica preso. Cena 3: a válvula em corte, gigante.
const DURACAO = 76;
const palavras = transcript as Palavra[];
const blocos = blocosCurtos(palavras);
const LIN = tempos.LINHAS;
const L = (i: number) => LIN[i];
const P = (w: string, linha: number) => quando(palavras, w, L(linha) - 0.05);
const T = {
  abrir: P("abrir", 2),
  cem: P("cem", 3),
  vapor4: P("vapor", 4),
  foge: P("foge", 4),
  feche: P("feche", 5),
  borracha: P("borracha", 5),
  preso: P("preso", 5),
  aperta: P("aperta", 6),
  sobe: P("sobe", 6),
  cento8: P("cento", 8),
  pronta: P("pronta", 10),
  pesinho: P("pesinho", 11),
  valvula: P("válvula", 11),
  furinho: P("furinho", 12),
  forca: P("força", 12),
  levanta: P("levanta", 12),
  escapa: P("escapa", 13),
  desce: P("desce", 13),
  deNovo: P("levanta", 13),
  chiado: P("chiado", 14),
  apito: P("apito", 14),
  entupir: P("entupir", 15),
  seguranca: P("segurança", 15),
  solta: P("solta", 15),
  nunca: P("nunca", 16),
  desligue: P("desligue", 16),
  espere: P("espere", 16),
  borracha17: P("borracha", 17),
  chega: P("chega", 18),
};
const CORTE1 = L(3) - 0.15;
const CORTE2 = L(11) - 0.1;
const CORTE3 = L(16) - 0.1;

// ---------- Funções de tempo ----------
const fogo = (t: number) => 1 - liso(t, T.desligue + 0.4, T.desligue + 1.0);
// Tampa na cena 2: 0 = longe (em cima), 1 = fechada
const fechar = (t: number) => liso(t, T.feche + 0.1, T.feche + 1.5);
// Pressão dentro da panela fechada (0 a 1)
const pressao = (t: number) => fechar(t) * liso(t, T.preso, T.cento8 + 0.4);
// Fervura: forte com a panela aberta, some quando a pressão sobe, volta mansa perto dos 120 °C
const fervura = (t: number) => Math.max((1 - liso(t, T.preso, T.aperta + 1.2)) * liso(t, CORTE1, CORTE1 + 0.8), 0.45 * liso(t, T.cento8 + 0.5, T.cento8 + 2));
// Válvula da cena 3: altura do peso
const pulso = (t: number, a: number, d = 0.9) => janela(t, a, a + d * 0.35, a + d * 0.6, a + d);
const entupido = (t: number) => liso(t, T.entupir + 0.2, T.entupir + 0.6) * (1 - liso(t, CORTE3 - 0.5, CORTE3));
const levante = (t: number) => {
  const lento = Math.max(pulso(t, T.levanta - 0.1, 1.6), pulso(t, T.deNovo - 0.1, 1.3));
  const chiado = janela(t, T.chiado - 0.2, T.chiado + 0.2, T.entupir - 0.3, T.entupir + 0.1) * (0.55 + 0.45 * Math.abs(Math.sin(t * Math.PI * 7)));
  return Math.max(lento, chiado) * (1 - entupido(t));
};
const seguranca = (t: number) => liso(t, T.solta + 0.1, T.solta + 0.4);
// Cozinha: vapor saindo do pino enquanto chia (antes do corte e no fim até o fogo desligar)
const chiadoCozinha = (t: number) => (t < CORTE1 ? 1 : 1 - liso(t, T.desligue + 0.6, T.espere + 1.6));

// ---------- Câmera ----------
const PC = 30; // panela em corte (x = 30)
const VV = -30; // válvula (x = -30)
const CENAS: Cena[] = [
  {
    cena: 1,
    ks: [
      [0, 6.4, 4.2, 13.6, 0, 4.9, 0, 40],
      [3.0, 4.2, 4.6, 14.4, 0, 5.0, 0, 40],
      [T.abrir - 0.2, 1.6, 5.4, 13.0, 0, 5.2, 0, 40],
      [CORTE1 - 0.2, 0.6, 6.6, 8.4, 0, 5.4, 0, 40],
    ],
  },
  {
    cena: 2,
    ks: [
      [CORTE1, PC + 4.6, 3.4, 12.4, PC, 2.0, 0, 40],
      [T.foge + 0.4, PC + 3.2, 4.4, 12.8, PC, 2.4, 0, 40],
      [T.feche + 1.6, PC + 2.2, 3.6, 11.4, PC, 2.2, 0, 40],
      [T.aperta + 1.0, PC + 0.6, 4.0, 9.4, PC, 2.6, 0, 40],
      [T.cento8 + 1.0, PC - 1.4, 3.2, 10.6, PC, 2.0, 0, 40],
      [CORTE2 - 0.2, PC - 2.4, 4.6, 11.6, PC, 2.6, 0, 40],
    ],
  },
  {
    cena: 3,
    ks: [
      [CORTE2, VV + 2.6, 3.6, 10.4, VV, 2.2, 0, 40],
      [T.furinho + 0.4, VV + 0.9, 2.2, 7.6, VV, 1.6, 0, 40],
      [T.escapa + 0.6, VV - 0.8, 2.8, 8.0, VV, 2.0, 0, 40],
      [T.chiado + 1.2, VV - 1.6, 3.2, 8.8, VV, 2.2, 0, 40],
      [T.seguranca + 0.4, VV + 2.8, 3.0, 9.4, VV + 1.6, 1.8, 0, 40],
      [CORTE3 - 0.2, VV + 3.2, 3.4, 10.2, VV + 1.6, 2.0, 0, 40],
    ],
  },
  {
    cena: 1,
    ks: [
      [CORTE3, -5.6, 4.6, 12.6, 0, 4.8, 0, 40],
      [T.desligue + 1.0, -3.6, 4.2, 12.8, 0, 4.7, 0, 40],
      [T.chega, -0.4, 4.4, 13.8, 0, 4.9, 0, 40],
      [DURACAO, 3.6, 4.4, 14.0, 0, 4.9, 0, 40],
    ],
  },
];
const estado = fazerCamera(CENAS);

// ---------- Materiais ----------
const M = {
  aluminio: () => new THREE.MeshPhysicalMaterial({ color: "#d9dde2", metalness: 1, roughness: 0.3, clearcoat: 0.3, side: THREE.DoubleSide }),
  aluminioFosco: () => new THREE.MeshStandardMaterial({ color: "#b9bec6", metalness: 0.95, roughness: 0.42, side: THREE.DoubleSide }),
  baquelite: () => material("#17181c", { roughness: 0.38, metalness: 0 }),
  borracha: () => new THREE.MeshStandardMaterial({ color: "#2a2b2f", roughness: 0.9, metalness: 0, emissive: new THREE.Color("#000000") }),
  corte: (c: string) => new THREE.MeshStandardMaterial({ color: c, metalness: 0.6, roughness: 0.35, side: THREE.DoubleSide }),
};

// Torno: perfil fechado [r, y] girado em volta do eixo Y; se fatia < 2π, fecha as faces do corte.
type Perfil = [number, number][];
const torno = (perfil: Perfil, mat: THREE.Material, ini = 0, fatia = Math.PI * 2, matCorte?: THREE.Material, segs = 72) => {
  const g = new THREE.Group();
  const pts = [...perfil, perfil[0]].map(([r, y]) => new THREE.Vector2(Math.max(r, 0.0001), y));
  g.add(new THREE.Mesh(new THREE.LatheGeometry(pts, segs, ini, fatia), mat));
  if (fatia < Math.PI * 2 - 1e-3) {
    const forma = new THREE.Shape(perfil.map(([r, y]) => new THREE.Vector2(r, y)));
    const geo = new THREE.ShapeGeometry(forma);
    for (const phi of [ini, ini + fatia]) {
      const tampa = new THREE.Mesh(geo, matCorte ?? mat);
      tampa.rotation.y = phi - Math.PI / 2;
      g.add(tampa);
    }
  }
  return g;
};
const anelArco = (raio: number, tubo: number, mat: THREE.Material, ini = 0, fatia = Math.PI * 2) => {
  const m = new THREE.Mesh(new THREE.TorusGeometry(raio, tubo, 14, 96, fatia), mat);
  m.rotation.x = Math.PI / 2;
  const g = new THREE.Group();
  g.rotation.y = ini + fatia - Math.PI / 2;
  g.add(m);
  return g;
};

const R = 2.2;
const H = 2.4;
const AGUA = 1.5;
const PERFIL_CORPO: Perfil = [[0, 0], [R - 0.14, 0], [R, 0.14], [R, H - 0.12], [R + 0.08, H - 0.06], [R + 0.08, H], [R - 0.08, H], [R - 0.08, 0.1], [0, 0.1]];
const PERFIL_TAMPA: Perfil = [[0.07, 0.42], [1.0, 0.37], [1.8, 0.23], [2.3, 0.07], [2.3, -0.02], [2.14, 0.0], [1.8, 0.15], [1.0, 0.3], [0.07, 0.35]];
// Peso da válvula (em pé, base em y = 0, cavidade encaixa no pino)
const PERFIL_PESO: Perfil = [[0.3, 0], [0.95, 0], [1.02, 0.22], [0.86, 0.95], [0.5, 1.32], [0, 1.44], [0, 0.72], [0.3, 0.72]];
// Pedaço da tampa com o pino oco (cena 3)
const PERFIL_PINO: Perfil = [[0.12, 0], [3.4, 0], [3.4, 0.32], [0.27, 0.32], [0.27, 2.0], [0.12, 2.0]];

const construirPanela = (corte: boolean) => {
  const ini = corte ? Math.PI * 0.32 : 0;
  const fatia = corte ? Math.PI * 1.36 : Math.PI * 2;
  const g = new THREE.Group();
  const mCorte = M.corte("#b8c0ca");
  const mCorpo = M.aluminio();
  if (corte) Object.assign(mCorpo, { roughness: 0.5, envMapIntensity: 0.45, clearcoat: 0 });
  const corpo = torno(PERFIL_CORPO, mCorpo, ini, fatia, mCorte);
  // Fundo grosso (difusor) e frisos
  const fundo = torno([[0, -0.08], [R - 0.2, -0.08], [R - 0.12, 0], [0, 0]], M.aluminioFosco(), ini, fatia, mCorte);
  const friso1 = anelArco(R + 0.012, 0.025, M.aluminioFosco(), ini, fatia);
  friso1.position.y = 0.6;
  const friso2 = anelArco(R + 0.012, 0.025, M.aluminioFosco(), ini, fatia);
  friso2.position.y = 1.9;
  g.add(corpo, fundo, friso1, friso2);
  // Cabos: comprido (+x) e alça curta (-x)
  const cabo = new THREE.Group();
  const suporte = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.3, 0.5), M.aluminioFosco());
  suporte.position.set(R + 0.3, H - 0.45, 0);
  const pega = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.34, 0.52), M.baquelite());
  pega.position.set(R + 1.85, H - 0.38, 0);
  pega.rotation.z = 0.06;
  cabo.add(suporte, pega);
  const alca = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.26, 0.9), M.baquelite());
  alca.position.set(-R - 0.45, H - 0.45, 0);
  g.add(cabo, alca);

  // Tampa (grupo próprio para descer na cena 2)
  const tampa = new THREE.Group();
  tampa.add(torno(PERFIL_TAMPA, M.aluminio(), ini, fatia, mCorte));
  const caboTampa = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.26, 0.46), M.baquelite());
  caboTampa.position.set(R + 1.7, 0.05, 0);
  caboTampa.rotation.z = 0.06;
  const travaTampa = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.12, 0.42), M.aluminioFosco());
  travaTampa.position.set(R + 0.25, 0.08, 0);
  tampa.add(caboTampa, travaTampa);
  const mBorracha = M.borracha();
  const borracha = anelArco(R - 0.02, 0.07, mBorracha, ini, fatia);
  borracha.position.y = -0.02;
  tampa.add(borracha);
  // Pino e peso
  const pino = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.34, 20), M.aluminioFosco());
  pino.position.y = 0.55;
  const peso = new THREE.Group();
  peso.add(torno(PERFIL_PESO, M.aluminio(), ini, fatia, mCorte, 48));
  const bolinha = new THREE.Mesh(new THREE.SphereGeometry(0.22, 20, 14), M.baquelite());
  bolinha.position.y = 1.5;
  peso.add(bolinha);
  peso.scale.setScalar(0.26);
  peso.position.y = 0.72 - 0.72 * 0.26 + 0.04;
  // Válvula de segurança (pino vermelho de borracha)
  const segur = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.14, 18), material("#c23a2b", { roughness: 0.7, metalness: 0 }));
  segur.position.set(-0.85, 0.37, -0.55);
  tampa.add(pino, peso, segur);
  tampa.position.y = H;
  g.add(tampa);

  // Água (só existe de verdade no corte)
  const mAgua = new THREE.MeshPhysicalMaterial({ color: "#5fb2ff", roughness: 0.35, specularIntensity: 0.25, metalness: 0, transparent: true, opacity: 0.34, side: THREE.DoubleSide, emissive: new THREE.Color("#06183a"), depthWrite: false });
  const agua = torno([[0, 0.1], [R - 0.085, 0.1], [R - 0.085, AGUA], [0, AGUA]], mAgua, ini + 0.002, fatia - 0.004);
  agua.renderOrder = 2;
  agua.visible = corte;
  g.add(agua);
  return { g, tampa, peso, mBorracha, mAgua, ini, fatia };
};

// Boca do fogão com grelha (y = 0 no topo da mesa)
const construirBoca = () => {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.05, 0.16, 40), material("#2d2f34", { metalness: 0.6, roughness: 0.4 }));
  base.position.y = 0.08;
  const queimador = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.78, 0.14, 40), material("#3a3c42", { metalness: 0.8, roughness: 0.35 }));
  queimador.position.y = 0.22;
  const capa = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.08, 32), material("#141518", { metalness: 0.5, roughness: 0.5 }));
  capa.position.y = 0.32;
  g.add(base, queimador, capa);
  const mGrelha = material("#111215", { metalness: 0.5, roughness: 0.55 });
  cada(4, (i) => {
    const barra = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.12, 0.14), mGrelha);
    barra.rotation.y = (i * Math.PI) / 4;
    barra.position.y = 0.62;
    g.add(barra);
  });
  const aro = new THREE.Mesh(new THREE.TorusGeometry(1.3, 0.07, 10, 48), mGrelha);
  aro.rotation.x = Math.PI / 2;
  aro.position.y = 0.6;
  g.add(aro);
  cada(4, (i) => {
    const pe = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.6, 0.12), mGrelha);
    const a = (i * Math.PI) / 2 + Math.PI / 4;
    pe.position.set(Math.cos(a) * 1.3, 0.3, Math.sin(a) * 1.3);
    g.add(pe);
  });
  return g;
};
const ALT_PANELA = 0.68; // fundo da panela sobre a grelha

const texAzulejo = () => {
  const cv = document.createElement("canvas");
  cv.width = 512;
  cv.height = 512;
  const c = cv.getContext("2d")!;
  c.fillStyle = "#b9c6cc";
  c.fillRect(0, 0, 512, 512);
  for (let j = 0; j < 8; j++)
    for (let i = 0; i < 4; i++) {
      const x = i * 128 + (j % 2 ? 64 : 0);
      const v = 236 + ((i * 7 + j * 13) % 9);
      c.fillStyle = `rgb(${v},${v - 4},${v - 12})`;
      c.fillRect(x + 3, j * 64 + 3, 122, 58);
      c.fillRect(x - 512 + 3, j * 64 + 3, 122, 58);
    }
  const tx = new THREE.CanvasTexture(cv);
  tx.colorSpace = THREE.SRGBColorSpace;
  tx.wrapS = tx.wrapT = THREE.RepeatWrapping;
  return tx;
};
const texMadeira = () => {
  const cv = document.createElement("canvas");
  cv.width = cv.height = 256;
  const c = cv.getContext("2d")!;
  c.fillStyle = "#8a5a36";
  c.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 70; i++) {
    c.strokeStyle = `rgba(${60 + (i % 5) * 8},${34 + (i % 4) * 5},20,.35)`;
    c.lineWidth = 1 + (i % 3);
    c.beginPath();
    const y = (i * 37) % 256;
    c.moveTo(0, y);
    c.bezierCurveTo(80, y + 6 * Math.sin(i), 170, y - 6 * Math.cos(i), 256, y + 2);
    c.stroke();
  }
  const tx = new THREE.CanvasTexture(cv);
  tx.colorSpace = THREE.SRGBColorSpace;
  return tx;
};

const construir = (gl: THREE.WebGLRenderer) => {
  const pm = new THREE.PMREMGenerator(gl);
  const ambiente = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  const raiz = new THREE.Group();

  // ---------- Cena 1: cozinha (origem) ----------
  const cozinha = new THREE.Group();
  const MESA = 3.6;
  const balcao = new THREE.Mesh(new THREE.BoxGeometry(18, MESA, 6), material("#e9e4da", { roughness: 0.6, metalness: 0 }));
  balcao.position.set(0, MESA / 2, -0.6);
  const pedra = new THREE.Mesh(new THREE.BoxGeometry(18.4, 0.22, 6.3), material("#2c2e33", { roughness: 0.25, metalness: 0.1 }));
  pedra.position.set(0, MESA + 0.11, -0.6);
  const vidro = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.06, 4.6), material("#0d0e11", { roughness: 0.12, metalness: 0.3 }));
  vidro.position.set(0, MESA + 0.25, -0.6);
  const portas = new THREE.Group();
  cada(5, (i) => {
    const porta = new THREE.Mesh(new THREE.BoxGeometry(3.4, 3.0, 0.12), material("#f2eee6", { roughness: 0.45, metalness: 0 }));
    porta.position.set(-7 + i * 3.5, MESA / 2 - 0.1, 2.46);
    const puxador = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.1, 0.1), material("#9aa0a8", { metalness: 0.9, roughness: 0.3 }));
    puxador.position.set(-7 + i * 3.5, MESA - 0.55, 2.56);
    portas.add(porta, puxador);
  });
  const txAz = texAzulejo();
  txAz.repeat.set(6, 4);
  const parede = new THREE.Mesh(new THREE.BoxGeometry(30, 16, 0.4), new THREE.MeshStandardMaterial({ map: txAz, roughness: 0.3, metalness: 0.05 }));
  parede.position.set(0, 8, -3.8);
  const txM = texMadeira();
  const mMadeira = new THREE.MeshStandardMaterial({ map: txM, roughness: 0.55, metalness: 0 });
  const armario1 = new THREE.Mesh(new THREE.BoxGeometry(5.2, 3.4, 2.0), mMadeira);
  armario1.position.set(-6.2, 11.6, -2.6);
  const armario2 = armario1.clone();
  armario2.position.x = 6.2;
  const boca = construirBoca();
  boca.position.set(0, MESA + 0.28, -0.6);
  const bocaTras = construirBoca();
  bocaTras.position.set(-2.3, MESA + 0.28, -1.9);
  bocaTras.scale.setScalar(0.7);
  // Pote de madeira e colher, para escala
  const pote = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.5, 1.0, 32), mMadeira);
  pote.position.set(5.2, MESA + 0.72, -1.4);
  const colher = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 2.4, 10), mMadeira);
  colher.position.set(5.3, MESA + 1.6, -1.4);
  colher.rotation.z = -0.25;
  const tabua = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.18, 2.0), mMadeira);
  tabua.position.set(-5.6, MESA + 0.32, -0.6);
  tabua.rotation.y = 0.2;
  cozinha.add(balcao, pedra, vidro, portas, parede, armario1, armario2, boca, bocaTras, pote, colher, tabua);
  const panela = construirPanela(false);
  panela.g.position.set(0, MESA + 0.28 + ALT_PANELA, -0.6);
  panela.g.rotation.y = -0.5;
  cozinha.add(panela.g);
  const Y1 = MESA + 0.28 + ALT_PANELA;

  // ---------- Cena 2: panela em corte (x = 30) ----------
  const corte = new THREE.Group();
  corte.position.set(PC, 0, 0);
  const mesaC = new THREE.Mesh(new THREE.BoxGeometry(9, 0.5, 6), material("#22252c", { roughness: 0.3, metalness: 0.2 }));
  mesaC.position.y = -0.25;
  const bocaC = construirBoca();
  bocaC.position.y = 0;
  const pc = construirPanela(true);
  pc.g.position.y = ALT_PANELA;
  corte.add(mesaC, bocaC, pc.g);
  // Feijões dentro da água (só na fatia que ficou)
  const mFeijao = material("#7a2e1a", { roughness: 0.4, metalness: 0 });
  const feijoes: { m: THREE.Mesh; r: number; a: number; y: number; f: number }[] = [];
  const geoF = new THREE.SphereGeometry(0.13, 16, 12);
  cada(46, (i) => {
    const m = new THREE.Mesh(geoF, mFeijao);
    m.scale.set(1.35, 0.85, 0.9);
    const r = 0.35 + 1.55 * ((i * 0.618) % 1);
    const a = pc.ini + 0.15 + (pc.fatia - 0.3) * ((i * 0.382 + 0.11) % 1);
    feijoes.push({ m, r, a, y: 0.25 + 0.5 * ((i * 0.737) % 1), f: 0.5 + ((i * 0.291) % 1) });
    pc.g.add(m);
  });

  // ---------- Cena 3: válvula em corte (x = -30) ----------
  const valv = new THREE.Group();
  valv.position.set(VV, 0, 0);
  const VI = Math.PI * 0.5;
  const VF = Math.PI;
  const mCorteV = M.corte("#a9b2bd");
  const placa = torno(PERFIL_PINO, M.aluminio(), VI, VF, mCorteV, 96);
  const peso = new THREE.Group();
  peso.add(torno(PERFIL_PESO, M.aluminio(), VI, VF, mCorteV, 64));
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.24, 24, 16, VI, VF), M.baquelite());
  knob.position.y = 1.52;
  peso.add(knob);
  const BASE_PESO = 2.0 - 0.72;
  peso.position.y = BASE_PESO;
  // Válvula de segurança: anel metálico com pino vermelho de borracha
  const segG = new THREE.Group();
  segG.position.set(2.2, 0.32, -0.9);
  const segAnel = torno([[0.22, 0], [0.42, 0], [0.42, 0.3], [0.22, 0.3]], M.aluminioFosco(), 0, Math.PI * 2, undefined, 40);
  const mSeg = material("#d23c2c", { roughness: 0.65, metalness: 0, emissive: new THREE.Color("#000000") });
  const segPino = new THREE.Group();
  const segCorpo = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.5, 24), mSeg);
  segCorpo.position.y = 0.15;
  const segAba = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.12, 24), mSeg);
  segAba.position.y = 0.45;
  segPino.add(segCorpo, segAba);
  segG.add(segAnel, segPino);
  // Entupimento: casca de feijão no furo
  const entupe = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 12), mFeijao);
  entupe.scale.set(1, 1.6, 1);
  entupe.position.set(0, 1.1, 0);
  // Setas de força: vapor (para cima, ciano) contra peso (para baixo, laranja)
  const seta = (cor: string) => {
    const s = new THREE.Group();
    const m = new THREE.MeshStandardMaterial({ color: cor, emissive: new THREE.Color(cor), emissiveIntensity: 0.8, roughness: 0.4 });
    const haste = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1, 16), m);
    haste.position.y = 0.5;
    const ponta = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.36, 20), m);
    ponta.position.y = 1.15;
    s.add(haste, ponta);
    return s;
  };
  const setaVapor = seta("#12d6ff");
  setaVapor.position.set(0, 0.15, 0.02);
  const setaPeso = seta("#ff9a3c");
  setaPeso.rotation.z = Math.PI;
  setaPeso.position.set(0, 4.5, 0);
  valv.add(placa, peso, segG, entupe, setaVapor, setaPeso);
  raiz.add(cozinha, corte, valv);

  // ---------- Chão do estúdio + cúpula ----------
  const chao = new THREE.Mesh(new THREE.PlaneGeometry(140, 90), new THREE.MeshStandardMaterial({ color: "#1c2338", metalness: 0.05, roughness: 0.88 }));
  chao.rotation.x = -Math.PI / 2;
  chao.position.y = -0.5;
  raiz.add(chao);
  const cupula = new THREE.Mesh(new THREE.SphereGeometry(80, 48, 24), new THREE.MeshBasicMaterial({ map: fundoEstudio("#24183a", "#10142a", "#05060a"), side: THREE.BackSide, fog: false, toneMapped: false }));
  raiz.add(cupula);

  // ---------- Luzes ----------
  const hemi = new THREE.HemisphereLight("#ffffff", "#2b2440", 1.0);
  const sol = new THREE.DirectionalLight("#ffffff", 2.6);
  raiz.add(hemi, sol);
  aplicarVisual3d(raiz, { sol: [8, 16, 12], alvo: [0, 3, 0], area: 48, raioMax: 0.06 });
  const contra = new THREE.DirectionalLight("#7fb6ff", 2.2);
  contra.position.set(-6, 9, -12);
  const roxa = new THREE.PointLight("#8b3dff", 6, 16, 1.6);
  roxa.position.set(-6, 4, 5);
  const fogoLuz1 = new THREE.PointLight("#4aa8ff", 0, 6, 1.6);
  fogoLuz1.position.set(0, MESA + 0.7, 0.4);
  const fogoLuz2 = new THREE.PointLight("#4aa8ff", 0, 6, 1.6);
  fogoLuz2.position.set(PC, 0.5, 1.6);
  const preV = new THREE.PointLight("#9ec4ff", 4, 12, 1.5);
  preV.position.set(VV + 2.5, 3.5, 4);
  raiz.add(contra, contra.target, roxa, fogoLuz1, fogoLuz2, preV);

  // ---------- Partículas ----------
  const tex = texPonto();
  const chamas = pontos(700, 0.16, tex, true);
  const vaporCoz = pontos(260, 0.32, tex, true);
  const bolhas = pontos(380, 0.07, tex, true);
  const vaporC = pontos(520, 0.2, tex, true);
  const jato = pontos(420, 0.13, tex, true);
  const dentroV = pontos(360, 0.14, tex, true);
  raiz.add(chamas.obj, vaporCoz.obj, bolhas.obj, vaporC.obj, jato.obj, dentroV.obj);

  return { raiz, cozinha, panela, Y1, MESA, corte, pc, feijoes, valv, peso, BASE_PESO, segPino, segG, mSeg, entupe, setaVapor, setaPeso, fogoLuz1, fogoLuz2, chamas, vaporCoz, bolhas, vaporC, jato, dentroV, ambiente };
};
type Mundo = ReturnType<typeof construir>;

const fr = (x: number) => x - Math.floor(x);
const apaga = (p: Pontos) => {
  cada(p.n, (i) => p.c.setXYZ(i, 0, 0, 0));
  p.c.needsUpdate = true;
};

const atualizar = (m: Mundo, t: number) => {
  const c1 = t < CORTE1 || t >= CORTE3;
  const c2 = t >= CORTE1 && t < CORTE2;
  const c3 = t >= CORTE2 && t < CORTE3;
  m.cozinha.visible = c1;
  m.corte.visible = c2;
  m.valv.visible = c3;
  const f = fogo(t);

  // Chamas azuis em anel (cozinha ou corte)
  const cx = c1 ? 0 : PC;
  const cy = c1 ? m.MESA + 0.28 : 0;
  const cz = c1 ? -0.6 : 0;
  m.fogoLuz1.intensity = c1 ? 7 * f : 0;
  m.fogoLuz2.intensity = c2 ? 3.5 : 0;
  if (c1 || c2) {
    cada(m.chamas.n, (i) => {
      const vida = 0.35;
      const k = fr(t / vida + i * 0.137);
      const a = (i / m.chamas.n) * Math.PI * 2 * 7 + i * 0.05;
      const r = 0.76 + k * 0.18;
      m.chamas.p.setXYZ(i, cx + Math.cos(a) * r, cy + 0.3 + k * 0.32, cz + Math.sin(a) * r);
      const v = f * (1 - k) * (0.55 + 0.45 * Math.sin(i * 7.7));
      m.chamas.c.setXYZ(i, v * 0.25, v * 0.55, v * 1.1);
    });
    m.chamas.p.needsUpdate = m.chamas.c.needsUpdate = true;
  } else apaga(m.chamas);

  // Cozinha: pluma de vapor saindo do pino, peso balançando
  const ch = c1 ? chiadoCozinha(t) : 0;
  const topoPino = m.Y1 + H + 0.95;
  cada(m.vaporCoz.n, (i) => {
    const vida = 1.6;
    const k = fr(t / vida + i * 0.0619);
    const y = topoPino + k * 4.2;
    const esp = 0.1 + k * 1.1;
    const x = Math.sin(i * 12.9) * esp + 0.5 * k * k + 0.15 * Math.sin(t * 1.7 + i);
    const z = Math.cos(i * 7.3) * esp;
    m.vaporCoz.p.setXYZ(i, x, y, -0.6 + z);
    const v = ch * Math.sin(Math.PI * Math.min(1, k * 1.2)) * 0.32;
    m.vaporCoz.c.setXYZ(i, v, v, v * 1.08);
  });
  m.vaporCoz.p.needsUpdate = m.vaporCoz.c.needsUpdate = true;
  const balanco = ch * (0.5 + 0.5 * Math.abs(Math.sin(t * Math.PI * 7)));
  m.panela.peso.rotation.z = 0.12 * balanco * Math.sin(t * Math.PI * 14);
  m.panela.peso.rotation.x = 0.08 * balanco * Math.cos(t * Math.PI * 11);
  m.panela.g.position.y = m.Y1 + 0.004 * balanco * Math.sin(t * Math.PI * 18);

  // ---------- Cena 2 ----------
  const fe = fechar(t);
  const pr = pressao(t);
  m.pc.tampa.position.y = H + (1 - fe) * 7.5;
  const brilhoBorracha = janela(t, T.borracha - 0.1, T.borracha + 0.4, T.preso + 1.5, T.aperta);
  m.pc.mBorracha.emissive.setRGB(0.07, 0.5, 0.9).multiplyScalar(brilhoBorracha * 1.4);
  // Água fica mais quente (tom levemente mais claro) com a pressão
  m.pc.mAgua.emissive.setRGB(0.03 + 0.12 * pr, 0.09 + 0.02 * pr, 0.22 - 0.1 * pr);
  const fv = fervura(t);
  const cozinhaAgua = c2 ? 1 : 0;
  // Feijões girando na convecção
  m.feijoes.forEach((b, i) => {
    const vel = 0.25 + 0.6 * fv;
    const ph = t * vel * b.f + i;
    const y = 0.15 + b.y + 0.35 * Math.sin(ph) + 0.08 * fv * Math.sin(t * 9 + i);
    const a = b.a + 0.08 * Math.sin(ph * 0.7);
    b.m.position.set(Math.sin(a) * b.r, Math.min(AGUA - 0.12, Math.max(0.24, y)), Math.cos(a) * b.r);
    b.m.rotation.set(ph, ph * 0.6, 0);
  });
  // Bolhas subindo do fundo
  cada(m.bolhas.n, (i) => {
    const vida = 0.9 + 0.5 * fr(i * 0.37);
    const k = fr(t / vida + i * 0.0731);
    const a = m.pc.ini + 0.1 + (m.pc.fatia - 0.2) * fr(i * 0.618);
    const r = 0.2 + 1.8 * fr(i * 0.414);
    const y = ALT_PANELA + 0.15 + k * (AGUA - 0.2);
    m.bolhas.p.setXYZ(i, PC + Math.sin(a) * r + 0.04 * Math.sin(t * 6 + i), y, Math.cos(a) * r);
    const ativa = fr(i * 0.271) < fv ? 1 : 0;
    const v = cozinhaAgua * ativa * (0.4 + 0.6 * k) * 0.45;
    m.bolhas.c.setXYZ(i, v * 0.8, v * 0.95, v);
  });
  m.bolhas.p.needsUpdate = m.bolhas.c.needsUpdate = true;
  // Vapor: aberto foge para cima; fechado fica preso entre a água e a tampa, cada vez mais denso e agitado
  const aberto = 1 - liso(t, T.feche + 0.9, T.feche + 1.5);
  cada(m.vaporC.n, (i) => {
    const a = m.pc.ini + 0.12 + (m.pc.fatia - 0.24) * fr(i * 0.618 + 0.05);
    const r = 0.15 + 1.85 * fr(i * 0.414 + 0.3);
    let x: number;
    let y: number;
    let z: number;
    let v: number;
    if (aberto > 0.001) {
      const vida = 2.4;
      const k = fr(t / vida + i * 0.0457);
      y = ALT_PANELA + AGUA + k * 5.5;
      const esp = r * (1 + k * 0.4);
      x = Math.sin(a) * esp + 0.25 * Math.sin(t * 1.3 + i);
      z = Math.cos(a) * esp;
      v = aberto * fv * Math.sin(Math.PI * k) * 0.18;
    } else {
      const vel = 0.4 + 2.6 * pr;
      const ph = t * vel + i * 1.7;
      y = ALT_PANELA + AGUA + 0.12 + (H - AGUA - 0.05) * (0.5 + 0.5 * Math.sin(ph * 1.3 + i));
      const aa = a + 0.12 * Math.sin(ph * 0.9 + i * 0.3);
      const rr = Math.min(2.0, r * (0.9 + 0.1 * Math.sin(ph * 1.7)));
      x = Math.sin(aa) * rr;
      z = Math.cos(aa) * rr;
      const ativa = fr(i * 0.533) < 0.25 + 0.75 * pr ? 1 : 0;
      v = ativa * (0.06 + 0.15 * pr);
    }
    m.vaporC.p.setXYZ(i, PC + x, y, z);
    v *= cozinhaAgua;
    m.vaporC.c.setXYZ(i, v, v * 1.02, v * 1.12);
  });
  m.vaporC.p.needsUpdate = m.vaporC.c.needsUpdate = true;
  // Peso da tampa começa a balançar no fim da cena 2
  const balC = janela(t, T.pronta, T.pronta + 0.5, CORTE2, CORTE2 + 1);
  m.pc.peso.rotation.z = 0.15 * balC * Math.sin(t * Math.PI * 14);

  // ---------- Cena 3: válvula ----------
  const lv = levante(t);
  const ent = entupido(t);
  m.peso.position.y = m.BASE_PESO + 0.55 * lv;
  m.peso.rotation.z = 0.05 * lv * Math.sin(t * Math.PI * 9);
  m.entupe.visible = c3 && ent > 0.02;
  m.entupe.scale.set(ent, 1.6 * ent, ent);
  const sg = seguranca(t);
  m.segPino.position.y = 0.6 * sg;
  m.mSeg.emissive.setRGB(1, 0.15, 0.05).multiplyScalar(janela(t, T.seguranca - 0.1, T.seguranca + 0.3, CORTE3 - 1.4, CORTE3) * 0.7);
  // Setas: força do vapor cresce até passar o peso
  const verSetas = janela(t, T.forca - 0.1, T.forca + 0.3, T.escapa, T.escapa + 0.4);
  const forca = 0.35 + 0.95 * liso(t, T.forca, T.levanta);
  m.setaVapor.visible = m.setaPeso.visible = c3 && verSetas > 0.01;
  m.setaVapor.scale.set(verSetas, forca * verSetas, verSetas);
  m.setaPeso.scale.set(verSetas, 0.85 * verSetas, verSetas);
  m.setaPeso.position.y = m.peso.position.y + 3.0;
  // Pressão embaixo da tampa: sobe quando entope
  const pV = 0.55 + 0.45 * ent;
  cada(m.dentroV.n, (i) => {
    const ph = t * (1.2 + 2.5 * pV) + i * 2.1;
    const x = -3.2 + 6.4 * fr(i * 0.618 + 0.03 * Math.sin(ph));
    const y = -0.25 - 1.3 * fr(i * 0.414 + 0.04 * Math.cos(ph * 1.3));
    const z = -2.4 * fr(i * 0.271);
    m.dentroV.p.setXYZ(i, VV + x, y, z);
    const v = (c3 ? 1 : 0) * pV * 0.32 * (0.6 + 0.4 * Math.sin(i * 5.1 + t * 3));
    m.dentroV.c.setXYZ(i, v, v * 1.02, v * 1.12);
  });
  m.dentroV.p.needsUpdate = m.dentroV.c.needsUpdate = true;
  // Jato: sobe pelo furinho e sai por baixo da aba do peso; ou pela válvula de segurança
  const topo = m.peso.position.y;
  cada(m.jato.n, (i) => {
    const vida = 0.7;
    const k = fr(t / vida + i * 0.0613);
    const pelaSeg = i % 3 === 0;
    let x: number;
    let y: number;
    let z: number;
    let v: number;
    const a = Math.PI * 0.5 + Math.PI * fr(i * 0.618);
    if (pelaSeg) {
      const rr = 0.1 + k * 0.9;
      x = 2.2 + Math.sin(a) * rr * 0.6;
      z = -0.9 + Math.cos(a) * rr * 0.6;
      y = 0.9 + k * 3.2;
      v = sg * (1 - k) * 0.5;
    } else if (k < 0.45) {
      const u = k / 0.45;
      const rr = 0.08 * fr(i * 0.37);
      x = Math.sin(a) * rr;
      z = Math.cos(a) * rr;
      y = -0.3 + u * (2.3 + 0.55 * lv);
      v = lv * 0.55;
    } else {
      const u = (k - 0.45) / 0.55;
      const rr = 0.3 + u * 1.9;
      x = Math.sin(a) * rr;
      z = Math.cos(a) * rr;
      y = topo + 0.15 + u * (0.4 + 2.2 * u);
      v = lv * (1 - u) * 0.6;
    }
    m.jato.p.setXYZ(i, VV + x, y, z);
    v *= c3 ? 1 : 0;
    m.jato.c.setXYZ(i, v, v * 1.02, v * 1.1);
  });
  m.jato.p.needsUpdate = m.jato.c.needsUpdate = true;
};

const Cena3D: React.FC<{ t: number }> = ({ t }) => {
  const { gl, scene, camera: cam, size } = useThree();
  const m = useMemo(() => construir(gl), [gl]);
  const composer = useMemo(() => {
    const c = compositor3d(gl, scene, cam, size, 0.32);
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = 0.92;
    scene.environment = m.ambiente;
    return c;
  }, [gl, scene, cam, size, m]);
  scene.environmentIntensity = 0.55;
  const c = estado(t);
  const debux = (getInputProps() as { debux?: number[] }).debux;
  if (debux) {
    c.p.set(debux[0], debux[1], debux[2]);
    c.l.set(debux[3], debux[4], debux[5]);
  }
  const pc = cam as THREE.PerspectiveCamera;
  pc.position.copy(c.p);
  pc.up.copy(c.up);
  pc.fov = c.fov;
  pc.near = 0.1;
  pc.far = 300;
  pc.lookAt(c.l);
  pc.updateProjectionMatrix();
  atualizar(m, t);
  const sem = (getInputProps() as { sem?: string }).sem;
  if (sem) for (const k of sem.split(",")) (m as unknown as Record<string, { obj: THREE.Object3D }>)[k].obj.visible = false;
  focar(composer, c.p.distanceTo(c.l));
  useFrame(() => composer.render(), 1);
  return <primitive object={m.raiz} />;
};

// Pontos das etiquetas no mundo
const fCorte = Math.PI * 0.32;
const ETIQUETAS: Et[] = [
  [T.borracha + 0.1, T.borracha + 2.5, "borracha", () => [PC + Math.sin(fCorte) * (R - 0.02), ALT_PANELA + H - 0.02, Math.cos(fCorte) * (R - 0.02)]],
  [T.preso + 0.3, T.preso + 2.7, "vapor preso", () => [PC - 0.6, ALT_PANELA + AGUA + 0.45, 0.2]],
  [T.valvula + 0.1, T.valvula + 2.5, "a válvula", () => [VV, 2.9, 0.1]],
  [T.furinho + 0.1, T.furinho + 2.3, "furinho", () => [VV, 1.0, 0.05]],
  [T.seguranca + 0.1, T.seguranca + 2.6, "válvula de segurança", () => [VV + 2.2, 1.2, -0.9]],
  [T.desligue + 0.2, T.desligue + 2.6, "fogo desligado", () => [0, 3.6 + 0.6, 0.6]],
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
      <Capa t={t} ate={5.2} a="A ÁGUA CHEGA A" b="120 °C" />
      <Numero t={t} de={T.cem - 0.1} ate={T.foge + 1.6} valor="100 °C" unidade="panela aberta" />
      <Numero t={t} de={T.cento8 - 0.1} ate={L(9) + 2.6} valor="120 °C" unidade="com pressão" />
      <Numero t={t} de={L(10)} ate={L(11) - 0.2} valor="3x" unidade="mais rápido" />
      <Etiqueta t={t} lista={ETIQUETAS} cam={c} />
      <Assinatura t={t} de={L(18) + 1.4} a="A PANELA DE PRESSÃO" />
      <LegendaCurta t={t} blocos={blocos} />
      <Escuro t={t} cortes={cortesDe(CENAS)} fim={DURACAO + 1} />
      <Audios volume={0.2} />
    </AbsoluteFill>
  );
};
export const RemotionRoot: React.FC = () => <Composition id="Video" component={Video} durationInFrames={Math.round(DURACAO * 30)} fps={30} width={1080} height={1920} />;
