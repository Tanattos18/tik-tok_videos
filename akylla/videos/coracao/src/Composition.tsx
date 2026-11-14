import { AbsoluteFill, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { ThreeCanvas } from "@remotion/three";
import { loadFont as loadOswald } from "@remotion/google-fonts/Oswald";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { Coracao3D } from "./Coracao3D";
import { contracoes, janela, liso } from "./cinematica";
import transcript from "../public/transcript.json";

const { fontFamily: OSWALD } = loadOswald("normal", { weights: ["500", "700"], subsets: ["latin"] });
const { fontFamily: INTER } = loadInter("normal", { weights: ["500", "700"], subsets: ["latin"] });

export const DURACAO = 122;
const AMARELO = "#ffc53d";
const AZUL = "#8fb0ff";
const VERMELHO = "#ff7a6b";
const FUNDO = "rgba(14,6,10,.72)";

type Palavra = { text: string; start: number; end: number };
const palavras = transcript as Palavra[];
const blocos: { de: number; ate: number; texto: string }[] = (() => {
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
    if (pausa || atual.length >= 7) fecha();
  });
  return saida;
})();

const Legenda: React.FC<{ t: number }> = ({ t }) => {
  const b = blocos.find((x, i) => t >= x.de - 0.05 && t < (blocos[i + 1]?.de ?? x.ate + 0.6) && t < x.ate + 0.6);
  if (!b) return null;
  return (
    <div style={{ position: "absolute", left: 90, right: 90, top: 1245, textAlign: "center", fontFamily: INTER, fontWeight: 500, fontSize: 40, lineHeight: 1.25, color: "rgba(255,255,255,.97)", textShadow: "0 2px 10px rgba(0,0,0,.95), 0 0 3px rgba(0,0,0,.9)" }}>
      <span style={{ background: "rgba(14,6,10,.6)", borderRadius: 10, padding: "3px 14px", WebkitBoxDecorationBreak: "clone", boxDecorationBreak: "clone" }}>{b.texto}</span>
    </div>
  );
};

const ROTULOS: [number, number, string, string][] = [
  [21.2, 24.3, "átrio direito", AZUL],
  [24.5, 32, "marca-passo natural", AMARELO],
  [35.2, 38.9, "válvula tricúspide", AZUL],
  [39.1, 46, "ventrículo direito", AZUL],
  [48.9, 53, "o primeiro som: tum", AMARELO],
  [53.3, 56.7, "a caminho dos pulmões", AZUL],
  [57.2, 61.1, "alvéolo do pulmão", "#ffffff"],
  [65.9, 69, "átrio esquerdo", VERMELHO],
  [69.2, 72.6, "válvula mitral", VERMELHO],
  [83.3, 87.3, "aorta", VERMELHO],
  [87.6, 91.3, "o segundo som: tá", AMARELO],
];
const Rotulo: React.FC<{ t: number }> = ({ t }) => {
  const r = ROTULOS.find((x) => t >= x[0] && t < x[1]);
  if (!r) return null;
  const op = janela(t, r[0], r[0] + 0.25, r[1] - 0.2, r[1]);
  return (
    <div style={{ position: "absolute", top: 190, left: 0, right: 0, textAlign: "center", opacity: op, transform: `translateY(${(1 - op) * 10}px)` }}>
      <span style={{ fontFamily: INTER, fontWeight: 700, fontSize: 42, color: "#fff", background: FUNDO, border: `3px solid ${r[3]}`, borderRadius: 40, padding: "10px 30px" }}>{r[2]}</span>
    </div>
  );
};

const Frase: React.FC<{ t: number; de: number; ate: number; a: string; b?: string; cor?: string; top?: number; tam?: number }> = ({ t, de, ate, a, b, cor = AMARELO, top = 190, tam = 92 }) => {
  const op = janela(t, de, de + 0.25, ate - 0.2, ate);
  if (op <= 0) return null;
  return (
    <div style={{ position: "absolute", top, left: 30, right: 30, textAlign: "center", opacity: op, transform: `scale(${0.92 + 0.08 * op})`, fontFamily: OSWALD, fontWeight: 700, fontSize: tam, lineHeight: 1.08, color: "#fff", textShadow: "0 4px 26px rgba(0,0,0,.85), 0 0 6px rgba(0,0,0,.7)" }}>
      {a}
      {b ? (
        <>
          <br />
          <span style={{ color: cor }}>{b}</span>
        </>
      ) : null}
    </div>
  );
};

// Dois andares, duas bombas
const Mapa: React.FC<{ t: number }> = ({ t }) => {
  const op = janela(t, 12.8, 13.1, 16.8, 17);
  if (op <= 0) return null;
  const caixa = (txt: string, cor: string, x: number, y: number) => <div style={{ position: "absolute", left: x, top: y, width: 300, textAlign: "center", fontFamily: INTER, fontWeight: 700, fontSize: 34, color: "#fff", background: cor, borderRadius: 14, padding: "6px 0" }}>{txt}</div>;
  return (
    <div style={{ position: "absolute", inset: 0, opacity: op }}>
      {caixa("átrio", "rgba(66,102,184,.85)", 120, 410)}
      {caixa("átrio", "rgba(216,57,47,.85)", 660, 410)}
      {caixa("ventrículo", "rgba(66,102,184,.85)", 120, 1070)}
      {caixa("ventrículo", "rgba(216,57,47,.85)", 660, 1070)}
    </div>
  );
};

// A pausa no nó
const Pausa: React.FC<{ t: number }> = ({ t }) => {
  const op = janela(t, 39.2, 39.5, 45.4, 45.8);
  if (op <= 0) return null;
  const n = Math.min(1, (t - 42.6) / 2.4);
  return (
    <div style={{ position: "absolute", top: 305, left: 170, right: 170, opacity: op }}>
      <div style={{ fontFamily: INTER, fontWeight: 700, fontSize: 32, color: "#fff", textAlign: "center", marginBottom: 12, textShadow: "0 2px 10px #000" }}>ventrículo enchendo</div>
      <div style={{ height: 24, borderRadius: 12, background: "rgba(255,255,255,.2)", overflow: "hidden" }}>
        <div style={{ height: "100%", width: `${Math.max(12, n * 100)}%`, background: AZUL }} />
      </div>
    </div>
  );
};

const Troca: React.FC<{ t: number }> = ({ t }) => {
  const op = janela(t, 61.3, 61.6, 65, 65.4);
  if (op <= 0) return null;
  const chip = (txt: string, cor: string) => <span style={{ fontFamily: INTER, fontWeight: 700, fontSize: 34, background: cor, color: "#10131a", borderRadius: 14, padding: "12px 22px" }}>{txt}</span>;
  return (
    <div style={{ position: "absolute", top: 190, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 18, opacity: op }}>
      {chip("sai gás carbônico", "#c8ccd4")}
      {chip("entra oxigênio", "#7fd6ff")}
    </div>
  );
};

const Paredes: React.FC<{ t: number }> = ({ t }) => {
  const op = janela(t, 72.9, 73.2, 83, 83.2);
  if (op <= 0) return null;
  const longe = liso(t, 79.9, 80.5);
  return (
    <div style={{ position: "absolute", top: 190, left: 60, right: 60, opacity: op, display: "flex", flexDirection: "column", gap: 12 }}>
      <div style={{ background: FUNDO, borderRadius: 16, padding: "12px 18px", fontFamily: INTER, fontWeight: 700, fontSize: 34, color: "#fff", display: "flex", justifyContent: "space-between" }}>
        <span style={{ color: AZUL }}>direito</span>
        <span>até o pulmão</span>
      </div>
      <div style={{ background: FUNDO, borderRadius: 16, padding: "12px 18px", fontFamily: INTER, fontWeight: 700, fontSize: 34, color: "#fff", display: "flex", justifyContent: "space-between", opacity: Math.max(0.35, longe), transform: `scale(${1 + longe * 0.04})` }}>
        <span style={{ color: VERMELHO }}>esquerdo</span>
        <span>até o dedão do pé</span>
      </div>
    </div>
  );
};

export const CoracaoPorDentro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  const { ventriculo } = contracoes(t);
  const escuro = Math.max(janela(t, 56.55, 56.85, 56.9, 57.2), janela(t, 65.25, 65.55, 65.6, 65.9), liso(t, 121.5, 122));
  const opGancho = 1 - liso(t, 4.7, 5.1);
  const fim = liso(t, 117.2, 117.8);
  const brilho = 1 + 0.05 * ventriculo;

  return (
    <AbsoluteFill style={{ background: "#2a0b16" }}>
      <AbsoluteFill style={{ transform: `scale(${t < 8 ? brilho : 1})` }}>
        <ThreeCanvas width={width} height={height} linear={false} style={{ position: "absolute" }}>
          <Coracao3D t={t} />
        </ThreeCanvas>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 60%, rgba(0,0,0,.42) 100%)" }} />

      {/* Gancho: legível já no primeiro quadro (é a miniatura) */}
      {opGancho > 0 ? (
        <>
          <AbsoluteFill style={{ opacity: opGancho, background: "linear-gradient(180deg, rgba(14,6,10,.72) 0%, rgba(14,6,10,.42) 30%, rgba(14,6,10,0) 44%)" }} />
          <div style={{ position: "absolute", top: 175, left: 30, right: 30, textAlign: "center", opacity: opGancho, fontFamily: OSWALD, fontWeight: 700, lineHeight: 1.03, color: "#fff", textShadow: "0 6px 30px rgba(0,0,0,.85)" }}>
            <div style={{ fontSize: 196, color: AMARELO }}>100 MIL</div>
            <div style={{ fontSize: 92 }}>BATIDAS POR DIA</div>
            <div style={{ fontSize: 92 }}>SEM NINGUÉM MANDAR</div>
          </div>
        </>
      ) : null}

      <Frase t={t} de={8.3} ate={12.4} a="DUAS BOMBAS" b="LADO A LADO" top={190} tam={96} />
      <Frase t={t} de={17.1} ate={20.9} a="SANGUE COM" b="POUCO OXIGÊNIO" cor={AZUL} top={190} tam={84} />
      <Frase t={t} de={32.1} ate={35} a="OS ÁTRIOS" b="CONTRAEM" cor={AMARELO} top={190} tam={84} />
      <Frase t={t} de={46.1} ate={48.7} a="APERTA" b="DE BAIXO PARA CIMA" cor={AZUL} top={190} tam={72} />
      <Frase t={t} de={91.5} ate={94.8} a="OS DOIS LADOS" b="AO MESMO TEMPO" top={190} tam={84} />
      <Frase t={t} de={95} ate={98.7} a="OS DOIS SANGUES" b="NUNCA SE MISTURAM" top={190} tam={78} />
      <Frase t={t} de={99} ate={101.1} a="MENOS DE" b="1 SEGUNDO" top={190} tam={92} />
      <Frase t={t} de={101.4} ate={104.5} a="CERCA DE" b="7 MIL LITROS POR DIA" top={190} tam={78} />
      <Frase t={t} de={104.8} ate={109.6} a="ELE DESCANSA" b="ENTRE AS BATIDAS" top={190} tam={80} />
      <Frase t={t} de={109.9} ate={117} a="O CÉREBRO" b="SÓ AJUSTA O RITMO" top={190} tam={80} />
      {fim > 0 ? (
        <div style={{ position: "absolute", top: 180, left: 0, right: 0, textAlign: "center", opacity: fim, color: "#fff", fontFamily: OSWALD, fontWeight: 700, fontSize: 100, lineHeight: 1.08, textShadow: "0 4px 26px rgba(0,0,0,.9)" }}>
          O CORAÇÃO
          <br />
          <span style={{ color: AMARELO }}>POR DENTRO</span>
        </div>
      ) : null}
      <Rotulo t={t} />
      <Mapa t={t} />
      <Pausa t={t} />
      <Troca t={t} />
      <Paredes t={t} />
      <Legenda t={t} />
      {escuro > 0 ? <AbsoluteFill style={{ background: "#000", opacity: escuro }} /> : null}

      {/* Sons sintetizados em sons/sintetizar.py, sem nenhum arquivo externo */}
      <Audio src={staticFile("sons.wav")} volume={0.2} />
      {/* Narração: voz neural Antônio (programas/voz/falar_natural.py) */}
      <Audio src={staticFile("narracao.wav")} />
    </AbsoluteFill>
  );
};
