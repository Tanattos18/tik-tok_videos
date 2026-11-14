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

// Tudo sai do nível de água nos tanques (0 vazio, 1 cheio) e da profundidade do submarino.
export const agua = pchip([0, 40.7, 44.2, 50, 99.9, 103.9, 107, 122], [0.04, 0.04, 0.1, 1, 1, 0.45, 0.04, 0.04]);
export const profundidade = pchip([0, 47.5, 51, 65.5, 97.8, 103, 108, 122], [0, 0, 8, 300, 300, 230, 0, 0]);
export const Y_ESCALA = 0.42; // 1 m de profundidade em unidades de cena
export const pitch = (t: number) => -0.14 * janela(t, 47.5, 49, 60, 65) + 0.2 * janela(t, 92.9, 94, 96.8, 97.8) + 0.2 * janela(t, 103, 105, 107.5, 109);
