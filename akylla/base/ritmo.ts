// Ritmo e som sem buracos (receita de retenção de 26/11/2026, ver producao/FORMATO-HISTORIA.md, seção 0).
// Confira sempre com: python -I canais/scripts/medir_video.py VIDEO.mp4 --conferir --max-dur 65

type Palavra = { start: number; end: number };

/** Volume da trilha que SOBE nas pausas da fala e desce embaixo da voz: o som nunca cai entre as frases.
 *  Uso: <Audio src={staticFile("trilha.mp3")} volume={(f) => volumeTrilha(f / fps, PALAVRAS)} /> */
export const volumeTrilha = (t: number, palavras: Palavra[], baixo = 0.18, alto = 0.45, folga = 0.12) => {
  // distância (s) até a palavra falada mais próxima
  let d = Infinity;
  for (const p of palavras) {
    if (t >= p.start - folga && t <= p.end + folga) return baixo;
    d = Math.min(d, Math.abs(t - p.start), Math.abs(t - p.end));
  }
  const k = Math.min(1, Math.max(0, (d - folga) / 0.25)); // sobe em 0,25 s
  return baixo + (alto - baixo) * k;
};

/** "Soco" de câmera: zoom de repente (12%) que entra em ~3 quadros e fica até o próximo corte. Conta como mudança na tela.
 *  cortes = inícios dos planos; socos = momentos extras dentro dos planos (use socosNoMeio).
 *  Multiplique o zoom da câmera (ou divida o FOV) por 1 + soco(t, cortes, socos). */
export const soco = (t: number, cortes: number[], socos: number[], forca = 0.12) => {
  const inicio = cortes.filter((c) => c <= t).pop() ?? 0;
  let s = 0;
  for (const m of socos) if (m > inicio && m <= t) s += forca * Math.min(1, (t - m) / 0.1);
  return s;
};

/** Momentos de soco automáticos: um no meio de cada plano com mais de 1,6 s (dois se passar de 3 s). */
export const socosNoMeio = (cortes: number[], fim: number) =>
  cortes.flatMap((c, i) => {
    const d = (i + 1 < cortes.length ? cortes[i + 1] : fim) - c;
    return d > 3 ? [c + d / 3, c + (2 * d) / 3] : d > 1.6 ? [c + d / 2] : [];
  });
