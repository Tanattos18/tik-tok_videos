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

// Conjunto planetário: Zs, Zp e Zr dentes. Vale sempre: ws*Zs + wr*Zr = wc*(Zs+Zr).
export const ZS = 24;
export const ZP = 18;
export const ZR = 60;
export type Modo = "anel" | "sol" | "direto" | "re";
export const modoEm = (t: number): Modo => (t < 61.7 ? "anel" : t < 65.7 ? "sol" : t < 70.3 ? "direto" : t < 74.5 ? "re" : "anel");
const W = 1.05; // velocidade de entrada, rad/s
const velocidades = (m: Modo) => {
  if (m === "anel") return { s: W, r: 0, c: (W * ZS) / (ZS + ZR) };
  if (m === "sol") return { s: 0, r: W, c: (W * ZR) / (ZS + ZR) };
  if (m === "direto") return { s: W, r: W, c: W };
  return { s: W, r: (-W * ZS) / ZR, c: 0 };
};
// Ângulos integrados de 1/30 em 1/30 s, para funcionar em qualquer quadro.
const N = 122 * 30;
const TAB = (() => {
  const a = { s: new Float64Array(N), r: new Float64Array(N), c: new Float64Array(N) };
  for (let i = 1; i < N; i++) {
    const v = velocidades(modoEm((i - 1) / 30));
    a.s[i] = a.s[i - 1] + v.s / 30;
    a.r[i] = a.r[i - 1] + v.r / 30;
    a.c[i] = a.c[i - 1] + v.c / 30;
  }
  return a;
})();
export const angulos = (t: number) => {
  const i = Math.min(N - 1, Math.max(0, Math.round(t * 30)));
  const s = TAB.s[i];
  const r = TAB.r[i];
  const c = TAB.c[i];
  // Planetária: gira em relação ao suporte, engrenada no sol
  return { s, r, c, p: c - ((s - c) * ZS) / ZP };
};
export const saida = (t: number) => velocidades(modoEm(t)).c / W;
// Conversor: bomba presa ao motor; turbina presa às rodas
export const bomba = (t: number) => t * 3.2;
const TURB = [0, 22, 26, 30.7, 32, 35, 103.3, 105.5, 121];
const WT = [0, 0, 1.9, 1.9, 0, 0, 2.6, 3.2, 3.2];
const wTurb = pchip(TURB, WT);
const TT = (() => {
  const a = new Float64Array(N);
  for (let i = 1; i < N; i++) a[i] = a[i - 1] + wTurb((i - 1) / 30) / 30;
  return a;
})();
export const turbina = (t: number) => TT[Math.min(N - 1, Math.max(0, Math.round(t * 30)))];
export const velTurbina = wTurb;
