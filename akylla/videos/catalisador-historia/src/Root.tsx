import { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, Composition, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { ThreeCanvas } from "@remotion/three";
import { useFrame, useThree } from "@react-three/fiber";
import { compositor3d, focar } from "../../../base/visual3d";
import { criarCeu, usarHdri } from "../../../base/ceu";
import { Texturas, useTexturas } from "../../../base/texturas";
import { janela, liso } from "../../../base/mat";
import { INTER, SPACE } from "../../../base/tela";
import { CORTES, distanciaFoco, posicionarCamera } from "./camera";
import { construirMundo } from "./mundo";
import { CENAS, DURACAO, L, PALAVRAS, cenaEm } from "./tempo";

// Catalisador em formato "história com gente" (piloto 24/11/2026): conflito no 1º segundo, personagem (Eugene Houdry),
// reviravolta (o chumbo), o "por dentro" como solução, número com comparação e final que volta ao começo.
// Na tela: 1 informação por vez, legenda grande no centro (1-2 palavras) e "chicote" em cada corte.

const CEU = ["#0d1424", "#c9a27a", "#c09a74", "#c9a27a", "#d9cdb8", "#3a2a1a", "#d9cdb8", "#b9c9d8", "#e8dcc0", "#9aa6b4", "#120e22", "#1a1230", "#0d1424", "#9cc6f5", "#0d1424"];

// Céu físico só na rua de Los Angeles (cena 1): enevoado pela fumaça dos anos 50
const CEU_LA = { elevacao: 25, azimute: 200, turbidez: 10, rayleigh: 1.2, mie: 0.01 };
const Cena3D: React.FC<{ t: number; tx: Texturas }> = ({ t, tx }) => {
  const { gl, scene, camera, size } = useThree();
  const w = useMemo(() => construirMundo(), []);
  const ceu = useMemo(() => criarCeu(CEU_LA, 700), []); // camera.far = 400: a caixa do céu (metade 350) cabe
  const composer = useMemo(() => {
    usarHdri(gl, scene, tx.hdr!); // luz ambiente e reflexos do céu nublado (antes: RoomEnvironment)
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    return compositor3d(gl, scene, camera, size, 0.3);
  }, [gl, scene, camera, size]);
  const k = cenaEm(t);
  scene.background = k === 1 ? null : new THREE.Color(CEU[k]);
  ceu.ceu.visible = k === 1;
  ceu.acompanhar(camera);
  const smog = k >= 1 && k <= 3;
  scene.fog = smog ? new THREE.FogExp2(new THREE.Color("#b08a64"), 0.009) : k === 0 || k === 14 || k === 12 ? new THREE.FogExp2(new THREE.Color("#0d1424"), 0.03) : null;
  scene.environmentIntensity = k === 10 ? 0.35 : k === 11 ? 0.9 : 0.5;
  gl.toneMappingExposure = k === 0 || k === 14 || k === 12 ? 1.05 : k === 10 ? 0.78 : k === 1 ? 0.7 : 0.95;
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
      <div style={{ fontFamily: SPACE, fontWeight: 700, fontSize: 104, lineHeight: 1.0, color: "#fff", textShadow: contorno }}>ROUBAM ESSA PEÇA</div>
      <div style={{ fontFamily: SPACE, fontWeight: 700, fontSize: 116, lineHeight: 1.05, color: "#ffd23f", textShadow: contorno, transform: `scale(${1 + 0.06 * Math.sin(t * 6)})` }}>EM 2 MINUTOS</div>
    </div>
  );
};
const Cronometro: React.FC<{ t: number }> = ({ t }) => {
  const k = cenaEm(t);
  if (k !== 0 && k !== 14) return null;
  const u = t - CENAS[k];
  const seg = Math.min(112, Math.round(liso(u, 0.6, 3.6) * 112));
  const txt = `${Math.floor(seg / 60)}:${String(seg % 60).padStart(2, "0")}`;
  return (
    <div style={{ position: "absolute", top: k === 0 ? 560 : 330, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
      <div style={{ fontFamily: SPACE, fontWeight: 700, fontSize: 84, color: "#ff4a4a", background: "rgba(10,10,16,.82)", borderRadius: 22, padding: "4px 30px", border: "4px solid #ff4a4a", letterSpacing: 4 }}>⏱ {txt}</div>
    </div>
  );
};
type Chip = [number, number, string, string?, number?];
const CHIPS: Chip[] = [
  [CENAS[1] + 0.3, CENAS[2] - 0.2, "LOS ANGELES · ANOS 50"],
  [CENAS[2] + 1.0, CENAS[3] - 0.2, "FUMAÇA QUE ARDE NOS OLHOS", "#e0a46a"],
  [L(3) + 2.1, CENAS[4] - 0.2, "O CULPADO: ESCAPAMENTO", "#ff6a5a"],
  [L(4) + 0.3, CENAS[5] - 0.2, "EUGENE HOUDRY"],
  [CENAS[6] + 0.3, CENAS[7] - 0.2, "NINGUÉM CONSEGUIU USAR", "#ff6a5a"],
  [CENAS[7] + 0.4, CENAS[8] - 0.2, "O CHUMBO ENVENENA A PEÇA", "#b9c0c8"],
  [CENAS[8] + 0.3, CENAS[9] - 0.2, "QUASE 20 ANOS ESPERANDO"],
  [L(10) + 0.4, L(11) - 0.2, "COLMEIA DE CERÂMICA", "#e6d8b8"],
  [L(11) + 1.0, L(12) - 0.2, "PLATINA · PALÁDIO · RÓDIO", "#ffd38a"],
  [L(12) + 1.6, L(13) - 0.2, "≈ 300 °C", "#ff8a3c", 110],
  [L(13) + 0.2, L(13) + 2.4, "CO  →  CO₂", "#7fc8ff", 96],
  [L(13) + 2.4, L(13) + 4.6, "COMBUSTÍVEL  →  ÁGUA", "#7fc8ff", 72],
  [L(13) + 4.6, CENAS[11] - 0.2, "NOx  →  N₂", "#7fc8ff", 96],
  [L(14) + 0.3, L(15) - 0.2, "POUCOS GRAMAS", "#e8eef8"],
  [L(16) + 0.2, CENAS[13] - 0.2, "ALVO DE LADRÃO", "#ff6a5a"],
  [CENAS[13] + 0.4, CENAS[14] - 0.2, "BRASIL · DESDE 1992", "#3fdc66", 84],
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
// Número grande do ródio x ouro
const Dezesseis: React.FC<{ t: number }> = ({ t }) => {
  const a = L(15) + 1.0, b = CENAS[12] - 0.2;
  if (t < a || t > b) return null;
  const n = Math.round(16 * liso(t, a, a + 2.6));
  const op = janela(t, a, a + 0.2, b - 0.2, b);
  return (
    <div style={{ position: "absolute", top: 210, left: 0, right: 0, textAlign: "center", opacity: op }}>
      <div style={{ fontFamily: SPACE, fontWeight: 700, fontSize: 210, lineHeight: 1, color: "#ffffff", textShadow: contorno }}>{n}×</div>
      <div style={{ fontFamily: INTER, fontWeight: 700, fontSize: 54, color: "#ffd23f", textShadow: contorno }}>o preço do ouro (2021)</div>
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
    <div style={{ position: "absolute", top: 220, left: 0, right: 0, textAlign: "center", opacity: op }}>
      <div style={{ fontFamily: SPACE, fontWeight: 700, fontSize: 76, color: "#fff", textShadow: contorno }}>O CATALISADOR</div>
      <div style={{ fontFamily: SPACE, fontWeight: 700, fontSize: 60, background: "linear-gradient(90deg,#8b3dff,#3b6bff,#12d6ff)", WebkitBackgroundClip: "text", color: "transparent" }}>POR DENTRO</div>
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
      <Cronometro t={t} />
      <Chips t={t} />
      <Dezesseis t={t} />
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
