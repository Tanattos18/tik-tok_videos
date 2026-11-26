import { spring } from "remotion";
export type Expressao = string;

// Boneco 2.0: funções de movimento reaproveitáveis. Tudo determinístico pelo tempo (t em segundos do vídeo).
const FPS = 30;
export type Braco = [number, number];
export type Mola = { damping: number; stiffness: number; mass?: number };

export const MOLAS = {
  rapida: { damping: 10, stiffness: 220 }, // gesto rápido, passa do ponto e volta
  calma: { damping: 16, stiffness: 90 }, // gesto tranquilo
  susto: { damping: 7, stiffness: 300 }, // reação de susto, bem elástica
} satisfies Record<string, Mola>;

export const mola = (t: number, em: number, config: Mola = MOLAS.rapida) => spring({ frame: Math.round((t - em) * FPS), fps: FPS, config });

/** Transição entre poses de braço com mola: passa um pouco do ponto e acomoda. */
export const pose = (t: number, base: Braco, passos: Array<[number, Braco]>, config: Mola = MOLAS.rapida): Braco =>
  passos.reduce<Braco>((b, [em, alvo]) => {
    const k = t < em ? 0 : mola(t, em, config);
    return [b[0] + (alvo[0] - b[0]) * k, b[1] + (alvo[1] - b[1]) * k];
  }, base);

/** Número com mola entre valores (altura, rotação, olhar...). */
export const valor = (t: number, base: number, passos: Array<[number, number]>, config: Mola = MOLAS.rapida) =>
  passos.reduce((v, [em, alvo]) => v + (alvo - v) * (t < em ? 0 : mola(t, em, config)), base);

export type Palavra = { text: string; start: number; end: number };

/** Abertura da boca (0..1) sincronizada com a fala: abre e fecha por sílaba aproximada dentro de cada palavra. */
export const fala = (t: number, palavras: Palavra[], de: number, ate: number, forca = 1) => {
  if (t < de || t > ate) return 0;
  const w = palavras.find((p) => t >= p.start && t <= p.end + 0.04);
  if (!w) return 0;
  const letras = w.text.replace(/[^A-Za-zÀ-ú]/g, "").length;
  const silabas = Math.max(1, Math.round(letras / 2.6));
  const d = Math.max(0.06, (w.end - w.start) / silabas);
  const k = Math.min(1, ((t - w.start) % d) / d);
  const variacao = 0.65 + 0.35 * (((letras * 7 + silabas) % 3) / 2);
  return Math.sin(Math.PI * k) * variacao * forca;
};

/** Ponto numa trajetória em arco (Bézier quadrática) entre p0 e p1, com pico de `altura` px. */
export const arco = (t: number, de: number, ate: number, p0: [number, number], p1: [number, number], altura: number): [number, number] => {
  const k = Math.min(1, Math.max(0, (t - de) / (ate - de)));
  const c: [number, number] = [(p0[0] + p1[0]) / 2, Math.min(p0[1], p1[1]) - altura];
  const x = (1 - k) ** 2 * p0[0] + 2 * (1 - k) * k * c[0] + k ** 2 * p1[0];
  const y = (1 - k) ** 2 * p0[1] + 2 * (1 - k) * k * c[1] + k ** 2 * p1[1];
  return [x, y];
};

/** Cascata: o i-ésimo elemento começa `passo` segundos depois do anterior. */
export const cascata = (t: number, em: number, i: number, passo = 0.18, config: Mola = MOLAS.rapida) => mola(t, em + i * passo, config);

// ---------- máquina de estados ----------

export type Estado = "parado" | "falando" | "surpreso" | "triste" | "feliz" | "assustado" | "comemorando" | "pensando";
type Preset = { expr: Expressao; e: Braco; d: Braco; mola: Mola };
const PRESETS: Record<Estado, Preset> = {
  parado: { expr: "normal", e: [12, 6], d: [12, 6], mola: MOLAS.calma },
  falando: { expr: "normal", e: [14, 20], d: [40, 70], mola: MOLAS.calma },
  surpreso: { expr: "surpreso", e: [40, 30], d: [40, 30], mola: MOLAS.susto },
  triste: { expr: "triste", e: [6, 4], d: [6, 4], mola: MOLAS.calma },
  feliz: { expr: "feliz", e: [20, 30], d: [20, 30], mola: MOLAS.rapida },
  assustado: { expr: "surpreso", e: [140, 150], d: [140, 150], mola: MOLAS.susto },
  comemorando: { expr: "feliz", e: [165, 0], d: [165, 0], mola: MOLAS.rapida },
  pensando: { expr: "normal", e: [12, 6], d: [150, 150], mola: MOLAS.calma },
};

/** Recebe a lista de eventos [{ em, estado }] e devolve expressão e braços já com transição de mola. */
export const estado = (t: number, eventos: Array<{ em: number; estado: Estado }>, inicial: Estado = "parado") => {
  let e: Braco = PRESETS[inicial].e;
  let d: Braco = PRESETS[inicial].d;
  let expr = PRESETS[inicial].expr;
  for (const ev of eventos) {
    if (t < ev.em) break;
    const p = PRESETS[ev.estado];
    const k = mola(t, ev.em, p.mola);
    e = [e[0] + (p.e[0] - e[0]) * k, e[1] + (p.e[1] - e[1]) * k];
    d = [d[0] + (p.d[0] - d[0]) * k, d[1] + (p.d[1] - d[1]) * k];
    expr = p.expr;
  }
  // Comemorando: aceno contínuo por cima da pose.
  const ultimo = [...eventos].reverse().find((ev) => t >= ev.em);
  if (ultimo?.estado === "comemorando") d = [d[0] + Math.sin(t * 9) * 12, d[1]];
  return { expr, bracoE: e, bracoD: d };
};
