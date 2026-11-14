import { AbsoluteFill, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { ThreeCanvas } from "@remotion/three";
import { loadFont as loadOswald } from "@remotion/google-fonts/Oswald";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { Turbina3D } from "./Turbina3D";
import { janela, liso } from "./cinematica";
import transcript from "../public/transcript.json";

const { fontFamily: OSWALD } = loadOswald("normal", { weights: ["500", "700"], subsets: ["latin"] });
const { fontFamily: INTER } = loadInter("normal", { weights: ["500", "700"], subsets: ["latin"] });

export const DURACAO = 146.5;
const AMARELO = "#ffc53d";
const AZUL = "#6fc4ff";
const FUNDO = "rgba(4,8,14,.68)";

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
const quandoDiz = (palavra: string, depoisDe: number) => palavras.find((p) => p.start >= depoisDe && p.text.toLowerCase().startsWith(palavra))?.start ?? depoisDe;

const Legenda: React.FC<{ t: number }> = ({ t }) => {
  const b = blocos.find((x, i) => t >= x.de - 0.05 && t < (blocos[i + 1]?.de ?? x.ate + 0.6) && t < x.ate + 0.6);
  if (!b) return null;
  return (
    <div style={{ position: "absolute", left: 90, right: 90, top: 1245, textAlign: "center", fontFamily: INTER, fontWeight: 500, fontSize: 40, lineHeight: 1.25, color: "rgba(255,255,255,.96)", textShadow: "0 2px 10px rgba(0,0,0,.95), 0 0 3px rgba(0,0,0,.9)" }}>
      <span style={{ background: "rgba(4,8,14,.55)", borderRadius: 10, padding: "3px 14px", WebkitBoxDecorationBreak: "clone", boxDecorationBreak: "clone" }}>{b.texto}</span>
    </div>
  );
};

const ETAPAS: [number, number, string, string][] = [
  [22.9, 40, "1", "FAN"],
  [43.15, 60.4, "2", "COMPRESSOR"],
  [60.5, 78, "3", "COMBUSTÃO"],
  [78, 107.8, "4", "TURBINA"],
  [124.4, 127.6, "5", "BOCAL"],
];
const Selo: React.FC<{ t: number }> = ({ t }) => {
  const s = ETAPAS.find((x) => t >= x[0] && t < x[1]);
  if (!s) return null;
  const e = liso(t, s[0], s[0] + 0.3);
  const op = e * (1 - liso(t, s[1] - 0.2, s[1]));
  return (
    <div style={{ position: "absolute", top: 180, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: op, transform: `scale(${0.85 + 0.15 * e})` }}>
      <div style={{ display: "flex", alignItems: "center", gap: 18, background: FUNDO, borderRadius: 18, padding: "10px 30px 10px 12px" }}>
        <span style={{ fontFamily: OSWALD, fontWeight: 700, fontSize: 56, color: "#10131a", background: AMARELO, borderRadius: 12, width: 72, height: 78, display: "flex", alignItems: "center", justifyContent: "center" }}>{s[2]}</span>
        <span style={{ fontFamily: OSWALD, fontWeight: 700, fontSize: 62, letterSpacing: 2, color: "#fff" }}>{s[3]}</span>
      </div>
    </div>
  );
};

const ROTULOS: [number, number, string][] = [
  [10.2, 14.5, "motor de um Boeing 737"],
  [48.2, 52, "pás paradas"],
  [63.1, 66.4, "bicos de querosene"],
  [88.4, 91, "por dentro, oca"],
  [91.3, 95.3, "canais de ar"],
  [95.6, 100, "película de ar"],
  [104.9, 107.7, "camada de cerâmica"],
  [112.3, 116.3, "dois eixos, um dentro do outro"],
];
const Rotulo: React.FC<{ t: number }> = ({ t }) => {
  const r = ROTULOS.find((x) => t >= x[0] && t < x[1]);
  if (!r) return null;
  const op = janela(t, r[0], r[0] + 0.25, r[1] - 0.2, r[1]);
  return (
    <div style={{ position: "absolute", top: 305, left: 0, right: 0, textAlign: "center", opacity: op, transform: `translateY(${(1 - op) * 10}px)` }}>
      <span style={{ fontFamily: INTER, fontWeight: 700, fontSize: 38, color: "#fff", background: FUNDO, border: `2px solid ${AMARELO}`, borderRadius: 40, padding: "9px 26px" }}>{r[2]}</span>
    </div>
  );
};

const Numero: React.FC<{ t: number; de: number; ate: number; valor: string; legenda?: string; cor?: string; top?: number; tam?: number }> = ({ t, de, ate, valor, legenda, cor = "#fff", top = 400, tam = 120 }) => {
  const op = janela(t, de, de + 0.3, ate - 0.25, ate);
  if (op <= 0) return null;
  return (
    <div style={{ position: "absolute", top, left: 0, right: 0, textAlign: "center", opacity: op, textShadow: "0 3px 22px rgba(0,0,0,.95), 0 0 6px rgba(0,0,0,.7)" }}>
      <div style={{ fontFamily: OSWALD, fontWeight: 700, fontSize: tam, lineHeight: 1, color: cor }}>{valor}</div>
      {legenda ? <div style={{ fontFamily: INTER, fontWeight: 500, fontSize: 34, color: "#fff", marginTop: 8 }}>{legenda}</div> : null}
    </div>
  );
};

// Cinco partes por fora, uma por dentro
const Proporcao: React.FC<{ t: number }> = ({ t }) => {
  const op = janela(t, 31.7, 32, 39.3, 39.6);
  if (op <= 0) return null;
  const blocosAr = [1, 1, 0, 1, 1, 1];
  return (
    <div style={{ position: "absolute", top: 305, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 10, opacity: op }}>
      <div style={{ display: "flex", gap: 10, background: FUNDO, padding: 14, borderRadius: 16 }}>
        {blocosAr.map((fora, i) => (
          <div key={i} style={{ width: 62, height: 62, borderRadius: 10, background: fora ? AZUL : "#ff9a3c", opacity: liso(t, 31.9 + i * 0.22, 32.1 + i * 0.22) }} />
        ))}
      </div>
      <div style={{ fontFamily: INTER, fontWeight: 700, fontSize: 32, color: "#fff", textShadow: "0 2px 10px #000" }}>
        <span style={{ color: AZUL }}>5 por fora</span> · <span style={{ color: "#ffb066" }}>1 por dentro</span>
      </div>
    </div>
  );
};

// Pressão subindo no compressor
const Pressao: React.FC<{ t: number }> = ({ t }) => {
  const op = janela(t, 52.4, 52.7, 56.2, 56.4);
  if (op <= 0) return null;
  const v = liso(t, 52.4, 56.2);
  return (
    <div style={{ position: "absolute", top: 320, left: 170, right: 170, opacity: op }}>
      <div style={{ fontFamily: INTER, fontWeight: 700, fontSize: 32, color: "#fff", textAlign: "center", marginBottom: 12, textShadow: "0 2px 10px #000" }}>pressão e calor</div>
      <div style={{ height: 24, borderRadius: 12, background: "rgba(255,255,255,.2)", overflow: "hidden" }}>
        <div style={{ height: "100%", width: `${v * 100}%`, background: "linear-gradient(90deg,#6fc4ff,#ffd166,#ff7a2c)" }} />
      </div>
    </div>
  );
};

// A comparação que explica o gancho
const Comparacao: React.FC<{ t: number }> = ({ t }) => {
  const op = janela(t, 82.8, 83.1, 87.7, 88);
  if (op <= 0) return null;
  const a = liso(t, 82.85, 83.5);
  const b = liso(t, quandoDiz("gás", 84) - 0.2, quandoDiz("gás", 84) + 0.7);
  const barra = (rot: string, val: string, w: number, cor: string, e: number) => (
    <div style={{ marginBottom: 18, opacity: e }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontFamily: INTER, fontWeight: 700, fontSize: 32, color: "#fff", marginBottom: 6, textShadow: "0 2px 10px #000" }}>
        <span>{rot}</span>
        <span>{val}</span>
      </div>
      <div style={{ height: 34, borderRadius: 10, background: "rgba(0,0,0,.5)", overflow: "hidden" }}>
        <div style={{ height: "100%", width: `${w * e}%`, background: cor }} />
      </div>
    </div>
  );
  return (
    <div style={{ position: "absolute", top: 305, left: 90, right: 90, opacity: op, background: FUNDO, borderRadius: 20, padding: "22px 26px 6px" }}>
      {barra("o metal derrete", "≈ 1.300 °C", 76, "#9fb4c8", a)}
      {barra("o gás em volta", "+ de 1.500 °C", 100, "#ff6a1e", b)}
    </div>
  );
};

const FrioQuente: React.FC<{ t: number }> = ({ t }) => {
  const op = janela(t, 100.3, 100.6, 104.1, 104.4);
  if (op <= 0) return null;
  const chip = (txt: string, cor: string) => <span style={{ fontFamily: INTER, fontWeight: 700, fontSize: 34, background: cor, color: "#071220", borderRadius: 14, padding: "12px 22px" }}>{txt}</span>;
  return (
    <div style={{ position: "absolute", top: 305, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 18, opacity: op }}>
      {chip("ar: centenas de °C", AZUL)}
      {chip("gás: + de 1.500 °C", "#ff8a3c")}
    </div>
  );
};

const NaoEmpurra: React.FC<{ t: number }> = ({ t }) => {
  const op = janela(t, 116.7, 116.9, 120.2, 120.5);
  if (op <= 0) return null;
  const alta = t < 118.3;
  return (
    <div style={{ position: "absolute", top: 180, left: 0, right: 0, textAlign: "center", opacity: op }}>
      <span style={{ fontFamily: OSWALD, fontWeight: 700, fontSize: 56, color: "#10131a", background: alta ? "#ff7c63" : AMARELO, borderRadius: 16, padding: "10px 28px" }}>{alta ? "EIXO 1 → COMPRESSOR" : "EIXO 2 → FAN"}</span>
    </div>
  );
};

const Vetores: React.FC<{ t: number }> = ({ t }) => {
  const dizAr = quandoDiz("muito", 127);
  const dizAviao = quandoDiz("avião", 129);
  const opA = janela(t, dizAr, dizAr + 0.3, 131.9, 132.3);
  const opB = janela(t, dizAviao, dizAviao + 0.3, 131.9, 132.3);
  if (opA <= 0) return null;
  const seta = (txt: string, cor: string, op: number, inv: boolean) => (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 16, opacity: op, flexDirection: inv ? "row-reverse" : "row", marginBottom: 14 }}>
      <svg width={120} height={56} viewBox="0 0 120 56" style={{ transform: inv ? "none" : "scaleX(-1)" }}>
        <path d="M0 18 H78 V0 L120 28 L78 56 V38 H0 Z" fill={cor} />
      </svg>
      <span style={{ fontFamily: OSWALD, fontWeight: 700, fontSize: 54, color: "#fff", textShadow: "0 2px 14px #000" }}>{txt}</span>
    </div>
  );
  return (
    <div style={{ position: "absolute", top: 240, left: 0, right: 0 }}>
      {seta("AR PARA TRÁS", AZUL, opA, false)}
      {seta("AVIÃO PARA A FRENTE", AMARELO, opB, true)}
    </div>
  );
};

const Caminho: React.FC<{ t: number }> = ({ t }) => {
  const op = janela(t, 135.9, 136.1, 139.1, 139.4);
  if (op <= 0) return null;
  const itens = ["ENTRAR", "COMPRIMIR", "QUEIMAR", "GIRAR", "SAIR"];
  const ini = [quandoDiz("entrar", 135), quandoDiz("comprimir", 135), quandoDiz("queimar", 135), quandoDiz("girar", 135), quandoDiz("sair", 135)];
  return (
    <div style={{ position: "absolute", top: 190, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 10, opacity: op }}>
      {itens.map((n, i) => {
        const e = liso(t, ini[i] - 0.1, ini[i] + 0.15);
        return (
          <div key={n} style={{ opacity: e, transform: `translateX(${(1 - e) * -30}px)`, display: "flex", gap: 16, alignItems: "center", background: FUNDO, borderRadius: 14, padding: "6px 24px 6px 8px", width: 430 }}>
            <span style={{ fontFamily: OSWALD, fontWeight: 700, fontSize: 40, background: AMARELO, color: "#10131a", borderRadius: 9, width: 54, height: 58, display: "flex", alignItems: "center", justifyContent: "center" }}>{i + 1}</span>
            <span style={{ fontFamily: OSWALD, fontWeight: 700, fontSize: 46, color: "#fff" }}>{n}</span>
          </div>
        );
      })}
    </div>
  );
};

export const TurbinaAviao: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;

  const escuro = Math.max(janela(t, 9.6, 9.9, 10, 10.3), janela(t, 26.45, 26.7, 26.85, 27.15), janela(t, 78.95, 79.3, 79.5, 79.85), janela(t, 107.6, 107.9, 108, 108.3), janela(t, 124.05, 124.3, 124.4, 124.7), janela(t, 127.4, 127.65, 127.7, 128), janela(t, 135.7, 135.9, 136, 136.2), janela(t, 139.1, 139.3, 139.4, 139.7), liso(t, 146, 146.5));
  const opGancho = 1 - liso(t, 4.1, 4.45);
  const opGancho2 = janela(t, 4.4, 4.6, 6.2, 6.5);
  const fim = liso(t, 143.6, 144.2);

  return (
    <AbsoluteFill style={{ background: "#04060a" }}>
      <ThreeCanvas width={width} height={height} linear={false} style={{ position: "absolute" }}>
        <Turbina3D t={t} />
      </ThreeCanvas>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 62%, rgba(0,0,0,.34) 100%)" }} />

      {/* Gancho: legível já no primeiro quadro (é a miniatura) */}
      {opGancho > 0 ? (
        <>
          <AbsoluteFill style={{ opacity: opGancho, background: "radial-gradient(ellipse 80% 34% at 50% 33%, rgba(30,6,0,.58) 0%, rgba(30,6,0,.38) 55%, rgba(30,6,0,0) 100%)" }} />
          <div style={{ position: "absolute", top: 400, left: 40, right: 40, textAlign: "center", opacity: opGancho, fontFamily: OSWALD, fontWeight: 700, color: "#fff", lineHeight: 1.04, textShadow: "0 6px 40px rgba(0,0,0,.85)" }}>
            <div style={{ fontSize: 208, color: AMARELO }}>+1.500 °C</div>
            <div style={{ fontSize: 96 }}>E ESSE METAL</div>
            <div style={{ fontSize: 96 }}>NÃO DERRETE</div>
          </div>
        </>
      ) : null}
      {opGancho2 > 0 ? <div style={{ position: "absolute", top: 480, left: 40, right: 40, textAlign: "center", opacity: opGancho2, fontFamily: OSWALD, fontWeight: 700, fontSize: 118, lineHeight: 1.05, color: "#fff", textShadow: "0 6px 40px rgba(0,0,0,.9)" }}>NÃO DERRETE</div> : null}

      <Numero t={t} de={15} ate={18.8} valor="+ de 300 kg" legenda="de ar a cada segundo" top={190} />
      <Numero t={t} de={quandoDiz("trinta", 56)} ate={60.2} valor="+ de 30 x" legenda="mais comprimido" cor={AMARELO} top={305} />
      <Numero t={t} de={66.8} ate={71.9} valor="CHAMA CONTÍNUA" legenda="sem explosões" top={305} tam={84} />
      <Numero t={t} de={72.5} ate={75} valor="+ de 1.500 °C" top={305} tam={108} />
      <Numero t={t} de={quandoDiz("dez", 132)} ate={135.5} valor="+ de 10 toneladas" legenda="de força, em cada motor" cor={AMARELO} top={190} tam={92} />
      <Numero t={t} de={120.7} ate={123.8} valor="O FOGO DE TRÁS GIRA O FAN DA FRENTE" cor="#fff" top={180} tam={58} />

      <Selo t={t} />
      <Rotulo t={t} />
      <Proporcao t={t} />
      <Pressao t={t} />
      <Comparacao t={t} />
      <FrioQuente t={t} />
      <NaoEmpurra t={t} />
      <Vetores t={t} />
      <Caminho t={t} />
      {fim > 0 ? (
        <div style={{ position: "absolute", top: 460, left: 0, right: 0, textAlign: "center", opacity: fim, color: "#fff", fontFamily: OSWALD, fontWeight: 700, fontSize: 92, lineHeight: 1.08, textShadow: "0 4px 26px rgba(0,0,0,.9)" }}>
          A TURBINA
          <br />
          <span style={{ color: AMARELO }}>POR DENTRO</span>
        </div>
      ) : null}
      <Legenda t={t} />
      {escuro > 0 ? <AbsoluteFill style={{ background: "#000", opacity: escuro }} /> : null}

      {/* Sons sintetizados em sons/sintetizar.py, sem nenhum arquivo externo */}
      <Audio src={staticFile("sons.wav")} volume={0.12} />
      {/* Narração: voz neural Antônio (programas/voz/falar_natural.py) */}
      <Audio src={staticFile("narracao.wav")} />
    </AbsoluteFill>
  );
};
