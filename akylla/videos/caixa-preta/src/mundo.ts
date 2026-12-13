import * as THREE from "three";
import { criarBoneco } from "../../../base/kit/boneco3d";
import { liso } from "../../../base/mat";
import { aplicarVisual3d } from "../../../base/visual3d";
import { CENAS, cenaEm, fala, quando } from "./tempo";

// Caixa-preta, formato "história com gente". Cada cena é um grupo longe dos outros (x = 400·k); só a da vez fica visível.
export const X = (k: number) => k * 400;
const mat = (cor: string, o: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color: cor, roughness: 0.6, ...o });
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
  return { o, p, c, n, m };
};
const LARANJA = "#ff6a1a";

// ---------- A caixa-preta (que é laranja) ----------
// Comprimento em x (1,6), altura 0,9, largura 1,0; faixas brancas refletivas; localizador (cilindro amarelo) numa ponta.
export const criarCaixaPreta = () => {
  const raiz = new THREE.Group();
  const corpo = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.9, 1.0), mat(LARANJA, { roughness: 0.4, emissive: "#ff5a10", emissiveIntensity: 0.12 })); raiz.add(corpo);
  [-0.5, 0.5].forEach((x) => caixa(raiz, mat("#f4f4ee", { roughness: 0.35 }), 0.16, 0.92, 1.02, x, 0, 0));
  caixa(raiz, mat("#2a2d34", { metalness: 0.6 }), 0.1, 0.5, 0.7, 0.84, 0, 0);
  const loc = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.62, 18), mat("#e8d040", { metalness: 0.4, roughness: 0.4 })); loc.rotation.z = Math.PI / 2; loc.position.set(-1.0, 0, 0); raiz.add(loc);
  const luz = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 10), new THREE.MeshBasicMaterial({ color: "#7fe8ff" })); luz.position.set(-1.33, 0, 0); raiz.add(luz);
  return { raiz, corpo, loc, luz };
};

// caixa aberta em cima (5 painéis de espessura th) para a vista em camadas; origem no centro do fundo
const caixaAberta = (m: THREE.Material, w: number, h: number, d: number, th: number) => {
  const g = new THREE.Group();
  caixa(g, m, w, th, d, 0, th / 2, 0);
  caixa(g, m, w, h, th, 0, h / 2, d / 2 - th / 2); caixa(g, m, w, h, th, 0, h / 2, -d / 2 + th / 2);
  caixa(g, m, th, h, d - 2 * th, w / 2 - th / 2, h / 2, 0); caixa(g, m, th, h, d - 2 * th, -w / 2 + th / 2, h / 2, 0);
  return g;
};

// ---------- Avião (Airbus genérico: branco e azul, sem marca) ----------
const criarAviao = () => {
  const g = new THREE.Group();
  const bco = mat("#f2f4f8", { roughness: 0.4 });
  const fus = new THREE.Mesh(new THREE.CapsuleGeometry(0.5, 5.6, 8, 18), bco); fus.rotation.z = Math.PI / 2; g.add(fus);
  const faixa = new THREE.Mesh(new THREE.CylinderGeometry(0.505, 0.505, 5.2, 18, 1, true), mat("#2a4fc0")); faixa.rotation.z = Math.PI / 2; faixa.scale.set(1, 1, 1); faixa.position.y = -0.08; g.add(faixa);
  const asa = caixa(g, bco, 1.4, 0.12, 7.6, 0.2, -0.15, 0); asa.rotation.y = 0;
  [-1, 1].forEach((s) => { const mt = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.9, 14), mat("#aeb6c2", { metalness: 0.6 })); mt.rotation.z = Math.PI / 2; mt.position.set(0.5, -0.5, s * 1.8); g.add(mt); });
  caixa(g, mat("#2a4fc0"), 1.0, 1.3, 0.1, -2.9, 0.85, 0).rotation.z = -0.35;
  caixa(g, bco, 0.8, 0.08, 2.6, -3.0, 0.25, 0);
  return g;
};

// ---------- Navio de pesquisa ----------
const criarNavio = () => {
  const g = new THREE.Group();
  caixa(g, mat("#c8372d"), 10, 1.3, 3.2, 0, 0.35, 0);
  caixa(g, mat("#f2f4f8"), 10, 0.5, 3.25, 0, 1.2, 0);
  caixa(g, mat("#f2f4f8"), 3.4, 2.0, 2.6, -1.6, 2.4, 0);
  caixa(g, mat("#3a4a5a", { roughness: 0.2, metalness: 0.4 }), 3.45, 0.6, 2.62, -1.6, 2.7, 0);
  const chamine = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.5, 1.4, 16), mat("#ffd23f")); chamine.position.set(-2.2, 4.0, 0); g.add(chamine);
  caixa(g, mat("#5a6068"), 0.2, 3.0, 0.2, 0.4, 3.1, 0); // guindaste
  const cabo = caixa(g, mat("#222"), 0.04, 5.0, 0.04, 5.2, -1.4, 0); // cabo do microfone submarino
  const hid = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.9, 12), mat("#ffd23f")); hid.position.set(5.2, -4.0, 0); g.add(hid);
  void cabo;
  return g;
};

// ---------- Robô submarino ----------
const criarRobo = () => {
  const g = new THREE.Group();
  caixa(g, mat("#f2c230", { roughness: 0.4 }), 2.0, 0.9, 1.4, 0, 0, 0);
  caixa(g, mat("#2a2d34"), 2.2, 0.15, 1.5, 0, -0.55, 0);
  [-0.7, 0.7].forEach((z) => { const lz = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), new THREE.MeshBasicMaterial({ color: "#fffbe0" })); lz.position.set(1.05, 0.1, z); g.add(lz); });
  [-1, 1].forEach((s) => { const h = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.3, 14), mat("#2a2d34")); h.position.set(-0.7, 0.55, s * 0.5); g.add(h); });
  const braco = caixa(g, mat("#2a2d34"), 0.9, 0.1, 0.1, 1.3, -0.4, 0.35); braco.rotation.z = -0.4;
  return g;
};

export const construirMundo = () => {
  const raiz = new THREE.Group();
  const cenas: THREE.Group[] = CENAS.map((_, k) => { const g = new THREE.Group(); g.position.x = X(k); raiz.add(g); return g; });
  const hemi = new THREE.HemisphereLight("#dfe8ff", "#3a3040", 1.2);
  const sol = new THREE.DirectionalLight("#fff2dc", 2.4);
  sol.castShadow = true;
  raiz.add(hemi, sol, sol.target);
  const brilho = new THREE.PointLight("#ff8a3c", 0, 16, 1.5);
  const lampada = new THREE.PointLight("#cfeaff", 0, 30, 1.2); // luz do fundo do mar
  raiz.add(brilho, lampada);

  const gente = (cor = LARANJA, chapeu: "capacete" | "bone" | null = "capacete", corChapeu = "#f2f4f8") => criarBoneco({ pele: "#d9a47c", roupa: cor, roupa2: "#c24a10", calca: "#2b3350", sapato: "#1c1a18", cabelo: "#3a2a20", chapeu, corChapeu });
  const fone = (g: THREE.Object3D, x: number, y: number, z: number) => {
    const m = mat("#25282e", { roughness: 0.5 });
    [-1, 1].forEach((s) => { const o = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 10), m); o.scale.set(0.55, 1, 1); o.position.set(x + s * 0.56, y, z); g.add(o); });
    const arco = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.05, 8, 24, Math.PI), m); arco.position.set(x, y, z); g.add(arco);
  };

  // ---------- 0 e 12: convés do navio, investigador com a caixa laranja ----------
  const conves = (k: number) => {
    const g = cenas[k];
    caixa(g, mat("#7d8791", { roughness: 0.9 }), 30, 0.2, 22, 0, -0.1, 0);
    caixa(g, mat("#2a6a9a", { roughness: 0.3 }), 400, 0.1, 300, 0, -0.9, -160);
    const bco = mat("#f2f4f8", { roughness: 0.4 });
    caixa(g, bco, 30, 0.12, 0.12, 0, 1.6, -7); caixa(g, bco, 30, 0.12, 0.12, 0, 0.9, -7);
    for (let i = 0; i < 11; i++) caixa(g, bco, 0.12, 1.7, 0.12, -14 + i * 2.8, 0.8, -7);
    const inv = gente(); inv.raiz.position.set(0, 0, 0.6); g.add(inv.raiz);
    const cx = criarCaixaPreta(); cx.raiz.scale.setScalar(0.62); cx.raiz.position.set(0.2, 1.2, 1.5); g.add(cx.raiz);
    return { g, inv, cx };
  };
  const c0 = conves(0), c12 = conves(12);

  // ---------- fundo do mar (cenas 1, 5, 10, 11) ----------
  const fundo = (k: number, comCaixa: boolean) => {
    const g = cenas[k];
    caixa(g, mat("#55656a", { roughness: 1 }), 120, 0.4, 90, 0, -0.2, 0);
    for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), mat("#4a5a60", { roughness: 1 })); m.scale.set(1 + rnd(i + k) * 2.2, 0.15 + rnd(i * 3) * 0.2, 1 + rnd(i * 5) * 1.5); m.position.set(-14 + rnd(i * 7 + k) * 28, 0.05, -10 + rnd(i * 11) * 6); g.add(m); }
    const lixo = ["#c9ced6", "#9aa3ae", "#e8eef5", "#7d8791"];
    for (let i = 0; i < 12; i++) { const p = caixa(g, mat(lixo[i % 4], { metalness: 0.5, roughness: 0.45 }), 0.4 + rnd(i * 2 + k) * 1.1, 0.06 + rnd(i * 3) * 0.12, 0.3 + rnd(i * 5 + k) * 0.9, -7 + rnd(i * 13 + k) * 14, 0.12, -3 + rnd(i * 17) * 5); p.rotation.set(rnd(i) * 0.3, rnd(i * 9) * 6, rnd(i * 4) * 0.3); }
    let cx: ReturnType<typeof criarCaixaPreta> | null = null;
    if (comCaixa) { cx = criarCaixaPreta(); cx.raiz.position.set(0, 0.5, 0); cx.raiz.rotation.set(0.04, 0.5, 0.09); g.add(cx.raiz); }
    const neve = pontos(220, 0.09, false); g.add(neve.o);
    return { g, cx, neve };
  };
  const f1 = fundo(1, true), f5 = fundo(5, true), f10 = fundo(10, false), f11 = fundo(11, true);
  const robo5 = criarRobo(); f5.g.add(robo5);
  const robo11 = criarRobo(); robo11.position.set(-3.4, 2.2, 5.0); robo11.rotation.y = 0.3; f11.g.add(robo11);
  // pinger isolado (cena 10) com anéis de sinal e bateria
  const pinger = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 1.1, 18), mat("#e8d040", { metalness: 0.4, roughness: 0.4 })); pinger.position.set(0, 0.65, 0); f10.g.add(pinger);
  const luzPinger = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10), new THREE.MeshBasicMaterial({ color: "#7fe8ff" })); luzPinger.position.set(0, 1.25, 0); f10.g.add(luzPinger);
  const NA = 4;
  const aneis = Array.from({ length: NA }, () => { const m = new THREE.MeshBasicMaterial({ color: "#7fe8ff", transparent: true, opacity: 0, depthWrite: false }); const a = new THREE.Mesh(new THREE.TorusGeometry(1, 0.035, 8, 48), m); a.position.set(0, 1.25, 0); f10.g.add(a); return a; });
  const bat = new THREE.Group(); bat.position.set(7.5, 2.3, 0); f10.g.add(bat);
  caixa(bat, mat("#1a1f28"), 3.0, 1.5, 0.2, 0, 0, 0); caixa(bat, mat("#1a1f28"), 0.25, 0.6, 0.2, 1.65, 0, 0);
  const enche = caixa(bat, new THREE.MeshBasicMaterial({ color: "#6fe08a" }), 2.6, 1.1, 0.25, 0, 0, 0.05);

  // ---------- 2: avião e radar ----------
  const g2 = cenas[2];
  caixa(g2, mat("#2f6f9f", { roughness: 0.3 }), 800, 0.1, 600, 0, -9, -250);
  const aviao = criarAviao(); g2.add(aviao);
  caixa(g2, mat("#1d2733"), 40, 20, 0.3, 40, 8, -3);
  const radar = new THREE.Group(); radar.position.set(40, 3, 0); g2.add(radar);
  const tela = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.6, 0.2, 48), mat("#07140c", { roughness: 0.3 })); tela.rotation.x = Math.PI / 2; radar.add(tela);
  [0.9, 1.8, 2.6].forEach((r) => { const a = new THREE.Mesh(new THREE.TorusGeometry(r, 0.03, 8, 48), new THREE.MeshBasicMaterial({ color: "#2fbf6a" })); a.position.z = 0.12; radar.add(a); });
  const varre = caixa(radar, new THREE.MeshBasicMaterial({ color: "#6fe08a" }), 2.6, 0.05, 0.02, 1.3, 0, 0.13); varre.geometry.translate(0, 0, 0);
  const varreG = new THREE.Group(); radar.remove(varre); varreG.add(varre); radar.add(varreG);
  const blip = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 10), new THREE.MeshBasicMaterial({ color: "#ffffff" })); blip.position.set(0.8, 0.5, 0.15); radar.add(blip);
  caixa(g2, mat("#3a4350"), 7.5, 0.3, 1.8, 40, 1.2, 1.4); caixa(g2, mat("#3a4350"), 7.5, 1.2, 1.2, 40, 0.6, 1.4);
  const ctrl = gente("#3b6bff", "bone", "#ffd23f"); ctrl.raiz.position.set(43.6, 0, 1.0); ctrl.raiz.rotation.y = -0.5; g2.add(ctrl.raiz);

  // ---------- 3: navio escutando e o operador com fone ----------
  const g3 = cenas[3];
  caixa(g3, mat("#2a6a9a", { roughness: 0.3 }), 800, 0.1, 600, 0, -0.3, -250);
  caixa(g3, mat("#1f4f78", { roughness: 0.4 }), 400, 0.1, 300, 0, -6, 0);
  const navio = criarNavio(); navio.position.set(0, 0.4, 0); g3.add(navio);
  caixa(g3, mat("#4a5666"), 40, 20, 0.3, 40, 8, -3);
  caixa(g3, mat("#2a2d34"), 40, 0.2, 14, 40, -0.1, 3);
  const op = gente("#3b6bff", null); op.raiz.position.set(40, 0, 0.6); g3.add(op.raiz); fone(op.raiz, 0, 2.08, 0);
  const tv = caixa(g3, mat("#0a1a10", { emissive: "#0f5a2a", emissiveIntensity: 0.7 }), 3.6, 2.0, 0.15, 44, 2.6, -1.4);
  const lin = caixa(g3, new THREE.MeshBasicMaterial({ color: "#6fe08a" }), 3.0, 0.04, 0.05, 44, 2.6, -1.3);
  void tv;

  // ---------- 4: o aviso falhou (localizador quebrado) ----------
  const g4 = cenas[4];
  caixa(g4, mat("#6a7480", { roughness: 0.9 }), 40, 0.2, 30, 0, -0.1, 0);
  caixa(g4, mat("#4a5666"), 40, 14, 0.3, 0, 7, -4);
  caixa(g4, mat("#8a5a34"), 7, 0.25, 2.4, 0, 1.4, 0.4); [-2.8, 2.8].forEach((x) => caixa(g4, mat("#5a3c24"), 0.25, 1.4, 2, x, 0.7, 0.4));
  const pA = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 1.0, 20), mat("#e8d040", { metalness: 0.4, roughness: 0.4 })); pA.rotation.z = Math.PI / 2 - 0.15; pA.position.set(-0.8, 1.65, 0.6); g4.add(pA);
  const pB = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.8, 20), mat("#e8d040", { metalness: 0.4, roughness: 0.4 })); pB.rotation.z = Math.PI / 2 + 0.35; pB.position.set(0.9, 1.6, 0.9); g4.add(pB);
  const xis = new THREE.Group(); xis.position.set(0, 4.0, 0.5); g4.add(xis);
  [0.785, -0.785].forEach((r) => { const b = caixa(xis, new THREE.MeshBasicMaterial({ color: "#ff4a3a" }), 2.4, 0.4, 0.2, 0, 0, 0); b.rotation.z = r; });
  const inv4 = gente(); inv4.raiz.position.set(-3.0, 0, 2.2); inv4.raiz.rotation.y = 0.5; g4.add(inv4.raiz);

  // ---------- 6: caixa inteira girando (estúdio claro) ----------
  const g6 = cenas[6];
  caixa(g6, mat("#c9d0da"), 60, 0.2, 40, 0, -0.1, 0);
  caixa(g6, mat("#8fa4c8"), 60, 20, 0.3, 0, 10, -6);
  const cx6 = criarCaixaPreta(); cx6.raiz.scale.setScalar(1.5); cx6.raiz.position.set(0, 1.4, 0); g6.add(cx6.raiz);

  // ---------- 7: camadas (vista explodida) ----------
  const g7 = cenas[7];
  caixa(g7, mat("#c9d0da"), 60, 0.2, 40, 0, -0.1, 0);
  caixa(g7, mat("#8fa4c8"), 60, 20, 0.3, 0, 10, -6);
  const mCasca = mat(LARANJA, { roughness: 0.4, emissive: "#ff5a10", emissiveIntensity: 0 });
  const mIso = mat("#f1d98a", { roughness: 0.9, emissive: "#ffd23f", emissiveIntensity: 0 });
  const mAco = mat("#b8c0cc", { metalness: 0.9, roughness: 0.25, emissive: "#ffffff", emissiveIntensity: 0 });
  const mPlaca = mat("#2fbf6a", { roughness: 0.5, emissive: "#2fbf6a", emissiveIntensity: 0 });
  const base7 = new THREE.Group(); base7.position.set(0, 0.1, 0); g7.add(base7);
  const cascaG = caixaAberta(mCasca, 3.0, 1.4, 2.0, 0.08); base7.add(cascaG);
  const isoG = caixaAberta(mIso, 2.84, 1.32, 1.84, 0.22); isoG.position.y = 0.08; base7.add(isoG);
  const acoG = caixaAberta(mAco, 2.4, 1.1, 1.4, 0.1); acoG.position.y = 0.3; base7.add(acoG);
  const placa = caixa(base7, mPlaca, 1.9, 0.08, 0.9, 0, 0.5, 0);
  for (let i = 0; i < 6; i++) caixa(base7, mat("#1a1f28"), 0.3, 0.1, 0.25, -0.7 + (i % 3) * 0.7, 0.58, -0.2 + Math.floor(i / 3) * 0.45);
  const tampaCasca = caixa(base7, mCasca, 3.0, 0.08, 2.0, 0, 1.44, 0);
  const tampaIso = caixa(base7, mIso, 2.84, 0.22, 1.84, 0, 1.28, 0);
  const tampaAco = caixa(base7, mAco, 2.4, 0.1, 1.4, 0, 1.35, 0);
  void placa;

  // ---------- 8: impacto ----------
  const g8 = cenas[8];
  caixa(g8, mat("#8a8f98", { roughness: 0.95 }), 80, 0.2, 40, 0, -0.1, 0);
  caixa(g8, mat("#6a7078", { roughness: 0.9 }), 40, 14, 0.3, 0, 7, -6);
  const parede = caixa(g8, mat("#9aa0a8", { roughness: 0.9 }), 1.2, 6, 8, 5.5, 3, 0);
  caixa(g8, mat("#2a2d34", { metalness: 0.6 }), 24, 0.15, 1.2, -6, 0.1, 0.4);
  const cx8 = criarCaixaPreta(); cx8.raiz.scale.setScalar(0.85); g8.add(cx8.raiz);
  const fagulha = pontos(120, 0.28); g8.add(fagulha.o);
  const poeira = pontos(100, 0.9, false); g8.add(poeira.o);
  // risco de pista
  for (let i = 0; i < 6; i++) caixa(g8, mat("#ffd23f"), 1.6, 0.02, 0.2, -16 + i * 2.8, 0.01, 2.5);

  // ---------- 9: fogo ----------
  const g9 = cenas[9];
  caixa(g9, mat("#2a2d34", { roughness: 0.95 }), 80, 0.2, 40, 0, -0.1, 0);
  caixa(g9, mat("#1b1d24"), 60, 20, 0.3, 0, 10, -6);
  const cx9 = criarCaixaPreta(); cx9.raiz.scale.setScalar(1.15); cx9.raiz.position.set(0, 0.55, 0); g9.add(cx9.raiz);
  const fogo = pontos(300, 1.0); g9.add(fogo.o);
  const brasa = pontos(80, 0.18); g9.add(brasa.o);

  aplicarVisual3d(raiz, { alvo: [0, 1.5, 0], sol: [-12, 20, 14], area: 22 });

  // ================= animação =================
  const marinho = (f: { neve: ReturnType<typeof pontos> }, t: number) => {
    for (let i = 0; i < f.neve.n; i++) { const q = (t * 0.12 + rnd(i)) % 1; f.neve.p.setXYZ(i, -12 + rnd(i * 3) * 24 + Math.sin(t * 0.5 + i) * 0.3, 8 - q * 8.5, -5 + rnd(i * 7) * 12); const v = 0.55 + 0.4 * rnd(i * 9); f.neve.c.setXYZ(i, v * 0.8, v, v); }
    f.neve.m.opacity = 0.6; f.neve.p.needsUpdate = f.neve.c.needsUpdate = true;
  };
  const d = new THREE.Object3D(); void d;
  const atualizar = (t: number, _cam: THREE.Camera) => {
    void _cam;
    const k = cenaEm(t);
    cenas.forEach((g, i) => { g.visible = i === k; });
    const ox = X(k);
    sol.target.position.set(ox, 1, 0); sol.position.set(ox - 12, 20, 14);
    const sub = k === 1 || k === 5 || k === 10 || k === 11;
    hemi.intensity = sub ? 0.5 : k === 9 ? 0.35 : 1.2; sol.intensity = sub ? 0.5 : k === 9 ? 0.5 : 2.4;
    brilho.intensity = 0; lampada.intensity = 0;
    const u = t - CENAS[k];

    // ---- convés (0 e 12) ----
    const animaConves = (c: typeof c0) => {
      c.inv.aplicar({ t, emocao: k === 12 && u > 1.2 ? "feliz" : "surpreso", olharX: 0.2, olharY: -0.2, bracoE: -1.35, bracoD: -1.35, abreE: -0.15, abreD: -0.15, boca: fala(t) * 0.5 });
      c.cx.raiz.rotation.y = 0.4 + 0.25 * Math.sin(t * 1.3); c.cx.raiz.position.y = 1.2 + 0.03 * Math.sin(t * 2.2);
      c.cx.luz.visible = Math.floor(t * 2) % 2 === 0;
    };
    if (k === 0) animaConves(c0);
    if (k === 12) animaConves(c12);

    // ---- 1: caixa no fundo, 2 anos ----
    if (sub) {
      const f = k === 1 ? f1 : k === 5 ? f5 : k === 10 ? f10 : f11;
      marinho(f, t);
      lampada.intensity = 55; lampada.position.set(ox + (k === 10 ? 2 : 2), 3.4, 4);
      if (f.cx) f.cx.luz.visible = Math.floor(t * 1.6) % 2 === 0;
    }
    if (k === 5) {
      const mergulha = liso(u, 0, 1.9), anda = liso(u, 1.2, 3.2);
      robo5.position.set(-3.6 + anda * 1.8, 1.6 + 5.5 * (1 - mergulha), 3.2 - anda * 1.0); robo5.rotation.y = 0.15 + 0.1 * Math.sin(t * 2);
      lampada.position.set(ox + robo5.position.x + 2.5, robo5.position.y + 1.2, 3.8);
    }
    if (k === 11) { robo11.position.y = 2.2 + 0.12 * Math.sin(t * 1.6); lampada.position.set(ox + 1.5, 3.8, 4.5); lampada.intensity = 70; }
    if (k === 10) {
      luzPinger.visible = Math.floor(t * 1.6) % 2 === 0;
      aneis.forEach((a, i) => {
        const ph = ((u * 0.9 + i / NA) % 1);
        a.scale.setScalar(0.2 + ph * 4.6); (a.material as THREE.MeshBasicMaterial).opacity = (1 - ph) * 0.9;
      });
      const resto = 1 - liso(t, quando("dura", CENAS[10]) - 0.1, CENAS[11] - 0.2) * 0.88;
      enche.scale.x = Math.max(0.1, resto); enche.position.x = -1.3 * (1 - Math.max(0.1, resto));
      (enche.material as THREE.MeshBasicMaterial).color.set(resto > 0.5 ? "#6fe08a" : resto > 0.25 ? "#ffd23f" : "#ff6a5a");
    }

    // ---- 2: avião e radar ----
    if (k === 2) {
      aviao.position.set(-9 + u * 2.8, 3.2 + 0.25 * Math.sin(u * 1.5), 0); aviao.rotation.z = -0.03;
      const sumiu = quando("sumiu", CENAS[2]);
      varreG.rotation.z = -t * 3.2;
      blip.visible = t < sumiu + 0.1 || (t < sumiu + 0.6 && Math.floor(t * 12) % 2 === 0);
      ctrl.aplicar({ t, emocao: t > sumiu ? "surpreso" : "neutro", olharX: -0.8, olharY: 0.3, boca: fala(t) * 0.4 });
    }
    // ---- 3: navio e operador ----
    if (k === 3) {
      navio.position.y = 0.4 + 0.08 * Math.sin(t * 1.4); navio.rotation.z = 0.02 * Math.sin(t * 1.2);
      op.aplicar({ t, emocao: "pensando", olharX: 0.1, olharY: 0, boca: fala(t) * 0.35, bracoE: -0.4, bracoD: -0.4 });
      lin.scale.y = 1 + 0.2 * Math.sin(t * 7); lin.position.y = 2.6 + 0.02 * Math.sin(t * 11);
    }
    // ---- 4: aviso falhou ----
    if (k === 4) {
      inv4.aplicar({ t, emocao: u < 1.4 ? "triste" : "bravo", olharX: 0.7, olharY: 0, boca: fala(t) * 0.5, bracoE: -0.3, bracoD: -0.3 });
      xis.scale.setScalar(0.7 + 0.3 * liso(u, 0.1, 0.5) + 0.04 * Math.sin(t * 6));
      pB.position.y = 1.6 + 0.04 * Math.sin(t * 3);
    }
    // ---- 6: caixa inteira ----
    if (k === 6) { cx6.raiz.rotation.y = -0.6 + u * 1.1; cx6.luz.visible = true; }
    // ---- 7: camadas ----
    if (k === 7) {
      const subir = (m: THREE.Mesh, t0: number, dx: number) => { const f = liso(t, t0, t0 + 0.55); m.position.y += f * 3.2; m.position.x += f * dx; m.rotation.z = f * 0.25 * Math.sign(dx); };
      tampaCasca.position.set(0, 1.44, 0); tampaCasca.rotation.z = 0; tampaIso.position.set(0, 1.28, 0); tampaIso.rotation.z = 0; tampaAco.position.set(0, 1.35, 0); tampaAco.rotation.z = 0;
      subir(tampaCasca, CENAS[7] + 0.5, -2.8); subir(tampaAco, CENAS[7] + 0.8, 2.8); subir(tampaIso, CENAS[7] + 1.05, -4.6);
      const on = (a: number, b: number) => (t >= a && t < b ? 0.35 + 0.2 * Math.sin(t * 9) : 0);
      mPlaca.emissiveIntensity = on(quando("memória", CENAS[7]), quando("cofre", CENAS[7]) - 0.05);
      mAco.emissiveIntensity = on(quando("cofre", CENAS[7]), quando("com", CENAS[7]) - 0.05) * 0.8;
      mIso.emissiveIntensity = on(quando("isolante", CENAS[7]), quando("volta", CENAS[7]) + 0.6);
      mCasca.emissiveIntensity = 0;
    }
    // ---- 8: impacto ----
    if (k === 8) {
      const bate = 1.1;
      const x = u < bate ? -14 + 18.2 * Math.pow(u / bate, 1.6) : 4.2 - 0.9 * liso(u, bate, bate + 0.5);
      cx8.raiz.position.set(x, 0.7, 0.4); cx8.raiz.rotation.y = 0; cx8.raiz.rotation.z = u > bate ? 0.08 * Math.sin((u - bate) * 18) * Math.exp(-(u - bate) * 3) : 0;
      parede.position.x = 5.5 + (u > bate ? 0.12 * Math.sin((u - bate) * 30) * Math.exp(-(u - bate) * 5) : 0);
      const e = u - bate;
      for (let i = 0; i < fagulha.n; i++) { const a = rnd(i) * 6.28, v = 2 + rnd(i * 3) * 6, g = Math.max(0, e); fagulha.p.setXYZ(i, e > 0 ? 4.4 + Math.cos(a) * v * g * 0.3 - g * 2 : 0, e > 0 ? 0.8 + Math.abs(Math.sin(a)) * v * g - 5 * g * g : -50, e > 0 ? 0.4 + Math.sin(a * 2) * v * g * 0.4 : 0); fagulha.c.setXYZ(i, 1, 0.7, 0.2); }
      fagulha.m.opacity = e > 0 ? Math.max(0, 1 - e * 1.4) : 0; fagulha.p.needsUpdate = fagulha.c.needsUpdate = true;
      for (let i = 0; i < poeira.n; i++) { const g = Math.max(0, e); poeira.p.setXYZ(i, e > 0 ? 4.0 - rnd(i) * g * 3.5 : 0, e > 0 ? 0.3 + rnd(i * 3) * g * 2.2 : -50, e > 0 ? (rnd(i * 5) - 0.5) * (1 + g * 4) : 0); poeira.c.setXYZ(i, 0.8, 0.78, 0.74); }
      poeira.m.opacity = e > 0 ? Math.max(0, 0.5 - e * 0.4) : 0; poeira.p.needsUpdate = poeira.c.needsUpdate = true;
    }
    // ---- 9: fogo ----
    if (k === 9) {
      cx9.raiz.rotation.y = 0.5; cx9.luz.visible = false;
      brilho.intensity = 90 + 20 * Math.sin(t * 17); brilho.position.set(ox, 2.0, 2.5);
      for (let i = 0; i < fogo.n; i++) { const g = (t * 1.1 + rnd(i)) % 1; const a = rnd(i * 3) * 6.28, r = (0.4 + rnd(i * 5) * 1.5) * (1 - g * 0.6); fogo.p.setXYZ(i, Math.cos(a) * r * 1.2, 0.2 + g * 3.6, Math.sin(a) * r * 0.8); fogo.c.setXYZ(i, 1, 0.55 - g * 0.45, 0.1 * (1 - g)); }
      fogo.m.opacity = 0.55; fogo.p.needsUpdate = fogo.c.needsUpdate = true;
      for (let i = 0; i < brasa.n; i++) { const g = (t * 0.7 + rnd(i * 2)) % 1; brasa.p.setXYZ(i, (rnd(i) - 0.5) * 4 + Math.sin(t * 3 + i) * 0.2, 0.5 + g * 5, (rnd(i * 5) - 0.5) * 2); brasa.c.setXYZ(i, 1, 0.7, 0.2); }
      brasa.m.opacity = 0.9; brasa.p.needsUpdate = brasa.c.needsUpdate = true;
    }
    void ox;
  };
  return { raiz, atualizar };
};
