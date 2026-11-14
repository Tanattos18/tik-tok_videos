import { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, Composition, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useFrame, useThree } from "@react-three/fiber";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { fazerCamera, cortesDe, type Cena, type K } from "../../../base/camera";
import { janela, pchip, quando } from "../../../base/mat";
import { aplicarVisual3d, compositor3d, focar } from "../../../base/visual3d";
import { Audios, Escuro } from "../../../base/ui";
import { Assinatura, Capa, Etiqueta, Numero, LegendaCurta, blocosCurtos, fundoEstudio, type Et, type Palavra } from "../../../base/tela";
import { criarCarro } from "../../../base/biblioteca/carro";
import transcript from "../public/transcript.json";

// Câmbio CVT por dentro. Mundo A = carro em raio-X com o CVT em miniatura (escala 0,1); mundo B = o CVT grande, com duas polias
// (eixos em z, polia de entrada em cima) e a correia de pecinhas de aço. Tudo deriva de s(t): 0 = partida (polia de entrada pequena),
// 1 = marcha longa. O raio da polia de saída vem do comprimento constante da correia; ângulos, correia e estrada vêm de integrais de s(t).
const DURACAO = 91;
const palavras = transcript as Palavra[];
const blocos = blocosCurtos(palavras);
const LINHAS = [0.2, 4.39, 8.67, 12.87, 17.95, 22.02, 26.1, 30.36, 35.26, 42.7, 48.44, 53.58, 58.37, 64.51, 68.82, 73.53, 80.33, 86.37];
const L = (i: number) => LINHAS[i];
const P = (w: string, linha: number) => quando(palavras, w, L(linha) - 0.05);
const T = {
  engrenagem: P("engrenagem", 0),
  polias: P("polias", 1),
  correia: P("correia", 1),
  cones: P("cones", 2),
  v: P("v", 3),
  afastam: P("afastam", 4),
  menor: P("menor", 4),
  aproximam: P("aproximam", 5),
  maior: P("maior", 5),
  abre: P("abre", 6),
  fecha: P("fecha", 6),
  entrada: P("entrada", 7),
  saida: P("saída", 7),
  oleo: P("óleo", 11),
  pecas: P("pecinhas", 12),
  aneis: P("anéis", 12),
  empurrando: P("empurrando", 13),
  economica: P("econômica", 14),
  limite: P("limite", 15),
  polias2: P("polias", 16),
};

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

// ---------- Geometria do CVT ----------
const C = 34; // distância entre os eixos
const MB = 3; // meia largura da correia
const TA = 0.27; // tangente do ângulo do cone
const RMAX = 12;
const W1 = 2.0; // rad/s da polia de entrada (motor em rotação fixa)
const comp = (a: number, b: number) => {
  const d = a - b;
  const th = Math.asin(d / C);
  return 2 * Math.sqrt(C * C - d * d) + b * (Math.PI - 2 * th) + a * (Math.PI + 2 * th);
};
const LC = comp(7.25, 7.25);
const NS = 400;
const tabR2 = new Float32Array(NS + 1);
for (let i = 0; i <= NS; i++) {
  const r1 = 4.6 + 5.3 * (i / NS);
  let lo = 3;
  let hi = 12;
  for (let j = 0; j < 50; j++) {
    const m = (lo + hi) / 2;
    if (comp(r1, m) < LC) lo = m;
    else hi = m;
  }
  tabR2[i] = lo;
}
const raios = (s: number): [number, number] => {
  const q = Math.min(1, Math.max(0, s));
  const x = q * NS;
  const i = Math.min(NS - 1, Math.floor(x));
  return [4.6 + 5.3 * q, tabR2[i] + (tabR2[i + 1] - tabR2[i]) * (x - i)];
};

const sf = pchip(
  [0, T.afastam - 0.3, T.afastam + 3.0, T.aproximam - 0.2, T.aproximam + 3.6, L(6) + 2.2, L(6) + 5.5, L(8) - 0.2, L(8) + 2.2, L(9) + 0.4, L(10) - 0.8, L(11) + 3, L(12) + 3, L(14) - 0.1, L(15) - 0.3, L(16) + 2, DURACAO],
  [0.5, 0.5, 0.06, 0.06, 0.95, 0.95, 0.45, 0.45, 0.02, 0.02, 0.98, 0.98, 0.7, 0.25, 0.85, 0.85, 0.5],
);
const s0 = (t: number) => Math.min(1, Math.max(0, sf(t)));
const DT = 1 / 60;
const NT = Math.ceil(DURACAO / DT) + 2;
const tabU = new Float32Array(NT); // comprimento percorrido pela correia
const tabF2 = new Float32Array(NT); // ângulo da polia de saída
const tabD = new Float32Array(NT); // distância percorrida pelo carro
for (let i = 1; i < NT; i++) {
  const s = s0(i * DT);
  const [r1, r2] = raios(s);
  tabU[i] = tabU[i - 1] + W1 * r1 * DT;
  tabF2[i] = tabF2[i - 1] + ((W1 * r1) / r2) * DT;
  tabD[i] = tabD[i - 1] + (8 + 28 * s) * DT;
}
const lerp = (tab: Float32Array, t: number) => {
  const x = Math.max(0, t) / DT;
  const i = Math.min(NT - 2, Math.floor(x));
  return tab[i] + (tab[i + 1] - tab[i]) * (x - i);
};

// ---------- Câmera ----------
const k = (t: number, a: [number, number, number], d: number, az: number, el: number, fov = 38): K => {
  const A = (az * Math.PI) / 180;
  const E = (el * Math.PI) / 180;
  return [t, a[0] + d * Math.cos(E) * Math.sin(A), a[1] + d * Math.sin(E), a[2] + d * Math.cos(E) * Math.cos(A), a[0], a[1], a[2], fov];
};
const CB = V(300, 0, 0);
const pb = (x: number, y: number, z: number): [number, number, number] => [CB.x + x, CB.y + y, CB.z + z];
const MINI: [number, number, number] = [0, 7, -9]; // CVT em miniatura dentro do carro
const CENAS: Cena[] = [
  { cena: 1, ks: [k(0, [0, 5, -4], 70, 148, 14), k(T.engrenagem, [0, 6, -9], 52, 118, 16), k(L(1), [0, 6, -9], 46, 80, 12)] },
  { cena: 2, ks: [k(L(1), pb(0, 0, 0), 112, 35, 6), k(T.polias, pb(0, 12, 0), 70, 50, 10), k(T.correia, pb(5, 0, 0), 80, 30, 8), k(L(2), pb(0, 12, 0), 62, 20, 8)] },
  {
    cena: 3,
    ks: [
      k(L(2), pb(0, 17, 0), 56, 30, 12),
      k(T.cones, pb(0, 17, 0), 40, 65, 10),
      k(L(3), pb(0, 17, 0), 34, 82, 6),
      k(L(4), pb(0, 17, 0), 40, 85, 5),
      k(T.afastam + 3, pb(0, 12, 0), 70, 85, 5),
      k(L(5), pb(0, 17, 0), 40, 85, 5),
      k(T.aproximam + 4, pb(0, 6, 0), 80, 80, 6),
      k(L(6), pb(0, 0, 0), 100, 60, 8),
      k(L(7), pb(0, 0, 0), 104, 50, 8),
    ],
  },
  { cena: 4, ks: [k(L(7), pb(0, 0, 0), 104, 40, 8), k(T.entrada, pb(0, 14, 0), 70, 40, 10), k(T.saida, pb(0, -14, 0), 70, 40, 10), k(L(8), pb(0, 0, 0), 100, 25, 8), k(L(9), pb(0, 0, 0), 102, 40, 8), k(L(10), pb(0, 0, 0), 102, 55, 8), k(L(11), pb(0, 0, 0), 100, 45, 8)] },
  { cena: 5, ks: [k(L(11), pb(0, 0, 0), 100, 45, 8), k(T.oleo, pb(0, 16, -6), 56, 130, 14), k(L(12) - 0.4, pb(0, -14, -6), 60, 130, 14)] },
  { cena: 6, ks: [k(L(12), pb(8, 4, 0), 30, 30, 18), k(T.aneis, pb(8, 4, 0), 22, 20, 28), k(L(13), pb(8, 0, 0), 28, 40, 20), k(T.empurrando, pb(8, 0, 0), 24, 55, 14), k(L(14), pb(8, 0, 0), 30, 50, 14)] },
  { cena: 7, ks: [k(L(14), [0, 5, -4], 74, 40, 16), k(T.economica, [0, 6, -6], 54, 62, 14), k(L(15), [0, 6, -8], 50, 80, 12)] },
  { cena: 8, ks: [k(L(15), pb(0, 0, 0), 104, 30, 8), k(T.limite, pb(6, 0, 0), 46, 35, 10), k(L(16), pb(6, 0, 0), 60, 40, 8)] },
  { cena: 9, ks: [k(L(16), [0, 5, -4], 70, 140, 14), k(T.polias2, [0, 6, -9], 54, 110, 16), k(L(17), [0, 5, -4], 72, 150, 14), k(DURACAO, [0, 5, -4], 68, 160, 14)] },
];
const estado = fazerCamera(CENAS);
const mundoDe = (cena: number) => (cena === 1 || cena === 7 || cena === 9 ? "A" : "B");

// ---------- Materiais ----------
const MARCA = new THREE.Color("#3b6bff");
const CIANO = new THREE.Color("#12d6ff");
const mat = {
  aco: (c = "#c9ced6") => new THREE.MeshStandardMaterial({ color: c, metalness: 1, roughness: 0.28 }),
};
const caixa = (w: number, h: number, d: number, m: THREE.Material, x = 0, y = 0, z = 0) => {
  const bx = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
  bx.position.set(x, y, z);
  return bx;
};
const luzes = (g: THREE.Group, alvo: THREE.Vector3, area: number, roxo: THREE.Vector3, sol: [number, number, number]) => {
  g.add(new THREE.HemisphereLight("#ffffff", "#2b2440", 1.0), new THREE.DirectionalLight("#ffffff", 2.6));
  aplicarVisual3d(g, { sol: [alvo.x + sol[0], alvo.y + sol[1], alvo.z + sol[2]], alvo: [alvo.x, alvo.y, alvo.z], area, raioMax: 0.04 });
  const contra = new THREE.DirectionalLight("#7fb6ff", 2.2);
  contra.position.set(alvo.x - 6, alvo.y + 8, alvo.z - 12);
  contra.target.position.copy(alvo);
  const pl = new THREE.PointLight("#8b3dff", 6, area * 2.4, 1.5);
  pl.position.copy(roxo);
  g.add(contra, contra.target, pl);
};
const destacar = (lista: THREE.MeshStandardMaterial[], s: number) =>
  lista.forEach((x) => {
    x.emissive.copy(MARCA).lerp(CIANO, 0.4).multiplyScalar(0.55 * s);
    x.emissiveIntensity = 1;
  });

// ---------- O CVT ----------
const NEL = 138;
const NB = 240;
const construirCVT = () => {
  const g = new THREE.Group();
  const mCone1 = new THREE.MeshStandardMaterial({ color: "#8b3dff", metalness: 0.85, roughness: 0.3, side: THREE.DoubleSide });
  const mCone2 = new THREE.MeshStandardMaterial({ color: "#3b6bff", metalness: 0.85, roughness: 0.3, side: THREE.DoubleSide });
  const mEixo = mat.aco("#e8ebf2");
  const mRib = mat.aco("#ffc53d");
  const mOleo = new THREE.MeshPhysicalMaterial({ color: "#12d6ff", transparent: true, opacity: 0.5, roughness: 0.1, emissive: new THREE.Color("#12d6ff"), emissiveIntensity: 0, side: THREE.DoubleSide, depthWrite: false });
  const perfil = [new THREE.Vector2(1.4, 0), new THREE.Vector2(RMAX, RMAX * TA), new THREE.Vector2(RMAX, RMAX * TA + 2.2), new THREE.Vector2(1.4, RMAX * TA + 2.2)];
  const geoCone = new THREE.LatheGeometry(perfil, 72);
  geoCone.rotateX(Math.PI / 2);
  const polia = (m: THREE.Material, y: number) => {
    const p = new THREE.Group();
    p.position.y = y;
    const rot = new THREE.Group(); // gira
    p.add(rot);
    const eixo = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 22, 28), mEixo);
    eixo.rotation.x = Math.PI / 2;
    rot.add(eixo);
    const metades: THREE.Group[] = [];
    [1, -1].forEach((lado) => {
      const h = new THREE.Group();
      h.scale.z = lado;
      h.add(new THREE.Mesh(geoCone, m));
      for (let i = 0; i < 8; i++) {
        const a = new THREE.Group();
        a.rotation.z = (i / 8) * Math.PI * 2;
        const rr = new THREE.Group();
        rr.add(caixa(9, 0.28, 0.2, mRib));
        rr.position.set(6.6, 0, TA * 6.6 + 0.1);
        rr.rotation.y = -Math.atan(TA);
        a.add(rr);
        h.add(a);
      }
      const cam = new THREE.Mesh(new THREE.CylinderGeometry(4.8, 4.8, 1.8, 40), mOleo);
      cam.rotation.x = Math.PI / 2;
      cam.position.z = RMAX * TA + 2.2 + 1.0;
      h.add(cam);
      rot.add(h);
      metades.push(h);
    });
    g.add(p);
    return { p, rot, metades };
  };
  const p1 = polia(mCone1, C / 2);
  const p2 = polia(mCone2, -C / 2);
  // Pecinhas de aço
  const mEl = new THREE.MeshStandardMaterial({ color: "#ffffff", metalness: 1, roughness: 0.3 });
  const els = new THREE.InstancedMesh(new THREE.BoxGeometry(1.0, 0.5, 2 * (MB - 0.13)), mEl, NEL);
  els.frustumCulled = false;
  const cor = new THREE.Color();
  for (let i = 0; i < NEL; i++) els.setColorAt(i, cor.set(i % 23 === 0 ? "#12d6ff" : "#c9ced6"));
  g.add(els);
  // Anéis de aço (duas fitas)
  const mBanda = new THREE.MeshStandardMaterial({ color: "#eef1f6", metalness: 1, roughness: 0.2, side: THREE.DoubleSide });
  const fita = (z: number) => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array((NB + 1) * 4 * 3), 3));
    const idx: number[] = [];
    for (let j = 0; j < NB; j++) {
      for (let f = 0; f < 4; f++) {
        const a = j * 4 + f;
        const b = j * 4 + ((f + 1) % 4);
        idx.push(a, b, a + 4, b, b + 4, a + 4);
      }
    }
    geo.setIndex(idx);
    const m = new THREE.Mesh(geo, mBanda);
    m.frustumCulled = false;
    g.add(m);
    return { m, z };
  };
  const fitas = [fita(-1.9), fita(1.9)];
  return { g, p1, p2, els, fitas, mCone1, mCone2, mOleo, mEl, mBanda };
};
type CVT = ReturnType<typeof construirCVT>;

const dummy = new THREE.Object3D();
const atualizarCVT = (w: CVT, t: number) => {
  const s = s0(t);
  const [r1, r2] = raios(s);
  const d = r1 - r2;
  const th = Math.asin(d / C);
  const Ls = Math.sqrt(C * C - d * d);
  const Lb = r2 * (Math.PI - 2 * th);
  const c1y = C / 2;
  const c2y = -C / 2;
  const nRx = Math.cos(th);
  const nRy = -Math.sin(th);
  // posição no caminho da correia (x, y, ângulo da normal); off = distância para fora da linha de contato
  const pos = (u0: number, off: number): [number, number, number] => {
    let u = ((u0 % LC) + LC) % LC;
    if (u < Ls) {
      const f = u / Ls;
      const x0 = (r1 + off) * nRx;
      const y0 = c1y + (r1 + off) * nRy;
      const x1 = (r2 + off) * nRx;
      const y1 = c2y + (r2 + off) * nRy;
      return [x0 + (x1 - x0) * f, y0 + (y1 - y0) * f, Math.atan2(nRy, nRx)];
    }
    u -= Ls;
    if (u < Lb) {
      const a = -th - u / r2;
      return [(r2 + off) * Math.cos(a), c2y + (r2 + off) * Math.sin(a), a];
    }
    u -= Lb;
    if (u < Ls) {
      const f = u / Ls;
      const x0 = -(r2 + off) * nRx;
      const y0 = c2y + (r2 + off) * nRy;
      const x1 = -(r1 + off) * nRx;
      const y1 = c1y + (r1 + off) * nRy;
      return [x0 + (x1 - x0) * f, y0 + (y1 - y0) * f, Math.atan2(nRy, -nRx)];
    }
    u -= Ls;
    const a = Math.PI + th - u / r1;
    return [(r1 + off) * Math.cos(a), c1y + (r1 + off) * Math.sin(a), a];
  };
  const U = lerp(tabU, t);
  const pitch = LC / NEL;
  for (let i = 0; i < NEL; i++) {
    const [x, y, a] = pos(i * pitch + U, 0);
    dummy.position.set(x, y, 0);
    dummy.rotation.set(0, 0, a);
    dummy.updateMatrix();
    w.els.setMatrixAt(i, dummy.matrix);
  }
  w.els.instanceMatrix.needsUpdate = true;
  w.fitas.forEach((f) => {
    const attr = f.m.geometry.getAttribute("position") as THREE.BufferAttribute;
    const arr = attr.array as Float32Array;
    for (let j = 0; j <= NB; j++) {
      const u = (j / NB) * LC;
      const [x, y] = pos(u, 0.5);
      const [x2, y2] = pos(u, 0.85);
      const c = [
        [x, y, f.z - 0.45],
        [x2, y2, f.z - 0.45],
        [x2, y2, f.z + 0.45],
        [x, y, f.z + 0.45],
      ];
      for (let q = 0; q < 4; q++) {
        arr[(j * 4 + q) * 3] = c[q][0];
        arr[(j * 4 + q) * 3 + 1] = c[q][1];
        arr[(j * 4 + q) * 3 + 2] = c[q][2];
      }
    }
    attr.needsUpdate = true;
    f.m.geometry.computeVertexNormals();
    f.m.geometry.computeBoundingSphere();
  });
  // cones: o meio-vão é MB - r*TA
  const polias: [CVT["p1"], number, number][] = [
    [w.p1, r1, -W1 * t],
    [w.p2, r2, -lerp(tabF2, t)],
  ];
  polias.forEach(([pp, r, ang]) => {
    const h0 = Math.max(0.12, MB - r * TA);
    pp.metades[0].position.z = h0;
    pp.metades[1].position.z = -h0;
    pp.rot.rotation.z = ang;
  });
};

// ---------- Mundo A: carro em raio-X ----------
const construirA = () => {
  const g = new THREE.Group();
  const carro = criarCarro({ cor: "#2f5cff" });
  g.add(carro.g);
  const base = new THREE.Mesh(new THREE.CircleGeometry(420, 64), new THREE.MeshStandardMaterial({ color: "#14161e", roughness: 1 }));
  base.rotation.x = -Math.PI / 2;
  base.position.y = -0.05;
  g.add(base);
  g.add(caixa(70, 0.04, 800, new THREE.MeshStandardMaterial({ color: "#2a2d37", roughness: 0.92 }), 0, 0.0, 0));
  const chao = new THREE.Group();
  const linha = new THREE.MeshStandardMaterial({ color: "#e9ecf5", roughness: 0.7 });
  const laranja = new THREE.MeshStandardMaterial({ color: "#ff8a2a", roughness: 0.6 });
  const poste = new THREE.MeshStandardMaterial({ color: "#c9ced6", metalness: 0.6, roughness: 0.4 });
  for (let i = -20; i < 20; i++) {
    chao.add(caixa(0.6, 0.05, 7, linha, 0, 0.04, i * 24));
    const c1 = new THREE.Mesh(new THREE.ConeGeometry(1.4, 4, 20), laranja);
    c1.position.set(-30, 2, i * 24);
    const c2 = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 3, 16), poste);
    c2.position.set(30, 1.5, i * 24 + 12);
    chao.add(c1, c2);
  }
  g.add(chao);
  const raiox = new THREE.Group();
  const mini = construirCVT();
  mini.g.scale.setScalar(0.1);
  mini.g.rotation.y = Math.PI / 2;
  mini.g.position.set(...MINI);
  raiox.add(mini.g);
  g.add(raiox);
  const mats: THREE.Material[] = [];
  carro.corpo.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    (Array.isArray(m.material) ? m.material : [m.material]).forEach((x) => {
      if (!mats.includes(x)) mats.push(x);
    });
  });
  mats.forEach((x) => ((x as THREE.Material & { _op?: number })._op = x.opacity));
  const luzGhost = new THREE.PointLight("#bcd4ff", 0, 60, 1.2);
  luzGhost.position.set(0, 14, -6);
  g.add(luzGhost);
  luzes(g, V(0, 4, 0), 62, V(-12, 6, 14), [14, 22, 12]);
  return { g, carro, chao, raiox, mini, mats, ghost: false, luzGhost };
};

const construir = (gl: THREE.WebGLRenderer) => {
  const pm = new THREE.PMREMGenerator(gl);
  const ambiente = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  const raiz = new THREE.Group();
  const A = construirA();
  const B = construirCVT();
  const gb = new THREE.Group();
  gb.position.copy(CB);
  gb.add(B.g);
  luzes(gb, V(0, 0, 0), 70, V(-16, 6, 16), [12, 20, 16]);
  raiz.add(A.g, gb);
  const cupula = new THREE.Mesh(new THREE.SphereGeometry(900, 48, 24), new THREE.MeshBasicMaterial({ map: fundoEstudio(), side: THREE.BackSide, fog: false, toneMapped: false }));
  raiz.add(cupula);
  return { raiz, A, B, gb, ambiente, nevoa: new THREE.Fog("#141833", 200, 520) };
};
type Mundo = ReturnType<typeof construir>;

const JAN_GHOST: [number, number, number, number][] = [
  [0.9, 1.8, L(1) - 1.0, L(1) - 0.2],
  [L(14), L(14) + 0.8, L(15) - 0.6, L(15) - 0.05],
  [L(16) + 0.2, L(16) + 1.0, DURACAO + 2, DURACAO + 3],
];
const ghostDe = (t: number) => Math.max(...JAN_GHOST.map((j) => janela(t, j[0], j[1], j[2], j[3])));

const hl = (t: number, a: number, b: number) => janela(t, a, a + 0.35, b - 0.5, b);
const atualizar = (w: Mundo, t: number, cena: number) => {
  const m = mundoDe(cena);
  w.A.g.visible = m === "A";
  w.gb.visible = m === "B";
  if (m === "A") {
    const c = w.A.carro;
    const dist = lerp(tabD, t);
    w.A.chao.position.z = dist % 24;
    c.rodas.forEach((r) => (r.gira.rotation.x = -dist / 3.1));
    c.mFreio.emissiveIntensity = 0;
    const fantasma = ghostDe(t);
    const ligar = fantasma > 0.001;
    w.A.raiox.visible = ligar;
    const op = 1 - 0.9 * fantasma;
    const mudou = ligar !== w.A.ghost;
    if (mudou) {
      w.A.ghost = ligar;
      w.A.mats.forEach((x) => {
        x.transparent = ligar;
        x.depthWrite = !ligar;
        x.needsUpdate = true;
      });
    }
    if (ligar || mudou) w.A.mats.forEach((x) => (x.opacity = ((x as THREE.Material & { _op?: number })._op ?? 1) * (ligar ? op : 1)));
    w.A.luzGhost.intensity = 30 * fantasma;
    if (ligar) atualizarCVT(w.A.mini, t);
  } else {
    atualizarCVT(w.B, t);
    destacar([w.B.mCone1], Math.max(hl(t, T.polias, T.polias + 1.8), hl(t, T.cones, T.cones + 1.8), hl(t, T.entrada, T.entrada + 1.8)));
    destacar([w.B.mCone2], Math.max(hl(t, T.saida, T.saida + 1.8), hl(t, T.cones, T.cones + 1.8)));
    destacar([w.B.mEl, w.B.mBanda], Math.max(hl(t, T.correia, T.correia + 2), hl(t, T.pecas, T.pecas + 1.6), hl(t, T.aneis, T.aneis + 2), hl(t, T.limite, T.limite + 2.4)));
    w.B.mOleo.emissiveIntensity = 2.2 * hl(t, T.oleo, T.oleo + 4);
    w.B.mOleo.opacity = 0.35 + 0.4 * hl(t, T.oleo, T.oleo + 4);
  }
};

const Cena3D: React.FC<{ t: number }> = ({ t }) => {
  const { gl, scene, camera: cam, size } = useThree();
  const w = useMemo(() => construir(gl), [gl]);
  const composer = useMemo(() => {
    const c0 = compositor3d(gl, scene, cam, size, 0.36);
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = 0.95;
    scene.environment = w.ambiente;
    return c0;
  }, [gl, scene, cam, size, w]);
  scene.environmentIntensity = 0.5;
  const e = estado(t);
  scene.fog = mundoDe(e.cena) === "A" ? w.nevoa : null;
  const pc = cam as THREE.PerspectiveCamera;
  pc.position.copy(e.p);
  pc.up.copy(e.up);
  pc.fov = e.fov;
  pc.near = 0.05;
  pc.far = 1800;
  pc.lookAt(e.l);
  pc.updateProjectionMatrix();
  atualizar(w, t, e.cena);
  focar(composer, e.p.distanceTo(e.l));
  useFrame(() => composer.render(), 1);
  return <primitive object={w.raiz} />;
};

const mini = (x: number, y: number, z: number): [number, number, number] => [MINI[0] + x, MINI[1] + y, MINI[2] + z];
const ETIQUETAS: Et[] = [
  [T.engrenagem + 0.1, L(1) - 0.9, "câmbio CVT", () => mini(0, 4, 0)],
  [T.polias + 0.05, T.polias + 2.0, "polias", () => pb(13, 17, 3)],
  [T.correia + 0.05, T.correia + 2.2, "correia de aço", () => pb(8, 0, 3)],
  [T.cones + 0.05, T.cones + 2.4, "cones", () => pb(10, 19, 4)],
  [T.v + 0.05, T.v + 2.2, "formato de V", () => pb(12, 17, 4)],
  [T.afastam + 0.05, T.afastam + 2.0, "cones abrem", () => pb(11, 17, 4)],
  [T.menor + 0.05, T.menor + 2.0, "polia menor", () => pb(7, 17, 4)],
  [T.aproximam + 0.05, T.aproximam + 2.0, "cones fecham", () => pb(11, 17, 4)],
  [T.maior + 0.05, T.maior + 2.2, "polia maior", () => pb(12, 17, 4)],
  [T.abre + 0.05, T.abre + 1.8, "uma abre", () => pb(12, 17, 4)],
  [T.fecha + 0.05, T.fecha + 2.0, "outra fecha", () => pb(12, -17, 4)],
  [T.entrada + 0.05, T.entrada + 1.6, "entrada", () => pb(12, 17, 4)],
  [T.saida + 0.05, T.saida + 1.6, "saída", () => pb(12, -17, 4)],
  [T.oleo + 0.05, T.oleo + 2.6, "óleo sob pressão", () => pb(4, 17, -6)],
  [T.pecas + 0.05, T.pecas + 1.8, "peças de aço", () => pb(8, 4, 2)],
  [T.aneis + 0.05, T.aneis + 2.2, "anéis de aço", () => pb(8, 4, 2)],
  [T.empurrando + 0.05, T.empurrando + 2.2, "empurra", () => pb(8, 0, 2)],
  [T.economica + 0.05, T.economica + 2.4, "câmbio CVT", () => mini(0, 4, 0)],
  [T.limite + 0.05, T.limite + 2.4, "limite de força", () => pb(8, 0, 3)],
];

const Video: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  const e = estado(t);
  const [r1, r2] = raios(s0(t));
  const rel = (r2 / r1).toFixed(1).replace(".", ",");
  return (
    <AbsoluteFill style={{ background: "#0b0d12" }}>
      <ThreeCanvas width={width} height={height} style={{ position: "absolute" }} shadows gl={{ antialias: true }}>
        <Cena3D t={t} />
      </ThreeCanvas>
      <Capa t={t} ate={3.2} a="INFINITAS" b="MARCHAS" />
      <Etiqueta t={t} lista={ETIQUETAS} cam={e} />
      <Numero t={t} de={L(8) + 3.2} ate={L(11) - 0.3} valor={`${rel} : 1`} unidade="relação do câmbio" />
      <Assinatura t={t} de={DURACAO - 1.5} a="O CÂMBIO CVT" />
      <LegendaCurta t={t} blocos={blocos} />
      <Escuro t={t} cortes={cortesDe(CENAS)} fim={DURACAO + 1} />
      <Audios volume={0.24} />
    </AbsoluteFill>
  );
};
export const RemotionRoot: React.FC = () => <Composition id="Video" component={Video} durationInFrames={Math.round(DURACAO * 30)} fps={30} width={1080} height={1920} />;
