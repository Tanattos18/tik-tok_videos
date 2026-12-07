import * as THREE from "three";
import { criarBoneco, criarMultidao, criarQuadro } from "../../../base/kit/boneco3d";
import { criarFloresta, criarTerreno } from "../../../base/terreno";
import { criarCarro } from "../../../base/biblioteca/carro";
import { janela, liso } from "../../../base/mat";
import { aplicarVisual3d } from "../../../base/visual3d";
import { CENAS, cenaEm } from "./tempo";

// "O que acontece dentro de um vulcão" — Harry Truman e o Monte Santa Helena (1980). Cada cena é um grupo longe dos outros
// (x = 400·k); só a da vez fica visível. Tudo deriva de t. Escala: a montanha tem 34 unidades (2.950 m): 1 unidade ≈ 87 m.
export const X = (k: number) => k * 400;
export const PICO_Z = -60;
export const EXTERIORES = [0, 1, 2, 6, 9, 10, 11, 12, 13, 14];
const mat = (cor: string, o: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color: cor, roughness: 0.7, ...o });
const caixa = (pai: THREE.Object3D, m: THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number) => {
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); pai.add(b); return b;
};
const rnd = (s: number) => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const texPonto = (() => { let t: THREE.Texture | null = null; return () => { if (t) return t; const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d")!; const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, "rgba(255,255,255,1)"); r.addColorStop(0.4, "rgba(255,255,255,.6)"); r.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = r; g.fillRect(0, 0, 64, 64); t = new THREE.CanvasTexture(c); return t; }; })();
const pontos = (n: number, tam: number, aditivo = true) => {
  const geo = new THREE.BufferGeometry();
  const p = new THREE.BufferAttribute(new Float32Array(n * 3), 3), c = new THREE.BufferAttribute(new Float32Array(n * 3), 3);
  geo.setAttribute("position", p); geo.setAttribute("color", c);
  const m = new THREE.PointsMaterial({ size: tam, map: texPonto(), vertexColors: true, transparent: true, depthWrite: false, blending: aditivo ? THREE.AdditiveBlending : THREE.NormalBlending });
  const o = new THREE.Points(geo, m); o.frustumCulled = false;
  for (let i = 0; i < n; i++) { p.setXYZ(i, 0, -1000, 0); c.setXYZ(i, 1, 1, 1); }
  return { o, p, c, n, m };
};
const sm = (x: number, a: number, b: number) => liso(x, a, b);

// ---------- terreno do vulcão ----------
const cone = (x: number, z: number) => { const r = Math.hypot(x, z - PICO_Z); return 34 * Math.pow(Math.max(0, 1 - r / 54), 1.5); };
export const alturaAntes = (x: number, z: number) => {
  const r = Math.hypot(x, z - PICO_Z);
  let h = Math.min(cone(x, z), 31) - 3 * Math.exp(-Math.pow(r / 3.2, 2));
  h += (0.3 + 0.5 * sm(r, 12, 40)) * Math.sin(x * 0.31 + 1) * Math.sin(z * 0.27);
  const d = Math.hypot(x - 24, z - 14); // lago
  if (d < 17) { const w = sm(17 - d, 0, 4); h = h * (1 - w) + -0.9 * w; }
  return h;
};
export const alturaDepois = (x: number, z: number) => {
  const r = Math.hypot(x, z - PICO_Z);
  let h = Math.min(alturaAntes(x, z), 29.4);
  const b = sm(z - PICO_Z, -4, 4) * (1 - sm(r, 10, 24)); // a brecha do lado norte
  h = h * (1 - b) + Math.min(h, 14 + (r / 24) * 6) * b;
  return h;
};
const corTerreno = (depois: boolean) => (x: number, z: number, y: number, c: THREE.Color) => {
  const r = Math.hypot(x, z - PICO_Z), ruido = rnd(Math.floor(x * 0.7) * 31 + Math.floor(z * 0.7)) * 0.08;
  if (depois) {
    const verde = sm(Math.hypot(x, z - 10), 60, 95);
    c.set("#8b8782").lerp(new THREE.Color("#6e7a52"), verde * 0.8).offsetHSL(0, 0, ruido - 0.04);
    if (y > 20 && r < 30) c.set("#a9a49d");
    return;
  }
  if (y < -0.2) c.set("#2d4f6a");
  else if (y > 25) c.set("#eef1f6").offsetHSL(0, 0, ruido * 0.3);
  else if (y > 14) c.set("#7b746b").lerp(new THREE.Color("#eef1f6"), sm(y, 20, 25)).offsetHSL(0, 0, ruido);
  else c.set("#587a3a").lerp(new THREE.Color("#7b746b"), sm(y, 7, 14)).offsetHSL(0, 0, ruido);
};

const quadroDigital = (w: number, h: number, px = 512) => {
  const q = criarQuadro(w, h, () => {}, "#1c1f26", px);
  const g = q.canvas.getContext("2d")!;
  return { ...q, g, W: q.canvas.width, H: q.canvas.height, atualizar: () => { q.tex.needsUpdate = true; } };
};
const harryLook = { pele: "#e8b89a", roupa: "#b34a2a", roupa2: "#3a2a1a", calca: "#3d4a6a", sapato: "#3a2a1a", cabelo: "#dcd6cc", chapeu: "bone" as const, corChapeu: "#c8d8ee", bigode: "#dcd6cc", escala: 1 };

export const construirMundo = () => {
  const raiz = new THREE.Group();
  const cenas: THREE.Group[] = CENAS.map((_, k) => { const g = new THREE.Group(); g.position.x = X(k); raiz.add(g); return g; });
  const hemi = new THREE.HemisphereLight("#dfe8ff", "#3a3040", 1.1);
  const sol = new THREE.DirectionalLight("#fff2dc", 2.4);
  sol.castShadow = true;
  raiz.add(hemi, sol, sol.target);

  // ================= exterior =================
  const exterior = (k: number, depois: boolean, floresta = 170) => {
    const g = cenas[k];
    const alt = depois ? alturaDepois : alturaAntes;
    g.add(criarTerreno({ largura: 170, profundidade: 150, z: -30, divisoes: 150, altura: alt, cor: corTerreno(depois) }));
    if (floresta > 0) g.add(criarFloresta({ n: floresta, area: { x0: -60, x1: 60, z0: -52, z1: 2 }, altura: alt, escala: [0.28, 0.55], semente: 7 + k,
      evitar: (x, z) => alt(x, z) > 13 || alt(x, z) < 0.3 || Math.hypot(x - 3, z - 8) < 9 || Math.hypot(x + 9, z - 5) < 8 || (depois && z > -58 && Math.hypot(x, z + 20) < 55) }));
    const agua = new THREE.Mesh(new THREE.CircleGeometry(17, 40), new THREE.MeshStandardMaterial({ color: depois ? "#6b6a66" : "#2f7fb5", roughness: 0.15, metalness: 0.1 }));
    agua.rotation.x = -Math.PI / 2; agua.position.set(24, -0.12, 14); g.add(agua);
    const lodge = new THREE.Group();
    caixa(lodge, mat("#9a6a42"), 7, 3.2, 5, 0, 1.6, 0);
    const telhado = new THREE.Mesh(new THREE.ConeGeometry(4.9, 2.2, 4), mat("#5a2f24")); telhado.rotation.y = Math.PI / 4; telhado.scale.set(1.1, 1, 0.8); telhado.position.y = 4.3; lodge.add(telhado);
    const luz = mat("#d8e8f0", { emissive: new THREE.Color("#ffd38a"), emissiveIntensity: 0.4 });
    caixa(lodge, luz, 1.2, 1.1, 0.1, -1.8, 1.9, 2.55); caixa(lodge, luz, 1.2, 1.1, 0.1, 1.8, 1.9, 2.55);
    caixa(lodge, mat("#5a3a22"), 1.1, 2.1, 0.1, 0, 1.05, 2.55);
    lodge.position.set(-9, 0, 5); lodge.visible = !depois; g.add(lodge);
    const placa = criarQuadro(2.6, 0.9, (c, W, H) => { c.fillStyle = "#f2e6c8"; c.fillRect(0, 0, W, H); c.fillStyle = "#3a2210"; c.font = `bold ${H * 0.34}px Arial`; c.textAlign = "center"; c.fillText("SPIRIT LAKE", W / 2, H * 0.42); c.fillText("LODGE", W / 2, H * 0.82); }, "#5a3a22");
    placa.raiz.position.set(-5.4, 1.6, 8.6); placa.raiz.scale.setScalar(0.8); placa.raiz.visible = !depois; g.add(placa.raiz);
    const harry = criarBoneco(harryLook); g.add(harry.raiz);
    const vapor = pontos(900, 7, false); g.add(vapor.o);
    const calombo = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 20), mat("#7a6a58", { roughness: 0.95 }));
    calombo.position.set(0, 13.5, PICO_Z + 13); calombo.visible = false; g.add(calombo);
    const blocos = Array.from({ length: 46 }, (_, i) => { const m = new THREE.Mesh(new THREE.DodecahedronGeometry(1, 0), mat(i % 4 === 0 ? "#e8ecf2" : ["#7a6a58", "#6a5c4c", "#8a7a68"][i % 3], { roughness: 0.95 })); m.visible = false; g.add(m); return m; });
    return { g, harry, vapor, calombo, blocos, alt };
  };
  type Ext = ReturnType<typeof exterior>;
  const posVapor = (e: Ext, t: number, forca: number, depois = false) => {
    const v = e.vapor, topo = depois ? 29.4 : 31;
    for (let i = 0; i < v.n; i++) {
      const on = i / v.n < forca;
      const f = (t * 0.16 + rnd(i * 5)) % 1;
      const ang = rnd(i * 3) * 6.283, rr = rnd(i * 7) * (1 + f * 5);
      v.p.setXYZ(i, on ? Math.cos(ang) * rr + f * 6 : 0, on ? topo - 1 + f * 22 : -1000, on ? PICO_Z + Math.sin(ang) * rr : 0);
      const c = 0.78 - f * 0.25 + rnd(i) * 0.06; v.c.setXYZ(i, c, c * 0.98, c * 0.95);
    }
    v.m.opacity = 0.5 + 0.3 * forca; v.p.needsUpdate = v.c.needsUpdate = true;
  };

  const e0 = exterior(0, false), e1 = exterior(1, false), e2 = exterior(2, false), e6 = exterior(6, false, 120);
  const e9 = exterior(9, false, 120), e10 = exterior(10, false, 120), e11 = exterior(11, true, 40), e12 = exterior(12, true, 0), e13 = exterior(13, true, 0), e14 = exterior(14, false);
  const abertura = (e: Ext, t: number) => {
    e.harry.raiz.position.set(3, 0, 10); e.harry.raiz.rotation.y = 0;
    e.harry.aplicar({ t, emocao: "bravo", bracoE: -0.3, bracoD: -0.3, olharX: 0, boca: 0 });
    posVapor(e, t, 0.35);
  };

  // calendário (cena 2)
  const cal = quadroDigital(5.6, 3.2);
  cal.raiz.position.set(0, 4.2, 6); e2.g.add(cal.raiz);
  const desenhaCal = (ano: number, anos: number | null) => {
    const { g, W, H } = cal;
    g.fillStyle = "#fbf7ee"; g.fillRect(0, 0, W, H);
    g.fillStyle = "#d23a2a"; g.fillRect(0, 0, W, H * 0.2);
    g.fillStyle = "#fff"; g.font = `bold ${H * 0.13}px Arial`; g.textAlign = "center"; g.fillText("MONTE SANTA HELENA", W / 2, H * 0.15);
    g.fillStyle = "#1a1a1a"; g.font = `bold ${H * 0.44}px Arial`; g.fillText(String(ano), W / 2, H * 0.68);
    g.fillStyle = "#d23a2a"; g.font = `bold ${H * 0.14}px Arial`; g.fillText(anos === null ? "O VULCÃO ACORDA" : `DORMIU ${anos} ANOS`, W / 2, H * 0.9);
    cal.atualizar();
  };

  // ================= 3: evacuação =================
  const g3 = cenas[3];
  caixa(g3, mat("#5a7a3a"), 120, 0.2, 60, 0, -0.1, 0);
  caixa(g3, mat("#3a3d44", { roughness: 0.9 }), 120, 0.15, 7, 0, 0.05, 0);
  for (let i = 0; i < 14; i++) caixa(g3, mat("#e8e0c0"), 2, 0.04, 0.3, -52 + i * 8, 0.16, 0);
  const carros3 = [0, 1, 2, 3].map((i) => { const c = criarCarro({ cor: ["#e2b23a", "#c8202c", "#2f5cff", "#efe6d2"][i] }); c.g.scale.setScalar(0.16); c.g.rotation.y = Math.PI / 2; c.g.position.set(-20 + i * 9, 0, 1.6); g3.add(c.g); return c; });
  const multi3 = criarMultidao(18, ["#6d7fa8", "#a8505a", "#7a8a4a", "#c9a46a", "#5a6a8a"], ["#e8b89a", "#c98a5e", "#a86d48", "#f0c8a8"]); g3.add(multi3.raiz);
  const aviso = criarQuadro(3.2, 1.6, (c, W, H) => { c.fillStyle = "#d23a2a"; c.fillRect(0, 0, W, H); c.fillStyle = "#fff"; c.font = `bold ${H * 0.34}px Arial`; c.textAlign = "center"; c.fillText("EVACUAÇÃO", W / 2, H * 0.48); c.font = `bold ${H * 0.22}px Arial`; c.fillText("ÁREA DE RISCO", W / 2, H * 0.82); }, "#3a1a14");
  aviso.raiz.position.set(-3.5, 2.6, -3); g3.add(aviso.raiz);
  for (let i = 0; i < 12; i++) { const a = new THREE.Mesh(new THREE.ConeGeometry(2.4, 8 + rnd(i) * 4, 8), mat("#3a6a3a")); a.position.set(-30 + i * 6, 5, -14 - rnd(i * 2) * 6); g3.add(a); }

  // ================= 4: porão (a cama) =================
  const g4 = cenas[4];
  caixa(g4, mat("#6e5844", { roughness: 0.9 }), 30, 0.2, 20, 0, -0.1, 0);
  caixa(g4, mat("#8a6a5a"), 30, 8, 0.3, 0, 4, -5); caixa(g4, mat("#7a5a4a"), 0.3, 8, 20, -9, 4, 0); caixa(g4, mat("#7a5a4a"), 0.3, 8, 20, 9, 4, 0);
  caixa(g4, mat("#4a3322"), 30, 0.4, 20, 0, 8, 0);
  const cama = new THREE.Group();
  caixa(cama, mat("#5a3a22"), 4.4, 0.5, 2.2, 0, 0.45, 0); caixa(cama, mat("#e8e4d8"), 4.2, 0.35, 2.0, 0, 0.9, 0); caixa(cama, mat("#b34a2a"), 2.6, 0.12, 2.05, 0.7, 1.12, 0); caixa(cama, mat("#ffffff"), 0.9, 0.25, 1.4, -1.6, 1.15, 0);
  g4.add(cama);
  caixa(g4, mat("#a8845a"), 1.6, 1.6, 1.6, -6, 1, -3); caixa(g4, mat("#a8845a"), 1.6, 1.6, 1.6, 6, 1.2, -3.6);
  const lamp4 = new THREE.PointLight("#ffb46a", 40, 22, 1.5); lamp4.position.set(0, 6.5, 1); g4.add(lamp4);
  const bulbo4 = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 8), new THREE.MeshBasicMaterial({ color: "#ffe2a8" })); bulbo4.position.set(0, 6.5, 1); g4.add(bulbo4);
  const h4 = criarBoneco(harryLook); g4.add(h4.raiz);

  // ================= 5 e 8: corte do vulcão =================
  const forma = (pts: number[][]) => { const s = new THREE.Shape(); pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); return s; };
  const corte = (k: number) => {
    const g = cenas[k];
    const fundo = new THREE.Mesh(new THREE.PlaneGeometry(120, 80), mat("#bcd4ea", { roughness: 1 })); fundo.position.set(0, 8, -12); g.add(fundo);
    const bloco = new THREE.Mesh(new THREE.ExtrudeGeometry(forma([[-26, 0], [-9, 11], [-3, 13.2], [3, 13.2], [9, 11], [26, 0], [26, -14], [-26, -14]]), { depth: 5, bevelEnabled: false }), mat("#8a6a4a", { roughness: 0.95 })); bloco.position.z = -5; g.add(bloco);
    ([[-14, -9, "#6a4a32"], [-9, -4.5, "#7e5c3e"], [-4.5, -0.2, "#947250"]] as [number, number, string][]).forEach(([y0, y1, c]) => caixa(g, mat(c, { roughness: 0.95 }), 52, y1 - y0, 0.05, 0, (y0 + y1) / 2, 0.02));
    const cobertura = new THREE.Mesh(new THREE.ShapeGeometry(forma([[-26, 0], [-9, 11], [-3, 13.2], [3, 13.2], [9, 11], [26, 0], [26, -0.2], [-26, -0.2]])), mat("#7b746b", { roughness: 0.95 })); cobertura.position.z = 0.03; g.add(cobertura);
    const neve = new THREE.Mesh(new THREE.ShapeGeometry(forma([[-5, 12.4], [-3, 13.2], [3, 13.2], [5, 12.4], [7.2, 11.8], [-7.2, 11.8]])), mat("#eef1f6")); neve.position.z = 0.05; g.add(neve);
    const camara = new THREE.Mesh(new THREE.CircleGeometry(1, 40), new THREE.MeshStandardMaterial({ color: "#ff5a10", emissive: new THREE.Color("#ff4a00"), emissiveIntensity: 1.2 })); camara.scale.set(8, 3.6, 1); camara.position.set(0, -9.5, 0.1); g.add(camara);
    const duto = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1), new THREE.MeshStandardMaterial({ color: "#ff7a1a", emissive: new THREE.Color("#ff5a00"), emissiveIntensity: 1.1 })); duto.position.z = 0.1; g.add(duto);
    const bolhas = pontos(260, 0.5, true); g.add(bolhas.o);
    const calombo = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), mat("#7a6a58", { roughness: 0.95 })); calombo.position.set(10.4, 10.1, 0.1); g.add(calombo);
    const setas = [0, 1, 2].map(() => { const s = new THREE.Mesh(new THREE.ConeGeometry(0.7, 1.6, 12), new THREE.MeshBasicMaterial({ color: "#ff3b3b" })); s.rotation.z = -Math.PI / 2 - 0.6; g.add(s); return s; });
    return { g, camara, duto, bolhas, calombo, setas };
  };
  const c5 = corte(5), c8 = corte(8);
  const gauge = quadroDigital(5.5, 4);
  gauge.raiz.position.set(-14.5, 5.5, 0.6); cenas[8].add(gauge.raiz);
  const desenhaGauge = (p: number) => {
    const { g, W, H } = gauge;
    g.fillStyle = "#14171d"; g.fillRect(0, 0, W, H);
    g.lineWidth = H * 0.1;
    const cx = W / 2, cy = H * 0.72, r = H * 0.46;
    for (let i = 0; i < 40; i++) { const a0 = Math.PI + (i / 40) * Math.PI, a1 = Math.PI + ((i + 1) / 40) * Math.PI; g.strokeStyle = `hsl(${120 - 120 * (i / 40)},85%,50%)`; g.beginPath(); g.arc(cx, cy, r, a0, a1 + 0.01); g.stroke(); }
    const a = Math.PI + Math.min(1, p) * Math.PI; g.strokeStyle = "#fff"; g.lineWidth = H * 0.045; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * r * 0.9, cy + Math.sin(a) * r * 0.9); g.stroke();
    g.fillStyle = "#fff"; g.beginPath(); g.arc(cx, cy, H * 0.05, 0, 7); g.fill();
    g.font = `bold ${H * 0.14}px Arial`; g.textAlign = "center"; g.fillText("PRESSÃO", cx, H * 0.97);
    gauge.atualizar();
  };

  // ================= 7: refrigerante x magma =================
  const g7 = cenas[7];
  caixa(g7, mat("#f0e8d8"), 40, 0.2, 30, 0, -0.1, 0);
  caixa(g7, mat("#3a8fb0"), 40, 16, 0.3, 0, 8, -5);
  const garrafa = new THREE.Group();
  const vid = () => new THREE.MeshStandardMaterial({ color: "#cfe8e0", transparent: true, opacity: 0.35, roughness: 0.1 });
  const vidro = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 2.6, 24), vid()); vidro.position.y = 1.3; garrafa.add(vidro);
  const gargalo = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.5, 0.7, 20), vid()); gargalo.position.y = 2.9; garrafa.add(gargalo);
  const liquido = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 2.0, 24), mat("#3a1608", { roughness: 0.3 })); liquido.position.y = 1.05; garrafa.add(liquido);
  const tampa = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.18, 16), mat("#d23a2a")); tampa.position.y = 3.35; garrafa.add(tampa);
  const rotulo = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 0.8, 24, 1, true), new THREE.MeshStandardMaterial({ color: "#d23a2a", side: THREE.DoubleSide })); rotulo.position.y = 1.2; garrafa.add(rotulo);
  g7.add(garrafa);
  const bolhasG = pontos(120, 0.22, true); g7.add(bolhasG.o);
  const spray = pontos(300, 0.3, false); g7.add(spray.o);
  const magma = new THREE.Mesh(new THREE.SphereGeometry(1.15, 32, 24), new THREE.MeshStandardMaterial({ color: "#ff5a10", emissive: new THREE.Color("#ff3d00"), emissiveIntensity: 1.1, roughness: 0.4 })); g7.add(magma);
  const bolhasM = pontos(160, 0.26, true); g7.add(bolhasM.o);
  const h7 = criarBoneco({ pele: "#c98a5e", roupa: "#2f8f5a", roupa2: "#1a5a38", calca: "#3d4049", cabelo: "#2a1a10" }); g7.add(h7.raiz);

  // ================= 9: relógio 8:32 =================
  const rel = quadroDigital(5.6, 3);
  rel.raiz.position.set(0, 3.2, 12.5); e9.g.add(rel.raiz);
  const desenhaRel = (p: number) => {
    const { g, W, H } = rel;
    g.fillStyle = "#101319"; g.fillRect(0, 0, W, H);
    g.fillStyle = "#ffd23f"; g.font = `bold ${H * 0.16}px Arial`; g.textAlign = "center"; g.fillText("18 DE MAIO DE 1980", W / 2, H * 0.22);
    g.fillStyle = "#ff3b3b"; g.font = `bold ${H * 0.52}px Arial`; g.fillText(p >= 1 ? "8:32" : "8:31", W / 2, H * 0.76);
    g.fillStyle = "#fff"; g.font = `bold ${H * 0.12}px Arial`; g.fillText(p >= 1 ? "TREMOR!" : "domingo", W / 2, H * 0.94);
    rel.atualizar();
  };

  // ================= 12: Pão de Açúcar =================
  const pao = new THREE.Group();
  const granito = new THREE.Mesh(new THREE.SphereGeometry(1, 36, 24, 0, Math.PI * 2, 0, Math.PI / 2), mat("#b8b0a4", { roughness: 0.85 })); granito.scale.set(3.2, 4.55, 2.6); pao.add(granito);
  const verde = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2.4), mat("#4a7a3a")); verde.scale.set(3.25, 1.4, 2.65); verde.position.y = -0.05; pao.add(verde);
  e12.g.add(pao);
  const fantasma = new THREE.Mesh(new THREE.ConeGeometry(14, 4.6, 24, 1, true), new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.3, side: THREE.DoubleSide, depthWrite: false }));
  fantasma.position.set(0, 29.4 + 2.3, PICO_Z); e12.g.add(fantasma);

  // ================= 13: depois (cinza e o boné) =================
  const bone = new THREE.Group();
  const copa = new THREE.Mesh(new THREE.SphereGeometry(0.34, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat("#5f86bd")); bone.add(copa);
  const aba = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.04, 16, 1, false, 0, Math.PI), mat("#9ab0d0")); aba.position.set(0, 0.02, 0.28); bone.add(aba);
  bone.position.set(2, 0.3, 14); bone.rotation.set(0.1, 0.5, 0.15); e13.g.add(bone);
  const monte13 = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), mat("#8b8782", { roughness: 1 })); monte13.scale.set(5, 1.6, 4); monte13.position.set(-1, 0, 11); e13.g.add(monte13);
  const cinza = pontos(500, 0.5, false); e13.g.add(cinza.o);

  // ---------- 10 e 11: deslizamento e explosão lateral ----------
  const sopro = pontos(1100, 6, false); e11.g.add(sopro.o);
  const miolo = pontos(500, 5, true); e11.g.add(miolo.o);
  const poeira10 = pontos(600, 3.2, false); e10.g.add(poeira10.o);

  aplicarVisual3d(raiz, { alvo: [0, 1.5, 0], sol: [-12, 20, 14], area: 22 });

  const S0 = CENAS[9] + 2.65; // instante em que o lado da montanha se solta
  const bloco = (e: Ext, b: THREE.Mesh, i: number, t: number) => {
    const f = Math.max(0, t - S0 - rnd(i) * 0.15);
    const x = (rnd(i * 3) - 0.5) * 14 + (rnd(i * 5) - 0.5) * f * 4, z = Math.min(PICO_Z + 9 + rnd(i * 7) * 9 + f * 5 + f * f * 2, 70);
    const tam = 0.9 + rnd(i * 11) * 1.6;
    b.position.set(x, Math.max(e.alt(x, Math.min(z, 20)), 0) + tam * 0.7 + (f < 0.4 ? 6 * (1 - f / 0.4) : 0) + Math.abs(Math.sin(f * 5 + i)) * 0.6, z);
    b.scale.set(tam, tam * 0.8, tam); b.rotation.set(f * 3 + i, f * 2, 0);
  };

  // ================= animação =================
  const atualizar = (t: number) => {
    const k = cenaEm(t);
    cenas.forEach((g, i) => { g.visible = i === k; });
    const ox = X(k);
    sol.target.position.set(ox, 1, -20); sol.position.set(ox - 14, 26, 16);
    hemi.intensity = k === 4 ? 0.5 : 1.1;
    sol.intensity = k === 4 ? 0.2 : k === 13 ? 0.9 : EXTERIORES.includes(k) ? 2.4 : 1.8;
    [e1, e2, e6, e9, e10, e11, e12, e13].forEach((e) => { e.harry.raiz.visible = e === e1 || e === e2; });

    if (k === 0) abertura(e0, t);
    if (k === 14) abertura(e14, t);
    if (k === 1) {
      const u = t - CENAS[1];
      e1.harry.raiz.position.set(3.6, 0, 9.5); e1.harry.raiz.rotation.y = -0.45;
      e1.harry.aplicar({ t, emocao: "neutro", bracoD: -2.6 + Math.sin(t * 7) * 0.4, abreD: 0.4, olharX: 0.2 });
      posVapor(e1, t, 0.3 + 0.1 * u);
    }
    if (k === 2) {
      const u = t - CENAS[2];
      const ano = Math.round(1857 + 123 * sm(u, 2.6, 3.8));
      desenhaCal(u < 2.4 ? 1980 : ano, u < 2.4 ? null : ano >= 1980 ? 123 : ano - 1857);
      cal.raiz.visible = u < 1.7 || u > 2.6;
      e2.harry.raiz.position.set(3.4, 0, 10); e2.harry.aplicar({ t, emocao: u > 1.7 ? "surpreso" : "neutro", olharY: 0.3 });
      posVapor(e2, t, 0.4 + 0.6 * sm(u, 1.6, 2.4));
    }
    if (k === 3) {
      const u = t - CENAS[3];
      carros3.forEach((c, i) => { c.g.position.x = -20 + i * 9 + u * 9; c.rodas.forEach((r) => { r.gira.rotation.x = u * 8; }); });
      multi3.atualizar((i) => [-10 + (i % 9) * 2.4 + u * 1.5, 4 + Math.floor(i / 9) * 1.8 + rnd(i) * 0.6, 0.5, Math.abs(Math.sin(t * 7 + i)) * 0.07, 0]);
    }
    if (k === 4) {
      const u = t - CENAS[4];
      cama.position.set(-5.5 + 5.5 * sm(u, 0, 1.0), 0, 1.5);
      h4.raiz.position.set(2.4, 0, 3); h4.raiz.rotation.y = -0.3;
      h4.aplicar({ t, emocao: "bravo", bracoE: -0.9, bracoD: -0.9, abreE: 0.6, abreD: 0.6, olharX: -0.2 });
      lamp4.intensity = 38 + Math.sin(t * 9) * 3;
    }
    if (k === 5 || k === 8) {
      const c = k === 5 ? c5 : c8, u = t - CENAS[k];
      const sobe = k === 5 ? sm(u, 0.2, 3.0) : 1;
      const topoMagma = -8 + sobe * 21.2;
      c.duto.scale.set(1, topoMagma + 8, 1); c.duto.position.set(0, (topoMagma - 8) / 2, 0.1);
      c.camara.scale.set(8 + Math.sin(t * 4) * 0.2, 3.6 + Math.sin(t * 4) * 0.1, 1);
      const infla = k === 5 ? sm(u, 2.0, 3.6) * 0.55 : 0.55 + sm(u, 0, 3.7) * 0.35;
      c.calombo.scale.set(0.2 + infla * 3.6, 0.2 + infla * 3.0, 0.2 + infla * 2.6);
      c.calombo.position.set(9.6 + infla * 1.2, 10.4 - infla * 0.4, 0.1);
      for (let i = 0; i < c.bolhas.n; i++) {
        const f = (t * (k === 5 ? 0.5 : 0.9) + rnd(i * 3)) % 1;
        c.bolhas.p.setXYZ(i, (rnd(i) - 0.5) * 1.2 + Math.sin(f * 14 + i) * 0.15, -9 + f * (topoMagma + 9), 0.4);
        c.bolhas.c.setXYZ(i, 1, 0.85 - f * 0.2, 0.4);
      }
      c.bolhas.p.needsUpdate = c.bolhas.c.needsUpdate = true;
      c.setas.forEach((s, i) => { const on = k === 8 ? janela(u, 0.2 + i * 0.3, 0.6 + i * 0.3, 3.7, 3.8) : 0; const p = (t * 1.6 + i * 0.33) % 1; s.visible = on > 0.05; s.position.set(7 + p * 2.5 + i * 0.8, 6.2 + i * 1.9 - p * 0.6, 0.6); s.scale.setScalar(0.7 + on * 0.5); });
      if (k === 8) desenhaGauge(0.45 + 0.5 * sm(u, 0.2, 3.7) + 0.01 * Math.sin(t * 20));
    }
    if (k === 6) {
      const u = t - CENAS[6];
      e6.calombo.visible = true;
      const cr = sm(u, 0, 3.6);
      e6.calombo.scale.set(1 + cr * 7, 1 + cr * 6, 1 + cr * 5);
      e6.calombo.position.set(0, 13 + cr * 1.4, PICO_Z + 12 + cr * 2.4);
      posVapor(e6, t, 0.45);
    }
    if (k === 7) {
      const u = t - CENAS[7];
      const shake = sm(u, 1.7, 2.1) * (1 - sm(u, 2.7, 2.75));
      const popped = u > 2.68;
      magma.position.set(2.2, 1.3 + Math.sin(t * 3) * 0.08, 0); magma.scale.setScalar(1 + 0.05 * Math.sin(t * 6));
      for (let i = 0; i < bolhasM.n; i++) { const f = (t * 0.7 + rnd(i * 3)) % 1; const a = rnd(i) * 6.283, r = Math.sqrt(rnd(i * 5)); bolhasM.p.setXYZ(i, 2.2 + Math.cos(a) * r * 0.85, 0.4 + f * 2.1, Math.sin(a) * r * 0.85 + 0.2); bolhasM.c.setXYZ(i, 1, 0.95, 0.8); }
      bolhasM.p.needsUpdate = bolhasM.c.needsUpdate = true;
      const gx = -1.8 + Math.sin(t * 24) * 0.12 * shake, gy = 0.2 + Math.abs(Math.sin(t * 24)) * 0.35 * shake + 0.9 * sm(u, 1.7, 2.0) * (1 - sm(u, 2.7, 2.75));
      garrafa.position.set(gx, gy, 0.3); garrafa.rotation.z = Math.sin(t * 24) * 0.12 * shake;
      tampa.visible = !popped; tampa.position.set(0, 3.35, 0);
      for (let i = 0; i < bolhasG.n; i++) { const f = (t * (0.3 + 1.6 * shake) + rnd(i * 3)) % 1; bolhasG.p.setXYZ(i, gx + (rnd(i) - 0.5) * 0.7, gy + 0.3 + f * 2.1, 0.3 + (rnd(i * 7) - 0.5) * 0.6); bolhasG.c.setXYZ(i, 1, 1, 1); }
      bolhasG.p.needsUpdate = bolhasG.c.needsUpdate = true;
      for (let i = 0; i < spray.n; i++) { const s = u - 2.68, f = Math.max(0, s - rnd(i) * 0.3); const on = s > 0 && f < 1.2; const a = rnd(i * 3) * 6.283, v = 2 + rnd(i * 5) * 4; spray.p.setXYZ(i, on ? gx + Math.cos(a) * v * f * 0.5 : 0, on ? gy + 3.4 + v * f * 1.3 - 6 * f * f : -1000, on ? 0.3 + Math.sin(a) * v * f * 0.4 : 0); spray.c.setXYZ(i, 0.65, 0.4, 0.22); }
      spray.p.needsUpdate = spray.c.needsUpdate = true;
      h7.raiz.position.set(-0.4, 0, -1.6); h7.raiz.rotation.y = 0.3;
      h7.aplicar({ t, emocao: shake > 0.5 || popped ? "surpreso" : "feliz", bracoE: -1.5 - shake * 0.4, bracoD: -1.5 - shake * 0.4, abreE: -0.2, abreD: -0.2 });
    }
    if (k === 9) {
      const u = t - CENAS[9];
      desenhaRel(sm(u, 0.9, 1.2));
      rel.raiz.visible = u < 1.7;
      const rach = sm(u, 1.7, 2.7);
      const solto = t > S0;
      e9.calombo.visible = !solto;
      e9.calombo.scale.set(8 + rach * 0.6, 7 + rach * 0.5, 6); e9.calombo.position.set(0, 14.4, PICO_Z + 14.4 + rach * 0.8);
      posVapor(e9, t, 0.5 + 0.4 * rach);
      e9.blocos.forEach((b, i) => { b.visible = solto; if (solto) bloco(e9, b, i, t); });
    }
    if (k === 10) {
      e10.calombo.visible = false;
      e10.blocos.forEach((b, i) => { b.visible = true; bloco(e10, b, i, t); });
      for (let i = 0; i < poeira10.n; i++) {
        const f = (t * 0.5 + rnd(i * 3)) % 1, zz = PICO_Z + 12 + rnd(i) * 14 + (t - S0) * 6 + (rnd(i * 5) - 0.5) * 10;
        poeira10.p.setXYZ(i, (rnd(i * 7) - 0.5) * 24, 1 + f * 7 + rnd(i * 9) * 2, Math.min(zz, 70)); poeira10.c.setXYZ(i, 0.7, 0.64, 0.56);
      }
      poeira10.p.needsUpdate = poeira10.c.needsUpdate = true;
      posVapor(e10, t, 0.7);
    }
    if (k === 11) {
      const s = Math.max(0, t - CENAS[11]);
      for (let i = 0; i < sopro.n; i++) {
        const a = (rnd(i * 3) - 0.5) * 2.4, up = rnd(i * 5) * 0.5, v = 14 + rnd(i * 7) * 12;
        const f = s * v * (0.7 + 0.3 * rnd(i * 11));
        const x = Math.sin(a) * f * 1.1, z = PICO_Z + 8 + Math.cos(a) * f;
        sopro.p.setXYZ(i, x, Math.max(0, e11.alt(x, Math.min(z, 18))) + 2 + up * f * 0.35 + f * 0.05, z);
        const c = 0.38 + rnd(i) * 0.2; sopro.c.setXYZ(i, c, c * 0.95, c * 0.9);
      }
      sopro.p.needsUpdate = sopro.c.needsUpdate = true; sopro.m.opacity = 0.85;
      for (let i = 0; i < miolo.n; i++) {
        const a = (rnd(i * 3) - 0.5) * 2.0, v = 10 + rnd(i * 7) * 8, f = s * v;
        miolo.p.setXYZ(i, Math.sin(a) * f * 0.7, 8 + rnd(i * 5) * 5 + f * 0.1, PICO_Z + 8 + Math.cos(a) * f); miolo.c.setXYZ(i, 1, 0.45 + rnd(i) * 0.3, 0.12);
      }
      miolo.p.needsUpdate = miolo.c.needsUpdate = true; miolo.m.opacity = Math.max(0, 1 - s * 0.25);
      posVapor(e11, t, 1, true);
    }
    if (k === 12) {
      const u = t - CENAS[12];
      const cai = sm(u, 1.7, 2.7);
      pao.position.set(0, 29.4 + (1 - cai) * 11, PICO_Z + 0.5); pao.rotation.y = 0.4;
      fantasma.visible = u < 2.8;
      posVapor(e12, t, 0.08, true);
    }
    if (k === 13) {
      for (let i = 0; i < cinza.n; i++) { const f = (t * 0.12 + rnd(i)) % 1; cinza.p.setXYZ(i, -12 + rnd(i * 3) * 24 + Math.sin(t + i) * 0.4, 14 - f * 14, 4 + rnd(i * 5) * 18); const c = 0.55 + rnd(i * 7) * 0.2; cinza.c.setXYZ(i, c, c, c * 0.97); }
      cinza.p.needsUpdate = cinza.c.needsUpdate = true;
      posVapor(e13, t, 0.4, true);
    }
  };
  return { raiz, atualizar };
};
