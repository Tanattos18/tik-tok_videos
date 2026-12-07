import * as THREE from "three";
import { criarBoneco, criarMultidao, criarQuadro } from "../../../base/kit/boneco3d";
import { criarFloresta, criarTerreno } from "../../../base/terreno";
import { criarCarro } from "../../../base/biblioteca/carro";
import { liso } from "../../../base/mat";
import { aplicarVisual3d } from "../../../base/visual3d";
import { CENAS, N_AVIOES, cenaEm } from "./tempo";

// "A estrada que existe só para um avião" — a logística do Airbus A380 (peças de vários países até Toulouse), formato "história com gente".
// Cada cena é um grupo longe dos outros (x = 400·k); só a da vez fica visível. Tudo deriva de t. Mundo de brinquedo: o boneco tem ~2,4.
export const X = (k: number) => k * 400;
export const EXTERIORES = [0, 1, 2, 3, 4, 5, 6, 7, 10, 11];
export const NOITE = 9;
const mat = (cor: string, o: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color: cor, roughness: 0.7, ...o });
const caixa = (pai: THREE.Object3D, m: THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number) => {
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); pai.add(b); return b;
};
const rnd = (s: number) => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const sm = (x: number, a: number, b: number) => liso(x, a, b);
const brilho = (cor: string, i = 1.2) => new THREE.MeshStandardMaterial({ color: cor, emissive: new THREE.Color(cor), emissiveIntensity: i });
const painel = (w: number, h: number, px = 512) => {
  const q = criarQuadro(w, h, () => {}, "#1c1f26", px);
  const g = q.canvas.getContext("2d")!;
  return { ...q, g, W: q.canvas.width, H: q.canvas.height, atualizar: () => { q.tex.needsUpdate = true; } };
};
const cartaz = (w: number, h: number, fundo: string, cor: string, linhas: string[], moldura = "#2a2f3a") =>
  criarQuadro(w, h, (c, W, H) => {
    c.fillStyle = fundo; c.fillRect(0, 0, W, H); c.fillStyle = cor; c.textAlign = "center";
    const n = linhas.length; c.font = `bold ${(H / n) * 0.62}px Arial`;
    linhas.forEach((l, i) => c.fillText(l, W / 2, (H / n) * (i + 0.74)));
  }, moldura);
const bandeira = (tipo: "uk" | "de" | "es" | "fr") => criarQuadro(2.6, 1.6, (c, W, H) => {
  if (tipo === "de") { c.fillStyle = "#111"; c.fillRect(0, 0, W, H / 3); c.fillStyle = "#d00"; c.fillRect(0, H / 3, W, H / 3); c.fillStyle = "#fc0"; c.fillRect(0, (2 * H) / 3, W, H / 3); }
  if (tipo === "es") { c.fillStyle = "#c60b1e"; c.fillRect(0, 0, W, H); c.fillStyle = "#ffc400"; c.fillRect(0, H / 4, W, H / 2); }
  if (tipo === "fr") { c.fillStyle = "#0055a4"; c.fillRect(0, 0, W / 3, H); c.fillStyle = "#fff"; c.fillRect(W / 3, 0, W / 3, H); c.fillStyle = "#ef4135"; c.fillRect((2 * W) / 3, 0, W / 3, H); }
  if (tipo === "uk") {
    c.fillStyle = "#012169"; c.fillRect(0, 0, W, H); c.strokeStyle = "#fff"; c.lineWidth = H * 0.22; c.beginPath(); c.moveTo(0, 0); c.lineTo(W, H); c.moveTo(W, 0); c.lineTo(0, H); c.stroke();
    c.strokeStyle = "#c8102e"; c.lineWidth = H * 0.08; c.stroke(); c.fillStyle = "#fff"; c.fillRect(W * 0.4, 0, W * 0.2, H); c.fillRect(0, H * 0.36, W, H * 0.28);
    c.fillStyle = "#c8102e"; c.fillRect(W * 0.44, 0, W * 0.12, H); c.fillRect(0, H * 0.42, W, H * 0.16);
  }
}, "#d8d8d8");

// ---------- peças do avião ----------
const BRANCO = "#eef2f7";
const fuselagem = (len = 14, r = 2.3) => {
  const g = new THREE.Group();
  const corpo = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 28).rotateZ(Math.PI / 2), mat(BRANCO, { roughness: 0.4, metalness: 0.15 })); g.add(corpo);
  [-0.38, 0.38].forEach((f) => { const faixa = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.01, r * 1.01, len * 0.07, 28).rotateZ(Math.PI / 2), mat("#3b6bff", { roughness: 0.4 })); faixa.position.x = len * f; g.add(faixa); });
  const jan = mat("#1f3a66", { roughness: 0.2 });
  for (let i = 0; i < 22; i++) [-1, 1].forEach((s) => caixa(g, jan, 0.45, 0.55, 0.12, -len * 0.4 + i * (len * 0.8 / 21), r * 0.28, s * Math.sqrt(r * r - (r * 0.28) ** 2) * 0.995));
  return g;
};
const asa = (comp = 13) => {
  const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(comp, 3.2); s.lineTo(comp, 4.4); s.lineTo(0, 5.2);
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.5, bevelEnabled: false }).rotateX(-Math.PI / 2).translate(-comp / 2, 0, 2.2);
  const g = new THREE.Group(); g.add(new THREE.Mesh(geo, mat("#d9dee6", { roughness: 0.45, metalness: 0.2 })));
  const nac = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.45, 2.2, 14).rotateZ(Math.PI / 2), mat("#9aa3b0")); nac.position.set(-comp * 0.12, 0.3, -1.4); g.add(nac);
  return g;
};
const deriva = () => { // cauda vertical
  const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(6, 0); s.lineTo(3.6, 9); s.lineTo(1.6, 9);
  const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.6, bevelEnabled: false }).translate(-3, 0, -0.3), mat(BRANCO, { roughness: 0.4 })));
  const f = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 1.4, 9, 20).rotateZ(Math.PI / 2), mat(BRANCO, { roughness: 0.4 })); f.position.set(0, -0.4, 0); g.add(f);
  const faixa = caixa(g, mat("#3b6bff"), 1.6, 3.2, 0.64, 0.2, 5.2, 0); faixa.rotation.z = 0.08;
  return g;
};

// ---------- caminhão de carga gigante (frente para +x) ----------
const criarCaminhao = (carga: "fus" | "asa" | "vazio", farol = false) => {
  const g = new THREE.Group(), rodas: THREE.Mesh[] = [];
  caixa(g, mat("#3b4350"), 17, 0.5, 3, -1, 1.1, 0);
  caixa(g, mat("#d6402f", { roughness: 0.4 }), 3.2, 3.2, 3.0, 9.0, 2.5, 0);
  caixa(g, mat("#bfe6ff", { roughness: 0.1, metalness: 0.3 }), 0.1, 1.3, 2.5, 10.62, 3.1, 0);
  caixa(g, mat("#2a2f3a"), 0.3, 0.5, 2.8, 10.7, 1.4, 0);
  const lf = brilho("#fff6c8", farol ? 2.2 : 0.8);
  [-1, 1].forEach((s) => caixa(g, lf, 0.12, 0.5, 0.7, 10.66, 1.9, s * 1.0));
  const rg = new THREE.CylinderGeometry(0.75, 0.75, 0.6, 18).rotateX(Math.PI / 2), rm = mat("#16181d", { roughness: 0.9 });
  [9.2, -4.4, -6.2, -8.0, 6.6].forEach((x) => [-1.6, 1.6].forEach((z) => { const r = new THREE.Mesh(rg, rm); r.position.set(x, 0.75, z); g.add(r); rodas.push(r); }));
  if (carga === "fus") {
    const f = fuselagem(14, 2.3); f.position.set(-1.5, 3.85, 0); g.add(f);
    [-6, 2.5].forEach((x) => caixa(g, mat("#8a6a3a"), 1.2, 0.8, 2.6, x, 1.75, 0));
  }
  if (carga === "asa") { const a = asa(13); a.position.set(-1.5, 2.0, 0); g.add(a); caixa(g, mat("#8a6a3a"), 1.2, 0.6, 3.0, -6, 1.65, 0); caixa(g, mat("#8a6a3a"), 1.2, 0.6, 3.0, 3, 1.65, 0); }
  const gira = (d: number) => rodas.forEach((r) => { r.rotation.z = -d / 0.75; });
  return { g, gira };
};
const avioesMini = (n: number) => { // aviões instanciados (fuselagem + asa + cauda)
  const g = new THREE.Group();
  const corpo = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.28, 0.28, 2.8, 8).rotateZ(Math.PI / 2), mat("#f4f6fa", { roughness: 0.4 }), n);
  const asaI = new THREE.InstancedMesh(new THREE.BoxGeometry(0.9, 0.08, 3.4), mat("#d9dee6"), n);
  const cauda = new THREE.InstancedMesh(new THREE.BoxGeometry(0.5, 0.7, 0.08), mat("#3b6bff"), n);
  [corpo, asaI, cauda].forEach((m) => { m.frustumCulled = false; g.add(m); });
  const d = new THREE.Object3D(), z = new THREE.Matrix4().makeScale(0, 0, 0);
  const colocar = (i: number, x: number, zz: number, vis: boolean, esc = 1) => {
    const M = (px: number, py: number, pz: number) => { d.position.set(x + px, py, zz + pz); d.scale.setScalar(esc); d.updateMatrix(); return d.matrix; };
    corpo.setMatrixAt(i, vis ? M(0, 0.55, 0) : z); asaI.setMatrixAt(i, vis ? M(0.1, 0.5, 0) : z); cauda.setMatrixAt(i, vis ? M(-1.3, 1.0, 0) : z);
  };
  const fim = () => [corpo, asaI, cauda].forEach((m) => { m.instanceMatrix.needsUpdate = true; });
  return { raiz: g, colocar, fim };
};

// ---------- água com listras que andam ----------
const texAgua = (() => {
  let t: THREE.CanvasTexture | null = null;
  return () => {
    if (t) return t;
    const c = document.createElement("canvas"); c.width = 256; c.height = 256; const g = c.getContext("2d")!;
    g.fillStyle = "#2a78a8"; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(255,255,255,${0.05 + 0.08 * rnd(i)})`; const y = rnd(i * 3) * 256, x = rnd(i * 5) * 256; g.fillRect(x, y, 30 + rnd(i * 7) * 50, 3); g.fillRect((x + 128) % 256, (y + 90) % 256, 20 + rnd(i * 9) * 30, 2); }
    t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t;
  };
})();
const criarAguaSimples = (w: number, d: number, cor = "#2a78a8") => {
  const tex = texAgua().clone(); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(w / 30, d / 30); tex.needsUpdate = true;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: tex, color: cor, roughness: 0.25, metalness: 0.1 }));
  return { m, andar: (t: number, v = 0.02) => { tex.offset.set(t * v, t * v * 0.6); } };
};

const harryLook = { pele: "#c98a5e", roupa: "#f28a1a", roupa2: "#2a2f3a", calca: "#2a3a5a", sapato: "#2a2218", cabelo: "#2a1a10", chapeu: "capacete" as const, corChapeu: "#ffd23f", escala: 1 };
const operario = { pele: "#e8b89a", roupa: "#2f8f5a", roupa2: "#1a5a38", calca: "#3d4049", cabelo: "#5a3a22", chapeu: "capacete" as const, corChapeu: "#ffffff" };
const verdeGrama = (_x: number, _z: number, _y: number, c: THREE.Color) => { c.set("#5d9a3f").offsetHSL(0, 0, (rnd(Math.floor(_x * 0.6) * 31 + Math.floor(_z * 0.6)) - 0.5) * 0.06); };

export const construirMundo = () => {
  const raiz = new THREE.Group();
  const cenas: THREE.Group[] = CENAS.map((_, k) => { const g = new THREE.Group(); g.position.x = X(k); raiz.add(g); return g; });
  const hemi = new THREE.HemisphereLight("#dfe8ff", "#3a3040", 1.1);
  const sol = new THREE.DirectionalLight("#fff2dc", 2.4);
  sol.castShadow = true;
  raiz.add(hemi, sol, sol.target);
  const grama = (g: THREE.Group, larg = 170, prof = 120, z = -20) => g.add(criarTerreno({ largura: larg, profundidade: prof, z, divisoes: 50, altura: () => 0, cor: verdeGrama }));
  const estrada = (g: THREE.Group, z = 0, larg = 8, comp = 150, x = 0, cor = "#3a3d44") => {
    caixa(g, mat(cor, { roughness: 0.9 }), comp, 0.15, larg, x, 0.07, z);
    for (let i = 0; i < comp / 8; i++) caixa(g, mat("#e8e0c0"), 2.4, 0.04, 0.3, x - comp / 2 + 4 + i * 8, 0.16, z);
  };

  // ================= 0 e 11: abertura (rosto do engenheiro + estrada) =================
  const abertura = (k: number) => {
    const g = cenas[k];
    grama(g); estrada(g);
    g.add(criarFloresta({ n: 130, area: { x0: -60, x1: 60, z0: -50, z1: -7 }, altura: () => 0, escala: [0.3, 0.6], semente: 4 + k }));
    const tr = criarCaminhao("fus", false); tr.g.scale.setScalar(0.6); g.add(tr.g);
    const eng = criarBoneco(harryLook); g.add(eng.raiz);
    return { tr, eng };
  };
  const a0 = abertura(0), a11 = abertura(11);
  const posAbertura = (a: ReturnType<typeof abertura>, t: number, u: number) => {
    a.tr.g.position.set(-24 + u * 3.2, 0, -0.4); a.tr.gira(u * 3.2);
    a.eng.raiz.position.set(3, 0, 10); a.eng.raiz.rotation.y = 0;
    a.eng.aplicar({ t, emocao: "surpreso", bracoE: -0.3, bracoD: -0.3, olharX: 0, boca: 0.3 });
  };

  // ================= 1: fábricas de três países =================
  const g1 = cenas[1];
  caixa(g1, mat("#a8b0ba", { roughness: 0.95 }), 130, 0.2, 60, 0, -0.1, 0);
  const fabricas: { x: number; cor: string; bandeira: ReturnType<typeof bandeira>; op: ReturnType<typeof criarBoneco> }[] = [];
  ([[-34, "#7a8aa8", "uk"], [0, "#8a8f98", "de"], [34, "#b0745a", "es"]] as [number, string, "uk" | "de" | "es"][]).forEach(([x, cor, tipo]) => {
    caixa(g1, mat(cor), 18, 7.5, 9, x, 3.75, -9);
    for (let i = 0; i < 4; i++) caixa(g1, mat("#d8e4f0", { emissive: new THREE.Color("#8fb8e8"), emissiveIntensity: 0.25 }), 2.2, 1.6, 0.1, x - 6.6 + i * 4.4, 5.2, -4.45);
    caixa(g1, mat("#3a3f48"), 7, 4.6, 0.12, x, 2.3, -4.45);
    caixa(g1, mat("#c9ccd2"), 0.2, 9, 0.2, x + 10.5, 4.5, 3);
    const b = bandeira(tipo); b.raiz.position.set(x + 11.8, 8.0, 3); b.raiz.scale.setScalar(0.7); g1.add(b.raiz);
    const op = criarBoneco(operario); op.raiz.position.set(x - 4.6, 0, 7); op.raiz.rotation.y = 0.2; g1.add(op.raiz);
    fabricas.push({ x, cor, bandeira: b, op });
  });
  const asa1 = asa(13); asa1.scale.setScalar(0.9); asa1.position.set(-34, 1.1, 2.5); g1.add(asa1);
  caixa(g1, mat("#8a6a3a"), 1.0, 0.9, 3, -36.8, 0.55, 2.5); caixa(g1, mat("#8a6a3a"), 1.0, 0.9, 3, -31.2, 0.55, 2.5);
  const fus1 = fuselagem(14, 2.3); fus1.scale.setScalar(0.62); fus1.position.set(0, 2.0, 3); g1.add(fus1);
  caixa(g1, mat("#8a6a3a"), 1.2, 1.1, 3, -2.6, 0.55, 3); caixa(g1, mat("#8a6a3a"), 1.2, 1.1, 3, 2.6, 0.55, 3);
  const cauda1 = deriva(); cauda1.scale.setScalar(0.7); cauda1.position.set(34, 0.9, 3); g1.add(cauda1);
  caixa(g1, mat("#8a6a3a"), 6, 0.7, 2.4, 34, 0.35, 3);

  // ================= 2: porto (não cabe no avião de carga) e navio =================
  const g2 = cenas[2];
  const mar2 = criarAguaSimples(320, 120); mar2.m.position.set(0, -0.3, -46); g2.add(mar2.m);
  caixa(g2, mat("#a9afb7", { roughness: 0.95 }), 120, 0.6, 40, 0, -0.3, 14);
  const criarNavio = () => {
    const g = new THREE.Group();
    const perfil = new THREE.Shape(); perfil.moveTo(-26, 0); perfil.lineTo(24, 0); perfil.lineTo(31, 4.6); perfil.lineTo(31, 5.6); perfil.lineTo(-26, 5.6);
    const casco = new THREE.Mesh(new THREE.ExtrudeGeometry(perfil, { depth: 11, bevelEnabled: false }).translate(0, 0, -5.5), mat("#233a5e", { roughness: 0.5 })); g.add(casco);
    caixa(g, mat("#c8372d"), 57, 0.7, 11.05, 2.5, 0.5, 0);
    caixa(g, mat("#e8ecf2"), 38, 7, 10.6, -4, 9.1, 0);
    for (let i = 0; i < 14; i++) [-1, 1].forEach((s) => caixa(g, mat("#6b86a8"), 1.3, 0.9, 0.1, -20 + i * 2.7, 9.6, s * 5.35));
    caixa(g, mat("#f4f6fa"), 8, 5, 9, -21, 14.5, 0); caixa(g, mat("#2a3f66", { roughness: 0.2 }), 0.2, 1.6, 8.4, -17, 15.3, 0);
    caixa(g, mat("#d6402f"), 3, 3.4, 3, -24, 19, 0);
    const f = fuselagem(14, 2.3); f.scale.setScalar(0.65); f.position.set(8, 14.0, 0); g.add(f);
    return g;
  };
  const navio2 = criarNavio(); navio2.scale.setScalar(0.5); navio2.position.set(8, 0, -9); g2.add(navio2);
  const tr2 = criarCaminhao("fus"); tr2.g.scale.setScalar(0.6); g2.add(tr2.g);
  // avião de carga pequeno ao lado de uma seção enorme (a seção não cabe nele)
  const carga = new THREE.Group();
  const corpoC = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 9, 14).rotateZ(Math.PI / 2), mat("#f28a1a")); corpoC.position.y = 1.9; carga.add(corpoC);
  caixa(carga, mat("#d6d9de"), 2.6, 0.18, 11, 0, 1.6, 0); caixa(carga, mat("#d6402f"), 1.4, 2.4, 0.2, -4.2, 3.2, 0);
  [-1, 1].forEach((s) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 1.5, 10).rotateZ(Math.PI / 2), mat("#9aa3b0")); m.position.set(0.3, 1.35, s * 3.4); carga.add(m); });
  [0.3, 4.0].forEach((x) => [-1, 1].forEach((s) => { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.3, 10).rotateX(Math.PI / 2), mat("#1a1a1a")); w.position.set(x === 0.3 ? 0.3 : 3.2, 0.5, s * (x === 0.3 ? 1.2 : 0)); carga.add(w); }));
  carga.scale.setScalar(0.9); carga.position.set(-26, 0, 19); g2.add(carga);
  const fusGrande = fuselagem(14, 2.3); fusGrande.scale.setScalar(0.85); fusGrande.position.set(-26, 2.7, 9); g2.add(fusGrande);
  caixa(g2, mat("#8a6a3a"), 1.4, 0.7, 3.4, -30, 0.35, 9); caixa(g2, mat("#8a6a3a"), 1.4, 0.7, 3.4, -22, 0.35, 9);
  const naoCabe = cartaz(4.8, 3.2, "#ffffff", "#d6402f", ["✕", "NÃO CABE"], "#d6402f"); naoCabe.raiz.position.set(-26, 7.4, 9); g2.add(naoCabe.raiz);

  // ================= 3: mar e Pauillac =================
  const g3 = cenas[3];
  const mar3 = criarAguaSimples(500, 220); mar3.m.position.set(0, -0.3, -30); g3.add(mar3.m);
  const navio3 = criarNavio(); navio3.scale.setScalar(0.42); g3.add(navio3);
  caixa(g3, mat("#a9afb7", { roughness: 0.95 }), 80, 0.8, 30, 62, -0.2, 8);
  caixa(g3, mat("#c9ccd2"), 0.3, 11, 0.3, 40, 5.5, 5); const flagFr = bandeira("fr"); flagFr.raiz.position.set(41.6, 10, 5); flagFr.raiz.scale.setScalar(1.15); g3.add(flagFr.raiz);
  const placaPauillac = cartaz(7, 2.4, "#1c4f9c", "#ffffff", ["PAUILLAC"], "#ffffff"); placaPauillac.raiz.position.set(48, 3.6, 8); g3.add(placaPauillac.raiz);
  [[56, 0], [64, 4], [72, -2], [80, 5]].forEach(([x, z], i) => { caixa(g3, mat(["#e8d9b5", "#d8c7a0", "#efe3c4", "#cdb88a"][i]), 7, 5 + (i % 2), 6, x, 2.7, z + 6); caixa(g3, mat("#a8442e"), 7.4, 0.8, 6.4, x, 5.7 + (i % 2), z + 6); });
  [-1, 1].forEach((s, i) => { caixa(g3, mat("#f2b632"), 0.5, 13, 0.5, 31 + i * 5, 6.5, 6 + s * 2.4); });
  caixa(g3, mat("#f2b632"), 6, 0.5, 6, 33.5, 13, 6);

  // ================= 4: rio, barcaça e a ponte de Bordeaux =================
  const g4 = cenas[4];
  const rio = criarAguaSimples(260, 40, "#4a8a9c"); g4.add(rio.m);
  caixa(g4, mat("#bdb49c", { roughness: 0.95 }), 260, 1.4, 40, 0, -0.9, 38);
  caixa(g4, mat("#bdb49c", { roughness: 0.95 }), 260, 1.4, 40, 0, -0.9, -38);
  for (let i = 0; i < 13; i++) {
    const cor = ["#e8d9b5", "#d9c7a0", "#efe3c4", "#cdb88a", "#e2c9a8"][i % 5], h = 5 + rnd(i) * 7;
    [[-1, 22], [1, 22]].forEach(([s]) => { caixa(g4, mat(cor), 8, h, 7, -60 + i * 10, h / 2, s * (22 + rnd(i * 3) * 6)); caixa(g4, mat("#7e5a48"), 8.4, 1, 7.4, -60 + i * 10, h + 0.5, s * (22 + rnd(i * 3) * 6)); });
  }
  const pedra = mat("#d8cdb4", { roughness: 0.9 });
  caixa(g4, pedra, 5, 1.2, 46, 0, 5.4, 0); // tabuleiro: vão baixo (embaixo a 4,8)
  [-17, -7.5, 7.5, 17].forEach((z) => { caixa(g4, pedra, 5.4, 6.8, 1.8, 0, 2.4, z); });
  for (let i = -2; i <= 2; i++) { caixa(g4, mat("#2a2f3a"), 0.2, 3, 0.2, 2.3, 7.5, i * 8); const b = brilho("#ffe9a8", 1.0); const l = new THREE.Mesh(new THREE.SphereGeometry(0.4, 10, 8), b); l.position.set(2.3, 9.2, i * 8); g4.add(l); }
  const barca = new THREE.Group();
  caixa(barca, mat("#2f3a4a"), 22, 1.3, 6.6, 0, 0.1, 0); caixa(barca, mat("#d6402f"), 22.2, 0.3, 6.8, 0, 0.7, 0);
  const fusB = fuselagem(14, 2.3); fusB.position.set(-1.5, 3.1, 0); barca.add(fusB); [-6, 2.5].forEach((x) => caixa(barca, mat("#8a6a3a"), 1.2, 0.7, 2.6, x, 1.0, 0));
  caixa(barca, mat("#e8ecf2"), 4, 3, 4, 8.5, 2.5, 0); caixa(barca, mat("#2a3f66", { roughness: 0.2 }), 0.12, 1.2, 3.4, 10.5, 3.0, 0);
  barca.scale.setScalar(0.7); g4.add(barca);
  const calado = painel(1.8, 4.6, 256); calado.raiz.position.set(2.9, 2.3, 6.55); calado.raiz.rotation.y = Math.PI / 2; g4.add(calado.raiz);
  const desenhaCalado = (nivel: number) => {
    const { g, W, H } = calado;
    g.fillStyle = "#f7f3e6"; g.fillRect(0, 0, W, H);
    for (let i = 0; i <= 10; i++) { const y = H * (0.05 + i * 0.085); g.fillStyle = i % 2 ? "#444" : "#c62828"; g.fillRect(0, y, W * (i % 2 ? 0.35 : 0.55), H * 0.01); }
    const yAgua = H * (0.1 + 0.85 * (1 - nivel));
    g.fillStyle = "rgba(42,120,168,.9)"; g.fillRect(0, yAgua, W, H - yAgua);
    g.fillStyle = "#12121a"; g.font = `bold ${W * 0.26}px Arial`; g.textAlign = "right"; g.fillText(nivel < 0.5 ? "BAIXA" : "ALTA", W * 0.98, H * 0.06 + 6);
    calado.atualizar();
  };
  const maré = (t: number) => 0.55 - 0.85 * sm(t, 22.0, 23.2); // altura da água (alta no começo, baixa na hora da ponte)

  // ================= 5: Langon (cais, caminhões, 50 m, meio campo) =================
  const g5 = cenas[5];
  caixa(g5, mat("#a9afb7", { roughness: 0.95 }), 150, 0.3, 40, 0, -0.15, 8);
  const rio5 = criarAguaSimples(240, 40); rio5.m.position.set(0, -0.2, -32); g5.add(rio5.m);
  const barca5 = barca.clone(); barca5.position.set(-10, 0, -15); g5.add(barca5);
  const guindaste = new THREE.Group(); const am = mat("#f2b632");
  [[-3.2, -2], [3.2, -2], [-3.2, 2], [3.2, 2]].forEach(([x, z]) => caixa(guindaste, am, 0.5, 14, 0.5, x, 7, z)); caixa(guindaste, am, 8, 0.6, 5.6, 0, 14, 0); caixa(guindaste, am, 0.5, 0.5, 26, 0, 14.5, -11);
  guindaste.position.set(-10, 0, -8); g5.add(guindaste);
  const tr5 = criarCaminhao("fus"); tr5.g.scale.setScalar(0.6); tr5.g.position.set(8, 0, 2); g5.add(tr5.g);
  caixa(g5, mat("#3a3d44", { roughness: 0.9 }), 120, 0.1, 9, 0, 0.0, 2);
  const placaLangon = cartaz(7, 2.4, "#1c4f9c", "#ffffff", ["LANGON"], "#ffffff"); placaLangon.raiz.position.set(-26, 3.6, 9); g5.add(placaLangon.raiz);
  const campo = criarQuadro(9.6, 12.4, (c, W, H) => { // meio campo de futebol, de cima (comprimento = o da carga)
    c.fillStyle = "#3c9a3f"; c.fillRect(0, 0, W, H); c.strokeStyle = "#fff"; c.lineWidth = H * 0.012;
    c.strokeRect(W * 0.01, H * 0.02, W * 0.98, H * 0.96); c.beginPath(); c.arc(W, H / 2, H * 0.14, Math.PI / 2, Math.PI * 1.5); c.stroke();
    c.strokeRect(W * 0.01, H * 0.2, W * 0.28, H * 0.6); c.strokeRect(W * 0.01, H * 0.36, W * 0.1, H * 0.28);
    c.beginPath(); c.arc(W * 0.2, H / 2, H * 0.012, 0, 7); c.fill();
  }, "#2a5a2c");
  campo.raiz.rotation.set(-Math.PI / 2, 0, 0); campo.raiz.position.set(60, 0.1, 0); g5.add(campo.raiz);
  const regua = new THREE.Group();
  const rm = brilho("#ffd23f", 0.8);
  caixa(regua, rm, 11, 0.15, 0.15, 0, 0, 0); [-5.5, 5.5].forEach((x) => caixa(regua, rm, 0.15, 0.9, 0.15, x, 0, 0));
  regua.position.set(8, 5.9, 2); g5.add(regua);
  const cartao50 = cartaz(3.6, 1.6, "#0b0d12", "#ffd23f", ["50 m"], "#ffd23f"); cartao50.raiz.position.set(8, 7.4, 2); g5.add(cartao50.raiz);

  // ================= 6: viaduto e a planta do caminho =================
  const g6 = cenas[6];
  grama(g6); estrada(g6);
  const concreto = mat("#b5b8bd", { roughness: 0.9 });
  caixa(g6, concreto, 5, 1.0, 22, 0, 3.6, 0); [-5.4, 5.4].forEach((z) => caixa(g6, concreto, 5, 4.1, 1.4, 0, 2.05, z));
  caixa(g6, mat("#e8c33a"), 5.2, 0.5, 0.2, 0, 3.0, 4.1);
  const placaAltura = cartaz(2.4, 2.4, "#ffffff", "#d6402f", ["3,1 m", "MÁX"], "#d6402f"); placaAltura.raiz.position.set(-5, 3.2, 5.2); g6.add(placaAltura.raiz);
  const tr6 = criarCaminhao("fus"); tr6.g.scale.setScalar(0.6); tr6.g.position.set(-13, 0, -0.4); g6.add(tr6.g);
  const mot6 = criarBoneco(operario); mot6.raiz.position.set(-4.4, 0, 6.4); mot6.raiz.rotation.y = 0.4; g6.add(mot6.raiz);
  g6.add(criarFloresta({ n: 90, area: { x0: -60, x1: 60, z0: -50, z1: -8 }, altura: () => 0, escala: [0.3, 0.6], semente: 21 }));
  const planta = painel(7, 5.2, 768); planta.raiz.position.set(40, 3.6, 6); g6.add(planta.raiz);
  const eng6 = criarBoneco(harryLook); eng6.raiz.position.set(36, 0, 9); eng6.raiz.rotation.y = 0.35; g6.add(eng6.raiz);
  caixa(g6, mat("#9aa3b0"), 14, 0.2, 10, 40, 0.0, 8);
  const desenhaPlanta = (p: number) => {
    const { g, W, H } = planta;
    g.fillStyle = "#1b4f9c"; g.fillRect(0, 0, W, H);
    g.strokeStyle = "rgba(255,255,255,.18)"; g.lineWidth = 2;
    for (let i = 0; i <= 16; i++) { g.beginPath(); g.moveTo((W / 16) * i, 0); g.lineTo((W / 16) * i, H); g.stroke(); }
    for (let i = 0; i <= 12; i++) { g.beginPath(); g.moveTo(0, (H / 12) * i); g.lineTo(W, (H / 12) * i); g.stroke(); }
    const pts: [number, number][] = [[0.06, 0.8], [0.3, 0.55], [0.5, 0.62], [0.72, 0.32], [0.94, 0.2]];
    const via: [number, number][] = [[0.3, 0.55], [0.62, 0.5], [0.8, 0.28]];
    g.strokeStyle = "#e8eef8"; g.lineWidth = 7; g.setLineDash([22, 14]); g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x * W, y * H) : g.moveTo(x * W, y * H))); g.stroke(); g.setLineDash([]);
    via.forEach(([x, y]) => { g.fillStyle = "#ff3b3b"; g.beginPath(); g.arc(x * W, y * H, H * 0.05, 0, 7); g.fill(); g.strokeStyle = "#fff"; g.lineWidth = 6; g.beginPath(); g.moveTo(x * W - 14, y * H - 14); g.lineTo(x * W + 14, y * H + 14); g.moveTo(x * W + 14, y * H - 14); g.lineTo(x * W - 14, y * H + 14); g.stroke(); });
    const rota: [number, number][] = [[0.06, 0.8], [0.18, 0.9], [0.4, 0.88], [0.55, 0.8], [0.7, 0.7], [0.84, 0.5], [0.9, 0.34], [0.94, 0.2]];
    const L = rota.length - 1, f = Math.min(1, p) * L;
    g.strokeStyle = "#3fdc66"; g.lineWidth = 14; g.lineCap = "round"; g.beginPath(); g.moveTo(rota[0][0] * W, rota[0][1] * H);
    for (let i = 1; i <= L; i++) { const a = rota[i - 1], b = rota[i], q = Math.max(0, Math.min(1, f - (i - 1))); if (q <= 0) break; g.lineTo((a[0] + (b[0] - a[0]) * q) * W, (a[1] + (b[1] - a[1]) * q) * H); }
    g.stroke();
    g.fillStyle = "#fff"; g.font = `bold ${H * 0.07}px Arial`; g.textAlign = "left"; g.fillText("ROTA SEM VIADUTOS", W * 0.04, H * 0.09);
    planta.atualizar();
  };

  // ================= 7: obras (cruzamentos e trechos novos) =================
  const g7 = cenas[7];
  grama(g7); estrada(g7, 0, 8); caixa(g7, mat("#3a3d44", { roughness: 0.9 }), 8, 0.15, 60, 0, 0.07, -10); // cruzamento
  g7.add(criarFloresta({ n: 70, area: { x0: -60, x1: 60, z0: -52, z1: -26 }, altura: () => 0, escala: [0.3, 0.6], semente: 33 }));
  const poste = new THREE.Group(); caixa(poste, mat("#8a9099"), 0.3, 9, 0.3, 0, 0, 0); caixa(poste, mat("#8a9099"), 1.6, 0.3, 0.3, 0.6, 4.4, 0); poste.position.set(8, 4.5, 6); poste.rotation.z = -0.9; g7.add(poste);
  const op7 = criarBoneco(operario); op7.raiz.position.set(5, 0, 9); op7.raiz.rotation.y = -0.4; g7.add(op7.raiz);
  const cones: THREE.Mesh[] = [];
  for (let i = 0; i < 6; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.4, 1.0, 10), mat("#ff6a1a")); c.position.set(-6 + i * 2.5, 0.5, 6.6); g7.add(c); cones.push(c); }
  const esc = new THREE.Group(); // escavadeira
  caixa(esc, mat("#2a2f3a"), 4.4, 0.8, 2.4, 0, 0.4, 0); caixa(esc, mat("#f2b632"), 2.4, 1.8, 2.2, -0.4, 1.7, 0); caixa(esc, mat("#bfe6ff", { roughness: 0.1 }), 0.1, 1, 1.6, 0.85, 2.0, 0);
  const braco = new THREE.Group(); braco.position.set(1.0, 2.0, 0); esc.add(braco);
  caixa(braco, mat("#f2b632"), 3.6, 0.5, 0.5, 1.8, 0, 0);
  const braco2 = new THREE.Group(); braco2.position.set(3.6, 0, 0); braco.add(braco2); caixa(braco2, mat("#f2b632"), 0.5, 2.6, 0.5, 0, -1.3, 0); caixa(braco2, mat("#5a5f6a"), 1.1, 0.7, 1.4, 0.3, -2.7, 0);
  esc.position.set(-3, 0, 13); g7.add(esc);
  const trecho = new THREE.Mesh(new THREE.BoxGeometry(1, 0.18, 6.4), mat("#2e3036", { roughness: 0.9 })); trecho.position.set(0, 0.1, -17); g7.add(trecho);
  const terra = new THREE.Mesh(new THREE.BoxGeometry(70, 0.1, 8), mat("#8a6a4a", { roughness: 1 })); terra.position.set(0, 0.05, -17); g7.add(terra);
  const placa7 = cartaz(5.4, 3.0, "#d6402f", "#ffffff", ["SÓ PARA", "COMBOIOS"], "#ffffff"); placa7.raiz.position.set(14, 4.6, -12.5); g7.add(placa7.raiz); caixa(g7, mat("#8a9099"), 0.3, 3, 0.3, 14, 1.5, -12.5);
  const tr7 = criarCaminhao("fus"); tr7.g.scale.setScalar(0.6); g7.add(tr7.g);

  // ================= 8: 240 km x Brasília–Goiânia =================
  const g8 = cenas[8];
  caixa(g8, mat("#e9eef6", { roughness: 0.95 }), 60, 0.2, 40, 0, -0.1, 0);
  const placar = painel(8.6, 8.2, 1024); placar.raiz.position.set(0, 4.6, 0); g8.add(placar.raiz);
  const desenhaPlacar = (u: number) => {
    const { g, W, H } = placar;
    g.fillStyle = "#101319"; g.fillRect(0, 0, W, H);
    const barra = (y: number, frac: number, cor: string, nome: string, km: string) => {
      g.fillStyle = "#1f2530"; g.fillRect(W * 0.05, y, W * 0.9, H * 0.17);
      g.fillStyle = cor; g.fillRect(W * 0.05, y, W * 0.9 * frac, H * 0.17);
      g.fillStyle = "#fff"; g.font = `bold ${H * 0.065}px Arial`; g.textAlign = "left"; g.fillText(nome, W * 0.05, y - H * 0.025);
      g.textAlign = "right"; g.fillStyle = "#0b0d12"; g.font = `bold ${H * 0.125}px Arial`; g.fillText(km, W * 0.05 + W * 0.9 * frac - 16, y + H * 0.135);
    };
    const f1 = sm(u, 0.2, 1.5), f2 = sm(u, 2.1, 2.9);
    barra(H * 0.25, f1, "#ffd23f", "ESTRADA DO A380", `${Math.round(240 * f1)} km`);
    barra(H * 0.62, f2 * (210 / 240), "#3fdc66", "BRASÍLIA → GOIÂNIA", `${Math.round(210 * f2)} km`);
    placar.atualizar();
  };
  const op8 = criarBoneco(harryLook); op8.raiz.position.set(-5.5, 0, 3); op8.raiz.rotation.y = 0.3; g8.add(op8.raiz);

  // ================= 9: noite, comboio e a vila acordada =================
  const g9 = cenas[9];
  caixa(g9, mat("#2d3a4a", { roughness: 0.95 }), 170, 0.2, 90, 0, -0.1, -10); estrada(g9, 0, 8, 160, 0, "#2a2c32");
  const casas9: THREE.Mesh[] = [];
  for (let i = 0; i < 9; i++) {
    const x = -34 + i * 9, h = 4.5 + rnd(i) * 2.2;
    caixa(g9, mat(["#c8b896", "#b9a888", "#d2c3a2", "#a89a7c"][i % 4]), 7, h, 6, x, h / 2, -10);
    caixa(g9, mat("#6a3a2a"), 7.5, 0.8, 6.5, x, h + 0.4, -10);
    [-1.6, 1.6].forEach((dx) => { const j = caixa(g9, brilho("#ffd78a", 1.4 + rnd(i * 5 + dx) * 0.6), 1.3, 1.5, 0.12, x + dx, h * 0.5 + 0.4, -6.95); casas9.push(j); });
  }
  const lampadas: THREE.PointLight[] = [];
  [-30, -17, 22].forEach((x, i) => { caixa(g9, mat("#3a3f48"), 0.25, 6.5, 0.25, x, 3.2, -5.4); const l = new THREE.Mesh(new THREE.SphereGeometry(0.45, 10, 8), brilho("#ffe9a8", 2)); l.position.set(x, 6.7, -5.4); g9.add(l); const pl = new THREE.PointLight("#ffd9a0", 18, 18, 1.6); pl.position.set(x, 6.4, -5.4); g9.add(pl); lampadas.push(pl); });
  const tr9 = criarCaminhao("fus", true); tr9.g.scale.setScalar(0.6); g9.add(tr9.g);
  const luzTr = new THREE.PointLight("#fff2c8", 22, 20, 1.4); g9.add(luzTr);
  const baliza = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8), brilho("#ff9a1a", 2.4)); g9.add(baliza);
  const viatura = criarCarro({ cor: "#f4f6fa" }); viatura.g.scale.setScalar(0.16); viatura.g.rotation.y = Math.PI / 2 + 0.25; viatura.g.position.set(12, 0, 3.4); g9.add(viatura.g);
  const sirA = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.3, 0.6), brilho("#ff2a2a", 2.5)), sirB = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.3, 0.6), brilho("#2a6aff", 2.5));
  sirA.position.set(11.8, 1.9, 3.1); sirB.position.set(12.4, 1.9, 3.7); g9.add(sirA, sirB);
  const pl9 = new THREE.PointLight("#ff3a3a", 14, 14, 1.6); pl9.position.set(12, 2.4, 3.4); g9.add(pl9);
  const cn9 = new THREE.Mesh(new THREE.ConeGeometry(0.4, 1.0, 10), mat("#ff6a1a")); cn9.position.set(8.5, 0.5, 2.2); g9.add(cn9);
  const povo9 = criarMultidao(16, ["#6d7fa8", "#a8505a", "#7a8a4a", "#c9a46a", "#5a6a8a"], ["#e8b89a", "#c98a5e", "#a86d48", "#f0c8a8"]); g9.add(povo9.raiz);
  const criança = criarBoneco({ pele: "#c98a5e", roupa: "#e8c33a", roupa2: "#b8962a", calca: "#2a3a5a", cabelo: "#2a1a10", escala: 0.8 }); criança.raiz.position.set(7.5, 0, -2.6); criança.raiz.rotation.y = 0.1; g9.add(criança.raiz);

  // ================= 10: calendário e 251 aviões =================
  const g10 = cenas[10];
  caixa(g10, mat("#8e949c", { roughness: 0.95 }), 80, 0.2, 80, 0, -0.1, 0);
  const cal = painel(6.4, 3.6, 768); cal.raiz.position.set(-60, 4, 0); g10.add(cal.raiz); caixa(g10, mat("#b0b6be"), 40, 0.2, 20, -60, -0.1, 0);
  const desenhaCal = (ano: number) => {
    const { g, W, H } = cal;
    g.fillStyle = "#fbf7ee"; g.fillRect(0, 0, W, H); g.fillStyle = "#3b6bff"; g.fillRect(0, 0, W, H * 0.2);
    g.fillStyle = "#fff"; g.font = `bold ${H * 0.13}px Arial`; g.textAlign = "center"; g.fillText("COMBOIOS NA ESTRADA", W / 2, H * 0.15);
    g.fillStyle = "#1a1a1a"; g.font = `bold ${H * 0.5}px Arial`; g.fillText(String(ano), W / 2, H * 0.74);
    g.fillStyle = "#3b6bff"; g.font = `bold ${H * 0.11}px Arial`; g.fillText(ano >= 2020 ? "O ÚLTIMO COMBOIO" : "TODA NOITE, TODA SEMANA", W / 2, H * 0.93);
    cal.atualizar();
  };
  const frota = avioesMini(255); g10.add(frota.raiz);

  aplicarVisual3d(raiz, { alvo: [0, 1.5, 0], sol: [-12, 20, 14], area: 22 });

  // ================= animação =================
  const atualizar = (t: number) => {
    const k = cenaEm(t), u = t - CENAS[k];
    cenas.forEach((g, i) => { g.visible = i === k; });
    const ox = X(k), noite = k === NOITE;
    sol.target.position.set(ox, 1, -10); sol.position.set(ox - 14, 26, 16);
    hemi.intensity = noite ? 0.3 : 1.1;
    sol.intensity = noite ? 0.25 : 2.4;
    lampadas.forEach((l) => { l.visible = noite; }); luzTr.visible = noite; pl9.visible = noite;

    if (k === 0) posAbertura(a0, t, u);
    if (k === 11) posAbertura(a11, t, u * 0.4);
    if (k === 1) {
      fabricas.forEach((f, i) => { f.op.aplicar({ t: t + i, emocao: "feliz", bracoD: -2.6 + Math.sin(t * 6 + i) * 0.4, abreD: 0.4, olharX: 0.2 }); });
      asa1.rotation.y = 0.6 * Math.sin(u * 0.4) + 0.3; fus1.rotation.x = u * 0.1; cauda1.rotation.y = -0.5 + u * 0.1;
    }
    if (k === 2) {
      mar2.andar(t); navio2.position.y = Math.sin(t * 1.3) * 0.12; navio2.rotation.z = Math.sin(t * 1.1) * 0.012;
      const x = -34 + sm(u, 0.5, 3.9) * 36; tr2.g.position.set(x, 0, -1.5); tr2.gira(x);
      fusGrande.rotation.x = 0; naoCabe.raiz.rotation.y = 0.15 * Math.sin(t * 2);
    }
    if (k === 3) {
      mar3.andar(t); const x = -40 + u * 13; navio3.position.set(x, Math.sin(t * 1.4) * 0.1, -14); navio3.rotation.z = Math.sin(t * 1.2) * 0.015;
      flagFr.raiz.rotation.y = Math.sin(t * 3) * 0.12;
    }
    if (k === 4) {
      rio.andar(t, 0.05); const w = maré(t); rio.m.position.y = w; desenhaCalado((w + 0.5) / 1.1);
      const x = -36 + u * 5.0; barca.position.set(x, w + 0.2 + Math.sin(t * 2) * 0.03, 0);
    }
    if (k === 5) {
      rio5.andar(t, 0.04); barca5.position.y = Math.sin(t * 1.6) * 0.04;
      const x = t < 28.3 ? 8 : 60.9; tr5.g.position.set(x, 0.2, t < 28.3 ? 2 : 0); tr5.g.rotation.y = 0;
      regua.visible = cartao50.raiz.visible = t < 28.3;
      regua.scale.x = (8.4 / 11) * (0.2 + 0.8 * sm(u, 2.7, 3.4));
    }
    if (k === 6) {
      tr6.g.position.x = -13 + sm(u, 0, 0.6) * 3.0; tr6.gira(sm(u, 0, 0.6) * 3);
      mot6.aplicar({ t, emocao: u > 0.6 ? "surpreso" : "neutro", bracoD: -0.5, olharX: 0.2 });
      eng6.aplicar({ t, emocao: "pensando", bracoD: -2.0 + Math.sin(t * 3) * 0.2, abreD: 0.4, olharX: -0.3 });
      desenhaPlanta(sm(u, 2.0, 4.3));
    }
    if (k === 7) {
      op7.aplicar({ t, emocao: "neutro", bracoD: -1.2 + Math.sin(t * 5) * 0.3, bracoE: -0.4, olharX: -0.1 });
      braco.rotation.z = -0.35 + 0.25 * Math.sin(t * 2.2); braco2.rotation.z = -0.8 + 0.5 * Math.sin(t * 2.2 + 1);
      poste.rotation.z = -0.9 - sm(u, 0, 1.0) * 0.1;
      const p = sm(u, 1.3, 3.1); trecho.scale.x = 0.001 + 70 * p; trecho.position.x = -35 + 35 * p;
      const xt = -26 + sm(u, 2.7, 4.4) * 30; tr7.g.position.set(xt, 0, -17); tr7.gira(xt); tr7.g.visible = u > 2.5;
    }
    if (k === 8) { desenhaPlacar(u); op8.aplicar({ t, emocao: u > 2 ? "surpreso" : "neutro", bracoD: -2.2 + Math.sin(t * 3) * 0.2, abreD: 0.3, olharX: 0.3 }); }
    if (k === 9) {
      const x = -18 + u * 7; tr9.g.position.set(x, 0, -0.4); tr9.gira(x); luzTr.position.set(x + 8, 2.5, 0);
      baliza.position.set(x + 5.4, 3.6, 0); baliza.visible = Math.sin(t * 9) > 0;
      const pis = Math.sin(t * 14) > 0; sirA.visible = pis; sirB.visible = !pis; pl9.color.set(pis ? "#ff3030" : "#3060ff");
      povo9.atualizar((i) => [-2 + (i % 8) * 2.2 + (i > 7 ? 1 : 0), -4.4 - Math.floor(i / 8) * 1.7 - rnd(i) * 0.4, 0.05 * Math.sin(i), Math.abs(Math.sin(t * 6 + i * 1.7)) * 0.12, 0]);
      criança.aplicar({ t, emocao: "surpreso", bracoD: -2.8 + Math.sin(t * 8) * 0.5, bracoE: -2.8 - Math.sin(t * 8) * 0.5, olharX: 0.2, pulo: Math.abs(Math.sin(t * 6)) * 0.3 });
      casas9.forEach((j, i) => { j.visible = rnd(i) < 0.3 + 0.7 * sm(t, 45.4, 47.0); });
    }
    if (k === 10) {
      desenhaCal(Math.round(2004 + 16 * sm(u, 0.15, 1.8)));
      const n = N_AVIOES(t);
      for (let i = 0; i < 255; i++) { const c = i % 17, r = Math.floor(i / 17); frota.colocar(i, -17.6 + c * 2.2, -15.4 + r * 2.2, i < n && t > 49.9, 0.6); }
      frota.fim();
    }
  };
  return { raiz, atualizar };
};
