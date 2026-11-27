import * as THREE from "three";
import { criarBoneco, criarMultidao, criarQuadro, Look } from "../../../../akylla/base/kit/boneco3d";
import { aplicarVisual3d } from "../../../../akylla/base/visual3d";
import { CENAS, cenaEm } from "./tempo";

// Coração: uma vida de batidas (formato "história com gente"). Cada grupo de cenas fica longe dos outros (x = 400·g).
// G0 parque (1, 14) · G1 palco do coração (0, 5, 15, 16) · G2 berço (2) · G3 linha da vida (3, 7-12) · G4 dormir/correr/medo (4) · G5 Maracanã (6, 13)
const GRUPO = (k: number) => [1, 0, 2, 3, 4, 1, 5, 3, 3, 3, 3, 3, 3, 5, 0, 1, 1][k];
export const X = (k: number) => GRUPO(k) * 400;
export const BPM = 72;
const mat = (cor: string, o: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color: cor, roughness: 0.6, ...o });
const caixa = (pai: THREE.Object3D, m: THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number) => {
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = true; b.receiveShadow = true; pai.add(b); return b;
};
// Pulso do coração: "tum-tum" (dois golpes por batida), valor de 0 a ~1
export const pulso = (t: number, off = 0) => {
  const ph = (((t + off) * BPM) / 60) % 1;
  return Math.exp(-ph * 14) + 0.55 * (ph > 0.26 ? Math.exp(-(ph - 0.26) * 14) : 0);
};
const formaCoracao = () => {
  const s = new THREE.Shape();
  s.moveTo(0.25, 0.25); s.bezierCurveTo(0.25, 0.25, 0.2, 0, 0, 0); s.bezierCurveTo(-0.3, 0, -0.3, 0.35, -0.3, 0.35);
  s.bezierCurveTo(-0.3, 0.55, -0.1, 0.77, 0.25, 0.95); s.bezierCurveTo(0.6, 0.77, 0.8, 0.55, 0.8, 0.35);
  s.bezierCurveTo(0.8, 0.35, 0.8, 0, 0.5, 0); s.bezierCurveTo(0.35, 0, 0.25, 0.25, 0.25, 0.25);
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.34, bevelEnabled: true, bevelThickness: 0.14, bevelSize: 0.12, bevelSegments: 6, curveSegments: 24 });
  g.center(); return g;
};
const GEO_CORACAO = formaCoracao();
const criarCoracao = (cor = "#e5213a", escala = 1) => {
  const g = new THREE.Group();
  const m = new THREE.Mesh(GEO_CORACAO, new THREE.MeshPhysicalMaterial({ color: cor, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.2, emissive: cor, emissiveIntensity: 0.12 }));
  m.castShadow = true; g.add(m); g.scale.setScalar(escala);
  return { raiz: g, bater: (t: number, off = 0) => g.scale.setScalar(escala * (1 + 0.16 * pulso(t, off))) };
};
const ARVORE = (pai: THREE.Object3D, x: number, z: number, s = 1) => {
  caixa(pai, mat("#6b4a2b"), 0.4 * s, 2 * s, 0.4 * s, x, s, z);
  [["#3f9a4a", 0], ["#4fae55", 0.6]].forEach(([c, dy], i) => { const f = new THREE.Mesh(new THREE.SphereGeometry((1.6 - i * 0.3) * s, 16, 12), mat(c as string)); f.position.set(x, (3 + (dy as number)) * s, z); f.castShadow = true; pai.add(f); });
};

// Idades da Dona Lúcia (mesma pessoa, mesma cor de roupa de base)
const LOOK: Record<string, Look> = {
  bebe: { pele: "#f2c9a5", roupa: "#ffb3c7", calca: "#ffb3c7", escala: 0.42 },
  crianca: { pele: "#f2c9a5", roupa: "#ffd23f", calca: "#3b6bff", cabelo: "#5a3a22", escala: 0.66 },
  jovem: { pele: "#f2c9a5", roupa: "#12d6ff", calca: "#2b3350", cabelo: "#3a2418", escala: 0.95 },
  adulta: { pele: "#f2c9a5", roupa: "#8b3dff", calca: "#2b3350", cabelo: "#4a2c1a", escala: 1 },
  madura: { pele: "#f2c9a5", roupa: "#8b3dff", calca: "#3a3a48", cabelo: "#8a8a92", oculos: true, escala: 1 },
  idosa: { pele: "#f0c4a0", roupa: "#a96bff", roupa2: "#6b3dc0", calca: "#4a4458", cabelo: "#e8e8ee", oculos: true, escala: 1 },
};

export const construirMundo = () => {
  const raiz = new THREE.Group();
  const grupos = [0, 1, 2, 3, 4, 5].map((g) => { const o = new THREE.Group(); o.position.x = g * 400; raiz.add(o); return o; });
  const [parque, palco, berco, linha, acoes, estadio] = grupos;
  const hemi = new THREE.HemisphereLight("#e6f0ff", "#5a6a50", 1.2);
  const sol = new THREE.DirectionalLight("#fff4e0", 2.6); sol.castShadow = true;
  raiz.add(hemi, sol, sol.target);
  const boneco = (pai: THREE.Object3D, look: Look, x: number, z: number, ry = 0) => { const b = criarBoneco(look); b.raiz.position.set(x, 0, z); b.raiz.rotation.y = ry; pai.add(b.raiz); return b; };
  const chao = (pai: THREE.Object3D, cor: string, w = 200, d = 200, x = 0) => { const m = caixa(pai, mat(cor, { roughness: 0.95 }), w, 0.2, d, x, -0.1, 0); m.castShadow = false; return m; };

  // ---- G0 parque ----
  chao(parque, "#6fbf6a"); caixa(parque, mat("#d9c8a0", { roughness: 0.9 }), 3.2, 0.04, 120, 0, 0.0, 0).castShadow = false;
  caixa(parque, mat("#8a5a34"), 3.2, 0.14, 0.9, 2.9, 0.62, -0.2); caixa(parque, mat("#8a5a34"), 3.2, 0.9, 0.12, 2.9, 1.0, -0.62);
  [-1.3, 1.3].forEach((dx) => caixa(parque, mat("#3a3a40"), 0.1, 0.6, 0.8, 2.9 + dx, 0.3, -0.2));
  [[-8, -9, 1.3], [-14, -4, 1.1], [9, -10, 1.4], [14, -5, 1.2], [-5, -16, 1.5], [3, -18, 1.4], [18, -14, 1.3], [-18, -12, 1.4]].forEach(([x, z, s]) => ARVORE(parque, x, z, s));
  for (let i = 0; i < 40; i++) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6), mat(["#ff6a8a", "#ffd23f", "#ffffff"][i % 3])); f.position.set(-12 + (i * 7.3) % 24, 0.1, -3 - ((i * 3.7) % 12)); parque.add(f); }
  const lucia1 = boneco(parque, LOOK.idosa, 0, 0, 0.15);

  // ---- G1 palco do coração ----
  const disco = new THREE.Mesh(new THREE.CylinderGeometry(14, 14, 0.2, 48), mat("#2a3566", { roughness: 0.35, metalness: 0.2 })); disco.position.y = -0.1; disco.receiveShadow = true; palco.add(disco);
  const aro = new THREE.Mesh(new THREE.TorusGeometry(5.2, 0.05, 8, 64), new THREE.MeshBasicMaterial({ color: "#12d6ff" })); aro.rotation.x = Math.PI / 2; aro.position.y = 0.01; palco.add(aro);
  const lucia2 = boneco(palco, LOOK.idosa, 0, 0, 0);
  const cor = criarCoracao("#e5213a", 1.5); cor.raiz.position.set(2.7, 1.7, 0.4); palco.add(cor.raiz);
  const luzC = new THREE.PointLight("#ff5a6a", 18, 14); luzC.position.set(2.7, 2.2, 2.4); palco.add(luzC);

  // ---- G2 berço ----
  chao(berco, "#d9b48c", 60, 60);
  caixa(berco, mat("#d9a066"), 3.4, 0.25, 2.2, 0, 0.45, 0); caixa(berco, mat("#fffaf0"), 3.2, 0.2, 2.0, 0, 0.67, 0);
  for (let i = 0; i < 9; i++) { const x = -1.6 + i * 0.4; caixa(berco, mat("#c78c52"), 0.08, 1.1, 0.08, x, 1.3, 1.05); caixa(berco, mat("#c78c52"), 0.08, 1.1, 0.08, x, 1.3, -1.05); }
  caixa(berco, mat("#c78c52"), 3.4, 0.1, 0.1, 0, 1.9, 1.05); caixa(berco, mat("#c78c52"), 3.4, 0.1, 0.1, 0, 1.9, -1.05);
  caixa(berco, mat("#ffb3c7"), 3.0, 0.1, 1.2, 0.3, 0.82, 0.1);
  const bebe = boneco(berco, LOOK.bebe, -0.6, 0, 0); bebe.raiz.rotation.x = -Math.PI / 2; bebe.raiz.position.set(-0.8, 0.95, 0.2);
  const corBebe = criarCoracao("#ff6a8a", 0.55); corBebe.raiz.position.set(-0.3, 2.9, 0.3); berco.add(corBebe.raiz);
  const luzB = new THREE.PointLight("#ff8aa0", 10, 10); luzB.position.set(-0.3, 3, 2); berco.add(luzB);
  const mob = new THREE.Group(); mob.position.set(1.0, 3.2, 0); berco.add(mob);
  for (let i = 0; i < 4; i++) { const c = ["#ffd23f", "#12d6ff", "#ff6a8a", "#8b3dff"][i]; const e = new THREE.Mesh(new THREE.OctahedronGeometry(0.17), mat(c, { emissive: c, emissiveIntensity: 0.3 })); e.position.set(Math.cos(i * 1.57) * 0.6, -0.3 * (i % 2), Math.sin(i * 1.57) * 0.6); mob.add(e); }

  // ---- G3 linha da vida ----
  chao(linha, "#86c474", 160, 40, 15);
  const FIG = [["bebe", 0], ["crianca", 6], ["jovem", 12], ["adulta", 18], ["madura", 24], ["idosa", 30]] as const;
  const figs = FIG.map(([n, x], i) => {
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 0.08, 32), mat(["#ffb3c7", "#ffd23f", "#12d6ff", "#8b3dff", "#8b3dff", "#a96bff"][i])); disc.position.set(x, 0.04, 0); linha.add(disc);
    const b = boneco(linha, LOOK[n], x, 0, 0);
    const c = criarCoracao("#e5213a", 0.34 + 0.05 * i); c.raiz.position.set(x, [1.15, 1.6, 2.7, 3.0, 3.0, 3.0][i] + 0.35, 0); linha.add(c.raiz);
    return { b, c, x };
  });
  const cal = criarQuadro(3.2, 2.4, (g, W, H) => {
    g.fillStyle = "#fffaf0"; g.fillRect(0, 0, W, H); g.fillStyle = "#d9302b"; g.fillRect(0, 0, W, H * 0.16);
    g.fillStyle = "#fff"; g.font = `bold ${W * 0.09}px sans-serif`; g.textAlign = "center"; g.fillText("1 ANO", W / 2, H * 0.12);
    for (let i = 0; i < 365; i++) { const c = i % 28, r = Math.floor(i / 28); g.fillStyle = i % 7 === 0 ? "#ff8a8a" : "#c9ced8"; g.fillRect(W * 0.04 + c * (W * 0.0335), H * 0.2 + r * (H * 0.0585), W * 0.026, H * 0.045); }
  }, "#6b4a2b", 1024);
  cal.raiz.position.set(-1.4, 1.7, -1.6); linha.add(cal.raiz);

  // ---- G4 dormir / correr / medo ----
  chao(acoes, "#8fb6cf", 140, 60, 14);
  caixa(acoes, mat("#e8dcc8"), 3.2, 0.5, 4.4, 0, 0.25, 0); caixa(acoes, mat("#fff"), 3.0, 0.2, 4.2, 0, 0.6, 0); caixa(acoes, mat("#3b6bff"), 3.0, 0.14, 2.6, 0, 0.76, 0.8); caixa(acoes, mat("#fff"), 1.2, 0.2, 0.7, 0, 0.8, -1.7);
  const dorme = boneco(acoes, LOOK.adulta, 0, 0, 0); dorme.raiz.rotation.x = -Math.PI / 2; dorme.raiz.position.set(0, 0.92, 0.9);
  const corA = criarCoracao("#e5213a", 0.45); corA.raiz.position.set(1.6, 1.9, 0); acoes.add(corA.raiz);
  caixa(acoes, mat("#d9a066", { roughness: 0.9 }), 14, 0.05, 40, 14, 0.0, 0).castShadow = false;
  const corre = boneco(acoes, LOOK.adulta, 14, 0, 0);
  const corB = criarCoracao("#e5213a", 0.5); acoes.add(corB.raiz);
  [-5, 5].forEach((dx) => { for (let i = 0; i < 5; i++) caixa(acoes, mat("#ffffff"), 0.15, 0.02, 3, 14 + dx * 0.8, 0.03, -14 + i * 7).castShadow = false; });
  caixa(acoes, mat("#2a2f45"), 12, 12, 0.5, 28, 6, -5);
  const medo = boneco(acoes, LOOK.adulta, 28, 0, 0);
  const corC = criarCoracao("#e5213a", 0.5); acoes.add(corC.raiz);
  const sombra = new THREE.Group(); sombra.position.set(28, 0, -3.2); acoes.add(sombra);
  const sc = new THREE.Mesh(new THREE.SphereGeometry(1.5, 20, 14), new THREE.MeshStandardMaterial({ color: "#14101e", roughness: 1 })); sc.position.y = 2.2; sc.scale.set(1, 1.2, 0.8); sombra.add(sc);
  [-0.5, 0.5].forEach((dx) => { const o = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 8), new THREE.MeshBasicMaterial({ color: "#ffee66" })); o.position.set(dx, 2.5, 1.0); sombra.add(o); });

  // ---- G5 Maracanã ----
  const campo = caixa(estadio, mat("#2f9a45", { roughness: 0.9 }), 44, 0.2, 28, 0, -0.1, 0); campo.castShadow = false;
  caixa(estadio, mat("#ffffff"), 0.2, 0.02, 26, 0, 0.02, 0).castShadow = false;
  const arq = new THREE.Mesh(new THREE.TorusGeometry(5, 0.06, 6, 40), new THREE.MeshBasicMaterial({ color: "#fff" })); arq.rotation.x = Math.PI / 2; arq.position.y = 0.03; estadio.add(arq);
  const arquib = new THREE.Mesh(new THREE.CylinderGeometry(40, 24, 9, 64, 1, true), mat("#b8bdc8", { side: THREE.DoubleSide, roughness: 0.9 })); arquib.position.y = 4.1; arquib.scale.set(1, 1, 0.72); estadio.add(arquib);
  const PESSOAS: [number, number, number, number][] = []; // x, z, ry, altura
  for (let r = 0; r < 8; r++) {
    const raio = 25.5 + r * 1.75, n = Math.floor((2 * Math.PI * raio) / 1.7);
    for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + r * 0.3; const x = Math.cos(a) * raio, z = Math.sin(a) * raio * 0.72; PESSOAS.push([x, z, Math.atan2(-x, -z), (raio - 24) * 0.56]); }
  }
  const cores = ["#ffd23f", "#12d6ff", "#ff6a8a", "#ffffff", "#3fdc66", "#8b3dff", "#ff8a3c"], peles = ["#f2c9a5", "#c98f6b", "#8a5a3c", "#e8b48c", "#5a3a28"];
  const multi = criarMultidao(PESSOAS.length, cores, peles); estadio.add(multi.raiz);

  aplicarVisual3d(raiz, { alvo: [0, 1.5, 0], sol: [-12, 20, 14], area: 40 });
  const atualizar = (t: number, _cam: THREE.Camera) => {
    const k = cenaEm(t), g = GRUPO(k), u = t - CENAS[k], resp = { t };
    grupos.forEach((gr, i) => { gr.visible = i === g; });
    const ox = X(k); sol.target.position.set(ox, 1, 0); sol.position.set(ox - 12, 20, 14);
    const amp = k === 6 || k === 13 ? 60 : k === 3 ? 45 : 40;
    sol.shadow.camera.left = -amp; sol.shadow.camera.right = amp; sol.shadow.camera.top = amp; sol.shadow.camera.bottom = -amp; sol.shadow.camera.updateProjectionMatrix();
    const pl = pulso(t);
    if (g === 0) lucia1.aplicar({ ...resp, emocao: k === 14 ? "feliz" : "neutro", bracoD: k === 14 ? -1.15 : undefined, abreD: k === 14 ? -0.2 : 0.12, olharX: k === 1 ? 0.15 : 0 });
    if (g === 1) {
      lucia2.aplicar({ ...resp, emocao: k === 15 ? "surpreso" : k === 16 ? "feliz" : "neutro", boca: k === 15 ? 0.4 : 0, olharX: 0.1 });
      cor.bater(t); cor.raiz.rotation.y = 0.35 * Math.sin(t * 0.8); luzC.intensity = 14 + 16 * pl;
    }
    if (g === 2) { bebe.aplicar({ ...resp, emocao: "feliz" }); corBebe.bater(t); mob.rotation.y = t * 0.8; corBebe.raiz.position.y = 2.9 + 0.08 * Math.sin(t * 2); luzB.intensity = 8 + 10 * pl; }
    if (g === 3) {
      figs.forEach((f, i) => { f.b.aplicar({ ...resp, emocao: "feliz", olharX: 0.1 * Math.sin(t + i), bracoD: i === 5 && k === 12 ? -1.1 : undefined }); f.c.bater(t, i * 0.13); });
      cal.raiz.visible = k === 7;
    }
    if (g === 4) {
      dorme.aplicar({ ...resp, emocao: "neutro", piscar: false, boca: 0.15 * (0.5 + 0.5 * Math.sin(t * 2)) });
      corre.aplicar({ t, andar: 1.5, fase: t * 13, emocao: "feliz" });
      corre.raiz.position.set(14, 0, -9 + (u - 1.2) * 4.5);
      medo.aplicar({ ...resp, emocao: "surpreso", bracoE: -2.6, bracoD: -2.6, abreE: 0.5, abreD: 0.5, olharX: 0.2 });
      medo.raiz.position.x = 28 + 0.04 * Math.sin(t * 40); sombra.position.z = -3.4 + 0.4 * Math.sin(t * 1.5); sombra.scale.setScalar(1 + 0.05 * Math.sin(t * 3));
      corA.bater(t); corB.bater(t); corC.bater(t);
      corB.raiz.position.set(14, 3.1, corre.raiz.position.z); corC.raiz.position.set(28, 3.2, 0);
    }
    if (g === 5) {
      const bounce = k === 6 ? 0.5 : 0.25;
      multi.atualizar((i) => { const p = PESSOAS[i]; const ph = Math.sin(t * 5 + i * 1.7) * 0.5 + 0.5; return [p[0], p[1], p[2], p[3] + bounce * ph * (i % 3 === 0 ? 1 : 0.4), 0]; });
    }
  };
  return { raiz, atualizar };
};
