import * as THREE from "three";
import { liso } from "../mat";
import { altura } from "../tempo";
import { C, CENAS, MB, MF, MT, TORRE, bubuPos, lumiPos, tucaPos } from "./tempo";

type V = [number, number, number];
type Plano = { t: number; alvo: (t: number) => V; dist?: number; az?: number; el?: number; drift?: number; pos?: V; fov?: number; corte?: boolean };

const L = (a: number, dx = 0) => (t: number): V => { const p = lumiPos(t); return [p[0] + dx, p[1] + a, p[2]]; };
const B = (a: number) => (t: number): V => { const p = bubuPos(t); return [p[0], p[1] + a, p[2]]; };
const TU = (a: number) => (t: number): V => { const p = tucaPos(t); return [p[0], p[1] + a, p[2]]; };
const DU = (a = 1.8) => (t: number): V => { const p = lumiPos(t), b = bubuPos(t); return [(p[0] + b[0]) / 2, Math.min(p[1], b[1]) + a, 0]; };
const TRIO = (a = 1.8) => (t: number): V => { const p = lumiPos(t), b = bubuPos(t), u = tucaPos(t); return [(p[0] + b[0] + u[0]) / 3, Math.min(p[1], b[1], u[1]) + a, 0]; };
const fixo = (x: number, y: number, z: number) => (): V => [x, y, z];
const TX = TORRE.x, TZ = TORRE.z, TY = TORRE.y;
const planos: Plano[] = [];
const add = (p: Plano) => planos.push(p);

const especial: Record<string, Partial<Plano>> = {
  "ideia:0": { alvo: fixo(9, 8.4, -4), dist: 26, az: -0.2, el: 0.07, drift: 0.008 },
  "ideia:1": { alvo: L(2.2), dist: 6.8, az: 0.3, el: 0.02 },
  "ideia:2": { alvo: B(1), dist: 6.2, az: -0.2, el: 0.04 },
  "ideia:3": { alvo: L(2.6), dist: 7, az: 0.26, el: -0.16 },
  "ideia:4": { alvo: fixo(12, 6.6, -3), dist: 13, az: -0.2, el: 0.08 },
  "ideia:6": { alvo: fixo(11, 8, -3), dist: 19, az: 0.2, el: 0.05 },
  "ideia:7": { alvo: fixo(TX, 9.5, TZ), dist: 22, az: -0.28, el: 0.05 },
  "ideia:8": { alvo: L(2.2), dist: 6, az: 0.26, el: 0.02 },
  "ideia:9": { alvo: B(1), dist: 5.4, az: -0.18, el: 0.1 },
  "tuca:0": { alvo: fixo(46, 5.8, -2), dist: 21, az: -0.14, el: 0.1 },
  "tuca:1": { alvo: L(2.2), dist: 7, az: 0.34, el: 0.02 },
  "tuca:2": { alvo: TU(1.15), dist: 5.5, az: -0.22, el: 0.03 },
  "tuca:3": { alvo: TU(1.2), dist: 9, az: 0.3, el: 0.07, drift: -0.012 },
  "tuca:4": { alvo: TU(1.15), dist: 5.5, az: 0.14, el: 0.03 },
  "tuca:5": { alvo: B(1), dist: 6, az: 0.3, el: 0.04 },
  "tuca:6": { alvo: TU(1.1), dist: 5, az: -0.14, el: 0.1 },
  "tuca:7": { alvo: TRIO(1.5), dist: 17, az: 0.12, el: 0.06, drift: 0.008 },
  "tuca:8": { alvo: L(2.2), dist: 6.5, az: 0.3, el: 0.02 },
  "tuca:9": { alvo: L(2.2), dist: 8, az: -0.3, el: 0.02 },
  "tuca:10": { alvo: TU(1.2), dist: 5, az: -0.1, el: 0.03 },
  "tuca:11": { alvo: TRIO(1.4), dist: 15, az: -0.1, el: 0.07, drift: 0.012 },
  "tentativa:0": { alvo: fixo(11, 8, -3), dist: 30, az: -0.16, el: 0.06 },
  "tentativa:1": { alvo: B(1.2), dist: 8, az: 0.26, el: 0.04 },
  "tentativa:2": { alvo: fixo(3.6, 6.6, -2), dist: 13, az: -0.2, el: 0.08 },
  "tentativa:3": { alvo: TU(1.2), dist: 5.5, az: 0.2, el: 0.03 },
  "tentativa:4": { alvo: fixo(19.5, 5.8, -0.8), dist: 11, az: 0.3, el: 0.1, drift: 0.01 },
  "tentativa:5": { alvo: L(2.2), dist: 7, az: 0.3, el: 0.02 },
  "tentativa:6": { alvo: L(2.2), dist: 9, az: -0.2, el: 0.02 },
  "tentativa:7": { alvo: B(1), dist: 6, az: 0.2, el: 0.04 },
  "tentativa:8": { alvo: TU(1.2), dist: 5.2, az: -0.16, el: 0.03 },
  "construcao:0": { alvo: fixo(12.5, 8.5, -3), dist: 24, az: 0.22, el: 0.07 },
  "construcao:1": { alvo: fixo(TX - 1, 19, TZ), dist: 44, az: -0.16, el: 0.04 },
  "construcao:2": { alvo: fixo(TX, 34, TZ), pos: [TX + 8, 7, 30], fov: 66 },
  "construcao:3": { alvo: L(2.6), dist: 7, az: 0.28, el: -0.2 },
  "construcao:4": { alvo: fixo(TX, 36, TZ), pos: [TX - 7, 7, 32], fov: 68 },
  "construcao:5": { alvo: TU(1.2), dist: 5.2, az: 0.14, el: 0 },
  "construcao:6": { alvo: B(1), dist: 5.6, az: -0.2, el: -0.04 },
  "construcao:7": { alvo: (t) => { const b = bubuPos(t); return [b[0], Math.max(10, b[1] + 1), 0]; }, dist: 17, az: 0.5, el: 0.02 },
  "construcao:8": { alvo: fixo(TX, TY + 46, TZ), dist: 20, az: 0.36, el: 0.06 },
  "construcao:9": { alvo: L(2.6), dist: 7, az: 0.24, el: -0.2 },
  "construcao:10": { alvo: TU(1.2), dist: 5.2, az: 0.18, el: 0.02 },
  "construcao:11": { alvo: B(1), dist: 6.2, az: -0.2, el: 0.02 },
  "construcao:12": { alvo: fixo(TX, 25, TZ), dist: 78, az: -0.24, el: 0.05, drift: 0.008 },
  "construcao:13": { alvo: TRIO(1.7), dist: 15, az: 0.16, el: 0.03, drift: 0.012 },
  "construcao:14": { alvo: fixo(TX, 25, TZ), dist: 82, az: 0.22, el: 0.05, drift: -0.008 },
  "construcao:15": { alvo: L(2.2), dist: 7, az: 0.26, el: 0 },
  "tchau:0": { alvo: L(2.2), dist: 8, az: 0.24, el: 0 },
  "tchau:1": { alvo: TU(1.2), dist: 6, az: -0.14, el: 0.03 },
  "tchau:2": { alvo: TRIO(1.7), dist: 15, az: 0, el: 0.03 },
};
let alterna = 1;
for (const c of CENAS) {
  if (c.falas) c.falas.forEach((f, i) => {
    alterna = -alterna;
    const base: Plano = f.quem === "L" ? { t: f.de, alvo: L(2.2), dist: 6.6, az: 0.3 * alterna, el: 0.03 } : f.quem === "B" ? { t: f.de, alvo: B(1), dist: 6, az: 0.22 * alterna, el: 0.05 } : f.quem === "T" ? { t: f.de, alvo: TU(1.2), dist: 5.5, az: 0.2 * alterna, el: 0.03 } : { t: f.de, alvo: L(1.9), dist: 13, az: 0.3 * alterna, el: 0.1, drift: 0.012 * alterna };
    add({ ...base, ...(especial[`${c.id}:${i}`] ?? {}), t: i === 0 ? c.de : f.de - 0.25, corte: i === 0 });
  });
}
const pc = (id: string, n: number) => C(id).de + C(id).abre! + n;
add({ t: 0, alvo: fixo(-1.4, 5.8, -3), dist: 22, az: -0.18, el: 0.05, drift: 0.01, corte: true });
add({ t: C(MB).abre! - 0.6, alvo: DU(1.8), dist: 11, az: 0.26, el: 0.06, drift: 0.03 });
add({ t: pc(MB, 9), alvo: L(2.5), dist: 6.8, az: -0.2, el: 0, drift: 0.02 });
add({ t: pc(MB, 15), alvo: B(1.2), dist: 8, az: 0.26, el: 0.04 });
add({ t: pc(MB, 22), alvo: DU(1.8), dist: 15, az: -0.34, el: 0.1, drift: -0.03 });
add({ t: pc(MB, 34), alvo: L(2.4), dist: 7, az: 0.3, el: 0, drift: 0.02 });
add({ t: pc(MB, 42), alvo: DU(1.8), dist: 12, az: 0.1, el: 0.05, drift: 0.05 });
add({ t: pc(MB, 56), alvo: fixo(-1.5, 6.8, -3), dist: 26, az: 0.16, el: 0.1, drift: 0.01 });
add({ t: C(MT).de, alvo: TRIO(1.4), dist: 16, az: -0.48, el: 0.1, drift: 0.01, corte: true });
add({ t: pc(MT, 10), alvo: TU(1.3), dist: 8, az: -0.5, el: 0.05 });
add({ t: pc(MT, 18), alvo: TRIO(1.6), dist: 21, az: -0.16, el: 0.14 });
add({ t: pc(MT, 26), alvo: B(1.2), dist: 9, az: -0.4, el: 0.05 });
add({ t: pc(MT, 33), alvo: TRIO(1.4), dist: 14, az: 0.34, el: 0.09, drift: 0.015 });
add({ t: C(MF).de, alvo: fixo(TX, 26, TZ), pos: [TX + 6, 8, 34], fov: 68, corte: true });
add({ t: pc(MF, 0), alvo: TRIO(1.7), dist: 16, az: 0.22, el: 0.05, drift: 0.04 });
add({ t: pc(MF, 8), alvo: L(2.5), dist: 7, az: -0.2, el: 0, drift: 0.02 });
add({ t: pc(MF, 14), alvo: TU(1.3), dist: 7.5, az: 0.24, el: 0.05 });
add({ t: pc(MF, 20), alvo: B(1.3), dist: 8, az: -0.22, el: 0.05 });
add({ t: pc(MF, 28), alvo: fixo(TX, 18, TZ), dist: 52, az: 0.2, el: 0.06, drift: -0.02 });
add({ t: pc(MF, 40), alvo: TRIO(1.7), dist: 14, az: -0.2, el: 0.03, drift: 0.04 });
add({ t: pc(MF, 54), alvo: TRIO(1.8), dist: 17, az: 0.16, el: 0.05, drift: 0.02 });
planos.sort((a, b) => a.t - b.t);

const avaliar = (p: Plano, t: number) => {
  const a = p.alvo(t);
  if (p.pos) return { pos: p.pos as V, alvo: a, fov: p.fov ?? 38 };
  const az = (p.az ?? 0) + (p.drift ?? 0) * (t - p.t);
  const el = p.el ?? 0.08;
  const d = p.dist ?? 12;
  return { pos: [a[0] + Math.sin(az) * Math.cos(el) * d, a[1] + Math.sin(el) * d, a[2] + Math.cos(az) * Math.cos(el) * d] as V, alvo: a, fov: p.fov ?? 38 };
};
export const posicionarCamera = (cam: THREE.PerspectiveCamera, t: number) => {
  let i = 0;
  while (i + 1 < planos.length && planos[i + 1].t <= t) i++;
  const atual = avaliar(planos[i], t);
  let { pos, alvo, fov } = atual;
  if (i > 0 && !planos[i].corte) {
    const m = liso(t, planos[i].t, planos[i].t + 1);
    if (m < 1) {
      const ant = avaliar(planos[i - 1], t);
      pos = pos.map((v, k) => ant.pos[k] + (v - ant.pos[k]) * m) as V;
      alvo = alvo.map((v, k) => ant.alvo[k] + (v - ant.alvo[k]) * m) as V;
      fov = ant.fov + (fov - ant.fov) * m;
    }
  }
  // Se um barranco ficar entre a câmera e o alvo, sobe a câmera até ver por cima
  let cy = Math.max(altura(Math.round(pos[0]), Math.round(pos[2])) + 1, pos[1]);
  for (let k = 1; k < 16; k++) {
    const s = k / 16;
    if (s > 0.8) continue;
    const chaoNaLinha = altura(Math.round(pos[0] + (alvo[0] - pos[0]) * s), Math.round(pos[2] + (alvo[2] - pos[2]) * s));
    if (chaoNaLinha <= 4) continue; // chão plano: mantém a altura do plano
    const h = chaoNaLinha + 2.2; // barranco: a parte de baixo do quadro também fica livre
    const linha = cy + (alvo[1] - cy) * s;
    if (linha < h) cy += (h - linha) / (1 - s);
  }
  cam.position.set(pos[0], cy, pos[2]);
  cam.lookAt(alvo[0], alvo[1], alvo[2]);
  if (Math.abs(cam.fov - fov) > 0.01) {
    cam.fov = fov;
    cam.updateProjectionMatrix();
  }
};
