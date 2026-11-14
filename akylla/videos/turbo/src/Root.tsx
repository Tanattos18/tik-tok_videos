import { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, Composition, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useFrame, useThree } from "@react-three/fiber";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { fazerCamera, cortesDe, type Cena } from "../../../base/camera";
import { janela, liso, quando } from "../../../base/mat";
import { cada, pontos, texPonto } from "../../../base/tres";
import { aplicarVisual3d, compositor3d, focar } from "../../../base/visual3d";
import { Audios, Escuro } from "../../../base/ui";
import { Assinatura, Capa, Etiqueta, LegendaCurta, Numero, blocosCurtos, fundoEstudio, type Et, type Palavra } from "../../../base/tela";
import transcript from "../public/transcript.json";

// Turbo em corte, de pé (eixo vertical: turbina quente embaixo, compressor frio em cima), ligado a um motor 1.0 de
// 3 cilindros e a um intercooler. Desenho próprio; 1 unidade ≈ 5 cm. Tudo deriva de t.
const DURACAO = 79;
const palavras = transcript as Palavra[];
const blocos = blocosCurtos(palavras);
// Início de cada linha da narração
const LINHAS = [0.2, 5.78, 9.77, 11.43, 16.28, 21.43, 26.47, 31.09, 34.7, 40.07, 43.91, 48.21, 53.35, 59.18, 66.16, 71.98];
const L = (i: number) => LINHAS[i];
const P = (w: string, linha: number) => quando(palavras, w, L(linha) - 0.05);
const T = {
  novecentos: P("novecentos", 3),
  turbina: P("turbina", 4),
  eixo: P("eixo", 5),
  roda: P("roda", 5),
  compressor: P("compressor", 6),
  espreme: P("espreme", 6),
  esquenta: P("esquenta", 8),
  intercooler: P("intercooler", 8),
  cilindro: P("cilindro", 9),
  explosao: P("explosão", 10),
  pequeno: P("pequeno", 11),
  oleo: P("óleo", 12),
  calor: P("calor", 12),
  wastegate: P("wastegate", 13),
  desvio: P("desvio", 13),
  atraso: P("atraso", 14),
  pisa: P("pisa", 14),
  giro: P("giro", 14),
  duzentas: P("duzentas", 15),
  minuto: P("minuto", 15),
};

// Giro visual da árvore do turbo (voltas por segundo na tela, não o real) e força do gás
const W = 0.75;
const giro = (t: number) => {
  if (t < L(14) - 0.3 || t >= L(15)) return W;
  const cai = liso(t, T.atraso - 0.2, T.atraso + 0.8);
  const sobe = liso(t, T.pisa + 0.6, T.giro + 1.6);
  return W * (1 - 0.85 * cai) + 0.95 * sobe * cai;
};
const gas = (t: number) => Math.max(0.12, Math.min(1, giro(t) / W));
const PASSO = 1 / 240;
const tabGiro = (() => {
  const n = Math.ceil(DURACAO / PASSO) + 2;
  const a = new Float64Array(n);
  for (let i = 1; i < n; i++) a[i] = a[i - 1] + giro((i - 0.5) * PASSO) * PASSO * Math.PI * 2;
  return a;
})();
const angulo = (t: number) => tabGiro[Math.min(tabGiro.length - 1, Math.max(0, Math.round(t / PASSO)))];
// Corte das carcaças: aberto no começo, fecha em "caracol", abre de novo em "vamos abrir"
const corte = (t: number) => janela(t, L(1) + 0.6, L(1) + 2.2, L(2) + 0.4, L(2) + 1.8);
const raiox = (t: number) => janela(t, L(9) - 0.2, L(9) + 1.2, L(11) + 1.2, L(11) + 2.6);
const valvula = (t: number) => janela(t, T.desvio - 0.2, T.desvio + 0.4, L(14) - 1.2, L(14) - 0.3);
const ar = (t: number) => 0.25 + 0.75 * liso(t, L(6) - 0.5, L(6) + 1);

const CENAS: Cena[] = [
  {
    cena: 1,
    ks: [
      [0, 1.15, -0.55, 2.5, 0, -1.08, 0, 38],
      [4.6, 1.5, -0.35, 3.0, 0, -1.0, 0, 38],
      [L(1) + 0.4, 1.9, -0.1, 3.6, 0, -0.85, 0, 38],
      [L(1) + 3.0, 3.6, 1.4, 6.6, 0, 0.0, 0, 38],
      [L(2), 3.3, 1.2, 6.4, 0, 0.0, 0, 38],
      [L(2) + 1.6, 2.6, 0.8, 5.6, 0, -0.1, 0, 38],
      [L(3) + 0.2, 1.2, 2.8, 12.5, -1.6, -0.6, 0, 38],
      [L(4) - 0.3, 0.2, 2.2, 11.0, -1.4, -0.6, 0, 38],
      [L(4) + 1.6, 1.2, -0.3, 4.2, -0.4, -1.05, -0.3, 38],
      [T.turbina, 1.2, -0.6, 3.0, 0, -1.08, 0, 38],
      [L(5) + 0.4, 2.0, -0.1, 4.0, 0, -0.5, 0, 38],
      [T.roda, 2.6, 0.3, 4.6, 0, 0.0, 0, 38],
      [L(6) + 0.4, 1.6, 1.4, 3.6, 0, 0.75, 0, 38],
      [T.espreme, 1.3, 1.3, 3.0, 0, 0.85, 0, 38],
      [L(7) + 0.3, 2.6, 1.7, 4.6, 0.6, 0.6, -0.5, 38],
      [L(8) + 0.2, 3.4, 1.5, 6.0, 1.4, 0.2, -0.4, 38],
      [T.intercooler, 6.2, 1.0, 5.4, 2.8, -0.5, 0, 38],
      [L(9) - 0.4, 6.0, 0.9, 5.0, 2.8, -0.6, 0, 38],
      [L(9) + 1.4, -1.4, 1.8, 7.4, -3.9, -0.8, 0, 38],
      [L(10) + 0.2, -2.0, 0.8, 5.6, -3.9, -1.0, 0, 38],
      [T.explosao + 0.5, -2.3, 0.4, 4.8, -3.9, -1.0, 0, 38],
      [L(11) + 0.3, -0.6, 2.4, 9.0, -2.4, -0.6, 0, 38],
      [L(12), 1.6, 3.2, 13.5, -1.0, -0.4, 0, 38],
    ],
  },
  {
    cena: 2,
    ks: [
      [L(12), 1.6, 0.4, 2.6, 0, -0.05, 0, 38],
      [T.oleo, 1.1, 0.15, 1.9, 0, -0.05, 0, 38],
      [L(13), 1.4, 0.3, 2.3, 0, -0.1, 0, 38],
    ],
  },
  {
    cena: 3,
    ks: [
      [L(13), -1.6, -0.2, 3.6, -0.6, -1.5, -0.9, 38],
      [T.wastegate, -1.9, -0.8, 3.0, -0.6, -1.8, -0.9, 38],
      [L(14) - 0.4, -2.2, -1.2, 3.3, -0.5, -2.0, -0.8, 38],
      [L(14) + 0.6, 2.4, 0.6, 5.6, 0, -0.3, 0, 38],
      [T.giro, 2.8, 0.9, 6.2, 0, -0.2, 0, 38],
      [L(15), 2.6, 0.7, 5.8, 0, -0.3, 0, 38],
    ],
  },
  {
    cena: 4,
    ks: [
      [L(15), 1.9, -0.1, 3.6, 0, -0.85, 0, 38],
      [T.duzentas + 0.4, 1.4, -0.4, 2.9, 0, -1.0, 0, 38],
      [DURACAO, 1.15, -0.55, 2.5, 0, -1.08, 0, 38],
    ],
  },
];
const estado0 = fazerCamera(CENAS);
// Recuo geral (1ª folha: em 9:16 o quadro é estreito e as peças saíam cortadas)
const estado = (t: number) => {
  const c = estado0(t);
  c.p.sub(c.l).multiplyScalar(1.9).add(c.l);
  return c;
};

// ---------- Peças ----------
const MARCA = new THREE.Color("#3b6bff");
const mat = {
  usinado: () => new THREE.MeshStandardMaterial({ color: "#d3d7de", metalness: 1, roughness: 0.22 }),
  ferroQuente: () => new THREE.MeshStandardMaterial({ color: "#3b3633", metalness: 0.75, roughness: 0.55, emissive: new THREE.Color("#ff3d0a"), emissiveIntensity: 0.06, side: THREE.DoubleSide }),
  aluminio: () => new THREE.MeshStandardMaterial({ color: "#c2c8cf", metalness: 0.75, roughness: 0.32, side: THREE.DoubleSide }),
  ferro: () => new THREE.MeshStandardMaterial({ color: "#5d636c", metalness: 0.75, roughness: 0.5, side: THREE.DoubleSide }),
  pintura: () => new THREE.MeshPhysicalMaterial({ color: "#26324a", metalness: 0.35, roughness: 0.42, clearcoat: 0.85, clearcoatRoughness: 0.12, transparent: true }),
  borracha: () => new THREE.MeshStandardMaterial({ color: "#1c1e24", metalness: 0, roughness: 0.85 }),
  silicone: () => new THREE.MeshStandardMaterial({ color: "#2457c5", metalness: 0, roughness: 0.55 }),
  plastico: (c: string) => new THREE.MeshStandardMaterial({ color: c, metalness: 0, roughness: 0.45 }),
};
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const tubo = (pts: THREE.Vector3[], r: number, m: THREE.Material, segs = 64) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, "centripetal"), segs, r, 20), m);
const cilY = (r: number, y0: number, y1: number, m: THREE.Material, segs = 48, aberto = false) => {
  const g = new THREE.Mesh(new THREE.CylinderGeometry(r, r, y1 - y0, segs, 1, aberto), m);
  g.position.y = (y0 + y1) / 2;
  return g;
};
const anelY = (r0: number, r1: number, y: number, h: number, m: THREE.Material) => {
  const s = new THREE.Shape();
  s.absarc(0, 0, r1, 0, Math.PI * 2, false);
  const p = new THREE.Path();
  p.absarc(0, 0, r0, 0, Math.PI * 2, true);
  s.holes.push(p);
  const g = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 72 }), m);
  g.rotation.x = -Math.PI / 2;
  g.position.y = y;
  return g;
};

// Caracol: tubo em espiral em volta do eixo y; raio do tubo vai de r0 (u=0) a r1 (u=1), encostado no raio Rin
const caracolCentro = (y0: number, Rin: number, r0: number, r1: number, a0: number, a1: number) => (u: number) => {
  const a = a0 + (a1 - a0) * u;
  const r = r0 + (r1 - r0) * u;
  return { c: V(Math.cos(a) * (Rin + r), y0, Math.sin(a) * (Rin + r)), a, r };
};
const caracol = (y0: number, Rin: number, r0: number, r1: number, a0: number, a1: number, m: THREE.Material) => {
  const f = caracolCentro(y0, Rin, r0, r1, a0, a1);
  const N = 160;
  const M = 48;
  const pos: number[] = [];
  const idx: number[] = [];
  for (let i = 0; i <= N; i++) {
    const { a, r } = f(i / N);
    const Rc = Rin + r;
    for (let j = 0; j <= M; j++) {
      const p = (j / M) * Math.PI * 2;
      const rr = Rc + r * Math.cos(p);
      pos.push(Math.cos(a) * rr, y0 + r * Math.sin(p), Math.sin(a) * rr);
    }
  }
  for (let i = 0; i < N; i++)
    for (let j = 0; j < M; j++) {
      const a = i * (M + 1) + j;
      const b = a + M + 1;
      idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  const malha = new THREE.Mesh(g, m);
  // Ponta fina fechada (a "língua" do caracol)
  const fino = r0 < r1 ? f(0) : f(1);
  const tampa = new THREE.Mesh(new THREE.SphereGeometry(fino.r, 24, 12), m);
  tampa.position.copy(fino.c);
  const grupo = new THREE.Group();
  grupo.add(malha, tampa);
  return grupo;
};
// Roda de pás (turbina ou compressor): cubo em torno do eixo y e pás finas torcidas
const roda = (o: { n: number; y0: number; y1: number; hub: (v: number) => number; tip: (v: number) => number; torcao: number; vMax?: number; desloc?: number }, m: THREE.Material) => {
  const g = new THREE.Group();
  cada(o.n, (k) => {
    const pl = new THREE.PlaneGeometry(1, 1, 8, 16);
    const p = pl.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const u = p.getX(i) + 0.5;
      const v = (p.getY(i) + 0.5) * (o.vMax ?? 1);
      const y = o.y0 + (o.y1 - o.y0) * v;
      const r = o.hub(v) + (o.tip(v) - o.hub(v)) * u;
      const th = ((k + (o.desloc ?? 0)) / o.n) * Math.PI * 2 + o.torcao * v * v * (0.7 + 0.3 * u);
      p.setXYZ(i, Math.cos(th) * r, y, Math.sin(th) * r);
    }
    pl.computeVertexNormals();
    g.add(new THREE.Mesh(pl, m));
  });
  return g;
};
const cubo = (y0: number, y1: number, hub: (v: number) => number, m: THREE.Material) => {
  const pts = [V(0, y0, 0)];
  for (let i = 0; i <= 20; i++) {
    const v = i / 20;
    pts.push(V(hub(v), y0 + (y1 - y0) * v, 0));
  }
  pts.push(V(0, y1, 0));
  const prof = y1 < y0 ? pts.reverse() : pts;
  return new THREE.Mesh(new THREE.LatheGeometry(prof.map((q) => new THREE.Vector2(q.x, q.y)), 64), m);
};

// Geometria fixa
const TY = -1.05; // centro do caracol quente
const CY = 0.9; // centro do caracol frio
const tCentro = caracolCentro(TY, 0.62, 0.42, 0.1, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * 0.9);
const cCentro = caracolCentro(CY, 0.68, 0.1, 0.4, -Math.PI / 2 - Math.PI * 2 * 0.9, -Math.PI / 2);
const ENTRADA = V(-1.9, TY, -1.04); // flange do caracol quente
const SAIDA_C = V(1.15, CY, -1.08); // fim do tubo de saída do compressor
const CIL_Z = [-1.2, 0, 1.2];
const MX = -3.9; // centro do motor em x
const runner = (z: number) => [V(-2.62, 0.35, z), V(-2.25, 0.25, z * 0.9), V(-2.1, -0.45, (z - 1.04) / 2), V(-1.95, -1.0, -1.04)];
const DOWN = [V(0, -1.3, 0), V(0, -2.3, 0), V(0, -3.0, -0.6), V(0, -3.35, -1.9), V(0, -3.45, -3.6)];
const BYPASS = [V(-0.9, -1.45, -1.04), V(-0.85, -2.05, -0.95), V(-0.45, -2.5, -0.45), V(-0.05, -2.62, -0.15)];
const CHARGE1 = [SAIDA_C, V(2.0, 1.25, -1.0), V(2.75, 1.45, -0.7), V(2.9, 1.2, -0.4)];
const IC = { x: 2.9, y0: -1.9, y1: 0.75, z: 1.2 };
const CHARGE2 = [V(2.9, -2.2, 0.5), V(2.9, -2.65, 0.4), V(2.1, -2.95, -1.6), V(-0.9, -3.0, -2.7), V(-2.6, -1.4, -2.75), V(-3.3, 1.6, -2.4), V(-3.9, 2.15, -1.7)];

// Trilhas das partículas (tabelas de pontos igualmente espaçados)
const amostrar = (pts: THREE.Vector3[], n = 700) => new THREE.CatmullRomCurve3(pts, false, "centripetal").getSpacedPoints(n);
const comp = (pts: THREE.Vector3[]) => pts.reduce((s, p, i) => (i ? s + p.distanceTo(pts[i - 1]) : 0), 0);
const trilhasGas = (() => {
  const saidas = [0.18, 0.34, 0.5, 0.66, 0.82];
  const lista: { pts: THREE.Vector3[]; len: number }[] = [];
  CIL_Z.forEach((z) =>
    saidas.forEach((ue) => {
      const pts = [V(-2.62 - 0.4, 0.35, z), ...runner(z), V(-1.2, TY, -1.04)];
      for (let u = 0; u <= ue + 1e-6; u += 0.06) pts.push(tCentro(u).c);
      const a = tCentro(ue).a;
      for (let s = 0.15; s <= 1.0001; s += 0.17) pts.push(V(Math.cos(a + s * 2.2) * (0.62 - 0.32 * s), -0.95 - 0.4 * s, Math.sin(a + s * 2.2) * (0.62 - 0.32 * s)));
      pts.push(...DOWN.slice(1));
      const t = amostrar(pts);
      lista.push({ pts: t, len: comp(t) });
    }),
  );
  return lista;
})();
const trilhaBypass = (() => {
  const t = amostrar([V(-2.62, 0.35, 0), ...runner(0).slice(1), V(-1.3, TY, -1.04), V(-0.9, -1.2, -1.04), ...BYPASS, ...DOWN.slice(2)]);
  return { pts: t, len: comp(t) };
})();
const trilhasAr = (() => {
  const lista: { pts: THREE.Vector3[]; len: number; i1: number; i2: number }[] = [];
  [0.12, 0.3, 0.48, 0.66, 0.84].forEach((us, k) => {
    const a = cCentro(us).a;
    const pts = [V(0.2 * Math.cos(a), 3.7, 0.2 * Math.sin(a)), V(0.25 * Math.cos(a), 2.4, 0.25 * Math.sin(a)), V(0.32 * Math.cos(a), 1.45, 0.32 * Math.sin(a))];
    for (let s = 0.2; s <= 1.0001; s += 0.2) pts.push(V(Math.cos(a - 1.6 + s * 1.6) * (0.3 + 0.38 * s), 1.25 - 0.4 * s, Math.sin(a - 1.6 + s * 1.6) * (0.3 + 0.38 * s)));
    for (let u = us; u <= 1.0001; u += 0.06) pts.push(cCentro(Math.min(1, u)).c);
    const zIc = -0.9 + 0.45 * k;
    pts.push(...CHARGE1, V(IC.x, 0.95, zIc * 0.6), V(IC.x, 0.4, zIc), V(IC.x, -1.6, zIc), V(IC.x, -2.05, zIc * 0.5), ...CHARGE2, V(-3.9, 2.15, CIL_Z[k % 3]), V(MX - 0.6, 1.3, CIL_Z[k % 3]), V(MX - 0.4, 0.2, CIL_Z[k % 3]));
    const t = amostrar(pts, 900);
    const perto = (q: THREE.Vector3) => t.reduce((b, p, i) => (p.distanceTo(q) < t[b].distanceTo(q) ? i : b), 0);
    lista.push({ pts: t, len: comp(t), i1: perto(SAIDA_C), i2: perto(V(IC.x, -2.05, zIc * 0.5)) });
  });
  return lista;
})();

const construir = (gl: THREE.WebGLRenderer) => {
  const pm = new THREE.PMREMGenerator(gl);
  const ambiente = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  gl.localClippingEnabled = true;
  const plano = new THREE.Plane(new THREE.Vector3(0, 0, -1), 0);
  const raiz = new THREE.Group();
  const turbo = new THREE.Group();
  raiz.add(turbo);
  const cortar = (...ms: THREE.Material[]) => ms.forEach((m) => { m.clippingPlanes = [plano]; m.clipShadows = true; });

  // ---- Lado quente: caracol de ferro fundido, coifa da turbina, tubo de entrada com flange, downpipe ----
  const mQuente = mat.ferroQuente();
  const mQuenteTubo = mat.ferroQuente();
  cortar(mQuente);
  turbo.add(caracol(TY, 0.62, 0.42, 0.1, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * 0.9, mQuente));
  turbo.add(new THREE.Mesh(new THREE.LatheGeometry([new THREE.Vector2(0.63, -0.7), new THREE.Vector2(0.6, -0.95), new THREE.Vector2(0.5, -1.25), new THREE.Vector2(0.42, -1.42), new THREE.Vector2(0.4, -1.5)], 72), mQuente));
  turbo.add(anelY(0.5, 1.0, -0.72, 0.06, mQuente));
  turbo.add(anelY(0.4, 0.62, -1.52, 0.08, mQuente));
  turbo.add(tubo([ENTRADA, V(-1.0, TY, -1.04), V(0.02, TY, -1.04)], 0.42, mQuente));
  turbo.add(new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.58, 0.1, 6), mQuenteTubo).translateX(ENTRADA.x).translateY(TY).translateZ(-1.04).rotateZ(Math.PI / 2));
  const down = tubo(DOWN, 0.38, mQuenteTubo);
  turbo.add(down);
  // Wastegate: desvio por fora, portinhola e atuador com haste
  const mWG = mat.usinado();
  const mWGcan = mat.plastico("#c9a227");
  const byp = tubo(BYPASS, 0.13, mQuenteTubo, 32);
  turbo.add(byp);
  const flap = new THREE.Group();
  flap.position.set(-0.9, -1.4, -1.04);
  const disco = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.04, 32), mWG);
  disco.position.x = 0.17;
  flap.add(disco);
  const alavanca = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.32), mWG);
  alavanca.position.set(0, 0, 0.3);
  flap.add(alavanca);
  turbo.add(flap);
  const atuador = new THREE.Group();
  atuador.add(new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.3, 40), mWGcan).translateY(0.15));
  const domo = new THREE.Mesh(new THREE.SphereGeometry(0.3, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2), mWGcan);
  domo.position.y = 0.3;
  domo.scale.set(1, 0.35, 1);
  atuador.add(domo);
  atuador.position.set(-0.9, 0.2, -0.75);
  const suporte = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.6, 0.5), mat.ferro());
  suporte.position.set(-0.75, 0.25, -0.62);
  const haste = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.0, 12), mWG);
  turbo.add(atuador, suporte, haste);

  // ---- Centro: carcaça do mancal, eixo, filme de óleo ----
  const mCentro = mat.ferro();
  cortar(mCentro);
  turbo.add(cilY(0.42, -0.72, 0.6, mCentro, 64, true));
  turbo.add(anelY(0.0, 0.52, -0.7, 0.07, mCentro));
  turbo.add(anelY(0.1, 0.55, 0.54, 0.07, mCentro));
  cada(3, (i) => turbo.add(anelY(0.41, 0.47, -0.4 + i * 0.3, 0.08, mCentro)));
  const mEixo = mat.usinado();
  const mOleo = new THREE.MeshPhysicalMaterial({ color: "#e0a02a", metalness: 0, roughness: 0.15, transmission: 0, transparent: true, opacity: 0.22, emissive: new THREE.Color("#b86a00"), emissiveIntensity: 0.1 });
  const arvore = new THREE.Group(); // gira com o eixo
  arvore.add(cilY(0.085, -1.3, 1.42, mEixo, 32));
  const oleo = cilY(0.15, -0.6, 0.48, mOleo, 48);
  turbo.add(oleo);
  const linhaOleo = tubo([V(-0.42, 0.1, 0.0), V(-0.95, 0.12, 0.05), V(-1.4, 0.7, -0.2), V(-2.3, 1.0, -0.55), V(-2.65, 0.9, -0.6)], 0.055, mat.usinado(), 48);
  raiz.add(linhaOleo);

  // ---- Rodas ----
  const mTurb = new THREE.MeshStandardMaterial({ color: "#a2958c", metalness: 0.9, roughness: 0.3, emissive: new THREE.Color("#ff4a10"), emissiveIntensity: 0.22, side: THREE.DoubleSide });
  const ghostT = new THREE.MeshStandardMaterial({ color: "#a2958c", metalness: 0.9, roughness: 0.3, emissive: new THREE.Color("#ff4a10"), emissiveIntensity: 0.22, side: THREE.DoubleSide, transparent: true, opacity: 0.22, depthWrite: false });
  const optT = { n: 11, y0: -0.76, y1: -1.4, hub: (v: number) => 0.09 + 0.3 * (1 - v) ** 1.5, tip: (v: number) => 0.55 - 0.12 * v, torcao: 1.0 };
  const rodaT = roda(optT, mTurb);
  const cuboT = cubo(-0.76, -1.4, optT.hub, mTurb);
  const costasT = anelY(0, 0.55, -0.79, 0.04, mTurb);
  const mComp = new THREE.MeshStandardMaterial({ color: "#dfe3e8", metalness: 0.85, roughness: 0.2, side: THREE.DoubleSide });
  const ghostC = new THREE.MeshStandardMaterial({ color: "#dfe3e8", metalness: 0.85, roughness: 0.2, side: THREE.DoubleSide, transparent: true, opacity: 0.22, depthWrite: false });
  const optC = { n: 6, y0: 0.64, y1: 1.3, hub: (v: number) => 0.09 + 0.36 * (1 - v) ** 1.6, tip: (v: number) => 0.6 - 0.2 * v ** 1.3, torcao: -1.1 };
  const rodaC = roda(optC, mComp);
  const splitC = roda({ ...optC, vMax: 0.55, desloc: 0.5 }, mComp);
  const cuboC = cubo(0.64, 1.3, optC.hub, mComp);
  const costasC = anelY(0, 0.6, 0.62, 0.04, mComp);
  const porca = cilY(0.1, 1.3, 1.45, mEixo, 6);
  arvore.add(rodaT, cuboT, costasT, rodaC, splitC, cuboC, costasC, porca);
  const fantasmas = [0.5, 1.0].map((k) => {
    const g = new THREE.Group();
    g.add(roda(optT, ghostT), roda(optC, ghostC), roda({ ...optC, vMax: 0.55, desloc: 0.5 }, ghostC));
    g.userData.k = k;
    return g;
  });
  turbo.add(arvore, ...fantasmas);

  // ---- Lado frio: caracol de alumínio, coifa, entrada com filtro ----
  const mFrio = mat.aluminio();
  cortar(mFrio);
  turbo.add(caracol(CY, 0.68, 0.1, 0.4, -Math.PI / 2 - Math.PI * 2 * 0.9, -Math.PI / 2, mFrio));
  turbo.add(new THREE.Mesh(new THREE.LatheGeometry([new THREE.Vector2(0.7, 0.6), new THREE.Vector2(0.66, 0.9), new THREE.Vector2(0.62, 1.2), new THREE.Vector2(0.62, 2.3)], 72), mFrio));
  turbo.add(anelY(0.45, 1.06, 0.58, 0.06, mFrio));
  turbo.add(tubo([V(-0.02, CY, -1.08), V(0.6, CY, -1.08), SAIDA_C], 0.4, mFrio, 16));
  const mFiltro = new THREE.MeshStandardMaterial({ color: "#d94a3a", metalness: 0.1, roughness: 0.7 });
  const filtro = new THREE.Group();
  cada(40, (i) => {
    const a = (i / 40) * Math.PI * 2;
    const d = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.0, 0.16), mFiltro);
    d.position.set(Math.cos(a) * 0.8, 2.95, Math.sin(a) * 0.8);
    d.rotation.y = -a;
    filtro.add(d);
  });
  filtro.add(new THREE.Mesh(new THREE.CylinderGeometry(0.88, 0.88, 0.08, 64), mat.borracha()).translateY(3.48));
  filtro.add(anelY(0.6, 0.9, 2.38, 0.1, mat.borracha()));
  raiz.add(filtro);

  // ---- Tubos de pressão e intercooler ----
  const mSil = mat.silicone();
  raiz.add(tubo(CHARGE1, 0.28, mSil, 40), tubo(CHARGE2, 0.28, mSil, 90));
  const mIC = mat.aluminio();
  const intercooler = new THREE.Group();
  const nucleo = new THREE.Group();
  cada(26, (i) => {
    const y = IC.y0 + 0.05 + (i / 25) * (IC.y1 - IC.y0 - 0.1);
    const aleta = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.035, IC.z * 2), mIC);
    aleta.position.y = y;
    nucleo.add(aleta);
  });
  cada(2, (i) => { const lado = new THREE.Mesh(new THREE.BoxGeometry(0.5, IC.y1 - IC.y0, 0.06), mIC); lado.position.set(0, (IC.y0 + IC.y1) / 2, (i ? 1 : -1) * IC.z); nucleo.add(lado); });
  const tanque1 = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.42, IC.z * 2 + 0.1), mIC);
  tanque1.position.y = IC.y1 + 0.2;
  const tanque2 = tanque1.clone();
  tanque2.position.y = IC.y0 - 0.2;
  em(intercooler, nucleo, tanque1, tanque2);
  intercooler.position.x = IC.x;
  raiz.add(intercooler);

  // ---- Motor 1.0 de 3 cilindros (com raio-X) ----
  const mBloco = mat.pintura();
  const mCab = new THREE.MeshStandardMaterial({ color: "#b9c0c8", metalness: 0.5, roughness: 0.45, transparent: true });
  const motor = new THREE.Group();
  const bloco = new THREE.Mesh(new THREE.BoxGeometry(2.6, 3.0, 3.9), mBloco);
  bloco.position.set(MX, -1.7, 0);
  const carter = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.55, 3.6), mBloco);
  carter.position.set(MX, -3.45, 0);
  const cabecote = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.0, 3.8), mCab);
  cabecote.position.set(MX, 0.3, 0);
  const tampa = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.42, 3.5), mBloco);
  tampa.position.set(MX + 0.15, 1.0, 0);
  em(motor, bloco, carter, cabecote, tampa);
  cada(4, (i) => { const n = new THREE.Mesh(new THREE.BoxGeometry(2.66, 0.1, 0.1), mBloco); n.position.set(MX, -2.9 + i * 0.75, 1.96); motor.add(n); });
  // Coletor de admissão em cima
  const mAdm = mat.plastico("#23262e");
  motor.add(new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 3.4, 40), mAdm).translateX(-3.9).translateY(2.15).rotateX(Math.PI / 2));
  CIL_Z.forEach((z) => motor.add(tubo([V(-3.9, 2.0, z), V(MX - 0.55, 1.7, z), V(MX - 0.55, 0.85, z)], 0.15, mAdm, 20)));
  raiz.add(motor);
  // Coletor de escape (ferro quente)
  const mColetor = mat.ferroQuente();
  CIL_Z.forEach((z) => raiz.add(tubo(runner(z), 0.17, mColetor, 40)));
  // Cilindros, pistões e chama (aparecem no raio-X)
  const mCil = new THREE.MeshStandardMaterial({ color: "#c8ccd2", metalness: 0.9, roughness: 0.25, side: THREE.BackSide, transparent: true, opacity: 0 });
  const mPist = mat.usinado();
  const pistoes: THREE.Group[] = [];
  const chamas: THREE.Mesh[] = [];
  CIL_Z.forEach((z) => {
    const c = cilY(0.55, -2.6, 0.0, mCil, 48, true);
    c.position.x = MX;
    c.position.z = z;
    raiz.add(c);
    const p = new THREE.Group();
    p.add(cilY(0.52, -0.55, 0, mPist, 48));
    cada(3, (i) => p.add(anelY(0.5, 0.53, -0.12 - i * 0.1, 0.03, mat.ferro())));
    const biela = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.2, 0.16), mat.ferro());
    biela.position.y = -1.0;
    p.add(biela);
    p.position.set(MX, -1.0, z);
    raiz.add(p);
    pistoes.push(p);
    const ch = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.35, 32), new THREE.MeshBasicMaterial({ color: "#ff8a2a", transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
    ch.position.set(MX, -0.2, z);
    raiz.add(ch);
    chamas.push(ch);
  });

  // Chão e cúpula de fundo
  const chao = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.MeshStandardMaterial({ color: "#151826", metalness: 0.3, roughness: 0.55 }));
  chao.rotation.x = -Math.PI / 2;
  chao.position.y = -3.75;
  raiz.add(chao);
  const cupula = new THREE.Mesh(new THREE.SphereGeometry(60, 48, 24), new THREE.MeshBasicMaterial({ map: fundoEstudio(), side: THREE.BackSide, fog: false, toneMapped: false }));
  raiz.add(cupula);

  // Luzes: principal quente, contraluz fria, roxo da marca, brasa da turbina
  const hemi = new THREE.HemisphereLight("#ffffff", "#2b2440", 1.1);
  const sol = new THREE.DirectionalLight("#ffffff", 2.6);
  raiz.add(hemi, sol);
  aplicarVisual3d(raiz, { sol: [5, 10, 8], alvo: [-1, -0.5, 0], area: 8, raioMax: 0.03 });
  const contra = new THREE.DirectionalLight("#7fb6ff", 2.2);
  contra.position.set(-3, 6, -9);
  const roxa = new THREE.PointLight("#8b3dff", 6, 14, 1.6);
  roxa.position.set(-5, 1, 5);
  const brasa = new THREE.PointLight("#ff5a14", 3, 5, 2);
  brasa.position.set(0.3, -1.1, 0.6);
  const fria = new THREE.PointLight("#5fb4ff", 2.5, 5, 2);
  fria.position.set(0.4, 1.0, 0.8);
  const fogo = new THREE.PointLight("#ff7a20", 0, 4, 2);
  fogo.position.set(MX + 1.2, -0.3, 0);
  raiz.add(contra, contra.target, roxa, brasa, fria, fogo);
  // Sem sombra para fantasmas e chamas
  fantasmas.forEach((g) => g.traverse((o) => { (o as THREE.Mesh).castShadow = false; }));
  chamas.forEach((c) => { c.castShadow = false; c.receiveShadow = false; });
  oleo.castShadow = false;

  // Partículas
  const tex = texPonto();
  const poeira = pontos(120, 0.05, tex, true);
  const pGas = pontos(560, 0.13, tex, true);
  const pAr = pontos(620, 0.13, tex, true);
  const pByp = pontos(90, 0.1, tex, true);
  const pOleo = pontos(90, 0.035, tex, true);
  raiz.add(poeira.obj, pGas.obj, pAr.obj, pByp.obj, pOleo.obj);

  const destaques = {
    turbina: [mTurb],
    eixo: [mEixo],
    compressor: [mComp],
    intercooler: [mIC],
    pistao: [mPist],
    oleo: [mOleo],
    wastegate: [mWG, mWGcan],
  } as Record<string, THREE.MeshStandardMaterial[]>;
  return { raiz, plano, arvore, fantasmas, flap, haste, mQuente, mQuenteTubo, mColetor, mTurb, ghostT, mBloco, mCab, mCil, pistoes, chamas, fogo, brasa, poeira, pGas, pAr, pByp, pOleo, mOleo, destaques, ambiente };
};
const em = (pai: THREE.Object3D, ...f: THREE.Object3D[]) => (pai.add(...f), pai);
type Mundo = ReturnType<typeof construir>;

const realce: [string, number, number][] = [
  ["turbina", T.turbina, T.turbina + 3],
  ["eixo", T.eixo, T.eixo + 2.6],
  ["compressor", T.compressor, T.compressor + 3],
  ["intercooler", T.intercooler, T.intercooler + 3],
  ["pistao", T.cilindro, T.cilindro + 2.6],
  ["oleo", T.oleo, T.oleo + 3.2],
  ["wastegate", T.wastegate, T.wastegate + 3],
];

// Posição da partícula ao longo de uma tabela, com desvio fixo (para encher o tubo)
const jit = (i: number, s: number) => [Math.sin(i * 12.9898) * s, Math.sin(i * 78.233) * s, Math.sin(i * 39.425) * s];
const mover = (pt: ReturnType<typeof pontos>, i: number, tab: THREE.Vector3[], k: number, s: number) => {
  const p = tab[Math.min(tab.length - 1, Math.floor(k * (tab.length - 1)))];
  const j = jit(i, s);
  pt.p.setXYZ(i, p.x + j[0], p.y + j[1], p.z + j[2]);
};
const frac = (x: number) => x - Math.floor(x);

const atualizar = (m: Mundo, t: number) => {
  const a = angulo(t);
  const w = giro(t);
  const g = gas(t);
  // Corte das carcaças (plano z <= c)
  m.plano.constant = 0.02 + 6 * corte(t);
  // Árvore do turbo e borrão de movimento
  m.arvore.rotation.y = -a;
  m.fantasmas.forEach((f) => { f.rotation.y = -a + f.userData.k * w * 0.35; f.visible = w > 0.3; });
  // Calor: o ferro brilha mais com o gás; coletor acende em "quente"
  const quente = janela(t, L(3) + 1.0, L(3) + 2.0, L(4) + 2, L(4) + 3.5);
  m.mQuente.emissiveIntensity = 0.04 + 0.05 * g + 0.22 * quente;
  m.mQuenteTubo.emissiveIntensity = m.mQuente.emissiveIntensity;
  m.mColetor.emissiveIntensity = 0.05 + 0.35 * quente;
  m.brasa.intensity = 1.5 + 2.5 * g;
  // Wastegate
  const v = valvula(t);
  m.flap.rotation.z = -1.0 * v;
  m.haste.position.set(-0.9, -0.55 - 0.08 * v, -0.75);
  // Raio-X do motor
  const rx = raiox(t);
  m.mBloco.opacity = 1 - 0.78 * rx;
  m.mBloco.depthWrite = rx < 0.05;
  m.mCab.opacity = 1 - 0.78 * rx;
  m.mCab.depthWrite = rx < 0.05;
  m.mCil.opacity = 0.9 * rx;
  // Pistões: 3 cilindros, ignição a cada 240°
  const virab = t * 1.1 * Math.PI * 2;
  let flash = 0;
  m.pistoes.forEach((p, i) => {
    const fase = virab + (i * Math.PI * 4) / 3;
    p.position.y = -1.05 + 0.48 * Math.cos(fase);
    p.visible = rx > 0.02;
    const ciclo = frac(fase / (Math.PI * 4));
    const f = ciclo < 0.12 ? 1 - ciclo / 0.12 : 0;
    const ch = m.chamas[i];
    (ch.material as THREE.MeshBasicMaterial).opacity = 0.9 * f * rx;
    ch.scale.set(1, 0.5 + f, 1);
    flash = Math.max(flash, f);
  });
  m.fogo.intensity = 4 * flash * rx;
  // Peça citada acende
  Object.values(m.destaques).flat().forEach((x) => { if (x !== m.mTurb) x.emissive.setRGB(0, 0, 0); });
  m.mTurb.emissive.set("#ff4a10");
  m.mTurb.emissiveIntensity = 0.05 + 0.08 * g;
  m.ghostT.emissiveIntensity = m.mTurb.emissiveIntensity;
  realce.forEach(([k, a0, a1]) => {
    const s = janela(t, a0, a0 + 0.35, a1 - 0.5, a1);
    if (s <= 0) return;
    m.destaques[k].forEach((x) => {
      if (x === m.mTurb) { x.emissive.lerp(MARCA, s); x.emissiveIntensity = 0.2 + 0.4 * s; }
      else x.emissive.copy(MARCA).multiplyScalar(0.55 * s);
    });
  });
  const vOleo = janela(t, T.oleo, T.oleo + 0.4, T.oleo + 4, T.oleo + 4.5);
  m.mOleo.emissive.setRGB(0.72, 0.42, 0).multiplyScalar(0.15 + 0.9 * vOleo);
  m.mOleo.opacity = 0.22 + 0.4 * vOleo;
  // Vibração leve do motor ligado
  m.raiz.position.y = 0.004 * Math.sin(t * 2 * Math.PI * 13.3);

  // Gás do escapamento: vermelho-laranja no coletor, esfria depois da turbina
  const nG = m.pGas.n;
  cada(nG, (i) => {
    const tr = trilhasGas[i % trilhasGas.length];
    const k = frac(i * 0.6180339 + (t * 2.4 * (0.4 + 0.6 * g)) / tr.len + i * 0.013);
    mover(m.pGas, i, tr.pts, k, 0.07);
    const visivel = i / nG < 0.35 + 0.65 * g ? 1 : 0;
    const b = visivel * (k < 0.6 ? 1 : 1 - (k - 0.6) / 0.4 * 0.75);
    const quenteC = k < 0.55 ? 1 : 0.5;
    m.pGas.c.setXYZ(i, 1.0 * b, (0.38 + 0.12 * quenteC) * b, 0.08 * b);
  });
  m.pGas.p.needsUpdate = m.pGas.c.needsUpdate = true;
  // Ar: azul claro entrando, esquenta (laranja claro) depois do compressor, azul forte depois do intercooler
  const forcaAr = ar(t);
  cada(m.pAr.n, (i) => {
    const tr = trilhasAr[i % trilhasAr.length];
    const k = frac(i * 0.7548776 + (t * 2.0 * (0.4 + 0.6 * g)) / tr.len);
    mover(m.pAr, i, tr.pts, k, 0.07);
    const idx = k * (tr.pts.length - 1);
    const b = forcaAr * (k > 0.97 ? (1 - k) / 0.03 : 1);
    if (idx < tr.i1) m.pAr.c.setXYZ(i, 0.35 * b, 0.85 * b, 1.0 * b);
    else if (idx < tr.i2) m.pAr.c.setXYZ(i, 1.0 * b, 0.72 * b, 0.45 * b);
    else m.pAr.c.setXYZ(i, 0.15 * b, 0.45 * b, 1.0 * b);
  });
  m.pAr.p.needsUpdate = m.pAr.c.needsUpdate = true;
  // Desvio da wastegate
  cada(m.pByp.n, (i) => {
    const k = frac(i * 0.618 + (t * 2.4) / trilhaBypass.len);
    mover(m.pByp, i, trilhaBypass.pts, k, 0.04);
    const visto = k > 0.25 ? v : 0;
    m.pByp.c.setXYZ(i, visto, 0.5 * visto, 0.1 * visto);
  });
  m.pByp.p.needsUpdate = m.pByp.c.needsUpdate = true;
  // Óleo girando em volta do eixo
  const vo = janela(t, T.oleo - 0.3, T.oleo + 0.3, L(13) - 0.6, L(13));
  cada(m.pOleo.n, (i) => {
    const k = frac(i * 0.618 + t * 0.25);
    const ang = i * 2.399 + t * 6;
    m.pOleo.p.setXYZ(i, Math.cos(ang) * 0.13, -0.58 + k * 1.04, Math.sin(ang) * 0.13);
    const b = vo * 0.9;
    m.pOleo.c.setXYZ(i, b, 0.62 * b, 0.1 * b);
  });
  m.pOleo.p.needsUpdate = m.pOleo.c.needsUpdate = true;
  // Poeira do estúdio
  cada(m.poeira.n, (i) => {
    const x = -6 + ((i * 0.618 * 13.7) % 11);
    const y = -3.5 + ((i * 0.37 * 7.1 + t * 0.05 * (1 + (i % 3))) % 7);
    const z = -3 + ((i * 0.913 * 5.3) % 7);
    m.poeira.p.setXYZ(i, x + 0.15 * Math.sin(t * 0.4 + i), y, z);
    const b = 0.16 + 0.1 * Math.sin(i * 1.7 + t);
    m.poeira.c.setXYZ(i, b * 0.8, b * 0.8, b);
  });
  m.poeira.p.needsUpdate = m.poeira.c.needsUpdate = true;
};

const Cena3D: React.FC<{ t: number }> = ({ t }) => {
  const { gl, scene, camera: cam, size } = useThree();
  const m = useMemo(() => construir(gl), [gl]);
  const composer = useMemo(() => {
    const c = compositor3d(gl, scene, cam, size, 0.4);
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = 0.85;
    scene.environment = m.ambiente;
    return c;
  }, [gl, scene, cam, size, m]);
  scene.environmentIntensity = 0.45;
  const c = estado(t);
  const pc = cam as THREE.PerspectiveCamera;
  pc.position.copy(c.p);
  pc.up.copy(c.up);
  pc.fov = c.fov;
  pc.near = 0.05;
  pc.far = 200;
  pc.lookAt(c.l);
  pc.updateProjectionMatrix();
  atualizar(m, t);
  focar(composer, c.p.distanceTo(c.l));
  useFrame(() => composer.render(), 1);
  return <primitive object={m.raiz} />;
};

const ETIQUETAS: Et[] = [
  [T.turbina + 0.1, T.turbina + 2.8, "turbina", () => [0.45, -0.95, 0.15]],
  [T.eixo + 0.1, T.eixo + 2.6, "eixo", () => [0.08, -0.1, 0.05]],
  [T.compressor + 0.1, T.compressor + 2.8, "compressor", () => [0.4, 1.0, 0.2]],
  [T.intercooler + 0.1, T.intercooler + 2.8, "intercooler", () => [IC.x, 0.4, IC.z * 0.6]],
  [T.cilindro + 0.1, T.cilindro + 2.6, "cilindro", () => [MX, -0.6, 1.2]],
  [T.oleo + 0.1, T.oleo + 2.8, "filme de óleo", () => [0.15, 0.0, 0.05]],
  [T.wastegate + 0.2, T.wastegate + 2.8, "wastegate", () => [-0.75, -1.45, -0.95]],
];

const Video: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  const c = estado(t);
  return (
    <AbsoluteFill style={{ background: "#0b0d12" }}>
      <ThreeCanvas width={width} height={height} style={{ position: "absolute" }} shadows gl={{ antialias: true }}>
        <Cena3D t={t} />
      </ThreeCanvas>
      <Capa t={t} ate={4.6} a="200 MIL RPM" b="COM FUMAÇA" />
      <Etiqueta t={t} lista={ETIQUETAS} cam={c} />
      <Numero t={t} de={T.novecentos - 0.1} ate={T.novecentos + 2.8} valor="900 °C" unidade="gás do escapamento" />
      <Numero t={t} de={T.duzentas - 0.1} ate={T.minuto + 0.6} valor="200.000" unidade="voltas por minuto" />
      <Assinatura t={t} de={T.minuto + 0.8} a="O TURBO" />
      <LegendaCurta t={t} blocos={blocos} />
      <Escuro t={t} cortes={cortesDe(CENAS)} fim={DURACAO + 1} />
      <Audios volume={0.2} />
    </AbsoluteFill>
  );
};
export const RemotionRoot: React.FC = () => <Composition id="Video" component={Video} durationInFrames={Math.round(DURACAO * 30)} fps={30} width={1080} height={1920} />;
