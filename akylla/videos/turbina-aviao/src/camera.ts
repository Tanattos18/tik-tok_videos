import * as THREE from "three";
import { meio, pchip } from "./cinematica";

// Lista de trechos; entre eles a tela escurece (ver Composition.tsx). Y da pá em close: 400.
type K = [number, number, number, number, number, number, number, number];
type Trecho = { ks: K[]; deitada?: boolean };
const PY = 400;

const afastar = pchip([3, 30, 32, 38, 39.2], [10, 7.5, 13, 13, 10]);
// Dentro do corte: a câmera acompanha o ar, olhando o duto de lado.
const noNucleo = (ts: number[], xs: number[], fov: number): K[] => ts.map((t, i) => [t, xs[i], meio(xs[i]), -afastar(xs[i]), xs[i], meio(xs[i]), 0, fov]);
const amostras = (t0: number, t1: number, tabT: number[], tabX: number[]) => {
  const f = pchip(tabT, tabX);
  const ts: number[] = [];
  const xs: number[] = [];
  for (let t = t0; t <= t1 + 1e-6; t += 0.5) {
    ts.push(t);
    xs.push(f(t));
  }
  return { ts, xs };
};
const n = amostras(43, 79.5, [43, 43.2, 48.2, 52.4, 56.4, 60.4, 62, 66, 72.4, 75.4, 77.5, 78.1, 79.5], [4.6, 4.8, 12.5, 18, 24, 29.8, 31.6, 33, 35, 36.3, 37.7, 38.3, 39.1]);

const TRECHOS_K: Trecho[] = [
  // Gancho: a pá dentro do fogo
  {
    ks: [
      [0, 8, PY + 3, -30, 0, PY, 0, 50],
      [4.4, 5, PY + 2, -27, 0, PY, 0, 50],
      [6.4, -5, PY + 1, -28, 0, PY, 0, 52],
      [10, -14, PY, -22, 0, PY, 0, 56],
    ],
  },
  // Lá fora: a asa, o motor e a entrada de ar
  {
    ks: [
      [10, -72, -18, -86, 10, 3, 10, 36],
      [14.9, -62, -10, -62, 8, 3, 5, 36],
      [18.7, -52, -4, -30, -2, 1, 0, 44],
      [20.6, -34, -1, -6, 0, 0, 0, 58],
      [22.9, -11, 0, -1.5, 2, 0, 0, 72],
      [26.0, -5.4, 1.5, -3.2, 2, 3, 0, 78],
      [26.8, -4.8, 2, -4, 2, 3, 0, 78],
    ],
  },
  // Corte: quanto ar vai por fora
  {
    deitada: true,
    ks: [
      [26.8, 25, 0, -112, 25, 0, 0, 44],
      [35.8, 22, 0, -104, 22, 0, 0, 44],
      [40, 18, 0, -92, 18, 0, 0, 44],
      // Pelo caminho difícil: compressor, câmara e turbina
      ...noNucleo(n.ts, n.xs, 44),
    ],
  },
  // A pá de perto
  {
    ks: [
      [79.5, 10, PY + 5, -34, 0, PY + 1, 0, 46],
      [82.7, 4, PY + 3, -30, 0, PY + 1, 0, 46],
      [88.3, -1, PY, -34, -1, PY, 0, 46],
      [91.2, -1, PY, -32, -1, PY, 0, 46],
      [95.6, 3, PY + 2, -22, 1, PY + 2, 0, 46],
      [100.3, 0, PY + 3, -19, 0, PY + 2, 0, 46],
      [104.8, -8, PY - 2, -28, -1, PY, 0, 46],
      [108, -12, PY - 4, -34, 0, PY, 0, 46],
    ],
  },
  // Os dois eixos
  {
    deitada: true,
    ks: [
      [108, 25, 0, -100, 25, 0, 0, 44],
      [112.2, 34, 0, -66, 34, 0, 0, 44],
      [116.7, 24, 0, -94, 24, 0, 0, 44],
      [120.5, 22, 0, -100, 22, 0, 0, 44],
      [124.4, 26, 0, -96, 26, 0, 0, 44],
    ],
  },
  // Saindo pelo bocal
  {
    ks: [
      [124.4, 52, 3.4, -0.6, 70, 2, 0, 74],
      [125.9, 62, 3, -0.6, 90, 2, 0, 72],
      [127.7, 96, 5, -1, 200, 10, 0, 62],
    ],
  },
  // O avião lá fora
  {
    ks: [
      [127.7, 132, -14, -58, 34, 1, 0, 25],
      [132, 112, -18, -76, 26, 2, 0, 27],
      [136, 98, -22, -92, 20, 3, 0, 30],
    ],
  },
  // O caminho inteiro
  { deitada: true, ks: [[136, 24, 0, -98, 24, 0, 0, 44], [139.4, 24, 0, -94, 24, 0, 0, 44]] },
  // De volta à pá
  {
    ks: [
      [139.4, -14, PY - 4, -34, 0, PY, 0, 48],
      [144, 7, PY + 3, -30, 0, PY, 0, 50],
      [147, 10, PY + 4, -27, 0, PY, 0, 50],
    ],
  },
];

const TRECHOS = TRECHOS_K.map((tr) => {
  const ts = tr.ks.map((k) => k[0]);
  const canais = [1, 2, 3, 4, 5, 6, 7].map((c) => pchip(ts, tr.ks.map((k) => k[c])));
  return { de: ts[0], canais, deitada: !!tr.deitada };
});

const onda = (t: number, f: number, s: number) => Math.sin(t * f + s) * 0.6 + Math.sin(t * f * 2.17 + s * 3.1) * 0.4;

export const estadoCamera = (t: number) => {
  let tr = TRECHOS[0];
  for (const x of TRECHOS) if (t >= x.de) tr = x;
  const v = tr.canais.map((c) => c(t));
  const p = new THREE.Vector3(v[0], v[1], v[2]);
  const l = new THREE.Vector3(v[3], v[4], v[5]);
  // Tremor leve dentro da máquina e junto do fogo
  const tremor = (t > 43 && t < 79.5 ? 0.01 : 0) + (t < 10 || t > 139.4 ? 0.04 : 0);
  p.y += tremor * onda(t, 61, 1);
  p.z += tremor * onda(t, 73, 2);
  // Nos cortes, o motor fica de pé na tela (9:16) e o ar corre de cima para baixo.
  const up = tr.deitada ? new THREE.Vector3(-1, 0, 0) : new THREE.Vector3(0, 1, 0);
  return { p, l, fov: v[6], up, naPa: p.y > 200 };
};
