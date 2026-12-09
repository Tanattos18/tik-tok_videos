import React from "react";
import { COR } from "./paleta";

// Personagens em silhueta com contraluz. Coordenadas locais: pés em y=0, cabeça em y=-H, centro em x=0.
// Cada membro tem ângulo (graus, 0 = para baixo, positivo = para fora do corpo): dá para animar depois.

type Ang = [number, number]; // [ombro ou quadril, cotovelo ou joelho]
export type Pose = { bracoE?: Ang; bracoD?: Ang; pernaE?: Ang; pernaD?: Ang; cabeca?: number };

export type PessoaProps = {
  H: number;
  ombro?: number; // meia largura dos ombros, fração de H
  roupa?: "casaco" | "jaqueta" | "vestido" | "moletom" | "xale";
  cabelo?: "curto" | "longo" | "coque" | "chuquinhas" | "nenhum";
  chapeu?: boolean;
  curvado?: number; // graus de inclinação do tronco (idosos)
  pose?: Pose;
  maoD?: React.ReactNode; // objeto desenhado na mão direita (lado direito da tela)
  maoE?: React.ReactNode;
  contraluz?: string;
};

const rad = (g: number) => (g * Math.PI) / 180;

function membro(x: number, y: number, l1: number, l2: number, [a1, a2]: Ang, lado: 1 | -1) {
  const x1 = x + lado * Math.sin(rad(a1)) * l1;
  const y1 = y + Math.cos(rad(a1)) * l1;
  const x2 = x1 + lado * Math.sin(rad(a1 + a2)) * l2;
  const y2 = y1 + Math.cos(rad(a1 + a2)) * l2;
  return { d: `M${x} ${y} L${x1} ${y1} L${x2} ${y2}`, fim: [x2, y2] as [number, number] };
}

function geometria(p: PessoaProps) {
  const H = p.H;
  const r = H * 0.068;
  const sw = H * (p.ombro ?? 0.115);
  const hw = H * 0.085;
  const topo = -H;
  const cabY = topo + r;
  const shY = topo + 2.55 * r;
  const hipY = -0.47 * H;
  const pose: Required<Pose> = { bracoE: [10, 6], bracoD: [10, 6], pernaE: [3, 0], pernaD: [3, 0], cabeca: 0, ...p.pose };
  const bw = H * 0.046;
  const be = membro(-sw + bw * 0.45, shY + bw * 0.55, H * 0.19, H * 0.17, pose.bracoE, -1);
  const bd = membro(sw - bw * 0.45, shY + bw * 0.55, H * 0.19, H * 0.17, pose.bracoD, 1);
  const pe = membro(-hw * 0.5, hipY, H * 0.245, H * 0.225, pose.pernaE, -1);
  const pd = membro(hw * 0.5, hipY, H * 0.245, H * 0.225, pose.pernaD, 1);
  return { H, r, sw, hw, topo, cabY, shY, hipY, pose, bw, lw: H * 0.06, be, bd, pe, pd };
}

const Corpo: React.FC<{ p: PessoaProps; cor: string }> = ({ p, cor }) => {
  const g = geometria(p);
  const { H, r, sw, hw, topo, cabY, shY, hipY, bw, lw } = g;
  const linha = { stroke: cor, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, fill: "none" };
  const tronco = `M${-sw} ${shY + r * 0.6} Q${-sw} ${shY} ${-sw + r * 0.7} ${shY} L${sw - r * 0.7} ${shY} Q${sw} ${shY} ${sw} ${shY + r * 0.6} L${hw} ${hipY + H * 0.02} L${-hw} ${hipY + H * 0.02} Z`;
  const roupa = {
    casaco: `M${-sw * 0.98} ${shY + r * 0.6} L${-hw * 1.95} ${-0.19 * H} Q0 ${-0.175 * H} ${hw * 1.95} ${-0.19 * H} L${sw * 0.98} ${shY + r * 0.6} Z`,
    jaqueta: `M${-sw} ${shY + r * 0.6} L${-hw * 1.25} ${hipY + H * 0.05} L${hw * 1.25} ${hipY + H * 0.05} L${sw} ${shY + r * 0.6} Z`,
    vestido: `M${-hw} ${-0.56 * H} L${-0.17 * H} ${-0.25 * H} Q0 ${-0.235 * H} ${0.17 * H} ${-0.25 * H} L${hw} ${-0.56 * H} Z`,
    moletom: `M${-sw * 1.06} ${shY + r * 0.7} L${-hw * 1.3} ${hipY + H * 0.06} L${hw * 1.3} ${hipY + H * 0.06} L${sw * 1.06} ${shY + r * 0.7} Z`,
    xale: `M${-sw * 1.12} ${shY + r * 0.4} L0 ${-0.5 * H} L${sw * 1.12} ${shY + r * 0.4} Z M${-hw * 1.1} ${hipY} L${-0.15 * H} ${-0.06 * H} L${0.15 * H} ${-0.06 * H} L${hw * 1.1} ${hipY} Z`,
  }[p.roupa ?? "jaqueta"];
  const cima = (
    <g transform={`rotate(${p.curvado ?? 0} 0 ${hipY})`}>
      <path d={g.be.d} {...linha} strokeWidth={bw} />
      <circle cx={g.be.fim[0]} cy={g.be.fim[1]} r={bw * 0.62} fill={cor} />
      <path d={tronco} fill={cor} />
      <path d={roupa} fill={cor} />
      {p.roupa === "casaco" && ( // gola levantada
        <path d={`M${-r * 1.05} ${shY + r * 0.2} L${-r * 0.55} ${shY - r * 1.0} L${-r * 0.1} ${shY + r * 0.1} Z M${r * 1.05} ${shY + r * 0.2} L${r * 0.55} ${shY - r * 1.0} L${r * 0.1} ${shY + r * 0.1} Z`} fill={cor} />
      )}
      <g transform={`rotate(${g.pose.cabeca} 0 ${shY})`}>
        <rect x={-r * 0.36} y={cabY + r * 0.6} width={r * 0.72} height={shY - cabY} fill={cor} />
        {p.roupa === "moletom" && <ellipse cx={0} cy={cabY + r * 0.3} rx={r * 1.38} ry={r * 1.32} fill={cor} />}
        <ellipse cx={0} cy={cabY} rx={r * 0.86} ry={r} fill={cor} />
        {p.cabelo === "curto" && <ellipse cx={0} cy={cabY - r * 0.25} rx={r * 0.95} ry={r * 0.85} fill={cor} />}
        {p.cabelo === "longo" && (
          <>
            <ellipse cx={0} cy={cabY - r * 0.1} rx={r * 1.05} ry={r * 1.1} fill={cor} />
            <rect x={-r * 1.08} y={cabY} width={r * 0.5} height={shY - cabY + r * 1.6} rx={r * 0.25} fill={cor} />
            <rect x={r * 0.58} y={cabY} width={r * 0.5} height={shY - cabY + r * 1.6} rx={r * 0.25} fill={cor} />
          </>
        )}
        {p.cabelo === "coque" && <circle cx={r * 0.15} cy={topo - r * 0.15} r={r * 0.45} fill={cor} />}
        {p.cabelo === "chuquinhas" && (
          <>
            <circle cx={-r * 1.08} cy={cabY - r * 0.25} r={r * 0.45} fill={cor} />
            <circle cx={r * 1.08} cy={cabY - r * 0.25} r={r * 0.45} fill={cor} />
          </>
        )}
        {p.chapeu && (
          <>
            <ellipse cx={0} cy={topo + r * 0.55} rx={r * 1.8} ry={r * 0.24} fill={cor} />
            <path d={`M${-r * 0.88} ${topo + r * 0.55} L${-r * 0.78} ${topo - r * 0.55} Q0 ${topo - r * 0.9} ${r * 0.78} ${topo - r * 0.55} L${r * 0.88} ${topo + r * 0.55} Z`} fill={cor} />
          </>
        )}
      </g>
      <path d={g.bd.d} {...linha} strokeWidth={bw} />
      <circle cx={g.bd.fim[0]} cy={g.bd.fim[1]} r={bw * 0.62} fill={cor} />
    </g>
  );
  return (
    <g>
      <path d={g.pe.d} {...linha} strokeWidth={lw} />
      <path d={g.pd.d} {...linha} strokeWidth={lw} />
      <ellipse cx={g.pe.fim[0] - lw * 0.3} cy={g.pe.fim[1] - lw * 0.15} rx={lw * 0.85} ry={lw * 0.42} fill={cor} />
      <ellipse cx={g.pd.fim[0] + lw * 0.3} cy={g.pd.fim[1] - lw * 0.15} rx={lw * 0.85} ry={lw * 0.42} fill={cor} />
      {cima}
    </g>
  );
};

export const Pessoa: React.FC<PessoaProps> = (p) => {
  const g = geometria(p);
  const rot = (pt: [number, number]) => {
    // posição da mão depois da inclinação do tronco
    const a = rad(p.curvado ?? 0);
    const dx = pt[0], dy = pt[1] - g.hipY;
    return [dx * Math.cos(a) - dy * Math.sin(a), g.hipY + dx * Math.sin(a) + dy * Math.cos(a)];
  };
  const [ex, ey] = rot(g.be.fim);
  const [dx, dy] = rot(g.bd.fim);
  return (
    <g>
      <g transform="translate(-4 -4)" opacity={0.75}>
        <Corpo p={p} cor={p.contraluz ?? COR.contraluz} />
      </g>
      <Corpo p={p} cor={COR.silhueta} />
      {p.maoE && <g transform={`translate(${ex} ${ey})`}>{p.maoE}</g>}
      {p.maoD && <g transform={`translate(${dx} ${dy})`}>{p.maoD}</g>}
    </g>
  );
};

// O Vulto: a entidade da série. Alto, magro demais, braços compridos, some na névoa, olhos acesos.
export const Vulto: React.FC<{ H: number; inclina?: number; olhos?: boolean }> = ({ H, inclina = 6, olhos = true }) => {
  const r = H * 0.045;
  const cabY = -H + r * 1.2;
  const shY = -H * 0.83;
  const sw = H * 0.075;
  const linha = { stroke: COR.silhueta, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, fill: "none" };
  const braco = (lado: 1 | -1) => {
    const m = membro(lado * sw * 0.8, shY + r * 0.4, H * 0.27, H * 0.26, [6, 4], lado);
    const [x, y] = m.fim;
    const dedos = [-14, 0, 14].map((a) => `M${x} ${y} l${lado * Math.sin(rad(a + 8)) * H * 0.07} ${Math.cos(rad(a + 8)) * H * 0.07}`).join(" ");
    return <path d={`${m.d} ${dedos}`} {...linha} strokeWidth={H * 0.018} />;
  };
  const corpo = (cor: string) => (
    <g>
      <path d={`M${-sw} ${shY + r * 0.3} Q${-sw * 1.05} ${shY - r * 0.4} ${-sw * 0.3} ${shY - r * 0.5} L${sw * 0.3} ${shY - r * 0.5} Q${sw * 1.05} ${shY - r * 0.4} ${sw} ${shY + r * 0.3} L${sw * 0.55} ${-H * 0.05} L${-sw * 0.55} ${-H * 0.05} Z`} fill={cor} mask="url(#mascaraSumir)" />
      <g transform={`rotate(${inclina} 0 ${shY})`}>
        <rect x={-r * 0.3} y={cabY + r * 0.5} width={r * 0.6} height={shY - cabY} fill={cor} />
        <ellipse cx={0} cy={cabY} rx={r * 0.85} ry={r * 1.2} fill={cor} />
      </g>
    </g>
  );
  return (
    <g>
      <g transform="translate(-3 -3)" opacity={0.6}>{corpo(COR.contraluz)}</g>
      {braco(-1)}
      {braco(1)}
      {corpo(COR.silhueta)}
      {olhos && (
        <g transform={`rotate(${inclina} 0 ${shY})`}>
          <circle cx={0} cy={cabY - r * 0.1} r={r * 2.2} fill="url(#brilhoAmbar)" opacity={0.55} />
          <ellipse cx={-r * 0.34} cy={cabY - r * 0.12} rx={r * 0.17} ry={r * 0.09} fill="#fff4dc" />
          <ellipse cx={r * 0.34} cy={cabY - r * 0.12} rx={r * 0.17} ry={r * 0.09} fill="#fff4dc" />
        </g>
      )}
    </g>
  );
};
