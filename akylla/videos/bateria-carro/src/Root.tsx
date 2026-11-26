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
import { volumeTrilha } from "../../../base/ritmo";
import { CORTES, distanciaFoco, posicionarCamera } from "./camera";
import { construirMundo } from "./mundo";
import { CENAS, DURACAO, PALAVRAS, cenaEm, quando } from "./tempo";

// Catalisador em formato "história com gente" (piloto 24/11/2026): conflito no 1º segundo, personagem (Eugene Houdry),
// reviravolta (o chumbo), o "por dentro" como solução, número com comparação e final que volta ao começo.
// Na tela: 1 informação por vez, legenda grande no centro (1-2 palavras) e "chicote" em cada corte.

const CEU = ["#cfd8e4", "#cfd8e4", "#cfd8e4", "#d8d0bc", "#7a2a30", "#7c8a90", "#2b3350", "#8a9099", "#1d2a46", "#1d2a46", "#a8d0d8", "#d8d4c8", "#e8eef4", "#cfd8e4"];

// Céu físico na rua (cenas 0, 1, 2 e 13): Detroit, dia claro
const CEU_RUA = { elevacao: 35, azimute: 200, turbidez: 4, rayleigh: 1.4, mie: 0.005 };
const RUA = (k: number) => k <= 2 || k === 13;
const Cena3D: React.FC<{ t: number; tx: Texturas }> = ({ t, tx }) => {
  const { gl, scene, camera, size } = useThree();
  const w = useMemo(() => construirMundo(), []);
  const ceu = useMemo(() => criarCeu(CEU_RUA, 700), []); // camera.far = 400: a caixa do céu (metade 350) cabe
  const composer = useMemo(() => {
    usarHdri(gl, scene, tx.hdr!); // luz ambiente e reflexos do céu nublado (antes: RoomEnvironment)
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    return compositor3d(gl, scene, camera, size, 0.3);
  }, [gl, scene, camera, size]);
  const k = cenaEm(t);
  scene.background = RUA(k) ? null : new THREE.Color(CEU[k]);
  ceu.ceu.visible = RUA(k);
  ceu.acompanhar(camera);
  scene.fog = RUA(k) ? new THREE.FogExp2(new THREE.Color("#d8c9a8"), 0.004) : null;
  scene.environmentIntensity = k === 8 || k === 9 ? 0.4 : 0.6;
  gl.toneMappingExposure = k === 8 || k === 9 ? 0.95 : RUA(k) ? 0.7 : 0.95;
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
      <div style={{ fontFamily: SPACE, fontWeight: 700, fontSize: 104, lineHeight: 1.0, color: "#fff", textShadow: contorno }}>PAROU PRA AJUDAR</div>
      <div style={{ fontFamily: SPACE, fontWeight: 700, fontSize: 116, lineHeight: 1.05, color: "#ffd23f", textShadow: contorno, transform: `scale(${1 + 0.06 * Math.sin(t * 6)})` }}>E MORREU</div>
    </div>
  );
};
type Chip = [number, number, string, string?, number?];
const CHIPS: Chip[] = [
  [CENAS[1] + 0.3, CENAS[2] - 0.2, "DETROIT · COMEÇO DO SÉC. XX"],
  [CENAS[2] + 0.4, CENAS[3] - 0.2, "BYRON CARTER", "#ffd23f"],
  [quando("coice", CENAS[2]) - 0.1, CENAS[3] - 0.2, "O MOTOR DEU UM COICE", "#ff6a5a"],
  [CENAS[3] + 0.2, CENAS[4] - 0.2, "MORREU DIAS DEPOIS", "#b9c0c8"],
  [CENAS[4] + 0.3, CENAS[5] - 0.2, "HENRY LELAND · CADILLAC"],
  [CENAS[5] + 0.3, CENAS[5] + 2.6, "CHARLES KETTERING"],
  [CENAS[5] + 3.4, CENAS[6] - 0.2, "1912: PARTIDA ELÉTRICA", "#3fdc66"],
  [CENAS[6] + 0.3, CENAS[7] - 0.2, "PRECISA DE FORÇA ABSURDA", "#ff8a3c"],
  [CENAS[7] + 0.3, CENAS[8] - 0.2, "A BATERIA", "#ffd23f"],
  [CENAS[8] + 0.2, CENAS[9] - 0.2, "PLACAS DE CHUMBO + ÁCIDO", "#e0f070", 58],
  [CENAS[9] + 2.2, CENAS[10] - 0.2, "ÁCIDO + CHUMBO = ENERGIA", "#7fc8ff", 58],
  [CENAS[10] + 2.6, CENAS[11] - 0.2, "= 12 CHUVEIROS LIGADOS", "#7fc8ff", 62],
  [CENAS[11] + 0.3, CENAS[12] - 0.2, "SÓ PRA GIRAR O MOTOR", "#e8eef8"],
  [CENAS[12] + 0.3, CENAS[13] - 0.2, "NADA DE MANIVELA", "#3fdc66"],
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
// Número grande: 300 ampères
const Trezentos: React.FC<{ t: number }> = ({ t }) => {
  const a = CENAS[10] + 0.1, b = CENAS[10] + 2.5;
  if (t < a || t > b) return null;
  const n = Math.round(300 * liso(t, a, a + 1.6));
  const op = janela(t, a, a + 0.2, b - 0.2, b);
  return (
    <div style={{ position: "absolute", top: 210, left: 0, right: 0, textAlign: "center", opacity: op }}>
      <div style={{ fontFamily: SPACE, fontWeight: 700, fontSize: 230, lineHeight: 1, color: "#ffffff", textShadow: contorno }}>{n} A</div>
      <div style={{ fontFamily: INTER, fontWeight: 700, fontSize: 54, color: "#ffd23f", textShadow: contorno }}>ampères de uma vez</div>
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
  const a = CENAS[13];
  if (t < a + 0.1) return null;
  const op = liso(t, a + 0.1, a + 0.4) * (1 - liso(t, DURACAO - 0.5, DURACAO - 0.2));
  return (
    <div style={{ position: "absolute", top: 220, left: 0, right: 0, textAlign: "center", opacity: op }}>
      <div style={{ fontFamily: SPACE, fontWeight: 700, fontSize: 70, color: "#fff", textShadow: contorno }}>COMENTA</div>
      <div style={{ fontFamily: SPACE, fontWeight: 700, fontSize: 130, color: "#ffd23f", textShadow: contorno, transform: `scale(${1 + 0.05 * Math.sin(t * 7)})` }}>MANIVELA</div>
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
      <AbsoluteFill style={{ background: "#dff3ff", opacity: CORTES.reduce((m, c) => (t >= c && t < c + 0.13 && c > 0.1 ? Math.max(m, 1 - (t - c) / 0.13) : m), 0) * 0.6 }} />
      <Gancho t={t} />
      <Chips t={t} />
      <Trezentos t={t} />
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
