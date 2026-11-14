import { AbsoluteFill, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { ThreeCanvas } from "@remotion/three";
import { loadFont as loadOswald } from "@remotion/google-fonts/Oswald";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { Geladeira3D } from "./Geladeira3D";
import { janela, liso, pistao } from "./cinematica";
import transcript from "../public/transcript.json";

const { fontFamily: OSWALD } = loadOswald("normal", { weights: ["500", "700"], subsets: ["latin"] });
const { fontFamily: INTER } = loadInter("normal", { weights: ["500", "700"], subsets: ["latin"] });

export const DURACAO = 125.5;
const AMARELO = "#ffc53d";
const AZUL = "#6fc4ff";
const LARANJA = "#ff8a3c";
const FUNDO = "rgba(8,12,18,.72)";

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
      <span style={{ background: "rgba(8,12,18,.6)", borderRadius: 10, padding: "3px 14px", WebkitBoxDecorationBreak: "clone", boxDecorationBreak: "clone" }}>{b.texto}</span>
    </div>
  );
};

const ETAPAS: [number, number, string, string, string][] = [
  [30.3, 52, "1", "COMPRIME", "#ff7c63"],
  [52.1, 67.6, "2", "ENTREGA O CALOR", LARANJA],
  [67.7, 79, "3", "PERDE A PRESSÃO", AZUL],
  [79.1, 95.1, "4", "ROUBA O CALOR", AZUL],
];
const Selo: React.FC<{ t: number }> = ({ t }) => {
  const s = ETAPAS.find((x) => t >= x[0] && t < x[1]);
  if (!s) return null;
  const e = liso(t, s[0], s[0] + 0.3);
  const op = e * (1 - liso(t, s[1] - 0.2, s[1]));
  return (
    <div style={{ position: "absolute", top: 180, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: op, transform: `scale(${0.85 + 0.15 * e})` }}>
      <div style={{ display: "flex", alignItems: "center", gap: 18, background: FUNDO, borderRadius: 18, padding: "10px 30px 10px 12px" }}>
        <span style={{ fontFamily: OSWALD, fontWeight: 700, fontSize: 56, color: "#10131a", background: s[4], borderRadius: 12, width: 72, height: 78, display: "flex", alignItems: "center", justifyContent: "center" }}>{s[2]}</span>
        <span style={{ fontFamily: OSWALD, fontWeight: 700, fontSize: 60, letterSpacing: 2, color: "#fff" }}>{s[3]}</span>
      </div>
    </div>
  );
};

const ROTULOS: [number, number, string][] = [
  [22.4, 27.6, "circuito fechado"],
  [30.4, 36.9, "compressor"],
  [37.4, 39.6, "pistão"],
  [56.3, 60.6, "serpentina quente"],
  [63.7, 67.3, "o gás vira líquido"],
  [69.4, 72.4, "tubo fino"],
  [86.9, 90, "serpentina gelada"],
  [90.4, 94.8, "calor da comida"],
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

const Frase: React.FC<{ t: number; de: number; ate: number; a: string; b?: string; cor?: string; top?: number; tam?: number }> = ({ t, de, ate, a, b, cor = AMARELO, top = 200, tam = 100 }) => {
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

// Termômetro da cozinha: sobe de verdade na conta final; só decorativo na abertura
const Termometro: React.FC<{ v: number; top?: number; op?: number }> = ({ v, top = 620, op = 1 }) => (
  <div style={{ position: "absolute", left: 60, top, width: 74, height: 340, opacity: op }}>
    <div style={{ position: "absolute", top: -52, left: -40, width: 154, textAlign: "center", fontFamily: INTER, fontWeight: 700, fontSize: 30, color: "#fff", textShadow: "0 2px 8px #000" }}>cozinha</div>
    <div style={{ position: "absolute", inset: 0, background: FUNDO, borderRadius: 40 }} />
    <div style={{ position: "absolute", left: 24, width: 26, bottom: 16, top: 16, background: "rgba(255,255,255,.2)", borderRadius: 14, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: `${28 + v * 66}%`, background: `linear-gradient(0deg,#ff4a2a,#ffb03a)` }} />
    </div>
  </div>
);

// Por que o calor sai: precisa estar mais quente que a cozinha
const Regra: React.FC<{ t: number }> = ({ t }) => {
  const op = janela(t, 47.2, 47.5, 51.3, 51.6);
  if (op <= 0) return null;
  const s = ((t * 0.9) % 1) * 100;
  return (
    <div style={{ position: "absolute", top: 305, left: 80, right: 80, opacity: op, background: FUNDO, borderRadius: 20, padding: "20px 24px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontFamily: OSWALD, fontWeight: 700, fontSize: 48 }}>
        <span style={{ color: "#ff7c63" }}>QUENTE</span>
        <span style={{ color: AZUL }}>FRIO</span>
      </div>
      <div style={{ position: "relative", height: 20, marginTop: 10, borderRadius: 10, background: "linear-gradient(90deg,#ff5a3c,#6fc4ff)" }}>
        <div style={{ position: "absolute", top: -9, left: `calc(${s}% - 19px)`, width: 38, height: 38, borderRadius: 19, background: "#fff", boxShadow: "0 0 18px #ffb03a" }} />
      </div>
      <div style={{ fontFamily: INTER, fontWeight: 700, fontSize: 30, color: "#fff", textAlign: "center", marginTop: 14 }}>o calor só anda sozinho nesse sentido</div>
    </div>
  );
};

const TermoPistao: React.FC<{ t: number }> = ({ t }) => {
  const op = janela(t, 39.9, 40.2, 46.7, 47);
  if (op <= 0) return null;
  const v = pistao(t);
  return (
    <div style={{ position: "absolute", top: 290, left: 150, right: 150, opacity: op, background: FUNDO, borderRadius: 18, padding: "14px 22px 18px" }}>
      <div style={{ fontFamily: INTER, fontWeight: 700, fontSize: 32, color: "#fff", textAlign: "center", marginBottom: 12 }}>gás esmagado esquenta</div>
      <div style={{ height: 24, borderRadius: 12, background: "rgba(255,255,255,.2)", overflow: "hidden" }}>
        <div style={{ height: "100%", width: `${10 + v * 90}%`, background: "linear-gradient(90deg,#6fc4ff,#ffd166,#ff4a2a)" }} />
      </div>
    </div>
  );
};

const Pressao: React.FC<{ t: number }> = ({ t }) => {
  const op = janela(t, 72.8, 73.1, 78.4, 78.8);
  if (op <= 0) return null;
  const v = 1 - liso(t, 73, 74.9) * 0.88;
  return (
    <div style={{ position: "absolute", top: 305, left: 170, right: 170, opacity: op }}>
      <div style={{ fontFamily: INTER, fontWeight: 700, fontSize: 32, color: "#fff", textAlign: "center", marginBottom: 12, textShadow: "0 2px 10px #000" }}>pressão</div>
      <div style={{ height: 24, borderRadius: 12, background: "rgba(255,255,255,.2)", overflow: "hidden" }}>
        <div style={{ height: "100%", width: `${v * 100}%`, background: AZUL }} />
      </div>
    </div>
  );
};

// Volta completa
const Ciclo: React.FC<{ t: number }> = ({ t }) => {
  const op = janela(t, 95.3, 95.6, 103.2, 103.5);
  if (op <= 0) return null;
  const itens: [string, string][] = [["COMPRIME", "#ff7c63"], ["ENTREGA", LARANJA], ["PERDE PRESSÃO", AZUL], ["ROUBA CALOR", AZUL]];
  const ativo = Math.floor(((t - 95.3) / 1.05) % 4);
  const desliga = janela(t, 100, 100.3, 103.2, 103.5);
  return (
    <div style={{ position: "absolute", top: 190, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 10, opacity: op }}>
      {desliga > 0.5 ? (
        <div style={{ fontFamily: OSWALD, fontWeight: 700, fontSize: 60, color: "#10131a", background: AMARELO, borderRadius: 16, padding: "10px 30px" }}>MOTOR DESCANSA</div>
      ) : (
        itens.map(([n, c], i) => (
          <div key={n} style={{ display: "flex", gap: 16, alignItems: "center", background: FUNDO, borderRadius: 14, padding: "6px 24px 6px 8px", width: 480, transform: `scale(${i === ativo ? 1.05 : 1})` }}>
            <span style={{ fontFamily: OSWALD, fontWeight: 700, fontSize: 40, background: i === ativo ? c : "rgba(255,255,255,.2)", color: "#10131a", borderRadius: 9, width: 54, height: 58, display: "flex", alignItems: "center", justifyContent: "center" }}>{i + 1}</span>
            <span style={{ fontFamily: OSWALD, fontWeight: 700, fontSize: 44, color: "#fff" }}>{n}</span>
          </div>
        ))
      )}
    </div>
  );
};

// Balanço do calor: o que sai = o que entrou + o motor
const Balanco: React.FC<{ t: number }> = ({ t }) => {
  const op = janela(t, 117.9, 118.2, 120.5, 120.8);
  if (op <= 0) return null;
  const e = liso(t, 118.1, 119);
  const linha = (txt: string, partes: [number, string][]) => (
    <div style={{ marginBottom: 16 }}>
      <div style={{ fontFamily: INTER, fontWeight: 700, fontSize: 32, color: "#fff", marginBottom: 6 }}>{txt}</div>
      <div style={{ height: 40, display: "flex", borderRadius: 10, overflow: "hidden", background: "rgba(255,255,255,.14)" }}>
        {partes.map(([w, c], i) => (
          <div key={i} style={{ width: `${w * e}%`, background: c }} />
        ))}
      </div>
    </div>
  );
  return (
    <div style={{ position: "absolute", top: 240, left: 80, right: 80, background: FUNDO, borderRadius: 20, padding: "22px 26px 8px", opacity: op }}>
      {linha("entra na geladeira", [[68, AZUL]])}
      {linha("sai para a cozinha", [[68, LARANJA], [32, "#ff4a2a"]])}
      <div style={{ fontFamily: INTER, fontWeight: 500, fontSize: 28, color: "#fff", textAlign: "right", marginBottom: 12 }}>+ calor do motor</div>
    </div>
  );
};

export const GeladeiraPorDentro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  const escuro = Math.max(janela(t, 37.0, 37.25, 37.3, 37.6), janela(t, 46.7, 46.95, 47, 47.3), janela(t, 67.4, 67.65, 67.7, 68), janela(t, 86.5, 86.75, 86.8, 87.1), janela(t, 103.4, 103.65, 103.7, 104), janela(t, 108.7, 108.95, 109, 109.3), janela(t, 117.6, 117.85, 117.9, 118.2), liso(t, 125, 125.5));
  const opGancho = 1 - liso(t, 5.6, 6);
  const fim = liso(t, 122.2, 122.8);

  return (
    <AbsoluteFill style={{ background: "#04060a" }}>
      <ThreeCanvas width={width} height={height} linear={false} style={{ position: "absolute" }}>
        <Geladeira3D t={t} />
      </ThreeCanvas>

      {/* Gancho: legível já no primeiro quadro (é a miniatura) */}
      {opGancho > 0 ? (
        <>
          <AbsoluteFill style={{ opacity: opGancho, background: "linear-gradient(180deg, rgba(8,12,18,.72) 0%, rgba(8,12,18,.5) 30%, rgba(8,12,18,0) 48%)" }} />
          <div style={{ position: "absolute", top: 175, left: 30, right: 30, textAlign: "center", opacity: opGancho, fontFamily: OSWALD, fontWeight: 700, lineHeight: 1.03, color: "#fff", textShadow: "0 6px 30px rgba(0,0,0,.8)" }}>
            <div style={{ fontSize: 118 }}>GELADEIRA ABERTA</div>
            <div style={{ fontSize: 142, color: AMARELO }}>ESQUENTA</div>
            <div style={{ fontSize: 118 }}>A COZINHA</div>
          </div>
        </>
      ) : null}
      <Termometro v={liso(t, 1, 5.6)} op={1 - liso(t, 5.8, 6.2)} />

      <Frase t={t} de={10} ate={13.9} a="ELA NÃO" b="FABRICA FRIO" top={190} tam={118} />
      <Frase t={t} de={14.5} ate={17.7} a="ELA MUDA O" b="CALOR DE LUGAR" cor={LARANJA} top={180} tam={84} />
      <Frase t={t} de={18.2} ate={21.8} a="DE DENTRO" b="PARA A COZINHA" cor={LARANJA} top={180} tam={84} />
      <Frase t={t} de={60.9} ate={63.2} a="QUENTE" b="POR FORA" cor={LARANJA} top={290} tam={90} />
      <Frase t={t} de={quando(palavras, "ferve", 74)} ate={78.8} a="FERVE" b="ABAIXO DE ZERO" cor={AZUL} top={390} tam={80} />
      <Frase t={t} de={83.4} ate={86.4} a="COMO ÁLCOOL" b="NA MÃO" cor={AZUL} top={305} tam={80} />
      <Frase t={t} de={106} ate={108.7} a="NO COMEÇO," b="AR GELADO" cor={AZUL} top={190} tam={92} />
      <Frase t={t} de={109.3} ate={113.5} a="MAS O CALOR" b="SAI POR TRÁS" cor={LARANJA} top={190} tam={92} />
      <Frase t={t} de={113.9} ate={117.6} a="E O MOTOR" b="SOMA MAIS" cor={LARANJA} top={190} tam={92} />
      {fim > 0 ? (
        <div style={{ position: "absolute", top: 190, left: 0, right: 0, textAlign: "center", opacity: fim, color: "#fff", fontFamily: OSWALD, fontWeight: 700, fontSize: 100, lineHeight: 1.08, textShadow: "0 4px 26px rgba(0,0,0,.9)" }}>
          A GELADEIRA
          <br />
          <span style={{ color: AMARELO }}>POR DENTRO</span>
        </div>
      ) : null}

      <Selo t={t} />
      <Rotulo t={t} />
      <TermoPistao t={t} />
      <Regra t={t} />
      <Pressao t={t} />
      <Ciclo t={t} />
      <Balanco t={t} />
      <Termometro v={liso(t, 109, 122)} op={janela(t, 118, 118.4, 125, 125.4)} top={620} />
      <Legenda t={t} />
      {escuro > 0 ? <AbsoluteFill style={{ background: "#000", opacity: escuro }} /> : null}

      {/* Sons sintetizados em sons/sintetizar.py, sem nenhum arquivo externo */}
      <Audio src={staticFile("sons.wav")} volume={0.08} />
      {/* Narração: voz neural Antônio (programas/voz/falar_natural.py) */}
      <Audio src={staticFile("narracao.wav")} />
    </AbsoluteFill>
  );
};

function quando(lista: Palavra[], palavra: string, depoisDe: number) {
  return lista.find((p) => p.start >= depoisDe && p.text.toLowerCase().startsWith(palavra))?.start ?? depoisDe;
}
