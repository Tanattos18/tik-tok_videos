import React from "react";
import { interpolate } from "remotion";
import { mola, MOLAS } from "./anima";
import { Cabeca, Controle } from "./personagens";

// Camada de interface: legenda, título, barra dos 5 dias, carimbo do dia, enquete, contagem, ranking, comentário.
// Tudo entre y = 168 e y = 1330 (área segura do 9:16).
const T = "#2a1d2e";
export const FONTE = "Lilita One";
const contorno = { stroke: T, strokeWidth: 16, paintOrder: "stroke" as const, strokeLinejoin: "round" as const };

export type Pal = { text: string; start: number; end: number };
export type Fala = { i: number; quem: string; texto: string; ini: number; fim: number; palavras: Pal[] };

const DESTAQUE = new Set(
  "VÓ VIDEOGAME DIA UM DOIS TRÊS QUATRO CINCO CONTROLE CABEÇA BAIXO TELEVISÃO FASE ERROU FEIO DIFÍCIL CROCHÊ GATO NOVELO FERA CHEFÃO ÓCULOS ALMOÇOU AMIGO SERVIDOR BENÇA MANHÃ DORMIR PARTIDINHA CASTIGO NETO COMENTA BÊNÇÃO APOSTA".split(" "),
);
const limpa = (s: string) => s.toUpperCase().replace(/[^A-ZÀ-Ú]/g, "");

/** Junta as palavras em blocos de 1 a 2 (curtas andam juntas), cada bloco do início da 1ª palavra até o próximo bloco. */
export const blocos = (falas: Fala[]) => {
  const out: { de: number; ate: number; palavras: string[] }[] = [];
  for (const f of falas) {
    let atual: { de: number; ate: number; palavras: string[] } | null = null;
    f.palavras.forEach((p, j) => {
      const ant = j ? f.palavras[j - 1].text : "";
      const pausa = j ? p.start - f.palavras[j - 1].end : 0;
      const junta = atual && atual.palavras.length < 2 && pausa < 0.12 && !/[.,!?:]$/.test(ant) && (limpa(p.text).length <= 3 || limpa(atual.palavras[0]).length <= 3) && limpa(atual.palavras[0]).length + limpa(p.text).length <= 10;
      if (!junta) {
        if (atual) out.push(atual);
        atual = { de: p.start, ate: p.end, palavras: [p.text] };
      } else if (atual) {
        atual.palavras.push(p.text);
        atual.ate = p.end;
      }
      if (j === f.palavras.length - 1 && atual) {
        atual.ate = f.fim + 0.12;
        out.push(atual);
        atual = null;
      }
    });
  }
  for (let i = 0; i < out.length - 1; i++) out[i].ate = Math.min(out[i + 1].de, Math.max(out[i].ate, out[i + 1].de - 0.05));
  return out;
};

export const Legenda: React.FC<{ t: number; bs: ReturnType<typeof blocos>; y?: number }> = ({ t, bs, y = 1250 }) => {
  const b = bs.find((q) => t >= q.de && t < q.ate);
  if (!b) return null;
  const k = mola(t, b.de, MOLAS.susto);
  const s = 0.6 + 0.4 * k;
  return (
    <g transform={`translate(540 ${y}) scale(${s})`}>
      <text x={0} y={0} textAnchor="middle" fontFamily={FONTE} fontSize={112} {...contorno}>
        {b.palavras.map((p, i) => (
          <tspan key={i} fill={DESTAQUE.has(limpa(p)) ? "#ffe14d" : "#fff"} dx={i ? 24 : 0}>
            {p.toUpperCase().replace(/[.,!?:]/g, "")}
          </tspan>
        ))}
      </text>
    </g>
  );
};

/** Título (é a capa): aparece no 1º quadro e volta no fim para emendar o loop. */
export const Titulo: React.FC<{ t: number; ate: number; volta: number }> = ({ t, ate, volta }) => {
  const vis = t < ate ? 1 - interpolate(t, [ate - 0.25, ate], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : t >= volta ? interpolate(t, [volta, volta + 0.3], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 0;
  if (vis <= 0) return null;
  return (
    <g opacity={vis} transform={`translate(540 ${250 - (1 - vis) * 40})`}>
      <rect x={-470} y={-90} width={940} height={250} rx={40} fill="#fff" stroke={T} strokeWidth={12} transform="rotate(-2)" />
      <text textAnchor="middle" fontFamily={FONTE} transform="rotate(-2)">
        <tspan x={0} y={0} fontSize={78} fill={T}>
          E SE SUA <tspan fill="#e8334a">VÓ</tspan>
        </tspan>
        <tspan x={0} y={100} fontSize={70} fill="#7b3fe4">
          JOGASSE VIDEOGAME?
        </tspan>
      </text>
    </g>
  );
};

const NOMES = ["UM", "DOIS", "TRÊS", "QUATRO", "CINCO"];
const CORES = ["#3ddc97", "#4dabff", "#b46bff", "#ffb020", "#ff4d6d"];

/** Barra dos 5 dias no topo: o espectador acompanha a escalada. */
export const BarraDias: React.FC<{ t: number; dias: number[]; de: number; ate: number }> = ({ t, dias, de, ate }) => {
  if (t < de || t > ate) return null;
  const atual = dias.filter((d) => t >= d).length;
  const ent = mola(t, de, MOLAS.rapida);
  return (
    <g transform={`translate(540 ${210 - (1 - ent) * 160})`}>
      {dias.map((d, i) => {
        const on = i < atual;
        const pop = on ? mola(t, d, MOLAS.susto) : 0;
        const x = (i - 2) * 178;
        return (
          <g key={i} transform={`translate(${x} 0) scale(${1 + 0.25 * Math.sin(Math.PI * Math.min(1, pop))})`}>
            <rect x={-80} y={-44} width={160} height={88} rx={44} fill={on ? CORES[i] : "#ffffff"} fillOpacity={on ? 1 : 0.55} stroke={T} strokeWidth={8} />
            <text x={0} y={18} textAnchor="middle" fontFamily={FONTE} fontSize={46} fill={on ? "#fff" : T} {...(on ? { stroke: T, strokeWidth: 8, paintOrder: "stroke" as const } : {})}>
              {`DIA ${i + 1}`}
            </text>
          </g>
        );
      })}
    </g>
  );
};

/** Carimbo de estrela "DIA UM" que entra girando. */
export const Carimbo: React.FC<{ t: number; em: number; dia: number }> = ({ t, em, dia }) => {
  if (t < em || t > em + 1.15) return null;
  const k = mola(t, em, MOLAS.susto);
  const sai = interpolate(t, [em + 0.95, em + 1.15], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const pts = Array.from({ length: 28 }, (_, i) => {
    const r = i % 2 ? 300 : 380;
    const a = (i / 28) * Math.PI * 2;
    return `${Math.cos(a) * r},${Math.sin(a) * r}`;
  }).join(" ");
  return (
    <g transform={`translate(540 760) rotate(${(1 - k) * -40 - 6}) scale(${k * sai})`}>
      <polygon points={pts} fill={CORES[dia]} stroke={T} strokeWidth={14} strokeLinejoin="round" />
      <text x={0} y={-30} textAnchor="middle" fontFamily={FONTE} fontSize={120} fill="#fff" {...contorno}>
        DIA
      </text>
      <text x={0} y={110} textAnchor="middle" fontFamily={FONTE} fontSize={NOMES[dia].length > 4 ? 130 : 160} fill="#ffe14d" {...contorno}>
        {NOMES[dia]}
      </text>
    </g>
  );
};

/** Enquete "Ela passa do dia 1?": o dedo vota, as barras enchem. resultado = mostra que o NÃO errou. */
export const Enquete: React.FC<{ t: number; em: number; resultado?: boolean }> = ({ t, em, resultado }) => {
  const k = mola(t, em, MOLAS.rapida);
  const enche = interpolate(t, [em + 0.9, em + 2.2], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const ops = [
    { txt: "SIM", p: 38, cor: "#3ddc97" },
    { txt: "NÃO", p: 62, cor: "#ff4d6d" },
  ];
  const dedo = interpolate(t, [em + 0.3, em + 0.8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const toque = t > em + 0.8 && t < em + 1.0;
  return (
    <g transform={`translate(540 ${720 + (1 - k) * 900})`}>
      <rect x={-450} y={-300} width={900} height={620} rx={50} fill="#fff" stroke={T} strokeWidth={12} />
      <text x={0} y={-190} textAnchor="middle" fontFamily={FONTE} fontSize={70} fill={T}>
        {resultado ? "RESULTADO:" : "APOSTA AÍ!"}
      </text>
      <text x={0} y={-110} textAnchor="middle" fontFamily={FONTE} fontSize={58} fill="#7b3fe4">
        ELA PASSA DO DIA 1?
      </text>
      {ops.map((o, i) => {
        const y = -40 + i * 170;
        const ganhou = resultado && i === 0;
        return (
          <g key={i} transform={`translate(0 ${y})`}>
            <rect x={-390} y={0} width={780} height={130} rx={30} fill="#f1ecff" stroke={T} strokeWidth={8} />
            <rect x={-390} y={0} width={(780 * o.p * (resultado ? 1 : enche)) / 100} height={130} rx={30} fill={o.cor} opacity={0.9} />
            <text x={-350} y={88} fontFamily={FONTE} fontSize={70} fill={T}>
              {o.txt}
            </text>
            <text x={350} y={88} textAnchor="end" fontFamily={FONTE} fontSize={64} fill={T}>
              {Math.round(o.p * (resultado ? 1 : enche))}%
            </text>
            {ganhou ? (
              <g transform="translate(120 65)">
                <circle r={46} fill="#3ddc97" stroke={T} strokeWidth={7} />
                <path d="M-22 0 L-6 18 L24 -18" stroke="#fff" strokeWidth={12} fill="none" strokeLinecap="round" />
              </g>
            ) : null}
            {resultado && i === 1 ? <path d="M-380 65 L380 65" stroke={T} strokeWidth={14} strokeLinecap="round" /> : null}
          </g>
        );
      })}
      {!resultado ? (
        <g transform={`translate(${260 - dedo * 80} ${330 - dedo * 130}) scale(${toque ? 0.85 : 1})`}>
          <path d="M0 0 L0 -70 Q0 -84 14 -84 Q28 -84 28 -70 L28 -20 L60 -16 Q80 -12 78 10 L70 70 L10 70 Z" fill="#ffd2a8" stroke={T} strokeWidth={7} strokeLinejoin="round" />
          {toque ? <circle cx={14} cy={-90} r={40} fill="none" stroke="#fff" strokeWidth={8} /> : null}
        </g>
      ) : null}
    </g>
  );
};

/** Selo que cai e carimba (ERROU FEIO, ACHOU!, FASE COMPLETA...). */
export const Selo: React.FC<{ t: number; em: number; ate: number; txt: string; cor: string; x?: number; y?: number; rot?: number; tam?: number }> = ({ t, em, ate, txt, cor, x = 540, y = 760, rot = -8, tam = 110 }) => {
  if (t < em || t > ate) return null;
  const k = mola(t, em, MOLAS.susto);
  const w = txt.length * tam * 0.62 + 90;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${2.2 - 1.2 * k})`} opacity={Math.min(1, k * 2)}>
      <rect x={-w / 2} y={-tam * 0.85} width={w} height={tam * 1.45} rx={24} fill={cor} stroke={T} strokeWidth={12} />
      <text x={0} y={tam * 0.34} textAnchor="middle" fontFamily={FONTE} fontSize={tam} fill="#fff" {...contorno}>
        {txt}
      </text>
    </g>
  );
};

/** "KKKKK" e risadas que sobem (reação da plateia). */
export const Risadas: React.FC<{ t: number; em: number; ate: number; txt?: string }> = ({ t, em, ate, txt = "KKKK" }) => {
  if (t < em || t > ate) return null;
  return (
    <g>
      {[0, 1, 2, 3].map((i) => {
        const d = t - em - i * 0.18;
        if (d < 0) return null;
        const x = [190, 880, 260, 820][i];
        const y = 1100 - d * 260 - i * 60;
        return (
          <text key={i} x={x} y={y} textAnchor="middle" fontFamily={FONTE} fontSize={70 + (i % 2) * 16} fill={["#ffe14d", "#7fe0ff", "#ff9cd0", "#9dff8a"][i]} transform={`rotate(${i % 2 ? 10 : -10} ${x} ${y})`} {...contorno} opacity={Math.min(1, (ate - t) * 3)}>
            {txt}
          </text>
        );
      })}
    </g>
  );
};

/** Contagem 3, 2, 1 com anel. */
export const Contagem: React.FC<{ t: number; marcas: number[]; fim: number }> = ({ t, marcas, fim }) => {
  if (t < marcas[0] || t > fim) return null;
  const n = marcas.filter((m) => t >= m).length;
  const em = marcas[n - 1];
  const k = mola(t, em, MOLAS.susto);
  const prox = n < marcas.length ? marcas[n] : fim;
  const p = Math.min(1, (t - em) / (prox - em));
  const r = 150;
  return (
    <g transform={`translate(860 1040) scale(${0.5 + 0.5 * k})`}>
      <circle r={r} fill="#fff" stroke={T} strokeWidth={12} />
      <circle r={r - 18} fill="none" stroke="#ff4d6d" strokeWidth={22} strokeDasharray={`${2 * Math.PI * (r - 18) * (1 - p)} 9999`} transform="rotate(-90)" />
      <text x={0} y={58} textAnchor="middle" fontFamily={FONTE} fontSize={170} fill={T}>
        {4 - n}
      </text>
    </g>
  );
};

/** Faixa do desafio no topo ("ACHE O GATO!") com lupa. */
export const Desafio: React.FC<{ t: number; em: number; ate: number; txt: string }> = ({ t, em, ate, txt }) => {
  if (t < em || t > ate) return null;
  const k = mola(t, em, MOLAS.rapida);
  const pulsa = 1 + Math.sin(t * 10) * 0.03;
  return (
    <g transform={`translate(540 ${330 - (1 - k) * 300}) scale(${pulsa})`}>
      <rect x={-430} y={-85} width={860} height={170} rx={40} fill="#ffe14d" stroke={T} strokeWidth={12} />
      <g transform="translate(-340 0)">
        <circle cx={0} cy={-8} r={42} fill="#cfeeff" stroke={T} strokeWidth={12} />
        <path d="M30 24 L64 58" stroke={T} strokeWidth={18} strokeLinecap="round" />
      </g>
      <text x={50} y={34} textAnchor="middle" fontFamily={FONTE} fontSize={96} fill={T}>
        {txt}
      </text>
    </g>
  );
};

/** Troféu "VOCÊ É FERA". */
export const Trofeu: React.FC<{ t: number; em: number }> = ({ t, em }) => {
  const k = mola(t, em, MOLAS.susto);
  return (
    <g transform={`translate(540 760) scale(${k}) rotate(${Math.sin(t * 6) * 4})`}>
      {Array.from({ length: 12 }).map((_, i) => (
        <path key={i} d="M0 0 L-40 -560 L40 -560 Z" fill="#fff6a8" opacity={0.6} transform={`rotate(${i * 30 + t * 30})`} />
      ))}
      <path d="M-170 -260 L170 -260 L150 -60 Q130 60 0 80 Q-130 60 -150 -60 Z" fill="#ffc93c" stroke={T} strokeWidth={14} />
      <path d="M-160 -220 Q-290 -200 -250 -90 Q-220 -20 -140 -40" fill="none" stroke={T} strokeWidth={30} />
      <path d="M160 -220 Q290 -200 250 -90 Q220 -20 140 -40" fill="none" stroke={T} strokeWidth={30} />
      <path d="M-160 -220 Q-290 -200 -250 -90 Q-220 -20 -140 -40" fill="none" stroke="#ffc93c" strokeWidth={14} />
      <path d="M160 -220 Q290 -200 250 -90 Q220 -20 140 -40" fill="none" stroke="#ffc93c" strokeWidth={14} />
      <rect x={-40} y={80} width={80} height={90} fill="#ffc93c" stroke={T} strokeWidth={12} />
      <rect x={-140} y={170} width={280} height={80} rx={14} fill="#7b3fe4" stroke={T} strokeWidth={12} />
      <text x={0} y={-110} textAnchor="middle" fontFamily={FONTE} fontSize={110} fill="#fff" {...contorno}>
        FERA
      </text>
    </g>
  );
};

/** Prato de arroz e feijão (a arma secreta da vó). */
export const Prato: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={20} rx={170} ry={60} fill="#fff" stroke={T} strokeWidth={9} />
    <ellipse cx={0} cy={14} rx={130} ry={42} fill="#f3f1ea" />
    <path d="M-110 10 Q-90 -40 -30 -30 Q10 -40 20 0 Q-40 30 -110 10 Z" fill="#fffdf6" stroke={T} strokeWidth={6} />
    <path d="M10 0 Q30 -40 90 -26 Q130 -10 110 20 Q60 34 10 0 Z" fill="#5a2e1c" stroke={T} strokeWidth={6} />
    <path d="M-40 30 Q0 10 50 30 Q10 50 -40 30 Z" fill="#7cc94a" stroke={T} strokeWidth={5} />
    {[0, 1, 2].map((i) => (
      <path key={i} d={`M${-50 + i * 50} -50 q-14 -26 0 -52 q14 -26 0 -52`} stroke="#fff" strokeWidth={8} fill="none" opacity={0.7} />
    ))}
  </g>
);

/** Ranking do servidor: linhas entram em cascata, a vó no topo com coroa. */
export const Ranking: React.FC<{ t: number; em: number }> = ({ t, em }) => {
  const linhas = [
    { nome: "VÓ DIRCE", fas: "999.999", cor: "#ffc93c", av: "vo" },
    { nome: "ROCHÃO", fas: "12.480", cor: "#d9d4ff", av: "chefao" },
    { nome: "Pro_do_Pulo", fas: "9.102", cor: "#ffffff", av: "a1" },
    { nome: "NinjaBR_07", fas: "8.777", cor: "#ffffff", av: "a2" },
    { nome: "Caio (neto)", fas: "3", cor: "#ffffff", av: "neto" },
  ];
  return (
    <g>
      <g transform={`translate(540 ${430 - (1 - mola(t, em)) * 400})`}>
        <rect x={-440} y={-80} width={880} height={150} rx={34} fill="#ff4d6d" stroke={T} strokeWidth={12} />
        <text x={0} y={30} textAnchor="middle" fontFamily={FONTE} fontSize={78} fill="#fff" {...contorno}>
          TOP DO SERVIDOR
        </text>
      </g>
      {linhas.map((l, i) => {
        const k = mola(t, em + 0.25 + (linhas.length - 1 - i) * 0.12, MOLAS.rapida);
        const y = 600 + i * 132;
        const topo = i === 0;
        const brilho = topo ? 1 + Math.sin(t * 8) * 0.02 : 1;
        return (
          <g key={i} transform={`translate(${540 + (1 - k) * 1100} ${y}) scale(${brilho})`}>
            <rect x={-440} y={-56} width={880} height={112} rx={26} fill={l.cor} stroke={T} strokeWidth={9} />
            <text x={-400} y={22} fontFamily={FONTE} fontSize={58} fill={T}>
              {i + 1}
            </text>
            {l.av === "vo" || l.av === "neto" || l.av === "chefao" ? (
              <Cabeca quem={l.av} cx={-290} cy={0} s={86} expr={l.av === "neto" ? "chorando" : "feliz"} />
            ) : (
              <Cabeca quem="avatar" cx={-290} cy={0} s={86} cor={l.av === "a1" ? "#ffd2a8" : "#e0a070"} cabelo={l.av === "a1" ? "#3ddc97" : "#222"} />
            )}
            <text x={-220} y={22} fontFamily={FONTE} fontSize={56} fill={T}>
              {l.nome}
            </text>
            <text x={410} y={22} textAnchor="end" fontFamily={FONTE} fontSize={48} fill={topo ? "#7b3fe4" : "#555"}>
              {l.fas}
            </text>
            {topo ? (
              <path d="M-330 -60 L-320 -96 L-300 -74 L-290 -104 L-280 -74 L-260 -96 L-250 -60 Z" fill="#ffc93c" stroke={T} strokeWidth={6} strokeLinejoin="round" />
            ) : null}
          </g>
        );
      })}
    </g>
  );
};

/** Pedido de comentário de uma palavra: painel, campo digitando "VÓ", teclado com a tecla apertada. */
export const Comentario: React.FC<{ t: number; em: number }> = ({ t, em }) => {
  const k = mola(t, em, MOLAS.rapida);
  const letras = ["V", "Ó"];
  const tempos = [em + 0.55, em + 0.95];
  const n = tempos.filter((x) => t >= x).length;
  const enviado = t >= em + 1.45;
  const tecla = n > 0 && t - tempos[n - 1] < 0.18 ? letras[n - 1] : "";
  const linhas = ["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNMÓ"];
  return (
    <g transform={`translate(0 ${(1 - k) * 1200})`}>
      <rect x={60} y={430} width={960} height={900} rx={50} fill="#fff" stroke={T} strokeWidth={12} />
      <text x={110} y={530} fontFamily={FONTE} fontSize={64} fill={T}>
        Comentários
      </text>
      <rect x={110} y={580} width={860} height={140} rx={70} fill="#f1ecff" stroke={T} strokeWidth={8} />
      <text x={170} y={680} fontFamily={FONTE} fontSize={90} fill={T}>
        {letras.slice(0, n).join("")}
        {!enviado && Math.floor(t * 4) % 2 === 0 ? "|" : ""}
      </text>
      <g transform="translate(880 650)">
        <circle r={52} fill={enviado ? "#3ddc97" : "#c9c2e6"} stroke={T} strokeWidth={7} />
        <path d="M-22 18 L26 0 L-22 -18 L-14 0 Z" fill="#fff" stroke={T} strokeWidth={4} strokeLinejoin="round" />
      </g>
      {enviado ? (
        <g transform={`translate(110 ${780 - (1 - mola(t, em + 1.45)) * 60})`} opacity={mola(t, em + 1.45)}>
          <Cabeca quem="avatar" cx={50} cy={50} s={92} cor="#ffd2a8" cabelo="#4a3a8a" expr="feliz" />
          <text x={130} y={40} fontFamily={FONTE} fontSize={44} fill="#777">
            você
          </text>
          <text x={130} y={110} fontFamily={FONTE} fontSize={80} fill="#e8334a">
            VÓ
          </text>
        </g>
      ) : null}
      {linhas.map((l, i) =>
        l.split("").map((c, j) => {
          const w = 86;
          const x = 540 - (l.length * w) / 2 + j * w;
          const y = 960 + i * 110;
          const on = c === tecla;
          return (
            <g key={`${i}${j}`} transform={`translate(${x + w / 2} ${y}) scale(${on ? 1.35 : 1})`}>
              <rect x={-38} y={-46} width={76} height={92} rx={14} fill={on ? "#ffc93c" : "#ece8f6"} stroke={T} strokeWidth={5} />
              <text x={0} y={18} textAnchor="middle" fontFamily={FONTE} fontSize={48} fill={T}>
                {c}
              </text>
            </g>
          );
        }),
      )}
    </g>
  );
};

/** Corações subindo (depois de enviar o comentário). */
export const Coracoes: React.FC<{ t: number; em: number }> = ({ t, em }) => {
  if (t < em) return null;
  return (
    <g>
      {Array.from({ length: 12 }).map((_, i) => {
        const d = t - em - i * 0.06;
        if (d < 0) return null;
        const x = 880 + Math.sin(i * 1.7 + d * 4) * 90 - i * 8;
        const y = 650 - d * 520;
        return <path key={i} transform={`translate(${x} ${y}) scale(${2.6 + (i % 3)})`} d="M0 9 C-14 -2 -9 -13 0 -6 C9 -13 14 -2 0 9 Z" fill={["#ff3d6e", "#ff7bac", "#ffc93c"][i % 3]} stroke={T} strokeWidth={1.2} opacity={Math.max(0, 1 - d / 1.6)} />;
      })}
    </g>
  );
};

/** Controle grande brilhando (para planos de detalhe). */
export const ControleGrande: React.FC<{ t: number; invertido?: boolean }> = ({ t, invertido }) => (
  <g>
    <Controle x={540} y={820} w={760} rot={Math.sin(t * 3) * 6} invertido={invertido} brilho={1} />
  </g>
);
