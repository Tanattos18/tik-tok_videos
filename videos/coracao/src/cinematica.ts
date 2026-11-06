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

// Batimento: `batidas(t)` conta as batidas; devagar enquanto a gota viaja, para o olho acompanhar.
const BT = [0, 20, 22, 90, 92, 122];
const BN = [0, 22, 23.2, 65.7, 67.9, 101.2];
export const batidas = (t: number) => {
  let i = 0;
  while (i < BT.length - 2 && t > BT[i + 1]) i++;
  return BN[i] + ((t - BT[i]) / (BT[i + 1] - BT[i])) * (BN[i + 1] - BN[i]);
};
const bump = (f: number, a: number, b: number) => (f < a || f > b ? 0 : Math.sin(((f - a) / (b - a)) * Math.PI));
export const contracoes = (t: number) => {
  const f = batidas(t) % 1;
  return { atrio: bump(f, 0, 0.2), ventriculo: bump(f, 0.28, 0.66), f };
};
// Caminho da gota no lado direito (rd, de 0 a 1) e no esquerdo (re), segundo a narração
export const rd = pchip([17, 21.2, 35.1, 38.8, 53.2, 56.9], [0, 0.36, 0.36, 0.56, 0.56, 1]);
export const re = pchip([65.7, 69.1, 70.4, 72.6, 83.2, 87.2], [0, 0.32, 0.32, 0.56, 0.56, 1]);
