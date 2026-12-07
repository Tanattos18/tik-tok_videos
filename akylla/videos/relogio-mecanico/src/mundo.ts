import * as THREE from "three";
import { criarBoneco, criarQuadro } from "../../../base/kit/boneco3d";
import { liso } from "../../../base/mat";
import { aplicarVisual3d } from "../../../base/visual3d";
import { BATIDA, CENAS, grupoEm } from "./tempo";
import { X } from "./camera";

// Relógio mecânico, formato "história com gente": naufrágio de 1707 -> prêmio da longitude -> John Harrison -> o relógio por dentro.
// Cada grupo (0 a 7) fica longe dos outros (x = 400·g); só o da vez fica visível. Tudo deriva de t.
const mat = (cor: string, o: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color: cor, roughness: 0.6, ...o });
const caixa = (pai: THREE.Object3D, m: THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number) => {
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = true; pai.add(b); return b;
};
const rnd = (s: number) => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const OURO = () => mat("#e3b23c", { metalness: 0.9, roughness: 0.28 });
const ACO = () => mat("#9aa4b2", { metalness: 0.9, roughness: 0.3 });
const RUBI = () => mat("#e0294f", { roughness: 0.2, emissive: "#a01030", emissiveIntensity: 0.5 });

// ---- ondas (plano com vértices movidos por t) ----
const criarMar = (cor: string, tam = 160) => {
  const geo = new THREE.PlaneGeometry(tam, tam, 56, 56); geo.rotateX(-Math.PI / 2);
  const m = new THREE.Mesh(geo, mat(cor, { roughness: 0.28, metalness: 0.15 })); m.receiveShadow = true;
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const atualizar = (t: number, amp: number) => {
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), z = pos.getZ(i);
      pos.setY(i, amp * (Math.sin(x * 0.28 + t * 1.5) + 0.7 * Math.sin(z * 0.23 + t * 1.15) + 0.4 * Math.sin((x + z) * 0.5 + t * 2.1)));
    }
    pos.needsUpdate = true; geo.computeVertexNormals();
  };
  return { m, atualizar };
};

// ---- navio de madeira ----
const criarNavio = () => {
  const g = new THREE.Group();
  const casco = mat("#7a4a28", { roughness: 0.8 }), faixa = mat("#e8c46a"), vela = new THREE.MeshStandardMaterial({ color: "#f4ead2", roughness: 0.9, side: THREE.DoubleSide });
  caixa(g, casco, 12, 1.5, 3.4, 0, 0.7, 0);
  const proa = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 1.7, 3, 4, 1), casco); proa.rotation.z = -Math.PI / 2; proa.rotation.x = Math.PI / 4; proa.position.set(7.4, 0.7, 0); proa.scale.set(1, 1, 0.75); proa.castShadow = true; g.add(proa);
  caixa(g, faixa, 12.1, 0.18, 3.5, 0, 1.15, 0);
  caixa(g, casco, 3.6, 1.1, 3.2, -4.2, 1.8, 0); // castelo de popa
  [-3.2, 0.8, 4.4].forEach((x, i) => {
    const h = [8.5, 10, 7.5][i];
    const mastro = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, h, 8), mat("#5a3a20")); mastro.position.set(x, 1.4 + h / 2, 0); mastro.castShadow = true; g.add(mastro);
    const s = new THREE.Mesh(new THREE.PlaneGeometry(3.2, h * 0.55, 6, 6), vela); s.position.set(x + 0.2, 1.4 + h * 0.58, 0.1); s.castShadow = true; g.add(s);
    const bandeira = caixa(g, mat("#d23a2a"), 0.9, 0.5, 0.05, x + 0.5, 1.4 + h + 0.1, 0); void bandeira;
  });
  return g;
};
const criarPedra = (r: number, x: number, z: number, y = 0, c = "#454a52") => {
  const m = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 1), mat(c, { roughness: 0.95 })); m.position.set(x, y, z); m.scale.set(1, 1.3, 1); m.castShadow = true; return m;
};

// ---- relógio de bolso (mostrador) ----
const criarMostrador = (raio: number) => {
  const g = new THREE.Group();
  const c = document.createElement("canvas"); c.width = c.height = 512; const x = c.getContext("2d")!;
  x.fillStyle = "#fbf6e8"; x.beginPath(); x.arc(256, 256, 256, 0, 7); x.fill();
  x.strokeStyle = "#1b1b22"; x.fillStyle = "#1b1b22"; x.textAlign = "center"; x.textBaseline = "middle";
  for (let i = 0; i < 60; i++) { const a = (i / 60) * Math.PI * 2; const L = i % 5 ? 14 : 34; x.lineWidth = i % 5 ? 3 : 7; x.beginPath(); x.moveTo(256 + Math.sin(a) * 236, 256 - Math.cos(a) * 236); x.lineTo(256 + Math.sin(a) * (236 - L), 256 - Math.cos(a) * (236 - L)); x.stroke(); }
  x.font = "bold 58px Georgia"; ["XII", "III", "VI", "IX"].forEach((n, i) => { const a = i * Math.PI / 2; x.fillText(n, 256 + Math.sin(a) * 160, 256 - Math.cos(a) * 160); });
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const face = new THREE.Mesh(new THREE.CircleGeometry(raio, 48), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.5 })); face.position.z = 0.1; g.add(face);
  const aro = new THREE.Mesh(new THREE.TorusGeometry(raio, raio * 0.08, 12, 48), OURO()); aro.position.z = 0.1; g.add(aro);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(raio * 1.05, raio * 1.05, 0.2, 48), OURO()); base.rotation.x = Math.PI / 2; g.add(base);
  const coroa = new THREE.Mesh(new THREE.CylinderGeometry(raio * 0.12, raio * 0.12, raio * 0.3, 12), OURO()); coroa.position.set(0, raio * 1.15, 0.05); g.add(coroa);
  const mao = (w: number, l: number, cor: string) => { const p = new THREE.Group(); p.position.z = 0.16; const b = new THREE.Mesh(new THREE.BoxGeometry(w, l, 0.03), mat(cor)); b.position.y = l * 0.4; p.add(b); g.add(p); return p; };
  const hora = mao(raio * 0.07, raio * 0.5, "#1b1b22"), min = mao(raio * 0.05, raio * 0.75, "#1b1b22"), seg = mao(raio * 0.02, raio * 0.85, "#d23a2a");
  hora.rotation.z = -0.9; min.rotation.z = -3.4;
  const atualizar = (t: number) => { seg.rotation.z = -Math.floor(t / BATIDA) * (Math.PI / 30); };
  return { g, atualizar };
};

// ---- engrenagem ----
const criarEngrenagem = (r: number, n: number, esp: number, cor: THREE.Material) => {
  const g = new THREE.Group();
  const d = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.86, r * 0.86, esp, 36), cor); d.rotation.x = Math.PI / 2; d.castShadow = true; g.add(d);
  const largura = (2 * Math.PI * r * 0.9) / n * 0.5;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const dente = new THREE.Mesh(new THREE.BoxGeometry(r * 0.26, largura, esp), cor);
    dente.position.set(Math.cos(a) * r * 0.95, Math.sin(a) * r * 0.95, 0); dente.rotation.z = a; g.add(dente);
  }
  const furo = mat("#334766");
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.4;
    const f = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.2, r * 0.2, esp * 1.05, 16), furo); f.rotation.x = Math.PI / 2; f.position.set(Math.cos(a) * r * 0.55, Math.sin(a) * r * 0.55, 0); g.add(f);
  }
  const jo = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.16, r * 0.16, esp * 1.3, 16), RUBI()); jo.rotation.x = Math.PI / 2; g.add(jo);
  return g;
};
const espiral = (r0: number, r1: number, voltas: number, esp: number, cor: THREE.Material) => {
  const pts: THREE.Vector3[] = [];
  const N = voltas * 40;
  for (let i = 0; i <= N; i++) { const s = i / N, a = s * voltas * Math.PI * 2, r = r0 + (r1 - r0) * s; pts.push(new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * r, 0)); }
  const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), N * 2, esp, 6), cor); m.castShadow = true; return m;
};

export const construirMundo = () => {
  const raiz = new THREE.Group();
  const cenas: THREE.Group[] = Array.from({ length: 8 }, (_, k) => { const g = new THREE.Group(); g.position.x = X(k); raiz.add(g); return g; });
  const hemi = new THREE.HemisphereLight("#dfe8ff", "#3a3040", 1.2);
  const sol = new THREE.DirectionalLight("#fff2dc", 2.4); sol.castShadow = true;
  const ponto = new THREE.PointLight("#ffb46a", 0, 30, 1.6);
  raiz.add(hemi, sol, sol.target, ponto);

  // ---------- 0: mar à noite, navio e marinheiro ----------
  const g0 = cenas[0];
  const mar0 = criarMar("#1f3a66"); g0.add(mar0.m);
  const navio0 = criarNavio(); g0.add(navio0);
  const marin = criarBoneco({ pele: "#d9a074", roupa: "#2c4f8f", roupa2: "#e8e8ee", calca: "#e8e0cc", chapeu: "bone", corChapeu: "#1f2f55", escala: 1 });
  marin.raiz.position.set(3, 1.4, 0.4); navio0.add(marin.raiz);
  const chuva = (() => { const n = 260; const geo = new THREE.BufferGeometry(); const p = new THREE.BufferAttribute(new Float32Array(n * 3), 3); geo.setAttribute("position", p); const o = new THREE.Points(geo, new THREE.PointsMaterial({ color: "#bcd0ee", size: 0.1, transparent: true, opacity: 0.7 })); o.frustumCulled = false; return { o, p, n }; })();
  g0.add(chuva.o);

  // ---------- 1: pedras ----------
  const g1 = cenas[1];
  const mar1 = criarMar("#1f3a66"); g1.add(mar1.m);
  const navio1 = criarNavio(); g1.add(navio1);
  [[-5, 2.8, 0], [-2.5, 3.6, -1], [1, 3.2, 0.5], [4.5, 3, -0.5], [7.5, 3.4, 0.5], [-8, 2.6, 2], [-6, 2.4, -3], [8, 3.8, -4]].forEach(([x, z, y], i) => g1.add(criarPedra(1.1 + rnd(i) * 1.3, x, z - 3.6, y - 0.4, "#4a4f58")));
  const chuva1 = (() => { const n = 260; const geo = new THREE.BufferGeometry(); const p = new THREE.BufferAttribute(new Float32Array(n * 3), 3); geo.setAttribute("position", p); const o = new THREE.Points(geo, new THREE.PointsMaterial({ color: "#bcd0ee", size: 0.1, transparent: true, opacity: 0.7 })); o.frustumCulled = false; return { o, p, n }; })();
  g1.add(chuva1.o);

  // ---------- 2: cabine do navegador e o mapa ----------
  const g2 = cenas[2];
  caixa(g2, mat("#7a5232", { roughness: 0.9 }), 30, 0.2, 20, 0, -0.1, 0);
  caixa(g2, mat("#a8794a", { roughness: 0.9 }), 30, 14, 0.3, 0, 7, -3.4);
  const nav = criarBoneco({ pele: "#e8b890", roupa: "#7a1f2b", roupa2: "#e8d9a8", calca: "#2b2f45", chapeu: "bone", corChapeu: "#1f2f55", bigode: "#5a3a22" });
  nav.raiz.position.set(0, 0, 0.2); g2.add(nav.raiz);
  const mapa = criarQuadro(3.0, 3.5, (g, W, H) => {
    g.fillStyle = "#e9d6a4"; g.fillRect(0, 0, W, H); g.fillStyle = "#6fb0d8"; g.fillRect(W * 0.06, H * 0.06, W * 0.88, H * 0.88);
    g.strokeStyle = "rgba(255,255,255,.35)"; g.lineWidth = 3;
    for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(W * 0.06 + i * W * 0.147, H * 0.06); g.lineTo(W * 0.06 + i * W * 0.147, H * 0.94); g.stroke(); g.beginPath(); g.moveTo(W * 0.06, H * 0.06 + i * H * 0.147); g.lineTo(W * 0.94, H * 0.06 + i * H * 0.147); g.stroke(); }
    g.fillStyle = "#1b1b22"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = `bold ${W * 0.62}px Arial`; g.fillText("?", W / 2, H * 0.52);
    g.fillStyle = "#d23a2a"; g.font = `bold ${W * 0.1}px Arial`; g.fillText("ONDE ESTOU?", W / 2, H * 0.15);
  }, "#5a3a20");
  mapa.raiz.position.set(0, 3.2, -3.0); g2.add(mapa.raiz);

  // ---------- 3: prêmio de 20 mil libras ----------
  const g3 = cenas[3];
  caixa(g3, mat("#6b5a46", { roughness: 0.9 }), 30, 0.2, 20, 0, -0.1, 0);
  caixa(g3, mat("#7d3b3b", { roughness: 0.9 }), 30, 14, 0.3, 0, 7, -3.4);
  const premio = criarQuadro(3.0, 3.5, (g, W, H) => {
    g.fillStyle = "#f2e4bd"; g.fillRect(0, 0, W, H); g.strokeStyle = "#7a5a22"; g.lineWidth = 10; g.strokeRect(W * 0.05, H * 0.05, W * 0.9, H * 0.9);
    g.fillStyle = "#7a1f2b"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = `bold ${W * 0.11}px Georgia`; g.fillText("PRÊMIO", W / 2, H * 0.2);
    g.fillStyle = "#1b1b22"; g.font = `bold ${W * 0.2}px Georgia`; g.fillText("£ 20.000", W / 2, H * 0.52);
    g.font = `${W * 0.085}px Georgia`; g.fillText("quem achar a longitude", W / 2, H * 0.78);
  }, "#5a3a20");
  premio.raiz.position.set(0, 3.2, -3.0); g3.add(premio.raiz);
  const moedaGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.1, 20);
  const pilhas: THREE.Mesh[][] = [];
  [[-1.6, 1.2], [0, 1.6], [1.5, 1.0], [-0.7, 0.2], [0.9, 0.1]].forEach(([x, z], j) => {
    const p: THREE.Mesh[] = [];
    for (let i = 0; i < 12; i++) { const m = new THREE.Mesh(moedaGeo, OURO()); m.position.set(x + (rnd(i + j) - 0.5) * 0.06, 0.05 + i * 0.105, z); m.castShadow = true; g3.add(m); p.push(m); }
    pilhas.push(p);
  });
  const nobre = criarBoneco({ pele: "#f0c8a8", roupa: "#3d2f6b", roupa2: "#d8b04a", calca: "#2b2f45", cabelo: "#efe9dc", gravata: "#d23a2a" });
  nobre.raiz.position.set(-2.8, 0, -0.8); nobre.raiz.rotation.y = 0.5; g3.add(nobre.raiz);

  // ---------- 4: oficina do John Harrison ----------
  const g4 = cenas[4];
  caixa(g4, mat("#8a6a48", { roughness: 0.9 }), 40, 0.2, 40, 0, -0.1, 0);
  caixa(g4, mat("#b5c4b0"), 40, 14, 0.3, 0, 7, -5);
  caixa(g4, mat("#7a5232"), 5.5, 0.28, 2.2, 0.6, 1.7, 0.2);
  [-1.9, 3.1].forEach((x) => caixa(g4, mat("#5a3c24"), 0.22, 1.7, 2.0, x, 0.85, 0.2));
  const harr = criarBoneco({ pele: "#f0c8a8", roupa: "#8a5a3a", roupa2: "#efe6d2", calca: "#4a4036", cabelo: "#d8d2c8", sapato: "#2a201a" });
  harr.raiz.position.set(-1.5, 0, 1.5); harr.raiz.rotation.y = 0.35; g4.add(harr.raiz);
  const mostr4 = criarMostrador(1.0); mostr4.g.position.set(0.9, 2.95, 0.5); g4.add(mostr4.g);
  const apoio = caixa(g4, mat("#5a3c24"), 0.5, 0.6, 0.4, 0.9, 1.95, 0.3); void apoio;
  [0, 1, 2, 3, 4].forEach((i) => caixa(g4, i % 2 ? ACO() : OURO(), 0.22 + rnd(i) * 0.2, 0.08, 0.22, -0.2 + i * 0.5, 1.88, 0.9)); // peças soltas
  const calend = criarQuadro(3.4, 2.6, () => {}, "#5a3a20");
  calend.raiz.position.set(2.8, 4.4, -4.6); g4.add(calend.raiz);
  const pecaOrelha = criarMostrador(0.55); pecaOrelha.g.visible = false; g4.add(pecaOrelha.g);

  // ---------- 5: mar de dia, o relógio a bordo ----------
  const g5 = cenas[5];
  const mar5 = criarMar("#2a86c4"); g5.add(mar5.m);
  const navio5 = criarNavio(); g5.add(navio5);
  const arca = caixa(navio5, mat("#8a5a2a", { roughness: 0.7 }), 1.8, 0.7, 1.5, 2.0, 1.85, 0.8); void arca;
  const mostr5 = criarMostrador(0.95); mostr5.g.position.set(2.0, 2.45, 0.8); mostr5.g.rotation.x = -1.1; navio5.add(mostr5.g);
  const tripulante = criarBoneco({ pele: "#c98a5e", roupa: "#2c4f8f", roupa2: "#e8e8ee", calca: "#e8e0cc", chapeu: "bone", corChapeu: "#1f2f55" });
  tripulante.raiz.position.set(0.2, 1.4, 1.2); navio5.add(tripulante.raiz);

  // ---------- 6: o mecanismo por dentro ----------
  const g6 = cenas[6];
  const placa = new THREE.Mesh(new THREE.BoxGeometry(9, 13, 0.5), mat("#334766", { roughness: 0.55, metalness: 0.4 })); placa.position.set(0, -0.8, -0.35); placa.receiveShadow = true; g6.add(placa);
  const aro6 = new THREE.Mesh(new THREE.BoxGeometry(9.6, 13.6, 0.4), OURO()); aro6.position.set(0, -0.8, -0.7); g6.add(aro6);
  const ouro = OURO(), aco = ACO();
  const barrilG = criarEngrenagem(2.0, 28, 0.35, ouro); barrilG.position.set(0, 4.0, 0); g6.add(barrilG);
  const cesto = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.7, 0.2, 40), mat("#26334d")); cesto.rotation.x = Math.PI / 2; cesto.position.set(0, 4.0, 0.2); g6.add(cesto);
  const molaMat = mat("#5ad1ff", { metalness: 0.7, roughness: 0.25, emissive: "#2a7fd0", emissiveIntensity: 0.4 });
  const mola = espiral(0.18, 1.55, 7, 0.06, molaMat); mola.position.set(0, 4.0, 0.35); g6.add(mola);
  const w1 = criarEngrenagem(1.3, 20, 0.3, aco); w1.position.set(-0.57, 0.75, 0.05); g6.add(w1);
  const w2 = criarEngrenagem(1.0, 16, 0.3, ouro); w2.position.set(0.58, -1.24, 0.1); g6.add(w2);
  const esc = criarEngrenagem(0.8, 15, 0.28, aco); esc.position.set(-0.18, -2.87, 0.15); g6.add(esc);
  const garfo = new THREE.Group(); garfo.position.set(1.2, -4.0, 0.2); g6.add(garfo);
  const braco = (a: number, l: number) => { const b = new THREE.Mesh(new THREE.BoxGeometry(l, 0.16, 0.2), ouro); b.position.set(Math.cos(a) * l / 2, Math.sin(a) * l / 2, 0); b.rotation.z = a; garfo.add(b); };
  braco(2.3, 1.9); braco(1.7, 1.6); braco(-0.5, 1.4);
  [[-1.2, 1.3], [-0.5, 1.9]].forEach(([x, y]) => { const j = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 10), RUBI()); j.position.set(x, y, 0.1); garfo.add(j); });
  const balanco = new THREE.Group(); balanco.position.set(2.3, -5.3, 0.25); g6.add(balanco);
  const anel = new THREE.Mesh(new THREE.TorusGeometry(1.45, 0.14, 12, 48), ouro); anel.castShadow = true; balanco.add(anel);
  for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI * 2 + 0.5; const r = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.14, 0.14), ouro); r.position.set(Math.cos(a) * 0.72, Math.sin(a) * 0.72, 0); r.rotation.z = a; balanco.add(r); }
  [0.3, 3.4].forEach((a) => { const w = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), RUBI()); w.position.set(Math.cos(a) * 1.45, Math.sin(a) * 1.45, 0); balanco.add(w); });
  const cabelo = espiral(0.12, 0.85, 6, 0.025, aco); cabelo.position.z = 0.1; balanco.add(cabelo);
  const tampa = new THREE.Group(); tampa.position.set(-6.2, -0.8, 2.6); g6.add(tampa);
  const tampaDisco = (() => {
    const c = document.createElement("canvas"); c.width = c.height = 512; const x = c.getContext("2d")!;
    x.fillStyle = "#e3b23c"; x.fillRect(0, 0, 512, 512); x.strokeStyle = "#9a6d12"; x.lineWidth = 8;
    [230, 200, 120].forEach((r) => { x.beginPath(); x.arc(256, 256, r, 0, 7); x.stroke(); });
    x.fillStyle = "#6b4710"; x.font = "bold 150px Georgia"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("H4", 256, 262);
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(new THREE.BoxGeometry(12.4, 13.4, 0.3), [mat("#c99a2a"), mat("#c99a2a"), mat("#c99a2a"), mat("#c99a2a"), new THREE.MeshStandardMaterial({ map: tex, metalness: 0.15, roughness: 0.5 }), mat("#c99a2a", { metalness: 0.8 })]);
    m.position.x = 6.2; m.castShadow = true; return m;
  })();
  tampa.add(tampaDisco);
  const luz6 = new THREE.PointLight("#bfe3ff", 0, 60, 1.4); luz6.position.set(2, 1, 9); g6.add(luz6);
  const mostr6 = criarMostrador(3.2); mostr6.g.position.set(30, 0, 0); g6.add(mostr6.g);

  // ---------- 7: cinco Maracanãs ----------
  const g7 = cenas[7];
  caixa(g7, mat("#5f9a55", { roughness: 0.95 }), 80, 0.2, 80, 0, -0.1, 0);
  const estadios: THREE.Group[] = [];
  for (let i = 0; i < 5; i++) {
    const g = new THREE.Group();
    const parede = new THREE.Mesh(new THREE.CylinderGeometry(3.0, 2.6, 1.7, 48, 1, true), new THREE.MeshStandardMaterial({ color: "#f1efe6", side: THREE.DoubleSide, roughness: 0.7 })); parede.position.y = 0.85; parede.castShadow = true; g.add(parede);
    const arq = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 1.5, 1.2, 48, 1, true), new THREE.MeshStandardMaterial({ color: "#3b6bff", side: THREE.DoubleSide, roughness: 0.6 })); arq.position.y = 0.7; g.add(arq);
    const campo = new THREE.Mesh(new THREE.CircleGeometry(1.5, 32), mat("#2fa04a")); campo.rotation.x = -Math.PI / 2; campo.position.y = 0.12; g.add(campo);
    const gente = new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.35, 8, 36), mat("#ffd23f")); gente.rotation.x = Math.PI / 2; gente.position.y = 1.0; g.add(gente);
    g.position.set(i % 2 ? 3.4 : -3.4, 0, -i * 5.2 + 1); g.visible = false; g7.add(g); estadios.push(g);
  }

  aplicarVisual3d(raiz, { alvo: [0, 1.5, 0], sol: [-12, 20, 14], area: 22 });

  // ================= animação =================
  const pontoCal = new THREE.PointLight("#ffb46a", 0, 20, 1.6); g0.add(pontoCal); pontoCal.position.set(3.6, 3.0, 3.2);
  const naviosBalanco = (n: THREE.Group, t: number, extra = 0) => { n.position.y = 0.2 + Math.sin(t * 1.5) * 0.18 - extra; n.rotation.z = Math.sin(t * 1.3) * 0.09; n.rotation.x = Math.sin(t * 1.1) * 0.05; };
  const atualizar = (t: number, cam: THREE.Camera) => {
    const k = grupoEm(t), ox = X(k);
    cenas.forEach((g, i) => { g.visible = i === k; });
    const noite = k === 0 || k === 1;
    sol.target.position.set(ox, 1, 0); sol.position.set(ox - 12, 20, 14);
    hemi.intensity = noite ? 0.7 : k === 6 ? 0.5 : 1.2;
    sol.intensity = noite ? 0.6 : k === 6 ? 1.0 : 2.4;
    sol.color.set(noite ? "#9ab4ff" : "#fff2dc"); hemi.color.set(noite ? "#5a6a9a" : "#dfe8ff");
    ponto.intensity = 0; void cam;
    pontoCal.intensity = k === 0 ? 40 : 0;
    const kc = CENAS.findIndex((c, i) => t >= c && (i + 1 >= CENAS.length || t < CENAS[i + 1]));

    if (k === 0) {
      mar0.atualizar(t, 0.45); naviosBalanco(navio0, t);
      marin.aplicar({ t, bracoE: -0.9, bracoD: -0.9, abreE: 0.4, abreD: 0.4, emocao: "surpreso", olharX: Math.sin(t) * 0.3, boca: 0.4 });
      for (let i = 0; i < chuva.n; i++) { const f = (t * 1.6 + rnd(i)) % 1; chuva.p.setXYZ(i, -14 + rnd(i * 3) * 28, 13 - f * 13, -6 + rnd(i * 5) * 16); }
      chuva.p.needsUpdate = true;
    }
    if (k === 1) {
      const u = t - CENAS[2];
      mar1.atualizar(t, 0.5);
      const bate = liso(u, 1.4, 2.0), afunda = liso(u, 2.6, 3.9);
      navio1.position.set(-2.0 - (1 - liso(u, 0, 1.4)) * 5, 0.2 + Math.sin(t * 1.5) * 0.15 - afunda * 0.9, 0);
      navio1.rotation.z = Math.sin(t * 1.3) * 0.06 + bate * 0.28 + Math.sin(t * 9) * 0.03 * bate * (1 - afunda);
      navio1.rotation.y = bate * 0.12;
      for (let i = 0; i < chuva1.n; i++) { const f = (t * 1.6 + rnd(i)) % 1; chuva1.p.setXYZ(i, -14 + rnd(i * 3) * 28, 13 - f * 13, -6 + rnd(i * 5) * 16); }
      chuva1.p.needsUpdate = true;
    }
    if (k === 2) {
      const u = t - CENAS[5];
      nav.aplicar({ t, emocao: u < 1.7 ? "pensando" : "surpreso", olharY: 0.5, bracoD: -1.4 * liso(u, 1.9, 2.4), abreD: 0.4, boca: 0.2 });
    }
    if (k === 3) {
      const u = t - CENAS[7];
      pilhas.forEach((p, j) => p.forEach((m, i) => { m.visible = i < Math.round(12 * liso(u, 0.1 + j * 0.15, 0.9 + j * 0.2)); }));
      nobre.aplicar({ t, emocao: "feliz", bracoD: -1.0, abreD: 0.5, boca: 0.2 });
    }
    if (k === 4) {
      mostr4.atualizar(t);
      const u = t - CENAS[9];
      // calendário contando os anos (décadas)
      const ano = Math.round(1730 + 31 * liso(t, CENAS[11] + 0.2, CENAS[13] - 0.6));
      const c = calend.canvas, g = c.getContext("2d")!;
      g.fillStyle = "#fbf7ee"; g.fillRect(0, 0, c.width, c.height); g.fillStyle = "#d23a2a"; g.fillRect(0, 0, c.width, c.height * 0.2);
      g.fillStyle = "#fff"; g.font = `bold ${c.height * 0.12}px Arial`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("ANO", c.width / 2, c.height * 0.1);
      g.fillStyle = "#1a1a1a"; g.font = `bold ${c.height * 0.5}px Arial`; g.fillText(String(ano), c.width / 2, c.height * 0.62); calend.tex.needsUpdate = true;
      const orelha = kc >= 31;
      harr.raiz.rotation.y = orelha ? 0.2 : 0.35;
      harr.aplicar({ t, emocao: orelha || kc === 12 ? "feliz" : "pensando", bracoD: orelha ? -2.5 : kc === 10 ? -1.1 : -0.4, abreD: orelha ? 0.1 : 0.4, bracoE: kc === 10 ? -1.0 : undefined, olharX: 0.2, olharY: kc === 10 ? -0.5 : 0, boca: 0.2 });
      pecaOrelha.g.visible = orelha; pecaOrelha.g.position.set(-1.5 + 0.95, 2.3, 1.9); pecaOrelha.g.rotation.y = -0.5; pecaOrelha.atualizar(t);
      void u;
    }
    if (k === 5) {
      mar5.atualizar(t, 0.4); naviosBalanco(navio5, t); mostr5.atualizar(t);
      tripulante.aplicar({ t, emocao: "feliz", bracoD: -0.6, abreD: 0.3, boca: 0.1 });
    }
    if (k === 6) {
      luz6.intensity = 18;
      // todo o relógio deriva do mesmo tempo: balanço a 1,25 Hz, passo do escape a cada 0,4 s
      const w = 2 * Math.PI * 1.25; void 0;
      const livre = Math.max(0, Math.min(t - 38.78, 2.7)); // a mola solta de uma vez (sem escape): gira solta
      const passo = Math.floor(t / BATIDA) + liso(t % BATIDA, 0, 0.1);
      const solta = livre > 0 ? 16 * livre : 0;
      const em = t >= 38.78 && t < 41.5 ? 1 : 0;
      const tE = (em ? solta + 38.78 / BATIDA * (2 * Math.PI / 15) : passo * (2 * Math.PI / 15)) + (t >= 41.5 ? 0 : 0);
      esc.rotation.z = tE;
      w2.rotation.z = -tE * (0.8 / 1.0); w1.rotation.z = tE * (0.8 / 1.3); barrilG.rotation.z = -tE * (0.8 / 2.0);
      mola.rotation.z = barrilG.rotation.z; const abre = em ? 1 + 0.18 * liso(t, 38.8, 40.5) : 1; mola.scale.setScalar(abre);
      (molaMat as THREE.MeshStandardMaterial).emissiveIntensity = 0.35 + 0.25 * Math.sin(t * 3) * (t < 38 ? 1 : 0.4);
      const bal = (em ? 0.2 : 1.0) * Math.sin(w * t);
      balanco.rotation.z = bal; cabelo.scale.setScalar(1 + 0.12 * Math.sin(w * t));
      garfo.rotation.z = 0.12 * Math.tanh(10 * Math.sin(w * t)) - 0.05;
      // tampa do relógio abrindo (para o "vamos abrir")
      tampa.rotation.y = -2.8 * liso(t, 29.9, 30.5);
      tampa.visible = t < 31.0;
      mostr6.atualizar(t);
    }
    if (k === 7) {
      const u = t - CENAS[29];
      estadios.forEach((e, i) => { const s = liso(u, 0.15 + i * 0.35, 0.45 + i * 0.35); e.visible = s > 0.01; e.scale.setScalar(Math.max(0.01, s * (1 + 0.1 * Math.exp(-(u - 0.15 - i * 0.35) * 5)))); });
    }
  };
  return { raiz, atualizar };
};
