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

// Cinto de segurança em formato "história com gente": Nils Bohlin e a patente de graça (conflito no 1º segundo), o retrator por dentro
// (esfera, trava e roda dentada) como reviravolta, 1 milhão de vidas e final que volta ao começo. 1 informação por vez, legenda grande, chicote nos cortes.

const CEU = ["#cfd8e4", "#9fd0f0", "#d8d0bc", "#d8d0bc", "#bfe0f0", "#bfe0f0", "#9fd0f0", "#bfe0f0", "#1b2238", "#232c46", "#232c46", "#1b2238", "#d8d0bc", "#cfd8e4"];
const RUA = (k: number) => k === 1 || k === 6; // céu físico só no exterior da Nichia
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
  scene.environmentIntensity = [8, 9, 10, 11].includes(k) ? 0.3 : 0.6;
  gl.toneMappingExposure = RUA(k) ? 0.7 : [8, 9, 10, 11].includes(k) ? 0.85 : 0.95;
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
      <div style={{ fontFamily: SPACE, fontWeight: 700, fontSize: 104, lineHeight: 1.0, color: "#fff", textShadow: contorno }}>INVENTOU O CINTO</div>
      <div style={{ fontFamily: SPACE, fontWeight: 700, fontSize: 100, lineHeight: 1.05, color: "#ffd23f", textShadow: contorno, transform: `scale(${1 + 0.06 * Math.sin(t * 6)})` }}>E DEU DE GRAÇA</div>
    </div>
  );
};
type Chip = [number, number, string, string?, number?];
const C = CENAS;
const CHIPS: Chip[] = [
  [C[1] + 0.3, C[1] + 1.7, "SUÉCIA · 1959", "#ffd23f"],
  [C[1] + 2.0, C[1] + 3.5, "NILS BOHLIN", "#ffd23f"],
  [C[1] + 3.8, C[2] - 0.2, "ENGENHEIRO DA VOLVO", "#7fb0ff"],
  [C[2] + 0.3, C[2] + 1.6, "O CINTO DA ÉPOCA", "#ffffff"],
  [C[2] + 1.8, C[3] - 0.2, "UMA FAIXA SÓ", "#ff8a1a"],
  [C[3] + 0.3, C[3] + 1.5, "A BATIDA", "#ff6a5a"],
  [C[3] + 1.7, C[4] - 0.2, "O CORPO DOBRA", "#ff6a5a"],
  [C[4] + 0.3, C[4] + 1.8, "FAIXA EM V", "#3fdc66"],
  [C[4] + 2.0, C[5] - 0.2, "PEITO + QUADRIL", "#ff8a1a"],
  [C[5] + 0.3, C[5] + 2.2, "PODIA COBRAR DE TODOS", "#ffd23f", 54],
  [C[5] + 2.4, C[6] - 0.2, "ABRIU DE GRAÇA", "#3fdc66"],
  [C[6] + 0.3, C[6] + 2.0, "MAIS DE 1 MILHÃO", "#ffd23f", 58],
  [C[6] + 2.2, C[7] - 0.2, "10 MARACANÃS LOTADOS", "#12d6ff", 54],
  [C[7] + 0.2, C[8] - 0.2, "POR DENTRO DO CINTO", "#ffd23f"],
  [C[8] + 0.2, C[8] + 1.5, "O CARRETEL", "#ff8a1a"],
  [C[8] + 1.6, C[9] - 0.2, "RODA DENTADA", "#c8ccd6"],
  [C[9] + 0.3, C[10] - 0.2, "PUXÃO LENTO: SOLTA", "#3fdc66", 58],
  [C[10] + 0.2, C[10] + 1.5, "FREADA!", "#ff6a5a"],
  [C[10] + 1.6, C[11] - 0.2, "ESFERA ROLA", "#e4e8f0"],
  [C[11] + 0.3, C[11] + 1.6, "A TRAVA SOBE", "#ffd23f"],
  [C[11] + 1.7, C[12] - 0.2, "PRENDE A RODA", "#ff6a5a"],
  [C[12] + 0.3, C[12] + 1.8, "FITA TRAVADA", "#3fdc66"],
  [C[12] + 2.0, C[13] - 0.2, "SEGURA NO BANCO", "#12d6ff"],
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
  const a = CENAS[13];
  if (t < a + 0.1) return null;
  const op = liso(t, a + 0.1, a + 0.4) * (1 - liso(t, DURACAO - 0.5, DURACAO - 0.2));
  return (
    <div style={{ position: "absolute", top: 220, left: 0, right: 0, textAlign: "center", opacity: op }}>
      <div style={{ fontFamily: SPACE, fontWeight: 700, fontSize: 70, color: "#fff", textShadow: contorno }}>COMENTA</div>
      <div style={{ fontFamily: SPACE, fontWeight: 700, fontSize: 130, color: "#ffd23f", textShadow: contorno, transform: `scale(${1 + 0.05 * Math.sin(t * 7)})` }}>TRAVA</div>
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
