import * as THREE from "three";
import { liso } from "../../../../akylla/base/mat";
import { X } from "./mundo";
import { marcadorGal, mundoEm } from "./tempo";

// Câmera: planos de 1 a 3 s, todos com corte (a tela faz o "chicote"). Posições são locais ao mundo da vez.
type V3 = [number, number, number];
type Plano = { t: number; p: V3 | ((t: number) => V3); l: V3 | ((t: number) => V3); fov?: number };
const PL: Plano[] = [];
const add = (t: number, p: Plano["p"], l: Plano["l"], fov = 38) => PL.push({ t, p, l, fov });
const mix = (a: V3, b: V3, m: number): V3 => [a[0] + (b[0] - a[0]) * m, a[1] + (b[1] - a[1]) * m, a[2] + (b[2] - a[2]) * m];
const expo = (a: number, b: number, m: number) => a * Math.pow(b / a, m); // zoom logarítmico: interpola o log da distância
export const G: V3 = [0.42, 1.39, 0.51]; // grão na mão do boneco
// direção (lon, lat) na esfera da Terra (textura equiretangular do Three: lon 0 em +x, lon +90 em -z)
export const dirTerra = (lon: number, lat: number): V3 => { const a = (lon * Math.PI) / 180, b = (lat * Math.PI) / 180; return [Math.cos(a) * Math.cos(b), Math.sin(b), -Math.sin(a) * Math.cos(b)]; };
const BR = dirTerra(-52, -12);
const por = (d: V3, k: number): V3 => [d[0] * k, d[1] * k, d[2] * k];
const R = 6.37;

// ---- Praia ----
add(0, [0.95, 1.6, 1.55], G, 34);
add(1.3, [0.55, 1.5, 0.95], G, 34);
add(2.58, [0.52, 1.46, 0.66], G, 30);
add(3.7, (t) => [0.5 + (t - 3.7) * 0.02, 1.44, 0.64], G, 30);
add(4.83, (t) => { const d = expo(0.15, 7, liso(t, 4.83, 7.8)); const v = mix(G, [3.6, 2.4, 5.4], 1); const n = Math.hypot(v[0] - G[0], v[1] - G[1], v[2] - G[2]); return [G[0] + ((v[0] - G[0]) / n) * d, G[1] + ((v[1] - G[1]) / n) * d, G[2] + ((v[2] - G[2]) / n) * d]; }, (t) => mix(G, [0, 1.2, 0], liso(t, 5.5, 7.8)), 36);
add(7.87, [0.7, 1.75, 1.0], [0.42, 1.3, 0.5], 36);
add(9.3, [0.1, 3.4, 3.2], [0.42, 1.2, 0.5], 40);
add(11.12, [7, 4.2, 11], [0, 1.1, 0], 40);
add(12.5, [16, 14, 21], [0, 0.5, 0], 40);
add(13.85, [0.3, 0.1, 1.5], [0, 0.02, 0.5], 40);
add(15.0, [0.3, 1.4, 2.6], [0, 0, 0.4], 40);
add(55.16, [3.2, 1.8, 3.4], [0, 1.2, 0.3], 36);
add(56.4, [0.9, 1.6, 1.55], G, 34);
add(57.4, [0.52, 1.46, 0.66], G, 30);
// ---- Terra (a cada plano o globo gira devagar, ver mundo.ts) ----
add(16.16, por(BR, R + 10), por(BR, 0), 40);
add(17.6, (t) => por(BR, R + 16 + (t - 17.6) * 0.8), por(BR, 0), 38);
add(19.05, (t) => por(BR, expo(R + 9, R + 24, liso(t, 19.05, 20.4))), por(BR, 0), 38);
add(20.5, (t) => { const d = dirTerra(-95 + (t - 20.5) * 1.5, 12); return por(d, R + 16); }, [0, 0, 0], 38);
add(22.04, (t) => por(BR, 46 - (t - 22.04) * 0.5), [0, 0, 0], 36);
add(24.0, [-34, 13, 26], [0, 0, 0], 36);
add(26.98, (t) => por(BR, expo(60, 140, liso(t, 26.98, 28.4))), [0, 0, 0], 32);
add(28.4, (t) => por(BR, expo(140, 400, liso(t, 28.4, 30.0))), [0, 0, 0], 32);
// ---- Sol e Terra ----
add(30.09, [0, 2, 130], [0, 2, 0], 40);
add(31.6, (t) => [2.5 + (t - 31.6) * 0.4, -27, 9], [0, -30, 0], 38);
add(32.9, (t) => [0, 6, 130 + (t - 32.9) * 10], [0, 2, 0], 40);
// ---- Sistema Solar (1 UA = 1 unidade) ----
const orb = (d: number): V3 => [0, d * 0.92, d * 0.38];
add(34.51, (t) => orb(expo(14, 170, liso(t, 34.51, 36.1))), [0, 0, 0], 40);
add(36.2, (t) => { const d = 170 + (t - 36.2) * 6; return [d * 0.5, d * 0.7, d * 0.5]; }, [0, 0, 0], 40);
add(38.49, (t) => orb(expo(170, 640, liso(t, 38.49, 41.6))), [0, 0, 0], 40);
// ---- Via Láctea (1 unidade = mil anos-luz) ----
add(42.01, (t) => { const m = marcadorGal(t); const d = expo(2.5, 70, liso(t, 42.01, 43.9)); return [m[0] + d * 0.3, 1 + d * 0.45, m[2] + d * 0.85]; }, (t) => { const m = marcadorGal(t); return mix(m, [0, 0, 0], liso(t, 42.6, 44)); }, 40);
add(44.0, (t) => { const d = expo(70, 270, liso(t, 44, 45.3)); return [0, d * 0.75, d * 0.6]; }, [0, 0, 0], 40);
add(45.33, (t) => [(t - 45.33) * 8, 215, 170], [0, 0, 0], 40);
add(47.0, (t) => [-30 + (t - 47) * 10, 130, 215], [0, 0, 0], 40);
add(48.24, (t) => { const m = liso(t, 48.24, 49.7); return [0 + 4 * m, 62 - 50 * m, 70 - 56 * m]; }, (t) => [0, 0, 0], 42);
add(49.8, (t) => [10 + (t - 49.8) * 1.4, 4, 18 - (t - 49.8) * 1.2], [0, 0, 0], 46);
add(51.22, (t) => [0, expo(60, 230, liso(t, 51.22, 53.1)), expo(70, 190, liso(t, 51.22, 53.1))], [0, 0, 0], 40);
add(53.2, (t) => [-(t - 53.2) * 8, 230, 190 + (t - 53.2) * 8], [0, 0, 0], 40);
PL.sort((a, b) => a.t - b.t);

const V = (v: Plano["p"], t: number): V3 => (typeof v === "function" ? v(t) : v);
export let distanciaFoco = 8;
export const posicionarCamera = (cam: THREE.PerspectiveCamera, t: number) => {
  let i = 0;
  while (i + 1 < PL.length && PL[i + 1].t <= t) i++;
  const a = PL[i];
  const p = V(a.p, t), l = V(a.l, t);
  const ox = X(mundoEm(t));
  cam.position.set(ox + p[0], p[1], p[2]);
  cam.lookAt(ox + l[0], l[1], l[2]);
  cam.fov = a.fov ?? 38; cam.near = 0.01; cam.far = 8000; cam.updateProjectionMatrix();
  distanciaFoco = Math.max(0.2, Math.hypot(p[0] - l[0], p[1] - l[1], p[2] - l[2]));
};
export const CORTES = PL.map((p) => p.t);
