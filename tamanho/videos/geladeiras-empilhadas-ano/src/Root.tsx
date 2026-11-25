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
import { CORTES, distanciaFoco, posicionarCamera } from "./camera";
import { construirMundo } from "./mundo";
import { CENAS, DURACAO, PALAVRAS, cenaEm } from "./tempo";

// Geladeiras empilhadas em "história com gente": Seu Nando (imaginário) entrega geladeira; a conta vira pilha que sobe até o espaço.
// Na tela: 1 informação por vez, legenda grande no centro (1-2 palavras) e "chicote" em cada corte.
const CEU_FUNDO: Record<number, string> = { 4: "#9aa3ad", 15: "#9aa3ad", 8: "#02030a", 9: "#02030a", 10: "#02030a", 11: "#02030a", 12: "#0d1424", 13: "#cfe3f4" };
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
  const espaco = k >= 8 && k <= 12;
  scene.environmentIntensity = espaco ? 0.25 : 0.5;
  gl.toneMappingExposure = aberto ? 0.42 : espaco ? 1.1 : 0.95;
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
      <div style={{ fontFamily: SPACE, fontWeight: 700, fontSize: 84, lineHeight: 1.0, color: "#fff", textShadow: contorno }}>TODAS AS GELADEIRAS</div>
      <div style={{ fontFamily: SPACE, fontWeight: 700, fontSize: 88, lineHeight: 1.05, color: "#ffd23f", textShadow: contorno, transform: `scale(${1 + 0.06 * Math.sin(t * 6)})` }}>DE UM ANO EMPILHADAS</div>
    </div>
  );
};
type Chip = [number, number, string, string?, number?];
const CHIPS: Chip[] = [
  [CENAS[1] + 0.3, CENAS[2] - 0.2, "SEU NANDO · ENTREGADOR", "#12d6ff"],
  [CENAS[2] + 0.3, CENAS[3] - 0.2, "≈ 1,8 m DE ALTURA", "#ffd23f"],
  [CENAS[3] + 1.2, CENAS[4] - 0.2, "2 × 1,8 = 3,6 m", "#ff8a3c"],
  [CENAS[5] + 0.3, CENAS[6] - 0.2, "UMA EM CIMA DA OUTRA", "#12d6ff"],
  [CENAS[6] + 0.3, CENAS[7] - 0.2, "1.000 GELADEIRAS\n1.800 m = 2 × BURJ KHALIFA", "#ffd23f", 54],
  [CENAS[7] + 0.3, CENAS[8] - 0.2, "5.000 GELADEIRAS\n9.000 m · EVEREST 8.849 m", "#ffffff", 54],
  [CENAS[8] + 0.3, CENAS[9] - 0.2, "55.000 GELADEIRAS\n100 km · O ESPAÇO", "#7fe3ff", 54],
  [CENAS[9] + 0.3, CENAS[10] - 0.2, "220.000 GELADEIRAS\n400 km · ESTAÇÃO ESPACIAL", "#ffb347", 54],
  [CENAS[10] + 0.2, CENAS[11] - 0.2, "FALTAM QUASE\n5 MILHÕES", "#ff6a5a", 76],
  [CENAS[13] + 0.2, CENAS[14] - 0.2, "2 × O BRASIL\nDE NORTE A SUL", "#3fdc66", 72],
  [CENAS[14] + 0.4, CENAS[15] - 0.2, "SÓ NA IMAGINAÇÃO", "#ff6a5a", 76],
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
type Num = { a: number; b: number; ate: number; fim: number; sufixo: string; sub: string; ini?: number; cor?: string };
const NUMS: Num[] = [
  { a: CENAS[4] + 0.2, b: CENAS[5] - 0.2, ate: CENAS[4] + 2.0, fim: 5000000, sufixo: "", sub: "geladeiras vendidas num ano" },
  { a: CENAS[11] + 0.15, b: CENAS[12] - 0.2, ate: CENAS[11] + 1.9, fim: 9000, sufixo: " km", sub: "de altura empilhadas" },
  { a: CENAS[12] + 0.3, b: CENAS[13] - 0.2, ate: CENAS[12] + 2.6, fim: 1017, sufixo: "×", sub: "o tamanho do Everest" },
  { a: CENAS[15] + 0.2, b: CENAS[16] - 0.2, ate: CENAS[15] + 1.2, fim: 5000000, sufixo: "", sub: "geladeiras num ano só" },
  { a: CENAS[16] + 0.4, b: DURACAO - 0.5, ate: DURACAO - 1.0, fim: 10, sufixo: "", sub: "geladeiras vendidas desde o início", ini: 0, cor: "#12d6ff" },
];
const Numeros: React.FC<{ t: number }> = ({ t }) => {
  const n = NUMS.find((x) => t >= x.a && t < x.b);
  if (!n) return null;
  const v = (n.ini ?? 0) + (n.fim - (n.ini ?? 0)) * liso(t, n.a, n.ate);
  const op = janela(t, n.a, n.a + 0.2, n.b - 0.2, n.b);
  return (
    <div style={{ position: "absolute", top: 210, left: 0, right: 0, textAlign: "center", opacity: op }}>
      <div style={{ fontFamily: SPACE, fontWeight: 700, fontSize: 150, lineHeight: 1, color: n.cor ?? "#ffffff", textShadow: contorno }}>{n.cor ? "+" : ""}{milhar(v)}{n.sufixo}</div>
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
    <div style={{ position: "absolute", top: 520, left: 0, right: 0, textAlign: "center", opacity: op }}>
      <div style={{ fontFamily: SPACE, fontWeight: 700, fontSize: 76, color: "#fff", textShadow: contorno }}>TAMANHO DE TUDO</div>
      <div style={{ fontFamily: SPACE, fontWeight: 700, fontSize: 60, background: "linear-gradient(90deg,#8b3dff,#3b6bff,#12d6ff)", WebkitBackgroundClip: "text", color: "transparent" }}>UMA A CADA 6 SEGUNDOS</div>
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
      <Audio src={staticFile("trilha.mp3")} volume={(f) => 0.16 * liso(f / fps, 0, 0.6) * (1 - liso(f / fps, DURACAO - 1.5, DURACAO))} />
      <Audio src={staticFile("sons.wav")} volume={0.5} />
    </AbsoluteFill>
  );
};
export const RemotionRoot: React.FC = () => <Composition id="Video" component={Video} durationInFrames={Math.round(DURACAO * 30)} fps={30} width={1080} height={1920} />;
