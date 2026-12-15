import React, { useId } from "react";
import { Nuvem, TINTA } from "./arte";
import { BALOO } from "./fonte";
import { tom } from "./gente";

// Cenários da v2 (13/12/2026): profundidade de ilustração. Fundo desfocado + personagem nítido na frente, luz que entra,
// cantos escurecidos (vinheta) e degradês nas superfícies. Tudo 2D (SVG), sem imagem de terceiros.

/** Camada de fundo desfocada (profundidade de campo). */
export const Desfoque: React.FC<{ r?: number; children: React.ReactNode }> = ({ r = 7, children }) => {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  return (
    <g>
      <defs>
        <filter id={`d${id}`} x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation={r} /></filter>
      </defs>
      <g filter={`url(#d${id})`}>{children}</g>
    </g>
  );
};

/** Luz entrando (mancha clara suave) e vinheta escura nas bordas: por cima da cena. */
export const LuzVinheta: React.FC<{ lx?: number; ly?: number; cor?: string; forca?: number; vinheta?: number }> = ({ lx = 760, ly = 600, cor = "#fff3c4", forca = 0.35, vinheta = 0.5 }) => {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  return (
    <g pointerEvents="none">
      <defs>
        <radialGradient id={`l${id}`} cx={lx} cy={ly} r={700} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={cor} stopOpacity={forca} />
          <stop offset="1" stopColor={cor} stopOpacity={0} />
        </radialGradient>
        <radialGradient id={`v${id}`} cx={540} cy={900} r={1250} gradientUnits="userSpaceOnUse">
          <stop offset="0.55" stopColor="#0b0812" stopOpacity={0} />
          <stop offset="1" stopColor="#0b0812" stopOpacity={vinheta} />
        </radialGradient>
      </defs>
      <rect x={-100} y={-100} width={1280} height={2120} fill={`url(#l${id})`} />
      <rect x={-100} y={-100} width={1280} height={2120} fill={`url(#v${id})`} />
    </g>
  );
};

/** Degradê vertical para preencher superfícies (fuselagem, parede, chão). Devolve [defs, url]. */
export const useDegrade = (cima: string, baixo: string): [React.ReactNode, string] => {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  return [
    <linearGradient key={id} id={`g${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={cima} /><stop offset="1" stopColor={baixo} /></linearGradient>,
    `url(#g${id})`,
  ];
};

/** Cabine de avião vista de lado: parede curva, bagageiros, janelas e poltronas. */
export const Cabine: React.FC<{ janela: "oval" | "quadrada"; t: number; anos50?: boolean }> = ({ janela, t, anos50 }) => {
  const [g1, parede] = useDegrade(anos50 ? "#d2b98c" : "#d9d2c4", anos50 ? "#9c8458" : "#a99f8c");
  const [g2, chao] = useDegrade(anos50 ? "#7a3b2e" : "#3e4a66", anos50 ? "#4a2018" : "#232a3d");
  const poltrona = anos50 ? "#2f6f73" : "#3f6fae";
  return (
    <g>
      <defs>{g1}{g2}</defs>
      <rect x={-100} y={-100} width={1280} height={2120} fill={parede} />
      <path d="M-100 140 Q540 60 1180 140 L1180 330 Q540 270 -100 330 Z" fill={tom(anos50 ? "#d2b98c" : "#d9d2c4", 0.15)} stroke={TINTA} strokeWidth={6} />
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <rect x={-60 + i * 330} y={170} width={300} height={110} rx={18} fill={tom(anos50 ? "#d2b98c" : "#d9d2c4", 0.25)} stroke={TINTA} strokeWidth={5} />
          <circle cx={240 + i * 330 - 60} cy={250} r={8} fill={TINTA} opacity={0.5} />
        </g>
      ))}
      {[-120, 230, 580, 930].map((x, i) => (
        <g key={x}>
          <rect x={x - 70} y={480} width={140} height={janela === "oval" ? 200 : 170} rx={janela === "oval" ? 70 : 12} fill="#e8e2d6" stroke={TINTA} strokeWidth={6} />
          <rect x={x - 50} y={500} width={100} height={janela === "oval" ? 160 : 130} rx={janela === "oval" ? 50 : 6} fill="#7fc3f2" />
          <ellipse cx={x + ((t * 60 + i * 40) % 100) - 50} cy={560} rx={34} ry={14} fill="#fff" opacity={0.85} />
        </g>
      ))}
      <rect x={-100} y={1500} width={1280} height={520} fill={chao} />
      {[-160, 200, 560, 920].map((x) => (
        <g key={x}>
          <path d={`M${x} 1500 L${x} 1040 Q${x} 960 ${x + 80} 960 L${x + 170} 960 Q${x + 230} 960 ${x + 230} 1040 L${x + 230} 1500 Z`} fill={poltrona} stroke={TINTA} strokeWidth={8} />
          <rect x={x + 30} y={975} width={170} height={70} rx={24} fill="#e9eef5" opacity={0.9} />
          <path d={`M${x + 20} 1080 L${x + 20} 1460`} stroke={tom(poltrona, 0.25)} strokeWidth={14} strokeLinecap="round" opacity={0.6} />
        </g>
      ))}
    </g>
  );
};

/** Hangar dos anos 50: teto em arco com vigas, lâmpadas e piso com reflexo. */
export const Hangar: React.FC<{ t: number }> = ({ t }) => {
  const [g1, parede] = useDegrade("#3d4a5a", "#6b7887");
  const [g2, chao] = useDegrade("#7c8794", "#4a5360");
  return (
    <g>
      <defs>{g1}{g2}</defs>
      <rect x={-100} y={-100} width={1280} height={2120} fill={parede} />
      <path d="M-100 700 Q540 120 1180 700" stroke="#2a3340" strokeWidth={40} fill="none" />
      {Array.from({ length: 9 }, (_, i) => -100 + i * 160).map((x) => <line key={x} x1={x} y1={700 - Math.sin(((x + 100) / 1280) * Math.PI) * 480} x2={x} y2={1300} stroke="#2a3340" strokeWidth={10} opacity={0.6} />)}
      {[180, 540, 900].map((x, i) => (
        <g key={x}>
          <line x1={x} y1={260} x2={x} y2={420} stroke="#2a3340" strokeWidth={5} />
          <path d={`M${x - 50} 470 L${x - 30} 420 L${x + 30} 420 L${x + 50} 470 Z`} fill="#2a3340" />
          <ellipse cx={x} cy={472} rx={36} ry={10} fill="#fff1b8" opacity={0.85 + 0.1 * Math.sin(t * 3 + i)} />
          <path d={`M${x - 50} 470 L${x - 220} 1300 L${x + 220} 1300 L${x + 50} 470 Z`} fill="#fff1b8" opacity={0.07} />
        </g>
      ))}
      <rect x={-100} y={1300} width={1280} height={720} fill={chao} />
      {[0, 1, 2, 3, 4].map((i) => <line key={i} x1={-100} y1={1360 + i * 120} x2={1180} y2={1360 + i * 120} stroke="#000" strokeWidth={4} opacity={0.12} />)}
    </g>
  );
};

/** Mar com brilho e céu de fim de tarde. */
export const Mar: React.FC<{ t: number; horizonte?: number }> = ({ t, horizonte = 1050 }) => {
  const [g1, ceu] = useDegrade("#3a5f8a", "#f0b27a");
  const [g2, agua] = useDegrade("#2f6f9a", "#123a5a");
  return (
    <g>
      <defs>{g1}{g2}</defs>
      <rect x={-100} y={-100} width={1280} height={horizonte + 100} fill={ceu} />
      <circle cx={760} cy={horizonte - 60} r={110} fill="#ffd9a0" opacity={0.85} />
      <rect x={-100} y={horizonte} width={1280} height={2020 - horizonte} fill={agua} />
      {Array.from({ length: 14 }, (_, i) => (
        <path key={i} d={`M${((i * 173 + t * 60) % 1300) - 110} ${horizonte + 60 + (i % 7) * 120} q40 -14 80 0`} stroke="#9cc9ef" strokeWidth={8} fill="none" opacity={0.6} />
      ))}
      <rect x={700} y={horizonte} width={120} height={500} fill="#ffd9a0" opacity={0.18} />
    </g>
  );
};

/** Jornal girando com a manchete (jornal genérico, sem nome real). */
export const Jornal: React.FC<{ t: number; titulo: string[] }> = ({ t, titulo }) => {
  const k = Math.min(1, t / 0.6);
  const e = 1 - Math.pow(1 - k, 3);
  return (
    <g transform={`translate(540 860) rotate(${(1 - e) * 540 - 4}) scale(${0.2 + 0.8 * e})`}>
      <rect x={-400} y={-520} width={800} height={1040} fill="#f2ead8" stroke={TINTA} strokeWidth={12} />
      <text x={0} y={-410} textAnchor="middle" fontFamily={BALOO} fontWeight={800} fontSize={86} fill={TINTA}>DIÁRIO DO AR</text>
      <line x1={-360} y1={-380} x2={360} y2={-380} stroke={TINTA} strokeWidth={6} />
      <text x={-360} y={-345} fontFamily={BALOO} fontWeight={600} fontSize={30} fill={TINTA}>1954</text>
      {titulo.map((l, i) => <text key={i} x={0} y={-240 + i * 112} textAnchor="middle" fontFamily={BALOO} fontWeight={800} fontSize={104} fill="#8a1f1f">{l}</text>)}
      <rect x={-360} y={40} width={330} height={260} fill="#c9bfa9" stroke={TINTA} strokeWidth={5} />
      <path d="M-330 240 L-200 130 L-60 220" stroke={TINTA} strokeWidth={8} fill="none" />
      {Array.from({ length: 9 }, (_, i) => <rect key={i} x={20} y={50 + i * 34} width={340 - (i % 3) * 40} height={14} fill="#a89f8c" />)}
      {Array.from({ length: 4 }, (_, i) => <rect key={i} x={-360} y={330 + i * 34} width={720 - (i % 2) * 120} height={14} fill="#a89f8c" />)}
    </g>
  );
};

/** Balão de festa enchendo (para "a cabine incha como um balão"), preso na mão. */
export const Balao: React.FC<{ s: number }> = ({ s }) => (
  <g>
    <path d={`M0 0 Q${-6} ${-40} 0 ${-80}`} stroke={TINTA} strokeWidth={0.8} fill="none" />
    <g transform={`translate(0 ${-80 - 26 * s}) scale(${s})`}>
      <ellipse cx={0} cy={0} rx={22} ry={27} fill="#e8473a" stroke={TINTA} strokeWidth={2} />
      <ellipse cx={-7} cy={-9} rx={5} ry={8} fill="#fff" opacity={0.45} />
      <path d="M-4 27 L4 27 L0 32 Z" fill="#e8473a" stroke={TINTA} strokeWidth={1.5} />
    </g>
  </g>
);

/** Vareta de apontar (para segurar na mão). */
export const Vareta: React.FC = () => <line x1={0} y1={0} x2={30} y2={-34} stroke="#7a4a2a" strokeWidth={2.2} strokeLinecap="round" />;

/** Lupa de mão pequena (para segurar). */
export const LupaMao: React.FC = () => (
  <g>
    <line x1={0} y1={0} x2={8} y2={-10} stroke="#7a4a2a" strokeWidth={3} strokeLinecap="round" />
    <circle cx={14} cy={-17} r={8} fill="#cfe9ff" fillOpacity={0.5} stroke={TINTA} strokeWidth={2} />
  </g>
);

/** Mãos grandes (close) segurando as pontas de algo, para o clipe dobrando. */
export const MaoGrande: React.FC<{ x: number; y: number; ang: number; flip?: boolean; pele?: string }> = ({ x, y, ang, flip, pele = "#f0c49a" }) => {
  const [g, url] = useDegrade(tom(pele, 0.2), tom(pele, -0.2));
  return (
    <g transform={`translate(${x} ${y}) rotate(${ang}) scale(${flip ? -1 : 1} 1)`}>
      <defs>{g}</defs>
      <rect x={-260} y={-70} width={220} height={140} rx={40} fill="#3f7fbf" stroke={TINTA} strokeWidth={10} />
      <path d="M-60 -80 Q40 -100 70 -40 Q90 0 70 40 Q40 100 -60 80 Z" fill={url} stroke={TINTA} strokeWidth={10} />
      {[-40, -12, 16].map((yy) => <path key={yy} d={`M40 ${yy} Q90 ${yy + 4} 95 ${yy + 18}`} stroke={TINTA} strokeWidth={8} fill="none" strokeLinecap="round" />)}
      <path d="M-10 -78 Q30 -130 70 -110" stroke={TINTA} strokeWidth={30} fill="none" strokeLinecap="round" />
      <path d="M-10 -78 Q30 -130 70 -110" stroke={tom(pele, 0.1)} strokeWidth={18} fill="none" strokeLinecap="round" />
    </g>
  );
};

/** Esqueleto do avião sendo remontado com os pedaços achados no mar. */
export const Remontagem: React.FC<{ t: number }> = ({ t }) => {
  const pecas = [[-380, -40], [-250, -40], [-120, -40], [10, -40], [140, -40], [270, -40], [-320, 20], [-190, 20], [-60, 20], [70, 20], [200, 20]];
  return (
    <g transform="translate(540 1000)">
      {Array.from({ length: 12 }, (_, i) => <ellipse key={i} cx={-420 + i * 75} cy={0} rx={14} ry={90} fill="none" stroke="#3a4350" strokeWidth={8} />)}
      <line x1={-460} y1={-80} x2={420} y2={-80} stroke="#3a4350" strokeWidth={8} />
      <line x1={-460} y1={80} x2={420} y2={80} stroke="#3a4350" strokeWidth={8} />
      {pecas.map(([px, py], i) => {
        const chegou = Math.min(1, Math.max(0, (t - i * 0.12) / 0.35));
        return chegou > 0 ? (
          <path key={i} d={`M${px} ${py} l120 4 l-6 54 l-118 -6 Z`} fill="#b8bec7" stroke={TINTA} strokeWidth={5} opacity={chegou} transform={`translate(0 ${(1 - chegou) * -200})`} />
        ) : null;
      })}
      {[-300, -40, 220].map((x) => <rect key={x} x={x} y={-30} width={40} height={40} rx={4} fill="#5a7d99" stroke={TINTA} strokeWidth={5} opacity={Math.min(1, t / 1.2)} />)}
      {[-440, 400].map((x) => <line key={x} x1={x} y1={90} x2={x} y2={300} stroke="#3a4350" strokeWidth={14} />)}
    </g>
  );
};

/** Bandeirinhas de festa (inauguração do jato). */
export const Bandeirinhas: React.FC<{ y: number; t: number }> = ({ y, t }) => (
  <g>
    <path d={`M-60 ${y} Q540 ${y + 120} 1140 ${y}`} stroke={TINTA} strokeWidth={5} fill="none" />
    {Array.from({ length: 14 }, (_, i) => {
      const x = -40 + i * 86, yy = y + Math.sin((i / 13) * Math.PI) * 60;
      const cores = ["#e8473a", "#ffd23f", "#3f8fd9", "#f4f1e8"];
      return <path key={i} d={`M${x - 26} ${yy} L${x + 26} ${yy} L${x} ${yy + 60 + Math.sin(t * 6 + i) * 6} Z`} fill={cores[i % 4]} stroke={TINTA} strokeWidth={4} />;
    })}
  </g>
);

/** Linhas de velocidade (voando rápido). */
export const Velocidade: React.FC<{ t: number }> = ({ t }) => (
  <g opacity={0.5}>
    {Array.from({ length: 10 }, (_, i) => {
      const y = 300 + i * 150, x = 1200 - ((t * 1400 + i * 260) % 1700);
      return <line key={i} x1={x} y1={y} x2={x + 260} y2={y} stroke="#fff" strokeWidth={8} strokeLinecap="round" />;
    })}
  </g>
);

// ---------- Câmera que viaja (14/12/2026, referência: canal "eu te falo") ----------
// Mundo rico + boneco simples + câmera andando com profundidade. Camadas com "prof" de 0 (longe, quase parada) a 1 (perto,
// passa rápido e borra no sentido do movimento). Sem zoom brusco: o movimento é contínuo e suave.

/** Travelling lateral: cada camada anda vx·t·prof px e as de perto ganham borrão horizontal (motion blur). */
export const Viagem: React.FC<{ t: number; vx: number; camadas: { prof: number; no: React.ReactNode }[] }> = ({ t, vx, camadas }) => {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  return (
    <g>
      <defs>
        {camadas.map((c, i) => (
          <filter key={i} id={`m${id}${i}`} x="-20%" y="-5%" width="140%" height="110%"><feGaussianBlur stdDeviation={`${Math.abs(vx) * c.prof * c.prof * 0.04} 0`} /></filter>
        ))}
      </defs>
      {camadas.map((c, i) => {
        const dx = -((vx * t * c.prof) % 2160);
        return (
          <g key={i} filter={c.prof > 0.4 ? `url(#m${id}${i})` : undefined}>
            <g transform={`translate(${dx} 0)`}>{c.no}</g>
            <g transform={`translate(${dx + (vx > 0 ? 2160 : -2160)} 0)`}>{c.no}</g>
          </g>
        );
      })}
    </g>
  );
};

/** Estrada em perspectiva com a câmera andando para a frente: faixas e postes vêm na direção de quem assiste. */
export const EstradaViagem: React.FC<{ t: number; vel?: number; ceu?: [string, string]; campo?: string }> = ({ t, vel = 1, ceu = ["#3d8fe0", "#cfe6f7"], campo = "#d9b45c" }) => {
  const [g1, cu] = useDegrade(ceu[0], ceu[1]);
  const [g2, asf] = useDegrade("#4a4f5a", "#2e323a");
  const H = 900; // horizonte
  const fase = (t * vel * 1.4) % 1;
  const prof = (k: number) => Math.pow(k, 2.2); // 0 = horizonte, 1 = perto da câmera
  return (
    <g>
      <defs>{g1}{g2}</defs>
      <rect x={-100} y={-100} width={1280} height={H + 100} fill={cu} />
      {[0, 1, 2].map((i) => <Nuvem key={i} x={((i * 430 + t * 20) % 1400) - 150} y={360 + i * 150} s={1.3 - i * 0.25} op={0.9} />)}
      <rect x={-100} y={H} width={1280} height={1120} fill={campo} />
      {Array.from({ length: 8 }, (_, i) => {
        const k = prof(((i / 8) + fase) % 1), y = H + k * 1100;
        return <rect key={`c${i}`} x={-100} y={y} width={1280} height={12 + k * 60} fill={tom(campo, -0.12)} opacity={0.5} />;
      })}
      <path d={`M528 ${H} L552 ${H} L1010 2020 L70 2020 Z`} fill={asf} />
      <path d={`M528 ${H} L70 2020 M552 ${H} L1010 2020`} stroke="#f4f1e8" strokeWidth={10} />
      {Array.from({ length: 7 }, (_, i) => {
        const k = prof(((i / 7) + fase) % 1), y = H + k * 1100, w = 3 + k * 30, h = 6 + k * 170;
        return <rect key={`f${i}`} x={540 - w / 2} y={y} width={w} height={h} fill="#f4f1e8" />;
      })}
      {Array.from({ length: 6 }, (_, i) => {
        const k = prof(((i / 6) + fase) % 1), y = H + k * 1100;
        return [-1, 1].map((l) => {
          const x = 540 + l * (60 + k * 560), alt = 30 + k * 760;
          return <g key={`p${i}${l}`} opacity={Math.min(1, k * 4)}><line x1={x} y1={y} x2={x} y2={y - alt} stroke="#3a3f48" strokeWidth={2 + k * 18} /><line x1={x} y1={y - alt} x2={x - l * (8 + k * 90)} y2={y - alt} stroke="#3a3f48" strokeWidth={2 + k * 14} /><circle cx={x - l * (8 + k * 90)} cy={y - alt + 4 + k * 14} r={3 + k * 20} fill="#ffe9a8" /></g>;
        });
      })}
    </g>
  );
};
