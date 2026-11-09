import { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, Composition, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { fazerCamera, cortesDe, type Cena } from "../../../base/camera";
import { janela, liso } from "../../../base/mat";
import { cada, curva, luzes, material, pontos, texPonto } from "../../../base/tres";
import { AMARELO, Audios, AZUL, Escuro, Fim, Frases, Gancho, Legenda, Rotulo, fazerBlocos, type Fr, type Palavra, type Rot } from "../../../base/ui";
import transcript from "../public/transcript.json";

// Escada de três eclusas em corte (desenho próprio, 1 unidade ≈ 3 m na horizontal). Tudo deriva de t.
const DURACAO = 68;
const CENAS: Cena[] = [
  { cena: 1, ks: [[0, -150, 110, 190, 50, 0, -10, 40], [13, -110, 80, 150, 40, 4, 0, 40]] },
  { cena: 1, ks: [[13, -70, 45, 130, 40, 5, 0, 40], [17.2, -20, 30, 95, 18, 0, 0, 40], [22.9, -45, 24, 85, -8, 0, 0, 40], [26.1, -10, 6, 82, 30, -10, 0, 40], [31, 0, 4, 80, 32, -10, 0, 40], [35.8, -20, 28, 90, 18, 4, 0, 40], [39.8, 0, 34, 90, 38, 8, 0, 40], [44.1, 10, 38, 100, 45, 10, 0, 40], [48.8, -40, 52, 130, 72, 12, 0, 40], [52.9, -80, 42, 120, 30, 5, 0, 40], [58.2, -84, 44, 124, 30, 5, 0, 40]] },
  { cena: 1, ks: [[58.2, -150, 110, 190, 80, 10, -10, 40], [68, -170, 120, 210, 90, 10, -10, 40]] },
];
const estado = fazerCamera(CENAS);
const NIV = [0, 8.7, 17.3, 26];
const XC = [0, 40, 80];
const FUNDO = -14;
// Nível da água em cada câmara
const nivel = (i: number, t: number) => {
  if (i === 0) return t < 48.5 ? NIV[0] + (NIV[1] - NIV[0]) * liso(t, 28, 38) : NIV[1] - NIV[1] * liso(t, 53, 57);
  if (i === 1) return NIV[1] + (NIV[2] - NIV[1]) * liso(t, 49, 50.4);
  return NIV[2] + (NIV[3] - NIV[2]) * liso(t, 51.8, 52.6);
};
const xNavio = (t: number) => {
  if (t < 22.9) return -40;
  if (t < 44.1) return -40 + 58 * liso(t, 22.9, 26);
  if (t < 50.7) return 18 + 40 * liso(t, 44.1, 48.5);
  if (t < 52.7) return 58 + 40 * liso(t, 50.7, 51.6);
  return 98 + 60 * liso(t, 52.7, 55.5) + Math.max(0, t - 58) * 4;
};
const yAgua = (x: number, t: number) => (x < -2 ? 0 : x < 38 ? nivel(0, t) : x < 78 ? nivel(1, t) : x < 118 ? nivel(2, t) : NIV[3]);
const aberta = (g: number, t: number) => [t < 25.2, t > 40.5 && t < 47.5, t > 50.4 && t < 51.7, t > 52.6][g];

const construir = (gl: THREE.WebGLRenderer) => {
  const pm = new THREE.PMREMGenerator(gl);
  const ambiente = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  const raiz = new THREE.Group();
  const tex = texPonto();
  const conc = material("#bdb6aa", { roughness: 0.85, metalness: 0 });
  const verde = material("#5f9a4a", { roughness: 0.95, metalness: 0 });
  const aguaMat = (c: string) => new THREE.MeshStandardMaterial({ color: c, transparent: true, opacity: 0.78, roughness: 0.15, metalness: 0.1 });
  // Terreno em degraus atrás das câmaras e morros em volta do lago
  [[-200, -4, 0], [-2, 38, NIV[1] + 4], [38, 78, NIV[2] + 4], [78, 118, NIV[3] + 4], [118, 320, NIV[3] + 6]].forEach(([a, b, h]) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(b - a, h - FUNDO + 6, 60), a < -100 ? material("#d8c48e", { roughness: 1, metalness: 0 }) : verde);
    m.position.set((a + b) / 2, (h + FUNDO - 6) / 2, -42);
    raiz.add(m);
  });
  cada(14, (i) => { const m = new THREE.Mesh(new THREE.ConeGeometry(18 + (i % 4) * 6, 30 + (i % 3) * 12, 6), verde); m.position.set(140 + i * 13, NIV[3] + 10, -60 - (i % 3) * 20); raiz.add(m); });
  // Câmaras (piso e soleiras) e comportas
  XC.forEach((x) => { const p = new THREE.Mesh(new THREE.BoxGeometry(36, 2, 24), conc); p.position.set(x + 18, FUNDO - 1, -6); raiz.add(p); });
  const comportas = [-2, 38, 78, 118].map((x, g) => {
    const alto = NIV[Math.min(3, g + 1)] + 2;
    const m = new THREE.Mesh(new THREE.BoxGeometry(2.4, alto - FUNDO, 24), material("#5a6270", { metalness: 0.6, roughness: 0.4 }));
    m.position.set(x, (alto + FUNDO) / 2, -6);
    raiz.add(m);
    const muro = new THREE.Mesh(new THREE.BoxGeometry(4, 4, 30), conc);
    muro.position.set(x, FUNDO - 2, -6);
    raiz.add(muro);
    return { m, alto };
  });
  const aguas = XC.map(() => { const m = new THREE.Mesh(new THREE.BoxGeometry(35.6, 1, 23.6), aguaMat("#3f8fd6")); m.position.x = 0; raiz.add(m); return m; });
  aguas.forEach((m, i) => (m.position.x = XC[i] + 18));
  const mar = new THREE.Mesh(new THREE.BoxGeometry(200, 1, 60), aguaMat("#2a6fb8"));
  mar.position.set(-104, -0.5 + FUNDO / 2, -6);
  mar.scale.y = -FUNDO;
  const lago = new THREE.Mesh(new THREE.BoxGeometry(200, 1, 60), aguaMat("#3f8fd6"));
  lago.position.set(220, (NIV[3] + FUNDO) / 2, -6);
  lago.scale.y = NIV[3] - FUNDO;
  const chao = new THREE.Mesh(new THREE.BoxGeometry(3000, 1, 3000), material("#c9b98a", { roughness: 1, metalness: 0 }));
  chao.position.y = FUNDO - 3;
  raiz.add(mar, lago, chao);
  // Túnel no fundo, da câmara de cima para a de baixo
  const tunel = curva([[58, FUNDO + 2, 9], [52, FUNDO - 3, 9], [36, FUNDO - 3, 9], [22, FUNDO - 3, 9], [18, FUNDO + 2, 9]]);
  raiz.add(new THREE.Mesh(new THREE.TubeGeometry(tunel, 60, 1.3, 12), new THREE.MeshStandardMaterial({ color: "#4a5260", transparent: true, opacity: 0.6 })));
  const fluxo = pontos(260, 1.6, tex, true);
  // Navio e locomotiva
  const navio = new THREE.Group();
  const casco = new THREE.Mesh(new THREE.BoxGeometry(28, 4, 9), material("#c8402a", { roughness: 0.6 }));
  casco.position.y = 1;
  const conves = new THREE.Mesh(new THREE.BoxGeometry(28, 1.2, 9), material("#2a3038"));
  conves.position.y = 3.6;
  const ponte = new THREE.Mesh(new THREE.BoxGeometry(5, 6, 8), material("#f2f2f2"));
  ponte.position.set(-10, 7, 0);
  cada(6, (i) => { const c = new THREE.Mesh(new THREE.BoxGeometry(3, 3, 7), material(["#2f7de6", "#ffc928", "#3fbf6a"][i % 3])); c.position.set(-4 + i * 3.4, 5.7, 0); navio.add(c); });
  navio.add(casco, conves, ponte);
  navio.position.z = -6;
  const loco = new THREE.Mesh(new THREE.BoxGeometry(5, 3, 3.5), material("#e8e8e8", { metalness: 0.4 }));
  const chuva = pontos(900, 0.8, tex, false);
  raiz.add(fluxo.obj, navio, loco, chuva.obj);
  const l = luzes(raiz, 1.6, 2.6);
  l.b.position.set(-60, 120, 160);
  return { raiz, comportas, aguas, fluxo, tunel, navio, loco, chuva, ambiente };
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
  camera.near = 0.5;
  camera.far = 3000;
  camera.lookAt(c.l);
  camera.updateProjectionMatrix();
  scene.environment = m.ambiente;
  scene.environmentIntensity = 0.8;
  scene.background = new THREE.Color("#9cc8f0").lerp(new THREE.Color("#7d8a99"), 0.6 * janela(t, 58.2, 59, 61, 62));
  m.aguas.forEach((a, i) => {
    const h = nivel(i, t) - FUNDO;
    a.scale.y = h;
    a.position.y = FUNDO + h / 2;
  });
  m.comportas.forEach(({ m: g }, i) => (g.scale.y = aberta(i, t) ? 0.04 : 1));
  const x = xNavio(t);
  m.navio.position.x = x;
  m.navio.position.y = yAgua(x, t) - 2.6;
  m.loco.visible = t > 44 && t < 52.8;
  m.loco.position.set(x + 16, yAgua(x, t) + 4, 8);
  // Água descendo pelo túnel (a de cima enche a de baixo)
  const enche = Math.max(janela(t, 27.5, 28.2, 37.6, 38.2), janela(t, 48.9, 49.1, 50.3, 50.5));
  cada(m.fluxo.n, (i) => {
    const k = (t * 0.5 + i / m.fluxo.n) % 1;
    const p = m.tunel.getPoint(k);
    m.fluxo.p.setXYZ(i, p.x, p.y, p.z + 1.5);
    m.fluxo.c.setXYZ(i, 0.35 * enche, 0.75 * enche, enche);
  });
  m.fluxo.p.needsUpdate = m.fluxo.c.needsUpdate = true;
  const ch = janela(t, 58.2, 58.8, 61, 61.6);
  m.chuva.obj.visible = ch > 0;
  cada(m.chuva.n, (i) => {
    m.chuva.p.setXYZ(i, 130 + ((i * 37) % 180), 90 - ((t * 60 + i * 7.3) % 70), -50 + ((i * 53) % 70));
    m.chuva.c.setXYZ(i, 0.8 * ch, 0.85 * ch, 0.95 * ch);
  });
  m.chuva.p.needsUpdate = m.chuva.c.needsUpdate = true;
  return <primitive object={m.raiz} />;
};

const palavras = transcript as Palavra[];
const blocos = fazerBlocos(palavras);
const ROTS: Rot[] = [
  [8.4, 12.8, "o lago fica a 26 m de altura"],
  [17.3, 22.7, "cada câmara: 300+ m"],
  [23, 26, "comporta de trás fecha"],
  [26.2, 35.6, "túnel no fundo", AZUL],
  [39.9, 44, "comporta da frente abre"],
  [44.2, 48.6, "locomotiva guia o navio"],
];
const FRASES: Fr[] = [
  [31.1, 35.6, "SEM BOMBA:", "SÓ GRAVIDADE", AMARELO, 96],
  [35.9, 39.6, "+8,7 METROS", undefined, AZUL, 120],
  [48.9, 52.7, "3 DEGRAUS PARA SUBIR", "3 PARA DESCER", AMARELO, 74],
  [53, 58, "200 MILHÕES DE LITROS", "POR NAVIO", AZUL, 76],
];
const Video: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  return (
    <AbsoluteFill style={{ background: "#9cc8f0" }}>
      <ThreeCanvas width={width} height={height} linear={false} style={{ position: "absolute" }}>
        <Cena3D t={t} />
      </ThreeCanvas>
      <Gancho t={t} ate={5.9} a="UM NAVIO" b="SOBE 26 M" c="SEM BOMBA" tamB={150} tam={104} />
      <Frases t={t} lista={FRASES} />
      <Rotulo t={t} lista={ROTS} />
      <Fim t={t} de={62} a="O CANAL DO PANAMÁ" />
      <Legenda t={t} blocos={blocos} />
      <Escuro t={t} cortes={cortesDe(CENAS)} fim={DURACAO} />
      <Audios volume={0.12} />
    </AbsoluteFill>
  );
};
export const RemotionRoot: React.FC = () => <Composition id="Video" component={Video} durationInFrames={Math.round(DURACAO * 30)} fps={30} width={1080} height={1920} />;
