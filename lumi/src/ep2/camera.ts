import * as THREE from "three";
import { liso } from "../mat";
import { altura } from "../tempo";
import { ARCO, BUBU_LAGOA, C, CENAS, F, J_ARCO, ROXO_LOC, TOPO_X, TOPO_Y, TORRE, bubuPos, lumiPos } from "./tempo";

type V = [number, number, number];
type Plano = { t: number; alvo: (t: number) => V; dist?: number; az?: number; el?: number; drift?: number; pos?: V; fov?: number; corte?: boolean };

const L = (a: number, dx = 0) => (t: number): V => { const p = lumiPos(t); return [p[0] + dx, p[1] + a, p[2]]; };
const B = (a: number) => (t: number): V => { const p = bubuPos(t); return [p[0], p[1] + a, p[2]]; };
const DU = (a = 1.8) => (t: number): V => { const p = lumiPos(t), b = bubuPos(t); return [(p[0] + b[0]) / 2, Math.max(p[1], b[1]) + a, 0]; };
const fixo = (x: number, y: number, z: number) => (): V => [x, y, z];
const planos: Plano[] = [];
const add = (p: Plano) => planos.push(p);

const especial: Record<string, Partial<Plano>> = {
  "chuva:0": { alvo: fixo(-3, 8, -5), dist: 30, az: -0.3, el: 0.06, drift: 0.008 },
  "chuva:1": { alvo: L(2), dist: 11, az: 0.3, el: 0.05 },
  "chuva:2": { alvo: fixo(72, 34, -42), pos: [-12, 7, 18], fov: 64 },
  "chuva:3": { alvo: fixo(110, 36, -42), pos: [110, 9, 54], fov: 80, drift: 0 },
  "chuva:4": { alvo: L(2.3), dist: 7, az: -0.3, el: -0.1 },
  "chuva:5": { alvo: L(2.2), dist: 6, az: 0.26, el: 0 },
  "chuva:6": { alvo: fixo(82, 26, -30), pos: [60, 8, 42], fov: 76 },
  "chuva:7": { alvo: L(2.2), dist: 7, az: 0.3, el: 0.02 },
  "busca:0": { alvo: L(1.8), dist: 15, az: 0.5, el: 0.12 },
  "busca:1": { alvo: L(1.8, 1), dist: 8, az: 0.3, el: 0.08 },
  "busca:2": { alvo: L(2.6, 0), dist: 11, az: -0.2, el: 0.05 },
  "busca:3": { alvo: fixo(33, 5.4, -1), dist: 16, az: 0.2, el: 0.22 },
  "busca:4": { alvo: L(1.8, 1), dist: 8, az: -0.28, el: 0.08 },
  "busca:5": { alvo: L(2.6), dist: 11, az: 0.26, el: 0.05 },
  "lagoa:0": { alvo: fixo(56, 5, -1), dist: 26, az: -0.2, el: 0.14 },
  "lagoa:1": { alvo: L(2.2), dist: 6.4, az: 0.32, el: 0.03 },
  "lagoa:2": { alvo: B(0.8), dist: 7.5, az: 0.12, el: 0.1 },
  "lagoa:3": { alvo: B(1), dist: 5.8, az: -0.18, el: 0.02 },
  "lagoa:4": { alvo: L(2.2), dist: 6.2, az: 0.42, el: 0.03 },
  "lagoa:5": { alvo: fixo(52, 6, 0), dist: 14, az: -0.08, el: 0.05 },
  "lagoa:6": { alvo: L(2.2), dist: 6.4, az: 0.36, el: 0.03 },
  "lagoa:7": { alvo: B(1), dist: 5.5, az: -0.22, el: 0.06 },
  "lagoa:8": { alvo: B(1), dist: 7, az: 0.2, el: 0.14, drift: -0.015 },
  "lagoa:9": { alvo: L(2.2), dist: 6.2, az: 0.4, el: 0.03 },
  "lagoa:10": { alvo: B(1.1), dist: 5.8, az: -0.14, el: 0.04 },
  "lagoa:11": { alvo: DU(1.2), dist: 14, az: 0.1, el: 0.08, drift: 0.012 },
  "floresta:0": { alvo: fixo(106, 5.4, -1), dist: 15, az: -0.24, el: 0.12 },
  "floresta:1": { alvo: L(2, 0.8), dist: 8, az: 0.26, el: 0.05 },
  "floresta:2": { alvo: B(1), dist: 6, az: -0.2, el: 0.05 },
  "arvore:0": { alvo: fixo(131, 19, -7), dist: 44, az: -0.2, el: 0.06, drift: 0.008 },
  "arvore:1": { alvo: L(2.2), dist: 7, az: 0.3, el: 0.02 },
  "arvore:2": { alvo: fixo(126, 6.6, -1), dist: 13, az: -0.22, el: 0.08 },
  "arvore:3": { alvo: L(2.2), dist: 6, az: 0.3, el: -0.02 },
  "arvore:4": { alvo: B(1), dist: 5.5, az: -0.2, el: -0.18 },
  "arvore:5": { alvo: B(1), dist: 5.5, az: 0.22, el: 0.02 },
  "arvore:6": { alvo: L(2.8), dist: 7.5, az: -0.28, el: -0.08 },
  "arvore:7": { alvo: DU(1.8), dist: 13, az: 0.1, el: 0.03 },
  "arvore:8": { alvo: (t) => { const b = bubuPos(t); return [b[0], Math.max(16, b[1]), b[2]]; }, pos: [122, 9, 30], fov: 62 },
  "arvore:9": { alvo: B(1), dist: 6, az: -0.14, el: 0.04 },
  "arvore:10": { alvo: L(2.3), dist: 6.2, az: 0.3, el: 0.02 },
  "topo:0": { alvo: L(3), dist: 22, az: 0.34, el: 0.08 },
  "topo:1": { alvo: fixo(146, 40, -38), pos: [TOPO_X + 6, TOPO_Y + 4, 22], fov: 62 },
  "topo:5": { alvo: fixo(110, 66, -42), pos: [TOPO_X - 8, TOPO_Y + 3, 22], fov: 74 },
  "topo:6": { alvo: L(2.5), dist: 8, az: 0.36, el: 0.02 },
  "topo:7": { alvo: fixo(TORRE.x - 3, TOPO_Y + 3.2, TORRE.z), dist: 19, az: -0.2, el: 0.08 },
  "topo:8": { alvo: (t) => { const b = bubuPos(t); return [b[0], Math.max(TOPO_Y + 6, b[1]), b[2]]; }, pos: [TOPO_X + 12, TOPO_Y + 3, 30], fov: 76 },
  "topo:9": { alvo: B(0.6), dist: 15, az: 0.42, el: -0.12 },
  "topo:10": { alvo: fixo(116, 50, -42), pos: [116, 12, 66], fov: 80, drift: 0 },
  "topo:11": { alvo: DU(1.6), dist: 11, az: 0.24, el: 0 },
  "topo:12": { alvo: B(1), dist: 7, az: -0.22, el: 0.02 },
  "topo:13": { alvo: DU(2), dist: 15, az: 0.26, el: 0.02, drift: 0.015 },
  "topo:14": { alvo: fixo(TOPO_X - 16, TOPO_Y + 12, -12), pos: [TOPO_X + 10, TOPO_Y + 3, 24], fov: 72 },
  "tchau:0": { alvo: L(2.2), dist: 8, az: 0.24, el: 0 },
  "tchau:1": { alvo: DU(1.6), dist: 11, az: -0.16, el: 0.02, drift: 0.01 },
};
let alterna = 1;
for (const c of CENAS) {
  if (c.falas) c.falas.forEach((f, i) => {
    alterna = -alterna;
    const base: Plano = f.quem === "L" ? { t: f.de, alvo: L(2.2), dist: 6.6, az: 0.3 * alterna, el: 0.03 } : f.quem === "B" ? { t: f.de, alvo: B(1), dist: 6, az: 0.22 * alterna, el: 0.05 } : { t: f.de, alvo: L(1.9), dist: 13, az: 0.3 * alterna, el: 0.1, drift: 0.012 * alterna };
    add({ ...base, ...(especial[`${c.id}:${i}`] ?? {}), t: i === 0 ? c.de : f.de - 0.25, corte: i === 0 });
  });
}
const pc = (id: string, n: number) => C(id).de + C(id).abre! + n * 0.6;
add({ t: 0, alvo: fixo(-1, 6.2, -3), dist: 22, az: -0.2, el: 0.06, drift: 0.012, corte: true });
add({ t: pc("musica_tema", 0), alvo: L(2), dist: 11, az: 0.3, el: 0.1, drift: 0.05 });
add({ t: pc("musica_tema", 16), alvo: L(2.2), dist: 7, az: -0.4, el: 0, drift: 0.05 });
add({ t: pc("musica_tema", 32), alvo: fixo(30, 18, -10), pos: [-14, 8, 22], fov: 62 });
add({ t: pc("musica_tema", 48), alvo: L(2.2), dist: 8, az: -0.3, el: -0.08, drift: 0.04 });
add({ t: C("musica_tema").ate - 3.8, alvo: fixo(-2, 7, -3), dist: 28, az: 0.18, el: 0.12, drift: 0.01 });
add({ t: C("musica_pula").de, alvo: DU(1.4), dist: 15, az: 0.5, el: 0.1, drift: 0.01, corte: true });
add({ t: pc("musica_pula", 8), alvo: B(1.2), dist: 8, az: -0.42, el: 0.04, drift: 0.01 });
add({ t: pc("musica_pula", 16), alvo: DU(1.8), dist: 19, az: 0.2, el: 0.16 });
add({ t: pc("musica_pula", 24), alvo: L(2.2), dist: 8, az: 0.7, el: 0.02 });
add({ t: pc("musica_pula", 32), alvo: DU(1.5), dist: 13, az: -0.34, el: 0.1, drift: 0.015 });
add({ t: pc("musica_pula", 48), alvo: B(1.2), dist: 9, az: 0.42, el: 0.08 });
add({ t: C("musica_cores").de, alvo: fixo(TOPO_X - 26, TOPO_Y + 16, -22), pos: [TOPO_X + 8, TOPO_Y + 3, 24], fov: 74, corte: true });
add({ t: pc("musica_cores", 0), alvo: DU(1.6), dist: 13, az: 0.3, el: 0.04, drift: 0.05 });
add({ t: pc("musica_cores", 16), alvo: DU(3.5), dist: 14, az: -0.3, el: -0.08, drift: 0.03 });
add({ t: pc("musica_cores", 32), alvo: fixo(TOPO_X - 8, TOPO_Y + 8, -6), dist: 34, az: 0.2, el: 0.08, drift: -0.03 });
add({ t: pc("musica_cores", 48), alvo: DU(1.8), dist: 11, az: -0.25, el: 0, drift: 0.04 });
planos.sort((a, b) => a.t - b.t);
void ARCO; void BUBU_LAGOA; void F; void J_ARCO; void ROXO_LOC;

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
  const piso = altura(Math.round(pos[0]), Math.round(pos[2])) + 1;
  cam.position.set(pos[0], Math.max(piso, pos[1]), pos[2]);
  cam.lookAt(alvo[0], alvo[1], alvo[2]);
  if (Math.abs(cam.fov - fov) > 0.01) {
    cam.fov = fov;
    cam.updateProjectionMatrix();
  }
};
