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
import { CENAS, DURACAO, PALAVRAS, cenaEm } from "./tempo";

// Quanta água um chuveiro gasta numa vida de banhos (Tamanho de Tudo, formato "história com gente"): Dona Cida e 75 anos de banho.
const BANHO = "#cfeaf2", GRAMA = "#a9d3ee", PISC = "#b6dcf7";
const CEU = [BANHO, BANHO, BANHO, GRAMA, GRAMA, GRAMA, GRAMA, GRAMA, GRAMA, PISC, PISC, PISC, BANHO, BANHO, PISC, PISC, BANHO];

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
  composer.passes[1].enabled = ![0, 1, 2, 12, 13, 16].includes(k); // a oclusão de ambiente deixa manchas nas paredes lisas do banheiro
  scene.background = new THREE.Color(CEU[k]);
  scene.fog = null;
  scene.environmentIntensity = 0.55;
  gl.toneMappingExposure = [9, 10, 11, 14, 15].includes(k) ? 0.78 : 0.95;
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
      <div style={{ fontFamily: SPACE, fontWeight: 700, fontSize: 86, lineHeight: 1.0, color: "#fff", textShadow: contorno }}>BANHO DE 15 MIN, 75 ANOS</div>
      <div style={{ fontFamily: SPACE, fontWeight: 700, fontSize: 84, lineHeight: 1.05, color: "#ffd23f", textShadow: contorno, transform: `scale(${1 + 0.06 * Math.sin(t * 6)})` }}>QUANTA ÁGUA?</div>
    </div>
  );
};
// Chips (1 informação por vez): [início, fim, texto, cor, tamanho]
type Chip = [number, number, string, string?, number?];
const CHIPS: Chip[] = [
  [CENAS[1] + 0.3, CENAS[2] - 0.2, "1 BANHO = 15 MINUTOS", "#ffd23f", 54],
  [CENAS[2] + 0.5, CENAS[3] - 0.2, "135 LITROS", "#8fd0ff", 78],
  [CENAS[3] + 0.3, CENAS[4] - 0.2, "1 CAIXA = 7 BANHOS", "#ffffff", 56],
  [CENAS[4] + 0.3, CENAS[5] - 0.2, "1 ANO = 49 CAIXAS", "#ffd23f", 56],
  [CENAS[5] + 0.3, CENAS[6] - 0.2, "10 ANOS = 493 CAIXAS", "#ffd23f", 52],
  [CENAS[6] + 0.3, CENAS[7] - 0.2, "40 ANOS = 2.000 CAIXAS", "#ffd23f", 50],
  [CENAS[9] + 0.3, CENAS[10] - 0.2, "PISCINA OLÍMPICA = 2,5 MILHÕES DE LITROS", "#8fd0ff", 44],
  [CENAS[10] + 0.4, CENAS[11] - 0.2, "1 PISCINA + METADE", "#ffd23f", 62],
  [CENAS[11] + 0.2, CENAS[12] - 0.2, "SÓ NA IMAGINAÇÃO", "#8fd0ff", 56],
  [CENAS[12] + 0.2, CENAS[13] - 0.2, "ESTIMATIVAS VARIAM", "#ffffff", 54],
  [CENAS[13] + 0.2, CENAS[14] - 0.2, "5 MIN + REGISTRO FECHADO", "#7fe39a", 50],
  [CENAS[14] + 0.3, CENAS[15] - 0.2, "MEIA PISCINA", "#7fe39a", 78],
  [CENAS[15] + 0.3, CENAS[15] + 2.3, "UMA VIDA DE BANHOS", "#ffffff", 58],
  [CENAS[15] + 2.4, CENAS[16] - 0.1, "1,5 PISCINA OLÍMPICA", "#ffd23f", 62],
  [CENAS[16] + 0.3, DURACAO - 1.7, "E O BANHO DE HOJE?", "#ff8a6a", 58],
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
// Resultado: 3.700.000 litros chega ao valor junto da fala ("três milhões e setecentos mil litros")
const Litros: React.FC<{ t: number }> = ({ t }) => {
  const a = CENAS[8], b = CENAS[9] - 0.2;
  if (t < a || t > b) return null;
  const n = Math.round(3698000 * liso(t, a + 0.6, a + 3.7));
  return (
    <div style={{ position: "absolute", top: 290, left: 60, right: 60, textAlign: "center", opacity: janela(t, a, a + 0.2, b - 0.2, b), background: "rgba(11,13,18,.72)", borderRadius: 40, padding: "14px 0 18px" }}>
      <div style={{ fontFamily: SPACE, fontWeight: 700, fontSize: 140, lineHeight: 1, color: "#fff", textShadow: contorno }}>{n.toLocaleString("pt-BR")}</div>
      <div style={{ fontFamily: SPACE, fontWeight: 700, fontSize: 70, color: "#8fd0ff", textShadow: contorno }}>litros em 75 anos</div>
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
      <Litros t={t} />
      <Fim t={t} />
      <Legenda t={t} />
      <Audio src={staticFile("narracao.wav")} />
      <Audio src={staticFile("trilha.mp3")} volume={(f) => 0.16 * liso(f / fps, 0, 0.6) * (1 - liso(f / fps, DURACAO - 1.5, DURACAO))} />
      <Audio src={staticFile("sons.wav")} volume={0.5} />
    </AbsoluteFill>
  );
};
export const RemotionRoot: React.FC = () => <Composition id="Video" component={Video} durationInFrames={Math.round(DURACAO * 30)} fps={30} width={1080} height={1920} />;
