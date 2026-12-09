import React from "react";
import { AbsoluteFill } from "remotion";
import { loadFont as gloock } from "@remotion/google-fonts/Gloock";
import { loadFont as crimson } from "@remotion/google-fonts/CrimsonPro";
import { COR } from "./paleta";

// Camada de tela do vídeo 9:16: cabeçalho da série, legenda, cartão de "continua", granulado e vinheta.
// Texto só entre y=168 e y=1330 (regra do estúdio para 9:16).

export const TITULO = gloock().fontFamily;
export const TEXTO = crimson("normal", { weights: ["400", "600"], subsets: ["latin", "latin-ext"] }).fontFamily;

export const Acabamento: React.FC<{ grao?: number }> = ({ grao = 0.09 }) => (
  <>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, transparent 45%, rgba(0,0,0,0.78) 100%)" }} />
    <AbsoluteFill style={{ opacity: grao, mixBlendMode: "overlay" }}>
      <svg width="100%" height="100%">
        <filter id="graoTela">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={3} />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#graoTela)" />
      </svg>
    </AbsoluteFill>
  </>
);

// Marcador da série: 5 partes, a atual acesa.
export const Partes: React.FC<{ atual: number; total?: number; tam?: number }> = ({ atual, total = 5, tam = 16 }) => (
  <div style={{ display: "flex", gap: tam * 0.9, justifyContent: "center" }}>
    {Array.from({ length: total }, (_, i) => (
      <div
        key={i}
        style={{
          width: tam,
          height: tam,
          transform: "rotate(45deg)",
          background: i + 1 === atual ? COR.ambar : "transparent",
          border: `2px solid ${i + 1 <= atual ? COR.ambar : COR.ossoEscuro}`,
          boxShadow: i + 1 === atual ? `0 0 18px ${COR.ambar}` : "none",
        }}
      />
    ))}
  </div>
);

export const Cabecalho: React.FC<{ numero: string; titulo: string; parte: number }> = ({ numero, titulo, parte }) => (
  <AbsoluteFill style={{ top: 190, height: 260, alignItems: "center", textAlign: "center" }}>
    <div style={{ fontFamily: TEXTO, fontWeight: 600, fontSize: 30, letterSpacing: 9, color: COR.ambar }}>ARQUIVO Nº {numero}</div>
    <div style={{ fontFamily: TITULO, fontSize: 74, color: COR.osso, marginTop: 6, textShadow: "0 4px 24px #000" }}>{titulo}</div>
    <div style={{ marginTop: 22, display: "flex", alignItems: "center", gap: 22 }}>
      <span style={{ fontFamily: TEXTO, fontSize: 28, letterSpacing: 5, color: COR.ossoEscuro }}>PARTE {parte}/5</span>
      <Partes atual={parte} />
    </div>
  </AbsoluteFill>
);

// Legenda grande: palavras em maiúsculas, a palavra-chave em âmbar.
export const Legenda: React.FC<{ texto: string; destaque?: string[]; y?: number }> = ({ texto, destaque = [], y = 1140 }) => (
  <AbsoluteFill style={{ top: y, height: 190, alignItems: "center", justifyContent: "center", padding: "0 90px" }}>
    <div style={{ fontFamily: TITULO, fontSize: 82, lineHeight: 1.08, textAlign: "center", color: COR.osso, textShadow: "0 0 30px #000, 0 6px 8px #000" }}>
      {texto.split(" ").map((p, i) => (
        <span key={i} style={{ color: destaque.includes(p) ? COR.ambar : COR.osso, margin: "0 12px", display: "inline-block" }}>
          {p}
        </span>
      ))}
    </div>
  </AbsoluteFill>
);

const NOMES: Record<string, string> = { odete: "DONA ODETE", rafael: "RAFAEL", lia: "LIA", vulto: "???" };

// Legenda viva: mostra até 3 palavras da fala atual, a palavra dita agora em âmbar. Falas de personagem ganham o nome em cima.
export const LegendaViva: React.FC<{ palavras: { text: string; start: number; end: number; quem: string; linha: number }[]; t: number; y?: number }> = ({ palavras, t, y = 1150 }) => {
  const i = palavras.findIndex((p) => p.start <= t + 0.05 && t < p.end + 0.35);
  if (i < 0) return null;
  const atual = palavras[i];
  const daLinha = palavras.map((p, k) => ({ ...p, k })).filter((p) => p.linha === atual.linha);
  const pos = daLinha.findIndex((p) => p.k === i);
  const ini = Math.floor(pos / 3) * 3;
  const grupo = daLinha.slice(ini, ini + 3);
  const vulto = atual.quem === "vulto";
  return (
    <AbsoluteFill style={{ top: y, height: 200, alignItems: "center", justifyContent: "center", padding: "0 70px" }}>
      {NOMES[atual.quem] && (
        <div style={{ fontFamily: TEXTO, fontWeight: 600, fontSize: 30, letterSpacing: 8, color: vulto ? "#b3261b" : COR.ambar, marginBottom: 6, textShadow: "0 2px 12px #000" }}>
          {NOMES[atual.quem]}
        </div>
      )}
      <div style={{ fontFamily: TITULO, fontSize: vulto ? 120 : 84, lineHeight: 1.08, textAlign: "center", textShadow: "0 0 30px #000, 0 6px 8px #000" }}>
        {grupo.map((p) => {
          const agora = p.k === i;
          const dito = p.start <= t + 0.05;
          return (
            <span
              key={p.k}
              style={{
                margin: "0 12px",
                display: "inline-block",
                color: vulto ? "#c7392b" : agora ? COR.ambar : COR.osso,
                opacity: dito ? 1 : 0.35,
                transform: agora ? "scale(1.06)" : "none",
              }}
            >
              {p.text.toUpperCase()}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

export const CartaoContinua: React.FC<{ proxima: number }> = ({ proxima }) => (
  <AbsoluteFill style={{ top: 900, height: 420, alignItems: "center", justifyContent: "center" }}>
    <div style={{ border: `2px solid ${COR.ambar}`, padding: "34px 64px", background: "rgba(5,5,7,0.82)", textAlign: "center", boxShadow: `0 0 60px rgba(232,150,63,0.25)` }}>
      <div style={{ fontFamily: TEXTO, fontSize: 30, letterSpacing: 10, color: COR.ossoEscuro }}>CONTINUA NA</div>
      <div style={{ fontFamily: TITULO, fontSize: 96, color: COR.ambar, margin: "6px 0 18px" }}>PARTE {proxima}</div>
      <Partes atual={proxima} tam={18} />
      <div style={{ fontFamily: TEXTO, fontSize: 34, color: COR.osso, marginTop: 22 }}>comente <b style={{ color: COR.ambar }}>PARTE {proxima}</b> para liberar</div>
    </div>
  </AbsoluteFill>
);
