import * as THREE from "three";
import { pchip } from "./cinematica";

// Cenas em alturas diferentes: planetário (0), conversor, embreagens, válvulas e câmbio inteiro.
export const YC = 400;
export const YE = 800;
export const YV = 1200;
export const YT = 1600;
type K = [number, number, number, number, number, number, number, number];
const CENAS: { ks: K[]; up?: boolean }[] = [
  { ks: [[0, 0, 0, 96, 0, 0, 0, 32], [6.3, 8, 8, 94, 0, 0, 0, 32], [9.6, -8, 5, 94, 0, 0, 0, 32]] },
  {
    ks: [
      [9.6, 36, YC + 14, 46, 0, YC, 0, 34],
      [14.3, 34, YC + 11, 46, 0, YC, 0, 34],
      [21.9, 28, YC + 6, 50, 0, YC, 0, 34],
      [28.3, 38, YC + 4, 36, 0, YC, 0, 34],
      [35.3, 30, YC + 8, 46, 0, YC, 0, 34],
    ],
  },
  {
    ks: [
      [35.3, 4, 4, 100, 0, 0, 0, 32],
      [39.1, 0, 0, 56, 0, 0, 0, 32],
      [40.9, 4, 4, 74, 0, 0, 0, 32],
      [44.8, 0, 0, 94, 0, 0, 0, 32],
      [51.3, 10, 10, 92, 0, 0, 0, 32],
      [56.3, 0, 0, 94, 0, 0, 0, 32],
      [74.3, 0, 0, 96, 0, 0, 0, 32],
    ],
  },
  { ks: [[74.3, 0, YE + 11, 50, 0, YE + 1, 0, 32], [78.1, 0, YE + 8, 44, 0, YE + 1, 0, 32], [82, 12, YE + 7, 42, 0, YE + 1, 0, 32]] },
  { ks: [[82, 0, YV, 40, 0, YV, 0, 36], [86, 2, YV + 2, 38, 0, YV, 0, 36], [91.8, -2, YV - 1, 40, 0, YV, 0, 36]] },
  { ks: [[91.8, -14, YE + 9, 42, 0, YE + 1, 0, 32], [99, -6, YE + 7, 46, 0, YE + 1, 0, 32]] },
  { ks: [[99, 44, YT + 18, 58, 0, YT, 0, 34], [103.2, 50, YT + 14, 50, 0, YT, 0, 34]] },
  { ks: [[103.2, 30, YC + 5, 44, 0, YC, 0, 34], [108.7, 34, YC + 10, 38, 0, YC, 0, 34]] },
  { ks: [[108.7, 6, 5, 98, 0, 0, 0, 32], [121, -8, 4, 92, 0, 0, 0, 32]] },
];
const TRS = CENAS.map((c) => {
  const ts = c.ks.map((k) => k[0]);
  return { de: ts[0], c: [1, 2, 3, 4, 5, 6, 7].map((n) => pchip(ts, c.ks.map((k) => k[n]))) };
});
export const estadoCamera = (t: number) => {
  let tr = TRS[0];
  for (const x of TRS) if (t >= x.de) tr = x;
  const v = tr.c.map((f) => f(t));
  const y = v[1];
  return { p: new THREE.Vector3(v[0], y, v[2]), l: new THREE.Vector3(v[3], v[4], v[5]), fov: v[6], cena: y > 1500 ? 5 : y > 1100 ? 4 : y > 700 ? 3 : y > 300 ? 2 : 1 };
};
