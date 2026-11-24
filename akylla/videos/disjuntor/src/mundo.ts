import * as THREE from "three";
import { criarBoneco, criarQuadro, type Pose } from "../../../base/kit/boneco3d";
import { liso } from "../../../base/mat";
import { aplicarVisual3d } from "../../../base/visual3d";
import { CENAS, cenaEm, tw } from "./tempo";

// Disjuntor, formato "história com gente". Cada cena é um grupo longe dos outros (x = 400·k); só a da vez fica visível.
// Tudo deriva de t (a narração marca os momentos com tw("palavra")).
export const X = (k: number) => k * 400;
const mat = (cor: string, o: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color: cor, roughness: 0.6, ...o });
const caixa = (pai: THREE.Object3D, m: THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number) => {
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); pai.add(b); return b;
};
const cil = (pai: THREE.Object3D, m: THREE.Material, r: number, h: number, x: number, y: number, z: number, rz = 0) => {
  const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 20), m); c.position.set(x, y, z); c.rotation.z = rz; pai.add(c); return c;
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
type Pts = ReturnType<typeof pontos>;
// Chamas subindo de (x,y,z) com largura w; `v` = intensidade 0..1 (0 esconde)
const chamas = (f: Pts, t: number, x: number, y: number, z: number, w: number, v: number) => {
  for (let i = 0; i < f.n; i++) {
    const u = (t * 1.3 + rnd(i)) % 1;
    f.p.setXYZ(i, v > 0.02 ? x + (rnd(i * 3) - 0.5) * w * (1 - u * 0.6) : 0, v > 0.02 ? y + u * w * 1.4 * v : -80, z + (rnd(i * 7) - 0.5) * 0.4);
    f.c.setXYZ(i, 1, 0.75 - u * 0.55, 0.2 - u * 0.2);
  }
  f.p.needsUpdate = f.c.needsUpdate = true;
};
const faiscas = (f: Pts, t: number, x: number, y: number, z: number, forca: number, seed = 0) => {
  for (let i = 0; i < f.n; i++) {
    const u = (t * 3.2 + rnd(i + seed)) % 1, a = rnd(i * 3 + seed) * Math.PI * 2, r = u * forca * (0.4 + rnd(i * 5));
    f.p.setXYZ(i, forca > 0.01 ? x + Math.cos(a) * r : 0, forca > 0.01 ? y + Math.abs(Math.sin(a)) * r - u * u * forca * 0.5 : -80, z + rnd(i * 9) * 0.8);
    f.c.setXYZ(i, 1, 0.85 - u * 0.4, 0.45 - u * 0.4);
  }
  f.p.needsUpdate = f.c.needsUpdate = true;
};

// ---------- peças ----------
const FIO = mat("#ff9b3d", { emissive: new THREE.Color("#000000") });
// Fusível de porcelana com o fio fino dentro; `aberto` (0..1) derrete o fio
const criarFusivel = (esc = 1) => {
  const g = new THREE.Group();
  const porc = mat("#ece3d2", { roughness: 0.35 });
  cil(g, porc, 0.5, 1.3, 0, 0.75, 0); cil(g, mat("#b08a4a", { metalness: 0.8, roughness: 0.3 }), 0.54, 0.3, 0, 1.55, 0); cil(g, mat("#b08a4a", { metalness: 0.8 }), 0.4, 0.2, 0, 0.1, 0);
  const jan = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.7, 0.05), new THREE.MeshStandardMaterial({ color: "#a8c8e0", transparent: true, opacity: 0.45, roughness: 0.1 })); jan.position.set(0, 0.8, 0.5); g.add(jan);
  const fioA = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.7, 8), FIO.clone()); fioA.position.set(0, 0.8, 0.46); g.add(fioA);
  const fioB = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.3, 8), FIO.clone()); fioB.position.set(0, 0.8, 0.46); fioB.visible = false; g.add(fioB);
  const luz = new THREE.PointLight("#ff8a3c", 0, 5, 1.6); luz.position.set(0, 0.8, 1.2); g.add(luz);
  const set = (calor: number, aberto: number) => {
    const m = fioA.material as THREE.MeshStandardMaterial;
    m.emissive.setRGB(calor * 1.6, calor * (0.35 + calor * 0.5), calor * calor * 0.4); m.color.set(aberto > 0.5 ? "#2a2522" : "#ff9b3d");
    fioA.scale.y = aberto > 0.5 ? 0.38 : 1; fioA.position.y = aberto > 0.5 ? 0.97 : 0.8; fioB.visible = aberto > 0.5; fioB.position.y = 0.62;
    (fioB.material as THREE.MeshStandardMaterial).color.set("#2a2522"); fioB.scale.y = 0.55;
    luz.intensity = aberto > 0.5 ? 0 : calor * 14;
  };
  g.scale.setScalar(esc);
  return { g, set };
};
// Disjuntor visto de fora: caixa branca, alavanca preta (ligada = para cima)
const criarDisjuntorFora = (esc = 1) => {
  const g = new THREE.Group();
  caixa(g, mat("#f1f3f6", { roughness: 0.4 }), 0.9, 2.6, 0.8, 0, 1.3, 0);
  caixa(g, mat("#d5d9df"), 0.96, 0.18, 0.84, 0, 0.1, 0); caixa(g, mat("#d5d9df"), 0.96, 0.18, 0.84, 0, 2.5, 0);
  caixa(g, mat("#2b2f36"), 0.62, 0.9, 0.12, 0, 1.3, 0.43);
  const alav = new THREE.Group(); alav.position.set(0, 1.3, 0.5); g.add(alav);
  caixa(alav, mat("#14161a", { roughness: 0.3 }), 0.34, 0.55, 0.22, 0, 0, 0.1);
  const rot = criarQuadro(0.7, 0.4, (c, W, H) => { c.fillStyle = "#ffffff"; c.fillRect(0, 0, W, H); c.fillStyle = "#1c2230"; c.font = `bold ${H * 0.7}px Arial`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("C16", W / 2, H / 2); }, "#f1f3f6", 256);
  rot.raiz.position.set(0, 0.55, 0.45); rot.raiz.scale.set(0.8, 0.8, 1); g.add(rot.raiz);
  const tampa = new THREE.Mesh(new THREE.BoxGeometry(0.92, 2.62, 0.1), new THREE.MeshStandardMaterial({ color: "#f1f3f6", roughness: 0.4 })); tampa.position.set(0, 1.3, 0.45); tampa.visible = false; g.add(tampa);
  const ligado = (u: number) => { alav.rotation.x = -0.45 + (1 - u) * 0.9; }; // u=1 ligado (alavanca sobe)
  g.scale.setScalar(esc); ligado(1);
  return { g, ligado, tampa };
};
// Por dentro: bobina + êmbolo (ímã), lâmina bimetálica, trava, contato, corrente de pontos
const criarInterior = () => {
  const g = new THREE.Group();
  const cobre = mat("#c8782f", { metalness: 0.9, roughness: 0.3 }), prata = mat("#d7dbe0", { metalness: 0.9, roughness: 0.25 }), aco = mat("#8a9099", { metalness: 0.8, roughness: 0.35 }), latao = mat("#d9a441", { metalness: 0.8, roughness: 0.35 });
  caixa(g, mat("#eceff3", { roughness: 0.5 }), 6.6, 5, 0.3, 0, 0.3, -0.6);
  caixa(g, mat("#dfe3e8"), 6.6, 0.25, 1.0, 0, 2.9, -0.15); caixa(g, mat("#dfe3e8"), 6.6, 0.25, 1.0, 0, -2.3, -0.15);
  caixa(g, prata, 0.9, 0.9, 0.7, -3.0, 1.0, 0); caixa(g, prata, 0.9, 0.9, 0.7, 3.0, 1.4, 0);
  caixa(g, cobre, 1.4, 0.22, 0.22, -4.0, 1.0, 0); caixa(g, cobre, 1.4, 0.22, 0.22, 4.0, 1.4, 0);
  const bob = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 1.5, 24), mat("#7a3f12", { roughness: 0.5 })); bob.rotation.z = Math.PI / 2; bob.position.set(-1.55, 1.0, 0); g.add(bob);
  for (let i = 0; i < 7; i++) { const e = new THREE.Mesh(new THREE.TorusGeometry(0.57, 0.07, 8, 24), cobre); e.rotation.y = Math.PI / 2; e.position.set(-2.2 + i * 0.22, 1.0, 0); g.add(e); }
  const aneis = [0, 1, 2].map((i) => { const a = new THREE.Mesh(new THREE.TorusGeometry(0.8 + i * 0.35, 0.05, 8, 32), new THREE.MeshBasicMaterial({ color: "#5ad1ff", transparent: true, opacity: 0 })); a.rotation.y = Math.PI / 2; a.position.set(-1.55, 1.0, 0); g.add(a); return a; });
  const embolo = new THREE.Group(); embolo.position.set(-1.0, 1.0, 0); g.add(embolo);
  cil(embolo, aco, 0.28, 1.4, 0, 0, 0, Math.PI / 2); cil(embolo, mat("#e24a4a", { metalness: 0.5 }), 0.3, 0.3, 0.55, 0, 0, Math.PI / 2);
  const trava = new THREE.Group(); trava.position.set(0.3, 2.1, 0); g.add(trava);
  caixa(trava, mat("#2b2f36", { metalness: 0.4 }), 0.24, 1.7, 0.4, 0, -0.85, 0); caixa(trava, mat("#e24a4a"), 0.5, 0.18, 0.42, 0, -1.7, 0);
  const braco = new THREE.Group(); braco.position.set(0.4, -1.0, 0); g.add(braco);
  caixa(braco, prata, 1.3, 0.18, 0.34, -0.6, 0, 0); cil(braco, mat("#f4f4f4", { metalness: 1, roughness: 0.15 }), 0.14, 0.3, -1.25, -0.1, 0, Math.PI / 2); caixa(braco, mat("#6b6f78"), 0.08, 1.4, 0.1, -0.2, 0.72, 0);
  cil(g, mat("#f4f4f4", { metalness: 1, roughness: 0.15 }), 0.14, 0.3, -0.85, -1.22, 0, Math.PI / 2);
  caixa(g, aco, 0.5, 0.3, 0.5, 1.3, -1.55, 0);
  const mAco = aco.clone(), mLatao = latao.clone();
  const segs: THREE.Group[] = []; let pai: THREE.Object3D = g, y0 = -1.4;
  for (let i = 0; i < 8; i++) {
    const s = new THREE.Group(); s.position.set(i === 0 ? 1.3 : 0, i === 0 ? y0 : 0.35, 0); pai.add(s); pai = s; segs.push(s);
    caixa(s, mAco, 0.11, 0.37, 0.5, -0.055, 0.175, 0); caixa(s, mLatao, 0.11, 0.37, 0.5, 0.055, 0.175, 0);
  }
  const alav = new THREE.Group(); alav.position.set(-0.2, 2.9, 0); g.add(alav); caixa(alav, mat("#14161a"), 0.34, 0.9, 0.3, 0, 0.4, 0);
  const P: [number, number][] = [[-3, 1], [-0.8, 1], [-0.8, -1.2], [0.4, -1.0], [1.3, -1.3], [1.3, 1.4], [3, 1.4]];
  const acum = [0]; P.forEach((p, i) => { if (i) acum.push(acum[i - 1] + Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1])); });
  const total = acum[acum.length - 1], corte = acum[2];
  const corr = pontos(130, 0.26); g.add(corr.o);
  const luz = new THREE.PointLight("#5ad1ff", 0, 8, 1.5); luz.position.set(-1.5, 1.0, 2); g.add(luz);
  const atualizar = (t: number, p: { calor: number; entorta: number; ima: number; disparo: number; corrente: number; sentido?: number }) => {
    const heat = p.calor;
    [mAco, mLatao].forEach((m) => { m.emissive.setRGB(heat * 1.4, heat * heat * 0.45, 0); });
    segs.forEach((s) => { s.rotation.z = p.entorta * 0.12; });
    (segs[0].children[0] as THREE.Mesh).material = mAco; segs.forEach((s) => { (s.children[0] as THREE.Mesh).material = mAco; (s.children[1] as THREE.Mesh).material = mLatao; });
    embolo.position.x = -1.0 + p.ima * 0.75;
    aneis.forEach((a, i) => { const m = a.material as THREE.MeshBasicMaterial; m.opacity = p.ima * 0.7 * (0.6 + 0.4 * Math.sin(t * 22 - i * 2)); a.scale.setScalar(1 + ((t * 2.5 + i / 3) % 1) * 0.25 * p.ima); });
    const sg = p.sentido ?? -1;
    trava.rotation.z = p.disparo * 0.75 * sg; braco.rotation.z = -p.disparo * 0.55; alav.rotation.z = -0.3 + p.disparo * 0.6;
    luz.intensity = p.ima * 30 + p.corrente * 4;
    corr.m.size = 0.2 + p.corrente * 0.16 + p.ima * 0.14;
    for (let i = 0; i < corr.n; i++) {
      const s = (((i / corr.n + t * (0.25 + p.corrente * 0.5 + p.ima * 1.2)) % 1) + 1) % 1 * total;
      const oculto = p.disparo > 0.5 && s > corte || p.corrente <= 0.01;
      let k = 1; while (k < acum.length - 1 && acum[k] < s) k++;
      const u = (s - acum[k - 1]) / (acum[k] - acum[k - 1]);
      corr.p.setXYZ(i, oculto ? 0 : P[k - 1][0] + (P[k][0] - P[k - 1][0]) * u, oculto ? -90 : P[k - 1][1] + (P[k][1] - P[k - 1][1]) * u, 0.4);
      const q = Math.min(1, p.ima + p.corrente * 0.4);
      corr.c.setXYZ(i, 0.3 + q * 0.7, 0.8 + q * 0.2, 1);
    }
    corr.p.needsUpdate = corr.c.needsUpdate = true;
  };
  return { g, atualizar };
};
const casa = (cor = "#e8d6b0") => {
  const g = new THREE.Group();
  caixa(g, mat(cor), 9, 5, 6, 0, 2.5, 0);
  const t = new THREE.Mesh(new THREE.ConeGeometry(7.2, 3.2, 4), mat("#a8442e")); t.position.y = 6.6; t.rotation.y = Math.PI / 4; t.scale.z = 0.85; g.add(t);
  const luz = new THREE.MeshBasicMaterial({ color: "#ffd38a" });
  [[-2.6, 3], [2.6, 3]].forEach(([x, y]) => caixa(g, luz, 1.6, 1.6, 0.1, x, y, 3.05));
  caixa(g, mat("#6b4a2b"), 1.4, 2.6, 0.1, 0, 1.3, 3.05);
  return { g, luz };
};
const sala = (g: THREE.Object3D, parede: string, chao: string) => {
  caixa(g, mat(chao, { roughness: 0.9 }), 60, 0.2, 40, 0, -0.1, 0);
  caixa(g, mat(parede), 60, 16, 0.3, 0, 8, -6);
};
const lampada = (pai: THREE.Object3D, x: number, y: number, z: number) => {
  const g = new THREE.Group(); g.position.set(x, y, z); pai.add(g);
  caixa(g, mat("#222"), 0.04, 2.4, 0.04, 0, 1.4, 0);
  const bulbo = new THREE.Mesh(new THREE.SphereGeometry(0.34, 16, 12), new THREE.MeshBasicMaterial({ color: "#fff1a8" })); g.add(bulbo);
  const luz = new THREE.PointLight("#ffd9a0", 0, 40, 1.4); luz.position.set(0, -0.2, 0.5); g.add(luz);
  const set = (u: number) => { (bulbo.material as THREE.MeshBasicMaterial).color.set(u > 0.02 ? "#fff1a8" : "#4a443a"); luz.intensity = u * 35; };
  return { g, set, luz };
};
const painelLuz = (pai: THREE.Object3D, x: number, y: number, z: number, esc = 1, qtd = 4) => {
  const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(esc); pai.add(g);
  caixa(g, mat("#9aa1ab", { metalness: 0.4 }), qtd * 1.15 + 0.7, 3.6, 0.35, 0, 0, -0.1); caixa(g, mat("#6e757f"), qtd * 1.15 + 0.4, 3.2, 0.1, 0, 0, 0.08);
  const ds = Array.from({ length: qtd }, (_, i) => { const d = criarDisjuntorFora(0.95); d.g.position.set(-((qtd - 1) * 1.15) / 2 + i * 1.15, -1.25, 0.1); g.add(d.g); return d; });
  return { g, ds };
};
const boneco = (tipo: "stotz" | "schachtner" | "morador" | "dona") => criarBoneco(tipo === "stotz"
  ? { pele: "#f0c8a8", roupa: "#6a5d4d", roupa2: "#3d3a36", calca: "#3d4049", sapato: "#2a201a", cabelo: "#4a3a2a", chapeu: "fedora", corChapeu: "#5a4a38", bigode: "#4a3a2a", gravata: "#7a2b2b" }
  : tipo === "schachtner" ? { pele: "#e8b89a", roupa: "#4d5b6e", roupa2: "#2f3846", calca: "#2f3846", sapato: "#1f1a16", cabelo: "#2a2a30", oculos: true, gravata: "#c9a13a" }
  : tipo === "morador" ? { pele: "#a86d48", roupa: "#2f7fd0", calca: "#3b3f4a", cabelo: "#2a1d18", chapeu: "bone", corChapeu: "#e24a4a" }
  : { pele: "#c98a5e", roupa: "#d0547a", calca: "#3b3f4a", cabelo: "#3a2a22" });

export const construirMundo = () => {
  const raiz = new THREE.Group();
  const cenas: THREE.Group[] = CENAS.map((_, k) => { const g = new THREE.Group(); g.position.x = X(k); raiz.add(g); return g; });
  const hemi = new THREE.HemisphereLight("#dfe8ff", "#3a3040", 1.2);
  const sol = new THREE.DirectionalLight("#fff2dc", 2.4);
  sol.castShadow = true;
  raiz.add(hemi, sol, sol.target);

  // ---------- 0 e 17: quarto de 1924 (fusível) e quarto moderno (alavanca) ----------
  const quarto = (k: number, moderno: boolean) => {
    const g = cenas[k]; sala(g, moderno ? "#c9d4c4" : "#8c7b66", moderno ? "#a88a64" : "#6b5238");
    const lamp = lampada(g, 0, 6.2, -1);
    const b = boneco("stotz"); b.raiz.position.set(2.6, 0, 1.2); g.add(b.raiz);
    let fus = null as ReturnType<typeof criarFusivel> | null, pn = null as ReturnType<typeof painelLuz> | null;
    if (!moderno) {
      caixa(g, mat("#6b4a2b"), 4.2, 3.4, 0.2, -3.2, 3.6, -5.7); [0, 1, 2].forEach((i) => { const f = criarFusivel(0.8); f.g.position.set(-4.4 + i * 1.2, 2.9, -5.3); g.add(f.g); if (i === 1) fus = f; });
      const mao = criarFusivel(0.55); mao.g.position.set(3.4, 1.9, 2.0); g.add(mao.g);
      return { g, lamp, b, fus, mao, pn };
    }
    pn = painelLuz(g, -3.4, 4.0, -5.4, 1.1, 4);
    return { g, lamp, b, fus, mao: null, pn };
  };
  const q0 = quarto(0, false), q17 = quarto(17, true);

  // ---------- 1: fábrica Stotz em Mannheim ----------
  const g1 = cenas[1]; sala(g1, "#5e6a74", "#7d8288");
  const placa = criarQuadro(8, 1.8, (c, W, H) => { c.fillStyle = "#1f2a38"; c.fillRect(0, 0, W, H); c.fillStyle = "#ffd23f"; c.font = `bold ${H * 0.42}px Arial`; c.textAlign = "center"; c.fillText("STOTZ & CIE", W / 2, H * 0.48); c.fillStyle = "#fff"; c.font = `${H * 0.26}px Arial`; c.fillText("MANNHEIM · 1924", W / 2, H * 0.83); }, "#d9dde2");
  placa.raiz.position.set(0, 10, -5.7); g1.add(placa.raiz);
  caixa(g1, mat("#7a5232"), 7, 0.3, 2.4, 0, 1.5, -2); [-3.2, 3.2].forEach((x) => caixa(g1, mat("#5a3c24"), 0.3, 1.5, 2.2, x, 0.75, -2));
  for (let i = 0; i < 6; i++) caixa(g1, mat(["#c9d0da", "#b04848", "#3d6ad9", "#e0c27a", "#8a9099", "#2f3846"][i]), 0.6, 0.5 + rnd(i) * 0.5, 0.6, -2.6 + i * 1.05, 2 + rnd(i) * 0.2, -2);
  [-9, 9].forEach((x, i) => { caixa(g1, mat(i ? "#4a5560" : "#6a4a3a"), 3, 5, 2.5, x, 2.5, -4); });
  const stotz1 = boneco("stotz"), scha1 = boneco("schachtner");
  stotz1.raiz.position.set(-1.6, 0, 1.4); scha1.raiz.position.set(1.8, 0, 1.4); g1.add(stotz1.raiz, scha1.raiz);

  // ---------- 2, 3: casa com fusível; o fio derrete ----------
  const ca = (k: number) => {
    const g = cenas[k]; sala(g, "#9fc4e8", "#6f9a58");
    const c = casa(); c.g.position.set(-30, 0, -2); g.add(c.g);
    const f = criarFusivel(2.4); f.g.position.set(0, 0, 0); g.add(f.g);
    caixa(g, mat("#6b4a2b"), 5, 5.6, 0.3, 0, 2.6, -0.6);
    const fa = pontos(150, 0.2); g.add(fa.o);
    return { g, c, f, fa };
  };
  const c2 = ca(2), c3 = ca(3);

  // ---------- 4: lixo de fusíveis ----------
  const g4 = cenas[4]; sala(g4, "#a39a8c", "#6a625a");
  const lata = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.2, 2.6, 20, 1, true), mat("#7c838c", { metalness: 0.6, side: THREE.DoubleSide })); lata.position.set(0, 1.3, 0); g4.add(lata);
  for (let i = 0; i < 26; i++) { const f = criarFusivel(0.7); f.g.position.set(-0.9 + rnd(i) * 1.8, 1.4 + rnd(i * 2) * 1.0, -0.6 + rnd(i * 3) * 1.2); f.g.rotation.set((rnd(i * 4) - 0.5) * 1.6, rnd(i * 5) * 6, (rnd(i * 6) - 0.5) * 1.6); f.set(0, 1); g4.add(f.g); }
  const stotz4 = boneco("stotz"); stotz4.raiz.position.set(2.8, 0, 1.6); stotz4.raiz.rotation.y = -0.5; g4.add(stotz4.raiz);
  const queimado4 = criarFusivel(1.1); queimado4.set(0, 1); queimado4.g.position.set(-2.4, 0.2, 2.0); g4.add(queimado4.g);

  // ---------- 5: lousa da ideia ----------
  const g5 = cenas[5]; sala(g5, "#b9c2b0", "#7a6a56");
  const lousa = criarQuadro(7, 3.8, (c, W, H) => {
    c.fillStyle = "#26372d"; c.fillRect(0, 0, W, H); c.fillStyle = "#e8efe8"; c.strokeStyle = "#e8efe8"; c.lineWidth = 7; c.textAlign = "center";
    c.font = `bold ${H * 0.13}px Arial`; c.fillText("FUSÍVEL = 1 USO ✗", W / 2, H * 0.22);
    c.fillStyle = "#ffd23f"; c.fillText("E SE RELIGASSE?", W / 2, H * 0.45);
    c.strokeStyle = "#ffd23f"; c.beginPath(); c.moveTo(W * 0.2, H * 0.78); c.bezierCurveTo(W * 0.3, H * 0.55, W * 0.4, H * 0.95, W * 0.5, H * 0.7); c.stroke();
    c.beginPath(); c.arc(W * 0.7, H * 0.72, H * 0.1, 0, Math.PI * 2); c.stroke(); for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(W * 0.64, H * 0.72 + i * 12); c.lineTo(W * 0.76, H * 0.72 + i * 12); c.stroke(); }
  });
  lousa.raiz.position.set(0, 5.4, -5.6); g5.add(lousa.raiz);
  const stotz5 = boneco("stotz"), scha5 = boneco("schachtner");
  stotz5.raiz.position.set(-1.7, 0, 1.2); scha5.raiz.position.set(1.7, 0, 1.2); g5.add(stotz5.raiz, scha5.raiz);
  const ideia = new THREE.Group(); ideia.position.set(-1.7, 4.4, 1.2); g5.add(ideia);
  const bul = new THREE.Mesh(new THREE.SphereGeometry(0.5, 18, 14), new THREE.MeshBasicMaterial({ color: "#fff1a8" })); ideia.add(bul); cil(ideia, mat("#9aa0a6", { metalness: 0.8 }), 0.22, 0.3, 0, -0.55, 0);
  const luzIdeia = new THREE.PointLight("#ffe38a", 0, 14, 1.5); luzIdeia.position.set(0, 0, 0.8); ideia.add(luzIdeia);

  // ---------- 6: patente ----------
  const g6 = cenas[6]; sala(g6, "#5a4632", "#4a3a2a");
  const planta = criarQuadro(6.4, 8, (c, W, H) => {
    c.fillStyle = "#1d4f9c"; c.fillRect(0, 0, W, H); c.strokeStyle = "rgba(255,255,255,.18)"; c.lineWidth = 2;
    for (let x = 0; x < W; x += W / 24) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); }
    for (let y = 0; y < H; y += W / 24) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
    c.strokeStyle = "#ffffff"; c.lineWidth = 7; c.fillStyle = "#ffffff"; c.textAlign = "center";
    c.font = `bold ${W * 0.075}px Arial`; c.fillText("PATENTE · 9 NOV 1924", W / 2, H * 0.1);
    c.font = `${W * 0.05}px Arial`; c.fillText("H. STOTZ · H. SCHACHTNER", W / 2, H * 0.155);
    c.strokeRect(W * 0.14, H * 0.28, W * 0.72, H * 0.34);
    c.beginPath(); c.moveTo(W * 0.62, H * 0.58); c.bezierCurveTo(W * 0.52, H * 0.5, W * 0.7, H * 0.42, W * 0.6, H * 0.32); c.stroke();
    for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(W * (0.24 + i * 0.045), H * 0.42, W * 0.05, 0, Math.PI * 2); c.stroke(); }
    c.font = `bold ${W * 0.062}px Arial`; c.fillText("DISJUNTOR RELIGÁVEL", W / 2, H * 0.78);
    c.font = `${W * 0.045}px Arial`; c.fillText("lâmina + ímã numa caixa só", W / 2, H * 0.86);
  }, "#3a2a1a");
  planta.raiz.position.set(0, 4.8, 0); planta.raiz.rotation.x = -0.1; g6.add(planta.raiz);
  const carimbo = criarQuadro(3.2, 1.2, (c, W, H) => { c.fillStyle = "#e23a3a"; c.fillRect(0, 0, W, H); c.fillStyle = "#fff"; c.font = `bold ${H * 0.5}px Arial`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("1924", W / 2, H / 2 + 2); }, "#a81e1e", 512);
  g6.add(carimbo.raiz);

  // ---------- 7: quadro de luz moderno; a tampa do disjuntor sai ----------
  const g7 = cenas[7]; sala(g7, "#cfd8d2", "#a88a64");
  const p7 = painelLuz(g7, 0, 4.4, -5.4, 1.6, 4);
  const m7 = boneco("morador"); m7.raiz.position.set(3.4, 0, 0.8); g7.add(m7.raiz);

  // ---------- 8: sobrecarga (chuveiro, forno e ferro no mesmo fio) ----------
  const g8 = cenas[8]; sala(g8, "#e8dcc0", "#b9a88a");
  const tomada = new THREE.Group(); tomada.position.set(0, 1.4, -5.6); g8.add(tomada);
  caixa(tomada, mat("#f4f4f4"), 1.5, 1.0, 0.2, 0, 0, 0); [-0.4, 0, 0.4].forEach((x) => caixa(tomada, mat("#222"), 0.12, 0.3, 0.05, x, 0, 0.13));
  const cabos: { m: THREE.MeshStandardMaterial; c: THREE.Mesh }[] = [];
  const cabo = (x: number, y: number, z: number) => { const cur = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 1.4, -5.4), new THREE.Vector3(x * 0.5, 0.4, -3.5), new THREE.Vector3(x, y, z)]); const m = mat("#2b2b2b", { roughness: 0.5 }); const c = new THREE.Mesh(new THREE.TubeGeometry(cur, 24, 0.07, 8), m); g8.add(c); cabos.push({ m, c }); return c; };
  const chuveiro = new THREE.Group(); chuveiro.position.set(-6.5, 0, -5.2); g8.add(chuveiro); cil(chuveiro, mat("#9aa0a6", { metalness: 0.7 }), 0.12, 6.2, 0, 3.1, 0); cil(chuveiro, mat("#cfd4da", { metalness: 0.8 }), 1.0, 0.5, 0.7, 6.2, 0.2);
  const vapor = pontos(70, 0.5, false); g8.add(vapor.o);
  const forno = new THREE.Group(); forno.position.set(5.6, 0, -3.4); g8.add(forno); caixa(forno, mat("#e8e8ec", { metalness: 0.3 }), 4, 3.6, 3, 0, 1.8, 0); caixa(forno, mat("#2b2220"), 2.8, 1.8, 0.1, 0, 1.6, 1.55); const brasa = caixa(forno, new THREE.MeshBasicMaterial({ color: "#ff7a2a" }), 2.4, 1.4, 0.05, 0, 1.6, 1.6);
  const ferro = new THREE.Group(); ferro.position.set(2.6, 0, 0.6); g8.add(ferro); caixa(ferro, mat("#c9d0da", { metalness: 0.8, roughness: 0.25 }), 1.5, 0.35, 0.9, 0, 0.18, 0); caixa(ferro, mat("#e24a4a"), 0.7, 0.4, 0.5, -0.1, 0.55, 0);
  const pratoFerro = ferro;
  [[-6.5, 5.6, -4.6], [5.6, 1.8, -2.0], [2.6, 0.5, 0.6]].forEach(([x, y, z]) => cabo(x, y, z));
  const m8 = boneco("morador"); m8.raiz.position.set(-1.6, 0, 1.6); g8.add(m8.raiz);

  // ---------- 10: curto na tomada ----------
  const g10 = cenas[10]; sala(g10, "#e0d4bc", "#b09a78");
  caixa(g10, mat("#f4f4f4"), 1.8, 1.2, 0.2, 0, 3.0, -5.7); [-0.35, 0.35].forEach((x) => caixa(g10, mat("#222"), 0.1, 0.34, 0.06, x, 3.0, -5.58));
  const fiosCurto = new THREE.Group(); g10.add(fiosCurto);
  [[-1, "#c62828"], [1, "#1565c0"]].forEach(([s, cor]) => { const cur = new THREE.CatmullRomCurve3([new THREE.Vector3(s as number * 1.8, 0.6, -2.4), new THREE.Vector3(s as number * 0.9, 1.6, -2.3), new THREE.Vector3((s as number) * 0.05, 2.6, -2.2)]); fiosCurto.add(new THREE.Mesh(new THREE.TubeGeometry(cur, 16, 0.09, 8), mat(cor as string))); cil(fiosCurto, mat("#d7a45a", { metalness: 0.9 }), 0.05, 0.4, (s as number) * 0.12, 2.75, -2.2, Math.PI / 2); });
  const fa10 = pontos(220, 0.22); g10.add(fa10.o);
  const flash10 = new THREE.PointLight("#fff2c0", 0, 30, 1.2); flash10.position.set(0, 2.8, -0.8); g10.add(flash10);
  const m10 = boneco("dona"); m10.raiz.position.set(2.8, 0, 2.2); g10.add(m10.raiz);

  // ---------- 9, 11, 12: por dentro ----------
  const in9 = criarInterior(), in11 = criarInterior(), in12 = criarInterior();
  [in9, in11, in12].forEach((x, i) => { x.g.position.set(0, 1.5, 0); cenas[[9, 11, 12][i]].add(x.g); });

  // ---------- 13: Brasil, as barras ----------
  const g13 = cenas[13]; sala(g13, "#bfe0f2", "#78a864");
  const barra = (x: number, h: number, cor: string) => { const b = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1, 3.4), mat(cor, { roughness: 0.4 })); b.position.set(x, 0, 0); g13.add(b); return { b, h }; };
  const b23 = barra(-3, 963 / 1186 * 8.5, "#f0a23a"), b24 = barra(3, 8.5, "#e24a3a");
  const tag = (txt: string, x: number) => { const q = criarQuadro(3, 1.1, (c, W, H) => { c.fillStyle = "#1c2230"; c.fillRect(0, 0, W, H); c.fillStyle = "#fff"; c.font = `bold ${H * 0.6}px Arial`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(txt, W / 2, H / 2); }, "#d9dde2", 512); q.raiz.position.set(x, 0.7, 2.0); g13.add(q.raiz); };
  tag("2023", -3); tag("2024", 3);
  const ch13 = pontos(160, 0.7); g13.add(ch13.o);

  // ---------- 14: quase três por dia ----------
  const g14 = cenas[14]; sala(g14, "#bfe0f2", "#78a864");
  const cs14 = [-9, 0, 9].map((x) => { const c = casa(["#e8d6b0", "#d9b8a0", "#c8d6a8"][(x + 9) / 9]); c.g.position.set(x, 0, -1); g14.add(c.g); return c; });
  const ch14 = cs14.map(() => { const p = pontos(110, 0.8); g14.add(p.o); return p; });
  const relogio = criarQuadro(3.2, 3.2, (c, W, H) => { c.fillStyle = "#fff"; c.fillRect(0, 0, W, H); c.strokeStyle = "#1c2230"; c.lineWidth = 14; c.beginPath(); c.arc(W / 2, H / 2, W * 0.42, 0, Math.PI * 2); c.stroke(); c.fillStyle = "#1c2230"; c.font = `bold ${H * 0.18}px Arial`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("7h30", W / 2, H / 2); }, "#e24a3a", 512);
  relogio.raiz.position.set(0, 9.5, 2.2); g14.add(relogio.raiz);

  // ---------- 15: o disjuntor trabalhando ----------
  const g15 = cenas[15]; sala(g15, "#d7dccc", "#a88a64");
  const lamp15 = lampada(g15, 2.6, 6.4, -1);
  const p15 = painelLuz(g15, -2.6, 4.2, -5.4, 1.5, 4);
  const m15 = boneco("morador"); m15.raiz.position.set(2.2, 0, 1.6); g15.add(m15.raiz);

  // ---------- 16: disjuntor maior, fio esquentando ----------
  const g16 = cenas[16]; sala(g16, "#cfd0c6", "#a88a64");
  painelLuz(g16, -1.2, 4.4, -5.4, 1.6, 3);
  const grande = criarDisjuntorFora(1.5); grande.g.position.set(4.0, 0.2, -5.0); g16.add(grande.g);
  const fio16 = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(-4, 2.4, -5.0), new THREE.Vector3(-4, 1.0, -5.0), new THREE.Vector3(-1, 0.4, -4.9), new THREE.Vector3(6, 0.4, -4.9)]), 30, 0.08, 8), mat("#2b2b2b")); g16.add(fio16);
  const ch16 = pontos(150, 0.75); g16.add(ch16.o);
  const m16 = boneco("morador"); m16.raiz.position.set(0.4, 0, 1.6); g16.add(m16.raiz);
  const luz16 = new THREE.PointLight("#ff8a3c", 0, 30, 1.4); luz16.position.set(3, 2, -3); g16.add(luz16);

  aplicarVisual3d(raiz, { alvo: [0, 1.5, 0], sol: [-12, 20, 14], area: 22 });

  // ================= animação =================
  const T = { chuveiro: tw("chuveiro"), forno: tw("forno"), ferro: tw("ferro"), esq: tw("esquenta"), entorta: tw("entorta"), desarma1: tw("desarma", 0), curto: tw("curto"), derrete: tw("derretia"), apaga: tw("apagava"), lixo: tw("lixo"), explode: tw("explode"), puxa: tw("puxa"), desarma2: tw("desarma", 1), idea: tw("voltar"), patente: tw("patente"), caixa: tw("caixa"), fogo: tw("fogo"), desarma3: tw("desarma", 2), alavanca: tw("alavanca"), brasil: tw("Brasil"), tres: tw("três"), maior: tw("maior") };
  const atualizar = (t: number, cam: THREE.Camera) => {
    const k = cenaEm(t);
    cenas.forEach((g, i) => { g.visible = i === k; });
    const ox = X(k), u = t - CENAS[k];
    sol.target.position.set(ox, 1, 0); sol.position.set(ox - 12, 20, 14);
    const interior = k === 9 || k === 11 || k === 12;
    let luzQuarto = 1;
    if (k === 0) luzQuarto = t < 0.7 ? 1 : t < 0.8 ? 0.1 : t < 0.9 ? 0.9 : 0;
    if (k === 17) luzQuarto = liso(t, T.alavanca + 0.1, T.alavanca + 0.2);
    const escuro = k === 0 || k === 17 ? luzQuarto < 0.5 : false;
    hemi.intensity = interior ? 0.6 : k === 0 || k === 17 ? 0.25 + luzQuarto * 0.45 : k === 3 && t > T.apaga ? 0.9 : 1.2;
    sol.intensity = interior ? 1.2 : k === 0 || k === 17 ? 0.25 + luzQuarto * 0.6 : 2.4;
    sol.color.set(escuro ? "#8aa6ff" : "#fff2dc"); hemi.color.set(escuro ? "#4a5a8a" : "#dfe8ff");
    void cam;
    const idle = (b: ReturnType<typeof boneco>, o: Omit<Pose, "t"> = {}) => b.aplicar({ ...o, t });

    if (k === 0 || k === 17) {
      const q = k === 0 ? q0 : q17;
      q.lamp.set(luzQuarto);
      if (k === 0) {
        q.mao!.g.position.y = 1.9 + Math.sin(t * 2) * 0.05; q.mao!.set(0, 1);
        q.fus!.set(t > 0.7 ? 0 : 0.5, 0);
        idle(q.b, { emocao: t < 0.9 ? "neutro" : "bravo", bracoD: -1.6, inclina: t > 2 ? 0.1 : 0 });
        q.b.raiz.rotation.y = -0.4;
      } else {
        const sobe = liso(t, T.alavanca - 0.05, T.alavanca + 0.1);
        q.pn!.ds.forEach((d, i) => d.ligado(i === 1 ? sobe : 1));
        q.b.raiz.rotation.y = -0.6;
        idle(q.b, { emocao: sobe > 0.5 ? "feliz" : "neutro", bracoD: -2.2 * (1 - liso(t, T.alavanca + 0.3, T.alavanca + 0.8)) - 0.2, olharX: -0.3 });
      }
    }
    if (k === 1) {
      stotz1.raiz.rotation.y = 0.4; scha1.raiz.rotation.y = -0.4;
      idle(stotz1, { emocao: "neutro", bracoD: -1.0 + Math.sin(t * 5) * 0.4, boca: 0 }); idle(scha1, { emocao: "pensando" });
    }
    if (k === 2 || k === 3) {
      const c = k === 2 ? c2 : c3;
      const calor = k === 2 ? liso(u, 0.8, 4.2) * 0.5 : 0.5 + liso(t, T.curto, T.derrete) * 0.5;
      const aberto = k === 3 && t > T.derrete ? 1 : 0;
      c.f.set(calor, aberto);
      const luzCasa = k === 3 && t > T.apaga ? 0 : 1;
      (c.c.luz as THREE.MeshBasicMaterial).color.set(luzCasa ? "#ffd38a" : "#2a2a30");
      faiscas(c.fa, t, 0, 1.9, 0.9, k === 3 && t > T.derrete && t < T.derrete + 0.9 ? 2.4 : 0, 5);
    }
    if (k === 4) {
      stotz4.aplicar({ t, emocao: "triste", inclina: 0.18 }); queimado4.set(0, 1);
    }
    if (k === 5) {
      idle(stotz5, { emocao: t > T.idea ? "feliz" : "pensando", bracoD: t > T.idea ? -2.4 : undefined }); idle(scha5, { emocao: t > T.idea ? "surpreso" : "pensando", olharX: -0.4 });
      const pop = liso(t, T.idea, T.idea + 0.25); ideia.scale.setScalar(pop * (1 + 0.08 * Math.sin(t * 9))); luzIdeia.intensity = pop * 40;
    }
    if (k === 6) {
      const s = liso(t, T.patente + 0.05, T.patente + 0.3);
      carimbo.raiz.position.set(1.4, 3.2, 0.25); carimbo.raiz.rotation.z = 0.28; carimbo.raiz.scale.setScalar(s > 0 ? 1 + (1 - s) * 2.2 : 0.001);
    }
    if (k === 7) {
      const s = liso(t, T.caixa, T.caixa + 0.5);
      p7.ds.forEach((d, i) => { d.tampa.visible = i === 1; if (i === 1) { d.tampa.position.set(0, 1.3 + s * 5, 0.45); d.tampa.rotation.z = s * 0.8; } });
      idle(m7, { emocao: "pensando", olharX: -0.4 }); m7.raiz.rotation.y = -0.5;
    }
    if (k === 8) {
      const vis = (a: number) => t >= a;
      chuveiro.visible = vis(T.chuveiro - 0.3); forno.visible = vis(T.forno - 0.3); ferro.visible = vis(T.ferro - 0.3);
      cabos.forEach((c, i) => { c.c.visible = [T.chuveiro, T.forno, T.ferro][i] - 0.3 <= t; });
      const calor = liso(t, T.chuveiro, T.esq + 2.4);
      cabos.forEach((c) => { c.m.color.setRGB(0.17 + calor * 0.8, 0.17 + calor * 0.1, 0.17); c.m.emissive.setRGB(calor * 1.1, calor * 0.12, 0); });
      for (let i = 0; i < vapor.n; i++) { const w = (t * 0.5 + rnd(i)) % 1; vapor.p.setXYZ(i, chuveiro.position.x + 0.4 + (rnd(i * 2) - 0.5) * 1.6, 3 + w * 3, -4 + rnd(i * 4)); vapor.c.setXYZ(i, 0.8, 0.85, 0.9); }
      vapor.p.needsUpdate = vapor.c.needsUpdate = true; vapor.m.opacity = t > T.chuveiro ? 0.4 : 0;
      (brasa.material as THREE.MeshBasicMaterial).color.setRGB(1, 0.35 + 0.2 * Math.sin(t * 6), 0.1);
      void pratoFerro;
      idle(m8, { emocao: calor > 0.6 ? "surpreso" : "neutro", pulo: calor > 0.8 ? Math.max(0, Math.sin(t * 14)) * 0.1 : 0, olharX: 0.3 });
    }
    if (k === 9) {
      const calor = liso(t, T.esq - 0.4, T.entorta + 1.2);
      const ent = liso(t, T.esq, T.entorta + 0.85);
      in9.atualizar(t, { calor, entorta: ent, ima: 0, disparo: liso(t, T.desarma1 - 0.02, T.desarma1 + 0.12), corrente: 0.5 + calor * 0.7, sentido: -1 });
    }
    if (k === 10) {
      const bum = t >= T.explode;
      flash10.intensity = bum ? 400 * Math.exp(-(t - T.explode) * 8) : 0;
      faiscas(fa10, t, 0, 2.7, -2.2, bum ? 3.2 * (0.4 + 0.6 * Math.exp(-(t - T.explode) * 1.5)) : 0, 3);
      idle(m10, { emocao: bum ? "surpreso" : "pensando", pulo: bum ? Math.max(0, 0.5 - (t - T.explode) * 2) : 0 }); m10.raiz.rotation.y = -0.7;
    }
    if (k === 11) {
      const ima = liso(t, T.puxa - 1.0, T.puxa + 0.4);
      in11.atualizar(t, { calor: 0, entorta: 0, ima, disparo: liso(t, T.desarma2 - 0.02, T.desarma2 + 0.08), corrente: 1, sentido: 1 });
    }
    if (k === 12) {
      const ciclo = (t - CENAS[12]) / 4.6;
      in12.atualizar(t, { calor: 0.4 + 0.5 * liso(ciclo, 0, 0.5), entorta: 0.55 * liso(ciclo, 0, 0.55), ima: ciclo > 0.5 ? 0.8 + 0.2 * Math.sin(t * 8) : 0.15, disparo: 0, corrente: 0.9 });
    }
    if (k === 13) {
      const s = liso(t, CENAS[13] + 0.4, CENAS[13] + 3.0);
      [b23, b24].forEach((b) => { b.b.scale.y = Math.max(0.01, b.h * s); b.b.position.y = (b.h * s) / 2; });
      chamas(ch13, t, 3, b24.h * s, 0.4, 3.2, s > 0.9 ? 1 : 0);
    }
    if (k === 14) {
      cs14.forEach((c, i) => { const a = CENAS[14] + 0.4 + i * 1.1; chamas(ch14[i], t, c.g.position.x, 5.6, 1, 5, liso(t, a, a + 0.4)); (c.luz as THREE.MeshBasicMaterial).color.set(t > a ? "#ff6a2a" : "#ffd38a"); });
      relogio.raiz.rotation.z = Math.sin(t * 3) * 0.04;
    }
    if (k === 15) {
      const cai = liso(t, T.desarma3 - 0.02, T.desarma3 + 0.1) * (1 - liso(t, T.desarma3 + 1.6, T.desarma3 + 1.9));
      p15.ds.forEach((d, i) => d.ligado(i === 1 ? 1 - cai : 1));
      lamp15.set(1 - cai * 0.9);
      idle(m15, { emocao: cai > 0.5 ? "feliz" : "neutro", bracoD: cai > 0.5 ? -2.4 : undefined, olharX: -0.3 }); m15.raiz.rotation.y = -0.6;
    }
    if (k === 16) {
      const calor = liso(t, CENAS[16] + 0.8, T.fogo + 0.5);
      fio16.material = fio16.material as THREE.MeshStandardMaterial; const mm = fio16.material as THREE.MeshStandardMaterial; mm.emissive.setRGB(calor * 1.6, calor * 0.2, 0); mm.color.setRGB(0.17 + calor * 0.7, 0.17, 0.17);
      chamas(ch16, t, 1.5, 0.6, -4.2, 5, liso(t, T.fogo, T.fogo + 0.6));
      luz16.intensity = liso(t, T.fogo, T.fogo + 0.6) * 160;
      grande.ligado(1);
      idle(m16, { emocao: t > T.fogo ? "surpreso" : "pensando", pulo: t > T.fogo ? Math.max(0, Math.sin(t * 14)) * 0.08 : 0 }); m16.raiz.rotation.y = 0.4;
    }
  };
  return { raiz, atualizar };
};
