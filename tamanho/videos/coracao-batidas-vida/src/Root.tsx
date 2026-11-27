import { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, Composition, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { ThreeCanvas } from "@remotion/three";
import { useFrame, useThree } from "@react-three/fiber";
import { compositor3d, focar } from "../../../../akylla/base/visual3d";
import { criarCeu, usarHdri } from "../../../../akylla/base/ceu";
import { Texturas, useTexturas } from "../../../../akylla/base/texturas";
import { janela, liso } from "../../../../akylla/base/mat";
import { INTER, SPACE } from "../../../../akylla/base/tela";
import { CORTES, distanciaFoco, posicionarCamera } from "./camera";
import { construirMundo, pulso } from "./mundo";
import { volumeTrilha } from "../../../../akylla/base/ritmo";
import { CENAS, DURACAO, PALAVRAS, cenaEm } from "./tempo";

// Coração: uma vida de batidas (história com a Dona Lúcia). Na tela: 1 informação por vez, legenda grande no centro e "chicote" leve nos cortes.
const CEU_FUNDO: Record<number, string> = { 0: "#1c2547", 2: "#e3b3c4", 3: "#78b0dc", 4: "#86b4d2", 5: "#1c2547", 6: "#74a8da", 7: "#78b0dc", 8: "#78b0dc", 9: "#78b0dc", 10: "#78b0dc", 11: "#78b0dc", 12: "#78b0dc", 13: "#74a8da", 15: "#1c2547", 16: "#1c2547" };
const Cena3D: React.FC<{ t: number; tx: Texturas }> = ({ t, tx }) => {
  const { gl, scene, camera, size } = useThree();
  const w = useMemo(() => construirMundo(), []);
  const ceu = useMemo(() => criarCeu({ elevacao: 40, azimute: 210, turbidez: 1.2, rayleigh: 3.6, mie: 0.0015, mieG: 0.8 }, 700), []);
  const composer = useMemo(() => {
    usarHdri(gl, scene, tx.hdr!);
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    return compositor3d(gl, scene, camera, size, 0.3);
  }, [gl, scene, camera, size]);
  const k = cenaEm(t);
  const aberto = CEU_FUNDO[k] === undefined;
  scene.background = aberto ? null : new THREE.Color(CEU_FUNDO[k]);
  ceu.ceu.visible = aberto;
  scene.fog = null;
  scene.environmentIntensity = 0.5;
  gl.toneMappingExposure = aberto ? 0.4 : 0.82;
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
const Gancho: React.FC<{ t: number }> = ({ t }) => {
  const op = Math.max(1 - liso(t, 2.4, 2.7), liso(t, DURACAO - 1.3, DURACAO - 1.0));
  if (op <= 0) return null;
  return (
    <div style={{ position: "absolute", top: 200, left: 50, right: 50, textAlign: "center", opacity: op }}>
      <div style={{ fontFamily: SPACE, fontWeight: 700, fontSize: 92, lineHeight: 1.0, color: "#fff", textShadow: contorno }}>QUANTAS VEZES SEU</div>
      <div style={{ fontFamily: SPACE, fontWeight: 700, fontSize: 96, lineHeight: 1.05, color: "#ff5a6a", textShadow: contorno, transform: `scale(${1 + 0.06 * pulsoTela(t)})` }}>CORAÇÃO BATE?</div>
    </div>
  );
};
const pulsoTela = (t: number) => pulso(t);
type Chip = [number, number, string, string?, number?];
const CHIPS: Chip[] = [
  [CENAS[1] + 0.3, CENAS[2] - 0.2, "DONA LÚCIA · 77 ANOS", "#12d6ff"],
  [CENAS[2] + 0.3, CENAS[3] - 0.2, "BATE DESDE A 6ª SEMANA\nDE GRAVIDEZ", "#ff8aa0", 56],
  [CENAS[3] + 0.3, CENAS[4] - 0.2, "UMA VIDA INTEIRA", "#ffd23f"],
  [CENAS[4] + 0.1, 11.9, "DORMINDO", "#12d6ff"],
  [12.0, 12.8, "CORRENDO", "#ffd23f"],
  [12.9, CENAS[5] - 0.1, "COM MEDO", "#ff6a5a"],
  [CENAS[14] + 0.3, CENAS[15] - 0.2, "SEM PEDIR NADA", "#3fdc66"],
  [CENAS[15] + 0.3, CENAS[16] - 0.15, "COMENTA: BATEU", "#ffd23f", 80],
];
const Chips: React.FC<{ t: number }> = ({ t }) => {
  const c = CHIPS.find(([a, b]) => t >= a && t < b);
  if (!c) return null;
  const [a, b, txt, cor = "#12d6ff", tam = 64] = c;
  const op = janela(t, a, a + 0.15, b - 0.15, b);
  const s = 0.85 + 0.15 * liso(t, a, a + 0.2) + 0.06 * Math.exp(-(t - a) * 6);
  return (
    <div style={{ position: "absolute", top: 230, left: 40, right: 40, display: "flex", justifyContent: "center", opacity: op, transform: `scale(${s})` }}>
      <div style={{ fontFamily: SPACE, fontWeight: 700, fontSize: tam, color: cor, background: "rgba(11,13,18,.8)", borderRadius: 26, padding: "8px 34px", textAlign: "center", lineHeight: 1.12, whiteSpace: "pre-line" }}>{txt}</div>
    </div>
  );
};
// Números grandes que contam e chegam ao valor junto da fala
const milhar = (n: number) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
type Num = { sem?: boolean; a: number; b: number; ate: number; fim: number; sufixo: string; sub: string; ini?: number; cor?: string };
const NUMS: Num[] = [
  { a: CENAS[5] + 0.2, b: CENAS[6] - 0.15, ate: 15.55, fim: 100000, sufixo: "", sub: "batidas num dia" },
  { a: CENAS[6] + 0.2, b: 18.1, ate: 17.2, fim: 78838, sufixo: "", sub: "lugares no Maracanã" },
  { a: 18.2, b: CENAS[7] - 0.1, ate: 18.5, ini: 78838, fim: 100000, sufixo: "", sub: "um dia de batidas passa do Maracanã", cor: "#ff6a5a", sem: true },
  { a: CENAS[7] + 0.15, b: CENAS[8] - 0.15, ate: 21.6, fim: 36500000, sufixo: "", sub: "batidas num ano" },
  { a: CENAS[8] + 0.15, b: CENAS[9] - 0.15, ate: 24.3, fim: 365000000, sufixo: "", sub: "batidas aos 10 anos" },
  { a: CENAS[9] + 0.15, b: CENAS[10] - 0.15, ate: 27.4, fim: 730000000, sufixo: "", sub: "batidas aos 20 anos" },
  { a: CENAS[10] + 0.15, b: CENAS[11] - 0.15, ate: 29.8, fim: 1460000000, sufixo: "", sub: "batidas aos 40 anos" },
  { a: CENAS[11] + 0.15, b: CENAS[12] - 0.15, ate: 32.7, fim: 2190000000, sufixo: "", sub: "batidas aos 60 anos" },
  { a: CENAS[12] + 0.15, b: CENAS[13] - 0.1, ate: 35.9, fim: 2810000000, sufixo: "", sub: "batidas aos 77 anos", cor: "#ffd23f" },
  { a: CENAS[13] + 0.15, b: 38.4, ate: 37.9, fim: 203000000, sufixo: "", sub: "brasileiros (Censo 2022)" },
  { a: 38.5, b: CENAS[14] - 0.1, ate: 40.0, fim: 14, sufixo: "×", sub: "o Brasil inteiro, uma batida por pessoa", cor: "#ff5a6a" },
];
const Numeros: React.FC<{ t: number }> = ({ t }) => {
  const n = NUMS.find((x) => t >= x.a && t < x.b);
  if (!n) return null;
  const v = (n.ini ?? 0) + (n.fim - (n.ini ?? 0)) * liso(t, n.a, n.ate);
  const op = janela(t, n.a, n.a + 0.2, n.b - 0.2, n.b);
  return (
    <div style={{ position: "absolute", top: 210, left: 0, right: 0, textAlign: "center", opacity: op }}>
      <div style={{ fontFamily: SPACE, fontWeight: 700, fontSize: milhar(v).length > 11 ? 112 : milhar(v).length > 8 ? 128 : 150, lineHeight: 1, color: n.cor ?? "#ffffff", textShadow: contorno, WebkitTextStroke: "8px #0b0d12", paintOrder: "stroke fill" }}>{milhar(v)}{n.sufixo}</div>
      <div style={{ fontFamily: INTER, fontWeight: 700, fontSize: 54, color: "#ffd23f", textShadow: contorno, WebkitTextStroke: "7px #0b0d12", paintOrder: "stroke fill" }}>{n.sub}</div>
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
        <span key={i} style={{ fontFamily: SPACE, fontWeight: 700, fontSize: 104, color: t >= p.start ? "#ffd23f" : "#ffffff", textShadow: contorno, WebkitTextStroke: "9px #0b0d12", paintOrder: "stroke fill", textTransform: "uppercase" }}>{p.text.replace(/[,.:!?]$/, "")}</span>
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
      <AbsoluteFill style={{ filter: v > 0.01 ? `blur(${v * 5}px)` : undefined, transform: `translateX(${v * -24}px)` }}>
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
      <Numeros t={t} />
      <Legenda t={t} />
      {/* Narração: Antônio do Edge (+8%); trilha: ACE-Step local (sons/trilha.py); efeitos: sons/efeitos.py */}
      <Audio src={staticFile("narracao.wav")} />
      <Audio src={staticFile("trilha.mp3")} volume={(f) => volumeTrilha(f / fps, PALAVRAS) * liso(f / fps, 0, 0.6) * (1 - liso(f / fps, DURACAO - 1.2, DURACAO))} />
      <Audio src={staticFile("sons.wav")} volume={0.5} />
    </AbsoluteFill>
  );
};
export const RemotionRoot: React.FC = () => <Composition id="Video" component={Video} durationInFrames={Math.round(DURACAO * 30)} fps={30} width={1080} height={1920} />;
