// Som sem buracos (receita de retenção de 26/11/2026, ver producao/FORMATO-HISTORIA.md, seção 0).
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

// "Soco" de câmera (zoom de repente no meio do plano) e flash nos cortes foram REPROVADOS pelo usuário em 26/11/2026
// ("não dá pra entender nada"). O ritmo vem de cortes que mostram uma coisa nova; dentro do plano, só aproximação lenta.
