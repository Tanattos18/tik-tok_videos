import { AbsoluteFill, staticFile } from "remotion";
import { Audio } from "@remotion/media";
import { loadFont as loadOswald } from "@remotion/google-fonts/Oswald";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { janela, liso } from "./mat";

export const OSWALD = loadOswald("normal", { weights: ["500", "700"], subsets: ["latin"] }).fontFamily;
export const INTER = loadInter("normal", { weights: ["500", "700"], subsets: ["latin"] }).fontFamily;
export const AMARELO = "#ffc53d";
export const AZUL = "#6fc4ff";
export const LARANJA = "#ff9a3c";
export const VERMELHO = "#ff7a6b";
export const FUNDO = "rgba(8,12,18,.76)";

export type Palavra = { text: string; start: number; end: number };
export const fazerBlocos = (palavras: Palavra[]) => {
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
    if ((prox ? prox.start - p.end > 0.25 : true) || atual.length >= 7) fecha();
  });
  return saida;
};
export const Legenda: React.FC<{ t: number; blocos: ReturnType<typeof fazerBlocos> }> = ({ t, blocos }) => {
  const b = blocos.find((x, i) => t >= x.de - 0.05 && t < (blocos[i + 1]?.de ?? x.ate + 0.6) && t < x.ate + 0.6);
  if (!b) return null;
  return (
    <div style={{ position: "absolute", left: 90, right: 90, top: 1245, textAlign: "center", fontFamily: INTER, fontWeight: 500, fontSize: 40, lineHeight: 1.25, color: "rgba(255,255,255,.97)", textShadow: "0 2px 10px rgba(0,0,0,.95), 0 0 3px rgba(0,0,0,.9)" }}>
      <span style={{ background: "rgba(8,12,18,.6)", borderRadius: 10, padding: "3px 14px", WebkitBoxDecorationBreak: "clone", boxDecorationBreak: "clone" }}>{b.texto}</span>
    </div>
  );
};
export type Rot = [number, number, string, string?];
export const Rotulo: React.FC<{ t: number; lista: Rot[] }> = ({ t, lista }) => {
  const r = lista.find((x) => t >= x[0] && t < x[1]);
  if (!r) return null;
  const op = janela(t, r[0], r[0] + 0.25, r[1] - 0.2, r[1]);
  return (
    <div style={{ position: "absolute", top: 190, left: 0, right: 0, textAlign: "center", opacity: op, transform: `translateY(${(1 - op) * 10}px)` }}>
      <span style={{ fontFamily: INTER, fontWeight: 700, fontSize: 42, color: "#fff", background: FUNDO, border: `3px solid ${r[3] ?? AMARELO}`, borderRadius: 40, padding: "10px 30px" }}>{r[2]}</span>
    </div>
  );
};
// [de, até, linha 1, linha 2, cor da linha 2, tamanho]
export type Fr = [number, number, string, string?, string?, number?];
export const Frases: React.FC<{ t: number; lista: Fr[]; top?: number }> = ({ t, lista, top = 190 }) => (
  <>
    {lista.map((f) => {
      const op = janela(t, f[0], f[0] + 0.25, f[1] - 0.2, f[1]);
      if (op <= 0) return null;
      return (
        <div key={f[0]} style={{ position: "absolute", top, left: 30, right: 30, textAlign: "center", opacity: op, transform: `scale(${0.92 + 0.08 * op})`, fontFamily: OSWALD, fontWeight: 700, fontSize: f[5] ?? 88, lineHeight: 1.08, color: "#fff", textShadow: "0 4px 26px rgba(0,0,0,.85), 0 0 6px rgba(0,0,0,.7)" }}>
          {f[2]}
          {f[3] ? (
            <>
              <br />
              <span style={{ color: f[4] ?? AMARELO }}>{f[3]}</span>
            </>
          ) : null}
        </div>
      );
    })}
  </>
);
export const Gancho: React.FC<{ t: number; ate: number; a: string; b: string; c?: string; tamB?: number; tam?: number; cor?: string }> = ({ t, ate, a, b, c, tamB = 142, tam = 96, cor = AMARELO }) => {
  const op = 1 - liso(t, ate - 0.4, ate);
  if (op <= 0) return null;
  return (
    <>
      <AbsoluteFill style={{ opacity: op, background: "linear-gradient(180deg, rgba(8,12,18,.78) 0%, rgba(8,12,18,.45) 30%, rgba(8,12,18,0) 46%)" }} />
      <div style={{ position: "absolute", top: 175, left: 30, right: 30, textAlign: "center", opacity: op, fontFamily: OSWALD, fontWeight: 700, lineHeight: 1.03, color: "#fff", textShadow: "0 6px 30px rgba(0,0,0,.85)" }}>
        <div style={{ fontSize: tam }}>{a}</div>
        <div style={{ fontSize: tamB, color: cor }}>{b}</div>
        {c ? <div style={{ fontSize: tam }}>{c}</div> : null}
      </div>
    </>
  );
};
export const Fim: React.FC<{ t: number; de: number; a: string }> = ({ t, de, a }) => {
  const op = liso(t, de, de + 0.6);
  if (op <= 0) return null;
  return (
    <div style={{ position: "absolute", top: 180, left: 0, right: 0, textAlign: "center", opacity: op, color: "#fff", fontFamily: OSWALD, fontWeight: 700, fontSize: 96, lineHeight: 1.08, textShadow: "0 4px 26px rgba(0,0,0,.9)" }}>
      {a}
      <br />
      <span style={{ color: AMARELO }}>POR DENTRO</span>
    </div>
  );
};
export const Barra: React.FC<{ t: number; de: number; ate: number; txt: string; v: number; cor?: string; top?: number }> = ({ t, de, ate, txt, v, cor = AZUL, top = 300 }) => {
  const op = janela(t, de, de + 0.3, ate - 0.25, ate);
  if (op <= 0) return null;
  return (
    <div style={{ position: "absolute", top, left: 150, right: 150, opacity: op, background: FUNDO, borderRadius: 18, padding: "14px 22px 18px" }}>
      <div style={{ fontFamily: INTER, fontWeight: 700, fontSize: 32, color: "#fff", textAlign: "center", marginBottom: 10 }}>{txt}</div>
      <div style={{ height: 24, borderRadius: 12, background: "rgba(255,255,255,.2)", overflow: "hidden" }}>
        <div style={{ height: "100%", width: `${Math.max(0, Math.min(1, v)) * 100}%`, background: cor }} />
      </div>
    </div>
  );
};
export const Escuro: React.FC<{ t: number; cortes: number[]; fim: number }> = ({ t, cortes, fim }) => {
  const e = Math.max(liso(t, fim - 0.5, fim), ...cortes.map((c) => janela(t, c - 0.3, c - 0.05, c, c + 0.3)));
  return e > 0 ? <AbsoluteFill style={{ background: "#000", opacity: e }} /> : null;
};
export const Audios: React.FC<{ volume: number }> = ({ volume }) => (
  <>
    {/* Sons sintetizados em sons/sintetizar.py, sem nenhum arquivo externo */}
    <Audio src={staticFile("sons.wav")} volume={volume} />
    {/* Narração: voz neural Antônio (programas/voz/falar_natural.py) */}
    <Audio src={staticFile("narracao.wav")} />
  </>
);
