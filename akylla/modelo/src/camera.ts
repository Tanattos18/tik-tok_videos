import * as THREE from "three";
import { CX, coroaY, faseDe, pchip, theta, liso } from "./cinematica";

// A câmera é uma lista de trechos. Dentro de um trecho o movimento é contínuo. Entre trechos ela
// "atravessa o metal": a tela escurece e ela reaparece em outro ponto (ver Composition.tsx).
type K = [number, number, number, number, number, number, number, number?];

const cx = CX;

// Caminho do ar quente: da válvula de escape do cilindro 1 até o cano reto.
export const CURVA_ESCAPE = new THREE.CatmullRomCurve3(
  [
    [cx, 21.45, 2.2],
    [cx, 22.3, 2.6],
    [cx, 23.4, 4],
    [cx, 24, 8],
    [cx, 18, 13],
    [cx, 4, 15],
    [cx + 12, -7, 15],
    [22, -8, 15],
  ].map((p) => new THREE.Vector3(p[0], p[1], p[2])),
);

export const CURVA_LIQUIDO = new THREE.CatmullRomCurve3(
  [
    [cx + 5.6, 15, -2],
    [cx + 4.2, 15, 4],
    [cx - 1, 15.5, 6.2],
    [cx - 6, 17, 6],
    [-30, 22, 10],
    [-40, 25, 8],
    [-48, 25, 2],
  ].map((p) => new THREE.Vector3(p[0], p[1], p[2])),
);

const aoLongo = (curva: THREE.CatmullRomCurve3, t0: number, t1: number, s0: number, s1: number, n: number, fov: number): K[] => {
  const saida: K[] = [];
  for (let i = 0; i <= n; i++) {
    const f = i / n;
    const s = s0 + (s1 - s0) * f;
    const p = curva.getPointAt(Math.min(1, s));
    const l = curva.getPointAt(Math.min(1, s + 0.05));
    saida.push([t0 + (t1 - t0) * f, p.x, p.y, p.z, l.x, l.y, l.z, fov]);
  }
  return saida;
};

const TRECHOS_K: K[][] = [
  // Gancho: dentro da câmara de combustão
  [
    [0, cx + 2.6, 20.95, 1.4, cx - 1, 20.6, -0.6, 78],
    [2.2, cx + 2.5, 20.95, 1.3, cx - 1.2, 20.5, -0.5, 78],
  ],
  // Do capô, passando pela caixa do filtro, borboleta, coletor, bico, comando e válvula até o cilindro
  [
    [2.2, -48, 58, -88, 0, 16, 0, 40],
    [4.4, -54, 44, -84, 0, 14, 0, 40],
    [6.3, -46, 36, -78, 0, 13, 0, 42],
    [7.8, 30, 40, -52, 34, 22, -14, 50],
    [9.0, 67, 30, -14, 50, 24, -14, 60],
    [9.9, 61, 24.3, -14, 40, 24, -14, 65],
    [11.2, 50, 24, -14, 30, 24, -14, 65],
    [12.3, 43, 24, -14, 20, 24, -14, 65],
    [13.3, 30, 24.6, -14, 20, 24.4, -14, 65],
    [15.5, 25.4, 25, -14, 22, 24.8, -14, 65],
    [20.2, 24.6, 25, -14, 20, 24.8, -14, 65],
    [21.4, 18, 25, -14, 5, 25, -14, 68],
    [22.4, 4, 24.5, -14, -8, 24.5, -14, 68],
    [23.0, -8, 24.2, -14.2, -15, 24.1, -12, 68],
    [23.7, -15, 24.05, -12.5, -15, 24.3, -8, 68],
    [25.6, -15, 24.4, -9.6, -15, 24.9, -6.5, 65],
    [27.6, -15, 24.2, -8.6, cx, 24.8, -5.5, 65],
    [31.5, -15, 24.2, -6.2, cx, 23.2, -3, 65],
    [32.0, -15, 24.2, -5.8, cx, 23, -2.6, 65],
    [34.3, -15, 23.9, -4.0, cx, 21.8, -2.2, 65],
    [35.5, cx + 5.4, 31.8, -8.2, cx, 31, -2.2, 58],
    [38.9, cx + 4.8, 29.2, -8.2, cx, 29.5, -2.2, 58],
    [39.4, cx + 1, 27, -4.2, cx, 22, -2.2, 62],
    [39.9, cx, 23.6, -3.6, cx, 21.5, -2.3, 65],
    [41.2, cx, 22.7, -1.6, cx, 20, -0.4, 70],
    [41.9, cx, 21.5, -0.85, cx, 19, 0, 72],
    [42.4, cx, 20.5, -0.25, cx, 17, 0.6, 72],
    [43.2, cx + 0.6, 20.0, 0.8, cx, 15, 0, 72],
    [44.3, cx + 1, 20.4, 1.5, cx - 0.3, 12, -0.3, 72],
    [46.5, cx + 1.6, 20.85, 1.6, cx, 21.4, -2.2, 72],
    [47.4, cx + 1.7, 20.85, 1.6, cx, 21.2, -2.2, 72],
    [50.4, cx + 2.2, 20.95, 1.9, cx - 0.6, 18, -0.5, 72],
    [54.2, cx + 2.6, 20.95, 1.5, cx - 1, 20, -0.6, 76],
    [56.8, cx + 2.5, 20.98, 1.2, cx, 21.0, 0, 76],
    [58.5, cx + 1.7, 20.92, 0.9, cx, 21.0, 0, 70],
    [65.9, cx + 2.6, 20.92, 1.5, cx, 20.9, 0, 78],
    [67.8, cx + 2.7, 20.9, 1.6, cx, 20.5, 0, 78],
    [70.1, cx + 2.6, 15, 1.6, cx - 0.4, 13.5, 0, 78],
    [75.6, cx + 1.5, 13.3, 1, cx, 11.5, 0, 75],
    [76.4, cx + 0.4, 7.5, 0.8, cx, 0, 0, 70],
    [77.2, cx - 6, 3.2, 3.5, cx, 0, 0, 65],
    [78.0, -34, 4, 1.5, cx, 3, 0, 45],
    [78.8, -52, 4, 0.1, cx, 4, 0, 32],
    [82.9, -52, 4.5, 0.1, cx, 4.5, 0, 32],
    [84.7, -50, 10, -15, cx + 4, 8, 0, 42],
    [88.0, -62, 14, -50, 0, 11, 0, 42],
    [89.4, -60, 13, -52, 2, 10, 0, 42],
    [91.6, 42, 8, -30, 24, 0, 0, 50],
    [94.8, 46, 8, -36, 26, 0, -2, 50],
    [97.6, 62, 18, -74, 36, 2, -22, 45],
  ],
  // Mancal, corrente e sincronismo
  [
    [98.0, -32, 0.5, 0.5, -20, 0, 0, 50],
    [102.0, -31, 0.4, 0.3, -20, 0, 0, 50],
    [103.2, -30, 3, 4, -22, 8, 0, 58],
    [105.0, -30, 22, 6, -22, 30, 0, 60],
    [106.8, -52, 20, 0.1, -22, 17, 0, 50],
    [107.4, -66, 16, 0.1, -22, 16, 0, 50],
    [110.2, -66, 16, 0.1, -22, 16, 0, 50],
    [111.2, cx + 5.4, 31.8, -8.2, cx, 31, -2.2, 58],
    [113.2, cx + 5, 30, -8.2, cx, 30, -2.2, 58],
  ],
  // Líquido de arrefecimento até o radiador
  [
    ...aoLongo(CURVA_LIQUIDO, 113.6, 120.8, 0, 0.97, 16, 68),
    [121.4, -47, 26, 6, -52, 18, 0, 60],
    [124.7, -30, 26, 40, -52, 18, 0, 50],
  ],
  // De volta ao cilindro, escape e saída pelo cano
  [
    [125.3, cx + 2.6, 20.85, 1.0, cx - 0.3, 13, -0.3, 72],
    [129.5, cx + 2.6, 20.9, 0.5, cx - 0.2, 15, 0, 72],
    [131, cx + 1.7, 20.7, 1, cx, 21.4, 2.2, 70],
    [132.6, cx, 20.6, 0.2, cx, 21.6, 1.2, 70],
    [133.2, cx, 21.3, 0.75, cx, 22.5, 1.6, 70],
    [133.8, cx, 22.7, 1.6, cx, 23.6, 4, 70],
    ...aoLongo(CURVA_ESCAPE, 134.4, 136.96, 0.13, 0.97, 8, 70),
    [137.8, 30, -8, 15, 45, -8, 15, 70],
    [139.6, 46, -8, 15, 60, -8, 15, 70],
    [141.0, 60, -8, 15, 75, -8, 15, 70],
    [142.6, 84, -8, 15, 100, -8, 15, 70],
    [143.6, 104, -8, 15, 130, -6, 15, 65],
    [144.6, 135, -6, 18, 190, 10, 30, 60],
    [146.0, 240, 15, 95, 190, 30, 180, 50],
    [147.6, 480, 80, 170, 0, 35, 0, 38],
    [155, 540, 90, 150, 0, 30, 0, 38],
    [170, 560, 95, 130, -200, 25, 0, 38],
  ],
];

const TRECHOS = TRECHOS_K.map((ks) => {
  const ts = ks.map((k) => k[0]);
  const canais = [1, 2, 3, 4, 5, 6, 7].map((c) => pchip(ts, ks.map((k) => (k[c] as number) ?? 65)));
  return { de: ts[0], ate: ts[ts.length - 1], canais };
});

// Pequeno ruído determinístico para o tremor de câmera.
const onda = (t: number, f: number, s: number) => Math.sin(t * f + s) * 0.6 + Math.sin(t * f * 2.17 + s * 3.1) * 0.4;

export const estadoCamera = (t: number) => {
  let tr = TRECHOS[0];
  for (const x of TRECHOS) if (t >= x.de) tr = x;
  const v = tr.canais.map((c) => c(t));
  const p = new THREE.Vector3(v[0], v[1], v[2]);
  const l = new THREE.Vector3(v[3], v[4], v[5]);

  // No tempo de força a câmera desce colada na coroa do pistão.
  if (t >= 67.8 && t <= 75.6) {
    const c = coroaY(faseDe(theta(t), 0)) + 0.7;
    const m = liso(t, 67.8, 68.2);
    p.y = p.y * (1 - m) + c * m;
    l.y = p.y - 1.6;
  }

  // Tremor: gancho, explosão e passagem pelo escape.
  const tremor =
    0.05 * (t < 2.2 ? 1 : 0) +
    0.35 * Math.exp(-Math.max(0, t - 67.9) * 1.5) * (t > 67.8 ? 1 : 0) +
    0.04 * (t > 134 && t < 143.5 ? 1 : 0);
  p.x += tremor * onda(t, 61, 1);
  p.z += tremor * onda(t, 73, 2);
  l.x += tremor * onda(t, 53, 3) * 1.5;
  l.y += tremor * onda(t, 47, 4) * 1.5;
  return { p, l, fov: v[6] };
};
