import * as THREE from "three";
import { criarBoneco, criarMultidao, criarQuadro } from "../../../base/kit/boneco3d";
import { liso } from "../../../base/mat";
import { aplicarVisual3d } from "../../../base/visual3d";
import { CORTE, GARRA, ROMPE, SOBE, grupoEm } from "./tempo";
import { X } from "./camera";

// Elevador, formato "história com gente": feira de Nova York 1854 (Otis corta o cabo) -> poço do elevador por dentro (contrapeso,
// cabo, limitador, garras) -> contrapeso x Fusca. Cada grupo fica longe dos outros (x = 400·g); só o da vez fica visível.
const mat = (cor: string, o: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color: cor, roughness: 0.6, ...o });
const caixa = (pai: THREE.Object3D, m: THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number) => {
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = true; b.receiveShadow = true; pai.add(b); return b;
};
const cil = (pai: THREE.Object3D, m: THREE.Material, r: number, h: number, x: number, y: number, z: number, eixo: "x" | "y" | "z" = "y", seg = 20) => {
  const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg), m); c.position.set(x, y, z);
  if (eixo === "z") c.rotation.x = Math.PI / 2; if (eixo === "x") c.rotation.z = Math.PI / 2; c.castShadow = true; pai.add(c); return c;
};
const rnd = (s: number) => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const ACO = () => mat("#9aa4b2", { metalness: 0.85, roughness: 0.32 });
const CABO = () => mat("#3a3d45", { metalness: 0.6, roughness: 0.4 });
// "corda" = cilindro de altura 1, esticado por scale.y e posicionado pela ponta de cima
const fio = (pai: THREE.Object3D, m: THREE.Material, r: number, x: number, z = 0) => {
  const g = new THREE.Group(); const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1, 8), m); c.position.y = -0.5; g.add(c); g.position.set(x, 0, z); pai.add(g);
  return { g, pos: (yTopo: number, comp: number) => { g.position.y = yTopo; g.scale.y = Math.max(0.001, comp); } };
};
const chao = (pai: THREE.Object3D, cor: string, w = 80, d = 60) => caixa(pai, mat(cor, { roughness: 0.9 }), w, 0.2, d, 0, -0.1, 0);

const OTIS = { pele: "#f0c8a8", roupa: "#2f3a55", roupa2: "#efe6d2", calca: "#2b2b36", chapeu: "fedora" as const, corChapeu: "#25252c", bigode: "#6b4a3a", gravata: "#8b1e2b" };

export const construirMundo = () => {
  const raiz = new THREE.Group();
  const cenas: THREE.Group[] = Array.from({ length: 4 }, (_, k) => { const g = new THREE.Group(); g.position.x = X(k); raiz.add(g); return g; });
  const hemi = new THREE.HemisphereLight("#e8eeff", "#4a4036", 1.2);
  const sol = new THREE.DirectionalLight("#fff2dc", 2.4); sol.castShadow = true;
  raiz.add(hemi, sol, sol.target);

  // ====================== G0: salão da feira, Nova York 1854 ======================
  const g0 = cenas[0];
  chao(g0, "#a07c56");
  caixa(g0, mat("#cfe0f0", { transparent: true, opacity: 0.45, roughness: 0.1 }), 70, 30, 0.2, 0, 15, -10);
  [-27, -18, -9, 0, 9, 18, 27].forEach((x) => { caixa(g0, mat("#eceae0"), 0.9, 30, 0.9, x, 15, -9.6); });
  caixa(g0, mat("#eceae0"), 70, 0.9, 0.9, 0, 29.5, -9.6); caixa(g0, mat("#eceae0"), 70, 0.7, 0.7, 0, 20, -9.6);
  const faixa = criarQuadro(11, 3.2, (g, W, H) => {
    g.fillStyle = "#7a1f2b"; g.fillRect(0, 0, W, H); g.fillStyle = "#f2e4bd"; g.textAlign = "center"; g.textBaseline = "middle";
    g.font = `bold ${H * 0.30}px Georgia`; g.fillText("FEIRA DE NOVA YORK", W / 2, H * 0.33); g.font = `bold ${H * 0.34}px Georgia`; g.fillText("1854", W / 2, H * 0.72);
  }, "#3a2a18"); faixa.raiz.position.set(-17, 14, -9.2); g0.add(faixa.raiz);
  // estrutura do elevador de teste: dois postes com dentes, viga no topo e roldana
  const madeira = mat("#6b4a2b", { roughness: 0.85 }), dente = mat("#3a2a18", { roughness: 0.9 });
  [-1, 1].forEach((s) => {
    caixa(g0, madeira, 0.4, 22, 0.6, s * 2.35, 11, 0);
    for (let i = 0; i < 40; i++) caixa(g0, dente, 0.22, 0.2, 0.5, s * 2.1, 0.7 + i * 0.5, 0);
  });
  caixa(g0, madeira, 5.4, 0.5, 0.7, 0, 21.8, 0); cil(g0, ACO(), 0.6, 0.4, 0, 21.2, 0, "z", 24);
  const corda = mat("#c9b27a", { roughness: 0.95 });
  const plat = new THREE.Group(); g0.add(plat);
  caixa(plat, mat("#8b6a3d", { roughness: 0.85 }), 4.0, 0.3, 3.0, 0, 0, 0);
  [-1.9, 1.9].forEach((x) => caixa(plat, madeira, 0.12, 4.2, 0.12, x, 2.2, 0));
  caixa(plat, madeira, 4.0, 0.14, 0.14, 0, 4.3, 0);
  [-1, 1].forEach((s) => caixa(plat, mat("#e0603a", { roughness: 0.5 }), 0.34, 0.26, 0.5, s * 1.95, 0.45, 0)); // garras de segurança
  caixa(plat, mat("#b88a4c"), 1.1, 1.0, 1.1, -1.3, 0.65, 0.4); caixa(plat, mat("#a67b3e"), 0.9, 0.7, 0.9, -1.4, 1.5, 0.4);
  const otis = criarBoneco(OTIS); otis.raiz.position.set(0.55, 0.15, 0.3); plat.add(otis.raiz);
  const cordaCheia = fio(g0, corda, 0.08, 0); const cordaCima = fio(g0, corda, 0.08, 0); const cordaBaixo = fio(g0, corda, 0.08, 0);
  // galeria do homem do machado
  caixa(g0, madeira, 3.2, 0.3, 2.4, -2.1, 13.5, -1.0);
  const machadista = criarBoneco({ pele: "#d9a074", roupa: "#7a4a2a", roupa2: "#e8dcc0", calca: "#3a3a42", chapeu: "bone", corChapeu: "#4a3a2a" });
  machadista.raiz.position.set(-2.3, 13.65, -0.9); machadista.raiz.rotation.y = Math.PI / 2 - 0.25; g0.add(machadista.raiz);
  const machado = new THREE.Group(); machado.position.set(-0.95, 15.9, -0.2); g0.add(machado);
  caixa(machado, mat("#6b4a2b"), 1.4, 0.09, 0.09, 0.7, 0, 0); caixa(machado, ACO(), 0.18, 0.5, 0.1, 1.4, -0.12, 0);
  const multi = criarMultidao(84, ["#c0392b", "#2c6fb0", "#3a8a4a", "#8e5aa8", "#d89a2a", "#555d6b", "#b8584a"], ["#f0c8a8", "#d9a074", "#a8704a", "#7a4a2a", "#e8b890"]);
  g0.add(multi.raiz);
  const posMulti = (i: number): [number, number] => [-11 + (i % 14) * 1.7 + (rnd(i) - 0.5) * 0.9, 8.5 + Math.floor(i / 14) * 1.7 + (rnd(i + 9) - 0.5) * 0.6];

  // ====================== G1: poço do elevador por dentro ======================
  const g1 = cenas[1];
  const ALTO = 44, YB0 = 28;
  caixa(g1, mat("#8795ab", { roughness: 0.9 }), 22, ALTO + 6, 0.3, 1.8, (ALTO + 6) / 2 - 2, -1.9);
  caixa(g1, mat("#6f7886", { roughness: 0.9 }), 22, 2, 5, 1.8, -1, 0.3);
  const trilhoMat = mat("#7d8794", { metalness: 0.7, roughness: 0.35 });
  [-1.78, 1.78].forEach((x) => caixa(g1, trilhoMat, 0.28, ALTO, 0.5, x, ALTO / 2, 0));
  [2.7, 4.3].forEach((x) => caixa(g1, trilhoMat, 0.2, ALTO, 0.4, x, ALTO / 2, 0));
  for (let y = 4; y < ALTO; y += 6) caixa(g1, mat("#b3bcc8", { metalness: 0.5 }), 6.4, 0.18, 0.3, 0.6, y, -1.2); // travessas
  const cab = new THREE.Group(); g1.add(cab);
  const paredeCab = mat("#efe6d4", { roughness: 0.7 });
  caixa(cab, mat("#3b6bff", { roughness: 0.5 }), 3.1, 0.28, 2.7, 0, 0.14, 0);
  caixa(cab, paredeCab, 3.0, 4.0, 0.15, 0, 2.2, -1.25);
  caixa(cab, paredeCab, 0.15, 4.0, 2.6, -1.45, 2.2, 0); caixa(cab, paredeCab, 0.15, 4.0, 2.6, 1.45, 2.2, 0);
  caixa(cab, mat("#3b6bff", { roughness: 0.5 }), 3.1, 0.25, 2.7, 0, 4.3, 0);
  caixa(cab, mat("#cfe6ff", { transparent: true, opacity: 0.22, roughness: 0.05 }), 2.9, 3.9, 0.06, 0, 2.2, 1.28); // vidro da frente
  const gar = [-1, 1].map((s) => { const j = caixa(cab, mat("#ff7a1a", { roughness: 0.4, metalness: 0.4 }), 0.3, 0.55, 0.55, s * 1.62, 0.55, 0); return j; });
  const pass = criarBoneco({ pele: "#e8b890", roupa: "#2c8f6f", roupa2: "#efe6d2", calca: "#2b2f45", cabelo: "#3a2a1a" }); pass.raiz.position.set(0, 0.28, -0.2); cab.add(pass.raiz);
  const cw = new THREE.Group(); g1.add(cw);
  caixa(cw, mat("#4a525e", { metalness: 0.5, roughness: 0.5 }), 1.5, 3.4, 0.9, 0, 0, 0);
  [0.8, 0, -0.8].forEach((y) => caixa(cw, mat(y === 0 ? "#ffd23f" : "#1b1b22"), 1.56, 0.3, 0.95, 0, y, 0));
  const roldana = cil(g1, mat("#2b3340", { metalness: 0.7, roughness: 0.35 }), 1.75, 0.8, 1.75, 42, 0, "z", 40);
  cil(g1, ACO(), 0.5, 1.0, 1.75, 42, 0, "z", 16);
  caixa(g1, mat("#3b6bff", { roughness: 0.45 }), 3.4, 2.8, 2.4, 6.2, 42, 0); cil(g1, ACO(), 0.45, 1.6, 4.2, 42, 0, "x", 16);
  caixa(g1, mat("#8a93a2"), 8.5, 0.5, 2.6, 2.6, 40.4, 0);
  const gov = new THREE.Group(); gov.position.set(-4.0, 41, 0.3); g1.add(gov);
  caixa(g1, mat("#5a6370"), 0.4, 2.2, 0.4, -4.0, 40, -0.2);
  const rodaGov = new THREE.Group(); gov.add(rodaGov); cil(rodaGov, mat("#e0603a", { metalness: 0.6, roughness: 0.35 }), 1.1, 0.4, 0, 0, 0, "z", 32);
  [0, 1, 2].forEach((i) => { const b = caixa(rodaGov, ACO(), 2.0, 0.18, 0.5, 0, 0, 0.1); b.rotation.z = (i * Math.PI) / 3; });
  const alerta = caixa(gov, mat("#ff2a2a", { emissive: "#ff2a2a", emissiveIntensity: 0.0 }), 0.8, 0.35, 0.3, 0, 1.45, 0);
  cil(g1, mat("#2e3440"), 0.04, 40, -4.0, 20.5, 0.3, "y", 6);
  const cabC = [-0.34, 0, 0.34].map((z) => fio(g1, CABO(), 0.06, 0, z));
  const cabW = [-0.12, 0.12].map((z) => fio(g1, CABO(), 0.07, 3.5, z + 0.0));
  const cabP = [-0.34, 0, 0.34].map((z) => fio(g1, CABO(), 0.06, 0, z)); // pedaço pendurado depois que rompe
  const cabN = [-0.34, 0, 0.34].map((z) => fio(g1, CABO(), 0.06, 0, z)); // pedaço em cima da cabine
  const fagulhas = (() => {
    const n = 90, geo = new THREE.BufferGeometry(), p = new THREE.BufferAttribute(new Float32Array(n * 3), 3); geo.setAttribute("position", p);
    const o = new THREE.Points(geo, new THREE.PointsMaterial({ color: "#ffd23f", size: 0.16, sizeAttenuation: true })); o.frustumCulled = false; g1.add(o); return { o, p, n };
  })();

  // ====================== G2: balança contrapeso x Fusca ======================
  const g2 = cenas[2];
  chao(g2, "#8d9db3"); caixa(g2, mat("#6f819b"), 60, 20, 0.3, 0, 10, -6);
  caixa(g2, mat("#3b6bff"), 4.5, 0.4, 3, 0, 0.2, 0);
  const pivo = new THREE.Mesh(new THREE.ConeGeometry(1.4, 2.4, 4), mat("#f2f4f8")); pivo.position.y = 1.4; pivo.rotation.y = Math.PI / 4; pivo.castShadow = true; g2.add(pivo);
  const viga = new THREE.Group(); viga.position.y = 2.7; g2.add(viga);
  caixa(viga, mat("#7d8794", { metalness: 0.6 }), 12.4, 0.35, 0.5, 0, 0, 0);
  const prato = (s: number) => { const p = new THREE.Group(); p.position.set(s * 5.6, -0.5, 0); viga.add(p); cil(p, mat("#e8ecf2", { metalness: 0.4, roughness: 0.4 }), 2.5, 0.2, 0, -1.4, 0, "y", 36); [-1, 1].forEach((z) => caixa(p, mat("#2b3340"), 0.06, 1.5, 0.06, z * 1.2, -0.7, 0)); return p; };
  const pratoE = prato(-1), pratoD = prato(1);
  const bloco = new THREE.Group(); pratoE.add(bloco);
  caixa(bloco, mat("#4a525e", { metalness: 0.5, roughness: 0.5 }), 2.8, 2.6, 1.4, 0, 1.4, 0);
  [-0.75, 0, 0.75].forEach((y) => caixa(bloco, mat(y === 0 ? "#ffd23f" : "#1b1b22"), 2.86, 0.4, 1.46, 0, 1.4 + y, 0));
  const rotulo = criarQuadro(2.2, 1.0, (g, W, H) => { g.fillStyle = "#fff"; g.fillRect(0, 0, W, H); g.fillStyle = "#1b1b22"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = `bold ${H * 0.62}px Arial`; g.fillText("1 t+", W / 2, H / 2); }, "#1b1b22");
  rotulo.raiz.position.set(0, 1.4, 0.75); bloco.add(rotulo.raiz);
  const fusca = new THREE.Group(); pratoD.add(fusca);
  const amarelo = mat("#f2c230", { roughness: 0.35, metalness: 0.2 });
  caixa(fusca, amarelo, 3.6, 0.7, 1.6, 0, 0.75, 0);
  const cupula = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), amarelo); cupula.scale.set(1.5, 0.9, 0.82); cupula.position.set(-0.1, 1.15, 0); cupula.castShadow = true; fusca.add(cupula);
  [-1, 1].forEach((s) => [1.15, -1.15].forEach((x) => { const f = new THREE.Mesh(new THREE.SphereGeometry(0.6, 14, 10), amarelo); f.scale.set(1.3, 0.6, 0.55); f.position.set(x, 0.65, s * 0.78); f.castShadow = true; fusca.add(f); cil(fusca, mat("#17171c"), 0.42, 0.34, x, 0.42, s * 0.82, "z", 18); }));
  [-1, 1].forEach((s) => { const fa = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 8), mat("#fff6c0", { emissive: "#ffe680", emissiveIntensity: 0.6 })); fa.position.set(1.85, 0.95, s * 0.5); fusca.add(fa); });
  fusca.scale.setScalar(0.62); fusca.position.set(0, -0.2, 0); fusca.visible = false;
  const poeira = (() => { const n = 40, geo = new THREE.BufferGeometry(), p = new THREE.BufferAttribute(new Float32Array(n * 3), 3); geo.setAttribute("position", p); const o = new THREE.Points(geo, new THREE.PointsMaterial({ color: "#c9b99a", size: 0.3 })); o.frustumCulled = false; return { o, p, n }; })();
  g2.add(poeira.o);

  // ====================== G3: armazém antigo, o cabo fraco ======================
  const g3 = cenas[3];
  chao(g3, "#7a6248");
  const tijolo = criarQuadro(40, 16, (g, W, H) => {
    g.fillStyle = "#a35a45"; g.fillRect(0, 0, W, H); g.strokeStyle = "rgba(60,25,18,.5)"; g.lineWidth = 3;
    for (let y = 0; y < H; y += H / 22) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); for (let x = ((Math.round(y / (H / 22)) % 2) * 36); x < W; x += 72) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + H / 22); g.stroke(); } }
  }, "#4a3a2a", 1024); tijolo.raiz.position.set(0, 8, -3.2); g3.add(tijolo.raiz);
  [-2.4, 2.4].forEach((x) => caixa(g3, madeira, 0.4, 15, 0.5, x, 7.5, 0)); caixa(g3, madeira, 5.6, 0.5, 0.6, 0, 15, 0); cil(g3, ACO(), 0.5, 0.4, 0, 14.4, 0, "z", 20);
  const caixote = new THREE.Group(); g3.add(caixote);
  caixa(caixote, mat("#b88a4c"), 2.2, 2.2, 2.2, 0, 1.1, 0); [0.2, 1.1, 2.0].forEach((y) => caixa(caixote, mat("#6b4a2b"), 2.26, 0.16, 2.26, 0, y, 0));
  const cordaV = fio(g3, corda, 0.1, 0);
  const mkFios = () => Array.from({ length: 7 }, (_, i) => { const a = (i / 7) * Math.PI * 2; return fio(g3, mat(i % 2 ? "#d8c58a" : "#b89c5a", { roughness: 1 }), 0.04, Math.cos(a) * 0.08, Math.sin(a) * 0.08); });
  const fiosC = mkFios(), fiosB = mkFios();
  const placaPerigo = criarQuadro(3.4, 2.4, (g, W, H) => { g.fillStyle = "#d8232a"; g.fillRect(0, 0, W, H); g.fillStyle = "#fff"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = `bold ${H * 0.34}px Arial`; g.fillText("PERIGO!", W / 2, H * 0.34); g.font = `bold ${H * 0.2}px Arial`; g.fillText("NÃO SUBA", W / 2, H * 0.72); }, "#3a2a18");
  placaPerigo.raiz.position.set(-5.2, 5.5, -3); g3.add(placaPerigo.raiz);
  const medroso = criarBoneco({ pele: "#e8b890", roupa: "#7a5a3a", roupa2: "#efe6d2", calca: "#3a3a42", chapeu: "bone", corChapeu: "#3a2a1a", bigode: "#3a2a1a" });
  medroso.raiz.position.set(-3.1, 0, 1.6); medroso.raiz.rotation.y = 0.35; g3.add(medroso.raiz);
  const poeira3 = (() => { const n = 40, geo = new THREE.BufferGeometry(), p = new THREE.BufferAttribute(new Float32Array(n * 3), 3); geo.setAttribute("position", p); const o = new THREE.Points(geo, new THREE.PointsMaterial({ color: "#c9b99a", size: 0.3 })); o.frustumCulled = false; return { o, p, n }; })();
  g3.add(poeira3.o);

  aplicarVisual3d(raiz, { alvo: [0, 1.5, 0], sol: [-12, 20, 14], area: 26 });

  // ================= animação =================
  const yPlat = (t: number) => {
    if (t < 5.4 || t >= 50.5) return 10;
    if (t < SOBE) return 0.2;
    if (t < SOBE + 1.9) return 0.2 + 9.8 * liso(t, SOBE, SOBE + 1.9);
    if (t < CORTE) return 10;
    const u = t - CORTE;
    return 10 - 0.55 * Math.min(1, (u / 0.32) ** 2) + 0.1 * liso(u, 0.45, 1.2);
  };
  const ybCab = (t: number) => {
    if (t < 33.8) return YB0;
    if (t < ROMPE) return YB0 + 2.0 * (t - 33.8) / (ROMPE - 33.8);
    const u = (t - ROMPE) / 6.1;
    if (t < ROMPE + 6.1) return 30 - 26 * u * u;
    return 4 - 1.5 * liso(t, ROMPE + 6.1, ROMPE + 6.9) + 0.06 * Math.sin((t - ROMPE - 6.1) * 14) * Math.exp(-(t - ROMPE - 6.1) * 3);
  };
  const atualizar = (t: number, cam: THREE.Camera) => {
    const k = grupoEm(t);
    cenas.forEach((g, i) => { g.visible = i === k; });
    const dir = new THREE.Vector3(); cam.getWorldDirection(dir);
    const alvo = cam.position.clone().addScaledVector(dir, 9);
    sol.target.position.copy(alvo); sol.position.set(alvo.x - 10, alvo.y + 16, alvo.z + 12);
    hemi.intensity = 1.25; sol.intensity = 2.3;

    if (k === 0) {
      const yp = yPlat(t); plat.position.set(0, yp, 0);
      const cortada = t >= CORTE && t < 50.5;
      // corda: inteira até o corte; depois um pedaço pendurado na roldana e um toco na plataforma
      const topoPlat = yp + 4.4, yCorte = 15.7;
      cordaCheia.g.visible = !cortada; cordaCima.g.visible = cortada; cordaBaixo.g.visible = cortada;
      cordaCheia.pos(21.2, 21.2 - topoPlat);
      if (cortada) {
        const u = t - CORTE;
        cordaCima.g.rotation.z = -0.9 * liso(u, 0, 0.5) * Math.exp(-u * 0.4) + 0.2 * Math.sin(u * 5) * Math.exp(-u * 1.1); cordaCima.pos(21.2, 5.5);
        cordaBaixo.pos(topoPlat + (yCorte - (10 + 4.4)), yCorte - (10 + 4.4) - 0.0);
      }
      const gp = Math.min(1, Math.max(0, (t - CORTE) / 0.2)); // quanto da pancada já foi
      const ang = t < CORTE - 1.6 ? 1.25 : t < CORTE - 0.12 ? 1.25 - 0.04 * Math.sin((t - CORTE) * 4) : 1.25 - 1.4 * liso(t, CORTE - 0.12, CORTE + 0.02);
      machado.rotation.z = t > CORTE + 0.4 ? -0.15 + 0.1 * liso(t, CORTE + 0.4, CORTE + 1.4) : ang;
      machado.visible = t < 24; void gp;
      machadista.aplicar({ t, emocao: "bravo", bracoD: -2.2 + 1.4 * liso(t, CORTE - 0.12, CORTE + 0.02), bracoE: -1.6, abreD: 0.1, olharX: 0.4 });
      const tremeu = t > CORTE && t < CORTE + 0.9;
      const emoc = t < 5.4 || (t >= 11.6 && t < CORTE) ? "feliz" : t >= CORTE && t < CORTE + 1.6 ? "neutro" : "feliz";
      otis.aplicar({ t, emocao: emoc, bracoD: t > 21.5 && t < 23.1 ? -2.6 : -0.5, abreD: 0.4, bracoE: -0.4, olharX: tremeu ? 0.2 : 0.35, boca: t > 21.8 && t < 24.5 ? 0.35 : 0.1 });
      otis.raiz.visible = !(t >= 7.0 && t < 8.6);
      const palma = t >= 23 && t < 25 ? 1 : 0, assombro = t >= 18.9 && t < 21.4 ? 1 : 0;
      multi.atualizar((i) => {
        const [x, z] = posMulti(i);
        const q = palma ? Math.max(0, Math.sin(t * 9 + i * 1.7)) * 0.35 : assombro ? 0.04 * Math.sin(t * 6 + i) : 0;
        return [x, z, Math.PI + (x > 0 ? 0.12 : -0.12) * 0.5, q, 0];
      });
    }
    if (k === 1) {
      const yb = ybCab(t); cab.position.set(0, yb, 0);
      const cabTopo = yb + 4.4, rompeu = t >= ROMPE;
      cabC.forEach((c) => { c.g.visible = !rompeu; c.pos(42, 42 - cabTopo); });
      const yCwFundo = 28 - (Math.min(t, ROMPE) > 33.8 ? 2.0 * (Math.min(t, ROMPE) - 33.8) / (ROMPE - 33.8) : 0) + 0.0;
      cw.position.set(3.5, yCwFundo + 1.7, 0);
      cabW.forEach((c) => c.pos(42, 42 - (yCwFundo + 3.4)));
      const u = t - ROMPE;
      cabP.forEach((c) => { c.g.visible = rompeu; c.g.rotation.z = rompeu ? (0.5 * Math.exp(-u * 0.9) * Math.sin(u * 7)) : 0; c.pos(42, 7); });
      cabN.forEach((c) => { c.g.visible = rompeu; c.pos(yb + 4.4 + 1.6, 1.6); });
      roldana.rotation.z = -(Math.max(0, Math.min(t, ROMPE) - 33.8) * 0.45) + (t < 33.8 ? 0 : 0);
      // limitador: gira com a velocidade da cabine; vira vermelho quando passa do limite
      const tv = Math.min(Math.max(0, t - ROMPE), 6.1);
      rodaGov.rotation.z = -(0.5 * Math.max(0, Math.min(t, ROMPE) - 33.8) + 1.3 * tv * tv);
      const trip = t >= 41.0 && t < 47;
      (alerta.material as THREE.MeshStandardMaterial).emissiveIntensity = trip ? 1.6 + 0.6 * Math.sin(t * 22) : 0; (alerta.material as THREE.MeshStandardMaterial).color.set(trip ? "#ff2a2a" : "#8a1a1a");
      // garras: abertas até GARRA, depois mordem os trilhos
      const fecha = liso(t, GARRA, GARRA + 0.25);
      gar.forEach((j, i) => { j.position.x = (i ? 1 : -1) * (1.3 + 0.32 * fecha); j.scale.set(1 + 0.2 * fecha, 1, 1.15); });
      const tremor = t >= GARRA && t < GARRA + 0.8 ? 0.05 : 0;
      cab.position.x = tremor * Math.sin(t * 60);
      const sp = fagulhas.p; const ativo = t >= GARRA - 0.05 && t < GARRA + 1.0;
      for (let i = 0; i < fagulhas.n; i++) {
        const a = ((t - GARRA) * 2.2 + rnd(i)) % 1, lado = i % 2 ? 1 : -1;
        if (!ativo) sp.setXYZ(i, 0, -50, 0);
        else sp.setXYZ(i, lado * (1.6 + a * (0.5 + rnd(i + 3) * 1.2)), yb + 0.5 - a * 1.4 + rnd(i + 5) * 0.4, 0.3 + (rnd(i + 7) - 0.5) * 0.8);
      }
      sp.needsUpdate = true;
      const emocP = t < ROMPE ? "feliz" : t < GARRA + 0.2 ? "surpreso" : t < 45.0 ? "surpreso" : "feliz";
      pass.aplicar({ t, emocao: emocP, bracoD: t >= ROMPE && t < GARRA + 0.6 ? -2.4 : -0.3, bracoE: t >= ROMPE && t < GARRA + 0.6 ? -2.4 : -0.3, abreD: 0.5, abreE: 0.5, boca: t >= ROMPE && t < 44 ? 0.8 : 0.1, olharY: 0.2 });
    }
    if (k === 2) {
      const u = t - 47.1; if (false) void 0;
      const queda = liso(u, 0.25, 0.5);
      bloco.position.y = 9 * (1 - queda) * (u < 0.5 ? 1 : 0) + (u >= 0.5 ? 0 : 0);
      bloco.visible = u > 0.0;
      const entrou = t > 49.55;
      fusca.visible = entrou; const uf = t - 49.55;
      fusca.position.y = entrou ? -0.2 + 8 * (1 - liso(uf, 0, 0.3)) : -0.2;
      const pesoE = queda, impacto = u > 0.5 ? Math.exp(-(u - 0.5) * 2.2) * Math.sin((u - 0.5) * 11) * 0.06 : 0;
      const tilt = 0.30 * pesoE - 0.14 * liso(uf, 0.2, 0.5) + impacto + (entrou ? 0.04 * Math.exp(-uf * 3) * Math.sin(uf * 12) : 0);
      viga.rotation.z = tilt;
      pratoE.rotation.z = -tilt; pratoD.rotation.z = -tilt;
      for (let i = 0; i < poeira.n; i++) { const a = Math.max(0, Math.min(1, (u - 0.48) / 0.9)); const ang = rnd(i) * 6.28; poeira.p.setXYZ(i, -5.6 * Math.cos(tilt) + Math.cos(ang) * (0.8 + a * 2.6), -2.2 + a * 1.2 * rnd(i + 1), Math.sin(ang) * (0.6 + a * 1.4)); }
      poeira.o.visible = u > 0.5 && u < 1.6; poeira.p.needsUpdate = true;
    }
    if (k === 3) {
      const SOLTA = 15.75, u = t - SOLTA;
      const cai = Math.min(1, Math.max(0, u / 0.55));
      const yc = 4 * (1 - cai * cai) + (cai >= 1 ? 0.15 * Math.exp(-(u - 0.55) * 6) * Math.abs(Math.sin((u - 0.55) * 14)) : 0);
      caixote.position.set(0, yc, 0);
      const frayed = t >= 14.0 && t < SOLTA;
      cordaV.g.visible = !frayed;
      if (t < SOLTA) { cordaV.g.rotation.z = 0; cordaV.pos(14.4, 14.4 - 6.2); }
      else { cordaV.g.rotation.z = 0.5 * Math.sin(u * 8) * Math.exp(-u * 1.4); cordaV.pos(14.4, 5.0); }
      // cabo esfiapado: alguns fios já arrebentaram no meio
      fiosC.forEach((f, i) => { f.g.visible = frayed; const q = i < 4; f.pos(14.4, q ? 3.9 : 8.2); f.g.rotation.z = q ? 0.05 + 0.1 * Math.sin(t * 5 + i) : 0; });
      fiosB.forEach((f, i) => { f.g.visible = frayed && i < 4; f.pos(10.2 - 0.2 * rnd(i), 3.9); f.g.rotation.z = 0.2 * Math.sin(t * 4 + i * 2); });
      for (let i = 0; i < poeira3.n; i++) { const a = Math.max(0, Math.min(1, (u - 0.5) / 1.0)); const ang = rnd(i) * 6.28; poeira3.p.setXYZ(i, Math.cos(ang) * (1.2 + a * 3), 0.2 + a * 1.4 * rnd(i + 1), Math.sin(ang) * (1.0 + a * 2)); }
      poeira3.o.visible = u > 0.5 && u < 2.0; poeira3.p.needsUpdate = true;
      const susto = t >= 13.0;
      medroso.aplicar({ t, emocao: "surpreso", bracoE: susto ? -2.2 : -0.3, bracoD: susto ? -2.0 : -0.3, abreE: 0.6, abreD: 0.6, boca: 0.7, olharX: 0.5, olharY: t > 15.4 ? 0.4 : 0.1 });
      medroso.raiz.position.x = -3.1 - (t >= 13.0 ? 0.5 * liso(t, 13.0, 13.8) : 0);
    }
  };
  return { raiz, atualizar };
};
