import * as THREE from "three";
import { liso } from "../mat";
import { altura } from "../tempo";
import { ACAMP, BARRACA, C, CENAS, FOGO, MA, MF, deitado, pos } from "./tempo";

type V = [number, number, number];
type Plano = { t: number; alvo: (t: number) => V; dist?: number; az?: number; el?: number; drift?: number; pos?: V; fov?: number; corte?: boolean };

const P = (q: "L" | "E" | "M", a: number) => (t: number): V => { const p = pos(q, t); return [p[0], p[1] + a * (1 - deitado(t) * 0.7), p[2]]; };
const ALT = { L: 2.2, E: 2.0, M: 2.45 };
const TRIO = (a = 1.8) => (t: number): V => { const l = pos("L", t), e = pos("E", t), m = pos("M", t); return [(l[0] + e[0] + m[0]) / 3, 4 + a * (1 - deitado(t) * 0.6), (l[2] + e[2] + m[2]) / 3]; };
const fixo = (x: number, y: number, z: number) => (): V => [x, y, z];
const planos: Plano[] = [];
const add = (p: Plano) => planos.push(p);
const AX = ACAMP.x;

const especial: Record<string, Partial<Plano>> = {
  "barraca:0": { alvo: fixo(AX, 6.5, -2), dist: 24, az: -0.15, el: 0.1, drift: 0.006 },
  "barraca:4": { alvo: fixo(BARRACA.x, 6, BARRACA.z), dist: 16, az: 0.2, el: 0.12 },
  "barraca:5": { alvo: fixo(BARRACA.x, 5.4, BARRACA.z), dist: 15, az: -0.2, el: 0.14 },
  "barraca:6": { alvo: TRIO(1.8), dist: 15, az: 0.1, el: 0.08 },
  "estrelas:0": { alvo: TRIO(1.2), dist: 9, az: 0, el: 0.9 },
  "estrelas:4": { alvo: fixo(AX + 40, 60, -120), pos: [AX, 5.6, 6], fov: 60 },
  "medo:0": { alvo: fixo(FOGO.x, 5.4, FOGO.z), dist: 10, az: 0.2, el: 0.2 },
  "medo:1": { alvo: P("M", 1.4), dist: 5.5, az: -0.1, el: 0.25 },
  "medo:7": { alvo: TRIO(1.6), dist: 14, az: 0.1, el: 0.25, drift: 0.01 },
  "medo:8": { alvo: fixo(AX, 7.5, -2), dist: 18, az: -0.15, el: 0.12, drift: 0.01 },
  "dormir:0": { alvo: fixo(BARRACA.x, 6, BARRACA.z + 1), dist: 14, az: 0.1, el: 0.1 },
  "dormir:4": { alvo: fixo(BARRACA.x, 6.5, BARRACA.z), dist: 20, az: -0.12, el: 0.12, drift: 0.006 },
  "dormir:5": { alvo: fixo(AX + 20, 70, -140), pos: [AX + 2, 6, 10], fov: 62 },
};
let alterna = 1;
for (const c of CENAS) {
  if (c.falas) c.falas.forEach((f, i) => {
    alterna = -alterna;
    const q = f.quem as "L" | "E" | "M" | "N";
    const base: Plano = q === "N" ? { t: f.de, alvo: TRIO(1.9), dist: 14, az: 0.24 * alterna, el: 0.12, drift: 0.008 * alterna } : { t: f.de, alvo: P(q, ALT[q]), dist: 6.4, az: 0.26 * alterna, el: 0.06 };
    add({ ...base, ...(especial[`${c.id}:${i}`] ?? {}), t: i === 0 ? c.de : f.de - 0.25, corte: i === 0 });
  });
}
const pc = (id: string, n: number) => C(id).de + C(id).abre! + n;
add({ t: 0, alvo: fixo(AX - 2, 7.5, -4), dist: 30, az: -0.2, el: 0.1, drift: 0.008, corte: true });
add({ t: pc(MA, 6), alvo: fixo(AX, 40, -100), pos: [AX - 4, 6, 14], fov: 58 });
add({ t: pc(MA, 24), alvo: TRIO(1.8), dist: 13, az: 0.2, el: 0.1, drift: 0.02 });
add({ t: pc(MA, 44), alvo: fixo(AX, 6.5, -3), dist: 26, az: -0.16, el: 0.12, drift: 0.008 });
add({ t: pc(MA, 64), alvo: fixo(AX, 30, -100), pos: [AX, 6, 16], fov: 60 });
add({ t: C(MF).de, alvo: fixo(BARRACA.x, 6, BARRACA.z), dist: 18, az: 0.15, el: 0.15, drift: 0.008, corte: true });
add({ t: pc(MF, 24), alvo: fixo(AX + 20, 50, -120), pos: [AX + 2, 6.4, 12], fov: 62 });
add({ t: pc(MF, 46), alvo: fixo(BARRACA.x, 6.2, BARRACA.z), dist: 26, az: -0.1, el: 0.14, drift: 0.006 });
add({ t: pc(MF, 66), alvo: fixo(AX, 40, -120), pos: [AX, 6, 16], fov: 64 });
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
