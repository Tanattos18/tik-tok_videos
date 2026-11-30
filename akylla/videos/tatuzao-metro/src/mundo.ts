import * as THREE from "three";
import { criarBoneco, criarMultidao, criarQuadro } from "../../../base/kit/boneco3d";
import { liso } from "../../../base/mat";
import { aplicarVisual3d } from "../../../base/visual3d";
import { CENAS, cenaEm, fala } from "./tempo";

// Tatuzão: Marc Brunel, o verme que come navios e o escudo do túnel sob o Tâmisa até o tatuzão de São Paulo.
// Cada cena é um grupo longe dos outros (x = 400·k); só a da vez fica visível. Tudo deriva de t.
export const X = (k: number) => k * 400;
const mat = (cor: string, o: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color: cor, roughness: 0.6, ...o });
const caixa = (pai: THREE.Object3D, m: THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number) => {
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); pai.add(b); return b;
};
const cil = (pai: THREE.Object3D, m: THREE.Material, r: number, h: number, x: number, y: number, z: number, seg = 32) => {
  const b = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg), m); b.position.set(x, y, z); pai.add(b); return b;
};
const rnd = (s: number) => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const texPonto = (() => { let t: THREE.Texture | null = null; return () => { if (t) return t; const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d")!; const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, "rgba(255,255,255,1)"); r.addColorStop(0.4, "rgba(255,255,255,.6)"); r.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = r; g.fillRect(0, 0, 64, 64); t = new THREE.CanvasTexture(c); return t; }; })();
const pontos = (n: number, tam: number, aditivo = true) => {
  const geo = new THREE.BufferGeometry();
  const p = new THREE.BufferAttribute(new Float32Array(n * 3), 3), c = new THREE.BufferAttribute(new Float32Array(n * 3), 3);
  geo.setAttribute("position", p); geo.setAttribute("color", c);
  const m = new THREE.PointsMaterial({ size: tam, map: texPonto(), vertexColors: true, transparent: true, depthWrite: false, blending: aditivo ? THREE.AdditiveBlending : THREE.NormalBlending });
  const o = new THREE.Points(geo, m); o.frustumCulled = false;
  return { o, p, c, n, m };
};
const ACO = () => mat("#aab2bd", { metalness: 0.9, roughness: 0.3 });
const vidro = (cor: string, op = 0.45) => mat(cor, { transparent: true, opacity: op, roughness: 0.2, depthWrite: false, side: THREE.DoubleSide });
const texto = (w: number, h: number, linhas: { t: string; cor?: string; tam: number; y: number }[], fundo: string, moldura = "#5a3c24") =>
  criarQuadro(w, h, (c, W, H) => { c.fillStyle = fundo; c.fillRect(0, 0, W, H); c.textAlign = "center"; c.textBaseline = "middle"; linhas.forEach((l) => { c.fillStyle = l.cor ?? "#111"; c.font = `bold ${H * l.tam}px Arial`; c.fillText(l.t, W / 2, H * l.y); }); }, moldura);

// Verme-do-mar (Teredo): cabeça dura cinza com dentinhos, corpo claro em gomos. Cabeça em x=0, corpo para -x.
const verme = (esc = 1, n = 9) => {
  const g = new THREE.Group();
  const segs: THREE.Mesh[] = [];
  for (let i = 0; i < n; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.2 - i * 0.008, 14, 10), mat(i % 2 ? "#e2d2a8" : "#efe3c4", { roughness: 0.5 })); g.add(s); segs.push(s); }
  const cabeca = new THREE.Mesh(new THREE.SphereGeometry(0.27, 18, 14), mat("#5a6068", { metalness: 0.7, roughness: 0.35 })); cabeca.scale.set(1.1, 1, 1); g.add(cabeca);
  [-1, 1].forEach((s) => { const d = caixa(g, mat("#d8dde4", { metalness: 0.9, roughness: 0.2 }), 0.12, 0.05, 0.05, 0.27, s * 0.09, 0.04); d.rotation.z = -s * 0.2; });
  [-1, 1].forEach((s) => {
    const o = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), new THREE.MeshBasicMaterial({ color: "#fff" })); o.position.set(0.12, 0.12, s * 0.15); g.add(o);
    const p = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 6), new THREE.MeshBasicMaterial({ color: "#111" })); p.position.set(0.16, 0.12, s * 0.15); g.add(p);
  });
  const atualizar = (t: number) => segs.forEach((s, i) => { s.position.set(-0.3 - i * 0.27, Math.sin(t * 7 - i * 0.8) * 0.07, 0); });
  atualizar(0); g.scale.setScalar(esc);
  return { g, atualizar };
};

// Tatuzão (eixo em z, frente em +z, raio 3): casco de aço, roda de corte que gira, vagões azuis atrás.
const tatuzao = () => {
  const g = new THREE.Group();
  const casco = new THREE.Mesh(new THREE.CylinderGeometry(3, 3, 8, 40), mat("#cfd5dd", { metalness: 0.8, roughness: 0.35 })); casco.rotation.x = Math.PI / 2; g.add(casco);
  const faixa = new THREE.Mesh(new THREE.CylinderGeometry(3.03, 3.03, 0.6, 40), mat("#e8a317", { roughness: 0.5 })); faixa.rotation.x = Math.PI / 2; faixa.position.z = 2.6; g.add(faixa);
  const roda = new THREE.Group(); roda.position.z = 4.2; g.add(roda);
  const lar = mat("#e8761c", { roughness: 0.45, metalness: 0.3 }), dente = mat("#2a2d33", { metalness: 0.9, roughness: 0.3 });
  roda.add(new THREE.Mesh(new THREE.TorusGeometry(2.95, 0.25, 12, 48), lar));
  for (let i = 0; i < 6; i++) {
    const b = new THREE.Group(); b.rotation.z = (i * Math.PI) / 3; roda.add(b);
    caixa(b, lar, 0.7, 2.9, 0.35, 0, 1.5, 0);
    for (let j = 0; j < 4; j++) caixa(b, dente, 0.35, 0.22, 0.3, 0, 0.5 + j * 0.7, 0.28);
  }
  cil(roda, mat("#2a2d33", { metalness: 0.8 }), 0.6, 0.5, 0, 0, 0.1).rotation.x = Math.PI / 2;
  [0, 1, 2].forEach((i) => { caixa(g, mat(i === 0 ? "#3b6bff" : "#2d56d6"), 5, 4.4, 4.6, 0, -0.8, -7 - i * 5.2); caixa(g, mat("#ffd23f"), 5.1, 0.2, 4.7, 0, 1.5, -7 - i * 5.2); });
  caixa(g, mat("#555a63"), 0.3, 0.3, 40, 0, -3.1, -8);
  return { g, roda };
};

// Segmento de anel de concreto: arco de cilindro aberto, eixo em z
const segmento = (r: number, l: number, i: number, n: number, cor: string) => {
  const dt = (Math.PI * 2) / n;
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, l, 6, 1, true, i * dt + 0.02, dt - 0.04), mat(cor, { roughness: 0.85, side: THREE.DoubleSide }));
  m.rotation.x = Math.PI / 2;
  const g = new THREE.Group(); g.add(m);
  return g;
};
const tubo = (r: number, l: number, cor: string) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, l, 40, 1, true), mat(cor, { roughness: 0.85, side: THREE.DoubleSide })); m.rotation.x = Math.PI / 2; return m; };

export const construirMundo = () => {
  const raiz = new THREE.Group();
  const cenas: THREE.Group[] = CENAS.map((_, k) => { const g = new THREE.Group(); g.position.x = X(k); raiz.add(g); return g; });
  const hemi = new THREE.HemisphereLight("#fff0dc", "#4a3a30", 1.2);
  const sol = new THREE.DirectionalLight("#fff2dc", 2.3);
  sol.castShadow = true;
  raiz.add(hemi, sol, sol.target);
  const pele = ["#f0c8a8", "#c98a5e", "#a86d48", "#e8b89a"];
  const brunel = () => criarBoneco({ pele: pele[0], roupa: "#3a3f55", roupa2: "#222", calca: "#4a4036", chapeu: "fedora", corChapeu: "#2a2a30", cabelo: "#c9c9c9", gravata: "#a8505a" });
  const isambard = () => criarBoneco({ pele: pele[3], roupa: "#6b3a2a", roupa2: "#222", calca: "#2a2a30", chapeu: "fedora", corChapeu: "#3a2a22", cabelo: "#2a1a10", bigode: "#2a1a10" });
  const operario = (i: number) => criarBoneco({ pele: pele[i % 4], roupa: ["#8a7a5a", "#5a6a7a", "#7a5a4a"][i % 3], calca: "#3d4049", chapeu: i % 2 ? "capacete" : "bone", corChapeu: i % 2 ? "#e8b413" : "#6b5a46", escala: 0.7 });

  const chao = (g: THREE.Group, cor: string, w = 60, d = 40) => caixa(g, mat(cor, { roughness: 0.85 }), w, 0.2, d, 0, -0.1, 0);

  // ---------- estaleiro de Londres (cenas 0, 1, 14, 15) ----------
  const estaleiro = (g: THREE.Group, furos = true) => {
    chao(g, "#8a7a62");
    caixa(g, mat("#3d7fb0", { roughness: 0.3 }), 60, 0.1, 18, 0, -0.05, -17);
    caixa(g, mat("#7a4a2a"), 16, 5, 4, 0, 2.7, -5);
    caixa(g, mat("#e8dcc0"), 16.05, 0.4, 4.05, 0, 3.6, -5);
    caixa(g, mat("#5a3a22"), 16, 0.4, 4.2, 0, 5.3, -5);
    [-4, 0, 4].forEach((x) => { cil(g, mat("#5a3c24"), 0.2, 11, x, 10.5, -5, 10); caixa(g, mat("#efe6cc"), 3, 4.5, 0.08, x, 9.5, -4.8); });
    if (furos) for (let i = 0; i < 14; i++) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), mat("#1a0f08")); f.scale.set(1, 1, 0.3); f.position.set(-3.6 + rnd(i) * 7.2, 1.6 + rnd(i * 3) * 2.2, -2.97); g.add(f); }
    for (let i = 0; i < 5; i++) cil(g, mat("#8a5a30"), 0.5, 1.0, 4 + i * 1.1, 0.5, 1.5 - (i % 2) * 1.2, 16);
    for (let i = 0; i < 18; i++) caixa(g, mat("#6b4a2b"), 40, 0.04, 0.05, 0, 0.01, -2 + i * 1.1);
  };
  const cena0 = (k: number) => {
    const g = cenas[k]; estaleiro(g);
    const b = brunel(); b.raiz.position.set(0, 0, 0.4); g.add(b.raiz);
    const tabua = caixa(g, mat("#8a5a30"), 2.6, 1.2, 0.5, 2.4, 1.0, 0.6); tabua.rotation.z = 0.12;
    caixa(g, mat("#5a3c24"), 3, 0.5, 1.2, 2.4, 0.25, 0.6);
    const v = verme(1.1); v.g.position.set(2.2, 1.65, 0.95); g.add(v.g);
    const furo = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), mat("#1a0f08")); furo.scale.set(1, 1, 0.3); furo.position.set(2.2, 1.55, 0.86); g.add(furo);
    return { g, b, v };
  };
  const c0 = cena0(0), c15 = cena0(15);

  // ---------- 1: estaleiro aberto, Brunel olha o casco furado ----------
  const g1 = cenas[1]; estaleiro(g1);
  const b1 = brunel(); b1.raiz.position.set(-1.6, 0, 0.4); g1.add(b1.raiz);
  const lupa = new THREE.Group(); g1.add(lupa);
  lupa.add(new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.06, 8, 24), mat("#c9a35a", { metalness: 0.9 })));
  lupa.add(new THREE.Mesh(new THREE.CircleGeometry(0.38, 24), vidro("#cfe9ff", 0.3)));
  caixa(lupa, mat("#5a3c24"), 0.08, 0.6, 0.08, 0, -0.7, 0);

  // ---------- 2: o verme fura a madeira e forra o buraco ----------
  const g2 = cenas[2]; chao(g2, "#7a6a52", 40, 30);
  caixa(g2, mat("#8a5a30", { roughness: 0.8 }), 6.4, 3.2, 1.0, 0, 2, 0);
  for (let i = 0; i < 7; i++) caixa(g2, mat("#6e4524"), 6.4, 0.04, 0.02, 0, 0.6 + i * 0.45, 0.51);
  caixa(g2, mat("#1a0f08"), 6.4, 0.9, 0.2, 0, 2, 0.5);
  const v2 = verme(1.0); g2.add(v2.g);
  const forro = tubo(0.5, 1, "#f4f1e8"); forro.material = vidro("#f4f1e8", 0.5); forro.rotation.set(0, 0, Math.PI / 2); g2.add(forro);

  // ---------- 3: lousa com o desenho (cava + protege) ----------
  const g3 = cenas[3]; chao(g3, "#c9c0a8", 40, 30); caixa(g3, mat("#a89a7e"), 40, 14, 0.3, 0, 7, -6);
  const lousa = criarQuadro(4.6, 3.2, (c, W, H) => {
    c.fillStyle = "#1f3a2e"; c.fillRect(0, 0, W, H);
    c.strokeStyle = "#f4f1e8"; c.fillStyle = "#f4f1e8"; c.lineWidth = 8; c.lineCap = "round"; c.textAlign = "center";
    c.beginPath(); for (let i = 0; i <= 40; i++) { const x = W * 0.08 + (W * 0.55 * i) / 40; const y = H * 0.32 + Math.sin(i * 0.7) * 14; if (i) c.lineTo(x, y); else c.moveTo(x, y); } c.stroke();
    c.fillStyle = "#e8b413"; c.beginPath(); c.arc(W * 0.66, H * 0.32, 26, 0, 7); c.fill();
    c.fillStyle = "#f4f1e8"; c.font = `bold ${H * 0.11}px Arial`; c.fillText("VERME: CAVA E FORRA", W * 0.5, H * 0.55);
    c.strokeStyle = "#ffd23f"; c.lineWidth = 10; c.strokeRect(W * 0.15, H * 0.66, W * 0.7, H * 0.22);
    for (let i = 1; i < 4; i++) { c.beginPath(); c.moveTo(W * (0.15 + i * 0.175), H * 0.66); c.lineTo(W * (0.15 + i * 0.175), H * 0.88); c.stroke(); }
    c.fillStyle = "#ffd23f"; c.font = `bold ${H * 0.09}px Arial`; c.fillText("ESCUDO", W * 0.5, H * 0.97);
  }, "#6b4a2b");
  lousa.raiz.position.set(0.8, 3.4, -1.5); g3.add(lousa.raiz);
  const b3 = brunel(); b3.raiz.position.set(-2.4, 0, 0.5); g3.add(b3.raiz);
  const lamp3 = new THREE.Mesh(new THREE.SphereGeometry(0.3, 16, 12), new THREE.MeshBasicMaterial({ color: "#fff1a8" })); g3.add(lamp3);

  // ---------- 4: patente de 1818 ----------
  const g4 = cenas[4]; chao(g4, "#6b5a46", 40, 30); caixa(g4, mat("#8a6a4a"), 40, 14, 0.3, 0, 7, -6);
  const papel = texto(3.4, 4.4, [{ t: "PATENTE", tam: 0.075, y: 0.1, cor: "#3a2a1a" }, { t: "1818", tam: 0.15, y: 0.26, cor: "#a02a2a" }, { t: "ESCUDO DE TÚNEL", tam: 0.05, y: 0.92, cor: "#3a2a1a" }], "#efe3c4", "#5a3c24");
  papel.raiz.position.set(-0.4, 3.3, -1.5); g4.add(papel.raiz);
  const carimbo = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 0.12, 28), mat("#c8202c")); carimbo.rotation.x = Math.PI / 2; g4.add(carimbo);
  const b4 = brunel(); b4.raiz.position.set(2.4, 0, 0.5); g4.add(b4.raiz);

  // ---------- 5 e 6: corte do túnel sob o rio ----------
  const corte = (g: THREE.Group) => {
    const terra = mat("#7a5233", { roughness: 0.95 });
    caixa(g, terra, 8, 2.8, 5, 0, -1.6, 0);
    caixa(g, terra, 8, 1.2, 5, 0, 3.2, 0);
    caixa(g, terra, 1.4, 2.8, 5, -3.3, 1.2, 0); caixa(g, terra, 1.4, 2.8, 5, 3.3, 1.2, 0);
    caixa(g, mat("#2a2018"), 5.2, 2.8, 0.2, 0, 1.2, -2.5);
    caixa(g, mat("#8a7a62"), 5.2, 0.2, 5, 0, -0.1, 0);
    for (let i = 0; i < 6; i++) caixa(g, mat("#6a5a48"), 0.15, 2.8, 0.2, -2.3 + i * 0.9, 1.2, -2.38);
    caixa(g, vidro("#2f8fd0", 0.75), 8, 2.6, 5, 0, 5.1, 0);
    for (let i = 0; i < 5; i++) caixa(g, mat("#bfe6ff"), 6, 0.04, 0.05, 0, 6.42, -1.8 + i * 0.9);
    const barco = new THREE.Group(); g.add(barco);
    caixa(barco, mat("#7a4a2a"), 1.6, 0.5, 0.7, 0, 6.5, 0.5); cil(barco, mat("#5a3c24"), 0.06, 1.2, 0, 7.1, 0.5, 8);
    const escudo = new THREE.Group(); escudo.position.set(-2.3, 1.2, 0); g.add(escudo);
    const ferro = mat("#555a63", { metalness: 0.8, roughness: 0.4 });
    for (let i = 0; i < 4; i++) caixa(escudo, ferro, 0.15, 2.7, 0.15, 0, 0, -2.3 + i * 1.53);
    for (let j = 0; j < 3; j++) caixa(escudo, ferro, 0.18, 0.12, 4.6, 0, -1.2 + j * 1.2, 0);
    return { barco };
  };
  const g5 = cenas[5]; const k5 = corte(g5);
  const ops5 = [0, 1, 2].map((i) => { const o = operario(i); o.raiz.position.set(-1.4 + i * 1.3, 0, 0.6 - (i % 2) * 0.8); g5.add(o.raiz); return o; });
  const g6 = cenas[6]; const k6 = corte(g6);
  const agua6 = caixa(g6, vidro("#2f8fd0", 0.5), 5.2, 1, 2.2, 0, 0.4, -1.3); agua6.visible = false;
  caixa(g6, mat("#120c08"), 0.5, 0.2, 5, 0.8, 2.5, 0);
  const jato = pontos(90, 0.3, false); g6.add(jato.o);
  const ops6 = [0, 1].map((i) => { const o = operario(i + 1); o.raiz.position.set(-1.4 + i * 1.4, 0, 0.9); g6.add(o.raiz); return o; });
  const isa6 = isambard(); isa6.raiz.position.set(1.8, 0, 1.0); isa6.raiz.scale.setScalar(0.8); g6.add(isa6.raiz);
  const alerta6 = criarQuadro(1.4, 1.2, (c, W, H) => { c.fillStyle = "#c8202c"; c.fillRect(0, 0, W, H); c.fillStyle = "#fff"; c.font = `bold ${H * 0.9}px Arial`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("!", W / 2, H / 2); }, "#fff");
  alerta6.raiz.position.set(1.8, 3.0, 1.2); g6.add(alerta6.raiz);

  // ---------- 7: túnel aberto em 1843, povo passeando ----------
  const g7 = cenas[7];
  caixa(g7, mat("#8a7a62"), 7, 0.2, 60, 0, -0.1, -20);
  [-3.4, 3.4].forEach((x) => caixa(g7, mat("#9a4a30", { roughness: 0.9 }), 0.3, 6, 60, x, 3, -20));
  caixa(g7, mat("#9a4a30", { roughness: 0.9 }), 7, 0.3, 60, 0, 6, -20);
  for (let i = 0; i < 14; i++) {
    const z = 4 - i * 4;
    caixa(g7, mat("#d8c8a8"), 0.5, 6, 0.5, -3.3, 3, z); caixa(g7, mat("#d8c8a8"), 0.5, 6, 0.5, 3.3, 3, z); caixa(g7, mat("#d8c8a8"), 7, 0.5, 0.5, 0, 5.9, z);
    [-3, 3].forEach((x) => { const l = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), new THREE.MeshBasicMaterial({ color: "#ffe6a0" })); l.position.set(x, 4.2, z); g7.add(l); });
  }
  const povo = criarMultidao(26, ["#8a4a5a", "#4a6a8a", "#8a7a4a", "#5a8a6a", "#7a5a8a", "#a8603a"], pele);
  g7.add(povo.raiz);
  const faixa7 = criarQuadro(5, 1, (c, W, H) => { c.fillStyle = "#c8202c"; c.fillRect(0, 0, W, H); c.fillStyle = "#fff"; c.font = `bold ${H * 0.7}px Arial`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("1843", W / 2, H / 2); }, "#fff");
  faixa7.raiz.position.set(0, 4.6, -6); g7.add(faixa7.raiz);

  // ---------- 8: abrir um tatuzão (obra em São Paulo) ----------
  const g8 = cenas[8]; chao(g8, "#9a8a70", 80, 60);
  const t8 = tatuzao(); t8.g.position.set(0, 3.2, 0); t8.g.rotation.y = -0.6; g8.add(t8.g);
  for (let i = 0; i < 9; i++) caixa(g8, mat(["#9aa6b4", "#c9b99a", "#a89a8a", "#b4a090"][i % 4]), 4 + rnd(i) * 3, 8 + rnd(i * 3) * 14, 4, -22 + i * 5.5, 5 + rnd(i * 3) * 7, -16);
  const ops8 = [0, 1].map((i) => { const o = operario(i + 2); o.raiz.position.set(-4 + i * 1.2, 0, 7 - i); g8.add(o.raiz); return o; });
  const placa8 = texto(4.4, 1.3, [{ t: "TATUZÃO", tam: 0.55, y: 0.5, cor: "#ffd23f" }], "#1d2a44", "#fff");
  placa8.raiz.position.set(6, 2.2, 5); placa8.raiz.rotation.y = -0.5; g8.add(placa8.raiz);

  // ---------- 9: a roda gira e esmaga a terra (vista de lado) ----------
  const g9 = cenas[9];
  const t9 = tatuzao(); g9.add(t9.g);
  const terra9 = caixa(g9, mat("#6b4527", { roughness: 1 }), 8, 14, 6, -4, 0, 7.6);
  const pedra = pontos(110, 0.4, false); g9.add(pedra.o);
  caixa(g9, mat("#3a2a1c"), 16, 0.4, 30, 0, -3.3, -6);

  // ---------- 10: pistões empurram os anéis de concreto ----------
  const g10 = cenas[10];
  const lin10 = tubo(3.2, 14, "#bdb7ab"); lin10.position.z = -9; g10.add(lin10);
  const cascoT = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.4, 4.6, 40, 1, true), vidro("#cfd5dd", 0.28)); cascoT.rotation.x = Math.PI / 2; cascoT.position.z = 0.3; g10.add(cascoT);
  const hastes: THREE.Mesh[] = [], placas: THREE.Mesh[] = [];
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2, px = Math.cos(a) * 2.8, py = Math.sin(a) * 2.8;
    const corpo = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 1.6, 12), mat("#e8a317", { metalness: 0.6, roughness: 0.35 })); corpo.rotation.x = Math.PI / 2; corpo.position.set(px, py, 1.4); g10.add(corpo);
    const haste = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 1, 10), ACO()); haste.rotation.x = Math.PI / 2; haste.userData = { px, py }; g10.add(haste); hastes.push(haste);
    const placa = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.12, 12), mat("#c8202c")); placa.rotation.x = Math.PI / 2; placa.userData = { px, py }; g10.add(placa); placas.push(placa);
  }

  // ---------- 11: o anel novo se monta, segmento por segmento ----------
  const g11 = cenas[11];
  const tubo11 = tubo(3.0, 18, "#a9a397"); tubo11.position.z = -11; g11.add(tubo11);
  const NS = 7;
  const segs11 = Array.from({ length: NS }, (_, i) => { const s = segmento(3.0, 1.6, i, NS, ["#cfc9bc", "#c2bcaf"][i % 2]); g11.add(s); return s; });
  const braco = new THREE.Group(); g11.add(braco);
  caixa(braco, mat("#e8a317", { metalness: 0.5 }), 0.4, 2.7, 0.5, 0, 1.35, 0.4); caixa(braco, mat("#c8202c"), 1.4, 0.5, 0.6, 0, 2.7, 0.4);
  cil(braco, ACO(), 0.5, 0.8, 0, 0, 0.4).rotation.x = Math.PI / 2;
  const luzes11 = pontos(40, 0.5); g11.add(luzes11.o);

  // ---------- 12: a roda do tatuzão ao lado de um prédio de 4 andares ----------
  const g12 = cenas[12]; chao(g12, "#8a8f98", 120, 60);
  const rodaG = new THREE.Group(); g12.add(rodaG); rodaG.position.set(0, 5.75, 6.5);
  {
    const lar = mat("#e8761c", { roughness: 0.45, metalness: 0.3 }); rodaG.add(new THREE.Mesh(new THREE.TorusGeometry(5.65, 0.5, 12, 56), lar));
    for (let i = 0; i < 6; i++) { const b = new THREE.Group(); b.rotation.z = (i * Math.PI) / 3; rodaG.add(b); caixa(b, lar, 1.2, 5.6, 0.6, 0, 2.9, 0); for (let j = 0; j < 4; j++) caixa(b, mat("#2a2d33", { metalness: 0.9 }), 0.6, 0.4, 0.5, 0, 1.0 + j * 1.3, 0.4); }
    cil(rodaG, mat("#2a2d33", { metalness: 0.8 }), 1.1, 0.9, 0, 0, 0.2).rotation.x = Math.PI / 2;
  }
  caixa(g12, mat("#6a727d"), 3, 0.6, 1.6, 0, 0.3, 6.5);
  for (let f = 0; f < 4; f++) {
    caixa(g12, mat(f % 2 ? "#c9b99a" : "#d8ccb0"), 14, 3, 6, 0, 1.5 + f * 3, -3);
    for (let j = 0; j < 6; j++) caixa(g12, mat("#4a6a8a", { metalness: 0.5, roughness: 0.2 }), 1.4, 1.4, 0.1, -5.5 + j * 2.2, 1.8 + f * 3, 0.05);
  }
  caixa(g12, mat("#8a4a30"), 14.4, 0.5, 6.4, 0, 12.2, -3);
  const ref12 = criarBoneco({ pele: pele[2], roupa: "#e8b413", calca: "#3d4049", chapeu: "capacete", corChapeu: "#e8b413" }); ref12.raiz.position.set(4.6, 0, 10); g12.add(ref12.raiz);
  caixa(g12, mat("#ffd23f"), 0.18, 11.5, 0.18, -7.2, 5.75, 6.5);
  caixa(g12, mat("#ffd23f"), 0.9, 0.18, 0.18, -7.2, 11.5, 6.5); caixa(g12, mat("#ffd23f"), 0.9, 0.18, 0.18, -7.2, 0, 6.5);

  // ---------- 13: tudo nasceu de um verme (verme e tatuzão lado a lado) ----------
  const g13 = cenas[13]; chao(g13, "#c9c0a8", 60, 40); caixa(g13, mat("#d8ccb0"), 60, 20, 0.3, 0, 10, -8);
  const v13 = verme(1.5, 9); v13.g.position.set(1.6, 1.0, 0.5); g13.add(v13.g);
  const t13 = tatuzao(); t13.g.scale.setScalar(0.27); t13.g.position.set(0.3, 4.5, 0); t13.g.rotation.y = -0.9; g13.add(t13.g);
  const seta13 = caixa(g13, mat("#12d6ff", { emissive: "#0a8fb0", emissiveIntensity: 0.6 }), 0.2, 1.0, 0.2, 0.0, 2.55, 0.2);
  const ponta13 = new THREE.Mesh(new THREE.ConeGeometry(0.4, 0.7, 4), seta13.material); ponta13.position.set(0, 3.3, 0.2); g13.add(ponta13);

  // ---------- 14: comenta VERME ----------
  const g14 = cenas[14]; estaleiro(g14, false);
  const b14 = brunel(); b14.raiz.position.set(-1.0, 0, 1.0); g14.add(b14.raiz);
  const i14 = isambard(); i14.raiz.position.set(1.4, 0, 1.2); g14.add(i14.raiz);
  const v14 = verme(1.6); v14.g.position.set(0.2, 3.9, 1.2); g14.add(v14.g);

  aplicarVisual3d(raiz, { alvo: [0, 1.5, 0], sol: [-12, 20, 14], area: 22 });
  [lin10, tubo11, cascoT].forEach((m) => { m.castShadow = false; });

  // ================= animação =================
  const atualizar = (t: number, cam: THREE.Camera) => {
    const k = cenaEm(t);
    cenas.forEach((g, i) => { g.visible = i === k; });
    const ox = X(k);
    sol.target.position.set(ox, 1, 0); sol.position.set(ox - 12, 20, 14);
    const escuro = k >= 9 && k <= 11;
    hemi.intensity = escuro ? 1.4 : 1.2; sol.intensity = escuro ? 1.9 : 2.3;
    void cam;
    const u = t - CENAS[k];

    if (k === 0 || k === 15) {
      const c = k === 0 ? c0 : c15;
      c.b.aplicar({ t, bracoD: -1.0, abreD: 0.5, emocao: "surpreso", olharX: 0.5, olharY: -0.2, boca: k === 0 ? fala(t) * 0.5 : 0 });
      c.v.atualizar(t);
      c.v.g.position.x = 2.2 + 0.25 * Math.sin(t * 3);
    }
    if (k === 1) {
      b1.aplicar({ t, bracoD: -1.5, abreD: 0.2, emocao: u > 1.5 ? "surpreso" : "pensando", olharX: 0.4, boca: fala(t) * 0.5 });
      lupa.position.set(-0.4 + 0.2 * Math.sin(t * 2), 2.4, 0.4); lupa.rotation.y = -0.2;
    }
    if (k === 2) {
      const x = -1.6 + 0.65 * u; v2.g.position.set(x, 2.0, 0.55); v2.atualizar(t);
      const len = Math.max(0.01, x + 3.2 - 0.6);
      forro.scale.set(1, len, 1); forro.position.set(-3.2 + len / 2, 2.0, 0.55);
    }
    if (k === 3) {
      const ideia = liso(u, 1.4, 1.7);
      b3.aplicar({ t, bracoD: -1.6, abreD: 0.5, emocao: ideia > 0.5 ? "feliz" : "pensando", olharX: -0.3, boca: fala(t) * 0.5 });
      lamp3.visible = ideia > 0.05; lamp3.position.set(-2.4, 3.8 + Math.sin(t * 4) * 0.08, 0.5); lamp3.scale.setScalar(Math.max(0.01, ideia * (1 + 0.1 * Math.sin(t * 9))));
    }
    if (k === 4) {
      const car = liso(u, 1.3, 1.5);
      carimbo.position.set(-0.4, 3.0, -1.35 + (1 - car) * 1.2); carimbo.visible = u > 1.0;
      b4.aplicar({ t, bracoD: -1.1 - car * 0.4, abreD: 0.3, emocao: car > 0.5 ? "feliz" : "neutro", olharX: -0.4, boca: fala(t) * 0.4 });
    }
    if (k === 5) {
      k5.barco.position.x = -0.5 + Math.sin(t * 0.8) * 1.0;
      ops5.forEach((o, i) => o.aplicar({ t: t + i, andar: 0, bracoD: -0.6 - 0.5 * Math.sin(t * 6 + i), emocao: "neutro", olharX: -0.3 }));
    }
    if (k === 6) {
      k6.barco.position.x = 0.5 + Math.sin(t * 0.8) * 1.0;
      const sobe = liso(u, 1.4, 5.0);
      agua6.visible = sobe > 0.02; agua6.scale.y = Math.max(0.01, sobe * 1.8); agua6.position.y = -0.2 + agua6.scale.y * 0.5;
      const on = liso(u, 0.2, 0.7);
      for (let i = 0; i < jato.n; i++) { const f = (t * 1.6 + rnd(i)) % 1; jato.p.setXYZ(i, 0.8 + (rnd(i * 3) - 0.5) * 0.35 + (f - 0.3) * 0.2, on > 0.05 ? 2.6 - f * 2.5 : -50, (rnd(i * 5) - 0.5) * 4.2); jato.c.setXYZ(i, 0.55, 0.85, 1); }
      jato.m.opacity = 0.9; jato.p.needsUpdate = jato.c.needsUpdate = true;
      ops6.forEach((o, i) => o.aplicar({ t: t + i, bracoD: -2.6, bracoE: -2.6, abreD: 0.5, abreE: 0.5, emocao: "surpreso", pulo: Math.abs(Math.sin(t * 8 + i)) * 0.15 }));
      isa6.aplicar({ t, bracoD: -2.6, bracoE: -2.4, abreD: 0.6, abreE: 0.6, emocao: u > 1.8 ? "surpreso" : "triste", olharX: -0.3, boca: 0.7, pulo: Math.abs(Math.sin(t * 7)) * 0.1 });
      alerta6.raiz.visible = u > 1.7; alerta6.raiz.scale.setScalar(0.9 + 0.08 * Math.sin(t * 9));
    }
    if (k === 7) {
      povo.atualizar((i) => { const z = 3 - ((i * 2.3 + t * 1.2) % 40); return [-2.4 + (i % 5) * 1.2 + Math.sin(i * 3.1) * 0.3, z, Math.PI, Math.abs(Math.sin(t * 6 + i)) * 0.07, 0]; });
      faixa7.raiz.rotation.z = Math.sin(t * 2) * 0.03;
    }
    if (k === 8) {
      t8.roda.rotation.z = t * 0.6;
      ops8.forEach((o, i) => o.aplicar({ t: t + i, bracoD: -1.2 * (i ? 0 : 1), emocao: "surpreso", olharX: 0.5, olharY: 0.4 }));
    }
    if (k === 9) {
      t9.roda.rotation.z = t * 1.2;
      for (let i = 0; i < pedra.n; i++) { const f = (t * 0.9 + rnd(i)) % 1; pedra.p.setXYZ(i, (rnd(i * 3) - 0.5) * 5.4, 2.8 - f * 5.6 + (rnd(i * 7) - 0.5), 4.5 - f * 0.7 + rnd(i * 5) * 0.6); pedra.c.setXYZ(i, 0.5 - 0.1 * rnd(i), 0.33, 0.2); }
      pedra.m.opacity = 1; pedra.p.needsUpdate = pedra.c.needsUpdate = true;
      terra9.position.z = 7.6 - 0.25 * u;
    }
    if (k === 10) {
      const ext = 0.5 + 0.9 * liso(u, 0.3, 4.0);
      hastes.forEach((h, i) => { const { px, py } = h.userData as { px: number; py: number }; h.scale.y = ext; h.position.set(px, py, 0.6 - ext / 2); placas[i].position.set(px, py, 0.6 - ext - 0.05); });
    }
    if (k === 11) {
      const ang = (i: number) => ((i + 0.5) / NS) * Math.PI * 2;
      segs11.forEach((s, i) => {
        const p = liso(u, 0.3 + i * 0.33, 0.3 + i * 0.33 + 0.3);
        s.visible = p > 0.01;
        s.position.set(Math.cos(ang(i)) * (1 - p) * 2.4, Math.sin(ang(i)) * (1 - p) * 2.4, (1 - p) * -0.8);
      });
      const cur = Math.min(NS - 1, Math.max(0, Math.floor((u - 0.3) / 0.33)));
      braco.rotation.z = ang(cur) - Math.PI / 2; braco.visible = u < 0.3 + NS * 0.33 + 0.3;
      for (let i = 0; i < luzes11.n; i++) { const f = (t * 0.4 + rnd(i)) % 1; const a = rnd(i * 3) * 6.28; luzes11.p.setXYZ(i, Math.cos(a) * 2.5, Math.sin(a) * 2.5, -9 + f * 9); luzes11.c.setXYZ(i, 0.6, 0.55, 0.3); }
      luzes11.m.opacity = 0.4; luzes11.p.needsUpdate = luzes11.c.needsUpdate = true;
    }
    if (k === 12) {
      rodaG.rotation.z = -t * 0.5;
      ref12.aplicar({ t, bracoD: -2.8, abreD: 0.4, emocao: "surpreso", olharX: -0.4, olharY: 0.5 });
    }
    if (k === 13) {
      v13.atualizar(t); v13.g.position.y = 1.0 + 0.05 * Math.sin(t * 3);
      t13.roda.rotation.z = t * 1.5;
      seta13.scale.set(1, 1 + 0.08 * Math.sin(t * 6), 1);
    }
    if (k === 14) {
      b14.aplicar({ t, bracoD: -2.7, abreD: 0.5, emocao: "feliz", olharX: 0.2, boca: fala(t) * 0.6 });
      i14.aplicar({ t, bracoE: -2.5, abreE: 0.5, emocao: "feliz", olharX: -0.3, boca: 0.2 });
      v14.atualizar(t);
    }
  };
  return { raiz, atualizar };
};
