import * as THREE from "three";
import { criarBoneco, criarMultidao, criarQuadro } from "../../../base/kit/boneco3d";
import { criarCarro } from "../../../base/biblioteca/carro";
import { liso } from "../../../base/mat";
import { aplicarVisual3d } from "../../../base/visual3d";
import { CENAS, cenaEm, fala } from "./tempo";

// Cinto de segurança, "história com gente": Nils Bohlin (Volvo, 1959), a patente aberta e o retrator por dentro
// (esfera de aço + trava + roda dentada). Cada cena é um grupo longe dos outros (x = 400·k); só a da vez fica visível.
export const X = (k: number) => k * 400;
const mat = (cor: string, o: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color: cor, roughness: 0.6, ...o });
const caixa = (pai: THREE.Object3D, m: THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number) => {
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); pai.add(b); return b;
};
const cil = (pai: THREE.Object3D, m: THREE.Material, rt: number, rb: number, h: number, x: number, y: number, z: number, rz = 0, rx = 0) => {
  const c = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, 28), m); c.position.set(x, y, z); c.rotation.set(rx, 0, rz); pai.add(c); return c;
};
const texto = (g: CanvasRenderingContext2D, s: string, x: number, y: number, tam: number, cor: string) => { g.fillStyle = cor; g.font = `bold ${tam}px Arial`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(s, x, y); };
const cartao = (w: number, h: number, linhas: [string, number, string][], fundo = "#fbf7ee", moldura = "#3a3f4a") =>
  criarQuadro(w, h, (g, W, H) => { g.fillStyle = fundo; g.fillRect(0, 0, W, H); linhas.forEach(([s, y, cor]) => texto(g, s, W / 2, H * y, H * 0.26, cor)); }, moldura);
// faixa (fita do cinto) entre dois pontos no plano XY, com z fixo
const fita = (pai: THREE.Object3D, m: THREE.Material, larg: number) => {
  const f = new THREE.Mesh(new THREE.BoxGeometry(1, larg, 0.05), m); pai.add(f);
  const ajustar = (ax: number, ay: number, bx: number, by: number, z: number) => {
    const dx = bx - ax, dy = by - ay; f.scale.x = Math.max(0.001, Math.hypot(dx, dy));
    f.position.set((ax + bx) / 2, (ay + by) / 2, z); f.rotation.z = Math.atan2(dy, dx);
  };
  return { f, ajustar };
};
const LARANJA = "#ff8a1a";
const AZUL_VOLVO = "#2a6fb0";
const BOHLIN = { pele: "#e8b890", roupa: AZUL_VOLVO, roupa2: "#1d4f82", calca: "#2e3440", cabelo: "#c9b79a", oculos: true };

const sala = (g: THREE.Group, parede: string, chao: string) => {
  caixa(g, mat(chao, { roughness: 0.9 }), 40, 0.2, 30, 0, -0.1, 0);
  caixa(g, mat(parede), 40, 14, 0.3, 0, 7, -5);
};

// Cabine: Bohlin atrás do painel, banco e coluna; cinto só de quadril ("2 pontos") ou em V ("3 pontos")
const criarCabine = (v: boolean) => {
  const g = new THREE.Group();
  const b = criarBoneco(BOHLIN); b.raiz.position.set(0, 0, 0); g.add(b.raiz);
  const painel = new THREE.Group(); g.add(painel);
  caixa(painel, mat("#3a3f4a", { roughness: 0.5 }), 3.4, 0.7, 0.7, 0, 0.35, 0.85);
  caixa(painel, mat("#c8202c", { roughness: 0.4 }), 3.4, 0.14, 0.72, 0, 0.72, 0.85);
  caixa(g, mat("#8a909a", { roughness: 0.5 }), 2.2, 3.6, 0.3, 0, 1.8, -0.55); // banco
  caixa(g, mat("#5a6068", { roughness: 0.6 }), 0.5, 4.4, 0.5, 1.45, 2.2, -0.45); // coluna
  const mF = mat(LARANJA, { roughness: 0.5, emissive: new THREE.Color(LARANJA), emissiveIntensity: 0.15 });
  const lap = fita(g, mF, 0.2); lap.ajustar(-0.78, 0.92, 0.78, 0.92, 0.5);
  const diag = fita(g, mF, 0.2);
  diag.ajustar(1.15, 2.1, -0.55, 0.95, 0.5);
  diag.f.visible = v;
  return { g, b, painel, mF, lap, diag };
};

// Retrator por dentro (cenas 7 a 11): carretel, roda dentada, esfera de aço no copo e trava
const criarRetrator = () => {
  const g = new THREE.Group();
  const aco = mat("#9aa3b2", { metalness: 0.6, roughness: 0.5 });
  caixa(g, mat("#2e3440", { metalness: 0.4, roughness: 0.5 }), 6.2, 5.6, 0.2, 0.4, 1.7, -0.6); // chapa de trás
  const giro = new THREE.Group(); giro.position.set(0, 2.4, 0); g.add(giro);
  cil(giro, mat("#8a909a", { metalness: 0.8, roughness: 0.35 }), 0.62, 0.62, 1.1, 0, 0, 0, 0, Math.PI / 2);
  cil(giro, mat(LARANJA, { roughness: 0.5 }), 0.9, 0.9, 0.7, 0, 0, 0.1, 0, Math.PI / 2);
  cil(giro, aco, 1.15, 1.15, 0.22, 0, 0, -0.25, 0, Math.PI / 2);
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2, d = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.3, 0.22), aco);
    d.position.set(Math.cos(a) * 1.3, Math.sin(a) * 1.3, -0.25); d.rotation.z = a + 0.5; giro.add(d);
  }
  const saida = fita(g, mat(LARANJA, { roughness: 0.5 }), 0.55);
  // copo do sensor + esfera
  cil(g, mat("#5a6068", { metalness: 0.5, roughness: 0.4 }), 1.0, 0.45, 0.3, 0.8, 0.5, 0.2);
  const bola = new THREE.Mesh(new THREE.SphereGeometry(0.3, 28, 20), mat("#e4e8f0", { metalness: 1, roughness: 0.15 })); g.add(bola);
  // trava (pawl)
  const trava = new THREE.Group(); trava.position.set(1.9, 1.55, -0.25); g.add(trava);
  caixa(trava, mat("#ffd23f", { metalness: 0.5, roughness: 0.35 }), 0.95, 0.18, 0.24, 0.47, 0, 0);
  cil(g, mat("#8a909a", { metalness: 0.9 }), 0.14, 0.14, 0.3, 1.9, 1.55, -0.25, 0, Math.PI / 2);
  const alavanca = fita(g, mat("#d2601a", { metalness: 0.4 }), 0.1);
  const cobertura = new THREE.Mesh(new THREE.BoxGeometry(6.0, 5.4, 1.5), new THREE.MeshStandardMaterial({ color: "#3a4150", roughness: 0.5, transparent: true }));
  cobertura.position.set(0.4, 1.7, 0.4); g.add(cobertura);
  // giroA: ângulo do carretel; saidaFita: quanto de fita saiu; bx: deslocamento da esfera (0..0.55); tr: trava (0..1); capa: opacidade da tampa
  const ajustar = (o: { giroA: number; saidaFita: number; bx: number; tr: number; capa: number }) => {
    giro.rotation.z = o.giroA;
    saida.ajustar(-0.9, 2.4, -2.5 - 0.5 * o.saidaFita, -0.2 - 1.4 * o.saidaFita, 0.02);
    const sub = Math.abs(o.bx) / 0.55;
    bola.position.set(0.8 + o.bx, 0.88 + 0.34 * sub * sub + 0.05, 0.2);
    const phi = ((90 + 50 * o.tr) * Math.PI) / 180;
    trava.rotation.z = phi;
    const px = 1.9 + 0.4 * Math.cos(phi), py = 1.55 + 0.4 * Math.sin(phi);
    alavanca.ajustar(bola.position.x, bola.position.y + 0.3, px, py - 0.05, -0.2);
    const m = cobertura.material as THREE.MeshStandardMaterial; m.opacity = o.capa; cobertura.visible = o.capa > 0.02; m.depthWrite = o.capa > 0.95;
  };
  return { g, ajustar };
};

export const construirMundo = () => {
  const raiz = new THREE.Group();
  const cenas: THREE.Group[] = CENAS.map((_, k) => { const g = new THREE.Group(); g.position.x = X(k); raiz.add(g); return g; });
  const hemi = new THREE.HemisphereLight("#fff1dc", "#6a5a48", 1.2);
  const sol = new THREE.DirectionalLight("#fff2dc", 2.4);
  sol.castShadow = true;
  raiz.add(hemi, sol, sol.target);

  // ---------- 0, 2, 3, 4, 12, 13: Bohlin na cabine ----------
  const cab = (k: number, v: boolean, parede: string) => { const g = cenas[k]; sala(g, parede, "#8a8f98"); const c = criarCabine(v); g.add(c.g); return c; };
  const c0 = cab(0, true, "#cfd8e4");
  const c2 = cab(2, false, "#d8d0bc");
  const c3 = cab(3, false, "#d8d0bc");
  const c4 = cab(4, true, "#bfe0f0");
  const c12 = cab(12, true, "#d8d0bc");
  const c13 = cab(13, true, "#cfd8e4");

  // ---------- 1: Suécia, 1959, Volvo ----------
  const g1 = cenas[1];
  caixa(g1, mat("#7a9a6a", { roughness: 0.95 }), 80, 0.2, 40, 0, -0.1, 0);
  caixa(g1, mat("#b8b4a8", { roughness: 0.9 }), 80, 0.22, 6, 0, 0.0, 2.5);
  const carro1 = criarCarro({ cor: "#2a6fb0" }); carro1.g.scale.setScalar(0.16); carro1.g.rotation.y = -Math.PI / 2; carro1.g.position.set(2.6, 0, 1.5); g1.add(carro1.g);
  const bo1 = criarBoneco(BOHLIN); bo1.raiz.position.set(-1.4, 0, 3.6); bo1.raiz.rotation.y = 0.3; g1.add(bo1.raiz);
  const ano = cartao(2.4, 1.4, [["1959", 0.5, "#12305a"]], "#fbf7ee", "#c8a23a"); ano.raiz.position.set(0.6, 3.1, -1); g1.add(ano.raiz);
  cil(g1, mat("#6a6a6a", { metalness: 0.6 }), 0.08, 0.08, 7, -5.5, 3.5, -2);
  caixa(g1, mat("#1f6fb8"), 2.6, 1.6, 0.06, -4.2, 6.2, -2); caixa(g1, mat("#ffd23f"), 2.6, 0.36, 0.08, -4.2, 6.2, -2); caixa(g1, mat("#ffd23f"), 0.36, 1.6, 0.08, -4.7, 6.2, -2);
  [[-7, -3], [8, -2], [-9, 1]].forEach(([x, z], i) => { cil(g1, mat("#5a3a22"), 0.15, 0.2, 1.6, x, 0.8, z); const c = new THREE.Mesh(new THREE.SphereGeometry(1.2 + i * 0.1, 12, 10), mat("#3f7a3a", { roughness: 0.9 })); c.position.set(x, 2.4, z); g1.add(c); });

  // ---------- 5: patente aberta, carros de todas as marcas ----------
  const g5 = cenas[5];
  sala(g5, "#bfe0f0", "#8a8f98");
  const pat = cartao(6, 3.6, [["PATENTE", 0.3, "#12305a"], ["GRÁTIS", 0.7, "#1a8a3a"]], "#fbf7ee", "#c8a23a"); pat.raiz.position.set(0, 5.5, -14); g5.add(pat.raiz);
  const cores5 = ["#c8202c", "#ffd23f", "#3fdc66", "#8b3dff"];
  const carros5 = cores5.map((cor, i) => { const c = criarCarro({ cor }); c.g.scale.setScalar(0.16); c.g.rotation.y = -Math.PI / 2; c.g.position.set(0, 0, 3 - i * 6); g5.add(c.g); return c; });

  // ---------- 6: um milhão de vidas ----------
  const g6 = cenas[6];
  caixa(g6, mat("#7a9a6a", { roughness: 0.95 }), 80, 0.2, 60, 0, -0.1, -10);
  const N = 150;
  const multi = criarMultidao(N, ["#6d7fa8", "#a8505a", "#7a8a4a", "#c9a46a", "#8a5a3a", "#5a6a8a", "#b88a5a"], ["#e8b89a", "#c98a5e", "#a86d48", "#f0c8a8"]);
  g6.add(multi.raiz);
  const placa6 = cartao(4.6, 1.8, [["1.000.000", 0.5, "#12305a"]], "#fbf7ee", "#c8a23a"); placa6.raiz.position.set(0, 5.4, -4); g6.add(placa6.raiz);

  // ---------- 7 a 11: o retrator por dentro ----------
  const mecs: Record<number, ReturnType<typeof criarRetrator>> = {};
  [7, 8, 9, 10, 11].forEach((k) => {
    const g = cenas[k]; sala(g, ["#bfe0f0", "#1b2238", "#232c46", "#232c46", "#1b2238"][k - 7], "#2a2e3a");
    mecs[k] = criarRetrator(); g.add(mecs[k].g);
    const luz = new THREE.PointLight("#fff2d8", 22, 16, 1.5); luz.position.set(0.4, 4.5, 6); g.add(luz);
  });

  aplicarVisual3d(raiz, { alvo: [0, 1.5, 0], sol: [-12, 20, 14], area: 22 });

  // ================= animação =================
  const atualizar = (t: number, _cam: THREE.Camera) => {
    const k = cenaEm(t);
    cenas.forEach((g, i) => { g.visible = i === k; });
    const ox = X(k);
    const escuro = [8, 9, 10, 11].includes(k);
    sol.target.position.set(ox, 1, 0); sol.position.set(ox - 12, 20, 14);
    hemi.intensity = escuro ? 0.6 : 1.15;
    sol.intensity = escuro ? 0.8 : k === 1 ? 2.2 : 1.3;
    const u = t - CENAS[k];

    if (k === 0) c0.b.aplicar({ t, emocao: "feliz", boca: fala(t) * 0.7, olharX: 0.3, bracoE: -0.3, bracoD: -0.3 });
    if (k === 13) c13.b.aplicar({ t, emocao: "feliz", boca: fala(t) * 0.7, olharX: 0.2, bracoE: -0.3, bracoD: -1.2, abreD: 0.3 });
    if (k === 1) bo1.aplicar({ t, emocao: "neutro", boca: fala(t) * 0.5, olharX: 0.2, bracoE: -0.3, bracoD: -0.4 });
    if (k === 2) c2.b.aplicar({ t, emocao: "pensando", boca: fala(t) * 0.4, olharX: 0.2, bracoE: -0.5, bracoD: -0.5 });
    if (k === 3) {
      const bate = liso(u, 1.1, 1.45);
      c3.b.aplicar({ t, emocao: bate > 0.2 ? "surpreso" : "neutro", boca: fala(t) * 0.4, inclina: 1.15 * bate, bracoE: -1.0 * bate, bracoD: -1.0 * bate });
      c3.g.position.x = u > 1.1 && u < 1.8 ? Math.sin(t * 60) * 0.05 : 0;
    }
    if (k === 4) { c4.b.aplicar({ t, emocao: "feliz", boca: fala(t) * 0.5, olharX: -0.2, bracoE: -0.3, bracoD: -0.3 }); c4.mF.emissiveIntensity = 0.15 + 0.5 * liso(u, 0.5, 0.9); c4.diag.f.visible = u > 0.5; }
    if (k === 12) {
      const frea = liso(u, 0.4, 0.7);
      c12.b.aplicar({ t, emocao: "neutro", boca: fala(t) * 0.4, inclina: 0.14 * frea, bracoE: -0.3, bracoD: -0.3, olharX: 0.1 });
      c12.mF.emissiveIntensity = 0.15 + 0.6 * frea;
    }
    if (k === 5) carros5.forEach((c, i) => { c.g.position.x = (u > 1.0 ? Math.min(1, u - 1.0) * 0.8 : 0); });
    if (k === 6) {
      multi.atualizar((i) => { const r = Math.floor(i / 15), c = i % 15; return [-9.8 + c * 1.4 + (r % 2) * 0.5, -r * 1.5, 0, Math.max(0, Math.sin(t * 5 + i)) * 0.12, 0]; });
      placa6.raiz.position.y = 5.4 + Math.sin(t * 2) * 0.05;
    }
    if (k === 7) mecs[7].ajustar({ giroA: 0, saidaFita: 0, bx: 0, tr: 0, capa: 1 - liso(u, 0.5, 1.2) });
    if (k === 8) mecs[8].ajustar({ giroA: u * 0.6, saidaFita: 0, bx: 0, tr: 0, capa: 0 });
    if (k === 9) mecs[9].ajustar({ giroA: -u * 1.0, saidaFita: Math.min(1, u * 0.4), bx: 0, tr: 0, capa: 0 });
    if (k === 10) {
      const rola = liso(u, 1.0, 1.7);
      mecs[10].ajustar({ giroA: -(1.0 + Math.min(u, 1.0) * 0.8), saidaFita: 0.5 + Math.min(u, 1.0) * 0.4, bx: 0.55 * rola, tr: 0, capa: 0 });
    }
    if (k === 11) {
      const tr = liso(u, 0.15, 0.55), movendo = 1 - liso(u, 0.45, 0.6);
      mecs[11].ajustar({ giroA: -(1.8 + Math.min(u, 0.5) * 2.0 * movendo), saidaFita: 0.9, bx: 0.55, tr, capa: 0 });
    }
    void ox;
  };
  return { raiz, atualizar };
};
