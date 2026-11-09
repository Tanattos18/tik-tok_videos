import * as THREE from "three";
import { liso } from "../mat";
import { altura } from "../tempo";
import { C, CENAS, CIRC, HORTA, MA, MF, QUAD, TRI, pos } from "./tempo";

type V = [number, number, number];
type Plano = { t: number; alvo: (t: number) => V; dist?: number; az?: number; el?: number; drift?: number; pos?: V; fov?: number; corte?: boolean };

const P = (q: "L" | "E" | "M", a: number) => (t: number): V => { const p = pos(q, t); return [p[0], p[1] + a, p[2]]; };
const ALT = { L: 2.2, E: 2.0, M: 2.45 };
const TRIO = (a = 1.8) => (t: number): V => { const l = pos("L", t), e = pos("E", t), m = pos("M", t); return [(l[0] + e[0] + m[0]) / 3, 4 + a, (l[2] + e[2] + m[2]) / 3]; };
const fixo = (x: number, y: number, z: number) => (): V => [x, y, z];
const HX = HORTA.x, HZ = HORTA.z;
const planos: Plano[] = [];
const add = (p: Plano) => planos.push(p);

const especial: Record<string, Partial<Plano>> = {
  "descoberta:6": { alvo: fixo(HX, 4.6, 0), dist: 20, az: -0.12, el: 0.24, drift: 0.006 },
  "descoberta:7": { alvo: fixo(QUAD[0] + 0.8, 5.2, QUAD[2]), dist: 11, az: -0.2, el: 0.16, drift: 0.006 },
  "tentativas:0": { alvo: fixo(QUAD[0] + 1, 5, QUAD[2]), dist: 13, az: -0.3, el: 0.18, drift: 0.006 },
  "tentativas:3": { alvo: fixo(TRI[0] - 0.8, 5.2, TRI[2]), dist: 13, az: 0.25, el: 0.14, drift: -0.008 },
  "tentativas:6": { alvo: P("M", ALT.M), dist: 8, az: 0.25, el: 0.04, drift: -0.004 },
  "juntos:0": { alvo: fixo(TRI[0] - 1, 5.6, TRI[2]), dist: 14, az: 0.2, el: 0.14, drift: -0.006 },
  "juntos:5": { alvo: fixo(CIRC.x, 5, CIRC.z + 1), dist: 15, az: 0.1, el: 0.32, drift: 0.006 },
  "juntos:11": { alvo: fixo(CIRC.x, 4.6, CIRC.z), dist: 12, az: -0.15, el: 0.36, drift: -0.006 },
  "juntos:15": { alvo: TRIO(1.9), dist: 17, az: 0.12, el: 0.1, drift: 0.008 },
};
let alterna = 1;
let ultimo = -99;
for (const c of CENAS) {
  if (c.falas) c.falas.forEach((f, i) => {
    alterna = -alterna;
    const q = f.quem as "L" | "E" | "M" | "N";
    const base: Plano = q === "N" ? { t: f.de, alvo: TRIO(1.9), dist: 14, az: 0.26 * alterna, el: 0.1, drift: 0.01 * alterna } : { t: f.de, alvo: P(q, ALT[q]), dist: 6.6, az: 0.28 * alterna, el: 0.04 };
    const esp = especial[`${c.id}:${i}`];
    if (i > 0 && !esp && f.de - ultimo < 5) return;
    ultimo = f.de;
    add({ ...base, ...(esp ?? {}), t: i === 0 ? c.de : f.de - 0.25, corte: i === 0 });
  });
}
const pc = (id: string, n: number) => C(id).de + C(id).abre! + n;
add({ t: 0, alvo: TRIO(1.8), dist: 17, az: -0.2, el: 0.08, drift: 0.01, corte: true });
add({ t: C(MA).abre! + 4, alvo: TRIO(1.8), dist: 12, az: 0.24, el: 0.06, drift: 0.03 });
add({ t: pc(MA, 10), alvo: P("E", ALT.E), dist: 7, az: -0.2, el: 0.02 });
add({ t: pc(MA, 16), alvo: P("M", ALT.M), dist: 7.5, az: 0.24, el: 0.02 });
add({ t: pc(MA, 22), alvo: fixo(HX, 5.6, HZ + 1), dist: 16, az: -0.3, el: 0.16, drift: -0.03 });
add({ t: pc(MA, 34), alvo: P("L", ALT.L), dist: 7, az: 0.3, el: 0, drift: 0.02 });
add({ t: pc(MA, 42), alvo: TRIO(1.8), dist: 12, az: 0.1, el: 0.05, drift: 0.04 });
add({ t: pc(MA, 56), alvo: TRIO(2.4), dist: 22, az: 0.16, el: 0.12, drift: 0.01 });
add({ t: C(MF).de, alvo: fixo(HX, 6, HZ), dist: 22, az: 0.18, el: 0.14, corte: true });
add({ t: pc(MF, 3), alvo: TRIO(1.8), dist: 14, az: 0.2, el: 0.05, drift: 0.03 });
add({ t: pc(MF, 10), alvo: P("M", ALT.M), dist: 7.5, az: -0.2, el: 0.02 });
add({ t: pc(MF, 16), alvo: fixo(HX, 5.4, HZ), dist: 9, az: 0.22, el: 0.25 });
add({ t: pc(MF, 22), alvo: TRIO(2), dist: 20, az: -0.2, el: 0.08, drift: 0.02 });
add({ t: pc(MF, 32), alvo: P("E", ALT.E), dist: 7, az: 0.26, el: 0, drift: 0.02 });
add({ t: pc(MF, 40), alvo: TRIO(1.8), dist: 13, az: -0.22, el: 0.05, drift: 0.04 });
add({ t: pc(MF, 54), alvo: TRIO(2.4), dist: 24, az: 0.14, el: 0.1, drift: 0.01 });
planos.sort((a, b) => a.t - b.t);

const avaliar = (p: Plano, t: number) => {
  const a = p.alvo(t);
  if (p.pos) return { pos: p.pos as V, alvo: a, fov: p.fov ?? 38 };
  const az = (p.az ?? 0) + (p.drift ?? 0) * (t - p.t);
  const el = p.el ?? 0.08;
  const d = p.dist ?? 12;
  return { pos: [a[0] + Math.sin(az) * Math.cos(el) * d, a[1] + Math.sin(el) * d, a[2] + Math.cos(az) * Math.cos(el) * d] as V, alvo: a, fov: p.fov ?? 38 };
};
export let distanciaFoco = 10;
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
  // Short vertical: câmera mais perto para a turma ocupar o quadro
  if (cam.aspect < 1) ps = ps.map((v, k) => alvo[k] + (v - alvo[k]) * 0.85) as V;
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
  distanciaFoco = Math.hypot(ps[0] - alvo[0], cyy - alvo[1], ps[2] - alvo[2]);
  if (cam.aspect < 1) fov = 62;
  if (Math.abs(cam.fov - fov) > 0.01) {
    cam.fov = fov;
    cam.updateProjectionMatrix();
  }
};
