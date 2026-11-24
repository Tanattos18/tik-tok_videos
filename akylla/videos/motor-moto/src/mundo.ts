import * as THREE from "three";
import { criarBoneco, criarMultidao, criarQuadro } from "../../../base/kit/boneco3d";
import { janela, liso } from "../../../base/mat";
import { aplicarVisual3d } from "../../../base/visual3d";
import { CENAS, L, cenaEm, fala } from "./tempo";

// Motor de moto no formato "história com gente" (24/11/2026): Honda, Fujisawa e a promessa de 30 mil Super Cub por mês.
// Cada cena é um grupo longe dos outros (x = 400·k); só a da vez fica visível. Tudo deriva de t.
export const X = (k: number) => k * 400;
const mat = (cor: string, o: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color: cor, roughness: 0.6, ...o });
const caixa = (pai: THREE.Object3D, m: THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number) => {
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); pai.add(b); return b;
};
const cil = (pai: THREE.Object3D, m: THREE.Material, r: number, h: number, x: number, y: number, z: number, eixo: "x" | "y" | "z" = "y", seg = 28) => {
  const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg), m); c.position.set(x, y, z);
  if (eixo === "z") c.rotation.x = Math.PI / 2; else if (eixo === "x") c.rotation.z = Math.PI / 2;
  pai.add(c); return c;
};
const rnd = (s: number) => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
type Q = ReturnType<typeof criarQuadro>;
const pintar = (q: Q, fn: (g: CanvasRenderingContext2D, W: number, H: number) => void) => { fn(q.canvas.getContext("2d")!, q.canvas.width, q.canvas.height); q.tex.needsUpdate = true; };
const texto = (g: CanvasRenderingContext2D, s: string, x: number, y: number, tam: number, cor: string) => { g.fillStyle = cor; g.font = `bold ${tam}px Arial`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(s, x, y); };

// Moto Super Cub (desenho próprio, frente em +x, ~2,1 de comprimento)
const criarMoto = (cor: string) => {
  const g = new THREE.Group();
  const pneu = mat("#1b1b1f", { roughness: 0.9 }), aro = mat("#d5d9e0", { metalness: 0.8, roughness: 0.3 }), corpo = mat(cor, { roughness: 0.35, metalness: 0.15 }), escuro = mat("#2a2c33");
  const rodas = [-0.85, 0.85].map((x) => {
    const w = new THREE.Group(); w.position.set(x, 0.42, 0);
    w.add(new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.09, 10, 28), pneu));
    const h = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.12, 16), aro); h.rotation.x = Math.PI / 2; w.add(h);
    w.add(new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.04, 0.05), aro));
    g.add(w); return w;
  });
  const esc = caixa(g, corpo, 0.12, 1.15, 0.8, 0.55, 0.95, 0); esc.rotation.z = -0.28; // protetor de pernas
  caixa(g, corpo, 1.0, 0.1, 0.55, -0.05, 0.5, 0);
  caixa(g, corpo, 0.95, 0.5, 0.5, -0.7, 0.78, 0);
  caixa(g, escuro, 1.0, 0.16, 0.46, -0.55, 1.08, 0);
  caixa(g, escuro, 0.5, 0.4, 0.42, -0.1, 0.42, 0);
  [-1, 1].forEach((s) => { const f = caixa(g, aro, 0.06, 0.85, 0.06, 0.75, 0.85, s * 0.14); f.rotation.z = 0.25; });
  cil(g, escuro, 0.04, 0.8, 0.52, 1.5, 0, "z");
  const farol = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10), new THREE.MeshStandardMaterial({ color: "#fff3b0", emissive: "#ffe27a", emissiveIntensity: 0.8 })); farol.position.set(0.68, 1.35, 0); g.add(farol);
  caixa(g, corpo, 0.5, 0.05, 0.3, 0.95, 0.88, 0);
  g.scale.setScalar(1.15);
  return { g, rodas, corpo };
};
const cores = ["#d6342c", "#2f5cff", "#f2c23a", "#2fb870", "#f5f1e8", "#8b3dff"];
const pessoa = (o: Partial<Parameters<typeof criarBoneco>[0]> & { pele: string; roupa: string; calca: string }) => criarBoneco(o);

export const construirMundo = () => {
  const raiz = new THREE.Group();
  const cenas: THREE.Group[] = CENAS.map((_, k) => { const g = new THREE.Group(); g.position.x = X(k); raiz.add(g); return g; });
  const hemi = new THREE.HemisphereLight("#dfe8ff", "#3a3040", 1.2);
  const sol = new THREE.DirectionalLight("#fff2dc", 2.4); sol.castShadow = true;
  raiz.add(hemi, sol, sol.target);
  const chao = (g: THREE.Group, cor: string, larg = 80) => caixa(g, mat(cor, { roughness: 0.9 }), larg, 0.2, 50, 0, -0.1, 0);

  const fuji = (): ReturnType<typeof criarBoneco> => pessoa({ pele: "#f0c8a8", roupa: "#2f3a55", roupa2: "#232b40", calca: "#232b40", cabelo: "#25201c", oculos: true, gravata: "#c93a3a" });
  const honda = (): ReturnType<typeof criarBoneco> => pessoa({ pele: "#f0c8a8", roupa: "#f4f4f1", roupa2: "#dedcd6", calca: "#e8e6df", cabelo: "#2a2420", oculos: true, chapeu: "bone", corChapeu: "#f4f4f1" });

  // ---------- 0 e 16: Fujisawa diante do quadro da meta ----------
  const meta = (k: number) => {
    const g = cenas[k];
    chao(g, "#c9b79a"); caixa(g, mat("#e9dfcb"), 40, 14, 0.3, 0, 7, -2.6);
    const q = criarQuadro(5.6, 2.8, () => {}, "#6b4a2b", 1024); q.raiz.position.set(0, 4.4, -2.4); g.add(q.raiz);
    const f = fuji(); f.raiz.position.set(-1.7, 0, 1.2); f.raiz.rotation.y = 0.45; g.add(f.raiz);
    const pilha = [0, 1].map((i) => { const m = criarMoto(cores[i]); m.g.scale.setScalar(0.6); m.g.position.set(1.7 + i * 1.5, 0, 1.6 - i * 0.6); m.g.rotation.y = -0.4; g.add(m.g); return m; });
    const dinheiro = new THREE.Group(); g.add(dinheiro);
    return { g, q, f, pilha };
  };
  const m0 = meta(0), m16 = meta(16);

  // ---------- 1: Japão, dezembro de 1957 ----------
  const g1 = cenas[1];
  chao(g1, "#8a8a82"); caixa(g1, mat("#5d6068"), 80, 0.2, 7, 0, 0.02, 3.5);
  const casas = [-34, -26, -18, -10, -2, 6, 14, 22, 30].map((x, i) => { const h = 4 + rnd(i) * 3; caixa(g1, mat(["#b8845a", "#d8c7a4", "#a56a4b", "#cbb68a"][i % 4]), 6.5, h, 5, x, h / 2, -8); const t = caixa(g1, mat("#5a3a2c"), 7.4, 0.5, 6, x, h + 0.2, -8); t.rotation.z = 0.04 * (i % 2 ? 1 : -1); return t; });
  void casas;
  const lanternas = Array.from({ length: 10 }, (_, i) => { const l = new THREE.Mesh(new THREE.SphereGeometry(0.35, 12, 10), new THREE.MeshStandardMaterial({ color: "#e33a2a", emissive: "#c01810", emissiveIntensity: 0.6 })); l.position.set(-30 + i * 6.5, 3.2, -5.2); g1.add(l); return l; });
  const arvores = Array.from({ length: 6 }, (_, i) => { const a = new THREE.Group(); cil(a, mat("#6b4a2b"), 0.2, 2.2, 0, 1.1, 0); const c = new THREE.Mesh(new THREE.SphereGeometry(1.4, 14, 10), mat("#f5b6c8")); c.position.y = 3; a.add(c); a.position.set(-26 + i * 11, 0, -4.6); g1.add(a); return a; });
  void arvores;
  const bikes1 = [0, 1, 2].map((i) => { const m = criarMoto(["#6a6f7a", "#7a5a3a", "#556b5a"][i]); m.g.rotation.y = i % 2 ? Math.PI : 0; g1.add(m.g); return m; });
  const multi1 = criarMultidao(18, ["#7a8a9a", "#9a6a5a", "#6a7a5a", "#c9a46a"], ["#f0c8a8", "#e0b090", "#c99a78"]); g1.add(multi1.raiz);
  const f1 = fuji(); g1.add(f1.raiz);

  // ---------- 2, 3, 4: escritório e quadro ----------
  const sala = (k: number) => { const g = cenas[k]; chao(g, "#b99a72"); caixa(g, mat("#d9d2bf"), 40, 14, 0.3, 0, 7, -5); caixa(g, mat("#8fb8e0"), 6, 4, 0.1, 7, 5.2, -4.8); return g; };
  const g2 = sala(2);
  caixa(g2, mat("#7a5232"), 4.2, 0.25, 2.2, 0, 1.5, 0); [-1.9, 1.9].forEach((x) => caixa(g2, mat("#5a3c24"), 0.25, 1.5, 2.2, x, 0.75, 0));
  const maquete = criarMoto("#d6342c"); maquete.g.scale.setScalar(0.9); maquete.g.position.set(0, 1.6, 0); g2.add(maquete.g);
  const h2 = honda(); h2.raiz.position.set(-2.1, 0, 1.6); h2.raiz.rotation.y = 0.5; g2.add(h2.raiz);
  const f2 = fuji(); f2.raiz.position.set(2.1, 0, 1.6); f2.raiz.rotation.y = -0.5; g2.add(f2.raiz);
  const planoQ = criarQuadro(5, 3, (g, W, H) => { g.fillStyle = "#1d4f9c"; g.fillRect(0, 0, W, H); g.strokeStyle = "#fff"; g.lineWidth = 6; g.strokeRect(W * 0.08, H * 0.12, W * 0.84, H * 0.76); texto(g, "SUPER CUB", W / 2, H * 0.5, H * 0.2, "#ffffff"); }, "#3a2a1a"); planoQ.raiz.position.set(0, 5.6, -4.6); g2.add(planoQ.raiz);
  const eng = (i: number) => pessoa({ pele: ["#f0c8a8", "#e0b090", "#c99a78"][i], roupa: ["#7a8a9a", "#8a9a6a", "#9a7a6a"][i], calca: "#3d4049", cabelo: "#241c18", oculos: i === 1 });
  const g3 = sala(3);
  const lousa3 = criarQuadro(6, 3.4, () => {}, "#4a3a2a"); lousa3.raiz.position.set(0, 5.2, -4.6); g3.add(lousa3.raiz);
  const engs3 = [0, 1, 2].map((i) => { const b = eng(i); b.raiz.position.set(-3 + i * 3, 0, 1 - (i % 2) * 0.8); g3.add(b.raiz); return b; });
  const g4 = sala(4);
  const lousa4 = criarQuadro(6, 3.4, () => {}, "#4a3a2a"); lousa4.raiz.position.set(0, 5.2, -4.6); g4.add(lousa4.raiz);
  const f4 = fuji(); f4.raiz.position.set(-1.6, 0, 1.2); f4.raiz.rotation.y = 0.35; g4.add(f4.raiz);
  const engs4 = [0, 1, 2].map((i) => { const b = eng(i); b.raiz.position.set(1.8 + i * 2.2, 0, 1.4 - (i % 2) * 0.8); b.raiz.rotation.y = -0.35; g4.add(b.raiz); return b; });
  const desenhaLousa = (q: Q, palavra: string, riscada: boolean) => pintar(q, (g, W, H) => {
    g.fillStyle = "#26372d"; g.fillRect(0, 0, W, H);
    texto(g, "30.000", W / 2, H * 0.34, H * 0.34, "#ffffff");
    texto(g, palavra, W / 2, H * 0.72, H * 0.26, riscada ? "#ff6a5a" : "#ffd23f");
  });

  // ---------- 5: fábrica nova em Suzuka ----------
  const g5 = cenas[5];
  chao(g5, "#9aa07a"); caixa(g5, mat("#8a8174"), 40, 0.12, 5, 0, 0.03, 4);
  const fab = new THREE.Group(); g5.add(fab);
  const corpoF = caixa(fab, mat("#d9dde2"), 16, 6, 7, 0, 3, 0);
  for (let i = 0; i < 4; i++) { const d = caixa(fab, mat("#6b7a8a"), 4, 1.6, 7.2, -6 + i * 4, 6.7, 0); d.rotation.z = 0.0; }
  caixa(fab, mat("#b04848"), 1.3, 6, 1.3, 7.6, 3, -2);
  const placaF = criarQuadro(8, 1.4, (g, W, H) => { g.fillStyle = "#c0392b"; g.fillRect(0, 0, W, H); texto(g, "FÁBRICA SUZUKA", W / 2, H / 2, H * 0.55, "#ffffff"); }, "#f2efe6"); placaF.raiz.position.set(0, 5.2, 3.6); fab.add(placaF.raiz);
  void corpoF;
  const guindaste = new THREE.Group(); caixa(guindaste, mat("#e2b23a"), 0.4, 11, 0.4, 0, 5.5, 0); const braco = caixa(guindaste, mat("#e2b23a"), 8, 0.3, 0.3, 3, 11, 0); guindaste.position.set(-9, 0, 2); g5.add(guindaste);
  const carga = caixa(g5, mat("#c0392b"), 1.2, 1.2, 1.2, 0, 8, 2); void braco;
  const ops5 = [0, 1, 2].map((i) => { const b = pessoa({ pele: ["#f0c8a8", "#e0b090", "#c99a78"][i], roupa: "#e8a630", calca: "#3d4049", chapeu: "capacete", corChapeu: "#f2c23a" }); b.raiz.position.set(-4 + i * 4, 0, 5.4); g5.add(b.raiz); return b; });
  const h5 = honda(); h5.raiz.position.set(4.8, 0, 6.2); h5.raiz.rotation.y = -0.6; g5.add(h5.raiz);

  // ---------- 6: a Super Cub chega às ruas (1958) ----------
  const g6 = cenas[6];
  chao(g6, "#8a8a82"); caixa(g6, mat("#4a4d55"), 80, 0.14, 6, 0, 0.03, 1.2);
  for (let i = 0; i < 6; i++) { const h = 5 + rnd(i + 9) * 4; caixa(g6, mat(["#d8c7a4", "#b8845a", "#cbb68a", "#e0d4b8"][i % 4]), 7, h, 5, -22 + i * 9, h / 2, -9); }
  const cub = criarMoto("#d6342c"); g6.add(cub.g);
  const piloto6 = pessoa({ pele: "#e0b090", roupa: "#2f5cff", calca: "#3d4049", chapeu: "capacete", corChapeu: "#f5f1e8" }); g6.add(piloto6.raiz);
  const multi6 = criarMultidao(26, ["#7a8a9a", "#c0675a", "#6a8a5a", "#e0b84a", "#8a5aa8"], ["#f0c8a8", "#e0b090", "#c99a78"]); g6.add(multi6.raiz);
  const faixa6 = criarQuadro(8, 1.6, (g, W, H) => { g.fillStyle = "#d6342c"; g.fillRect(0, 0, W, H); texto(g, "NOVA  SUPER  CUB", W / 2, H / 2, H * 0.5, "#fff"); }, "#f2efe6"); faixa6.raiz.position.set(0, 6.5, -4); g6.add(faixa6.raiz);

  // ---------- 7: abrindo o motor (moto em palco escuro) ----------
  const g7 = cenas[7];
  caixa(g7, mat("#232634", { roughness: 0.5, metalness: 0.2 }), 30, 0.2, 30, 0, -0.1, 0);
  const moto7 = criarMoto("#d6342c"); moto7.g.scale.setScalar(1.5); g7.add(moto7.g);
  const glow7 = new THREE.PointLight("#5ad1ff", 0, 8, 1.5); glow7.position.set(0, 0.8, 1.2); g7.add(glow7);
  const aroCorte = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.04, 8, 32), new THREE.MeshBasicMaterial({ color: "#5ad1ff" })); aroCorte.position.set(-0.16, 0.63, 0.45); g7.add(aroCorte);

  // ---------- 8: cilindro e pistão ----------
  const aco = mat("#c3c8cf", { metalness: 0.9, roughness: 0.25 }), aco2 = mat("#8d95a1", { metalness: 0.85, roughness: 0.35 });
  const fundoEscuro = (g: THREE.Group, cor: string) => g.add(new THREE.Mesh(new THREE.SphereGeometry(60, 24, 16), new THREE.MeshBasicMaterial({ color: cor, side: THREE.BackSide })));
  const g8 = cenas[8]; fundoEscuro(g8, "#141a30");
  const R = 0.45, LB = 1.7; // raio da manivela e comprimento da biela
  const manivela = new THREE.Group(); g8.add(manivela);
  cil(manivela, aco2, 0.95, 0.22, 0, 0, 0, "z", 40); caixa(manivela, aco, 0.3, 0.9, 0.24, 0, -0.45, 0); // contrapeso
  const pino = cil(g8, aco, 0.12, 0.7, 0, 0, 0.1, "z");
  const biela = caixa(g8, aco, 0.22, LB, 0.16, 0, 1, 0.1);
  const piston = new THREE.Group(); g8.add(piston);
  cil(piston, mat("#e8e2d4", { metalness: 0.7, roughness: 0.3 }), 0.55, 0.7, 0, 0, 0); [0.12, 0.28].forEach((y) => cil(piston, mat("#2a2c33"), 0.57, 0.05, 0, y, 0));
  const camisa = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.66, 2.1, 36, 1, true), new THREE.MeshStandardMaterial({ color: "#9fc4ff", transparent: true, opacity: 0.22, side: THREE.DoubleSide, roughness: 0.2 })); camisa.position.set(0, 2.45, 0); g8.add(camisa);
  caixa(g8, aco2, 1.7, 0.7, 1.4, 0, 3.8, 0); cil(g8, mat("#f4f1e8"), 0.14, 0.9, 0, 4.5, 0);
  const faisca8 = new THREE.Mesh(new THREE.SphereGeometry(0.4, 16, 12), new THREE.MeshBasicMaterial({ color: "#ffb347", transparent: true, opacity: 0 })); faisca8.position.set(0, 3.2, 0); g8.add(faisca8);
  const luz8 = new THREE.PointLight("#ff8a2a", 0, 10, 1.4); luz8.position.set(0, 3.2, 1); g8.add(luz8);
  g8.add(new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.01, 0.01)));

  // ---------- 9: virabrequim, corrente e roda ----------
  const g9 = cenas[9]; fundoEscuro(g9, "#1a1230");
  const r1 = 0.55, r2 = 1.15, c1x = -2.4, c2x = 2.4, D = 4.8;
  const beta = Math.acos((r1 - r2) / D), S = Math.sqrt(D * D - (r1 - r2) ** 2);
  const P = 2 * S + r2 * 2 * beta + r1 * (2 * Math.PI - 2 * beta);
  const NL = 64;
  const elos = new THREE.InstancedMesh(new THREE.BoxGeometry(0.24, 0.1, 0.14), mat("#d0a43a", { metalness: 0.9, roughness: 0.3 }), NL); g9.add(elos);
  const dentes = (r: number, n: number) => { const g = new THREE.Group(); cil(g, aco, r, 0.16, 0, 0, 0, "z", 36); for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; const d = caixa(g, aco, 0.14, 0.2, 0.16, Math.cos(a) * r, Math.sin(a) * r, 0); d.rotation.z = a; } return g; };
  const sp1 = dentes(r1, 11), sp2 = dentes(r2, 24); sp1.position.set(c1x, 0, 0); sp2.position.set(c2x, 0, 0); g9.add(sp1, sp2);
  const pneu9 = new THREE.Mesh(new THREE.TorusGeometry(1.9, 0.3, 14, 40), mat("#1b1b1f", { roughness: 0.9 })); pneu9.position.set(c2x, 0, -0.4); g9.add(pneu9);
  const rodaG = new THREE.Group(); rodaG.position.set(c2x, 0, -0.4); g9.add(rodaG); for (let i = 0; i < 6; i++) { const r = caixa(rodaG, aco2, 3.4, 0.05, 0.05, 0, 0, 0); r.rotation.z = (i / 6) * Math.PI; }
  cil(g9, mat("#6a6f7a", { metalness: 0.6 }), 0.9, 0.5, c1x, 0, -0.5, "z"); // bloco do motor atrás do pinhão
  const seta9 = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.6, 16), new THREE.MeshBasicMaterial({ color: "#5ad1ff" })); seta9.rotation.z = -Math.PI / 2; seta9.position.set(0, 1.6, 0); g9.add(seta9);
  const posCorrente = (s0: number): [number, number, number] => {
    let s = ((s0 % P) + P) % P;
    const up = (a: number, c: number, r: number): [number, number] => [c + r * Math.cos(a), r * Math.sin(a)];
    if (s < S) { const a = up(beta, c1x, r1), b = up(beta, c2x, r2), f = s / S; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, Math.atan2(b[1] - a[1], b[0] - a[0])]; }
    s -= S;
    if (s < r2 * 2 * beta) { const ang = beta - s / r2; const p = up(ang, c2x, r2); return [p[0], p[1], ang - Math.PI / 2]; }
    s -= r2 * 2 * beta;
    if (s < S) { const a = up(-beta, c2x, r2), b = up(-beta, c1x, r1), f = s / S; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, Math.atan2(b[1] - a[1], b[0] - a[0])]; }
    s -= S;
    const ang = -beta - s / r1; const p = up(ang, c1x, r1); return [p[0], p[1], ang - Math.PI / 2];
  };

  // ---------- 10: embreagem centrífuga ----------
  const g10 = cenas[10]; fundoEscuro(g10, "#10201c");
  const tambor = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.75, 0.5, 48, 1, true), new THREE.MeshStandardMaterial({ color: "#aab2bd", metalness: 0.9, roughness: 0.3, side: THREE.DoubleSide, transparent: true, opacity: 0.35 })); tambor.rotation.x = Math.PI / 2; g10.add(tambor);
  const rotor = new THREE.Group(); g10.add(rotor); cil(rotor, aco2, 0.5, 0.4, 0, 0, 0, "z");
  const sapatas = [0, 1, 2].map((i) => { const s = new THREE.Group(); const m = mat("#e8a630", { metalness: 0.4, roughness: 0.5, emissive: new THREE.Color("#3fdc66"), emissiveIntensity: 0 }); const b = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 0.36, 12, 1, false, -0.5, 1.0), m); b.scale.set(0.5, 1, 0.5); b.rotation.x = Math.PI / 2; s.add(b); rotor.add(s); const mola = caixa(rotor, mat("#e8e2d4"), 0.04, 0.04, 0.04, 0, 0, 0); return { s, m, mola, b }; });
  const luz10 = new THREE.PointLight("#3fdc66", 0, 8, 1.5); luz10.position.set(0, 0, 2); g10.add(luz10);

  // ---------- 11: câmbio sequencial ----------
  const g11 = cenas[11]; fundoEscuro(g11, "#2a1a1a");
  const eixo = cil(g11, aco2, 0.14, 7, 0, 0, 0, "x");
  const engrenagens = [0, 1, 2].map((i) => { const r = 0.6 + i * 0.3; const g = dentes(r, 10 + i * 4); g.position.set(-1.9 + i * 1.9, 0, 0); g11.add(g); return g; });
  void eixo;
  const forquilha = caixa(g11, mat("#e8a630", { emissive: new THREE.Color("#e8a630"), emissiveIntensity: 0.3 }), 0.14, 1.5, 0.2, -1.9, 0, 1.0);
  const pedal = new THREE.Group(); caixa(pedal, mat("#3a3d44", { metalness: 0.6 }), 2.0, 0.3, 0.5, -1.0, 0, 0); caixa(pedal, mat("#d6342c"), 0.7, 0.34, 0.54, -1.9, 0, 0); pedal.position.set(3.4, -2.2, 1.5); g11.add(pedal);
  const marchas = criarQuadro(2.4, 1.2, () => {}, "#20232a", 512); marchas.raiz.position.set(0, 2.6, 0.5); g11.add(marchas.raiz);

  // ---------- 12: simples e barato (oficina) ----------
  const g12 = sala(12);
  const moto12 = criarMoto("#2f5cff"); moto12.g.position.set(0.9, 0, 0.6); moto12.g.scale.setScalar(1.15); g12.add(moto12.g);
  const h12 = honda(); h12.raiz.position.set(-1.9, 0, 1.4); h12.raiz.rotation.y = 0.5; g12.add(h12.raiz);
  caixa(g12, mat("#c0392b"), 1.6, 0.9, 0.8, -4.8, 0.45, -1.5); const chave = caixa(g12, aco, 0.14, 1.1, 0.06, -4.8, 1.3, -1.2); chave.rotation.z = 0.5;
  const etiqueta12 = criarQuadro(2.6, 1.1, (g, W, H) => { g.fillStyle = "#3fdc66"; g.fillRect(0, 0, W, H); texto(g, "$ BARATO", W / 2, H / 2, H * 0.5, "#0b2a12"); }, "#2a9a4a", 512); etiqueta12.raiz.position.set(-3.4, 4.6, -3); g12.add(etiqueta12.raiz);

  // ---------- 13: cem milhões (esteira de fábrica) ----------
  const g13 = cenas[13];
  chao(g13, "#a8adb3"); caixa(g13, mat("#d9dde2"), 60, 12, 0.3, 0, 6, -7); caixa(g13, mat("#3a3d44"), 60, 0.4, 2.4, 0, 0.2, 0);
  const esteira = Array.from({ length: 9 }, (_, i) => { const m = criarMoto(cores[i % cores.length]); m.g.position.z = 0; m.g.position.y = 0.4; g13.add(m.g); return m; });
  const luzes13 = Array.from({ length: 6 }, (_, i) => caixa(g13, mat("#fff6d8", { emissive: new THREE.Color("#fff1a8"), emissiveIntensity: 0.6 }), 2.4, 0.2, 0.8, -20 + i * 8, 10, -3));
  void luzes13;

  // ---------- 14: campo de Super Cub ----------
  const g14 = cenas[14];
  chao(g14, "#aab38a", 140);
  const campo = Array.from({ length: 56 }, (_, i) => { const m = criarMoto(cores[i % cores.length]); m.g.position.set(-24 + (i % 14) * 3.6, 0, -6 + Math.floor(i / 14) * 3.6); m.g.rotation.y = rnd(i) * 0.2 - 0.1 + (i % 2 ? 0 : 0); g14.add(m.g); return m; });
  const marca14 = criarQuadro(7, 1.5, (g, W, H) => { g.fillStyle = "#12161c"; g.fillRect(0, 0, W, H); texto(g, "SUPER CUB · 100 MILHÕES", W / 2, H / 2, H * 0.46, "#ffd23f"); }, "#d6342c"); marca14.raiz.position.set(0, 6, -8.5); g14.add(marca14.raiz);

  // ---------- 15: Brasil, CG x Gol ----------
  const g15 = cenas[15];
  chao(g15, "#2f8f4a"); caixa(g15, mat("#ffd23f"), 40, 12, 0.3, 0, 6, -3); const losango = new THREE.Mesh(new THREE.BoxGeometry(9, 9, 0.2), mat("#2f5cff")); losango.rotation.z = Math.PI / 4; losango.position.set(0, 6, -2.8); g15.add(losango);
  const blocosCG = Array.from({ length: 15 }, (_, i) => caixa(g15, mat("#d6342c", { roughness: 0.4 }), 2.2, 0.7, 2.2, -2.8, 0.35 + i * 0.7, 1));
  const blocosGol = Array.from({ length: 17 }, (_, i) => caixa(g15, mat("#f5f1e8", { roughness: 0.4 }), 2.2, 0.35, 2.2, 2.8, 0.18 + i * 0.37, 1));
  const rotulo = (txt: string, cor: string, x: number) => { const q = criarQuadro(2.8, 1.0, (g, W, H) => { g.fillStyle = cor; g.fillRect(0, 0, W, H); texto(g, txt, W / 2, H / 2, H * 0.55, "#fff"); }, "#12161c", 512); q.raiz.position.set(x, 0.9, 2.2); q.raiz.rotation.x = -0.15; g15.add(q.raiz); return q; };
  rotulo("CG", "#d6342c", -2.8); rotulo("GOL", "#4a5568", 2.8);
  const topo15 = criarQuadro(2.6, 0.9, () => {}, "#12161c", 512), topo15b = criarQuadro(2.6, 0.9, () => {}, "#12161c", 512);
  topo15.raiz.position.set(-2.8, 0, 1); g15.add(topo15.raiz); topo15b.raiz.position.set(2.8, 0, 1); g15.add(topo15b.raiz);

  aplicarVisual3d(raiz, { alvo: [0, 1.5, 0], sol: [-12, 20, 14], area: 22 });

  // ================= animação =================
  const d = new THREE.Object3D();
  const atualizar = (t: number, _cam: THREE.Camera) => {
    const k = cenaEm(t);
    cenas.forEach((g, i) => { g.visible = i === k; });
    const ox = X(k);
    const motor = k >= 8 && k <= 11;
    sol.target.position.set(ox, 1, 0); sol.position.set(ox - 12, 20, 14);
    hemi.intensity = motor || k === 7 ? 0.7 : 1.2; sol.intensity = motor || k === 7 ? 1.4 : 2.4;
    const u = t - CENAS[k];

    // ---- 0 e 16: meta ----
    const metaAnima = (m: typeof m0, final: boolean) => {
      pintar(m.q, (g, W, H) => {
        g.fillStyle = final ? "#14341f" : "#1d2a3f"; g.fillRect(0, 0, W, H);
        if (!final) {
          texto(g, "META: 30.000", W / 2, H * 0.3, H * 0.27, "#ffd23f"); texto(g, "MOTOS POR MÊS", W / 2, H * 0.6, H * 0.17, "#ffffff"); texto(g, "hoje: 2.000", W / 2, H * 0.86, H * 0.12, "#9aa6b4");
        } else {
          texto(g, "30.000 POR MÊS?", W / 2, H * 0.25, H * 0.17, "#9aa6b4"); texto(g, "100 MILHÕES", W / 2, H * 0.6, H * 0.28, "#3fdc66"); texto(g, "Super Cub", W / 2, H * 0.88, H * 0.12, "#ffffff");
        }
      });
      const susto = janela(u, 1.7, 1.9, 2.8, 3.0);
      m.f.aplicar({ t, bracoD: -2.2 * liso(u, 0.3, 0.8) + susto * 0.3, abreD: 0.25, emocao: final ? "feliz" : "bravo", olharX: 0.4, boca: fala(t) });
      m.pilha.forEach((p, i) => { p.rodas.forEach((r) => (r.rotation.z = 0)); p.g.visible = !final || i === 0; });
    };
    if (k === 0) metaAnima(m0, false);
    if (k === 16) metaAnima(m16, true);

    // ---- 1: Japão ----
    if (k === 1) {
      bikes1.forEach((m, i) => { const dir = i % 2 ? -1 : 1; m.g.position.set((((-30 + i * 22 + dir * u * 5) + 40) % 80 + 80) % 80 - 40, 0, i % 2 ? 2.8 : 4.6); m.rodas.forEach((r) => (r.rotation.z -= 0.2 * dir)); });
      multi1.atualizar((i) => [-14 + (i % 9) * 3.4 + rnd(i) * 0.8, -3 - Math.floor(i / 9) * 1.8, (rnd(i * 5) - 0.5) * 0.8, Math.abs(Math.sin(t * 3 + i)) * 0.03, 0]);
      f1.raiz.position.set(-6 + u * 0.8, 0, 6); f1.raiz.rotation.y = Math.PI / 2 - 0.4;
      f1.aplicar({ t, andar: 1, fase: t * 7, emocao: "pensando", boca: fala(t) * 0.4 });
      lanternas.forEach((l, i) => { l.position.y = 3.2 + Math.sin(t * 2 + i) * 0.08; });
    }
    // ---- 2 ----
    if (k === 2) {
      maquete.g.rotation.y = t * 0.8;
      h2.aplicar({ t, bracoD: -1.0 * liso(u, 0.5, 1), abreD: 0.3, emocao: "feliz", olharX: 0.4, boca: fala(t) });
      f2.aplicar({ t, bracoE: -0.4, emocao: "pensando", olharX: -0.4, boca: fala(t) * 0.2 });
    }
    // ---- 3 e 4: por ano / por mês ----
    if (k === 3) {
      desenhaLousa(lousa3, "POR ANO", false);
      engs3.forEach((b, i) => b.aplicar({ t, abreE: 0.8 + Math.abs(Math.sin(t * 2 + i)) * 0.3, abreD: 0.8, bracoE: -0.4, bracoD: -0.4, emocao: i === 1 ? "surpreso" : "pensando", olharX: (1 - i) * 0.3 }));
    }
    if (k === 4) {
      const troca = u > 0.9;
      desenhaLousa(lousa4, troca ? "POR MÊS" : "POR ANO", !troca);
      f4.aplicar({ t, bracoD: -2.3 * liso(u, 0.1, 0.5), abreD: 0.2, emocao: "bravo", olharX: 0.5, boca: fala(t) });
      engs4.forEach((b, i) => b.aplicar({ t, emocao: "surpreso", pulo: janela(u, 1.0, 1.1, 1.3, 1.6) * 0.2, olharX: -0.3, bracoE: -0.3 }));
    }
    // ---- 5: fábrica ----
    if (k === 5) {
      const sobe = liso(u, 0, 3.6);
      fab.scale.y = 0.05 + 0.95 * sobe; fab.position.y = 0;
      carga.position.set(-7 + Math.sin(t * 0.8) * 1.5, 7.5 - sobe * 1.2, 2);
      ops5.forEach((b, i) => b.aplicar({ t, andar: 0, bracoD: -2.4 * (Math.sin(t * 5 + i) > 0 ? 1 : 0.5), emocao: "feliz", olharY: 0.3 }));
      h5.aplicar({ t, bracoD: -1.1, abreD: 0.3, emocao: "feliz", boca: fala(t) * 0.5 });
    }
    // ---- 6: Super Cub nas ruas ----
    if (k === 6) {
      const x = -16 + u * 3.4;
      cub.g.position.set(x, 0, 1.2); cub.rodas.forEach((r) => (r.rotation.z -= 0.25));
      piloto6.raiz.position.set(x - 0.2, 0.62, 1.2); piloto6.raiz.rotation.y = Math.PI / 2; piloto6.raiz.scale.setScalar(0.55);
      piloto6.aplicar({ t, emocao: "feliz", bracoE: -1.3, bracoD: -1.3, abreE: 0.2, abreD: 0.2 });
      multi6.atualizar((i) => [-12 + (i % 13) * 2.1 + rnd(i) * 0.6, -2.6 - Math.floor(i / 13) * 1.8, (rnd(i * 5) - 0.5) * 0.4, Math.abs(Math.sin(t * 7 + i)) * 0.18, 0]);
    }
    // ---- 7: abrir o motor ----
    if (k === 7) {
      moto7.g.rotation.y = -0.5 + u * 0.2;
      glow7.intensity = 60 * liso(u, 0.8, 1.6); aroCorte.scale.setScalar(1 + 0.15 * Math.sin(t * 9)); aroCorte.visible = u > 0.5;
      moto7.rodas.forEach((r) => (r.rotation.z -= 0.05));
    }
    // ---- 8: cilindro e pistão (4 tempos: admissão, compressão, explosão, escape) ----
    if (k === 8) {
      const th = u * 7.0;
      const px = R * Math.sin(th), py = R * Math.cos(th);
      manivela.rotation.z = -th; pino.position.set(px, py, 0.1);
      const yp = py + Math.sqrt(LB * LB - px * px);
      piston.position.set(0, yp + 0.4, 0);
      biela.position.set((px + 0) / 2, (py + yp) / 2, 0.1); biela.rotation.z = Math.atan2(px, yp - py) * -1; biela.scale.y = Math.hypot(px, yp - py) / LB;
      const ciclo = (th / Math.PI) % 4; // 0..4 (meio-giros)
      const boom = ciclo > 2 && ciclo < 2.55 ? 1 - (ciclo - 2) / 0.55 : 0;
      faisca8.material.opacity = boom * 0.9; faisca8.scale.setScalar(0.7 + boom * 1.1); luz8.intensity = 80 * boom;
    }
    // ---- 9: corrente ----
    if (k === 9) {
      const v = 2.6, off = u * v;
      for (let i = 0; i < NL; i++) { const p = posCorrente(off + (i / NL) * P); d.position.set(p[0], p[1], 0); d.rotation.set(0, 0, p[2]); d.scale.setScalar(1); d.updateMatrix(); elos.setMatrixAt(i, d.matrix); }
      elos.instanceMatrix.needsUpdate = true;
      sp1.rotation.z = -off / r1; sp2.rotation.z = -off / r2; rodaG.rotation.z = -off / r2; pneu9.rotation.z = -off / r2;
      seta9.visible = u < 3;
    }
    // ---- 10: embreagem ----
    if (k === 10) {
      const rpm = liso(u, 0.6, 3.2), eng = liso(u, 2.6, 3.0);
      rotor.rotation.z -= 0.05 + rpm * 0.55;
      sapatas.forEach((s, i) => {
        const a = (i / 3) * Math.PI * 2; const r = 0.85 + rpm * 0.82;
        s.s.position.set(Math.cos(a) * r, Math.sin(a) * r, 0); s.s.rotation.z = a;
        s.m.emissiveIntensity = 0.8 * eng;
      });
      luz10.intensity = 50 * eng; tambor.rotation.y = 0; tambor.rotation.z = 0;
    }
    // ---- 11: câmbio ----
    if (k === 11) {
      const trocas = [CENAS[11] + 1.3, CENAS[11] + 2.5, CENAS[11] + 3.6];
      const marcha = trocas.filter((x) => t >= x).length; // 0..3
      const alvo = Math.max(0, marcha - 1);
      let pos = alvo; if (marcha >= 1) { const ult = trocas[marcha - 1]; pos = Math.max(0, marcha - 2) + liso(t, ult, ult + 0.25); }
      forquilha.position.x = -1.9 + pos * 1.9;
      const pisa = trocas.reduce((m, x) => Math.max(m, janela(t, x - 0.05, x + 0.05, x + 0.15, x + 0.3)), 0);
      pedal.rotation.z = 0.35 * pisa;
      engrenagens.forEach((g, i) => { g.rotation.z -= 0.04 + (i === Math.max(0, marcha - 1) ? 0.08 : 0.02); });
      pintar(marchas, (g, W, H) => { g.fillStyle = "#12161c"; g.fillRect(0, 0, W, H); [1, 2, 3].forEach((n, i) => { g.fillStyle = marcha === n ? "#ffd23f" : "#3a3f4a"; g.beginPath(); g.arc(W * (0.2 + i * 0.3), H / 2, H * 0.34, 0, 6.28); g.fill(); texto(g, String(n), W * (0.2 + i * 0.3), H / 2, H * 0.45, marcha === n ? "#12161c" : "#8a909c"); }); });
    }
    // ---- 12 ----
    if (k === 12) {
      moto12.rodas.forEach((r) => (r.rotation.z -= 0.03));
      h12.aplicar({ t, bracoD: -2.5 + Math.sin(t * 6) * 0.2, abreD: 0.2, emocao: "feliz", olharX: 0.4, boca: fala(t) });
      etiqueta12.raiz.position.y = 4.6 + Math.sin(t * 3) * 0.08;
    }
    // ---- 13: esteira ----
    if (k === 13) {
      esteira.forEach((m, i) => { m.g.position.x = (((-13 + i * 3 + u * 2.4) + 15) % 27 + 27) % 27 - 15; m.rodas.forEach((r) => (r.rotation.z -= 0.0)); });
    }
    // ---- 14: campo ----
    if (k === 14) {
      const n = Math.round(56 * liso(u, 0.1, 2.8));
      campo.forEach((m, i) => { m.g.visible = i < n; m.g.scale.setScalar(i < n ? 1 : 0.01); m.g.position.y = Math.max(0, 1 - Math.max(0, (u - 0.1 - (i / 56) * 2.6) * 6)) * 0 + 0; });
      marca14.raiz.position.y = 6 + Math.sin(t * 2) * 0.08;
    }
    // ---- 15: Brasil, CG x Gol ----
    if (k === 15) {
      const f = liso(u, 0.3, 3.4);
      const nCG = Math.round(15 * f), nGol = Math.round(17 * f * (8.5 / 8.5));
      blocosCG.forEach((b, i) => { b.visible = i < nCG; });
      blocosGol.forEach((b, i) => { b.visible = i < nGol * (8.5 / 8.5) && i < Math.round(17 * f); });
      const yCG = 0.7 * Math.max(1, nCG) + 1.2, yGol = 0.37 * Math.max(1, Math.round(17 * f)) + 1.2;
      topo15.raiz.position.y = yCG; topo15b.raiz.position.y = yGol;
      pintar(topo15, (g, W, H) => { g.fillStyle = "#12161c"; g.fillRect(0, 0, W, H); texto(g, `${(nCG).toFixed(0)} mi`, W / 2, H / 2, H * 0.6, "#ff8a7a"); });
      pintar(topo15b, (g, W, H) => { g.fillStyle = "#12161c"; g.fillRect(0, 0, W, H); texto(g, `${(Math.round(17 * f) / 2).toString().replace(".", ",")} mi`, W / 2, H / 2, H * 0.6, "#e8eef8"); });
    }
  };
  return { raiz, atualizar };
};
