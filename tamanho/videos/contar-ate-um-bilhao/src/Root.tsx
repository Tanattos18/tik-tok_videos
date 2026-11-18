import { AbsoluteFill, Audio, Composition, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { liso, janela } from "../../../../akylla/base/mat";
import { Escuro } from "../../../../akylla/base/ui";
import { Assinatura, Capa, Numero, SPACE, DEGRADE, CIANO, ROXO, AZUL_MARCA } from "../../../../akylla/base/tela";
import { Legenda, fazerBlocos, type Pal } from "./legenda";
import transcript from "../public/transcript.json";

// Contar até um bilhão (1 número por segundo). Tudo deriva de t; tempos vêm do transcript da voz.
const DURACAO = 50;
const blocos = fazerBlocos(transcript as Pal[]);
const fmt = (n: number) => Math.round(n).toLocaleString("pt-BR");
const ease = (x: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);
const SOMBRA = "0 4px 22px rgba(0,0,0,.85)";
const GRAD: React.CSSProperties = { background: DEGRADE, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", WebkitTextFillColor: "transparent" };

// contador do topo: [valor, unidade] ou null
const topo = (t: number): [string, string] | null => {
  if (t < 3.5) return null;
  if (t < 8.2) return [fmt(Math.floor(t - 3.5) + 1), Math.floor(t - 3.5) === 0 ? "segundo" : "segundos"];
  if (t < 9.7) return [fmt(1 + 999 * Math.pow(ease((t - 8.2) / 1.4), 2)), "segundos"];
  if (t < 13.0) return ["1.000", "segundos = 16 min 40 s"];
  if (t < 14.5) return [fmt(1000 + 999000 * Math.pow(ease((t - 13.0) / 1.4), 2.2)), "segundos"];
  if (t < 17.4) return ["1.000.000", "segundos = 11,5 dias"];
  if (t < 19.8) return ["1.000.000.000", "um bilhão de segundos"];
  if (t < 22.9) return null;
  if (t < 25.2) return [fmt(31557600 * ease((t - 22.9) / 1.6)), "segundos em 1 ano"];
  if (t < 27.4) return ["31.557.600", "só 3% do caminho"];
  if (t < 30.2) {
    const a = t < 28.2 ? 1 : t < 29.0 ? 10 : 20;
    return [String(a), a === 1 ? "ano" : "anos"];
  }
  return null;
};

const Topo: React.FC<{ t: number }> = ({ t }) => {
  const v = topo(t);
  if (!v) return null;
  const grande = v[0].length > 9 ? 130 : 200;
  return (
    <>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(6,8,14,.8) 0%, rgba(6,8,14,.4) 24%, rgba(6,8,14,0) 36%)" }} />
      <div style={{ position: "absolute", top: 210, left: 0, right: 0, textAlign: "center", fontFamily: SPACE, fontWeight: 700, lineHeight: 1 }}>
        <div style={{ fontSize: grande, letterSpacing: -5, ...GRAD }}>{v[0]}</div>
        <div style={{ fontSize: 48, color: "#fff", textShadow: SOMBRA, marginTop: 6 }}>{v[1]}</div>
      </div>
    </>
  );
};

const Fundo: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill style={{ background: "linear-gradient(180deg,#1d1838 0%,#0f1324 55%,#05060a 100%)" }}>
    <div style={{ position: "absolute", inset: 0, opacity: 0.1, backgroundImage: "linear-gradient(rgba(255,255,255,.5) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.5) 1px,transparent 1px)", backgroundSize: "90px 90px", backgroundPosition: `0 ${(t * 12) % 90}px` }} />
  </AbsoluteFill>
);

// Relógio de segundos: 1 tique por segundo; acelera de 8.2 a 9.7
const Relogio: React.FC<{ t: number }> = ({ t }) => {
  const op = janela(t, 3.2, 3.8, 12.4, 13.0);
  if (op <= 0) return null;
  const s = t < 8.2 ? Math.floor(t - 3.5) + Math.min(1, ((t - 3.5) % 1) * 5) : t < 9.7 ? 5 + 995 * Math.pow(ease((t - 8.2) / 1.5), 2) : 1000;
  return (
    <div style={{ position: "absolute", left: 270, top: 620, width: 540, height: 540, opacity: op, transform: `scale(${0.92 + 0.08 * op})` }}>
      <svg viewBox="-100 -100 200 200" width="540" height="540">
        <defs>
          <linearGradient id="g" x1="0" x2="1">
            <stop offset="0" stopColor={ROXO} />
            <stop offset="0.5" stopColor={AZUL_MARCA} />
            <stop offset="1" stopColor={CIANO} />
          </linearGradient>
        </defs>
        <circle r="92" fill="#0b0d16" stroke="url(#g)" strokeWidth="5" />
        {Array.from({ length: 60 }, (_, i) => (
          <line key={i} x1="0" y1={i % 5 === 0 ? -80 : -85} x2="0" y2="-88" stroke="#fff" strokeOpacity={i % 5 === 0 ? 0.9 : 0.35} strokeWidth={i % 5 === 0 ? 2.4 : 1} transform={`rotate(${i * 6})`} />
        ))}
        <line x1="0" y1="10" x2="0" y2="-74" stroke={CIANO} strokeWidth="3" strokeLinecap="round" transform={`rotate(${s * 6})`} />
        <circle r="5" fill="#fff" />
      </svg>
    </div>
  );
};

// 12 dias (11,5): a grade enche conforme a fala
const Dias: React.FC<{ t: number }> = ({ t }) => {
  const op = janela(t, 13.6, 14.2, 19.0, 19.6);
  if (op <= 0) return null;
  const n = 11.5 * ease((t - 14.4) / 2.6);
  return (
    <div style={{ position: "absolute", left: 120, right: 120, top: 640, opacity: op, display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 22 }}>
      {Array.from({ length: 12 }, (_, i) => {
        const f = Math.min(1, Math.max(0, n - i));
        return (
          <div key={i} style={{ height: 150, borderRadius: 26, background: "rgba(255,255,255,.07)", border: "3px solid rgba(255,255,255,.2)", position: "relative", overflow: "hidden", fontFamily: SPACE, fontWeight: 700, fontSize: 54, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <div style={{ position: "absolute", left: 0, bottom: 0, top: 0, width: `${f * 100}%`, background: DEGRADE, opacity: 0.9 }} />
            <span style={{ position: "relative", textShadow: "0 2px 8px rgba(0,0,0,.6)" }}>{i + 1}</span>
          </div>
        );
      })}
    </div>
  );
};

// Barra do bilhão: 1 ano = 3,2% (31,56 milhões de 1 bilhão)
const Barra: React.FC<{ t: number }> = ({ t }) => {
  const op = janela(t, 20.0, 20.6, 27.2, 27.8);
  if (op <= 0) return null;
  const f = t < 22.9 ? 0 : 0.0316 * ease((t - 22.9) / 1.6);
  return (
    <div style={{ position: "absolute", left: 90, right: 90, top: 760, opacity: op, fontFamily: SPACE, fontWeight: 700, color: "#fff" }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 40, marginBottom: 18, textShadow: SOMBRA }}>
        <span>0</span>
        <span>1 bilhão</span>
      </div>
      <div style={{ height: 80, borderRadius: 40, background: "rgba(255,255,255,.1)", border: "3px solid rgba(255,255,255,.35)", overflow: "hidden", position: "relative" }}>
        <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${Math.max(f * 100, f > 0 ? 1.2 : 0)}%`, background: DEGRADE, boxShadow: `0 0 30px ${CIANO}` }} />
      </div>
      <div style={{ marginTop: 26, fontSize: 44, paddingLeft: 10, opacity: liso(t, 24.4, 24.9), color: CIANO, textShadow: SOMBRA }}>↑ 1 ano inteiro</div>
    </div>
  );
};

// Boneco que envelhece (age 0 = bebê, 1 = adulto)
const Boneco: React.FC<{ age: number; t: number }> = ({ age, t }) => {
  const a = Math.min(1, Math.max(0, age));
  const esc = 0.42 + 0.58 * a;
  const cab = 50 - 17 * a;
  const corpoH = 70 + 90 * a;
  const resp = Math.sin(t * 3) * 1.5;
  const pernaH = 24 + 78 * a;
  const larg = 54 + 16 * a;
  const yc = -pernaH - corpoH - cab + 8;
  return (
    <svg viewBox="-150 -400 300 420" width="560" height="784" style={{ overflow: "visible" }}>
      <ellipse cx="0" cy="4" rx={70 * esc + 20} ry="12" fill="rgba(0,0,0,.45)" />
      <g transform={`scale(${esc}) translate(0 ${resp})`}>
        <rect x={-larg / 2 + 2} y={-pernaH} width={larg / 2 - 4} height={pernaH} rx="8" fill="#23283a" />
        <rect x="2" y={-pernaH} width={larg / 2 - 4} height={pernaH} rx="8" fill="#23283a" />
        <rect x={-larg / 2} y={-pernaH - corpoH} width={larg} height={corpoH + 4} rx="22" fill={AZUL_MARCA} />
        <rect x={-larg / 2 - 16} y={-pernaH - corpoH + 8} width="18" height={corpoH * 0.7} rx="9" fill={AZUL_MARCA} />
        <rect x={larg / 2 - 2} y={-pernaH - corpoH + 8} width="18" height={corpoH * 0.7} rx="9" fill={AZUL_MARCA} />
        <circle cx={-larg / 2 - 7} cy={-pernaH - corpoH + 8 + corpoH * 0.7} r="9" fill="#f1c27d" />
        <circle cx={larg / 2 + 7} cy={-pernaH - corpoH + 8 + corpoH * 0.7} r="9" fill="#f1c27d" />
        <circle cx="0" cy={yc} r={cab} fill="#f1c27d" />
        <path d={`M ${-cab} ${yc - 2} A ${cab} ${cab} 0 0 1 ${cab} ${yc - 2} Q 0 ${yc - 12 * a - 8} ${-cab} ${yc - 2} Z`} fill="#3b2a1f" />
        <circle cx={-cab * 0.35} cy={yc + 6} r={3 + 2 * (1 - a)} fill="#1a1a22" />
        <circle cx={cab * 0.35} cy={yc + 6} r={3 + 2 * (1 - a)} fill="#1a1a22" />
        <path d={`M ${-cab * 0.3} ${yc + 22} Q 0 ${yc + 32} ${cab * 0.3} ${yc + 22}`} stroke="#8a4b2a" strokeWidth="3" fill="none" strokeLinecap="round" />
      </g>
    </svg>
  );
};

const Envelhece: React.FC<{ t: number }> = ({ t }) => {
  const op = janela(t, 27.5, 28.0, 35.0, 35.5);
  if (op <= 0) return null;
  const p = ease((t - 27.9) / 3.5); // 0..1 de 27,9 a 31,4
  const anos = 31.69 * p;
  const ano = 2026 + Math.floor(anos);
  const trocou = Math.min(1, (anos % 1) * 6);
  return (
    <div style={{ opacity: op }}>
      <div style={{ position: "absolute", left: 110, top: 480, width: 340, borderRadius: 34, padding: 4, backgroundImage: DEGRADE }}>
        <div style={{ borderRadius: 31, background: "#0b0d16", textAlign: "center", padding: "18px 0 14px", fontFamily: SPACE, fontWeight: 700 }}>
          <div style={{ fontSize: 34, color: "#9fb4ff", letterSpacing: 4 }}>ANO</div>
          <div style={{ fontSize: 108, color: "#fff", lineHeight: 1, transform: `translateY(${(1 - trocou) * -8}px)`, opacity: 0.75 + 0.25 * trocou }}>{ano}</div>
        </div>
      </div>
      <div style={{ position: "absolute", right: 110, top: 480, width: 340, textAlign: "center", fontFamily: SPACE, fontWeight: 700, paddingTop: 22 }}>
        <div style={{ fontSize: 34, color: "#9fb4ff", letterSpacing: 4 }}>IDADE</div>
        <div style={{ fontSize: 108, color: CIANO, lineHeight: 1 }}>{Math.floor(anos)}</div>
      </div>
      <div style={{ position: "absolute", left: 260, top: 470 }}>
        <Boneco age={p} t={t} />
      </div>
    </div>
  );
};

// só acordado: 2 barras
const Comparar: React.FC<{ t: number }> = ({ t }) => {
  const op = janela(t, 35.6, 36.2, 38.8, 39.3);
  if (op <= 0) return null;
  const w1 = ease((t - 36.0) / 0.9), w2 = ease((t - 37.0) / 1.0);
  const barra = (top: number, rot: string, valor: string, w: number, cor: string) => (
    <div style={{ position: "absolute", left: 90, right: 90, top }}>
      <div style={{ fontFamily: SPACE, fontWeight: 700, fontSize: 42, color: "#fff", textShadow: SOMBRA, marginBottom: 14 }}>{rot}</div>
      <div style={{ height: 96, borderRadius: 48, background: "rgba(255,255,255,.08)", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${w * 100}%`, background: cor, borderRadius: 48, display: "flex", alignItems: "center", justifyContent: "flex-end", paddingRight: 30, fontFamily: SPACE, fontWeight: 700, fontSize: 52, color: "#fff", whiteSpace: "nowrap" }}>{w > 0.6 ? valor : ""}</div>
      </div>
    </div>
  );
  return (
    <div style={{ opacity: op }}>
      {barra(620, "sem parar nunca", "31,7 anos", w1 * 0.667, `linear-gradient(90deg,${ROXO},${AZUL_MARCA})`)}
      {barra(860, "parando para dormir 8 h por dia", "47,5 anos", w2, `linear-gradient(90deg,${AZUL_MARCA},${CIANO})`)}
    </div>
  );
};

// linha do tempo 1995 → 2026
const Linha: React.FC<{ t: number }> = ({ t }) => {
  const op = janela(t, 39.1, 39.7, 43.0, 43.5);
  if (op <= 0) return null;
  const f = ease((t - 40.0) / 1.8);
  const ponto = (x: number, rot: string, cor: string) => (
    <div style={{ position: "absolute", left: x - 90, top: 740, width: 180, textAlign: "center", fontFamily: SPACE, fontWeight: 700, fontSize: 64, color: cor, textShadow: SOMBRA }}>{rot}</div>
  );
  return (
    <div style={{ opacity: op }}>
      <div style={{ position: "absolute", left: 130, right: 130, top: 850, height: 12, borderRadius: 6, background: "rgba(255,255,255,.15)" }}>
        <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${f * 100}%`, borderRadius: 6, background: DEGRADE }} />
      </div>
      <div style={{ position: "absolute", left: 108, top: 833, width: 46, height: 46, borderRadius: 23, background: ROXO, boxShadow: `0 0 24px ${ROXO}` }} />
      <div style={{ position: "absolute", left: 130 + 820 * f - 23, top: 833, width: 46, height: 46, borderRadius: 23, background: CIANO, boxShadow: `0 0 24px ${CIANO}` }} />
      {ponto(160, "1995", "#fff")}
      {ponto(920, "hoje", CIANO)}
      <div style={{ position: "absolute", left: 0, right: 0, top: 960, textAlign: "center", fontFamily: SPACE, fontWeight: 700, fontSize: 46, color: "#fff", textShadow: SOMBRA, opacity: liso(t, 41.0, 41.5) }}>1 bilhão de segundos</div>
    </div>
  );
};

const Trilhao: React.FC<{ t: number }> = ({ t }) => {
  const op = janela(t, 44.3, 44.9, 49.2, 49.8);
  if (op <= 0) return null;
  const k = ease((t - 44.8) / 1.0);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 560, textAlign: "center", opacity: op, fontFamily: SPACE, fontWeight: 700, color: "#fff", textShadow: SOMBRA }}>
      <div style={{ fontSize: 96, letterSpacing: -3, ...GRAD }}>1.000.000.000.000</div>
      <div style={{ fontSize: 48, marginTop: 14 }}>segundos = 1 trilhão</div>
      <div style={{ fontSize: 40, marginTop: 40, opacity: k, color: CIANO }}>mil vezes mais que o bilhão</div>
      <div style={{ fontSize: 150, marginTop: 40, letterSpacing: -4, opacity: liso(t, 45.4, 45.9), transform: `scale(${0.9 + 0.1 * liso(t, 45.4, 45.9)})`, ...GRAD }}>31 mil anos</div>
    </div>
  );
};

const Video: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const legendaTop = t > 30.2 && t < 35 ? 1320 : 1245;
  return (
    <AbsoluteFill style={{ background: "#05060a" }}>
      <Fundo t={t} />
      <Relogio t={t} />
      <Dias t={t} />
      <Barra t={t} />
      <Envelhece t={t} />
      <Comparar t={t} />
      <Linha t={t} />
      <Trilhao t={t} />
      <Capa t={t} ate={3.4} a="CONTAR ATÉ" b="1 BILHÃO" />
      <Topo t={t} />
      <Numero t={t} de={30.3} ate={35.2} valor="31 anos" unidade="e 8 meses, sem parar" />
      <Numero t={t} de={37.4} ate={39.1} valor="≈ 48 anos" unidade="só acordado" />
      <Assinatura t={t} de={43.4} a="E ATÉ UM" b="TRILHÃO?" />
      <Legenda t={t} fps={fps} blocos={blocos} top={legendaTop} />
      <Escuro t={t} cortes={[]} fim={DURACAO} />
      <Audio src={staticFile("sons.wav")} volume={0.55} />
      <Audio src={staticFile("musica.wav")} volume={1} />
      <Audio src={staticFile("narracao.wav")} />
    </AbsoluteFill>
  );
};

export const RemotionRoot: React.FC = () => <Composition id="Video" component={Video} durationInFrames={Math.round(DURACAO * 30)} fps={30} width={1080} height={1920} />;
