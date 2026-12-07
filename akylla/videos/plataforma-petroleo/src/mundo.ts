import * as THREE from "three";
import { criarBoneco, criarMultidao, criarQuadro } from "../../../base/kit/boneco3d";
import { liso } from "../../../base/mat";
import { aplicarVisual3d } from "../../../base/visual3d";
import { HELI, POCOS, TANQUE, grupoEm } from "./tempo";
import { X } from "./camera";

// Plataforma de petróleo: mar do Golfo do México (1947) -> FPSO de hoje -> corte da terra (mar, sal, reservatório) -> convés por dentro
// -> piscinas olímpicas. Cada grupo fica longe dos outros (x = 400·g); só o da vez fica visível.
type V3 = [number, number, number];
const mat = (cor: string, o: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color: cor, roughness: 0.6, ...o });
const caixa = (pai: THREE.Object3D, m: THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number) => {
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = true; b.receiveShadow = true; pai.add(b); return b;
};
const cil = (pai: THREE.Object3D, m: THREE.Material, r: number, h: number, x: number, y: number, z: number, eixo: "x" | "y" | "z" = "y", seg = 20) => {
  const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg), m); c.position.set(x, y, z);
  if (eixo === "z") c.rotation.x = Math.PI / 2; if (eixo === "x") c.rotation.z = Math.PI / 2; c.castShadow = true; pai.add(c); return c;
};
const barra = (pai: THREE.Object3D, m: THREE.Material, a: V3, b: V3, r: number) => {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A);
  const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d.length(), 8), m);
  c.position.copy(A.clone().add(B).multiplyScalar(0.5)); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); c.castShadow = true; pai.add(c); return c;
};
const rnd = (s: number) => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const ACO = () => mat("#9aa4b2", { metalness: 0.8, roughness: 0.35 });
// casco de navio visto de cima: proa pontuda em +x, y de 0 a H
const casco = (L: number, W: number, H: number, cor: string) => {
  const s = new THREE.Shape();
  s.moveTo(-L / 2, -W / 2); s.lineTo(L / 2 - W * 0.9, -W / 2); s.lineTo(L / 2, 0); s.lineTo(L / 2 - W * 0.9, W / 2); s.lineTo(-L / 2, W / 2); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: H, bevelEnabled: false }); g.rotateX(-Math.PI / 2);
  const m = new THREE.Mesh(g, mat(cor, { roughness: 0.55 })); m.castShadow = true; m.receiveShadow = true; return m;
};

const gotas = (cor: string, n: number, tam: number, emissivo = 0.4) => {
  const geo = new THREE.BufferGeometry(), p = new THREE.BufferAttribute(new Float32Array(n * 3), 3); geo.setAttribute("position", p);
  const o = new THREE.Points(geo, new THREE.PointsMaterial({ color: cor, size: tam, sizeAttenuation: true })); o.frustumCulled = false; void emissivo;
  return { o, p, n };
};

// ---------- FPSO (navio-plataforma) ----------
const fazerFPSO = () => {
  const g = new THREE.Group();
  const casc = casco(46, 11, 9, "#a8322a"); casc.position.y = -4; g.add(casc);
  const conves = casco(45.4, 10.4, 0.3, "#8d9096"); conves.position.y = 5; g.add(conves);
  const faixa = casco(46.05, 11.05, 0.7, "#e9e9ee"); faixa.position.y = 4.3; g.add(faixa);
  const Y = 5.3;
  // casa de acomodações (popa) com janelas e heliponto
  const casa = new THREE.Group(); casa.position.set(-17, Y, 0); g.add(casa);
  caixa(casa, mat("#eef0f3"), 8, 9, 8, 0, 4.5, 0);
  const janelas = criarQuadro(7.4, 8.4, (c, W, H) => {
    c.fillStyle = "#eef0f3"; c.fillRect(0, 0, W, H); c.fillStyle = "#3a6a9a";
    for (let r = 0; r < 4; r++) for (let q = 0; q < 5; q++) c.fillRect(W * (0.07 + q * 0.19), H * (0.07 + r * 0.24), W * 0.13, H * 0.14);
  }, "#eef0f3", 512);
  [1, -1].forEach((s) => { const j = s === 1 ? janelas.raiz : janelas.raiz.clone(); j.position.set(0, 4.5, s * 4.1); if (s === -1) j.rotation.y = Math.PI; casa.add(j); });
  caixa(casa, mat("#e0603a"), 8.2, 0.5, 8.2, 0, 9.2, 0);
  barra(casa, mat("#cfd3d8"), [0, 9.4, 4], [0, 9.4, 7.8], 0.25);
  caixa(g, mat("#3a4048"), 7.4, 0.4, 7.4, -17, 14.9, 7.6);
  const heliponto = new THREE.Group(); heliponto.position.set(-17, 15.2, 7.6); g.add(heliponto);
  cil(heliponto, mat("#2f3640"), 3.7, 0.25, 0, 0, 0, "y", 40);
  const H = criarQuadro(4.4, 4.4, (c, W, Hh) => { c.fillStyle = "#2f3640"; c.fillRect(0, 0, W, Hh); c.strokeStyle = "#ffd23f"; c.lineWidth = W * 0.04; c.beginPath(); c.arc(W / 2, Hh / 2, W * 0.42, 0, 6.3); c.stroke(); c.fillStyle = "#ffffff"; c.font = `bold ${Hh * 0.6}px Arial`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("H", W / 2, Hh * 0.54); }, "#2f3640", 512);
  H.raiz.rotation.x = -Math.PI / 2; H.raiz.position.y = 0.2; heliponto.add(H.raiz);
  barra(g, ACO(), [-17 - 3.4, 5.3, 4.2], [-17 - 3.2, 14.7, 5.8], 0.2); barra(g, ACO(), [-17 + 3.4, 5.3, 4.2], [-17 + 3.2, 14.7, 5.8], 0.2);
  // módulos de processo
  const cores = ["#d9a62a", "#cfd3d8", "#5d8fc4", "#d9a62a", "#cfd3d8"];
  [-9, -3.4, 2.2, 7.8, 13.4].forEach((x, i) => {
    caixa(g, mat(cores[i], { roughness: 0.5 }), 4.6, 3 + (i % 2) * 1.2, 7, x, Y + 1.7 + (i % 2) * 0.6, 0);
    cil(g, ACO(), 0.9, 4.5, x + 0.5, Y + 4.4, 1.5, "y", 16);
    barra(g, mat("#3a4048"), [x - 2, Y + 1.2, 3.8], [x + 2, Y + 1.2, 3.8], 0.22);
  });
  barra(g, mat("#3a4048"), [-11, Y + 0.5, -3.7], [16, Y + 0.5, -3.7], 0.28);
  // guindaste
  cil(g, mat("#e0b030"), 0.6, 4, 9, Y + 2, -4.2, "y", 12);
  barra(g, mat("#e0b030"), [9, Y + 4, -4.2], [15, Y + 12, -7], 0.28); barra(g, mat("#e0b030"), [9, Y + 4, -4.2], [5, Y + 8, -4.2], 0.22);
  // torre do flare (queimador) e chama
  barra(g, ACO(), [19, Y, 2.2], [20.2, 28, 0.3], 0.3); barra(g, ACO(), [19, Y, -2.2], [20.2, 28, -0.3], 0.3);
  const chama = new THREE.Mesh(new THREE.ConeGeometry(1.0, 3.6, 12), new THREE.MeshStandardMaterial({ color: "#ff8a2a", emissive: "#ff6a10", emissiveIntensity: 2.4 }));
  chama.position.set(20.2, 29.6, 0); g.add(chama);
  // torre giratória (turret) na proa e correntes de ancoragem
  cil(g, mat("#e0603a"), 2.6, 3, 16, Y + 1.5, 0, "y", 24); cil(g, ACO(), 1.2, 2, 16, Y + 4, 0, "y", 16);
  const corr = mat("#3a3d45", { metalness: 0.7, roughness: 0.4 });
  [[3.4, 0.5], [-3.4, -0.5], [0, 1.0], [2, -1], [-2, 1]].forEach(([dz, dx]) => barra(g, corr, [16 + dx, 3.2, dz * 0.5], [16 + dx * 5 + (dz > 0 ? 6 : -6) * 0.5, -10, dz * 5 + 4 * Math.sign(dz || 1)], 0.3));
  return { g, chama };
};

// ---------- helicóptero ----------
const fazerHeli = () => {
  const g = new THREE.Group();
  const corpo = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), mat("#e84a3a", { roughness: 0.4 })); corpo.scale.set(1.9, 1.05, 1.1); corpo.castShadow = true; g.add(corpo);
  barra(g, mat("#e84a3a"), [-1.6, 0.2, 0], [-4.6, 0.7, 0], 0.22); caixa(g, mat("#e84a3a"), 0.12, 1.0, 0.5, -4.6, 1.0, 0);
  caixa(g, mat("#cfe6ff", { roughness: 0.1, metalness: 0.3 }), 0.9, 0.7, 1.7, 1.2, 0.3, 0);
  [-0.7, 0.7].forEach((z) => barra(g, mat("#2b2b30"), [-1.2, -1.0, z], [1.4, -1.0, z], 0.07));
  [-0.7, 0.7].forEach((z) => { barra(g, mat("#2b2b30"), [-0.6, -0.9, z], [-0.5, -0.4, z * 0.4], 0.06); barra(g, mat("#2b2b30"), [0.7, -0.9, z], [0.6, -0.4, z * 0.4], 0.06); });
  cil(g, ACO(), 0.12, 0.5, 0, 1.25, 0, "y", 8);
  const rotor = new THREE.Group(); rotor.position.y = 1.55; g.add(rotor);
  [0, Math.PI / 2].forEach((a) => { const b = caixa(rotor, mat("#2b2b30"), 6.4, 0.05, 0.3, 0, 0, 0); b.rotation.y = a; });
  return { g, rotor };
};

const MAR_COR = ["#1f6f9a", "#1f6f9a"];
void MAR_COR;

export const construirMundo = () => {
  const raiz = new THREE.Group();
  const cenas: THREE.Group[] = Array.from({ length: 5 }, (_, k) => { const g = new THREE.Group(); g.position.x = X(k); raiz.add(g); return g; });
  const hemi = new THREE.HemisphereLight("#e8eeff", "#4a4036", 1.2);
  const sol = new THREE.DirectionalLight("#fff2dc", 2.4); sol.castShadow = true;
  raiz.add(hemi, sol, sol.target);

  // ====================== G0: Golfo do México, 1947 ======================
  const g0 = cenas[0];
  const plat = new THREE.Group(); g0.add(plat);
  const madeira = mat("#8a6a45", { roughness: 0.85 }), ferro = mat("#4a4f58", { metalness: 0.6, roughness: 0.45 });
  [[-4.5, -3], [4.5, -3], [-4.5, 3], [4.5, 3]].forEach(([x, z]) => cil(plat, ferro, 0.38, 13, x, -1, z, "y", 12));
  barra(plat, ferro, [-4.5, -4, -3], [4.5, 1, -3], 0.12); barra(plat, ferro, [4.5, -4, -3], [-4.5, 1, -3], 0.12);
  barra(plat, ferro, [-4.5, -4, 3], [4.5, 1, 3], 0.12); barra(plat, ferro, [4.5, -4, 3], [-4.5, 1, 3], 0.12);
  caixa(plat, madeira, 12, 0.5, 9, 0, 5.25, 0);
  for (let x = -5.5; x <= 5.6; x += 1.1) [-4.4, 4.4].forEach((z) => caixa(plat, mat("#cfd3d8"), 0.1, 1.1, 0.1, x, 6.05, z));
  barra(plat, mat("#cfd3d8"), [-5.9, 6.5, 4.4], [5.9, 6.5, 4.4], 0.05);
  // torre de perfuração
  const tcor = mat("#c8402a", { metalness: 0.3, roughness: 0.5 });
  [[-1.5, -1.5], [1.5, -1.5], [-1.5, 1.5], [1.5, 1.5]].forEach(([x, z]) => barra(plat, tcor, [x, 5.5, z], [x * 0.25, 20, z * 0.25], 0.14));
  for (let y = 7.5; y < 19; y += 2.4) { const f = 1 - (y - 5.5) / 14.5 * 0.75; barra(plat, tcor, [-1.5 * f, y, 1.5 * f], [1.5 * f, y, 1.5 * f], 0.07); barra(plat, tcor, [-1.5 * f, y, -1.5 * f], [1.5 * f, y, -1.5 * f], 0.07); barra(plat, tcor, [-1.5 * f, y, -1.5 * f], [-1.5 * f, y, 1.5 * f], 0.07); barra(plat, tcor, [1.5 * f, y, -1.5 * f], [1.5 * f, y, 1.5 * f], 0.07); }
  caixa(plat, tcor, 1.6, 0.9, 1.6, 0, 20.4, 0); cil(plat, ACO(), 0.14, 14.5, 0, 12.7, 0, "y", 10);
  caixa(plat, mat("#eceae0"), 3.2, 2.2, 2.8, -3.8, 6.6, -2.6); caixa(plat, mat("#b8584a"), 3.4, 0.25, 3.0, -3.8, 7.8, -2.6);
  cil(plat, mat("#c0392b"), 0.9, 3, 3.6, 6.7, -3, "x", 20); cil(plat, mat("#c0392b"), 0.9, 3, 3.6, 6.7, -1.2, "x", 20);
  const calendario = criarQuadro(3.4, 2.6, (c, W, H) => {
    c.fillStyle = "#f6f0e2"; c.fillRect(0, 0, W, H); c.fillStyle = "#b8302a"; c.fillRect(0, 0, W, H * 0.3);
    c.fillStyle = "#fff"; c.textAlign = "center"; c.textBaseline = "middle"; c.font = `bold ${H * 0.2}px Arial`; c.fillText("NOVEMBRO 1947", W / 2, H * 0.15);
    c.fillStyle = "#1b1b22"; c.font = `bold ${H * 0.52}px Arial`; c.fillText("14", W / 2, H * 0.64);
  }, "#3a2a18", 512);
  calendario.raiz.position.set(4.6, 7.4, 0.8); plat.add(calendario.raiz);
  [-1.5, 1.5].forEach((x) => caixa(plat, madeira, 0.12, 2.2, 0.12, 4.6 + x * 0.9, 6.3, 0.8));
  const HOMEM = { pele: "#f0c8a8", roupa: "#e08a2a", roupa2: "#efe6d2", calca: "#2f3a55", chapeu: "capacete" as const, corChapeu: "#f2f2f2" };
  const homem = criarBoneco(HOMEM); homem.raiz.position.set(2, 5.5, 2.5); plat.add(homem.raiz);
  const operario = criarBoneco({ ...HOMEM, pele: "#d9a074", roupa: "#2c6fb0", corChapeu: "#ffd23f" }); operario.raiz.position.set(-1.2, 5.5, 3.2); operario.raiz.rotation.y = 0.5; plat.add(operario.raiz);
  const caixotes = new THREE.Group(); plat.add(caixotes);
  caixa(caixotes, mat("#b88a4c"), 1.4, 1.2, 1.4, -5, 6.1, 1.6); caixa(caixotes, mat("#a67b3e"), 1.1, 1.0, 1.1, -5, 7.2, 1.6); caixa(caixotes, mat("#b88a4c"), 1.3, 1.1, 1.3, -3.4, 6.05, 3.2);
  // barco de apoio
  const barco = new THREE.Group(); barco.position.set(-16, 0, 7); g0.add(barco);
  const cb = casco(11, 3.6, 2.2, "#2f5f8a"); cb.position.y = -0.8; barco.add(cb);
  caixa(barco, mat("#eceae0"), 3, 2.2, 2.6, -2.4, 2.4, 0); caixa(barco, mat("#b8584a"), 3.2, 0.2, 2.8, -2.4, 3.6, 0); barra(barco, ACO(), [-2.4, 3.6, 0], [-2.4, 6, 0], 0.07);
  caixa(barco, mat("#b88a4c"), 1.2, 1.0, 1.2, 1.2, 1.9, 0.5); caixa(barco, mat("#a67b3e"), 1.0, 0.9, 1.0, 2.6, 1.85, -0.5); cil(barco, mat("#e0603a"), 0.5, 1.0, 0.2, 1.9, -0.8, "y", 14);
  const marujo = criarBoneco({ pele: "#d9a074", roupa: "#355c8a", roupa2: "#efe6d2", calca: "#2b2b36", chapeu: "bone", corChapeu: "#f2f2f2" }); marujo.raiz.position.set(1.0, 1.0, 1.0); marujo.raiz.rotation.y = -0.4; barco.add(marujo.raiz);
  const marujoB = criarBoneco({ pele: "#f0c8a8", roupa: "#e08a2a", roupa2: "#efe6d2", calca: "#2b2b36", chapeu: "capacete", corChapeu: "#ffd23f" }); marujoB.raiz.position.set(3.4, 1.0, -0.2); marujoB.raiz.rotation.y = 0.5; barco.add(marujoB.raiz);
  const marinheiroCosta = criarBoneco({ pele: "#f0c8a8", roupa: "#355c8a", roupa2: "#efe6d2", calca: "#2b2b36", chapeu: "bone", corChapeu: "#f2f2f2" });
  marinheiroCosta.raiz.position.set(0, 1.0, 4.2); marinheiroCosta.raiz.rotation.y = Math.PI; barco.add(marinheiroCosta.raiz); // olha para o mar vazio (de costas para a câmera atrás dele)
  // quadro do mapa (17 km)
  const mapa = criarQuadro(8, 10, (c, W, H) => {
    c.fillStyle = "#2f8fc4"; c.fillRect(0, 0, W, H);
    c.fillStyle = "#c9b27a"; c.beginPath(); c.moveTo(0, 0); c.lineTo(W, 0); c.lineTo(W, H * 0.16); c.bezierCurveTo(W * 0.78, H * 0.22, W * 0.62, H * 0.12, W * 0.45, H * 0.2); c.bezierCurveTo(W * 0.28, H * 0.26, W * 0.12, H * 0.18, 0, H * 0.24); c.closePath(); c.fill();
    c.fillStyle = "#3a2a18"; c.textAlign = "center"; c.textBaseline = "middle"; c.font = `bold ${H * 0.06}px Arial`; c.fillText("LUISIANA", W * 0.5, H * 0.08);
    c.strokeStyle = "#ffffff"; c.lineWidth = 8; c.setLineDash([22, 16]); c.beginPath(); c.moveTo(W * 0.5, H * 0.2); c.lineTo(W * 0.5, H * 0.66); c.stroke(); c.setLineDash([]);
    c.fillStyle = "#e0402a"; c.font = `bold ${H * 0.2}px Arial`; c.fillText("✕", W * 0.5, H * 0.72);
    c.fillStyle = "#ffffff"; c.font = `bold ${H * 0.1}px Arial`; c.fillText("17 km", W * 0.74, H * 0.43); c.font = `bold ${H * 0.05}px Arial`; c.fillText("GOLFO DO MÉXICO", W * 0.5, H * 0.93);
  }, "#3a2a18", 768);
  mapa.raiz.position.set(60, 8, -40); g0.add(mapa.raiz);
  // vitrine da profundidade: só uns 6 metros de água
  const vit = new THREE.Group(); vit.position.set(-62, 5, -40); g0.add(vit);
  caixa(vit, mat("#3fa0d8", { transparent: true, opacity: 0.45, roughness: 0.1 }), 6, 6, 4, 0, 3, 0);
  caixa(vit, mat("#c9b27a", { roughness: 0.95 }), 6.4, 0.8, 4.4, 0, -0.4, 0);
  cil(vit, ferro, 0.3, 8, 0, 4, 0, "y", 12); caixa(vit, madeira, 3, 0.3, 3, 0, 8.1, 0);
  for (let i = 0; i <= 6; i++) caixa(vit, mat(i % 2 ? "#ffd23f" : "#ffffff"), 0.7, 0.1, 0.1, -3.6, i, 2.1);
  const alto = criarBoneco({ pele: "#f0c8a8", roupa: "#e08a2a", roupa2: "#efe6d2", calca: "#2f3a55", chapeu: "capacete", corChapeu: "#f2f2f2" }); alto.raiz.position.set(-5.4, 0, 0.4); vit.add(alto.raiz);
  caixa(vit, mat("#6f7886"), 2.4, 0.3, 2.4, -5.4, -0.15, 0.4);

  // ====================== G1: FPSO de hoje ======================
  const g1 = cenas[1];
  const fp = fazerFPSO(); g1.add(fp.g);
  const tanque = new THREE.Group(); tanque.position.set(-4, 0, -19); g1.add(tanque);
  const cT = casco(58, 10, 8, "#1f3a68"); cT.position.y = -3.5; tanque.add(cT);
  const cT2 = casco(57.4, 9.4, 0.3, "#8d9096"); cT2.position.y = 4.5; tanque.add(cT2);
  caixa(tanque, mat("#e9e9ee"), 6, 7, 7, -22, 8, 0); caixa(tanque, mat("#c8402a"), 6.2, 0.5, 7.2, -22, 11.7, 0);
  [-10, -3, 4, 11, 18].forEach((x) => cil(tanque, ACO(), 0.9, 0.9, x, 5, 0, "y", 14));
  barra(tanque, mat("#ffd23f"), [-5, 4.9, 0], [-5, 4.9, 3.5], 0.3);
  const mangueira = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(-6, 5.6, -5.4), new THREE.Vector3(-6, 8.0, -8.5), new THREE.Vector3(-6, 7.0, -11.5), new THREE.Vector3(-8, 5.4, -14.5)]), 20, 0.3, 8), mat("#ffd23f", { roughness: 0.5 }));
  g1.add(mangueira);
  const heli = fazerHeli(); g1.add(heli.g);

  // ====================== G2: corte da terra, 1 unidade = 100 m ======================
  const g2 = cenas[2];
  const camada = (y0: number, y1: number, cor: string, o: THREE.MeshStandardMaterialParameters = {}) => caixa(g2, mat(cor, { roughness: 0.9, ...o }), 40, y1 - y0, 8, 0, (y0 + y1) / 2, 0);
  camada(49, 70, "#2f8fc4", { transparent: true, opacity: 0.55, roughness: 0.2 });
  camada(37, 49, "#8a6a4a"); camada(17, 37, "#f0e6e0", { roughness: 0.7 }); camada(0, 17, "#5a4a5a");
  const reserv = caixa(g2, mat("#e0a020", { emissive: "#e0a020", emissiveIntensity: 0.45, transparent: true, opacity: 0.9 }), 15, 5.5, 8.4, 0, 8.5, 0);
  void reserv;
  const regua = mat("#ffffff");
  for (let i = 0; i <= 7; i++) caixa(g2, regua, i === 7 ? 3 : 1.8, 0.2, 0.3, -22.5, i * 10, 4.2);
  caixa(g2, regua, 0.2, 70, 0.3, -21.7, 35, 4.2);
  const fp2 = fazerFPSO(); fp2.g.scale.setScalar(0.5); fp2.g.position.set(0, 70, 4); g2.add(fp2.g);
  const tubo = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 61, 14), mat("#cfe6ff", { transparent: true, opacity: 0.35, roughness: 0.1, metalness: 0.2 })); tubo.position.set(0, 39.5, 4.6); g2.add(tubo);
  caixa(g2, mat("#e0603a", { metalness: 0.4 }), 2.2, 1.6, 2.2, 0, 49.6, 4.6);
  cil(g2, ACO(), 0.32, 41, 0, 29, 4.6, "y", 10);
  const fluxo = gotas("#ffb300", 60, 0.9);
  g2.add(fluxo.o);
  const bolhas = Array.from({ length: 28 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 6), mat("#ffffff", { emissive: "#bfe6ff", emissiveIntensity: 0.4 })); m.position.set(-8 + rnd(i) * 16, 52 + rnd(i + 4) * 14, 4.3); g2.add(m); return m; });

  // ====================== G3: convés por dentro ======================
  const g3 = cenas[3];
  caixa(g3, mat("#5b6470", { roughness: 0.8 }), 400, 0.4, 200, 0, -0.2, 0);
  const faixaAm = mat("#d9a62a");
  const sep = [-9, 0, 9].map((x) => {
    const gv = new THREE.Group(); gv.position.set(x, 2.2, 0); g3.add(gv);
    cil(gv, mat("#9fb4c8", { transparent: true, opacity: 0.5, roughness: 0.1, metalness: 0.3 }), 1.6, 8.4, 0, 0, 0, "x", 28);
    const agua = caixa(gv, mat("#3a88d0"), 7.9, 0.8, 1.9, 0, -0.85, 0);
    const oleo = caixa(gv, mat("#c98a10", { emissive: "#c98a10", emissiveIntensity: 0.25 }), 7.9, 1.0, 2.6, 0, -0.0, 0);
    const gas = caixa(gv, mat("#eef4fa", { transparent: true, opacity: 0.55 }), 7.9, 0.8, 1.7, 0, 0.9, 0);
    [-3.6, 3.6].forEach((dx) => { caixa(g3, faixaAm, 0.5, 2.4, 1.5, x + dx, 0.8, 0); const cp = new THREE.Mesh(new THREE.SphereGeometry(1.6, 20, 14), mat('#8d96a4', { metalness: 0.7, roughness: 0.35 })); cp.scale.set(0.5, 1, 1); cp.position.set(Math.sign(dx) * 4.3, 0, 0); cp.castShadow = true; gv.add(cp); });
    [-2.2, 0, 2.2].forEach((dx) => cil(gv, mat('#6f7886', { metalness: 0.7 }), 1.68, 0.25, dx, 0, 0, 'x', 28));
    return { agua, oleo, gas };
  });
  const tubos = mat("#3a4048", { metalness: 0.6 });
  barra(g3, tubos, [-16, 2.2, 0], [-12.9, 2.2, 0], 0.4); barra(g3, tubos, [-5.1, 2.2, 0], [-3.9, 2.2, 0], 0.35); barra(g3, tubos, [4.1, 2.2, 0], [5.1, 2.2, 0], 0.35);
  barra(g3, mat("#e0a020"), [13.9, 2.2, 0], [30, 2.2, 0], 0.4); barra(g3, mat("#3a88d0"), [0, 0.8, 1.6], [0, 0.8, 8], 0.3); barra(g3, mat("#eef4fa"), [0, 3.8, 0], [0, 9, 0], 0.3);
  const corpoFl = gotas("#e0a020", 44, 0.7), aguaFl = gotas("#5ab0ff", 14, 0.6), gasFl = gotas("#ffffff", 14, 0.7);
  g3.add(corpoFl.o, aguaFl.o, gasFl.o);
  const tanqs = [32, 40, 48].map((x) => {
    const gt = new THREE.Group(); gt.position.set(x, 0, 0); g3.add(gt);
    cil(gt, mat("#d8dde3", { transparent: true, opacity: 0.3, roughness: 0.1, metalness: 0.2 }), 3, 8, 0, 4, 0, "y", 30);
    const oleo = cil(gt, mat("#c98a10", { emissive: "#c98a10", emissiveIntensity: 0.3 }), 2.85, 8, 0, 0, 0, "y", 28);
    return oleo;
  });
  barra(g3, mat("#e0a020"), [30, 2.2, 0], [30, 8.6, 0], 0.4); barra(g3, mat("#e0a020"), [30, 8.6, 0], [48, 8.6, 0], 0.35);
  [32, 40, 48].forEach((x) => barra(g3, mat("#e0a020"), [x, 8.6, 0], [x, 8, 0], 0.3));
  // cozinha
  const cz = new THREE.Group(); cz.position.set(-60, 0, 0); g3.add(cz);
  caixa(cz, mat("#d8dde3", { metalness: 0.5, roughness: 0.4 }), 9, 1.0, 2, 0, 0.5, 1.5); caixa(cz, mat("#5f8a9e"), 12, 8, 0.3, 0, 4, -2.5);
  const cartaz = criarQuadro(5, 1.4, (c, W, H) => { c.fillStyle = "#2c8f6f"; c.fillRect(0, 0, W, H); c.fillStyle = "#fff"; c.font = `bold ${H * 0.55}px Arial`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("COZINHA", W / 2, H / 2); }, "#1b1b22", 512);
  cartaz.raiz.position.set(0, 6.4, -2.3); cz.add(cartaz.raiz);
  const cozinheiro = criarBoneco({ pele: "#d9a074", roupa: "#f4f4f4", roupa2: "#c0392b", calca: "#3a3a42", chapeu: "bone", corChapeu: "#ffffff", bigode: "#3a2a1a" }); cozinheiro.raiz.position.set(0, 0, 0); cz.add(cozinheiro.raiz);
  [-3.4, -2.0].forEach((x) => { cil(cz, ACO(), 0.55, 0.7, x, 1.35, 1.5, "y", 20); });
  cil(cz, mat("#c0392b"), 0.6, 0.8, 3.4, 1.4, 1.5, "y", 20);
  const vapor = gotas("#f4f4f4", 24, 0.5); cz.add(vapor.o);
  // 150 pessoas
  const povo = criarMultidao(150, ["#e08a2a", "#e08a2a", "#2c6fb0", "#e08a2a", "#3a8a4a", "#f2c230"], ["#f0c8a8", "#d9a074", "#a8704a", "#7a4a2a", "#e8b890"]);
  const gp = new THREE.Group(); gp.position.set(-130, 0, 0); gp.add(povo.raiz); g3.add(gp);
  caixa(gp, mat("#7a8494"), 24, 0.3, 16, 0, -0.05, 0);
  const posPovo = (i: number): [number, number] => [-8.5 + (i % 15) * 1.2 + (rnd(i) - 0.5) * 0.3, -5.5 + Math.floor(i / 15) * 1.2 + (rnd(i + 7) - 0.5) * 0.3];

  // ====================== G4: piscinas olímpicas ======================
  const g4 = cenas[4];
  caixa(g4, mat("#6fae5a", { roughness: 0.95 }), 200, 0.2, 200, 0, -0.1, 0);
  caixa(g4, mat("#d8dee6", { roughness: 0.9 }), 26, 0.12, 34, 0, 0.02, 0);
  const pisc = Array.from({ length: 14 }, (_, i) => {
    const c = i % 3, r = Math.floor(i / 3), x = (c - 1) * 8, z = (r - 2) * 5.2;
    const gp2 = new THREE.Group(); gp2.position.set(x, 0, z); g4.add(gp2);
    caixa(gp2, mat("#f4f6f8"), 6.2, 0.3, 3.4, 0, 0.15, 0);
    caixa(gp2, mat("#0b2a44"), 5.6, 0.32, 2.8, 0, 0.16, 0);
    const agua = caixa(gp2, mat("#35c0f0", { emissive: "#35c0f0", emissiveIntensity: 0.25, roughness: 0.15 }), 5.5, 0.4, 2.7, 0, 0.2, 0);
    for (let k = 1; k < 4; k++) caixa(gp2, mat(k % 2 ? "#ff5a4a" : "#ffffff"), 5.4, 0.05, 0.05, 0, 0.45, -1.35 + k * 0.675);
    return agua;
  });
  const nadador = criarBoneco({ pele: "#f0c8a8", roupa: "#2c6fb0", roupa2: "#2c6fb0", calca: "#2c6fb0", chapeu: "capuz", corChapeu: "#ffd23f" });
  nadador.raiz.position.set(-4.1, 0.3, -2.2); nadador.raiz.rotation.y = 0.4; g4.add(nadador.raiz);

  aplicarVisual3d(raiz, { alvo: [0, 1.5, 0], sol: [-12, 20, 14], area: 26 });

  // ================= animação =================
  const heliPos = new THREE.Vector3();
  const atualizar = (t: number, cam: THREE.Camera) => {
    const k = grupoEm(t);
    cenas.forEach((g, i) => { g.visible = i === k; });
    const dir = new THREE.Vector3(); cam.getWorldDirection(dir);
    const alvo = cam.position.clone().addScaledVector(dir, 9);
    sol.target.position.copy(alvo); sol.position.set(alvo.x + 14, alvo.y + 20, alvo.z + 10);
    hemi.intensity = 1.3; sol.intensity = 2.3;

    if (k === 0) {
      plat.position.y = 0;
      barco.position.y = 0.12 * Math.sin(t * 1.3); barco.rotation.z = 0.025 * Math.sin(t * 1.1); barco.rotation.x = 0.02 * Math.sin(t * 0.9);
      const feliz = t >= 19.0 && t < 23;
      homem.aplicar({ t, emocao: t < 3.8 ? "surpreso" : feliz ? "feliz" : "neutro", bracoD: feliz ? -2.6 : -0.4, bracoE: feliz ? -2.6 : -0.3, abreD: 0.4, abreE: 0.4, boca: t >= 0.2 && t < 5.3 ? 0.35 : 0.1, olharX: -0.2 });
      if (t > 54) homem.aplicar({ t, emocao: "surpreso", bracoD: -0.4, bracoE: -0.3, boca: 0.1 });
      operario.aplicar({ t, emocao: "feliz", bracoD: t > 16 && t < 18 ? -1.2 + 0.3 * Math.sin(t * 6) : -0.3, bracoE: -0.3, abreD: 0.3 });
      marujo.aplicar({ t, emocao: "feliz", bracoD: -0.4 + 0.3 * Math.sin(t * 3), bracoE: -0.3 });
      marujoB.aplicar({ t, emocao: "feliz", bracoE: -1.5 * (t > 14.9 && t < 16.2 ? 1 : 0) - 0.3, bracoD: -0.3 });
      marinheiroCosta.aplicar({ t, emocao: "surpreso", bracoE: -0.4, bracoD: -1.0, olharX: 0 });
      alto.aplicar({ t, emocao: "neutro", bracoD: -0.3, bracoE: -0.3 });
      caixotes.visible = true;
    }
    if (k === 1 || k === 2) {
      const f = k === 1 ? fp : fp2;
      f.chama.scale.set(1 + 0.15 * Math.sin(t * 17), 0.85 + 0.25 * Math.sin(t * 23 + 1), 1 + 0.15 * Math.sin(t * 19));
      (f.chama.material as THREE.MeshStandardMaterial).emissiveIntensity = 2.0 + 0.8 * Math.sin(t * 21);
    }
    if (k === 1) {
      fp.g.position.y = 0.1 * Math.sin(t * 0.8); fp.g.rotation.z = 0.006 * Math.sin(t * 0.7);
      tanque.position.y = 0.12 * Math.sin(t * 0.9 + 1);
      // helicóptero: chega de longe, pousa no heliponto e fica com o rotor girando
      const u = liso(t, HELI - 1.6, HELI);
      heliPos.set(-17 + 38 * (1 - u), 15.2 + 1.4 + 16 * (1 - u) * (1 - u) + 5 * (1 - u), 7.6 + 26 * (1 - u));
      heli.g.position.copy(heliPos); heli.g.rotation.y = Math.PI * 0.75 * (1 - u) + (Math.PI * 0.5); heli.g.rotation.z = -0.15 * (1 - u);
      heli.g.visible = t > HELI - 2.2 || t < 22;
      heli.g.visible = true;
      heli.rotor.rotation.y = t * 38 * (u < 1 ? 1 : 1 - liso(t, HELI + 2, HELI + 5));
    }
    if (k === 2) {
      // petróleo subindo pelo tubo (do reservatório até o navio) e bolhas na água
      for (let i = 0; i < fluxo.n; i++) { const a = ((t * 0.5 + i / fluxo.n) % 1); fluxo.p.setXYZ(i, (rnd(i) - 0.5) * 0.4, 9 + a * 61, 4.6 + (rnd(i + 3) - 0.5) * 0.4); }
      fluxo.p.needsUpdate = true;
      bolhas.forEach((b, i) => { b.position.y = 50 + ((t * 2 + i * 3.1) % 19); b.position.x = -8 + rnd(i) * 16 + Math.sin(t + i) * 0.4; });
      fp2.g.position.y = 70 + 0.2 * Math.sin(t * 0.8);
    }
    if (k === 3) {
      const mexe = Math.sin(t * 2.2);
      sep.forEach((s, i) => { s.oleo.position.y = 0.0 + 0.04 * Math.sin(t * 2.0 + i); s.agua.scale.y = 1 + 0.06 * mexe; s.gas.position.y = 0.9 + 0.03 * Math.sin(t * 2.6 + i); });
      for (let i = 0; i < corpoFl.n; i++) { const a = (t * 0.35 + i / corpoFl.n) % 1; const x = -16 + a * 46; corpoFl.p.setXYZ(i, x, 2.2 + (rnd(i) - 0.5) * 0.35, (rnd(i + 2) - 0.5) * 0.35); if (x > -13 && x < 14) corpoFl.p.setXYZ(i, x, 99, 0); }
      for (let i = 0; i < aguaFl.n; i++) { const a = (t * 0.4 + i / aguaFl.n) % 1; aguaFl.p.setXYZ(i, (rnd(i) - 0.5) * 0.3, 0.8, 1.6 + a * 6.4); }
      for (let i = 0; i < gasFl.n; i++) { const a = (t * 0.5 + i / gasFl.n) % 1; gasFl.p.setXYZ(i, (rnd(i) - 0.5) * 0.3, 3.8 + a * 5.2, 0); }
      [corpoFl, aguaFl, gasFl].forEach((q) => { q.p.needsUpdate = true; });
      const nivel = 0.2 + 0.7 * liso(t, TANQUE, TANQUE + 2.3);
      tanqs.forEach((o, i) => { const n = Math.max(0.02, nivel - i * 0.18); o.scale.y = n; o.position.y = 4 * n - 0.0; (o.scale as THREE.Vector3).y = n; o.position.y = 8 * n * 0.5; });
      cozinheiro.aplicar({ t, emocao: "feliz", bracoD: -1.0 + 0.5 * Math.sin(t * 5), bracoE: -0.6, abreD: 0.3, boca: 0.2 });
      for (let i = 0; i < vapor.n; i++) { const a = (t * 0.7 + i / vapor.n) % 1; vapor.p.setXYZ(i, -2.8 + (i % 3) * 2.8 + Math.sin(t * 2 + i) * 0.2, 2.5 + a * 2.2, 1.5); }
      vapor.p.needsUpdate = true;
      povo.atualizar((i) => { const [x, z] = posPovo(i); return [x, z, 0 * Math.PI + Math.PI, Math.max(0, Math.sin(t * 6 + i * 1.3)) * 0.06 * (t > 48.4 ? 1 : 0), 0]; });
    }
    if (k === 4) {
      pisc.forEach((a, i) => { const n = liso(t, POCOS + 0.12 * i, POCOS + 0.12 * i + 0.4); a.scale.y = Math.max(0.01, n); a.visible = n > 0.01; });
      nadador.aplicar({ t, emocao: "surpreso", bracoD: -2.0, bracoE: -0.4, abreD: 0.3, boca: 0.5 });
    }
  };
  return { raiz, atualizar };
};
