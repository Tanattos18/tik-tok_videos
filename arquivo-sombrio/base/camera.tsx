import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile } from "remotion";

// Movimento de câmera dos planos: [escala, deslocamento x, deslocamento y em px] no início e no fim do plano.
export type Quadro = [number, number, number];

export const suave = (p: number) => Easing.inOut(Easing.cubic)(Math.min(1, Math.max(0, p)));

export function mover(p: number, de: Quadro, ate: Quadro): string {
  const k = suave(p);
  const [s, x, y] = de.map((v, i) => v + (ate[i] - v) * k);
  return `translate(${x}px, ${y}px) scale(${s})`;
}

// Cenário pintado pela IA (public/cenarios do episódio) com movimento lento de câmera.
// `children` (SVG 1080x1920) se move junto com a imagem: luz numa porta, olhos numa janela...
export const Foto: React.FC<{ nome: string; p: number; de?: Quadro; ate?: Quadro; escuro?: number; tinta?: string; children?: React.ReactNode }> = ({
  nome, p, de = [1.04, 0, 0], ate = [1.12, 0, -20], escuro = 0.12, tinta, children,
}) => (
  <AbsoluteFill style={{ overflow: "hidden" }}>
    <AbsoluteFill style={{ transform: mover(p, de, ate) }}>
      <Img src={staticFile(`cenarios/${nome}.png`)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      {children && <svg width={1080} height={1920} style={{ position: "absolute" }}>{children}</svg>}
    </AbsoluteFill>
    {tinta && <AbsoluteFill style={{ background: tinta, mixBlendMode: "color" }} />}
    <AbsoluteFill style={{ background: `rgba(3,4,7,${escuro})` }} />
  </AbsoluteFill>
);

// Mesma câmera para cenas desenhadas (SVG 1080x1920).
export const Camera: React.FC<{ p: number; de?: Quadro; ate?: Quadro; children: React.ReactNode }> = ({ p, de = [1, 0, 0], ate = [1.08, 0, -20], children }) => (
  <AbsoluteFill style={{ overflow: "hidden" }}>
    <AbsoluteFill style={{ transform: mover(p, de, ate) }}>{children}</AbsoluteFill>
  </AbsoluteFill>
);

// Tremor (lanterna na mão, susto). Determinístico pelo tempo.
export const tremor = (t: number, forca: number) => [Math.sin(t * 13.1) * forca + Math.sin(t * 29.7) * forca * 0.4, Math.cos(t * 11.3) * forca * 0.8];

// Piscar de luz fraca: 1 = acesa.
export const piscar = (t: number) => (Math.sin(t * 37) > 0.93 || Math.sin(t * 5.3 + 1) > 0.985 ? 0.35 : 1);

export const fade = (t: number, d: number, entra = 0.25, sai = 0.25) =>
  interpolate(t, [0, entra, d - sai, d], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
