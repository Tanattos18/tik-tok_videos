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
import { EXTERIORES, NOITE, construirMundo } from "./mundo";
import { CENAS, DURACAO, N_AVIOES, PALAVRAS, cenaEm } from "./tempo";

// "A estrada só pro A380" — a logística das peças do Airbus A380 (navio, barcaça, caminhão, 240 km à noite), formato "história com gente".
// Conflito no 1º segundo, o caminho das peças como reviravolta, comparação brasileira (Brasília–Goiânia, meio campo),
// final que volta ao começo com pedido de comentário de uma palavra.

const FUNDO: Record<number, string> = { 8: "#dfe8f5", 9: "#070c24" };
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
  const noite = k === NOITE;
  const ext = EXTERIORES.includes(k);
  scene.background = ext ? new THREE.Color("#8fc4ef") : new THREE.Color(FUNDO[k] ?? "#9cc6f5");
  ceu.ceu.visible = false;
  ceu.acompanhar(camera);
  scene.fog = noite ? new THREE.FogExp2(new THREE.Color("#070c24"), 0.008) : ext ? new THREE.FogExp2(new THREE.Color("#b9d3ea"), 0.0012) : null;
  scene.environmentIntensity = noite ? 0.12 : 0.5;
  gl.toneMappingExposure = noite ? 1.15 : 0.95;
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
      <div style={{ fontFamily: SPACE, fontWeight: 700, fontSize: 84, lineHeight: 1.0, color: "#fff", textShadow: contorno }}>LARGO DEMAIS PRA</div>
      <div style={{ fontFamily: SPACE, fontWeight: 700, fontSize: 92, lineHeight: 1.05, color: "#ffd23f", textShadow: contorno, transform: `scale(${1 + 0.05 * Math.sin(t * 6)})` }}>QUALQUER ESTRADA</div>
    </div>
  );
};
type Chip = [number, number, string, string?, number?];
const CHIPS: Chip[] = [
  [4.1, 5.5, "ESTRADA SÓ PRA ELE", "#ffd23f"],
  [5.7, 7.1, "ASAS · INGLATERRA", "#e8eef8"],
  [7.25, 8.6, "FUSELAGEM · ALEMANHA", "#e8eef8", 56],
  [8.75, 10.0, "CAUDA · ESPANHA", "#e8eef8"],
  [10.2, 12.2, "NÃO CABE NO AVIÃO DE CARGA", "#ff6a5a", 50],
  [12.4, 14.0, "VAI DE NAVIO", "#7fc8ff"],
  [14.3, 15.4, "NAVIO ESPECIAL", "#7fc8ff"],
  [15.55, 17.5, "PAUILLAC · FRANÇA", "#ffd23f"],
  [17.7, 19.7, "BARCAÇA RIO ACIMA", "#7fc8ff"],
  [19.9, 21.3, "BORDEAUX", "#ffd23f"],
  [21.5, 23.9, "SÓ COM MARÉ BAIXA", "#ff8a3c"],
  [24.1, 25.4, "LANGON", "#ffd23f"],
  [25.55, 27.0, "CAMINHÕES", "#e8eef8"],
  [27.2, 29.0, "CARGA DE 50 m", "#ffd23f"],
  [29.1, 30.0, "= ½ CAMPO", "#3fdc66"],
  [30.2, 31.9, "VIADUTO = OBSTÁCULO", "#ff6a5a", 54],
  [32.1, 34.9, "CAMINHO SEM VIADUTOS", "#3fdc66", 56],
  [35.1, 36.2, "ONDE NÃO DAVA…", "#e8eef8"],
  [36.3, 37.8, "CRUZAMENTOS REFEITOS", "#ffd23f", 56],
  [37.9, 39.5, "TRECHOS SÓ PARA COMBOIOS", "#ffd23f", 48],
  [39.7, 41.5, "240 km", "#ffd23f", 110],
  [41.7, 43.4, "MAIS QUE BRASÍLIA–GOIÂNIA", "#3fdc66", 46],
  [43.7, 44.7, "SÓ DE NOITE", "#7fc8ff"],
  [44.9, 46.0, "POLÍCIA FECHA AS RUAS", "#ff6a5a", 50],
  [46.2, 47.95, "A VILA ACORDA", "#ffd23f"],
  [48.2, 49.9, "2004 → 2020", "#ffd23f", 96],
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
const Contagem: React.FC<{ t: number }> = ({ t }) => {
  if (t < 50.35 || t >= 53.3) return null;
  const n = N_AVIOES(t);
  return (
    <div style={{ position: "absolute", top: 205, left: 40, right: 40, textAlign: "center", opacity: janela(t, 50.35, 50.5, 53.1, 53.3) }}>
      <div style={{ fontFamily: SPACE, fontWeight: 700, fontSize: 170, lineHeight: 1, color: "#ffd23f", textShadow: contorno }}>{n}</div>
      <div style={{ fontFamily: SPACE, fontWeight: 700, fontSize: 60, color: "#fff", textShadow: contorno }}>AVIÕES</div>
    </div>
  );
};
const Fim: React.FC<{ t: number }> = ({ t }) => {
  const a = CENAS[11] + 0.3;
  if (t < a) return null;
  const op = liso(t, a, a + 0.3);
  return (
    <div style={{ position: "absolute", top: 200, left: 40, right: 40, textAlign: "center", opacity: op }}>
      <div style={{ fontFamily: SPACE, fontWeight: 700, fontSize: 84, color: "#fff", textShadow: contorno }}>COMENTA</div>
      <div style={{ fontFamily: SPACE, fontWeight: 700, fontSize: 130, color: "#ffd23f", textShadow: contorno, transform: `scale(${1 + 0.05 * Math.sin(t * 6)})` }}>COMBOIO</div>
      <div style={{ fontFamily: INTER, fontWeight: 700, fontSize: 46, color: "#e8eef8", textShadow: contorno }}>se você ficaria acordado pra ver</div>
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
      <Contagem t={t} />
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
