import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import { COR } from "../../../base/paleta";
import { Defs } from "../../../base/defs";
import { Pessoa, Vulto } from "../../../base/personagens";
import { Boneca, Bengala, Celular, Chave, Lampiao, Lanterna, Pasta, Relogio, Telefone, Vela } from "../../../base/objetos";
import { Arvore, Casa, Cerca, Ceu, Lua, Nevoa, Nuvens } from "../../../base/cenario";
import { Camera, Foto, piscar, suave, tremor } from "../../../base/camera";
import { Cabecalho, TITULO } from "../../../base/tela";

// Cenas do episódio 1. Cada uma recebe t (segundos dentro do plano) e d (duração do plano).
export type Cena = React.FC<{ t: number; d: number }>;
const W = 1080;
const H = 1920;
const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };

const Tela: React.FC<{ children: React.ReactNode; fundo?: string }> = ({ children, fundo }) => (
  <svg width={W} height={H} style={{ position: "absolute" }}>
    <Defs />
    {fundo && <rect width={W} height={H} fill={fundo} />}
    {children}
  </svg>
);

const respira = (t: number, f = 0.008) => `scale(1 ${1 + Math.sin(t * 1.7) * f})`;
const andar = (t: number, amp = 16): { pernaE: [number, number]; pernaD: [number, number] } => ({
  pernaE: [Math.sin(t * 5) * amp, Math.max(0, -Math.sin(t * 5)) * amp],
  pernaD: [-Math.sin(t * 5) * amp, Math.max(0, Math.sin(t * 5)) * amp],
});

// ---------- Casa da Rua 9 desenhada (para os zooms na janela redonda) ----------
const RuaDesenhada: React.FC<{ t: number; sotao: number; olhos?: boolean }> = ({ t, sotao, olhos = false }) => (
  <Tela>
    <Ceu w={W} h={H} id="ceuRua" topo="#04070c" base="#1d2a40" />
    <Lua x={830} y={330} r={60} />
    <Nuvens w={W} y={440 + Math.sin(t * 0.2) * 10} seed="rua" n={5} cor="#0c121c" />
    <Arvore x={80} y={1320} alt={900} seed="ruaE" />
    <Arvore x={1010} y={1300} alt={700} seed="ruaD" />
    <Casa x={540} y={1300} e={1.3} olhos={olhos} sotao={sotao} />
    <Cerca x0={-20} x1={1100} y={1330} alt={80} />
    <rect x={0} y={1325} width={W} height={600} fill="#050608" />
    <Nevoa w={W} y={1200} altura={260} seed="ruaN" n={9} />
  </Tela>
);
// a janela redonda fica em (540, 1300 - 410*1.3) = (540, 767); a câmera centraliza nela
const naJanela = (s: number): [number, number, number] => [s, 0, (960 - 767) * s];

export const Gancho0: Cena = ({ t, d }) => (
  <AbsoluteFill>
    <Foto nome="casa-rua-9" p={t / d} de={[1.02, 0, 0]} ate={[1.12, 0, 50]} escuro={0.15} />
    <Tela><Nevoa w={W} y={1450 - t * 6} altura={300} seed="g0" n={8} /></Tela>
    <Cabecalho numero="01" titulo="A Casa da Rua 9" parte={1} />
  </AbsoluteFill>
);

export const RelogioTres: Cena = ({ t, d }) => (
  <Camera p={t / d} de={[1.15, 0, 0]} ate={[1.35, 0, 40]}>
    <Tela fundo="#050405">
      <circle cx={540} cy={900} r={700} fill="url(#brilhoAmbar)" opacity={0.25} />
      <g transform={`translate(540 800) rotate(${Math.sin(t * 2.2) * 3}) scale(2.4)`}><Relogio /></g>
    </Tela>
  </Camera>
);

export const SotaoAcende: Cena = ({ t, d }) => (
  <Camera p={t / d} de={naJanela(1.3)} ate={naJanela(2.1)}>
    <RuaDesenhada t={t} sotao={interpolate(t, [d * 0.45, d * 0.45 + 0.15, d * 0.45 + 0.3, d * 0.45 + 0.45], [0, 1, 0.3, 1], clamp)} />
  </Camera>
);

export const Arquivista: Cena = ({ t, d }) => {
  const p = t / d;
  return (
    <AbsoluteFill>
      <Camera p={p} de={[1, 0, 0]} ate={[1.06, -20, 0]}>
        <Tela fundo="#060507">
          <circle cx={330} cy={1250} r={600} fill="url(#brilhoAmbar)" opacity={0.45 * piscar(t)} />
          <rect x={0} y={1520} width={W} height={400} fill="#0d0a08" />
          <rect x={0} y={1510} width={W} height={14} fill="#1e1611" />
          <g transform={`translate(300 1900) ${respira(t)}`}>
            <Pessoa H={1150} ombro={0.125} roupa="casaco" chapeu pose={{ bracoD: [30, -40], cabeca: 4 }} contraluz="#8a6a48" maoD={<Lampiao e={1.4} />} />
          </g>
          <g transform={`translate(790 ${1640 - suave(p * 2) * 30}) rotate(${-8 + suave(p) * 5}) scale(1.25)`}><Pasta numero="01" /></g>
        </Tela>
      </Camera>
    </AbsoluteFill>
  );
};

const Caixa: React.FC = () => <rect x={-40} y={-30} width={80} height={60} fill={COR.silhueta} />;

export const Mudanca: Cena = ({ t, d }) => (
  <AbsoluteFill>
    <Foto nome="rua" p={t / d} de={[1.08, 40, 0]} ate={[1.14, -40, 0]} escuro={0.1} />
    <Tela>
      <g transform={`translate(330 1760) ${respira(t)}`}><Pessoa H={640} cabelo="longo" roupa="jaqueta" pose={{ bracoD: [8, -70], cabeca: -6 }} maoD={<Caixa />} /></g>
      <g transform={`translate(560 1770) ${respira(t + 1)}`}><Pessoa H={690} roupa="moletom" cabelo="curto" pose={{ bracoE: [10, -80], bracoD: [10, -80] }} maoD={<Caixa />} /></g>
      <g transform={`translate(760 1770) ${respira(t + 2)}`}><Pessoa H={420} ombro={0.11} roupa="vestido" cabelo="chuquinhas" pose={{ bracoE: [14, 20], cabeca: 10 }} maoE={<Boneca />} /></g>
      <Nevoa w={W} y={1650} altura={200} seed="mud" n={6} forca={0.6} />
    </Tela>
  </AbsoluteFill>
);

export const ChaveBarata: Cena = ({ t, d }) => (
  <Camera p={t / d} de={[1.1, 0, 0]} ate={[1.3, 0, 0]}>
    <Tela fundo="#070607">
      <circle cx={540} cy={960} r={520} fill="url(#brilhoAmbar)" opacity={0.3} />
      <g transform={`translate(540 960) rotate(${Math.sin(t * 1.3) * 4}) scale(2.4)`}><Chave /></g>
    </Tela>
  </Camera>
);

export const Janela: Cena = ({ t, d }) => <Foto nome="janela" p={t / d} de={[1.03, 0, 0]} ate={[1.12, 0, 60]} escuro={0.15} />;

export const OdetePortao: Cena = ({ t, d }) => (
  <AbsoluteFill>
    <Foto nome="rua" p={t / d} de={[1.12, -30, 0]} ate={[1.18, 10, 0]} escuro={0.18} />
    <Tela>
      <g transform={`translate(250 1780) ${respira(t)}`}><Pessoa H={680} cabelo="longo" roupa="jaqueta" pose={{ cabeca: 8 }} /></g>
      <g transform={`translate(800 1770) ${respira(t + 1)}`}>
        <Pessoa H={640} roupa="xale" cabelo="coque" curvado={8} pose={{ bracoE: [interpolate(t, [0.5, 1.6], [10, 115], clamp), -4], bracoD: [20, 4] }} maoD={<Bengala ate={300} />} />
      </g>
    </Tela>
  </AbsoluteFill>
);

const Close: React.FC<{ t: number; d: number; brilho: string; children: React.ReactNode; fundo?: string }> = ({ t, d, brilho, children, fundo = "#050507" }) => (
  <Camera p={t / d} de={[1, 0, 0]} ate={[1.07, 0, -30]}>
    <Tela fundo={fundo}>
      <circle cx={540} cy={700} r={760} fill={brilho} opacity={0.55} />
      {children}
    </Tela>
  </Camera>
);

export const OdeteClose: Cena = ({ t, d }) => (
  <Close t={t} d={d} brilho="url(#brilhoAmbar)">
    <g transform={`translate(560 2500) ${respira(t)}`}>
      <Pessoa H={1900} roupa="xale" cabelo="coque" curvado={6} contraluz="#9b7a55" pose={{ bracoE: [118, -6], cabeca: 6 }} />
    </g>
  </Close>
);

export const RafaelRi: Cena = ({ t, d }) => (
  <Close t={t} d={d} brilho="url(#brilhoLua)">
    <g transform="translate(540 2550)">
      <Pessoa H={1950} roupa="moletom" cabelo="curto" pose={{ cabeca: Math.sin(t * 9) * 4 - 8, bracoE: [14, -30], bracoD: [14, -30] }} />
    </g>
  </Close>
);

export const NoiteCai: Cena = ({ t, d }) => <Foto nome="casa-rua-9" p={t / d} de={[1.15, 0, 40]} ate={[1.02, 0, 0]} escuro={interpolate(t, [0, d], [0.2, 0.55], clamp)} />;

export const TelefoneToca: Cena = ({ t, d }) => {
  const tocando = t % 1.6 < 1.0 && t < 3.2 + 1.6;
  const [x, y] = tocando ? tremor(t, 7) : [0, 0];
  return (
    <Camera p={t / d} de={[1.2, 0, 0]} ate={[1.4, 0, -30]}>
      <Tela fundo="#040405">
        <circle cx={540} cy={1000} r={620} fill="url(#brilhoFrio)" opacity={0.35} />
        <rect x={0} y={1180} width={W} height={740} fill="#0c0a09" />
        <g transform={`translate(${540 + x} ${800 + y}) scale(2.6)`}><Telefone /></g>
      </Tela>
    </Camera>
  );
};

export const NoQuarto: Cena = ({ t, d }) => (
  <AbsoluteFill>
    <Foto nome="janela" p={t / d} de={[1.1, 0, 30]} ate={[1.16, 0, 60]} escuro={0.3} />
    <Tela>
      <g transform={`translate(320 2150) ${respira(t, 0.012)}`}>
        <Pessoa H={1350} cabelo="longo" roupa="jaqueta" pose={{ bracoD: [24, -152], cabeca: 6 }} maoD={<Celular />} />
      </g>
    </Tela>
  </AbsoluteFill>
);

export const SotaoAceso: Cena = ({ t, d }) => (
  <Camera p={t / d} de={naJanela(1.25)} ate={naJanela(1.9)}>
    <RuaDesenhada t={t} sotao={interpolate(t, [0, 0.3], [0, 1], clamp)} />
  </Camera>
);

export const AlguemNela: Cena = ({ t, d }) => (
  <Camera p={t / d} de={naJanela(2.6)} ate={naJanela(4.2)}>
    <RuaDesenhada t={t} sotao={1} />
  </Camera>
);

export const Congelada: Cena = ({ t, d }) => (
  <AbsoluteFill>
    <Foto nome="janela" p={t / d} de={[1.05, 0, 0]} ate={[1.25, 0, 40]} escuro={interpolate(t, [0, d], [0.25, 0.5], clamp)} />
    <Tela>
      <g transform={`translate(540 2250) ${respira(t, 0.02)}`}><Pessoa H={1500} cabelo="longo" roupa="jaqueta" /></g>
    </Tela>
  </AbsoluteFill>
);

export const LuzCorredorCasa: Cena = ({ t, d }) => (
  <AbsoluteFill>
    <Foto nome="corredor" p={t / d} de={[1.0, 0, 0]} ate={[1.15, 0, 20]} escuro={interpolate(t, [0, 0.4, d - 1, d], [1, 0.3, 0.3, 1], clamp)} tinta="#20304a" />
  </AbsoluteFill>
);

// Desenho da Lia: giz de cera numa folha. A casa, a janela redonda, o homem comprido e o 9 ao contrário na porta.
const Desenho: React.FC = () => {
  const giz = { fill: "none", strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <g>
      <rect x={-380} y={-490} width={760} height={980} fill="#e8e0cf" />
      <rect x={-380} y={-490} width={760} height={980} fill="url(#brilhoAmbar)" opacity={0.12} />
      <path d="M-300 330 Q-100 310 60 335 T330 325" {...giz} stroke="#3f6b2e" strokeWidth={14} />
      <path d="M-250 330 L-245 -40 L40 -45 L45 328" {...giz} stroke="#5a3a1e" strokeWidth={10} />
      <path d="M-275 -30 L-102 -250 L70 -35" {...giz} stroke="#5a3a1e" strokeWidth={10} />
      <circle cx={-102} cy={-120} r={42} {...giz} stroke="#d9861f" strokeWidth={9} fill="#f2c14e" />
      <path d="M-140 330 L-140 160 L-60 160 L-60 330" {...giz} stroke="#5a3a1e" strokeWidth={9} />
      {/* 9 a giz, espelhado (como se visto de dentro da casa) */}
      <g transform="translate(-100 238) scale(-1 1)" {...giz} stroke="#b3261b" strokeWidth={9}>
        <circle cx={0} cy={-22} r={20} />
        <path d="M20 -22 Q22 20 -2 42" />
      </g>
      <g stroke="#111" strokeWidth={9} {...giz}>
        <circle cx={220} cy={-150} r={30} fill="#111" />
        <path d="M220 -120 L222 150 M222 150 L195 325 M222 150 L250 325" />
        <path d="M220 -90 L150 60 L140 150 M220 -90 L290 60 L300 150" />
      </g>
      <circle cx={210} cy={-155} r={4} fill="#f2c14e" />
      <circle cx={230} cy={-155} r={4} fill="#f2c14e" />
      <text x={250} y={440} fontFamily={TITULO} fontSize={46} fill="#2b4f8a" transform="rotate(-6 250 440)">LIA</text>
    </g>
  );
};

export const DesenhoLia: Cena = ({ t, d }) => (
  <Camera p={t / d} de={[1.0, 0, 0]} ate={[1.12, 0, 0]}>
    <Tela fundo="#1a1d24">
      <circle cx={700} cy={300} r={900} fill="url(#brilhoFrio)" opacity={0.3} />
      <g transform="translate(540 960) rotate(-4)"><Desenho /></g>
    </Tela>
  </Camera>
);

export const LiaFala: Cena = ({ t, d }) => (
  <Close t={t} d={d} brilho="url(#brilhoFrio)" fundo="#0b0e14">
    <g transform="translate(540 2050)">
      <Pessoa H={1550} ombro={0.11} roupa="vestido" cabelo="chuquinhas" pose={{ cabeca: 10 + Math.sin(t * 1.1) * 3, bracoE: [16, 24] }} maoE={<g transform="scale(3.2)"><Boneca /></g>} />
    </g>
  </Close>
);

export const HomemComprido: Cena = ({ t, d }) => (
  <Camera p={t / d} de={[1.5, -480, 380]} ate={[1.8, -620, 420]}>
    <Tela fundo="#1a1d24">
      <g transform="translate(540 960) rotate(-4)"><Desenho /></g>
    </Tela>
  </Camera>
);

export const NoveAoContrario: Cena = ({ t, d }) => (
  <Camera p={t / d} de={[2.2, 420, -580]} ate={[3.0, 560, -800]}>
    <Tela fundo="#1a1d24">
      <g transform="translate(540 960) rotate(-4)"><Desenho /></g>
    </Tela>
  </Camera>
);

export const Atravessa: Cena = ({ t, d }) => {
  const p = t / d;
  const e = 1 - suave(p) * 0.35;
  return (
    <AbsoluteFill>
      <Foto nome="casa-rua-9" p={p} de={[1.05, 0, 0]} ate={[1.18, 0, 60]} escuro={0.3} />
      <Tela>
        <g transform={`translate(${560 - p * 40} ${1980 - p * 120}) scale(${e})`}>
          <Pessoa H={1000} cabelo="longo" roupa="jaqueta" pose={{ ...andar(t), bracoD: [100 + Math.sin(t * 5) * 4, -4] }} maoD={<g opacity={piscar(t)}><Lanterna ang={-70} alcance={1100} abertura={0.2} /></g>} />
        </g>
      </Tela>
    </AbsoluteFill>
  );
};

export const Portao: Cena = ({ t, d }) => <Foto nome="portao" p={t / d} de={[1.02, 0, 0]} ate={[1.2, 0, -40]} escuro={0.2} />;

export const Entrada: Cena = ({ t, d }) => (
  <AbsoluteFill>
    <Foto nome="hall" p={t / d} de={[1.05, 0, 0]} ate={[1.15, 0, -30]} escuro={0.2} />
    <Tela>
      <g transform="translate(780 1560) scale(1.2)">
        <path d="M-30 -40 L-30 110 L30 110 L30 -40 Z" fill="#cbbd9f" />
        <line x1={0} y1={-40} x2={0} y2={-54} stroke="#1a120c" strokeWidth={3} />
        {[0, 1, 2].map((k) => {
          const fase = (t * 0.6 + k / 3) % 1; // fumaça subindo do pavio recém-apagado
          return <path key={k} d={`M0 -56 q${18 * Math.sin(fase * 9 + k)} -${60 * fase} 0 -${120 * fase} t0 -${80 * fase}`} stroke="#c9ccd2" strokeWidth={5 - fase * 4} fill="none" opacity={(1 - fase) * 0.55} />;
        })}
      </g>
    </Tela>
  </AbsoluteFill>
);

// Porta do fim do corredor (cenário "corredor"): entreaberta, com luz quente. Coordenadas da imagem em 1080x1920.
const PortaComLuz: React.FC<{ t: number; forca?: number }> = ({ t, forca = 1 }) => (
  <g opacity={forca * (0.85 + 0.15 * Math.sin(t * 3.1))}>
    <circle cx={612} cy={790} r={230} fill="url(#brilhoAmbar)" opacity={0.55} />
    <rect x={598} y={628} width={40} height={286} fill={COR.luz} opacity={0.9} />
    <polygon points="598,914 638,914 760,1250 520,1250" fill={COR.ambar} opacity={0.12} />
  </g>
);

export const Corredor: Cena = ({ t, d }) => {
  const p = t / d;
  return (
    <AbsoluteFill>
      <Foto nome="corredor" p={p} de={[1.02, 0, 0]} ate={[1.22, 0, 40]} escuro={0.15}><PortaComLuz t={t} /></Foto>
      <Tela>
        <g transform={`translate(300 ${2080 - Math.abs(Math.sin(t * 2.5)) * 14})`}>
          <Pessoa H={1100} cabelo="longo" roupa="jaqueta" pose={{ ...andar(t * 0.5, 10), bracoD: [128 + Math.sin(t * 1.3) * 3, -6] }} maoD={<g opacity={piscar(t)}><Lanterna ang={-60} alcance={1000} abertura={0.16} /></g>} />
        </g>
      </Tela>
    </AbsoluteFill>
  );
};

export const CorredorEscuro: Cena = ({ t, d }) => (
  <AbsoluteFill>
    <Foto nome="corredor" p={t / d} de={[1.22, 0, 40]} ate={[1.4, 0, 80]} escuro={interpolate(t, [0, d], [0.3, 0.75], clamp)}><PortaComLuz t={t} forca={1.3} /></Foto>
    <Tela>
      <g transform="translate(260 2150)">
        <Pessoa H={1200} cabelo="longo" roupa="jaqueta" pose={{ bracoD: [132, -6] }} maoD={<g opacity={Math.sin(t * 23) > 0.2 ? 1 : 0.1}><Lanterna ang={-62} alcance={1000} abertura={0.14} /></g>} />
      </g>
    </Tela>
  </AbsoluteFill>
);

export const VultoAparece: Cena = ({ t, d }) => {
  const [x, y] = tremor(t, 4);
  const luz = t < 0.12 ? 1 : Math.sin(t * 31) > 0.85 ? 0.4 : 0;
  return (
    <Camera p={t / d} de={[1.0, 0, 0]} ate={[1.18, 0, 120]}>
      <Tela fundo="#020203">
        <rect width={W} height={H} fill={COR.ambar} opacity={luz * 0.25} />
        <g transform={`translate(${540 + x} ${3000 + y})`}><Vulto H={2600} inclina={12 + Math.sin(t * 0.8) * 3} /></g>
      </Tela>
    </Camera>
  );
};

export const NuncaDisse: Cena = ({ t, d }) => (
  <AbsoluteFill>
    <Foto nome="janela" p={t / d} de={[1.05, 0, 0]} ate={[1.15, 0, 30]} escuro={0.45} />
    <Tela>
      <g transform="translate(560 1650)" opacity={interpolate(t, [0.6, 1.6], [0, 0.95], clamp)}><Vulto H={1250} inclina={14} /></g>
    </Tela>
  </AbsoluteFill>
);

export const Encerramento: Cena = ({ t, d }) => (
  <Camera p={t / d} de={[1, 0, 0]} ate={[1.05, 0, 0]}>
    <Tela fundo="#040405">
      <circle cx={540} cy={1500} r={700} fill="url(#brilhoAmbar)" opacity={0.2} />
      <g transform="translate(540 1640) scale(0.9)"><Vela /></g>
      <g transform="translate(860 1700) scale(0.5) rotate(10)"><Pasta numero="01" /></g>
    </Tela>
  </Camera>
);
