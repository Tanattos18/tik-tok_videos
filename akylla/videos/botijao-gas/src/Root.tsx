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

// Botijão de gás P13 (13 kg): corpo azul com anel de proteção, válvula de latão e regulador vermelho com mangueira.
// Cenas: exterior (chão de área de serviço) / corte do botijão (líquido embaixo, gás em cima, moléculas de propano e butano) /
// expansão de 1 L de líquido para 250 L de gás / válvula e regulador em corte (mola e membrana).
const DURACAO = 73;
const palavras = transcript as Palavra[];
const blocos = blocosCurtos(palavras);
const LIN = tempos.LINHAS;
const L = (i: number) => LIN[i];
const P = (w: string, linha: number) => quando(palavras, w, L(linha) - 0.05);
const T = {
  liquido: P("líquido", 1),
  abrir: P("abrir", 2),
  embaixo: P("embaixo", 3),
  cima: P("cima", 3),
  pressao: P("pressão", 4),
  propano: P("propano", 5),
  litro: P("litro", 6),
  duzentos: P("duzentos", 6),
  abra: P("abra", 8),
  sai: P("sai", 8),
  mangueira: P("mangueira", 8),
  cai: P("cai", 9),
  ferve: P("ferve", 10),
  repor: P("repor", 10),
  rouba: P("rouba", 11),
  esfria: P("esfria", 11),
  gelo: P("gelo", 11),
  regulador: P("regulador", 12),
  mola: P("mola", 12),
  membrana: P("membrana", 12),
  cheiro: P("cheiro", 13),
  vazar: P("vazar", 13),
  liqEmb: P("embaixo", 14),
  cabem: P("cabem", 15),
};
// Cortes de cena
const C1 = L(2) - 0.15; // exterior -> corte
const CX = L(6) - 0.1; // corte -> expansão
const CV = L(8) - 0.1; // expansão -> válvula
const C9 = L(9) - 0.1; // válvula -> corte
const CE = L(11) - 0.1; // corte -> exterior com gelo
const CR = L(12) - 0.1; // exterior -> válvula (regulador)
const CF = L(13) - 0.1; // válvula -> exterior (cheiro)
const C14 = L(14) - 0.1; // exterior -> corte (resumo)
const C15 = L(15) - 0.1; // corte -> exterior final
type Local = "ext" | "corte" | "exp" | "valv";
const localDe = (t: number): Local =>
  t < C1 ? "ext" : t < CX ? "corte" : t < CV ? "exp" : t < C9 ? "valv" : t < CE ? "corte" : t < CR ? "ext" : t < CF ? "valv" : t < C14 ? "ext" : t < C15 ? "corte" : "ext";

// ---------- Funções de tempo ----------
const abre = (t: number) => liso(t, T.abra, T.abra + 0.7); // registro aberto: gás flui
const pres = (t: number) => 1 - 0.28 * janela(t, T.cai - 0.1, T.cai + 0.9, T.ferve + 0.2, T.repor + 1.6); // pressão cai e volta
const ebul = (t: number) => liso(t, T.ferve - 0.2, T.ferve + 0.7); // líquido fervendo para repor
const gelada = (t: number) => liso(t, T.rouba, T.gelo + 1.8); // gelo por fora
const cresce = (t: number) => liso(t, T.duzentos - 0.2, T.duzentos + 2.2); // 1 L -> 250 L
const cheirinho = (t: number) => janela(t, T.cheiro, T.cheiro + 0.6, T.vazar + 1.2, T.vazar + 2.0);

// ---------- Câmera ----------
const PC = 30; // botijão em corte
const VV = -30; // válvula e regulador em corte
const XE = 60; // cubo de expansão
const CENAS: Cena[] = [
  {
    cena: 1,
    ks: [
      [0, 5.5, 4.0, 14.5, 0, 3.6, 0, 40],
      [4.5, 2.4, 4.8, 14.2, 0, 3.6, 0, 40],
      [C1 - 0.2, 0.4, 5.4, 13.0, 0, 3.7, 0, 40],
    ],
  },
  {
    cena: 2,
    ks: [
      [C1, PC + 0.5, 3.4, 13.8, PC, 3.0, 0, 40],
      [T.embaixo + 0.6, PC + 1.6, 2.4, 12.0, PC, 2.1, 0, 40],
      [T.cima + 0.8, PC + 1.0, 4.8, 12.0, PC, 3.7, 0, 40],
      [T.pressao + 1.0, PC - 1.8, 3.6, 12.4, PC, 3.2, 0, 40],
      [T.propano + 0.6, PC + 1.4, 3.0, 11.2, PC, 2.6, 0, 40],
      [CX - 0.2, PC + 0.6, 3.2, 12.6, PC, 2.9, 0, 40],
    ],
  },
  {
    cena: 3,
    ks: [
      [CX, XE + 2.5, 1.6, 5.0, XE, 0.6, 0, 40],
      [T.duzentos - 0.2, XE + 3.0, 2.0, 6.0, XE, 0.7, 0, 40],
      [T.duzentos + 2.6, XE + 7.0, 5.0, 17.0, XE, 3.0, 0, 40],
      [CV - 0.2, XE + 8.0, 6.0, 19.0, XE, 3.2, 0, 40],
    ],
  },
  {
    cena: 4,
    ks: [
      [CV, VV + 1.5, 0.2, 9.0, VV, 0.2, 0, 40],
      [T.sai + 0.2, VV + 0.8, 1.4, 8.0, VV, 1.6, 0, 40],
      [T.mangueira - 0.2, VV + 2.6, 3.0, 11.5, VV + 0.6, 3.2, 0, 40],
      [C9 - 0.2, VV + 2.8, 3.4, 12.5, VV + 0.8, 3.4, 0, 40],
    ],
  },
  {
    cena: 2,
    ks: [
      [C9, PC - 1.0, 3.2, 12.5, PC, 3.4, 0, 40],
      [T.ferve, PC + 1.2, 2.0, 10.5, PC, 2.4, 0, 40],
      [T.repor + 0.5, PC + 0.2, 3.0, 12.5, PC, 2.9, 0, 40],
      [CE - 0.2, PC - 0.6, 3.2, 12.8, PC, 3.0, 0, 40],
    ],
  },
  {
    cena: 1,
    ks: [
      [CE, 3.5, 2.4, 10.5, 0, 2.5, 0, 40],
      [T.esfria + 0.4, 2.2, 1.9, 8.8, 0, 2.1, 0, 40],
      [CR - 0.2, -1.5, 2.2, 9.2, 0, 2.3, 0, 40],
    ],
  },
  {
    cena: 4,
    ks: [
      [CR, VV + 0.5, 4.6, 10.5, VV, 4.4, 0, 40],
      [T.mola + 0.2, VV + 1.2, 5.2, 9.0, VV, 5.0, 0, 40],
      [T.membrana + 0.4, VV - 1.0, 4.0, 9.0, VV, 4.0, 0, 40],
      [CF - 0.2, VV + 2.0, 3.6, 12.5, VV + 0.5, 3.6, 0, 40],
    ],
  },
  {
    cena: 1,
    ks: [
      [CF, 3.0, 4.6, 10.0, 0.4, 4.7, 0, 40],
      [T.cheiro + 0.6, 1.4, 5.2, 8.4, 0.6, 5.1, 0, 40],
      [C14 - 0.2, 4.5, 4.2, 11.5, 0, 4.2, 0, 40],
    ],
  },
  {
    cena: 2,
    ks: [
      [C14, PC + 0.6, 3.4, 13.8, PC, 3.0, 0, 40],
      [C15 - 0.2, PC - 0.4, 3.6, 12.8, PC, 3.0, 0, 40],
    ],
  },
  {
    cena: 1,
    ks: [
      [C15, -3.5, 4.0, 14.0, 0, 3.6, 0, 40],
      [T.cabem, 0.5, 3.8, 14.6, 0, 3.6, 0, 40],
      [DURACAO, 4.0, 4.0, 15.0, 0, 3.6, 0, 40],
    ],
  },
];
const estado = fazerCamera(CENAS);

// ---------- Materiais ----------
const M = {
  pintura: () => new THREE.MeshPhysicalMaterial({ color: "#2a62c9", metalness: 0.15, roughness: 0.34, clearcoat: 1, clearcoatRoughness: 0.18, side: THREE.DoubleSide }),
  latao: () => new THREE.MeshStandardMaterial({ color: "#d9a441", metalness: 1, roughness: 0.28, side: THREE.DoubleSide }),
  aco: () => new THREE.MeshStandardMaterial({ color: "#c9ced6", metalness: 1, roughness: 0.3, side: THREE.DoubleSide }),
  corte: () => new THREE.MeshStandardMaterial({ color: "#b8c0ca", metalness: 0.6, roughness: 0.35, side: THREE.DoubleSide }),
  borracha: () => new THREE.MeshStandardMaterial({ color: "#2a2b2f", roughness: 0.9, metalness: 0, side: THREE.DoubleSide }),
  regulador: () => new THREE.MeshPhysicalMaterial({ color: "#d9461f", metalness: 0.1, roughness: 0.4, clearcoat: 0.6, side: THREE.DoubleSide }),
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

const R = 2.0; // raio do botijão (1 unidade = 10 cm)
const LIQ = 3.5; // altura do líquido
const PERFIL_CORPO: Perfil = [
  [0, 0.42], [1.1, 0.42], [1.55, 0.5], [1.85, 0.7], [R, 1.05], [R, 3.75], [1.88, 4.15], [1.5, 4.45], [0.85, 4.62], [0.5, 4.66],
  [0.5, 4.58], [0.85, 4.54], [1.43, 4.37], [1.8, 4.08], [R - 0.07, 3.72], [R - 0.07, 1.08], [1.78, 0.78], [1.5, 0.58], [1.05, 0.5], [0, 0.5],
];
const PERFIL_PE: Perfil = [[1.3, 0], [1.68, 0], [1.68, 0.56], [1.3, 0.56]];
const PERFIL_COLAR: Perfil = [[0.95, 4.45], [1.06, 4.45], [1.06, 5.45], [0.95, 5.45]];
const PERFIL_LIQUIDO: Perfil = [[0, 0.5], [1.05, 0.5], [1.5, 0.58], [1.78, 0.78], [R - 0.075, 1.08], [R - 0.075, LIQ], [0, LIQ]];

const texDecal = () => {
  const cv = document.createElement("canvas");
  cv.width = 512;
  cv.height = 256;
  const c = cv.getContext("2d")!;
  c.clearRect(0, 0, 512, 256);
  c.fillStyle = "#ffffff";
  c.textAlign = "center";
  c.font = "bold 150px sans-serif";
  c.fillText("GLP", 256, 130);
  c.font = "bold 70px sans-serif";
  c.fillText("13 kg", 256, 215);
  const tx = new THREE.CanvasTexture(cv);
  tx.colorSpace = THREE.SRGBColorSpace;
  return tx;
};
const texGelo = () => {
  const cv = document.createElement("canvas");
  cv.width = cv.height = 256;
  const c = cv.getContext("2d")!;
  const img = c.createImageData(256, 256);
  for (let y = 0; y < 256; y++)
    for (let x = 0; x < 256; x++) {
      const r = Math.abs(Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1;
      const v = Math.min(255, Math.max(0, (r * 0.75 + 0.35) * 255 * (0.45 + 0.55 * (1 - y / 255))));
      const i = (y * 256 + x) * 4;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
      img.data[i + 3] = 255;
    }
  c.putImageData(img, 0, 0);
  const tx = new THREE.CanvasTexture(cv);
  tx.wrapS = tx.wrapT = THREE.RepeatWrapping;
  tx.repeat.set(4, 1);
  return tx;
};
const texAzulejo = () => {
  const cv = document.createElement("canvas");
  cv.width = 512;
  cv.height = 512;
  const c = cv.getContext("2d")!;
  c.fillStyle = "#aab7bd";
  c.fillRect(0, 0, 512, 512);
  for (let j = 0; j < 8; j++)
    for (let i = 0; i < 4; i++) {
      const x = i * 128 + (j % 2 ? 64 : 0);
      const v = 232 + ((i * 7 + j * 13) % 9);
      c.fillStyle = `rgb(${v},${v},${v - 6})`;
      c.fillRect(x + 3, j * 64 + 3, 122, 58);
      c.fillRect(x - 512 + 3, j * 64 + 3, 122, 58);
    }
  const tx = new THREE.CanvasTexture(cv);
  tx.colorSpace = THREE.SRGBColorSpace;
  tx.wrapS = tx.wrapT = THREE.RepeatWrapping;
  return tx;
};
const texPiso = () => {
  const cv = document.createElement("canvas");
  cv.width = cv.height = 512;
  const c = cv.getContext("2d")!;
  c.fillStyle = "#8f877c";
  c.fillRect(0, 0, 512, 512);
  for (let j = 0; j < 4; j++)
    for (let i = 0; i < 4; i++) {
      const v = 196 + ((i * 5 + j * 11) % 14);
      c.fillStyle = `rgb(${v},${v - 6},${v - 18})`;
      c.fillRect(i * 128 + 3, j * 128 + 3, 122, 122);
    }
  const tx = new THREE.CanvasTexture(cv);
  tx.colorSpace = THREE.SRGBColorSpace;
  tx.wrapS = tx.wrapT = THREE.RepeatWrapping;
  return tx;
};

class Helice extends THREE.Curve<THREE.Vector3> {
  constructor(private r: number, private h: number, private voltas: number) {
    super();
  }
  getPoint(u: number, alvo = new THREE.Vector3()) {
    const a = u * this.voltas * Math.PI * 2;
    return alvo.set(Math.cos(a) * this.r, -u * this.h, Math.sin(a) * this.r);
  }
}

// Botijão inteiro (corte = false) ou aberto com uma cunha removida de frente (corte = true)
const construirBotijao = (corte: boolean) => {
  const ini = corte ? Math.PI * 0.32 : 0;
  const fatia = corte ? Math.PI * 1.36 : Math.PI * 2;
  const g = new THREE.Group();
  const mCorte = M.corte();
  const pintura = M.pintura();
  g.add(torno(PERFIL_CORPO, pintura, ini, fatia, mCorte, 96));
  g.add(torno(PERFIL_PE, M.pintura(), ini, fatia, mCorte, 72));
  g.add(torno(PERFIL_COLAR, M.pintura(), ini, fatia, mCorte, 64));
  // Válvula de latão e regulador vermelho (sempre inteiros)
  const latao = M.latao();
  const valvula = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.52, 0.55, 28), latao);
  valvula.position.y = 4.9;
  const porca = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.58, 0.18, 6), latao);
  porca.position.y = 5.1;
  const reg = new THREE.Mesh(new THREE.CylinderGeometry(0.88, 0.88, 0.62, 40), M.regulador());
  reg.position.y = 5.5;
  const tampa = new THREE.Mesh(new THREE.SphereGeometry(0.62, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), M.regulador());
  tampa.position.y = 5.8;
  const anel = new THREE.Mesh(new THREE.TorusGeometry(0.88, 0.05, 10, 40), M.aco());
  anel.rotation.x = Math.PI / 2;
  anel.position.y = 5.2;
  const bico = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.7, 16), latao);
  bico.rotation.z = Math.PI / 2;
  bico.position.set(1.15, 5.5, 0);
  g.add(valvula, porca, reg, tampa, anel, bico);
  // Mangueira alaranjada que sai do bico e segue pelo chão
  const caminho = new THREE.CatmullRomCurve3(
    [[1.45, 5.5, 0], [2.3, 5.4, 0.15], [2.9, 4.2, 0.6], [3.2, 2.2, 1.1], [3.5, 0.5, 1.5], [4.4, 0.16, 1.6], [7.5, 0.16, 1.2], [12, 0.16, 0.2]].map((q) => new THREE.Vector3(q[0], q[1], q[2])),
  );
  const mangueira = new THREE.Mesh(new THREE.TubeGeometry(caminho, 120, 0.15, 12, false), material("#f0a92a", { roughness: 0.5, metalness: 0 }));
  g.add(mangueira);
  return { g, ini, fatia };
};

const construir = (gl: THREE.WebGLRenderer) => {
  const pm = new THREE.PMREMGenerator(gl);
  const ambiente = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  const raiz = new THREE.Group();

  // ---------- Exterior: área de serviço ----------
  const ext = new THREE.Group();
  const txP = texPiso();
  txP.repeat.set(6, 3);
  const piso = new THREE.Mesh(new THREE.BoxGeometry(30, 0.4, 14), new THREE.MeshStandardMaterial({ map: txP, roughness: 0.35, metalness: 0.05 }));
  piso.position.set(0, -0.2, 0);
  const txA = texAzulejo();
  txA.repeat.set(6, 3);
  const parede = new THREE.Mesh(new THREE.BoxGeometry(30, 14, 0.4), new THREE.MeshStandardMaterial({ map: txA, roughness: 0.3, metalness: 0.05 }));
  parede.position.set(0, 7, -4.2);
  const rodape = new THREE.Mesh(new THREE.BoxGeometry(30, 0.5, 0.5), material("#d8d4cc", { roughness: 0.5, metalness: 0 }));
  rodape.position.set(0, 0.25, -3.85);
  const ext1 = construirBotijao(false);
  const decal = new THREE.Mesh(
    new THREE.CylinderGeometry(R + 0.012, R + 0.012, 1.35, 48, 1, true, -0.95, 1.9),
    new THREE.MeshBasicMaterial({ map: texDecal(), transparent: true, side: THREE.FrontSide, toneMapped: false }),
  );
  decal.position.y = 2.4;
  const mGelo = new THREE.MeshStandardMaterial({ color: "#eaf6ff", roughness: 0.55, metalness: 0, transparent: true, opacity: 0, alphaMap: texGelo(), emissive: new THREE.Color("#7fb6e6"), emissiveIntensity: 0.25, depthWrite: false });
  const gelo = new THREE.Mesh(new THREE.CylinderGeometry(R + 0.03, R + 0.03, LIQ - 0.9, 64, 1, true), mGelo);
  gelo.position.y = (LIQ + 0.9) / 2;
  gelo.renderOrder = 3;
  ext.add(piso, parede, rodape, ext1.g, decal, gelo);

  // ---------- Corte do botijão (x = PC) ----------
  const corte = new THREE.Group();
  corte.position.set(PC, 0, 0);
  const pisoC = new THREE.Mesh(new THREE.BoxGeometry(9, 0.4, 7), material("#22252c", { roughness: 0.3, metalness: 0.2 }));
  pisoC.position.y = -0.2;
  const bc = construirBotijao(true);
  const mLiq = new THREE.MeshPhysicalMaterial({ color: "#ffb347", roughness: 0.2, metalness: 0, transparent: true, opacity: 0.32, side: THREE.DoubleSide, emissive: new THREE.Color("#7a3a00"), emissiveIntensity: 0.6, depthWrite: false });
  const liquido = torno(PERFIL_LIQUIDO, mLiq, bc.ini + 0.002, bc.fatia - 0.004, mLiq, 72);
  liquido.renderOrder = 2;
  bc.g.add(liquido);
  corte.add(pisoC, bc.g);

  // ---------- Expansão: 1 litro vira 250 litros (x = XE) ----------
  const expG = new THREE.Group();
  expG.position.set(XE, 0, 0);
  const pisoE = new THREE.Mesh(new THREE.CylinderGeometry(9, 9, 0.3, 64), material("#1b2030", { roughness: 0.25, metalness: 0.3 }));
  pisoE.position.y = -0.15;
  const caixa = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1)), new THREE.LineBasicMaterial({ color: "#12d6ff", toneMapped: false }));
  const vidro = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshPhysicalMaterial({ color: "#7fd0ff", transparent: true, opacity: 0.07, roughness: 0.1, depthWrite: false, side: THREE.DoubleSide }));
  const cubo = new THREE.Group();
  cubo.add(caixa, vidro);
  expG.add(pisoE, cubo);

  // ---------- Válvula e regulador em corte (x = VV) ----------
  const valv = new THREE.Group();
  valv.position.set(VV, 0, 0);
  const VI = Math.PI * 0.5;
  const VF = Math.PI;
  const mc = M.corte();
  const pescoco = torno([[0.78, -2.6], [1.15, -2.6], [1.15, -0.1], [0.78, -0.1]], M.pintura(), VI, VF, mc, 64);
  const corpoV = torno([[0.28, -0.1], [1.05, -0.1], [1.05, 2.6], [0.28, 2.6], [0.28, 1.95], [0.62, 1.85], [0.62, 1.25], [0.28, 1.15]], M.latao(), VI, VF, mc, 64);
  const caixaBaixa = torno([[0.28, 2.6], [2.3, 2.6], [2.3, 4.9], [2.15, 4.9], [2.15, 2.8], [0.28, 2.8]], M.regulador(), VI, VF, mc, 80);
  const caixaAlta = torno([[0.0001, 6.5], [1.2, 6.45], [2.0, 6.2], [2.3, 5.8], [2.3, 4.2], [2.15, 4.2], [2.15, 5.75], [1.9, 6.08], [1.2, 6.3], [0.0001, 6.35]], M.regulador(), VI, VF, mc, 80);
  const bicoV = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 1.8, 28, 1, true, Math.PI / 2, Math.PI), M.latao());
  bicoV.rotation.z = Math.PI / 2;
  bicoV.position.set(3.0, 3.5, 0);
  // Obturador (cabeça de borracha e haste): sobe quando o registro abre
  const obturador = new THREE.Group();
  const cabeca = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.36, 0.34, 28), M.borracha());
  cabeca.position.y = 1.45;
  const haste = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 1.5, 16), M.aco());
  haste.position.y = 2.25;
  obturador.add(cabeca, haste);
  // Membrana (diafragma): domo de borracha que respira, com aro fixo
  const perfM: Perfil = [];
  cada(13, (k) => {
    const r = (2.15 * k) / 12;
    perfM.push([r, 0.7 * (1 - (r / 2.15) ** 2) + 0.06]);
  });
  for (let k = 12; k >= 0; k--) {
    const r = (2.15 * k) / 12;
    perfM.push([r, 0.7 * (1 - (r / 2.15) ** 2) - 0.06]);
  }
  const membrana = new THREE.Group();
  membrana.position.y = 4.2;
  membrana.add(torno(perfM, M.borracha(), VI, VF, mc, 64));
  const aro = torno([[1.95, -0.1], [2.3, -0.1], [2.3, 0.1], [1.95, 0.1]], M.aco(), VI, VF, mc, 64);
  aro.position.y = 4.2;
  // Mola em espiral entre a membrana e a tampa do regulador
  const mola = new THREE.Group();
  mola.position.y = 6.25;
  mola.add(new THREE.Mesh(new THREE.TubeGeometry(new Helice(0.85, 1.7, 6.5), 260, 0.09, 10, false), M.aco()));
  valv.add(pescoco, corpoV, caixaBaixa, caixaAlta, bicoV, obturador, membrana, aro, mola);
  raiz.add(ext, corte, expG, valv);

  // ---------- Chão do estúdio + cúpula ----------
  const chao = new THREE.Mesh(new THREE.PlaneGeometry(160, 90), new THREE.MeshStandardMaterial({ color: "#1c2338", metalness: 0.05, roughness: 0.88 }));
  chao.rotation.x = -Math.PI / 2;
  chao.position.y = -0.5;
  raiz.add(chao);
  const cupula = new THREE.Mesh(new THREE.SphereGeometry(90, 48, 24), new THREE.MeshBasicMaterial({ map: fundoEstudio("#24183a", "#10142a", "#05060a"), side: THREE.BackSide, fog: false, toneMapped: false }));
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
  const luzCorte = new THREE.PointLight("#ffe2b8", 9, 22, 1.4);
  luzCorte.position.set(PC + 3, 5, 7);
  const luzValv = new THREE.PointLight("#ffe2b8", 9, 22, 1.4);
  luzValv.position.set(VV + 3, 4, 7);
  const luzExp = new THREE.PointLight("#cfe6ff", 9, 26, 1.4);
  luzExp.position.set(XE + 3, 6, 8);
  raiz.add(contra, contra.target, roxa, luzCorte, luzValv, luzExp);

  // ---------- Partículas ----------
  const tex = texPonto();
  const liq = pontos(720, 0.1, tex, true);
  const gas = pontos(130, 0.14, tex, true);
  const bolhas = pontos(150, 0.1, tex, true);
  const saida = pontos(70, 0.16, tex, true);
  const exp = pontos(460, 0.1, tex, true);
  const fluxo = pontos(420, 0.15, tex, true);
  const odor = pontos(150, 0.42, tex, true);
  raiz.add(liq.obj, gas.obj, bolhas.obj, saida.obj, exp.obj, fluxo.obj, odor.obj);

  return { raiz, ext, corte, expG, valv, bc, mGelo, mLiq, cubo, obturador, membrana, mola, liq, gas, bolhas, saida, exp, fluxo, odor, ambiente };
};
type Mundo = ReturnType<typeof construir>;

const fr = (x: number) => x - Math.floor(x);
const rnd = (i: number, k: number) => fr(Math.sin(i * 127.1 + k * 311.7) * 43758.5453);
const apaga = (p: Pontos) => {
  cada(p.n, (i) => p.c.setXYZ(i, 0, 0, 0));
  p.c.needsUpdate = true;
};
// Propano (ciano) e butano (âmbar): as duas moléculas do gás de cozinha
const corMol = (i: number): [number, number, number] => (rnd(i, 5) < 0.42 ? [0.3, 0.8, 1.0] : [1.0, 0.6, 0.2]);

const atualizar = (m: Mundo, t: number) => {
  const sc = localDe(t);
  m.ext.visible = sc === "ext";
  m.corte.visible = sc === "corte";
  m.expG.visible = sc === "exp";
  m.valv.visible = sc === "valv";
  const ab = abre(t);
  const pr = pres(t);
  const eb = ebul(t);

  m.mGelo.opacity = 0.85 * gelada(t);

  // ---------- Corte: moléculas do líquido (densas) e do gás (espaçadas e rápidas) ----------
  const iniA = m.bc.ini + 0.13;
  const largA = m.bc.fatia - 0.26;
  cada(m.liq.n, (i) => {
    const a = iniA + largA * rnd(i, 1);
    const r = 0.1 + (R - 0.28) * Math.sqrt(rnd(i, 2));
    const y = 0.68 + (LIQ - 0.2 - 0.68) * rnd(i, 3);
    const f = 1.5 + 3 * rnd(i, 4);
    const j = 0.05 + 0.05 * eb;
    const x = PC + Math.sin(a) * r + j * Math.sin(t * f + i);
    const z = Math.cos(a) * r + j * Math.cos(t * f * 0.9 + i * 1.3);
    m.liq.p.setXYZ(i, x, y + j * Math.sin(t * f * 1.1 + i * 2.1), z);
    const c = corMol(i);
    const v = sc === "corte" ? 0.62 : 0;
    m.liq.c.setXYZ(i, c[0] * v, c[1] * v, c[2] * v);
  });
  m.liq.p.needsUpdate = m.liq.c.needsUpdate = true;
  cada(m.gas.n, (i) => {
    const y = LIQ + 0.15 + (4.38 - LIQ - 0.15) * (0.5 + 0.5 * Math.sin(t * (2.2 + 2 * rnd(i, 3)) + i * 3.1));
    const rmax = Math.max(0.35, 1.78 - Math.max(0, y - 3.72) * 1.2);
    const a = iniA + largA * (0.5 + 0.5 * Math.sin(t * (1.4 + 1.8 * rnd(i, 1)) + i * 1.7));
    const r = rmax * (0.15 + 0.85 * Math.abs(Math.sin(t * (1.1 + 1.6 * rnd(i, 2)) + i * 2.3)));
    m.gas.p.setXYZ(i, PC + Math.sin(a) * r, y, Math.cos(a) * r);
    const c = corMol(i);
    const ativa = i < m.gas.n * (0.45 + 0.55 * pr) ? 1 : 0;
    const v = sc === "corte" ? 0.55 * ativa : 0;
    m.gas.c.setXYZ(i, c[0] * v, c[1] * v, c[2] * v);
  });
  m.gas.p.needsUpdate = m.gas.c.needsUpdate = true;
  // Bolhas: o líquido ferve e repõe o gás que saiu
  cada(m.bolhas.n, (i) => {
    const vida = 0.9 + 0.7 * rnd(i, 6);
    const k = fr(t / vida + rnd(i, 7));
    const a = iniA + largA * rnd(i, 1);
    const r = 0.2 + (R - 0.5) * Math.sqrt(rnd(i, 2));
    const y = 0.7 + k * (LIQ - 0.75);
    m.bolhas.p.setXYZ(i, PC + Math.sin(a) * r + 0.05 * Math.sin(t * 6 + i), y, Math.cos(a) * r);
    const ativa = rnd(i, 8) < eb ? 1 : 0;
    const v = sc === "corte" ? ativa * (0.25 + 0.5 * Math.sin(Math.PI * k)) * 0.6 : 0;
    m.bolhas.c.setXYZ(i, v * 0.85, v * 0.95, v);
  });
  m.bolhas.p.needsUpdate = m.bolhas.c.needsUpdate = true;
  // Gás saindo pelo topo (registro aberto)
  cada(m.saida.n, (i) => {
    const k = fr(t / 1.4 + i * 0.0719);
    const esp = 0.12 * (1 - k) + 0.04;
    m.saida.p.setXYZ(i, PC + Math.sin(i * 12.9) * esp, 3.9 + k * 2.0, Math.cos(i * 7.3) * esp);
    const v = sc === "corte" ? ab * Math.sin(Math.PI * k) * 0.8 : 0;
    m.saida.c.setXYZ(i, v * 0.6, v * 0.9, v);
  });
  m.saida.p.needsUpdate = m.saida.c.needsUpdate = true;
  m.mLiq.emissiveIntensity = 0.55 + 0.25 * eb;

  // ---------- Expansão: o mesmo punhado de moléculas ocupa um cubo 6x maior ----------
  const e = cresce(t);
  const lado = 1 + 5.3 * e;
  m.cubo.scale.setScalar(lado);
  m.cubo.position.set(0, lado / 2, 0);
  cada(m.exp.n, (i) => {
    const jit = 0.012 + 0.16 * e;
    const f = 2 + 3 * rnd(i, 4);
    const x = XE + (rnd(i, 1) - 0.5) * (lado - 0.08) + jit * Math.sin(t * f + i) * Math.min(1, lado);
    const y = lado / 2 + (rnd(i, 2) - 0.5) * (lado - 0.08) + jit * Math.sin(t * f * 1.1 + i * 2.1) * Math.min(1, lado);
    const z = (rnd(i, 3) - 0.5) * (lado - 0.08) + jit * Math.cos(t * f * 0.9 + i * 1.3) * Math.min(1, lado);
    m.exp.p.setXYZ(i, x, y, z);
    const c = corMol(i);
    const v = sc === "exp" ? 0.75 - 0.3 * e : 0;
    m.exp.c.setXYZ(i, c[0] * v, c[1] * v, c[2] * v);
  });
  m.exp.p.needsUpdate = m.exp.c.needsUpdate = true;

  // ---------- Válvula e regulador: gás de alta pressão (laranja) -> baixa pressão (ciano) ----------
  const flex = 0.45 + 0.07 * Math.sin(t * 5.3) * ab + 0.1 * ab;
  m.membrana.scale.y = flex;
  const topoMem = 4.2 + 0.7 * flex + 0.06;
  m.mola.scale.y = (6.25 - topoMem) / 1.7;
  m.obturador.position.y = 0.4 * ab;
  cada(m.fluxo.n, (i) => {
    const s = fr(t * 0.5 + i * 0.0238);
    let x: number;
    let y: number;
    let z: number;
    const jx = Math.sin(i * 12.9);
    if (s < 0.62) {
      y = -2.0 + (s / 0.62) * 4.6;
      x = 0.18 * jx;
      z = -0.3 * rnd(i, 3);
    } else {
      const u = (s - 0.62) / 0.38;
      const esp = liso(u, 0, 0.5);
      const rho = (0.2 + 1.8 * esp) * Math.sqrt(rnd(i, 2));
      const ang = Math.PI * (0.05 + 0.9 * rnd(i, 3));
      const sai = liso(u, 0.55, 1);
      x = (rho * Math.cos(ang)) * (1 - sai) + (2.4 + 2.2 * sai) * sai;
      y = 2.6 + 1.0 * liso(u, 0, 0.55) - 0.1 * sai;
      z = -rho * Math.sin(ang) * (1 - sai) - 0.2 * rnd(i, 4) * sai;
    }
    m.fluxo.p.setXYZ(i, VV + x, y, z);
    const baixa = liso(s, 0.6, 0.72);
    const v = sc === "valv" ? (0.18 + 0.82 * ab) * Math.pow(Math.sin(Math.PI * s), 0.5) * 0.7 : 0;
    m.fluxo.c.setXYZ(i, v * (1 - 0.7 * baixa), v * (0.55 + 0.3 * baixa), v * (0.2 + 0.8 * baixa));
  });
  m.fluxo.p.needsUpdate = m.fluxo.c.needsUpdate = true;

  // ---------- Cheiro colocado de propósito (exterior) ----------
  const od = cheirinho(t);
  cada(m.odor.n, (i) => {
    const k = fr(t / 2.2 + i * 0.0716);
    m.odor.p.setXYZ(i, 1.15 + 0.9 * k * Math.sin(i * 12.9) + 0.3 * k * Math.sin(t * 1.7 + i), 5.7 + k * 3.0, 0.2 + 0.7 * k * Math.cos(i * 7.3));
    const v = sc === "ext" ? od * Math.sin(Math.PI * k) * 0.3 : 0;
    m.odor.c.setXYZ(i, v * 0.8, v * 0.95, v * 0.25);
  });
  m.odor.p.needsUpdate = m.odor.c.needsUpdate = true;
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
  focar(composer, c.p.distanceTo(c.l));
  useFrame(() => composer.render(), 1);
  return <primitive object={m.raiz} />;
};

// Etiquetas: cada uma termina quando a próxima começa (uma informação por vez)
const ETQ: [number, number, string, () => [number, number, number]][] = [
  [T.embaixo, 2.4, "líquido", () => [PC + 0.9, 1.9, 0.6]],
  [T.cima, 2.4, "gás", () => [PC + 0.7, 4.0, 0.5]],
  [T.propano, 2.6, "propano + butano", () => [PC - 0.9, 2.3, 0.6]],
  [T.litro, 1.4, "1 litro", () => [XE, 1.05, 0]],
  [T.sai, 2.6, "válvula", () => [VV + 0.62, 1.55, -0.05]],
  [T.ferve, 2.6, "líquido ferve", () => [PC + 0.5, 2.0, 0.6]],
  [T.gelo, 2.6, "gelo", () => [0.9, 2.2, 1.8]],
  [T.mola, 2.0, "mola", () => [VV + 0.85, 5.3, 0.4]],
  [T.membrana, 2.4, "membrana", () => [VV + 1.7, 4.3, 0]],
  [T.cheiro, 2.6, "cheiro", () => [1.1, 6.2, 0.4]],
  [T.liqEmb, 2.6, "líquido + gás", () => [PC + 0.9, 3.4, 0.6]],
];
const ETIQUETAS: Et[] = ETQ.map(([de, dur, txt, f], i) => [de + 0.1, Math.min(de + dur, (ETQ[i + 1]?.[0] ?? 1e9) - 0.05), txt, f]);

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
      <Capa t={t} ate={5.0} a="COMO CABEM 13 kg" b="DE GÁS?" />
      <Numero t={t} de={L(1) + 0.6} ate={L(2) - 0.15} valor="24 L" unidade="de líquido" />
      <Numero t={t} de={T.duzentos - 0.1} ate={L(7) + 2.4} valor="250 L" unidade="de gás" />
      <Etiqueta t={t} lista={ETIQUETAS} cam={c} />
      <Assinatura t={t} de={L(15) + 1.6} a="O BOTIJÃO DE GÁS" />
      <LegendaCurta t={t} blocos={blocos} />
      <Escuro t={t} cortes={cortesDe(CENAS)} fim={DURACAO + 1} />
      <Audios volume={0.2} />
    </AbsoluteFill>
  );
};
export const RemotionRoot: React.FC = () => <Composition id="Video" component={Video} durationInFrames={Math.round(DURACAO * 30)} fps={30} width={1080} height={1920} />;
