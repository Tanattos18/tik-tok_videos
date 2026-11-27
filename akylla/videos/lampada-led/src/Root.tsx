import { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, Composition, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { ThreeCanvas } from "@remotion/three";
import { useFrame, useThree } from "@react-three/fiber";
import { compositor3d, focar } from "../../../base/visual3d";
import { CEU_DIA, criarCeu, usarHdri } from "../../../base/ceu";
import { Texturas, useTexturas } from "../../../base/texturas";
import { janela, liso } from "../../../base/mat";
import { SPACE } from "../../../base/tela";
import { volumeTrilha } from "../../../base/ritmo";
import { CORTES, distanciaFoco, posicionarCamera } from "./camera";
import { construirMundo } from "./mundo";
import { CENAS, DURACAO, PALAVRAS, cenaEm } from "./tempo";

// Lâmpada LED em formato "história com gente": Shuji Nakamura e o LED azul (conflito no 1º segundo), o chip por dentro
// como reviravolta, comparação 9 W x 60 W e final que volta ao começo. 1 informação por vez, legenda grande, chicote nos cortes.

const CEU = ["#cfd8e4", "#9fd0f0", "#262c3c", "#0e1020", "#d8d0bc", "#1b2238", "#d8d0bc", "#6a4a32", "#2b3350", "#10162a", "#10162a", "#10162a", "#2a2a36", "#2b3350", "#1b2238", "#cfd8e4"];
const RUA = (k: number) => k === 1; // céu físico só no exterior da Nichia
const Cena3D: React.FC<{ t: number; tx: Texturas }> = ({ t, tx }) => {
  const { gl, scene, camera, size } = useThree();
  const w = useMemo(() => construirMundo(), []);
  const ceu = useMemo(() => criarCeu(CEU_DIA, 700), []); // camera.far = 400: a caixa do céu (metade 350) cabe
  const composer = useMemo(() => {
    usarHdri(gl, scene, tx.hdr!); // luz ambiente e reflexos do céu nublado (antes: RoomEnvironment)
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    return compositor3d(gl, scene, camera, size, 0.3);
  }, [gl, scene, camera, size]);
  const k = cenaEm(t);
  scene.background = RUA(k) ? null : new THREE.Color(CEU[k]);
  ceu.ceu.visible = RUA(k);
  ceu.acompanhar(camera);
  scene.fog = RUA(k) ? new THREE.FogExp2(new THREE.Color("#cfe0ee"), 0.0015) : null;
  scene.environmentIntensity = [2, 3, 5, 9, 10, 11, 12].includes(k) ? 0.3 : 0.6;
  gl.toneMappingExposure = RUA(k) ? 0.7 : [8, 9, 10, 11, 12].includes(k) ? 0.85 : 0.95;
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
      <div style={{ fontFamily: SPACE, fontWeight: 700, fontSize: 104, lineHeight: 1.0, color: "#fff", textShadow: contorno }}>INVENTOU A LUZ</div>
      <div style={{ fontFamily: SPACE, fontWeight: 700, fontSize: 116, lineHeight: 1.05, color: "#ffd23f", textShadow: contorno, transform: `scale(${1 + 0.06 * Math.sin(t * 6)})` }}>SÓ US$ 200</div>
    </div>
  );
};
type Chip = [number, number, string, string?, number?];
const C = CENAS;
const CHIPS: Chip[] = [
  [C[1] + 0.3, C[1] + 1.7, "JAPÃO · ANOS 90"],
  [C[1] + 2.1, C[1] + 3.4, "SHUJI NAKAMURA", "#ffd23f"],
  [C[1] + 3.9, C[2] - 0.2, "EMPRESA PEQUENA: NICHIA"],
  [C[2] + 0.3, C[2] + 2.0, "LED VERMELHO E VERDE", "#ff8a8a"],
  [C[2] + 2.3, C[3] - 0.2, "FALTAVA O AZUL", "#7fb0ff"],
  [C[3] + 0.2, C[4] - 0.2, "SEM AZUL, SEM BRANCO", "#12d6ff", 58],
  [C[4] + 0.2, C[4] + 1.5, "OS CHEFES: PARE", "#ff6a5a"],
  [C[4] + 1.7, C[5] - 0.2, "ELE CONTINUOU", "#3fdc66"],
  [C[5] + 0.3, C[5] + 2.0, "1993", "#ffd23f"],
  [C[5] + 2.2, C[6] - 0.2, "PRIMEIRO LED AZUL FORTE", "#7fb0ff", 56],
  [C[6] + 0.3, C[6] + 1.7, "A EMPRESA FATUROU ALTO", "#ffd23f", 54],
  [C[6] + 1.9, C[7] - 0.2, "ELE: ¥ 20.000", "#ff6a5a"],
  [C[7] + 0.3, C[7] + 1.7, "PROCESSOU A NICHIA"],
  [C[7] + 2.0, C[7] + 3.5, "ACORDO: US$ 8 MILHÕES", "#3fdc66", 54],
  [C[7] + 3.9, C[8] - 0.2, "NOBEL DE FÍSICA 2014", "#ffd23f", 56],
  [C[8] + 0.2, C[9] - 0.2, "A LÂMPADA LED", "#ffd23f"],
  [C[9] + 0.3, C[9] + 1.8, "UM CHIP MINÚSCULO", "#7fb0ff"],
  [C[9] + 2.0, C[10] - 0.2, "A CORRENTE ATRAVESSA", "#ffd23f"],
  [C[10] + 0.3, C[10] + 2.3, "ELÉTRON CAI DE NÍVEL", "#ffb347", 58],
  [C[10] + 2.6, C[11] - 0.2, "CADA QUEDA SOLTA LUZ", "#7fb0ff", 58],
  [C[11] + 0.3, C[11] + 2.2, "O CHIP SOLTA AZUL", "#7fb0ff"],
  [C[11] + 2.4, C[12] - 0.2, "CAMADA AMARELA = BRANCA", "#ffd23f", 54],
  [C[12] + 0.3, C[12] + 2.0, "FILAMENTO: FIO QUENTE", "#ff8a3c", 58],
  [C[12] + 2.3, C[13] - 0.2, "QUASE TUDO VIRA CALOR", "#ff6a5a", 58],
  [C[13] + 0.3, C[13] + 1.6, "LED: 9 WATTS", "#12d6ff"],
  [C[13] + 1.9, C[14] - 0.2, "= FILAMENTO: 60 WATTS", "#ff8a3c", 58],
  [C[14] + 0.2, C[15] - 0.2, "MENOS DE 1/6 DA ENERGIA", "#3fdc66", 56],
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
        <span key={i} style={{ fontFamily: SPACE, fontWeight: 700, fontSize: 104, color: t >= p.start ? "#ffd23f" : "#ffffff", textShadow: contorno, WebkitTextStroke: "3px #0b0d12", textTransform: "uppercase" }}>{p.text.replace(/[,.:!?]$/, "")}</span>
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
  const a = CENAS[15];
  if (t < a + 0.1) return null;
  const op = liso(t, a + 0.1, a + 0.4) * (1 - liso(t, DURACAO - 0.5, DURACAO - 0.2));
  return (
    <div style={{ position: "absolute", top: 220, left: 0, right: 0, textAlign: "center", opacity: op }}>
      <div style={{ fontFamily: SPACE, fontWeight: 700, fontSize: 70, color: "#fff", textShadow: contorno }}>COMENTA</div>
      <div style={{ fontFamily: SPACE, fontWeight: 700, fontSize: 130, color: "#ffd23f", textShadow: contorno, transform: `scale(${1 + 0.05 * Math.sin(t * 7)})` }}>AZUL</div>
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
      <AbsoluteFill style={{ filter: v > 0.01 ? `blur(${v * 4}px)` : undefined, transform: `translateX(${v * -18}px)` }}>
        {tx && (
          <ThreeCanvas width={width} height={height} style={{ position: "absolute" }} shadows gl={{ antialias: true }}>
            <Cena3D t={t} tx={tx} />
          </ThreeCanvas>
        )}
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 58%, rgba(0,0,0,.35) 100%)" }} />
      <Linhas v={v * 0.35} />
      <Gancho t={t} />
      <Chips t={t} />
      <Fim t={t} />
      <Legenda t={t} />
      {/* Narração: Antônio do Edge (+10%); trilha: ACE-Step local (sons/trilha.py); efeitos: sons/efeitos.py */}
      <Audio src={staticFile("narracao.wav")} />
      <Audio src={staticFile("trilha.mp3")} volume={(f) => volumeTrilha(f / fps, PALAVRAS, 0.22, 1.6, -0.1) * liso(f / fps, 0, 0.3) * (1 - liso(f / fps, DURACAO - 1.2, DURACAO))} />
      <Audio src={staticFile("sons.wav")} volume={0.5} />
    </AbsoluteFill>
  );
};
export const RemotionRoot: React.FC = () => <Composition id="Video" component={Video} durationInFrames={Math.round(DURACAO * 30)} fps={30} width={1080} height={1920} />;
