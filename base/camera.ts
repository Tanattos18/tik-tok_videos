import * as THREE from "three";
import { pchip } from "./mat";

// Lista de trechos: [t, px, py, pz, lx, ly, lz, fov]. Entre trechos, a tela escurece.
export type K = [number, number, number, number, number, number, number, number];
export type Cena = { cena: number; ks: K[]; up?: [number, number, number] };
export const fazerCamera = (cenas: Cena[]) => {
  const trs = cenas.map((c) => {
    const ts = c.ks.map((k) => k[0]);
    return { de: ts[0], cena: c.cena, up: c.up, f: [1, 2, 3, 4, 5, 6, 7].map((n) => pchip(ts, c.ks.map((k) => k[n]))) };
  });
  return (t: number) => {
    let tr = trs[0];
    for (const x of trs) if (t >= x.de) tr = x;
    const v = tr.f.map((f) => f(t));
    return { p: new THREE.Vector3(v[0], v[1], v[2]), l: new THREE.Vector3(v[3], v[4], v[5]), fov: v[6], cena: tr.cena, up: new THREE.Vector3(...(tr.up ?? [0, 1, 0])) };
  };
};
export const cortesDe = (cenas: Cena[]) => cenas.slice(1).map((c) => c.ks[0][0]);
