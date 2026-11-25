import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { criarBoneco, criarQuadro } from "../../../../akylla/base/kit/boneco3d";
import { criarFloresta, criarTerreno, sorteio } from "../../../../akylla/base/terreno";
import { liso } from "../../../../akylla/base/mat";
import { aplicarVisual3d } from "../../../../akylla/base/visual3d";
import { CENAS, cenaEm } from "./tempo";

// Geladeiras empilhadas (formato "história com gente"): 17 cenas. Cada grupo fica longe dos outros (x = 400·g);
// as cenas 8 a 11 (espaço) dividem o mesmo grupo. Unidades: cenas 0-5 em metros; 6-7 em 100 m; 8-11 em 100 km; 12-13 em km (ver cada uma).
const GRUPO = (k: number) => (k >= 9 && k <= 11 ? 8 : k);
export const X = (k: number) => GRUPO(k) * 400;
const mat = (cor: string, o: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color: cor, roughness: 0.6, ...o });
const caixa = (pai: THREE.Object3D, m: THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number) => {
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); pai.add(b); return b;
};
const semArredondar = <T extends THREE.BufferGeometry>(g: T) => { (g as { type: string }).type = "Reto"; return g; };
const placa = (w: number, h: number, linhas: [string, number, string][], fundo: string, moldura = "#2a2d35") => criarQuadro(w, h, (g, W, H) => {
  g.fillStyle = fundo; g.fillRect(0, 0, W, H); g.textAlign = "center";
  linhas.forEach(([txt, y, cor], i) => { g.fillStyle = cor; g.font = `bold ${W * (i === 0 ? 0.16 : 0.1)}px sans-serif`; g.fillText(txt, W / 2, H * y); });
}, moldura);

// ---------- Geladeira (instanciada: corpo, divisão do freezer, 2 puxadores, rodapé) ----------
type Pos = [number, number, number, number?, number?]; // x, y, z, giro Y, cor (índice)
const CORES = ["#f4f5f7", "#c5ccd4", "#2d3138", "#e8ebef", "#b3bac3", "#f4f5f7"];
const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), S = new THREE.Vector3(), EY = new THREE.Vector3(0, 1, 0);
export const criarGeladeiras = (pos: Pos[]) => {
  const g = new THREE.Group();
  const aco = mat("#9aa2ab", { metalness: 0.85, roughness: 0.3 }), escuro = mat("#20242a", { roughness: 0.5 });
  const corpo = new THREE.MeshPhysicalMaterial({ color: "#ffffff", roughness: 0.28, metalness: 0.25, clearcoat: 0.6, clearcoatRoughness: 0.2 });
  const defs: [THREE.BufferGeometry, [number, number, number], THREE.Material][] = [
    [semArredondar(new RoundedBoxGeometry(0.7, 1.72, 0.7, 3, 0.05)), [0, 0.94, 0], corpo],
    [semArredondar(new THREE.BoxGeometry(0.66, 0.022, 0.016)), [0, 1.24, 0.352], escuro],
    [semArredondar(new THREE.CylinderGeometry(0.014, 0.014, 0.5, 8)), [0.27, 0.72, 0.376], aco],
    [semArredondar(new THREE.CylinderGeometry(0.014, 0.014, 0.3, 8)), [0.27, 1.52, 0.376], aco],
    [semArredondar(new THREE.BoxGeometry(0.62, 0.08, 0.62)), [0, 0.04, 0], escuro],
  ];
  const ims = defs.map(([geo, , m], i) => { const im = new THREE.InstancedMesh(geo, m, pos.length); im.frustumCulled = false; if (i === 0) im.castShadow = true; g.add(im); return im; });
  const cor = new THREE.Color();
  const set = (i: number, p: Pos) => {
    const base = new THREE.Matrix4().compose(V.set(p[0], p[1], p[2]), Q.setFromAxisAngle(EY, p[3] ?? 0), S.set(1, 1, 1));
    defs.forEach(([, at], j) => { M4.makeTranslation(at[0], at[1], at[2]); ims[j].setMatrixAt(i, new THREE.Matrix4().multiplyMatrices(base, M4)); });
    ims.forEach((im) => { im.instanceMatrix.needsUpdate = true; });
    ims[0].setColorAt(i, cor.set(CORES[p[4] ?? 0]));
    if (ims[0].instanceColor) ims[0].instanceColor.needsUpdate = true;
  };
  pos.forEach((p, i) => set(i, p));
  const mostrar = (n: number) => ims.forEach((im) => { im.count = Math.max(0, Math.min(pos.length, Math.floor(n))); });
  return { raiz: g, set, mostrar };
};

// ---------- Coluna de geladeiras (para escalas enormes): caixa com a fachada repetida n vezes ----------
const texFachada = (cor: string) => {
  const c = document.createElement("canvas"); c.width = 128; c.height = 256;
  const g = c.getContext("2d")!;
  g.fillStyle = cor; g.fillRect(0, 0, 128, 256);
  g.fillStyle = "rgba(0,0,0,.28)"; g.fillRect(0, 0, 128, 5); g.fillRect(0, 74, 128, 4); // junta entre geladeiras e porta do freezer
  g.fillStyle = "#59616b"; g.fillRect(104, 14, 6, 46); g.fillRect(104, 100, 6, 100);
  g.fillStyle = "rgba(255,255,255,.35)"; g.fillRect(8, 82, 5, 160);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
  return t;
};
export const criarColuna = (cor = "#eef0f3", opacidade = 1) => {
  const geo = semArredondar(new THREE.BoxGeometry(1, 1, 1)); geo.translate(0, 0.5, 0);
  const tex = texFachada(cor);
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.4, metalness: 0.2, transparent: opacidade < 1, opacity: opacidade, depthWrite: opacidade >= 1 }));
  m.castShadow = true; m.frustumCulled = false;
  // altura em unidades da cena; n geladeiras (repetição da textura); w largura
  const definir = (altura: number, n: number, w: number) => { m.scale.set(w, Math.max(0.0001, altura), w); tex.repeat.set(1, Math.max(1, n)); m.visible = altura > 0.0002; };
  return { raiz: m, definir };
};

// ---------- Peças de cenário ----------
const burj = (h: number, cor: string) => {
  const g = new THREE.Group(), seg = 6;
  for (let i = 0; i < seg; i++) {
    const r0 = 0.9 * (1 - i / seg) + 0.06, r1 = 0.9 * (1 - (i + 1) / seg) + 0.06, hh = (h * 0.85) / seg;
    const c = new THREE.Mesh(semArredondar(new THREE.CylinderGeometry(r1, r0, hh, 6)), mat(cor, { metalness: 0.7, roughness: 0.15 })); c.position.y = hh * (i + 0.5); c.castShadow = true; g.add(c);
  }
  const ag = new THREE.Mesh(semArredondar(new THREE.CylinderGeometry(0.004, 0.015, h * 0.15, 6)), mat("#dfe6ee", { metalness: 0.8 })); ag.position.y = h * 0.925; g.add(ag);
  return g;
};
const casa = (pai: THREE.Object3D, x: number, z: number) => {
  const g = new THREE.Group(); g.position.set(x, 0, z); pai.add(g);
  caixa(g, mat("#f1dfc0"), 9, 2.6, 5.4, 0, 1.3, 0);
  const tri = new THREE.Shape(); tri.moveTo(-3.1, 0); tri.lineTo(3.1, 0); tri.lineTo(0, 1.0); tri.closePath();
  const geo = semArredondar(new THREE.ExtrudeGeometry(tri, { depth: 10, bevelEnabled: false })); geo.rotateY(Math.PI / 2); geo.translate(-5, 2.6, 0);
  const telhado = new THREE.Mesh(geo, mat("#b5482f", { roughness: 0.7 })); telhado.scale.set(1, 1, 1.12); telhado.castShadow = true; g.add(telhado);
  caixa(g, mat("#7a4f2b"), 1.1, 2.0, 0.12, 1.8, 1.0, 2.75);
  caixa(g, mat("#8fd0f0", { metalness: 0.5, roughness: 0.1 }), 2, 1.1, 0.1, -2.2, 1.5, 2.72);
  caixa(g, mat("#e9e3d6"), 2.2, 0.1, 0.18, -2.2, 0.9, 2.76);
  return g;
};
const caminhao = (pai: THREE.Object3D, x: number, z: number, ry: number) => {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; pai.add(g);
  caixa(g, mat("#f2f4f8", { roughness: 0.35 }), 6.2, 2.9, 2.5, -1, 2.2, 0); // baú (aberto atrás: -x)
  caixa(g, mat("#2a62c9", { roughness: 0.3 }), 6.25, 0.5, 2.55, -1, 1.0, 0);
  caixa(g, mat("#d9302b", { roughness: 0.3 }), 2.0, 2.1, 2.4, 3.1, 1.75, 0);
  caixa(g, mat("#8fd0f0", { metalness: 0.5, roughness: 0.1 }), 0.1, 0.9, 2.0, 4.12, 2.1, 0);
  caixa(g, mat("#2b2e35"), 8.4, 0.35, 2.2, 0.5, 0.55, 0);
  [-2.7, 0.2, 3.4].forEach((wx) => [-1.15, 1.15].forEach((wz) => {
    const r = new THREE.Mesh(semArredondar(new THREE.CylinderGeometry(0.55, 0.55, 0.45, 18)), mat("#16181c", { roughness: 0.9 })); r.rotation.x = Math.PI / 2; r.position.set(wx, 0.55, wz); r.castShadow = true; g.add(r);
    const a = new THREE.Mesh(semArredondar(new THREE.CylinderGeometry(0.28, 0.28, 0.47, 14)), mat("#c4c9d0", { metalness: 0.8, roughness: 0.3 })); a.rotation.x = Math.PI / 2; a.position.set(wx, 0.55, wz); g.add(a);
  }));
  return g;
};
const NANDO = { pele: "#a8714a", roupa: "#e8742a", roupa2: "#ffffff", calca: "#2f3a55", cabelo: "#1d1814", chapeu: "bone" as const, corChapeu: "#e8742a", escala: 0.74 };

const texTerra = (() => {
  let t: THREE.CanvasTexture | null = null;
  return () => {
    if (t) return t;
    const c = document.createElement("canvas"); c.width = 1024; c.height = 512; const g = c.getContext("2d")!;
    g.fillStyle = "#1c5fb8"; g.fillRect(0, 0, 1024, 512);
    const r = sorteio(7);
    for (let i = 0; i < 260; i++) { // continentes: manchas verdes e areia
      const x = r() * 1024, y = 20 + r() * 470, rr = 8 + r() * 34;
      g.fillStyle = r() < 0.25 ? "#c9b27a" : r() < 0.5 ? "#2f8a45" : "#3c9a4f"; g.beginPath(); g.ellipse(x, y, rr, rr * (0.5 + r() * 0.5), r() * 3, 0, 7); g.fill();
    }
        for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(255,255,255,${0.25 + r() * 0.35})`; g.beginPath(); g.ellipse(r() * 1024, r() * 512, 20 + r() * 60, 6 + r() * 14, 0, 0, 7); g.fill(); }
    t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  };
})();

// Contorno simplificado do Brasil (lon, lat), desenhado no código
const BRASIL: [number, number][] = [[-51.6, 4.3], [-50.1, 1.8], [-50.0, 0.0], [-48.5, -0.5], [-44.5, -2.4], [-41.5, -2.9], [-38.5, -3.7], [-35.2, -5.2], [-34.8, -7.2], [-35.7, -9.7], [-37.2, -11.0], [-38.5, -13.0], [-39.1, -17.7], [-40.0, -19.8], [-41.0, -22.0], [-43.2, -23.0], [-45.5, -23.8], [-48.5, -26.0], [-48.7, -28.5], [-50.3, -30.5], [-52.1, -32.2], [-53.4, -33.7], [-54.5, -31.5], [-57.6, -30.2], [-55.7, -28.2], [-54.2, -27.2], [-53.7, -26.2], [-54.6, -25.5], [-54.6, -24.0], [-57.6, -22.2], [-58.1, -20.2], [-57.8, -17.5], [-60.0, -15.0], [-60.4, -13.0], [-63.0, -12.5], [-65.3, -10.0], [-69.5, -10.9], [-72.8, -9.4], [-73.5, -7.3], [-70.5, -4.5], [-69.9, -4.2], [-70.0, -2.0], [-69.4, -1.0], [-69.6, 1.0], [-67.0, 2.0], [-64.0, 4.0], [-60.7, 5.2], [-60.2, 5.27], [-59.8, 3.0], [-56.0, 2.2], [-54.0, 2.2]];
const mapa = (lon: number, lat: number): [number, number] => [(lon + 57) * 1.07, -lat * 1.11]; // 1 unidade = 100 km

export const ALTURA = 1.8;
export const construirMundo = () => {
  const raiz = new THREE.Group();
  const cenas: THREE.Group[] = CENAS.map((_, k) => { const g = new THREE.Group(); g.position.x = k * 400; raiz.add(g); return g; });
  const hemi = new THREE.HemisphereLight("#e6f0ff", "#5a6a50", 1.2);
  const sol = new THREE.DirectionalLight("#fff4e0", 2.6); sol.castShadow = true;
  raiz.add(hemi, sol, sol.target);
  const chao = (k: number, cor: string, w = 160, d = 160, y = -0.1) => { const m = caixa(cenas[k], mat(cor, { roughness: 0.95 }), w, 0.2, d, 0, y, 0); m.castShadow = false; return m; };
  const boneco = (k: number, look: object, x: number, z: number, ry = 0) => { const b = criarBoneco(look as never); b.raiz.position.set(x, 0, z); b.raiz.rotation.y = ry; cenas[k].add(b.raiz); return b; };
  const arvore = (g: THREE.Object3D, x: number, z: number, s = 1) => {
    caixa(g, mat("#6b4a2b"), 0.3 * s, 1.6 * s, 0.3 * s, x, 0.8 * s, z);
    const c = new THREE.Mesh(new THREE.SphereGeometry(1.1 * s, 14, 10), mat("#3f9a4a")); c.position.set(x, 2.2 * s, z); g.add(c);
  };

  // --- Loja + caminhão (cenas 0 e 16) ---
  const loja = (k: number) => {
    chao(k, "#a5ad9f"); caixa(cenas[k], mat("#44474f", { roughness: 0.9 }), 160, 0.06, 7, 0, 0.0, 6.5).castShadow = false; caixa(cenas[k], mat("#d3d3cc"), 160, 0.14, 4.5, 0, 0.02, -1.2).castShadow = false;
    caixa(cenas[k], mat("#f2e4c6"), 15, 5.4, 6, 0, 2.7, -7.5); caixa(cenas[k], mat("#d9302b"), 15.4, 0.5, 1.4, 0, 4.4, -4.1);
    caixa(cenas[k], mat("#8fd0f0", { metalness: 0.4, roughness: 0.1, transparent: true, opacity: 0.8 }), 9, 2.2, 0.1, -1.5, 1.5, -4.45);
    const sig = placa(5, 1.2, [["ELETRO", 0.72, "#ffffff"]], "#2a62c9", "#1c3f86"); sig.raiz.position.set(-1.5, 4.95, -4.4); cenas[k].add(sig.raiz);
    caminhao(cenas[k], 5.4, 5.2, 0);
    arvore(cenas[k], -9, -2.4, 1.2); arvore(cenas[k], 10, -2.4, 1.1);
    const n = 14, f = criarGeladeiras(Array.from({ length: n }, (_, i) => [0, -50, 0, 0, i % 4] as Pos)); cenas[k].add(f.raiz);
    return f;
  };
  const fl0 = loja(0), fl16 = loja(16);
  const fluxo = (f: ReturnType<typeof criarGeladeiras>, t: number, ritmo: number) => {
    const n = 14, T = 2.4;
    for (let i = 0; i < n; i++) {
      const ph = ((t * ritmo + i * (T / n) / 1) % T) / T; // 0..1 ao longo do caminho
      const x = ph < 0.3 ? -7 : -7 + (ph - 0.3) / 0.7 * 9.4, z = ph < 0.3 ? -4 + ph / 0.3 * 7.2 : 3.2;
      f.set(i, [x, ph > 0.96 ? -50 : 0.0, z, ph < 0.3 ? 0 : Math.PI / 2, i % 4]);
    }
  };

  // --- Cena 1 e 3: casa ---
  chao(1, "#9fd68a"); casa(cenas[1], 0, -9); caminhao(cenas[1], 11, 2, -0.35); arvore(cenas[1], -9, -4, 1.3);
  const nando1 = boneco(1, NANDO, -0.9, 1.5, 0.3);
  const f1 = criarGeladeiras([[0.7, 0, 1.4, 0.3, 0]]); cenas[1].add(f1.raiz);
  chao(3, "#9fd68a"); casa(cenas[3], -2.5, -7); arvore(cenas[3], 8, -6, 1.3);
  const nando3 = boneco(3, NANDO, -3.5, 1.5, 0.4);
  const f3 = criarGeladeiras([[1.2, 0, 1.2, 0.3, 0], [1.2, 40, 1.2, 0.3, 1]]); cenas[3].add(f3.raiz);
  // --- Cena 2: régua ---
  chao(2, "#c9d9c0"); caixa(cenas[2], mat("#e9efe6"), 40, 5, 0.3, 0, 2.5, -4);
  const nando2 = boneco(2, NANDO, -1.3, 1.0, 0.5);
  const f2 = criarGeladeiras([[0.5, 0, 1.0, 0.0, 0]]); cenas[2].add(f2.raiz);
  const regua = new THREE.Group(); regua.position.set(1.6, 0, 1.0); cenas[2].add(regua);
  caixa(regua, mat("#ffd23f"), 0.05, 1.8, 0.05, 0, 0.9, 0);
  for (let i = 0; i <= 9; i++) caixa(regua, mat("#20242a"), i % 5 === 0 ? 0.3 : 0.16, 0.03, 0.04, i % 5 === 0 ? 0.12 : 0.05, i * 0.2, 0);
  // --- Cena 4 e 15: armazém ---
  const armazem = (k: number) => {
    chao(k, "#8f9399"); caixa(cenas[k], mat("#c9ced6"), 60, 14, 0.4, 0, 7, -14); caixa(cenas[k], mat("#b9bec6"), 0.4, 14, 40, -26, 7, 0); caixa(cenas[k], mat("#b9bec6"), 0.4, 14, 40, 26, 7, 0);
    for (let i = -3; i <= 3; i++) caixa(cenas[k], mat("#f2b632"), 0.3, 12, 0.3, i * 7.5, 6, -13.6);
    caixa(cenas[k], mat("#f2b632"), 60, 0.4, 0.4, 0, 8.2, -13.6);
    const pos: Pos[] = [];
    for (let a = 0; a < 3; a++) for (let c = 0; c < 22; c++) for (let d = 0; d < 6; d++) pos.push([-18 + c * 1.0 + ((a * 5 + d) % 2) * 0.01, a * 1.8, -11 + d * 1.2, 0, (c + d + a) % 4]);
    const f = criarGeladeiras(pos); cenas[k].add(f.raiz);
    return { f, total: pos.length };
  };
  const arm4 = armazem(4), arm15 = armazem(15);
  // --- Cenas 5 e 14: campo com a pilha ---
  const altura = (x: number, z: number) => { const d = Math.hypot(x, z); return Math.max(0, d - 40) * 0.05 * Math.sin(x * 0.03) + 0.3 * Math.max(0, d - 35) * 0.02; };
  const campo = (k: number) => {
    cenas[k].add(criarTerreno({ largura: 300, profundidade: 300, altura, cor: (x, z, y, c) => { c.set(y > 2 ? "#5d9a48" : "#7fbf5a"); c.offsetHSL(0, 0, Math.sin(x * 0.7) * Math.cos(z * 0.6) * 0.02); } }));
    cenas[k].add(criarFloresta({ n: 160, area: { x0: -120, x1: 120, z0: -120, z1: 10 }, altura, evitar: (x, z) => Math.hypot(x, z) < 40, semente: 5 + k }));
  };
  campo(5); campo(14);
  const N5 = 60, N14 = 34;
  const pilha5 = criarGeladeiras(Array.from({ length: N5 }, (_, i) => [0, i * ALTURA, 0, 0, i % 4] as Pos)); cenas[5].add(pilha5.raiz);
  const nando5 = boneco(5, NANDO, 4.5, 5, -0.5);
  const piv14 = new THREE.Group(); cenas[14].add(piv14);
  piv14.add(criarGeladeiras(Array.from({ length: N14 }, (_, i) => [0, i * ALTURA, 0, 0, i % 4] as Pos)).raiz);
  const nando14 = boneco(14, NANDO, 9, 4, -0.8);
  // --- Cena 6: mil geladeiras = dois Burj (1 unidade = 100 m) ---
  chao(6, "#b8c4b0", 600, 600);
  const burjA = burj(8.28, "#8fb0cf"), burjB = burj(8.28, "#cfdcea"); burjA.position.set(-2.4, 0, 0); burjB.position.set(-2.4, 8.28, 0); cenas[6].add(burjA, burjB);
  const col6 = criarColuna(); col6.raiz.position.set(0.9, 0, 0); cenas[6].add(col6.raiz);
  for (let i = 0; i < 30; i++) { const s = sorteio(i + 3); const a = s() * 6.28, d = 14 + s() * 40; caixa(cenas[6], mat("#9ba6b3"), 0.5 + s(), 0.6 + s() * 1.6, 0.5 + s(), Math.cos(a) * d, 0.5, Math.sin(a) * d - 8); }
  // --- Cena 7: Everest x cinco mil geladeiras (1 unidade = 100 m) ---
  chao(7, "#8d8f8a", 2400, 2400);
  const everest = (() => {
    const geo = new THREE.ConeGeometry(52, 88.49, 7, 6, true); const p = geo.attributes.position, cor = new Float32Array(p.count * 3), c = new THREE.Color(), r = sorteio(9);
    for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setX(i, p.getX(i) * (1 + (r() - 0.5) * 0.12)); p.setZ(i, p.getZ(i) * (1 + (r() - 0.5) * 0.12)); p.setY(i, y + (r() - 0.5) * 2); c.set(y + 44 > 62 ? "#f4f7fb" : y + 44 > 40 ? "#8b8a88" : "#6b5f52"); cor.set([c.r, c.g, c.b], i * 3); }
    geo.setAttribute("color", new THREE.BufferAttribute(cor, 3)); geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, flatShading: true })); m.position.set(0, 44.2, 0); m.castShadow = true; return m;
  })();
  cenas[7].add(everest);
  [[-95, 38, -40], [100, 30, -30], [60, 26, -90], [-60, 34, -80]].forEach(([x, h, z], i) => { const m = new THREE.Mesh(new THREE.ConeGeometry(40, h, 6), mat(i % 2 ? "#7b746c" : "#8b8a88", { flatShading: true })); m.position.set(x, h / 2, z); cenas[7].add(m); });
  const col7 = criarColuna(); col7.raiz.position.set(16, 0, 20); cenas[7].add(col7.raiz);
  for (let i = 0; i < 9; i++) { const s = sorteio(i + 40); const n = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.7 })); n.scale.set(14 + s() * 12, 2.4, 7 + s() * 5); n.position.set(-70 + s() * 140, 30 + s() * 25, 20 + s() * 40); cenas[7].add(n); }
  // --- Cenas 8 a 11: espaço (1 unidade = 100 km) ---
  const R = 63.7, esp = cenas[8];
  const terra = new THREE.Mesh(new THREE.SphereGeometry(R, 96, 64), new THREE.MeshStandardMaterial({ map: texTerra(), roughness: 0.85 })); terra.position.y = 0; terra.receiveShadow = true; esp.add(terra);
  const atmo = new THREE.Mesh(new THREE.SphereGeometry(R * 1.018, 64, 48), new THREE.MeshBasicMaterial({ color: "#6fb5ff", transparent: true, opacity: 0.22, side: THREE.BackSide, blending: THREE.AdditiveBlending, depthWrite: false })); esp.add(atmo);
  { const n = 900, a = new Float32Array(n * 3), r = sorteio(11); for (let i = 0; i < n; i++) { const th = r() * 6.283, ph = Math.acos(2 * r() - 1), rr = 900; a.set([rr * Math.sin(ph) * Math.cos(th), rr * Math.cos(ph), rr * Math.sin(ph) * Math.sin(th)], i * 3); } const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(a, 3)); esp.add(new THREE.Points(geo, new THREE.PointsMaterial({ color: "#ffffff", size: 2.2, sizeAttenuation: false }))); }
  const anel = (alt: number, cor: string, e = 0.025) => { const m = new THREE.Mesh(new THREE.TorusGeometry(R + alt, e, 8, 240), new THREE.MeshBasicMaterial({ color: cor })); m.rotation.x = Math.PI / 2; esp.add(m); return m; };
  anel(1, "#7fe3ff"); anel(4, "#ffb347");
  const col8 = criarColuna(); col8.raiz.position.set(0, R, 0); esp.add(col8.raiz);
  const fantasma = criarColuna("#ffb347", 0.28); fantasma.raiz.position.set(0, R, 0); esp.add(fantasma.raiz);
  const iss = new THREE.Group(); esp.add(iss);
  { const dourado = mat("#d9b14a", { metalness: 0.8, roughness: 0.3 }), painel = mat("#1d3b7a", { metalness: 0.6, roughness: 0.25 }), branco = mat("#e9ecef", { metalness: 0.4 });
    caixa(iss, branco, 0.8, 0.06, 0.06, 0, 0, 0); caixa(iss, branco, 0.1, 0.1, 0.5, 0, 0, 0); caixa(iss, dourado, 0.16, 0.16, 0.16, 0.2, 0, 0.2);
    [[-0.32, 0.22], [-0.32, -0.22], [0.32, 0.22], [0.32, -0.22]].forEach(([px, pz]) => caixa(iss, painel, 0.34, 0.015, 0.2, px, 0, pz * 0.9)); iss.scale.setScalar(1.6); }
  // --- Cena 12: mil Everests (1 unidade = 1 km de cada) ---
  { const k = 12; chao(k, "#46505e", 3000, 3000, -0.1); }
  const NE = 1017, torre = new THREE.InstancedMesh(new THREE.ConeGeometry(5, 1, 7), new THREE.MeshStandardMaterial({ roughness: 0.9, flatShading: true }), NE); torre.frustumCulled = false;
  { const m = new THREE.Matrix4(), c = new THREE.Color(); for (let i = 0; i < NE; i++) { m.makeTranslation(0, i + 0.5, 0); torre.setMatrixAt(i, m); torre.setColorAt(i, c.set(i % 2 ? "#eef3f9" : "#8d8b88")); } cenas[12].add(torre); }
  const colPe12 = criarColuna(); colPe12.raiz.position.set(2.2, 0, 0); cenas[12].add(colPe12.raiz);
  // --- Cena 13: Brasil (1 unidade = 100 km) ---
  chao(13, "#a9d0ea", 400, 400, -0.2);
  { const sh = new THREE.Shape(); BRASIL.forEach(([lo, la], i) => { const [x, z] = mapa(lo, la); if (i) sh.lineTo(x, -z); else sh.moveTo(x, -z); });
    const geo = semArredondar(new THREE.ShapeGeometry(sh)); geo.rotateX(-Math.PI / 2);
    const br = new THREE.Mesh(geo, mat("#4fae62", { roughness: 0.9 })); br.receiveShadow = true; cenas[13].add(br);
    const linha = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(BRASIL.map(([lo, la]) => { const [x, z] = mapa(lo, la); return new THREE.Vector3(x, 0.05, z); })), new THREE.LineBasicMaterial({ color: "#ffffff" })); cenas[13].add(linha); }
  const [bx, bz] = mapa(-60.2, 5.27);
  const pivA = new THREE.Group(), pivB = new THREE.Group(); pivA.position.set(bx, 0.3, bz); pivB.position.set(bx, 0.3, bz + 43.9); pivA.rotation.x = pivB.rotation.x = Math.PI / 2; cenas[13].add(pivA, pivB);
  const barA = criarColuna("#eef0f3"), barB = criarColuna("#ffb347"); pivA.add(barA.raiz); pivB.add(barB.raiz);
  // --- Cena 16: o Nando fecha o ciclo ---
  const nando16 = boneco(16, NANDO, -1.0, 3.0, 0.2);
  const nando0 = boneco(0, NANDO, -1.0, 3.0, 0.2);

  aplicarVisual3d(raiz, { alvo: [0, 1.5, 0], sol: [-12, 20, 14], area: 40 });
  // (aplicarVisual3d mexe na luz; a pilha 60 e a loja precisam de sombra ampla)
  const atualizar = (t: number, _cam: THREE.Camera) => {
    const k = cenaEm(t), g = GRUPO(k), u = t - CENAS[k], resp = { t };
    cenas.forEach((gr, i) => { gr.visible = i === g; });
    const ox = X(k); sol.target.position.set(ox, 1, 0); sol.position.set(ox - 12, 20, 14);
    sol.shadow.camera.left = -40; sol.shadow.camera.right = 40; sol.shadow.camera.top = 40; sol.shadow.camera.bottom = -40; sol.shadow.camera.updateProjectionMatrix();
    if (k === 0) { fluxo(fl0, t, 1); nando0.aplicar({ ...resp, emocao: "feliz", bracoD: -2.2 + 0.4 * Math.sin(t * 5), olharX: 0.4 }); }
    if (k === 16) { fluxo(fl16, t, 1); nando16.aplicar({ ...resp, emocao: u > 2 ? "surpreso" : "feliz", bracoD: -2.2 + 0.4 * Math.sin(t * 5), olharX: 0.4 }); }
    if (k === 1) { nando1.aplicar({ ...resp, emocao: "feliz", bracoD: -1.1 + 0.15 * Math.sin(t * 3), olharX: -0.3 }); f1.set(0, [0.7, 0.0 + 0.01 * Math.sin(t * 6), 1.4, 0.3, 0]); }
    if (k === 2) nando2.aplicar({ ...resp, emocao: "neutro", bracoD: -1.0, olharX: 0.4 });
    if (k === 3) {
      const cai = liso(u, 0.1, 0.9), y = 4.2 - (4.2 - ALTURA) * cai * cai + (u > 0.9 ? 0.06 * Math.exp(-(u - 0.9) * 8) * Math.sin((u - 0.9) * 30) : 0);
      f3.set(1, [1.2, u < 0.1 ? 40 : Math.max(ALTURA, y), 1.2, 0.3, 1]);
      nando3.aplicar({ ...resp, emocao: u > 1.0 ? "surpreso" : "feliz", bracoD: u > 1.0 ? -2.8 : -1.0, olharX: 0.2, olharY: 0.6 });
    }
    if (k === 4) arm4.f.mostrar(arm4.total * Math.min(1, 0.25 + u * 0.6));
    if (k === 15) arm15.f.mostrar(arm15.total);
    if (k === 5) {
      const n = 1 + (N5 - 1) * Math.pow(liso(u, 0.0, 2.7), 1.6), inteiro = Math.floor(n), fr = n - inteiro;
      pilha5.mostrar(inteiro + 1);
      if (inteiro < N5) pilha5.set(inteiro, [0, inteiro * ALTURA + (1 - fr) * 2.5, 0, 0, inteiro % 4]);
      nando5.aplicar({ ...resp, emocao: "surpreso", olharY: 0.9, bracoD: -2.6, olharX: -0.3 });
    }
    if (k === 6) { const n = 1000 * liso(u, 0.0, 1.8); col6.definir(0.018 * n * 1.0 * 1.0, n, 0.18); }
    if (k === 7) { const n = 5000 * liso(u, 0.0, 2.0); col7.definir(0.018 * n, n, 0.5); }
    if (k >= 8 && k <= 11) {
      let h = 0;
      if (k === 8) h = 1.0 * liso(u, 0.3, 1.9);
      else if (k === 9) h = 1.0 + 3.4 * liso(u, 0.2, 2.0);
      else if (k === 10) h = 4.4;
      else h = 4.4 + 85.6 * liso(u, 0.1, 1.8);
      col8.definir(h, Math.min(60, h * 55), Math.max(0.08, h * 0.012));
      fantasma.raiz.visible = k === 10; if (k === 10) fantasma.definir(90 * liso(u, 0.3, 1.3), 40, 1.0);
      const a = (t - 29) * 0.03; iss.position.set((R + 4) * Math.sin(a), (R + 4) * Math.cos(a), -1.8); iss.rotation.z = -a; iss.visible = k <= 10;
    }
    if (k === 12) { const nn = Math.floor(NE * liso(u, 0.15, 2.6)); torre.count = nn; colPe12.raiz.visible = false; }
    if (k === 13) {
      const a = liso(u, 0.1, 1.5), b = liso(u, 1.4, 2.8);
      barA.definir(43.9 * a, 40 * a, 1.1); barB.definir(46.1 * b, 40 * b, 1.1); pivB.visible = b > 0.001;
    }
    if (k === 14) {
      const queda = Math.pow(liso(u, 0.5, 3.1), 2.2); piv14.rotation.z = -queda * 1.45 + 0.012 * Math.sin(t * 9) * (1 - liso(u, 0.5, 1.0)) * liso(u, 0.1, 0.5);
      nando14.aplicar({ ...resp, emocao: u < 1 ? "pensando" : "surpreso", andar: u > 1.0 ? 1.1 : 0, fase: t * 9, olharY: 0.6, bracoD: u > 1.0 ? undefined : -1.2 });
      nando14.raiz.position.x = 9 + Math.max(0, u - 1.0) * 3.4; nando14.raiz.rotation.y = u > 1.0 ? Math.PI / 2 : -0.8;
    }
    if (k !== 14) nando14.raiz.position.x = 9;
  };
  return { raiz, atualizar };
};
