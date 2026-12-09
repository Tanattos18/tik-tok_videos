import React from "react";
import { AbsoluteFill, Composition, Sequence, staticFile, useCurrentFrame, interpolate } from "remotion";
import { Audio } from "@remotion/media";
import { COR } from "../../../base/paleta";
import { Acabamento, CartaoContinua, LegendaViva, Partes, TEXTO } from "../../../base/tela";
import { DURACAO, FIM_FALA, FPS, P, fim, ini } from "./tempo";
import * as C from "./cenas";

// Ep. 1 "A Casa da Rua 9", parte 1/5. Linhas = índices do narracao.txt (0 = primeira linha).
type Plano = { linha: number; off?: number; cena: C.Cena; tag?: boolean; leg?: number }; // leg: altura da legenda (padrão 1150)
const PLANOS: Plano[] = [
  { linha: 0, cena: C.Gancho0, tag: false, leg: 640 },
  { linha: 1, cena: C.RelogioTres },
  { linha: 1, off: 2.3, cena: C.SotaoAcende },
  { linha: 2, cena: C.Arquivista, tag: false },
  { linha: 3, cena: C.Mudanca },
  { linha: 4, cena: C.ChaveBarata },
  { linha: 5, cena: C.Janela },
  { linha: 6, cena: C.OdetePortao },
  { linha: 7, cena: C.OdeteClose },
  { linha: 8, cena: C.RafaelRi },
  { linha: 9, cena: C.NoiteCai, leg: 640 },
  { linha: 10, cena: C.TelefoneToca },
  { linha: 12, cena: C.NoQuarto },
  { linha: 13, cena: C.Janela },
  { linha: 13, off: 2.4, cena: C.SotaoAceso },
  { linha: 14, cena: C.AlguemNela },
  { linha: 15, cena: C.Congelada },
  { linha: 16, cena: C.LuzCorredorCasa },
  { linha: 18, cena: C.DesenhoLia },
  { linha: 18, off: 4.6, cena: C.HomemComprido },
  { linha: 19, cena: C.LiaFala },
  { linha: 20, cena: C.DesenhoLia },
  { linha: 21, cena: C.NoveAoContrario },
  { linha: 22, cena: C.Atravessa, leg: 640 },
  { linha: 23, cena: C.Portao },
  { linha: 24, cena: C.Entrada },
  { linha: 25, cena: C.Corredor },
  { linha: 27, cena: C.CorredorEscuro },
  { linha: 29, cena: C.VultoAparece },
  { linha: 30, cena: C.NuncaDisse },
  { linha: 31, cena: C.Encerramento, tag: false },
];

const comeco = (p: Plano) => Math.max(0, ini(p.linha) + (p.off ?? 0) - 0.12);
const f = (s: number) => Math.round(s * FPS);

// Efeitos: [arquivo em public/sons ou da biblioteca do estúdio, segundo, volume]
const EFEITOS: [string, number, number][] = [
  ["noite", 0, 0.35],
  ["sons/telefone.wav", ini(10), 0.7],
  ["sons/telefone.wav", ini(10) + 3.2, 0.55],
  ["radio-chiado", ini(12), 0.25],
  ["sons/impacto.wav", ini(14), 0.8],
  ["sons/batimento.wav", ini(15), 0.8],
  ["sons/batimento.wav", ini(15) + 1.1, 0.8],
  ["sons/batimento.wav", ini(15) + 2.1, 0.85],
  ["sons/batimento.wav", ini(17), 0.9],
  ["sons/impacto.wav", ini(21) + 0.6, 0.6],
  ["vento-janela", ini(22), 0.25],
  ["portao-rangendo", ini(23), 0.6],
  ["porta-rangendo", ini(25) + 1.5, 0.5],
  ["passos-assoalho", ini(26), 0.7],
  ["passos-assoalho", ini(27), 0.6],
  ["sons/zumbido.wav", ini(28) - 0.5, 0.35],
  ["sons/impacto.wav", ini(29) - 0.1, 0.9],
];
// Arquivos da biblioteca têm sufixo do id: o nome curto aponta para eles.
const ARQ: Record<string, string> = {
  noite: "noite-decbf6f4.mp3",
  "radio-chiado": "radio-chiado-9882c390.mp3",
  "vento-janela": "vento-janela-90fa6e34.mp3",
  "portao-rangendo": "portao-rangendo-d39be335.mp3",
  "porta-rangendo": "porta-rangendo-668b58ba.mp3",
  "passos-assoalho": "passos-assoalho-e6c7c7f3.mp3",
};
const fonte = (n: string) => staticFile(n.startsWith("sons/") ? n : `biblioteca/${ARQ[n]}`);

const Video: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const atual = [...PLANOS].reverse().find((p) => comeco(p) <= t) ?? PLANOS[0];
  // trilha baixa sob a fala, sobe nas pausas e no final
  const falando = P.some((p) => p.start - 0.2 <= t && t <= p.end + 0.3);
  return (
    <AbsoluteFill style={{ background: COR.noite }}>
      {PLANOS.map((p, i) => {
        const de = comeco(p);
        const ate = i + 1 < PLANOS.length ? comeco(PLANOS[i + 1]) : DURACAO;
        const Cena = p.cena;
        return (
          <Sequence key={i} from={f(de)} durationInFrames={Math.max(1, f(ate) - f(de))}>
            <CenaNoTempo cena={Cena} d={ate - de} primeira={i === 0} />
          </Sequence>
        );
      })}
      <Acabamento grao={0.09} />
      {atual.tag !== false && (
        <AbsoluteFill style={{ top: 175, height: 60, alignItems: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 18, fontFamily: TEXTO, fontSize: 25, letterSpacing: 6, color: COR.osso, opacity: 0.85, textShadow: "0 2px 10px #000" }}>
            ARQUIVO Nº 01 · PARTE 1/5 <Partes atual={1} tam={11} />
          </div>
        </AbsoluteFill>
      )}
      {t < ini(31) && <LegendaViva palavras={P} t={t} y={atual.leg ?? 1150} />}
      {t >= ini(31) - 0.3 && <CartaoContinua proxima={2} />}
      <Audio src={staticFile("narracao.wav")} />
      <Audio src={staticFile("sons/trilha.wav")} volume={(fr) => interpolate(fr / FPS, [0, FIM_FALA, DURACAO], [1, 1, 1.4]) * (falando ? 0.22 : 0.42)} />
      {EFEITOS.map(([n, s, v], i) => (
        <Sequence key={n + i} from={f(s)}>
          <Audio src={fonte(n)} volume={v} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

const CenaNoTempo: React.FC<{ cena: C.Cena; d: number; primeira: boolean }> = ({ cena: Cena, d, primeira }) => {
  const t = useCurrentFrame() / FPS;
  // o 1º quadro é a miniatura: a primeira cena entra sem fade, com o título já visível
  const entra = primeira ? 1 : interpolate(t, [0, 0.18], [0, 1], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ opacity: entra }}>
      <Cena t={t} d={d} />
    </AbsoluteFill>
  );
};

export const RemotionRoot: React.FC = () => (
  <Composition id="Video" component={Video} durationInFrames={Math.ceil(DURACAO * FPS)} fps={FPS} width={1080} height={1920} />
);

// conferência rápida da linha do tempo (aparece no log do render)
console.log(`ep01: ${DURACAO.toFixed(1)} s, ${PLANOS.length} planos, fala termina em ${fim(31).toFixed(1)} s`);
