import React from "react";
import { AbsoluteFill, Composition, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import transcript from "../public/transcript.json";
import linhas from "../public/linhas.json";
import { volumeTrilha } from "../../../../akylla/base/ritmo";
import { Pessoa } from "./gente";
import { Aviao, Ceu, Chip, Interrogacao, Nuvem, TINTA, liso, mola } from "./arte";
import { Desfoque, EstradaViagem, LuzVinheta, Viagem } from "./cenario";
import { Carro, Clique, Contador, Cronometro, CintoPeito, Coracao, Fabrica, Interior, Muro, Oficina, Patente, Torso } from "./carro";
import { BALOO } from "./fonte";

// "Por que o cinto do carro tem três pontos?" (14/12/2026). Protagonista: Nils Bohlin (Volvo, 1958-59). Fatos: fontes.md.
// Modelo: janela-aviao-redonda-v2 (bonecos de cabeça grande, falas com boca sincronizada, fundo desfocado, luz e vinheta, câmera que anda).

type Palavra = { text: string; start: number; end: number };
type Linha = { voz: string; texto: string; start: number; end: number; p0: number; p1: number };
const PALAVRAS = transcript as Palavra[];
const LINHAS = linhas as Linha[];
const FPS = 30;
export const DURACAO = Math.ceil((PALAVRAS[PALAVRAS.length - 1].end + 0.6) * FPS) / FPS;
const nomeDe = (l: Linha) => (l.voz === "brian" ? "NILS BOHLIN" : l.start < 20 ? "MOTORISTA" : l.start < 58 ? "COLEGA" : "MÃE");
const DESTAQUE = new Set(["CINTO", "TRÊS", "PONTOS", "BOHLIN", "VOLVO", "FAIXA", "DIAGONAL", "QUADRIL", "OMBRO", "PEITO", "BACIA", "GRÁTIS", "PATENTE", "MILHÃO", "VIDAS", "EM 1958", "EM 1959", "BARRIGA", "BATIDA", "OSSOS"]);

const falaDe = (voz: string, t: number) => {
  const l = LINHAS.find((x) => x.voz === voz && t >= x.start - 0.05 && t <= x.end + 0.05);
  if (!l) return 0;
  const w = PALAVRAS.slice(l.p0, l.p1).find((p) => t >= p.start && t <= p.end);
  return w ? 0.3 + 0.7 * Math.abs(Math.sin((t - w.start) * 16)) : 0.08;
};
const pulo = (t: number, f: number, fase = 0) => Math.max(0, Math.sin(t * f + fase));
const FUS = "url(#fus)";

type C = React.FC<{ t: number; T: number }>;
const NomeTag: React.FC<{ t: number; txt: string; y: number }> = ({ t, txt, y }) => (
  <g transform={`translate(540 ${y}) scale(${mola(t - 0.2)})`}>
    <rect x={-300} y={-64} width={600} height={128} rx={64} fill="#ffd23f" stroke={TINTA} strokeWidth={10} />
    <text x={0} y={28} textAnchor="middle" fontSize={80} fontWeight={800} fill={TINTA} fontFamily={BALOO}>{txt}</text>
  </g>
);

/** Carro andando de lado, câmera acompanhando: morros e nuvens longe, estrada no meio, postes e arbustos perto. */
const CarroViagem: React.FC<{ t: number; cor?: string; vel?: number; fim?: React.ReactNode }> = ({ t, cor = "#c8453b", vel = 1, fim }) => (
  <>
    <Ceu id="cv" cima="#3f8fd9" baixo="#bfe0f5" />
    <Viagem t={t} vx={500 * vel} camadas={[
      { prof: 0.12, no: [0, 1, 2].map((i) => <path key={i} d={`M${i * 720 - 100} 1000 Q${i * 720 + 260} 640 ${i * 720 + 620} 1000 Z`} fill="#6fa56a" stroke={TINTA} strokeWidth={8} />) },
      { prof: 0.25, no: [0, 1, 2].map((i) => <Nuvem key={i} x={i * 720} y={420 + (i % 2) * 150} s={1.2} op={0.9} />) },
    ]} />
    <rect x={-100} y={1000} width={1280} height={420} fill="#7fb06a" />
    <rect x={-100} y={1180} width={1280} height={260} fill="#4a4f5a" />
    <Viagem t={t} vx={500 * vel} camadas={[{ prof: 0.9, no: [0, 1, 2, 3].map((i) => <rect key={i} x={i * 540} y={1209} width={190} height={16} fill="#f4f1e8" />) }]} />
    <Carro x={540} y={1400 + Math.sin(t * 9) * 3} s={0.95} cor={cor} rot={t * 14 * vel} inclina={Math.sin(t * 3) * 0.6} />
    <Viagem t={t} vx={500 * vel} camadas={[{ prof: 1.5, no: [0, 1].map((i) => <g key={i}><rect x={i * 1080 + 200} y={1380} width={26} height={460} fill="#3a3f48" /><circle cx={i * 1080 + 213} cy={1380} r={70} fill="#3f8a4f" stroke={TINTA} strokeWidth={8} /></g>) }]} />
    {fim}
    <LuzVinheta lx={860} ly={380} cor="#ffe7a8" forca={0.3} vinheta={0.4} />
  </>
);

const Dentro: React.FC<{ t: number; r?: number }> = ({ t, r = 9 }) => <Desfoque r={r}><Interior t={t} /></Desfoque>;
const BgOf: React.FC<{ t: number }> = ({ t }) => <Desfoque r={9}><Oficina t={t} /></Desfoque>;

const CENAS: [number, C][] = [
  // 0 gancho: o motorista com o cinto, olhando para você (a última cena repete este quadro: loop)
  [0, ({ t, T }) => (<>
    <Dentro t={t} />
    <Pessoa tipo="motorista" x={540} y={1480} h={1000} t={t} expr="feliz" fala={falaDe("antonio", T) * 0.4} olhar={0} bracoD={[40, 30]} bracoE={[40, 30]} />
    <CintoPeito x={540} y={1480} h={1000} brilho={0.6 + 0.4 * Math.sin(t * 5)} />
    <LuzVinheta lx={800} ly={300} />
  </>)],
  // 1 1958: a fábrica
  [2.5, ({ t }) => (<>
    <Ceu id="s1" cima="#6fa8d8" baixo="#f2d9b0" />
    <Fabrica t={t} />
    <Pessoa tipo="bohlin" x={80 + liso(t, 0, 2.2) * 420} y={1990} h={560} t={t * 2.5} expr="feliz" olhar={1} bracoD={[30, 30]} />
    <Chip x={540} y={470} t={t} txt="1958" />
    <LuzVinheta lx={300} ly={200} cor="#ffe7a8" forca={0.3} vinheta={0.45} />
  </>)],
  // 2 Nils Bohlin
  [4.8, ({ t }) => (<>
    <BgOf t={t} />
    <Pessoa tipo="bohlin" x={540} y={1520} h={1020} t={t} expr="feliz" olhar={0} bracoD={[70, 40]} />
    <NomeTag t={t} txt="NILS BOHLIN" y={540} />
    <LuzVinheta lx={250} ly={420} />
  </>)],
  [6.2, ({ t }) => (<>
    <BgOf t={t} />
    <Pessoa tipo="bohlin" x={700 - liso(t, 0, 1.4) * 160} y={1960} h={760} t={t * 2} expr="determinado" olhar={-0.5} bracoE={[20, 10]} bracoD={[110, 10]} segura={<rect x={-3} y={-2} width={10} height={14} fill="#f4efe2" stroke={TINTA} strokeWidth={0.6} />} />
    <LuzVinheta lx={250} ly={420} />
  </>)],
  // 3 vinha da indústria de aviões
  [7.6, ({ t }) => (<>
    <Ceu id="s3" cima="#2f86d6" baixo="#cfe6f7" />
    <Viagem t={t} vx={420} camadas={[{ prof: 0.25, no: [0, 1, 2].map((i) => <Nuvem key={i} x={200 + i * 700} y={700 + (i % 2) * 450} s={1.4} op={0.7} />) }]} />
    <Aviao x={540} y={980 + Math.sin(t * 2) * 10} s={0.95} janela="oval" cor={FUS} faixa="#3f7fbf" inclina={Math.sin(t * 1.3) * 2} />
    <Viagem t={t} vx={420} camadas={[{ prof: 1.6, no: [0, 1, 2].map((i) => <Nuvem key={i} x={300 + i * 720} y={1500 + i * 140} s={2.2} op={0.95} />) }]} />
    <Chip x={540} y={560} t={t} txt="AVIÕES" cor="#7be3a3" />
    <LuzVinheta lx={880} ly={430} cor="#ffe7a8" forca={0.4} vinheta={0.4} />
  </>)],
  // 4 assentos ejetáveis
  [9.7, ({ t }) => {
    const sobe = liso(t, 0.4, 2);
    return (<>
      <Ceu id="s4" cima="#2a6fc0" baixo="#9fd0f2" />
      <Viagem t={t} vx={300} camadas={[{ prof: 0.3, no: [0, 1, 2].map((i) => <Nuvem key={i} x={150 + i * 720} y={600 + i * 330} s={1.2} />) }]} />
      <Aviao x={540} y={1650} s={0.8} janela="oval" cor={FUS} faixa="#3f7fbf" />
      <g transform={`translate(0 ${-sobe * 780})`}>
        {sobe > 0.02 ? <path d={`M470 1560 L540 ${1560 + 280 * (1 - sobe * 0.4) + 40 * Math.sin(t * 30)} L610 1560 Z`} fill="#ffb347" stroke={TINTA} strokeWidth={8} /> : null}
        <rect x={430} y={1250} width={220} height={320} rx={30} fill="#7a3b2e" stroke={TINTA} strokeWidth={10} />
        <Pessoa tipo="piloto" x={540} y={1560} h={520} t={t} expr="surpreso" bracoE={[150, 20]} bracoD={[150, 20]} pula={0} />
      </g>
      <Chip x={540} y={470} t={t} txt="ASSENTO EJETÁVEL" cor="#ffd23f" />
      <LuzVinheta lx={540} ly={900} forca={0.25} />
    </>);
  }],
  // 5 carros: o cinto era só uma faixa na cintura
  [11.9, ({ t }) => <CarroViagem t={t} cor="#3f7fbf" />],
  [13.7, ({ t }) => (<>
    <BgOf t={t} />
    <Torso x={430} y={900} s={1.05} cinto={2} imp={0} t={t} />
    <Chip x={540} y={470} t={t} txt="2 PONTOS" cor="#ff6b5a" />
    <LuzVinheta lx={500} ly={500} forca={0.3} />
  </>)],
  // 7 "Isso aperta a barriga! Eu não uso"
  [15.4, ({ t, T }) => (<>
    <Dentro t={t} />
    <Pessoa tipo="passageira" x={540} y={1500} h={1000} t={t} expr="bravo" fala={falaDe("francisca", T)} bracoE={[60, 70]} bracoD={[60, 70]} />
    <LuvaBarriga />
    <LuzVinheta lx={800} ly={300} />
  </>)],
  // 8 a batida: carro contra o muro
  [17.9, ({ t }) => {
    const v = liso(t, 0, 1.5);
    const bate = t > 1.5;
    const x = -300 + v * 560 - (bate ? liso(t, 1.5, 1.9) * 40 : 0);
    return (<>
      <Ceu id="s8" cima="#8a96a8" baixo="#c9ced6" />
      <rect x={-100} y={1400} width={1280} height={620} fill="#5a5f6b" />
      <Muro x={800} />
      <Carro x={x} y={1400} s={0.8} cor="#3f7fbf" rot={t * 14 * (1 - liso(t, 1.4, 1.6))} inclina={bate ? -2 : 0} />
      {bate ? [0, 1, 2, 3, 4].map((i) => <circle key={i} cx={810 + Math.sin(i * 2.1) * 90 * (t - 1.5)} cy={1100 - (t - 1.5) * (180 + i * 40) + i * 30} r={30 + i * 6} fill="#e6e1d8" opacity={Math.max(0, 0.9 - (t - 1.5) * 0.7)} />) : null}
      <LuzVinheta lx={800} ly={900} forca={0.2} vinheta={0.5} />
    </>);
  }],
  // 9 "o corpo dobrava por cima da faixa"
  [19.9, ({ t }) => (<>
    <Ceu id="s9" cima="#5a6578" baixo="#8a94a6" />
    <Torso x={430} y={900} s={1.05} cinto={2} imp={liso(t, 0.3, 1.3)} t={t} forca={Math.max(0, t - 1.2)} />
    <LuzVinheta lx={500} ly={500} forca={0.1} vinheta={0.6} />
  </>)],
  [21.4, ({ t }) => (<>
    <Ceu id="s9b" cima="#6a3a3a" baixo="#a85a50" />
    <g transform="translate(540 960) scale(1.45) translate(-540 -960)"><Torso x={400} y={900} s={1.05} cinto={2} imp={1} t={t + 2} forca={1.5} /></g>
    <LuzVinheta lx={500} ly={500} forca={0.1} vinheta={0.6} />
  </>)],
  // 10 Bohlin pensa; cinto em 1 segundo
  [22.8, ({ t }) => (<>
    <BgOf t={t} />
    <Pessoa tipo="bohlin" x={420} y={1520} h={1000} t={t} expr="pensando" olhar={0.5} bracoD={[140, 100]} />
    <Interrogacao x={820} y={560} t={t} s={1.3} />
    <LuzVinheta lx={250} ly={420} />
  </>)],
  [24.4, ({ t }) => (<>
    <Ceu id="s10" cima="#2b6f86" baixo="#4e9bb0" />
    <Cronometro x={540} y={720} t={t} />
    <Clique x={540} y={1200} t={t - 1.2} />
    <Pessoa tipo="motorista" x={850} y={1990} h={620} t={t} expr="feliz" flip bracoE={[100, 70]} />
    <LuzVinheta lx={540} ly={700} forca={0.25} vinheta={0.5} />
  </>)],
  // 11 "Preciso segurar o peito e o quadril"
  [26.2, ({ t, T }) => (<>
    <BgOf t={t} />
    <Pessoa tipo="bohlin" x={540} y={1520} h={1040} t={t} expr="determinado" fala={falaDe("brian", T)} bracoD={[100, 70]} bracoE={[30, 20]} />
    <LuzVinheta lx={250} ly={420} forca={0.35} />
  </>)],
  [28.0, ({ t }) => (<>
    <Ceu id="s11" cima="#2f6f86" baixo="#4a8da0" />
    <Torso x={430} y={900} s={1.05} cinto={0} imp={0} t={t} ossos={liso(t, 0.1, 0.6)} />
    <LuzVinheta lx={500} ly={500} forca={0.3} />
  </>)],
  // 12 desenhou, testou e refez
  [29.8, ({ t }) => (<>
    <BgOf t={t} />
    <rect x={-100} y={1380} width={1280} height={640} fill="#a07a50" stroke={TINTA} strokeWidth={10} />
    <rect x={150} y={1130} width={780} height={420} rx={10} fill="#f4efe2" stroke={TINTA} strokeWidth={10} transform="rotate(-3 540 1340)" />
    <path d="M250 1230 L520 1400 M520 1230 L250 1400 M620 1230 L860 1420" stroke="#3f7fbf" strokeWidth={14} strokeLinecap="round" opacity={liso(t, 0.2, 1.2)} />
    <Pessoa tipo="bohlin" x={540} y={1560} h={900} t={t} expr="determinado" olhar={0.3} bracoD={[60 + Math.sin(t * 12) * 10, 80]} />
    <LuzVinheta lx={250} ly={420} />
  </>)],
  [31.4, ({ t }) => (<>
    <BgOf t={t} />
    {Array.from({ length: 6 }, (_, i) => <circle key={i} cx={140 + i * 170 + Math.sin(t * 3 + i) * 20} cy={1500 - Math.abs(Math.sin(t * 3 + i * 1.3)) * 520} r={70 + (i % 3) * 14} fill="#e8e2d0" stroke={TINTA} strokeWidth={8} />)}
    <Pessoa tipo="bohlin" x={540} y={1960} h={700} t={t} expr="preocupado" suor bracoE={[130, 20]} bracoD={[130, 20]} pula={pulo(t, 6) * 0.3} />
    <LuzVinheta lx={250} ly={420} />
  </>)],
  // 13 uma faixa só, em diagonal
  [33.1, ({ t }) => (<>
    <Ceu id="s13" cima="#3f8f6a" baixo="#2f6f50" />
    <Torso x={430} y={900} s={1.05} cinto={3} imp={0} t={t} />
    <LuzVinheta lx={500} ly={500} forca={0.3} />
  </>)],
  [34.8, ({ t }) => (<>
    <Dentro t={t} />
    <Pessoa tipo="motorista" x={540} y={1480} h={1000} t={t} expr="feliz" bracoD={[40, 30]} bracoE={[40, 30]} />
    <CintoPeito x={540} y={1480} h={1000} brilho={liso(t, 0.1, 0.6)} />
    <LuzVinheta lx={800} ly={300} />
  </>)],
  // 14 três pontos: quadril dos dois lados e ombro
  [36.6, ({ t }) => (<>
    <Ceu id="s14" cima="#3f4fa0" baixo="#2f3a78" />
    <Torso x={430} y={900} s={1.05} cinto={3} imp={0} t={t} marca={2} />
    <LuzVinheta lx={500} ly={500} forca={0.3} />
  </>)],
  [38.0, ({ t }) => (<>
    <Ceu id="s14b" cima="#3f4fa0" baixo="#2f3a78" />
    <Torso x={430} y={900} s={1.05} cinto={3} imp={0} t={t} marca={3} />
    <LuzVinheta lx={500} ly={500} forca={0.3} />
  </>)],
  // 15 a força se divide entre o peito e a bacia
  [39.5, ({ t }) => (<>
    <Ceu id="s15" cima="#5a6578" baixo="#8a94a6" />
    <Torso x={430} y={900} s={1.05} cinto={3} imp={liso(t, 0.3, 1.0)} t={t} forca={Math.max(0, t - 0.9)} />
    <LuzVinheta lx={500} ly={500} forca={0.1} vinheta={0.5} />
  </>)],
  [41.3, ({ t }) => (<>
    <Ceu id="s15b" cima="#2f7a58" baixo="#4aa078" />
    <g transform="translate(540 960) scale(1.35) translate(-540 -960)"><Torso x={430} y={900} s={1.05} cinto={3} imp={0.8 + 0.1 * Math.sin(t * 8)} t={t} forca={1.5} ossos={0.6} /></g>
    <LuzVinheta lx={500} ly={500} forca={0.2} vinheta={0.5} />
  </>)],
  // 16 os ossos mais fortes
  [43.0, ({ t }) => (<>
    <BgOf t={t} />
    <Pessoa tipo="bohlin" x={540} y={1520} h={1020} t={t} expr="feliz" bracoD={[120, 80]} bracoE={[20, 10]} pula={pulo(t, 6) * 0.2} />
    <Chip x={540} y={440} t={t} txt="OSSOS FORTES" cor="#ffd23f" />
    <LuzVinheta lx={250} ly={420} />
  </>)],
  // 17 1959: o primeiro carro de série sai da fábrica
  [45.1, ({ t }) => (<>
    <Ceu id="s17" cima="#6fa8d8" baixo="#f2d9b0" />
    <Fabrica t={t} />
    <Carro x={-300 + liso(t, 0, 2.6) * 850} y={1560} s={0.8} cor="#2f6f73" rot={t * 8} />
    <Chip x={540} y={470} t={t} txt="1959" cor="#7be3a3" />
    <LuzVinheta lx={300} ly={200} cor="#ffe7a8" forca={0.3} vinheta={0.45} />
  </>)],
  [46.8, ({ t }) => <CarroViagem t={t} cor="#2f6f73" vel={0.9} fim={<Chip x={540} y={520} t={t} txt="PRIMEIRO DE SÉRIE" cor="#ffd23f" />} />],
  // 18 Volvo PV544
  [48.5, ({ t }) => (<>
    <EstradaViagem t={t} vel={0.8} />
    <Carro x={540} y={1650} s={1.05} cor="#2f6f73" rot={t * 10} />
    <Chip x={540} y={640} t={t} txt="VOLVO PV544" cor="#ffd23f" />
    <LuzVinheta lx={540} ly={600} forca={0.3} />
  </>)],
  [50.3, ({ t }) => (<>
    <Dentro t={t} />
    <Pessoa tipo="motorista" x={540} y={1480} h={1000} t={t} expr="feliz" bracoD={[40, 30]} bracoE={[40, 30]} />
    <CintoPeito x={540} y={1480} h={1000} />
    <LuzVinheta lx={800} ly={300} />
  </>)],
  // 19 a decisão mais estranha
  [52.2, ({ t }) => (<>
    <BgOf t={t} />
    <Patente x={720} y={820} t={t} rot={6} s={1.1} />
    <Pessoa tipo="bohlin" x={330} y={1960} h={780} t={t} expr="surpreso" bracoE={[120, 30]} olhar={0.6} />
    <Interrogacao x={200} y={600} t={t} s={1.1} />
    <LuzVinheta lx={250} ly={420} />
  </>)],
  // 20 "Vai vender a ideia só para você?"
  [54.4, ({ t, T }) => (<>
    <BgOf t={t} />
    <Pessoa tipo="comissaria" x={540} y={1500} h={1000} t={t} expr="pensando" fala={falaDe("francisca", T)} bracoD={[100, 80]} bracoE={[30, 20]} />
    <LuzVinheta lx={250} ly={420} />
  </>)],
  // 21 "Não. O cinto só salva se estiver em todos os carros"
  [56.5, ({ t, T }) => (<>
    <BgOf t={t} />
    <Pessoa tipo="bohlin" x={540} y={1520} h={1040} t={t} expr="determinado" fala={falaDe("brian", T)} bracoD={[110, 60]} bracoE={[30, 20]} />
    <LuzVinheta lx={250} ly={420} forca={0.35} />
  </>)],
  [58.4, ({ t }) => (<>
    <Ceu id="s21" cima="#4a8fd0" baixo="#a9d3f2" />
    {[0, 1, 2, 3].map((i) => <Carro key={i} x={270 + (i % 2) * 540} y={720 + Math.floor(i / 2) * 520} s={0.52} cor={["#c8453b", "#3f7fbf", "#2f6f73", "#d9a441"][i]} rot={t * 8} />)}
    {[0, 1, 2, 3].map((i) => <g key={i} transform={`translate(${270 + (i % 2) * 540 - 20} ${540 + Math.floor(i / 2) * 520 - 200 + 0}) scale(${mola(t - 0.2 - i * 0.2)})`}><path d="M-40 -10 L-4 26 L52 -34" stroke="#2f9e5a" strokeWidth={22} fill="none" strokeLinecap="round" strokeLinejoin="round" /></g>)}
    <Chip x={540} y={1450} t={t} txt="TODOS OS CARROS" cor="#ffd23f" />
    <LuzVinheta forca={0.2} vinheta={0.4} />
  </>)],
  // 22 a patente de graça
  [60.5, ({ t }) => (<>
    <BgOf t={t} />
    <Patente x={540} y={820} t={t} s={1.35} carimbo="GRÁTIS" />
    <LuzVinheta lx={540} ly={500} forca={0.3} />
  </>)],
  [62.2, ({ t }) => (<>
    <Ceu id="s22" cima="#3f8fd9" baixo="#bfe0f5" />
    <Viagem t={t} vx={600} camadas={[{ prof: 1, no: [0, 1, 2, 3].map((i) => <Carro key={i} x={i * 540 + 200} y={1260} s={0.55} cor={["#c8453b", "#3f7fbf", "#d9a441", "#7a5cc8"][i]} rot={0} />) }]} />
    <Patente x={540} y={560} t={t} s={0.75} carimbo="GRÁTIS" />
    <rect x={-100} y={1280} width={1280} height={740} fill="#4a4f5a" />
    <LuzVinheta forca={0.2} vinheta={0.4} />
  </>)],
  // 23 mais de um milhão de vidas
  [64.0, ({ t }) => (<>
    <Ceu id="s23" cima="#ffb36b" baixo="#ffe3b0" />
    {Array.from({ length: 18 }, (_, i) => <Pessoa key={i} tipo={(["passageiro", "passageira", "senhora", "crianca", "reporter", "motorista"] as const)[i % 6]} x={140 + (i % 6) * 160 + (Math.floor(i / 6) % 2) * 60} y={1000 + Math.floor(i / 6) * 150} h={230} t={t} fase={i} expr="feliz" bracoE={[150, 10]} pula={pulo(t, 6, i) * 0.4} />)}
    {Array.from({ length: 8 }, (_, i) => <Coracao key={i} x={130 + i * 120} y={1300 - ((t * 160 + i * 140) % 900)} s={1.3} />)}
    <Contador x={540} y={560} t={t} alvo={1000000} rotulo="ESTIMATIVA DA VOLVO" />
    <LuzVinheta lx={540} ly={800} cor="#fff3c4" forca={0.4} vinheta={0.35} />
  </>)],
  // 24 repare na próxima viagem
  [67.4, ({ t }) => (<>
    <Dentro t={t} />
    <Pessoa tipo="passageira" x={540} y={1480} h={1000} t={t} expr="normal" olhar={0.3} bracoD={[30, 30]} bracoE={[30, 30]} />
    <CintoPeito x={540} y={1480} h={1000} brilho={0.5 + 0.5 * Math.sin(t * 4)} />
    <LuzVinheta lx={800} ly={300} />
  </>)],
  [69.5, ({ t }) => (<>
    <EstradaViagem t={t} vel={1} />
    <Carro x={540} y={1700} s={1.1} cor="#c8453b" rot={t * 12} />
    <Chip x={540} y={640} t={t} txt="OMBRO → QUADRIL" cor="#ffd23f" />
    <LuzVinheta lx={540} ly={600} forca={0.3} />
  </>)],
  // 25 "Cinto colocado, vamos!"
  [71.6, ({ t, T }) => (<>
    <Dentro t={t} />
    <Pessoa tipo="passageira" x={300} y={1500} h={880} t={t} expr="feliz" fala={falaDe("francisca", T)} bracoE={[160, 10]} pula={pulo(t, 6) * 0.3} />
    <CintoPeito x={300} y={1500} h={880} />
    <Pessoa tipo="crianca" x={800} y={1520} h={620} t={t} fase={2} expr="rindo" bracoE={[140, 20]} bracoD={[140, 20]} />
    <LuzVinheta lx={800} ly={300} />
  </>)],
  // 26 "Comenta CINTO..." e volta ao começo
  [73.5, ({ t }) => (<>
    <Dentro t={t} />
    <Pessoa tipo="crianca" x={260} y={1500} h={800} t={t} expr="bravo" olhar={1} bracoD={[110, 20]} pula={pulo(t, 8) * 0.3} />
    <Pessoa tipo="motorista" x={790} y={1480} h={900} t={t} fase={1} expr="surpreso" flip olhar={-1} bracoE={[40, 40]} />
    <Clique x={640} y={1000} t={t - 0.8} />
    <LuzVinheta lx={800} ly={300} />
  </>)],
  [75.5, ({ t }) => (<>
    <Dentro t={t} />
    <Pessoa tipo="motorista" x={540} y={1480} h={1000} t={t} expr="feliz" olhar={0} bracoD={[40, 30]} bracoE={[40, 30]} />
    <CintoPeito x={540} y={1480} h={1000} brilho={0.6 + 0.4 * Math.sin(t * 5)} />
    <LuzVinheta lx={800} ly={300} />
  </>)],
];
export const CORTES = CENAS.map(([s]) => s);
const BLOCO = new Set([1, 9, 12, 18, 25, 29, 35]); // troca de bloco: "chicote" curto (índices em CENAS)
const cenaEm = (t: number) => { let k = 0; while (k + 1 < CENAS.length && CENAS[k + 1][0] <= t) k++; return k; };

/** mãos na barriga da motorista */
const LuvaBarriga: React.FC = () => (
  <g>
    <circle cx={470} cy={1580} r={60} fill="#c98a5e" stroke={TINTA} strokeWidth={8} />
    <circle cx={610} cy={1580} r={60} fill="#c98a5e" stroke={TINTA} strokeWidth={8} />
  </g>
);

const Video: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const k = cenaEm(t);
  const [ini, Cena] = CENAS[k];
  const tl = t - ini;
  const fim = CENAS[k + 1]?.[0] ?? DURACAO;
  const zoom = 1 + 0.05 * liso(tl, 0, fim - ini);
  const chicote = BLOCO.has(k) ? (1 - liso(tl, 0, 0.22)) * 1080 : 0;
  const linha = [...LINHAS].reverse().find((l) => t >= l.start - 0.15);
  const fala = linha && linha.voz !== "antonio";
  const w = PALAVRAS.find((p, i) => t >= p.start && t < (PALAVRAS[i + 1]?.start ?? p.end + 0.6));
  const palavra = w ? w.text.replace(/[?,.!:]/g, "").toUpperCase() : "";
  const pop = w ? mola(t - w.start, 14, 9) : 0;
  const gancho = t < 2.4;
  return (
    <AbsoluteFill style={{ backgroundColor: "#1e1b2e" }}>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute" }}>
        <defs>
          <linearGradient id="fus" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#eef1f5" /><stop offset="0.55" stopColor="#c9d0d9" /><stop offset="1" stopColor="#8e99a6" />
          </linearGradient>
        </defs>
        <g transform={`translate(${chicote} 0) translate(540 960) scale(${zoom}) translate(-540 -960)`}>
          <Cena t={tl} T={t} />
        </g>
      </svg>
      {gancho ? (
        <div style={{ position: "absolute", top: 190, left: 40, right: 40, textAlign: "center", fontFamily: BALOO, fontWeight: 800, lineHeight: 1.0, WebkitTextStroke: "14px #1e1b2e", paintOrder: "stroke fill" }}>
          <div style={{ fontSize: 112, color: "#fff" }}>POR QUE O CINTO</div>
          <div style={{ fontSize: 132, color: "#ffd23f", transform: `scale(${1 + 0.05 * Math.sin(t * 6)})` }}>TEM 3 PONTOS?</div>
        </div>
      ) : linha ? (
        <div style={{ position: "absolute", top: 180, left: 60, right: 60, display: "flex", justifyContent: "center" }}>
          <div style={{ background: fala ? "#fffdf6" : "rgba(30,27,46,.84)", color: fala ? "#1e1b2e" : "#fff", border: fala ? "6px solid #1e1b2e" : "none", fontFamily: BALOO, fontWeight: 600, fontSize: fala ? 52 : 46, lineHeight: 1.18, padding: "16px 28px", borderRadius: 28, textAlign: "center" }}>
            {fala ? <span style={{ color: "#c8453b", fontWeight: 800 }}>{nomeDe(linha)}: </span> : null}{linha.texto}
          </div>
        </div>
      ) : null}
      {!gancho && palavra ? (
        <div style={{ position: "absolute", top: 1170, left: 0, right: 0, textAlign: "center", fontFamily: BALOO, fontWeight: 800, fontSize: 124, lineHeight: 1,
          color: DESTAQUE.has(palavra) ? "#ffd23f" : "#fff", WebkitTextStroke: "16px #1e1b2e", paintOrder: "stroke fill", transform: `scale(${0.6 + 0.4 * pop})` }}>{palavra}</div>
      ) : null}
      <Audio src={staticFile("narracao.wav")} />
      <Audio src={staticFile("sons.wav")} volume={0.55} />
      <Audio src={staticFile("trilha.mp3")} volume={(f) => volumeTrilha(f / FPS, PALAVRAS)} />
    </AbsoluteFill>
  );
};

export const RemotionRoot: React.FC = () => (
  <Composition id="Video" component={Video} durationInFrames={Math.round(DURACAO * FPS)} fps={FPS} width={1080} height={1920} />
);
