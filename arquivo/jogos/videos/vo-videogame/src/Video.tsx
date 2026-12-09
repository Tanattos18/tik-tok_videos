import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { loadFont } from "@remotion/google-fonts/LilitaOne";
import dados from "../public/falas.json";
import { fala, mola, MOLAS } from "./anima";
import { Arena, Castigo, Raios, Relogio, Sala, TelaJogo } from "./cenas";
import { Cabeca, Controle, Corpo, Expr, Gato, Quem } from "./personagens";
import { BarraDias, blocos, Carimbo, Comentario, Contagem, ControleGrande, Coracoes, Desafio, Enquete, Fala, Legenda, Prato, Ranking, Risadas, Selo, Titulo, Trofeu } from "./ui";

loadFont("normal", { weights: ["400"] });

export const FPS = 30;
export const DURACAO = 60;
const F = (dados as { duracao: number; falas: Fala[] }).falas;
const ini = (i: number) => F[i].ini;
const fim = (i: number) => F[i].fim;
/** início da palavra da fala i que contém `w` */
const wd = (i: number, w: string) => {
  const p = F[i].palavras.find((q) => q.text.toLowerCase().includes(w.toLowerCase()));
  if (!p) throw new Error(`palavra "${w}" não achada na fala ${i}`);
  return p.start;
};
const BLOCOS = blocos(F);
const PAL: Record<string, Fala["palavras"]> = {};
for (const f of F) PAL[f.quem] = [...(PAL[f.quem] ?? []), ...f.palavras];
const abre = (quem: string, t: number) => fala(t, PAL[quem] ?? [], 0, 99, 1.1);
const pisca = (t: number, f = 0) => {
  const c = (t + f) % 3.3;
  return c < 0.14 ? Math.sin((c / 0.14) * Math.PI) : 0;
};
const T = "#2a1d2e";
const PELE: Record<string, string> = { vo: "#f4c9a8", neto: "#c68b62", chefao: "#77719c" };

// ---------- planos de close (rosto grande: o formato pede rosto na tela boa parte do tempo) ----------
type OpClose = {
  expr?: Expr;
  fala?: boolean;
  oculos?: number;
  controle?: "normal" | "invertido";
  c1?: string;
  c2?: string;
  inclina?: number;
  olhar?: [number, number];
  coroa?: boolean;
  noite?: boolean;
  agulhas?: boolean;
  pijama?: boolean;
  s?: number;
};
const Close: React.FC<{ t: number; quem: Quem; o: OpClose }> = ({ t, quem, o }) => {
  const s = o.s ?? 780;
  const cy = 880 + Math.sin(t * 1.7) * 6;
  const k = s / 100;
  return (
    <g>
      <Raios t={t} c1={o.c1 ?? (o.noite ? "#1d1b4a" : "#ff8fc0")} c2={o.c2 ?? (o.noite ? "#26245e" : "#ffa8cf")} />
      <Cabeca
        quem={quem}
        cx={540}
        cy={cy}
        s={s}
        expr={o.expr}
        abre={o.fala ? abre(quem, t) : 0}
        piscar={pisca(t, quem.length)}
        oculos={o.oculos}
        olhar={o.olhar ?? [0, 0]}
        pijama={o.pijama}
        inclina={(o.inclina ?? 0) + Math.sin(t * 1.1) * 1.5}
      />
      {o.coroa ? (
        <path transform={`translate(540 ${cy - k * 70})`} d={`M-200 40 L-170 -110 L-90 -20 L0 -150 L90 -20 L170 -110 L200 40 Z`} fill="#ffc93c" stroke={T} strokeWidth={14} strokeLinejoin="round" />
      ) : null}
      {o.controle ? (
        <g>
          <Controle x={540} y={1530} w={560} invertido={o.controle === "invertido"} rot={Math.sin(t * 7) * 3} />
          <circle cx={290} cy={1560} r={70} fill={PELE[quem] ?? "#ffd2a8"} stroke={T} strokeWidth={9} />
          <circle cx={790} cy={1560} r={70} fill={PELE[quem] ?? "#ffd2a8"} stroke={T} strokeWidth={9} />
        </g>
      ) : null}
      {o.agulhas ? (
        <g>
          <circle cx={540} cy={1580} r={150} fill="#ff6b9a" stroke={T} strokeWidth={10} />
          <path d="M440 1530 Q540 1610 640 1530 M420 1600 Q540 1680 660 1600" stroke="#ff9cbc" strokeWidth={12} fill="none" />
          <path d={`M${330 + Math.sin(t * 14) * 20} 1380 L620 1640`} stroke="#c9c2b4" strokeWidth={16} strokeLinecap="round" />
          <path d={`M${750 - Math.sin(t * 14) * 20} 1380 L460 1640`} stroke="#c9c2b4" strokeWidth={16} strokeLinecap="round" />
          <circle cx={300} cy={1520} r={70} fill={PELE[quem]} stroke={T} strokeWidth={9} />
          <circle cx={780} cy={1520} r={70} fill={PELE[quem]} stroke={T} strokeWidth={9} />
        </g>
      ) : null}
      {o.noite ? (
        <g>
          <rect width={1080} height={1920} fill="#1b1a5e" opacity={0.28} />
          <ellipse cx={540} cy={900} rx={520} ry={560} fill="#7fd3ff" opacity={0.16} />
        </g>
      ) : null}
    </g>
  );
};

// ---------- lista de planos (64+ trocas de enquadramento em 60 s) ----------
type Plano = { em: number; r: (t: number) => React.ReactNode; z?: number; fx?: number; fy?: number; tremor?: number; fixo?: boolean };
const P: Plano[] = [];
const add = (em: number, r: Plano["r"], o: Omit<Plano, "em" | "r"> = {}) => P.push({ em, r, ...o });

const vo = (o: OpClose) => (t: number) => <Close t={t} quem="vo" o={o} />;
const neto = (o: OpClose) => (t: number) => <Close t={t} quem="neto" o={{ c1: "#4dabff", c2: "#7cc4ff", ...o }} />;
const chefao = (o: OpClose) => (t: number) => <Close t={t} quem="chefao" o={{ c1: "#3a2160", c2: "#4a2a78", s: 820, ...o }} />;

const salaVo = (o: { tela?: "fase" | "dificil" | "vitoria"; controle?: "normal" | "invertido" | "nenhum"; expr?: Expr; fala?: boolean; neto?: boolean; agulhas?: boolean; noite?: boolean; netoPorta?: boolean; gato?: boolean; olhoGato?: number }) => (t: number) => (
  <g>
    <Sala t={t} tela={o.tela ?? "fase"} noite={o.noite} gato={o.gato} olhoGato={o.olhoGato} />
    <Corpo quem="vo" x={790} y={1250} h={430} sentada expr={o.expr ?? "concentrada"} abre={o.fala ? abre("vo", t) : 0} piscar={pisca(t)} controle={o.controle ?? "normal"} olhar={[-0.8, 0]} />
    {o.agulhas ? (
      <g>
        <circle cx={790} cy={1235} r={34} fill="#ff6b9a" stroke={T} strokeWidth={6} />
        <path d={`M${740 + Math.sin(t * 14) * 6} 1180 L820 1250 M${840 - Math.sin(t * 14) * 6} 1180 L760 1250`} stroke="#c9c2b4" strokeWidth={6} strokeLinecap="round" />
      </g>
    ) : null}
    {o.neto ? <Corpo quem="neto" x={400} y={1640} h={560} expr="normal" piscar={pisca(t, 1)} controle="normal" olhar={[0.8, 0]} /> : null}
    {o.netoPorta ? <Corpo quem="neto" x={300} y={1680} h={600} pijama expr="brava" abre={abre("neto", t)} piscar={pisca(t, 1)} olhar={[1, 0]} /> : null}
    {o.noite ? <rect width={1080} height={1920} fill="#0e0d3a" opacity={0.25} /> : null}
  </g>
);

// 0. Gancho: a pergunta é o título e a 1ª frase; rosto grande no 1º quadro
add(0, vo({ expr: "surpresa", controle: "normal" }));
add(wd(0, "jogar"), vo({ expr: "surpresa", controle: "normal" }), { z: 1.2, fy: 820 });
add(wd(0, "videogame"), (t) => (
  <g>
    <Raios t={t} c1="#4dabff" c2="#7cc4ff" />
    <ControleGrande t={t} />
  </g>
));
// 1. "Que joguinho é esse? Me dá aqui."
add(ini(1), salaVo({ neto: true, controle: "nenhum", expr: "surpresa", fala: true }), { z: 1.05, fx: 600, fy: 1150 });
add(wd(1, "Me"), vo({ expr: "feliz", fala: true, controle: "normal", c1: "#ffd23f", c2: "#ffe27a" }));
// 2. Enquete
const enquete = (resultado: boolean, em: number) => (t: number) => (
  <g>
    <Raios t={t} c1="#7b3fe4" c2="#9461f0" />
    <Enquete t={t} em={em} resultado={resultado} />
    <g>
      <circle cx={170} cy={270} r={120} fill="#4dabff" stroke={T} strokeWidth={10} />
      <Cabeca quem="neto" cx={170} cy={280} s={160} expr={resultado ? "surpresa" : "desconfiada"} piscar={pisca(t, 2)} />
    </g>
  </g>
);
add(ini(2), enquete(false, ini(2)));
add(ini(2) + 1.3, enquete(false, ini(2)), { z: 1.08, fy: 900 });
add(fim(2) + 0.1, vo({ expr: "feliz", controle: "normal", inclina: -8, c1: "#3ddc97", c2: "#6be8b0" }));
// 3. DIA UM: controle de cabeça pra baixo
const DIAS = [ini(3), ini(7), ini(14), ini(18), ini(20)];
add(ini(3), salaVo({ controle: "invertido" }), { z: 1.0 });
add(wd(3, "Ela"), salaVo({ controle: "invertido" }), { z: 2.0, fx: 790, fy: 1060 });
add(wd(3, "controle"), (t) => (
  <g>
    <Raios t={t} c1="#ffb020" c2="#ffc65a" />
    <ControleGrande t={t} invertido />
    {[0, 1, 2].map((i) => (
      <text key={i} x={[220, 860, 540][i]} y={[520, 560, 400][i] - Math.sin(t * 6 + i) * 20} textAnchor="middle" fontFamily="Lilita One" fontSize={150} fill="#fff" stroke={T} strokeWidth={14} paintOrder="stroke">
        ?
      </text>
    ))}
  </g>
));
add(wd(3, "baixo"), vo({ expr: "concentrada", controle: "invertido", inclina: 14, olhar: [0, 1] }));
// 4. "Esse botão liga a televisão?"
add(ini(4), vo({ expr: "surpresa", fala: true, controle: "invertido", olhar: [0, 1], c1: "#4dabff", c2: "#7cc4ff" }));
add(wd(4, "televisão"), salaVo({ controle: "invertido", expr: "surpresa" }), { z: 1.75, fx: 340, fy: 880 });
// 5. "E mesmo assim passa de fase."
const vitoria = (t: number) => <TelaJogo w={1080} h={1920} t={t} modo="vitoria" pula={Math.abs(Math.sin(t * 6)) * 60} />;
add(ini(5), vitoria);
add(wd(5, "fase"), vitoria, { z: 1.15, fx: 800, fy: 1100 });
add(fim(5) - 0.15, neto({ expr: "surpresa" }));
// 6. "Quem apostou que não, errou feio."
add(ini(6), enquete(true, ini(6)));
add(wd(6, "errou"), enquete(true, ini(6)), { z: 1.08 });
add(fim(6) + 0.05, vo({ expr: "feliz", controle: "normal", c1: "#3ddc97", c2: "#6be8b0" }));
// 7. DIA DOIS: zera a fase mais difícil fazendo crochê
const dificil = (t: number) => <TelaJogo w={1080} h={1920} t={t} modo="dificil" pula={Math.abs(Math.sin(t * 7)) * 120} />;
add(ini(7), dificil);
add(wd(7, "zera"), dificil, { z: 1.7, fx: 520, fy: 1220 });
add(wd(7, "fazendo"), salaVo({ tela: "dificil", controle: "nenhum", agulhas: true }), { z: 1.9, fx: 790, fy: 1080 });
add(wd(7, "crochê"), vo({ expr: "feliz", agulhas: true, c1: "#ff9d3b", c2: "#ffb76a" }));
// 8. Desafio: ache o gato (a cena fica parada para a pessoa procurar)
const busca = (olho: number) => salaVo({ controle: "nenhum", agulhas: true, gato: true, olhoGato: olho });
add(ini(8), busca(0.1), { fixo: true });
add(ini(8) + 1.3, busca(0.1), { z: 1.06, fx: 600, fixo: true });
add(ini(9), busca(0.1), { z: 1.0, fixo: true });
add(ini(10), busca(0.1), { z: 1.03, fx: 520, fixo: true });
add(ini(11), busca(0.1), { z: 1.06, fx: 560, fixo: true });
// 9. "Tava no novelo!"
add(ini(12), (t) => (
  <g>
    {busca(1)(t)}
    <circle cx={270} cy={1380} r={150 + Math.sin(t * 10) * 6} fill="none" stroke="#ff2d55" strokeWidth={16} strokeDasharray="40 18" />
  </g>
), { z: 2.3, fx: 290, fy: 1420 });
// 10. "Se achou antes, você é fera."
add(ini(13), (t) => (
  <g>
    <Raios t={t} c1="#4dabff" c2="#7cc4ff" />
    <Gato x={500} y={940} s={560} olho={pisca(t) > 0.3 ? 0.1 : 1} />
  </g>
));
add(wd(13, "fera"), (t) => (
  <g>
    <Raios t={t} c1="#7b3fe4" c2="#9461f0" />
    <Trofeu t={t} em={wd(13, "fera")} />
  </g>
));
// 11. DIA TRÊS: o chefão
const ent = wd(14, "chefão");
const arenaChefe = (t: number) => (
  <g>
    <Arena t={t} />
    <Corpo quem="chefao" x={560} y={1500} h={1050} expr="brava" abre={t > ent + 0.6 ? 0.7 : 0} pula={-(1 - mola(t, ent, MOLAS.rapida)) * 900} />
    <Corpo quem="vo" x={250} y={1760} h={380} expr="normal" controle="normal" piscar={pisca(t)} olhar={[1, -1]} />
  </g>
);
add(ini(14), arenaChefe);
add(wd(14, "aparece"), chefao({ expr: "brava", fala: false }), { tremor: 14 });
add(wd(14, "Ela"), (t) => <Close t={t} quem="vo" o={{ expr: "desconfiada", oculos: Math.min(1, Math.max(0, (t - wd(14, "olha")) / 0.6)), c1: "#7b3fe4", c2: "#9461f0" }} />);
add(wd(14, "óculos"), vo({ expr: "desconfiada", oculos: 1, c1: "#7b3fe4", c2: "#9461f0" }), { z: 2.0, fy: 870 });
// 12. "Menino, você já almoçou?"
add(ini(15), vo({ expr: "desconfiada", oculos: 1, fala: true, c1: "#ff4d6d", c2: "#ff7088" }));
add(wd(15, "almoçou"), (t) => (
  <g>
    <Close t={t} quem="vo" o={{ expr: "feliz", oculos: 1, fala: true, c1: "#ffd23f", c2: "#ffe27a" }} />
    <g transform={`translate(0 ${(1 - mola(t, wd(15, "almoçou"), MOLAS.susto)) * 600})`}>
      <Prato x={540} y={1450} s={1.6} />
    </g>
  </g>
), { z: 1.08, fy: 1000 });
// 13. "Ainda não, senhora."
add(ini(16), chefao({ expr: "normal", fala: true, olhar: [0, 1], inclina: -8 }));
add(wd(16, "senhora"), (t) => (
  <g>
    <Arena t={t} />
    <Corpo quem="chefao" x={680} y={1600} h={800} sentada expr="feliz" piscar={pisca(t)} />
    <Prato x={680} y={1590} s={0.9} />
    <Corpo quem="vo" x={300} y={1700} h={420} expr="feliz" piscar={pisca(t, 1)} olhar={[1, 0]} />
  </g>
));
// 14. "Agora o chefão é o melhor amigo dela."
add(ini(17), (t) => (
  <g>
    <Arena t={t} amigo />
    <Corpo quem="chefao" x={680} y={1650} h={850} expr="apaixonado" bracos={1} />
    <Corpo quem="vo" x={320} y={1700} h={430} expr="feliz" bracos={1} />
  </g>
));
add(wd(17, "melhor"), chefao({ expr: "apaixonado", c1: "#ffb3d9", c2: "#ffc8e4" }));
// 15. DIA QUATRO: número um do servidor
add(ini(18), vo({ expr: "feliz", c1: "#ffb020", c2: "#ffc65a" }));
add(wd(18, "vira"), (t) => (
  <g>
    <Raios t={t} c1="#3a2160" c2="#4a2a78" />
    <Ranking t={t} em={wd(18, "vira")} />
  </g>
));
add(wd(18, "número"), (t) => (
  <g>
    <Raios t={t} c1="#3a2160" c2="#4a2a78" />
    <Ranking t={t} em={wd(18, "vira")} />
  </g>
), { z: 1.45, fx: 540, fy: 640 });
// 16. "Bença, vó!"
const multidao = (t: number) => (
  <g>
    <Raios t={t} c1="#ff4d6d" c2="#ff7088" cy={1100} />
    <rect x={340} y={1180} width={400} height={140} rx={20} fill="#ffc93c" stroke={T} strokeWidth={10} />
    <Corpo quem="vo" x={540} y={1190} h={520} expr="feliz" bracos={1} />
    <path transform="translate(540 734)" d="M-90 20 L-75 -55 L-40 -10 L0 -75 L40 -10 L75 -55 L90 20 Z" fill="#ffc93c" stroke={T} strokeWidth={8} strokeLinejoin="round" />
    {[
      [140, 1700, "#ffd2a8", "#3ddc97"],
      [330, 1760, "#e0a070", "#222"],
      [750, 1760, "#ffd2a8", "#ff7a2f"],
      [940, 1700, "#c68b62", "#7b3fe4"],
      [540, 1840, "#f4c9a8", "#4dabff"],
    ].map(([x, y, c, h], i) => (
      <Corpo key={i} quem="avatar" x={x as number} y={y as number} h={380} cor={c as string} cabelo={h as string} expr="feliz" abre={t > ini(19) && t < fim(19) ? 0.6 : 0} inclina={Math.sin(t * 8 + i) * 8} roupa={["#5bc0be", "#ff6b9a", "#ffd23f", "#3d7cf0", "#9d72e6"][i]} />
    ))}
    {t > ini(19)
      ? [
          [230, 1280],
          [850, 1300],
        ].map(([x, y], i) => (
          <g key={i} transform={`translate(${x} ${y}) scale(${mola(t, ini(19) + i * 0.15, MOLAS.susto)})`}>
            <rect x={-170} y={-70} width={340} height={120} rx={30} fill="#fff" stroke={T} strokeWidth={8} />
            <path d="M-20 48 L0 90 L20 48 Z" fill="#fff" stroke={T} strokeWidth={8} />
            <text x={0} y={18} textAnchor="middle" fontFamily="Lilita One" fontSize={60} fill={T}>
              BENÇA, VÓ!
            </text>
          </g>
        ))
      : null}
  </g>
);
add(ini(19), multidao, { z: 1.0 });
add(fim(19) - 0.25, vo({ expr: "feliz", coroa: true, c1: "#ffc93c", c2: "#ffe07a" }));
// 17. DIA CINCO: 3 da manhã
add(ini(20), salaVo({ noite: true, controle: "normal", expr: "concentrada" }));
add(wd(20, "Três"), (t) => (
  <g>
    <rect width={1080} height={1920} fill="#141238" />
    <Relogio x={540} y={820} s={2.4} pisca={Math.floor(t * 2) % 2 === 0} />
  </g>
));
add(wd(20, "manhã"), vo({ expr: "sono", noite: true, controle: "normal" }));
// 18. "Vó, vai dormir!"
add(ini(21), neto({ expr: "brava", fala: true, pijama: true, noite: true, c1: "#1d1b4a", c2: "#26245e" }));
add(wd(21, "dormir"), salaVo({ noite: true, controle: "normal", netoPorta: true, expr: "concentrada" }), { z: 1.15, fx: 560, fy: 1250 });
// 19. "Só mais uma partidinha, meu filho."
add(ini(22), vo({ expr: "sono", fala: true, noite: true, controle: "normal" }));
add(wd(22, "partidinha"), vo({ expr: "feliz", fala: true, noite: true, controle: "normal" }), { z: 1.12, fy: 900 });
// 20. "E quem ficou de castigo foi o neto."
add(ini(23), (t) => (
  <g>
    <Castigo />
    <Corpo quem="neto" x={540} y={1130} h={560} sentada pijama expr="chorando" piscar={pisca(t)} />
  </g>
));
add(wd(23, "neto"), neto({ expr: "chorando", pijama: true }));
// 21. "Comenta VÓ e ganha a bênção dela."
const coment = (t: number) => (
  <g>
    <Raios t={t} c1="#7b3fe4" c2="#9461f0" />
    <Comentario t={t} em={ini(24)} />
    <Coracoes t={t} em={ini(24) + 1.45} />
  </g>
);
add(ini(24), coment, { fixo: true });
add(ini(24) + 1.45, coment, { z: 1.05, fy: 900, fixo: true });
add(fim(24) + 0.3, vo({ expr: "apaixonado", c1: "#ff8fc0", c2: "#ffa8cf" }));
// 22. Loop: o último plano é igual ao primeiro
const VOLTA = 59.0;
add(VOLTA, vo({ expr: "surpresa", controle: "normal" }), { fixo: true });

export const Video: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  let n = 0;
  for (let i = 0; i < P.length; i++) if (t >= P[i].em) n = i;
  const p = P[n];
  const local = t - p.em;
  const soco = n === 0 ? 1 : 1 + 0.1 * (1 - mola(t, p.em, MOLAS.rapida));
  // zoom de repente no meio dos planos longos (o ritmo pede uma mudança na tela a cada ~0,8 s)
  const dur = (n + 1 < P.length ? P[n + 1].em : DURACAO) - p.em;
  const meio = p.em + dur / 2;
  const zoomMeio = !p.fixo && n > 0 && dur > 1.6 && t >= meio ? 1 + 0.14 * mola(t, meio, MOLAS.susto) : 1;
  const z = (p.z ?? 1) * soco * zoomMeio * (1 + local * 0.012);
  const tremor = p.tremor ? Math.max(0, 1 - local / 1.2) * p.tremor : 0;
  const dx = Math.sin(t * 53) * tremor;
  const dy = Math.cos(t * 47) * tremor;
  const flash = n === 0 ? 0 : interpolate(local, [0, 0.1], [0.55, 0], { extrapolateRight: "clamp" });
  const semLegenda = (t >= ini(9) - 0.1 && t < fim(11) + 0.1) || (t >= wd(18, "vira") && t < ini(19)) || t >= ini(24) - 0.05;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
        <g transform={`translate(${540 + dx} ${960 + dy}) scale(${z}) translate(${-(p.fx ?? 540)} ${-(p.fy ?? 960)})`}>{p.r(t)}</g>
        <rect width={1080} height={1920} fill="#fff" opacity={flash} />
        {/* interface */}
        <BarraDias t={t} dias={DIAS} de={ini(3)} ate={ini(24) - 0.05} />
        {DIAS.map((d, i) => (
          <Carimbo key={i} t={t} em={d} dia={i} />
        ))}
        <Selo t={t} em={wd(5, "fase")} ate={fim(5) - 0.15} txt="FASE COMPLETA!" cor="#3ddc97" y={700} tam={96} />
        <Selo t={t} em={fim(5) - 0.05} ate={ini(6)} txt="O QUÊ?!" cor="#ff4d6d" y={420} rot={6} />
        <Selo t={t} em={wd(6, "errou")} ate={fim(6) + 0.05} txt="ERROU FEIO" cor="#ff4d6d" y={1120} rot={-10} />
        <Risadas t={t} em={fim(6) + 0.05} ate={ini(7)} />
        <Desafio t={t} em={ini(8)} ate={ini(12)} txt="ACHE O GATO!" />
        <Contagem t={t} marcas={[ini(9), ini(10), ini(11)]} fim={ini(12)} />
        <Selo t={t} em={ini(12)} ate={ini(13)} txt="ACHOU!" cor="#3ddc97" y={640} rot={-6} />
        <Selo t={t} em={wd(17, "melhor")} ate={ini(18)} txt="MELHOR AMIGO" cor="#ff4d6d" y={380} rot={-4} tam={96} />
        <Selo t={t} em={wd(22, "partidinha")} ate={ini(23)} txt="SÓ MAIS UMA!" cor="#7b3fe4" y={380} rot={5} tam={96} />
        <Risadas t={t} em={wd(23, "neto")} ate={ini(24)} />
        {!semLegenda ? <Legenda t={t} bs={BLOCOS} /> : null}
        <Titulo t={t} ate={ini(1) - 0.1} volta={VOLTA + 0.35} />
      </svg>
      <Audio src={staticFile("vozes.wav")} />
      <Audio src={staticFile("trilha.mp3")} volume={(fr) => 0.3 * Math.min(1, fr / 6) * (1 - Math.max(0, (fr / FPS - (DURACAO - 0.6)) / 0.6))} />
      <Audio src={staticFile("sons.wav")} volume={0.55} />
    </AbsoluteFill>
  );
};

export const PLANOS = P.map((p) => p.em);
