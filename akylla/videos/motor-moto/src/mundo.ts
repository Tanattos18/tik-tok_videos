import * as THREE from "three";
import { criarBoneco, criarMultidao, criarQuadro } from "../../../base/kit/boneco3d";
import { janela, liso } from "../../../base/mat";
import { aplicarVisual3d } from "../../../base/visual3d";
import { CENAS, cenaEm, fala } from "./tempo";

// Motor de moto, formato "história com gente" (24/11/2026). Cada cena é um grupo longe dos outros (x = 400·k); só a da vez
// aparece. Tudo deriva de t. Moto, motor, embreagem, câmbio e corrente são desenhados aqui (nada de terceiros).
export const X = (k: number) => k * 400;
const mat = (cor: string, o: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color: cor, roughness: 0.55, ...o });
const aco = () => mat("#c3c8cf", { metalness: 0.85, roughness: 0.3 });
const caixa = (pai: THREE.Object3D, m: THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number) => {
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); pai.add(b); return b;
};
const cil = (pai: THREE.Object3D, m: THREE.Material, r: number, h: number, x: number, y: number, z: number, eixo: "x" | "y" | "z" = "y", seg = 28) => {
  const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg), m); c.position.set(x, y, z);
  if (eixo === "z") c.rotation.x = Math.PI / 2; if (eixo === "x") c.rotation.z = Math.PI / 2;
  pai.add(c); return c;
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
const seg = (t: number, ks: [number, number][]) => { // interpolação linear por pontos [tempo, valor]
  if (t <= ks[0][0]) return ks[0][1];
  for (let i = 1; i < ks.length; i++) if (t <= ks[i][0]) return ks[i - 1][1] + ((ks[i][1] - ks[i - 1][1]) * (t - ks[i - 1][0])) / (ks[i][0] - ks[i - 1][0]);
  return ks[ks.length - 1][1];
};

// Engrenagem com dentes (eixo z)
const engrenagem = (r: number, esp: number, dentes: number, cor: string) => {
  const g = new THREE.Group();
  const m = mat(cor, { metalness: 0.7, roughness: 0.35 });
  cil(g, m, r, esp, 0, 0, 0, "z", 36);
  for (let i = 0; i < dentes; i++) {
    const a = (i / dentes) * Math.PI * 2;
    const d = caixa(g, m, 0.14, 0.16, esp, Math.cos(a) * (r + 0.05), Math.sin(a) * (r + 0.05), 0); d.rotation.z = a;
  }
  cil(g, mat("#2a2f38", { metalness: 0.6 }), r * 0.35, esp + 0.04, 0, 0, 0, "z", 16);
  return g;
};

// Moto (frente para +x). Estilo "Cub": quadro baixo aberto, escudo nas pernas, banco, motor sob o piso.
const criarMoto = (corCorpo: string, velha = false) => {
  const g = new THREE.Group();
  const corpo = mat(corCorpo, { roughness: 0.35, metalness: 0.15 });
  const preto = mat("#16181d", { roughness: 0.7 });
  const roda = (x: number) => {
    const w = new THREE.Group(); w.position.set(x, 0.55, 0);
    const pneu = new THREE.Mesh(new THREE.TorusGeometry(0.43, 0.13, 12, 28), preto); w.add(pneu);
    cil(w, aco(), 0.3, 0.1, 0, 0, 0, "z", 20);
    for (let i = 0; i < 6; i++) { const r = caixa(w, aco(), 0.04, 0.58, 0.03, 0, 0, 0); r.rotation.z = (i / 6) * Math.PI; }
    g.add(w); return w;
  };
  const rodaT = roda(-1.3), rodaF = roda(1.3);
  caixa(g, corpo, 1.15, 0.12, 0.62, -0.05, 0.62, 0); // piso baixo
  const escudo = caixa(g, corpo, 0.14, 1.25, 0.7, 0.85, 1.0, 0); escudo.rotation.z = -0.22;
  caixa(g, corpo, 0.9, 0.34, 0.5, -1.0, 0.95, 0); // carenagem traseira
  caixa(g, mat("#2b2320"), 1.2, 0.2, 0.46, -0.85, 1.22, 0); // banco
  const guid = new THREE.Group(); guid.position.set(0.98, 1.72, 0); g.add(guid);
  caixa(guid, preto, 0.1, 0.1, 1.0, 0, 0, 0);
  const manopla = [-0.5, 0.5].map((z) => cil(guid, mat("#101114"), 0.07, 0.22, 0, 0, z, "z", 10));
  const alavanca = caixa(guid, velha ? mat("#ff2a2a", { emissive: "#661010" }) : preto, 0.32, 0.05, 0.05, -0.15, -0.02, -0.5); // embreagem
  const farol = new THREE.Mesh(new THREE.SphereGeometry(0.17, 14, 10), new THREE.MeshBasicMaterial({ color: "#fff2c0" })); farol.position.set(1.15, 1.6, 0); g.add(farol);
  caixa(g, mat("#e8e8e8", { metalness: 0.8 }), 0.12, 0.7, 0.1, 1.28, 0.62, 0.3).rotation.z = 0.15; // garfo
  caixa(g, mat("#e8e8e8", { metalness: 0.8 }), 0.12, 0.7, 0.1, 1.28, 0.62, -0.3).rotation.z = 0.15;
  caixa(g, corpo, 0.9, 0.05, 0.5, 1.28, 0.95, 0); // paralama
  const motor = caixa(g, mat("#7b8088", { metalness: 0.7, roughness: 0.4 }), 0.62, 0.5, 0.4, -0.05, 0.4, 0);
  caixa(g, mat("#5a5f68", { metalness: 0.7 }), 0.1, 0.4, 0.3, -0.05, 0.85, 0).rotation.z = -0.3; // cilindro
  caixa(g, aco(), 0.9, 0.08, 0.1, -0.85, 0.52, 0.3); // protetor da corrente
  caixa(g, aco(), 0.75, 0.1, 0.14, -1.35, 0.5, 0.27); // escapamento
  return { g, rodaT, rodaF, alavanca, motor, guid, manopla };
};

// Bandeja de macarrão
const criarBandeja = () => {
  const g = new THREE.Group();
  cil(g, mat("#8a5a2b"), 0.55, 0.06, 0, 0, 0, "y", 24);
  const tigelas: THREE.Group[] = [];
  [[-0.25, 0], [0.25, 0], [0, 0.3]].forEach(([x, z], i) => {
    const t = new THREE.Group(); t.position.set(x, 0.17, z);
    cil(t, mat(i % 2 ? "#e8e1d0" : "#c8433a"), 0.2, 0.26, 0, 0, 0, "y", 18);
    cil(t, mat("#f2d98a", { roughness: 0.8 }), 0.17, 0.05, 0, 0.14, 0, "y", 18);
    g.add(t); tigelas.push(t);
  });
  return { g, tigelas };
};

// Motor de 4 tempos (cilindro na vertical, virabrequim no eixo z). theta = ângulo do virabrequim (720° = 1 ciclo).
const criarMotor = () => {
  const g = new THREE.Group();
  const R = 0.4, B = 1.25; // raio da manivela, comprimento da biela
  const carcaca = mat("#8d949e", { metalness: 0.75, roughness: 0.35 });
  const vidro = new THREE.MeshStandardMaterial({ color: "#9fd6ff", transparent: true, opacity: 0.16, roughness: 0.1, depthWrite: false });
  const camisa = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.52, 1.9, 32, 1, true), vidro); camisa.position.y = 1.55; g.add(camisa);
  cil(g, carcaca, 0.58, 0.18, 0, 2.58, 0, "y", 32); // cabeçote
  cil(g, mat("#ffffff", { metalness: 0.5 }), 0.07, 0.35, 0, 2.85, 0, "y", 10); // vela
  const cartER = caixa(g, mat("#6b717a", { metalness: 0.6 }), 1.8, 0.12, 0.2, 0, -0.78, -0.45); // fundo do cárter (só apoio)
  void cartER;
  const gas = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 1, 28), new THREE.MeshBasicMaterial({ color: "#7fd0ff", transparent: true, opacity: 0.5, depthWrite: false })); g.add(gas);
  const pistao = new THREE.Group(); g.add(pistao);
  cil(pistao, aco(), 0.5, 0.34, 0, 0, 0, "y", 32);
  [0.1, 0.0, -0.1].forEach((y) => cil(pistao, mat("#2a2d33"), 0.51, 0.02, 0, y + 0.02, 0, "y", 32));
  const pino = cil(pistao, mat("#d9a441", { metalness: 0.8 }), 0.07, 0.7, 0, -0.1, 0, "z", 12); void pino;
  const manivela = new THREE.Group(); g.add(manivela);
  cil(manivela, mat("#c0392b", { metalness: 0.5, roughness: 0.4 }), 0.78, 0.22, 0, 0, 0, "z", 40); // volante
  const pesoC = caixa(manivela, mat("#2b2f38", { metalness: 0.7 }), 0.5, 0.4, 0.24, 0, -0.42, 0); void pesoC;
  cil(manivela, aco(), 0.1, 0.5, 0, R, 0, "z", 14); // pino da manivela
  const marca = cil(manivela, mat("#ffe14a", { emissive: "#aa8800" }), 0.09, 0.26, 0, 0.62, 0.0, "z", 12);
  void marca;
  cil(g, aco(), 0.12, 0.7, 0, 0, 0, "z", 14); // eixo
  const biela = caixa(g, mat("#d2d6dc", { metalness: 0.8, roughness: 0.3 }), 0.16, B, 0.16, 0, 0.6, 0.18);
  const vIn = cil(g, mat("#3fa0ff", { metalness: 0.5 }), 0.17, 0.05, -0.22, 2.46, 0, "y", 16);
  const vEx = cil(g, mat("#ff7a3a", { metalness: 0.5 }), 0.17, 0.05, 0.22, 2.46, 0, "y", 16);
  const chama = new THREE.Mesh(new THREE.SphereGeometry(0.5, 20, 14), new THREE.MeshBasicMaterial({ color: "#ffb347", transparent: true, opacity: 0.9, depthWrite: false })); g.add(chama);
  const luz = new THREE.PointLight("#ff9a3c", 0, 9, 1.5); luz.position.y = 2.2; g.add(luz);
  const atualizar = (theta: number) => {
    const fase = ((theta % (4 * Math.PI)) + 4 * Math.PI) % (4 * Math.PI);
    const pin = Math.sqrt(B * B - R * R * Math.sin(theta) ** 2) + R * Math.cos(theta);
    pistao.position.y = pin + 0.1;
    manivela.rotation.z = -theta;
    const px = R * Math.sin(theta), py = R * Math.cos(theta);
    biela.position.set(px / 2, (py + pin) / 2, 0.18);
    biela.rotation.z = Math.atan2(px, pin - py);
    const topo = pin + 0.27, cab = 2.49;
    gas.scale.y = Math.max(0.05, cab - topo); gas.position.y = topo + gas.scale.y / 2;
    const cor = fase < Math.PI ? "#7fd0ff" : fase < 2 * Math.PI ? "#ffd27a" : fase < 3 * Math.PI ? "#ff7a2a" : "#9a9aa2";
    (gas.material as THREE.MeshBasicMaterial).color.set(cor);
    vIn.position.y = 2.46 - (fase < Math.PI ? 0.14 : 0); vEx.position.y = 2.46 - (fase >= 3 * Math.PI ? 0.14 : 0);
    const fogo = fase >= 2 * Math.PI && fase < 2.7 * Math.PI ? 1 - (fase - 2 * Math.PI) / (0.7 * Math.PI) : 0;
    chama.visible = fogo > 0.02; chama.scale.set(1, Math.max(0.1, gas.scale.y), 1); chama.position.y = gas.position.y; (chama.material as THREE.MeshBasicMaterial).opacity = 0.35 + 0.6 * fogo;
    luz.intensity = fogo * 60;
  };
  atualizar(0);
  return { g, atualizar };
};

export const construirMundo = () => {
  const raiz = new THREE.Group();
  const cenas: THREE.Group[] = CENAS.map((_, k) => { const g = new THREE.Group(); g.position.x = X(k); raiz.add(g); return g; });
  const hemi = new THREE.HemisphereLight("#dfe8ff", "#3a3040", 1.2);
  const sol = new THREE.DirectionalLight("#fff2dc", 2.4);
  sol.castShadow = true;
  raiz.add(hemi, sol, sol.target);
  const bonecoLook = { entregador: { pele: "#e8b890", roupa: "#f4f4f0", roupa2: "#f4f4f0", calca: "#2a3a5a", chapeu: "bone" as const, corChapeu: "#f4f4f0", escala: 0.95 },
    fuji: { pele: "#e8b890", roupa: "#3a3f55", calca: "#2b2e3a", cabelo: "#15151a", oculos: true, gravata: "#c0392b", escala: 1 },
    honda: { pele: "#e8b890", roupa: "#f2f0e8", roupa2: "#f2f0e8", calca: "#f2f0e8", cabelo: "#15151a", oculos: true, chapeu: "bone" as const, corChapeu: "#f2f0e8", escala: 1 } };

  // ---------- chão e fundo de cidade japonesa (cenas 0, 1, 3, 12, 15, 16) ----------
  const cidade = (k: number, cor = "#7d8794") => {
    const g = cenas[k];
    caixa(g, mat(cor, { roughness: 0.95 }), 120, 0.2, 60, 0, -0.1, 0);
    caixa(g, mat("#b9b2a6"), 120, 0.25, 3, 0, 0.12, -6);
    const cores = ["#c9604a", "#d9b46a", "#7fa0b8", "#a98a6a", "#e0d2b4", "#8aa874"];
    for (let i = 0; i < 12; i++) {
      const h = 5 + rnd(i * 3 + k) * 9, x = -32 + i * 6;
      caixa(g, mat(cores[(i + k) % cores.length], { roughness: 0.85 }), 5.2, h, 4.5, x, h / 2, -11);
      for (let j = 0; j < Math.floor(h / 2.4); j++) caixa(g, new THREE.MeshBasicMaterial({ color: rnd(i * 7 + j + k) > 0.4 ? "#ffe9a8" : "#5c6a7c" }), 3.6, 0.9, 0.1, x, 1.6 + j * 2.4, -8.72);
      if (i % 3 === 0) { const lan = new THREE.Mesh(new THREE.SphereGeometry(0.35, 12, 10), new THREE.MeshBasicMaterial({ color: "#ff3b2e" })); lan.position.set(x + 1.6, 3.2, -8.4); g.add(lan); }
    }
    return g;
  };

  // ---------- 0 (rua, entregador a pé), 1 (na moto velha), 16 (na Super Cub) ----------
  const entregadorNaRua = (k: number, tipo: "pe" | "velha" | "cub") => {
    const g = cidade(k);
    const moto = criarMoto(tipo === "cub" ? "#e23a2e" : "#3a5a8a", tipo !== "cub");
    g.add(moto.g);
    const b = criarBoneco(bonecoLook.entregador); moto.g.add(b.raiz);
    const bandeja = criarBandeja(); g.add(bandeja.g);
    return { g, moto, b, bandeja, tipo };
  };
  const r0 = entregadorNaRua(0, "pe"), r1 = entregadorNaRua(1, "velha"), r16 = entregadorNaRua(16, "cub");
  const animaEntregador = (r: ReturnType<typeof entregadorNaRua>, t: number, t0: number) => {
    const u = t - t0;
    const { moto, b, bandeja } = r;
    if (r.tipo === "pe") {
      // anda ao lado da moto parada, bandeja numa mão e a outra segurando o guidão
      moto.g.position.set(1.4, 0, -1.2); moto.g.rotation.y = 0;
      b.raiz.parent!.remove(b.raiz); r.g.add(b.raiz);
      const x = -1.4 + Math.min(u, 4) * 0.9;
      b.raiz.position.set(x, 0, 1.0); b.raiz.rotation.y = Math.PI / 2;
      b.aplicar({ t, andar: u < 4 ? 1 : 0, fase: u * 7, bracoD: -1.5, bracoE: -0.9, abreE: 0.2, emocao: "pensando", boca: fala(t) });
      bandeja.g.position.set(x + 0.15, 2.0 + Math.sin(u * 7) * 0.03, 1.55); bandeja.g.rotation.z = Math.sin(u * 7) * 0.05;
    } else {
      const v = r.tipo === "velha" ? 5.5 : 3.0;
      const x = r.tipo === "velha" ? -12 + u * v : -5 + u * v;
      moto.g.position.set(x, 0, 0.0); moto.rodaT.rotation.z = -u * v / 0.55; moto.rodaF.rotation.z = -u * v / 0.55;
      moto.g.rotation.x = Math.sin(u * 9) * (r.tipo === "velha" ? 0.04 : 0.01);
      b.raiz.position.set(-0.75, 0.62, 0); b.raiz.rotation.y = Math.PI / 2; b.raiz.scale.setScalar(0.8);
      const acena = r.tipo === "cub" ? Math.sin(u * 9) * 0.35 : 0;
      b.aplicar({ t, andar: 0, bracoD: -1.5, bracoE: r.tipo === "cub" ? -2.6 + acena : -1.3, abreE: r.tipo === "cub" ? 0.5 : 0.1, emocao: r.tipo === "cub" ? "feliz" : "surpreso", boca: fala(t) });
      bandeja.g.position.set(x - 0.35, 2.15, 0.5); bandeja.g.rotation.z = Math.sin(u * 9) * (r.tipo === "velha" ? 0.1 : 0.02);
    }
  };

  // ---------- 2: Fujisawa na loja, lousa com a ideia ----------
  const c2 = (() => {
    const g = cenas[2];
    caixa(g, mat("#cdb592", { roughness: 0.9 }), 40, 0.2, 30, 0, -0.1, 0);
    caixa(g, mat("#ddd0b4"), 40, 12, 0.3, 0, 6, -5);
    const lousa = criarQuadro(6.4, 3.6, (c, W, H) => {
      c.fillStyle = "#1e3a2e"; c.fillRect(0, 0, W, H);
      c.strokeStyle = "#f2f2e8"; c.lineWidth = 9; c.lineCap = "round";
      c.beginPath(); c.arc(W * 0.2, H * 0.72, 70, 0, 7); c.arc(W * 0.46, H * 0.72, 70, 0, 7); c.stroke();
      c.beginPath(); c.moveTo(W * 0.2, H * 0.72); c.lineTo(W * 0.33, H * 0.5); c.lineTo(W * 0.46, H * 0.72); c.moveTo(W * 0.3, H * 0.5); c.lineTo(W * 0.28, H * 0.4); c.lineTo(W * 0.38, H * 0.38); c.stroke();
      c.fillStyle = "#ffe14a"; c.font = "bold 130px sans-serif"; c.fillText("1 MÃO", W * 0.58, H * 0.38);
      c.fillStyle = "#f2f2e8"; c.fillText("🍜", W * 0.7, H * 0.78);
    }, "#6b4a2b");
    lousa.raiz.position.set(0, 3.2, -4.6); g.add(lousa.raiz);
    const f = criarBoneco(bonecoLook.fuji); f.raiz.position.set(-1.8, 0, 0); f.raiz.rotation.y = 0.5; g.add(f.raiz);
    const h = criarBoneco(bonecoLook.honda); h.raiz.position.set(1.8, 0, 0); h.raiz.rotation.y = -0.5; g.add(h.raiz);
    return { f, h };
  })();

  // ---------- 3: alavanca da embreagem (moto velha, bandeja tomba) ----------
  const c3 = (() => {
    const g = cidade(3);
    const moto = criarMoto("#3a5a8a", true); moto.g.rotation.y = 0.5; g.add(moto.g);
    const b = criarBoneco(bonecoLook.entregador); b.raiz.position.set(-0.75, 0.62, 0); b.raiz.rotation.y = Math.PI / 2; b.raiz.scale.setScalar(0.8); moto.g.add(b.raiz);
    const bandeja = criarBandeja(); g.add(bandeja.g);
    const seta = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.5, 12), new THREE.MeshBasicMaterial({ color: "#ff3b3b" })); g.add(seta);
    return { moto, b, bandeja, seta };
  })();

  // ---------- 4: Honda e a planta do motor novo ----------
  const c4 = (() => {
    const g = cenas[4];
    caixa(g, mat("#8f8a80", { roughness: 0.95 }), 40, 0.2, 30, 0, -0.1, 0);
    caixa(g, mat("#6d7787"), 40, 12, 0.3, 0, 6, -5);
    const planta = criarQuadro(6.6, 3.8, (c, W, H) => {
      c.fillStyle = "#1c4f9c"; c.fillRect(0, 0, W, H);
      c.strokeStyle = "rgba(255,255,255,.22)"; c.lineWidth = 2;
      for (let x = 0; x < W; x += 48) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); }
      for (let y = 0; y < H; y += 48) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
      c.strokeStyle = "#fff"; c.lineWidth = 8; c.strokeRect(W * 0.16, H * 0.3, W * 0.2, H * 0.52);
      c.beginPath(); c.arc(W * 0.26, H * 0.65, 56, 0, 7); c.stroke();
      c.fillStyle = "#ffe14a"; c.font = "bold 118px sans-serif"; c.fillText("4 TEMPOS", W * 0.45, H * 0.42);
      c.fillStyle = "#fff"; c.fillText("1 CILINDRO", W * 0.45, H * 0.72);
    }, "#3a3a3a");
    planta.raiz.position.set(0, 3.4, -4.6); g.add(planta.raiz);
    const h = criarBoneco(bonecoLook.honda); h.raiz.position.set(0, 0, 0.5); g.add(h.raiz);
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.28, 14, 10), new THREE.MeshBasicMaterial({ color: "#ffe680" })); g.add(lamp);
    return { h, lamp, planta };
  })();

  // ---------- 5: abrir a moto ----------
  const c5 = (() => {
    const g = cenas[5];
    caixa(g, mat("#9aa3ad", { roughness: 0.9 }), 40, 0.2, 30, 0, -0.1, 0);
    const moto = criarMoto("#e23a2e"); moto.g.scale.setScalar(1.4); g.add(moto.g);
    const tampa = caixa(moto.g, mat("#e23a2e", { roughness: 0.3 }), 0.9, 0.5, 0.5, -0.05, 0.45, 0.02);
    const luz = new THREE.PointLight("#9fd0ff", 0, 8, 1.5); luz.position.set(0, 1.2, 1.5); g.add(luz);
    return { moto, tampa, luz };
  })();

  // ---------- 6 e 7: o motor ----------
  const palcoEscuro = (k: number, cor = "#232a38") => {
    const g = cenas[k];
    caixa(g, mat(cor, { roughness: 0.9 }), 40, 0.2, 30, 0, -0.7, 0);
    const fundo = new THREE.Mesh(new THREE.PlaneGeometry(40, 20), new THREE.MeshBasicMaterial({ color: "#161b27" })); fundo.position.set(0, 4, -5); g.add(fundo);
    return g;
  };
  const m6 = criarMotor(); palcoEscuro(6).add(m6.g);
  const m7 = criarMotor(); palcoEscuro(7).add(m7.g);

  // ---------- 8: embreagem centrífuga ----------
  const c8 = (() => {
    const g = palcoEscuro(8);
    const roda = new THREE.Group(); roda.position.y = 1.4; g.add(roda);
    cil(roda, mat("#444b57", { metalness: 0.7, roughness: 0.4 }), 1.3, 0.12, 0, 0, -0.9, "z", 40);
    const placas: THREE.Mesh[] = [];
    for (let i = 0; i < 5; i++) placas.push(cil(roda, i % 2 ? mat("#8a5a3a", { roughness: 0.8 }) : mat("#9aa3ae", { metalness: 0.4, roughness: 0.55 }), 1.15, 0.1, 0, 0, 0, "z", 40));
    const pesos: THREE.Mesh[] = [];
    for (let i = 0; i < 3; i++) { const p = caixa(roda, mat("#ff8a2a", { emissive: "#7a3a00", metalness: 0.4 }), 0.34, 0.5, 0.3, 0, 0.5, 1.0); const a = (i / 3) * Math.PI * 2; p.userData.a = a; pesos.push(p); }
    const aro = cil(roda, mat("#2fe07a", { emissive: "#0a7a3a" }), 1.2, 0.04, 0, 0, 0, "z", 40); aro.visible = false;
    return { roda, placas, pesos, aro };
  })();

  // ---------- 9: câmbio ----------
  const c9 = (() => {
    const g = palcoEscuro(9);
    const eixos: THREE.Group[] = [new THREE.Group(), new THREE.Group()];
    eixos[0].position.set(-0.8, 1.55, 0); eixos[1].position.set(-0.8, 0.0, 0); eixos.forEach((e) => g.add(e));
    const raios: [number, number][] = [[0.42, 0.85], [0.62, 0.65], [0.85, 0.42]];
    const pares = raios.map(([a, b], i) => {
      const ga = engrenagem(a, 0.34, Math.round(a * 22), "#9aa4b2"), gb = engrenagem(b, 0.34, Math.round(b * 22), "#7d8696");
      ga.position.set(0, 0, -0.9 + i * 0.9); gb.position.set(0, 0, -0.9 + i * 0.9);
      eixos[0].add(ga); eixos[1].add(gb); return { ga, gb, a, b };
    });
    // distância entre eixos = 1,55 → raio a + b ≈ 1,27 (com dentes); ajusta eixo de baixo
    eixos[1].position.y = 1.55 - 1.32;
    const pedal = new THREE.Group(); pedal.position.set(2.4, 0.4, 0.8); g.add(pedal);
    caixa(pedal, mat("#3a3f4a", { metalness: 0.6 }), 1.6, 0.14, 0.3, 0.8, 0, 0);
    const bota = caixa(pedal, mat("#5a3a22"), 0.7, 0.4, 0.4, 1.4, 0.3, 0);
    return { pares, pedal, bota };
  })();

  // ---------- 10: corrente ----------
  const c10 = (() => {
    const g = palcoEscuro(10);
    const r1 = 0.42, r2 = 1.0, d = 3.4;
    const front = new THREE.Group(); front.position.set(-d / 2, 1.4, 0); g.add(front);
    const rear = new THREE.Group(); rear.position.set(d / 2, 1.4, 0); g.add(rear);
    front.add(engrenagem(r1, 0.16, 14, "#c9ced6")); rear.add(engrenagem(r2, 0.16, 32, "#c9ced6"));
    const pneu = new THREE.Mesh(new THREE.TorusGeometry(1.75, 0.35, 14, 40), mat("#16181d", { roughness: 0.8 })); pneu.position.z = -0.35; rear.add(pneu);
    cil(rear, mat("#8a9099", { metalness: 0.7 }), 1.5, 0.1, 0, 0, -0.35, "z", 36);
    const n = 96;
    const elos = new THREE.InstancedMesh(new THREE.BoxGeometry(0.19, 0.11, 0.2), mat("#e6a93a", { metalness: 0.6, roughness: 0.35 }), n);
    elos.frustumCulled = false; g.add(elos);
    const al = Math.asin((r2 - r1) / d), top = d * Math.cos(al);
    const arcT = r2 * (Math.PI + 2 * al), arcF = r1 * (Math.PI - 2 * al), tot = 2 * top + arcT + arcF;
    // posição e ângulo no caminho (s em [0,tot)); começa no topo, indo da frente para a traseira
    const ponto = (s: number): [number, number, number] => {
      s = ((s % tot) + tot) % tot;
      const nt: [number, number] = [-Math.sin(al), Math.cos(al)], nb: [number, number] = [-Math.sin(al), -Math.cos(al)];
      const c1 = [-d / 2, 1.4], c2 = [d / 2, 1.4];
      if (s < top) { const f = s / top; return [c1[0] + r1 * nt[0] + f * (c2[0] + r2 * nt[0] - c1[0] - r1 * nt[0]), c1[1] + r1 * nt[1] + f * (c2[1] + r2 * nt[1] - c1[1] - r1 * nt[1]), al]; }
      s -= top;
      if (s < arcT) { const a = Math.PI / 2 + al - s / r2; return [c2[0] + r2 * Math.cos(a), c2[1] + r2 * Math.sin(a), a - Math.PI / 2]; }
      s -= arcT;
      if (s < top) { const f = s / top; return [c2[0] + r2 * nb[0] + f * (c1[0] + r1 * nb[0] - c2[0] - r2 * nb[0]), c2[1] + r2 * nb[1] + f * (c1[1] + r1 * nb[1] - c2[1] - r2 * nb[1]), -al + Math.PI]; }
      s -= top;
      const a = -Math.PI / 2 - al - s / r1;
      return [c1[0] + r1 * Math.cos(a), c1[1] + r1 * Math.sin(a), a - Math.PI / 2];
    };
    return { front, rear, elos, ponto, tot, n, r1, r2 };
  })();

  // ---------- 11: 4,5 cv contra a bicicleta motorizada ----------
  const c11 = (() => {
    const g = palcoEscuro(11, "#2d3446");
    const barra = (x: number, cor: string) => { const b = caixa(g, mat(cor, { roughness: 0.4, emissive: cor, emissiveIntensity: 0.15 }), 1.6, 1, 1.6, x, 0, 0); return b; };
    const b1 = barra(-1.8, "#8b95a5"), b2 = barra(1.8, "#ff8a2a");
    const moto = criarMoto("#e23a2e"); moto.g.scale.setScalar(0.7); g.add(moto.g);
    const velha = criarMoto("#8b95a5"); velha.g.scale.setScalar(0.5); g.add(velha.g);
    return { b1, b2, moto, velha };
  })();

  // ---------- 12: Super Cub 1958 no palco ----------
  const c12 = (() => {
    const g = cidade(12, "#d9d2c2");
    const palco = cil(g, mat("#f2eadb", { roughness: 0.5 }), 3, 0.3, 0, 0.15, 0, "y", 48);
    void palco;
    const moto = criarMoto("#e23a2e"); moto.g.position.y = 0.3; moto.g.scale.setScalar(1.25); g.add(moto.g);
    const conf = pontos(220, 0.22, false); g.add(conf.o);
    for (let i = 0; i < conf.n; i++) { const c = new THREE.Color().setHSL(rnd(i), 0.9, 0.55); conf.c.setXYZ(i, c.r, c.g, c.b); }
    conf.m.opacity = 0.95;
    return { moto, conf };
  })();

  // ---------- 13: 100 milhões (1000 blocos de 100 mil) ----------
  const c13 = (() => {
    const g = cidade(13, "#e8e4d8");
    const N = 1000;
    const blocos = new THREE.InstancedMesh(new THREE.BoxGeometry(0.34, 0.34, 0.34), mat("#e23a2e", { roughness: 0.35 }), N);
    blocos.frustumCulled = false; g.add(blocos);
    for (let i = 0; i < N; i++) blocos.setColorAt(i, new THREE.Color().setHSL(0.02 + rnd(i) * 0.05, 0.85, 0.5));
    return { blocos, N };
  })();

  // ---------- 14: o Brasil, metade com moto ----------
  const c14 = (() => {
    const g = cidade(14, "#8aa874");
    const multi = criarMultidao(60, ["#f2c230", "#2fa860", "#3b6bd0", "#e0e0e0", "#d9503a", "#8b3dff"], ["#e8b89a", "#c98a5e", "#a86d48", "#f0c8a8", "#7a4c33"]);
    g.add(multi.raiz);
    const motos = new THREE.InstancedMesh(new THREE.BoxGeometry(0.5, 0.6, 1.3), mat("#e23a2e", { roughness: 0.35 }), 60);
    motos.frustumCulled = false; g.add(motos);
    return { multi, motos };
  })();

  // ---------- 15: macarrão e a moto ----------
  const c15 = (() => {
    const g = cidade(15, "#d9d2c2");
    const palco = cil(g, mat("#2b2320"), 3.2, 0.5, 0, 0.25, 0, "y", 48); void palco;
    const moto = criarMoto("#e23a2e"); moto.g.position.set(-0.4, 0.5, 0); moto.g.scale.setScalar(1.2); g.add(moto.g);
    const tigela = new THREE.Group(); tigela.position.set(2.2, 0.5, 1.2); g.add(tigela);
    cil(tigela, mat("#c8433a"), 0.7, 0.5, 0, 0.25, 0, "y", 28);
    cil(tigela, mat("#f2d98a", { roughness: 0.8 }), 0.62, 0.06, 0, 0.52, 0, "y", 28);
    const vapor = pontos(60, 0.5, false); vapor.m.opacity = 0.35; tigela.add(vapor.o);
    return { moto, tigela, vapor };
  })();

  aplicarVisual3d(raiz, { alvo: [0, 1.5, 0], sol: [-12, 20, 14], area: 22 });

  // ================= animação =================
  const d = new THREE.Object3D();
  const atualizar = (t: number, _cam: THREE.Camera) => {
    const k = cenaEm(t);
    cenas.forEach((g, i) => { g.visible = i === k; });
    const ox = X(k);
    sol.target.position.set(ox, 1, 0); sol.position.set(ox - 12, 20, 14);
    const u = t - CENAS[k];
    if (k === 0) animaEntregador(r0, t, CENAS[0]);
    if (k === 1) animaEntregador(r1, t, CENAS[1]);
    if (k === 16) animaEntregador(r16, t, CENAS[16]);
    if (k === 2) {
      const p = u < 3.0;
      c2.f.aplicar({ t, bracoD: p ? -1.0 + Math.sin(t * 5) * 0.2 : -0.2, emocao: "feliz", boca: u < 6 ? fala(t) : 0, olharX: 0.5 });
      c2.h.aplicar({ t, bracoE: -0.4, emocao: "pensando", olharX: -0.5 });
    }
    if (k === 3) {
      const { moto, b, bandeja, seta } = c3;
      moto.g.position.set(-1, 0, 0);
      const cai = liso(u, 3.3, 3.9);
      b.aplicar({ t, bracoD: -1.5, bracoE: -1.3, emocao: cai > 0.1 ? "surpreso" : "bravo", boca: fala(t) });
      bandeja.g.position.set(-1.35 - cai * 0.6, 2.1 - cai * 1.55, 0.4 + cai * 0.5); bandeja.g.rotation.z = cai * 1.2 + Math.sin(u * 12) * 0.03 * (1 - cai);
      moto.alavanca.scale.set(1 + 0.4 * Math.sin(u * 8) ** 2, 1, 1);
      moto.guid.rotation.z = 0; seta.visible = u > 1.0 && u < 3.3; seta.position.set(0.1, 2.9 + Math.abs(Math.sin(u * 5)) * 0.3, -0.2); seta.rotation.z = Math.PI;
      bandeja.tigelas.forEach((tg, i) => { tg.position.y = 0.17 + cai * (i - 1) * 0.1; tg.rotation.z = cai * (i - 1) * 0.7; });
    }
    if (k === 4) {
      c4.h.aplicar({ t, bracoD: -1.3 + Math.sin(t * 4) * 0.2, bracoE: -0.3, emocao: u < 2.2 ? "pensando" : "feliz", boca: fala(t) });
      const ideia = liso(u, 2.0, 2.4);
      c4.lamp.visible = ideia > 0.05; c4.lamp.position.set(0, 3.3 + Math.sin(t * 4) * 0.08, 0.5); c4.lamp.scale.setScalar(ideia);
    }
    if (k === 5) {
      const { moto, tampa, luz } = c5;
      const a = liso(u, 0.6, 1.5);
      moto.g.rotation.y = 0.35 - a * 0.25; tampa.position.set(-0.05, 0.45 - a * 1.3, 0.02 + a * 0.5); tampa.visible = a < 0.95;
      luz.intensity = a * 70;
    }
    const aspira = 31.01, comprime = 31.69, explode = 32.51, solta = 32.99, fim6 = CENAS[7] - 0.05;
    if (k === 6) m6.atualizar(seg(t, [[CENAS[6], -0.9], [aspira, 0], [comprime, Math.PI], [explode, 2 * Math.PI], [solta, 3 * Math.PI], [fim6, 4 * Math.PI]]));
    if (k === 7) {
      const th = 4 * Math.PI + 7 * u + 3.1 * u * u;
      m7.atualizar(th);
    }
    if (k === 8) {
      const e = liso(u, 1.0, 3.6), rot = (u * (2 + 22 * e)) % (Math.PI * 2000);
      c8.roda.rotation.z = -rot;
      c8.placas.forEach((p, i) => { p.position.z = (i - 2) * (0.04 + 0.34 * (1 - e)); });
      c8.pesos.forEach((p) => { const a = p.userData.a as number; const r = 0.55 + 0.45 * e; p.position.set(Math.sin(a) * r * 1, Math.cos(a) * r, 0.95); p.rotation.z = -a; });
      c8.aro.visible = e > 0.97;
    }
    if (k === 9) {
      const marcha = u < 1.4 ? 0 : u < 2.9 ? 1 : u < 4.4 ? 2 : 3;
      const pisa = Math.max(janela(u, 1.3, 1.5, 1.6, 1.9), janela(u, 2.8, 3.0, 3.1, 3.4), janela(u, 4.3, 4.5, 4.6, 4.9));
      c9.pares.forEach((p, i) => {
        const ativo = marcha === i + 1;
        const v = (ativo ? 4 : 0.8) * (i + 1 === marcha ? 1 : 0.6);
        p.ga.rotation.z = -t * v * 0.8 * (marcha === 0 ? 0.3 : 1); p.gb.rotation.z = t * v * 0.8 * (p.a / p.b) * (marcha === 0 ? 0.3 : 1) + 0.12;
        [p.ga, p.gb].forEach((gr) => gr.children.forEach((c) => { const m = (c as THREE.Mesh).material as THREE.MeshStandardMaterial; if (m && m.emissive && m.metalness > 0.5 && m.roughness < 0.4 && m.color.getHex() !== 0x2a2f38) { m.emissive.set(ativo ? "#0a7aa8" : "#000000"); } }));
      });
      c9.pedal.rotation.z = -pisa * 0.45; c9.bota.position.y = 0.3 + (1 - pisa) * 0.35;
    }
    if (k === 10) {
      const v = u * 3.2;
      c10.front.rotation.z = -v / c10.r1; c10.rear.rotation.z = -v / c10.r2;
      const passo = c10.tot / c10.n;
      for (let i = 0; i < c10.n; i++) {
        const [x, y, a] = c10.ponto(i * passo + v);
        d.position.set(x, y, 0); d.rotation.set(0, 0, a); d.scale.setScalar(1); d.updateMatrix(); c10.elos.setMatrixAt(i, d.matrix);
      }
      c10.elos.instanceMatrix.needsUpdate = true;
    }
    if (k === 11) {
      const a = liso(u, 0.5, 3.2);
      c11.b1.scale.y = 0.4 + 0.6 * a * 0.45; c11.b1.position.set(-1.8, c11.b1.scale.y / 2 - 0.7, 0);
      const h2 = 0.4 + 3.6 * a; c11.b2.scale.y = h2; c11.b2.position.set(1.8, h2 / 2 - 0.7, 0);
      c11.velha.g.position.set(-2.6, c11.b1.scale.y - 0.7 + 0.05, 0); c11.velha.g.rotation.y = 0.7; c11.moto.g.position.set(1.0, h2 - 0.7 + 0.05, 0); c11.moto.g.rotation.y = 0.7;
    }
    if (k === 12) {
      c12.moto.g.rotation.y = u * 0.9 - 0.5; c12.moto.rodaT.rotation.z = c12.moto.rodaF.rotation.z = -u * 3;
      for (let i = 0; i < c12.conf.n; i++) { const tt = (u * 1.2 + rnd(i * 3)) % 3; c12.conf.p.setXYZ(i, (rnd(i) - 0.5) * 10, 9 - tt * 3 + Math.sin(u * 3 + i) * 0.3, (rnd(i * 5) - 0.5) * 8); }
      c12.conf.p.needsUpdate = true;
    }
    if (k === 13) {
      const cheios = Math.floor(c13.N * liso(u, 0.3, 3.7));
      for (let i = 0; i < c13.N; i++) {
        const cx = (i % 40) - 19.5, cz = Math.floor(i / 40) - 12;
        d.position.set(cx * 0.45, 0.2 + (i < cheios ? 0 : -3), cz * 0.45); d.rotation.set(0, 0, 0); d.scale.setScalar(i < cheios ? 1 : 0.001); d.updateMatrix();
        c13.blocos.setMatrixAt(i, d.matrix);
      }
      c13.blocos.instanceMatrix.needsUpdate = true;
    }
    if (k === 14) {
      c14.multi.atualizar((i) => { const x = (i % 12) * 1.9 - 10.5, z = Math.floor(i / 12) * 2.4 - 5; return [x, z, 0.1, Math.max(0, Math.sin(t * 4 + i * 1.3)) * (i % 2 ? 0.12 : 0), 0]; });
      const mostrar = liso(u, 0.8, 2.6);
      for (let i = 0; i < 60; i++) {
        const x = (i % 12) * 1.9 - 10.5, z = Math.floor(i / 12) * 2.4 - 5;
        const tem = i % 2 === 0 && i / 60 < mostrar;
        d.position.set(x + 0.9, 0.5, z); d.rotation.set(0, 0.2, 0); d.scale.setScalar(tem ? 1 : 0.001); d.updateMatrix(); c14.motos.setMatrixAt(i, d.matrix);
      }
      c14.motos.instanceMatrix.needsUpdate = true;
    }
    if (k === 15) {
      c15.moto.g.rotation.y = -0.4 + u * 0.15; c15.tigela.rotation.y = u * 0.5;
      for (let i = 0; i < c15.vapor.n; i++) { const tt = (u * 0.6 + rnd(i)) % 1; c15.vapor.p.setXYZ(i, Math.sin(tt * 6 + i) * 0.25, 0.6 + tt * 1.8, Math.cos(tt * 5 + i) * 0.25); c15.vapor.c.setXYZ(i, 1, 1, 1); }
      c15.vapor.p.needsUpdate = true; c15.vapor.c.needsUpdate = true;
    }
  };
  return { raiz, atualizar };
};
