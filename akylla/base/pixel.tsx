import React from "react";
import * as THREE from "three";
import { ThreeCanvas } from "@remotion/three";
import { loadFont } from "@remotion/google-fonts/Silkscreen";

// Formato "pixel por dentro" do Akylla (14/12/2026). Referência estudada: 8BitEngineering (mecanismo em 3D pixelado + som
// sincronizado). Estilo PRÓPRIO: paleta escura com o degradê da marca (roxo → azul → ciano), fonte Silkscreen; nunca a
// paleta azul de planta nem a fonte deles.
// O 3D é renderizado em 1/ESCALA da resolução e ampliado sem suavizar: vira pixel de verdade e renderiza ~ESCALA² vezes mais rápido.
// Use ESCALA 2 (540×960): com 4 o usuário achou o vídeo com cara de 420p (14/12/2026); o pixel tem que ser fino e o modelo detalhado.

export const PIXEL = loadFont("normal", { weights: ["400", "700"], subsets: ["latin", "latin-ext"] }).fontFamily; // Silkscreen: a Pixelify desenhava o C igual ao O
export const COR8 = { fundo: "#0b0d12", fundo2: "#151a2e", roxo: "#8b3dff", azul: "#3b6bff", ciano: "#12d6ff", amarelo: "#ffd23f", fogo: "#ff6b2c", texto: "#f4f1e8" };

/** Canvas 3D pixelado: desenha em (1080/escala × 1920/escala) e amplia com image-rendering: pixelated. */
export const TelaPixel: React.FC<{ escala?: number; children: React.ReactNode }> = ({ escala = 2, children }) => (
  <div style={{ position: "absolute", left: 0, top: 0, width: 1080 / escala, height: 1920 / escala, transform: `scale(${escala})`, transformOrigin: "0 0", imageRendering: "pixelated" }}>
    <ThreeCanvas width={1080 / escala} height={1920 / escala} gl={{ antialias: false }} style={{ imageRendering: "pixelated" }}>
      {children}
    </ThreeCanvas>
  </div>
);

/** Material em degraus (cara de jogo antigo): 3 ou 4 tons por cor, sem degradê suave. */
const degraus = (() => {
  const d = new Uint8Array([60, 140, 210, 255]);
  const t = new THREE.DataTexture(d, d.length, 1, THREE.RedFormat);
  t.minFilter = t.magFilter = THREE.NearestFilter;
  t.needsUpdate = true;
  return t;
})();
export const mat8 = (cor: string | number, brilho = 0) => new THREE.MeshToonMaterial({ color: cor, gradientMap: degraus, emissive: new THREE.Color(cor), emissiveIntensity: brilho });

/** Contorno escuro de pixel art em todas as malhas do grupo (as arestas vivas viram linhas de 1 pixel do 3D). */
export const contornar = (raiz: THREE.Object3D, cor = 0x0b0d12, angulo = 30) => {
  const malhas: THREE.Mesh[] = [];
  raiz.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh && !(m.material as THREE.MeshBasicMaterial).isMeshBasicMaterial) malhas.push(m); });
  for (const m of malhas) m.add(new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry, angulo), new THREE.LineBasicMaterial({ color: cor })));
};

/** Fundo da cena: grade de pixels escura com o degradê da marca embaixo (div, atrás do canvas). */
export const Fundo8: React.FC<{ t: number }> = ({ t }) => (
  <div style={{ position: "absolute", inset: 0, background: `linear-gradient(180deg, ${COR8.fundo} 0%, ${COR8.fundo2} 70%, #241a4a 100%)` }}>
    <div style={{ position: "absolute", inset: 0, opacity: 0.18, backgroundImage: "linear-gradient(#3b6bff 2px, transparent 2px), linear-gradient(90deg, #3b6bff 2px, transparent 2px)", backgroundSize: "60px 60px", backgroundPosition: `0 ${(t * 20) % 60}px` }} />
  </div>
);

/** Etiqueta em caixa de pixel (topo): "VELOCIDADE REAL", "33 EXPLOSÕES POR SEGUNDO". */
export const Etiqueta8: React.FC<{ texto: string; y: number; cor?: string; tam?: number; seta?: boolean }> = ({ texto, y, cor = COR8.ciano, tam = 44, seta }) => (
  <div style={{ position: "absolute", top: y, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
    <div style={{ fontFamily: PIXEL, fontWeight: 700, fontSize: tam, color: cor, background: "rgba(11,13,18,.88)", border: `6px solid ${cor}`, boxShadow: "8px 8px 0 #000", padding: "10px 22px", letterSpacing: 0, textTransform: "uppercase", lineHeight: 1.1, textAlign: "center", maxWidth: 960 }}>
      {seta ? "▶ " : ""}{texto}
    </div>
  </div>
);

/** "BANG!" que pula na hora exata da explosão (tExp = instante da última explosão, em s). */
export const Bang: React.FC<{ t: number; tExp: number; x: number; y: number; texto?: string }> = ({ t, tExp, x, y, texto = "BANG!" }) => {
  const k = t - tExp;
  if (k < 0 || k > 0.35) return null;
  const s = k < 0.06 ? 0.6 + k * 8 : 1.08 - (k - 0.06) * 0.3;
  return (
    <div style={{ position: "absolute", left: x - 300, top: y - 60, width: 600, textAlign: "center", transform: `scale(${s})`, opacity: 1 - Math.max(0, k - 0.22) / 0.13,
      fontFamily: PIXEL, fontWeight: 700, fontSize: 96, color: COR8.amarelo, textShadow: "6px 6px 0 #c8453b, 10px 10px 0 #000" }}>{texto}</div>
  );
};

/** Conta-giros em pixel no canto (rpm real do que está na tela). */
export const ContaGiros: React.FC<{ rpm: number; max?: number }> = ({ rpm, max = 9000 }) => {
  const a = -120 + 240 * Math.min(1, rpm / max);
  return (
    <div style={{ position: "absolute", right: 50, bottom: 250, width: 230, height: 230, borderRadius: "50%", background: "rgba(11,13,18,.9)", border: `8px solid ${COR8.roxo}`, boxShadow: "8px 8px 0 #000" }}>
      <div style={{ position: "absolute", left: 111, top: 30, width: 8, height: 85, background: COR8.fogo, transformOrigin: "50% 100%", transform: `rotate(${a}deg)` }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 128, textAlign: "center", fontFamily: PIXEL, fontWeight: 700, fontSize: 44, color: COR8.texto }}>{Math.round(rpm)}</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 172, textAlign: "center", fontFamily: PIXEL, fontSize: 26, color: COR8.ciano }}>RPM</div>
    </div>
  );
};

/** Ângulo de um eixo com a rotação mudando por etapas: etapas = [[t0, rpm0], [t1, rpm1], ...] (rampa linear entre elas).
 *  Devolve o ângulo em voltas (integral exata), o mesmo que o sintetizar.py usa para o som: imagem e som saem da mesma conta. */
export const voltas = (t: number, etapas: [number, number][]) => {
  let v = 0;
  for (let i = 0; i < etapas.length; i++) {
    const [t0, r0] = etapas[i];
    const [t1, r1] = etapas[i + 1] ?? [Infinity, r0];
    if (t <= t0) break;
    const fim = Math.min(t, t1), dt = fim - t0;
    const rFim = t1 === Infinity ? r0 : r0 + (r1 - r0) * (dt / (t1 - t0));
    v += ((r0 + rFim) / 2) * dt / 60;
  }
  return v;
};
export const rpmEm = (t: number, etapas: [number, number][]) => {
  for (let i = etapas.length - 1; i >= 0; i--) {
    const [t0, r0] = etapas[i];
    if (t >= t0) { const p = etapas[i + 1]; return p ? r0 + (p[1] - r0) * ((t - t0) / (p[0] - t0)) : r0; }
  }
  return etapas[0][1];
};
// confere a integral: 60 rpm por 1 s = 1 volta; rampa 0→120 rpm em 1 s = 1 volta
if (Math.abs(voltas(1, [[0, 60]]) - 1) > 1e-9 || Math.abs(voltas(1, [[0, 0], [1, 120]]) - 1) > 1e-9) throw new Error("voltas() errada");
