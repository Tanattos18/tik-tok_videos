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
import { volumeTrilha } from "../../../base/ritmo";
import { INTER, SPACE } from "../../../base/tela";
import { CORTES, distanciaFoco, posicionarCamera } from "./camera";
import { EXTERIORES, construirMundo } from "./mundo";
import { CENAS, DURACAO, PALAVRAS, cenaEm } from "./tempo";

// "Ele não saiu da frente do vulcão" — Harry Truman e o Monte Santa Helena (1980), formato "história com gente".
// Conflito no 1º segundo, "por dentro" (magma, gás, pressão) como reviravolta, comparação brasileira (Pão de Açúcar),
// final que volta ao começo com pedido de comentário de uma palavra.

const FUNDO: Record<number, string> = { 3: "#9cc6f5", 4: "#241810", 5: "#bcd4ea", 7: "#3a8fb0", 8: "#bcd4ea" };
const Cena3D: React.FC<{ t: number; tx: Texturas }> = ({ t, tx }) => {
  const { gl, scene, camera, size } = useThree();
  const w = useMemo(() => construirMundo(), []);
  const ceu = useMemo(() => criarCeu(CEU_DIA, 700), []); // camera.far = 400: a caixa do céu (metade 350) cabe
  const composer = useMemo(() => {
    usarHdri(gl, scene, tx.hdr!);
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    return compositor3d(gl, scene, camera, size, 0.3);
  }, [gl, scene, camera, size]);
  const k = cenaEm(t);
  const cinza = k === 13;
  const ext = EXTERIORES.includes(k) && !cinza;
  scene.background = ext ? new THREE.Color("#8fc4ef") : new THREE.Color(cinza ? "#77726e" : FUNDO[k] ?? "#9cc6f5");
  ceu.ceu.visible = false;
  ceu.acompanhar(camera);
  scene.fog = cinza ? new THREE.FogExp2(new THREE.Color("#77726e"), 0.012) : ext ? new THREE.FogExp2(new THREE.Color("#b9d3ea"), 0.0012) : null;
  scene.environmentIntensity = k === 4 ? 0.3 : 0.5;
  gl.toneMappingExposure = ext ? 0.95 : k === 4 ? 0.9 : 0.95;
  posicionarCamera(camera as THREE.PerspectiveCamera, t);
  w.atualizar(t);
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
    <div style={{ position: "absolute", top: 200, left: 40, right: 40, textAlign: "center", opacity: op }}>
      <div style={{ fontFamily: SPACE, fontWeight: 700, fontSize: 84, lineHeight: 1.0, color: "#fff", textShadow: contorno }}>83 ANOS E NÃO SAIU</div>
      <div style={{ fontFamily: SPACE, fontWeight: 700, fontSize: 92, lineHeight: 1.05, color: "#ffd23f", textShadow: contorno, transform: `scale(${1 + 0.05 * Math.sin(t * 6)})` }}>DA FRENTE DO VULCÃO</div>
    </div>
  );
};
type Chip = [number, number, string, string?, number?];
const CHIPS: Chip[] = [
  [4.3, 6.7, "HARRY TRUMAN · 83 ANOS"],
  [6.8, 8.2, "MONTE SANTA HELENA · EUA", "#e8eef8"],
  [8.5, 9.95, "1980", "#ffd23f", 96],
  [10.1, 10.95, "O VULCÃO ACORDOU", "#ff8a3c"],
  [11.05, 13.0, "123 ANOS DORMINDO", "#e8eef8"],
  [13.3, 14.7, "EVACUAÇÃO", "#ff6a5a"],
  [14.9, 16.9, "HARRY FICOU", "#ffd23f"],
  [17.1, 20.4, "MAGMA SUBINDO", "#ff8a3c"],
  [20.7, 24.3, "CALOMBO: +1,5 m POR DIA", "#ff6a5a"],
  [24.6, 26.1, "MAGMA TEM GÁS", "#ff8a3c"],
  [26.25, 28.1, "COMO REFRIGERANTE SACUDIDO", "#7fc8ff", 56],
  [28.3, 31.9, "PRESSÃO SUBINDO", "#ff6a5a"],
  [33.8, 36.6, "O LADO NORTE SE SOLTA", "#ffd23f"],
  [36.85, 39.9, "MAIOR DESLIZAMENTO REGISTRADO", "#e8eef8", 54],
  [40.1, 44.7, "+1.000 km/h", "#ff8a3c", 110],
  [44.95, 46.5, "−400 m DE ALTURA", "#ffd23f"],
  [46.6, 49.2, "= 1 PÃO DE AÇÚCAR", "#3fdc66"],
  [49.5, 51.3, "57 MORTOS", "#e8eef8"],
  [51.45, 53.1, "HARRY: SOTERRADO", "#ffd23f"],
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
// Legenda grande: 1 a 2 palavras por vez, MAIÚSCULAS ~104 px com contorno, a palavra falada em amarelo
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
    <div style={{ position: "absolute", top: 1130, left: 30, right: 30, display: "flex", justifyContent: "center", flexWrap: "wrap", columnGap: 26, transform: `scale(${pop})` }}>
      {b.ps.map((p, i) => (
        <span key={i} style={{ fontFamily: SPACE, fontWeight: 700, fontSize: 104, color: t >= p.start ? "#ffd23f" : "#ffffff", textShadow: contorno, WebkitTextStroke: "7px #0b0d12", paintOrder: "stroke fill", textTransform: "uppercase" }}>{p.text.replace(/[,.:!?]$/, "")}</span>
      ))}
    </div>
  );
};
// "Chicote" nos cortes: borrão leve + linhas de velocidade por ~0,22 s (sem flash, sem zoom brusco)
const chicote = (t: number) => CORTES.reduce((m, c) => Math.max(m, janela(t, c - 0.09, c, c + 0.02, c + 0.16)), 0);
const Linhas: React.FC<{ v: number }> = ({ v }) => {
  if (v <= 0.01) return null;
  return (
    <AbsoluteFill style={{ opacity: v * 0.8 }}>
      {Array.from({ length: 22 }, (_, i) => (
        <div key={i} style={{ position: "absolute", top: (i * 89) % 1920, left: -200 + ((i * 337) % 900), width: 900, height: 6 + (i % 3) * 4, background: "linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,.7), rgba(255,255,255,0))" }} />
      ))}
    </AbsoluteFill>
  );
};
const Fim: React.FC<{ t: number }> = ({ t }) => {
  const a = CENAS[14] + 0.3;
  if (t < a) return null;
  const op = liso(t, a, a + 0.3);
  return (
    <div style={{ position: "absolute", top: 200, left: 40, right: 40, textAlign: "center", opacity: op }}>
      <div style={{ fontFamily: SPACE, fontWeight: 700, fontSize: 84, color: "#fff", textShadow: contorno }}>COMENTA</div>
      <div style={{ fontFamily: SPACE, fontWeight: 700, fontSize: 130, color: "#ffd23f", textShadow: contorno, transform: `scale(${1 + 0.05 * Math.sin(t * 6)})` }}>SAIRIA</div>
      <div style={{ fontFamily: INTER, fontWeight: 700, fontSize: 46, color: "#e8eef8", textShadow: contorno }}>se você teria saído de lá</div>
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
      <AbsoluteFill style={{ filter: v > 0.01 ? `blur(${v * 10}px)` : undefined, transform: `translateX(${v * -40}px)` }}>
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
      <Fim t={t} />
      <Legenda t={t} />
      {/* Narração: Antônio do Edge (+10%); trilha: ACE-Step local (sons/trilha.py), nivelada 20 dB abaixo da voz; efeitos: sons/efeitos.py */}
      <Audio src={staticFile("narracao.wav")} />
      <Audio src={staticFile("trilha.mp3")} volume={(f) => volumeTrilha(f / fps, PALAVRAS) * liso(f / fps, 0, 0.6) * (1 - liso(f / fps, DURACAO - 1.5, DURACAO))} />
      <Audio src={staticFile("sons.wav")} volume={0.5} />
    </AbsoluteFill>
  );
};
export const RemotionRoot: React.FC = () => <Composition id="Video" component={Video} durationInFrames={Math.round(DURACAO * 30)} fps={30} width={1080} height={1920} />;
