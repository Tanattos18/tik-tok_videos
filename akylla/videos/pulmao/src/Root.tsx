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
import { INTER, SPACE } from "../../../base/tela";
import { CORTES, distanciaFoco, posicionarCamera } from "./camera";
import { volumeTrilha } from "../../../base/ritmo";
import { construirMundo } from "./mundo";
import { CENAS, DURACAO, PALAVRAS, cenaEm, grupoEm } from "./tempo";
const L = (i: number) => CENAS[i];

// Pulmão: menina em 1928 e o pulmão de aço, depois o ar até os alvéolos.
const FUNDO = ["#b9d6cd", "#3a1d33", "#4a2236", "#4f6b88"];
const Cena3D: React.FC<{ t: number; tx: Texturas }> = ({ t, tx }) => {
  const { gl, scene, camera, size } = useThree();
  const w = useMemo(() => construirMundo(), []);
  const composer = useMemo(() => {
    usarHdri(gl, scene, tx.hdr!);
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    return compositor3d(gl, scene, camera, size, 0.3);
  }, [gl, scene, camera, size]);
  const g = grupoEm(t);
  scene.background = new THREE.Color(FUNDO[g]);
  scene.fog = null;
  scene.environmentIntensity = g === 0 || g === 3 ? 0.6 : 0.4;
  gl.toneMappingExposure = g === 0 ? 0.45 : g === 3 ? 0.42 : 0.8;
  posicionarCamera(camera as THREE.PerspectiveCamera, t);
  w.atualizar(t, camera);
  focar(composer, distanciaFoco);
  useFrame(() => composer.render(), 1);
  return <primitive object={w.raiz} />;
};

// ---------- Tela ----------
const contorno = "0 0 3px #0b0d12, 0 0 3px #0b0d12, 0 5px 0 #0b0d12, 0 8px 20px rgba(0,0,0,.6)";
const Gancho: React.FC<{ t: number }> = ({ t }) => {
  const op = 1 - liso(t, 1.8, 2.1);
  if (op <= 0) return null;
  return (
    <div style={{ position: "absolute", top: 200, left: 50, right: 50, textAlign: "center", opacity: op }}>
      <div style={{ fontFamily: SPACE, fontWeight: 700, fontSize: 88, lineHeight: 1.0, color: "#fff", textShadow: contorno }}>ELA PAROU</div>
      <div style={{ fontFamily: SPACE, fontWeight: 700, fontSize: 100, lineHeight: 1.05, color: "#ffd23f", textShadow: contorno, transform: `scale(${1 + 0.06 * Math.sin(t * 6)})` }}>DE RESPIRAR</div>
    </div>
  );
};
type Chip = [number, number, string, string?, number?];
const CHIPS: Chip[] = [
  [L(1) + 0.2, L(2) - 0.1, "BOSTON · 1928", "#ffd23f", 56],
  [L(3) + 0.2, L(4) - 0.1, "POLIOMIELITE", "#ff6a5a", 56],
  [L(4) + 0.2, L(5) - 0.1, "SEM FORÇA PRA RESPIRAR", "#ff6a5a", 48],
  [L(5) + 0.2, L(6) - 0.1, "HOSPITAL INFANTIL", "#5ad1ff", 52],
  [L(6) + 0.2, L(7) - 0.1, "DOIS ENGENHEIROS", "#ffd23f", 54],
  [L(7) + 0.2, L(8) - 0.1, "UMA CAIXA DE METAL", "#e8eef8", 52],
  [L(8) + 0.2, L(9) - 0.1, "DRINKER E SHAW", "#ffd23f", 56],
  [L(9) + 0.2, L(10) - 0.1, "O PULMÃO DE AÇO", "#5ad1ff", 56],
  [L(10) + 0.2, L(11) - 0.1, "PUXA O AR POR ELA", "#e8eef8", 54],
  [L(11) + 0.2, L(12) - 0.1, "ELA RESPIRA DE NOVO", "#3fdc66", 52],
  [L(12) + 0.2, L(13) - 0.1, "E O PULMÃO DE VERDADE?", "#ffd23f", 48],
  [L(13) + 0.2, L(14) - 0.1, "O AR ENTRA", "#5ad1ff", 60],
  [L(14) + 0.2, L(15) - 0.1, "TRAQUEIA", "#ffd23f", 60],
  [L(15) + 0.2, L(16) - 0.1, "SE DIVIDE", "#e8eef8", 60],
  [L(16) + 0.2, L(17) - 0.1, "TUBOS MENORES", "#e8eef8", 56],
  [L(17) + 0.2, L(18) - 0.1, "NO FIM: UM SACO", "#ffd23f", 56],
  [L(18) + 0.2, L(19) - 0.1, "ALVÉOLO", "#ffd23f", 70],
  [L(20) + 0.2, L(21) - 0.1, "PAREDE FINÍSSIMA", "#e8eef8", 54],
  [L(21) + 0.2, L(22) - 0.1, "OXIGÊNIO → SANGUE", "#4ab8ff", 54],
  [L(22) + 0.2, L(23) - 0.1, "GÁS CARBÔNICO SAI", "#ffb347", 54],
  [L(25) + 0.2, L(26) - 0.1, "UM APARTAMENTO", "#ffd23f", 56],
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
        <span key={i} style={{ fontFamily: SPACE, fontWeight: 700, fontSize: 100, color: t >= p.start ? "#ffd23f" : "#ffffff", textShadow: contorno, textTransform: "uppercase" }}>{p.text.replace(/[,.:!?]$/, "")}</span>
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
const Numero: React.FC<{ t: number; a: number; b: number; texto: string; sub: string }> = ({ t, a, b, texto, sub }) => {
  if (t < a || t > b) return null;
  const op = janela(t, a, a + 0.2, b - 0.2, b);
  return (
    <div style={{ position: "absolute", top: 210, left: 0, right: 0, textAlign: "center", opacity: op }}>
      <div style={{ fontFamily: SPACE, fontWeight: 700, fontSize: 190, lineHeight: 1, color: "#ffffff", textShadow: contorno }}>{texto}</div>
      <div style={{ fontFamily: INTER, fontWeight: 700, fontSize: 54, color: "#ffd23f", textShadow: contorno }}>{sub}</div>
    </div>
  );
};
const Fim: React.FC<{ t: number }> = ({ t }) => {
  const a = L(28) + 0.2;
  if (t < a) return null;
  const op = liso(t, a, a + 0.3);
  return (
    <div style={{ position: "absolute", top: 220, left: 0, right: 0, textAlign: "center", opacity: op }}>
      <div style={{ fontFamily: SPACE, fontWeight: 700, fontSize: 76, color: "#fff", textShadow: contorno }}>COMENTA</div>
      <div style={{ fontFamily: SPACE, fontWeight: 700, fontSize: 120, color: "#ffd23f", textShadow: contorno }}>AR</div>
    </div>
  );
};

const Video: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  const v = chicote(t);
  const tx = useTexturas({ hdr: true, agua: false });
  return (
    <AbsoluteFill style={{ background: "#0b0d12" }}>
      <AbsoluteFill style={{ filter: v > 0.01 ? `blur(${v * 14}px)` : undefined, transform: `translateX(${v * -60}px) scale(${1 + v * 0.06})` }}>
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
      <Numero t={t} a={L(19)} b={L(20) - 0.1} texto={`${Math.round(300 * liso(t, L(19), L(19) + 1.3))} mi`} sub="de alvéolos em cada pulmão" />
      <Numero t={t} a={L(24) + 0.1} b={L(25) - 0.1} texto="~70 m²" sub="de superfície" />
      <Fim t={t} />
      <Legenda t={t} />
      {/* Narração: Antônio do Edge (+10%); trilha: ACE-Step local (sons/trilha.py); efeitos: sons/efeitos.py */}
      <Audio src={staticFile("narracao.wav")} />
      <Audio src={staticFile("trilha.mp3")} volume={(f) => volumeTrilha(f / fps, PALAVRAS) * liso(f / fps, 0, 0.6) * (1 - liso(f / fps, DURACAO - 1.5, DURACAO))} />
      <Audio src={staticFile("sons.wav")} volume={0.5} />
    </AbsoluteFill>
  );
};
export const RemotionRoot: React.FC = () => <Composition id="Video" component={Video} durationInFrames={Math.round(DURACAO * 30)} fps={30} width={1080} height={1920} />;
