import * as THREE from "three";
import { criarCarro } from "../../../../akylla/base/biblioteca/carro";
import { criarBoneco, criarQuadro } from "../../../../akylla/base/kit/boneco3d";
import { liso } from "../../../../akylla/base/mat";
import { aplicarVisual3d } from "../../../../akylla/base/visual3d";
import { CENAS, cenaEm } from "./tempo";

// Do caracol à luz: 12 cenas (cada uma num grupo em x = 400·k). Todas as animações derivam de t.
// Cenas: 0 SP (Dani e o caracol), 1 estrada SP→Rio, 2 caracol de perto, 3 pessoa, 4 carro, 5 avião, 6 foguete,
// 7 "parece o limite", 8 a luz, 9 luz SP↔Rio, 10 passinho x 750 vezes, 11 volta ao começo.
export const X = (k: number) => k * 400;
const mat = (cor: string, o: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color: cor, roughness: 0.6, ...o });
const caixa = (pai: THREE.Object3D, m: THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number) => {
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = true; pai.add(b); return b;
};
const rnd = (s: number) => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

// Caracol (comprimento ~1 em x; frente em +x)
const criarCaracol = (escala = 1) => {
  const g = new THREE.Group(), c = new THREE.Group(); c.scale.setScalar(escala); g.add(c);
  const corpo = mat("#d9b98a", { roughness: 0.5 });
  const lesma = new THREE.Mesh(new THREE.CapsuleGeometry(0.1, 0.8, 6, 14), corpo); lesma.rotation.z = Math.PI / 2; lesma.scale.set(1, 1, 0.9); lesma.position.set(0.05, 0.1, 0); c.add(lesma);
  const concha = new THREE.Mesh(new THREE.SphereGeometry(0.34, 24, 16), mat("#b8651f", { roughness: 0.35 })); concha.scale.set(1, 0.95, 0.8); concha.position.set(-0.12, 0.42, 0); c.add(concha);
  for (let i = 0; i < 3; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.33 - i * 0.1, 0.022, 8, 24), mat("#7a3f10")); r.position.set(-0.12, 0.42, 0.27 - i * 0.02); r.scale.set(1, 0.95, 1); c.add(r); }
  const olhos = [-1, 1].map((s) => { const hs = new THREE.Group(); hs.position.set(0.47, 0.18, s * 0.06); const h = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.3, 8), corpo); h.position.y = 0.15; const b = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), mat("#fff")); b.position.y = 0.31; const p = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), mat("#111")); p.position.set(0.03, 0.31, 0); hs.add(h, b, p); c.add(hs); return hs; });
  const anima = (t: number) => { olhos.forEach((o, i) => { o.rotation.z = 0.25 * Math.sin(t * 2 + i); o.rotation.x = 0.2 * Math.sin(t * 1.3 + i * 2); }); c.scale.x = escala * (1 + 0.025 * Math.sin(t * 3)); };
  return { g, anima };
};
const criarAviao = () => {
  const g = new THREE.Group();
  const br = mat("#f2f4f8", { metalness: 0.3, roughness: 0.3 });
  const f = new THREE.Mesh(new THREE.CapsuleGeometry(0.9, 8, 8, 20), br); f.rotation.z = Math.PI / 2; g.add(f);
  const nariz = new THREE.Mesh(new THREE.SphereGeometry(0.9, 16, 12), br); nariz.position.x = 4.9; nariz.scale.set(1.1, 0.95, 0.95); g.add(nariz);
  const asa = caixa(g, br, 2.6, 0.12, 12, 0.3, -0.2, 0); asa.rotation.y = 0; asa.geometry = new THREE.BoxGeometry(2.8, 0.14, 13);
  caixa(g, mat("#2f5cff"), 9, 0.3, 1.82, 0, 0.15, 0).scale.set(1, 1, 0.55);
  caixa(g, br, 1.6, 0.12, 4.4, -4.2, 0.4, 0); caixa(g, mat("#2f5cff"), 1.6, 2, 0.12, -4.2, 1.6, 0);
  [-3, 3].forEach((s) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 1.4, 14), mat("#aab2bd", { metalness: 0.7 })); m.rotation.z = Math.PI / 2; m.position.set(0.8, -0.8, s * 1.6); g.add(m); });
  for (let i = 0; i < 12; i++) caixa(g, mat("#1a2a44", { roughness: 0.2 }), 0.3, 0.3, 1.82, 3.2 - i * 0.55, 0.38, 0).scale.set(1, 1, 0.5);
  return g;
};
const criarFoguete = () => {
  const g = new THREE.Group();
  const br = mat("#f4f4f4", { metalness: 0.25, roughness: 0.3 });
  const c = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.0, 12, 24), br); g.add(c);
  const n = new THREE.Mesh(new THREE.ConeGeometry(1.0, 3.2, 24), mat("#d9342b", { roughness: 0.35 })); n.position.y = 7.6; g.add(n);
  const faixa = new THREE.Mesh(new THREE.CylinderGeometry(1.02, 1.02, 1.2, 24), mat("#111")); faixa.position.y = 2; g.add(faixa);
  for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 2; const l = caixa(g, mat("#d9342b"), 0.2, 3.4, 2.2, Math.cos(a) * 1.6, -5, Math.sin(a) * 1.6); l.rotation.y = -a; }
  const bocal = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.95, 0.8, 18), mat("#444", { metalness: 0.8 })); bocal.position.y = -6.3; g.add(bocal);
  return g;
};
const texPonto = (() => { let t: THREE.Texture | null = null; return () => { if (t) return t; const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d")!; const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, "rgba(255,255,255,1)"); r.addColorStop(0.4, "rgba(255,255,255,.6)"); r.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = r; g.fillRect(0, 0, 64, 64); t = new THREE.CanvasTexture(c); return t; }; })();
const brilho = (cor: string, tam: number, op = 1) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.5, 14, 10), new THREE.MeshBasicMaterial({ color: cor, transparent: op < 1, opacity: op, toneMapped: false, depthWrite: op >= 1 })); m.scale.setScalar(tam); return m; }; // esfera (sprite estragava o desfoque de fundo)
const placa = (txt: string, sub: string, cor: string) => criarQuadro(5, 2.4, (g, W, H) => {
  g.fillStyle = cor; g.fillRect(0, 0, W, H); g.fillStyle = "#fff"; g.textAlign = "center";
  g.font = `bold ${W * 0.2}px sans-serif`; g.fillText(txt, W / 2, H * 0.52); g.font = `${W * 0.09}px sans-serif`; g.fillText(sub, W / 2, H * 0.82);
}, "#2a2d35");

export const construirMundo = () => {
  const raiz = new THREE.Group();
  const cenas: THREE.Group[] = CENAS.map((_, k) => { const g = new THREE.Group(); g.position.x = X(k); raiz.add(g); return g; });
  const hemi = new THREE.HemisphereLight("#e6f0ff", "#5a6a50", 1.4);
  const sol = new THREE.DirectionalLight("#fff4e0", 2.6); sol.castShadow = true;
  raiz.add(hemi, sol, sol.target);
  const chao = (k: number, cor: string, w = 400, d = 80) => { const g = cenas[k]; const m = caixa(g, mat(cor, { roughness: 0.95 }), w, 0.2, d, 0, -0.1, 0); m.castShadow = false; m.receiveShadow = true; return g; };
  const estrada = (k: number, w = 400, z = 0) => { const g = cenas[k]; caixa(g, mat("#3b3f48", { roughness: 0.9 }), w, 0.05, 5, 0, 0.01, z); for (let i = 0; i < 80; i++) caixa(g, mat("#f1e6a8"), 2, 0.02, 0.18, -w / 2 + i * 5, 0.05, z); return g; };
  const predios = (k: number, z: number, n: number) => { const g = cenas[k]; const cores = ["#9fb4d6", "#c7b6d9", "#e0c9a6", "#a9cdbb", "#d7a9a9"]; for (let i = 0; i < n; i++) { const h = 6 + rnd(i * 3 + k) * 20; const b = caixa(g, mat(cores[i % 5], { roughness: 0.7 }), 6, h, 6, -30 + i * 7.2, h / 2, z); for (let j = 0; j < Math.floor(h / 2.2); j++) caixa(g, mat("#2b3a55", { roughness: 0.2 }), 4.6, 0.9, 0.1, b.position.x, 1.6 + j * 2.2, z + 3.05); } };
  const arvore = (g: THREE.Group, x: number, z: number, s = 1) => { caixa(g, mat("#6b4a2b"), 0.3 * s, 1.6 * s, 0.3 * s, x, 0.8 * s, z); const c = new THREE.Mesh(new THREE.SphereGeometry(1.1 * s, 14, 10), mat("#3f9a4a")); c.position.set(x, 2.2 * s, z); c.castShadow = true; g.add(c); };

  // ---------- 0 e 11: São Paulo, Dani e o caracol ----------
  const sp = (k: number) => {
    const g = chao(k, "#7fbf6a"); estrada(k, 400, -3.5); predios(k, -12, 10);
    const quadro = placa("SÃO PAULO", "saída", "#1f7a4d"); quadro.raiz.position.set(-3, 1.8, -5); g.add(quadro.raiz);
    const dani = criarBoneco({ pele: "#c98a5e", roupa: "#ff7a2f", roupa2: "#ff7a2f", calca: "#2b3a66", chapeu: "bone", corChapeu: "#12d6ff", escala: 0.95 }); dani.raiz.position.set(-1.6, 0, 1.6); dani.raiz.rotation.y = 0.9; g.add(dani.raiz);
    const car = criarCaracol(0.9); car.g.position.set(0.6, 0, 1.8); g.add(car.g);
    [-9, 8, 14].forEach((x, i) => arvore(g, x, 4 + i, 1.2));
    return { dani, car };
  };
  const s0 = sp(0), s11 = sp(11);

  // ---------- 1: estrada SP→Rio (cena longa: caracol andando, placas ao longe) ----------
  { const g = chao(1, "#8fcf78", 400, 200); estrada(1, 400, 0);
    for (let i = 0; i < 40; i++) arvore(g, -150 + i * 7.5, (i % 2 ? 6 : -7) - rnd(i) * 4, 1 + rnd(i + 5) * 0.8);
    const rio = placa("RIO", "400 km", "#1e5fb0"); rio.raiz.position.set(35, 1.8, -5); rio.raiz.scale.setScalar(2); g.add(rio.raiz); }
  const car1 = criarCaracol(0.5); cenas[1].add(car1.g);
  // ---------- 2: caracol de perto (pedrinhas passando) ----------
  { const g = chao(2, "#6a5a3f", 400, 60); }
  const car2 = criarCaracol(1); cenas[2].add(car2.g);
  const pedras = Array.from({ length: 30 }, (_, i) => { const p = new THREE.Mesh(new THREE.DodecahedronGeometry(0.1 + rnd(i) * 0.12, 0), mat(["#8a7a62", "#a89880", "#6d5f4a"][i % 3])); p.position.set(0, 0.06, -1.2 + rnd(i + 9) * 2.4); cenas[2].add(p); return p; });
  // ---------- 3: pessoa andando ----------
  chao(3, "#8fcf78", 400, 60); estrada(3, 400, 0);
  const car3 = criarCaracol(0.45); cenas[3].add(car3.g);
  const dani3 = criarBoneco({ pele: "#c98a5e", roupa: "#ff7a2f", calca: "#2b3a66", chapeu: "bone", corChapeu: "#12d6ff" }); cenas[3].add(dani3.raiz);
  // ---------- 4: carro ----------
  chao(4, "#8fcf78", 400, 60); estrada(4, 400, 0);
  const carro = criarCarro({ cor: "#e2342b" }); carro.g.scale.setScalar(0.16); carro.g.rotation.y = -Math.PI / 2; cenas[4].add(carro.g);
  // ---------- 5: avião (céu e nuvens) ----------
  const av = criarAviao(); cenas[5].add(av);
  const nuvens = Array.from({ length: 24 }, (_, i) => { const n = new THREE.Mesh(new THREE.SphereGeometry(2.5 + rnd(i) * 3, 12, 8), mat("#ffffff", { roughness: 1 })); n.scale.set(2.4, 0.7, 1); n.position.set(0, -8 - rnd(i + 3) * 6, -10 - rnd(i + 7) * 16); cenas[5].add(n); return n; });
  // ---------- 6: foguete (sobe, chama e estrelas) ----------
  const fog = criarFoguete(); cenas[6].add(fog);
  const chama = brilho("#ffb04a", 5, 0.5); fog.add(chama); chama.position.y = -8;
  const estrelas = Array.from({ length: 60 }, (_, i) => { const s = brilho("#ffffff", 0.35); s.position.set((rnd(i) - 0.5) * 40, rnd(i + 1) * 90, -14 - rnd(i + 2) * 12); cenas[6].add(s); return s; });
  // ---------- 7: Dani surpreso ----------
  chao(7, "#8fcf78", 400, 60);
  const dani7 = criarBoneco({ pele: "#c98a5e", roupa: "#ff7a2f", calca: "#2b3a66", chapeu: "bone", corChapeu: "#12d6ff" }); cenas[7].add(dani7.raiz);
  // ---------- 8: a luz ----------
  const luz8 = new THREE.Group(); const nucleo = brilho("#ffffff", 1.1); const halo = brilho("#9fd8ff", 3.2, 0.16); luz8.add(nucleo, halo); cenas[8].add(luz8);
  const luzP = new THREE.PointLight("#bfe6ff", 40, 40, 1.4); luz8.add(luzP);
  const rastros = Array.from({ length: 40 }, (_, i) => { const s = brilho("#8fd0ff", 0.9 * (1 - i / 45), 0.5); cenas[8].add(s); return s; });
  const grade = Array.from({ length: 30 }, (_, i) => { const m = caixa(cenas[8], mat("#1b2440", { emissive: "#2a4a99", emissiveIntensity: 0.6 }), 0.1, 40, 0.1, 0, 0, -4 - (i % 2) * 2); return m; });
  // ---------- 9: luz ping-pong SP↔Rio ----------
  { const g = chao(9, "#8fcf78", 400, 40);
    const a = placa("SÃO PAULO", "", "#1f7a4d"), b = placa("RIO", "", "#1e5fb0"); a.raiz.position.set(-3, 1.4, 0); b.raiz.position.set(3, 1.4, 0); a.raiz.scale.setScalar(0.34); b.raiz.scale.setScalar(0.34); g.add(a.raiz, b.raiz); }
  const luz9 = brilho("#ffffff", 0.5); cenas[9].add(luz9); const halo9 = brilho("#8fd0ff", 2, 0.2); luz9.add(halo9);
  const rastro9 = Array.from({ length: 14 }, (_, i) => { const s = brilho("#8fd0ff", 0.4 - i * 0.02, 0.6); cenas[9].add(s); return s; });
  // ---------- 10: caracol e a luz ----------
  chao(10, "#6a5a3f", 400, 40);
  const car10 = criarCaracol(1); car10.g.position.set(-0.6, 0, 0.5); cenas[10].add(car10.g);
  const luz10 = brilho("#ffffff", 0.35); cenas[10].add(luz10); const rastro10 = Array.from({ length: 10 }, (_, i) => { const s = brilho("#8fd0ff", 0.3 - i * 0.02, 0.6); cenas[10].add(s); return s; });
  const dani10 = criarBoneco({ pele: "#c98a5e", roupa: "#ff7a2f", calca: "#2b3a66", chapeu: "bone", corChapeu: "#12d6ff" }); dani10.raiz.position.set(1.1, 0, 0.6); dani10.raiz.rotation.y = -0.7; cenas[10].add(dani10.raiz);

  aplicarVisual3d(raiz, { alvo: [0, 1.5, 0], sol: [-12, 20, 14], area: 40 });
  const atualizar = (t: number, _cam: THREE.Camera) => {
    const k = cenaEm(t); const ox = X(k); const u = t - CENAS[k];
    cenas.forEach((g, i) => { g.visible = i === k; });
    sol.target.position.set(ox, 1, 0); sol.position.set(ox - 12, 20, 14);
    if (k === 0 || k === 11) {
      const s = k === 0 ? s0 : s11;
      s.car.anima(t); s.car.g.position.x = 0.6 + (k === 0 ? 0 : 0) + u * 0.012; s.car.g.rotation.y = 0;
      s.dani.aplicar({ t, emocao: k === 0 ? "surpreso" : "pensando", olharX: -0.3, boca: u < 2.6 ? 0.5 * Math.abs(Math.sin(t * 14)) : 0, bracoD: -1.2 * liso(u, 0.3, 0.9) });
    }
    if (k === 1) { const x = -2 + u * 0.35; car1.g.position.set(x, 0, 0.5); car1.anima(t); }
    if (k === 2) { car2.anima(t); car2.g.position.set(0, 0, 0); pedras.forEach((p, i) => { p.position.x = ((((i * 1.37 - u * 0.7) % 14) + 14) % 14) - 7; }); }
    if (k === 3) { const x = -14 + u * 5; dani3.raiz.position.set(x, 0, 1.2); dani3.raiz.rotation.y = Math.PI / 2; dani3.aplicar({ t, andar: 1, fase: t * 6, emocao: "feliz" }); car3.g.position.set(0, 0, -0.2); car3.anima(t); }
    if (k === 4) { const x = -45 + u * 40; carro.g.position.set(x, 0, 0); carro.rodas.forEach((r) => { r.gira.rotation.x = -u * 40; }); }
    if (k === 5) { av.position.set(-80 + u * 90, 0, 0); nuvens.forEach((n, i) => { n.position.x = ((((i * 9 - u * 70) % 140) + 140) % 140) - 70; }); }
    if (k === 6) { const y = Math.pow(u, 2) * 3 - 6; fog.position.set(0, y, 0); chama.scale.setScalar(7 + 1.4 * Math.sin(t * 40)); estrelas.forEach((s, i) => { s.position.y = ((((rnd(i + 1) * 90 - u * 60) % 90) + 90) % 90) - 20 + y; }); }
    if (k === 7) { dani7.raiz.position.set(0, 0, 0); dani7.aplicar({ t, emocao: u < 1.1 ? "pensando" : "surpreso", olharY: 0.4, boca: u > 1.9 ? 0.6 : 0 }); }
    if (k === 8) { const x = -30 + liso(u, 0.9, 1.5) * 90 + (u > 1.5 ? (u - 1.5) * 60 : 0); luz8.position.set(x, 1.5, 0); rastros.forEach((r, i) => { r.position.set(x - (i + 1) * 1.6 * (1 + liso(u, 0.9, 1.5)), 1.5, 0); }); halo.scale.setScalar(3.2 + 0.5 * Math.sin(t * 30)); grade.forEach((m, i) => { m.position.x = -60 + i * 9; }); }
    if (k === 9) { const f = (t * 3.4) % 2; const p = f < 1 ? f : 2 - f; const x = -3 + 6 * p; luz9.position.set(x, 1.4, 0.4); rastro9.forEach((r, i) => { const ff = ((t * 3.4 - i * 0.045) % 2 + 2) % 2; const pp = ff < 1 ? ff : 2 - ff; r.position.set(-3 + 6 * pp, 1.4, 0.4); }); }
    if (k === 10) { car10.anima(t); car10.g.position.x = -0.6 + u * 0.01; const ff = (t * 4) % 2; const p = ff < 1 ? ff : 2 - ff; luz10.position.set(-1.6 + 3.2 * p, 3.1, -1); rastro10.forEach((r, i) => { const f2 = ((t * 4 - i * 0.04) % 2 + 2) % 2; const p2 = f2 < 1 ? f2 : 2 - f2; r.position.set(-1.6 + 3.2 * p2, 3.1, -1); }); dani10.aplicar({ t, emocao: "feliz", olharX: 0.2 }); }
  };
  return { raiz, atualizar };
};
