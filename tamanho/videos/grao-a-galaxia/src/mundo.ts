import * as THREE from "three";
import { criarBoneco } from "../../../../akylla/base/kit/boneco3d";
import { liso } from "../../../../akylla/base/mat";
import { G, dirTerra } from "./camera";
import { L, marcadorGal, mundoEm, rotGal } from "./tempo";

// Grão de areia à galáxia: 5 mundos (praia, Terra, Sol e Terra, Sistema Solar, Via Láctea), cada um longe dos outros (x = 400·k).
export const X = (k: number) => k * 400;
const mat = (cor: string, o: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color: cor, roughness: 0.7, ...o });
const rnd = (s: number) => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const gauss = (s: number) => (rnd(s) + rnd(s + 7.3) + rnd(s + 15.1) + rnd(s + 21.9) - 2) * 1.2;
const tex = (tam: number, desenhar: (g: CanvasRenderingContext2D, n: number) => void, alt = tam) => { const c = document.createElement("canvas"); c.width = tam; c.height = alt; desenhar(c.getContext("2d")!, tam); return new THREE.CanvasTexture(c); };
const texPonto = tex(64, (g, n) => { const r = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2); r.addColorStop(0, "rgba(255,255,255,1)"); r.addColorStop(0.35, "rgba(255,255,255,.55)"); r.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = r; g.fillRect(0, 0, n, n); });
const texAnel = tex(128, (g, n) => { g.strokeStyle = "#fff"; g.lineWidth = 7; g.beginPath(); g.arc(n / 2, n / 2, n / 2 - 10, 0, 7); g.stroke(); g.fillStyle = "#fff"; g.beginPath(); g.arc(n / 2, n / 2, 7, 0, 7); g.fill(); });
const pontos = (pos: Float32Array, cor: Float32Array, tam: number, atenua = true, textura = texPonto) => {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3)); geo.setAttribute("color", new THREE.BufferAttribute(cor, 3));
  const m = new THREE.PointsMaterial({ size: tam, map: textura, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: atenua });
  const o = new THREE.Points(geo, m); o.frustumCulled = false;
  return { o, m };
};
const umPonto = (cor: string, tam: number, atenua = false, textura = texPonto) => { const c = new THREE.Color(cor); return pontos(new Float32Array(3), new Float32Array([c.r, c.g, c.b]), tam, atenua, textura); };
const estrelas = (n: number, raio: number) => {
  const p = new Float32Array(n * 3), c = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const a = rnd(i) * 6.2832, b = Math.acos(2 * rnd(i + 99) - 1), q = 0.35 + 0.65 * rnd(i + 5);
    p.set([raio * Math.sin(b) * Math.cos(a), raio * Math.cos(b), raio * Math.sin(b) * Math.sin(a)], i * 3);
    const w = rnd(i + 33); c.set([q * (0.8 + 0.2 * w), q * 0.9, q * (1 - 0.2 * w)], i * 3);
  }
  return pontos(p, c, 2.2, false).o;
};

// Contornos grosseiros (lon, lat) só para reconhecer a Terra; o Brasil vai em verde mais claro.
type Poly = [number, number][];
const AMSUL: Poly = [[-77, 8], [-72, 12], [-62, 11], [-52, 5], [-50, 0], [-44, -2], [-35, -5], [-39, -14], [-41, -22], [-48, -26], [-53, -34], [-58, -38], [-65, -41], [-66, -47], [-69, -52], [-72, -52], [-75, -46], [-73, -37], [-71, -30], [-70, -18], [-76, -14], [-81, -5], [-80, 0]];
const BRASIL: Poly = [[-60, 5], [-52, 4], [-50, 0], [-44, -2], [-35, -5], [-35, -9], [-39, -14], [-39, -18], [-41, -22], [-45, -24], [-48, -26], [-53, -34], [-57, -30], [-54, -27], [-54, -25], [-58, -22], [-58, -17], [-65, -10], [-70, -11], [-73, -8], [-70, -4], [-70, 2], [-67, 2], [-64, 4]];
const NORTE: Poly = [[-168, 66], [-140, 70], [-95, 72], [-80, 63], [-62, 58], [-55, 50], [-67, 44], [-76, 35], [-81, 25], [-97, 26], [-97, 20], [-87, 21], [-83, 10], [-78, 8], [-85, 12], [-92, 15], [-105, 20], [-112, 30], [-123, 38], [-125, 48], [-135, 58], [-150, 60]];
const AFRICA: Poly = [[-17, 21], [-10, 32], [10, 37], [32, 31], [43, 12], [51, 11], [40, -3], [40, -15], [35, -25], [20, -35], [12, -17], [9, -1], [9, 4], [-8, 5], [-17, 14]];
const EURASIA: Poly = [[-10, 36], [-9, 43], [0, 50], [10, 55], [30, 70], [70, 73], [110, 77], [170, 68], [180, 65], [140, 52], [130, 35], [122, 30], [120, 22], [108, 12], [100, 2], [98, 15], [80, 8], [73, 20], [58, 25], [48, 30], [35, 35], [28, 41], [10, 44], [-5, 36]];
const AUSTRALIA: Poly = [[114, -22], [122, -18], [136, -12], [142, -11], [146, -19], [153, -27], [150, -37], [140, -38], [131, -31], [115, -34]];
const texTerra = tex(2048, (g, n) => {
  const W = n, H = n / 2;
  const grad = g.createLinearGradient(0, 0, 0, H); grad.addColorStop(0, "#2a78c8"); grad.addColorStop(0.5, "#1c64b4"); grad.addColorStop(1, "#2a78c8");
  g.fillStyle = grad; g.fillRect(0, 0, W, H);
  const xy = (p: [number, number]) => [((p[0] + 180) / 360) * W, ((90 - p[1]) / 180) * H];
  const poli = (pl: Poly, cor: string, borda?: string) => { g.beginPath(); pl.forEach((p, i) => { const [x, y] = xy(p); if (i) g.lineTo(x, y); else g.moveTo(x, y); }); g.closePath(); g.fillStyle = cor; g.fill(); if (borda) { g.strokeStyle = borda; g.lineWidth = 5; g.lineJoin = "round"; g.stroke(); } };
  [AMSUL, NORTE, AFRICA, EURASIA, AUSTRALIA].forEach((p) => poli(p, "#2f8f55", "#1f6b3c"));
  poli(BRASIL, "#5fe07a", "#c9ffd6");
  g.fillStyle = "#f2f6fb"; g.fillRect(0, 0, W, H * 0.045); g.fillRect(0, H * 0.94, W, H * 0.06);
  for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(255,255,255,${0.1 + rnd(i) * 0.18})`; g.beginPath(); g.ellipse(rnd(i + 1) * W, (0.12 + 0.76 * rnd(i + 2)) * H, 30 + rnd(i + 3) * 90, 8 + rnd(i + 4) * 22, 0, 0, 7); g.fill(); }
}, 1024);

export const construirMundo = () => {
  const raiz = new THREE.Group();
  const mundos = [0, 1, 2, 3, 4].map((k) => { const g = new THREE.Group(); g.position.x = X(k); raiz.add(g); return g; });
  const luzSol = new THREE.DirectionalLight("#fff2dc", 3); luzSol.position.set(8, 14, 10); luzSol.castShadow = true;
  luzSol.shadow.mapSize.set(1024, 1024); Object.assign(luzSol.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 40 });
  mundos[0].add(luzSol, luzSol.target, new THREE.HemisphereLight("#cfe8ff", "#c9b080", 1.1));

  // ---------- 0: praia, o boneco e o grão ----------
  const w0 = mundos[0];
  const chao = new THREE.Mesh(new THREE.PlaneGeometry(500, 500), mat("#cdb27a", { roughness: 1 })); chao.rotation.x = -Math.PI / 2; chao.receiveShadow = true; w0.add(chao);
  const mar = new THREE.Mesh(new THREE.PlaneGeometry(900, 400), mat("#1fa0d8", { roughness: 0.25, metalness: 0.1 })); mar.rotation.x = -Math.PI / 2; mar.position.set(0, 0.02, 250); w0.add(mar);
  const espuma = new THREE.Mesh(new THREE.PlaneGeometry(900, 3), new THREE.MeshBasicMaterial({ color: "#f4fbff" })); espuma.rotation.x = -Math.PI / 2; espuma.position.set(0, 0.03, 49); w0.add(espuma);
  [[-9, -5], [11, 3], [-14, 10]].forEach(([x, z], i) => { // coqueiros
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 7, 8), mat("#8a6540")); tr.position.set(x, 3.5, z); tr.rotation.z = 0.12 * (i - 1); tr.castShadow = true; w0.add(tr);
    for (let f = 0; f < 6; f++) { const fo = new THREE.Mesh(new THREE.ConeGeometry(0.35, 3.4, 4), mat("#2e9a4a")); fo.position.set(x + 0.4 * (i - 1), 7.1, z); fo.rotation.set(1.3, (f / 6) * 6.283, 0); fo.translateY(1.6); w0.add(fo); }
  });
  [[-5, 5], [7, -6]].forEach(([x, z], i) => { // guarda-sóis
    const mastro = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.4, 6), mat("#e8e8e8")); mastro.position.set(x, 1.2, z); w0.add(mastro);
    const topo = new THREE.Mesh(new THREE.ConeGeometry(1.5, 0.55, 12), mat(i ? "#ff5a4a" : "#ffd23f")); topo.position.set(x, 2.5, z); w0.add(topo);
  });
  const nuvens = Array.from({ length: 7 }, (_, i) => { const n = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshBasicMaterial({ color: "#ffffff" })); n.scale.set(14 + rnd(i) * 10, 3, 5); n.position.set(-120 + i * 42, 55 + rnd(i + 2) * 25, 230); w0.add(n); return n; });
  const NG = 3200;
  const graos = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.02, 0), mat("#ffffff", { roughness: 0.95, flatShading: true }), NG);
  const d = new THREE.Object3D(), cor = new THREE.Color();
  const paleta = ["#e8cf9a", "#d9b87c", "#f1e0b8", "#c9a468", "#b88f5a", "#f6ecd0"];
  for (let i = 0; i < NG; i++) {
    const r = 2.6 * Math.sqrt(rnd(i)), a = rnd(i + 1) * 6.283;
    d.position.set(Math.cos(a) * r, 0.006 + rnd(i + 2) * 0.01, 0.4 + Math.sin(a) * r); d.rotation.set(rnd(i + 3) * 6, rnd(i + 4) * 6, rnd(i + 5) * 6); d.scale.setScalar(0.6 + rnd(i + 6) * 0.9); d.updateMatrix();
    graos.setMatrixAt(i, d.matrix); graos.setColorAt(i, cor.set(paleta[i % paleta.length]));
  }
  graos.receiveShadow = graos.castShadow = true; w0.add(graos);
  const bo = criarBoneco({ pele: "#e8b48a", roupa: "#ff7a3c", roupa2: "#c4551f", calca: "#2f6bd1", sapato: "#e8b48a", cabelo: "#2b1d12", chapeu: "bone", corChapeu: "#12d6ff" });
  w0.add(bo.raiz);
  // o grão: pedra irregular de areia, na palma da mão
  const gg = new THREE.IcosahedronGeometry(0.02, 2); const pp = gg.attributes.position;
  for (let i = 0; i < pp.count; i++) { const f = 0.8 + rnd(pp.getX(i) * 91 + pp.getY(i) * 37 + pp.getZ(i) * 53) * 0.45; pp.setXYZ(i, pp.getX(i) * f, pp.getY(i) * f * 0.85, pp.getZ(i) * f); }
  gg.computeVertexNormals();
  const grao = new THREE.Mesh(gg, mat("#e8cf9a", { roughness: 0.55, flatShading: true })); grao.position.set(...G); grao.castShadow = true; w0.add(grao);
  const aviso = umPonto("#ffd23f", 34, false, texAnel); aviso.o.position.set(...G); w0.add(aviso.o);

  // ---------- 1: Terra ----------
  const R = 6.37;
  const w1 = mundos[1];
  w1.add(new THREE.AmbientLight("#8aa6d8", 0.5), estrelas(2500, 1800));
  const sol1 = new THREE.DirectionalLight("#fff4e0", 3.4); sol1.position.set(60, 30, 80); w1.add(sol1);
  const terraGeo = new THREE.SphereGeometry(R, 96, 64);
  const terra1 = new THREE.Mesh(terraGeo, new THREE.MeshStandardMaterial({ map: texTerra, roughness: 0.7 })); w1.add(terra1);
  const atmo = (r: number) => new THREE.Mesh(new THREE.SphereGeometry(r, 48, 32), new THREE.MeshBasicMaterial({ color: "#5fb4ff", transparent: true, opacity: 0.22, side: THREE.BackSide, blending: THREE.AdditiveBlending, depthWrite: false }));
  const atmo1 = atmo(R * 1.06); w1.add(atmo1);
  const dB = dirTerra(-52, -12);
  const aviso1 = umPonto("#ffd23f", 34, false, texAnel); aviso1.o.position.set(dB[0] * R * 1.01, dB[1] * R * 1.01, dB[2] * R * 1.01); w1.add(aviso1.o);

  // ---------- 2: Sol e Terra (fora de escala) ----------
  const w2 = mundos[2];
  w2.add(new THREE.AmbientLight("#8aa6d8", 0.35), estrelas(2500, 1800));
  const solMesh = new THREE.Mesh(new THREE.SphereGeometry(20, 48, 32), new THREE.MeshBasicMaterial({ color: "#ffb62e" })); solMesh.position.set(0, 34, -10); w2.add(solMesh);
  const coroa = new THREE.Sprite(new THREE.SpriteMaterial({ map: texPonto, color: "#ffb347", blending: THREE.AdditiveBlending, transparent: true, depthWrite: false })); coroa.scale.set(220, 220, 1); coroa.position.copy(solMesh.position); w2.add(coroa);
  const luz2 = new THREE.PointLight("#fff0d0", 14000, 0, 1.6); luz2.position.set(0, 34, -10); w2.add(luz2);
  const terra2 = new THREE.Mesh(terraGeo, new THREE.MeshStandardMaterial({ map: texTerra, roughness: 0.7 })); terra2.scale.setScalar(1.2 / R); terra2.position.set(0, -30, 0); w2.add(terra2);
  const atmo2 = atmo(1.28); atmo2.position.copy(terra2.position); w2.add(atmo2);

  // ---------- 3: Sistema Solar (1 UA = 1 unidade) ----------
  const w3 = mundos[3];
  w3.add(estrelas(2500, 3500));
  const solPonto = new THREE.Sprite(new THREE.SpriteMaterial({ map: texPonto, color: "#ffd25a", blending: THREE.AdditiveBlending, transparent: true, depthWrite: false })); w3.add(solPonto);
  const orbitas = [0.39, 0.72, 1, 1.52, 5.2, 9.58, 19.2, 30.05], cores = ["#b5b5b5", "#e8c98a", "#4fa3ff", "#ff7a4a", "#e0b078", "#e8d49a", "#8fe0e8", "#5a7aff"];
  const anel = (r: number, c: string, op: number) => { const p: number[] = []; for (let i = 0; i < 160; i++) p.push(Math.cos((i / 160) * 6.2832) * r, 0, Math.sin((i / 160) * 6.2832) * r); const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); return new THREE.LineLoop(g, new THREE.LineBasicMaterial({ color: c, transparent: true, opacity: op })); };
  orbitas.forEach((r, i) => { w3.add(anel(r, cores[i], 0.45)); const pl = umPonto(cores[i], 9); pl.o.position.set(Math.cos(i * 1.9) * r, 0, Math.sin(i * 1.9) * r); w3.add(pl.o); });
  const helio = anel(120, "#12d6ff", 0.9); w3.add(helio);
  const voy = umPonto("#ffd23f", 20, false, texAnel); w3.add(voy.o);
  const rastro = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]), new THREE.LineBasicMaterial({ color: "#ffd23f", transparent: true, opacity: 0.8 })); w3.add(rastro);
  const AV = 0.7;

  // ---------- 4: Via Láctea (1 unidade = mil anos-luz) ----------
  const w4 = mundos[4];
  const gal = new THREE.Group(); w4.add(estrelas(2500, 3000), gal);
  const NGal = 48000, pg = new Float32Array(NGal * 3), cg = new Float32Array(NGal * 3);
  for (let i = 0; i < NGal; i++) {
    let x: number, y: number, z: number, c: THREE.Color;
    if (i < 9000) { const r = Math.abs(gauss(i)) * 6; const a = rnd(i + 3) * 6.283, b = Math.acos(2 * rnd(i + 4) - 1); x = r * Math.sin(b) * Math.cos(a); z = r * Math.sin(b) * Math.sin(a); y = r * Math.cos(b) * 0.55; c = new THREE.Color("#ffd9a0").multiplyScalar(0.55 + 0.4 * rnd(i + 8)); }
    else { const r = 4 + 46 * Math.pow(rnd(i), 0.75), a = (i % 2) * Math.PI + r * 0.13 + gauss(i + 5) * (0.12 + r * 0.006); x = Math.cos(a) * r; z = Math.sin(a) * r; y = gauss(i + 2) * 1.1 * Math.exp(-r / 22); c = new THREE.Color().setHSL(0.58 + 0.04 * rnd(i + 9) - 0.05 * Math.exp(-r / 18), 0.65, 0.5 + 0.2 * Math.exp(-r / 20)).multiplyScalar(0.55 + 0.45 * rnd(i + 6)); }
    pg.set([x, y, z], i * 3); cg.set([c.r, c.g, c.b], i * 3);
  }
  gal.add(pontos(pg, cg, 0.5).o);
  const nucleo = new THREE.Sprite(new THREE.SpriteMaterial({ map: texPonto, color: "#ffcf8a", blending: THREE.AdditiveBlending, transparent: true, depthWrite: false })); nucleo.scale.set(16, 16, 1); gal.add(nucleo);
  const marc = umPonto("#ffd23f", 46, false, texAnel); w4.add(marc.o);

  const atualizar = (t: number, cam: THREE.Camera) => {
    const k = mundoEm(t);
    mundos.forEach((g, i) => { g.visible = i === k; });
    if (k === 0) {
      const volta = t >= 55.16;
      bo.aplicar({ t, bracoD: -1.4, abreD: 0, olharY: -0.7, emocao: volta ? "surpreso" : t > 1.2 && t < 4.8 ? "feliz" : "neutro", inclina: 0.03 });
      grao.rotation.set(t * 0.25, t * 0.6, 0);
      const perto = cam.position.distanceTo(grao.position);
      aviso.m.opacity = perto > 1.2 ? 0.55 + 0.4 * Math.sin(t * 6) : 0; aviso.m.size = 30 + 8 * Math.sin(t * 6);
      nuvens.forEach((n, i) => { n.position.x = -120 + i * 42 + t * 0.6; });
    }
    if (k === 1) {
      terra1.rotation.y = -(t - 16.16) * 0.018; atmo1.rotation.y = terra1.rotation.y;
      // o grão marca o Brasil e some quando a câmera sobe: "sumiu faz tempo"
      aviso1.m.opacity = (1 - liso(t, L(9) + 0.4, L(9) + 1.6)) * (0.5 + 0.5 * Math.sin(t * 7)) * liso(t, L(9) - 0.6, L(9));
    }
    if (k === 2) { terra2.rotation.y = t * 0.1; coroa.scale.setScalar(220 + 8 * Math.sin(t * 3)); }
    if (k === 3) {
      solPonto.scale.setScalar(2 + 0.3 * Math.sin(t * 3) + liso(t, 38, 41) * 14);
      const r = 1 + 121 * liso(t, L(12), L(12) + 3.4);
      voy.o.position.set(Math.cos(AV) * r, 0, Math.sin(AV) * r); voy.m.opacity = 0.7 + 0.3 * Math.sin(t * 8); voy.m.size = 20 + 6 * Math.sin(t * 8);
      rastro.geometry.setFromPoints([new THREE.Vector3(), voy.o.position.clone()]);
      helio.visible = t > L(12) - 1;
    }
    if (k === 4) {
      gal.rotation.y = rotGal(t);
      const m = marcadorGal(t); marc.o.position.set(m[0], m[1], m[2]); marc.m.opacity = 0.65 + 0.35 * Math.sin(t * 6); marc.m.size = 40 + 10 * Math.sin(t * 6);
    }
  };
  return { raiz, atualizar };
};
