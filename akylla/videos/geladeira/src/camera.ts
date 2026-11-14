import * as THREE from "three";
import { pchip } from "./cinematica";

// Lista de trechos; a tela escurece entre eles (Composition.tsx). Y2 = cena do pistão; Y3 = tubo fino.
export const Y2 = 400;
export const Y3 = 800;
type K = [number, number, number, number, number, number, number, number];
const CENAS: { ks: K[]; deitada?: boolean }[] = [
  // Cozinha e corte: o circuito todo
  {
    ks: [
      [0, 9, 10, 34, 0, 9.5, 0, 38],
      [6.4, 7, 10, 31, 0, 9.5, 0, 38],
      [10, 4, 10, 30, 0, 9.5, 0, 38],
      [14.4, 2, 10, 30, 0, 9.5, 0, 38],
      [16, 18, 11, 28, 0, 9.5, 0, 38],
      [22.3, 29, 12, 20, 0, 9.5, -1, 38],
      [27.9, 32, 12, 14, 0, 9.5, -2, 38],
      [30.3, 15, 5, 0, 0, 2.4, -2.6, 36],
      [33.7, 11, 3, -0.5, 0, 2.2, -2.6, 34],
      [37.3, 9, 2.6, -1, 0, 2.2, -2.6, 32],
    ],
  },
  // O pistão por dentro
  { ks: [[37.3, 3, Y2 + 5, 27, 0, Y2 + 3, 0, 40], [47, -2, Y2 + 4, 24, 0, Y2 + 3, 0, 40]] },
  // A serpentina por trás
  {
    ks: [
      [47, 10, 10, -28, 0, 9.5, -4, 38],
      [52, 7, 11, -25, 0, 9.5, -4, 38],
      [56.2, 3, 10, -19, 0, 10, -4.4, 44],
      [60.9, -2, 11, -16, 0, 10, -4.4, 44],
      [63.6, -4, 13, -15, 0, 13, -4.4, 44],
      [67.7, -6, 15, -13, 0, 15, -4.4, 44],
    ],
  },
  // O tubo fino
  {
    deitada: true,
    ks: [
      [67.7, -6, Y3, -23, -6, Y3, 0, 42],
      [72.8, 0, Y3, -25, 0, Y3, 0, 42],
      [75.4, 3.5, Y3, -26, 3.5, Y3, 0, 42],
      [79.1, 6.5, Y3, -25, 6.5, Y3, 0, 42],
      [86.8, 7.5, Y3, -27, 7.5, Y3, 0, 42],
    ],
  },
  // Lá em cima, o congelador; depois a volta completa
  {
    ks: [
      [86.8, 13, 15.5, 1, 0, 15.5, -2, 36],
      [90.3, 20, 12, 6, 0, 10, -1, 36],
      [95.2, 30, 12, 14, 0, 9.5, -1, 38],
      [99.9, 32, 11, 12, 0, 9.5, -1, 38],
      [103.7, 30, 10, 13, 0, 9.5, -1, 38],
    ],
  },
  // A porta aberta
  { ks: [[103.7, -9, 10, 33, 0, 9.5, 0, 38], [109, -3, 9, 27, 0, 8.5, 1, 38]] },
  // O calor saindo por trás e o motor
  {
    ks: [
      [109, -22, 12, -24, 0, 10, -4, 38],
      [113.9, -15, 6, -20, 0, 4, -3, 38],
      [117.9, -13, 4, -17, 0, 3, -3, 36],
    ],
  },
  { ks: [[117.9, -8, 10, 33, 0, 9.5, 0, 38], [126, 8, 11, 30, 0, 9.5, 0, 38]] },
];
const TRECHOS = CENAS.map((c) => {
  const ts = c.ks.map((k) => k[0]);
  const canais = [1, 2, 3, 4, 5, 6, 7].map((n) => pchip(ts, c.ks.map((k) => k[n])));
  return { de: ts[0], canais, deitada: !!c.deitada };
});
export const estadoCamera = (t: number) => {
  let tr = TRECHOS[0];
  for (const x of TRECHOS) if (t >= x.de) tr = x;
  const v = tr.canais.map((c) => c(t));
  return {
    p: new THREE.Vector3(v[0], v[1], v[2]),
    l: new THREE.Vector3(v[3], v[4], v[5]),
    fov: v[6],
    up: tr.deitada ? new THREE.Vector3(-1, 0, 0) : new THREE.Vector3(0, 1, 0),
    cena: v[1] > 600 ? 3 : v[1] > 200 ? 2 : 1,
  };
};
