import * as THREE from "three";
import { criarCarro } from "../../../base/biblioteca/carro";
import { criarBoneco, criarMultidao, criarQuadro } from "../../../base/kit/boneco3d";
import { liso } from "../../../base/mat";
import { aplicarVisual3d } from "../../../base/visual3d";
import { CENAS, L, cenaEm, fala } from "./tempo";

// Bateria do carro, formato "história com gente": Byron Carter, Henry Leland, Charles Kettering e Gaston Planté.
// Cada cena é um grupo longe dos outros (x = 400·k); só a da vez fica visível. Tudo deriva de t.
export const X = (k: number) => k * 400;
const mat = (cor: string, o: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color: cor, roughness: 0.6, ...o });
const caixa = (pai: THREE.Object3D, m: THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number) => {
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = true; pai.add(b); return b;
};
const cil = (pai: THREE.Object3D, m: THREE.Material, r: number, h: number, x: number, y: number, z: number, rot: [number, number, number] = [0, 0, 0], seg = 20) => {
  const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg), m); c.position.set(x, y, z); c.rotation.set(...rot); c.castShadow = true; pai.add(c); return c;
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
const velho = (cor: string) => { const c = criarCarro({ cor }); c.g.scale.setScalar(0.16); c.g.rotation.y = -Math.PI / 2; return c; }; // frente em +x
const roupaCarter = { pele: "#e8b89a", roupa: "#7a5a3a", roupa2: "#5a4028", calca: "#3d3a40", sapato: "#2a201a", cabelo: "#4a3224", chapeu: "fedora" as const, corChapeu: "#5a4a3a", bigode: "#4a3224" };
const lookLeland = { pele: "#f0c8a8", roupa: "#44485a", roupa2: "#2e3140", calca: "#2e3140", sapato: "#1a1612", cabelo: "#d8d2c8", chapeu: "fedora" as const, corChapeu: "#3a3a44", oculos: true, bigode: "#cfc7bb", gravata: "#8a2b2b" };

export const construirMundo = () => {
  const raiz = new THREE.Group();
  const cenas: THREE.Group[] = CENAS.map((_, k) => { const g = new THREE.Group(); g.position.x = X(k); raiz.add(g); return g; });
  const hemi = new THREE.HemisphereLight("#dfe8ff", "#3a3040", 1.2);
  const sol = new THREE.DirectionalLight("#fff2dc", 2.4);
  sol.castShadow = true;
  raiz.add(hemi, sol, sol.target);
  const piso = (g: THREE.Group, cor: string, w = 80, d = 40) => caixa(g, mat(cor, { roughness: 0.95 }), w, 0.2, d, 0, -0.1, 0);
  const fundoEsc = (g: THREE.Group, cor: string) => g.add(new THREE.Mesh(new THREE.SphereGeometry(60, 24, 16), new THREE.MeshBasicMaterial({ color: cor, side: THREE.BackSide })));

  // ---------- rua de Detroit (início do século XX) ----------
  const ruaDetroit = (g: THREE.Group, predios = true) => {
    piso(g, "#8a7a62", 120, 40);
    caixa(g, mat("#a89880"), 120, 0.25, 4, 0, 0.12, -6);
    if (predios) {
      const cores = ["#a8684a", "#b98e6b", "#8a5a48", "#c9a27c", "#9a7a62"];
      for (let i = 0; i < 12; i++) {
        const h = 6 + rnd(i * 5) * 8;
        caixa(g, mat(cores[i % 5], { roughness: 0.85 }), 7.5, h, 6, -45 + i * 8.2, h / 2, -12);
        for (let j = 0; j < Math.floor(h / 2.5); j++) caixa(g, mat("#3a3a40"), 5.5, 1, 0.1, -45 + i * 8.2, 2 + j * 2.5, -8.95);
      }
    }
  };

  // ---------- cena da manivela (0, 2, 3, 5): carro velho, manivela na frente, Carter ----------
  const manivela = (k: number) => {
    const g = cenas[k];
    ruaDetroit(g);
    const carro = velho("#2c2a30"); g.add(carro.g);
    const eixo = new THREE.Group(); eixo.position.set(3.55, 0.62, 0); g.add(eixo);
    cil(eixo, mat("#b8bec7", { metalness: 0.9, roughness: 0.3 }), 0.05, 0.7, 0.25, 0, 0, [0, 0, Math.PI / 2], 10);
    const braco = new THREE.Group(); braco.position.x = 0.58; eixo.add(braco);
    caixa(braco, mat("#b8bec7", { metalness: 0.9, roughness: 0.3 }), 0.08, 0.55, 0.08, 0, 0.27, 0);
    cil(braco, mat("#3a2a1a"), 0.08, 0.4, 0, 0.55, 0, [0, 0, Math.PI / 2], 10);
    const carter = criarBoneco(roupaCarter); carter.raiz.position.set(5.0, 0, 0.1); g.add(carter.raiz);
    const estrela = new THREE.Mesh(new THREE.OctahedronGeometry(0.5), new THREE.MeshBasicMaterial({ color: "#ffd23f" })); estrela.position.set(4.0, 1.6, 0.8); g.add(estrela);
    return { g, carro, eixo, braco, carter, estrela };
  };
  const m0 = manivela(0), m2 = manivela(2), m3 = manivela(3), m5 = manivela(5);

  // ---------- 1: Detroit ----------
  const g1 = cenas[1]; ruaDetroit(g1);
  const taxi: THREE.Group[] = [];
  for (let i = 0; i < 5; i++) { const c = velho(["#2c2a30", "#7a1f1f", "#1f3a5a", "#d8d0b8", "#3a4a2a"][i]); c.g.position.set(-30 + i * 14, 0, i % 2 ? 3.4 : -2.6); c.g.rotation.y = i % 2 ? Math.PI / 2 : -Math.PI / 2; g1.add(c.g); taxi.push(c.g); }
  const povo1 = criarMultidao(18, ["#7a5a3a", "#44485a", "#8a3a3a", "#5a6a4a"], ["#e8b89a", "#c98a5e", "#f0c8a8"]); g1.add(povo1.raiz);

  // ---------- 4: o carro enguiçado e a mulher ----------
  const g4 = cenas[4]; ruaDetroit(g4, false);
  const ponte = caixa(g4, mat("#6a5a48"), 60, 0.3, 8, 0, 0.1, -3.6); void ponte;
  const agua = caixa(g4, mat("#4a7aa8", { roughness: 0.2, metalness: 0.2 }), 120, 0.1, 30, 0, -0.5, -26); void agua;
  const c4 = velho("#2c2a30"); g4.add(c4.g);
  const capo = new THREE.Group(); capo.position.set(2.7, 1.05, 0); g4.add(capo);
  caixa(capo, mat("#2c2a30"), 1.6, 0.06, 1.7, 0.8, 0, 0);
  const vapor = pontos(120, 0.9, false); g4.add(vapor.o);
  const mulher = criarBoneco({ pele: "#f0c8a8", roupa: "#b8405a", roupa2: "#8a2c44", calca: "#6a2c44", cabelo: "#5a3a22", escala: 0.95 }); mulher.raiz.position.set(5.6, 0, 1.8); g4.add(mulher.raiz);
  const carter4 = criarBoneco(roupaCarter); g4.add(carter4.raiz);

  // ---------- 6: hospital, Carter na cama, Leland ao lado ----------
  const g6 = cenas[6]; piso(g6, "#cfd8dc", 40, 30);
  caixa(g6, mat("#e8eef0"), 40, 14, 0.3, 0, 7, -6);
  caixa(g6, mat("#6a7a88"), 4.2, 0.6, 2, 0, 0.6, 0); caixa(g6, mat("#f4f7fa"), 4, 0.35, 1.8, 0, 1.05, 0); caixa(g6, mat("#9ac0d8"), 2.6, 0.45, 1.84, 0.7, 1.3, 0);
  const carter6 = criarBoneco(roupaCarter); carter6.raiz.rotation.set(-Math.PI / 2, 0, -Math.PI / 2); carter6.raiz.position.set(-1.2, 1.55, 0.1); g6.add(carter6.raiz);
  const leland6 = criarBoneco(lookLeland); leland6.raiz.position.set(2.6, 0, 1.6); leland6.raiz.rotation.y = -0.9; g6.add(leland6.raiz);

  // ---------- 7: escritório: Leland, Kettering e a ideia ----------
  const g7 = cenas[7]; piso(g7, "#7a5a3a", 40, 30);
  caixa(g7, mat("#d9cdb8"), 40, 14, 0.3, 0, 7, -5);
  const lousa = criarQuadro(5.4, 3, (g, W, H) => { g.fillStyle = "#26372d"; g.fillRect(0, 0, W, H); g.fillStyle = "#e8efe8"; g.font = `bold ${H * 0.2}px Arial`; g.textAlign = "center"; g.fillText("SEM MANIVELA!", W / 2, H * 0.4); g.font = `bold ${H * 0.15}px Arial`; g.fillStyle = "#ffd23f"; g.fillText("motor elétrico  +  bateria", W / 2, H * 0.72); });
  lousa.raiz.position.set(0, 5, -4.7); g7.add(lousa.raiz);
  const lel7 = criarBoneco(lookLeland); lel7.raiz.position.set(-2.4, 0, 1.2); lel7.raiz.rotation.y = 0.7; g7.add(lel7.raiz);
  const ket7 = criarBoneco({ pele: "#f0c8a8", roupa: "#e8e8ea", roupa2: "#cfd0d4", calca: "#4a4e60", sapato: "#2a201a", cabelo: "#6a5a4a", oculos: true }); ket7.raiz.position.set(2.2, 0, 1.2); ket7.raiz.rotation.y = -0.7; g7.add(ket7.raiz);
  const lamp7 = new THREE.Mesh(new THREE.SphereGeometry(0.4, 18, 14), new THREE.MeshBasicMaterial({ color: "#fff1a8"})); g7.add(lamp7);

  // ---------- 8: Cadillac 1912 liga sozinho ----------
  const g8 = cenas[8]; ruaDetroit(g8);
  const cad = velho("#1c3a6a"); cad.g.position.set(0, 0, 0); g8.add(cad.g);
  const placa8 = criarQuadro(4.2, 1.4, (g, W, H) => { g.fillStyle = "#f4efe0"; g.fillRect(0, 0, W, H); g.fillStyle = "#1c3a6a"; g.font = `bold ${H * 0.5}px Arial`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("CADILLAC 1912", W / 2, H / 2); }, "#1c3a6a", 1024);
  placa8.raiz.position.set(-3, 3.0, -2.5); g8.add(placa8.raiz);
  const fumo8 = pontos(160, 0.7, false); g8.add(fumo8.o);
  const mot8 = criarBoneco({ ...roupaCarter, roupa: "#44604a" }); mot8.raiz.position.set(-0.2, 0.55, 0.05); mot8.raiz.scale.setScalar(0.5); g8.add(mot8.raiz);
  const mulher8 = criarBoneco({ pele: "#f0c8a8", roupa: "#b8405a", calca: "#6a2c44", cabelo: "#5a3a22", escala: 0.95 }); mulher8.raiz.position.set(4.6, 0, 2.4); g8.add(mulher8.raiz);

  // ---------- 9 e 10: a bateria ----------
  const bateria = (esc = 1) => {
    const g = new THREE.Group();
    caixa(g, mat("#1f242c", { roughness: 0.5 }), 3.6 * esc, 2.2 * esc, 2 * esc, 0, 1.1 * esc, 0);
    caixa(g, mat("#2a3038"), 3.7 * esc, 0.25 * esc, 2.1 * esc, 0, 2.3 * esc, 0);
    [-1, 1].forEach((s) => cil(g, mat(s > 0 ? "#d94a4a" : "#9aa2ad", { metalness: 0.9, roughness: 0.25 }), 0.16 * esc, 0.35 * esc, s * 1.2 * esc, 2.6 * esc, 0.3 * esc));
    const rot = criarQuadro(2.4, 1, (c, W, H) => { c.fillStyle = "#ffd23f"; c.fillRect(0, 0, W, H); c.fillStyle = "#14161a"; c.font = `bold ${H * 0.62}px Arial`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("12 V", W / 2, H / 2); }, "#ffd23f", 512);
    rot.raiz.scale.setScalar(0.55 * esc); rot.raiz.position.set(0, 1.2 * esc, 1.02 * esc); g.add(rot.raiz);
    return g;
  };
  const g9 = cenas[9]; piso(g9, "#6a6e76", 40, 30); caixa(g9, mat("#9aa6b4"), 40, 14, 0.3, 0, 7, -6);
  caixa(g9, mat("#7a5232"), 7, 0.3, 3, 0, 1.0, 0); [-3, 3].forEach((x) => caixa(g9, mat("#5a3c24"), 0.3, 1.0, 2.6, x, 0.5, 0));
  const b9 = bateria(1); b9.position.set(0, 1.15, 0); g9.add(b9);
  const mec9 = criarBoneco({ pele: "#c98a5e", roupa: "#2f5cff", roupa2: "#2347c4", calca: "#2a2e3a", chapeu: "bone", corChapeu: "#2f5cff" }); mec9.raiz.position.set(-4.6, 0, 1.4); mec9.raiz.rotation.y = 0.6; g9.add(mec9.raiz);
  const g10 = cenas[10]; piso(g10, "#6a6e76", 60, 30); caixa(g10, mat("#9aa6b4"), 60, 14, 0.3, 0, 7, -6);
  const c10 = velho("#c8202c"); g10.add(c10.g);
  const b10 = bateria(0.5); g10.add(b10);
  const capo10 = caixa(g10, mat("#c8202c", { metalness: 0.4 }), 1.6, 0.06, 1.7, 2.0, 1.25, 0);

  // ---------- 11: placas de chumbo no ácido ----------
  const g11 = cenas[11]; fundoEsc(g11, "#0b1620");
  const placas = new THREE.Group(); g11.add(placas);
  const NP = 7;
  const mPb = mat("#7d8a99", { metalness: 0.9, roughness: 0.3 }), mPbO2 = mat("#7a4a32", { roughness: 0.7 });
  for (let i = 0; i < NP * 2; i++) caixa(placas, i % 2 ? mPbO2 : mPb, 0.14, 3.2, 3, -2.1 + i * 0.32, 0.2, 0).userData.i = i;
  const acido = new THREE.Mesh(new THREE.BoxGeometry(5.2, 3.2, 3.6), new THREE.MeshPhysicalMaterial({ color: "#6adfc0", transparent: true, opacity: 0.22, roughness: 0.1, transmission: 0.2 })); acido.position.set(0.1, -0.2, 0); placas.add(acido);
  const bolhas = pontos(120, 0.2); placas.add(bolhas.o);

  // ---------- 12: elétrons e lâmpada ----------
  const g12 = cenas[12]; fundoEsc(g12, "#0b1620");
  const placas12 = placas.clone(true); placas12.position.set(0, 0, 0); g12.add(placas12);
  const eletrons = pontos(160, 0.28); g12.add(eletrons.o);
  const lamp12 = new THREE.Mesh(new THREE.SphereGeometry(0.7, 20, 16), new THREE.MeshBasicMaterial({ color: "#3a3a30" })); lamp12.position.set(5.4, 1.6, 0); g12.add(lamp12);
  cil(g12, mat("#9aa2ad", { metalness: 0.8 }), 0.3, 0.5, 5.4, 0.8, 0);
  const luz12 = new THREE.PointLight("#ffd86a", 0, 14, 1.4); luz12.position.copy(lamp12.position); g12.add(luz12);
  [[-2.1, 3.0, 5.2], [2.1, 3.0, 5.2]].forEach(() => 0);
  cil(g12, mat("#d98a3a", { metalness: 0.9 }), 0.05, 7.6, 1.6, 2.6, 0, [0, 0, Math.PI / 2]);

  // ---------- 13: motor de partida + volante, 300 A ----------
  const g13 = cenas[13]; fundoEsc(g13, "#161820"); piso(g13, "#23262e", 40, 30);
  const volante = new THREE.Group(); volante.position.set(1.4, 2.2, 0); g13.add(volante);
  cil(volante, mat("#b8bec7", { metalness: 0.9, roughness: 0.35 }), 2.0, 0.5, 0, 0, 0, [Math.PI / 2, 0, 0], 48);
  for (let i = 0; i < 40; i++) { const a = (i / 40) * Math.PI * 2; const d = caixa(volante, mat("#9aa2ad", { metalness: 0.9 }), 0.26, 0.3, 0.5, Math.cos(a) * 2.05, Math.sin(a) * 2.05, 0); d.rotation.z = a; }
  const partida = new THREE.Group(); partida.position.set(-2.4, 4.0, 0); g13.add(partida);
  cil(partida, mat("#3a4a62", { metalness: 0.7, roughness: 0.4 }), 0.85, 2.6, 0, 0, 0, [0, 0, Math.PI / 2], 28);
  cil(partida, mat("#d98a3a", { metalness: 0.9, roughness: 0.3 }), 0.5, 0.5, 1.5, 0, 0, [0, 0, Math.PI / 2], 20);
  const pinhao = new THREE.Group(); pinhao.position.set(2.1, -0.05, 0); partida.add(pinhao);
  cil(pinhao, mat("#e8c24a", { metalness: 0.9, roughness: 0.3 }), 0.42, 0.45, 0, 0, 0, [Math.PI / 2, 0, 0], 16);
  const bat13 = bateria(0.7); bat13.position.set(-6.2, 0, 0); g13.add(bat13);
  const faisca13 = pontos(220, 0.3); g13.add(faisca13.o);
  const luz13 = new THREE.PointLight("#ffb040", 0, 12, 1.5); luz13.position.set(-3, 5, 2); g13.add(luz13);

  // ---------- 14: 12 chuveiros ----------
  const g14 = cenas[14]; piso(g14, "#bcc8d4", 60, 30); caixa(g14, mat("#e2eaf0"), 60, 14, 0.3, 0, 7, -5);
  const chuv: { mat: THREE.MeshStandardMaterial }[] = [];
  for (let i = 0; i < 12; i++) {
    const g = new THREE.Group(); const x = -5.5 + (i % 6) * 2.2, y = i < 6 ? 6.6 : 3.6; g.position.set(x, y, 0); g14.add(g);
    cil(g, mat("#cfd4da", { metalness: 0.8 }), 0.05, 0.9, 0, 0.5, 0);
    const m = mat("#e8e8ea", { metalness: 0.7, emissive: new THREE.Color("#ff7a2a"), emissiveIntensity: 0 });
    const cab = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.4, 0.2, 18), m); cab.position.y = 0; g.add(cab); chuv.push({ mat: m });
  }
  const agua14 = pontos(360, 0.14); g14.add(agua14.o);

  // ---------- 15: alternador repõe ----------
  const g15 = cenas[15]; piso(g15, "#8a8f96", 40, 30); caixa(g15, mat("#c9d0da"), 40, 14, 0.3, 0, 7, -5);
  const medidor = criarQuadro(4.4, 2.4, () => {}, "#2a2e3a", 512); medidor.raiz.position.set(0, 4.4, -2); g15.add(medidor.raiz);
  const alt = new THREE.Group(); alt.position.set(-3.4, 1.4, 0.6); g15.add(alt);
  cil(alt, mat("#6a7482", { metalness: 0.7 }), 0.9, 1.6, 0, 0, 0, [0, 0, Math.PI / 2], 24);
  const polia = new THREE.Group(); polia.position.x = 1.0; alt.add(polia);
  cil(polia, mat("#c9ced6", { metalness: 0.9 }), 0.7, 0.3, 0, 0, 0, [0, 0, Math.PI / 2], 24); caixa(polia, mat("#ff6a3a"), 0.32, 0.18, 0.18, 0, 0.5, 0);
  const batAlt = bateria(0.6); batAlt.position.set(3.4, 0, 0.6); g15.add(batAlt);

  // ---------- 16: Gaston Planté, 1859 ----------
  const g16 = cenas[16]; piso(g16, "#6e5844", 40, 30); caixa(g16, mat("#a7b3a2"), 40, 14, 0.3, 0, 7, -5);
  const pl = criarBoneco({ pele: "#f0c8a8", roupa: "#3b3b48", roupa2: "#2a2a34", calca: "#2a2a34", sapato: "#1a1612", cabelo: "#3a2a22", bigode: "#3a2a22", gravata: "#a8383a" }); pl.raiz.position.set(-2.6, 0, 1.2); pl.raiz.rotation.y = 0.5; g16.add(pl.raiz);
  caixa(g16, mat("#7a5232"), 4, 0.3, 2, 1.8, 1.5, 0.6); [0.1, 3.5].forEach((x) => caixa(g16, mat("#5a3c24"), 0.25, 1.5, 1.8, x, 0.75, 0.6));
  const pote = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 1.4, 28, 1, true), new THREE.MeshPhysicalMaterial({ color: "#bfe9e4", transparent: true, opacity: 0.35, side: THREE.DoubleSide })); pote.position.set(1.8, 2.35, 0.6); g16.add(pote);
  const rolo = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 1.2, 24), mat("#7d8a99", { metalness: 0.9, roughness: 0.35 })); rolo.position.set(1.8, 2.3, 0.6); g16.add(rolo);
  const ano16 = criarQuadro(3.6, 1.6, (g, W, H) => { g.fillStyle = "#f4efe0"; g.fillRect(0, 0, W, H); g.fillStyle = "#1a1a1a"; g.font = `bold ${H * 0.7}px Arial`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("1859", W / 2, H / 2); }, "#3a2a1a", 768);
  ano16.raiz.position.set(0, 6.2, -4.6); g16.add(ano16.raiz);

  // ---------- 17: Brasil hoje ----------
  const g17 = cenas[17]; piso(g17, "#6a6e74", 160, 40); caixa(g17, mat("#a8a090"), 160, 0.25, 4, 0, 0.12, -6);
  const predios17 = ["#d0d4da", "#b9c4d0", "#e0d2b8", "#a8b8c8", "#c8d0c0"]; for (let i = 0; i < 16; i++) { const h = 8 + rnd(i * 3) * 14; caixa(g17, mat(predios17[i % 5], { roughness: 0.8 }), 8, h, 7, -62 + i * 8.4, h / 2, -12); }
  const carros17: THREE.Group[] = [];
  for (let i = 0; i < 10; i++) { const c = criarCarro({ cor: ["#e8eaee", "#2f5cff", "#c8202c", "#2a2e3a", "#ffd23f", "#1f9b4a", "#9aa2ad", "#ff7a2a", "#8b3dff", "#12d6ff"][i] }); c.g.scale.setScalar(0.16); c.g.rotation.y = i % 2 ? Math.PI / 2 : -Math.PI / 2; g17.add(c.g); carros17.push(c.g); }
  const faixa17 = criarQuadro(9, 1.5, (g, W, H) => { g.fillStyle = "#1f9b4a"; g.fillRect(0, 0, W, H); g.fillStyle = "#ffd23f"; g.fillRect(0, H * 0.8, W, H * 0.2); g.fillStyle = "#fff"; g.font = `bold ${H * 0.5}px Arial`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("BRASIL", W / 2, H * 0.4); }, "#2a2e3a", 1024);
  faixa17.raiz.position.set(0, 7.5, -8.6); g17.add(faixa17.raiz);

  // ---------- 18: final, gira a chave ----------
  const g18 = cenas[18]; ruaDetroit(g18, false);
  caixa(g18, mat("#cfd8e0"), 120, 12, 0.3, 0, 6, -10); const c18 = criarCarro({ cor: "#2f5cff" }); c18.g.scale.setScalar(0.16); c18.g.rotation.y = -Math.PI / 2; g18.add(c18.g);
  const pe = criarBoneco({ ...roupaCarter, roupa: "#44604a" }); pe.raiz.position.set(2.0, 0, 2.6); pe.raiz.rotation.y = -0.4; g18.add(pe.raiz);
  const manivelaMorta = new THREE.Group(); g18.add(manivelaMorta);
  caixa(manivelaMorta, mat("#b8bec7", { metalness: 0.9, roughness: 0.3 }), 0.9, 0.08, 0.08, 0, 0.1, 0); caixa(manivelaMorta, mat("#b8bec7", { metalness: 0.9 }), 0.08, 0.08, 0.5, 0.45, 0.1, 0.25); cil(manivelaMorta, mat("#3a2a1a"), 0.08, 0.4, 0.45, 0.1, 0.55, [Math.PI / 2, 0, 0], 10);
  manivelaMorta.position.set(-1.0, 0, 3.4);
  const farois18 = new THREE.PointLight("#fff2c0", 0, 10, 1.5); g18.add(farois18);
  const fumo18 = pontos(120, 0.6, false); g18.add(fumo18.o);

  aplicarVisual3d(raiz, { alvo: [0, 1.5, 0], sol: [-12, 20, 14], area: 22 });

  // ================= animação =================
  const atualizar = (t: number, cam: THREE.Camera) => {
    const k = cenaEm(t);
    cenas.forEach((g, i) => { g.visible = i === k; });
    const ox = X(k);
    sol.target.position.set(ox, 1, 0); sol.position.set(ox - 12, 20, 14);
    const escuro = k === 11 || k === 12 || k === 13;
    hemi.intensity = escuro ? 0.7 : 1.2;
    sol.intensity = escuro ? 1.0 : k === 0 || k === 1 || k === 2 || k === 3 ? 2.0 : 2.4;
    sol.color.set(k <= 5 ? "#ffd9a8" : "#fff2dc");
    void cam;
    const u = t - CENAS[k];

    // ---- manivela (0, 2, 3, 5) ----
    const cenaManivela = (m: typeof m0, kick: number) => {
      const antes = u < kick;
      const gira = antes ? u * 7 : kick * 7 - Math.min(1, (u - kick) * 5) * 3.2; // depois do tranco volta pra trás
      m.braco.parent!.rotation.x = gira;
      const sinal = antes ? 0 : liso(u, kick, kick + 0.15);
      m.carter.raiz.position.set(5.0 + sinal * 1.3, sinal * 0.15, 0.1); m.carter.raiz.rotation.set(0, -Math.PI / 2 + 0.2 * sinal, sinal * -0.5);
      m.carter.aplicar({ t, bracoD: antes ? -1.0 + Math.sin(u * 7) * 0.5 : -2.5, bracoE: antes ? -0.8 : -1.0, abreD: 0.2, emocao: antes ? "pensando" : "tosse", olharY: antes ? -0.3 : 0.2, boca: antes ? 0 : 0.6, inclina: sinal * 0.3 });
      m.estrela.visible = !antes && u < kick + 0.6;
      m.estrela.scale.setScalar(1 + (u - kick) * 4); m.estrela.rotation.set(u * 5, u * 8, 0);
    };
    if (k === 0) { cenaManivela(m0, -1); m0.estrela.visible = false; m0.carter.raiz.position.set(5.2, 0, 0.8); m0.carter.raiz.rotation.set(0, -0.5, 0); m0.eixo.rotation.x = Math.sin(t * 5) * 0.3 * Math.exp(-t); m0.carter.aplicar({ t, bracoD: -2.5, bracoE: 0.1, emocao: "tosse", olharY: -0.2, boca: 0.4 }); }
    if (k === 2) cenaManivela(m2, 99);
    if (k === 3) cenaManivela(m3, 1.6);
    if (k === 5) cenaManivela(m5, 0.45);

    if (k === 1) {
      taxi.forEach((g, i) => { const dir = i % 2 ? 1 : -1; g.position.x = ((((-30 + i * 14 + dir * t * 3.4) + 60) % 120) + 120) % 120 - 60; });
      povo1.atualizar((i) => [-16 + (i % 9) * 3.6 + rnd(i) * 0.8, -4.5 + Math.floor(i / 9) * 1.2, (rnd(i * 5) - 0.5) * 1.2, Math.abs(Math.sin(t * 6 + i)) * 0.04, 0]);
    }
    if (k === 4) {
      const e = liso(u, 0, 0.8);
      carter4.raiz.position.set(7.8 - e * 2.2, 0, -0.1); carter4.raiz.rotation.y = -Math.PI / 2 - 0.3;
      carter4.aplicar({ t, andar: e < 1 ? 1 : 0, fase: t * 8, emocao: "feliz", bracoD: e >= 1 ? -1.2 : undefined, boca: fala(t) * 0.5 });
      mulher.aplicar({ t, emocao: u > 1.2 ? "triste" : "neutro", bracoE: -0.4, olharX: -0.3, boca: fala(t) * 0.3 });
      capo.rotation.z = -1.0 - 0.1 * Math.sin(t);
      for (let i = 0; i < vapor.n; i++) { const f = ((t * 0.5 + rnd(i)) % 1); vapor.p.setXYZ(i, 3.0 + (rnd(i * 3) - 0.5) * 0.8 + f * 0.6, 1.1 + f * 2.2, (rnd(i * 5) - 0.5) * 1.2); const v = 0.85 - f * 0.3; vapor.c.setXYZ(i, v, v, v); }
      vapor.p.needsUpdate = vapor.c.needsUpdate = true; vapor.m.opacity = 0.55;
    }
    if (k === 6) {
      carter6.aplicar({ t, emocao: "triste", boca: 0, olharY: 0 });
      leland6.aplicar({ t, emocao: "bravo", bracoD: -0.15, olharX: -0.3, boca: fala(t) * 0.5 });
      carter6.raiz.position.y = 1.55 + Math.sin(t * 1.5) * 0.02;
    }
    if (k === 7) {
      const ideia = liso(u, 2.0, 2.4);
      lel7.aplicar({ t, bracoD: -1.3, abreD: 0.3, emocao: "bravo", boca: fala(t) * 0.6 });
      ket7.aplicar({ t, emocao: ideia > 0.5 ? "surpreso" : "pensando", bracoE: ideia > 0.5 ? -2.2 : 0.1, olharY: ideia * 0.5 });
      lamp7.visible = ideia > 0.05; lamp7.position.set(2.2, 3.6 + Math.sin(t * 4) * 0.08, 1.2); lamp7.scale.setScalar(ideia * (1 + 0.08 * Math.sin(t * 9)));
    }
    if (k === 8) {
      const lig = liso(u, 1.2, 1.5);
      cad.g.position.x = -2 + liso(u, 1.5, 4.4) * 7; cad.g.position.y = Math.sin(t * 40) * 0.01 * (1 - lig * 0.8);
      mot8.raiz.position.x = cad.g.position.x - 0.2;
      mot8.aplicar({ t, emocao: "feliz", bracoD: -1.2, bracoE: -1.2 });
      mulher8.aplicar({ t, emocao: lig > 0.5 ? "feliz" : "surpreso", bracoD: lig > 0.5 ? -2.6 : undefined, pulo: lig > 0.5 ? Math.abs(Math.sin(t * 6)) * 0.2 : 0 });
      for (let i = 0; i < fumo8.n; i++) { const f = ((t * 0.7 + rnd(i)) % 1); fumo8.p.setXYZ(i, cad.g.position.x - 3.7 - f * 2.4, 0.4 + f * 1.4, 0.4 + (rnd(i * 5) - 0.5) * 0.8); const v = 0.3 + f * 0.4; fumo8.c.setXYZ(i, v, v, v); }
      fumo8.p.needsUpdate = fumo8.c.needsUpdate = true; fumo8.m.opacity = lig * 0.6;
    }
    if (k === 9) { b9.position.y = 1.15 + Math.sin(t * 2) * 0.05; mec9.aplicar({ t, emocao: "feliz", bracoD: -1.3, abreD: 0.2, boca: fala(t) * 0.4 }); }
    if (k === 10) {
      const sobe = liso(u, 0.5, 1.2), vai = liso(u, 1.2, 2.2);
      capo10.rotation.z = -sobe * 1.0; capo10.position.set(2.0 + sobe * 0.1, 1.25 + sobe * 0.4, 0);
      b10.position.set(2.6 - vai * 2.6, 1.0 + sobe * 1.5 + vai * 0.3, 0); b10.scale.setScalar(1 + vai * 1.6); b10.rotation.y = vai * 0.7;
    }
    if (k === 11) {
      placas.rotation.y = -0.4 + Math.sin(t * 0.5) * 0.15;
      for (let i = 0; i < bolhas.n; i++) { const f = ((t * 0.3 + rnd(i)) % 1); bolhas.p.setXYZ(i, -2.2 + rnd(i * 3) * 4.4, -1.4 + f * 3.0, (rnd(i * 5) - 0.5) * 2.6); bolhas.c.setXYZ(i, 0.5, 0.9, 0.8); }
      bolhas.p.needsUpdate = bolhas.c.needsUpdate = true;
    }
    if (k === 12) {
      const on = liso(u, 1.0, 1.6);
      for (let i = 0; i < eletrons.n; i++) {
        const f = ((t * 0.45 + rnd(i)) % 1);
        const seg = f < 0.35 ? [-2.1 + rnd(i * 3) * 4.2 * (1 - f / 0.35) + 0, -1.2 + (f / 0.35) * 4.2, 0] : [1.6 + ((f - 0.35) / 0.65) * 3.8, 3.0 - ((f - 0.35) / 0.65) * 1.4, 0];
        eletrons.p.setXYZ(i, seg[0], seg[1], (rnd(i * 7) - 0.5) * 0.4); eletrons.c.setXYZ(i, 1, 0.85, 0.2);
      }
      eletrons.p.needsUpdate = eletrons.c.needsUpdate = true; eletrons.m.opacity = 0.3 + 0.7 * on;
      (lamp12.material as THREE.MeshBasicMaterial).color.set(on > 0.5 ? "#fff1a8" : "#3a3a30"); luz12.intensity = 60 * on;
      placas12.rotation.y = -0.3;
    }
    if (k === 13) {
      const gira = liso(u, 0.8, 1.2);
      const eng = liso(u, 0.8, 1.2);
      partida.position.x = -2.4 + eng * 0.9; pinhao.rotation.y = u * 30 * gira; volante.rotation.z = u * 3 * gira;
      luz13.intensity = 80 * gira * (0.8 + 0.2 * Math.sin(t * 30));
      for (let i = 0; i < faisca13.n; i++) { const f = ((t * 1.8 + rnd(i)) % 1); faisca13.p.setXYZ(i, -5.2 + f * 3.0, 0.8 + Math.sin(f * 3) * 2.4 + (rnd(i * 5) - 0.5) * 0.3, (rnd(i * 3) - 0.5) * 0.4); faisca13.c.setXYZ(i, 1, 0.8, 0.25); }
      faisca13.p.needsUpdate = faisca13.c.needsUpdate = true; faisca13.m.opacity = 0.2 + 0.8 * gira;
    }
    if (k === 14) {
      const ate = Math.floor(liso(u, 0.3, 3.0) * 12 + 0.01);
      chuv.forEach((c, i) => { c.mat.emissiveIntensity = i < ate ? 1.0 : 0; });
      for (let i = 0; i < agua14.n; i++) {
        const cx = i % 12, f = ((t * 1.2 + rnd(i)) % 1);
        const ativo = cx < ate;
        const x = -5.5 + (cx % 6) * 2.2 + (rnd(i * 3) - 0.5) * 0.7, y0 = cx < 6 ? 6.4 : 3.4;
        agua14.p.setXYZ(i, x, ativo ? y0 - f * 3.0 : -50, (rnd(i * 5) - 0.5) * 0.6); agua14.c.setXYZ(i, 0.5, 0.8, 1);
      }
      agua14.p.needsUpdate = agua14.c.needsUpdate = true;
    }
    if (k === 15) {
      const c = medidor.canvas, g = c.getContext("2d")!;
      const nivel = 1 - 0.9 * liso(u, 0.1, 0.9) + 0.9 * liso(u, 1.4, 3.2);
      g.fillStyle = "#1b2030"; g.fillRect(0, 0, c.width, c.height);
      g.strokeStyle = "#e8eef8"; g.lineWidth = 12; g.strokeRect(60, 70, c.width - 180, c.height - 140); g.fillStyle = "#e8eef8"; g.fillRect(c.width - 120, c.height * 0.38, 50, c.height * 0.24);
      g.fillStyle = nivel < 0.3 ? "#ff5a4a" : "#3fdc66"; g.fillRect(80, 90, (c.width - 220) * nivel, c.height - 180);
      medidor.tex.needsUpdate = true;
      polia.rotation.x = t * 14;
    }
    if (k === 16) {
      pl.aplicar({ t, emocao: "feliz", bracoD: -1.2, abreD: 0.25, boca: fala(t) * 0.5 });
      rolo.rotation.y = t * 0.8;
    }
    if (k === 17) {
      carros17.forEach((g, i) => { const dir = i % 2 ? 1 : -1; g.position.set((((-60 + i * 12 + dir * t * 6) + 70) % 140 + 140) % 140 - 70, 0, i % 2 ? 3.2 : -2.4); });
    }
    if (k === 18) {
      const lig = liso(u, 0.8, 1.1);
      pe.aplicar({ t, emocao: "feliz", bracoD: -2.4 * liso(u, 1.4, 1.8), boca: fala(t) * 0.4 });
      farois18.intensity = 50 * lig; farois18.position.set(4.2, 1.0, 0);
      c18.g.position.y = Math.sin(t * 35) * 0.012 * (1 - lig * 0.9);
      for (let i = 0; i < fumo18.n; i++) { const f = ((t * 0.7 + rnd(i)) % 1); fumo18.p.setXYZ(i, -3.7 - f * 2.4, 0.4 + f * 1.3, 0.4 + (rnd(i * 5) - 0.5) * 0.8); const v = 0.3 + f * 0.4; fumo18.c.setXYZ(i, v, v, v); }
      fumo18.p.needsUpdate = fumo18.c.needsUpdate = true; fumo18.m.opacity = lig * 0.55;
    }
    void L;
  };
  return { raiz, atualizar };
};
