import { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, Composition, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { ThreeCanvas } from "@remotion/three";
import { useFrame, useThree } from "@react-three/fiber";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { compositor3d, focar } from "../../../../akylla/base/visual3d";
import { janela, liso } from "../../../../akylla/base/mat";
import { INTER, SPACE } from "../../../../akylla/base/tela";
import { CORTES, distanciaFoco, posicionarCamera } from "./camera";
import { construirMundo } from "./mundo";
import { DURACAO, L, PALAVRAS, mundoEm } from "./tempo";

// "Do grão de areia à galáxia num zoom só" (Tamanho de Tudo, formato "história com gente"): você segura um grão na praia
// e a câmera se afasta: mão, praia, Brasil, Terra, Sol, Sistema Solar, Via Láctea; no fim volta ao grão (loop).
const CEU = ["#8fd3ff", "#04060d", "#02030a", "#02030a", "#01020a"];

const Cena3D: React.FC<{ t: number }> = ({ t }) => {
  const { gl, scene, camera, size } = useThree();
  const w = useMemo(() => construirMundo(), []);
  const composer = useMemo(() => {
    const pm = new THREE.PMREMGenerator(gl);
    scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    return compositor3d(gl, scene, camera, size, 0.35);
  }, [gl, scene, camera, size]);
  const k = mundoEm(t);
  scene.background = new THREE.Color(CEU[k]);
  scene.environmentIntensity = k === 0 ? 0.45 : 0.12;
  gl.toneMappingExposure = k === 0 ? 0.85 : 1.1;
  posicionarCamera(camera as THREE.PerspectiveCamera, t);
  w.atualizar(t, camera);
  focar(composer, k === 0 ? distanciaFoco : 9999);
  useFrame(() => composer.render(), 1);
  return <primitive object={w.raiz} />;
};

// ---------- Tela ----------
const contorno = "0 0 3px #0b0d12, 0 0 3px #0b0d12, 0 5px 0 #0b0d12, 0 8px 20px rgba(0,0,0,.6)";
const Gancho: React.FC<{ t: number }> = ({ t }) => {
  const op = 1 - liso(t, 2.1, 2.5);
  if (op <= 0) return null;
  return (
    <div style={{ position: "absolute", top: 200, left: 50, right: 50, textAlign: "center", opacity: op }}>
      <div style={{ fontFamily: SPACE, fontWeight: 700, fontSize: 108, lineHeight: 1.0, color: "#fff", textShadow: contorno }}>DO GRÃO DE AREIA</div>
      <div style={{ fontFamily: SPACE, fontWeight: 700, fontSize: 118, lineHeight: 1.05, color: "#ffd23f", textShadow: contorno, transform: `scale(${1 + 0.05 * Math.sin(t * 6)})` }}>À GALÁXIA</div>
    </div>
  );
};
type Chip = [number, number, string, string?, number?, string?];
const CHIPS: Chip[] = [
  [2.9, 4.7, "MEIO MILÍMETRO", "#ffd23f", 72],
  [8.1, 10.9, "A SUA MÃO"],
  [11.4, 13.7, "A PRAIA INTEIRA"],
  [14.0, 16.0, "BILHÕES DE GRÃOS", "#ffd23f"],
  [16.5, 18.9, "BRASIL", "#5fe07a", 80],
  [19.3, 21.9, "8,5 MILHÕES DE KM²", "#5fe07a", 62],
  [22.3, 26.3, "TERRA: 12.742 KM", "#7fc8ff", 66],
  [27.2, 29.9, "SEU GRÃO? SUMIU", "#ff6a5a", 66],
  [30.3, 34.3, "150 MILHÕES DE KM", "#ffd38a", 66, "fora de escala"],
  [34.8, 38.2, "SISTEMA SOLAR", "#e8eef8", 72],
  [38.8, 41.8, "VOYAGER: 35 ANOS", "#ffd23f", 66],
  [42.3, 45.1, "SÓ UM PONTINHO", "#ffd23f", 72],
  [45.6, 48.0, "100 MIL ANOS-LUZ", "#7fc8ff", 66],
  [48.5, 50.9, "100 A 400 BILHÕES", "#e8eef8", 66, "de estrelas"],
  [55.5, 58.6, "OLHA DE NOVO", "#ffd23f", 72],
];
const Chips: React.FC<{ t: number }> = ({ t }) => {
  const c = CHIPS.find(([a, b]) => t >= a && t < b);
  if (!c) return null;
  const [a, b, txt, cor = "#12d6ff", tam = 64, sub] = c;
  const op = janela(t, a, a + 0.15, b - 0.15, b);
  const s = 0.85 + 0.15 * liso(t, a, a + 0.2) + 0.06 * Math.exp(-(t - a) * 6);
  return (
    <div style={{ position: "absolute", top: 230, left: 40, right: 40, display: "flex", flexDirection: "column", alignItems: "center", gap: 10, opacity: op, transform: `scale(${s})` }}>
      <div style={{ fontFamily: SPACE, fontWeight: 700, fontSize: tam, color: cor, background: "rgba(11,13,18,.8)", borderRadius: 26, padding: "8px 34px", textAlign: "center", lineHeight: 1.1 }}>{txt}</div>
      {sub && <div style={{ fontFamily: INTER, fontWeight: 700, fontSize: 40, color: "#e8eef8", background: "rgba(11,13,18,.7)", borderRadius: 18, padding: "2px 22px" }}>{sub}</div>}
    </div>
  );
};
// A razão final: grão x galáxia
const Razao: React.FC<{ t: number }> = ({ t }) => {
  const a = 51.7, b = 54.9;
  if (t < a || t > b) return null;
  const op = janela(t, a, a + 0.2, b - 0.2, b);
  const n = (1.9 * liso(t, a, a + 1.6)).toFixed(1).replace(".", ",");
  return (
    <div style={{ position: "absolute", top: 210, left: 0, right: 0, textAlign: "center", opacity: op }}>
      <div style={{ fontFamily: SPACE, fontWeight: 700, fontSize: 150, lineHeight: 1, color: "#ffffff", textShadow: contorno }}>{n} tri</div>
      <div style={{ fontFamily: SPACE, fontWeight: 700, fontSize: 66, lineHeight: 1.1, color: "#ffd23f", textShadow: contorno }}>de trilhões de vezes</div>
      <div style={{ fontFamily: INTER, fontWeight: 700, fontSize: 48, color: "#e8eef8", textShadow: contorno }}>a galáxia é maior que o grão</div>
    </div>
  );
};
// Legenda grande: 1 a 2 palavras por vez, no centro-baixo, a palavra falada em amarelo
const blocos = (() => {
  const out: { de: number; ate: number; ps: typeof PALAVRAS }[] = [];
  let cur: typeof PALAVRAS = [];
  PALAVRAS.forEach((p, i) => {
    cur.push(p);
    const prox = PALAVRAS[i + 1];
    const curto = p.text.replace(/[^\p{L}\p{N}]/gu, "").length <= 3;
    if (!prox || cur.length >= 2 || (!curto && cur.length >= 1 && p.text.length > 8) || prox.start - p.end > 0.25 || /[,.:!?]$/.test(p.text)) { out.push({ de: cur[0].start, ate: cur[cur.length - 1].end, ps: cur }); cur = []; }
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
      <div style={{ fontFamily: SPACE, fontWeight: 700, fontSize: 76, color: "#fff", textShadow: contorno }}>TAMANHO DE TUDO</div>
      <div style={{ fontFamily: SPACE, fontWeight: 700, fontSize: 60, background: "linear-gradient(90deg,#8b3dff,#3b6bff,#12d6ff)", WebkitBackgroundClip: "text", color: "transparent" }}>DO GRÃO À GALÁXIA</div>
    </div>
  );
};

const Video: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  const v = chicote(t);
  void L;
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
      <Razao t={t} />
      <Fim t={t} />
      <Legenda t={t} />
      {/* Narração: Antônio do Edge (+8%); trilha: espaco-1 (ACE-Step local, biblioteca do canal); efeitos: sons/efeitos.py */}
      <Audio src={staticFile("narracao.wav")} />
      <Audio src={staticFile("trilha.mp3")} volume={(f) => 0.16 * liso(f / fps, 0, 0.6) * (1 - liso(f / fps, DURACAO - 1.5, DURACAO))} />
      <Audio src={staticFile("sons.wav")} volume={0.5} />
    </AbsoluteFill>
  );
};
export const RemotionRoot: React.FC = () => <Composition id="Video" component={Video} durationInFrames={Math.round(DURACAO * 30)} fps={30} width={1080} height={1920} />;
