import React from "react";
import { AbsoluteFill, Composition, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import transcript from "../public/transcript.json";
import linhas from "../public/linhas.json";
import { volumeTrilha } from "../../../../akylla/base/ritmo";
import { Pessoa } from "./gente";
import { Aviao, Ceu, Chip, Clipe, JanelaPerto, LinhasForca, Lupa, Manometro, Nuvem, TINTA, liso, mola } from "./arte";
import { Balao, Bandeirinhas, Cabine, Desfoque, Hangar, Jornal, LupaMao, LuzVinheta, MaoGrande, Mar, Remontagem, Vareta, Velocidade, Viagem, EstradaViagem } from "./cenario";
import { BALOO } from "./fonte";

// "Por que a janela do avião é redonda?" v2 (13/12/2026). O usuário achou a v1 fraca: pouca gente, muito diagrama, visual chapado.
// Aqui: protagonista (o engenheiro Arnold Hall, que comandou a investigação), falas dos personagens com boca sincronizada,
// fundo desfocado + luz + vinheta (profundidade de ilustração), close de rosto em metade das cenas e a explicação feita por gente.
// Fatos: fontes.md (FAA, Science Museum, Smithsonian, Wikipedia/National Academies sobre o Hall).

type Palavra = { text: string; start: number; end: number };
type Linha = { voz: string; texto: string; start: number; end: number; p0: number; p1: number };
const PALAVRAS = transcript as Palavra[];
const LINHAS = linhas as Linha[];
const FPS = 30;
export const DURACAO = Math.ceil((PALAVRAS[PALAVRAS.length - 1].end + 0.6) * FPS) / FPS;
const NOME: Record<string, string> = { francisca: "PASSAGEIRA", brian: "ARNOLD HALL" };
const DESTAQUE = new Set(["REDONDA", "COMET", "JANELA", "QUADRADAS", "PARTIRAM", "HALL", "MAR", "TANQUE", "RASGOU", "CANTO", "BALÃO", "ESPALHA", "PONTO", "QUEBRAR", "REDONDO", "PORTA", "MINHA", "EM 1952", "EM 1954"]);

/** boca de quem fala: abre e fecha nas palavras da fala dessa voz */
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

const CENAS: [number, C][] = [
  // 0 gancho: a passageira de hoje olhando a janela oval
  [0, ({ t }) => (<>
    <Desfoque r={9}><Cabine janela="oval" t={t} /></Desfoque>
    <JanelaPerto forma="oval" x={760} y={740} w={380} h={560} t={t} id="j0" />
    <Pessoa tipo="passageira" x={300} y={1450} h={880} t={t} expr="pensando" olhar={1} bracoD={[150, 75]} />
    <LuzVinheta lx={760} ly={700} />
  </>)],
  // 1 1952: o Comet no céu dourado
  [2.5, ({ t }) => (<>
    <Ceu id="c1" cima="#2f6fb6" baixo="#f2c08a" />
    <circle cx={880} cy={430} r={120} fill="#ffe7a8" opacity={0.9} />
    <Viagem t={t} vx={420} camadas={[{ prof: 0.25, no: [0, 1, 2].map((i) => <Nuvem key={i} x={200 + i * 700} y={700 + (i % 2) * 450} s={1.4} op={0.7} />) }]} />
    <Aviao x={540} y={980 + Math.sin(t * 2) * 10} s={0.95} janela="quadrada" cor={FUS} inclina={Math.sin(t * 1.3) * 2} />
    <Viagem t={t} vx={420} camadas={[{ prof: 1.6, no: [0, 1, 2].map((i) => <Nuvem key={i} x={300 + i * 720} y={1500 + i * 140} s={2.2} op={0.95} />) }]} />
    <Chip x={540} y={560} t={t} txt="1952" />
    <LuzVinheta lx={880} ly={430} cor="#ffe7a8" forca={0.4} vinheta={0.4} />
  </>)],
  // 2 festa na pista
  [4.6, ({ t }) => (<>
    <Desfoque r={6}>
      <Ceu id="c2" cima="#3f8fd9" baixo="#a9d3f2" />
      <rect x={-100} y={1150} width={1280} height={900} fill="#7f8a96" />
      <Aviao x={560} y={950} s={0.95} janela="quadrada" cor={FUS} />
    </Desfoque>
    <Bandeirinhas y={380} t={t} />
    <Pessoa tipo="reporter" x={150} y={1950} h={600} t={t} expr="feliz" bracoD={[150, 10]} pula={pulo(t, 8) * 0.5} />
    <Pessoa tipo="senhora" x={390} y={1990} h={620} t={t} fase={1} expr="rindo" bracoE={[160, 0]} pula={pulo(t, 8, 1) * 0.4} />
    <Pessoa tipo="passageiro" x={650} y={1970} h={640} t={t} fase={2} expr="rindo" bracoE={[160, 0]} bracoD={[160, 0]} pula={pulo(t, 8, 2) * 0.6} />
    <Pessoa tipo="passageira" x={910} y={1950} h={600} t={t} fase={3} expr="feliz" bracoE={[150, 10]} pula={pulo(t, 8, 4) * 0.5} />
    <LuzVinheta lx={540} ly={300} forca={0.3} vinheta={0.4} />
  </>)],
  // 3 "Olha o tamanho dessa janela!" (dentro do Comet)
  [7.15, ({ t, T }) => (<>
    <Desfoque r={9}><Cabine janela="quadrada" t={t} anos50 /></Desfoque>
    <JanelaPerto forma="quadrada" x={730} y={700} w={440} h={500} t={t} id="j3" ceu="#6fb2e6" />
    <Pessoa tipo="passageira" x={300} y={1450} h={880} t={t} expr={t < 0.4 ? "surpreso" : "feliz"} olhar={1} fala={falaDe("francisca", T)} bracoD={[135, -25]} />
    <LuzVinheta lx={730} ly={700} />
  </>)],
  // 4 janelas grandes e quadradas (vista de fora)
  [8.94, ({ t }) => (<>
    <rect x={-100} y={-100} width={1280} height={2120} fill={FUS} />
    {Array.from({ length: 16 }, (_, i) => <circle key={i} cx={60 + (i % 8) * 137} cy={i < 8 ? 300 : 1460} r={10} fill="#8e99a6" />)}
    <rect x={-100} y={1330} width={1280} height={40} fill="#2f7f9a" />
    <defs><clipPath id="jq4"><rect x={250} y={470} width={580} height={640} rx={30} /></clipPath></defs>
    <g clipPath="url(#jq4)">
      <rect x={250} y={470} width={580} height={640} fill="#e2cfa6" />
      <Pessoa tipo="passageiro" x={540} y={1500} h={900} t={t} expr="feliz" bracoD={[150, 40 + Math.sin(t * 10) * 25]} />
    </g>
    <rect x={250} y={470} width={580} height={640} rx={30} fill="none" stroke={TINTA} strokeWidth={14} />
    <rect x={222} y={442} width={636} height={696} rx={44} fill="none" stroke="#9aa3ad" strokeWidth={20} />
    <LuzVinheta lx={300} ly={300} forca={0.3} />
  </>)],
  // 5 1954: o céu fecha
  [11.1, ({ t }) => (<>
    <Ceu id="c5" cima="#1f2147" baixo="#d9805a" />
    {[0, 1, 2].map((i) => <Nuvem key={i} x={1250 - ((t * 160 + i * 520) % 1600)} y={520 + i * 420} s={1.4} cor="#4b3d63" op={0.85} />)}
    <Aviao x={520 + t * 30} y={1000} s={0.95} janela="quadrada" cor={FUS} />
    <Chip x={540} y={560} t={t} txt="1954" cor="#ff6b5a" />
    <LuzVinheta lx={540} ly={1500} cor="#ff9a6a" forca={0.25} vinheta={0.6} />
  </>)],
  // 6 o avião se parte, visto de longe (sem mostrar vítimas)
  [13.2, ({ t }) => (<>
    <Ceu id="c6" cima="#121330" baixo="#4b3a5a" />
    <Desfoque r={8}>{[0, 1].map((i) => <Nuvem key={i} x={300 + i * 520} y={1450 + i * 120} s={1.8} cor="#3a3050" op={0.9} />)}</Desfoque>
    <Aviao x={540} y={880 + liso(t, 0.3, 2) * 90} s={0.95} janela="quadrada" cor={FUS} quebra={liso(t, 0.3, 1.8)} />
    <LuzVinheta vinheta={0.75} forca={0} />
  </>)],
  // 7 a manchete
  [15.72, ({ t }) => (<>
    <Ceu id="c7" cima="#6b4a30" baixo="#3e2a1a" />
    <Jornal t={t} titulo={["COMET", "PROIBIDO", "DE VOAR"]} />
    <LuzVinheta lx={540} ly={700} forca={0.3} vinheta={0.6} />
  </>)],
  // 8 os Comets no chão e o engenheiro Arnold Hall
  [17.6, ({ t }) => (<>
    <Desfoque r={7}><Hangar t={t} /><Aviao x={540} y={1120} s={0.75} janela="quadrada" cor={FUS} /></Desfoque>
    <Pessoa tipo="hall" x={540 + (1 - liso(t, 0, 1)) * 300} y={1960} h={720} t={t} expr="determinado" olhar={-0.3} bracoE={[20, 10]} bracoD={[20, 10]} />
    <NomeTag t={t} txt="ARNOLD HALL" y={560} />
    <LuzVinheta lx={540} ly={500} forca={0.25} />
  </>)],
  // 9 "Vamos descobrir o que aconteceu" (close do Hall)
  [20.33, ({ t, T }) => (<>
    <Desfoque r={10}><Hangar t={t} /><Aviao x={540} y={1050} s={0.8} janela="quadrada" cor={FUS} /></Desfoque>
    <Pessoa tipo="hall" x={540} y={1470} h={1040} t={t} expr="determinado" fala={falaDe("brian", T)} bracoD={[95, 60]} />
    <LuzVinheta lx={300} ly={400} forca={0.3} />
  </>)],
  // 10 os pedaços buscados no fundo do mar
  [22.68, ({ t }) => {
    const sobe = liso(t, 0, 1.5);
    return (<>
      <Mar t={t} horizonte={1000} />
      <line x1={860} y1={300} x2={860} y2={1500} stroke={TINTA} strokeWidth={22} />
      <line x1={860} y1={320} x2={520} y2={260} stroke={TINTA} strokeWidth={18} />
      <line x1={540} y1={262} x2={540} y2={1050 - sobe * 380} stroke={TINTA} strokeWidth={6} />
      <g transform={`translate(540 ${1170 - sobe * 380}) rotate(${Math.sin(t * 3) * 6})`}>
        <path d="M-240 -120 L230 -150 L260 140 L-20 170 L-250 120 Z" fill="#9aa3ad" stroke={TINTA} strokeWidth={12} strokeLinejoin="round" />
        <rect x={-90} y={-80} width={170} height={170} rx={8} fill="#3e5a72" stroke={TINTA} strokeWidth={10} />
        {[0, 1, 2].map((i) => <ellipse key={i} cx={-180 + i * 160} cy={180 + ((t * 300 + i * 60) % 140)} rx={8} ry={14} fill="#9cc9ef" />)}
      </g>
      <path d="M420 1640 L1080 1640 L1010 1820 L500 1820 Z" fill="#c8453b" stroke={TINTA} strokeWidth={10} />
      <Pessoa tipo="hall" x={770} y={1660} h={420} t={t} expr="determinado" olhar={-1} bracoD={[150, 30]} />
      <LuzVinheta lx={760} ly={940} cor="#ffd9a0" forca={0.35} />
    </>);
  }],
  // 11 o avião montado de novo, peça por peça
  [24.3, ({ t }) => (<>
    <Desfoque r={6}><Hangar t={t} /></Desfoque>
    <Remontagem t={t} />
    <Pessoa tipo="hall" x={880} y={1950} h={640} t={t} expr="determinado" olhar={-1} flip bracoE={[120, 20]} />
    <LuzVinheta lx={540} ly={500} forca={0.3} />
  </>)],
  // 12 outro Comet descendo no tanque de água
  [26.3, ({ t }) => {
    const desce = liso(t, 0.1, 1.4);
    const yA = 640 + desce * 560;
    return (<>
      <Desfoque r={5}><Hangar t={t} /></Desfoque>
      <line x1={300} y1={210} x2={360} y2={yA - 60} stroke={TINTA} strokeWidth={8} />
      <line x1={780} y1={210} x2={720} y2={yA - 60} stroke={TINTA} strokeWidth={8} />
      <Aviao x={540} y={yA} s={0.75} janela="quadrada" cor={FUS} />
      <rect x={70} y={1180} width={940} height={620} fill="#2f7fbf" opacity={0.85} stroke={TINTA} strokeWidth={12} />
      <path d={`M70 1180 Q300 ${1165 + Math.sin(t * 6) * 10} 540 1180 T1010 1180`} stroke="#bfe3fb" strokeWidth={10} fill="none" />
      {desce > 0.9 ? [0, 1, 2, 3, 4, 5].map((i) => <circle key={i} cx={260 + i * 110} cy={1170 - mola(t - 1.3) * (60 + (i % 3) * 40)} r={22} fill="#bfe3fb" opacity={1 - liso(t, 1.5, 1.9)} />) : null}
      <LuzVinheta lx={540} ly={500} forca={0.25} />
    </>);
  }],
  // 13 enche e esvazia, milhares de vezes
  [28.4, ({ t }) => (<>
    <Desfoque r={8}><Hangar t={t} /><rect x={60} y={1100} width={960} height={700} fill="#2f7fbf" opacity={0.8} /></Desfoque>
    <Manometro x={500} y={760} t={t} />
    <Pessoa tipo="hall" x={850} y={1960} h={660} t={t} expr="preocupado" olhar={-1} suor flip bracoE={[70, 60]} />
    <LuzVinheta lx={500} ly={760} forca={0.3} />
  </>)],
  // 14 o metal rasga
  [31.21, ({ t }) => {
    const r = liso(t, 0.15, 0.9);
    return (<>
      <rect x={-100} y={-100} width={1280} height={2120} fill="#2a6fa8" />
      <rect x={60} y={260} width={960} height={1060} rx={20} fill={FUS} stroke={TINTA} strokeWidth={14} />
      {Array.from({ length: 24 }, (_, i) => <circle key={i} cx={120 + (i % 8) * 120} cy={340 + Math.floor(i / 8) * 440} r={9} fill="#8e99a6" />)}
      <path d={`M540 300 L${520 - 40 * r} 500 L${570 + 50 * r} 680 L${510 - 60 * r} 860 L${580 + 60 * r} 1050 L540 1280`} stroke={TINTA} strokeWidth={12 + 40 * r} fill="none" />
      {r > 0.3 ? Array.from({ length: 8 }, (_, i) => <circle key={i} cx={540 + Math.sin(i * 1.9) * 140 * r} cy={800 - (t - 0.3) * (300 + i * 60)} r={14 + i * 3} fill="#cfe9ff" opacity={0.8} />) : null}
      <Pessoa tipo="hall" x={220} y={1960} h={660} t={t} expr="assustado" suor bracoE={[150, 30]} bracoD={[150, 30]} treme={1} />
      <Pessoa tipo="engenheiro" x={860} y={1960} h={640} t={t} fase={2} expr="assustado" flip bracoE={[150, 30]} treme={1} />
      <LuzVinheta forca={0} vinheta={0.6} />
    </>);
  }],
  // 15 "Olhem aqui: começou no canto da janela"
  [32.99, ({ t, T }) => (<>
    <Desfoque r={9}><Hangar t={t} /><path d="M100 900 L980 860 L1000 1300 L80 1320 Z" fill="#9aa3ad" stroke={TINTA} strokeWidth={10} /></Desfoque>
    <Pessoa tipo="hall" x={560} y={1470} h={1040} t={t} expr="determinado" fala={falaDe("brian", T)} olhar={0.6} bracoD={[120, -10]} segura={<LupaMao />} />
    <LuzVinheta lx={800} ly={500} forca={0.35} />
  </>)],
  // 16 a lupa no canto da janela
  [34.4, ({ t }) => (<>
    <Ceu id="c16" cima="#2b2d45" baixo="#45486a" />
    <Lupa x={520} y={840} t={t} />
    <LuzVinheta lx={520} ly={840} forca={0.25} vinheta={0.6} />
  </>)],
  // 17 a cabine incha como um balão (o Hall enche um balão de verdade)
  [36.12, ({ t }) => {
    const p = 1 + 0.12 * liso(t, 0.2, 1.8) + 0.02 * Math.sin(t * 5);
    return (<>
      <Ceu id="c17" cima="#1f5fa8" baixo="#8cc8f2" />
      <Desfoque r={8}>{[0, 1].map((i) => <Nuvem key={i} x={1250 - ((t * 120 + i * 700) % 1500)} y={400 + i * 900} s={1.4} op={0.8} />)}</Desfoque>
      <g transform={`translate(470 780) scale(${p * 0.85})`}>
        <circle r={300} fill={FUS} stroke={TINTA} strokeWidth={16} />
        <circle r={262} fill="#f1e3c8" />
        <rect x={-262} y={80} width={524} height={28} fill="#9a8b74" />
        <g transform="scale(0.32)">
          <Pessoa tipo="passageiro" x={-260} y={260} h={560} t={t} expr="surpreso" />
          <Pessoa tipo="passageira" x={260} y={260} h={540} t={t} fase={1} expr="surpreso" />
        </g>
      </g>
      {[0, 60, 120, 180, 240, 300].map((a) => (
        <g key={a} transform={`translate(470 780) rotate(${a}) translate(${280 * p + 20} 0)`}>
          <path d="M0 -26 L60 0 L0 26 Z M-50 -10 L0 -10 L0 10 L-50 10 Z" fill="#ffd23f" stroke={TINTA} strokeWidth={5} />
        </g>
      ))}
      <Pessoa tipo="hall" x={860} y={1960} h={640} t={t} expr="surpreso" flip olhar={-0.5} bracoD={[165, 5]} segura={<Balao s={0.6 + liso(t, 0.1, 2) * 0.9} />} />
      <LuzVinheta lx={470} ly={780} forca={0.25} />
    </>);
  }],
  // 18 na curva a força escorrega e se espalha
  [38.81, ({ t }) => (<>
    <Ceu id="c18" cima="#5f9f7a" baixo="#3f7a58" />
    <g transform="translate(540 760) scale(0.86) translate(-540 -760)"><LinhasForca forma="oval" x={540} y={760} t={t} /></g>
    <Pessoa tipo="hall" x={170} y={1960} h={560} t={t} expr="feliz" olhar={1} bracoD={[120, 0]} segura={<Vareta />} />
    <LuzVinheta forca={0.2} vinheta={0.45} />
  </>)],
  // 19 no canto ela fica presa num ponto só
  [41.74, ({ t }) => (<>
    <Ceu id="c19" cima="#b86a5c" baixo="#8a4a40" />
    <g transform="translate(540 760) scale(0.86) translate(-540 -760)"><LinhasForca forma="quadrada" x={540} y={760} t={t} /></g>
    <Pessoa tipo="hall" x={900} y={1960} h={560} t={t} expr="preocupado" suor flip olhar={-1} bracoE={[60, 80]} />
    <LuzVinheta forca={0.2} vinheta={0.5} />
  </>)],
  // 20 o metal cansa como um clipe dobrado
  [44.4, ({ t }) => {
    const dobra = Math.sin(t * 6) * 38;
    const a = (dobra * Math.PI) / 180;
    const px = 540 + 1.6 * (60 * Math.cos(a) - 320 * Math.sin(a)), py = 840 + 1.6 * (60 * Math.sin(a) + 320 * Math.cos(a));
    return (<>
      <Ceu id="c20" cima="#c9a96e" baixo="#8a6a3a" />
      <MaoGrande x={420} y={460} ang={-100} />
      <g transform="translate(540 840) scale(1.6) translate(-540 -840)"><Clipe x={540} y={840} dobra={dobra} quebrado={0} /></g>
      <MaoGrande x={px} y={py} ang={dobra + 90} flip />
      <LuzVinheta lx={540} ly={700} forca={0.3} vinheta={0.5} />
    </>);
  }],
  // 21 ... até quebrar
  [46.2, ({ t }) => (<>
    <Ceu id="c21" cima="#c9a96e" baixo="#8a6a3a" />
    <g transform="translate(540 760) scale(1.5) translate(-540 -760)"><Clipe x={540} y={820} dobra={38} quebrado={liso(t, 0.05, 0.4)} /></g>
    <Pessoa tipo="hall" x={830} y={1960} h={640} t={t} expr="surpreso" flip bracoE={[150, 30]} />
    <LuzVinheta forca={0.2} vinheta={0.5} />
  </>)],
  // 22 hoje: cantos redondos
  [47.59, ({ t }) => (<>
    <Ceu id="c22" cima="#2a86d8" baixo="#90c8ef" />
    <circle cx={860} cy={420} r={120} fill="#ffe27a" opacity={0.9} />
    <Viagem t={t} vx={500} camadas={[{ prof: 0.3, no: [0, 1, 2].map((i) => <Nuvem key={i} x={150 + i * 720} y={700 + i * 300} s={1.2} />) }]} />
    <Aviao x={540} y={1050} s={0.95} janela="oval" cor={FUS} faixa="#8b3dff" inclina={Math.sin(t * 1.3) * 2} />
    <Viagem t={t} vx={500} camadas={[{ prof: 1.5, no: [0, 1].map((i) => <Nuvem key={i} x={400 + i * 1000} y={1550} s={2.4} />) }]} />
    <Velocidade t={t} />
    <Chip x={540} y={560} t={t} txt="HOJE" cor="#7be3a3" />
    <LuzVinheta lx={860} ly={420} cor="#ffe7a8" forca={0.35} vinheta={0.35} />
  </>)],
  // 23 até a porta
  [50.5, ({ t }) => (<>
    <rect x={-100} y={-100} width={1280} height={2120} fill={FUS} />
    <rect x={300} y={360} width={480} height={980} rx={110} fill="#2a2f3a" stroke={TINTA} strokeWidth={14} />
    <rect x={300} y={360} width={480} height={980} rx={110} fill="none" stroke="#ffd23f" strokeWidth={10} strokeDasharray="60 30" strokeDashoffset={-t * 120} />
    <rect x={330} y={390} width={420} height={920} rx={90} fill="#e2cfa6" />
    <Pessoa tipo="comissaria" x={540} y={1300} h={760} t={t} expr="feliz" bracoD={[150, 30 + Math.sin(t * 9) * 25]} />
    <rect x={780} y={700} width={60} height={240} rx={30} fill="#9aa3ad" stroke={TINTA} strokeWidth={8} />
    <LuzVinheta lx={540} ly={800} forca={0.3} />
  </>)],
  // 24 "Então a janela é minha!"
  [52.4, ({ t, T }) => (<>
    <Desfoque r={9}><Cabine janela="oval" t={t} /></Desfoque>
    <JanelaPerto forma="oval" x={760} y={740} w={380} h={560} t={t} id="j24" />
    <Pessoa tipo="passageiro" x={260} y={1500} h={800} t={t} expr="bravo" olhar={1} bracoE={[40, 60]} bracoD={[40, 60]} />
    <Pessoa tipo="passageira" x={760} y={1480} h={780} t={t} fase={1} expr="rindo" fala={falaDe("francisca", T)} olhar={-1} flip bracoE={[160, 0]} pula={pulo(t, 7) * 0.5} />
    <LuzVinheta lx={760} ly={700} />
  </>)],
  // 25 a briga pela janela e o loop para o começo
  [53.99, ({ t }) => (<>
    <Desfoque r={9}><Cabine janela="oval" t={t} /></Desfoque>
    <JanelaPerto forma="oval" x={760} y={740} w={380} h={560} t={t} id="j25" />
    <Pessoa tipo="passageiro" x={290 + Math.sin(t * 9) * 30} y={1440} h={760} t={t} expr="bravo" olhar={1} bracoD={[120, 30]} pula={pulo(t, 9) * 0.4} />
    <Pessoa tipo="passageira" x={790 - Math.sin(t * 9) * 30} y={1430} h={740} t={t} fase={1} expr="rindo" olhar={-1} bracoE={[130, 20]} flip pula={pulo(t, 9, 3) * 0.4} />
    <LuzVinheta lx={760} ly={700} />
  </>)],
];
export const CORTES = CENAS.map(([s]) => s);
const BLOCO = new Set([5, 8, 17, 22, 24]); // troca de bloco: "chicote" curto
const cenaEm = (t: number) => { let k = 0; while (k + 1 < CENAS.length && CENAS[k + 1][0] <= t) k++; return k; };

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
          <div style={{ fontSize: 112, color: "#fff" }}>POR QUE A JANELA</div>
          <div style={{ fontSize: 132, color: "#ffd23f", transform: `scale(${1 + 0.05 * Math.sin(t * 6)})` }}>É REDONDA?</div>
        </div>
      ) : linha ? (
        <div style={{ position: "absolute", top: 180, left: 60, right: 60, display: "flex", justifyContent: "center" }}>
          <div style={{ background: fala ? "#fffdf6" : "rgba(30,27,46,.84)", color: fala ? "#1e1b2e" : "#fff", border: fala ? "6px solid #1e1b2e" : "none", fontFamily: BALOO, fontWeight: 600, fontSize: fala ? 52 : 46, lineHeight: 1.18, padding: "16px 28px", borderRadius: 28, textAlign: "center" }}>
            {fala ? <span style={{ color: "#c8453b", fontWeight: 800 }}>{NOME[linha.voz]}: </span> : null}{linha.texto}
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

const KitViagem: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
        <EstradaViagem t={t} />
        <Pessoa tipo="hall" x={300} y={1700} h={620} t={t} expr="feliz" olhar={1} bracoD={[60, 40]} />
        <Pessoa tipo="passageira" x={790} y={1720} h={600} t={t} fase={1} expr="surpreso" olhar={-1} flip />
        <LuzVinheta lx={540} ly={600} forca={0.3} />
      </svg>
    </AbsoluteFill>
  );
};

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Video" component={Video} durationInFrames={Math.round(DURACAO * FPS)} fps={FPS} width={1080} height={1920} />
    <Composition id="KitViagem" component={KitViagem} durationInFrames={150} fps={FPS} width={1080} height={1920} />
  </>
);
