import * as THREE from "three";
import { liso } from "../mat";
import { altura } from "../tempo";
import { C, CENAS, DINO, MA, MF, YB, pos } from "./tempo";

type V = [number, number, number];
type Plano = { t: number; alvo: (t: number) => V; dist?: number; az?: number; el?: number; drift?: number; pos?: V; fov?: number; corte?: boolean };

const P = (q: "L" | "E" | "M", a: number) => (t: number): V => { const p = pos(q, t); return [p[0], p[1] + a, p[2]]; };
const ALT = { L: 2.2, E: 2.0, M: 2.45 };
const TRIO = (a = 1.8) => (t: number): V => { const l = pos("L", t), e = pos("E", t), m = pos("M", t); return [(l[0] + e[0] + m[0]) / 3, YB + a, (l[2] + e[2] + m[2]) / 3]; };
const fixo = (x: number, y: number, z: number) => (): V => [x, y, z];
const DX = DINO.x, DZ = DINO.z;
const planos: Plano[] = [];
const add = (p: Plano) => planos.push(p);

const Y = YB;
// Turma + dinossauro no mesmo quadro: centro entre a fila e o dinossauro
const TODOS = (d = 17, az = 0.1, drift = 0.006): Partial<Plano> => ({ alvo: fixo(26.4, Y + 1.8, 0.2), dist: d, az, el: 0.1, drift });
const especial: Record<string, Partial<Plano>> = {
  "descoberta:0": { alvo: fixo(DX - 1.6, Y + 1.7, DZ), dist: 12, az: 0.12, el: 0.12, drift: 0.006 },
  "descoberta:2": { alvo: fixo(DX - 1.2, Y + 1.9, DZ), dist: 9.5, az: 0.16, el: 0.1, drift: -0.004 },
  "descoberta:3": TODOS(16, -0.08),
  "descoberta:5": { corte: true, alvo: fixo(35.5, Y + 1.6, 1.4), dist: 15, az: 0.18, el: 0.1, drift: -0.004 },
  "descoberta:6": { alvo: P("L", ALT.L), dist: 8.5, az: 0.3, el: 0.04 },
  "descoberta:7": { corte: true, alvo: fixo(DX - 0.4, Y + 1.4, DZ + 0.8), dist: 11, az: 0.08, el: 0.16, drift: 0.004 },
  "descoberta:8": { alvo: fixo(DX - 1.8, Y + 1.5, 0.8), dist: 13, az: -0.04, el: 0.2, drift: 0.004 },
  "descoberta:10": { alvo: P("M", ALT.M - 0.1), dist: 8.4, az: -0.2, el: 0.08 },
  "descoberta:13": { alvo: P("M", ALT.M - 0.15), dist: 8, az: 0.18, el: 0.02, drift: -0.006 },
  "descoberta:14": TODOS(16, 0.1),
  "tentativas:1": { alvo: fixo(DX + 1.2, Y + 2.0, -0.4), dist: 12, az: 0.16, el: 0.12, drift: 0.006 },
  "tentativas:2": { alvo: fixo(DX + 0.6, Y + 2.4, -0.2), dist: 12.5, az: 0.06, el: 0.1, drift: -0.004 },
  "tentativas:3": { corte: true, ...TODOS(18, -0.06) },
  "tentativas:5": { alvo: P("L", ALT.L), dist: 8.5, az: 0.45, el: 0.06 },
  "tentativas:6": { alvo: P("E", ALT.E), dist: 8.5, az: -0.22, el: 0.05 },
  "tentativas:7": { alvo: fixo(26.0, Y + 1.7, 0.4), dist: 10, az: -0.12, el: 0.08, drift: 0.006 },
  "tentativas:9": { alvo: P("M", ALT.M - 0.1), dist: 7, az: 0.22, el: 0.04 },
  "tentativas:11": { alvo: TRIO(1.9), dist: 14, az: 0.08, el: 0.1, drift: 0.006 },
  "tentativas:16": { alvo: P("M", ALT.M - 0.1), dist: 8, az: -0.18, el: 0.03, drift: 0.004 },
  "tentativas:19": { alvo: P("L", ALT.L), dist: 7.5, az: 0.25, el: 0.04 },
  "tentativas:20": { alvo: TRIO(1.9), dist: 13, az: -0.1, el: 0.08 },
  "tentativas:25": { alvo: P("M", ALT.M - 0.1), dist: 7, az: 0.2, el: 0.04, drift: -0.004 },
  "juntos:0": { corte: true, alvo: fixo(27.3, Y + 1.8, -0.2), dist: 10, az: 0.06, el: 0.08, drift: 0.004 },
  "juntos:1": { alvo: fixo(27.3, Y + 1.7, -0.2), dist: 8.5, az: -0.08, el: 0.1, drift: -0.004 },
  "juntos:4": { alvo: fixo(DX - 0.4, Y + 1.8, 0), dist: 15, az: 0.1, el: 0.12, drift: 0.006 },
  "juntos:5": { alvo: fixo(DX + 0.2, Y + 1.9, 0), dist: 12.5, az: -0.12, el: 0.14, drift: 0.008 },
  "juntos:6": { alvo: fixo(DX - 0.8, Y + 2.3, 0.2), dist: 10.5, az: 0.1, el: 0.12, drift: -0.004 },
  "juntos:7": { alvo: P("E", ALT.E), dist: 7.5, az: 0.25, el: 0.04 },
  "juntos:9": { corte: true, alvo: fixo(DX + 0.1, Y + 2.1, DZ + 0.2), dist: 9, az: 0.05, el: 0.2, drift: 0.004 },
  "juntos:10": { alvo: fixo(DX + 0.4, Y + 1.9, 0.2), dist: 14, az: 0.08, el: 0.1, drift: 0.006 },
  "juntos:12": { corte: true, alvo: P("L", ALT.L), dist: 8, az: 0.2, el: 0.04 },
  "juntos:13": { alvo: fixo(DX + 0.4, Y + 1.9, 0.2), dist: 15, az: -0.06, el: 0.1, drift: 0.006 },
  "juntos:15": { alvo: fixo(DX - 1.4, Y + 2.6, DZ + 0.4), dist: 10, az: 0.1, el: 0.14, drift: 0.004 },
  "juntos:16": { alvo: P("M", ALT.M), dist: 8, az: 0.22, el: 0.04 },
  "juntos:18": { alvo: TRIO(1.9), dist: 13, az: 0.1, el: 0.08, drift: 0.004 },
  "juntos:19": { ...TODOS(18, 0.12, 0.008) },
  "tchau:0": { alvo: TRIO(1.9), dist: 13, az: 0.15, el: 0.1, drift: 0.006 },
  "tchau:2": { alvo: P("M", ALT.M), dist: 7.5, az: 0.3, el: 0.04 },
  "tchau:3": { alvo: TRIO(1.9), dist: 12, az: -0.1, el: 0.1, drift: -0.006 },
};
let alterna = 1;
let ultimo = -99;
for (const c of CENAS) {
  if (c.falas) c.falas.forEach((f, i) => {
    alterna = -alterna;
    const q = f.quem as "L" | "E" | "M" | "N";
    const base: Plano = q === "N" ? { t: f.de, alvo: TRIO(1.9), dist: 14, az: 0.26 * alterna, el: 0.1, drift: 0.01 * alterna } : { t: f.de, alvo: P(q, ALT[q]), dist: 8.2, az: 0.24 * alterna, el: 0.04 };
    const esp = especial[`${c.id}:${i}`];
    if (i > 0 && !esp && f.de - ultimo < 5) return;
    ultimo = f.de;
    add({ ...base, ...(esp ?? {}), t: i === 0 ? c.de : f.de - 0.25, corte: i === 0 || !!esp?.corte });
  });
}
const pc = (id: string, n: number) => C(id).de + C(id).abre! + n;
add({ t: 0, alvo: TRIO(1.8), dist: 17, az: -0.2, el: 0.08, drift: 0.01, corte: true });
add({ t: C(MA).abre! + 4, alvo: TRIO(1.8), dist: 12, az: 0.24, el: 0.06, drift: 0.03 });
add({ t: pc(MA, 10), alvo: P("E", ALT.E), dist: 7, az: -0.2, el: 0.02 });
add({ t: pc(MA, 16), alvo: P("M", ALT.M), dist: 7.5, az: 0.24, el: 0.02 });
add({ t: pc(MA, 22), alvo: fixo(26.4, Y + 1.8, 0.2), dist: 18, az: -0.25, el: 0.14, drift: -0.02 });
add({ t: pc(MA, 34), alvo: P("L", ALT.L), dist: 7, az: 0.3, el: 0, drift: 0.02 });
add({ t: pc(MA, 42), alvo: TRIO(1.8), dist: 12, az: 0.1, el: 0.05, drift: 0.04 });
add({ t: pc(MA, 56), alvo: fixo(26.4, Y + 2.2, 0.2), dist: 22, az: 0.16, el: 0.12, drift: 0.01 });
add({ t: C(MF).de, alvo: TRIO(1.9), dist: 13, az: 0.14, el: 0.08, drift: 0.01, corte: true });
add({ t: pc(MF, 6), alvo: fixo(26.4, Y + 2, 0.2), dist: 20, az: 0.18, el: 0.12, drift: 0.01 });
add({ t: pc(MF, 10), alvo: P("M", ALT.M), dist: 7.5, az: -0.2, el: 0.02 });
add({ t: pc(MF, 16), alvo: fixo(DX - 0.6, Y + 1.9, DZ), dist: 10, az: 0.22, el: 0.16 });
add({ t: pc(MF, 22), alvo: TRIO(2), dist: 20, az: -0.2, el: 0.08, drift: 0.02 });
add({ t: pc(MF, 32), alvo: P("E", ALT.E), dist: 7, az: 0.26, el: 0, drift: 0.02 });
add({ t: pc(MF, 40), alvo: TRIO(1.8), dist: 13, az: -0.22, el: 0.05, drift: 0.04 });
add({ t: pc(MF, 54), alvo: fixo(26.4, Y + 2.4, 0.2), dist: 24, az: 0.14, el: 0.1, drift: 0.01 });
planos.sort((a, b) => a.t - b.t);
void DZ;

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
  if (Math.abs(cam.fov - fov) > 0.01) {
    cam.fov = fov;
    cam.updateProjectionMatrix();
  }
};
