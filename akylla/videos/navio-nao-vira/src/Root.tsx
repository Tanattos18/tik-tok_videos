import { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, Composition, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { ThreeCanvas } from "@remotion/three";
import { useFrame, useThree } from "@react-three/fiber";
import { usarHdri } from "../../../base/ceu";
import { Texturas, useTexturas } from "../../../base/texturas";
import { janela, liso } from "../../../base/mat";
import { SPACE } from "../../../base/tela";
import { volumeTrilha } from "../../../base/ritmo";
import { posicionarCamera } from "./camera";
import { construirMundo } from "./mundo";
import { DURACAO, L, LF, PALAVRAS, quando } from "./tempo";

// Piloto do formato "você constrói" (30/11/2026), inspirado na estrutura do "Por que penduraram o MASP?":
// o espectador monta o navio resolvendo um problema por vez ("Mas..." -> "Então você..."), numa maquete só,
// câmera calma, voz na frente (trilha 20 dB abaixo, nivelar_trilha.py), legenda grande e o último quadro igual ao primeiro.

const Cena3D: React.FC<{ t: number; tx: Texturas }> = ({ t, tx }) => {
  const { gl, scene, camera } = useThree();
  const w = useMemo(() => construirMundo(), []);
  useMemo(() => {
    usarHdri(gl, scene, tx.hdr!, { intensidade: 0.55 });
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = 0.95;
    gl.localClippingEnabled = true;
    gl.shadowMap.enabled = true;
    gl.shadowMap.type = THREE.PCFSoftShadowMap;
    scene.background = new THREE.Color("#e6eff5");
    scene.fog = new THREE.Fog(new THREE.Color("#e6eff5"), 140, 320);
  }, [gl, scene, tx]);
  posicionarCamera(camera as THREE.PerspectiveCamera, t);
  w.atualizar(t);
  useFrame(({ gl: r, scene: s, camera: c }) => r.render(s, c), 1);
  return <primitive object={w.raiz} />;
};

// ---------- Tela ----------
const contorno = "0 0 3px #0b0d12, 0 0 3px #0b0d12, 0 5px 0 #0b0d12, 0 8px 20px rgba(0,0,0,.45)";
const Titulo: React.FC<{ t: number }> = ({ t }) => {
  // no 1º quadro (capa) e de novo no fim, para o vídeo emendar
  const op = Math.max(1 - liso(t, 3.6, 4.0), liso(t, DURACAO - 0.7, DURACAO - 0.35));
  if (op <= 0) return null;
  return (
    <div style={{ position: "absolute", top: 190, left: 40, right: 40, textAlign: "center", opacity: op }}>
      <div style={{ fontFamily: SPACE, fontWeight: 700, fontSize: 86, lineHeight: 1.04, color: "#fff", textShadow: contorno }}>UM PRÉDIO DE 20 ANDARES NO MAR</div>
      <div style={{ fontFamily: SPACE, fontWeight: 700, fontSize: 112, lineHeight: 1.1, color: "#ffd23f", textShadow: contorno }}>POR QUE NÃO VIRA?</div>
    </div>
  );
};
type Chip = [number, number, string, string?];
const CHIPS: Chip[] = [
  [L(1), LF(1) + 0.3, "SÓ 9 M DEBAIXO D'ÁGUA", "#7fd3ff"],
  [L(4) + 1.2, LF(4) + 0.3, "365 M = 3,5 CAMPOS DE FUTEBOL", "#ffd23f"],
  [L(5) + 0.3, LF(5) + 0.3, "EMPUXO: A ÁGUA EMPURRA PRA CIMA", "#7fd3ff"],
  [L(6) + 0.4, LF(6) + 0.3, "+18 ANDARES", "#ffffff"],
  [L(7) + 0.2, LF(7) + 0.3, "PESO LÁ NO ALTO = TOMBA", "#ff6a5a"],
  [L(8) + 0.4, LF(8) + 0.3, "CASCO DE 48 M", "#ffd23f"],
  [L(9) + 0.3, LF(9) + 0.3, "O LADO QUE AFUNDA ENDIREITA", "#7fd3ff"],
  [L(10) + 0.2, LF(10) + 0.3, "COMO UMA BOIA LARGA", "#7fd3ff"],
  [L(12) + 0.4, LF(12) + 0.3, "MOTORES · COMBUSTÍVEL · ÁGUA DO MAR", "#ff9d3b"],
  [L(13) + 0.2, LF(13) + 0.3, "LASTRO = PESO EMBAIXO", "#ffd23f"],
  [L(14) + 0.3, LF(14) + 0.3, "BALANÇO = ENJOO", "#ff6a5a"],
  [L(15) + 0.4, LF(16) + 0.3, "4 ALETAS ESTABILIZADORAS", "#f2c230"],
  [L(17) + 0.3, LF(18) + 0.3, "FUNDO PESADO · CASCO LARGO · ALETAS", "#3fdc66"],
];
const Chips: React.FC<{ t: number }> = ({ t }) => {
  const c = CHIPS.find(([a, b]) => t >= a && t < b);
  if (!c) return null;
  const [a, b, txt, cor = "#12d6ff"] = c;
  const op = janela(t, a, a + 0.2, b - 0.2, b);
  return (
    <div style={{ position: "absolute", top: 220, left: 40, right: 40, display: "flex", justifyContent: "center", opacity: op, transform: `scale(${0.9 + 0.1 * liso(t, a, a + 0.25)})` }}>
      <div style={{ fontFamily: SPACE, fontWeight: 700, fontSize: txt.length > 26 ? 50 : 62, color: cor, background: "rgba(11,13,18,.82)", borderRadius: 26, padding: "10px 34px", textAlign: "center", lineHeight: 1.1 }}>{txt}</div>
    </div>
  );
};
// Rebobinar depois do tombo
const Rebobina: React.FC<{ t: number }> = ({ t }) => {
  const a = L(8) - 0.05, b = L(8) + 0.65;
  if (t < a || t > b) return null;
  return (
    <AbsoluteFill style={{ background: "rgba(20,24,34,.18)", display: "flex", alignItems: "center", justifyContent: "center", opacity: janela(t, a, a + 0.08, b - 0.12, b) }}>
      <div style={{ fontFamily: SPACE, fontWeight: 700, fontSize: 160, color: "#fff", textShadow: contorno }}>◀◀</div>
    </AbsoluteFill>
  );
};
// Legenda grande: 1 a 2 palavras, maiúsculas, a falada em amarelo (não junta palavras de frases diferentes)
const blocos = (() => {
  const out: { de: number; ps: typeof PALAVRAS }[] = [];
  let cur: typeof PALAVRAS = [];
  PALAVRAS.forEach((p, i) => {
    cur.push(p);
    const prox = PALAVRAS[i + 1];
    const curto = p.text.replace(/[^\p{L}\p{N}]/gu, "").length <= 3;
    if (!prox || cur.length >= 2 || (!curto && p.text.length > 8) || prox.start - p.end > 0.2 || /[,.:!?]$/.test(p.text)) { out.push({ de: cur[0].start, ps: cur }); cur = []; }
  });
  return out;
})();
const Legenda: React.FC<{ t: number }> = ({ t }) => {
  const i = blocos.findIndex((x, k) => t >= x.de - 0.05 && t < (blocos[k + 1]?.de ?? x.ps[x.ps.length - 1].end + 0.4));
  if (i < 0) return null;
  const b = blocos[i];
  const pop = 1 + 0.1 * Math.exp(-(t - b.de) * 12);
  return (
    <div style={{ position: "absolute", top: 1130, left: 40, right: 40, display: "flex", justifyContent: "center", flexWrap: "wrap", columnGap: 26, transform: `scale(${pop})` }}>
      {b.ps.map((p, k) => (
        <span key={k} style={{ fontFamily: SPACE, fontWeight: 700, fontSize: 100, color: t >= p.start ? "#ffd23f" : "#ffffff", textShadow: contorno, WebkitTextStroke: "3px #0b0d12", textTransform: "uppercase" }}>{p.text.replace(/[,.:!?]$/, "")}</span>
      ))}
    </div>
  );
};
const Comenta: React.FC<{ t: number }> = ({ t }) => {
  const a = quando("comenta", L(19));
  const op = liso(t, a, a + 0.3) * (1 - liso(t, DURACAO - 0.8, DURACAO - 0.5));
  if (op <= 0) return null;
  return (
    <div style={{ position: "absolute", top: 230, left: 0, right: 0, textAlign: "center", opacity: op }}>
      <div style={{ fontFamily: SPACE, fontWeight: 700, fontSize: 70, color: "#fff", textShadow: contorno }}>COMENTA</div>
      <div style={{ fontFamily: SPACE, fontWeight: 700, fontSize: 140, color: "#ffd23f", textShadow: contorno }}>NAVIO</div>
    </div>
  );
};

const Video: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  const tx = useTexturas();
  return (
    <AbsoluteFill style={{ background: "#e6eff5" }}>
      {tx && (
        <ThreeCanvas width={width} height={height} style={{ position: "absolute" }} shadows gl={{ antialias: true, localClippingEnabled: true } as never}>
          <Cena3D t={t} tx={tx} />
        </ThreeCanvas>
      )}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 62%, rgba(0,0,0,.18) 100%)" }} />
      <Rebobina t={t} />
      <Titulo t={t} />
      {t > 4.0 && <Chips t={t} />}
      <Comenta t={t} />
      <Legenda t={t} />
      {/* Narração: Antônio do Edge (+8%); trilha calma do ACE-Step nivelada 20 dB abaixo da voz; efeitos: sons/efeitos.py */}
      <Audio src={staticFile("narracao.wav")} />
      <Audio src={staticFile("trilha.mp3")} volume={(f) => volumeTrilha(f / fps, PALAVRAS) * liso(f / fps, 0, 0.6) * (1 - liso(f / fps, DURACAO - 1.2, DURACAO))} />
      <Audio src={staticFile("sons.wav")} volume={0.32} />
    </AbsoluteFill>
  );
};
export const RemotionRoot: React.FC = () => <Composition id="Video" component={Video} durationInFrames={Math.round(DURACAO * 30)} fps={30} width={1080} height={1920} />;
