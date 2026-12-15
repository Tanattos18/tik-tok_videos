import React from "react";
import { AbsoluteFill, Composition, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import transcript from "../public/transcript.json";
import linhas from "../public/linhas.json";
import { volumeTrilha } from "../../../../akylla/base/ritmo";
import { Pessoa } from "./gente";
import { Ceu, Chip, Interrogacao, Lupa, Nuvem, TINTA, liso, mola } from "./arte";
import { Desfoque, EstradaViagem, LuzVinheta, Viagem } from "./cenario";
import { Carro, Clique, Contador, Fabrica, Interior, Oficina } from "./carro";
import { CLARO, PRETO, Calendario, Durabilidade, Estrada, Fornalha, Gizes, LataTinta, Misturador, Monte, Pneu, Receita, Saco, Seringueira, mistura } from "./pneu";
import { BALOO } from "./fonte";

// "Por que o pneu é preto?" (14/12/2026). Protagonista: Edwin Binney (Binney & Smith, negro de fumo). Fatos: fontes.md.
// Modelo: janela-aviao-redonda-v2 (bonecos de cabeça grande, falas com boca sincronizada, fundo desfocado, luz e vinheta, câmera que anda).

type Palavra = { text: string; start: number; end: number };
type Linha = { voz: string; texto: string; start: number; end: number; p0: number; p1: number };
const PALAVRAS = transcript as Palavra[];
const LINHAS = linhas as Linha[];
const FPS = 30;
export const DURACAO = Math.ceil((PALAVRAS[PALAVRAS.length - 1].end + 0.6) * FPS) / FPS;
const nomeDe = (l: Linha) => (l.voz === "brian" ? "EDWIN BINNEY" : l.start < 20 ? "MOTORISTA" : "PASSAGEIRA");
const DESTAQUE = new Set(["PNEU", "PRETO", "PRETOS", "FULIGEM", "PÓ", "BINNEY", "EDWIN", "CRAYOLA", "GOODRICH", "ZINCO", "CLAROS", "BRANCOS", "FORÇA", "DÉCIMO", "NEGRO", "FUMO", "TINTA", "DOZE", "DEZESSETE", "TONELADAS", "BORRACHA"]);

const falaDe = (voz: string, t: number) => {
  const l = LINHAS.find((x) => x.voz === voz && t >= x.start - 0.05 && t <= x.end + 0.05);
  if (!l) return 0;
  const w = PALAVRAS.slice(l.p0, l.p1).find((p) => t >= p.start && t <= p.end);
  return w ? 0.3 + 0.7 * Math.abs(Math.sin((t - w.start) * 16)) : 0.08;
};
const pulo = (t: number, f: number, fase = 0) => Math.max(0, Math.sin(t * f + fase));

type C = React.FC<{ t: number; T: number }>;
const NomeTag: React.FC<{ t: number; txt: string; y: number }> = ({ t, txt, y }) => (
  <g transform={`translate(540 ${y}) scale(${mola(t - 0.2)})`}>
    <rect x={-300} y={-64} width={600} height={128} rx={64} fill="#ffd23f" stroke={TINTA} strokeWidth={10} />
    <text x={0} y={28} textAnchor="middle" fontSize={80} fontWeight={800} fill={TINTA} fontFamily={BALOO}>{txt}</text>
  </g>
);

/** Carro andando de lado, câmera acompanhando: morros e nuvens longe, estrada no meio, postes e arbustos perto. */
const CarroViagem: React.FC<{ t: number; cor?: string; vel?: number; fim?: React.ReactNode; pneu?: string }> = ({ t, cor = "#c8453b", vel = 1, fim, pneu }) => (
  <>
    <Ceu id="cv" cima="#3f8fd9" baixo="#bfe0f5" />
    <Viagem t={t} vx={500 * vel} camadas={[
      { prof: 0.12, no: [0, 1, 2].map((i) => <path key={i} d={`M${i * 720 - 100} 1000 Q${i * 720 + 260} 640 ${i * 720 + 620} 1000 Z`} fill="#6fa56a" stroke={TINTA} strokeWidth={8} />) },
      { prof: 0.25, no: [0, 1, 2].map((i) => <Nuvem key={i} x={i * 720} y={420 + (i % 2) * 150} s={1.2} op={0.9} />) },
    ]} />
    <rect x={-100} y={1000} width={1280} height={420} fill="#7fb06a" />
    <rect x={-100} y={1180} width={1280} height={260} fill="#4a4f5a" />
    <Viagem t={t} vx={500 * vel} camadas={[{ prof: 0.9, no: [0, 1, 2, 3].map((i) => <rect key={i} x={i * 540} y={1209} width={190} height={16} fill="#f4f1e8" />) }]} />
    <Carro x={540} y={1400 + Math.sin(t * 9) * 3} s={0.95} cor={cor} rot={t * 14 * vel} inclina={Math.sin(t * 3) * 0.6} pneu={pneu} />
    <Viagem t={t} vx={500 * vel} camadas={[{ prof: 1.5, no: [0, 1].map((i) => <g key={i}><rect x={i * 1080 + 200} y={1380} width={26} height={460} fill="#3a3f48" /><circle cx={i * 1080 + 213} cy={1380} r={70} fill="#3f8a4f" stroke={TINTA} strokeWidth={8} /></g>) }]} />
    {fim}
    <LuzVinheta lx={860} ly={380} cor="#ffe7a8" forca={0.3} vinheta={0.4} />
  </>
);

const Dentro: React.FC<{ t: number; r?: number }> = ({ t, r = 9 }) => <Desfoque r={r}><Interior t={t} /></Desfoque>;
const BgOf: React.FC<{ t: number }> = ({ t }) => <Desfoque r={9}><Oficina t={t} /></Desfoque>;

const OF: C = ({ t }) => (<>
  <BgOf t={t} />
  <Pneu x={540} y={1060} r={370} rot={t * 0.4} />
  <Interrogacao x={900} y={1560} t={t} s={0.8} />
  <LuzVinheta lx={800} ly={300} />
</>);
const CENAS: [number, C][] = [
  // 0 gancho: o pneu preto olhando para você (a última cena repete este quadro: loop)
  [0, OF],
  // 1 os primeiros pneus eram claros
  [1.8, ({ t }) => <CarroViagem t={t} cor="#3f7fbf" pneu={CLARO} fim={<Chip x={540} y={520} t={t} txt="PNEUS CLAROS" cor="#ffd23f" />} />],
  [3.3, ({ t }) => (<>
    <Ceu id="s2" cima="#c9a26a" baixo="#e8cf9a" />
    <Pneu x={540} y={1060} r={380} cor={CLARO} rot={-t * 0.5} />
    <Chip x={540} y={470} t={t} txt="QUASE BRANCOS" cor="#7be3a3" />
    <LuzVinheta lx={300} ly={300} forca={0.35} />
  </>)],
  // 2 cor da borracha pura, com zinco
  [4.9, ({ t }) => (<>
    <Ceu id="s3" cima="#6fb8e8" baixo="#bfe3f5" />
    <Seringueira t={t} />
    <Chip x={540} y={470} t={t} txt="BORRACHA PURA" cor="#ffd23f" />
    <LuzVinheta lx={850} ly={300} cor="#ffe7a8" forca={0.4} vinheta={0.4} />
  </>)],
  [6.4, ({ t }) => (<>
    <BgOf t={t} />
    <Misturador x={540} y={1650} t={t} prog={0} s={0.95} />
    <Chip x={540} y={470} t={t} txt="ZINCO" cor="#cfd8e3" />
    <LuzVinheta lx={250} ly={420} />
  </>)],
  // 3 se gastavam rápido
  [8.0, ({ t }) => (<>
    <Ceu id="s5" cima="#c9a26a" baixo="#e8cf9a" />
    <Pneu x={540} y={1060} r={370} cor={CLARO} desgaste={liso(t, 0.1, 1.8)} rot={t * 3} />
    {Array.from({ length: 8 }, (_, i) => <circle key={i} cx={150 + i * 110} cy={1500 - ((t * 280 + i * 90) % 520)} r={14 + (i % 3) * 6} fill="#8a7a5a" opacity={0.7} />)}
    <LuzVinheta lx={300} ly={300} forca={0.3} vinheta={0.5} />
  </>)],
  [9.5, ({ t }) => (<>
    <Ceu id="s6" cima="#6fb8e8" baixo="#d6ecf7" />
    <Estrada y={1500} />
    <Pneu x={300} y={1680} r={200} cor={CLARO} desgaste={1} />
    <Pessoa tipo="motorista" x={720} y={1990} h={820} t={t} expr="surpreso" olhar={-1} bracoE={[150, 20]} bracoD={[30, 20]} />
    <Interrogacao x={380} y={1300} t={t} s={1} />
    <LuzVinheta lx={800} ly={300} forca={0.3} />
  </>)],
  // 4 "Outro pneu careca?"
  [10.9, ({ t, T }) => (<>
    <Dentro t={t} />
    <Pessoa tipo="passageira" x={540} y={1500} h={1000} t={t} expr="bravo" fala={falaDe("francisca", T)} bracoE={[60, 70]} bracoD={[100, 70]} />
    <LuzVinheta lx={800} ly={300} />
  </>)],
  // 5 menos de oito mil km
  [13.6, ({ t }) => (<>
    <Ceu id="s8" cima="#2f6f86" baixo="#4a8da0" />
    <Contador x={540} y={640} t={t} alvo={8000} rotulo="KM, NO MÁXIMO" />
    <Pneu x={540} y={1280} r={260} cor={CLARO} desgaste={liso(t, 0.4, 2.8)} rot={t * 2} />
    <LuzVinheta lx={540} ly={700} forca={0.25} vinheta={0.5} />
  </>)],
  [15.4, ({ t }) => (<>
    <EstradaViagem t={t} vel={0.9} />
    <Carro x={540} y={1650} s={1.05} cor="#3f7fbf" rot={t * 10} pneu={CLARO} />
    <Chip x={540} y={640} t={t} txt="MENOS DE 8 MIL KM" cor="#ff6b5a" />
    <LuzVinheta lx={540} ly={600} forca={0.3} />
  </>)],
  // 6 EUA, Edwin Binney vendia fuligem
  [17.7, ({ t }) => (<>
    <Ceu id="s10" cima="#6fa8d8" baixo="#f2d9b0" />
    <Fabrica t={t} placa="BINNEY" />
    <Pessoa tipo="binney" x={80 + liso(t, 0, 2.2) * 420} y={1990} h={560} t={t * 2.5} expr="feliz" olhar={1} bracoD={[30, 30]} />
    <Chip x={540} y={470} t={t} txt="ESTADOS UNIDOS" cor="#ffd23f" />
    <LuzVinheta lx={300} ly={200} cor="#ffe7a8" forca={0.3} vinheta={0.45} />
  </>)],
  [19.6, ({ t }) => (<>
    <BgOf t={t} />
    <Pessoa tipo="binney" x={540} y={1520} h={1020} t={t} expr="feliz" olhar={0} bracoD={[70, 40]} />
    <NomeTag t={t} txt="EDWIN BINNEY" y={540} />
    <LuzVinheta lx={250} ly={420} />
  </>)],
  [21.0, ({ t }) => (<>
    <BgOf t={t} />
    <Saco x={780} y={1960} s={1.5} rot={Math.sin(t * 3) * 2} />
    <Pessoa tipo="binney" x={330} y={1960} h={760} t={t * 2} expr="feliz" olhar={1} bracoD={[110, 20]} />
    <Chip x={540} y={470} t={t} txt="VENDIA FULIGEM" cor="#ffd23f" />
    <LuzVinheta lx={250} ly={420} />
  </>)],
  // 7 pó preto, gás queimado, negro de fumo
  [22.7, ({ t }) => (<>
    <BgOf t={t} />
    <Fornalha x={540} y={1650} t={t} s={1.1} />
    <Chip x={540} y={470} t={t} txt="GÁS QUEIMADO" cor="#ff9f43" />
    <LuzVinheta lx={540} ly={1300} cor="#ffb36b" forca={0.4} vinheta={0.5} />
  </>)],
  [24.8, ({ t }) => (<>
    <BgOf t={t} />
    <Monte x={540} y={1650} s={1.5 + 0.05 * Math.sin(t * 2)} />
    <Chip x={540} y={520} t={t} txt="NEGRO DE FUMO" cor="#ffd23f" />
    <LuzVinheta lx={540} ly={700} forca={0.3} vinheta={0.5} />
  </>)],
  // 8 tinta de impressão e giz de cera
  [27.0, ({ t }) => (<>
    <Ceu id="s15" cima="#6a8aa0" baixo="#9db8c8" />
    <LataTinta x={540} y={1800} t={t} s={1.6} />
    <Chip x={540} y={540} t={t} txt="TINTA DE IMPRESSÃO" cor="#ffd23f" />
    <LuzVinheta lx={800} ly={300} forca={0.35} />
  </>)],
  [29.0, ({ t }) => (<>
    <Ceu id="s16" cima="#e8a94a" baixo="#f5d28a" />
    <Gizes x={540} y={1840} t={t} />
    <Chip x={540} y={560} t={t} txt="GIZ CRAYOLA" cor="#fff" />
    <LuzVinheta lx={540} ly={700} forca={0.3} vinheta={0.4} />
  </>)],
  // 9 "Se a fuligem é tão fina, ela gruda bem?"
  [31.8, ({ t, T }) => (<>
    <BgOf t={t} />
    <Pessoa tipo="binney" x={540} y={1520} h={1040} t={t} expr="pensando" fala={falaDe("brian", T)} bracoD={[100, 70]} bracoE={[30, 20]} />
    <LuzVinheta lx={250} ly={420} forca={0.35} />
  </>)],
  [33.6, ({ t }) => (<>
    <BgOf t={t} />
    <Misturador x={540} y={1650} t={t} prog={liso(t, 0.3, 1.8) * 0.4} po={PRETO} s={0.95} />
    <Interrogacao x={880} y={640} t={t} s={1.2} />
    <LuzVinheta lx={250} ly={420} />
  </>)],
  // 10 alguém misturou o pó preto na borracha
  [35.6, ({ t }) => (<>
    <BgOf t={t} />
    <Misturador x={540} y={1650} t={t} prog={0.4 + liso(t, 0, 2.4) * 0.6} po={PRETO} s={0.95} />
    <Chip x={540} y={470} t={t} txt="PÓ NA BORRACHA" cor="#ffd23f" />
    <LuzVinheta lx={250} ly={420} />
  </>)],
  [37.2, ({ t }) => (<>
    <Ceu id="s20" cima="#3f4fa0" baixo="#2f3a78" />
    <Pneu x={540} y={1060} r={380} cor={mistura(CLARO, PRETO, liso(t, 0.2, 1.2))} rot={t * 1.2} />
    <Chip x={540} y={470} t={t} txt="FICOU PRETO" cor="#7be3a3" />
    <LuzVinheta lx={500} ly={500} forca={0.3} />
  </>)],
  // 11 desgaste caiu a um décimo
  [38.9, ({ t }) => (<>
    <Ceu id="s21" cima="#3f8f6a" baixo="#2f6f50" />
    <Durabilidade t={t} />
    <LuzVinheta lx={500} ly={500} forca={0.2} vinheta={0.5} />
  </>)],
  // 12 Goodrich encomendou toneladas
  [41.45, ({ t }) => (<>
    <Ceu id="s22" cima="#6fa8d8" baixo="#f2d9b0" />
    <Fabrica t={t} placa="GOODRICH" />
    {[0, 1, 2].map((i) => <Saco key={i} x={150 + i * 340 + liso(t, 0, 1.6) * 40} y={1990} s={1.2} />)}
    <Chip x={540} y={470} t={t} txt="GOODRICH" cor="#ffd23f" />
    <LuzVinheta lx={300} ly={200} cor="#ffe7a8" forca={0.3} vinheta={0.45} />
  </>)],
  [43.4, ({ t }) => (<>
    <BgOf t={t} />
    {[0, 1, 2, 3, 4, 5].map((i) => <Saco key={i} x={180 + (i % 3) * 360 + (i >= 3 ? 0 : 0)} y={1500 + Math.floor(i / 3) * 420} s={1.15} rot={(i % 2 ? 1 : -1) * 2} />)}
    <Chip x={540} y={470} t={t} txt="TONELADAS" cor="#ffd23f" />
    <LuzVinheta lx={540} ly={600} forca={0.3} vinheta={0.45} />
  </>)],
  // 13 historiadores discutem
  [45.7, ({ t }) => (<>
    <BgOf t={t} />
    <Pessoa tipo="reporter" x={190} y={1900} h={640} t={t} expr="bravo" fala={0.5 + 0.5 * Math.sin(t * 7) > 0.5 ? 0.6 : 0.1} bracoD={[140, 40]} />
    <Pessoa tipo="senhora" x={540} y={1900} h={640} t={t} fase={1} expr="preocupado" bracoE={[120, 30]} bracoD={[120, 30]} />
    <Pessoa tipo="engenheiro" x={890} y={1900} h={640} t={t} fase={2} expr="pensando" flip bracoE={[130, 50]} />
    <Interrogacao x={540} y={900} t={t} s={1.5} />
    <LuzVinheta lx={250} ly={420} />
  </>)],
  [47.8, ({ t }) => (<>
    <BgOf t={t} />
    <Pessoa tipo="engenheiro" x={540} y={1520} h={1020} t={t} expr="pensando" olhar={0.5} bracoD={[140, 100]} />
    <Interrogacao x={850} y={620} t={t} s={1.2} />
    <Chip x={300} y={470} t={t} txt="QUEM FOI?" cor="#ffd23f" />
    <LuzVinheta lx={250} ly={420} />
  </>)],
  // 14 entre 1912 e 1917 os pneus ficaram pretos
  [50.1, ({ t }) => (<>
    <Ceu id="s26" cima="#5a3a6a" baixo="#8a5a7a" />
    <Calendario x={540} y={900} t={t} de={1912} ate={1917} dur={1.6} />
    <Chip x={540} y={1500} t={t - 1} txt="DATA DISCUTIDA" cor="#ffd23f" />
    <LuzVinheta lx={540} ly={700} forca={0.3} vinheta={0.5} />
  </>)],
  [52.0, ({ t }) => <CarroViagem t={t} cor="#c8453b" pneu={PRETO} vel={1.1} fim={<Chip x={540} y={520} t={t} txt="PRETOS" cor="#7be3a3" />} />],
  // 15 "Então o preto é de propósito?"
  [54.1, ({ t, T }) => (<>
    <BgOf t={t} />
    <Pessoa tipo="senhora" x={540} y={1500} h={1000} t={t} expr="pensando" fala={falaDe("francisca", T)} bracoD={[100, 80]} bracoE={[30, 20]} />
    <LuzVinheta lx={250} ly={420} />
  </>)],
  // 16 "Não. O preto veio de brinde"
  [56.1, ({ t, T }) => (<>
    <BgOf t={t} />
    <Pessoa tipo="binney" x={540} y={1520} h={1040} t={t} expr="determinado" fala={falaDe("brian", T)} bracoD={[110, 60]} bracoE={[30, 20]} />
    <LuzVinheta lx={250} ly={420} forca={0.35} />
  </>)],
  [58.0, ({ t }) => (<>
    <Ceu id="s30" cima="#2f7a58" baixo="#4aa078" />
    <Pneu x={540} y={1060} r={360} rot={t * 1.5} />
    <g transform={`translate(540 1060)`} opacity={liso(t, 0.2, 0.6)}>
      {[0, 60, 120, 180, 240, 300].map((a) => <g key={a} transform={`rotate(${a})`}><path d="M0 -470 L0 -410 M-26 -430 L0 -400 L26 -430" stroke="#ffd23f" strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" fill="none" /></g>)}
    </g>
    <Chip x={540} y={420} t={t} txt="FORÇA" cor="#ffd23f" />
    <LuzVinheta lx={500} ly={500} forca={0.2} vinheta={0.5} />
  </>)],
  // 17 pneus de faixa branca
  [60.2, ({ t }) => (<>
    <EstradaViagem t={t} vel={0.8} />
    <Carro x={540} y={1650} s={1.05} cor="#d9a441" rot={t * 10} pneu={PRETO} faixa />
    <Chip x={540} y={640} t={t} txt="FAIXA BRANCA" cor="#fff" />
    <LuzVinheta lx={540} ly={600} forca={0.3} />
  </>)],
  [62.0, ({ t }) => (<>
    <Ceu id="s32" cima="#3f4fa0" baixo="#2f3a78" />
    <Pneu x={540} y={1060} r={380} faixa rot={t * 0.8} />
    <Chip x={540} y={440} t={t} txt="SOBRA ANTIGA" cor="#ffd23f" />
    <LuzVinheta lx={500} ly={500} forca={0.3} />
  </>)],
  // 18 receita
  [63.9, ({ t }) => (<>
    <Ceu id="s33" cima="#ffb36b" baixo="#ffe3b0" />
    <Receita t={t} />
    <LuzVinheta lx={540} ly={800} cor="#fff3c4" forca={0.4} vinheta={0.35} />
  </>)],
  [65.6, ({ t }) => (<>
    <BgOf t={t} />
    <Pessoa tipo="engenheiro" x={540} y={1520} h={1020} t={t} expr="feliz" bracoD={[120, 80]} bracoE={[20, 10]} pula={pulo(t, 6) * 0.2} />
    <Chip x={540} y={440} t={t} txt="PÓ PRETO" cor="#ffd23f" />
    <LuzVinheta lx={250} ly={420} />
  </>)],
  // 19 repare no pneu
  [67.3, ({ t }) => (<>
    <Ceu id="s35" cima="#6fb8e8" baixo="#d6ecf7" />
    <Estrada y={1520} />
    <Pneu x={730} y={1220} r={300} rot={0.3} />
    <Pessoa tipo="passageiro" x={260} y={1990} h={900} t={t} expr="surpreso" olhar={1} bracoE={[120, 30]} bracoD={[100, 40]} />
    <Lupa x={700} y={1180 + Math.sin(t * 2) * 12} t={t} />
    <LuzVinheta lx={800} ly={300} forca={0.3} />
  </>)],
  [69.3, ({ t }) => (<>
    <EstradaViagem t={t} vel={1} />
    <Carro x={540} y={1700} s={1.1} cor="#c8453b" rot={t * 12} pneu={PRETO} />
    <Chip x={540} y={640} t={t} txt="FULIGEM" cor="#ffd23f" />
    <LuzVinheta lx={540} ly={600} forca={0.3} />
  </>)],
  // 20 "Comenta FULIGEM..."
  [71.6, ({ t }) => (<>
    <Dentro t={t} />
    <Pessoa tipo="crianca" x={260} y={1500} h={800} t={t} expr="bravo" olhar={1} bracoD={[110, 20]} pula={pulo(t, 8) * 0.3} />
    <Pessoa tipo="motorista" x={790} y={1480} h={900} t={t} fase={1} expr="surpreso" flip olhar={-1} bracoE={[40, 40]} />
    <Clique x={640} y={1000} t={t - 0.8} />
    <LuzVinheta lx={800} ly={300} />
  </>)],
  [73.5, OF],
];
export const CORTES = CENAS.map(([s]) => s);
const BLOCO = new Set([1.8, 17.7, 31.8, 41.45, 54.1, 63.9].map((s) => CENAS.findIndex(([a]) => a === s))); // troca de bloco: "chicote" curto (índices em CENAS)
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
          <div style={{ fontSize: 112, color: "#fff" }}>POR QUE O PNEU</div>
          <div style={{ fontSize: 132, color: "#ffd23f", transform: `scale(${1 + 0.05 * Math.sin(t * 6)})` }}>É PRETO?</div>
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
