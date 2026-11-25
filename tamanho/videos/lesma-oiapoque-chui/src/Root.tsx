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

// Lesma do Oiapoque ao Chuí (Tamanho de Tudo, formato "história com gente"): Tito, 6 anos, e uma lesma de 10 anos de viagem.
const VERDE = "#bfe3f5", MAPA = "#d8ecff", NOITE = "#bfe3f5";
const CEU = [VERDE, VERDE, MAPA, MAPA, VERDE, VERDE, "#e8dcc4", NOITE, MAPA, MAPA, MAPA, VERDE, VERDE, "#ffe9b0", VERDE, VERDE, VERDE];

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
  scene.background = new THREE.Color(CEU[k]);
  scene.fog = null;
  scene.environmentIntensity = 0.55;
  gl.toneMappingExposure = 0.95;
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
      <div style={{ fontFamily: SPACE, fontWeight: 700, fontSize: 62, lineHeight: 1.0, color: "#fff", textShadow: contorno }}>LESMA DO OIAPOQUE AO CHUÍ</div>
      <div style={{ fontFamily: SPACE, fontWeight: 700, fontSize: 84, lineHeight: 1.05, color: "#ffd23f", textShadow: contorno, transform: `scale(${1 + 0.06 * Math.sin(t * 6)})` }}>QUANTO TEMPO?</div>
    </div>
  );
};
// Chips (1 informação por vez): [início, fim, texto, cor, tamanho]
type Chip = [number, number, string, string?, number?];
const CHIPS: Chip[] = [
  [CENAS[1] + 0.3, CENAS[2] - 0.2, "OIAPOQUE (AP)", "#7fe39a", 64],
  [CENAS[2] + 0.2, CENAS[3] - 0.2, "DESTINO: CHUÍ (RS)", "#8fd0ff", 56],
  [CENAS[3] + 0.4, CENAS[4] - 0.2, "4.200 KM EM LINHA RETA", "#ffd23f", 56],
  [CENAS[4] + 0.3, CENAS[5] - 0.2, "CARRO: 2 DIAS", "#ffffff", 70],
  [CENAS[5] + 0.3, CENAS[6] - 0.2, "A PÉ: 35 DIAS", "#ffffff", 70],
  [CENAS[6] + 0.3, CENAS[7] - 0.2, "LESMA: 48 METROS POR HORA", "#ffd23f", 48],
  [CENAS[7] + 0.3, CENAS[8] - 0.2, "1 DIA = 1 KM", "#ffd23f", 74],
  [CENAS[11] + 0.2, CENAS[12] - 0.2, "TITO TEM 16 ANOS", "#7fe39a", 62],
  [CENAS[12] + 0.2, CENAS[13] - 0.2, "SÓ NA IMAGINAÇÃO", "#8fd0ff", 56],
  [CENAS[13] + 0.2, CENAS[14] - 0.2, "ESTIMATIVAS VARIAM", "#ffffff", 54],
  [CENAS[14] + 0.3, CENAS[15] - 0.2, "OIAPOQUE → CHUÍ", "#ffffff", 62],
  [CENAS[15] + 0.2, CENAS[16] - 0.1, "QUASE 10 ANOS", "#ffd23f", 84],
  [CENAS[16] + 0.3, DURACAO - 1.7, "E O TITO, O QUE VAI SER?", "#ff8a6a", 56],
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
// Mapa do Brasil (contorno simplificado desenhado aqui) com a lesma andando do Oiapoque ao Chuí
const PROJ = (lon: number, lat: number): [number, number] => [(lon + 74.5) * 10, (6 - lat) * 10];
const BRASIL: [number, number][] = [[-51.6, 4.4], [-54, 2.3], [-56.5, 1.9], [-58.5, 1.3], [-60.2, 5.3], [-62, 4.2], [-64, 4.2], [-67, 1.8], [-69.9, 1.1], [-69.5, -1.0], [-69.9, -4.2], [-72.5, -7.3], [-74, -7.5], [-73.2, -9.4], [-72.2, -10], [-70.6, -11], [-68.7, -11], [-65.3, -9.8], [-65, -12], [-60.5, -13.5], [-60.2, -16.2], [-58.4, -16.3], [-57.6, -18], [-58.2, -19.8], [-57.8, -22.2], [-55.8, -22.3], [-55.4, -24], [-54.6, -25.6], [-53.7, -26.2], [-54.5, -27.5], [-56, -28.2], [-57.6, -30.2], [-53.4, -33.7], [-52.2, -32.2], [-50.2, -30], [-49.7, -28.5], [-48.6, -26.5], [-48.5, -25.4], [-47.9, -24.8], [-45.5, -23.7], [-43.2, -23], [-41, -22], [-40, -19.5], [-39.1, -17.7], [-38.9, -15], [-38.5, -13], [-37.2, -11], [-35.2, -9], [-34.8, -7.2], [-35.3, -5.2], [-37.2, -4.8], [-39.5, -3], [-42, -2.8], [-44.5, -2.5], [-44.6, -1], [-47, -0.7], [-48.5, -1.3], [-50, -0.2], [-51, 1.5]];
const OIA = PROJ(-51.6, 4.4), CHUI = PROJ(-53.4, -33.7);
const caminho = BRASIL.map((p, i) => `${i ? "L" : "M"}${PROJ(p[0], p[1]).map((v) => v.toFixed(1)).join(" ")}`).join(" ") + "Z";
const Mapa: React.FC<{ t: number }> = ({ t }) => {
  const k = cenaEm(t);
  if (![2, 3, 8, 9, 10].includes(k)) return null;
  const u = t - CENAS[k], dur = CENAS[k + 1] - CENAS[k];
  // progresso da lesma (0 a 1) e anos corridos: 8 = ano 0→1, 9 = 1→5, 10 = 5→9,9
  const ano = k === 8 ? liso(u, 0.3, dur - 0.2) : k === 9 ? 1 + 4 * liso(u, 0.2, dur - 0.2) : k === 10 ? 5 + 4.9 * liso(u, 0.2, dur - 0.3) : 0;
  const prog = ano / 9.9;
  const pos: [number, number] = [OIA[0] + (CHUI[0] - OIA[0]) * prog, OIA[1] + (CHUI[1] - OIA[1]) * prog];
  const traco = k === 3 ? liso(u, 0.3, 2.2) : prog;
  const op = janela(t, CENAS[k], CENAS[k] + 0.2, CENAS[k + 1] - 0.2, CENAS[k + 1]);
  const pin = (xy: [number, number], nome: string, cor: string, delay: number, lado: number) => {
    const s = 1 - Math.pow(1 - liso(k === 2 ? u : 9, delay, delay + 0.4), 3);
    return (
      <g transform={`translate(${xy[0]} ${xy[1]}) scale(${s})`}>
        <circle r="9" fill={cor} stroke="#0b0d12" strokeWidth="3" />
        <text x={lado * 16} y="6" textAnchor={lado > 0 ? "start" : "end"} fontFamily={SPACE} fontWeight="700" fontSize="22" fill="#0b0d12" stroke="#fff" strokeWidth="5" paintOrder="stroke">{nome}</text>
      </g>
    );
  };
  const idade = Math.floor(6 + ano);
  return (
    <div style={{ position: "absolute", top: 330, left: 90, width: 900, height: 780, opacity: op, background: "rgba(255,255,255,.88)", borderRadius: 48, boxShadow: "0 12px 40px rgba(0,0,0,.35)" }}>
      <svg viewBox="-10 -20 420 440" width="900" height="780" style={{ position: "absolute", left: 0, top: 0 }}>
        <path d={caminho} fill="#7fcf86" stroke="#2f7f3a" strokeWidth="3" strokeLinejoin="round" />
        <line x1={OIA[0]} y1={OIA[1]} x2={OIA[0] + (CHUI[0] - OIA[0]) * traco} y2={OIA[1] + (CHUI[1] - OIA[1]) * traco} stroke="#f6a623" strokeWidth="7" strokeDasharray={k === 3 ? "14 8" : "0"} strokeLinecap="round" />
        {pin(OIA, "OIAPOQUE", "#ff5a4a", 0.3, 1)}
        {pin(CHUI, "CHUÍ", "#2f5cff", 1.6, 1)}
        {k >= 8 && (
          <g transform={`translate(${pos[0]} ${pos[1]})`}>
            <ellipse cx="0" cy="0" rx="13" ry="8" fill="#e9a64f" stroke="#a8541c" strokeWidth="3" />
            <circle cx="9" cy="-8" r="3" fill="#fff" stroke="#141018" strokeWidth="1.5" />
          </g>
        )}
      </svg>
      {k >= 8 && (
        <div style={{ position: "absolute", left: 36, bottom: 30, fontFamily: SPACE, fontWeight: 700, color: "#0b0d12", lineHeight: 1.05 }}>
          <div style={{ fontSize: 76 }}>ANO {ano < 1 ? "0" : Math.round(ano * 10) / 10 === 9.9 ? "9,9" : Math.round(ano)}</div>
          <div style={{ fontSize: 46, color: "#2f5cff" }}>TITO: {idade} ANOS</div>
        </div>
      )}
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
      <Mapa t={t} />
      <Fim t={t} />
      <Legenda t={t} />
      <Audio src={staticFile("narracao.wav")} />
      <Audio src={staticFile("trilha.mp3")} volume={(f) => 0.16 * liso(f / fps, 0, 0.6) * (1 - liso(f / fps, DURACAO - 1.5, DURACAO))} />
      <Audio src={staticFile("sons.wav")} volume={0.5} />
    </AbsoluteFill>
  );
};
export const RemotionRoot: React.FC = () => <Composition id="Video" component={Video} durationInFrames={Math.round(DURACAO * 30)} fps={30} width={1080} height={1920} />;
