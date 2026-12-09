import React from "react";
import { AbsoluteFill, Img, Still, staticFile } from "remotion";
import { COR } from "../../base/paleta";
import { Defs } from "../../base/defs";
import { Pessoa, Vulto } from "../../base/personagens";
import { Bengala, Boneca, Celular, Chave, Espelho, Fita, Lampiao, Lanterna, Pasta, Radio, Relogio, Telefone, Vela } from "../../base/objetos";
import { Arvore, Casa, Cerca, Ceu, Lua, Nevoa, Nuvens } from "../../base/cenario";
import { Acabamento, Cabecalho, CartaoContinua, Legenda, Partes, TEXTO, TITULO } from "../../base/tela";

// Pacote visual (modelos) do Arquivo Sombrio: fichas e quadros-exemplo. Render: ver ../README.md.

const Rotulo: React.FC<{ x: number; y: number; nome: string; papel: string }> = ({ x, y, nome, papel }) => (
  <g textAnchor="middle">
    <text x={x} y={y} fontFamily={TITULO} fontSize={34} fill={COR.osso}>{nome}</text>
    <text x={x} y={y + 34} fontFamily={TEXTO} fontSize={22} fill={COR.ossoEscuro}>{papel}</text>
  </g>
);

const TituloFicha: React.FC<{ t: string }> = ({ t }) => (
  <g>
    <text x={80} y={96} fontFamily={TEXTO} fontWeight={600} fontSize={24} letterSpacing={8} fill={COR.ambar}>ARQUIVO SOMBRIO</text>
    <text x={80} y={150} fontFamily={TITULO} fontSize={52} fill={COR.osso}>{t}</text>
  </g>
);

const Personagens: React.FC = () => {
  const chao = 860;
  const elenco = [
    { x: 230, nome: "O Arquivista", papel: "narrador de todas as séries", brilho: "url(#brilhoAmbar)" },
    { x: 540, nome: "Clara", papel: "protagonista, 30 anos", brilho: "url(#brilhoLua)" },
    { x: 820, nome: "Rafael", papel: "irmão da Clara, cético", brilho: "url(#brilhoLua)" },
    { x: 1080, nome: "Lia", papel: "a menina que vê coisas", brilho: "url(#brilhoLua)" },
    { x: 1350, nome: "Dona Odete", papel: "a vizinha que sabe demais", brilho: "url(#brilhoLua)" },
    { x: 1660, nome: "O Vulto", papel: "a entidade da Rua 9", brilho: "url(#brilhoAmbar)" },
  ];
  return (
    <AbsoluteFill style={{ background: COR.noite }}>
      <svg width={1920} height={1080}>
        <Defs />
        <Ceu w={1920} h={1080} id="ceuFicha" topo="#06080d" base="#151e2c" />
        {elenco.map((p) => <circle key={p.x} cx={p.x} cy={chao - 280} r={300} fill={p.brilho} opacity={p.brilho.includes("Lua") ? 0.9 : 0.35} />)}
        <rect x={0} y={chao} width={1920} height={220} fill="#050608" />
        <Nevoa w={1920} y={chao - 60} altura={80} seed="ficha" n={8} forca={0.8} />
        <TituloFicha t="Personagens" />
        <g transform={`translate(230 ${chao})`}>
          <Pessoa H={600} ombro={0.125} roupa="casaco" chapeu pose={{ bracoD: [16, -24] }} maoD={<Lampiao e={1.1} />} />
        </g>
        <g transform={`translate(540 ${chao})`}>
          <Pessoa H={540} cabelo="longo" roupa="jaqueta" pose={{ bracoD: [72, -8] }} maoD={<Lanterna ang={-8} alcance={240} />} />
        </g>
        <g transform={`translate(820 ${chao})`}>
          <Pessoa H={570} roupa="moletom" cabelo="curto" pose={{ bracoD: [18, -125], cabeca: 8 }} maoD={<Celular />} />
        </g>
        <g transform={`translate(1080 ${chao})`}>
          <Pessoa H={360} ombro={0.11} roupa="vestido" cabelo="chuquinhas" pose={{ bracoE: [14, 22] }} maoE={<Boneca />} />
        </g>
        <g transform={`translate(1350 ${chao})`}>
          <Pessoa H={500} roupa="xale" cabelo="coque" curvado={9} pose={{ bracoD: [22, 4], cabeca: 6 }} maoD={<Bengala ate={225} />} />
        </g>
        <g transform={`translate(1660 ${chao + 10})`}>
          <Vulto H={720} />
        </g>
        {elenco.map((p) => <Rotulo key={p.x} x={p.x} y={chao + 80} nome={p.nome} papel={p.papel} />)}
      </svg>
      <Acabamento grao={0.07} />
    </AbsoluteFill>
  );
};

const Objetos: React.FC = () => {
  const itens: [string, string, React.ReactNode][] = [
    ["Lampião", "a luz do Arquivista", <g transform="translate(0 -70) scale(2.4)"><Lampiao /></g>],
    ["Vela", "acende quando algo chega", <Vela />],
    ["Chave antiga", "abre o porão", <Chave />],
    ["Fita cassete", "a voz gravada", <Fita />],
    ["Telefone", "toca às 3h", <Telefone />],
    ["Pasta do caso", "abre cada série", <g transform="scale(0.92)"><Pasta /></g>],
    ["Espelho", "mostra quem está atrás", <Espelho />],
    ["Relógio", "parado às 3:00", <g transform="translate(0 30)"><Relogio /></g>],
    ["Rádio", "sintoniza vozes", <Radio />],
  ];
  const cores = [COR.noite, COR.azul, COR.azulClaro, COR.silhueta, COR.ambar, COR.luz, COR.sangue, COR.osso];
  return (
    <AbsoluteFill style={{ background: COR.noite }}>
      <svg width={1920} height={1080}>
        <Defs />
        <Ceu w={1920} h={1080} id="ceuObj" topo="#06080d" base="#10161f" />
        <TituloFicha t="Objetos e paleta" />
        {[...itens, null].map((it, i) => {
          const cx = 192 + (i % 5) * 384;
          const cy = 410 + Math.floor(i / 5) * 410;
          return (
            <g key={i}>
              <rect x={cx - 172} y={cy - 190} width={344} height={380} rx={14} fill="#0b0e14" stroke="#1f2633" strokeWidth={2} />
              {it ? (
                <>
                  <g transform={`translate(${cx} ${cy - 30}) scale(0.82)`}>{it[2]}</g>
                  <text x={cx} y={cy + 140} textAnchor="middle" fontFamily={TITULO} fontSize={30} fill={COR.osso}>{it[0]}</text>
                  <text x={cx} y={cy + 172} textAnchor="middle" fontFamily={TEXTO} fontSize={21} fill={COR.ossoEscuro}>{it[1]}</text>
                </>
              ) : (
                <>
                  {cores.map((c, k) => (
                    <rect key={c} x={cx - 140 + (k % 4) * 72} y={cy - 150 + Math.floor(k / 4) * 92} width={60} height={76} rx={6} fill={c} stroke="#2a3240" strokeWidth={2} />
                  ))}
                  <text x={cx} y={cy + 70} textAnchor="middle" fontFamily={TITULO} fontSize={30} fill={COR.osso}>Paleta</text>
                  <text x={cx} y={cy + 104} textAnchor="middle" fontFamily={TEXTO} fontSize={21} fill={COR.ossoEscuro}>noite, âmbar, sangue, osso</text>
                  <text x={cx} y={cy + 150} textAnchor="middle" fontFamily={TITULO} fontSize={26} fill={COR.ambar}>Gloock</text>
                  <text x={cx} y={cy + 176} textAnchor="middle" fontFamily={TEXTO} fontSize={21} fill={COR.ossoEscuro}>+ Crimson Pro</text>
                </>
              )}
            </g>
          );
        })}
      </svg>
      <Acabamento grao={0.06} />
    </AbsoluteFill>
  );
};

const W = 1080;
const H = 1920;

const Abertura: React.FC = () => (
  <AbsoluteFill style={{ background: COR.noite }}>
    <svg width={W} height={H}>
      <Defs />
      <Ceu w={W} h={H} id="ceuQ1" topo="#05080e" base="#22304a" />
      <Lua x={790} y={560} r={70} />
      <Nuvens w={W} y={720} seed="q1" n={5} cor="#0d1420" />
      <Arvore x={90} y={1110} alt={820} seed="arvE" />
      <Arvore x={1010} y={1100} alt={640} seed="arvD" />
      <Casa x={560} y={1110} e={0.78} />
      <Cerca x0={-20} x1={1100} y={1130} alt={70} />
      <rect x={0} y={1125} width={W} height={800} fill="#050608" />
      <Nevoa w={W} y={1000} altura={200} seed="q1n" n={10} />
      <g transform="translate(860 1990)">
        <Pessoa H={760} cabelo="longo" roupa="jaqueta" pose={{ bracoE: [150, 4], cabeca: -4 }} maoE={<Lanterna ang={-128} alcance={520} abertura={0.2} />} />
      </g>
      <Nevoa w={W} y={1500} altura={300} seed="q1m" n={7} forca={0.7} />
    </svg>
    <Acabamento />
    <Cabecalho numero="01" titulo="A Casa da Rua 9" parte={1} />
    <Legenda texto="NINGUÉM MORA LÁ HÁ 30 ANOS" destaque={["30", "ANOS"]} y={1120} />
  </AbsoluteFill>
);

const Corredor: React.FC = () => {
  const [x0, x1, y0, y1] = [370, 710, 700, 1110]; // parede do fundo
  const vp = [540, 905];
  return (
    <AbsoluteFill style={{ background: COR.noite }}>
      <svg width={W} height={H}>
        <Defs />
        <defs>
          <linearGradient id="paredeE" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#05060a" /><stop offset="1" stopColor="#141a25" /></linearGradient>
          <linearGradient id="paredeD" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stopColor="#05060a" /><stop offset="1" stopColor="#141a25" /></linearGradient>
          <linearGradient id="luzPorta" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff0cc" /><stop offset="1" stopColor={COR.ambar} /></linearGradient>
        </defs>
        <polygon points={`0,0 ${W},0 ${x1},${y0} ${x0},${y0}`} fill="#07080b" />
        <polygon points={`0,0 ${x0},${y0} ${x0},${y1} 0,${H}`} fill="url(#paredeE)" />
        <polygon points={`${W},0 ${x1},${y0} ${x1},${y1} ${W},${H}`} fill="url(#paredeD)" />
        <polygon points={`0,${H} ${W},${H} ${x1},${y1} ${x0},${y1}`} fill="#0a0b0e" />
        {[-6, -4, -2, 0, 2, 4, 6].map((k) => <line key={k} x1={vp[0] + k * 26} y1={y1} x2={vp[0] + k * 190} y2={H} stroke="#15171c" strokeWidth={3} />)}
        <rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} fill="#0d1119" />
        {/* porta do fundo entreaberta, com luz */}
        <circle cx={540} cy={980} r={260} fill="url(#brilhoAmbar)" opacity={0.6} />
        <rect x={478} y={840} width={124} height={270} fill="url(#luzPorta)" />
        <polygon points={`478,840 520,852 520,1100 478,1110`} fill="#050507" />
        <polygon points={`478,${y1} 602,${y1} 820,${H} 200,${H}`} fill={COR.ambar} opacity={0.12} />
        <g transform="translate(560 1110)"><Vulto H={250} inclina={10} /></g>
        {/* portas laterais e quadros em perspectiva */}
        <polygon points="120,700 250,780 250,1260 120,1420" fill="#07090d" stroke="#1d2431" strokeWidth={3} />
        <polygon points="960,700 830,780 830,1260 960,1420" fill="#07090d" stroke="#1d2431" strokeWidth={3} />
        <polygon points="60,360 200,500 200,640 60,560" fill="none" stroke="#3a2f22" strokeWidth={8} />
        <polygon points="300,600 345,650 345,700 300,672" fill="none" stroke="#3a2f22" strokeWidth={5} />
        {/* lâmpada pendurada apagada */}
        <line x1={540} y1={0} x2={540} y2={420} stroke="#111" strokeWidth={3} />
        <ellipse cx={540} cy={440} rx={22} ry={28} fill="#1a1c21" />
        <g transform="translate(230 2000)">
          <Pessoa H={980} cabelo="longo" roupa="jaqueta" pose={{ bracoD: [140, -6] }} maoD={<Lanterna ang={-58} alcance={900} abertura={0.16} />} />
        </g>
        <Nevoa w={W} y={1000} altura={200} seed="q2" n={6} forca={0.5} />
      </svg>
      <Acabamento grao={0.1} />
      <AbsoluteFill style={{ top: 190, height: 80, alignItems: "center" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 20, fontFamily: TEXTO, fontSize: 26, letterSpacing: 6, color: COR.ossoEscuro }}>
          ARQUIVO Nº 01 · PARTE 1/5 <Partes atual={1} tam={12} />
        </div>
      </AbsoluteFill>
      <Legenda texto="TINHA ALGUÉM NO FIM DO CORREDOR" destaque={["ALGUÉM"]} y={1140} />
    </AbsoluteFill>
  );
};

const Gancho: React.FC = () => {
  const jan = { x: 250, y: 250, w: 580, h: 500 };
  return (
    <AbsoluteFill style={{ background: "#040405" }}>
      <svg width={W} height={H}>
        <Defs />
        <defs>
          <clipPath id="janela"><rect x={jan.x} y={jan.y} width={jan.w} height={jan.h} /></clipPath>
        </defs>
        <rect width={W} height={H} fill="#08090c" />
        <g clipPath="url(#janela)">
          <Ceu w={W} h={jan.y + jan.h} id="ceuQ3" topo="#0b1220" base="#2b3b56" />
          <Lua x={700} y={330} r={46} />
          <Arvore x={330} y={800} alt={520} seed="jan" cor="#0a0e16" />
          <g transform="translate(610 1560)"><Vulto H={1150} inclina={14} /></g>
        </g>
        <path d={`M${jan.x + jan.w / 2} ${jan.y} L${jan.x + jan.w / 2} ${jan.y + jan.h} M${jan.x} ${jan.y + jan.h / 2} L${jan.x + jan.w} ${jan.y + jan.h / 2}`} stroke="#050506" strokeWidth={22} />
        <rect x={jan.x} y={jan.y} width={jan.w} height={jan.h} fill="none" stroke="#0b0b0d" strokeWidth={34} />
        <path d={`M${jan.x - 60} 160 Q${jan.x + 40} 500 ${jan.x - 20} 900 L0 900 L0 160 Z`} fill="#0c0b0f" />
        <path d={`M${jan.x + jan.w + 60} 160 Q${jan.x + jan.w - 30} 520 ${jan.x + jan.w + 30} 900 L${W} 900 L${W} 160 Z`} fill="#0c0b0f" />
        <rect x={0} y={150} width={W} height={18} fill="#16120d" />
        {/* mesa com a vela embaixo: a única luz do quarto */}
        <rect x={120} y={1560} width={420} height={22} fill="#120d09" />
        <rect x={150} y={1582} width={18} height={340} fill="#0c0907" />
        <rect x={492} y={1582} width={18} height={340} fill="#0c0907" />
        <g transform="translate(330 1440) scale(0.9)"><Vela /></g>
        <g transform="translate(450 1530) scale(0.32) rotate(8)"><Pasta /></g>
      </svg>
      <Acabamento grao={0.1} />
      <Legenda texto="E ELE SABIA MEU NOME" destaque={["MEU", "NOME"]} y={770} />
      <CartaoContinua proxima={2} />
    </AbsoluteFill>
  );
};

// ---------- Híbrido: cenário pintado pela IA + silhuetas e textos por código ----------

const Fundo: React.FC<{ nome: string; escurecer?: number }> = ({ nome, escurecer = 0.15 }) => (
  <>
    <Img src={staticFile(`cenarios/${nome}.png`)} style={{ width: W, height: H, objectFit: "cover" }} />
    <AbsoluteFill style={{ background: `rgba(4,5,8,${escurecer})` }} />
  </>
);

const AberturaIA: React.FC = () => (
  <AbsoluteFill style={{ background: COR.noite }}>
    <Fundo nome="casa-rua-9" />
    <svg width={W} height={H} style={{ position: "absolute" }}>
      <Defs />
      <Nevoa w={W} y={1450} altura={300} seed="q1m" n={7} forca={0.7} />
      <g transform="translate(860 1990)">
        <Pessoa H={760} cabelo="longo" roupa="jaqueta" pose={{ bracoE: [150, 4], cabeca: -4 }} maoE={<Lanterna ang={-128} alcance={520} abertura={0.2} />} />
      </g>
    </svg>
    <Acabamento />
    <Cabecalho numero="01" titulo="A Casa da Rua 9" parte={1} />
    <Legenda texto="NINGUÉM MORA LÁ HÁ 30 ANOS" destaque={["30", "ANOS"]} y={1120} />
  </AbsoluteFill>
);

const CorredorIA: React.FC<{ vx?: number; vy?: number; vh?: number }> = ({ vx = 540, vy = 1060, vh = 260 }) => (
  <AbsoluteFill style={{ background: COR.noite }}>
    <Fundo nome="corredor" escurecer={0.1} />
    <svg width={W} height={H} style={{ position: "absolute" }}>
      <Defs />
      <g transform={`translate(${vx} ${vy})`}><Vulto H={vh} inclina={10} /></g>
      <g transform="translate(230 2000)">
        <Pessoa H={980} cabelo="longo" roupa="jaqueta" pose={{ bracoD: [140, -6] }} maoD={<Lanterna ang={-58} alcance={900} abertura={0.16} />} />
      </g>
    </svg>
    <Acabamento grao={0.1} />
    <AbsoluteFill style={{ top: 190, height: 80, alignItems: "center" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 20, fontFamily: TEXTO, fontSize: 26, letterSpacing: 6, color: COR.osso, textShadow: "0 2px 10px #000" }}>
        ARQUIVO Nº 01 · PARTE 1/5 <Partes atual={1} tam={12} />
      </div>
    </AbsoluteFill>
    <Legenda texto="TINHA ALGUÉM NO FIM DO CORREDOR" destaque={["ALGUÉM"]} y={1140} />
  </AbsoluteFill>
);

const GanchoIA: React.FC<{ vx?: number; vy?: number; vh?: number }> = ({ vx = 600, vy = 1500, vh = 1100 }) => (
  <AbsoluteFill style={{ background: COR.noite }}>
    <Fundo nome="janela" escurecer={0.2} />
    <svg width={W} height={H} style={{ position: "absolute" }}>
      <Defs />
      <g transform={`translate(${vx} ${vy})`} opacity={0.96}><Vulto H={vh} inclina={14} /></g>
    </svg>
    <Acabamento grao={0.1} />
    <Legenda texto="E ELE SABIA MEU NOME" destaque={["MEU", "NOME"]} y={770} />
    <CartaoContinua proxima={2} />
  </AbsoluteFill>
);

export const RemotionRoot: React.FC = () => (
  <>
    <Still id="Personagens" component={Personagens} width={1920} height={1080} />
    <Still id="Objetos" component={Objetos} width={1920} height={1080} />
    <Still id="Abertura" component={Abertura} width={W} height={H} />
    <Still id="Corredor" component={Corredor} width={W} height={H} />
    <Still id="Gancho" component={Gancho} width={W} height={H} />
    <Still id="AberturaIA" component={AberturaIA} width={W} height={H} />
    <Still id="CorredorIA" component={CorredorIA} width={W} height={H} />
    <Still id="GanchoIA" component={GanchoIA} width={W} height={H} />
  </>
);
