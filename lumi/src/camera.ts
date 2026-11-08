import * as THREE from "three";
import { liso } from "./mat";
import { C, CENAS, ESTRELA_CHAO, F, TOPO_X, altura, estrelaPos, lumiPos } from "./tempo";

type V = [number, number, number];
type Plano = { t: number; alvo: (t: number) => V; dist?: number; az?: number; el?: number; drift?: number; pos?: V; fov?: number; corte?: boolean };

const L = (a: number, dx = 0) => (t: number): V => { const p = lumiPos(t); return [p[0] + dx, p[1] + a, p[2]]; };
const fixo = (x: number, y: number, z: number) => (): V => [x, y, z];
const E = (t: number) => estrelaPos(t);
const TOPO = altura(TOPO_X, 0);
const DUPLA = (t: number): V => { const p = lumiPos(t), s = estrelaPos(t); return [(p[0] + s[0]) / 2, p[1] + 2.9, 0]; };
const planos: Plano[] = [];
const add = (p: Plano) => planos.push(p);

// Falas sem plano próprio: Lumi em close, narradora em plano aberto
const especial: Record<string, Partial<Plano>> = {
  "casa:0": { alvo: fixo(-3, 8, -5), dist: 36, az: -0.34, el: 0.1, drift: 0.008 },
  "casa:1": { alvo: L(1.9), dist: 12, az: 0.32, el: 0.08 },
  "casa:3": { alvo: L(1.2, 0.8), dist: 6, az: 0.5, el: 0.05 },
  "casa:4": { alvo: L(1.2, 0.8), dist: 4.8, az: 0.42, el: 0.02 },
  "casa:6": { alvo: L(2.2), dist: 7, az: -0.3, el: 0, drift: -0.01 },
  "queda:0": { alvo: fixo(26, 19, -34), pos: [-5, 7.6, 11], fov: 50 },
  "queda:1": { alvo: L(2.1), dist: 6.4, az: 0.3, el: -0.24 },
  "queda:2": { alvo: fixo(24, 15, -16), pos: [6, 9, 30], fov: 62 },
  "queda:3": { alvo: L(2.1), dist: 6.4, az: -0.28, el: 0.02 },
  "queda:4": { alvo: L(1.8), dist: 13, az: 0.48, el: 0.1 },
  "clareira:0": { alvo: () => [ESTRELA_CHAO[0], ESTRELA_CHAO[1], ESTRELA_CHAO[2]], dist: 11, az: 0.1, el: 0.26, drift: 0.02 },
  "clareira:1": { alvo: fixo(32.8, 5.6, -0.6), dist: 8.5, az: -0.15, el: 0.1 },
  "clareira:2": { alvo: E, dist: 3.8, az: 0.12, el: 0.1 },
  "clareira:3": { alvo: L(2.1), dist: 6.4, az: 0.34, el: 0.04 },
  "clareira:4": { alvo: E, dist: 3.4, az: -0.16, el: 0.08 },
  "clareira:5": { alvo: fixo(32.8, 5.8, -0.6), dist: 8, az: 0.22, el: 0.08 },
  "clareira:6": { alvo: L(2), dist: 32, az: -0.3, el: 0.2, drift: 0.008 },
  "clareira:7": { alvo: L(2.5, -0.4), dist: 10, az: 0.25, el: 0.08 },
  "lagoa:0": { alvo: fixo(62, 6, -2), dist: 32, az: -0.16, el: 0.14 },
  "lagoa:1": { alvo: L(2.1), dist: 6.4, az: 0.36, el: 0.04 },
  "lagoa:2": { alvo: L(2), dist: 11, az: -0.32, el: 0.12 },
  "lagoa:3": { alvo: L(1.4, 4), dist: 17, az: 0.16, el: 0.12 },
  "lagoa:6": { alvo: L(2.1), dist: 8, az: -0.28, el: 0.04 },
  "lagoa:7": { alvo: L(2.2), dist: 7, az: 0.3, el: 0.04 },
  "arvore:0": { alvo: fixo(130, 15, -8), dist: 40, az: -0.18, el: 0.03, drift: 0.008 },
  "arvore:1": { alvo: fixo(178, 28, -6), pos: [116, 7.5, 13], fov: 44 },
  "arvore:2": { alvo: L(2.4), dist: 26, az: 0.42, el: 0.06 },
  "arvore:3": { alvo: L(2.2), dist: 5.8, az: -0.24, el: -0.02 },
  "arvore:4": { alvo: DUPLA, dist: 8.5, az: 0.14, el: 0.03 },
  "arvore:5": { alvo: DUPLA, dist: 9.5, az: -0.16, el: 0.03, drift: 0.015 },
  "arvore:7": { alvo: L(2.4), dist: 7, az: 0.3, el: 0, drift: -0.015 },
  "morro:0": { alvo: L(4), dist: 34, az: 0.28, el: 0.14 },
  "morro:1": { alvo: L(2.4), dist: 15, az: -0.4, el: -0.05 },
  "morro:2": { alvo: E, dist: 4, az: 0.2, el: 0 },
  "morro:3": { alvo: L(2.2), dist: 7, az: -0.28, el: 0 },
  "morro:4": { alvo: L(2.3), dist: 5.5, az: 0.16, el: -0.14 },
  "morro:5": { alvo: L(2.3), dist: 12, az: -0.34, el: 0, drift: 0.02 },
  "morro:6": { alvo: L(3.3), dist: 10, az: 0.24, el: -0.16 },
  "morro:7": { alvo: fixo(128, 14, -14), pos: [TOPO_X + 5, TOPO + 8, 13], fov: 42 },
  "morro:8": { alvo: fixo(140, 16, -8), pos: [TOPO_X + 3, TOPO + 6, 11], fov: 48 },
  "morro:9": { alvo: L(3), dist: 22, az: 0.34, el: 0.04, drift: -0.02 },
  "ceu:0": { alvo: fixo(TOPO_X - 4, TOPO + 3, -3), dist: 54, az: -0.3, el: 0.16, drift: 0.022 },
  "ceu:1": { alvo: L(2.3), dist: 6.5, az: 0.26, el: -0.06 },
  "ceu:2": { alvo: E, pos: [TOPO_X + 5, TOPO + 3, 13], fov: 62 },
  "ceu:3": { alvo: L(2.3), dist: 6.2, az: -0.24, el: -0.2 },
  "ceu:4": { alvo: E, pos: [TOPO_X + 5, TOPO + 3, 13], fov: 66 },
  "ceu:5": { alvo: E, dist: 7, az: 0.1, el: 0.03 },
  "ceu:6": { alvo: L(2.5), dist: 8, az: 0.22, el: -0.14 },
  "ceu:7": { alvo: fixo(TOPO_X - 4, TOPO + 4, -3), dist: 58, az: 0.28, el: 0.12, drift: -0.012 },
  "ceu:8": { alvo: L(3), dist: 14, az: -0.36, el: 0.06, drift: 0.012 },
};
let alterna = 1;
for (const c of CENAS) {
  if (c.falas) {
    c.falas.forEach((f, i) => {
      alterna = -alterna;
      const base: Plano = f.quem === "L" ? { t: f.de, alvo: L(2.2), dist: 6.4, az: 0.3 * alterna, el: 0.04 } : { t: f.de, alvo: L(1.9), dist: 13, az: 0.34 * alterna, el: 0.1, drift: 0.012 * alterna };
      const e = especial[`${c.id}:${i}`];
      add({ ...base, ...(e ?? {}), t: i === 0 ? c.de : f.de - 0.25, corte: i === 0 });
    });
  }
}
// Músicas
const tema = C("musica_tema");
const pc = (id: string, n: number) => C(id).de + C(id).abre! + n * 0.6;
add({ t: 0, alvo: fixo(-1, 6.2, -3), dist: 22, az: -0.2, el: 0.06, drift: 0.012, corte: true });
add({ t: pc("musica_tema", 0), alvo: L(2), dist: 11, az: 0.3, el: 0.1, drift: 0.05 });
add({ t: pc("musica_tema", 16), alvo: L(2.2), dist: 7, az: -0.4, el: 0, drift: 0.05 });
add({ t: pc("musica_tema", 32), alvo: L(1.6), dist: 16, az: 0.5, el: 0.26, drift: -0.06 });
add({ t: pc("musica_tema", 48), alvo: L(2.2), dist: 8, az: -0.3, el: -0.1, drift: 0.04 });
add({ t: tema.ate - 3.8, alvo: fixo(-2, 7, -3), dist: 28, az: 0.18, el: 0.12, drift: 0.01 });
const conta = C("musica_conta");
add({ t: conta.de, alvo: L(2, 1), dist: 13, az: 0.55, el: 0.1, drift: 0.01 });
add({ t: pc("musica_conta", 8), alvo: L(2.1, 1), dist: 9, az: -0.5, el: 0.04, drift: 0.01 });
add({ t: pc("musica_conta", 16), alvo: L(2, 1), dist: 18, az: 0.2, el: 0.16 });
add({ t: pc("musica_conta", 24), alvo: L(2.2), dist: 8, az: 0.75, el: 0.03 });
add({ t: pc("musica_conta", 32), alvo: L(2, 1), dist: 15, az: -0.38, el: 0.12, drift: 0.015 });
add({ t: pc("musica_conta", 48), alvo: L(2.2, 1), dist: 9.5, az: 0.42, el: 0.08 });
const fim = C("musica_final");
add({ t: fim.de, alvo: fixo(TOPO_X - 2, TOPO + 11, -14), pos: [TOPO_X + 4, TOPO + 3, 20], fov: 58, corte: false });
add({ t: pc("musica_final", 0), alvo: L(2.1), dist: 11, az: 0.3, el: 0.04, drift: 0.05 });
add({ t: pc("musica_final", 16), alvo: L(4), dist: 11, az: -0.3, el: -0.08, drift: 0.03 });
add({ t: pc("musica_final", 32), alvo: fixo(TOPO_X, TOPO + 7, -4), dist: 30, az: 0.2, el: 0.08, drift: -0.03 });
add({ t: pc("musica_final", 48), alvo: L(2.2), dist: 9, az: -0.25, el: 0, drift: 0.04 });
planos.sort((a, b) => a.t - b.t);

const avaliar = (p: Plano, t: number) => {
  const a = p.alvo(t);
  if (p.pos) return { pos: p.pos as V, alvo: a, fov: p.fov ?? 38 };
  const az = (p.az ?? 0) + (p.drift ?? 0) * (t - p.t);
  const el = p.el ?? 0.08;
  const d = p.dist ?? 12;
  const pos: V = [a[0] + Math.sin(az) * Math.cos(el) * d, a[1] + Math.sin(el) * d, a[2] + Math.cos(az) * Math.cos(el) * d];
  return { pos, alvo: a, fov: p.fov ?? 38 };
};

const MISTURA = 1.0;
export const posicionarCamera = (cam: THREE.PerspectiveCamera, t: number) => {
  let i = 0;
  while (i + 1 < planos.length && planos[i + 1].t <= t) i++;
  const atual = avaliar(planos[i], t);
  let pos = atual.pos, alvo = atual.alvo, fov = atual.fov;
  if (i > 0 && !planos[i].corte) {
    const m = liso(t, planos[i].t, planos[i].t + MISTURA);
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
void F;
