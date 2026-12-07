import { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, Composition, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { ThreeCanvas } from "@remotion/three";
import { useFrame, useThree } from "@react-three/fiber";
import { compositor3d, focar } from "../../../base/visual3d";
import { CEU_DIA, criarCeu, usarHdri } from "../../../base/ceu";
import { criarAgua } from "../../../base/agua";
import { Texturas, useTexturas } from "../../../base/texturas";
import { janela, liso } from "../../../base/mat";
import { INTER, SPACE } from "../../../base/tela";
import { CORTES, distanciaFoco, posicionarCamera } from "./camera";
import { volumeTrilha } from "../../../base/ritmo";
import { construirMundo } from "./mundo";
import { CENAS, DURACAO, PALAVRAS, POCOS, cenaEm, grupoEm } from "./tempo";
const L = (i: number) => CENAS[i];

// Plataforma de petróleo: Kerr-McGee no Golfo do México (1947) e o FPSO de hoje por dentro.
const FUNDO = ["#8fb8e0", "#8fb8e0", "#1a1428", "#a9c2da", "#bcd6ee"];
const CEU_MAR = { ...CEU_DIA, elevacao: 36, azimute: 90, rayleigh: 3.2, turbidez: 1.6 };
const Cena3D: React.FC<{ t: number; tx: Texturas }> = ({ t, tx }) => {
  const { gl, scene, camera, size } = useThree();
  const w = useMemo(() => construirMundo(), []);
  const ceu = useMemo(() => criarCeu(CEU_MAR, 700), []);
  const mar = useMemo(() => criarAgua(tx.normaisAgua!, { largura: 900, profundidade: 900, y: 0, cor: 0x1b5f86, resolucao: 512 }), [tx]);
  const composer = useMemo(() => {
    usarHdri(gl, scene, tx.hdr!);
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    return compositor3d(gl, scene, camera, size, 0.3);
  }, [gl, scene, camera, size]);
  const g = grupoEm(t);
  const mundoMar = g <= 1;
  scene.background = mundoMar ? null : new THREE.Color(FUNDO[g]);
  ceu.ceu.visible = mundoMar; mar.agua.visible = mundoMar;
  scene.fog = null;
  scene.environmentIntensity = g === 2 ? 0.35 : 0.55;
  gl.toneMappingExposure = g === 2 ? 0.95 : g === 3 ? 0.85 : 0.36;
  posicionarCamera(camera as THREE.PerspectiveCamera, t);
  ceu.acompanhar(camera);
  mar.agua.position.x = camera.position.x; mar.agua.position.z = camera.position.z;
  mar.atualizarAgua(t, false, ceu.solDir);
  w.atualizar(t, camera);
  focar(composer, distanciaFoco);
  useFrame(() => composer.render(), 1);
  return (
    <>
      <primitive object={w.raiz} />
      <primitive object={ceu.ceu} />
      <primitive object={mar.agua} />
    </>
  );
};

// ---------- Tela ----------
const contorno = "0 0 3px #0b0d12, 0 0 3px #0b0d12, 0 5px 0 #0b0d12, 0 8px 20px rgba(0,0,0,.6)";
const Gancho: React.FC<{ t: number }> = ({ t }) => {
  const op = 1 - liso(t, 1.8, 2.1);
  if (op <= 0) return null;
  return (
    <div style={{ position: "absolute", top: 200, left: 50, right: 50, textAlign: "center", opacity: op }}>
      <div style={{ fontFamily: SPACE, fontWeight: 700, fontSize: 88, lineHeight: 1.0, color: "#fff", textShadow: contorno }}>ELES FURARAM</div>
      <div style={{ fontFamily: SPACE, fontWeight: 700, fontSize: 100, lineHeight: 1.05, color: "#ffd23f", textShadow: contorno, transform: `scale(${1 + 0.06 * Math.sin(t * 6)})` }}>SEM VER TERRA</div>
    </div>
  );
};
type Chip = [number, number, string, string?, number?];
const CHIPS: Chip[] = [
  [L(1) + 0.3, L(2) - 0.2, "1947 · GOLFO DO MÉXICO", "#ffd23f", 52],
  [L(3) + 0.2, L(4) - 0.2, "17 KM DA COSTA", "#ffd23f"],
  [L(4) + 0.3, L(5) - 0.2, "SEM TERRA À VISTA", "#ff6a5a"],
  [L(5) + 0.3, L(6) - 0.2, "KERR-McGEE", "#ffd23f"],
  [L(6) + 0.3, L(7) - 0.2, "SÓ ~6 METROS DE ÁGUA", "#5ad1ff", 54],
  [L(7) + 0.3, L(9) - 0.2, "BARCO DE APOIO", "#e8eef8"],
  [L(9) + 0.2, L(11) - 0.2, "14 NOV 1947: POÇO PRONTO", "#3fdc66", 50],
  [L(11) + 0.3, L(12) - 0.2, "NASCE A PLATAFORMA NO MAR", "#ffd23f", 48],
  [L(12) + 0.3, L(13) - 0.2, "A PLATAFORMA DE HOJE", "#5ad1ff", 54],
  [L(13) + 0.3, L(14) - 0.2, "PRÉ-SAL: ATÉ 7.000 m", "#ffd23f", 56],
  [L(14) + 0.3, L(15) - 0.2, "CAMADA DE SAL: ~2.000 m", "#f0e6e0", 52],
  [L(15) + 0.3, L(16) - 0.2, "DO MAR ATÉ O ÓLEO: 7 KM", "#ffd23f", 50],
  [L(16) + 0.3, L(17) - 0.2, "FPSO: NAVIO ANCORADO", "#5ad1ff", 54],
  [L(17) + 0.3, L(18) - 0.2, "CORRENTES NO FUNDO", "#e8eef8"],
  [L(18) + 0.3, L(19) - 0.2, "UM TUBO ATÉ O POÇO", "#e8eef8"],
  [L(19) + 0.3, L(20) - 0.2, "ÓLEO + ÁGUA + GÁS", "#ffb300"],
  [L(20) + 0.3, L(21) - 0.2, "MÁQUINAS SEPARAM TUDO", "#5ad1ff", 54],
  [L(21) + 0.3, L(22) - 0.2, "TANQUES DE ÓLEO", "#ffb300"],
  [L(22) + 0.3, L(23) - 0.2, "NAVIO-TANQUE VEM BUSCAR", "#5ad1ff", 50],
  [L(23) + 0.3, L(24) - 0.2, "HELIPONTO", "#ffd23f"],
  [L(24) + 0.3, L(25) - 0.2, "COZINHA", "#3fdc66"],
  [L(25) + 0.3, L(26) - 0.2, "150 PESSOAS (P-70)", "#ffd23f", 56],
  [L(26) + 0.2, L(28) - 0.2, "225 MIL BARRIS POR DIA", "#ffb300", 54],
  [L(29) + 0.3, L(30) - 0.2, "PISCINAS OLÍMPICAS POR DIA", "#5ad1ff", 48],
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
const Dezessete: React.FC<{ t: number }> = ({ t }) => {
  const a = POCOS, b = CENAS[29] + 0.1;
  if (t < a || t > b) return null;
  const n = Math.round(14 * liso(t, a, a + 1.4));
  const op = janela(t, a, a + 0.2, b - 0.2, b);
  return (
    <div style={{ position: "absolute", top: 210, left: 0, right: 0, textAlign: "center", opacity: op }}>
      <div style={{ fontFamily: SPACE, fontWeight: 700, fontSize: 210, lineHeight: 1, color: "#ffffff", textShadow: contorno }}>{n}×</div>
      <div style={{ fontFamily: INTER, fontWeight: 700, fontSize: 54, color: "#ffd23f", textShadow: contorno }}>piscinas olímpicas</div>
    </div>
  );
};
const Fim: React.FC<{ t: number }> = ({ t }) => {
  const a = L(30) + 0.2;
  if (t < a) return null;
  const op = liso(t, a, a + 0.3);
  return (
    <div style={{ position: "absolute", top: 220, left: 0, right: 0, textAlign: "center", opacity: op }}>
      <div style={{ fontFamily: SPACE, fontWeight: 700, fontSize: 76, color: "#fff", textShadow: contorno }}>COMENTA</div>
      <div style={{ fontFamily: SPACE, fontWeight: 700, fontSize: 120, color: "#ffd23f", textShadow: contorno }}>POÇO</div>
    </div>
  );
};

const Video: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  const v = chicote(t);
  const tx = useTexturas({ hdr: true, agua: true });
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
      <Dezessete t={t} />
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
