import { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, Composition, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { ThreeCanvas } from "@remotion/three";
import { useFrame, useThree } from "@react-three/fiber";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { compositor3d, focar } from "../../../../akylla/base/visual3d";
import { janela, liso } from "../../../../akylla/base/mat";
import { SPACE } from "../../../../akylla/base/tela";
import { CORTES, distanciaFoco, posicionarCamera } from "./camera";
import { construirMundo } from "./mundo";
import { CENAS, DURACAO, PALAVRAS, anoEm, cenaEm } from "./tempo";

// Gastar 1 bilhão a R$ 1.000 por dia (Tamanho de Tudo, formato "história com gente"): Seu Zé e 2.738 anos de história.
const CEU = ["#a9d3ee", "#e8dcc0", "#e8dcc0", "#e8dcc0", "#a9d3ee", "#a9d3ee", "#b6dcf7", "#9fd0f5", "#9fd0f5", "#a9d3ee", "#a9d3ee", "#e8dcc0"];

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
  scene.environmentIntensity = 0.55;
  gl.toneMappingExposure = 0.95;
  posicionarCamera(camera as THREE.PerspectiveCamera, t);
  w.atualizar(t, camera);
  focar(composer, distanciaFoco);
  useFrame(() => composer.render(), 1);
  return <primitive object={w.raiz} />;
};

const contorno = "0 0 3px #0b0d12, 0 0 3px #0b0d12, 0 5px 0 #0b0d12, 0 8px 20px rgba(0,0,0,.6)";
const Gancho: React.FC<{ t: number }> = ({ t }) => {
  const op = 1 - liso(t, 2.3, 2.6);
  if (op <= 0) return null;
  return (
    <div style={{ position: "absolute", top: 200, left: 50, right: 50, textAlign: "center", opacity: op }}>
      <div style={{ fontFamily: SPACE, fontWeight: 700, fontSize: 86, lineHeight: 1.0, color: "#fff", textShadow: contorno }}>1 BILHÃO, R$ 1.000/DIA</div>
      <div style={{ fontFamily: SPACE, fontWeight: 700, fontSize: 84, lineHeight: 1.05, color: "#ffd23f", textShadow: contorno, transform: `scale(${1 + 0.06 * Math.sin(t * 6)})` }}>QUANTOS ANOS DURA?</div>
    </div>
  );
};
// Chips (1 informação por vez): [início, fim, texto, cor, tamanho]
type Chip = [number, number, string, string?, number?];
const CHIPS: Chip[] = [
  [CENAS[0] + 2.8, CENAS[0] + 3.9, "R$ 1.000.000.000", "#7fe39a", 60],
  [CENAS[0] + 4.0, CENAS[1] - 0.1, "GASTA R$ 1.000 POR DIA", "#ffd23f", 54],
  [CENAS[1] + 0.3, CENAS[2] - 0.2, "NA IMAGINAÇÃO", "#8fd0ff", 52],
  [CENAS[3] + 0.3, CENAS[4] - 0.2, "1.000.000 DE DIAS", "#ffffff", 60],
  [CENAS[10] + 5.0, CENAS[11] - 0.2, "27 SÉCULOS", "#ffd23f", 70],
  [CENAS[11] + 0.3, DURACAO - 1.7, "R$ 1.000 POR HORA?", "#ff8a6a", 56],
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
// Resultado: 2.738 anos chega ao valor junto da fala
const Anos: React.FC<{ t: number }> = ({ t }) => {
  const a = CENAS[2], b = CENAS[3] - 0.2;
  if (t < a || t > b) return null;
  const n = Math.round(2738 * liso(t, a + 0.5, a + 2.2));
  return (
    <div style={{ position: "absolute", top: 330, left: 0, right: 0, textAlign: "center", opacity: janela(t, a, a + 0.2, b - 0.2, b) }}>
      <div style={{ fontFamily: SPACE, fontWeight: 700, fontSize: 210, lineHeight: 1, color: "#fff", textShadow: contorno }}>{n.toLocaleString("pt-BR")}</div>
      <div style={{ fontFamily: SPACE, fontWeight: 700, fontSize: 70, color: "#ffd23f", textShadow: contorno }}>anos</div>
    </div>
  );
};
// Linha do tempo: ano da história e barra de quanto já foi gasto (1 informação grande por vez, no topo)
const Tempo: React.FC<{ t: number }> = ({ t }) => {
  const a = CENAS[4] + 0.4, b = CENAS[9] + 3.5;
  if (t < a || t > b) return null;
  const ano = Math.round(anoEm(t)), pct = Math.min(1, (anoEm(t) + 712) / 2738);
  const rotulo = ano <= 0 ? `${Math.abs(ano) || 1} a.C.` : `${ano}`;
  const gasto = Math.round(pct * 1000);
  return (
    <div style={{ position: "absolute", top: 200, left: 60, right: 60, textAlign: "center", opacity: janela(t, a, a + 0.3, b - 0.3, b) }}>
      <div style={{ fontFamily: SPACE, fontWeight: 700, fontSize: 130, lineHeight: 1, color: "#fff", textShadow: contorno }}>{rotulo}</div>
      <div style={{ margin: "14px auto 0", width: 780, height: 34, borderRadius: 17, background: "rgba(11,13,18,.75)", overflow: "hidden", border: "3px solid rgba(255,255,255,.85)" }}>
        <div style={{ width: `${pct * 100}%`, height: "100%", background: "linear-gradient(90deg,#8b3dff,#3b6bff,#12d6ff)" }} />
      </div>
      <div style={{ fontFamily: SPACE, fontWeight: 700, fontSize: 56, color: "#ffd23f", textShadow: contorno, marginTop: 8 }}>{gasto >= 1000 ? "R$ 1 bilhão gasto" : `R$ ${gasto} milhões gastos`}</div>
    </div>
  );
};
const Fim: React.FC<{ t: number }> = ({ t }) => {
  const a = DURACAO - 1.6;
  if (t < a) return null;
  return (
    <div style={{ position: "absolute", top: 220, left: 0, right: 0, textAlign: "center", opacity: liso(t, a, a + 0.3) }}>
      <div style={{ fontFamily: SPACE, fontWeight: 700, fontSize: 76, color: "#fff", textShadow: contorno }}>TAMANHO DE TUDO</div>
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
      <Anos t={t} />
      <Tempo t={t} />
      <Fim t={t} />
      <Legenda t={t} />
      <Audio src={staticFile("narracao.wav")} />
      <Audio src={staticFile("trilha.mp3")} volume={(f) => 0.16 * liso(f / fps, 0, 0.6) * (1 - liso(f / fps, DURACAO - 1.5, DURACAO))} />
      <Audio src={staticFile("sons.wav")} volume={0.5} />
    </AbsoluteFill>
  );
};
export const RemotionRoot: React.FC = () => <Composition id="Video" component={Video} durationInFrames={Math.round(DURACAO * 30)} fps={30} width={1080} height={1920} />;
