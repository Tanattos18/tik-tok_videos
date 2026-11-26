import * as THREE from "three";
import { criarCarro } from "../../../base/biblioteca/carro";
import { criarBoneco, criarQuadro } from "../../../base/kit/boneco3d";
import { janela, liso } from "../../../base/mat";
import { aplicarVisual3d } from "../../../base/visual3d";
import { CENAS, cenaEm, fala, quando } from "./tempo";

// Bateria do carro, formato "história com gente": Byron Carter, a manivela, Leland, Kettering e a bateria por dentro.
// Cada cena é um grupo longe dos outros (x = 400·k); só a da vez fica visível. Tudo deriva de t.
export const X = (k: number) => k * 400;
const mat = (cor: string, o: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color: cor, roughness: 0.6, ...o });
const caixa = (pai: THREE.Object3D, m: THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number) => {
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); pai.add(b); return b;
};
const cil = (pai: THREE.Object3D, m: THREE.Material, rt: number, rb: number, h: number, x: number, y: number, z: number, rz = 0, rx = 0) => {
  const c = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, 20), m); c.position.set(x, y, z); c.rotation.set(rx, 0, rz); pai.add(c); return c;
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
const texto = (g: CanvasRenderingContext2D, s: string, x: number, y: number, tam: number, cor: string) => { g.fillStyle = cor; g.font = `bold ${tam}px Arial`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(s, x, y); };

// Motor de partida: cilindro azul-aço com engrenagem e fio
const criarPartida = (escala = 1) => {
  const g = new THREE.Group();
  const aco = mat("#7d8795", { metalness: 0.85, roughness: 0.3 });
  cil(g, aco, 0.5, 0.5, 1.5, 0, 0, 0, Math.PI / 2);
  cil(g, mat("#3a3f4a", { metalness: 0.7 }), 0.52, 0.52, 0.12, -0.55, 0, 0, Math.PI / 2);
  cil(g, mat("#b8bec8", { metalness: 0.9, roughness: 0.25 }), 0.2, 0.2, 0.6, 1.05, 0, 0, Math.PI / 2);
  const engr = new THREE.Group(); engr.position.set(1.45, 0, 0); g.add(engr);
  cil(engr, mat("#d8dde6", { metalness: 0.95, roughness: 0.2 }), 0.34, 0.34, 0.16, 0, 0, 0, Math.PI / 2);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; caixa(engr, mat("#d8dde6", { metalness: 0.95, roughness: 0.2 }), 0.18, 0.1, 0.1, 0, Math.sin(a) * 0.36, Math.cos(a) * 0.36).rotation.x = -a; }
  const sol = cil(g, mat("#8a6a2a", { metalness: 0.7 }), 0.28, 0.28, 0.7, -0.2, 0.7, 0);
  const brilho = new THREE.MeshStandardMaterial({ color: "#2a3f7a", emissive: new THREE.Color("#3b8bff"), emissiveIntensity: 0, roughness: 0.4 });
  caixa(g, brilho, 0.3, 0.2, 0.3, -0.2, 1.1, 0);
  g.scale.setScalar(escala);
  return { g, engr, aco: aco as THREE.MeshStandardMaterial, brilho, sol };
};

// Bateria por dentro: casca transparente, 6 células de placas de chumbo (cinza e marrom) e ácido
const criarInterior = (g: THREE.Group) => {
  const casca = new THREE.MeshPhysicalMaterial({ color: "#d9e6ff", transparent: true, opacity: 0.2, roughness: 0.1, transmission: 0.0, depthWrite: false });
  caixa(g, casca, 6.4, 3.6, 3.2, 0, 1.8, 0);
  const acido = new THREE.MeshStandardMaterial({ color: "#c7e04a", transparent: true, opacity: 0.4, roughness: 0.2, depthWrite: false, emissive: new THREE.Color("#8aa820"), emissiveIntensity: 0.15 });
  caixa(g, acido, 6.2, 2.4, 3.0, 0, 1.3, 0);
  const placas: THREE.MeshStandardMaterial[] = [];
  for (let c = 0; c < 6; c++) {
    for (let i = 0; i < 4; i++) {
      const neg = i % 2 === 0;
      const m = new THREE.MeshStandardMaterial({ color: neg ? "#7b8494" : "#7a4a2a", metalness: 0.8, roughness: 0.35, emissive: new THREE.Color(neg ? "#3b8bff" : "#ffb347"), emissiveIntensity: 0 });
      placas.push(m);
      caixa(g, m, 0.09, 2.7, 2.7, -2.75 + c * 1.1 + i * 0.2 - 0.3, 1.5, 0);
    }
  }
  caixa(g, mat("#1e222a"), 6.6, 0.28, 3.4, 0, 3.7, 0); // tampa
  const polo = (x: number, cor: string) => { cil(g, mat("#cfd5de", { metalness: 0.95, roughness: 0.25 }), 0.28, 0.32, 0.55, x, 4.1, 0); caixa(g, mat(cor), 0.5, 0.05, 0.5, x, 3.88, 0); };
  polo(-2.6, "#ff3b3b"); polo(2.6, "#222222");
  const bolhas = pontos(160, 0.2);
  g.add(bolhas.o);
  return { placas, acido, bolhas, casca };
};

export const construirMundo = () => {
  const raiz = new THREE.Group();
  const cenas: THREE.Group[] = CENAS.map((_, k) => { const g = new THREE.Group(); g.position.x = X(k); raiz.add(g); return g; });
  const hemi = new THREE.HemisphereLight("#fff1dc", "#6a5a48", 1.2);
  const sol = new THREE.DirectionalLight("#fff2dc", 2.4);
  sol.castShadow = true;
  raiz.add(hemi, sol, sol.target);
  const lamp = new THREE.PointLight("#ffd38a", 0, 30, 1.6);
  raiz.add(lamp);

  const CARTER = { pele: "#f0c8a8", roupa: "#7a5a3a", roupa2: "#4a3a2a", calca: "#3d3a40", sapato: "#2a201a", cabelo: "#4a3224", chapeu: "fedora" as const, corChapeu: "#5b4a3a", bigode: "#4a3224", gravata: "#8a2b2b" };
  const carter = () => criarBoneco(CARTER);
  const mulher = () => criarBoneco({ pele: "#e8b89a", roupa: "#b04a6a", roupa2: "#80304a", calca: "#80304a", cabelo: "#5a2a1a", chapeu: "bone", corChapeu: "#e8d8c0" });
  const velho = () => criarBoneco({ pele: "#f0c8a8", roupa: "#2a2a30", roupa2: "#1a1a20", calca: "#2a2a30", cabelo: "#e8e4dc", bigode: "#e8e4dc", gravata: "#8a2b2b", oculos: false });

  // ---------- 0 e 13: rua de Detroit, carro parado e a mulher ----------
  const rua = (k: number) => {
    const g = cenas[k];
    caixa(g, mat("#9a8a70", { roughness: 0.95 }), 80, 0.2, 40, 0, -0.1, 0);
    caixa(g, mat("#b8a98c"), 80, 0.25, 4, 0, 0.12, -6.5);
    const cores = ["#b98e6b", "#a8806a", "#c9a27c", "#9a7a62", "#bfa588"];
    for (let i = 0; i < 8; i++) {
      const h = 7 + rnd(i + k) * 6;
      caixa(g, mat(cores[i % 5], { roughness: 0.85 }), 7, h, 5, -26 + i * 7.4, h / 2, -10);
      for (let j = 0; j < Math.floor(h / 3); j++) caixa(g, mat("#3a3530"), 1.4, 1.1, 0.1, -26 + i * 7.4, 2.2 + j * 3, -7.45);
    }
    const poste = cil(g, mat("#2a2a2e", { metalness: 0.5 }), 0.08, 0.1, 5, -4.5, 2.5, -4.6);
    void poste;
    const carro = criarCarro({ cor: "#1f3a2e" }); carro.g.scale.setScalar(0.16); carro.g.rotation.y = Math.PI; g.add(carro.g);
    const manivela = new THREE.Group(); manivela.position.set(0, 0.85, 3.55); g.add(manivela);
    const aco = mat("#c8ccd2", { metalness: 0.9, roughness: 0.25 });
    cil(manivela, aco, 0.05, 0.05, 0.7, 0, 0, 0.35, 0, Math.PI / 2);
    cil(manivela, aco, 0.05, 0.05, 0.9, 0, -0.45, 0.7);
    cil(manivela, mat("#5a3a22"), 0.09, 0.09, 0.4, 0, -0.9, 0.7, Math.PI / 2);
    const c = carter(), m = mulher(), fumaca = pontos(60, 0.9, false);
    g.add(c.raiz, m.raiz, fumaca.o);
    return { g, carro, c, m, manivela, fumaca };
  };
  const r0 = rua(0), r13 = rua(13), r1 = rua(1), r2 = rua(2);
  // cenas 1 e 2 usam o mesmo desenho de rua (cada uma com seus personagens)

  // ---------- 3: cama ----------
  const g3 = cenas[3];
  caixa(g3, mat("#8a7a64"), 30, 0.2, 30, 0, -0.1, 0);
  caixa(g3, mat("#d8d0bc"), 30, 12, 0.3, 0, 6, -5);
  caixa(g3, mat("#6a4a30"), 4.2, 0.7, 2.2, 0, 0.35, 0);
  caixa(g3, mat("#f3f0e8"), 4.0, 0.3, 2.0, 0, 0.85, 0);
  caixa(g3, mat("#cfd8e8"), 1.0, 0.25, 1.4, -1.5, 1.1, 0);
  const janela3 = criarQuadro(2.6, 3.2, (g, W, H) => { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, "#9ac4ea"); gr.addColorStop(1, "#e8f0f8"); g.fillStyle = gr; g.fillRect(0, 0, W, H); g.fillStyle = "#fff"; g.fillRect(W / 2 - 6, 0, 12, H); g.fillRect(0, H / 2 - 6, W, 12); }, "#5a3a22");
  janela3.raiz.position.set(2.5, 3.2, -4.8); g3.add(janela3.raiz);
  const c3 = carter(); g3.add(c3.raiz);
  const luzJanela = new THREE.PointLight("#cfe4ff", 12, 20, 1.5); luzJanela.position.set(2.5, 3.5, -2); g3.add(luzJanela);

  // ---------- 4: escritório do Leland ----------
  const g4 = cenas[4];
  caixa(g4, mat("#5a3e2a", { roughness: 0.8 }), 30, 0.2, 30, 0, -0.1, 0);
  caixa(g4, mat("#7a2a30"), 30, 12, 0.3, 0, 6, -5);
  caixa(g4, mat("#4a2e1a"), 5, 0.3, 2.2, 0, 1.6, -1.2);
  [-2.2, 2.2].forEach((x) => caixa(g4, mat("#3a2414"), 0.3, 1.6, 2, x, 0.8, -1.2));
  const quadroCad = criarQuadro(3.6, 2.2, (g, W, H) => { g.fillStyle = "#1c1c20"; g.fillRect(0, 0, W, H); texto(g, "CADILLAC", W / 2, H * 0.42, H * 0.28, "#e8c25a"); texto(g, "DETROIT", W / 2, H * 0.74, H * 0.14, "#e8e4d8"); }, "#c8a23a");
  quadroCad.raiz.position.set(-2.4, 4.4, -4.7); g4.add(quadroCad.raiz);
  const retrato = criarQuadro(1.9, 2.4, (g, W, H) => { g.fillStyle = "#d8cbb0"; g.fillRect(0, 0, W, H); g.fillStyle = "#f0c8a8"; g.beginPath(); g.arc(W / 2, H * 0.4, W * 0.24, 0, 7); g.fill(); g.fillStyle = "#5b4a3a"; g.fillRect(W * 0.2, H * 0.14, W * 0.6, H * 0.1); g.fillStyle = "#7a5a3a"; g.fillRect(W * 0.25, H * 0.68, W * 0.5, H * 0.3); texto(g, "BYRON CARTER", W / 2, H * 0.96, W * 0.1, "#2a2018"); }, "#2a2018");
  retrato.raiz.position.set(2.8, 4.2, -4.7); g4.add(retrato.raiz);
  const leland = velho(); leland.raiz.position.set(0, 0, 0.8); g4.add(leland.raiz);
  const manivela4 = new THREE.Group(); g4.add(manivela4);
  const aco4 = mat("#c8ccd2", { metalness: 0.9, roughness: 0.25 });
  const mA = cil(manivela4, aco4, 0.07, 0.07, 0.9, 0, 0, 0, 0, Math.PI / 2), mB = cil(manivela4, aco4, 0.07, 0.07, 0.9, 0, -0.45, 0.45);
  void mA; void mB;

  // ---------- 5: oficina do Kettering ----------
  const g5 = cenas[5];
  caixa(g5, mat("#6a6458", { roughness: 0.9 }), 30, 0.2, 30, 0, -0.1, 0);
  caixa(g5, mat("#7c8a90"), 30, 12, 0.3, 0, 6, -5);
  caixa(g5, mat("#7a5232"), 6, 0.3, 2.2, 0, 1.6, -0.6);
  [-2.7, 2.7].forEach((x) => caixa(g5, mat("#5a3c24"), 0.3, 1.6, 2, x, 0.8, -0.6));
  const kett = criarBoneco({ pele: "#f0c8a8", roupa: "#e8e8e0", roupa2: "#b8b8b0", calca: "#3a3f4a", cabelo: "#3a2a22", oculos: true });
  kett.raiz.position.set(-0.4, 0, 1.0); g5.add(kett.raiz);
  const part5 = criarPartida(1.1); part5.g.position.set(1.1, 2.4, -0.5); g5.add(part5.g);
  const calend = criarQuadro(2.2, 2.6, (g, W, H) => { g.fillStyle = "#fbf7ee"; g.fillRect(0, 0, W, H); g.fillStyle = "#d23a2a"; g.fillRect(0, 0, W, H * 0.28); texto(g, "1912", W / 2, H * 0.64, H * 0.36, "#1a1a1a"); }, "#3a3f4a");
  calend.raiz.position.set(-3.6, 4.4, -4.7); g5.add(calend.raiz);
  const cad5 = criarCarro({ cor: "#2a2a32" }); cad5.g.scale.setScalar(0.16); cad5.g.rotation.y = Math.PI * 0.8; cad5.g.position.set(5.5, 0, -3); g5.add(cad5.g);
  const lampada = new THREE.Mesh(new THREE.SphereGeometry(0.35, 18, 14), new THREE.MeshBasicMaterial({ color: "#fff1a8" })); g5.add(lampada);
  const fa5 = pontos(120, 0.2); g5.add(fa5.o);

  // ---------- 6: motor de partida grande ----------
  const g6 = cenas[6];
  caixa(g6, mat("#2a2e3a", { roughness: 0.5, metalness: 0.2 }), 30, 0.2, 30, 0, -0.1, 0);
  const fundo6 = new THREE.Mesh(new THREE.SphereGeometry(40, 20, 14), new THREE.MeshBasicMaterial({ color: "#2b3350", side: THREE.BackSide })); g6.add(fundo6);
  const part6 = criarPartida(1.7); part6.g.position.set(0, 1.4, 0); g6.add(part6.g);
  const kett6 = criarBoneco({ pele: "#f0c8a8", roupa: "#e8e8e0", roupa2: "#b8b8b0", calca: "#3a3f4a", cabelo: "#3a2a22", oculos: true });
  kett6.raiz.position.set(-2.8, 0, 1.2); kett6.raiz.rotation.y = 0.5; g6.add(kett6.raiz);
  const suor = pontos(60, 0.25, false); g6.add(suor.o);

  // ---------- 7: bateria por fora, carro ao fundo ----------
  const g7 = cenas[7];
  caixa(g7, mat("#4a4e56", { roughness: 0.8 }), 40, 0.2, 40, 0, -0.1, 0);
  caixa(g7, mat("#8a9099"), 40, 12, 0.3, 0, 6, -6);
  const moderno = criarCarro({ cor: "#c8202c" }); moderno.g.scale.setScalar(0.16); moderno.g.rotation.y = Math.PI * 0.7; moderno.g.position.set(-5.5, 0, -2); g7.add(moderno.g);
  const bat7 = new THREE.Group(); bat7.position.set(0.8, 0, 1.5); g7.add(bat7);
  caixa(bat7, mat("#23262e", { roughness: 0.5 }), 4.4, 2.6, 2.2, 0, 1.3, 0);
  caixa(bat7, mat("#ffd23f"), 4.5, 0.55, 2.3, 0, 2.6, 0);
  const rotulo = criarQuadro(3.2, 1.2, (g, W, H) => { g.fillStyle = "#ffd23f"; g.fillRect(0, 0, W, H); texto(g, "12 V", W * 0.3, H / 2, H * 0.6, "#1a1a1a"); texto(g, "Pb", W * 0.78, H / 2, H * 0.6, "#a02020"); }, "#23262e", 512);
  rotulo.raiz.position.set(0, 1.4, 1.14); bat7.add(rotulo.raiz);
  [-1.5, 1.5].forEach((x, i) => cil(bat7, mat("#cfd5de", { metalness: 0.95, roughness: 0.25 }), 0.26, 0.3, 0.5, x, 3.15, 0).material = mat(i ? "#222" : "#d03030"));
  const tampaBat = new THREE.Group(); tampaBat.position.set(0.8, 0, 1.5); g7.add(tampaBat);
  const cabo7 = cil(g7, mat("#d03030"), 0.1, 0.1, 5, -3.2, 2.6, 1.5, Math.PI / 2); void cabo7;

  // ---------- 8: placas por dentro ----------
  const g8 = cenas[8];
  caixa(g8, mat("#1a1e2a", { roughness: 0.5 }), 40, 0.2, 40, 0, -0.1, 0);
  const fundo8 = new THREE.Mesh(new THREE.SphereGeometry(40, 20, 14), new THREE.MeshBasicMaterial({ color: "#1d2a46", side: THREE.BackSide })); g8.add(fundo8);
  const int8 = criarInterior(g8);
  const luz8 = new THREE.PointLight("#bfe0ff", 22, 22, 1.4); luz8.position.set(0, 5, 5); g8.add(luz8);

  // ---------- 9: reação, elétrons ----------
  const g9 = cenas[9];
  caixa(g9, mat("#1a1e2a", { roughness: 0.5 }), 40, 0.2, 40, 0, -0.1, 0);
  const fundo9 = new THREE.Mesh(new THREE.SphereGeometry(40, 20, 14), new THREE.MeshBasicMaterial({ color: "#1d2a46", side: THREE.BackSide })); g9.add(fundo9);
  const int9 = criarInterior(g9);
  const eletrons = pontos(420, 0.28); g9.add(eletrons.o);
  const luz9 = new THREE.PointLight("#5aa8ff", 0, 22, 1.4); luz9.position.set(0, 3, 4); g9.add(luz9);
  const chave = new THREE.Group(); g9.add(chave);
  cil(chave, mat("#d8b85a", { metalness: 0.9, roughness: 0.25 }), 0.12, 0.12, 1.2, 0, 0, 0, Math.PI / 2);
  const anelC = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.09, 10, 24), mat("#d8b85a", { metalness: 0.9, roughness: 0.25 })); anelC.position.x = -0.8; chave.add(anelC);
  caixa(chave, mat("#d8b85a", { metalness: 0.9 }), 0.16, 0.34, 0.1, 0.35, -0.2, 0);

  // ---------- 10: 300 A = 12 chuveiros ----------
  const g10 = cenas[10];
  caixa(g10, mat("#2a3550", { roughness: 0.6 }), 40, 0.2, 40, 0, -0.1, 0);
  caixa(g10, mat("#1b2a44"), 40, 14, 0.3, 0, 7, -5);
  for (let i = 0; i < 40; i++) caixa(g10, mat("#3f6fb0"), 0.04, 14, 0.05, -20 + i, 7, -4.8);
  const chuveiros: THREE.Group[] = [];
  const agua10 = pontos(600, 0.16);
  for (let i = 0; i < 12; i++) {
    const q = new THREE.Group();
    const aco = mat("#c8ccd2", { metalness: 0.9, roughness: 0.25 });
    cil(q, aco, 0.07, 0.07, 1.4, 0, 0.7, 0);
    const cab = new THREE.Mesh(new THREE.ConeGeometry(0.5, 0.35, 20), aco); cab.rotation.x = Math.PI; cab.rotation.z = -0.4; cab.position.set(0.25, -0.05, 0); q.add(cab);
    q.position.set(-6.6 + (i % 6) * 2.6, 4.8 - Math.floor(i / 6) * 0.0, -3.2 + Math.floor(i / 6) * 3.0); g10.add(q); chuveiros.push(q);
  }
  g10.add(agua10.o);
  const bat10 = new THREE.Group(); bat10.position.set(-9, 0, 1); g10.add(bat10);
  caixa(bat10, mat("#23262e"), 2.4, 1.6, 1.4, 0, 0.8, 0); caixa(bat10, mat("#ffd23f"), 2.5, 0.35, 1.5, 0, 1.6, 0);
  const lamp10 = new THREE.PointLight("#9ad8ff", 40, 30, 1.4); lamp10.position.set(0, 7, 4); g10.add(lamp10);

  // ---------- 11: a partida (carro vibrando) ----------
  const g11 = cenas[11];
  caixa(g11, mat("#5a5e66", { roughness: 0.85 }), 60, 0.2, 40, 0, -0.1, 0);
  caixa(g11, mat("#d8d4c8"), 60, 12, 0.3, 0, 6, -7);
  const carro11 = criarCarro({ cor: "#c8202c" }); carro11.g.scale.setScalar(0.16); carro11.g.rotation.y = Math.PI * 0.85; g11.add(carro11.g);
  const fumaca11 = pontos(160, 0.8, false); g11.add(fumaca11.o);
  const farol11 = new THREE.PointLight("#fff2c0", 0, 14, 1.6); farol11.position.set(0.8, 1.0, 5.4); g11.add(farol11);
  const part11 = criarPartida(1.3); part11.g.position.set(4.6, 1.6, 1.0); g11.add(part11.g);

  // ---------- 12: hoje ----------
  const g12 = cenas[12];
  caixa(g12, mat("#6a6e76", { roughness: 0.85 }), 60, 0.2, 40, 0, -0.1, 0);
  caixa(g12, mat("#e8eef4"), 60, 12, 0.3, 0, 6, -7);
  const carro12 = criarCarro({ cor: "#2f5cff" }); carro12.g.scale.setScalar(0.16); carro12.g.rotation.y = Math.PI * 0.8; carro12.g.position.set(3.5, 0, -1.5); g12.add(carro12.g);
  const mod = criarBoneco({ pele: "#c98a5e", roupa: "#3b6bff", roupa2: "#2a4a9a", calca: "#2a2d3a", cabelo: "#2a1a12", chapeu: "bone", corChapeu: "#12d6ff" });
  g12.add(mod.raiz);
  const lixo = new THREE.Group(); lixo.position.set(-4.5, 0, 2.2); g12.add(lixo);
  cil(lixo, mat("#4a4e58"), 0.9, 0.7, 1.7, 0, 0.85, 0);
  const manivela12 = new THREE.Group(); manivela12.position.set(-4.5, 1.9, 2.2); g12.add(manivela12);
  const aco12 = mat("#c8ccd2", { metalness: 0.9, roughness: 0.25 });
  cil(manivela12, aco12, 0.07, 0.07, 1.1, 0, 0, 0, 0, Math.PI / 2); cil(manivela12, aco12, 0.07, 0.07, 1.2, 0, -0.55, 0.55);
  const brilho12 = pontos(80, 0.3); g12.add(brilho12.o);

  aplicarVisual3d(raiz, { alvo: [0, 1.5, 0], sol: [-12, 20, 14], area: 22 });

  // ================= animação =================
  const atualizar = (t: number, _cam: THREE.Camera) => {
    const k = cenaEm(t);
    cenas.forEach((g, i) => { g.visible = i === k; });
    const ox = X(k);
    const interior = k === 3 || k === 4 || k === 5 || k === 6 || k === 7 || k === 8 || k === 9 || k === 10;
    sol.target.position.set(ox, 1, 0); sol.position.set(ox - 12, 20, 14);
    hemi.intensity = k === 8 || k === 9 ? 0.7 : interior ? 1.1 : 1.3;
    sol.intensity = interior ? 1.2 : 2.2;
    lamp.intensity = 0;
    const u = t - CENAS[k];
    const rodaRua = (r: typeof r0, cena: number) => {
      const w = t - CENAS[cena];
      r.manivela.visible = cena !== 0 && cena !== 13 || true;
      void w;
    };
    void rodaRua;

    // ---- 0 e 13: rua, 1: manivela, 2: coice ----
    if (k === 0 || k === 13) {
      const r = k === 0 ? r0 : r13;
      r.c.raiz.position.set(-0.6, 0, 5); r.c.raiz.rotation.y = 0.15;
      r.m.raiz.position.set(2.0, 0, 3.4); r.m.raiz.rotation.y = -0.4;
      const emo = k === 0 ? "surpreso" : "surpreso";
      r.c.aplicar({ t, emocao: emo, olharX: -0.2, boca: k === 0 ? fala(t) * 0.4 : 0.3, bracoE: -0.3 });
      r.m.aplicar({ t, emocao: "triste", bracoE: -1.2, bracoD: -0.4, abreD: 0.5, boca: 0 });
      r.manivela.rotation.z = 0;
      for (let i = 0; i < r.fumaca.n; i++) { const f = ((t * 0.5 + rnd(i)) % 1); r.fumaca.p.setXYZ(i, 0.5 + Math.sin(i + t) * 0.3 * f, 1.1 + f * 1.8, 3.2 - f * 0.4); const v = 0.7 - f * 0.2; r.fumaca.c.setXYZ(i, v, v, v); }
      r.fumaca.p.needsUpdate = r.fumaca.c.needsUpdate = true; r.fumaca.m.opacity = 0.5;
    }
    if (k === 1) {
      r1.c.raiz.position.set(1.4, 0, 4.7); r1.c.raiz.rotation.y = Math.PI * 0.82;
      const gira = t * 9;
      r1.manivela.rotation.z = gira;
      r1.c.aplicar({ t, emocao: "pensando", bracoD: -1.6 + Math.sin(gira) * 0.35, bracoE: -0.4, abreD: 0.1, olharX: -0.3, inclina: 0.2 });
      r1.m.raiz.position.set(-3.2, 0, 5.5); r1.m.raiz.rotation.y = 0.6; r1.m.aplicar({ t, emocao: "triste", bracoE: -1.0, abreE: 0.4 });
      r1.fumaca.m.opacity = 0;
    }
    if (k === 2) {
      const coice = quando("coice", CENAS[2]) - 0.1;
      const z = liso(t, coice, coice + 0.18);
      const gira = t < coice ? t * 9 : -((t - coice) * 40) * Math.max(0, 1 - (t - coice) * 2.2);
      r2.manivela.rotation.z = gira;
      r2.c.raiz.position.set(1.4 + z * 2.6, z * Math.max(0, 1 - (t - coice) * 1.0) * 0.6, 4.7 + z * 1.5);
      r2.c.raiz.rotation.set(0, Math.PI * 0.82 - z * 0.9, -z * 0.5);
      const apos = t > coice;
      r2.c.aplicar({ t, emocao: apos ? "tosse" : "pensando", bracoD: apos ? -2.4 : -1.6 + Math.sin(gira) * 0.35, bracoE: apos ? -2.2 : -0.4, inclina: apos ? -0.3 : 0.2, olharX: -0.3, pulo: z * 0.4 * Math.max(0, 1 - (t - coice) * 2) });
      r2.m.raiz.position.set(-3.2, 0, 5.5); r2.m.raiz.rotation.y = 0.6; r2.m.aplicar({ t, emocao: apos ? "surpreso" : "triste", bracoE: -1.0, bracoD: apos ? -1.6 : 0.2, abreE: 0.5 });
      r2.carro.g.position.y = apos ? Math.sin((t - coice) * 50) * 0.03 * Math.max(0, 1 - (t - coice) * 2.5) : 0;
      r2.fumaca.m.opacity = 0;
    }
    if (k === 3) {
      c3.raiz.position.set(0, 0.95, 0.2); c3.raiz.rotation.set(0, 0, -Math.PI / 2 + 0.05); // deitado, cabeça à esquerda
      c3.raiz.rotation.y = 0;
      c3.aplicar({ t, emocao: "triste", boca: 0, olharY: 0.3, bracoE: 0.3, bracoD: 0.3 });
      luzJanela.intensity = 12 + Math.sin(t * 1.3) * 2; // mais baixa: a cama branca estourava
    }
    if (k === 4) {
      const ideia = liso(u, 3.0, 3.25);
      leland.raiz.position.set(0, 0, 1.0);
      leland.aplicar({ t, emocao: ideia > 0.5 ? "bravo" : "triste", bracoD: ideia > 0.5 ? -2.4 : -0.5, bracoE: -0.5, abreD: 0.2, boca: fala(t) * 0.7, olharX: 0.2 });
      const quebra = liso(u, 3.0, 3.4);
      manivela4.position.set(-0.8 - quebra * 0.4, 2.1 + Math.abs(Math.sin(u * 10)) * 0.02 * quebra, 0.2);
      manivela4.rotation.set(0, 0, quebra * 0.4 + 0.2);
      mB.position.set(0, -0.45 - quebra * 0.5, 0.45); mB.rotation.z = quebra * 0.9;
      lamp.intensity = 0;
    }
    if (k === 5) {
      const ideia = liso(u, 0.6, 0.9);
      kett.aplicar({ t, emocao: ideia > 0.5 ? "feliz" : "pensando", bracoD: -1.2, abreD: 0.5, olharX: 0.4, boca: fala(t) * 0.6 });
      lampada.visible = ideia > 0.05; lampada.position.set(-0.4, 4.4 + Math.sin(t * 4) * 0.06, 1.0); lampada.scale.setScalar(ideia * (1 + 0.08 * Math.sin(t * 9)));
      const parte = quando("eletrica", CENAS[5]) - 0.5;
      const lig = liso(t, parte, parte + 0.4);
      part5.engr.rotation.x = t * 20 * lig; part5.brilho.emissiveIntensity = 2 * lig;
      part5.g.position.y = 2.4 + Math.sin(t * 50) * 0.01 * lig;
      for (let i = 0; i < fa5.n; i++) { const f = ((t * 2.4 + rnd(i)) % 1); const a = rnd(i * 3) * 6.28; fa5.p.setXYZ(i, lig > 0.1 ? 1.1 + 0.4 + Math.cos(a) * f * 1.0 : 0, lig > 0.1 ? 2.4 + Math.sin(a) * f * 1.0 : -50, -0.5 + (rnd(i * 5) - 0.5) * f); fa5.c.setXYZ(i, 0.4, 0.7, 1.0); }
      fa5.p.needsUpdate = fa5.c.needsUpdate = true;
    }
    if (k === 6) {
      const e = 1 + Math.sin(t * 40) * 0.01;
      part6.g.rotation.set(0, 0.45 + Math.sin(t * 1.2) * 0.2, 0); part6.g.scale.setScalar(1.7 * e);
      part6.engr.rotation.x = t * 18; part6.brilho.emissiveIntensity = 1.2;
      (part6.aco as THREE.MeshStandardMaterial).emissive.set("#ff3a1a"); (part6.aco as THREE.MeshStandardMaterial).emissiveIntensity = 0.25 * liso(u, 0.5, 3);
      kett6.aplicar({ t, emocao: "surpreso", bracoE: -1.4, bracoD: -1.4, abreE: 0.7, abreD: 0.7, olharX: 0.5, boca: fala(t) * 0.5 });
      for (let i = 0; i < suor.n; i++) { const f = ((t * 0.9 + rnd(i)) % 1); suor.p.setXYZ(i, -2.6 + (rnd(i * 3) - 0.5) * 0.9, 3.0 - f * 1.2, 1.7); suor.c.setXYZ(i, 0.5, 0.8, 1.0); }
      suor.p.needsUpdate = suor.c.needsUpdate = true; suor.m.opacity = 0.8;
    }
    if (k === 7) {
      const abre = liso(t, 34.9, 35.9);
      bat7.position.y = abre * 0.0; bat7.rotation.y = -0.4 + Math.sin(t * 0.8) * 0.1;
      (rotulo.raiz.parent as THREE.Object3D).visible = true;
      moderno.g.position.y = Math.sin(t * 2) * 0.01;
    }
    const animaInterior = (it: ReturnType<typeof criarInterior>, forte: number) => {
      it.placas.forEach((m, i) => { m.emissiveIntensity = forte * (0.4 + 0.3 * Math.sin(t * 6 + i)); });
      for (let i = 0; i < it.bolhas.n; i++) { const f = ((t * 0.3 + rnd(i)) % 1); it.bolhas.p.setXYZ(i, -3 + rnd(i * 3) * 6, 0.3 + f * 2.2, -1.3 + rnd(i * 7) * 2.6); it.bolhas.c.setXYZ(i, 0.8, 1.0, 0.6); }
      it.bolhas.p.needsUpdate = it.bolhas.c.needsUpdate = true; it.bolhas.m.opacity = 0.4 + forte * 0.4;
    };
    if (k === 8) animaInterior(int8, 0.2);
    if (k === 9) {
      const lig = liso(u, 1.6, 2.0);
      animaInterior(int9, lig);
      const giro = liso(u, 0, 1.0) * 1.2 + liso(u, 1.0, 1.5) * 0.3;
      chave.position.set(-2.2, 4.2, 3.2 - (1 - liso(u, 0, 0.5)) * 2); chave.rotation.z = -giro;
      chave.visible = u < 2.2;
      luz9.intensity = 120 * lig;
      // elétrons: dos dois lados das placas para o polo + (x=2,6) e cabo
      for (let i = 0; i < eletrons.n; i++) {
        const f = ((t * 0.9 + rnd(i)) % 1);
        const cel = Math.floor(rnd(i * 3) * 6), x0 = -2.75 + cel * 1.1 - 0.2 + rnd(i * 7) * 0.8;
        const sobe = Math.min(1, f * 2), corre = Math.max(0, f * 2 - 1);
        const x = x0 + (3.0 - x0) * corre * corre, y = 1.5 + sobe * 2.6 - corre * 0.0 + (corre > 0 ? 0.4 : 0);
        const vis = lig > 0.05 ? 1 : 0;
        eletrons.p.setXYZ(i, vis ? x : 0, vis ? y : -50, (rnd(i * 5) - 0.5) * 2.4);
        eletrons.c.setXYZ(i, 0.35, 0.7, 1.0);
      }
      eletrons.p.needsUpdate = eletrons.c.needsUpdate = true; eletrons.m.opacity = lig;
    }
    if (k === 10) {
      const t0 = CENAS[10] + 0.9;
      chuveiros.forEach((q, i) => { const s = liso(t, t0 + i * 0.22, t0 + i * 0.22 + 0.25); q.scale.setScalar(Math.max(0.001, s)); q.position.y = 4.8 + (1 - s) * 2; });
      for (let i = 0; i < agua10.n; i++) {
        const q = chuveiros[i % 12], f = ((t * 1.4 + rnd(i)) % 1);
        const on = t > t0 + (i % 12) * 0.22 + 0.3;
        agua10.p.setXYZ(i, q.position.x + 0.5 + (rnd(i * 3) - 0.5) * 0.7, on ? 4.7 - f * 4.6 : -50, q.position.z + (rnd(i * 5) - 0.5) * 0.7);
        agua10.c.setXYZ(i, 0.55, 0.8, 1.0);
      }
      agua10.p.needsUpdate = agua10.c.needsUpdate = true; agua10.m.opacity = 0.9;
    }
    if (k === 11) {
      const e = liso(u, 0.2, 0.6), tremor = e * (1 - liso(u, 2.0, 2.6) * 0.6);
      carro11.g.position.set(0, Math.sin(t * 60) * 0.03 * tremor, 0); carro11.g.rotation.z = Math.sin(t * 50) * 0.004 * tremor;
      part11.engr.rotation.x = t * 22 * e; part11.brilho.emissiveIntensity = 2 * e;
      farol11.intensity = 60 * liso(u, 0.1, 0.4);
      for (let i = 0; i < fumaca11.n; i++) { const f = ((t * 0.7 + rnd(i)) % 1); const on = u > 0.5; fumaca11.p.setXYZ(i, on ? -2.6 - f * 3 + Math.sin(i + t * 3) * 0.2 : 0, on ? 0.5 + f * 1.4 : -50, on ? -2.0 + (rnd(i * 5) - 0.5) * 0.8 : 0); const v = 0.7 - f * 0.4; fumaca11.c.setXYZ(i, v, v, v); }
      fumaca11.p.needsUpdate = fumaca11.c.needsUpdate = true; fumaca11.m.opacity = 0.55;
    }
    if (k === 12) {
      mod.raiz.position.set(-1.0, 0, 3.2); mod.raiz.rotation.y = 0.3;
      const joga = liso(u, 0.3, 1.0);
      mod.aplicar({ t, emocao: "feliz", bracoD: -1.6 + joga * 0.6, abreD: 0.2, bracoE: -0.3, boca: fala(t) * 0.7, pulo: Math.abs(Math.sin(t * 5)) * 0.04 });
      manivela12.rotation.z = t * 0.6; manivela12.position.y = 1.9 + Math.sin(t * 3) * 0.04;
      const luz = janela(u, 0.2, 0.4, 2.8, 3.4);
      for (let i = 0; i < brilho12.n; i++) { const f = ((t * 0.8 + rnd(i)) % 1); brilho12.p.setXYZ(i, 3.5 + (rnd(i * 3) - 0.5) * 6, luz > 0.05 ? 0.5 + f * 4 : -50, -1.5 + (rnd(i * 5) - 0.5) * 3); brilho12.c.setXYZ(i, 1, 0.9, 0.5); }
      brilho12.p.needsUpdate = brilho12.c.needsUpdate = true; brilho12.m.opacity = 0.6;
    }
    void ox;
  };
  return { raiz, atualizar };
};
