// Legenda animada palavra a palavra (políticas do Tamanho de Tudo, seção 7): blocos de 2 a 4 palavras, a palavra
// falada acende e entra com mola curta; números e palavras-chave ganham pop maior e cor do degradê.
import { spring } from "remotion";
import { INTER, SPACE, CIANO, ROXO } from "../../../../akylla/base/tela";
import { janela } from "../../../../akylla/base/mat";

export type Pal = { text: string; start: number; end: number };
type Bloco = { de: number; ate: number; pals: Pal[] };

const CHAVE = /^(bilhão|trilhão|milhão|milhões|mil$|anos?$|meses|dias?$|minutos|segundos?|trinta|quarenta|oito|dezesseis|onze|noventa|novecentos|março|adulto|bebê)/i;

export const fazerBlocos = (bruto: Pal[]): Bloco[] => {
  // "747 de" vem como uma palavra só: separa
  const palavras: Pal[] = [];
  bruto.forEach((p) => {
    const partes = p.text.split(/\s+/).filter(Boolean);
    const d = (p.end - p.start) / partes.length;
    partes.forEach((x, i) => palavras.push({ text: x, start: p.start + d * i, end: p.start + d * (i + 1) }));
  });
  const saida: Bloco[] = [];
  let atual: Pal[] = [];
  const fecha = () => {
    if (atual.length) saida.push({ de: atual[0].start, ate: atual[atual.length - 1].end, pals: atual });
    atual = [];
  };
  palavras.forEach((p, i) => {
    atual.push(p);
    const prox = palavras[i + 1];
    const pausa = prox ? prox.start - p.end > 0.3 : true;
    if (pausa || atual.length >= 3 || (/[,.:;?!]$/.test(p.text) && atual.length >= 2)) fecha();
  });
  return saida;
};

export const Legenda: React.FC<{ t: number; fps: number; blocos: Bloco[]; top?: number }> = ({ t, fps, blocos, top = 1245 }) => {
  const i = blocos.findIndex((x, k) => t >= x.de - 0.08 && t < Math.min(blocos[k + 1]?.de ?? 1e9, x.ate + 0.45));
  if (i < 0) return null;
  const b = blocos[i];
  const op = janela(t, b.de - 0.08, b.de + 0.08, b.ate + 0.25, b.ate + 0.45);
  const sobe = (1 - Math.min(1, (t - (b.de - 0.08)) / 0.16)) * 16;
  return (
    <div style={{ position: "absolute", left: 40, right: 40, top, display: "flex", justifyContent: "center", alignItems: "baseline", flexWrap: "wrap", opacity: op, transform: `translateY(${sobe}px)`, fontFamily: INTER, fontWeight: 700, fontSize: 60, lineHeight: 1.2 }}>
      {b.pals.map((p, k) => {
        const limpa = p.text.replace(/[.,;:?!]$/, "");
        const forte = CHAVE.test(limpa) || /\d/.test(limpa);
        const ativa = t >= p.start - 0.02 && t < p.end + 0.05;
        const passou = t >= p.start;
        const s = passou ? spring({ frame: Math.round((t - p.start) * fps), fps, config: { damping: 9, stiffness: 260, mass: 0.5 }, durationInFrames: 14 }) : 0;
        const escala = passou ? 0.9 + 0.1 * s + (forte ? 0.1 * s : 0) : 0.9;
        const cor = ativa ? (forte ? CIANO : "#ffe36e") : passou ? "#fff" : "rgba(255,255,255,.55)";
        return (
          <span
            key={k}
            style={{
              margin: "0 24px",
              display: "inline-block",
              transform: `scale(${escala})`,
              color: cor,
              fontFamily: forte ? SPACE : INTER,
              fontSize: forte ? 70 : 60,
              textShadow: `0 3px 14px rgba(0,0,0,.95), 0 0 5px rgba(0,0,0,.95)${ativa && forte ? `, 0 0 22px ${ROXO}` : ""}`,
            }}
          >
            {limpa}
          </span>
        );
      })}
    </div>
  );
};
