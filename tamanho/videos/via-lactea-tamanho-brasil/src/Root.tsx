import { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, Composition, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { ThreeCanvas } from "@remotion/three";
import { useFrame, useThree } from "@react-three/fiber";
import { compositor3d, focar } from "../../../../akylla/base/visual3d";
import { CEU_DIA, criarCeu, usarHdri } from "../../../../akylla/base/ceu";
import { Texturas, useTexturas } from "../../../../akylla/base/texturas";
import { janela, liso } from "../../../../akylla/base/mat";
import { INTER, SPACE } from "../../../../akylla/base/tela";
import { volumeTrilha } from "../../../../akylla/base/ritmo";
import { CORTES, distanciaFoco, grupoEm, posicionarCamera } from "./camera";
import { construirMundo } from "./mundo";
import { CENAS, DURACAO, PALAVRAS } from "./tempo";

// Via Láctea do tamanho do Brasil: Teo (imaginário) procura o Sistema Solar numa galáxia do tamanho do Brasil.
// Na tela: 1 informação por vez, legenda grande no centro (1-2 palavras) e "chicote" em cada corte.
const CEU_FUNDO: Record<number, string> = { 0: "#04050d", 2: "#0d1020", 3: "#17102b", 4: "#1a1038" };
const Cena3D: React.FC<{ t: number; tx: Texturas }> = ({ t, tx }) => {
  const { gl, scene, camera, size } = useThree();
  const w = useMemo(() => construirMundo(), []);
  const ceu = useMemo(() => criarCeu(CEU_DIA, 700), []);
  const composer = useMemo(() => {
    usarHdri(gl, scene, tx.hdr!);
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    return compositor3d(gl, scene, camera, size, 0.3);
  }, [gl, scene, camera, size]);
  const k = grupoEm(t);
  const aberto = CEU_FUNDO[k] === undefined;
  scene.background = aberto ? null : new THREE.Color(CEU_FUNDO[k]);
  ceu.ceu.visible = aberto;
  scene.fog = null;
  scene.environmentIntensity = aberto ? 0.5 : 0.35;
  gl.toneMappingExposure = aberto ? 0.34 : 0.95;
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
  const op = 1 - liso(t, 3.0, 3.3);
  if (op <= 0) return null;
  return (
    <div style={{ position: "absolute", top: 200, left: 50, right: 50, textAlign: "center", opacity: op }}>
      <div style={{ fontFamily: SPACE, fontWeight: 700, fontSize: 84, lineHeight: 1.0, color: "#fff", textShadow: contorno }}>A VIA LÁCTEA</div>
      <div style={{ fontFamily: SPACE, fontWeight: 700, fontSize: 88, lineHeight: 1.05, color: "#ffd23f", textShadow: contorno, transform: `scale(${1 + 0.06 * Math.sin(t * 6)})` }}>DO TAMANHO DO BRASIL</div>
    </div>
  );
};
type Chip = [number, number, string, string?, number?];
const CHIPS: Chip[] = [
  [CENAS[1] + 0.3, CENAS[1] + 1.35, "JOÃO PESSOA · PB", "#ff3d6e"],
  [CENAS[1] + 1.7, CENAS[1] + 2.75, "ACRE · AC", "#ff3d6e"],
  [CENAS[1] + 2.9, CENAS[2] - 0.15, "≈ 4.300 km", "#ffd23f", 76],
  [CENAS[2] + 0.2, CENAS[2] + 1.35, "1 ANO-LUZ = 43 m", "#ffd23f"],
  [CENAS[2] + 1.5, CENAS[3] - 0.15, "100.000 ANOS-LUZ\n= 4.300 km", "#12d6ff", 56],
  [CENAS[3] + 0.2, CENAS[3] + 1.3, "CADÊ O SISTEMA SOLAR?", "#ffd23f", 56],
  [CENAS[3] + 1.5, CENAS[4] - 0.15, "BRASIL = VIA LÁCTEA", "#12d6ff", 58],
  [CENAS[4] + 0.2, CENAS[4] + 1.4, "METADE DO CAMINHO", "#12d6ff", 60],
  [CENAS[4] + 1.6, CENAS[5] - 0.15, "VOCÊ ESTÁ AQUI", "#ffd23f", 70],
  [CENAS[5] + 0.2, CENAS[5] + 1.6, "PRÓXIMA CENTAURI", "#ffd23f", 60],
  [CENAS[5] + 1.8, CENAS[6] - 0.15, "≈ 180 m", "#ff8a3c", 84],
  [CENAS[6] + 0.2, CENAS[6] + 1.25, "≈ 2 CAMPOS\nDE FUTEBOL", "#3fdc66", 60],
  [CENAS[6] + 1.45, CENAS[7] - 0.15, "4,24 ANOS-LUZ\n= 183 m", "#ffd23f", 56],
  [CENAS[7] + 0.2, CENAS[7] + 1.45, "O SOL\n≈ 0,006 mm", "#ffd23f", 64],
  [CENAS[7] + 1.6, CENAS[8] - 0.15, "1 RISCO = 0,01 mm", "#12d6ff", 62],
  [CENAS[8] + 0.2, CENAS[9] - 0.15, "INVISÍVEL A OLHO NU", "#ff6a5a", 62],
  [CENAS[9] + 0.2, CENAS[9] + 1.25, "A TERRA\n≈ 58 nm", "#4aa3ff", 64],
  [CENAS[9] + 1.45, CENAS[10] - 0.15, "COMO UM VÍRUS", "#ff6a5a", 66],
  [CENAS[10] + 0.2, CENAS[10] + 1.4, "SISTEMA SOLAR\nATÉ NETUNO", "#12d6ff", 58],
  [CENAS[10] + 1.6, CENAS[10] + 2.9, "NETUNO ≈ 30 UA", "#7fe0e8", 64],
  [CENAS[10] + 3.1, CENAS[11] - 0.15, "≈ 4 cm", "#ffd23f", 110],
  [CENAS[11] + 0.2, CENAS[12] - 0.15, "CABE NA SUA MÃO", "#ffd23f", 70],
  [CENAS[12] + 0.2, CENAS[12] + 1.1, "4.300 km", "#ffd23f", 90],
  [CENAS[12] + 1.4, CENAS[13] - 0.15, "TUDO ISSO NO BRASIL", "#12d6ff", 62],
  [CENAS[13] + 0.2, CENAS[13] + 1.3, "ESTIMATIVAS VARIAM", "#ff8a3c", 62],
  [CENAS[13] + 1.6, CENAS[14] - 0.15, "SÓ NA IMAGINAÇÃO", "#ff6a5a", 70],
  [CENAS[14] + 0.2, CENAS[14] + 1.2, "TUDO QUE VOCÊ JÁ VIU", "#12d6ff", 58],
  [CENAS[14] + 1.5, CENAS[15] - 0.15, "≈ 4 cm", "#ffd23f", 110],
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
type Num = { a: number; b: number; ate: number; fim: number; sufixo: string; sub: string; ini?: number; cor?: string; pre?: string };
const NUMS: Num[] = [];
const Numeros: React.FC<{ t: number }> = ({ t }) => {
  const n = NUMS.find((x) => t >= x.a && t < x.b);
  if (!n) return null;
  const v = (n.ini ?? 0) + (n.fim - (n.ini ?? 0)) * liso(t, n.a, n.ate);
  const op = janela(t, n.a, n.a + 0.2, n.b - 0.2, n.b);
  return (
    <div style={{ position: "absolute", top: 210, left: 0, right: 0, textAlign: "center", opacity: op }}>
      <div style={{ fontFamily: SPACE, fontWeight: 700, fontSize: 140, lineHeight: 1, color: n.cor ?? "#ffffff", textShadow: contorno }}>{n.pre ?? ""}{milhar(v)}{n.sufixo}</div>
      <div style={{ fontFamily: INTER, fontWeight: 700, fontSize: 54, color: "#ffd23f", textShadow: contorno }}>{n.sub}</div>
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
        <span key={i} style={{ fontFamily: SPACE, fontWeight: 700, fontSize: 104, color: t >= p.start ? "#ffd23f" : "#ffffff", textShadow: contorno, WebkitTextStroke: "7px #0b0d12", paintOrder: "stroke fill", textTransform: "uppercase" }}>{p.text.replace(/[,.:!?]$/, "")}</span>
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
  if (t < a || t > CENAS[16] - 0.2) return null;
  const op = liso(t, a, a + 0.3), pop = 1 + 0.07 * Math.sin((t - a) * 7);
  return (
    <div style={{ position: "absolute", top: 250, left: 0, right: 0, textAlign: "center", opacity: op, transform: `scale(${pop})` }}>
      <div style={{ fontFamily: SPACE, fontWeight: 700, fontSize: 70, color: "#fff", textShadow: contorno }}>COMENTA</div>
      <div style={{ fontFamily: SPACE, fontWeight: 700, fontSize: 150, background: "linear-gradient(90deg,#ffd23f,#ff8a3c,#ff3d6e)", WebkitBackgroundClip: "text", color: "transparent", filter: "drop-shadow(0 6px 0 #0b0d12)" }}>GALÁXIA</div>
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
      <Numeros t={t} />
      <Fim t={t} />
      <Legenda t={t} />
      {/* Narração: Antônio do Edge (+8%); trilha: ACE-Step local (sons/trilha.py); efeitos: sons/efeitos.py */}
      <Audio src={staticFile("narracao.wav")} />
      <Audio src={staticFile("trilha.mp3")} volume={(f) => volumeTrilha(f / fps, PALAVRAS, 0.24, 0.75) * liso(f / fps, 0, 0.6) * (1 - liso(f / fps, DURACAO - 1.5, DURACAO))} />
      <Audio src={staticFile("sons.wav")} volume={0.5} />
    </AbsoluteFill>
  );
};
export const RemotionRoot: React.FC = () => <Composition id="Video" component={Video} durationInFrames={Math.round(DURACAO * 30)} fps={30} width={1080} height={1920} />;
