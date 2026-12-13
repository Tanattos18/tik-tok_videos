import { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, Composition, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { ThreeCanvas } from "@remotion/three";
import { useFrame, useThree } from "@react-three/fiber";
import { compositor3d, focar } from "../../../base/visual3d";
import { CEU_DIA, criarCeu, usarHdri } from "../../../base/ceu";
import { volumeTrilha } from "../../../base/ritmo";
import { Texturas, useTexturas } from "../../../base/texturas";
import { janela, liso } from "../../../base/mat";
import { SPACE } from "../../../base/tela";
import { CORTES, distanciaFoco, posicionarCamera } from "./camera";
import { construirMundo } from "./mundo";
import { DURACAO, PALAVRAS, cenaEm } from "./tempo";

// Caixa-preta em formato "história com gente": contradição no 1º quadro, o voo AF447, o sinal que falhou, o "por dentro" e o loop.
const CEU = ["#8ec1ee", "#04121f", "#8ec1ee", "#8ec1ee", "#6a7480", "#04121f", "#8fa4c8", "#8fa4c8", "#6a7078", "#1b1d24", "#04121f", "#04121f", "#8ec1ee"];
const TEM_CEU = (_k: number) => false; // céu físico estourava de branco: fundo azul liso
const SUB = (k: number) => k === 1 || k === 5 || k === 10 || k === 11;
const Cena3D: React.FC<{ t: number; tx: Texturas }> = ({ t, tx }) => {
  const { gl, scene, camera, size } = useThree();
  const w = useMemo(() => construirMundo(), []);
  const ceu = useMemo(() => criarCeu(CEU_DIA, 700), []);
  const composer = useMemo(() => {
    usarHdri(gl, scene, tx.hdr!);
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    return compositor3d(gl, scene, camera, size, 0.3);
  }, [gl, scene, camera, size]);
  const k = cenaEm(t);
  scene.background = TEM_CEU(k) ? null : new THREE.Color(CEU[k]);
  ceu.ceu.visible = TEM_CEU(k);
  scene.fog = null;
  scene.environmentIntensity = k === 9 ? 0.25 : SUB(k) ? 0.3 : 0.5;
  gl.toneMappingExposure = TEM_CEU(k) ? 0.62 : k === 9 ? 0.9 : SUB(k) ? 1.1 : 0.95;
  posicionarCamera(camera as THREE.PerspectiveCamera, t);
  ceu.acompanhar(camera);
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
const GanchoTxt: React.FC<{ op: number; t: number }> = ({ op, t }) => (
  <div style={{ position: "absolute", top: 200, left: 50, right: 50, textAlign: "center", opacity: op }}>
    <div style={{ fontFamily: SPACE, fontWeight: 700, fontSize: 108, lineHeight: 1.0, color: "#fff", textShadow: contorno }}>2 ANOS NO MAR.</div>
    <div style={{ fontFamily: SPACE, fontWeight: 700, fontSize: 124, lineHeight: 1.05, color: "#ffd23f", textShadow: contorno, transform: `scale(${1 + 0.05 * Math.sin(t * 6)})` }}>E FUNCIONOU?</div>
  </div>
);
const Gancho: React.FC<{ t: number }> = ({ t }) => {
  const op = Math.max(1 - liso(t, 2.5, 2.8), liso(t, DURACAO - 1.0, DURACAO - 0.8));
  return op > 0 ? <GanchoTxt op={op} t={t} /> : null;
};
type Chip = [number, number, string, string?, number?];
const CHIPS: Chip[] = [
  [2.98, 4.25, "QUASE 2 ANOS NO FUNDO", "#7fd0ff"],
  [4.5, 6.0, "1º DE JUNHO DE 2009", "#ffb35a"],
  [6.1, 7.8, "SUMIU DO RADAR", "#ff6a5a"],
  [8.0, 9.6, "UM MÊS DE BUSCA", "#7fd0ff"],
  [9.7, 11.6, "SÓ SILÊNCIO", "#e8eef8"],
  [11.85, 14.0, "O SINAL FALHOU", "#ff6a5a"],
  [14.3, 16.4, "ROBÔS NO ESCURO", "#ffd23f"],
  [16.5, 18.1, "3.900 m: MAIS QUE O PICO DA NEBLINA", "#7fd0ff", 48],
  [18.35, 20.7, "POR DENTRO DA CAIXA", "#e8eef8"],
  [20.85, 21.65, "A MEMÓRIA", "#6fe08a"],
  [21.7, 22.8, "COFRE DE AÇO", "#c3ccd8"],
  [22.85, 24.2, "ISOLANTE EM VOLTA", "#f1d98a"],
  [24.3, 26.0, "PANCADA: 3.400 G", "#ff8a3c", 72],
  [26.05, 28.0, "1.100 °C · 1 HORA", "#ff8a3c", 80],
  [28.1, 29.7, "O SINAL É O PLANO B", "#7fe8ff"],
  [29.8, 31.4, "BATERIA: ~1 MÊS", "#ffd23f"],
  [31.5, 34.9, "LARANJA PRA SER ACHADA", "#ff8a3c"],
  [35.0, DURACAO - 1.1, "COMENTA: LARANJA", "#ffd23f", 80],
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
        <span key={i} style={{ fontFamily: SPACE, fontWeight: 700, fontSize: 104, color: t >= p.start ? "#ffd23f" : "#ffffff", textShadow: contorno, textTransform: "uppercase" }}>{p.text.replace(/[,.:!?]$/, "")}</span>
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
      <Legenda t={t} />
      {/* Narração: Antônio do Edge (+10%); trilha: ACE-Step local (sons/trilha.py); efeitos: sons/efeitos.py */}
      <Audio src={staticFile("narracao.wav")} />
      <Audio src={staticFile("trilha.mp3")} volume={(f) => volumeTrilha(f / fps, PALAVRAS) * liso(f / fps, 0, 0.6) * (1 - liso(f / fps, DURACAO - 1.0, DURACAO))} />
      <Audio src={staticFile("sons.wav")} volume={0.5} />
    </AbsoluteFill>
  );
};
export const RemotionRoot: React.FC = () => <Composition id="Video" component={Video} durationInFrames={Math.round(DURACAO * 30)} fps={30} width={1080} height={1920} />;
