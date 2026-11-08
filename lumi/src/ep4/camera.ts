import * as THREE from "three";
import { liso } from "../mat";
import { altura } from "../tempo";
import { C, CASA, CENAS, MA, MF, pos } from "./tempo";

type V = [number, number, number];
type Plano = { t: number; alvo: (t: number) => V; dist?: number; az?: number; el?: number; drift?: number; pos?: V; fov?: number; corte?: boolean };

const P = (q: "L" | "E" | "M", a: number) => (t: number): V => { const p = pos(q, t); return [p[0], p[1] + a, p[2]]; };
const ALT = { L: 2.2, E: 2.0, M: 2.45 };
const TRIO = (a = 1.8) => (t: number): V => { const l = pos("L", t), e = pos("E", t), m = pos("M", t); return [(l[0] + e[0] + m[0]) / 3, Math.min(l[1], e[1], m[1]) + a, (l[2] + e[2] + m[2]) / 3]; };
const fixo = (x: number, y: number, z: number) => (): V => [x, y, z];
const { x: cx, z: cz, y: cy } = CASA;
const planos: Plano[] = [];
const add = (p: Plano) => planos.push(p);

const especial: Record<string, Partial<Plano>> = {
  "chegada:0": { alvo: fixo(12, 8, -5), dist: 46, az: 0.12, el: 0.08, drift: 0.006 },
  "chegada:2": { alvo: fixo(33, 5.6, -0.5), dist: 16, az: 0.3, el: 0.08 },
  "chegada:5": { alvo: fixo(23.3, 6.3, -0.6), dist: 8.5, az: 0.24, el: 0.06 },
  "casa:0": { alvo: fixo(cx, cy + 2, cz + 1), dist: 22, az: -0.12, el: 0.12 },
  "casa:4": { alvo: fixo(cx, cy + 2.6, cz), dist: 25, az: 0.24, el: 0.14, drift: -0.01 },
  "casa:5": { alvo: fixo(cx, cy + 4, cz), dist: 22, az: -0.2, el: 0.08 },
  "casa:6": { alvo: fixo(cx, cy + 3, cz), dist: 21, az: -0.42, el: 0.1 },
  "casa:7": { alvo: fixo(27, 5.6, -1), dist: 18, az: 0.3, el: 0.1 },
  "casa:10": { alvo: fixo(27.5, 6.5, -1), dist: 20, az: 0.2, el: 0.12 },
  "casa:12": { alvo: P("M", ALT.M), dist: 6.5, az: -0.15, el: 0.02 },
  "miguel:1": { alvo: fixo(cx, cy + 1.6, cz + 3), dist: 11, az: 0.08, el: 0.06 },
  "miguel:4": { alvo: (t) => { const p = pos("M", t); return [p[0], p[1] + 1.8, p[2] - 1]; }, dist: 12, az: 0.42, el: 0.1 },
  "miguel:10": { alvo: TRIO(1.9), dist: 16, az: 0.1, el: 0.05, drift: 0.01 },
  "tchau:2": { alvo: TRIO(1.9), dist: 13, az: -0.08, el: 0.03 },
  "tchau:3": { alvo: TRIO(1.9), dist: 12, az: 0.1, el: 0.03 },
};
let alterna = 1;
for (const c of CENAS) {
  if (c.falas) c.falas.forEach((f, i) => {
    alterna = -alterna;
    const q = f.quem as "L" | "E" | "M" | "N";
    const base: Plano = q === "N" ? { t: f.de, alvo: TRIO(1.9), dist: 14, az: 0.28 * alterna, el: 0.08, drift: 0.01 * alterna } : { t: f.de, alvo: P(q, ALT[q]), dist: 6.6, az: 0.28 * alterna, el: 0.03 };
    add({ ...base, ...(especial[`${c.id}:${i}`] ?? {}), t: i === 0 ? c.de : f.de - 0.25, corte: i === 0 });
  });
}
const pc = (id: string, n: number) => C(id).de + C(id).abre! + n;
add({ t: 0, alvo: fixo(-1, 5.9, -3), dist: 22, az: -0.18, el: 0.05, drift: 0.01, corte: true });
add({ t: C(MA).abre! + 3, alvo: TRIO(1.8), dist: 12, az: 0.24, el: 0.06, drift: 0.03 });
add({ t: pc(MA, 10), alvo: P("E", ALT.E), dist: 7, az: -0.2, el: 0.02 });
add({ t: pc(MA, 16), alvo: P("M", ALT.M), dist: 7.5, az: 0.24, el: 0.02 });
add({ t: pc(MA, 22), alvo: TRIO(1.8), dist: 15, az: -0.3, el: 0.1, drift: -0.03 });
add({ t: pc(MA, 34), alvo: P("L", ALT.L), dist: 7, az: 0.3, el: 0, drift: 0.02 });
add({ t: pc(MA, 42), alvo: TRIO(1.8), dist: 12, az: 0.1, el: 0.05, drift: 0.04 });
add({ t: pc(MA, 56), alvo: fixo(-1.5, 6.6, -3), dist: 25, az: 0.16, el: 0.1, drift: 0.01 });
add({ t: C(MF).de, alvo: fixo(cx, cy + 4, cz), dist: 30, az: 0.18, el: 0.12, corte: true });
add({ t: pc(MF, 2), alvo: TRIO(1.8), dist: 14, az: 0.2, el: 0.05, drift: 0.03 });
add({ t: pc(MF, 10), alvo: P("M", ALT.M), dist: 7.5, az: -0.2, el: 0.02 });
add({ t: pc(MF, 16), alvo: P("E", ALT.E), dist: 7, az: 0.22, el: 0.03 });
add({ t: pc(MF, 22), alvo: fixo(cx - 1, 6.5, 0), dist: 24, az: -0.2, el: 0.06, drift: 0.02 });
add({ t: pc(MF, 32), alvo: P("L", ALT.L), dist: 7, az: 0.26, el: 0, drift: 0.02 });
add({ t: pc(MF, 40), alvo: TRIO(1.8), dist: 13, az: -0.22, el: 0.04, drift: 0.04 });
add({ t: pc(MF, 54), alvo: fixo(cx - 1, 7, -2), dist: 30, az: 0.14, el: 0.08, drift: 0.01 });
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
  let { pos: ps, alvo, fov } = atual;
  if (i > 0 && !planos[i].corte) {
    const m = liso(t, planos[i].t, planos[i].t + 1);
    if (m < 1) {
      const ant = avaliar(planos[i - 1], t);
      ps = ps.map((v, k) => ant.pos[k] + (v - ant.pos[k]) * m) as V;
      alvo = alvo.map((v, k) => ant.alvo[k] + (v - ant.alvo[k]) * m) as V;
      fov = ant.fov + (fov - ant.fov) * m;
    }
  }
  // Barranco entre a câmera e o alvo: sobe a câmera só o necessário
  let cyy = Math.max(altura(Math.round(ps[0]), Math.round(ps[2])) + 1, ps[1]);
  for (let k = 1; k < 16; k++) {
    const s = k / 16;
    if (s > 0.8) continue;
    const ch = altura(Math.round(ps[0] + (alvo[0] - ps[0]) * s), Math.round(ps[2] + (alvo[2] - ps[2]) * s));
    if (ch <= 4) continue;
    const h = ch + 2.2;
    const lin = cyy + (alvo[1] - cyy) * s;
    if (lin < h) cyy += (h - lin) / (1 - s);
  }
  cam.position.set(ps[0], cyy, ps[2]);
  cam.lookAt(alvo[0], alvo[1], alvo[2]);
  if (Math.abs(cam.fov - fov) > 0.01) {
    cam.fov = fov;
    cam.updateProjectionMatrix();
  }
};
