import { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, Composition, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { fazerCamera, cortesDe, type Cena } from "../../../base/camera";
import { janela, liso, pchip } from "../../../base/mat";
import { luzes, material } from "../../../base/tres";
import { Audios, AZUL, Escuro, FUNDO, Fim, Frases, Gancho, INTER, Legenda, Rotulo, VERMELHO, fazerBlocos, type Fr, type Palavra, type Rot } from "../../../base/ui";
import transcript from "../public/transcript.json";

const DURACAO = 114;
const Y2 = 400;
const Y3 = 800;
const CENAS: Cena[] = [
  { cena: 1, ks: [[0, 8, 3, 34, 0, 0.5, 0, 30], [7.3, 3, 1, 24, 0, 0, 0, 30], [9.4, 0, 0, 12, 0, 0, 0, 30]] },
  { cena: 2, ks: [[9.4, 6, Y2 + 12, 54, 0, Y2 + 2, 0, 28], [18.6, 2, Y2 + 8, 50, 0, Y2 + 2, 0, 28], [22.4, 0, Y2 + 2.5, 50, 0, Y2 + 2.5, 0, 28], [26.3, -2, Y2 + 3, 40, -2.4, Y2 + 3, 0, 28], [32, -2, Y2 + 2.6, 30, -2.4, Y2 + 2.6, 0, 28], [39.8, 0, Y2 + 2.5, 50, 0, Y2 + 2.5, 0, 28], [48.7, 1, Y2 + 2, 46, 0, Y2 + 2, 0, 28], [56, 0, Y2 + 2.5, 48, 0, Y2 + 2.5, 0, 28], [62.8, 0, Y2 + 2.2, 34, 0, Y2 + 2.2, 0, 28], [68.5, 5, Y2 + 4, 44, 0, Y2 + 2, 0, 28], [80, 0, Y2 + 2.5, 48, 0, Y2 + 2.5, 0, 28], [84.6, -1, Y2 + 2.5, 46, 0, Y2 + 2.5, 0, 28]] },
  { cena: 3, ks: [[84.6, 10, Y3 + 8, 26, 0, Y3 - 1, 0, 30], [92.1, -6, Y3 + 6, 24, 0, Y3 - 1, 0, 30]] },
  { cena: 2, ks: [[92.1, 0, Y2 + 2.5, 48, 0, Y2 + 2.5, 0, 28], [96.9, 2, Y2 + 2.5, 50, 0, Y2 + 2.5, 0, 28]] },
  { cena: 1, ks: [[96.9, -8, 3, 32, 0, 0.5, 0, 30], [114.5, 8, 2, 30, 0, 0.5, 0, 30]] },
];
const estado = fazerCamera(CENAS);

// Geometria: pinos em x = XS; divisa (linha de corte) em y = LINHA; fundo do canal da chave em y = 0.
const XS = [-4.8, -2.4, 0, 2.4, 4.8];
const LINHA = 2.2;
const ALT_CERTA = [1.4, 0.7, 1.8, 0.9, 1.3];
const ALT_ERRADA = [1.4, 1.5, 1.8, 0.4, 1.3];
const COMP_BAIXO = ALT_CERTA.map((a) => LINHA - a); // pino de baixo: exatamente até a linha com a chave certa
const COMP_CIMA = 2.1;
const TOPO = 6.4;
const REPOUSO = 0.45; // sem chave, o pino de baixo desce até aqui

// Perfil da chave: altura do dente em uma coordenada s ao longo da chave
const perfil = (alts: number[]) => {
  const xs: number[] = [-7];
  const ys: number[] = [0.3];
  alts.forEach((a, i) => {
    xs.push(XS[i] - 0.85, XS[i] - 0.28, XS[i] + 0.28);
    ys.push(i === 0 ? 0.3 : 2.1, a, a);
  });
  xs.push(5.9, 6.4);
  ys.push(0.7, 0.05);
  return { xs, ys, f: (s: number) => (s < xs[0] || s > 6.4 ? -9 : interp(s, xs, ys)) };
};
const interp = (x: number, xs: number[], ys: number[]) => {
  let i = 0;
  while (i < xs.length - 2 && x > xs[i + 1]) i++;
  const k = (x - xs[i]) / (xs[i + 1] - xs[i]);
  return ys[i] + (ys[i + 1] - ys[i]) * Math.max(0, Math.min(1, k));
};
const P_CERTA = perfil(ALT_CERTA);
const P_ERRADA = perfil(ALT_ERRADA);
// Posição da chave: 0 = totalmente inserida; negativa = recuada para a esquerda
const usaErrada = (t: number) => t >= 70.1 && t < 79.9;
const entradaChave = (t: number) => {
  if (t < 39.8) return -26;
  if (t < 51.9) return pchip([39.8, 41.5, 51.9], [-26, -19, -19])(t);
  if (t < 56) return pchip([51.9, 56], [-19, 0])(t);
  if (t < 69.6) return 0;
  if (t < 70.1) return -26 * liso(t, 69.6, 70.1);
  if (t < 71.8) return pchip([70.1, 71.8], [-26, 0])(t);
  if (t < 79.5) return 0;
  if (t < 80) return -26 * liso(t, 79.5, 80);
  if (t < 92.2) return t < 80.2 ? -26 : t < 82 ? pchip([80.2, 82], [-26, 0])(t) : 0;
  return -26 * liso(t, 92.2, 94);
};
const giro = (t: number) => {
  const a = 1.05 * janela(t, 65.3, 67.2, 68.8, 69.5);
  const c = 1.05 * janela(t, 84.6, 86.4, 91.6, 92.1);
  const tenta = 0.05 * janela(t, 75.1, 75.5, 78.6, 79.2) * Math.abs(Math.sin(t * 14));
  return a + c + tenta;
};
const estadoPinos = (t: number) => {
  const e = entradaChave(t);
  const p = usaErrada(t) ? P_ERRADA : P_CERTA;
  return XS.map((x, i) => {
    const y = Math.max(REPOUSO, p.f(x - e));
    return { x, base: y, emenda: y + COMP_BAIXO[i], cima: y + COMP_BAIXO[i] + COMP_CIMA, ok: Math.abs(y + COMP_BAIXO[i] - LINHA) < 0.03 };
  });
};

const construir = (gl: THREE.WebGLRenderer) => {
  gl.localClippingEnabled = true;
  const pm = new THREE.PMREMGenerator(gl);
  const ambiente = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  const raiz = new THREE.Group();
  // ---------- Porta ----------
  const porta = new THREE.Group();
  raiz.add(porta);
  const fundoPorta = new THREE.Mesh(new THREE.BoxGeometry(32, 54, 1), material("#8a4b2a", { roughness: 0.65, metalness: 0 }));
  fundoPorta.position.z = -1;
  const painel1 = new THREE.Mesh(new THREE.BoxGeometry(24, 15, 0.3), material("#7a3f22", { roughness: 0.65, metalness: 0 }));
  painel1.position.set(0, 15, -0.4);
  const painel2 = painel1.clone();
  painel2.position.y = -15;
  const espelho = new THREE.Mesh(new THREE.BoxGeometry(5, 11, 0.4), material("#d8b26a", { metalness: 0.85, roughness: 0.28 }));
  espelho.position.z = -0.2;
  const miolo = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.25, 0.5, 40), material("#f0c95f", { metalness: 0.9, roughness: 0.22 }));
  miolo.rotation.x = Math.PI / 2;
  const fenda = new THREE.Mesh(new THREE.BoxGeometry(0.34, 1.5, 0.1), new THREE.MeshBasicMaterial({ color: "#100c08" }));
  fenda.position.z = 0.28;
  porta.add(fundoPorta, painel1, painel2, espelho, miolo, fenda);
  luzes(porta, 1.8, 2, "#fff4e0", "#4a3020");

  // ---------- Corte longitudinal ----------
  const corte = new THREE.Group();
  corte.position.y = Y2;
  raiz.add(corte);
  const carcaca = new THREE.Mesh(new THREE.BoxGeometry(14, 11, 2.2), material("#9aa3ad", { metalness: 0.7, roughness: 0.42 }));
  carcaca.position.set(0, 2.2, -1.5);
  const giroG = new THREE.Group();
  giroG.position.set(0, LINHA / 2, 0);
  const cilindro = new THREE.Group();
  cilindro.position.y = -LINHA / 2;
  // Cilindro: bloco dourado com canal claro embaixo
  const miolo3 = new THREE.Mesh(new THREE.BoxGeometry(14, LINHA + 0.9, 1.6), material("#e0b24c", { metalness: 0.72, roughness: 0.32 }));
  miolo3.position.set(0, (LINHA - 0.9) / 2, -0.4);
  const canal = new THREE.Mesh(new THREE.BoxGeometry(14, 1.8, 1.7), material("#2a2118", { metalness: 0.1, roughness: 0.9 }));
  canal.position.set(0, 0.6, -0.3);
  cilindro.add(miolo3, canal);
  giroG.add(cilindro);
  corte.add(carcaca, giroG);
  const linhaCorte = new THREE.Mesh(new THREE.BoxGeometry(14.4, 0.07, 0.2), new THREE.MeshBasicMaterial({ color: "#ff3a2a", transparent: true, opacity: 0, toneMapped: false }));
  linhaCorte.position.set(0, LINHA, 0.9);
  corte.add(linhaCorte);
  // Colunas de pinos
  const matBaixo = material("#d05a2c", { metalness: 0.5, roughness: 0.3 });
  const matCima = material("#6d8fc2", { metalness: 0.5, roughness: 0.3 });
  const matMola = material("#e8ecf0", { metalness: 0.85, roughness: 0.2 });
  const colunas = XS.map((x, i) => {
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.52, COMP_BAIXO[i], 28), matBaixo.clone());
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.52, COMP_CIMA, 28), matCima);
    const pontaB = new THREE.Mesh(new THREE.ConeGeometry(0.52, 0.34, 28), b.material);
    pontaB.rotation.x = Math.PI;
    b.position.x = c.position.x = pontaB.position.x = x;
    const pts: THREE.Vector3[] = [];
    for (let k = 0; k <= 80; k++) pts.push(new THREE.Vector3(x + 0.34 * Math.cos(k * 0.65), k / 80, 0.34 * Math.sin(k * 0.65)));
    const mola = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 200, 0.06, 8), matMola);
    cilindro.add(b, pontaB);
    corte.add(c, mola);
    const furo = new THREE.Mesh(new THREE.BoxGeometry(1.25, 5.2, 0.05), material("#34383e", { roughness: 0.9, metalness: 0 }));
    furo.position.set(x, 4.6, -0.3);
    corte.add(furo);
    return { b, c, pontaB, mola, matB: b.material as THREE.MeshStandardMaterial };
  });
  // Chave
  const chave = new THREE.Group();
  const matChave = material("#e8ebef", { metalness: 0.9, roughness: 0.24 });
  const fazerChave = (p: ReturnType<typeof perfil>) => {
    const s = new THREE.Shape();
    s.moveTo(-14, -0.05);
    s.lineTo(6.4, -0.05);
    for (let i = p.xs.length - 1; i >= 0; i--) s.lineTo(p.xs[i], p.ys[i]);
    s.lineTo(-14, 1.5);
    s.closePath();
    return new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.7, bevelEnabled: false }), matChave);
  };
  const certa = fazerChave(P_CERTA);
  const errada = fazerChave(P_ERRADA);
  [certa, errada].forEach((k) => {
    k.position.z = 0.1;
    chave.add(k);
  });
  const cabo = new THREE.Mesh(new THREE.BoxGeometry(5, 6.6, 0.7), matChave);
  cabo.position.set(-16, 0.8, 0.45);
  chave.add(cabo);
  cilindro.add(chave);
  luzes(corte, 1.9, 2.1);

  // ---------- Came e lingueta ----------
  const cam = new THREE.Group();
  cam.position.y = Y3;
  raiz.add(cam);
  const caixa = new THREE.Mesh(new THREE.BoxGeometry(22, 12, 1), material("#6e7782", { metalness: 0.6 }));
  caixa.position.z = -1.2;
  const cilC = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.3, 1, 44), material("#e0b24c", { metalness: 0.75, roughness: 0.3 }));
  cilC.rotation.x = Math.PI / 2;
  cilC.position.set(-5, 1, 0);
  const came = new THREE.Group();
  came.position.set(-5, 1, 0.8);
  const ca = new THREE.Mesh(new THREE.BoxGeometry(1.2, 4.6, 0.5), material("#ff9a3c", { metalness: 0.5 }));
  ca.position.y = -2.1;
  came.add(ca);
  const lingueta = new THREE.Mesh(new THREE.BoxGeometry(11, 2.6, 0.8), material("#d6dbe1", { metalness: 0.85, roughness: 0.25 }));
  const batente = new THREE.Mesh(new THREE.BoxGeometry(2.4, 5, 0.9), material("#3a3f46", { metalness: 0.4 }));
  batente.position.set(10.4, -2.5, 0);
  cam.add(caixa, cilC, came, lingueta, batente);
  luzes(cam, 1.9, 2.1);

  const fundo = new THREE.Color("#1a1f27");
  return { raiz, porta, corte, cam, giroG, linhaCorte, colunas, chave, certa, errada, came, lingueta, ambiente, fundo };
};

const Cena3D: React.FC<{ t: number }> = ({ t }) => {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const m = useMemo(() => construir(gl), [gl]);
  const c = estado(t);
  camera.position.copy(c.p);
  camera.up.copy(c.up);
  camera.fov = c.fov;
  camera.near = 0.1;
  camera.far = 900;
  camera.lookAt(c.l);
  camera.updateProjectionMatrix();
  scene.environment = m.ambiente;
  scene.environmentIntensity = 0.75;
  scene.background = m.fundo;
  m.porta.visible = c.cena === 1;
  m.corte.visible = c.cena === 2;
  m.cam.visible = c.cena === 3;
  if (c.cena === 2) {
    const g = giro(t);
    m.giroG.rotation.x = g;
    const e = entradaChave(t);
    m.chave.position.x = e;
    m.certa.visible = !usaErrada(t);
    m.errada.visible = usaErrada(t);
    const pinos = estadoPinos(t);
    pinos.forEach((p, i) => {
      const col = m.colunas[i];
      col.b.position.y = p.base + COMP_BAIXO[i] / 2;
      col.pontaB.position.y = p.base - 0.15;
      col.c.position.y = p.emenda + COMP_CIMA / 2;
      const alturaMola = Math.max(0.2, TOPO + 1.2 - p.cima);
      col.mola.scale.y = alturaMola;
      col.mola.position.y = p.cima;
      const enfat = t > 26.3 && t < 32 ? 0.3 : 0;
      col.matB.emissive.set(!p.ok && usaErrada(t) ? "#ff1a10" : "#000000");
      col.matB.emissiveIntensity = !p.ok && usaErrada(t) ? 0.9 : enfat;
    });
    const mostra = Math.max(janela(t, 32, 32.4, 36.2, 36.5), janela(t, 59.1, 59.5, 68.2, 68.5), janela(t, 70.1, 70.5, 79.7, 80));
    (m.linhaCorte.material as THREE.MeshBasicMaterial).opacity = mostra;
  } else if (c.cena === 3) {
    const a = 1.25 * janela(t, 85, 87.2, 90.6, 92);
    m.came.rotation.z = -a * 1.2;
    m.lingueta.position.set(4.8 - 3.8 * liso(a, 0, 1.25), -2.5, 0.2);
  }
  return <primitive object={m.raiz} />;
};

const palavras = transcript as Palavra[];
const blocos = fazerBlocos(palavras);
const ROTS: Rot[] = [
  [12.5, 18.4, "cilindro dentro da carcaça"],
  [26.4, 31.8, "pinos e molas"],
  [32.1, 36.3, "a divisa está bloqueada", VERMELHO],
  [41.6, 45.3, "o recorte da chave"],
  [62.9, 64.8, "linha de corte", VERMELHO],
  [84.7, 89, "o came"],
  [89.3, 92, "a lingueta"],
];
const FRASES: Fr[] = [
  [18.7, 21.1, "O CILINDRO", "ESTÁ TRAVADO", VERMELHO, 84],
  [36.6, 39.6, "BASTA", "UM PINO", VERMELHO, 100],
  [65.1, 68.3, "AGORA", "GIRA", AZUL, 118],
  [70.3, 71.8, "CHAVE", "ERRADA", VERMELHO, 100],
  [71.9, 75, "UM PINO", "FORA DA LINHA", VERMELHO, 84],
  [75.2, 79.5, "NÃO", "GIRA", VERMELHO, 118],
  [80.1, 84.4, "MILHARES DE", "COMBINAÇÕES", AZUL, 86],
  [92.2, 96.7, "SEM A CHAVE,", "TRAVOU DE NOVO", VERMELHO, 78],
  [96.9, 101.6, "LINUS YALE,", "ANOS 1860", AZUL, 84],
  [101.9, 107.5, "NO EGITO ANTIGO,", "JÁ EM MADEIRA", AZUL, 74],
];
const Fracao: React.FC<{ t: number }> = ({ t }) => {
  const op = janela(t, 48.9, 49.2, 51.6, 51.9);
  if (op <= 0) return null;
  return <div style={{ position: "absolute", top: 190, left: 70, right: 70, background: FUNDO, borderRadius: 18, padding: "16px 22px", opacity: op, fontFamily: INTER, fontWeight: 700, color: "#fff", fontSize: 34, textAlign: "center" }}>cada pino tem o tamanho do seu dente</div>;
};
const Video: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  return (
    <AbsoluteFill style={{ background: "#1a1f27" }}>
      <ThreeCanvas width={width} height={height} linear={false} style={{ position: "absolute" }}>
        <Cena3D t={t} />
      </ThreeCanvas>
      <Gancho t={t} ate={7.1} a="5 PINOS" b="GUARDAM" c="A SUA CASA" tamB={150} tam={104} />
      <Frases t={t} lista={FRASES} />
      <Rotulo t={t} lista={ROTS} />
      <Fracao t={t} />
      <Fim t={t} de={107.8} a="A FECHADURA" />
      <Legenda t={t} blocos={blocos} />
      <Escuro t={t} cortes={cortesDe(CENAS)} fim={DURACAO} />
      <Audios volume={0.12} />
    </AbsoluteFill>
  );
};
export const RemotionRoot: React.FC = () => <Composition id="Video" component={Video} durationInFrames={Math.round(DURACAO * 30)} fps={30} width={1080} height={1920} />;
