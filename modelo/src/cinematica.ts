// Mecânica do motor: tudo sai de um único ângulo do virabrequim (theta), então pistões, válvulas,
// comando e corrente ficam sempre sincronizados de verdade. Unidade do mundo: 1 = 1 cm.

// Interpolação cúbica monótona (Fritsch-Carlson): passa pelos pontos sem ultrapassar, o que evita a
// câmera atravessar paredes e o motor girar para trás.
export const pchip = (xs: number[], ys: number[]) => {
  const n = xs.length;
  const d: number[] = [];
  for (let i = 0; i < n - 1; i++) d.push((ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]));
  const m: number[] = new Array(n).fill(0);
  m[0] = d[0] ?? 0;
  m[n - 1] = d[n - 2] ?? 0;
  for (let i = 1; i < n - 1; i++) {
    if (d[i - 1] * d[i] <= 0) m[i] = 0;
    else {
      const h0 = xs[i] - xs[i - 1];
      const h1 = xs[i + 1] - xs[i];
      m[i] = (3 * (h0 + h1)) / ((2 * h1 + h0) / d[i - 1] + (h1 + 2 * h0) / d[i]);
    }
  }
  return (x: number) => {
    if (x <= xs[0]) return ys[0];
    if (x >= xs[n - 1]) return ys[n - 1];
    let i = 0;
    while (x > xs[i + 1]) i++;
    const h = xs[i + 1] - xs[i];
    const s = (x - xs[i]) / h;
    const a = 2 * s ** 3 - 3 * s ** 2 + 1;
    const b = s ** 3 - 2 * s ** 2 + s;
    const c = -2 * s ** 3 + 3 * s ** 2;
    const e = s ** 3 - s ** 2;
    return a * ys[i] + b * h * m[i] + c * ys[i + 1] + e * h * m[i + 1];
  };
};

export const liso = (x: number, a: number, b: number) => {
  const s = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return s * s * (3 - 2 * s);
};
/** Sobe em a..b, desce em c..d. */
export const janela = (t: number, a: number, b: number, c: number, d: number) => liso(t, a, b) * (1 - liso(t, c, d));

// Dimensões: curso 8 (r=4), biela 13, folga 0,89: a taxa de compressão fica exatamente 10:1.
export const R = 4;
export const BIELA = 13;
export const CILINDROS_X = [-15, -5, 5, 15];
export const CX = CILINDROS_X[0];
export const TETO = 21.39;
export const RAIO_CIL = 4;
// Ordem de queima 1-3-4-2 (índices 0, 2, 3, 1): cada cilindro atrasa o ciclo em relação ao 1.
export const DEFASAGEM = [0, 540, 180, 360];

// [segundo da narração, ângulo do virabrequim em graus]. Fase do cilindro 1, mod 720:
// 0 = início da admissão; 180 compressão; 360 combustão (ponto morto superior); 540 escape.
const KEYS_THETA: [number, number][] = [
  [0, -9715], // clarão no primeiro quadro: fase 365
  [2.2, -7390],
  [6.3, -3700],
  [10, -2220],
  [32, -900],
  [34.8, -790],
  [36.2, -640], // válvula aberta em "quem abre é o comando"
  [38.3, -600],
  [39.1, -510], // fechada em "quem fecha é uma mola"
  [39.76, -12],
  [44.3, 170],
  [46.5, 182],
  [47.2, 200], // fecha a admissão
  [50.4, 206],
  [54.2, 338],
  [56.8, 343],
  [58.5, 345], // faísca 15 graus antes do ponto morto superior (avanço de ignição)
  [59.6, 348],
  [65.9, 356],
  [67.8, 360],
  [70.1, 500], // a pressão joga o pistão para baixo
  [75.6, 530],
  [77.2, 560],
  [124.8, 9880],
  [126.5, 9895],
  [131, 9970], // volta ao cilindro: fase 610, pistão subindo com o escape aberto
  [134.9, 10060],
  [136, 10090],
  [143.5, 12000],
  [170, 20000],
];
export const theta = pchip(
  KEYS_THETA.map((k) => k[0]),
  KEYS_THETA.map((k) => k[1]),
);

const graus = Math.PI / 180;
export const faseDe = (th: number, i: number) => {
  const f = (th - DEFASAGEM[i]) % 720;
  return f < 0 ? f + 720 : f;
};
export const pinoY = (fase: number) => {
  const a = fase * graus;
  return R * Math.cos(a) + Math.sqrt(BIELA * BIELA - R * R * Math.sin(a) ** 2);
};
export const coroaY = (fase: number) => pinoY(fase) + 3.5;

// Válvulas: abertura real sai do mesmo perfil usado para desenhar o ressalto do comando.
export const CENTRO_ADM = 95;
export const CENTRO_ESC = 630;
export const MEIA_DUR = 105;
export const LEVANTE = 1.1;
export const levantePorFase = (fase: number, centro: number) => {
  let d = fase - centro;
  while (d > 360) d -= 720;
  while (d < -360) d += 720;
  if (Math.abs(d) >= MEIA_DUR) return 0;
  return LEVANTE * Math.cos((Math.PI / 2) * (d / MEIA_DUR)) ** 2;
};

/** 0 sem chama; sobe da faísca até encher a câmara e apaga no fim do tempo de força. */
export const chama = (fase: number) => {
  const cresce = liso(fase, 346, 362);
  const apaga = 1 - liso(fase, 400, 505);
  return { cresce, forca: cresce * apaga };
};
