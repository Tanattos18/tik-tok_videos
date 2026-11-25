import * as THREE from "three";
import { criarCarro } from "../../../base/biblioteca/carro";
import { criarBoneco, criarQuadro } from "../../../base/kit/boneco3d";
import { liso } from "../../../base/mat";
import { aplicarVisual3d } from "../../../base/visual3d";
import { CENAS, cenaEm, fala } from "./tempo";

// Radar de velocidade, formato "história com gente". Cada cena é um grupo longe dos outros (x = 400·k); só a da vez aparece.
// Conjuntos: P pista de rali, M medição, D polícia, Q empresa, R rodovia com radar, S asfalto por dentro (laços).
export const X = (k: number) => k * 400;
const SET = ["P", "P", "P", "M", "D", "Q", "R", "R", "S", "S", "S", "S", "R", "R", "R", "R", "P"];
const mat = (cor: string, o: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color: cor, roughness: 0.65, ...o });
const caixa = (pai: THREE.Object3D, m: THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number) => {
  const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; pai.add(o); return o;
};
const rnd = (s: number) => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const CARRO_LEN = 4.4;
// f.position.x anda o carro; o carro de dentro é girado para andar em +x
const novoCarro = (cor: string) => {
  const c = criarCarro({ cor });
  const s = new THREE.Box3().setFromObject(c.g).getSize(new THREE.Vector3());
  c.g.scale.setScalar(CARRO_LEN / Math.max(s.x, s.z));
  c.g.rotation.y = -Math.PI / 2;
  const f = new THREE.Group(); f.add(c.g);
  return { ...c, f };
};
const arvore = (g: THREE.Object3D, x: number, z: number, e: number) => {
  caixa(g, mat("#6b4a2b"), 0.3 * e, 2 * e, 0.3 * e, x, e, z);
  const c = new THREE.Mesh(new THREE.ConeGeometry(1.3 * e, 3.2 * e, 8), mat("#2f7d3a")); c.position.set(x, 3 * e, z); c.castShadow = true; g.add(c);
};
const laco = (g: THREE.Object3D, x: number, z: number, m: THREE.Material) => {
  caixa(g, m, 0.12, 0.05, 1.8, x - 0.9, 0.04, z); caixa(g, m, 0.12, 0.05, 1.8, x + 0.9, 0.04, z);
  caixa(g, m, 1.8, 0.05, 0.12, x, 0.04, z - 0.9); caixa(g, m, 1.8, 0.05, 0.12, x, 0.04, z + 0.9);
};
const radarPoste = (g: THREE.Object3D, x: number, z: number) => {
  caixa(g, mat("#8a929e", { metalness: 0.5 }), 0.22, 5, 0.22, x, 2.5, z);
  caixa(g, mat("#2b2f38", { metalness: 0.4 }), 1.4, 0.9, 0.8, x - 0.4, 5.2, z + 0.1);
  const lente = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.12, 20), new THREE.MeshStandardMaterial({ color: "#12d6ff", emissive: "#12d6ff", emissiveIntensity: 0.8 }));
  lente.rotation.x = Math.PI / 2; lente.position.set(x - 0.6, 5.2, z + 0.55); g.add(lente);
  return lente;
};

type Bon = ReturnType<typeof criarBoneco>;
type Item = { carro: ReturnType<typeof novoCarro>; b?: Bon; b2?: Bon; lente?: THREE.Mesh; cobreK?: THREE.MeshStandardMaterial[]; luz?: THREE.PointLight };

export const construirMundo = () => {
  const raiz = new THREE.Group();
  const cenas: THREE.Group[] = CENAS.map((_, k) => { const g = new THREE.Group(); g.position.x = X(k); raiz.add(g); return g; });
  const hemi = new THREE.HemisphereLight("#dfe8ff", "#3a3040", 1.2);
  const sol = new THREE.DirectionalLight("#fff2dc", 2.4); sol.castShadow = true;
  const flash = new THREE.PointLight("#ffffff", 0, 40, 1.4);
  raiz.add(hemi, sol, sol.target, flash);
  const cobre = new THREE.MeshStandardMaterial({ color: "#c8743a", metalness: 0.8, roughness: 0.3, emissive: "#ff8a3c", emissiveIntensity: 0.15 });
  const piloto = () => criarBoneco({ pele: "#d9a47a", roupa: "#d8242c", calca: "#2a2d3a", chapeu: "capacete", corChapeu: "#f2f2f2", escala: 0.95 });

  const C: Item[] = [];
  CENAS.forEach((_, k) => {
    const g = cenas[k], s = SET[k];
    const carro = novoCarro(s === "P" ? "#e2a21a" : ["#c8202c", "#2f6fd6", "#e8e8ee", "#2fa860"][k % 4]);
    const o: Item = { carro };
    if (s === "P" || s === "M") {
      caixa(g, mat("#8a6a45", { roughness: 0.95 }), 90, 0.2, 40, 0, -0.1, 0); caixa(g, mat("#6e5236", { roughness: 1 }), 90, 0.22, 7, 0, 0, 0);
      o.b = piloto();
      if (s === "P") {
        for (let i = 0; i < 16; i++) arvore(g, -40 + i * 5.5, -10 - rnd(i + k) * 6, 1 + rnd(i) * 0.6);
        for (let i = 0; i < 10; i++) caixa(g, mat(i % 2 ? "#ffffff" : "#d63a3a"), 1.6, 0.06, 0.5, -16 + i * 3.6, 0.1, 4.0);
        o.b.raiz.position.set(-3, 0, 4.2);
      } else {
        for (const x of [-5, 5]) {
          caixa(g, mat("#e8e8ee"), 0.2, 3, 0.2, x, 1.5, -3.6); caixa(g, mat("#e8e8ee"), 0.2, 3, 0.2, x, 1.5, 3.6);
          caixa(g, new THREE.MeshBasicMaterial({ color: "#ffd23f" }), 0.1, 0.1, 7.2, x, 2.9, 0);
        }
        o.b.raiz.position.set(-8, 0, 4.8);
      }
      g.add(o.b.raiz);
    } else if (s === "D") {
      caixa(g, mat("#3a3d45", { roughness: 0.9 }), 90, 0.2, 40, 0, -0.1, 0); caixa(g, mat("#4a4d55"), 90, 0.22, 4, 0, 0.05, -7);
      for (let i = 0; i < 7; i++) caixa(g, mat(["#b8554a", "#d9c2a0", "#7d9ab5"][i % 3]), 8, 7 + rnd(i) * 5, 6, -24 + i * 8.2, 4, -14);
      o.b = criarBoneco({ pele: "#d9a47a", roupa: "#2b4a8a", calca: "#1d2a4a", chapeu: "bone", corChapeu: "#1d2a4a", escala: 0.95 });
      o.b.raiz.position.set(3, 0.2, -4.5); o.b.raiz.rotation.y = -0.4; g.add(o.b.raiz);
    } else if (s === "Q") {
      caixa(g, mat("#d9cdb8"), 40, 0.2, 30, 0, -0.1, 0); caixa(g, mat("#b9a98f"), 30, 14, 0.5, 0, 7, -6);
      const q = criarQuadro(5.2, 2.6, (c, W, H) => {
        c.fillStyle = "#0b0d12"; c.fillRect(0, 0, W, H); c.fillStyle = "#ffd23f"; c.font = `700 ${H * 0.2}px sans-serif`; c.textAlign = "center";
        c.fillText("GATSOMETER BV", W / 2, H * 0.45); c.fillStyle = "#fff"; c.font = `700 ${H * 0.32}px sans-serif`; c.fillText("1958", W / 2, H * 0.82);
      }, "#6b4a2b", 1024);
      q.raiz.position.set(0, 5, -5.6); g.add(q.raiz);
      o.b = criarBoneco({ pele: "#d9a47a", roupa: "#5a4a3a", calca: "#2a2d3a", chapeu: "fedora", corChapeu: "#3a2a1a", gravata: "#d8242c", escala: 0.95 });
      o.b.raiz.position.set(-2.2, 0, -2.5); g.add(o.b.raiz);
      o.b2 = criarBoneco({ pele: "#c98a5e", roupa: "#2b4a8a", calca: "#1d2a4a", chapeu: "bone", corChapeu: "#1d2a4a", escala: 0.95 });
      o.b2.raiz.position.set(2.2, 0, -2.5); o.b2.raiz.rotation.y = -0.4; g.add(o.b2.raiz);
    } else if (s === "R") {
      caixa(g, mat("#8ec36a"), 90, 0.2, 50, 0, -0.1, 0); caixa(g, mat("#2a2d35", { roughness: 0.9 }), 90, 0.22, 8, 0, 0, 0);
      for (let i = 0; i < 12; i++) caixa(g, mat("#e8e8ee"), 2.2, 0.03, 0.18, -40 + i * 7.5, 0.13, 0);
      for (let i = 0; i < 12; i++) arvore(g, -40 + i * 7.2, -9 - rnd(i) * 4, 1);
      o.lente = radarPoste(g, 6, -4.6);
      o.cobreK = [cobre.clone(), cobre.clone()];
      laco(g, -1, 1.8, o.cobreK[0]); laco(g, 2.2, 1.8, o.cobreK[1]);
      if (k === 14 || k === 15) {
        o.b = criarBoneco({ pele: "#c98a5e", roupa: "#6d7fa8", calca: "#2a2d3a", escala: 0.95 });
        o.b.raiz.position.set(-4, 0, -2.6); g.add(o.b.raiz);
      }
      if (k === 13) { // placa 100
        const p = new THREE.Group(); caixa(p, mat("#8a929e"), 0.12, 3, 0.12, 0, 1.5, 0);
        const cv = document.createElement("canvas"); cv.width = cv.height = 256; const cx = cv.getContext("2d")!;
        cx.fillStyle = "#fff"; cx.fillRect(0, 0, 256, 256); cx.fillStyle = "#111"; cx.font = "700 110px sans-serif"; cx.textAlign = "center"; cx.textBaseline = "middle"; cx.fillText("100", 128, 132);
        const face = new THREE.Mesh(new THREE.CircleGeometry(0.62, 32), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv) })); face.position.set(0, 3.4, 0.14); p.add(face);
        const c = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.1, 32), new THREE.MeshStandardMaterial({ color: "#ffffff" })); c.rotation.x = Math.PI / 2; c.position.set(0, 3.4, 0.06); p.add(c);
        const r = new THREE.Mesh(new THREE.RingGeometry(0.62, 0.9, 32), new THREE.MeshBasicMaterial({ color: "#d63a3a" })); r.position.set(0, 3.4, 0.13); p.add(r);
        p.position.set(-6, 0, -3.5); g.add(p);
      }
    } else { // S: asfalto por dentro
      caixa(g, mat("#1e2026", { roughness: 1 }), 60, 0.3, 14, 0, -0.15, 0);
      for (let i = -8; i <= 8; i++) caixa(g, mat("#26282f"), 0.04, 0.02, 14, i * 3, 0.01, 0);
      o.cobreK = [cobre.clone(), cobre.clone()];
      laco(g, -3, 0, o.cobreK[0]); laco(g, 3, 0, o.cobreK[1]);
      const luz = new THREE.PointLight("#ff9a4a", 0, 18, 1.6); g.add(luz); o.luz = luz;
    }
    carro.f.position.set(0, 0, s === "S" ? 0 : s === "R" ? 1.8 : s === "M" ? 0 : 0.5); g.add(carro.f);
    C[k] = o;
  });
  aplicarVisual3d(raiz, { alvo: [0, 1.5, 0], sol: [-12, 20, 14], area: 26 });

  const atualizar = (t: number, cam: THREE.Camera) => {
    const k = cenaEm(t), s = SET[k], o = C[k], u = t - CENAS[k], ox = X(k);
    void cam;
    cenas.forEach((g, i) => { g.visible = i === k; });
    sol.target.position.set(ox, 1, 0); sol.position.set(ox - 12, 20, 14);
    const sub = s === "S";
    hemi.intensity = sub ? 0.7 : 1.2; sol.intensity = sub ? 1.0 : 2.4;
    flash.intensity = 0;
    const carro = o.carro;
    const passa = (v: number, x0: number, x1: number) => { carro.f.position.x = x0 + (x1 - x0) * v; carro.rodas.forEach((r) => { r.gira.rotation.x = carro.f.position.x * 2.2; }); };
    const lacos = (xs: number[], d: number) => o.cobreK?.forEach((m, i) => { m.emissiveIntensity = Math.abs(carro.f.position.x - xs[i]) < d ? 2.4 : 0.15; });
    if (s === "P") {
      if (k === 1) carro.f.position.set(5, 0, 2.2);
      else { const v = k === 2 ? liso(u, 0, 5) : liso(u, 0, 3.2); passa(v, k === 2 ? -12 : 3, k === 2 ? 30 : 38); if (k === 2) carro.f.rotation.y = Math.sin(v * Math.PI * 2) * 0.35; }
    } else if (s === "M") passa(liso(u, 0.3, 3.5), -16, 16);
    else if (s === "D") passa(liso(u, 0.6, 3.6), -18, 18);
    else if (s === "Q") carro.f.position.set(14, 0, 8);
    else if (s === "R") {
      passa(k === 7 ? liso(u, 0, 2.4) : k === 14 ? liso(u, 0.2, 2.6) : liso(u, 0.2, 3.3), -20, 20); lacos([-1, 2.2], 1.4);
      const sobre2 = Math.abs(carro.f.position.x - 2.2) < 1.2;
      flash.position.set(ox + 3, 4.5, 3); flash.intensity = (k === 12 || k === 14 || k === 7) && sobre2 ? 250 : 0;
      if (o.lente) (o.lente.material as THREE.MeshStandardMaterial).emissiveIntensity = sobre2 ? 3 : 0.8;
    } else {
      if (k === 10 || k === 11) passa(liso(u, 0.2, k === 10 ? 4.6 : 4.0), -7, 7); else passa(liso(u, k === 8 ? 1.6 : 0.2, k === 8 ? 5 : 3.4), -14, 14); lacos([-3, 3], 2.3);
      if (o.luz) { const sobre = o.cobreK!.some((m) => m.emissiveIntensity > 1); o.luz.intensity = sobre ? 40 : 0; o.luz.position.set(ox + carro.f.position.x, 2, 1); }
    }
    if (o.b) {
      if (k === 0 || k === 16) o.b.aplicar({ t, emocao: "feliz", boca: 0 });
      else if (k === 1) o.b.aplicar({ t, bracoD: -2.4, abreD: 0.2, emocao: "feliz", boca: fala(t) * 0.4 });
      else if (k === 2) o.b.aplicar({ t, emocao: "pensando", olharY: 0.3, boca: 0 });
      else if (k === 3) o.b.aplicar({ t, bracoD: -1.2, emocao: "neutro", olharX: 0.5 });
      else if (k === 4) o.b.aplicar({ t, bracoD: -2.6 + Math.sin(t * 8) * 0.2, emocao: "surpreso" });
      else if (k === 5) o.b.aplicar({ t, bracoE: -1.4, abreE: 0.3, emocao: "feliz" });
      else if (k === 15) o.b.aplicar({ t, bracoD: -1.0, emocao: "pensando", olharY: 0.4 });
      else o.b.aplicar({ t, emocao: "surpreso", bracoE: -1.1, bracoD: -1.1 });
    }
    o.b2?.aplicar({ t, emocao: "surpreso", bracoD: -2.6, abreD: 0.2 });
  };
  return { raiz, atualizar };
};
