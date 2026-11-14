import { AbsoluteFill, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { ThreeCanvas } from "@remotion/three";
import { loadFont as loadOswald } from "@remotion/google-fonts/Oswald";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { Submarino3D } from "./Submarino3D";
import { janela, liso, profundidade } from "./cinematica";
import transcript from "../public/transcript.json";

const { fontFamily: OSWALD } = loadOswald("normal", { weights: ["500", "700"], subsets: ["latin"] });
const { fontFamily: INTER } = loadInter("normal", { weights: ["500", "700"], subsets: ["latin"] });

export const DURACAO = 122;
const AMARELO = "#ffc53d";
const AZUL = "#7fd0ff";
const LARANJA = "#ff9a3c";
const FUNDO = "rgba(4,14,24,.72)";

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
      <span style={{ background: "rgba(4,14,24,.6)", borderRadius: 10, padding: "3px 14px", WebkitBoxDecorationBreak: "clone", boxDecorationBreak: "clone" }}>{b.texto}</span>
    </div>
  );
};

const ROTULOS: [number, number, string][] = [
  [17.7, 22.2, "casco de pressão"],
  [22.4, 26.8, "tanques de lastro"],
  [40.8, 44, "válvulas abertas: o ar sai"],
  [44.3, 47.3, "o mar entra por baixo"],
  [70.7, 74.7, "anéis de aço"],
  [83.6, 88.3, "hélice"],
  [88.6, 92.7, "tanques de compensação"],
  [93, 97.6, "lemes horizontais"],
  [100, 103.7, "ar comprimido"],
  [104, 106.6, "a água é empurrada para fora"],
];
const Rotulo: React.FC<{ t: number }> = ({ t }) => {
  const r = ROTULOS.find((x) => t >= x[0] && t < x[1]);
  if (!r) return null;
  const op = janela(t, r[0], r[0] + 0.25, r[1] - 0.2, r[1]);
  return (
    <div style={{ position: "absolute", top: 190, left: 0, right: 0, textAlign: "center", opacity: op, transform: `translateY(${(1 - op) * 10}px)` }}>
      <span style={{ fontFamily: INTER, fontWeight: 700, fontSize: 42, color: "#fff", background: FUNDO, border: `3px solid ${AMARELO}`, borderRadius: 40, padding: "10px 30px" }}>{r[2]}</span>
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

// Balança: peso do submarino contra a água que ele empurra
const Balanca: React.FC<{ t: number }> = ({ t }) => {
  const op = Math.max(janela(t, 29, 29.4, 38, 38.2), janela(t, 47.5, 47.8, 50.7, 51));
  if (op <= 0) return null;
  const cheio = t > 47;
  const peso = cheio ? 100 : 78 * liso(t, 33.3, 34.5) + 0;
  const linha = (txt: string, w: number, cor: string) => (
    <div style={{ marginBottom: 14 }}>
      <div style={{ fontFamily: INTER, fontWeight: 700, fontSize: 30, color: "#fff", marginBottom: 6 }}>{txt}</div>
      <div style={{ height: 34, borderRadius: 10, overflow: "hidden", background: "rgba(255,255,255,.15)" }}>
        <div style={{ height: "100%", width: `${w}%`, background: cor }} />
      </div>
    </div>
  );
  return (
    <div style={{ position: "absolute", top: 190, left: 70, right: 70, background: FUNDO, borderRadius: 20, padding: "20px 26px 8px", opacity: op }}>
      {linha("água que ele empurra", 92, AZUL)}
      {linha("peso do submarino", peso, cheio ? LARANJA : "#c8d4dc")}
    </div>
  );
};

// Profundímetro
const Profundidade: React.FC<{ t: number }> = ({ t }) => {
  const op = Math.max(janela(t, 53.2, 53.6, 65.2, 65.5), 0);
  if (op <= 0) return null;
  const p = profundidade(t);
  const atm = 1 + p / 10;
  return (
    <div style={{ position: "absolute", top: 190, left: 60, right: 60, display: "flex", gap: 16, opacity: op }}>
      {[[`${Math.round(p)} m`, "profundidade"], [`${Math.round(atm)} atm`, "pressão"]].map(([v, r]) => (
        <div key={r} style={{ flex: 1, background: FUNDO, borderRadius: 18, padding: "14px 10px", textAlign: "center" }}>
          <div style={{ fontFamily: OSWALD, fontWeight: 700, fontSize: 72, lineHeight: 1, color: r === "pressão" ? LARANJA : "#fff" }}>{v}</div>
          <div style={{ fontFamily: INTER, fontWeight: 500, fontSize: 28, color: "#fff" }}>{r}</div>
        </div>
      ))}
    </div>
  );
};

export const SubmarinoPorDentro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  const escuro = Math.max(janela(t, 12.7, 12.95, 13, 13.3), janela(t, 47.2, 47.45, 47.5, 47.8), janela(t, 65.2, 65.45, 65.5, 65.8), janela(t, 70.3, 70.55, 70.6, 70.9), janela(t, 79.5, 79.75, 79.8, 80.1), janela(t, 97.5, 97.75, 97.8, 98.1), janela(t, 106.5, 106.75, 106.8, 107.1), liso(t, 121.5, 122));
  const opGancho = 1 - liso(t, 7.7, 8.1);
  const fim = liso(t, 118.5, 119.1);

  return (
    <AbsoluteFill style={{ background: "#04121f" }}>
      <ThreeCanvas width={width} height={height} linear={false} style={{ position: "absolute" }}>
        <Submarino3D t={t} />
      </ThreeCanvas>

      {/* Gancho: legível já no primeiro quadro (é a miniatura) */}
      {opGancho > 0 ? (
        <>
          <AbsoluteFill style={{ opacity: opGancho, background: "linear-gradient(180deg, rgba(4,14,24,.66) 0%, rgba(4,14,24,.32) 34%, rgba(4,14,24,0) 48%)" }} />
          <div style={{ position: "absolute", top: 175, left: 30, right: 30, textAlign: "center", opacity: opGancho, fontFamily: OSWALD, fontWeight: 700, lineHeight: 1.03, color: "#fff", textShadow: "0 6px 30px rgba(0,0,0,.85)" }}>
            <div style={{ fontSize: 110 }}>MILHARES DE</div>
            <div style={{ fontSize: 142, color: AMARELO }}>TONELADAS</div>
            <div style={{ fontSize: 110 }}>E FLUTUA</div>
          </div>
        </>
      ) : null}
      <Frase t={t} de={8.2} ate={9.9} a="ELE SÓ DEIXA" b="O MAR ENTRAR" cor={AZUL} top={190} tam={92} />
      <Frase t={t} de={13.2} ate={17.4} a="NÃO É UM" b="CASCO SÓ" top={190} tam={92} />
      <Frase t={t} de={51} ate={53} a="DESCER" b="É A PARTE FÁCIL" top={190} tam={84} />
      <Frase t={t} de={65.6} ate={70.3} a="O REDONDO" b="DIVIDE O ESFORÇO" cor={LARANJA} top={190} tam={82} />
      <Frase t={t} de={74.9} ate={79.4} a="O CASCO ENCOLHE" b="E ESTALA" cor={LARANJA} top={190} tam={84} />
      <Frase t={t} de={79.9} ate={83.3} a="PARADO" b="NO MEIO DA ÁGUA" cor={AZUL} top={190} tam={84} />
      <Frase t={t} de={97.9} ate={99.7} a="E PARA" b="VOLTAR?" top={190} tam={108} />
      <Frase t={t} de={106.9} ate={109.7} a="LEVE" b="DE NOVO" cor={AZUL} top={190} tam={108} />
      <Frase t={t} de={109.9} ate={112.8} a="TROCAR ÁGUA" b="POR AR" cor={AZUL} top={190} tam={96} />
      <Frase t={t} de={113} ate={116} a="COMO A BEXIGA" b="DE UM PEIXE" cor={AZUL} top={190} tam={84} />
      {fim > 0 ? (
        <div style={{ position: "absolute", top: 180, left: 0, right: 0, textAlign: "center", opacity: fim, color: "#fff", fontFamily: OSWALD, fontWeight: 700, fontSize: 100, lineHeight: 1.08, textShadow: "0 4px 26px rgba(0,0,0,.9)" }}>
          O SUBMARINO
          <br />
          <span style={{ color: AMARELO }}>POR DENTRO</span>
        </div>
      ) : null}
      {t > 59.9 && t < 65.3 ? (
        <div style={{ position: "absolute", top: 370, left: 0, right: 0, textAlign: "center", opacity: janela(t, 59.9, 60.2, 65, 65.3), fontFamily: OSWALD, fontWeight: 700, color: LARANJA, fontSize: 76, textShadow: "0 3px 22px #000" }}>
          ≈ 300 t POR m²
        </div>
      ) : null}
      <Rotulo t={t} />
      <Balanca t={t} />
      <Profundidade t={t} />
      <Legenda t={t} />
      {escuro > 0 ? <AbsoluteFill style={{ background: "#000", opacity: escuro }} /> : null}

      {/* Sons sintetizados em sons/sintetizar.py, sem nenhum arquivo externo */}
      <Audio src={staticFile("sons.wav")} volume={0.1} />
      {/* Narração: voz neural Antônio (programas/voz/falar_natural.py) */}
      <Audio src={staticFile("narracao.wav")} />
    </AbsoluteFill>
  );
};
