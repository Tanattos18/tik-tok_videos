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

// Motor de moto em formato "história com gente" (24/11/2026): conflito no 1º segundo, personagens (Honda, Fujisawa),
// o "por dentro" como solução, número com comparação e final que volta ao começo.
// Na tela: 1 informação por vez, legenda grande no centro (1-2 palavras) e "chicote" em cada corte.

const CEU = ["#f5c58a", "#f2b57a", "#d9c9a8", "#cfe0f0", "#6d7787", "#aab3bd", "#161b27", "#161b27", "#161b27", "#161b27", "#161b27", "#2d3446", "#e8e0cc", "#cfe3f2", "#bfe3f5", "#e8e0cc", "#f5c58a"];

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
  const motor = k >= 6 && k <= 11;
  scene.environmentIntensity = motor ? 0.9 : 0.55;
  gl.toneMappingExposure = motor ? 1.0 : 0.95;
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
      <div style={{ fontFamily: SPACE, fontWeight: 700, fontSize: 104, lineHeight: 1.0, color: "#fff", textShadow: contorno }}>ELE PEDIU UMA MOTO</div>
      <div style={{ fontFamily: SPACE, fontWeight: 700, fontSize: 116, lineHeight: 1.05, color: "#ffd23f", textShadow: contorno, transform: `scale(${1 + 0.06 * Math.sin(t * 6)})` }}>DE UMA MÃO SÓ</div>
    </div>
  );
};
type Chip = [number, number, string, string?, number?];
const T = (p: string) => PALAVRAS.find((w) => w.text.toLowerCase().startsWith(p))!.start;
const CHIPS: Chip[] = [
  [CENAS[1] + 0.3, CENAS[2] - 0.2, "TÓQUIO · 1957"],
  [CENAS[2] + 0.5, CENAS[3] - 0.2, "TAKEO FUJISAWA · SÓCIO DA HONDA", "#12d6ff", 54],
  [CENAS[3] + 0.3, CENAS[4] - 0.2, "EMBREAGEM = MÃO ESQUERDA", "#ff6a5a", 58],
  [CENAS[4] + 0.3, CENAS[5] - 0.2, "SOICHIRO HONDA"],
  [CENAS[5] + 0.4, CENAS[6] - 0.1, "POR DENTRO DO MOTOR", "#e8eef8", 58],
  [T("aspira") - 0.15, T("comprime") - 0.05, "1 · ASPIRA", "#7fd0ff", 92],
  [T("comprime") - 0.05, T("explode") - 0.05, "2 · COMPRIME", "#ffd27a", 92],
  [T("explode") - 0.05, T("solta") - 0.05, "3 · EXPLODE", "#ff7a2a", 92],
  [T("solta") - 0.05, CENAS[7] - 0.1, "4 · ESCAPE", "#b9bfc8", 92],
  [CENAS[7] + 0.3, CENAS[8] - 0.2, "1 EXPLOSÃO A CADA 2 VOLTAS", "#ffb347", 56],
  [CENAS[8] + 0.3, CENAS[8] + 2.6, "EMBREAGEM AUTOMÁTICA", "#ff8a2a", 64],
  [CENAS[8] + 2.6, CENAS[9] - 0.2, "GIRA MAIS → TRAVA OS DISCOS", "#2fe07a", 54],
  [CENAS[9] + 0.3, CENAS[10] - 0.2, "CÂMBIO SEQUENCIAL", "#12d6ff"],
  [CENAS[10] + 0.3, CENAS[11] - 0.2, "CORRENTE → RODA TRASEIRA", "#ffd27a", 58],
  [T("dobro") - 0.2, CENAS[12] - 0.2, "MAIS QUE O DOBRO", "#ff8a2a", 72],
  [CENAS[12] + 0.3, CENAS[13] - 0.2, "SUPER CUB · 1958", "#ff6a5a"],
  [CENAS[14] + 0.3, CENAS[15] - 0.2, "≈ METADE DO BRASIL", "#3fdc66", 70],
  [CENAS[15] + 0.3, CENAS[16] - 0.2, "A MOTO MAIS PRODUZIDA DA HISTÓRIA", "#ffd23f", 50],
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
// Números grandes: 4,5 cv (cena 11) e 100 milhões (cena 13); marcha engatada (cena 9)
const Numero: React.FC<{ t: number; a: number; b: number; txt: string; sub: string; cor?: string }> = ({ t, a, b, txt, sub, cor = "#ffffff" }) => {
  if (t < a || t > b) return null;
  const op = janela(t, a, a + 0.2, b - 0.2, b);
  return (
    <div style={{ position: "absolute", top: 210, left: 0, right: 0, textAlign: "center", opacity: op }}>
      <div style={{ fontFamily: SPACE, fontWeight: 700, fontSize: txt.includes("MILH") ? 140 : 190, lineHeight: 1, color: cor, textShadow: contorno }}>{txt}</div>
      <div style={{ fontFamily: INTER, fontWeight: 700, fontSize: 52, color: "#ffd23f", textShadow: contorno }}>{sub}</div>
    </div>
  );
};
const Numeros: React.FC<{ t: number }> = ({ t }) => {
  const a = CENAS[11] + 0.3, d = T("dobro") - 0.3;
  const cv = (4.5 * liso(t - CENAS[11], 0.5, 3.2)).toFixed(1).replace(".", ",");
  const mi = Math.round(100 * liso(t - CENAS[13], 0.3, 3.7));
  const u = t - CENAS[9];
  const marcha = u < 1.4 ? "N" : u < 2.9 ? "1" : u < 4.4 ? "2" : "3";
  return (
    <>
      <Numero t={t} a={a} b={d} txt={`${cv} cv`} sub="a força da Super Cub" cor="#ff8a2a" />
      <Numero t={t} a={CENAS[13] + 0.2} b={CENAS[14] - 0.2} txt={`${mi} MILHÕES`} sub="de motos até 2017" cor="#e23a2e" />
      {cenaEm(t) === 9 && u > 1.0 ? <div style={{ position: "absolute", top: 400, left: 0, right: 0, textAlign: "center", fontFamily: SPACE, fontWeight: 700, fontSize: 150, color: "#12d6ff", textShadow: contorno }}>{marcha}ª</div> : null}
    </>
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
  const a = DURACAO - 1.6;
  if (t < a) return null;
  const op = liso(t, a, a + 0.3);
  return (
    <div style={{ position: "absolute", top: 220, left: 0, right: 0, textAlign: "center", opacity: op }}>
      <div style={{ fontFamily: SPACE, fontWeight: 700, fontSize: 76, color: "#fff", textShadow: contorno }}>O MOTOR DA MOTO</div>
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
