import { AbsoluteFill, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { ThreeCanvas } from "@remotion/three";
import { loadFont as loadOswald } from "@remotion/google-fonts/Oswald";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { Cambio3D } from "./Cambio3D";
import { janela, liso, modoEm, saida } from "./cinematica";
import transcript from "../public/transcript.json";

const { fontFamily: OSWALD } = loadOswald("normal", { weights: ["500", "700"], subsets: ["latin"] });
const { fontFamily: INTER } = loadInter("normal", { weights: ["500", "700"], subsets: ["latin"] });

export const DURACAO = 120;
const AMARELO = "#ffc53d";
const AZUL = "#6fc4ff";
const FUNDO = "rgba(8,12,18,.76)";

type Palavra = { text: string; start: number; end: number };
const palavras = transcript as Palavra[];
const blocos: { de: number; ate: number; texto: string }[] = (() => {
  const saidaB: { de: number; ate: number; texto: string }[] = [];
  let atual: Palavra[] = [];
  const fecha = () => {
    if (!atual.length) return;
    saidaB.push({ de: atual[0].start, ate: atual[atual.length - 1].end, texto: atual.map((p) => p.text).join(" ") });
    atual = [];
  };
  palavras.forEach((p, i) => {
    atual.push(p);
    const prox = palavras[i + 1];
    const pausa = prox ? prox.start - p.end > 0.25 : true;
    if (pausa || atual.length >= 7) fecha();
  });
  return saidaB;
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

const ROTULOS: [number, number, string, string][] = [
  [14.4, 17.4, "conversor de torque", AMARELO],
  [17.7, 21.7, "turbina do motor", "#f0b44a"],
  [22, 26.2, "turbina das rodas", AZUL],
  [39.2, 40.7, "o sol", "#f2b02c"],
  [41, 44.6, "as planetárias", "#3fb7c2"],
  [44.9, 48, "o anel", "#c5cdd6"],
  [78.2, 82, "embreagem de discos", AMARELO],
  [82.3, 86, "canais e válvulas", AMARELO],
  [103.4, 108.5, "trava do conversor", "#ff7c63"],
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

const NOMES = {
  anel: ["ANEL TRAVADO", "1ª: devagar, com muita força"],
  sol: ["SOL TRAVADO", "outra marcha: mais rápida"],
  direto: ["DUAS PARTES JUNTAS", "gira como uma peça só"],
  re: ["SUPORTE TRAVADO", "a saída inverte: ré"],
} as const;
// Painel de marcha: a velocidade vem da conta real das engrenagens
const Marcha: React.FC<{ t: number }> = ({ t }) => {
  const op = janela(t, 56.3, 56.6, 74.1, 74.4);
  if (op <= 0) return null;
  const m = modoEm(t);
  const v = saida(t);
  const ref = m === "re" ? 0.4 : Math.abs(v);
  return (
    <div style={{ position: "absolute", top: 190, left: 70, right: 70, opacity: op, background: FUNDO, borderRadius: 20, padding: "18px 26px 22px", textAlign: "center" }}>
      <div style={{ fontFamily: OSWALD, fontWeight: 700, fontSize: 64, color: "#ff7c63", lineHeight: 1.05 }}>{NOMES[m][0]}</div>
      <div style={{ fontFamily: INTER, fontWeight: 700, fontSize: 32, color: "#fff", margin: "6px 0 12px" }}>{NOMES[m][1]}</div>
      <div style={{ height: 22, borderRadius: 11, background: "rgba(255,255,255,.18)", overflow: "hidden" }}>
        <div style={{ height: "100%", width: `${ref * 100}%`, background: m === "re" ? "#ff7c63" : AMARELO }} />
      </div>
    </div>
  );
};

// Sinal vermelho: motor gira, rodas paradas
const Sinal: React.FC<{ t: number }> = ({ t }) => {
  const op = janela(t, 30.8, 31.1, 35, 35.3);
  if (op <= 0) return null;
  const item = (nome: string, val: string, cor: string) => (
    <div style={{ flex: 1, background: FUNDO, borderRadius: 16, padding: "12px 8px", textAlign: "center" }}>
      <div style={{ fontFamily: INTER, fontWeight: 700, fontSize: 30, color: "#fff" }}>{nome}</div>
      <div style={{ fontFamily: OSWALD, fontWeight: 700, fontSize: 56, color: cor }}>{val}</div>
    </div>
  );
  return (
    <div style={{ position: "absolute", top: 190, left: 60, right: 60, display: "flex", gap: 16, opacity: op }}>
      {item("motor", "GIRANDO", "#f0b44a")}
      {item("rodas", "PARADAS", "#ff7c63")}
    </div>
  );
};

// Troca: a força quase não some, porque uma solta enquanto a outra aperta
const Troca: React.FC<{ t: number }> = ({ t }) => {
  const op = janela(t, 92, 92.3, 98.7, 99);
  if (op <= 0) return null;
  const k = liso(t, 92.4, 94.4);
  const linha = (txt: string, w: number, c: string) => (
    <div style={{ marginBottom: 12 }}>
      <div style={{ fontFamily: INTER, fontWeight: 700, fontSize: 30, color: "#fff", marginBottom: 4 }}>{txt}</div>
      <div style={{ height: 26, borderRadius: 8, background: "rgba(255,255,255,.15)", overflow: "hidden" }}>
        <div style={{ height: "100%", width: `${w * 100}%`, background: c }} />
      </div>
    </div>
  );
  return (
    <div style={{ position: "absolute", top: 190, left: 70, right: 70, background: FUNDO, borderRadius: 20, padding: "16px 24px 6px", opacity: op }}>
      {linha("embreagem que solta", 1 - k, "#ef8b3c")}
      {linha("embreagem que aperta", k, "#4ab2dc")}
    </div>
  );
};

export const CambioPorDentro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  const cortes = [9.6, 35.3, 74.3, 82, 91.8, 99, 103.2, 108.7];
  const escuro = Math.max(liso(t, 119.5, 120), ...cortes.map((c) => janela(t, c - 0.3, c - 0.05, c, c + 0.3)));
  const opGancho = 1 - liso(t, 9, 9.4);
  const fim = liso(t, 114.5, 115.1);

  return (
    <AbsoluteFill style={{ background: "#141c26" }}>
      <ThreeCanvas width={width} height={height} linear={false} style={{ position: "absolute" }}>
        <Cambio3D t={t} />
      </ThreeCanvas>

      {/* Gancho: legível já no primeiro quadro (é a miniatura) */}
      {opGancho > 0 ? (
        <>
          <AbsoluteFill style={{ opacity: opGancho, background: "linear-gradient(180deg, rgba(8,12,18,.86) 0%, rgba(8,12,18,.6) 28%, rgba(8,12,18,0) 40%)" }} />
          <div style={{ position: "absolute", top: 175, left: 30, right: 30, textAlign: "center", opacity: opGancho, fontFamily: OSWALD, fontWeight: 700, lineHeight: 1.03, color: "#fff", textShadow: "0 6px 30px rgba(0,0,0,.85)" }}>
            <div style={{ fontSize: 150, color: AMARELO }}>3 PEÇAS</div>
            <div style={{ fontSize: 96 }}>FAZEM TODAS</div>
            <div style={{ fontSize: 96 }}>AS MARCHAS</div>
          </div>
        </>
      ) : null}
      <Frase t={t} de={26.5} ate={30.4} a="ELAS NÃO SE TOCAM:" b="SÓ O ÓLEO LIGA" tam={74} />
      <Frase t={t} de={35.5} ate={39} a="ENGRENAGEM" b="PLANETÁRIA" tam={92} />
      <Frase t={t} de={48.3} ate={51} a="SÓ" b="3 PARTES" tam={110} />
      <Frase t={t} de={51.4} ate={56.1} a="TRAVOU UMA," b="MUDOU A RELAÇÃO" tam={84} />
      <Frase t={t} de={74.6} ate={77.8} a="TROCAR DE MARCHA É" b="ESCOLHER O QUE TRAVAR" tam={62} />
      <Frase t={t} de={86.2} ate={91.6} a="O COMPUTADOR" b="COMANDA AS VÁLVULAS" tam={74} />
      <Frase t={t} de={99.2} ate={103} a="ATÉ" b="10 MARCHAS" tam={108} />
      <Frase t={t} de={108.9} ate={114.3} a="ÓLEO, PRESSÃO" b="E TRÊS PEÇAS" tam={84} />
      {fim > 0 ? (
        <div style={{ position: "absolute", top: 170, left: 0, right: 0, textAlign: "center", opacity: fim, color: "#fff", fontFamily: OSWALD, fontWeight: 700, fontSize: 92, lineHeight: 1.08, textShadow: "0 4px 26px rgba(0,0,0,.9)" }}>
          O CÂMBIO
          <br />
          <span style={{ color: AMARELO }}>POR DENTRO</span>
        </div>
      ) : null}
      <Rotulo t={t} />
      <Sinal t={t} />
      <Marcha t={t} />
      <Troca t={t} />
      <Legenda t={t} />
      {escuro > 0 ? <AbsoluteFill style={{ background: "#000", opacity: escuro }} /> : null}

      {/* Sons sintetizados em sons/sintetizar.py, sem nenhum arquivo externo */}
      <Audio src={staticFile("sons.wav")} volume={0.09} />
      {/* Narração: voz neural Antônio (programas/voz/falar_natural.py) */}
      <Audio src={staticFile("narracao.wav")} />
    </AbsoluteFill>
  );
};
