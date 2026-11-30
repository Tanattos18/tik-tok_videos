import { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, Composition, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { ThreeCanvas } from "@remotion/three";
import { useFrame, useThree } from "@react-three/fiber";
import { compositor3d, focar } from "../../../base/visual3d";
import { usarHdri } from "../../../base/ceu";
import { Texturas, useTexturas } from "../../../base/texturas";
import { janela, liso } from "../../../base/mat";
import { volumeTrilha } from "../../../base/ritmo";
import { SPACE } from "../../../base/tela";
import { CORTES, distanciaFoco, posicionarCamera } from "./camera";
import { construirMundo } from "./mundo";
import { CENAS, DURACAO, PALAVRAS, cenaEm } from "./tempo";

// Cafeteira-expresso em formato "história com gente": Achille Gaggia e os 9 bar que nasceram sem querer.
// Na tela: 1 informação por vez, legenda grande no centro (1-2 palavras, MAIÚSCULAS) e "chicote" leve nos cortes.

const CEU = ["#9fc6e6", "#9fc6e6", "#2a1f16", "#a89a7e", "#8a6a4a", "#1a130d", "#1a130d", "#1a130d", "#a9cbe8", "#140f0a", "#140f0a", "#140f0a", "#a9cbe8", "#d8ccb0", "#9fc6e6", "#9fc6e6"];

const Cena3D: React.FC<{ t: number; tx: Texturas }> = ({ t, tx }) => {
  const { gl, scene, camera, size } = useThree();
  const w = useMemo(() => construirMundo(), []);
  const composer = useMemo(() => {
    usarHdri(gl, scene, tx.hdr!);
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    return compositor3d(gl, scene, camera, size, 0.3);
  }, [gl, scene, camera, size]);
  const k = cenaEm(t);
  scene.background = new THREE.Color(CEU[k]);
  scene.fog = null;
  scene.environmentIntensity = k >= 9 && k <= 11 ? 0.6 : 0.6;
  gl.toneMappingExposure = k >= 9 && k <= 11 ? 1.0 : 1.0;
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
      <div style={{ fontFamily: SPACE, fontWeight: 700, fontSize: 104, lineHeight: 1.0, color: "#fff", textShadow: contorno }}>ESSE VERME COME</div>
      <div style={{ fontFamily: SPACE, fontWeight: 700, fontSize: 124, lineHeight: 1.05, color: "#ffd23f", textShadow: contorno, transform: `scale(${1 + 0.06 * Math.sin(t * 6)})` }}>NAVIOS</div>
    </div>
  );
};
type Chip = [number, number, string, string?, number?];
const c = (k: number, dt = 0) => CENAS[k] + dt;
const CHIPS: Chip[] = [
  [c(1, 0.3), c(1, 1.5) - 0.1, "LONDRES · ESTALEIRO", "#fff"],
  [c(1, 1.5), c(2) - 0.2, "MARC BRUNEL", "#ffd23f"],
  [c(2, 0.3), c(2, 2.8) - 0.1, "O VERME FURA A MADEIRA", "#e6b98a", 56],
  [c(2, 2.8), c(3) - 0.2, "E FORRA O BURACO", "#12d6ff"],
  [c(3, 0.3), c(3, 1.6) - 0.1, "CAVA + PROTEGE", "#12d6ff"],
  [c(3, 1.6), c(4) - 0.2, "A IDEIA", "#ffd23f", 96],
  [c(4, 0.3), c(5) - 0.2, "PATENTE · 1818", "#fff"],
  [c(5, 0.3), c(5, 3.0) - 0.1, "1825 · RIO TÂMISA", "#fff"],
  [c(5, 3.0), c(6) - 0.2, "TÚNEL SOB O RIO", "#12d6ff"],
  [c(6, 0.3), c(6, 3.6) - 0.1, "O RIO INVADIU 2×", "#ff6a5a"],
  [c(6, 3.6), c(7) - 0.2, "ISAMBARD QUASE MORREU", "#ffd23f", 52],
  [c(7, 0.3), c(8) - 0.2, "1843 · TÚNEL ABERTO", "#ffd23f"],
  [c(8, 0.2), c(9) - 0.2, "O TATUZÃO", "#12d6ff", 96],
  [c(9, 0.3), c(10) - 0.2, "RODA DE CORTE", "#ff8a3c"],
  [c(10, 0.5), c(10, 2.8) - 0.1, "50 PISTÕES", "#ffd23f", 96],
  [c(10, 2.8), c(11) - 0.2, "EMPURRAM OS ANÉIS", "#12d6ff"],
  [c(11, 0.3), c(12) - 0.2, "O ANEL SE MONTA SOZINHO", "#ffd23f", 52],
  [c(12, 0.2), c(12, 3.3) - 0.1, "RODA ≈ 11,5 m", "#ff8a3c", 90],
  [c(12, 3.3), c(13) - 0.2, "= PRÉDIO DE 4 ANDARES", "#ffd23f", 54],
  [c(13, 0.2), c(14) - 0.2, "TUDO NASCEU DE UM VERME", "#12d6ff", 52],
];
const Chips: React.FC<{ t: number }> = ({ t }) => {
  const x = CHIPS.find(([a, b]) => t >= a && t < b);
  if (!x) return null;
  const [a, b, txt, cor = "#12d6ff", tam = 64] = x;
  const op = janela(t, a, a + 0.15, b - 0.15, b);
  const s = 0.85 + 0.15 * liso(t, a, a + 0.2) + 0.06 * Math.exp(-(t - a) * 6);
  return (
    <div style={{ position: "absolute", top: 230, left: 40, right: 40, display: "flex", justifyContent: "center", opacity: op, transform: `scale(${s})` }}>
      <div style={{ fontFamily: SPACE, fontWeight: 700, fontSize: tam, color: cor, background: "rgba(11,13,18,.8)", borderRadius: 26, padding: "8px 34px", textAlign: "center", lineHeight: 1.1 }}>{txt}</div>
    </div>
  );
};
// Legenda grande: 1 a 2 palavras por vez, MAIÚSCULAS ~104 px com contorno, a palavra falada em amarelo
const blocos = (() => {
  const out: { de: number; ate: number; ps: typeof PALAVRAS }[] = [];
  let cur: typeof PALAVRAS = [];
  PALAVRAS.forEach((p, i) => {
    cur.push(p);
    const prox = PALAVRAS[i + 1];
    if (!prox || cur.length >= 2 || p.text.length > 8 || prox.start - p.end > 0.25 || /[,.:!?]$/.test(p.text)) { out.push({ de: cur[0].start, ate: cur[cur.length - 1].end, ps: cur }); cur = []; }
  });
  return out;
})();
const Legenda: React.FC<{ t: number }> = ({ t }) => {
  const b = blocos.find((x, i) => t >= x.de - 0.05 && t < (blocos[i + 1]?.de ?? x.ate + 0.4));
  if (!b) return null;
  const pop = 1 + 0.12 * Math.exp(-(t - b.de) * 12);
  return (
    <div style={{ position: "absolute", top: 1110, left: 30, right: 30, display: "flex", justifyContent: "center", flexWrap: "wrap", columnGap: 26, transform: `scale(${pop})` }}>
      {b.ps.map((p, i) => (
        <span key={i} style={{ fontFamily: SPACE, fontWeight: 700, fontSize: 104, color: t >= p.start ? "#ffd23f" : "#ffffff", textShadow: contorno, WebkitTextStroke: "6px #0b0d12", paintOrder: "stroke fill", textTransform: "uppercase" }}>{p.text.replace(/[,.:!?]$/, "")}</span>
      ))}
    </div>
  );
};
// "Chicote" leve nos cortes: borrão + linhas de velocidade por ~0,22 s
const chicote = (t: number) => CORTES.reduce((m, x) => Math.max(m, x > 0.1 ? janela(t, x - 0.09, x, x + 0.02, x + 0.16) : 0), 0);
const Linhas: React.FC<{ v: number }> = ({ v }) => {
  if (v <= 0.01) return null;
  return (
    <AbsoluteFill style={{ opacity: v }}>
      {Array.from({ length: 22 }, (_, i) => (
        <div key={i} style={{ position: "absolute", top: (i * 89) % 1920, left: -200 + ((i * 337) % 900), width: 900, height: 6 + (i % 3) * 4, background: "linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,.55), rgba(255,255,255,0))" }} />
      ))}
    </AbsoluteFill>
  );
};
// Fim: pedido de comentário de UMA palavra (nunca inscrição)
const Fim: React.FC<{ t: number }> = ({ t }) => {
  const a = CENAS[14] + 0.2;
  if (t < a) return null;
  const op = liso(t, a, a + 0.3);
  return (
    <div style={{ position: "absolute", top: 220, left: 0, right: 0, textAlign: "center", opacity: op }}>
      <div style={{ fontFamily: SPACE, fontWeight: 700, fontSize: 84, color: "#fff", textShadow: contorno }}>COMENTA</div>
      <div style={{ fontFamily: SPACE, fontWeight: 700, fontSize: 130, background: "linear-gradient(90deg,#8b3dff,#3b6bff,#12d6ff)", WebkitBackgroundClip: "text", color: "transparent" }}>VERME</div>
    </div>
  );
};

const Video: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  const v = chicote(t);
  const tx = useTexturas();
  return (
    <AbsoluteFill style={{ background: "#0b0d12" }}>
      <AbsoluteFill style={{ filter: v > 0.01 ? `blur(${v * 10}px)` : undefined, transform: `translateX(${v * -40}px)` }}>
        {tx && (
          <ThreeCanvas width={width} height={height} style={{ position: "absolute" }} shadows gl={{ antialias: true }}>
            <Cena3D t={t} tx={tx} />
          </ThreeCanvas>
        )}
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 58%, rgba(0,0,0,.35) 100%)" }} />
      <Linhas v={v} />
      <Gancho t={t} />
      <Chips t={t} />
      <Fim t={t} />
      <Legenda t={t} />
      {/* Narração: Antônio do Edge (+10%); trilha: ACE-Step local (sons/trilha.py); efeitos: sons/efeitos.py */}
      <Audio src={staticFile("narracao.wav")} />
      <Audio src={staticFile("trilha.mp3")} volume={(f) => volumeTrilha(f / fps, PALAVRAS) * liso(f / fps, 0, 0.4) * (1 - liso(f / fps, DURACAO - 0.8, DURACAO))} />
      <Audio src={staticFile("sons.wav")} volume={0.5} />
    </AbsoluteFill>
  );
};
export const RemotionRoot: React.FC = () => <Composition id="Video" component={Video} durationInFrames={Math.round(DURACAO * 30)} fps={30} width={1080} height={1920} />;
