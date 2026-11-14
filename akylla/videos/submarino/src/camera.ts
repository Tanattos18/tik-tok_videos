import * as THREE from "three";
import { pchip } from "./cinematica";

export const Y2 = 900; // corte transversal
export const Y3 = 1600; // por dentro do casco
// Fora: posição relativa ao submarino. Corte e interior: posição absoluta.
type K = [number, number, number, number, number, number, number, number];
const CENAS: { ks: K[]; cena: number }[] = [
  { cena: 1, ks: [[0, -48, 5, -26, 0, 1.5, 0, 36], [5.4, -46, 5, -22, 0, 1.5, 0, 36], [10, -44, 4, -20, 0, 1.5, 0, 36], [13, -36, 4, -18, 0, 1.5, 0, 38]] },
  { cena: 2, ks: [[13, 2, Y2 + 1, 58, 0, Y2 + 0.5, 0, 26], [22.3, 0, Y2 + 0.5, 52, 0, Y2 + 0.5, 0, 26], [38.2, 0, Y2 + 0.5, 54, 0, Y2 + 0.5, 0, 26], [47.5, 0, Y2 + 0.5, 52, 0, Y2 + 0.5, 0, 26]] },
  { cena: 1, ks: [[47.5, -44, 3, -24, 0, 0, 0, 36], [51, -46, 6, -20, 0, 0, 0, 36], [65.5, -40, 12, -24, 2, 0, 0, 38]] },
  { cena: 2, ks: [[65.5, 0, Y2 + 0.5, 72, 0, Y2 + 0.5, 0, 26], [70.6, 0, Y2 + 0.5, 66, 0, Y2 + 0.5, 0, 26]] },
  { cena: 3, ks: [[70.6, -20, Y3 - 0.4, 0, 20, Y3 - 0.4, 0, 62], [79.8, -2, Y3 - 0.2, 0.6, 30, Y3 - 0.6, 0, 62]] },
  { cena: 1, ks: [[79.8, 40, 8, -26, 6, 0, 0, 38], [83.5, 36, 3, -18, 20, 0, 0, 34], [88.5, -36, 4, -22, -2, 0, 0, 38], [92.9, -42, 6, -16, -10, 0, 0, 36], [97.8, -40, 4, -22, -4, 0, 0, 38]] },
  { cena: 2, ks: [[97.8, 0, Y2 + 0.5, 52, 0, Y2 + 0.5, 0, 26], [106.8, 0, Y2 + 0.5, 54, 0, Y2 + 0.5, 0, 26]] },
  { cena: 1, ks: [[106.8, -44, -6, -26, 0, 0, 0, 36], [109.9, -46, 5, -24, 0, 1, 0, 36], [116, -44, 5, -20, 0, 1.5, 0, 36], [122, -40, 6, -24, 2, 1.5, 0, 36]] },
];
const TRS = CENAS.map((c) => {
  const ts = c.ks.map((k) => k[0]);
  return { de: ts[0], cena: c.cena, c: [1, 2, 3, 4, 5, 6, 7].map((n) => pchip(ts, c.ks.map((k) => k[n]))) };
});
export const estadoCamera = (t: number) => {
  let tr = TRS[0];
  for (const x of TRS) if (t >= x.de) tr = x;
  const v = tr.c.map((f) => f(t));
  return { p: new THREE.Vector3(v[0], v[1], v[2]), l: new THREE.Vector3(v[3], v[4], v[5]), fov: v[6], cena: tr.cena };
};
