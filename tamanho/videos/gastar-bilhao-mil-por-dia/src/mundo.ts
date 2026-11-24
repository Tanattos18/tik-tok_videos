import * as THREE from "three";
import { criarBoneco, criarQuadro } from "../../../../akylla/base/kit/boneco3d";
import { liso } from "../../../../akylla/base/mat";
import { aplicarVisual3d } from "../../../../akylla/base/visual3d";
import { CENAS, cenaEm } from "./tempo";

// Quanto tempo dura 1 bilhão a R$ 1.000 por dia: 12 cenas (cada uma num grupo em x = 400·k). Tudo deriva de t.
export const X = (k: number) => k * 400;
const mat = (cor: string, o: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color: cor, roughness: 0.6, ...o });
const caixa = (pai: THREE.Object3D, m: THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number) => {
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = true; b.receiveShadow = true; pai.add(b); return b;
};
const rnd = (s: number) => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const placa = (w: number, h: number, linhas: [string, number, string][], fundo: string, moldura = "#2a2d35") => criarQuadro(w, h, (g, W, H) => {
  g.fillStyle = fundo; g.fillRect(0, 0, W, H); g.textAlign = "center";
  linhas.forEach(([txt, y, cor], i) => { g.fillStyle = cor; g.font = `bold ${W * (i === 0 ? 0.16 : 0.1)}px sans-serif`; g.fillText(txt, W / 2, H * y); });
}, moldura);
const ZE = { pele: "#d9a273", roupa: "#ff7a2f", calca: "#2b3a66", bigode: "#3a2a1a" };

// Pilha de maços de dinheiro (pirâmide) + sacos de ouro
const pilha = (g: THREE.Group, x: number, z: number, escala = 1) => {
  const p = new THREE.Group(); p.position.set(x, 0, z); p.scale.setScalar(escala); g.add(p);
  const verde = mat("#4f9a5e", { roughness: 0.5 }), faixa = mat("#efe6bd");
  for (let l = 0; l < 6; l++) for (let i = 0; i < 6 - l; i++) for (let j = 0; j < 2; j++) {
    const px = (i - (5 - l) / 2) * 1.0, py = 0.13 + l * 0.26, pz = (j - 0.5) * 0.55;
    caixa(p, verde, 0.92, 0.24, 0.5, px, py, pz); caixa(p, faixa, 0.2, 0.26, 0.52, px, py, pz);
  }
  const ouro = mat("#e8b923", { metalness: 0.7, roughness: 0.3 });
  for (let i = 0; i < 3; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.42, 14, 10), ouro); s.scale.set(1, 1.1, 1); s.position.set(-3.6 + i * 0.8, 0.45, 1.1 + (i % 2) * 0.3); s.castShadow = true; p.add(s); }
};
const coluna = (g: THREE.Group, x: number, z: number, h = 4.2, cor = "#efe6d0") => {
  const m = mat(cor, { roughness: 0.8 });
  const c = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.4, h, 16), m); c.position.set(x, h / 2 + 0.2, z); c.castShadow = true; g.add(c);
  caixa(g, m, 1.1, 0.2, 1.1, x, 0.1, z); caixa(g, m, 1.1, 0.25, 1.1, x, h + 0.32, z);
  return c;
};
const arvore = (g: THREE.Group, x: number, z: number, s = 1, cor = "#3f9a4a") => {
  caixa(g, mat("#6b4a2b"), 0.3 * s, 1.6 * s, 0.3 * s, x, 0.8 * s, z);
  const c = new THREE.Mesh(new THREE.SphereGeometry(1.1 * s, 14, 10), mat(cor)); c.position.set(x, 2.2 * s, z); c.castShadow = true; g.add(c);
};
const bandeiraBR = () => criarQuadro(4.4, 3, (g, W, H) => {
  g.fillStyle = "#1f9d4a"; g.fillRect(0, 0, W, H);
  g.fillStyle = "#ffd23f"; g.beginPath(); g.moveTo(W / 2, H * 0.1); g.lineTo(W * 0.9, H / 2); g.lineTo(W / 2, H * 0.9); g.lineTo(W * 0.1, H / 2); g.fill();
  g.fillStyle = "#1e4fb0"; g.beginPath(); g.arc(W / 2, H / 2, H * 0.25, 0, Math.PI * 2); g.fill();
}, "#d9d9d9");

export const construirMundo = () => {
  const raiz = new THREE.Group();
  const cenas: THREE.Group[] = CENAS.map((_, k) => { const g = new THREE.Group(); g.position.x = X(k); raiz.add(g); return g; });
  const hemi = new THREE.HemisphereLight("#e6f0ff", "#5a6a50", 1.4);
  const sol = new THREE.DirectionalLight("#fff4e0", 2.6); sol.castShadow = true;
  raiz.add(hemi, sol, sol.target);
  const chao = (k: number, cor: string, w = 400, d = 80) => { const m = caixa(cenas[k], mat(cor, { roughness: 0.95 }), w, 0.2, d, 0, -0.1, 0); m.castShadow = false; return cenas[k]; };
  const ze = (k: number, o: Partial<Parameters<typeof criarBoneco>[0]> = {}, x = 0, z = 0, ry = 0) => { const b = criarBoneco({ ...ZE, ...o }); b.raiz.position.set(x, 0, z); b.raiz.rotation.y = ry; cenas[k].add(b.raiz); return b; };
  const boneZ = { chapeu: "bone" as const, corChapeu: "#c0392b" };
  const parede = (g: THREE.Group) => caixa(g, mat("#cdbf9c"), 60, 14, 0.4, 0, 7, -6);

  // 0 e 10: Seu Zé e a pilha de dinheiro
  [0, 10].forEach((k) => { const g = chao(k, "#8fcf78"); pilha(g, 1.3, -1.6, 0.5); [-12, 14].forEach((x, i) => arvore(g, x, -8 - i * 2, 1.4)); });
  const z0 = ze(0, boneZ, -1.0, 1.4, 0.5), z10 = ze(10, boneZ, -1.0, 1.6, 0.5);
  // 1: a conta na lousa
  { const g = chao(1, "#cdbf9c", 60, 40); parede(g);
    const q = placa(3.8, 2.0, [["1.000.000.000", 0.4, "#ffffff"], ["÷ 1.000 = ?", 0.8, "#ffd23f"]], "#1f4d3a", "#6b4a2b"); q.raiz.position.set(1.0, 2.6, -1.5); g.add(q.raiz); }
  const z1 = ze(1, boneZ, -1.4, 1.0, 0.4);
  // 2: surpreso diante do resultado
  { const g = chao(2, "#cdbf9c", 60, 40); parede(g);
    const q = placa(3.8, 1.5, [["27 SÉCULOS", 0.6, "#ffd23f"]], "#1f2c4f", "#6b4a2b"); q.raiz.position.set(1.7, 1.5, -1.5); g.add(q.raiz); }
  const z2 = ze(2, boneZ, -1.9, 1.4, 0.4);
  // 3: páginas de calendário caindo
  chao(3, "#cdbf9c", 60, 40);
  const z3 = ze(3, boneZ, 0, 0.5, 0);
  const folhas = Array.from({ length: 46 }, (_, i) => { const f = new THREE.Group(); const p = caixa(f, mat("#fffaf0", { roughness: 0.9 }), 0.9, 0.02, 1.1, 0, 0, 0); p.castShadow = false; caixa(f, mat("#d9342b"), 0.9, 0.025, 0.28, 0, 0.005, -0.4).castShadow = false; cenas[3].add(f); return { f, i }; });
  // 4 e 5: Grécia (templo, pista) — 5 com moedas e árvores passando
  [4, 5].forEach((k) => {
    const g = chao(k, "#dccfa3", 400, 90); caixa(g, mat("#b9a77c"), 400, 0.05, 9, 0, 0.01, 2);
    for (let i = 0; i < 6; i++) coluna(g, -7.5 + i * 3, -7);
    caixa(g, mat("#efe6d0"), 17, 0.6, 3, -2.5, 5.0, -7);
    const t = new THREE.Mesh(new THREE.ConeGeometry(4.4, 1.6, 3), mat("#e6dbc0")); t.rotation.y = Math.PI / 2; t.scale.set(1.9, 1, 0.4); t.position.set(-2.5, 6.1, -7); g.add(t);
    [-14, 12].forEach((x) => arvore(g, x, -4, 1.1, "#7a9a4a"));
  });
  const toga = { roupa: "#f1ead6", roupa2: "#c9a227", calca: "#f1ead6", sapato: "#8a5a3a" };
  const z4 = ze(4, toga, -1.4, 1.2, 0.5), z5 = ze(5, toga, 0, 1.4, Math.PI / 2);
  const arvores5 = Array.from({ length: 14 }, (_, i) => { const g = new THREE.Group(); arvore(g, 0, 0, 1 + rnd(i) * 0.5, "#7a9a4a"); g.position.z = -4 - rnd(i + 3) * 3; cenas[5].add(g); return g; });
  const ouroMat = mat("#e8b923", { metalness: 0.7, roughness: 0.3 });
  const moedas = Array.from({ length: 12 }, () => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.04, 16), ouroMat); m.rotation.x = Math.PI / 2; cenas[5].add(m); return m; });
  // 6: Coliseu e colunas caindo
  { const g = chao(6, "#dccfa3", 400, 90); const ar = mat("#d9c7a0", { roughness: 0.9, side: THREE.DoubleSide });
    const anel = new THREE.Mesh(new THREE.CylinderGeometry(9, 9.6, 7, 40, 1, true), ar); anel.position.set(0, 3.5, -14); anel.receiveShadow = true; g.add(anel);
    for (let i = 0; i < 18; i++) { const a = (i / 18) * Math.PI * 2; if (Math.sin(a) < 0) continue; const b = caixa(g, mat("#3a2f22"), 1.1, 1.8, 0.4, Math.cos(a) * 9.3, 1.4 + (i % 2) * 2.4, -14 + Math.sin(a) * 9.3); b.rotation.y = -a + Math.PI / 2; }
    [-8, 10].forEach((x) => arvore(g, x, -6, 1.1, "#7a9a4a")); }
  const colunasQ = [-4.4, -2.6, 3.4, 5.2].map((x) => { const c = new THREE.Group(); const f = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.4, 4, 16), mat("#efe6d0")); f.position.y = 2; f.castShadow = true; c.add(f); c.position.set(x, 0, -3); cenas[6].add(c); return c; });
  const poeira = Array.from({ length: 16 }, (_, i) => { const s = new THREE.Mesh(new THREE.SphereGeometry(0.4 + rnd(i) * 0.5, 10, 8), new THREE.MeshBasicMaterial({ color: "#d9cbb0", transparent: true, opacity: 0, depthWrite: false })); cenas[6].add(s); return s; });
  const z6 = ze(6, toga, 0, 1.6, 0.2);
  // 7: caravelas
  { const g = chao(7, "#e8d9a8", 400, 20); const mar = caixa(g, mat("#2f78c4", { roughness: 0.25, metalness: 0.1 }), 400, 0.3, 200, 0, -0.35, -110); mar.castShadow = false; }
  const navio = () => {
    const n = new THREE.Group();
    const casco = new THREE.Mesh(new THREE.SphereGeometry(2.4, 20, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), mat("#7a4a2b")); casco.scale.set(1.9, 1, 0.8); casco.rotation.x = Math.PI; casco.position.y = 1.1; casco.castShadow = true; n.add(casco);
    [-1.6, 0.4, 2.4].forEach((x, i) => {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 5 + (i === 1 ? 1.2 : 0), 8), mat("#4a2f1b")); m.position.set(x, 3.8, 0); n.add(m);
      caixa(n, mat("#f4ecd2", { roughness: 0.9 }), 0.06, 2.8 + (i === 1 ? 0.6 : 0), 2.8, x + 0.1, 4.2 + (i === 1 ? 0.4 : 0), 0);
      caixa(n, mat("#c0392b"), 0.07, 1.2, 0.3, x + 0.14, 4.4, 0);
    });
    return n;
  };
  const nav = [navio(), navio()]; nav[0].position.set(0, 0, -8); nav[1].position.set(14, 0, -16); nav[1].scale.setScalar(0.8); nav.forEach((n) => cenas[7].add(n));
  const z7 = ze(7, { roupa: "#8a5a3a", calca: "#5a3b22" }, -0.6, 2.4, 0.5);
  // 8: independência (colina e bandeira)
  { const g = chao(8, "#9fd78a", 400, 90); const col = new THREE.Mesh(new THREE.SphereGeometry(10, 28, 14), mat("#7fc46a", { roughness: 1 })); col.scale.set(1.6, 0.5, 1); col.position.set(0, -2.2, -2); col.receiveShadow = true; g.add(col);
    caixa(g, mat("#d9d9d9", { metalness: 0.6 }), 0.1, 6, 0.1, 3.4, 5.6, -1); }
  const bd = bandeiraBR(); bd.raiz.position.set(5.6, 7.2, -1); bd.raiz.scale.setScalar(0.7); cenas[8].add(bd.raiz);
  const z8 = ze(8, { roupa: "#2e5aa8", calca: "#f2f2f2", chapeu: "fedora", corChapeu: "#3a2a1a" }, 0, 1.4, 0.2); z8.raiz.position.y = 2.7;
  // 9: hoje, cofre vazio
  { const g = chao(9, "#b8b8b8", 400, 80); const cores = ["#9fb4d6", "#c7b6d9", "#e0c9a6", "#a9cdbb", "#d7a9a9"];
    for (let i = 0; i < 9; i++) { const h = 8 + rnd(i * 3 + 9) * 16; const b = caixa(g, mat(cores[i % 5], { roughness: 0.7 }), 6, h, 6, -28 + i * 7, h / 2, -14); for (let j = 0; j < Math.floor(h / 2.2); j++) caixa(g, mat("#2b3a55", { roughness: 0.2 }), 4.6, 0.9, 0.1, b.position.x, 1.6 + j * 2.2, -10.95); }
    caixa(g, mat("#6e7682", { metalness: 0.7, roughness: 0.35 }), 2.4, 2.4, 1.8, 2.4, 1.2, -0.6);
    const porta = caixa(g, mat("#8a93a0", { metalness: 0.7, roughness: 0.3 }), 0.15, 2.0, 1.6, 3.7, 1.2, 0.5); porta.rotation.y = -1.1;
    const q = placa(1.8, 0.9, [["R$ 0", 0.62, "#ff5a4a"]], "#10141c"); q.raiz.position.set(2.2, 1.3, 0.35); g.add(q.raiz); }
  const z9 = ze(9, boneZ, -0.2, 1.8, 0.4);
  // 11: relógio (mil por hora)
  { const g = chao(11, "#cdbf9c", 60, 40); parede(g);
    const aro = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.4, 0.3, 40), mat("#3a2f22")); aro.rotation.x = Math.PI / 2; aro.position.set(1.6, 3.4, -1.5); g.add(aro);
    const rosto = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, 0.34, 40), mat("#fffaf0")); rosto.rotation.x = Math.PI / 2; rosto.position.set(1.6, 3.4, -1.5); g.add(rosto);
    for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; const t = caixa(g, mat("#222"), 0.12, i % 3 ? 0.3 : 0.5, 0.05, 1.6 + Math.sin(a) * 1.85, 3.4 + Math.cos(a) * 1.85, -1.3); t.rotation.z = -a; } }
  const ponteiro = new THREE.Group(); ponteiro.position.set(1.6, 3.4, -1.28); cenas[11].add(ponteiro); caixa(ponteiro, mat("#d9342b"), 0.1, 1.7, 0.05, 0, 0.85, 0);
  const pontH = new THREE.Group(); pontH.position.set(1.6, 3.4, -1.3); cenas[11].add(pontH); caixa(pontH, mat("#222"), 0.16, 1.1, 0.05, 0, 0.55, 0);
  const z11 = ze(11, boneZ, -1.6, 1.4, 0.5);

  aplicarVisual3d(raiz, { alvo: [0, 1.5, 0], sol: [-12, 20, 14], area: 40 });
  const atualizar = (t: number, _cam: THREE.Camera) => {
    const k = cenaEm(t); const ox = X(k); const u = t - CENAS[k];
    cenas.forEach((g, i) => { g.visible = i === k; });
    sol.target.position.set(ox, 1, 0); sol.position.set(ox - 12, 20, 14);
    const resp = { t };
    if (k === 0) z0.aplicar({ ...resp, emocao: "feliz", bracoD: -2.2 * liso(u, 0.4, 1.0) + 0.2 * Math.sin(t * 5), olharX: 0.4, boca: u < 3 ? 0.5 * Math.abs(Math.sin(t * 14)) : 0 });
    if (k === 1) z1.aplicar({ ...resp, emocao: "pensando", olharX: -0.3, olharY: 0.3, bracoD: -1.6, boca: u > 2 ? 0.5 * Math.abs(Math.sin(t * 14)) : 0 });
    if (k === 2) z2.aplicar({ ...resp, emocao: u < 2.3 ? "pensando" : "surpreso", olharX: -0.3, pulo: u > 2.4 ? Math.max(0, Math.sin((u - 2.4) * 8)) * 0.15 : 0, boca: u > 2.4 ? 0.6 : 0 });
    if (k === 3) {
      z3.aplicar({ ...resp, emocao: "surpreso", olharY: 0.5 });
      folhas.forEach(({ f, i }) => { const y = ((((rnd(i) * 14 - u * (5 + rnd(i + 2) * 3)) % 14) + 14) % 14) - 0.5; f.position.set(-4 + rnd(i + 7) * 8, y, -1.5 + rnd(i + 9) * 4); f.rotation.set(0.6 + t * (1 + rnd(i)), t * 0.7 + i, 0); });
    }
    if (k === 4) z4.aplicar({ ...resp, emocao: "feliz", olharX: 0.3, bracoE: -1.4 * liso(u, 0.5, 1.2), boca: u < 2.2 ? 0.3 * Math.abs(Math.sin(t * 12)) : 0 });
    if (k === 5) {
      z5.aplicar({ ...resp, andar: 1, fase: t * 6, emocao: "feliz" });
      arvores5.forEach((a, i) => { a.position.x = ((((i * 6 - u * 9) % 84) + 84) % 84) - 42; });
      moedas.forEach((m, i) => { const s = ((u * 1.6 + i / 12) % 1); m.position.set(0.3 + s * 5, 1.5 + Math.sin(s * Math.PI) * 1.8 - s * 1.2, 1.4 + (i % 3 - 1) * 0.4); m.rotation.z = t * 8 + i; });
    }
    if (k === 6) {
      z6.aplicar({ ...resp, emocao: "surpreso", olharY: 0.4, olharX: 0.2 });
      colunasQ.forEach((c, i) => { c.rotation.z = liso(u, 0.5 + i * 0.3, 1.5 + i * 0.3) * (i % 2 ? -1.3 : 1.3); });
      poeira.forEach((s, i) => { const v = liso(u, 0.7 + (i % 4) * 0.2, 2.6); s.position.set(-6 + rnd(i) * 12, 0.5 + v * (1.5 + rnd(i + 1) * 2), -3 + rnd(i + 2) * 3); s.scale.setScalar(0.3 + v * 1.6); (s.material as THREE.MeshBasicMaterial).opacity = v > 0 ? 0.4 * (1 - v) : 0; });
    }
    if (k === 7) {
      z7.aplicar({ ...resp, emocao: "surpreso", olharX: 0.6, bracoD: -2.4 * liso(u, 0.4, 0.9) + 0.15 * Math.sin(t * 7) });
      nav.forEach((n, i) => { n.position.x = (i ? 14 : 0) - 14 + u * (i ? 1.3 : 1.8); n.position.y = 0.15 * Math.sin(t * 1.6 + i); n.rotation.z = 0.04 * Math.sin(t * 1.3 + i); });
    }
    if (k === 8) {
      z8.aplicar({ ...resp, emocao: "feliz", bracoD: -2.8 + 0.3 * Math.sin(t * 6), bracoE: -2.8 + 0.3 * Math.sin(t * 6 + 1), olharY: 0.3, pulo: Math.max(0, Math.sin(u * 6)) * 0.12 });
      bd.raiz.rotation.y = 0.12 * Math.sin(t * 3);
    }
    if (k === 9) z9.aplicar({ ...resp, emocao: u < 1.6 ? "surpreso" : "triste", olharX: 0.6, boca: u < 1.6 ? 0.5 : 0 });
    if (k === 10) z10.aplicar({ ...resp, emocao: u > 4.6 ? "pensando" : "surpreso", olharX: 0.5, bracoD: u > 3.5 ? -1.6 : 0, boca: u > 3.5 ? 0.5 * Math.abs(Math.sin(t * 14)) : 0 });
    if (k === 11) { z11.aplicar({ ...resp, emocao: "pensando", olharX: 0.6, olharY: 0.4, bracoD: -1.4 }); ponteiro.rotation.z = -u * 4; pontH.rotation.z = -u * 0.33; }
  };
  return { raiz, atualizar };
};
