// Trilha embaixo da voz. VOZ SEMPRE NA FRENTE (o usuário reclamou em 30/11/2026: "as músicas de fundo estão atrapalhando as falas").
// Antes de usar, nivele a trilha 20 dB abaixo da voz: python -I canais/scripts/nivelar_trilha.py public/narracao.wav public/trilha.mp3
// Confira sempre com: python -I canais/scripts/medir_video.py VIDEO.mp4 --conferir --max-dur 65

type Palavra = { start: number; end: number };

/** Volume da trilha JÁ NIVELADA (nivelar_trilha.py): 1,0 enquanto fala (-20 dB da voz) e sobe só até 2,2 (-13 dB) nas pausas
 *  maiores que meio segundo, para não ficar silêncio morto. Não passe números: os antigos (0,22 / 1,6) deixavam a música
 *  mais alta que a voz entre as frases.
 *  Uso: <Audio src={staticFile("trilha.mp3")} volume={(f) => volumeTrilha(f / fps, PALAVRAS)} /> */
export const volumeTrilha = (t: number, palavras: Palavra[], baixo = 1.0, alto = 2.2, folga = 0.25) => {
  // distância (s) até a palavra falada mais próxima
  let d = Infinity;
  for (const p of palavras) {
    if (t >= p.start - folga && t <= p.end + folga) return baixo;
    d = Math.min(d, Math.abs(t - p.start), Math.abs(t - p.end));
  }
  const k = Math.min(1, Math.max(0, (d - folga) / 0.4)); // sobe devagar (0,4 s) e só em pausa de verdade
  return baixo + (alto - baixo) * k;
};

// "Soco" de câmera (zoom de repente no meio do plano) e flash nos cortes foram REPROVADOS pelo usuário em 26/11/2026
// ("não dá pra entender nada"). O ritmo vem de cortes que mostram uma coisa nova; dentro do plano, só aproximação lenta.
