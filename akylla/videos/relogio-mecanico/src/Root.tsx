import { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, Composition, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { ThreeCanvas } from "@remotion/three";
import { useFrame, useThree } from "@react-three/fiber";
import { compositor3d, focar } from "../../../base/visual3d";
import { criarCeu, usarHdri } from "../../../base/ceu";
import { Texturas, useTexturas } from "../../../base/texturas";
import { janela, liso } from "../../../base/mat";
import { INTER, SPACE } from "../../../base/tela";
import { CORTES, distanciaFoco, posicionarCamera } from "./camera";
import { volumeTrilha } from "../../../base/ritmo";
import { construirMundo } from "./mundo";
import { CENAS, DURACAO, PALAVRAS, grupoEm } from "./tempo";
const L = (i: number) => CENAS[i];

// Relógio mecânico em formato "história com gente": naufrágio de 1707, o prêmio da longitude, John Harrison e o relógio por dentro.
const CEU = ["#141c36", "#141c36", "#c9b79a", "#7d3b3b", "#b5c4b0", "#9cc6f5", "#1d2a44", "#9cc6f5"];
const CEU_MAR = { elevacao: 35, azimute: 200, turbidez: 2.5, rayleigh: 2.4, mie: 0.003, mieG: 0.8 };
const Cena3D: React.FC<{ t: number; tx: Texturas }> = ({ t, tx }) => {
  const { gl, scene, camera, size } = useThree();
  const w = useMemo(() => construirMundo(), []);
  const ceu = useMemo(() => criarCeu(CEU_MAR, 700), []);
  const composer = useMemo(() => {
    usarHdri(gl, scene, tx.hdr!);
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    return compositor3d(gl, scene, camera, size, 0.3);
  }, [gl, scene, camera, size]);
  const g = grupoEm(t);
  const diaMar = g === 5;
  scene.background = diaMar ? null : new THREE.Color(CEU[g]);
  ceu.ceu.visible = diaMar;
  ceu.acompanhar(camera);
  scene.fog = g === 0 || g === 1 ? new THREE.FogExp2(new THREE.Color("#141c36"), 0.012) : null;
  scene.environmentIntensity = g === 6 ? 0.55 : g === 0 || g === 1 ? 0.35 : 0.55;
  gl.toneMappingExposure = diaMar ? 0.5 : g === 6 ? 0.85 : 0.95;
  posicionarCamera(camera as THREE.PerspectiveCamera, t);
  w.atualizar(t, camera);
  focar(composer, distanciaFoco);
  useFrame(() => composer.render(), 1);
  return (
    <>
      <primitive object={w.raiz} />
      <primitive object={ceu.ceu} />
    </>
  );
};

// ---------- Tela ----------
const contorno = "0 0 3px #0b0d12, 0 0 3px #0b0d12, 0 5px 0 #0b0d12, 0 8px 20px rgba(0,0,0,.6)";
const Gancho: React.FC<{ t: number }> = ({ t }) => {
  const op = 1 - liso(t, 3.5, 3.9);
  if (op <= 0) return null;
  return (
    <div style={{ position: "absolute", top: 200, left: 50, right: 50, textAlign: "center", opacity: op }}>
      <div style={{ fontFamily: SPACE, fontWeight: 700, fontSize: 104, lineHeight: 1.0, color: "#fff", textShadow: contorno }}>UM NAVIO PERDIDO</div>
      <div style={{ fontFamily: SPACE, fontWeight: 700, fontSize: 116, lineHeight: 1.05, color: "#ffd23f", textShadow: contorno, transform: `scale(${1 + 0.06 * Math.sin(t * 6)})` }}>ATÉ 2.000 MORTOS</div>
    </div>
  );
};
type Chip = [number, number, string, string?, number?];
const CHIPS: Chip[] = [
  [L(2) + 0.3, L(3) + 1.0, "1707 · ILHAS SCILLY", "#ffd23f"],
  [L(3) + 1.2, L(5) - 0.2, "QUASE 2.000 MARINHEIROS", "#ff6a5a", 56],
  [L(5) + 0.3, L(7) - 0.2, "ONDE ESTOU NO MAR?", "#ffd23f"],
  [L(7) + 0.3, L(9) - 0.2, "£ 20.000 DE PRÊMIO", "#ffd23f"],
  [L(9) + 0.3, L(11) - 0.2, "JOHN HARRISON · CARPINTEIRO", "#e6d8b8", 52],
  [L(11) + 0.3, L(13) - 0.2, "DÉCADAS DE TRABALHO", "#e6d8b8"],
  [L(13) + 0.3, L(15) - 0.2, "ATLÂNTICO · 1761", "#7fc8ff"],
  [L(15) + 0.3, L(16) - 0.2, "ERRO: ~5 SEGUNDOS", "#3fdc66"],
  [L(18) + 0.3, L(19) - 0.2, "MOLA: GUARDA A FORÇA", "#5ad1ff"],
  [L(19) + 0.3, L(20) - 0.2, "FITA DE AÇO ENROLADA", "#5ad1ff"],
  [L(20) + 0.3, L(22) - 0.2, "ENGRENAGENS", "#e8eef8"],
  [L(22) + 0.3, L(23) - 0.2, "SOLTA DE UMA VEZ?", "#ff6a5a"],
  [L(23) + 0.3, L(25) - 0.2, "ESCAPE: UM DENTE POR VEZ", "#ffd38a", 56],
  [L(25) + 0.3, L(27) - 0.2, "BALANÇO: 5 A 8 VEZES POR SEGUNDO", "#ffd38a", 50],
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
// Contador de batidas por dia e os cinco Maracanãs
const Contador: React.FC<{ t: number }> = ({ t }) => {
  const a = L(27), b = L(29) - 0.2;
  if (t < a || t > b) return null;
  const n = Math.round(432 * liso(t, a, a + 1.6));
  const op = janela(t, a, a + 0.2, b - 0.2, b);
  return (
    <div style={{ position: "absolute", top: 210, left: 0, right: 0, textAlign: "center", opacity: op }}>
      <div style={{ fontFamily: SPACE, fontWeight: 700, fontSize: 190, lineHeight: 1, color: "#ffffff", textShadow: contorno }}>{n} MIL</div>
      <div style={{ fontFamily: INTER, fontWeight: 700, fontSize: 54, color: "#ffd23f", textShadow: contorno }}>batidas por dia</div>
    </div>
  );
};
const Maracanas: React.FC<{ t: number }> = ({ t }) => {
  const a = L(29) + 0.1, b = L(31) - 0.2;
  if (t < a || t > b) return null;
  const n = Math.min(5, Math.floor((t - a) / 0.35) + 1);
  const op = janela(t, a, a + 0.2, b - 0.2, b);
  return (
    <div style={{ position: "absolute", top: 210, left: 0, right: 0, textAlign: "center", opacity: op }}>
      <div style={{ fontFamily: SPACE, fontWeight: 700, fontSize: 190, lineHeight: 1, color: "#ffffff", textShadow: contorno }}>{n}×</div>
      <div style={{ fontFamily: INTER, fontWeight: 700, fontSize: 54, color: "#ffd23f", textShadow: contorno }}>Maracanã lotado</div>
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
  const a = L(31) + 0.4;
  if (t < a) return null;
  const op = liso(t, a, a + 0.3);
  return (
    <div style={{ position: "absolute", top: 220, left: 0, right: 0, textAlign: "center", opacity: op }}>
      <div style={{ fontFamily: SPACE, fontWeight: 700, fontSize: 76, color: "#fff", textShadow: contorno }}>COMENTA</div>
      <div style={{ fontFamily: SPACE, fontWeight: 700, fontSize: 60, background: "linear-gradient(90deg,#8b3dff,#3b6bff,#12d6ff)", WebkitBackgroundClip: "text", color: "transparent" }}>TEMPO</div>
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
      <Contador t={t} />
      <Maracanas t={t} />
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
