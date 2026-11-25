import { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, Composition, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { ThreeCanvas } from "@remotion/three";
import { useFrame, useThree } from "@react-three/fiber";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { compositor3d, focar } from "../../../base/visual3d";
import { janela, liso } from "../../../base/mat";
import { INTER, SPACE } from "../../../base/tela";
import { CORTES, distanciaFoco, posicionarCamera } from "./camera";
import { construirMundo } from "./mundo";
import { CENAS, DURACAO, PALAVRAS, cenaEm } from "./tempo";

// Bateria do carro em formato "história com gente": Byron Carter e a manivela, Leland, Kettering, o "por dentro" e o número (300 A).

const CEU = ["#d8c4a0", "#d8c4a0", "#d8c4a0", "#d8c4a0", "#c8d4e0", "#d8c4a0", "#cfd8dc", "#d9cdb8", "#9cc6f5", "#b8c4d0", "#b8c4d0", "#0b1620", "#0b1620", "#161820", "#bcd0e0", "#d0d8e0", "#d9cdb8", "#9cc6f5", "#9cc6f5"];

const Cena3D: React.FC<{ t: number }> = ({ t }) => {
  const { gl, scene, camera, size } = useThree();
  const w = useMemo(() => construirMundo(), []);
  const composer = useMemo(() => {
    const pm = new THREE.PMREMGenerator(gl);
    scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    return compositor3d(gl, scene, camera, size, 0.3);
  }, [gl, scene, camera, size]);
  const k = cenaEm(t);
  scene.background = new THREE.Color(CEU[k]);
  scene.fog = null;
  const escuro = k === 11 || k === 12 || k === 13;
  scene.environmentIntensity = escuro ? 0.45 : 0.55;
  gl.toneMappingExposure = escuro ? 1.0 : 0.95;
  posicionarCamera(camera as THREE.PerspectiveCamera, t);
  w.atualizar(t, camera);
  focar(composer, distanciaFoco);
  useFrame(() => composer.render(), 1);
  return <primitive object={w.raiz} />;
};

// ---------- Tela ----------
const contorno = "0 0 3px #0b0d12, 0 0 3px #0b0d12, 0 5px 0 #0b0d12, 0 8px 20px rgba(0,0,0,.6)";
const Gancho: React.FC<{ t: number }> = ({ t }) => {
  const op = 1 - liso(t, 3.5, 3.9);
  if (op <= 0) return null;
  return (
    <div style={{ position: "absolute", top: 200, left: 50, right: 50, textAlign: "center", opacity: op }}>
      <div style={{ fontFamily: SPACE, fontWeight: 700, fontSize: 104, lineHeight: 1.0, color: "#fff", textShadow: contorno }}>UMA MANIVELA</div>
      <div style={{ fontFamily: SPACE, fontWeight: 700, fontSize: 104, lineHeight: 1.05, color: "#ffd23f", textShadow: contorno, transform: `scale(${1 + 0.06 * Math.sin(t * 6)})` }}>QUEBROU O MAXILAR</div>
    </div>
  );
};
type Chip = [number, number, string, string?, number?];
const CHIPS: Chip[] = [
  [CENAS[1] + 0.3, CENAS[2] - 0.2, "DETROIT · INÍCIO DO SÉCULO XX"],
  [CENAS[2] + 0.3, CENAS[3] - 0.2, "LIGAR O CARRO = GIRAR A MANIVELA", "#ffd38a", 56],
  [CENAS[3] + 0.8, CENAS[4] - 0.2, "O MOTOR DÁ UM TRANCO DE VOLTA", "#ff6a5a", 56],
  [CENAS[4] + 0.3, CENAS[5] - 0.2, "BYRON CARTER", "#ffd38a"],
  [CENAS[6] + 0.3, CENAS[7] - 0.2, "HENRY LELAND · CADILLAC", "#b9c0c8", 56],
  [CENAS[7] + 0.4, CENAS[8] - 0.2, "CHARLES KETTERING", "#12d6ff"],
  [CENAS[8] + 0.3, CENAS[9] - 0.2, "CADILLAC 1912 · PARTIDA ELÉTRICA", "#3fdc66", 56],
  [CENAS[9] + 0.3, CENAS[10] - 0.2, "PRECISA DE BATERIA FORTE", "#ffd23f", 60],
  [CENAS[11] + 0.3, CENAS[12] - 0.2, "CHUMBO + ÁCIDO SULFÚRICO", "#6adfc0", 60],
  [CENAS[12] + 0.3, CENAS[13] - 0.2, "ELÉTRONS = CORRENTE", "#ffd23f"],
  [CENAS[14] + 0.3, CENAS[15] - 0.2, "COMPARAÇÃO DE CORRENTE", "#bfe0ff", 60],
  [CENAS[15] + 0.3, CENAS[16] - 0.2, "O ALTERNADOR RECARREGA", "#3fdc66"],
  [CENAS[16] + 0.3, CENAS[17] - 0.2, "GASTON PLANTÉ · FRANÇA · 1859", "#ffd38a", 56],
  [CENAS[17] + 0.3, CENAS[18] - 0.2, "BRASIL · HOJE", "#3fdc66"],
];
const Chips: React.FC<{ t: number }> = ({ t }) => {
  const c = CHIPS.find(([a, b]) => t >= a && t < b);
  if (!c) return null;
  const [a, b, txt, cor = "#12d6ff", tam = 64] = c;
  const op = janela(t, a, a + 0.15, b - 0.15, b);
  const s = 0.85 + 0.15 * liso(t, a, a + 0.2) + 0.06 * Math.exp(-(t - a) * 6);
  return (
    <div style={{ position: "absolute", top: 230, left: 40, right: 40, display: "flex", justifyContent: "center", opacity: op, transform: `scale(${s})` }}>
      <div style={{ fontFamily: SPACE, fontWeight: 700, fontSize: tam, color: cor, background: "rgba(11,13,18,.8)", borderRadius: 26, padding: "8px 34px", textAlign: "center", lineHeight: 1.1 }}>{txt}</div>
    </div>
  );
};
// Números grandes: 300 A (motor de partida) e 12 chuveiros
const Numeros: React.FC<{ t: number }> = ({ t }) => {
  const a = CENAS[13], b = CENAS[14] - 0.2;
  const a2 = CENAS[14] + 0.2, b2 = CENAS[15] - 0.2;
  if (t >= a && t <= b) {
    const n = Math.round(300 * liso(t, a + 0.6, a + 2.4));
    return (
      <div style={{ position: "absolute", top: 210, left: 0, right: 0, textAlign: "center", opacity: janela(t, a, a + 0.2, b - 0.2, b) }}>
        <div style={{ fontFamily: SPACE, fontWeight: 700, fontSize: 210, lineHeight: 1, color: "#ffffff", textShadow: contorno }}>{n} A</div>
        <div style={{ fontFamily: INTER, fontWeight: 700, fontSize: 54, color: "#ffd23f", textShadow: contorno }}>ampères só pra dar partida</div>
      </div>
    );
  }
  if (t >= a2 && t <= b2) {
    const n = Math.round(12 * liso(t, CENAS[14] + 0.3, CENAS[14] + 3.0));
    return (
      <div style={{ position: "absolute", top: 210, left: 0, right: 0, textAlign: "center", opacity: janela(t, a2, a2 + 0.2, b2 - 0.2, b2) }}>
        <div style={{ fontFamily: SPACE, fontWeight: 700, fontSize: 210, lineHeight: 1, color: "#ffffff", textShadow: contorno }}>{n}×</div>
        <div style={{ fontFamily: INTER, fontWeight: 700, fontSize: 54, color: "#ffd23f", textShadow: contorno }}>chuveiros elétricos ligados</div>
      </div>
    );
  }
  return null;
};
// Legenda grande: 1 a 2 palavras por vez, no centro-baixo, a palavra falada em amarelo
const blocos = (() => {
  const out: { de: number; ate: number; ps: typeof PALAVRAS }[] = [];
  let cur: typeof PALAVRAS = [];
  PALAVRAS.forEach((p, i) => {
    cur.push(p);
    const prox = PALAVRAS[i + 1];
    const curto = p.text.replace(/[^\p{L}\p{N}]/gu, "").length <= 3;
    if (!prox || (cur.length >= 2) || (!curto && cur.length >= 1 && p.text.length > 8) || prox.start - p.end > 0.25 || /[,.:!?]$/.test(p.text)) { out.push({ de: cur[0].start, ate: cur[cur.length - 1].end, ps: cur }); cur = []; }
  });
  return out;
})();
const Legenda: React.FC<{ t: number }> = ({ t }) => {
  const b = blocos.find((x, i) => t >= x.de - 0.05 && t < (blocos[i + 1]?.de ?? x.ate + 0.4));
  if (!b) return null;
  const pop = 1 + 0.12 * Math.exp(-(t - b.de) * 12);
  return (
    <div style={{ position: "absolute", top: 1130, left: 40, right: 40, display: "flex", justifyContent: "center", flexWrap: "wrap", columnGap: 26, transform: `scale(${pop})` }}>
      {b.ps.map((p, i) => (
        <span key={i} style={{ fontFamily: SPACE, fontWeight: 700, fontSize: 92, color: t >= p.start ? "#ffd23f" : "#ffffff", textShadow: contorno, textTransform: "lowercase" }}>{p.text.replace(/[,.:!?]$/, "")}</span>
      ))}
    </div>
  );
};
// "Chicote" nos cortes: borrão + linhas de velocidade por ~0,22 s
const chicote = (t: number) => CORTES.reduce((m, c) => Math.max(m, c > 0.1 ? janela(t, c - 0.09, c, c + 0.02, c + 0.16) : 0), 0);
const Linhas: React.FC<{ v: number }> = ({ v }) => {
  if (v <= 0.01) return null;
  return (
    <AbsoluteFill style={{ opacity: v }}>
      {Array.from({ length: 22 }, (_, i) => (
        <div key={i} style={{ position: "absolute", top: (i * 89) % 1920, left: -200 + ((i * 337) % 900), width: 900, height: 6 + (i % 3) * 4, background: "linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,.75), rgba(255,255,255,0))" }} />
      ))}
    </AbsoluteFill>
  );
};
const Fim: React.FC<{ t: number }> = ({ t }) => {
  const a = DURACAO - 1.6;
  if (t < a) return null;
  const op = liso(t, a, a + 0.3);
  return (
    <div style={{ position: "absolute", top: 220, left: 0, right: 0, textAlign: "center", opacity: op }}>
      <div style={{ fontFamily: SPACE, fontWeight: 700, fontSize: 76, color: "#fff", textShadow: contorno }}>A BATERIA</div>
      <div style={{ fontFamily: SPACE, fontWeight: 700, fontSize: 60, background: "linear-gradient(90deg,#8b3dff,#3b6bff,#12d6ff)", WebkitBackgroundClip: "text", color: "transparent" }}>POR DENTRO</div>
    </div>
  );
};

const Video: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  const v = chicote(t);
  return (
    <AbsoluteFill style={{ background: "#0b0d12" }}>
      <AbsoluteFill style={{ filter: v > 0.01 ? `blur(${v * 14}px)` : undefined, transform: `translateX(${v * -60}px) scale(${1 + v * 0.06})` }}>
        <ThreeCanvas width={width} height={height} style={{ position: "absolute" }} shadows gl={{ antialias: true }}>
          <Cena3D t={t} />
        </ThreeCanvas>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 58%, rgba(0,0,0,.35) 100%)" }} />
      <Linhas v={v} />
      <Gancho t={t} />
      <Chips t={t} />
      <Numeros t={t} />
      <Fim t={t} />
      <Legenda t={t} />
      {/* Narração: Antônio do Edge (+10%); trilha: ACE-Step local (sons/trilha.py); efeitos: sons/efeitos.py */}
      <Audio src={staticFile("narracao.wav")} />
      <Audio src={staticFile("trilha.mp3")} volume={(f) => 0.16 * liso(f / fps, 0, 0.6) * (1 - liso(f / fps, DURACAO - 1.5, DURACAO))} />
      <Audio src={staticFile("sons.wav")} volume={0.5} />
    </AbsoluteFill>
  );
};
export const RemotionRoot: React.FC = () => <Composition id="Video" component={Video} durationInFrames={Math.round(DURACAO * 30)} fps={30} width={1080} height={1920} />;
