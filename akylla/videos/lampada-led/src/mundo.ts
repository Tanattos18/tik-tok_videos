import * as THREE from "three";
import { criarBoneco, criarQuadro } from "../../../base/kit/boneco3d";
import { liso } from "../../../base/mat";
import { aplicarVisual3d } from "../../../base/visual3d";
import { CENAS, cenaEm, fala } from "./tempo";

// Lâmpada LED, formato "história com gente": Shuji Nakamura, o LED azul, o chip por dentro e a comparação com o filamento.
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

// ---------- peças ----------
const emis = (cor: string, i = 0, o: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color: cor, emissive: new THREE.Color(cor), emissiveIntensity: i, roughness: 0.4, ...o });
type Lampada = ReturnType<typeof criarLampada>;
// Lâmpada LED de bulbo (vidro leitoso + chip) ou de filamento (vidro limpo + espiral)
const criarLampada = (tipo: "led" | "fil", escala = 1) => {
  const g = new THREE.Group();
  const metal = mat("#b8bec8", { metalness: 0.9, roughness: 0.3 });
  cil(g, metal, 0.32, 0.32, 0.6, 0, 0.3, 0);
  cil(g, mat("#8a909a", { metalness: 0.8 }), 0.34, 0.34, 0.06, 0, 0.45, 0);
  cil(g, mat(tipo === "led" ? "#f4f4f2" : "#2a2a2e", { roughness: 0.5 }), 0.56, 0.36, 0.45, 0, 0.82, 0);
  const vidro = new THREE.MeshPhysicalMaterial({ color: "#ffffff", transparent: true, opacity: tipo === "led" ? 0.5 : 0.22, roughness: 0.15, emissive: new THREE.Color("#fff6e0"), emissiveIntensity: 0, depthWrite: false });
  const bulbo = new THREE.Mesh(new THREE.SphereGeometry(0.85, 28, 20), vidro); bulbo.position.y = 1.65; g.add(bulbo);
  const miolo = emis(tipo === "led" ? "#fff4d6" : "#ff7a1a", 0);
  if (tipo === "led") { caixa(g, mat("#d8dde6", { metalness: 0.6 }), 0.16, 0.7, 0.16, 0, 1.2, 0); caixa(g, miolo, 0.62, 0.1, 0.62, 0, 1.6, 0); }
  else {
    cil(g, mat("#8a909a", { metalness: 0.8 }), 0.025, 0.025, 0.8, -0.2, 1.1, 0); cil(g, mat("#8a909a", { metalness: 0.8 }), 0.025, 0.025, 0.8, 0.2, 1.1, 0);
    const e1 = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.03, 8, 24, Math.PI), miolo); e1.position.y = 1.5; g.add(e1);
    const e2 = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.03, 8, 24, Math.PI), miolo); e2.position.y = 1.5; e2.rotation.z = Math.PI; g.add(e2);
  }
  g.scale.setScalar(escala);
  return { g, vidro, miolo, bulbo };
};
// LED de componente grande (cabeça redonda colorida + 2 pernas)
const criarLedGrande = (cor: string) => {
  const g = new THREE.Group();
  const m = new THREE.MeshPhysicalMaterial({ color: cor, transparent: true, opacity: 0.85, roughness: 0.2, emissive: new THREE.Color(cor), emissiveIntensity: 0 });
  cil(g, m, 0.4, 0.4, 0.9, 0, 0.85, 0); const topo = new THREE.Mesh(new THREE.SphereGeometry(0.4, 20, 14), m); topo.position.y = 1.3; g.add(topo);
  cil(g, m, 0.5, 0.5, 0.08, 0, 0.42, 0);
  const metal = mat("#c8ccd2", { metalness: 0.9, roughness: 0.25 });
  cil(g, metal, 0.04, 0.04, 0.9, -0.15, 0, 0); cil(g, metal, 0.04, 0.04, 0.7, 0.15, 0.1, 0);
  return { g, m };
};
const bancada = (g: THREE.Group, x: number, z: number, w = 3.4) => {
  caixa(g, mat("#8a6a48", { roughness: 0.7 }), w, 0.15, 1.5, x, 1.2, z);
  [-1, 1].forEach((s) => caixa(g, mat("#5a4430"), 0.2, 1.2, 1.3, x + s * (w / 2 - 0.2), 0.6, z));
};
const sala = (g: THREE.Group, parede: string, chao: string, estante = true) => {
  caixa(g, mat(chao, { roughness: 0.9 }), 40, 0.2, 30, 0, -0.1, 0);
  caixa(g, mat(parede), 40, 14, 0.3, 0, 7, -5);
  if (!estante) return;
  const cores = ["#d23a2a", "#3b6bff", "#ffd23f", "#3fdc66", "#b9c0c8"];
  caixa(g, mat("#6a5038"), 3.6, 0.12, 0.8, -3.6, 2.6, -4.4);
  for (let i = 0; i < 6; i++) caixa(g, mat(cores[i % 5]), 0.35, 0.5 + (i % 3) * 0.15, 0.35, -5 + i * 0.55, 2.9, -4.4);
};
const NAKA = { pele: "#e8b890", roupa: "#5b7a9a", roupa2: "#3d556e", calca: "#3a3f4a", cabelo: "#1a1410", oculos: true };
const CHEFE = { pele: "#f0c8a8", roupa: "#2a2a30", roupa2: "#1a1a20", calca: "#2a2a30", cabelo: "#cfcfcf", bigode: "#9a9a9a", gravata: "#8a2b2b" };
const cartao = (w: number, h: number, linhas: [string, number, string][], fundo = "#fbf7ee", moldura = "#3a3f4a") =>
  criarQuadro(w, h, (g, W, H) => { g.fillStyle = fundo; g.fillRect(0, 0, W, H); linhas.forEach(([s, y, cor]) => texto(g, s, W / 2, H * y, H * 0.26, cor)); }, moldura);
const tomOnda = (t: number) => 0.5 + 0.5 * Math.sin(t * 5);

export const construirMundo = () => {
  const raiz = new THREE.Group();
  const cenas: THREE.Group[] = CENAS.map((_, k) => { const g = new THREE.Group(); g.position.x = X(k); raiz.add(g); return g; });
  const hemi = new THREE.HemisphereLight("#fff1dc", "#6a5a48", 1.2);
  const sol = new THREE.DirectionalLight("#fff2dc", 2.4);
  sol.castShadow = true;
  raiz.add(hemi, sol, sol.target);

  // ---------- 0 e 15: laboratório da Nichia, Nakamura e o bônus ----------
  const abertura = (k: number) => {
    const g = cenas[k];
    sala(g, "#cfd8e4", "#8a8f98");
    bancada(g, 2.6, 0.8);
    const card = cartao(1.5, 0.95, [["BÔNUS", 0.28, "#8a1a1a"], ["¥ 20.000", 0.66, "#1a1a1a"]], "#fbf7ee", "#c8a23a"); card.raiz.position.set(2.0, 1.85, 0.8); g.add(card.raiz);
    const lamp = criarLampada("led", 0.55); lamp.g.position.set(3.4, 1.28, 0.8); g.add(lamp.g);
    const luz = new THREE.PointLight("#fff2d8", 14, 12, 1.6); luz.position.set(3.4, 2.4, 1.6); g.add(luz);
    const n = criarBoneco(NAKA); n.raiz.position.set(-0.5, 0, 2.6); n.raiz.rotation.y = 0.2; g.add(n.raiz);
    return { n, lamp, luz };
  };
  const a0 = abertura(0), a15 = abertura(15);

  // ---------- 1: Nichia, Tokushima ----------
  const g1 = cenas[1];
  caixa(g1, mat("#7a8a6a", { roughness: 0.95 }), 80, 0.2, 40, 0, -0.1, 0);
  caixa(g1, mat("#b8b4a8", { roughness: 0.9 }), 80, 0.22, 5, 0, 0.0, 4.5);
  caixa(g1, mat("#d6d0c0", { roughness: 0.85 }), 9, 5.4, 4, 0, 2.7, -3);
  caixa(g1, mat("#6a7a8a"), 9.2, 0.4, 4.2, 0, 5.5, -3);
  caixa(g1, mat("#4a3a2e"), 1.3, 2.4, 0.1, -2.6, 1.2, -0.95);
  [1.2, 2.8].forEach((x) => caixa(g1, mat("#7fb8d8", { metalness: 0.3, roughness: 0.2 }), 1.2, 1.2, 0.1, x, 2.0, -0.95));
  const placa1 = criarQuadro(3.2, 1.0, (g, W, H) => { g.fillStyle = "#12305a"; g.fillRect(0, 0, W, H); texto(g, "NICHIA", W / 2, H * 0.5, H * 0.52, "#ffffff"); }, "#c8ccd2");
  placa1.raiz.position.set(0.5, 4.3, -0.9); g1.add(placa1.raiz);
  [[-6, 2.5], [6.5, 1.5], [-8.5, -1], [9, -2]].forEach(([x, z], i) => { cil(g1, mat("#5a3a22"), 0.15, 0.2, 1.6, x, 0.8, z); const c = new THREE.Mesh(new THREE.SphereGeometry(1.1 + i * 0.1, 12, 10), mat(["#3f7a3a", "#4a8a3f", "#356a34", "#4a8a3f"][i], { roughness: 0.9 })); c.position.set(x, 2.3, z); g1.add(c); });
  const n1 = criarBoneco(NAKA); n1.raiz.position.set(-1.2, 0, 3.4); n1.raiz.rotation.y = 0.15; g1.add(n1.raiz);

  // ---------- 2: LED vermelho, verde e o azul que falta ----------
  const g2 = cenas[2];
  sala(g2, "#262c3c", "#3a3f4a");
  bancada(g2, 0, 0, 4.4);
  const led2 = [criarLedGrande("#ff2a2a"), criarLedGrande("#2aff5a"), criarLedGrande("#3b6bff")];
  led2.forEach((l, i) => { l.g.position.set(-1.2 + i * 1.2, 1.28, 0.3); l.g.scale.setScalar(1.05); g2.add(l.g); });
  const luzR = new THREE.PointLight("#ff3a3a", 0, 9, 1.6), luzG = new THREE.PointLight("#3aff6a", 0, 9, 1.6);
  luzR.position.set(-1.2, 2.8, 1.5); luzG.position.set(0, 2.8, 1.5); g2.add(luzR, luzG);
  const duvida = cartao(0.9, 0.9, [["?", 0.55, "#ffd23f"]], "#1a1e2a", "#ffd23f"); duvida.raiz.position.set(1.2, 3.5, 0.3); g2.add(duvida.raiz);

  // ---------- 3: três luzes, sem azul não há branco ----------
  const g3 = cenas[3];
  caixa(g3, mat("#0e1020"), 30, 20, 0.3, 0, 4, -2);
  const disco = (cor: string, x: number, y: number) => { const m = new THREE.Mesh(new THREE.CircleGeometry(0.8, 48), new THREE.MeshBasicMaterial({ color: cor, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); m.position.set(x, y, 0); g3.add(m); return m; };
  disco("#ff0000", -0.5, 3.2); disco("#00ff00", 0.5, 3.2);
  const dB = disco("#0000ff", 0, 2.45);
  const aneis = new THREE.Mesh(new THREE.RingGeometry(0.78, 0.84, 48), new THREE.MeshBasicMaterial({ color: "#6a7488" })); aneis.position.set(0, 2.45, 0.01); g3.add(aneis);

  // ---------- 4: o chefe manda parar ----------
  const g4 = cenas[4];
  sala(g4, "#d8d0bc", "#8a8478");
  const chefe = criarBoneco(CHEFE); chefe.raiz.position.set(-1.6, 0, 2.5); chefe.raiz.rotation.y = 0.5; g4.add(chefe.raiz);
  const n4 = criarBoneco(NAKA); n4.raiz.position.set(1.8, 0, 2.5); n4.raiz.rotation.y = -0.4; g4.add(n4.raiz);
  const luz4 = new THREE.PointLight("#9ac8ff", 0, 9, 1.6); luz4.position.set(1.8, 2.6, 4); g4.add(luz4);

  // ---------- 5: 1993, o primeiro LED azul forte ----------
  const g5 = cenas[5];
  sala(g5, "#1b2238", "#2a2e3a", false);
  const cal = cartao(1.5, 1.7, [["1993", 0.62, "#1a1a1a"]], "#fbf7ee", "#3a3f4a"); cal.raiz.position.set(0, 3.2, -1.5); g5.add(cal.raiz);
  const calTopo = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.4, 0.06), mat("#d23a2a")); calTopo.position.set(0, 3.85, -1.45); g5.add(calTopo);
  const n5 = criarBoneco(NAKA); n5.raiz.position.set(-0.4, 0, 2.5); n5.raiz.rotation.y = 0.3; g5.add(n5.raiz);
  const azul5 = criarLedGrande("#3b6bff"); azul5.g.position.set(0.75, 1.5, 3.3); azul5.g.scale.setScalar(0.9); g5.add(azul5.g);
  const luz5 = new THREE.PointLight("#4a7bff", 0, 14, 1.4); luz5.position.set(0.75, 2.6, 3.8); g5.add(luz5);
  const halo5 = new THREE.Mesh(new THREE.SphereGeometry(0.7, 16, 12), new THREE.MeshBasicMaterial({ color: "#6a9bff", transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); halo5.position.set(0.75, 2.8, 3.3); g5.add(halo5);

  // ---------- 6: a empresa ganha fortunas, ele leva um bônus de miséria ----------
  const g6 = cenas[6];
  sala(g6, "#d8d0bc", "#8a8478", false);
  const ouro = mat("#f0b81a", { metalness: 0.9, roughness: 0.28, emissive: new THREE.Color("#7a5200"), emissiveIntensity: 0.25 });
  const torres: THREE.Group[] = [];
  for (let i = 0; i < 7; i++) { const tw = new THREE.Group(); tw.position.set(-2.1 + i * 0.7, 0, -1.2); g6.add(tw); for (let j = 0; j < 14; j++) cil(tw, ouro, 0.3, 0.3, 0.28, 0, 0.14 + j * 0.3, 0); torres.push(tw); }
  const n6 = criarBoneco(NAKA); n6.raiz.position.set(0, 0, 2.8); g6.add(n6.raiz);
  const moeda = cil(g6, ouro, 0.12, 0.12, 0.03, 0.55, 1.5, 3.5, 0, Math.PI / 2);

  // ---------- 7: tribunal e Nobel ----------
  const g7 = cenas[7];
  sala(g7, "#6a4a32", "#4a3626", false);
  caixa(g7, mat("#3a2414"), 3.4, 1.0, 1.4, -8, 0.5, 0); caixa(g7, mat("#4a2e1a"), 3.6, 0.12, 1.6, -8, 1.06, 0);
  const martelo = new THREE.Group(); martelo.position.set(-8, 1.6, 0.2); g7.add(martelo);
  cil(martelo, mat("#8a5a30"), 0.07, 0.07, 1.0, 0, 0, 0, Math.PI / 2); cil(martelo, mat("#6a4020"), 0.2, 0.2, 0.5, -0.45, 0, 0);
  const bloco = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.45, 0.16, 20), mat("#4a2e1a")); bloco.position.set(-8, 1.2, 0.2); g7.add(bloco);
  const placaMilhoes = cartao(3.4, 1.4, [["US$ 8 MILHÕES", 0.52, "#1a6a2a"]], "#f4f0e0", "#c8a23a"); placaMilhoes.raiz.position.set(0, 2.6, 0); g7.add(placaMilhoes.raiz);
  const n7 = criarBoneco(NAKA); n7.raiz.position.set(8, 0, 2.2); g7.add(n7.raiz);
  const medalha = new THREE.Group(); medalha.position.set(8, 0.95, 2.95); g7.add(medalha);
  cil(medalha, ouro, 0.34, 0.34, 0.06, 0, 0, 0, 0, Math.PI / 2);
  caixa(medalha, mat("#2a4a9a"), 0.14, 0.3, 0.03, 0, 0.3, -0.02);
  const luz7 = new THREE.PointLight("#ffe6a8", 18, 12, 1.6); luz7.position.set(8, 3, 5); g7.add(luz7);
  const luz7b = new THREE.PointLight("#ffe6a8", 30, 12, 1.5); luz7b.position.set(-8, 3.5, 3.5); g7.add(luz7b);
  const brilho7 = pontos(60, 0.22); g7.add(brilho7.o);

  // ---------- 8 e 9: a lâmpada LED por fora e o chip ----------
  const g8 = cenas[8];
  sala(g8, "#2b3350", "#2a2e3a", false);
  caixa(g8, mat("#5a4430"), 3, 0.14, 2, 0, 0.8, 0); [-1.2, 1.2].forEach((x) => caixa(g8, mat("#3a2c1e"), 0.2, 0.8, 1.8, x, 0.4, 0));
  const led8 = criarLampada("led", 1.0); led8.g.position.set(0, 0.88, 0); g8.add(led8.g);
  const luz8 = new THREE.PointLight("#fff2d8", 0, 14, 1.5); luz8.position.set(0, 2.6, 2); g8.add(luz8);

  const g9 = cenas[9];
  sala(g9, "#10162a", "#1a1e2a", false);
  const led9 = criarLampada("led", 1.6); led9.g.position.set(0, 0.3, 0); g9.add(led9.g);
  led9.vidro.opacity = 0.16;
  const luz9 = new THREE.PointLight("#bfe0ff", 30, 12, 1.5); luz9.position.set(0, 3.2, 2.2); g9.add(luz9);
  const macro = new THREE.Group(); macro.position.set(10, 0, 0); g9.add(macro);
  caixa(macro, mat("#eceef2", { roughness: 0.5 }), 3.4, 0.2, 2.2, 0, 0.1, 0);
  const chip9 = emis("#6a9bff", 0.1, { roughness: 0.3 }); caixa(macro, chip9, 1.0, 0.28, 1.0, 0, 0.34, 0);
  const ouro9 = mat("#d8b85a", { metalness: 0.95, roughness: 0.25 });
  [-1, 1].forEach((s) => { caixa(macro, ouro9, 0.55, 0.08, 0.5, s * 1.35, 0.24, 0); caixa(macro, ouro9, 1.0, 0.05, 0.12, s * 0.9, 0.46, 0); });
  const fios = pontos(160, 0.13); macro.add(fios.o);
  const luzChip = new THREE.PointLight("#5a8bff", 20, 8, 1.5); luzChip.position.set(0, 1.6, 1.2); macro.add(luzChip);

  // ---------- 10: elétrons caem de um nível de energia ----------
  const g10 = cenas[10];
  caixa(g10, mat("#10162a"), 40, 20, 0.3, 0, 4, -3);
  const faixa = (y: number, cor: string) => { const m = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.12, 1.6), emis(cor, 0.6, { transparent: true, opacity: 0.85 })); m.position.set(0, y, 0); g10.add(m); };
  faixa(3.7, "#ffb347"); faixa(1.1, "#3b6bff");
  const rotA = cartao(2.8, 0.6, [["ENERGIA ALTA", 0.58, "#ffb347"]], "#10162a", "#ffb347"); rotA.raiz.position.set(0, 4.4, 0.4); g10.add(rotA.raiz);
  const rotB = cartao(2.8, 0.6, [["ENERGIA BAIXA", 0.58, "#7fb0ff"]], "#10162a", "#3b6bff"); rotB.raiz.position.set(0, 0.45, 0.4); g10.add(rotB.raiz);
  const eletr = Array.from({ length: 7 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 10), emis("#ffe9a8", 1.2)); g10.add(m); return m; });
  const flashes = Array.from({ length: 7 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.5, 14, 10), new THREE.MeshBasicMaterial({ color: "#6a9bff", transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); g10.add(m); return m; });
  const luz10 = new THREE.PointLight("#7fb0ff", 14, 10, 1.5); luz10.position.set(0, 2.4, 3); g10.add(luz10);

  // ---------- 11: chip azul + camada amarela = branca ----------
  const g11 = cenas[11];
  sala(g11, "#10162a", "#2a2e3a", false);
  caixa(g11, mat("#7a808c", { roughness: 0.6 }), 3, 0.3, 3, 0, 0.15, 0);
  const chip11 = emis("#6a9bff", 1.6, { roughness: 0.3 }); caixa(g11, chip11, 1.2, 0.3, 1.2, 0, 0.45, 0);
  const domo = new THREE.Mesh(new THREE.SphereGeometry(1.25, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: "#ffd23f", emissive: new THREE.Color("#ffb800"), emissiveIntensity: 0.7, transparent: true, opacity: 0.6, roughness: 0.3, side: THREE.DoubleSide }));
  domo.position.set(0, 0.3, 0); g11.add(domo);
  const luz11 = new THREE.PointLight("#4a7bff", 40, 14, 1.4); luz11.position.set(0, 2.0, 1.4); g11.add(luz11);
  const raios = pontos(220, 0.16); g11.add(raios.o);

  // ---------- 12: o filamento esquenta ----------
  const g12 = cenas[12];
  sala(g12, "#2a2a36", "#2a2e3a", false);
  caixa(g12, mat("#5a4430"), 3, 0.14, 2, 0, 0.8, 0); [-1.2, 1.2].forEach((x) => caixa(g12, mat("#3a2c1e"), 0.2, 0.8, 1.8, x, 0.4, 0));
  const fil12 = criarLampada("fil", 1.2); fil12.g.position.set(0, 0.88, 0); g12.add(fil12.g);
  const luz12 = new THREE.PointLight("#ff8a2a", 0, 14, 1.4); luz12.position.set(0, 2.6, 1.8); g12.add(luz12);
  const calor = pontos(140, 0.5, false); g12.add(calor.o);

  // ---------- 13: 9 W = 60 W ----------
  const g13 = cenas[13];
  sala(g13, "#2b3350", "#2a2e3a", false);
  caixa(g13, mat("#5a4430"), 4.6, 0.14, 2, 0, 0.8, 0); [-2, 2].forEach((x) => caixa(g13, mat("#3a2c1e"), 0.2, 0.8, 1.8, x, 0.4, 0));
  const led13 = criarLampada("led", 0.6); led13.g.position.set(-1.1, 0.88, 0.2); g13.add(led13.g);
  const fil13 = criarLampada("fil", 0.6); fil13.g.position.set(1.1, 0.88, 0.2); g13.add(fil13.g);
  const eti9 = cartao(1.2, 0.7, [["9 W", 0.58, "#12a0c8"]], "#ffffff", "#12d6ff"); eti9.raiz.position.set(-1.1, 0.4, 1.3); g13.add(eti9.raiz);
  const eti60 = cartao(1.2, 0.7, [["60 W", 0.58, "#d2601a"]], "#ffffff", "#ff8a3c"); eti60.raiz.position.set(1.1, 0.4, 1.3); g13.add(eti60.raiz);
  const luz13 = new THREE.PointLight("#fff2d8", 0, 14, 1.5); luz13.position.set(0, 2.8, 2.2); g13.add(luz13);

  // ---------- 14: gráfico, menos de um sexto ----------
  const g14 = cenas[14];
  sala(g14, "#1b2238", "#2a2e3a", false);
  const barraA = caixa(g14, mat("#ff8a3c", { roughness: 0.4 }), 1.4, 1, 1.4, -1.2, 0, 0), barraB = caixa(g14, mat("#12d6ff", { roughness: 0.4 }), 1.4, 1, 1.4, 1.2, 0, 0);
  const et60 = cartao(1.5, 0.7, [["60 W", 0.58, "#d2601a"]], "#ffffff", "#ff8a3c"); et60.raiz.position.set(-1.2, 0.35, 1.0); g14.add(et60.raiz);
  const et9 = cartao(1.5, 0.7, [["9 W", 0.58, "#12a0c8"]], "#ffffff", "#12d6ff"); et9.raiz.position.set(1.2, 0.35, 1.0); g14.add(et9.raiz);
  const luz14 = new THREE.PointLight("#fff2d8", 20, 16, 1.5); luz14.position.set(0, 5, 6); g14.add(luz14);

  aplicarVisual3d(raiz, { alvo: [0, 1.5, 0], sol: [-12, 20, 14], area: 22 });

  // ================= animação =================
  const atualizar = (t: number, _cam: THREE.Camera) => {
    const k = cenaEm(t);
    cenas.forEach((g, i) => { g.visible = i === k; });
    const ox = X(k);
    const escuro = [2, 3, 5, 9, 10, 11, 12, 13, 14].includes(k);
    sol.target.position.set(ox, 1, 0); sol.position.set(ox - 12, 20, 14);
    hemi.intensity = escuro ? 0.55 : k === 1 ? 1.3 : 1.15;
    sol.intensity = escuro ? 0.7 : k === 1 ? 2.2 : 1.2;
    const u = t - CENAS[k];
    const brilha = (lamp: Lampada, v: number, f = 1) => { lamp.vidro.emissiveIntensity = 0.9 * v * f; lamp.miolo.emissiveIntensity = 3.0 * v * f; };

    if (k === 0 || k === 15) {
      const a = k === 0 ? a0 : a15;
      a.n.aplicar({ t, emocao: k === 0 ? "triste" : "feliz", boca: fala(t) * (k === 0 ? 0.5 : 0.7), olharX: 0.3, bracoE: -0.3, bracoD: k === 0 ? -0.5 : -1.2, abreD: 0.3 });
      brilha(a.lamp, 1, 0.35); a.luz.intensity = 3;
    }
    if (k === 1) n1.aplicar({ t, emocao: "neutro", boca: fala(t) * 0.5, olharX: 0.2, bracoE: -0.3, bracoD: -0.2 });
    if (k === 2) {
      const lr = liso(u, 0.3, 0.8), lg = liso(u, 0.8, 1.3);
      led2[0].m.emissiveIntensity = 2.5 * lr; led2[1].m.emissiveIntensity = 2.5 * lg; led2[2].m.emissiveIntensity = 0;
      luzR.intensity = 20 * lr; luzG.intensity = 20 * lg;
      duvida.raiz.position.y = 3.5 + Math.sin(t * 3) * 0.08; duvida.raiz.scale.setScalar(0.9 + 0.12 * tomOnda(t));
    }
    if (k === 3) {
      const b = liso(u, 0.9, 1.3);
      (dB.material as THREE.MeshBasicMaterial).opacity = 0.9 * b; aneis.visible = b < 0.3;
    }
    if (k === 4) {
      const fCh = u < 1.5;
      chefe.aplicar({ t, emocao: "bravo", bracoD: fCh ? -2.4 + Math.sin(t * 10) * 0.2 : -1.0, abreD: 0.4, bracoE: -0.4, boca: fCh ? fala(t) * 0.8 : 0.2, olharX: 0.3, inclina: 0.1 });
      n4.aplicar({ t, emocao: fCh ? "triste" : "bravo", bracoE: -0.3, bracoD: fCh ? -0.2 : -1.4, abreD: 0.5, boca: fala(t) * 0.5, olharX: -0.3, inclina: fCh ? 0 : -0.15 });
      luz4.intensity = 12 * liso(u, 1.5, 1.9);
    }
    if (k === 5) {
      const on = liso(u, 0.7, 1.0);
      azul5.m.emissiveIntensity = 4 * on; luz5.intensity = 120 * on; (halo5.material as THREE.MeshBasicMaterial).opacity = 0.55 * on * (0.8 + 0.2 * tomOnda(t * 2));
      n5.aplicar({ t, emocao: on > 0.5 ? "feliz" : "pensando", bracoD: on > 0.5 ? -2.4 : -0.6, bracoE: on > 0.5 ? -2.2 : -0.3, boca: fala(t) * 0.7, olharX: 0.5, pulo: on > 0.5 ? Math.abs(Math.sin(t * 6)) * 0.06 : 0 });
    }
    if (k === 6) {
      torres.forEach((tw, i) => { tw.scale.y = Math.max(0.01, liso(u, 0.1 + i * 0.12, 0.45 + i * 0.12)); });
      n6.aplicar({ t, emocao: "triste", bracoD: -1.0, abreD: 0.4, bracoE: -0.2, boca: fala(t) * 0.4, olharY: -0.3, inclina: 0.1 });
      moeda.rotation.z = t * 3; moeda.position.y = 1.5 + Math.sin(t * 3) * 0.02;
    }
    if (k === 7) {
      const bate = liso(u, 0.9, 1.0) - liso(u, 1.0, 1.15);
      martelo.rotation.z = -0.6 * (1 - bate); martelo.position.y = 1.9 - bate * 0.55;
      placaMilhoes.raiz.position.y = 2.6 + Math.sin(t * 2) * 0.04;
      n7.aplicar({ t, emocao: "feliz", bracoD: -0.6, bracoE: -0.6, boca: fala(t) * 0.7, olharX: -0.1, pulo: Math.abs(Math.sin(t * 4)) * 0.04 });
      medalha.rotation.y = Math.sin(t * 1.5) * 0.4;
      for (let i = 0; i < brilho7.n; i++) { const f = ((t * 0.7 + rnd(i)) % 1); brilho7.p.setXYZ(i, 8 + (rnd(i * 3) - 0.5) * 2.2, 0.8 + f * 3, 3.0 + (rnd(i * 5) - 0.5) * 0.8); brilho7.c.setXYZ(i, 1, 0.85, 0.4); }
      brilho7.p.needsUpdate = brilho7.c.needsUpdate = true; brilho7.m.opacity = 0.7;
    }
    if (k === 8) {
      const v = liso(u, 0.2, 0.6);
      brilha(led8, v); luz8.intensity = 60 * v; led8.g.rotation.y = Math.sin(t * 0.8) * 0.3;
    }
    if (k === 9) {
      const v = 0.8 + 0.2 * tomOnda(t * 0.7);
      brilha(led9, v); led9.vidro.emissiveIntensity = 0.12;
      chip9.emissiveIntensity = 1.6 * v;
      for (let i = 0; i < fios.n; i++) {
        const s = i % 2 ? 1 : -1, f = ((t * 0.9 + rnd(i)) % 1);
        fios.p.setXYZ(i, s * (3.2 - f * 2.6), 0.55 + (f > 0.8 ? (f - 0.8) * 0.5 : 0), (rnd(i * 5) - 0.5) * 0.14); fios.c.setXYZ(i, 1, 0.82, 0.3);
      }
      fios.p.needsUpdate = fios.c.needsUpdate = true; fios.m.opacity = 0.95;
    }
    if (k === 10) {
      const P = 2.2;
      eletr.forEach((m, i) => {
        const p = ((t + i * 0.37) % P) / P, x = -1.5 + i * 0.5, fl = flashes[i];
        let y = 3.85 + Math.sin(t * 6 + i) * 0.04, vis = 1;
        if (p > 0.45 && p <= 0.65) { const q = (p - 0.45) / 0.2; y = 3.85 - 2.6 * q * q; }
        else if (p > 0.65) vis = 0;
        if (p < 0.08) vis = liso(p, 0, 0.08);
        m.position.set(x, y, 0.2); m.scale.setScalar(Math.max(0.001, vis));
        const q = (p - 0.65) / 0.25, on = q >= 0 && q <= 1;
        fl.position.set(x, 1.3, 0.2);
        fl.scale.setScalar(on ? 0.3 + q * 1.7 : 0.001); (fl.material as THREE.MeshBasicMaterial).opacity = on ? 0.9 * (1 - q) : 0;
      });
    }
    if (k === 11) {
      const desce = liso(u, 2.3, 3.1), mistura = liso(u, 2.6, 3.4);
      domo.position.y = 0.3 + (1 - desce) * 3.2; (domo.material as THREE.MeshStandardMaterial).opacity = 0.15 + 0.45 * desce;
      luz11.color.setRGB(0.29 + 0.71 * mistura, 0.48 + 0.5 * mistura, 1.0 - 0.1 * mistura); luz11.intensity = 18 + 14 * mistura;
      for (let i = 0; i < raios.n; i++) {
        const f = ((t * 0.8 + rnd(i)) % 1), a = rnd(i * 3) * 6.28, e = 0.2 + rnd(i * 7) * 1.0;
        const r = 0.8 + f * 3.2;
        raios.p.setXYZ(i, Math.cos(a) * r * e * 1.4, 0.7 + e * f * 2.4, Math.sin(a) * r * e * 1.4);
        const c = f < 0.3 ? 0 : mistura; raios.c.setXYZ(i, 0.35 + 0.65 * c, 0.55 + 0.45 * c, 1.0 - 0.05 * c);
      }
      raios.p.needsUpdate = raios.c.needsUpdate = true; raios.m.opacity = 0.9;
    }
    if (k === 12) {
      const q = liso(u, 0.3, 1.4);
      fil12.miolo.emissiveIntensity = 5 * q; fil12.vidro.emissiveIntensity = 0.5 * q; luz12.intensity = 70 * q;
      for (let i = 0; i < calor.n; i++) {
        const f = ((t * 0.55 + rnd(i)) % 1), on = q > 0.3;
        calor.p.setXYZ(i, Math.sin(i * 1.7 + f * 5) * (0.5 + f * 0.8), on ? 2.6 + f * 4.4 : -50, Math.cos(i * 2.3 + f * 4) * 0.5);
        calor.c.setXYZ(i, 1, 0.45 - 0.3 * f, 0.1);
      }
      calor.p.needsUpdate = calor.c.needsUpdate = true; calor.m.opacity = 0.55;
    }
    if (k === 13) {
      const v = liso(u, 0.1, 0.5);
      brilha(led13, v, 0.5); brilha(fil13, v, 0.5); luz13.intensity = 22 * v;
    }
    if (k === 14) {
      const a = liso(u, 0.1, 0.8), b = liso(u, 0.5, 1.1);
      barraA.scale.y = Math.max(0.01, 4.2 * a); barraA.position.y = 2.1 * a;
      barraB.scale.y = Math.max(0.01, 0.63 * b); barraB.position.y = 0.315 * b;
    }
    void ox; void luz9; void luzChip; void luz10; void luz14;
  };
  return { raiz, atualizar };
};
