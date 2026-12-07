import * as THREE from "three";
import { criarBoneco, criarQuadro } from "../../../base/kit/boneco3d";
import { liso } from "../../../base/mat";
import { aplicarVisual3d } from "../../../base/visual3d";
import { CO2, FOLHA, O2, PULMAO_LIGA, grupoEm } from "./tempo";
import { X } from "./camera";

// Pulmão: enfermaria de Boston em 1928 (pulmão de aço) -> vias aéreas -> alvéolo por dentro -> os 70 m² abertos (apartamento).
// Cada grupo fica longe dos outros (x = 400·g); só o da vez fica visível.
type V3 = [number, number, number];
const mat = (cor: string, o: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color: cor, roughness: 0.6, ...o });
const caixa = (pai: THREE.Object3D, m: THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number) => {
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = true; b.receiveShadow = true; pai.add(b); return b;
};
const cil = (pai: THREE.Object3D, m: THREE.Material, r: number, h: number, x: number, y: number, z: number, eixo: "x" | "y" | "z" = "y", seg = 24) => {
  const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg), m); c.position.set(x, y, z);
  if (eixo === "z") c.rotation.x = Math.PI / 2; if (eixo === "x") c.rotation.z = Math.PI / 2; c.castShadow = true; pai.add(c); return c;
};
const esf = (pai: THREE.Object3D, m: THREE.Material, r: number, x: number, y: number, z: number) => {
  const s = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), m); s.position.set(x, y, z); pai.add(s); return s;
};
const rnd = (s: number) => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const gotas = (cor: string, n: number, tam: number) => {
  const geo = new THREE.BufferGeometry(), p = new THREE.BufferAttribute(new Float32Array(n * 3), 3); geo.setAttribute("position", p);
  const o = new THREE.Points(geo, new THREE.PointsMaterial({ color: cor, size: tam, sizeAttenuation: true })); o.frustumCulled = false;
  return { o, p, n };
};
const ROSA = "#f0a3b4";

export const construirMundo = () => {
  const raiz = new THREE.Group();
  const cenas: THREE.Group[] = Array.from({ length: 4 }, (_, k) => { const g = new THREE.Group(); g.position.x = X(k); raiz.add(g); return g; });
  const hemi = new THREE.HemisphereLight("#f2f6ff", "#6a5a50", 1.2);
  const sol = new THREE.DirectionalLight("#fff2dc", 2.4); sol.castShadow = true;
  raiz.add(hemi, sol, sol.target);

  // ====================== G0: enfermaria de Boston, 1928 ======================
  const g0 = cenas[0];
  caixa(g0, mat("#e3e9e6", { roughness: 0.8 }), 80, 0.4, 50, 0, -0.2, 0);
  caixa(g0, mat("#b9d6cd", { roughness: 0.9 }), 80, 14, 0.4, 0, 7, -9);
  caixa(g0, mat("#8fb8ac", { roughness: 0.9 }), 80, 3.2, 0.5, 0, 1.6, -8.9);
  const placa = criarQuadro(9, 3.6, (c, W, H) => {
    c.fillStyle = "#f4f1e6"; c.fillRect(0, 0, W, H); c.fillStyle = "#c8323a"; c.fillRect(W * 0.04, H * 0.2, W * 0.1, H * 0.6); c.fillRect(W * 0.015, H * 0.4, W * 0.16, H * 0.2);
    c.fillStyle = "#1b2a44"; c.textAlign = "left"; c.textBaseline = "middle"; c.font = `bold ${H * 0.17}px Arial`; c.fillText("HOSPITAL INFANTIL", W * 0.22, H * 0.34);
    c.font = `bold ${H * 0.3}px Arial`; c.fillText("DE BOSTON", W * 0.22, H * 0.7);
  }, "#2a3a55", 1024);
  placa.raiz.position.set(22, 6.6, -8.6); g0.add(placa.raiz);
  const cal = criarQuadro(3, 3.4, (c, W, H) => {
    c.fillStyle = "#f6f0e2"; c.fillRect(0, 0, W, H); c.fillStyle = "#b8302a"; c.fillRect(0, 0, W, H * 0.28);
    c.fillStyle = "#fff"; c.textAlign = "center"; c.textBaseline = "middle"; c.font = `bold ${H * 0.17}px Arial`; c.fillText("OUTUBRO", W / 2, H * 0.14);
    c.fillStyle = "#1b1b22"; c.font = `bold ${H * 0.42}px Arial`; c.fillText("1928", W / 2, H * 0.64);
  }, "#3a2a18", 512);
  cal.raiz.position.set(-1.2, 7.4, -8.6); g0.add(cal.raiz);
  const FERRO = () => mat("#e8ecef", { metalness: 0.5, roughness: 0.4 });
  const camaPiv = new THREE.Group(); camaPiv.position.set(-8, 0, 2); camaPiv.rotation.y = Math.PI / 2; g0.add(camaPiv);
  caixa(camaPiv, FERRO(), 2.7, 0.2, 4.8, 0, 0.55, 1.2);
  [[-1.2, -1.0], [1.2, -1.0], [-1.2, 3.4], [1.2, 3.4]].forEach(([x, z]) => caixa(camaPiv, FERRO(), 0.12, 0.6, 0.12, x, 0.3, z));
  caixa(camaPiv, mat("#fafafa", { roughness: 0.9 }), 2.5, 0.4, 4.6, 0, 0.8, 1.2);
  caixa(camaPiv, mat("#8fc4e0", { roughness: 0.9 }), 2.52, 0.12, 2.2, 0, 1.03, 2.3);
  caixa(camaPiv, mat("#ffffff", { roughness: 0.9 }), 1.5, 0.28, 1.0, 0, 1.12, -0.35);
  caixa(camaPiv, FERRO(), 2.7, 1.2, 0.12, 0, 1.2, -1.15);
  const pulPiv = new THREE.Group(); pulPiv.position.set(4, 0, 2); pulPiv.rotation.y = Math.PI / 2; g0.add(pulPiv);
  const METAL = mat("#5aa7a2", { metalness: 0.55, roughness: 0.3 });
  cil(pulPiv, METAL, 1.75, 6.0, 0, 2.0, 3.8, "z", 40);
  const anel = new THREE.Mesh(new THREE.RingGeometry(0.62, 1.75, 40), mat("#2f5f62", { side: THREE.DoubleSide, metalness: 0.4 })); anel.position.set(0, 2.0, 0.78); pulPiv.add(anel);
  const col = new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.16, 12, 30), mat("#222428", { roughness: 0.9 })); col.position.set(0, 2.0, 0.82); pulPiv.add(col);
  [-1.1, 1.1].forEach((x) => caixa(pulPiv, mat("#3a4048", { metalness: 0.6 }), 0.5, 1.0, 5.6, x, 0.5, 3.8));
  [1.6, 3.4, 5.2].forEach((z) => cil(pulPiv, mat("#2f5f62", { metalness: 0.6 }), 1.8, 0.16, 0, 2.0, z, "z", 40));
  [2.0, 4.6].forEach((z) => cil(pulPiv, mat("#bfe3ff", { transparent: true, opacity: 0.7, roughness: 0.05 }), 0.3, 0.12, 0, 3.78, z, "y", 20));
  caixa(pulPiv, mat("#3a4048", { metalness: 0.5 }), 3.2, 2.6, 1.6, 0, 1.5, 7.5);
  const fole = cil(pulPiv, mat("#c8802a", { roughness: 0.8 }), 1.0, 1.4, 0, 1.8, 8.9, "z", 20);
  const medidor = criarQuadro(1.4, 1.4, (c, W, H) => { c.fillStyle = "#f4f4f0"; c.fillRect(0, 0, W, H); c.strokeStyle = "#222"; c.lineWidth = W * 0.04; c.beginPath(); c.arc(W / 2, H / 2, W * 0.4, 0, 6.3); c.stroke(); c.strokeStyle = "#c8323a"; c.lineWidth = W * 0.05; c.beginPath(); c.moveTo(W / 2, H / 2); c.lineTo(W * 0.72, H * 0.3); c.stroke(); }, "#222", 256);
  medidor.raiz.position.set(1.62, 2.0, 7.0); medidor.raiz.rotation.y = Math.PI / 2; pulPiv.add(medidor.raiz);

  const menina = criarBoneco({ pele: "#f0c8a8", roupa: "#f08cb4", roupa2: "#fff", calca: "#f08cb4", cabelo: "#5a3a22", escala: 0.85 });
  menina.raiz.rotation.x = -Math.PI / 2;
  const alturaCabeca = 2.05 * 0.85;
  const adultos = {
    drinker: criarBoneco({ pele: "#f0c8a8", roupa: "#f4f4f4", roupa2: "#555a66", calca: "#3a3f50", chapeu: "fedora", corChapeu: "#4a3a2a", oculos: true, bigode: "#cfcfcf", gravata: "#2a4a8a" }),
    shaw: criarBoneco({ pele: "#d9a074", roupa: "#6a7a90", roupa2: "#3a3f50", calca: "#2a2f3a", cabelo: "#2a1e16", gravata: "#a8302a" }),
    enfermeira: criarBoneco({ pele: "#e8b890", roupa: "#ffffff", roupa2: "#8fc4e0", calca: "#ffffff", chapeu: "bone", corChapeu: "#ffffff" }),
    medico: criarBoneco({ pele: "#f0c8a8", roupa: "#ffffff", roupa2: "#cfd6dd", calca: "#4a5060", cabelo: "#6a6a6a", oculos: true }),
  };
  adultos.drinker.raiz.position.set(-0.4, 0, 3.4); adultos.drinker.raiz.rotation.y = 0.15;
  adultos.shaw.raiz.position.set(1.9, 0, 3.4); adultos.shaw.raiz.rotation.y = -0.15;
  adultos.enfermeira.raiz.position.set(-6.6, 0, -1.7); adultos.medico.raiz.position.set(-9.8, 0, -1.7);
  Object.values(adultos).forEach((a) => g0.add(a.raiz));
  g0.add(menina.raiz);

  // ====================== G1: vias aéreas, 1 unidade = ~2 cm ======================
  const g1 = cenas[1];
  const mTubo = mat(ROSA, { transparent: true, opacity: 0.5, roughness: 0.25, side: THREE.DoubleSide, depthWrite: false });
  const mJunta = mat("#f7b9c6", { roughness: 0.4 });
  const mAnel = mat("#d98aa0", { roughness: 0.5 });
  const caminhos: THREE.Vector3[][] = [];
  const tubo = (a: THREE.Vector3, b: THREE.Vector3, r0: number, r1: number) => {
    const d = b.clone().sub(a), c = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, d.length(), 14, 1, true), mTubo);
    c.position.copy(a.clone().add(b).multiplyScalar(0.5)); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()); g1.add(c);
  };
  const ramo = (o: THREE.Vector3, dir: THREE.Vector3, len: number, r: number, prof: number, trilha: THREE.Vector3[], sem: number) => {
    const fim = o.clone().addScaledVector(dir, len);
    tubo(o, fim, r, r * 0.8); esf(g1, mJunta, r * 0.82, fim.x, fim.y, fim.z).scale.setScalar(0.9);
    const t2 = [...trilha, fim];
    if (prof === 0) {
      caminhos.push(t2);
      [0, 1, 2].forEach((i) => esf(g1, mat("#ff8fa6", { roughness: 0.35 }), 0.34 - i * 0.04, fim.x + (rnd(sem + i) - 0.5) * 0.7, fim.y - 0.25 - i * 0.2, fim.z + (rnd(sem + i + 9) - 0.5) * 0.7));
      return;
    }
    const perp = new THREE.Vector3(Math.cos(prof * 2.1 + sem), 0.3, Math.sin(prof * 2.1 + sem)).cross(dir).normalize();
    [1, -1].forEach((s, i) => {
      const nd = dir.clone().applyAxisAngle(perp, s * (0.5 + 0.12 * rnd(sem + i * 5))); nd.y = Math.min(nd.y, -0.25); nd.normalize();
      ramo(fim, nd, len * 0.74, r * 0.76, prof - 1, t2, sem * 1.7 + i * 3.3 + prof);
    });
  };
  const topo = new THREE.Vector3(0, 3.6, 0), ini = new THREE.Vector3(0, 0, 0), tfim = new THREE.Vector3(0, -6.2, 0);
  tubo(topo, ini, 1.3, 0.55); tubo(ini, tfim, 0.55, 0.5); esf(g1, mJunta, 0.52, 0, -6.2, 0);
  for (let i = 0; i < 9; i++) cil(g1, mAnel, 0.58, 0.12, 0, -0.5 - i * 0.65, 0, "y", 18);
  [1, -1].forEach((s) => ramo(tfim, new THREE.Vector3(s * 0.75, -0.66, 0.1 * s).normalize(), 5.2, 0.34, 4, [topo, ini, tfim], s * 7.7));
  [-1, 1].forEach((s) => { const c = esf(g1, mat("#f3a0b2", { transparent: true, opacity: 0.16, depthWrite: false }), 1, s * 6.1, -11.2, -0.2); c.scale.set(5.6, 9.8, 4.0); });
  const NAR = 90;
  const ar = gotas("#bff3ff", NAR, 0.42); g1.add(ar.o);
  const comp = caminhos.map((c) => { const L = [0]; for (let i = 1; i < c.length; i++) L.push(L[i - 1] + c[i].distanceTo(c[i - 1])); return L; });
  const noCaminho = (i: number, u: number) => {
    const k = i % caminhos.length, c = caminhos[k], L = comp[k], alvo = u * L[L.length - 1];
    let j = 1; while (j < L.length - 1 && L[j] < alvo) j++;
    const f = Math.min(1, Math.max(0, (alvo - L[j - 1]) / (L[j] - L[j - 1] || 1)));
    return c[j - 1].clone().lerp(c[j], f);
  };

  // ====================== G2: alvéolo por dentro ======================
  const g2 = cenas[2];
  const mSaco = mat("#ff9fb4", { transparent: true, opacity: 0.4, roughness: 0.2, side: THREE.DoubleSide, depthWrite: false });
  const central = new THREE.Mesh(new THREE.SphereGeometry(3, 40, 28), mSaco); g2.add(central);
  for (let i = 0; i < 15; i++) {
    const a = rnd(i * 3.1) * 6.28, b = (rnd(i * 5.3) - 0.5) * 2.4, r = 1.5 + rnd(i) * 0.8, d = 3.6 + rnd(i + 8) * 1.4;
    const s = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 18), mSaco); s.position.set(Math.cos(a) * d * 0.9, b * 3 + 0.4, Math.sin(a) * d * 0.9 - 1.6); g2.add(s);
  }
  const duto = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 8, 16, 1, true), mTubo); duto.position.set(0, 7, 0); g2.add(duto);
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= 120; i++) { const s = i / 120, ang = s * Math.PI * 7, lat = Math.sin(s * Math.PI * 3) * 0.95; pts.push(new THREE.Vector3(Math.cos(lat) * Math.cos(ang) * 3.2, Math.sin(lat) * 3.2, Math.cos(lat) * Math.sin(ang) * 3.2)); }
  const capilar = new THREE.CatmullRomCurve3(pts);
  g2.add(new THREE.Mesh(new THREE.TubeGeometry(capilar, 260, 0.2, 12), mat("#d8323c", { roughness: 0.35, emissive: "#6a0f18", emissiveIntensity: 0.5 })));
  const globulos = Array.from({ length: 26 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 8), mat("#ffb0a8", { emissive: "#8a1c24", emissiveIntensity: 0.4 })); m.scale.set(1, 0.55, 1); g2.add(m); return m; });
  const NO2 = 24;
  const dirs = Array.from({ length: NO2 }, (_, i) => { const a = rnd(i * 2.3) * 6.28, y = (rnd(i * 4.1) - 0.5) * 1.6; const v = new THREE.Vector3(Math.cos(a), y, Math.sin(a)); return v.normalize(); });
  const bolaO2 = Array.from({ length: NO2 }, () => esf(g2, mat("#4ab8ff", { emissive: "#2a90e0", emissiveIntensity: 1.2 }), 0.2, 0, 0, 0));
  const bolaCO2 = Array.from({ length: NO2 }, () => esf(g2, mat("#ffb347", { emissive: "#e07a10", emissiveIntensity: 1.0 }), 0.22, 0, 0, 0));
  const muitos = new THREE.InstancedMesh(new THREE.SphereGeometry(1.5, 14, 10), mat("#ff9fb4", { roughness: 0.35 }), 420);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < 420; i++) {
    const a = rnd(i * 1.7) * 6.28, b = Math.acos(2 * rnd(i * 2.9) - 1), r = 24 * Math.cbrt(rnd(i * 3.7));
    dummy.position.set(80 + r * Math.sin(b) * Math.cos(a), r * Math.cos(b) * 0.8, r * Math.sin(b) * Math.sin(a) * 0.7 - 6); dummy.scale.setScalar(0.7 + rnd(i) * 0.6); dummy.updateMatrix(); muitos.setMatrixAt(i, dummy.matrix);
  }
  g2.add(muitos);

  // ====================== G3: 70 m² abertos = um apartamento (1 unidade = 1 m) ======================
  const g3 = cenas[3];
  caixa(g3, mat("#5f7894", { roughness: 0.95 }), 200, 0.2, 200, 0, -0.15, 0);
  const folha = criarQuadro(10, 7, (c, W, H) => {
    c.fillStyle = "#ff9fb4"; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 220; i++) { c.fillStyle = i % 2 ? "#ff7e9c" : "#ffc2d0"; c.beginPath(); c.arc(((i * 137) % 1000) / 1000 * W, ((i * 91 + 40) % 1000) / 1000 * H, W * 0.02, 0, 6.3); c.fill(); }
  }, "#ff9fb4", 1024);
  folha.raiz.rotation.x = -Math.PI / 2; folha.raiz.position.set(0, 0.12, 0); g3.add(folha.raiz);
  const parede = mat("#f4efe6", { roughness: 0.9 });
  const paredes = new THREE.Group(); g3.add(paredes);
  const pe = (w: number, d: number, x: number, z: number) => { const b = caixa(paredes, parede, w, 3, d, x, 1.5, z); return b; };
  pe(10.3, 0.3, 0, -3.5); pe(10.3, 0.3, 0, 3.5); pe(0.3, 7.3, -5, 0); pe(0.3, 7.3, 5, 0); pe(0.3, 3.4, 0.5, -1.8); pe(4.2, 0.3, 2.9, 0.8);
  const moveis = new THREE.Group(); g3.add(moveis);
  caixa(moveis, mat("#3a6aa8"), 3.0, 0.8, 1.1, -2.6, 0.5, 2.4); caixa(moveis, mat("#2f5a95"), 3.0, 0.9, 0.3, -2.6, 0.9, 2.9);
  caixa(moveis, mat("#8a5a3a"), 1.6, 0.5, 1.0, -2.6, 0.4, 0.9);
  caixa(moveis, mat("#c8b890"), 2.2, 0.5, 3.0, 3.4, 0.4, 2.2); caixa(moveis, mat("#fafafa"), 2.0, 0.2, 2.8, 3.4, 0.7, 2.2);
  caixa(moveis, mat("#d8dde3", { metalness: 0.4 }), 4.0, 1.0, 0.8, 2.8, 0.5, -3.0); caixa(moveis, mat("#6a4a2a"), 1.6, 0.8, 1.6, -2.4, 0.4, -1.6);
  caixa(moveis, mat("#222"), 2.0, 1.1, 0.12, -2.6, 1.4, 3.3); caixa(moveis, mat("#5a8a4a"), 1.0, 1.4, 1.0, -4.3, 0.7, -2.6);
  const morador = criarBoneco({ pele: "#d9a074", roupa: "#e0603a", roupa2: "#fff", calca: "#2f3a55", cabelo: "#2a1e16" });
  morador.raiz.position.set(0.2, 0, -1.2); morador.raiz.scale.setScalar(0.8); g3.add(morador.raiz);
  const cotaX = criarQuadro(2.4, 1.0, (c, W, H) => { c.fillStyle = "#1b2a44"; c.fillRect(0, 0, W, H); c.fillStyle = "#ffd23f"; c.font = `bold ${H * 0.62}px Arial`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("10 m", W / 2, H / 2); }, "#ffd23f", 256);
  cotaX.raiz.rotation.x = -Math.PI / 2; cotaX.raiz.position.set(0, 0.2, -4.4); g3.add(cotaX.raiz);
  const cotaZ = criarQuadro(2.4, 1.0, (c, W, H) => { c.fillStyle = "#1b2a44"; c.fillRect(0, 0, W, H); c.fillStyle = "#ffd23f"; c.font = `bold ${H * 0.62}px Arial`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("7 m", W / 2, H / 2); }, "#ffd23f", 256);
  cotaZ.raiz.rotation.x = -Math.PI / 2; cotaZ.raiz.rotation.z = Math.PI / 2; cotaZ.raiz.position.set(6.0, 0.2, 0); g3.add(cotaZ.raiz);

  aplicarVisual3d(raiz, { alvo: [0, 1.5, 0], sol: [-12, 20, 14], area: 26 });

  // ================= animação =================
  const respira = (t: number) => 0.5 + 0.5 * Math.sin(t * 2.4);
  const atualizar = (t: number, cam: THREE.Camera) => {
    const k = grupoEm(t);
    cenas.forEach((g, i) => { g.visible = i === k; });
    const dir = new THREE.Vector3(); cam.getWorldDirection(dir);
    const alvo = cam.position.clone().addScaledVector(dir, 9);
    sol.target.position.copy(alvo); sol.position.set(alvo.x + 14, alvo.y + 20, alvo.z + 10);
    hemi.intensity = k === 3 ? 1.4 : 1.2; sol.intensity = 2.3;

    if (k === 0) {
      const dentro = t >= PULMAO_LIGA && t < 44.4;
      const piv = dentro ? pulPiv : camaPiv;
      if (menina.raiz.parent !== piv) { piv.add(menina.raiz); }
      menina.raiz.position.set(0, dentro ? 2.0 : 1.5, alturaCabeca);
      const parada = t < 17.5;
      menina.aplicar({ t, emocao: t >= 3.1 && t < 4.5 ? "tosse" : parada ? (t < 15.7 ? "triste" : "surpreso") : "feliz", boca: parada ? 0.35 : 0.1, bracoD: -0.15, bracoE: -0.15, olharX: 0, olharY: 0.4 });
      const ritmo = dentro ? respira(t) : 0;
      fole.scale.set(1, 1, 0.75 + 0.5 * (dentro ? respira(t) : 0.5)); fole.position.z = 8.9 + 0.35 * (dentro ? respira(t) : 0.5);
      menina.raiz.scale.setScalar(1 + (dentro ? 0.03 * ritmo : 0));
      adultos.drinker.aplicar({ t, emocao: t < 11 ? "pensando" : "feliz", bracoD: t > 14 && t < 15.5 ? -1.2 : -0.3, bracoE: -0.3, abreD: 0.3, boca: t > 12.4 && t < 14.3 ? 0.3 : 0.1 });
      adultos.shaw.aplicar({ t, emocao: t < 11 ? "neutro" : "feliz", bracoD: -0.3, bracoE: t > 15.5 ? -1.4 : -0.3, boca: 0.1, olharX: -0.3 });
      adultos.enfermeira.aplicar({ t, emocao: t < 17.5 ? "triste" : "feliz", bracoD: -0.4, bracoE: -0.4 });
      adultos.medico.aplicar({ t, emocao: t < 17.5 ? "surpreso" : "feliz", bracoD: -0.3, bracoE: -0.3 });
    }
    if (k === 1) {
      for (let i = 0; i < NAR; i++) { const u = (t * 0.07 + i / NAR) % 1; const p = noCaminho(i, u); ar.p.setXYZ(i, p.x + (rnd(i) - 0.5) * 0.25, p.y, p.z + (rnd(i + 3) - 0.5) * 0.25); }
      ar.p.needsUpdate = true;
    }
    if (k === 2) {
      const m1 = liso(t, O2, O2 + 0.5), m2 = liso(t, CO2, CO2 + 0.5);
      for (let i = 0; i < NO2; i++) {
        const d = dirs[i], u = (t * 0.4 + i / NO2) % 1;
        const r = (1.2 + 0.5 * Math.sin(t * 1.5 + i)) * (1 - m1) + (1.2 + 2.0 * u) * m1;
        bolaO2[i].position.copy(d).multiplyScalar(r); bolaO2[i].visible = t > 26.5;
        bolaO2[i].scale.setScalar(u > 0.93 && m1 > 0.5 ? 0.01 : 1);
        const u2 = (t * 0.33 + i / NO2) % 1, q = d.clone().multiplyScalar(-1).setY(d.y);
        const dq = new THREE.Vector3(q.x, d.y, q.z).normalize(), a0 = dq.clone().multiplyScalar(3.4), a1 = dq.clone().multiplyScalar(0.7), a2 = new THREE.Vector3(0, 9, 0);
        bolaCO2[i].position.copy(u2 < 0.5 ? a0.lerp(a1, u2 / 0.5) : a1.lerp(a2, (u2 - 0.5) / 0.5));
        bolaCO2[i].visible = m2 > 0.01; bolaCO2[i].scale.setScalar(m2);
      }
      globulos.forEach((gl, i) => { gl.position.copy(capilar.getPoint(((t * 0.12 + i / globulos.length) % 1))); });
    }
    if (k === 3) {
      const s = Math.max(0.02, liso(t, FOLHA, FOLHA + 1.5));
      folha.raiz.scale.x = s; folha.raiz.position.x = -5 + 5 * s;
      const ap = liso(t, 39.95, 40.7);
      paredes.scale.y = Math.max(0.01, ap); moveis.visible = ap > 0.3; moveis.scale.setScalar(Math.max(0.01, ap)); morador.raiz.visible = ap > 0.5;
      cotaX.raiz.visible = cotaZ.raiz.visible = t < 39.95 && t > FOLHA + 1.0;
      morador.aplicar({ t, emocao: "surpreso", bracoD: -0.3, bracoE: -0.3, boca: 0.3 });
    }
  };
  return { raiz, atualizar };
};
