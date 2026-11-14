// Tela no padrão Akylla (políticas, seção 4): Space Grotesk + Inter, cores da marca, 1 informação por vez.
// Capa (gancho em t=0), Etiqueta presa a um ponto 3D, Numero grande no terço de cima, LegendaCurta (2 a 4 palavras), Assinatura final.
import * as THREE from "three";
import { AbsoluteFill } from "remotion";
import { loadFont as loadSpace } from "@remotion/google-fonts/SpaceGrotesk";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { janela, liso } from "./mat";

export const SPACE = loadSpace("normal", { weights: ["500", "700"], subsets: ["latin"] }).fontFamily;
export const INTER = loadInter("normal", { weights: ["500", "700"], subsets: ["latin"] }).fontFamily;
export const ROXO = "#8b3dff";
export const AZUL_MARCA = "#3b6bff";
export const CIANO = "#12d6ff";
export const DEGRADE = `linear-gradient(90deg, ${ROXO}, ${AZUL_MARCA}, ${CIANO})`;
const SOMBRA = "0 4px 22px rgba(0,0,0,.85), 0 0 4px rgba(0,0,0,.8)";
const textoDegrade = { background: DEGRADE, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", filter: "drop-shadow(0 4px 18px rgba(0,0,0,.8))" } as const;

// Projeta um ponto do mundo 3D na tela (mesma câmera da cena: posição, alvo, fov, up)
const camTmp = new THREE.PerspectiveCamera(40, 1080 / 1920, 0.1, 1000);
export const projetar = (c: { p: THREE.Vector3; l: THREE.Vector3; fov: number; up: THREE.Vector3 }, ponto: [number, number, number], w = 1080, h = 1920) => {
  camTmp.position.copy(c.p);
  camTmp.up.copy(c.up);
  camTmp.fov = c.fov;
  camTmp.aspect = w / h;
  camTmp.lookAt(c.l);
  camTmp.updateProjectionMatrix();
  camTmp.updateMatrixWorld();
  const v = new THREE.Vector3(...ponto).project(camTmp);
  return { x: ((v.x + 1) / 2) * w, y: ((1 - v.y) / 2) * h, frente: v.z < 1 };
};

export const Capa: React.FC<{ t: number; ate: number; a: string; b: string }> = ({ t, ate, a, b }) => {
  const op = 1 - liso(t, ate - 0.45, ate);
  if (op <= 0) return null;
  return (
    <>
      <AbsoluteFill style={{ opacity: op, background: "linear-gradient(180deg, rgba(6,8,14,.82) 0%, rgba(6,8,14,.4) 26%, rgba(6,8,14,0) 40%)" }} />
      <div style={{ position: "absolute", top: 200, left: 40, right: 40, textAlign: "center", opacity: op, fontFamily: SPACE, fontWeight: 700, lineHeight: 1.0, letterSpacing: -2 }}>
        <div style={{ fontSize: 92, color: "#fff", textShadow: SOMBRA }}>{a}</div>
        <div style={{ fontSize: 150, ...textoDegrade }}>{b}</div>
      </div>
    </>
  );
};

// [de, até, texto, ponto 3D]
export type Et = [number, number, string, (t: number) => [number, number, number]];
export const Etiqueta: React.FC<{ t: number; lista: Et[]; cam: Parameters<typeof projetar>[0] }> = ({ t, lista, cam }) => {
  const e = lista.find((x) => t >= x[0] && t < x[1]);
  if (!e) return null;
  const op = janela(t, e[0], e[0] + 0.3, e[1] - 0.3, e[1]);
  const p = projetar(cam, e[3](t));
  if (!p.frente) return null;
  const px = Math.max(170, Math.min(910, p.x));
  const ty = Math.max(230, Math.min(1120, p.y - 190));
  const L = Math.max(0, p.y - ty - 34);
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, opacity: op }}>
      <div style={{ position: "absolute", left: p.x - 9, top: p.y - 9, width: 18, height: 18, borderRadius: 9, background: CIANO, boxShadow: `0 0 18px ${CIANO}` }} />
      <div style={{ position: "absolute", left: p.x - 1.5, top: ty + 34, width: 3, height: L * op, background: "rgba(255,255,255,.85)" }} />
      <div style={{ position: "absolute", left: px, top: ty, transform: `translate(-50%, -50%) scale(${0.9 + 0.1 * op})`, padding: 3, borderRadius: 40, background: DEGRADE, whiteSpace: "nowrap" }}>
        <div style={{ fontFamily: SPACE, fontWeight: 700, fontSize: 44, color: "#fff", background: "rgba(8,10,18,.88)", borderRadius: 38, padding: "8px 28px" }}>{e[2]}</div>
      </div>
    </div>
  );
};

export const Numero: React.FC<{ t: number; de: number; ate: number; valor: string; unidade: string }> = ({ t, de, ate, valor, unidade }) => {
  const op = janela(t, de, de + 0.3, ate - 0.3, ate);
  if (op <= 0) return null;
  return (
    <>
      <AbsoluteFill style={{ opacity: op, background: "linear-gradient(180deg, rgba(6,8,14,.8) 0%, rgba(6,8,14,.4) 24%, rgba(6,8,14,0) 36%)" }} />
    <div style={{ position: "absolute", top: 210, left: 0, right: 0, textAlign: "center", opacity: op, transform: `scale(${0.9 + 0.1 * op})`, fontFamily: SPACE, fontWeight: 700, lineHeight: 1 }}>
      <div style={{ fontSize: 200, letterSpacing: -6, ...textoDegrade }}>{valor}</div>
      <div style={{ fontSize: 48, color: "#fff", textShadow: SOMBRA, marginTop: 6 }}>{unidade}</div>
    </div>
    </>
  );
};

export type Palavra = { text: string; start: number; end: number };
// Blocos de 2 a 4 palavras, quebrando na pausa ou na pontuação
export const blocosCurtos = (palavras: Palavra[]) => {
  const saida: { de: number; ate: number; texto: string }[] = [];
  let atual: Palavra[] = [];
  const fecha = () => {
    if (!atual.length) return;
    saida.push({ de: atual[0].start, ate: atual[atual.length - 1].end, texto: atual.map((p) => p.text).join(" ") });
    atual = [];
  };
  palavras.forEach((p, i) => {
    atual.push(p);
    const prox = palavras[i + 1];
    const pausa = prox ? prox.start - p.end > 0.25 : true;
    const pontua = /[,.:;?!]$/.test(p.text) && atual.length >= 2;
    if (pausa || pontua || atual.length >= 4) fecha();
  });
  return saida;
};
export const LegendaCurta: React.FC<{ t: number; blocos: ReturnType<typeof blocosCurtos> }> = ({ t, blocos }) => {
  const b = blocos.find((x, i) => t >= x.de - 0.05 && t < (blocos[i + 1]?.de ?? x.ate + 0.5) && t < x.ate + 0.5);
  if (!b) return null;
  return (
    <div style={{ position: "absolute", left: 80, right: 80, top: 1235, textAlign: "center", fontFamily: INTER, fontWeight: 700, fontSize: 46, lineHeight: 1.2, color: "#fff", textShadow: "0 2px 12px rgba(0,0,0,.95), 0 0 4px rgba(0,0,0,.95)" }}>
      {b.texto.replace(/[.,;:]$/, "")}
    </div>
  );
};

export const Assinatura: React.FC<{ t: number; de: number; a: string; b?: string }> = ({ t, de, a, b = "POR DENTRO" }) => {
  const op = liso(t, de, de + 0.6);
  if (op <= 0) return null;
  return (
    <>
      <AbsoluteFill style={{ opacity: op, background: "linear-gradient(180deg, rgba(6,8,14,.8) 0%, rgba(6,8,14,.4) 24%, rgba(6,8,14,0) 36%)" }} />
    <div style={{ position: "absolute", top: 210, left: 0, right: 0, textAlign: "center", opacity: op, fontFamily: SPACE, fontWeight: 700, lineHeight: 1.02, letterSpacing: -2 }}>
      <div style={{ fontSize: 96, color: "#fff", textShadow: SOMBRA }}>{a}</div>
      <div style={{ fontSize: 110, ...textoDegrade }}>{b}</div>
    </div>
    </>
  );
};

// Fundo de estúdio em degradê (roxo da marca bem escuro em cima, quase preto embaixo) para scene.background
export const fundoEstudio = (cima = "#1d1838", meio = "#0f1324", baixo = "#05060a") => {
  const cv = document.createElement("canvas");
  cv.width = 4;
  cv.height = 512;
  const c = cv.getContext("2d")!;
  const g = c.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0, cima);
  g.addColorStop(0.55, meio);
  g.addColorStop(1, baixo);
  c.fillStyle = g;
  c.fillRect(0, 0, 4, 512);
  const tx = new THREE.CanvasTexture(cv);
  tx.colorSpace = THREE.SRGBColorSpace;
  return tx;
};
