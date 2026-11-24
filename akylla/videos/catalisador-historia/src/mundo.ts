import * as THREE from "three";
import { criarCarro } from "../../../base/biblioteca/carro";
import { criarBoneco, criarMultidao, criarQuadro } from "../../../base/kit/boneco3d";
import { janela, liso } from "../../../base/mat";
import { aplicarVisual3d } from "../../../base/visual3d";
import { CENAS, L, cenaEm, fala } from "./tempo";

// Catalisador, formato "história com gente" (piloto de 24/11/2026). Cada cena é um grupo longe dos outros (x = 400·k);
// só a cena da vez fica visível. Tudo deriva de t.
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

// Peça do catalisador (por fora): corpo oval de aço com dois tubos
const pecaCatalisador = (escala = 1) => {
  const g = new THREE.Group();
  const aco = mat("#c3c8cf", { metalness: 0.85, roughness: 0.3 });
  const corpo = new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 0.7, 6, 20), aco); corpo.rotation.z = Math.PI / 2; corpo.scale.set(1, 1, 0.7); g.add(corpo);
  [-1, 1].forEach((s) => { const tb = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.5, 14), aco); tb.rotation.z = Math.PI / 2; tb.position.x = s * 0.75; g.add(tb); });
  const escudo = new THREE.Mesh(new THREE.CapsuleGeometry(0.335, 0.5, 4, 16), mat("#9aa2ad", { metalness: 0.7, roughness: 0.45 })); escudo.rotation.z = Math.PI / 2; escudo.scale.set(1, 1, 0.72); g.add(escudo);
  g.scale.setScalar(escala);
  return { g, aco };
};

export const construirMundo = () => {
  const raiz = new THREE.Group();
  const cenas: THREE.Group[] = CENAS.map((_, k) => { const g = new THREE.Group(); g.position.x = X(k); raiz.add(g); return g; });
  const hemi = new THREE.HemisphereLight("#dfe8ff", "#3a3040", 1.2);
  const sol = new THREE.DirectionalLight("#fff2dc", 2.4);
  sol.castShadow = true;
  raiz.add(hemi, sol, sol.target);
  const ponto = new THREE.PointLight("#ffb46a", 0, 30, 1.6);
  raiz.add(ponto);

  // ---------- 0 e 14: rua à noite, carro estacionado e o ladrão ----------
  const rua = (k: number) => {
    const g = cenas[k];
    caixa(g, mat("#2a2d35", { roughness: 0.9 }), 60, 0.2, 30, 0, -0.1, 0);
    caixa(g, mat("#4a4d55"), 60, 0.25, 3, 0, 0.12, -4.2); // calçada
    for (let i = 0; i < 6; i++) caixa(g, mat(["#2f3550", "#3b3048", "#283a45"][i % 3]), 7, 8 + rnd(i + k) * 6, 5, -18 + i * 7.2, 4, -9); // prédios
    const janelas = new THREE.MeshBasicMaterial({ color: "#ffd38a" });
    for (let i = 0; i < 40; i++) if (rnd(i * 3 + k) < 0.55) caixa(g, janelas, 0.8, 1, 0.1, -20 + (i % 10) * 4.4 + 0.8, 2.5 + Math.floor(i / 10) * 2.4, -6.45);
    const poste = new THREE.Group(); caixa(poste, mat("#20232a", { metalness: 0.5 }), 0.15, 5, 0.15, 0, 2.5, 0); caixa(poste, mat("#20232a"), 1.2, 0.12, 0.15, -0.5, 5, 0);
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 8), new THREE.MeshBasicMaterial({ color: "#ffe2a8" })); lamp.position.set(-1.0, 4.85, 0); poste.add(lamp);
    poste.position.set(-3.5, 0, -3.2); g.add(poste);
    const carro = criarCarro({ cor: "#c8202c" }); carro.g.scale.setScalar(0.16); carro.g.rotation.y = -Math.PI / 2; carro.g.position.set(0, 0, 0); g.add(carro.g);
    const ladrao = criarBoneco({ pele: "#c98a5e", roupa: "#26282e", roupa2: "#1a1b20", calca: "#1f2230", chapeu: "capuz", corChapeu: "#2d3038", escala: 0.95 });
    g.add(ladrao.raiz);
    const peca = pecaCatalisador(0.7); g.add(peca.g);
    const faisca = pontos(160, 0.18);
    g.add(faisca.o);
    return { g, carro, ladrao, peca, faisca };
  };
  const r0 = rua(0), r14 = rua(14);

  // ---------- 1, 2, 3: Los Angeles anos 50, fumaça marrom ----------
  const cidade = (k: number, gente: boolean) => {
    const g = cenas[k];
    caixa(g, mat("#6b6358", { roughness: 0.95 }), 120, 0.2, 80, 0, -0.1, 0);
    caixa(g, mat("#8a8174"), 120, 0.25, 4, 0, 0.12, -7);
    caixa(g, mat("#8a8174"), 120, 0.25, 4, 0, 0.12, 7);
    const cores = ["#b98e6b", "#a8806a", "#c9a27c", "#9a7a62", "#bfa588", "#d0b28c"];
    for (let i = 0; i < 26; i++) {
      if (i % 2) continue; // só a fileira do fundo: a da frente tapava a câmera
      const lado = -1, x = -55 + Math.floor(i / 2) * 9;
      const h = 6 + rnd(i * 5 + k) * 18;
      const p = caixa(g, mat(cores[i % cores.length], { roughness: 0.85 }), 7.5, h, 7, x, h / 2, lado * 13);
      p.castShadow = true;
      for (let j = 0; j < Math.floor(h / 3); j++) caixa(g, mat("#3b3a3f"), 6, 0.9, 0.1, x, 2 + j * 3, lado * 13 - lado * 3.55);
    }
    // carros antigos (arredondados, cores pastel)
    const antigos: THREE.Group[] = [];
    for (let i = 0; i < 6; i++) {
      const c = criarCarro({ cor: ["#7fb3a5", "#e0c27a", "#c46a5a", "#8aa0c8", "#efe6d2", "#5e7f5e"][i] });
      c.g.scale.setScalar(0.16); c.g.rotation.y = i % 2 ? Math.PI / 2 : -Math.PI / 2;
      c.g.position.set(-40 + i * 15, 0, i % 2 ? 3 : -3);
      g.add(c.g); antigos.push(c.g);
    }
    const fumaca = pontos(700, 2.6, false);
    for (let i = 0; i < fumaca.n; i++) { fumaca.p.setXYZ(i, -55 + rnd(i) * 110, 0.5 + rnd(i * 3) * 10, -12 + rnd(i * 7) * 24); const v = 0.45 + rnd(i * 9) * 0.2; fumaca.c.setXYZ(i, v * 0.85, v * 0.6, v * 0.35); }
    fumaca.m.opacity = 0.32;
    g.add(fumaca.o);
    const multi = gente ? criarMultidao(46, ["#6d7fa8", "#a8505a", "#7a8a4a", "#c9a46a", "#8a5a3a", "#5a6a8a", "#b88a5a"], ["#e8b89a", "#c98a5e", "#a86d48", "#f0c8a8"]) : null;
    if (multi) g.add(multi.raiz);
    return { g, antigos, fumaca, multi };
  };
  const c1 = cidade(1, false), c2 = cidade(2, true), c3 = cidade(3, false);
  const houdry = () => criarBoneco({ pele: "#f0c8a8", roupa: "#5a5f6b", roupa2: "#3d4049", calca: "#3d4049", sapato: "#2a201a", cabelo: "#d8d2c8", chapeu: "fedora", corChapeu: "#6b5a46", oculos: true, bigode: "#cfc7bb", gravata: "#8a2b2b" });
  const h1 = houdry(); c1.g.add(h1.raiz);
  const h3 = houdry(); c3.g.add(h3.raiz);
  // escapamento soltando fumaça (cena 3)
  const escape3 = pontos(260, 0.9, false); c3.g.add(escape3.o);
  const seta3 = new THREE.Group();
  const mSeta = new THREE.MeshBasicMaterial({ color: "#ff3b3b" });
  const haste = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 1.4, 12), mSeta); haste.position.y = 1.0; seta3.add(haste);
  const ponta = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.6, 16), mSeta); ponta.rotation.z = Math.PI; ponta.position.y = 0.1; seta3.add(ponta);
  c3.g.add(seta3);

  // ---------- 4: oficina do Houdry, a caixa e a lâmpada ----------
  const g4 = cenas[4];
  caixa(g4, mat("#6e5844", { roughness: 0.9 }), 40, 0.2, 40, 0, -0.1, 0);
  caixa(g4, mat("#a7b3a2"), 40, 14, 0.3, 0, 7, -5); // parede
  const bancada = caixa(g4, mat("#7a5232"), 5, 0.25, 2, 0, 1.6, 0); void bancada;
  [-2.2, 2.2].forEach((x) => caixa(g4, mat("#5a3c24"), 0.2, 1.6, 1.8, x, 0.8, 0));
  for (let i = 0; i < 5; i++) caixa(g4, mat(["#c9d0da", "#8a6a48", "#3d6ad9", "#b04848", "#e0c27a"][i]), 0.3 + rnd(i) * 0.3, 0.4 + rnd(i * 2) * 0.6, 0.3, -1.8 + i * 0.55, 1.95 + rnd(i * 2) * 0.3, -0.5);
  const quadroNegro = criarQuadro(5, 2.6, (g, W, H) => { g.fillStyle = "#26372d"; g.fillRect(0, 0, W, H); g.strokeStyle = "#e8efe8"; g.lineWidth = 6; g.font = `bold ${H * 0.16}px Arial`; g.fillStyle = "#e8efe8"; g.fillText("CO + O₂ → CO₂", W * 0.08, H * 0.35); g.fillText("H-C + O₂ → H₂O", W * 0.08, H * 0.62); g.fillText("NOx → N₂", W * 0.08, H * 0.88); });
  quadroNegro.raiz.position.set(0, 5, -4.8); g4.add(quadroNegro.raiz);
  const h4 = houdry(); h4.raiz.position.set(0.2, 0, 1.5); g4.add(h4.raiz);
  const caixa4 = pecaCatalisador(0.9); caixa4.g.position.set(0.2, 2.05, 0.2); g4.add(caixa4.g);
  const lampada = new THREE.Group();
  const bulbo = new THREE.Mesh(new THREE.SphereGeometry(0.35, 18, 14), new THREE.MeshBasicMaterial({ color: "#fff1a8" })); lampada.add(bulbo);
  const rosca = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.25, 12), mat("#9aa0a6", { metalness: 0.8 })); rosca.position.y = -0.38; lampada.add(rosca);
  g4.add(lampada);

  // ---------- 5: planta azul da patente ----------
  const g5 = cenas[5];
  caixa(g5, mat("#5a4632"), 30, 0.2, 30, 0, -0.1, 0);
  const planta = criarQuadro(6, 8, (g, W, H) => {
    g.fillStyle = "#1d4f9c"; g.fillRect(0, 0, W, H);
    g.strokeStyle = "rgba(255,255,255,.18)"; g.lineWidth = 2;
    for (let x = 0; x < W; x += W / 24) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
    for (let y = 0; y < H; y += W / 24) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
    g.strokeStyle = "#ffffff"; g.lineWidth = 7; g.fillStyle = "#ffffff";
    g.font = `bold ${W * 0.075}px Arial`; g.textAlign = "center";
    g.fillText("PATENTE Nº 2.742.437", W / 2, H * 0.1);
    g.font = `${W * 0.05}px Arial`; g.fillText("E. J. HOUDRY · 1956", W / 2, H * 0.155);
    g.beginPath(); g.ellipse(W / 2, H * 0.48, W * 0.33, H * 0.12, 0, 0, Math.PI * 2); g.stroke();
    g.strokeRect(W * 0.04, H * 0.455, W * 0.13, H * 0.05); g.strokeRect(W * 0.83, H * 0.455, W * 0.13, H * 0.05);
    for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(W * 0.24 + i * W * 0.065, H * 0.39); g.lineTo(W * 0.24 + i * W * 0.065, H * 0.57); g.stroke(); }
    g.font = `${W * 0.045}px Arial`; g.fillText("fumaça suja →", W * 0.27, H * 0.66); g.fillText("→ ar mais limpo", W * 0.73, H * 0.66);
    g.font = `bold ${W * 0.06}px Arial`; g.fillText("CONVERSOR CATALÍTICO", W / 2, H * 0.8);
  }, "#3a2a1a");
  planta.raiz.position.set(0, 4.5, 0); planta.raiz.rotation.x = -0.12; g5.add(planta.raiz);
  const carimbo = criarQuadro(2.6, 1.0, (g, W, H) => { g.clearRect(0, 0, W, H); g.fillStyle = "#e23a3a"; g.fillRect(0, 0, W, H); g.fillStyle = "#ffffff"; g.font = `bold ${H * 0.55}px Arial`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("APROVADA", W / 2, H / 2 + 2); }, "#a81e1e", 512);
  g5.add(carimbo.raiz);

  // ---------- 6: ninguém usou (Houdry triste, gente dando de ombros) ----------
  const g6 = cenas[6];
  caixa(g6, mat("#7a7064"), 40, 0.2, 40, 0, -0.1, 0);
  caixa(g6, mat("#b9a58a"), 40, 14, 0.3, 0, 7, -6);
  const h6 = houdry(); g6.add(h6.raiz);
  const outros6 = [0, 1, 2].map((i) => { const b = criarBoneco({ pele: ["#e8b89a", "#a86d48", "#c98a5e"][i], roupa: ["#7a8a4a", "#6d7fa8", "#b88a5a"][i], calca: "#3d4049", chapeu: i === 1 ? "fedora" : null, corChapeu: "#4a4038", cabelo: i !== 1 ? "#3a2a22" : undefined }); b.raiz.position.set(-3.6 + i * 3.6, 0, -2.5); g6.add(b.raiz); return b; });

  // ---------- 7: bomba de gasolina com chumbo envenenando a caixa ----------
  const g7 = cenas[7];
  caixa(g7, mat("#8a8174"), 40, 0.2, 40, 0, -0.1, 0);
  const bomba = new THREE.Group();
  caixa(bomba, mat("#d23a2a", { roughness: 0.4 }), 1.6, 3.6, 1.1, 0, 1.8, 0);
  caixa(bomba, mat("#f2efe6"), 1.3, 0.9, 0.05, 0, 2.6, 0.58);
  const globo = new THREE.Mesh(new THREE.SphereGeometry(0.6, 20, 14), new THREE.MeshStandardMaterial({ color: "#ffffff", emissive: "#ffe9a0", emissiveIntensity: 0.4 })); globo.position.y = 4.1; bomba.add(globo);
  const placa7 = criarQuadro(1.25, 0.62, (g, W, H) => { g.fillStyle = "#f2efe6"; g.fillRect(0, 0, W, H); g.fillStyle = "#1a1a1a"; g.font = `bold ${H * 0.42}px Arial`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("CHUMBO", W / 2, H * 0.52); }, "#d23a2a", 512);
  placa7.raiz.position.set(0, 2.6, 0.62); placa7.raiz.scale.setScalar(0.9); bomba.add(placa7.raiz);
  bomba.position.set(-1.3, 0, 0); g7.add(bomba);
  const caixa7 = pecaCatalisador(1.0); caixa7.g.position.set(1.3, 1.5, 0.6); g7.add(caixa7.g);
  const chumbo = pontos(300, 0.35, false); g7.add(chumbo.o);

  // ---------- 8: calendário passando (1956 → 1975) ----------
  const g8 = cenas[8];
  caixa(g8, mat("#d8cbb0"), 30, 14, 0.3, 0, 7, -2);
  caixa(g8, mat("#8a6a48"), 30, 0.2, 30, 0, -0.1, 0);
  const folhas = Array.from({ length: 4 }, (_, i) => {
    const q = criarQuadro(3.2, 3.6, () => {}, "#b8b0a0", 512);
    q.raiz.position.set(0, 6.0, -1.6 + i * 0.02); g8.add(q.raiz); return q;
  });
  const relogio = new THREE.Group();
  const face = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 0.15, 40), mat("#f7f3ea")); face.rotation.x = Math.PI / 2; relogio.add(face);
  const ponteiro = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.9, 0.05), mat("#1a1a1a")); ponteiro.position.z = 0.12; const pv = new THREE.Group(); pv.add(ponteiro); ponteiro.position.y = 0.4; relogio.add(pv);
  relogio.position.set(0, 9.3, -1.7); relogio.scale.setScalar(0.8); g8.add(relogio);

  // ---------- 9: carro no elevador, a câmera vai até o catalisador ----------
  const g9 = cenas[9];
  caixa(g9, mat("#3a3d44", { roughness: 0.85 }), 40, 0.2, 40, 0, -0.1, 0);
  caixa(g9, mat("#5e6a78"), 40, 14, 0.3, 0, 7, -7);
  const carro9 = criarCarro({ cor: "#2f5cff" }); carro9.g.scale.setScalar(0.16); carro9.g.rotation.y = -Math.PI / 2; carro9.g.position.set(0, 1.8, 0); g9.add(carro9.g);
  [-1.6, 1.6].forEach((z) => caixa(g9, mat("#e2b23a", { metalness: 0.4 }), 7, 0.25, 0.5, 0, 1.6, z));
  [-3.2, 3.2].forEach((x) => caixa(g9, mat("#e2b23a", { metalness: 0.4 }), 0.4, 3.2, 0.4, x, 1.6, -2.4));
  const peca9 = pecaCatalisador(0.65); peca9.g.position.set(0.6, 2.05, 0.2); g9.add(peca9.g);
  const brilho9 = new THREE.PointLight("#5ad1ff", 0, 6, 1.5); brilho9.position.set(0.6, 1.4, 0.8); g9.add(brilho9);

  // ---------- 10: por dentro: colmeia, metais, calor, gases ----------
  const g10 = cenas[10];
  const fundo10 = new THREE.Mesh(new THREE.SphereGeometry(60, 24, 16), new THREE.MeshBasicMaterial({ color: "#120e22", side: THREE.BackSide })); g10.add(fundo10);
  const corte = new THREE.Group(); g10.add(corte);
  const acoC = mat("#b8bec7", { metalness: 0.9, roughness: 0.28, side: THREE.DoubleSide });
  const casca = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.3, 7, 48, 1, true, 0, Math.PI), acoC); casca.rotation.z = Math.PI / 2; casca.rotation.y = 0; void casca; // a carcaça refletia o fundo e estourava em branco: fica só a colmeia
  // colmeia: blocos com canais (paredes finas) vistos em corte
  const mCer = new THREE.MeshStandardMaterial({ color: "#b8a27a", roughness: 0.9, emissive: new THREE.Color("#ff4a10"), emissiveIntensity: 0 });
  const NCAN = 9;
  for (let i = 0; i <= NCAN; i++) { const y = -1.9 + i * (3.8 / NCAN); caixa(corte, mCer, 5.6, 0.07, 1.9, 0, y, -0.95); }
  for (let i = 0; i < 4; i++) caixa(corte, mCer, 5.6, 3.8, 0.07, 0, 0, -1.9 + i * 0.475);
  // camadas de metal (3 cores) nas paredes
  const metais = ["#f1f4fb", "#aebdd8", "#ffb347"].map((cor) => {
    const m = new THREE.MeshStandardMaterial({ color: cor, metalness: 1, roughness: 0.2, emissive: new THREE.Color(cor), emissiveIntensity: 0, transparent: true, opacity: 0 });
    const im = new THREE.InstancedMesh(new THREE.SphereGeometry(0.05, 10, 8), m, 220);
    const d = new THREE.Object3D();
    for (let i = 0; i < 220; i++) { d.position.set(-2.7 + rnd(i * 3 + cor.length) * 5.4, -1.9 + Math.floor(rnd(i * 7 + cor.length * 2) * (NCAN + 1)) * (3.8 / NCAN) + 0.05, -0.05 - rnd(i * 11) * 1.7); d.scale.setScalar(0.6 + rnd(i) * 0.8); d.updateMatrix(); im.setMatrixAt(i, d.matrix); }
    corte.add(im);
    return m;
  });
  const gas = pontos(1400, 0.22);
  corte.add(gas.o);
  const calor = new THREE.PointLight("#ff6a20", 0, 14, 1.4); calor.position.set(0, 0, 1.5); corte.add(calor);

  // ---------- 11: metais x ouro (balança de barras) ----------
  const g11 = cenas[11];
  const fundo11 = new THREE.Mesh(new THREE.SphereGeometry(60, 24, 16), new THREE.MeshBasicMaterial({ color: "#1a1230", side: THREE.BackSide })); g11.add(fundo11);
  caixa(g11, mat("#2a1f45", { roughness: 0.4, metalness: 0.2 }), 30, 0.2, 30, 0, -0.1, 0);
  const graos = ["#f1f4fb", "#aebdd8", "#ffb347"].map((c, i) => { const m = new THREE.Mesh(new THREE.DodecahedronGeometry(0.28), mat(c, { metalness: 1, roughness: 0.2 })); m.position.set(-1.2 + i * 1.2, 0.45, 2.5); g11.add(m); return m; });
  const barraOuro = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.45, 0.6), mat("#f2c23a", { metalness: 1, roughness: 0.25 })); g11.add(barraOuro);
  const pilha = new THREE.InstancedMesh(new THREE.BoxGeometry(1.2, 0.45, 0.6), mat("#e8eef8", { metalness: 1, roughness: 0.18 }), 16); pilha.frustumCulled = false; g11.add(pilha);

  // ---------- 12: o ladrão correndo com a peça, etiquetas de preço ----------
  const g12 = cenas[12];
  caixa(g12, mat("#2a2d35"), 120, 0.2, 30, 0, -0.1, 0);
  for (let i = 0; i < 16; i++) caixa(g12, mat(["#2f3550", "#3b3048", "#283a45"][i % 3]), 7, 8 + rnd(i) * 7, 5, -56 + i * 7.2, 4, -9);
  const ladrao12 = criarBoneco({ pele: "#c98a5e", roupa: "#26282e", roupa2: "#1a1b20", calca: "#1f2230", chapeu: "capuz", corChapeu: "#2d3038", escala: 0.95 }); g12.add(ladrao12.raiz);
  const peca12 = pecaCatalisador(0.7); g12.add(peca12.g);
  const etiquetas = Array.from({ length: 10 }, (_, i) => { const q = criarQuadro(0.9, 0.45, (g, W, H) => { g.fillStyle = "#3fdc66"; g.fillRect(0, 0, W, H); g.fillStyle = "#0b2a12"; g.font = `bold ${H * 0.6}px Arial`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("$$$", W / 2, H / 2); }, "#2a9a4a", 256); g12.add(q.raiz); return q.raiz; });

  // ---------- 13: fábrica no Brasil, carro saindo com catalisador ----------
  const g13 = cenas[13];
  caixa(g13, mat("#8a8f96"), 60, 0.2, 40, 0, -0.1, 0);
  caixa(g13, mat("#d9dde2"), 30, 10, 12, 0, 5, -10);
  caixa(g13, mat("#2a2d35"), 6, 5, 0.3, 0, 2.5, -3.9); // porta
  const faixa13 = criarQuadro(10, 1.6, (g, W, H) => { g.fillStyle = "#1f9b4a"; g.fillRect(0, 0, W, H); g.fillStyle = "#ffd23f"; g.fillRect(0, H * 0.78, W, H * 0.22); g.fillStyle = "#ffffff"; g.font = `bold ${H * 0.5}px Arial`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("FÁBRICA · BRASIL", W / 2, H * 0.42); }, "#d9dde2", 1024);
  faixa13.raiz.position.set(0, 8, -3.8); g13.add(faixa13.raiz);
  const carro13 = criarCarro({ cor: "#ffd23f" }); carro13.g.scale.setScalar(0.16); g13.add(carro13.g);
  const brilho13 = new THREE.PointLight("#5ad1ff", 0, 6, 1.5); g13.add(brilho13);

  aplicarVisual3d(raiz, { alvo: [0, 1.5, 0], sol: [-12, 20, 14], area: 22 });

  // ================= animação =================
  const d = new THREE.Object3D();
  const cor = new THREE.Color();
  const atualizar = (t: number, cam: THREE.Camera) => {
    const k = cenaEm(t);
    cenas.forEach((g, i) => { g.visible = i === k; });
    const ox = X(k);
    sol.target.position.set(ox, 1, 0); sol.position.set(ox - 12, 20, 14);
    const noite = k === 0 || k === 14 || k === 12;
    const smog = k >= 1 && k <= 3;
    hemi.intensity = noite ? 0.45 : k === 10 || k === 11 ? 0.6 : 1.2;
    sol.intensity = noite ? 0.35 : smog ? 1.7 : k === 10 || k === 11 ? 1.2 : 2.4;
    sol.color.set(smog ? "#ffcf9a" : noite ? "#8aa6ff" : "#fff2dc");
    hemi.color.set(smog ? "#e8c9a0" : noite ? "#4a5a8a" : "#dfe8ff");
    ponto.intensity = noite ? 120 : 0; ponto.position.set(ox - 4.5, 4.8, -3.2);
    void cam;

    // ---- rua + ladrão (0 e 14 iguais) ----
    const ladraoNaRua = (r: typeof r0, t0: number) => {
      const u = t - t0;
      const desliza = liso(u, 1.05, 1.45), sai = liso(u, 2.9, 3.3);
      const corre = Math.max(0, u - 3.3);
      const x = -2.2 + desliza * 1.2 + sai * 1.6 + corre * 6;
      r.ladrao.raiz.position.set(x, desliza * (1 - sai) * 0.2, 2.3 - desliza * (1 - sai) * 0.9);
      r.ladrao.raiz.rotation.set(-desliza * (1 - sai) * 1.45, sai > 0.5 ? Math.PI / 2 : 0, 0);
      r.ladrao.aplicar({ t, andar: corre > 0 ? 1 : 0, fase: t * 14, bracoD: corre > 0 ? -1.1 : desliza > 0.5 && sai < 0.5 ? -2.6 + Math.sin(t * 30) * 0.25 : undefined, emocao: corre > 0 ? "surpreso" : "bravo" });
      // peça: presa embaixo do carro até sair
      const solta = liso(u, 2.6, 3.0);
      r.peca.g.position.set(sai > 0.3 ? x + 0.5 : 0.4, sai > 0.3 ? 1.4 : 0.32, sai > 0.3 ? 2.1 : 0);
      r.peca.g.rotation.z = solta * 0.4;
      // faíscas da serra
      const serra = janela(u, 1.45, 1.6, 2.7, 2.9);
      for (let i = 0; i < r.faisca.n; i++) {
        const f = ((t * 2.8 + rnd(i)) % 1);
        const a = rnd(i * 3) * Math.PI - Math.PI / 2;
        r.faisca.p.setXYZ(i, serra > 0.05 ? -0.4 + Math.cos(a) * f * 1.8 : 0, serra > 0.05 ? 0.3 + Math.abs(Math.sin(a)) * f * 0.9 - f * f * 0.6 : -50, 1.45 + Math.abs(Math.sin(a)) * f * 1.6);
        r.faisca.c.setXYZ(i, 1, 0.75 - f * 0.4, 0.3 - f * 0.25);
      }
      r.faisca.p.needsUpdate = r.faisca.c.needsUpdate = true;
      r.carro.rodas.forEach(() => 0);
    };
    if (k === 0) ladraoNaRua(r0, 0);
    if (k === 14) ladraoNaRua(r14, CENAS[14]);

    // ---- cidade ----
    const cidadeAnima = (c: typeof c1) => {
      c.antigos.forEach((g, i) => { const dir = i % 2 ? 1 : -1; g.position.x = ((((-40 + i * 15 + dir * t * 4) + 60) % 120) + 120) % 120 - 60; });
      for (let i = 0; i < c.fumaca.n; i++) { const x = (((-55 + rnd(i) * 110 + t * 1.2) + 55) % 110 + 110) % 110 - 55; c.fumaca.p.setX(i, x); }
      c.fumaca.p.needsUpdate = true;
    };
    if (k === 1) {
      cidadeAnima(c1);
      h1.raiz.position.set(-3 + (t - CENAS[1]) * 0.9, 0.25, 7.2); h1.raiz.rotation.y = Math.PI / 2 - 0.5;
      h1.aplicar({ t, andar: 1, fase: t * 7, emocao: "pensando", olharX: Math.sin(t) * 0.4, boca: 0 });
    }
    if (k === 2 && c2.multi) {
      cidadeAnima(c2);
      c2.multi.atualizar((i) => {
        const x = -14 + (i % 12) * 2.5 + rnd(i) * 0.8, z = -4 + Math.floor(i / 12) * 2.2 + rnd(i * 3);
        const tos = t > L(2) + 1.8 && (Math.sin(t * 6 + i) > -0.2) ? 1 : 0;
        return [x, z, (rnd(i * 5) - 0.5) * 0.8, Math.abs(Math.sin(t * 8 + i)) * 0.08 * tos, tos];
      });
    }
    if (k === 3) {
      cidadeAnima(c3);
      c3.antigos[2].position.set(2.5, 0, 0); c3.antigos[2].rotation.y = -Math.PI / 2;
      const aponta = liso(t, L(3) + 1.8, L(3) + 2.4);
      h3.raiz.position.set(-1.5, 0, 2.4); h3.raiz.rotation.y = 0.9;
      h3.aplicar({ t, bracoD: -2.4 * aponta, abreD: 0.2, emocao: aponta > 0.5 ? "bravo" : "neutro", olharX: 0.3, boca: fala(t) });
      // fumaça do escapamento (traseira do carro em x = 2.5 - 3.2)
      for (let i = 0; i < escape3.n; i++) { const f = ((t * 0.5 + rnd(i)) % 1); escape3.p.setXYZ(i, -1.0 + 2.5 - f * 3 + Math.sin(i + t) * 0.3 * f, 0.4 + f * 2.2, 0.6 + (rnd(i * 5) - 0.5) * f * 2); const v = 0.25 + f * 0.25; escape3.c.setXYZ(i, v, v * 0.85, v * 0.7); }
      escape3.p.needsUpdate = escape3.c.needsUpdate = true;
      escape3.m.opacity = 0.75; escape3.m.blending = THREE.NormalBlending;
      seta3.visible = aponta > 0.3; seta3.position.set(-0.5, 1.4 + Math.abs(Math.sin(t * 5)) * 0.3, 0.4); seta3.scale.setScalar(aponta);
    }
    if (k === 4) {
      const ideia = liso(t, L(4) + 1.2, L(4) + 1.6);
      h4.aplicar({ t, bracoE: -1.2, bracoD: -1.2, abreE: 0.35, abreD: 0.35, emocao: ideia > 0.5 ? "surpreso" : "pensando", olharY: -0.4 + ideia * 0.6, boca: fala(t) * 0.5 });
      lampada.visible = ideia > 0.05; lampada.position.set(0.2, 5.2 + Math.sin(t * 4) * 0.08, 1.5); lampada.scale.setScalar(ideia * (1 + 0.08 * Math.sin(t * 9)));
      (caixa4.aco as THREE.MeshStandardMaterial).emissive.set("#3b6bff"); (caixa4.aco as THREE.MeshStandardMaterial).emissiveIntensity = 0.5 * ideia;
      caixa4.g.rotation.y = t * 0.6;
    }
    if (k === 5) {
      const u = t - CENAS[5];
      planta.raiz.rotation.z = (1 - liso(u, 0, 0.6)) * 0.4;
      const ca = liso(u, 2.3, 2.6);
      carimbo.raiz.visible = ca > 0.01;
      carimbo.raiz.position.set(1.0, 2.0, 0.3 + (1 - ca) * 3); carimbo.raiz.rotation.z = -0.25; carimbo.raiz.scale.setScalar(1 + (1 - ca) * 1.5);
    }
    if (k === 6) {
      h6.raiz.position.set(0, 0, 1); h6.aplicar({ t, emocao: "triste", olharY: -0.5, bracoE: 0.1, bracoD: 0.1, boca: 0 });
      outros6.forEach((b, i) => { const s = Math.abs(Math.sin(t * 2 + i)); b.aplicar({ t, abreE: 0.9 + s * 0.4, abreD: 0.9 + s * 0.4, bracoE: -0.6, bracoD: -0.6, emocao: "pensando", olharX: (i - 1) * 0.3 }); });
    }
    if (k === 7) {
      const u = t - CENAS[7];
      const env = liso(u, 1.6, 4.0);
      (caixa7.aco as THREE.MeshStandardMaterial).color.set("#c3c8cf").lerp(cor.set("#3a3a3a"), env);
      (caixa7.aco as THREE.MeshStandardMaterial).metalness = 0.85 - env * 0.6;
      for (let i = 0; i < chumbo.n; i++) { const f = ((t * 0.6 + rnd(i)) % 1); const a = rnd(i * 3) * 6.28; chumbo.p.setXYZ(i, -0.6 + f * 1.9, 2.6 - f * 1.1 + Math.sin(a + t * 3) * 0.2, 0.6 + Math.cos(a) * 0.25); chumbo.c.setXYZ(i, 0.35, 0.35, 0.38); }
      chumbo.p.needsUpdate = chumbo.c.needsUpdate = true;
      globo.rotation.y = t;
    }
    if (k === 8) {
      const u = t - CENAS[8], dur = CENAS[9] - CENAS[8];
      const ano = Math.min(1975, Math.round(1956 + 19 * liso(u, 0.3, dur - 0.6)));
      folhas.forEach((f, i) => {
        const c = f.canvas, g = c.getContext("2d")!;
        if (i === 0) { g.fillStyle = "#fbf7ee"; g.fillRect(0, 0, c.width, c.height); g.fillStyle = "#d23a2a"; g.fillRect(0, 0, c.width, c.height * 0.22); g.fillStyle = "#ffffff"; g.font = `bold ${c.height * 0.13}px Arial`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("ANO", c.width / 2, c.height * 0.11); g.fillStyle = "#1a1a1a"; g.font = `bold ${c.height * 0.36}px Arial`; g.fillText(String(ano), c.width / 2, c.height * 0.6); f.tex.needsUpdate = true; }
        f.raiz.visible = i === 0;
      });
      pv.rotation.z = -t * 9;
    }
    if (k === 9) {
      const u = t - CENAS[9];
      brilho9.intensity = 40 * liso(u, 0.8, 1.6) * (0.8 + 0.2 * Math.sin(t * 8));
      (peca9.aco as THREE.MeshStandardMaterial).emissive.set("#3b8bff"); (peca9.aco as THREE.MeshStandardMaterial).emissiveIntensity = 0.6 * liso(u, 0.8, 1.6);
    }
    if (k === 10) {
      const u = t;
      const metaisOn = [L(11) + 1.2, L(11) + 1.8, L(11) + 2.6];
      metais.forEach((m, i) => { const s = liso(u, metaisOn[i], metaisOn[i] + 0.4); m.opacity = s; m.emissiveIntensity = 0.6 * s * (1 + Math.max(0, 1 - (u - metaisOn[i]) * 2)); });
      const quente = liso(u, L(12) + 0.6, L(12) + 2.0);
      mCer.emissiveIntensity = 0.35 * quente; calor.intensity = 60 * quente;
      const limpa = liso(u, L(13) + 0.3, L(13) + 5.5);
      for (let i = 0; i < gas.n; i++) {
        const f = ((u * 0.22 + rnd(i)) % 1);
        const canal = Math.floor(rnd(i * 3) * NCAN), y = -1.9 + canal * (3.8 / NCAN) + 0.21, z = -0.2 - rnd(i * 5) * 1.5;
        gas.p.setXYZ(i, -3.4 + f * 6.8, y + Math.sin(f * 20 + i) * 0.04, z);
        const tipo = i % 3;
        const sujo = [[1.0, 0.35, 0.1], [0.9, 0.8, 0.15], [0.85, 0.25, 0.55]][tipo], limpo = [[0.75, 0.82, 0.95], [0.3, 0.75, 1.0], [0.3, 0.5, 1.0]][tipo];
        const m = Math.max(0, Math.min(1, (f - 0.35) * 3)) * limpa;
        gas.c.setXYZ(i, sujo[0] + (limpo[0] - sujo[0]) * m, sujo[1] + (limpo[1] - sujo[1]) * m, sujo[2] + (limpo[2] - sujo[2]) * m);
      }
      gas.p.needsUpdate = gas.c.needsUpdate = true;
    }
    if (k === 11) {
      const u = t - CENAS[11];
      graos.forEach((g, i) => { g.rotation.set(t * 0.8 + i, t * 1.1, 0); g.visible = t < L(15) + 0.4; g.scale.setScalar(1 + 0.15 * Math.sin(t * 4 + i)); });
      const barras = liso(t, L(15) + 0.4, L(15) + 0.9);
      barraOuro.visible = barras > 0.01; barraOuro.position.set(-1.6, 0.23, 0); barraOuro.scale.setScalar(Math.max(0.01, barras));
      const n = Math.round(16 * liso(t, L(15) + 1.0, L(15) + 3.6));
      for (let i = 0; i < 16; i++) { d.position.set(1.6, 0.23 + i * 0.46, 0); d.rotation.set(0, (rnd(i) - 0.5) * 0.15, 0); d.scale.setScalar(i < n ? 1 : 0); d.updateMatrix(); pilha.setMatrixAt(i, d.matrix); }
      pilha.instanceMatrix.needsUpdate = true;
      void u;
    }
    if (k === 12) {
      const u = t - CENAS[12];
      const x = -10 + u * 7;
      ladrao12.raiz.position.set(x, 0, 1); ladrao12.raiz.rotation.y = Math.PI / 2;
      ladrao12.aplicar({ t, andar: 1, fase: t * 14, bracoD: -1.3, bracoE: -1.3, emocao: "feliz" });
      peca12.g.position.set(x + 0.5, 1.3, 1.5);
      etiquetas.forEach((e, i) => { const f = ((u * 0.7 + i / 10) % 1); e.position.set(x - 0.5 - f * 4 + Math.sin(i) * 0.4, 1.6 + f * 2.5, 1 + Math.cos(i * 2) * 0.8); e.rotation.set(0, 0, Math.sin(t * 3 + i) * 0.5); e.scale.setScalar(1 - f * 0.5); });
    }
    if (k === 13) {
      const u = t - CENAS[13];
      const sai = liso(u, 0.2, 3.2);
      carro13.g.position.set(0, 0, -4 + sai * 9); carro13.g.rotation.y = Math.PI;
      carro13.rodas.forEach((r) => { r.gira.rotation.x = u * 6; });
      brilho13.intensity = 30 * liso(u, 2.4, 3.0); brilho13.position.set(0.3, 0.3, -4 + sai * 9);
    }
  };
  return { raiz, atualizar };
};
