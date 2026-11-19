import * as THREE from "three";
import { liso } from "../mat";
import { altura } from "../tempo";
import { ARCA_Z, C, CENAS, DX, DY, MA, MESA, MF, NCASAIS, VIAGEM_IDA, YB, arcaY, entra, CAMINHADA, naBiblia, pos } from "./tempo";

// Câmera do EP 16: um plano por fala (com os especiais abaixo); na arca, coordenadas locais somadas a DX/DY.
type V = [number, number, number];
type Plano = { t: number; alvo: (t: number) => V; dist?: number; az?: number; el?: number; drift?: number; fov?: number; corte?: boolean };

const P = (q: "L" | "E" | "M", a: number) => (t: number): V => { const p = pos(q, t); return [p[0], p[1] + a, p[2]]; };
const ALT = { L: 2.2, E: 2.0, M: 2.45 };
const TRIO = (a = 1.8) => (t: number): V => { const l = pos("L", t), e = pos("E", t), m = pos("M", t); return [(l[0] + e[0] + m[0]) / 3, (l[1] + e[1] + m[1]) / 3 + a, (l[2] + e[2] + m[2]) / 3]; };
const D = (x: number, y: number, z: number) => (): V => [DX + x, DY + y, z];
const fixo = (x: number, y: number, z: number) => (): V => [x, y, z];
const planos: Plano[] = [];
const add = (p: Plano) => planos.push(p);

// Casal k de bichos (posição no caminho em cada instante) e pontos que seguem a arca quando ela boia
const ANIM = (k: number, y = 2.6) => (t: number): V => {
  const u = Math.min(1, Math.max(0, (t - (entra(k) - CAMINHADA)) / CAMINHADA));
  return [DX + -64 + u * 62, DY + y, -12.8];
};
const ARK = (x: number, y: number, z = ARCA_Z) => (t: number): V => [DX + x, DY + arcaY(t) + y, z];
void NCASAIS;
const especial: Record<string, Partial<Plano>> = {
  "casa:0": { alvo: TRIO(1.8), dist: 16, az: 0.12, el: 0.1, drift: 0.006 },
  "casa:5": { alvo: P("L", ALT.L), dist: 7.5, az: 0.25, el: 0.04, drift: 0.004 },
  "casa:8": { corte: true, alvo: fixo(MESA.x, YB + 1.3, MESA.z), dist: 5.5, az: 0.15, el: 0.42, drift: 0.004 },
  "casa:9": { alvo: P("L", ALT.L), dist: 6.5, az: 0.2, el: 0.08 },
  "casa:10": { corte: true, alvo: fixo(MESA.x, YB + 1.2, MESA.z), dist: 3.2, az: 0.1, el: 0.6, drift: 0.01 },
  "arca:0": { corte: true, alvo: D(-4, 8, -26), dist: 66, az: 0.35, el: 0.1, drift: 0.004 },
  "arca:1": { alvo: P("M", ALT.M), dist: 7, az: 0.35, el: 0.04 },
  "arca:2": { corte: true, alvo: D(0, 7, -28), dist: 72, az: -0.25, el: 0.12, drift: 0.003 },
  "arca:3": { corte: true, alvo: D(-3.4, 2.6, -14.8), dist: 11, az: 0.25, el: 0.06, drift: 0.004 },
  "arca:4": { corte: true, alvo: D(0, 7, -28), dist: 48, az: 0.2, el: 0.14, drift: 0.004 },
  "arca:5": { alvo: P("E", ALT.E), dist: 7, az: -0.2, el: 0.04 },
  "arca:6": { corte: true, alvo: D(-14, 6, -20), dist: 42, az: 0.3, el: 0.12, drift: 0.004 },
  "arca:7": { alvo: P("M", ALT.M), dist: 7, az: 0.3, el: 0.04 },
  "arca:8": { corte: true, alvo: TRIO(1.9), dist: 14, az: -0.2, el: 0.08 },
  "arca:9": { alvo: P("L", ALT.L), dist: 7.5, az: 0.25, el: 0.04 },
  "arca:10": { corte: true, alvo: D(-3.4, 2.8, -14.8), dist: 15, az: -0.3, el: 0.06, drift: 0.004 },
  "arca:11": { alvo: P("M", ALT.M), dist: 7, az: -0.2, el: 0.04 },
  "arca:12": { corte: true, alvo: D(-30, 3, -12.5), dist: 54, az: 0.2, el: 0.1, drift: 0.003 },
  "arca:13": { corte: true, alvo: ANIM(0), dist: 18, az: 0.4, el: 0.08 },
  "arca:14": { corte: true, alvo: D(-20, 3, -12.5), dist: 46, az: 0.25, el: 0.1, drift: 0.003 },
  "arca:15": { corte: true, alvo: D(2, 3, -15), dist: 30, az: 0.3, el: 0.1, drift: 0.004 },
  "arca:16": { alvo: P("L", ALT.L), dist: 7.5, az: 0.3, el: 0.04 },
  "arca:17": { corte: true, alvo: D(0, 3.5, -20), dist: 24, az: 0.15, el: 0.08, drift: 0.003 },
  "arca:18": { alvo: P("E", ALT.E), dist: 7, az: -0.25, el: 0.04 },
  "arca:19": { corte: true, alvo: D(0, 12, -30), dist: 74, az: 0.1, el: 0.16, drift: 0.003 },
  "chuva:0": { corte: true, alvo: ARK(0, 8), dist: 92, az: 0.25, el: 0.12, drift: 0.003 },
  "chuva:1": { corte: true, alvo: P("E", ALT.E), dist: 7, az: 0.3, el: 0.04 },
  "chuva:2": { corte: true, alvo: ARK(0, 8), dist: 104, az: -0.3, el: 0.1, drift: 0.003 },
  "chuva:3": { alvo: P("M", ALT.M), dist: 7.5, az: 0.3, el: 0.04 },
  "chuva:4": { corte: true, alvo: ARK(0, 14), dist: 46, az: 0.3, el: 0.2, drift: 0.004 },
  "chuva:5": { alvo: P("L", ALT.L), dist: 7, az: 0.3, el: 0.04 },
  "chuva:6": { corte: true, alvo: ARK(0, 10), dist: 112, az: 0.1, el: 0.22, drift: 0.003 },
  "chuva:7": { alvo: P("E", ALT.E), dist: 7, az: -0.2, el: 0.04 },
  "chuva:8": { corte: true, alvo: ARK(0, 8), dist: 98, az: 0.4, el: 0.08, drift: 0.003 },
  "chuva:9": { alvo: P("M", ALT.M), dist: 7, az: 0.25, el: 0.04 },
  "chuva:10": { corte: true, alvo: ARK(-4, 14), dist: 44, az: 0.3, el: 0.05, drift: 0.003 },
  "chuva:11": { alvo: P("L", ALT.L), dist: 7.5, az: 0.25, el: 0.04 },
  "chuva:12": { corte: true, alvo: D(0, 3, -17), dist: 42, az: 0.2, el: 0.1, drift: 0.003 },
  "chuva:13": { alvo: P("E", ALT.E), dist: 7, az: -0.25, el: 0.04 },
  "chuva:14": { corte: true, alvo: D(-4, 26, -128), dist: 176, az: 0.12, el: 0.03, drift: 0.001 },
  "chuva:15": { alvo: P("M", ALT.M), dist: 8, az: 0.3, el: 0.04 },
  "chuva:16": { alvo: P("L", ALT.L), dist: 7.5, az: 0.25, el: 0.04 },
  "chuva:17": { corte: true, alvo: TRIO(1.9), dist: 18, az: 0.15, el: 0.12 },
  "chuva:18": { alvo: P("L", ALT.L), dist: 7.5, az: 0.25, el: 0.04 },
  "volta:0": { corte: true, alvo: TRIO(1.8), dist: 15, az: -0.1, el: 0.1, drift: 0.006 },
  "volta:6": { alvo: TRIO(1.9), dist: 13, az: 0.12, el: 0.08 },
  "volta:7": { alvo: P("L", ALT.L), dist: 7, az: 0.2, el: 0.04 },
  "volta:10": { alvo: TRIO(1.8), dist: 16, az: -0.15, el: 0.1, drift: 0.006 },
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
    if (i > 0 && !esp && f.de - ultimo < 4) return;
    ultimo = f.de;
    add({ ...base, ...(esp ?? {}), t: i === 0 ? c.de : f.de - 0.25, corte: i === 0 || !!esp?.corte });
  });
}
const pc = (id: string, n: number) => C(id).de + C(id).abre! + n;
add({ t: 0, alvo: TRIO(1.8), dist: 17, az: -0.2, el: 0.08, drift: 0.01, corte: true });
add({ t: C(MA).abre! + 4, alvo: TRIO(1.8), dist: 12, az: 0.24, el: 0.06, drift: 0.03 });
add({ t: pc(MA, 12), alvo: P("E", ALT.E), dist: 7, az: -0.2, el: 0.02 });
add({ t: pc(MA, 20), alvo: P("M", ALT.M), dist: 7.5, az: 0.24, el: 0.02 });
add({ t: pc(MA, 28), alvo: TRIO(1.8), dist: 15, az: -0.25, el: 0.12, drift: -0.02 });
add({ t: C(MF).de, alvo: TRIO(1.9), dist: 13, az: 0.14, el: 0.08, drift: 0.01, corte: true });
add({ t: pc(MF, 8), alvo: P("L", ALT.L), dist: 7, az: 0.3, el: 0, drift: 0.02 });
add({ t: pc(MF, 16), alvo: TRIO(2), dist: 18, az: -0.2, el: 0.1, drift: 0.02 });
add({ t: pc(MF, 26), alvo: P("E", ALT.E), dist: 7, az: 0.26, el: 0, drift: 0.02 });
add({ t: pc(MF, 36), alvo: P("M", ALT.M), dist: 7.5, az: -0.2, el: 0.02 });
add({ t: pc(MF, 46), alvo: TRIO(1.8), dist: 13, az: -0.22, el: 0.05, drift: 0.04 });
add({ t: pc(MF, 58), alvo: TRIO(2.2), dist: 20, az: 0.14, el: 0.1, drift: 0.01 });
// Chegada junto da arca (no meio do clarão): já num plano do deserto
add({ t: VIAGEM_IDA(), alvo: D(-4, 8, -26), dist: 66, az: 0.35, el: 0.1, drift: 0.004, corte: true });
planos.sort((a, b) => a.t - b.t);

const avaliar = (p: Plano, t: number) => {
  const a = p.alvo(t);
  const az = (p.az ?? 0) + (p.drift ?? 0) * (t - p.t);
  const el = p.el ?? 0.08;
  const d = p.dist ?? 12;
  return { pos: [a[0] + Math.sin(az) * Math.cos(el) * d, a[1] + Math.sin(el) * d, a[2] + Math.cos(az) * Math.cos(el) * d] as V, alvo: a, fov: p.fov ?? 38 };
};
// Caixa de cada personagem (pés até o topo do chapéu/boné, com folga para cabelo e braços)
const ALTURA_Q = { L: 3.4, E: 3.3, M: 3.7 };
const camTeste = new THREE.PerspectiveCamera(38, 16 / 9, 0.1, 1300);
const canto = new THREE.Vector3();
const cortado = (p: THREE.Vector3, alvo: THREE.Vector3, fov: number, t: number) => {
  camTeste.fov = fov;
  camTeste.position.copy(p);
  camTeste.lookAt(alvo);
  camTeste.updateProjectionMatrix();
  camTeste.updateMatrixWorld();
  for (const q of ["L", "E", "M"] as const) {
    const [x, y, z] = pos(q, t);
    let dentro = 0, fora = 0;
    for (const dx of [-0.85, 0.85]) for (const dz of [-0.7, 0.7]) for (const dy of [0, ALTURA_Q[q]]) {
      canto.set(x + dx, y + dy, z + dz).project(camTeste);
      const ok = canto.z < 1 && Math.abs(canto.x) <= 0.985 && Math.abs(canto.y) <= 0.985;
      if (ok) dentro++; else fora++;
    }
    if (dentro > 0 && fora > 0) return true;
  }
  return false;
};
export let distanciaFoco = 10;
export const posicionarCamera = (cam: THREE.PerspectiveCamera, t: number) => {
  let i = 0;
  while (i + 1 < planos.length && planos[i + 1].t <= t) i++;
  const atual = avaliar(planos[i], t);
  let { pos: ps, alvo, fov } = atual;
  // Não mistura plano do quintal com plano do deserto (são lugares diferentes)
  if (i > 0 && !planos[i].corte && naBiblia(planos[i - 1].t) === naBiblia(planos[i].t)) {
    const m = liso(t, planos[i].t, planos[i].t + 1);
    if (m < 1) {
      const ant = avaliar(planos[i - 1], t);
      ps = ps.map((v, k) => ant.pos[k] + (v - ant.pos[k]) * m) as V;
      alvo = alvo.map((v, k) => ant.alvo[k] + (v - ant.alvo[k]) * m) as V;
      fov = ant.fov + (fov - ant.fov) * m;
    }
  }
  let cyy = ps[1];
  if (ps[0] < DX - 500) {
    cyy = Math.max(altura(Math.round(ps[0]), Math.round(ps[2])) + 1, ps[1]);
    for (let k = 1; k < 16; k++) {
      const s = k / 16;
      if (s > 0.8) continue;
      const ch = altura(Math.round(ps[0] + (alvo[0] - ps[0]) * s), Math.round(ps[2] + (alvo[2] - ps[2]) * s));
      if (ch <= 4) continue;
      const h = ch + 2.2;
      const lin = cyy + (alvo[1] - cyy) * s;
      if (lin < h) cyy += (h - lin) / (1 - s);
    }
  } else cyy = Math.max(DY + 0.8, cyy);
  // Trava de enquadramento (crítica do usuário ao EP 16: personagem cortado no meio). Se alguém da turma fica com
  // parte dentro e parte fora do quadro, a câmera recua (até 2,2x) até todos ficarem inteiros dentro ou inteiros fora.
  let p3 = new THREE.Vector3(ps[0], cyy, ps[2]);
  const a3 = new THREE.Vector3(...alvo);
  for (let k = 0; k < 24 && cortado(p3, a3, fov, t); k++) p3 = a3.clone().add(p3.clone().sub(a3).multiplyScalar(1.05));
  cam.position.copy(p3);
  cyy = p3.y;
  cam.lookAt(alvo[0], alvo[1], alvo[2]);
  distanciaFoco = Math.hypot(p3.x - alvo[0], p3.y - alvo[1], p3.z - alvo[2]);
  cam.far = 1300;
  if (Math.abs(cam.fov - fov) > 0.01) cam.fov = fov;
  cam.updateProjectionMatrix();
};
