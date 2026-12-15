import React, { useId } from "react";
import { TINTA, liso, mola } from "./arte";
import { BALOO } from "./fonte";
import { tom } from "./gente";
import { useDegrade } from "./cenario";

// Peças novas do "Por que o cinto do carro tem três pontos?" (14/12/2026), no estilo do arte.tsx: contorno escuro, cores chapadas.

/** Carro de lado (bico para a direita), centro no chão em (x, y); largura ~900·s. rot = giro das rodas em radianos. */
export const Carro: React.FC<{ x: number; y: number; s?: number; cor?: string; rot?: number; inclina?: number; children?: React.ReactNode; teto?: string; pneu?: string; faixa?: boolean }> = ({
  x, y, s = 1, cor = "#c8453b", rot = 0, inclina = 0, children, teto, pneu = "#23262e", faixa,
}) => {
  const roda = (cx: number) => (
    <g transform={`translate(${cx} -78)`}>
      <circle r={88} fill={pneu} stroke={TINTA} strokeWidth={9} />
      {faixa ? <circle r={69} fill="none" stroke="#f4f1e8" strokeWidth={16} /> : null}
      <circle r={50} fill="#c9ced6" stroke={TINTA} strokeWidth={6} />
      <g transform={`rotate(${(rot * 180) / Math.PI})`}>
        {[0, 72, 144, 216, 288].map((a) => <line key={a} x1={0} y1={0} x2={0} y2={-44} stroke={TINTA} strokeWidth={9} strokeLinecap="round" transform={`rotate(${a})`} />)}
      </g>
      <circle r={12} fill={TINTA} />
    </g>
  );
  return (
    <g transform={`translate(${x} ${y}) rotate(${inclina}) scale(${s})`}>
      <ellipse cx={0} cy={4} rx={470} ry={22} fill="#000" opacity={0.22} />
      <path d="M-450 -78 L-450 -150 Q-440 -190 -380 -196 L-262 -204 Q-200 -334 -90 -338 L130 -338 Q230 -332 290 -216 L400 -196 Q452 -170 452 -104 L452 -70 Z" fill={teto ?? cor} stroke={TINTA} strokeWidth={10} strokeLinejoin="round" />
      <path d="M-450 -78 L-450 -150 Q-440 -190 -380 -196 L400 -196 Q452 -170 452 -104 L452 -70 Z" fill={cor} stroke={TINTA} strokeWidth={10} strokeLinejoin="round" />
      <path d="M-215 -208 Q-165 -300 -85 -306 L120 -306 Q190 -300 238 -208 Z" fill="#bfe3fb" stroke={TINTA} strokeWidth={8} />
      <line x1={20} y1={-306} x2={20} y2={-208} stroke={TINTA} strokeWidth={8} />
      {children}
      <rect x={-90} y={-156} width={120} height={14} rx={7} fill={tom(cor, -0.3)} />
      <circle cx={425} cy={-150} r={26} fill="#ffe9a8" stroke={TINTA} strokeWidth={7} />
      <rect x={-460} y={-100} width={920} height={26} rx={13} fill="#c9ced6" stroke={TINTA} strokeWidth={7} />
      {roda(-290)}{roda(290)}
    </g>
  );
};

/** Oficina de engenharia: parede em tom médio, janela com luz, quadro de ferramentas, bancada. */
export const Oficina: React.FC<{ t: number }> = ({ t }) => {
  const [g1, parede] = useDegrade("#7e9a94", "#5d7a76");
  const [g2, chao] = useDegrade("#8a6a4c", "#5a432f");
  return (
    <g>
      <defs>{g1}{g2}</defs>
      <rect x={-100} y={-100} width={1280} height={2120} fill={parede} />
      <rect x={90} y={260} width={420} height={460} fill="#cfe9f7" stroke={TINTA} strokeWidth={14} />
      <path d="M300 260 L300 720 M90 490 L510 490" stroke={TINTA} strokeWidth={10} />
      <path d="M130 300 L250 300 L130 420 Z" fill="#fff" opacity={0.5} />
      <path d="M90 720 L510 720 L760 1500 L-120 1500 Z" fill="#fff6c8" opacity={0.1 + 0.02 * Math.sin(t * 2)} />
      <rect x={640} y={300} width={380} height={420} rx={12} fill="#6a5a45" stroke={TINTA} strokeWidth={10} />
      {[[690, 350, 80, 200], [790, 350, 22, 260], [850, 350, 130, 28], [850, 410, 100, 28], [850, 470, 60, 120], [690, 580, 200, 26]].map(([a, b, c, d], i) => <rect key={i} x={a} y={b} width={c} height={d} rx={8} fill={["#c9ced6", "#e8735c", "#ffd23f", "#3f7fbf", "#9aa3ad", "#7be3a3"][i]} stroke={TINTA} strokeWidth={5} />)}
      <rect x={-100} y={1250} width={1280} height={770} fill={chao} />
      <rect x={-100} y={1250} width={1280} height={22} fill={TINTA} opacity={0.5} />
      {[0, 1, 2, 3, 4].map((i) => <line key={i} x1={-100} y1={1330 + i * 120} x2={1180} y2={1330 + i * 120} stroke="#000" strokeWidth={4} opacity={0.12} />)}
    </g>
  );
};

/** Fachada da fábrica com a placa. */
export const Fabrica: React.FC<{ t: number; placa?: string }> = ({ t, placa = "VOLVO" }) => {
  const [g1, tijolo] = useDegrade("#b5603f", "#8a4328");
  return (
    <g>
      <defs>{g1}</defs>
      <rect x={-100} y={560} width={1280} height={860} fill={tijolo} stroke={TINTA} strokeWidth={12} />
      {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${-100 + i * 300} 560 L${-100 + i * 300} 440 L${-100 + i * 300 + 300} 560 Z`} fill="#7a3b26" stroke={TINTA} strokeWidth={10} />)}
      <rect x={880} y={180} width={110} height={400} fill="#6a3322" stroke={TINTA} strokeWidth={10} />
      {[0, 1, 2].map((i) => <ellipse key={i} cx={930 + i * 30 + Math.sin(t + i) * 12} cy={130 - i * 90 - ((t * 40) % 60)} rx={60 + i * 18} ry={40 + i * 10} fill="#e6e1d8" opacity={0.7 - i * 0.2} />)}
      {Array.from({ length: 5 }, (_, i) => <rect key={i} x={-40 + i * 250} y={800} width={160} height={190} fill="#ffe9a8" stroke={TINTA} strokeWidth={10} />)}
      <rect x={250} y={640} width={580} height={110} rx={18} fill="#1f3a5f" stroke={TINTA} strokeWidth={10} />
      <text x={540} y={725} textAnchor="middle" fontSize={92} fontWeight={800} fill="#fff" fontFamily={BALOO} letterSpacing={14}>{placa}</text>
      <rect x={-100} y={1410} width={1280} height={610} fill="#6d727b" />
      <rect x={-100} y={1410} width={1280} height={16} fill={TINTA} opacity={0.5} />
    </g>
  );
};

/** Pessoa sentada de lado no banco (diagrama do cinto). cinto: 0 nenhum, 2 só na cintura, 3 diagonal. imp 0..1 = batida. */
export const Torso: React.FC<{
  x: number; y: number; s?: number; cinto: 0 | 2 | 3; imp: number; t: number; marca?: number; ossos?: number; forca?: number; camisa?: string;
}> = ({ x, y, s = 1, cinto, imp, t, marca = 0, ossos = 0, forca = 0, camisa = "#3f7fbf" }) => {
  const P = { x: 50, y: -10 };
  const th = cinto === 3 ? imp * 14 : cinto === 2 ? imp * 80 : imp * 60;
  const a = (th * Math.PI) / 180;
  const rot = (px: number, py: number) => ({ x: P.x + (px - P.x) * Math.cos(a) - (py - P.y) * Math.sin(a), y: P.y + (px - P.x) * Math.sin(a) + (py - P.y) * Math.cos(a) });
  const ombro = rot(10, -300);
  const peito = rot(10, -230);
  const respira = Math.sin(t * 2.2) * 3;
  const faixa = (d: string) => (
    <g>
      <path d={d} stroke={TINTA} strokeWidth={34} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} stroke="#3a4150" strokeWidth={22} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} stroke="#6a7385" strokeWidth={4} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
  const ponto = (px: number, py: number, n: number) => marca >= n ? (
    <g transform={`translate(${px} ${py}) scale(${mola(t - 0.15 * n, 9, 6)})`}>
      <circle r={44} fill="#ffd23f" stroke={TINTA} strokeWidth={9} />
      <text x={0} y={22} textAnchor="middle" fontSize={62} fontWeight={800} fill={TINTA} fontFamily={BALOO}>{n}</text>
    </g>
  ) : null;
  const seta = (px: number, py: number, cor: string, k: number) => (
    <g transform={`translate(${px} ${py})`} opacity={Math.min(1, k * 3)}>
      <path d={`M0 0 L${-130 * k} 0`} stroke={TINTA} strokeWidth={46} strokeLinecap="round" />
      <path d={`M${-130 * k} 0 L${-130 * k + 50} -50 L${-130 * k + 50} 50 Z`} fill={TINTA} stroke={TINTA} strokeWidth={10} strokeLinejoin="round" />
      <path d={`M0 0 L${-130 * k} 0`} stroke={cor} strokeWidth={30} strokeLinecap="round" />
      <path d={`M${-130 * k} 0 L${-130 * k + 50} -50 L${-130 * k + 50} 50 Z`} fill={cor} strokeLinejoin="round" />
    </g>
  );
  const surpreso = imp > 0.35;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={30} cy={330} rx={520} ry={26} fill="#000" opacity={0.2} />
      {/* banco */}
      <path d="M-190 -420 Q-190 -450 -150 -450 L-90 -450 Q-70 -450 -70 -420 L-70 20 L-190 20 Z" fill="#8a4a3a" stroke={TINTA} strokeWidth={10} strokeLinejoin="round" />
      <rect x={-210} y={20} width={380} height={72} rx={30} fill="#9c5a46" stroke={TINTA} strokeWidth={10} />
      <rect x={-130} y={92} width={60} height={200} fill="#4a4f5a" stroke={TINTA} strokeWidth={8} />
      {/* pernas */}
      <path d="M10 -6 L290 -6 L300 250" stroke={TINTA} strokeWidth={84} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M10 -6 L290 -6 L300 250" stroke="#46506a" strokeWidth={66} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <rect x={270} y={236} width={150} height={52} rx={24} fill="#2a2430" stroke={TINTA} strokeWidth={9} />
      {/* tronco e cabeça */}
      <g transform={`rotate(${th} ${P.x} ${P.y})`}>
        <path d={`M10 -6 L10 ${-300 + respira}`} stroke={TINTA} strokeWidth={118} strokeLinecap="round" />
        <path d={`M10 -6 L10 ${-300 + respira}`} stroke={camisa} strokeWidth={100} strokeLinecap="round" />
        <path d="M-30 -250 Q-10 -150 -30 -40" stroke={tom(camisa, -0.3)} strokeWidth={6} fill="none" opacity={0.5} />
        <path d="M60 -330 Q150 -270 190 -150" stroke={TINTA} strokeWidth={50} strokeLinecap="round" fill="none" />
        <path d="M60 -330 Q150 -270 190 -150" stroke="#f0c49a" strokeWidth={34} strokeLinecap="round" fill="none" />
        <circle cx={10} cy={-392} r={84} fill="#f0c49a" stroke={TINTA} strokeWidth={10} />
        <path d="M-76 -396 Q-70 -480 10 -478 Q90 -478 92 -410 Q40 -440 -20 -424 Q-60 -416 -76 -396 Z" fill="#3b2a20" stroke={TINTA} strokeWidth={8} strokeLinejoin="round" />
        <circle cx={44} cy={-398} r={surpreso ? 17 : 12} fill="#fff" stroke={TINTA} strokeWidth={5} />
        <circle cx={50} cy={-398} r={6} fill={TINTA} />
        {surpreso ? <ellipse cx={58} cy={-358} rx={14} ry={20} fill="#6b2a2a" stroke={TINTA} strokeWidth={5} /> : <path d="M34 -362 Q52 -350 70 -364" stroke={TINTA} strokeWidth={6} fill="none" strokeLinecap="round" />}
      </g>
      {/* cinto */}
      {cinto === 2 ? faixa(`M-120 80 L${P.x + 2} ${P.y + 4}`) : null}
      {cinto === 3 ? faixa(`M-150 -430 L${ombro.x + 38} ${ombro.y - 12} L${P.x + 6} ${P.y + 8} L-120 80`) : null}
      {cinto === 3 ? <rect x={P.x - 14} y={P.y - 8} width={30} height={34} rx={7} fill="#c9ced6" stroke={TINTA} strokeWidth={7} /> : null}
      {/* pontos de ancoragem */}
      {cinto === 3 ? <>{ponto(-150, -430, 3)}{ponto(-120, 80, 1)}{ponto(P.x + 6, P.y + 8, 2)}</> : null}
      {/* ossos fortes em destaque */}
      {ossos > 0 ? (
        <g opacity={ossos} stroke="#ffd23f" strokeWidth={12} fill="#ffd23f" fillOpacity={0.22}>
          <ellipse cx={peito.x + 8} cy={peito.y - 10} rx={78} ry={120} transform={`rotate(${th} ${peito.x} ${peito.y})`} />
          <ellipse cx={60} cy={10} rx={96} ry={62} />
        </g>
      ) : null}
      {/* forças */}
      {forca > 0 && cinto === 3 ? <>{seta(peito.x + 150, peito.y, "#4ad07c", liso(forca, 0, 0.5))}{seta(P.x + 200, 0, "#4ad07c", liso(forca, 0.1, 0.6))}</> : null}
      {forca > 0 && cinto === 2 ? seta(P.x + 180, -30, "#ff4d4d", liso(forca, 0, 0.5)) : null}
    </g>
  );
};

/** Cronômetro grande (1 segundo). */
export const Cronometro: React.FC<{ x: number; y: number; t: number }> = ({ x, y, t }) => {
  const ang = (liso(t, 0.2, 1.4) * 360 * Math.PI) / 180;
  return (
    <g transform={`translate(${x} ${y}) scale(${mola(t - 0.1)})`}>
      <rect x={-34} y={-250} width={68} height={50} rx={14} fill="#9aa3ad" stroke={TINTA} strokeWidth={10} />
      <circle r={190} fill="#fffdf6" stroke={TINTA} strokeWidth={16} />
      {Array.from({ length: 12 }, (_, i) => <line key={i} x1={0} y1={-160} x2={0} y2={-136} stroke={TINTA} strokeWidth={8} transform={`rotate(${i * 30})`} />)}
      <path d={`M0 0 L${Math.sin(ang) * 140} ${-Math.cos(ang) * 140}`} stroke="#c8453b" strokeWidth={14} strokeLinecap="round" />
      <circle r={16} fill={TINTA} />
      <text x={0} y={110} textAnchor="middle" fontSize={64} fontWeight={800} fill={TINTA} fontFamily={BALOO}>1 s</text>
    </g>
  );
};

/** Mão apertando o fecho: clique do cinto (círculo de som). */
export const Clique: React.FC<{ x: number; y: number; t: number }> = ({ x, y, t }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-70} y={-40} width={140} height={80} rx={14} fill="#c9ced6" stroke={TINTA} strokeWidth={10} />
    <rect x={-40} y={-18} width={80} height={36} rx={8} fill="#c8453b" stroke={TINTA} strokeWidth={6} />
    {[0, 1, 2].map((i) => <path key={i} d={`M${-100 - i * 26} -${30 + i * 18} L${-70 - i * 26} -${10 + i * 12}`} stroke="#ffd23f" strokeWidth={9} strokeLinecap="round" opacity={Math.min(1, mola(t - 0.3 - i * 0.05))} />)}
    <text x={0} y={-110} textAnchor="middle" fontSize={84} fontWeight={800} fill="#ffd23f" stroke={TINTA} strokeWidth={14} paintOrder="stroke" fontFamily={BALOO} transform={`scale(${mola(t - 0.3)})`}>CLIQUE!</text>
  </g>
);

/** Papel da patente com carimbo. */
export const Patente: React.FC<{ x: number; y: number; t: number; rot?: number; s?: number; carimbo?: string }> = ({ x, y, t, rot = 0, s = 1, carimbo }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-240} y={-320} width={480} height={640} rx={14} fill="#f4efe2" stroke={TINTA} strokeWidth={12} />
    <text x={0} y={-240} textAnchor="middle" fontSize={64} fontWeight={800} fill={TINTA} fontFamily={BALOO}>PATENTE</text>
    {Array.from({ length: 7 }, (_, i) => <rect key={i} x={-180} y={-190 + i * 40} width={i % 3 === 2 ? 220 : 360} height={14} rx={7} fill="#9aa3ad" />)}
    <g transform="translate(-60 150)">
      <path d="M-60 0 L60 0 M0 -90 L0 70" stroke="#2a3340" strokeWidth={0} />
      <path d="M-120 -60 L100 90" stroke="#3a4150" strokeWidth={26} strokeLinecap="round" />
      <path d="M-120 90 L-20 90 L-20 70" stroke="#3a4150" strokeWidth={26} strokeLinecap="round" fill="none" />
    </g>
    {carimbo ? (
      <g transform={`translate(70 120) rotate(-14) scale(${mola(t - 0.2, 10, 6)})`}>
        <rect x={-190} y={-62} width={380} height={124} rx={18} fill="none" stroke="#2f9e5a" strokeWidth={14} />
        <text x={0} y={30} textAnchor="middle" fontSize={96} fontWeight={800} fill="#2f9e5a" fontFamily={BALOO}>{carimbo}</text>
      </g>
    ) : null}
  </g>
);

/** Parede de batida de teste. */
export const Muro: React.FC<{ x: number }> = ({ x }) => (
  <g>
    <rect x={x} y={500} width={400} height={1000} fill="#8e99a6" stroke={TINTA} strokeWidth={12} />
    {Array.from({ length: 7 }, (_, i) => <line key={i} x1={x} y1={560 + i * 140} x2={x + 400} y2={560 + i * 140} stroke={TINTA} strokeWidth={5} opacity={0.45} />)}
    <path d={`M${x} 880 L${x + 80} 880 M${x} 1040 L${x + 80} 1040`} stroke="#ffd23f" strokeWidth={18} />
  </g>
);

/** Contador (número que sobe) com rótulo. */
export const Contador: React.FC<{ x: number; y: number; t: number; alvo: number; rotulo?: string }> = ({ x, y, t, alvo, rotulo }) => {
  const v = Math.round(alvo * liso(t, 0.1, 2.6));
  const txt = v.toLocaleString("pt-BR").replace(/,/g, ".");
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-380} y={-100} width={760} height={200} rx={50} fill="#1e1b2e" opacity={0.9} stroke="#ffd23f" strokeWidth={10} />
      <text x={0} y={36} textAnchor="middle" fontSize={140} fontWeight={800} fill="#ffd23f" fontFamily={BALOO}>{txt}</text>
      {rotulo ? <text x={0} y={150} textAnchor="middle" fontSize={44} fontWeight={600} fill="#fff" stroke={TINTA} strokeWidth={10} paintOrder="stroke" fontFamily={BALOO}>{rotulo}</text> : null}
    </g>
  );
};

/** Cinto diagonal por cima de uma Pessoa (coordenadas de Pessoa: pés em x,y, altura h). */
export const CintoPeito: React.FC<{ x: number; y: number; h: number; flip?: boolean; brilho?: number }> = ({ x, y, h, flip, brilho = 0 }) => {
  const u = h / 100, f = flip ? -1 : 1;
  const d = `M${x + f * 12.5 * u} ${y - 41 * u} L${x - f * 10 * u} ${y - 17 * u}`;
  return (
    <g>
      {brilho > 0 ? <path d={d} stroke="#ffd23f" strokeWidth={9 * u} strokeLinecap="round" opacity={brilho * 0.8} /> : null}
      <path d={d} stroke={TINTA} strokeWidth={5.4 * u} strokeLinecap="round" />
      <path d={d} stroke="#3a4150" strokeWidth={3.6 * u} strokeLinecap="round" />
      <rect x={x - f * 10 * u - 3.4 * u} y={y - 18.5 * u} width={6.8 * u} height={5 * u} rx={u} fill="#c9ced6" stroke={TINTA} strokeWidth={0.9 * u} />
    </g>
  );
};

/** Interior de carro (janela com paisagem passando, painel embaixo). Use dentro de <Desfoque>. */
export const Interior: React.FC<{ t: number; luz?: string }> = ({ t, luz = "#8cc6ee" }) => {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const [g1, ceu] = useDegrade("#4a9be0", luz);
  return (
    <g>
      <defs>{g1}</defs>
      <rect x={-100} y={-100} width={1280} height={2120} fill="#8b8f99" />
      <rect x={60} y={230} width={960} height={700} rx={40} fill={ceu} stroke={TINTA} strokeWidth={16} />
      <clipPath id={`ij${id}`}><rect x={60} y={230} width={960} height={700} rx={40} /></clipPath>
      <g clipPath={`url(#ij${id})`}>
        <rect x={0} y={640} width={1100} height={300} fill="#7fb06a" />
        {Array.from({ length: 5 }, (_, i) => { const px = 1200 - ((t * 500 + i * 330) % 1650); return <g key={i}><rect x={px} y={560} width={20} height={150} fill="#6a4a30" /><circle cx={px + 10} cy={520} r={80} fill="#3f8a4f" stroke={TINTA} strokeWidth={6} /></g>; })}
        <rect x={0} y={800} width={1100} height={140} fill="#4a4f5a" />
        {Array.from({ length: 6 }, (_, i) => <rect key={i} x={1200 - ((t * 900 + i * 260) % 1560)} y={862} width={120} height={14} fill="#f4f1e8" />)}
      </g>
      <path d="M-100 1500 L1180 1500 L1180 2020 L-100 2020 Z" fill="#3a3f48" />
      <path d="M-100 1300 Q540 1200 1180 1300 L1180 1520 L-100 1520 Z" fill="#4a505c" stroke={TINTA} strokeWidth={10} />
    </g>
  );
};

/** Coração que sobe (vidas). */
export const Coracao: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <path transform={`translate(${x} ${y}) scale(${s})`} d="M0 30 C-60 -10 -40 -50 -20 -50 C-8 -50 0 -42 0 -34 C0 -42 8 -50 20 -50 C40 -50 60 -10 0 30 Z" fill="#ff5a6e" stroke={TINTA} strokeWidth={6} strokeLinejoin="round" />
);
