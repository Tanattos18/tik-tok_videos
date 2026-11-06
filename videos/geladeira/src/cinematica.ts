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
export const janela = (t: number, a: number, b: number, c: number, d: number) => liso(t, a, b) * (1 - liso(t, c, d));

// Todo o gás do circuito corre por uma função do tempo: `fase`. Quando o motor para, ela desacelera.
export const fase = pchip([0, 99.9, 103.2, 125.5], [0, 20, 20.15, 24.6]);
// Compressor: posição do pistão de 0 (embaixo) a 1 (em cima), com a voz do tempo.
export const pistao = (t: number) => 0.5 - 0.5 * Math.cos((t * Math.PI * 2) / 2.4);
// Trechos do circuito, de 0 a 1 ao longo do tubo
export const S = { cond: 0.05, condFim: 0.55, capFim: 0.63, evaFim: 0.86 };
const CX = [0, 0.05, 0.3, 0.55, 0.63, 0.86, 1];
const CR = pchip(CX, [1, 1, 1, 0.45, 0.35, 0.5, 0.6]);
const CG = pchip(CX, [0.25, 0.3, 0.55, 0.75, 0.85, 0.9, 0.85]);
const CB = pchip(CX, [0.15, 0.12, 0.15, 1, 1, 1, 1]);
export const corGas = (s: number): [number, number, number] => [CR(s), CG(s), CB(s)];
