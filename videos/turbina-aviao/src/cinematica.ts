// Turbofan no estilo do CFM56-7B do Boeing 737. Eixo do motor em +x, sentido do ar. Unidade: 1 = 10 cm.
// Tudo que gira sai de duas funções do tempo (n1 e n2); velocidades reduzidas para o olho acompanhar.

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

export const n1 = (t: number) => t * 1.5; // radianos: eixo de baixa (fan e turbina de baixa)
export const n2 = (t: number) => -t * 3.1; // eixo de alta (compressor e turbina de alta), gira mais rápido

const XN = [3, 6, 14, 22, 30, 32, 37, 39, 41, 52, 58];
export const hub = pchip(XN, [2.6, 2.7, 3, 3.2, 3.4, 3.1, 3, 3.1, 3, 2.2, 1.3]);
export const caixa = pchip(XN, [5, 4.7, 4.3, 4, 3.9, 4.9, 4.9, 4.4, 4.7, 5.2, 4]);
export const meio = (x: number) => (hub(x) + caixa(x)) / 2;
export const nacelaDentro = pchip([-14, -6, 0, 12, 28], [8.4, 8.9, 8.8, 8.3, 7.3]);
export const carenagem = pchip([3, 12, 30, 44, 54], [5.2, 5.5, 5.9, 5.8, 4.5]);

// Fileiras: as 3 primeiras do compressor são do eixo do fan; as outras 9, do eixo de alta.
export const FILEIRAS = Array.from({ length: 12 }, (_, i) => ({ x: 6.2 + i * 2, n: 26 + i * 3, eixo: i < 3 ? 1 : 2, i }));
export const TURBINA_BAIXA = [43, 46, 49, 52];
export const X_ALTA = 40;

// Caminho das partículas: s de 0 a 1 vira posição em x, com o ar se demorando onde está apertado.
const XB = pchip([0, 0.2, 0.34, 0.68, 1], [-44, -10, 3, 34, 88]);
const XC = pchip([0, 0.17, 0.3, 0.56, 0.72, 0.85, 1], [-44, -10, 3, 30, 38, 58, 120]);
const FORA_I = pchip([-44, -5, 0, 3, 30, 54, 90], [3, 2.8, 4.6, 5.25, 5.95, 4.6, 5]);
const FORA_E = pchip([-44, -14, 0, 28, 90], [17, 8.3, 8.7, 7.2, 8.5]);
const DENTRO_I = pchip([-44, -5, 0, 3, 14, 22, 30, 37, 52, 66, 120], [0.2, 0.3, 2.6, 2.65, 3, 3.2, 3.42, 3.05, 2.25, 0.3, 0.2]);
const DENTRO_E = pchip([-44, -5, 0, 3, 14, 22, 30, 37, 52, 58, 120], [7.5, 4.5, 4.7, 4.95, 4.25, 3.95, 3.86, 4.85, 5.15, 3.9, 3.2]);

export const arFora = (s: number, f: number) => {
  const x = XB(s);
  return { x, r: FORA_I(x) + (FORA_E(x) - FORA_I(x)) * f };
};
export const arDentro = (s: number, f: number) => {
  const x = XC(s);
  return { x, r: DENTRO_I(x) + (DENTRO_E(x) - DENTRO_I(x)) * f };
};
// Cor do ar: fria na entrada, esquentando com a compressão e a chama.
const CX = [-44, 6, 20, 30, 36, 50, 120];
const CR = pchip(CX, [0.55, 0.65, 1, 1, 1, 1, 0.6]);
const CG = pchip(CX, [0.8, 0.9, 0.95, 0.75, 0.5, 0.4, 0.22]);
const CB = pchip(CX, [1, 1, 0.75, 0.3, 0.12, 0.1, 0.1]);
export const corAr = (x: number): [number, number, number] => [CR(x), CG(x), CB(x)];

// Pá da turbina em close: perfil (a de 0 a 2pi) em cada altura y, em coordenadas locais.
export const PA = { corda: 12, esp: 3.4, altura: 24, curva: 1.7, torcao: 0.3 };
export const pontoPa = (a: number, y: number, folga = 0): [number, number, number] => {
  const v = y / PA.altura + 0.5;
  const fi = PA.torcao * (v - 0.5);
  const cx = (Math.cos(a) * PA.corda) / 2;
  const th = (Math.sin(a) * PA.esp * (1 - 0.32 * Math.cos(a))) / 2 + (folga * Math.sign(Math.sin(a) || 1));
  const cz = PA.curva * (1 - ((2 * cx) / PA.corda) ** 2) + th;
  return [cx * Math.cos(fi) - cz * Math.sin(fi), y, cx * Math.sin(fi) + cz * Math.cos(fi)];
};
