import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { criarBoneco } from "../../../../akylla/base/kit/boneco3d";
import { sorteio } from "../../../../akylla/base/terreno";
import { CENAS as C, X } from "./tempo";
import { grupoEm } from "./camera";

// "Via Láctea do tamanho do Brasil": 5 estações (grupos a x = 400·g).
// 0 galáxia-Brasil (mapa, 77,4 unidades = 4326 km), 1 campo de futebol (1 unidade ≈ 0,73 m), 2 micro (régua; 1 unidade = 0,1 mm),
// 3 palma da mão (1 unidade = 1 cm), 4 Teo diante do espaço.
const mat = (cor: string, o: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color: cor, roughness: 0.6, ...o });
const brilho = (cor: string, f = 1.6) => new THREE.MeshStandardMaterial({ color: cor, emissive: cor, emissiveIntensity: f, roughness: 0.4 });
const caixa = (pai: THREE.Object3D, m: THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number) => {
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); pai.add(b); return b;
};
const esf = (pai: THREE.Object3D, m: THREE.Material, r: number, x: number, y: number, z: number, seg = 24) => {
  const b = new THREE.Mesh(new THREE.SphereGeometry(r, seg, seg), m); b.position.set(x, y, z); pai.add(b); return b;
};
const placa = (pai: THREE.Object3D, w: number, h: number, desenhar: (g: CanvasRenderingContext2D, W: number, H: number) => void, x: number, y: number, z: number, flat = false) => {
  const c = document.createElement("canvas"); c.width = 1024; c.height = Math.round((1024 * h) / w);
  desenhar(c.getContext("2d")!, c.width, c.height);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, transparent: true }));
  m.position.set(x, y, z); if (flat) m.rotation.x = -Math.PI / 2; pai.add(m); return m;
};

// Contorno simplificado do Brasil (desenhado aqui, sem mapa de terceiros)
const PT: [number, number][] = [[-60, 5.3], [-51.6, 4.3], [-50, 1.8], [-50, 0], [-48.5, -1.5], [-44.5, -2.4], [-41.5, -2.9], [-38.5, -3.7], [-35.2, -5.3], [-34.8, -7.2], [-35.4, -9.5], [-37.2, -11], [-38.5, -13], [-39, -17], [-39.8, -19.5], [-41, -22], [-44, -23], [-46.5, -24], [-48.6, -26], [-48.7, -28.5], [-50, -30.5], [-52, -32.5], [-53.4, -33.7], [-55.5, -30.5], [-57.6, -30.2], [-55.8, -28], [-54.5, -27], [-53.7, -25.6], [-54.6, -24], [-57.6, -22], [-58.2, -20], [-57.8, -17.6], [-60, -16.3], [-60.2, -13.5], [-63, -12.5], [-65, -10.3], [-68.5, -11], [-72.5, -9.5], [-73.5, -7.3], [-70, -4.2], [-69.8, -1], [-67, 2], [-64, 4.2], [-60.7, 5.2]];
const K = 2;
export const MAPA: [number, number][] = PT.map(([lo, la]) => [(lo + 57) * K, -(la + 14) * K]);
export const CENTRO: [number, number] = [7.8, -7.1];
export const SOL_POS: [number, number] = [10.9, 13.0]; // meio caminho do centro até a borda sul
export const LESTE: [number, number] = MAPA[9]; // Ponta do Seixas (PB)
export const OESTE: [number, number] = MAPA[38]; // nascente do rio Moa (AC)
const dentro = (x: number, z: number) => { let d = false; for (let i = 0, j = MAPA.length - 1; i < MAPA.length; j = i++) { const [xi, zi] = MAPA[i], [xj, zj] = MAPA[j]; if ((zi > z) !== (zj > z) && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) d = !d; } return d; };

const TEO = { pele: "#e0aa7c", roupa: "#f4f6fa", roupa2: "#12d6ff", calca: "#2f3a55", cabelo: "#3a2418", oculos: true, escala: 1 };

export const construirMundo = () => {
  const raiz = new THREE.Group();
  const G: THREE.Group[] = Array.from({ length: 5 }, (_, g) => { const o = new THREE.Group(); o.position.x = X(g); raiz.add(o); return o; });
  const hemi = new THREE.HemisphereLight("#e6f0ff", "#6a7a58", 1.1);
  const sol = new THREE.DirectionalLight("#fff4e0", 2.4);
  raiz.add(hemi, sol, sol.target);
  const boneco = (g: number, x: number, y: number, z: number, ry = 0, look: object = TEO) => { const b = criarBoneco(look as never); b.raiz.position.set(x, y, z); b.raiz.rotation.y = ry; G[g].add(b.raiz); return b; };
  const estrelas = (pai: THREE.Object3D, pts: number[], cores: number[], tam: number) => {
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(cores, 3));
    const p = new THREE.Points(g, new THREE.PointsMaterial({ size: tam, vertexColors: true, sizeAttenuation: true, transparent: true, depthWrite: false })); pai.add(p); return p;
  };

  // ===== 0: galáxia do tamanho do Brasil =====
  const g0 = G[0];
  const forma = new THREE.Shape(MAPA.map(([x, z]) => new THREE.Vector2(x, -z)));
  const base0 = new THREE.Mesh(new THREE.ExtrudeGeometry(forma, { depth: 0.3, bevelEnabled: false }), mat("#0b1330", { roughness: 0.9 })); base0.rotation.x = -Math.PI / 2; base0.position.y = -0.32; g0.add(base0);
  g0.add(new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(MAPA.map(([x, z]) => new THREE.Vector3(x, 0.05, z))), new THREE.LineBasicMaterial({ color: "#12d6ff" })));
  {
    const r = sorteio(11), pts: number[] = [], cor: number[] = [], c = new THREE.Color();
    let n = 0;
    while (n < 14000) {
      const x = -34 + r() * 79, z = -39 + r() * 79;
      if (!dentro(x, z)) continue;
      const dx = x - CENTRO[0], dz = z - CENTRO[1], d = Math.hypot(dx, dz), ang = Math.atan2(dz, dx);
      const braco = 0.5 + 0.5 * Math.cos(2 * (ang - 2.2 * Math.log(d + 1)));
      const dens = Math.exp(-d / 20) * 0.7 + 0.3 * braco;
      if (r() > dens) continue;
      pts.push(x, 0.1 + r() * 0.6, z);
      c.setHSL(0.55 + 0.12 * r() - 0.14 * Math.exp(-d / 9), 0.55, 0.62 + 0.3 * r());
      cor.push(c.r, c.g, c.b); n++;
    }
    estrelas(g0, pts, cor, 0.33);
  }
  const nucleo = esf(g0, new THREE.MeshBasicMaterial({ color: "#ffe9b0", transparent: true, opacity: 0.45 }), 3.2, CENTRO[0], 0.4, CENTRO[1], 20); nucleo.scale.y = 0.35;
  const pino = (p: [number, number], cor: string) => {
    const g = new THREE.Group(); g.position.set(p[0], 0, p[1]); g0.add(g);
    const haste = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 4, 12), mat("#ffffff")); haste.position.y = 2; g.add(haste);
    esf(g, brilho(cor, 1.2), 0.7, 0, 4.2, 0, 20); return g;
  };
  pino(LESTE, "#ff3d6e"); pino(OESTE, "#ff3d6e");
  const zr = (LESTE[1] + OESTE[1]) / 2 + 3.2;
  const regua0 = new THREE.Group(); g0.add(regua0);
  const rb = new THREE.Mesh(new THREE.BoxGeometry(LESTE[0] - OESTE[0], 0.12, 0.35), brilho("#ffd23f", 1.0)); rb.position.set((LESTE[0] + OESTE[0]) / 2, 0.5, zr); regua0.add(rb);
  for (let i = 0; i <= 10; i++) caixa(regua0, brilho("#ffd23f", 1.0), 0.14, 0.6, 0.14, OESTE[0] + ((LESTE[0] - OESTE[0]) * i) / 10, 0.6, zr);
  const marca = new THREE.Group(); marca.position.set(SOL_POS[0], 0, SOL_POS[1]); g0.add(marca);
  esf(marca, brilho("#fff2a8", 2.5), 0.55, 0, 0.9, 0, 20);
  const anel = new THREE.Mesh(new THREE.RingGeometry(2.6, 3.0, 48), new THREE.MeshBasicMaterial({ color: "#ffd23f", side: THREE.DoubleSide })); anel.rotation.x = -Math.PI / 2; anel.position.y = 0.9; marca.add(anel);
  const seta = new THREE.Mesh(new THREE.ConeGeometry(1.1, 2.4, 20), brilho("#ffd23f", 1.2)); seta.rotation.x = Math.PI; seta.position.y = 4.2; marca.add(seta);
  const maior = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(MAPA.map(([x, z]) => new THREE.Vector3(CENTRO[0] + (x - CENTRO[0]) * 1.28, 0.05, CENTRO[1] + (z - CENTRO[1]) * 1.28))), new THREE.LineDashedMaterial({ color: "#ff8a3c", dashSize: 1.4, gapSize: 1.0 }));
  maior.computeLineDistances(); g0.add(maior);

  // ===== 1: campo de futebol (1 unidade ≈ 0,73 m: 183 m ≈ 251) =====
  const g1 = G[1];
  const chao1 = new THREE.Mesh(new THREE.PlaneGeometry(3000, 1400), mat("#3b9a45", { roughness: 0.95 })); chao1.rotation.x = -Math.PI / 2; chao1.position.set(300, -0.02, 0); g1.add(chao1);
  const FW = 144, FD = 93;
  for (let f = 0; f < 2; f++) {
    const ox = f * FW;
    for (let i = 0; i < 8; i++) caixa(g1, mat(i % 2 ? "#40a54b" : "#37923f", { roughness: 0.95 }), FW / 8, 0.02, FD, ox + (i + 0.5) * (FW / 8), 0.0, 0);
    const lin = mat("#ffffff", { roughness: 0.8 });
    caixa(g1, lin, FW, 0.04, 0.6, ox + FW / 2, 0.02, FD / 2); caixa(g1, lin, FW, 0.04, 0.6, ox + FW / 2, 0.02, -FD / 2);
    caixa(g1, lin, 0.6, 0.04, FD, ox, 0.02, 0); caixa(g1, lin, 0.6, 0.04, FD, ox + FW, 0.02, 0); caixa(g1, lin, 0.6, 0.04, FD, ox + FW / 2, 0.02, 0);
  }
  const bandeira = new THREE.Group(); bandeira.position.set(59, 0, 3); g1.add(bandeira);
  caixa(bandeira, mat("#ffffff"), 0.12, 6, 0.12, 0, 3, 0); caixa(bandeira, mat("#d9302b"), 2.4, 1.4, 0.06, 1.2, 5.2, 0);
  placa(g1, 5.2, 1.5, (g, W, H) => { g.fillStyle = "#d9302b"; g.fillRect(0, 0, W, H); g.fillStyle = "#fff"; g.font = `bold ${H * 0.62}px sans-serif`; g.textAlign = "center"; g.fillText("43 m", W / 2, H * 0.72); }, 59, 9, 3);
  const estrela1 = new THREE.Group(); estrela1.position.set(251, 0, 0); g1.add(estrela1);
  esf(estrela1, brilho("#fff2a8", 2.4), 1.6, 0, 3.2, 0, 24);
  const halo = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 70, 12, 1, true), new THREE.MeshBasicMaterial({ color: "#ffe36b", transparent: true, opacity: 0.28 })); halo.position.y = 35; estrela1.add(halo);
  const teo1 = boneco(1, 0, 0, 0, Math.PI / 2);

  // ===== 2: micro — régua (1 unidade = 0,1 mm; cada risco = 0,01 mm) e vírus =====
  const g2 = G[2];
  const chao2 = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), mat("#101830", { roughness: 0.35, metalness: 0.4 })); chao2.rotation.x = -Math.PI / 2; chao2.position.y = -0.4; g2.add(chao2);
  caixa(g2, mat("#f2c230", { roughness: 0.5 }), 8, 0.3, 1.1, 2.4, 0.15, 0);
  for (let i = 0; i <= 70; i++) caixa(g2, mat("#1c1c1c"), 0.012, 0.02, i % 10 === 0 ? 0.55 : i % 5 === 0 ? 0.4 : 0.26, -1.6 + i * 0.1, 0.31, 0.3);
  const solMicro = esf(g2, brilho("#fff2a8", 3), 0.032, 0.5, 0.35, -0.12, 24);
  const aureola = new THREE.Mesh(new THREE.RingGeometry(0.05, 0.062, 40), new THREE.MeshBasicMaterial({ color: "#ffd23f", side: THREE.DoubleSide })); aureola.position.set(0.5, 0.35, -0.12); aureola.rotation.x = -Math.PI / 2; g2.add(aureola);
  const virus = new THREE.Group(); virus.position.set(30, 1.4, 0); g2.add(virus);
  esf(virus, mat("#d9453b", { roughness: 0.4 }), 0.9, 0, 0, 0, 32);
  for (let i = 0; i < 46; i++) {
    const y = 1 - (i / 45) * 2, rr = Math.sqrt(1 - y * y), th = i * 2.39996, d = new THREE.Vector3(Math.cos(th) * rr, y, Math.sin(th) * rr);
    const h = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.42, 8), mat("#f2c230")); h.position.copy(d.clone().multiplyScalar(1.05)); h.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d); virus.add(h);
    esf(virus, mat("#f2c230"), 0.11, d.x * 1.28, d.y * 1.28, d.z * 1.28, 10);
  }

  // ===== 3: palma da mão (1 unidade = 1 cm) =====
  const g3 = G[3];
  const pele = mat("#e3ad82", { roughness: 0.7 });
  const palma = new THREE.Mesh(new RoundedBoxGeometry(9, 1.2, 10, 6, 0.5), pele); palma.position.set(0, -0.62, 0); g3.add(palma);
  for (let i = 0; i < 4; i++) { const f = new THREE.Mesh(new THREE.CapsuleGeometry(0.56, 3.6 + (i === 1 ? 0.6 : 0) - (i === 3 ? 0.7 : 0), 8, 14), pele); f.rotation.x = Math.PI / 2; f.position.set(-3.2 + i * 2.13, -0.62, -5.4 - (i === 1 ? 1.5 : i === 3 ? 0.9 : 1.2)); g3.add(f); }
  const polegar = new THREE.Mesh(new THREE.CapsuleGeometry(0.62, 3.2, 8, 14), pele); polegar.rotation.set(Math.PI / 2, 0, -0.75); polegar.position.set(5.6, -0.62, 0.8); g3.add(polegar);
  const chao3 = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), mat("#241a3a", { roughness: 0.8 })); chao3.rotation.x = -Math.PI / 2; chao3.position.y = -1.3; g3.add(chao3);
  const cx3 = 0, cz3 = -0.5;
  const AUS = [0.387, 0.723, 1, 1.524, 5.203, 9.537, 19.19, 30.07], COR = ["#b8b0a8", "#e8c98a", "#4aa3ff", "#e0603a", "#e8b070", "#e8d29a", "#7fe0e8", "#3b6bff"];
  const u = 2 / 30.07;
  AUS.forEach((a, i) => {
    const r = a * u;
    const aro = new THREE.Mesh(new THREE.RingGeometry(r - 0.012, r + 0.012, 96), new THREE.MeshBasicMaterial({ color: i === 7 ? "#ffd23f" : "#9fd8ff", side: THREE.DoubleSide, transparent: true, opacity: i === 7 ? 1 : 0.75 })); aro.rotation.x = -Math.PI / 2; aro.position.set(cx3, 0.02 + i * 0.001, cz3); g3.add(aro);
    if (i >= 4) esf(g3, brilho(COR[i], 0.7), 0.05 + (i === 4 ? 0.03 : 0), cx3 + r * Math.cos(i * 1.3), 0.06, cz3 + r * Math.sin(i * 1.3), 12);
  });
  esf(g3, brilho("#fff2a8", 2.6), 0.07, cx3, 0.07, cz3, 16);
  caixa(g3, brilho("#ffd23f", 0.9), 4, 0.03, 0.14, cx3, 0.03, cz3 + 3.3);
  [-2, 2].forEach((x) => caixa(g3, brilho("#ffd23f", 0.9), 0.1, 0.04, 0.5, cx3 + x, 0.03, cz3 + 3.3));
  placa(g3, 2.2, 0.8, (g, W, H) => { g.fillStyle = "#ffd23f"; g.font = `bold ${H * 0.75}px sans-serif`; g.textAlign = "center"; g.fillText("4 cm", W / 2, H * 0.75); }, cx3, 0.05, cz3 + 4.4, true);

  // ===== 4: Teo diante do espaço =====
  const g4 = G[4];
  {
    const r = sorteio(5), pts: number[] = [], cor: number[] = [];
    for (let i = 0; i < 1400; i++) {
      const a = r() * Math.PI * 2, e = (r() - 0.5) * 1.6, d = 40 + r() * 30;
      pts.push(Math.cos(a) * d * Math.cos(e), 8 + Math.sin(e) * d * 0.7, -Math.abs(Math.sin(a)) * d * Math.cos(e) - 8);
      const k = 0.7 + 0.3 * r(); cor.push(k, k, 1);
    }
    estrelas(g4, pts, cor, 0.35);
    const nebulosa = new THREE.Mesh(new THREE.PlaneGeometry(90, 50), new THREE.MeshBasicMaterial({ color: "#5a2fb0", transparent: true, opacity: 0.35 })); nebulosa.position.set(-6, 14, -40); g4.add(nebulosa);
  }
  const teo4 = boneco(4, 0, 0, 0, 0);
  const chao4 = new THREE.Mesh(new THREE.CircleGeometry(60, 48), mat("#1a1038", { roughness: 0.6 })); chao4.rotation.x = -Math.PI / 2; chao4.position.y = -0.02; g4.add(chao4);

  // ======= atualização por quadro =======
  const emo4 = (t: number) => {
    if (t < C[1]) return t < C[0] + 1.4 ? "feliz" : "surpreso";
    if (t >= C[3] && t < C[3] + 1.3) return "pensando";
    if (t >= C[8] && t < C[9]) return "surpreso";
    if (t >= C[13] + 1.4 && t < C[14]) return "surpreso";
    if (t >= C[15]) return "feliz";
    return "neutro";
  };
  const atualizar = (t: number, _cam: THREE.Camera) => {
    const g = grupoEm(t), ox = X(g);
    G.forEach((gr, i) => { gr.visible = i === g; });
    sol.target.position.set(ox, 1, 0); sol.position.set(ox - 12, 22, 14);
    hemi.intensity = g === 1 ? 0.85 : 0.6; sol.intensity = g === 1 ? 1.9 : 1.2;
    const resp = { t };
    if (g === 0) {
      marca.scale.setScalar(1 + 0.12 * Math.sin(t * 5)); anel.scale.setScalar(1 + 0.25 * Math.sin(t * 3));
      marca.visible = t >= C[4] - 0.2;
      maior.visible = t >= C[13] - 0.1 && t < C[14];
      regua0.visible = t >= C[1] - 0.2 && t < C[13];
    }
    if (g === 1) teo1.aplicar({ ...resp, emocao: t < C[6] ? "feliz" : "surpreso", bracoD: -1.5 + 0.1 * Math.sin(t * 4), olharX: 0.2 });
    if (g === 2) { virus.rotation.y = t * 0.6; virus.rotation.x = 0.4 * Math.sin(t * 0.8); solMicro.scale.setScalar(1 + 0.4 * Math.exp(-Math.max(0, t - C[7]) * 3) * (t >= C[7] ? 1 : 0)); aureola.scale.setScalar(1 + 0.08 * Math.sin(t * 6)); }
    if (g === 4) teo4.aplicar({ ...resp, emocao: emo4(t) as never, boca: t >= C[15] && t < C[16] ? 0.35 : 0.15, bracoD: t >= C[15] && t < C[16] ? -2.4 + 0.3 * Math.sin(t * 7) : -0.2, olharX: 0.1, olharY: 0.05 });
  };
  return { raiz, atualizar };
};
