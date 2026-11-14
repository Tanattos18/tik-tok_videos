import { AbsoluteFill, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { ThreeCanvas } from "@remotion/three";
import { loadFont as loadOswald } from "@remotion/google-fonts/Oswald";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { Motor3D, aberturaBorboleta } from "./Motor3D";
import { CENTRO_ESC, DEFASAGEM, chama, faseDe, janela, levantePorFase, liso, theta } from "./cinematica";
import transcript from "../public/transcript.json";

const { fontFamily: OSWALD } = loadOswald("normal", { weights: ["500", "700"], subsets: ["latin"] });
const { fontFamily: INTER } = loadInter("normal", { weights: ["500", "700"], subsets: ["latin"] });

export const DURACAO = 162.5;
const AMARELO = "#ffc53d";
const AZUL = "#6fb6ff";

type Palavra = { text: string; start: number; end: number };
const palavras = transcript as Palavra[];

// Legendas: blocos curtos, quebrando na pontuação ou ao chegar a 7 palavras.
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
    <div style={{ position: "absolute", left: 90, right: 90, top: 1245, textAlign: "center", fontFamily: INTER, fontWeight: 500, fontSize: 40, lineHeight: 1.25, color: "rgba(255,255,255,.94)", textShadow: "0 2px 10px rgba(0,0,0,.95), 0 0 3px rgba(0,0,0,.9)" }}>
      <span style={{ background: "rgba(4,8,14,.5)", borderRadius: 10, padding: "3px 14px", WebkitBoxDecorationBreak: "clone", boxDecorationBreak: "clone" }}>{b.texto}</span>
    </div>
  );
};

const ROTULOS: [number, number, string][] = [
  [10, 13.2, "filtro de ar"],
  [13.3, 21.2, "borboleta"],
  [21.7, 25.5, "coletor de admissão"],
  [25.6, 31.7, "bico injetor"],
  [32, 34.8, "válvula de admissão"],
  [35, 37.6, "comando de válvulas"],
  [37.7, 39.2, "mola da válvula"],
  [56.8, 59.5, "vela de ignição"],
  [77.2, 80, "biela"],
  [80, 84.6, "virabrequim"],
  [89.6, 94.7, "volante do motor"],
  [94.8, 97.6, "câmbio e rodas"],
  [98.1, 102, "película de óleo"],
  [102.3, 106.5, "corrente de comando"],
  [121, 124.7, "radiador"],
  [137.5, 140.6, "catalisador"],
  [140.8, 143.5, "silencioso"],
];
const Rotulo: React.FC<{ t: number }> = ({ t }) => {
  const r = ROTULOS.find((x) => t >= x[0] && t < x[1]);
  if (!r) return null;
  const op = janela(t, r[0], r[0] + 0.25, r[1] - 0.2, r[1]);
  return (
    <div style={{ position: "absolute", top: 305, left: 0, right: 0, textAlign: "center", opacity: op, transform: `translateY(${(1 - op) * 10}px)` }}>
      <span style={{ fontFamily: INTER, fontWeight: 700, fontSize: 38, color: "#fff", background: "rgba(4,8,14,.62)", border: `2px solid ${AMARELO}`, borderRadius: 40, padding: "9px 26px" }}>{r[2]}</span>
    </div>
  );
};

const TEMPOS: [number, number, string, string][] = [
  [39.76, 46.4, "1", "ADMISSÃO"],
  [46.5, 56.7, "2", "COMPRESSÃO"],
  [56.8, 75.6, "3", "COMBUSTÃO"],
  [125.3, 143.5, "4", "ESCAPE"],
];
const Selo: React.FC<{ t: number }> = ({ t }) => {
  const s = TEMPOS.find((x) => t >= x[0] && t < x[1]);
  if (!s) return null;
  const e = liso(t, s[0], s[0] + 0.3);
  const op = e * (1 - liso(t, s[1] - 0.2, s[1]));
  return (
    <div style={{ position: "absolute", top: 180, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: op, transform: `scale(${0.85 + 0.15 * e})` }}>
      <div style={{ display: "flex", alignItems: "center", gap: 18, background: "rgba(4,8,14,.68)", borderRadius: 18, padding: "10px 30px 10px 12px" }}>
        <span style={{ fontFamily: OSWALD, fontWeight: 700, fontSize: 56, color: "#10131a", background: AMARELO, borderRadius: 12, width: 72, height: 78, display: "flex", alignItems: "center", justifyContent: "center" }}>{s[2]}</span>
        <span style={{ fontFamily: OSWALD, fontWeight: 700, fontSize: 62, letterSpacing: 2, color: "#fff" }}>{s[3]}</span>
      </div>
    </div>
  );
};

const Numero: React.FC<{ t: number; de: number; ate: number; valor: string; legenda?: string; cor?: string; top?: number }> = ({ t, de, ate, valor, legenda, cor = "#fff", top = 400 }) => {
  const op = janela(t, de, de + 0.3, ate - 0.25, ate);
  if (op <= 0) return null;
  return (
    <div style={{ position: "absolute", top, left: 0, right: 0, textAlign: "center", opacity: op, textShadow: "0 3px 22px rgba(0,0,0,.95)" }}>
      <div style={{ fontFamily: OSWALD, fontWeight: 700, fontSize: 120, lineHeight: 1, color: cor }}>{valor}</div>
      {legenda ? <div style={{ fontFamily: INTER, fontWeight: 500, fontSize: 34, color: "#fff", marginTop: 8 }}>{legenda}</div> : null}
    </div>
  );
};

// Pé no acelerador abrindo a borboleta
const Acelerador: React.FC<{ t: number }> = ({ t }) => {
  const op = janela(t, 15.6, 16, 20.8, 21.2);
  if (op <= 0) return null;
  const pct = (aberturaBorboleta(t) - 0.14) / 0.86;
  return (
    <div style={{ position: "absolute", top: 410, left: 170, right: 170, opacity: op }}>
      <div style={{ fontFamily: INTER, fontWeight: 700, fontSize: 32, color: "#fff", textAlign: "center", marginBottom: 12, textShadow: "0 2px 10px #000" }}>acelerador</div>
      <div style={{ height: 22, borderRadius: 12, background: "rgba(255,255,255,.2)", overflow: "hidden" }}>
        <div style={{ height: "100%", width: `${pct * 100}%`, background: AMARELO }} />
      </div>
    </div>
  );
};

// Esquema: sensor mede o ar, a central calcula, o bico injeta
const Central: React.FC<{ t: number }> = ({ t }) => {
  const op = janela(t, 27.6, 27.95, 31.2, 31.7);
  if (op <= 0) return null;
  const pos = ((t - 27.6) / 3.2) % 1;
  const itens = ["sensor de ar", "central", "bico"];
  const ativo = Math.min(2, Math.floor(pos * 3));
  return (
    <div style={{ position: "absolute", top: 410, left: 90, right: 90, display: "flex", justifyContent: "space-between", alignItems: "center", opacity: op }}>
      {itens.map((n, i) => (
        <div key={n} style={{ fontFamily: INTER, fontWeight: 700, fontSize: 30, padding: "14px 20px", borderRadius: 14, color: i === ativo ? "#10131a" : "#fff", background: i === ativo ? AMARELO : "rgba(4,8,14,.7)", border: "2px solid rgba(255,255,255,.4)" }}>{n}</div>
      ))}
    </div>
  );
};

// Perna e pedal: a mesma ideia de biela e manivela, com o mesmo ângulo do virabrequim
const PernaPedal: React.FC<{ t: number; th: number }> = ({ t, th }) => {
  const op = janela(t, 78.8, 79.2, 82.6, 82.9);
  if (op <= 0) return null;
  const a = (th * Math.PI) / 180;
  const cx = 170;
  const cy = 200;
  const r = 44;
  const px = cx + r * Math.sin(a);
  const py = cy - r * Math.cos(a);
  const qx = cx + 16;
  const qy = 30;
  const d1 = 92;
  const dx = px - qx;
  const dy = py - qy;
  const dist = Math.hypot(dx, dy);
  const base = dist / 2;
  const alt = Math.sqrt(Math.max(0, d1 * d1 - base * base));
  const jx = qx + dx / 2 + (alt * dy) / dist;
  const jy = qy + dy / 2 - (alt * dx) / dist;
  return (
    <svg width={340} height={270} viewBox="0 0 340 270" style={{ position: "absolute", left: 24, top: 390, width: 280, height: 222, opacity: op, background: "rgba(4,8,14,.72)", borderRadius: 24 }}>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="rgba(255,255,255,.35)" strokeWidth={3} strokeDasharray="6 8" />
      <line x1={cx} y1={cy} x2={px} y2={py} stroke={AMARELO} strokeWidth={8} strokeLinecap="round" />
      <polyline points={`${qx},${qy} ${jx},${jy} ${px},${py}`} fill="none" stroke="#fff" strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={qx} cy={qy} r={13} fill="#fff" />
      <rect x={px - 28} y={py - 5} width={56} height={10} rx={4} fill={AMARELO} />
    </svg>
  );
};

// Ordem de queima
const Ordem: React.FC<{ t: number; th: number }> = ({ t, th }) => {
  const op = janela(t, 84.7, 85.1, 89, 89.4);
  if (op <= 0) return null;
  return (
    <div style={{ position: "absolute", top: 190, left: 0, right: 0, opacity: op, textAlign: "center" }}>
      <div style={{ display: "flex", justifyContent: "center", gap: 18 }}>
        {[0, 2, 3, 1].map((i, k) => {
          const f = faseDe(th, i);
          const aceso = f >= 360 && f < 540;
          return (
            <div key={i} style={{ fontFamily: OSWALD, fontWeight: 700, fontSize: 56, width: 90, height: 90, display: "flex", alignItems: "center", justifyContent: "center", borderRadius: 16, color: aceso ? "#20100a" : "#fff", background: aceso ? "#ff8a2c" : "rgba(4,8,14,.7)" }}>
              {i + 1}
              <span style={{ display: "none" }}>{k}</span>
            </div>
          );
        })}
      </div>
      <div style={{ fontFamily: INTER, fontWeight: 500, fontSize: 30, color: "#fff", marginTop: 12, textShadow: "0 2px 10px #000" }}>ordem de queima</div>
    </div>
  );
};

// Contadores reais de voltas (a partir do mesmo ângulo)
const Voltas: React.FC<{ t: number; th: number }> = ({ t, th }) => {
  const op = janela(t, 106.6, 107, 110, 110.4);
  if (op <= 0) return null;
  const inicio = theta(106.6);
  const volt = (th - inicio) / 360;
  const cartao = (nome: string, v: number, cor: string) => (
    <div style={{ background: "rgba(4,8,14,.72)", borderRadius: 18, padding: "14px 26px", textAlign: "center", width: 330 }}>
      <div style={{ fontFamily: OSWALD, fontWeight: 700, fontSize: 84, lineHeight: 1, color: cor }}>{v.toFixed(1).replace(".", ",")}</div>
      <div style={{ fontFamily: INTER, fontWeight: 500, fontSize: 30, color: "#fff" }}>{nome}</div>
    </div>
  );
  return (
    <div style={{ position: "absolute", top: 1030, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 26, opacity: op }}>
      {cartao("voltas: virabrequim", volt, AMARELO)}
      {cartao("voltas: comando", volt / 2, AZUL)}
    </div>
  );
};

// Depois do golpe: a seta mostra que este é o tempo que empurra o motor
const Forca: React.FC<{ t: number }> = ({ t }) => {
  const op = janela(t, 70.6, 71, 75.1, 75.5);
  if (op <= 0) return null;
  const desce = ((t * 1.6) % 1) * 90;
  return (
    <div style={{ position: "absolute", top: 400, left: 0, right: 0, textAlign: "center", opacity: op }}>
      <div style={{ fontFamily: OSWALD, fontWeight: 700, fontSize: 104, color: AMARELO, lineHeight: 1, textShadow: "0 3px 22px rgba(0,0,0,.9)" }}>FORÇA</div>
      <div style={{ height: 300, position: "relative", overflow: "hidden" }}>
        <svg width={170} height={210} viewBox="0 0 170 210" style={{ position: "absolute", left: 455, top: desce - 10, opacity: 1 - desce / 110 }}>
          <path d="M60 0 H110 V120 H165 L85 205 L5 120 H60 Z" fill={AMARELO} />
        </svg>
      </div>
    </div>
  );
};

const Energia: React.FC<{ t: number }> = ({ t }) => {
  const op = janela(t, 116.8, 117.2, 124.3, 124.7);
  if (op <= 0) return null;
  const a = liso(t, 117.2, 118.6);
  const b = liso(t, 120.5, 122);
  return (
    <div style={{ position: "absolute", top: 390, left: 110, right: 110, opacity: op }}>
      <div style={{ fontFamily: INTER, fontWeight: 700, fontSize: 32, color: "#fff", textAlign: "center", marginBottom: 12, textShadow: "0 2px 10px #000" }}>energia da gasolina</div>
      <div style={{ height: 66, borderRadius: 14, overflow: "hidden", display: "flex", background: "rgba(255,255,255,.14)" }}>
        <div style={{ width: `${(a * 100) / 3}%`, background: AZUL, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: INTER, fontWeight: 700, fontSize: 26, color: "#071220", overflow: "hidden" }}>{a > 0.9 ? "movimento" : ""}</div>
        <div style={{ width: `${(b * 200) / 3}%`, background: "#e8522a", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: INTER, fontWeight: 700, fontSize: 26, color: "#fff", overflow: "hidden" }}>{b > 0.7 ? "calor" : ""}</div>
      </div>
    </div>
  );
};

// Fecho: os quatro tempos e a conta que volta ao gancho
const Fecho: React.FC<{ t: number }> = ({ t }) => {
  const adm = quandoDiz("admissão", 144);
  const nomes = ["ADMISSÃO", "COMPRESSÃO", "COMBUSTÃO", "ESCAPE"];
  const emPalavra = [adm, quandoDiz("compressão", 144), quandoDiz("combustão", 144), quandoDiz("escape", 144)];
  const op = janela(t, 143.9, 144.2, 150.3, 150.7);
  const dizVinte = quandoDiz("vinte", 150);
  const dizQuatro = quandoDiz("quatro", 154);
  const dizCem = quandoDiz("cem", 154);
  const opConta = janela(t, dizVinte, dizVinte + 0.25, 158.1, 158.5);
  const opFim = liso(t, 158.5, 159);
  return (
    <>
      {op > 0 ? (
        <div style={{ position: "absolute", top: 240, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 14, opacity: op }}>
          {nomes.map((n, i) => {
            const e = liso(t, emPalavra[i] - 0.1, emPalavra[i] + 0.2);
            return (
              <div key={n} style={{ opacity: e, transform: `translateX(${(1 - e) * -30}px)`, display: "flex", gap: 16, alignItems: "center", background: "rgba(4,8,14,.68)", borderRadius: 14, padding: "6px 24px 6px 8px", width: 460 }}>
                <span style={{ fontFamily: OSWALD, fontWeight: 700, fontSize: 40, background: AMARELO, color: "#10131a", borderRadius: 9, width: 54, height: 58, display: "flex", alignItems: "center", justifyContent: "center" }}>{i + 1}</span>
                <span style={{ fontFamily: OSWALD, fontWeight: 700, fontSize: 46, color: "#fff" }}>{n}</span>
              </div>
            );
          })}
        </div>
      ) : null}
      {opConta > 0 ? (
        <div style={{ position: "absolute", top: 300, left: 0, right: 0, textAlign: "center", opacity: opConta, fontFamily: OSWALD, fontWeight: 700, color: "#fff", textShadow: "0 3px 22px rgba(0,0,0,.9)" }}>
          <div style={{ fontSize: 118, lineHeight: 1.05 }}>
            25
            <span style={{ opacity: liso(t, dizQuatro - 0.1, dizQuatro + 0.2) }}> x 4</span>
            <span style={{ opacity: liso(t, dizCem - 0.1, dizCem + 0.1), color: AMARELO }}> = 100</span>
          </div>
          <div style={{ fontFamily: INTER, fontWeight: 500, fontSize: 36 }}>{t < dizQuatro ? "por segundo, em cada cilindro" : "explosões por segundo, nos quatro cilindros"}</div>
        </div>
      ) : null}
      {opFim > 0 ? (
        <div style={{ position: "absolute", top: 340, left: 0, right: 0, textAlign: "center", opacity: opFim, color: "#fff", fontFamily: OSWALD, fontWeight: 700, fontSize: 72, lineHeight: 1.1, textShadow: "0 3px 22px rgba(0,0,0,.85)" }}>
          O MOTOR
          <br />
          <span style={{ color: AMARELO }}>POR DENTRO</span>
        </div>
      ) : null}
    </>
  );
};

export const MotorPorDentro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  const th = theta(t);

  // Passagens pelo metal: a tela escurece e a câmera reaparece em outro ponto
  const escuro = Math.max(janela(t, 97.3, 97.8, 98, 98.4), janela(t, 113.2, 113.5, 113.7, 114.1), janela(t, 124.6, 124.95, 125.3, 125.7), liso(t, 161.9, 162.5));
  const flashBranco = janela(t, 1.95, 2.18, 2.22, 2.6);
  const velaAcesa = chama(faseDe(th, 0));
  // clarão da combustão enche a tela quando a chama alcança a câmera
  const clarao = t < 2.2 ? velaAcesa.forca * 0.5 : t > 62 && t < 72 ? velaAcesa.cresce * janela(t, 62, 66, 68.2, 71) * 0.5 : 0;
  const lento = janela(t, 58.2, 58.6, 67.4, 67.8);
  void CENTRO_ESC;
  void levantePorFase;
  void DEFASAGEM;

  return (
    <AbsoluteFill style={{ background: "#04060a" }}>
      <ThreeCanvas width={width} height={height} linear={false} style={{ position: "absolute" }}>
        <Motor3D t={t} />
      </ThreeCanvas>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,.5) 100%)" }} />
      {clarao > 0.001 ? <AbsoluteFill style={{ mixBlendMode: "screen", opacity: clarao, background: t < 2.2 ? "radial-gradient(circle at 50% 42%, #ffb24a 0%, #e0560f 55%, #7a1c02 100%)" : "radial-gradient(circle at 45% 42%, #fff4d6 0%, #ffb24a 45%, #d8480e 100%)" }} /> : null}
      {flashBranco > 0 ? <AbsoluteFill style={{ background: "#fff", opacity: flashBranco }} /> : null}

      {/* Gancho: legível já no primeiro quadro (é a miniatura) */}
      {t < 2.25 ? <AbsoluteFill style={{ opacity: 1 - liso(t, 2.0, 2.2), background: "radial-gradient(ellipse 75% 34% at 50% 37%, rgba(50,10,0,.72) 0%, rgba(50,10,0,.5) 55%, rgba(50,10,0,0) 100%)" }} /> : null}
      {t < 2.25 ? (
        <div style={{ position: "absolute", top: 480, left: 40, right: 40, textAlign: "center", opacity: 1 - liso(t, 2.0, 2.2), fontFamily: OSWALD, fontWeight: 700, color: "#fff", lineHeight: 1, textShadow: "0 6px 40px rgba(0,0,0,.85)" }}>
          <div style={{ fontSize: 330, color: "#fff" }}>100</div>
          <div style={{ fontSize: 112 }}>EXPLOSÕES</div>
          <div style={{ fontSize: 112 }}>POR SEGUNDO</div>
        </div>
      ) : null}

      <Numero t={t} de={2.4} ate={9} valor="3.000 rpm" legenda="4 cilindros" top={190} />
      <Numero t={t} de={50.4} ate={56.6} valor="10 : 1" legenda="taxa de compressão" cor={AMARELO} />
      <Numero t={t} de={61.6} ate={67.4} valor="+ de 2.000 °C" cor="#fff" top={390} />
      {lento > 0 ? <div style={{ position: "absolute", top: 1180, left: 0, right: 0, textAlign: "center", opacity: lento * 0.85, fontFamily: INTER, fontWeight: 500, fontSize: 28, color: "#fff", textShadow: "0 2px 8px #000" }}>em câmera superlenta</div> : null}

      <Rotulo t={t} />
      <Selo t={t} />
      <Acelerador t={t} />
      <Central t={t} />
      <PernaPedal t={t} th={th} />
      <Ordem t={t} th={th} />
      <Voltas t={t} th={th} />
      <Forca t={t} />
      <Energia t={t} />
      <Fecho t={t} />
      <Legenda t={t} />
      {escuro > 0 ? <AbsoluteFill style={{ background: "#000", opacity: escuro }} /> : null}

      {/* Sons do motor sintetizados em sons/sintetizar.py, sem nenhum arquivo externo */}
      <Audio src={staticFile("sons.wav")} volume={0.26} />
      {/* Narração: voz neural Antônio (programas/voz/falar_natural.py) */}
      <Audio src={staticFile("narracao.wav")} />
    </AbsoluteFill>
  );
};
