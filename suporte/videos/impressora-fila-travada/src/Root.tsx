import { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, Composition, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { ThreeCanvas } from "@remotion/three";
import { useFrame, useThree } from "@react-three/fiber";
import { compositor3d, focar } from "../../../../akylla/base/visual3d";
import { usarHdri } from "../../../../akylla/base/ceu";
import { Texturas, useTexturas } from "../../../../akylla/base/texturas";
import { janela, liso } from "../../../../akylla/base/mat";
import { SPACE } from "../../../../akylla/base/tela";
import { volumeTrilha } from "../../../../akylla/base/ritmo";
import { CORTES, distanciaFoco, posicionarCamera } from "./camera";
import { construirMundo } from "./mundo";
import { CENAS, DURACAO, PALAVRAS, cenaEm } from "./tempo";

// Suporte de TI: "dica que resolve" (problema com gente, o "por dentro" em 3D, 3 passos numerados, fecho Akylla Studio).
const CEU = ["#cfe3f2", "#101828", "#cfe3f2", "#cfe3f2", "#cfe3f2", "#cfe3f2", "#cfe3f2", "#cfe3f2", "#cfe3f2", "#cfe3f2", "#cfe3f2", "#cfe3f2"];
const Cena3D: React.FC<{ t: number; tx: Texturas }> = ({ t, tx }) => {
  const { gl, scene, camera, size } = useThree();
  const w = useMemo(() => construirMundo(), []);
  const composer = useMemo(() => {
    usarHdri(gl, scene, tx.hdr!);
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    return compositor3d(gl, scene, camera, size, 0.25);
  }, [gl, scene, camera, size]);
  const k = cenaEm(t);
  scene.background = new THREE.Color(CEU[k]);
  scene.fog = null;
  scene.environmentIntensity = k === 1 ? 0.35 : 0.5;
  gl.toneMappingExposure = k === 1 ? 1.0 : 0.95;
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
      <div style={{ fontFamily: SPACE, fontWeight: 700, fontSize: 104, lineHeight: 1.0, color: "#fff", textShadow: contorno }}>IMPRESSORA NÃO IMPRIME?</div>
      <div style={{ fontFamily: SPACE, fontWeight: 700, fontSize: 116, lineHeight: 1.05, color: "#ffd23f", textShadow: contorno, transform: `scale(${1 + 0.06 * Math.sin(t * 6)})` }}>A FILA TRAVOU</div>
    </div>
  );
};
type Chip = [number, number, string, string?, number?];
const C = CENAS;
const CHIPS: Chip[] = [
  [C[1] + 0.3, C[2] - 0.2, "UM ARQUIVO ESTRAGADO TRAVA TUDO", "#ff6a5a", 56],
  [C[2] + 0.2, C[3] - 0.2, "3 PASSOS · SEM CHAMAR NINGUÉM", "#12d6ff", 58],
  [C[4] + 1.2, C[4] + 2.9, "ESPERE 10 SEGUNDOS", "#ffd23f", 64],
  [C[7] + 0.3, C[8] - 0.2, "SÓ TIRA O QUE ESTÁ PRESO", "#3fdc66", 60],
  [C[9] + 0.3, C[10] - 0.2, "A FILA VOLTOU A ANDAR", "#3fdc66", 64],
];
const Chips: React.FC<{ t: number }> = ({ t }) => {
  const c = CHIPS.find(([a, b]) => t >= a && t < b);
  if (!c) return null;
  const [a, b, txt, cor = "#12d6ff", tam = 64] = c;
  const op = janela(t, a, a + 0.15, b - 0.15, b);
  const s = 0.85 + 0.15 * liso(t, a, a + 0.2) + 0.06 * Math.exp(-(t - a) * 6);
  return (
    <div style={{ position: "absolute", top: 230, left: 40, right: 40, display: "flex", justifyContent: "center", opacity: op, transform: `scale(${s})` }}>
      <div style={{ fontFamily: SPACE, fontWeight: 700, fontSize: tam, color: cor, background: "rgba(11,13,18,.82)", borderRadius: 26, padding: "8px 34px", textAlign: "center", lineHeight: 1.1 }}>{txt}</div>
    </div>
  );
};
// Passo numerado (chip grande "1", "2", "3") enquanto a ação acontece
const PASSOS: [number, number, string, string][] = [
  [C[3], C[4], "1", "CANCELE OS DOCUMENTOS"],
  [C[4], C[5], "1", "DESLIGUE E LIGUE A IMPRESSORA"],
  [C[5], C[6], "2", "PARE O SPOOLER"],
  [C[6], C[7], "3", "APAGUE A PASTA PRINTERS"],
  [C[8], C[9], "3", "CLIQUE EM INICIAR"],
];
const Passo: React.FC<{ t: number }> = ({ t }) => {
  const p = PASSOS.find(([a, b]) => t >= a && t < b);
  if (!p) return null;
  const [a, b, n, txt] = p;
  const op = janela(t, a, a + 0.15, b - 0.12, b);
  const s = 0.8 + 0.2 * liso(t, a, a + 0.25) + 0.08 * Math.exp(-(t - a) * 6);
  return (
    <div style={{ position: "absolute", top: 170, left: 40, right: 40, display: "flex", justifyContent: "center", alignItems: "center", gap: 24, opacity: op, transform: `scale(${s})` }}>
      <div style={{ fontFamily: SPACE, fontWeight: 700, fontSize: 130, width: 170, height: 170, lineHeight: "170px", textAlign: "center", color: "#fff", borderRadius: 85, background: "linear-gradient(135deg,#8b3dff,#3b6bff,#12d6ff)", border: "6px solid #fff" }}>{n}</div>
      <div style={{ fontFamily: SPACE, fontWeight: 700, fontSize: 52, color: "#fff", background: "rgba(11,13,18,.85)", borderRadius: 24, padding: "10px 26px", lineHeight: 1.1, maxWidth: 650 }}>{txt}</div>
    </div>
  );
};
// Fecho: Akylla Studio + WhatsApp
const Fecho: React.FC<{ t: number }> = ({ t }) => {
  const a = C[10];
  if (t < a) return null;
  const op = liso(t, a, a + 0.25);
  const zap = t >= C[11] - 0.3;
  return (
    <div style={{ position: "absolute", top: 190, left: 30, right: 30, textAlign: "center", opacity: op }}>
      <div style={{ fontFamily: SPACE, fontWeight: 700, fontSize: 72, color: "#fff", textShadow: contorno }}>NÃO RESOLVEU?</div>
      <div style={{ fontFamily: SPACE, fontWeight: 700, fontSize: 56, color: "#12d6ff", background: "rgba(11,13,18,.85)", borderRadius: 24, padding: "6px 24px", display: "inline-block", marginTop: 8 }}>A AKYLLA STUDIO RESOLVE PRA VOCÊ</div>
      {zap && (
        <div style={{ marginTop: 18, fontFamily: SPACE, fontWeight: 700, fontSize: 64, whiteSpace: "nowrap", color: "#3fdc66", background: "rgba(11,13,18,.85)", borderRadius: 28, padding: "8px 24px", display: "inline-block" }}>WhatsApp (62) 99165-7619</div>
      )}
    </div>
  );
};
// Legenda grande: 1 a 2 palavras por vez, a palavra falada em amarelo
const blocos = (() => {
  const out: { de: number; ate: number; ps: typeof PALAVRAS }[] = [];
  let cur: typeof PALAVRAS = [];
  PALAVRAS.forEach((p, i) => {
    cur.push(p);
    const prox = PALAVRAS[i + 1];
    const curto = p.text.replace(/[^\p{L}\p{N}]/gu, "").length <= 3;
    if (!prox || cur.length >= 2 || (!curto && p.text.length > 8) || prox.start - p.end > 0.25 || /[,.:!?]$/.test(p.text)) { out.push({ de: cur[0].start, ate: cur[cur.length - 1].end, ps: cur }); cur = []; }
  });
  return out;
})();
const Legenda: React.FC<{ t: number }> = ({ t }) => {
  const b = blocos.find((x, i) => t >= x.de - 0.05 && t < (blocos[i + 1]?.de ?? x.ate + 0.4));
  if (!b) return null;
  const pop = 1 + 0.12 * Math.exp(-(t - b.de) * 12);
  return (
    <div style={{ position: "absolute", top: 1240, left: 40, right: 40, display: "flex", justifyContent: "center", flexWrap: "wrap", columnGap: 26, transform: `scale(${pop})` }}>
      {b.ps.map((p, i) => (
        <span key={i} style={{ fontFamily: SPACE, fontWeight: 700, fontSize: 92, color: t >= p.start ? "#ffd23f" : "#ffffff", textShadow: contorno, textTransform: "uppercase" }}>{p.text.replace(/[,.:!?]$/, "")}</span>
      ))}
    </div>
  );
};
const chicote = (t: number) => CORTES.reduce((m, c) => Math.max(m, c > 0.1 ? janela(t, c - 0.09, c, c + 0.02, c + 0.16) : 0), 0) * 0.8;

const Video: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  const v = chicote(t);
  const tx = useTexturas();
  return (
    <AbsoluteFill style={{ background: "#0b0d12" }}>
      <AbsoluteFill style={{ filter: v > 0.01 ? `blur(${v * 10}px)` : undefined }}>
        {tx && (
          <ThreeCanvas width={width} height={height} style={{ position: "absolute" }} shadows gl={{ antialias: true }}>
            <Cena3D t={t} tx={tx} />
          </ThreeCanvas>
        )}
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 60%, rgba(0,0,0,.3) 100%)" }} />
      <Gancho t={t} />
      <Chips t={t} />
      <Passo t={t} />
      <Fecho t={t} />
      <Legenda t={t} />
      <Audio src={staticFile("narracao.wav")} />
      <Audio src={staticFile("trilha.mp3")} volume={(f) => volumeTrilha(f / fps, PALAVRAS) * liso(f / fps, 0, 0.6) * (1 - liso(f / fps, DURACAO - 1.5, DURACAO))} />
      <Audio src={staticFile("sons.wav")} volume={0.5} />
    </AbsoluteFill>
  );
};
export const RemotionRoot: React.FC = () => <Composition id="Video" component={Video} durationInFrames={Math.round(DURACAO * 30)} fps={30} width={1080} height={1920} />;
