import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { criarBoneco, criarQuadro } from "../../../../akylla/base/kit/boneco3d";
import { sorteio } from "../../../../akylla/base/terreno";
import { liso } from "../../../../akylla/base/mat";
import { CENAS as C, X } from "./tempo";
import { grupoEm } from "./camera";

// "Um grão de arroz dobrando a cada casa do xadrez": 9 estações (grupos a x = 400·g). Unidade da estação 1: a casa do tabuleiro = 1.
// Escala real: casa de 5 cm, grão de 7 mm (0,14 casa), pilha com ângulo de repouso ~35° e 55% de ocupação: altura da pilha da casa n = 0,067 · 2^((n-1)/3) casas.
const mat = (cor: string, o: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color: cor, roughness: 0.6, ...o });
const caixa = (pai: THREE.Object3D, m: THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number) => {
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); pai.add(b); return b;
};
const cil = (pai: THREE.Object3D, m: THREE.Material, r: number, h: number, x: number, y: number, z: number, seg = 24) => {
  const b = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg), m); b.position.set(x, y, z); pai.add(b); return b;
};
const CREME = "#f1e5c1";
export const alturaPilha = (n: number) => 0.067 * Math.pow(2, (n - 1) / 3); // em casas
const posCasa = (n: number): [number, number] => { const i = n - 1; return [(i % 8) - 3.5, Math.floor(i / 8) - 3.5]; };
const posContinua = (n: number): [number, number] => { const a = Math.max(1, Math.min(64, Math.floor(n))), b = Math.min(64, a + 1), f = n - a; const p = posCasa(a), q = posCasa(b); return [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f]; };
export const HM = 9; // altura (em unidades da tela) da maior pilha durante o zoom-out

const texArroz = () => {
  const c = document.createElement("canvas"); c.width = c.height = 256;
  const g = c.getContext("2d")!; g.fillStyle = CREME; g.fillRect(0, 0, 256, 256);
  const r = sorteio(7);
  for (let i = 0; i < 1400; i++) {
    const x = r() * 256, y = r() * 256, a = r() * Math.PI;
    g.fillStyle = r() < 0.5 ? "rgba(255,255,245,.55)" : "rgba(185,160,105,.35)";
    g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.ellipse(0, 0, 5, 1.8, 0, 0, 6.3); g.fill(); g.restore();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(6, 3); t.anisotropy = 8;
  return t;
};
// Pilha unitária (altura 1, raio 1,43) com contorno irregular; todas as pilhas compartilham esta geometria
const geoPilha = (() => {
  const J = 14, S = 44, pos: number[] = [], uv: number[] = [], idx: number[] = [];
  for (let j = 0; j <= J; j++) for (let i = 0; i <= S; i++) {
    const f = j / J, a = (i / S) * Math.PI * 2;
    const r = 1.43 * Math.pow(1 - f, 0.9) * (1 + 0.05 * Math.sin(3 * a + 1.3) + 0.03 * Math.sin(7 * a + f * 4));
    pos.push(Math.cos(a) * r, f * (1 - 0.02 * Math.sin(5 * a)), Math.sin(a) * r); uv.push(i / S, f);
  }
  for (let j = 0; j < J; j++) for (let i = 0; i < S; i++) { const a = j * (S + 1) + i, b = a + 1, c = a + S + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  return g;
})();
const MONTE = (m: THREE.Material) => new THREE.Mesh(geoPilha, m);

const NANDO = { pele: "#a8714a", roupa: "#e8742a", roupa2: "#ffffff", calca: "#2f3a55", cabelo: "#1d1814", chapeu: "bone" as const, corChapeu: "#e8742a", escala: 1 };
const REI = { pele: "#e3ad82", roupa: "#8b1f3a", roupa2: "#d9a520", calca: "#3a2a1a", cabelo: "#d6d6d6", bigode: "#e4e4e4", escala: 1.25 };
const INVENTOR = { pele: "#c98e63", roupa: "#2f6fb3", roupa2: "#f1c40f", calca: "#40362c", cabelo: "#2a1d14", oculos: true, chapeu: "fedora" as const, corChapeu: "#6b4a2b", escala: 2.2 };
const FAZENDEIRO = { pele: "#b9794f", roupa: "#3f9a4a", roupa2: "#ffffff", calca: "#3b4a6b", chapeu: "fedora" as const, corChapeu: "#d8b86a", escala: 1.0 };

export const construirMundo = () => {
  const raiz = new THREE.Group();
  const G: THREE.Group[] = Array.from({ length: 9 }, (_, g) => { const o = new THREE.Group(); o.position.x = X(g); raiz.add(o); return o; });
  const hemi = new THREE.HemisphereLight("#e6f0ff", "#6a7a58", 1.1);
  const sol = new THREE.DirectionalLight("#fff4e0", 2.4);
  raiz.add(hemi, sol, sol.target);
  const boneco = (g: number, look: object, x: number, y: number, z: number, ry = 0) => { const b = criarBoneco(look as never); b.raiz.position.set(x, y, z); b.raiz.rotation.y = ry; G[g].add(b.raiz); return b; };
  const matArroz = new THREE.MeshStandardMaterial({ color: "#ffffff", map: texArroz(), roughness: 0.82 });
  const monteEm = (pai: THREE.Object3D, h: number, x: number, y: number, z: number, r = 1) => { const m = MONTE(matArroz); m.scale.set(h * r, h, h * r); m.position.set(x, y, z); pai.add(m); return m; };

  // ===== 0: sala do trono =====
  const g0 = G[0];
  caixa(g0, mat("#6b4a2b", { roughness: 0.7 }), 40, 0.2, 40, 0, -0.1, 0);
  caixa(g0, mat("#a8203a", { roughness: 0.9 }), 4.4, 0.04, 40, 0, 0.02, 0);
  caixa(g0, mat("#5a2530", { roughness: 0.9 }), 40, 16, 0.4, 0, 8, -10);
  [-1, 1].forEach((s) => { caixa(g0, mat("#7a2a3a"), 3, 12, 0.3, s * 6.5, 7, -9.7); [-1, 1].forEach((z) => cil(g0, mat("#d8d2c4", { roughness: 0.4 }), 0.7, 14, s * 9, 7, z * 5 - 3)); });
  caixa(g0, mat("#c9a227", { metalness: 0.7, roughness: 0.3 }), 3.2, 0.5, 2.6, 0, 0.35, -5.6);
  caixa(g0, mat("#8b1f3a", { roughness: 0.8 }), 2.6, 0.5, 2.0, 0, 0.85, -5.6);
  caixa(g0, mat("#c9a227", { metalness: 0.7, roughness: 0.3 }), 3.2, 4.4, 0.5, 0, 3.0, -6.7);
  caixa(g0, mat("#8b1f3a", { roughness: 0.8 }), 2.5, 3.6, 0.2, 0, 3.0, -6.4);
  const rei = boneco(0, REI, 0, 0, 0, 0);
  const coroa = new THREE.Group(); coroa.position.y = 2.05 * 1.25 + 0.5 * 1.25; rei.raiz.add(coroa);
  const ouro = mat("#f2c230", { metalness: 0.85, roughness: 0.25 });
  coroa.add(new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.4, 0.22, 24, 1, true), ouro));
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; const p = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.28, 8), ouro); p.position.set(Math.cos(a) * 0.43, 0.22, Math.sin(a) * 0.43); coroa.add(p); }
  const inv0 = boneco(0, { ...INVENTOR, escala: 1.0 }, 3.2, 0, 3.2, -2.6);

  // ===== 1: mesa + tabuleiro (casa = 1) =====
  const g1 = G[1];
  const chao1 = new THREE.Mesh(new THREE.PlaneGeometry(4e6, 4e6), mat("#8fbf7a", { roughness: 1 })); chao1.rotation.x = -Math.PI / 2; chao1.position.y = -3; g1.add(chao1);
  const mundoMesa = new THREE.Group(); g1.add(mundoMesa); // tudo que escala junto com o tabuleiro
  caixa(mundoMesa, mat("#9a6b3f", { roughness: 0.6 }), 15, 0.4, 20, 0, -0.3, -1);
  [[-6.8, -9.5], [6.8, -9.5], [-6.8, 7.5], [6.8, 7.5]].forEach(([x, z]) => caixa(mundoMesa, mat("#7a4f2a"), 0.7, 3, 0.7, x, -1.8, z));
  caixa(mundoMesa, mat("#4a2e18", { roughness: 0.5 }), 9.2, 0.16, 9.2, 0, -0.02, 0); // moldura
  const claro = mat("#ecdcb4", { roughness: 0.5 }), escuro = mat("#6b3f22", { roughness: 0.5 });
  const casaGeo = new THREE.BoxGeometry(1, 0.12, 1);
  const iC = new THREE.InstancedMesh(casaGeo, claro, 32), iE = new THREE.InstancedMesh(casaGeo, escuro, 32);
  let ci = 0, ei = 0; const m4 = new THREE.Matrix4();
  for (let n = 1; n <= 64; n++) { const [x, z] = posCasa(n); const par = (((n - 1) % 8) + Math.floor((n - 1) / 8)) % 2 === 0; m4.makeTranslation(x, 0.04, z); if (par) iE.setMatrixAt(ei++, m4); else iC.setMatrixAt(ci++, m4); }
  mundoMesa.add(iC, iE);
  // peças de xadrez soltas sobre a mesa (torneadas)
  const peca = (x: number, z: number, alt: number, cor: string) => {
    const pts = [[0.0, 0], [0.34, 0], [0.34, 0.08], [0.2, 0.14], [0.15, 0.4], [0.24, 0.46], [0.15, 0.52], [0.22, 0.6], [0.0, alt]].map(([r, y]) => new THREE.Vector2(r, y));
    const m = new THREE.Mesh(new THREE.LatheGeometry(pts, 20), mat(cor, { roughness: 0.35 })); m.position.set(x, 0.0, z); mundoMesa.add(m);
  };
  peca(5.6, 3.6, 1.1, "#f3ead8"); peca(6.3, 2.6, 0.9, "#2a2522"); peca(5.4, 1.5, 0.8, "#f3ead8");
  // saco de arroz na mesa (cena 1)
  const sacoMesa = new THREE.Mesh(new RoundedBoxGeometry(1.5, 2.0, 0.9, 4, 0.2), mat("#e9dfc6", { roughness: 0.9 })); sacoMesa.position.set(4.2, 1.0, 1.2); sacoMesa.rotation.y = -0.4; mundoMesa.add(sacoMesa);
  // grãos (casas 1 a 9) instanciados
  const geoGrao = new THREE.SphereGeometry(0.5, 12, 8);
  const matGrao = new THREE.MeshStandardMaterial({ color: "#f6edd5", roughness: 0.45 });
  type Gr = { n: number; x: number; y: number; z: number; r: number; ta?: number };
  const grs: Gr[] = [];
  {
    const rnd = sorteio(99);
    const fixas: Record<number, [number, number, number][]> = { 1: [[0, 0, 0.3]], 2: [[-0.14, 0.04, 0.2], [0.13, -0.05, -0.7]], 3: [[-0.2, -0.16, 0.4], [0.18, -0.2, -0.3], [-0.16, 0.18, -0.8], [0.2, 0.15, 0.9]] };
    for (let n = 1; n <= 9; n++) {
      const [cx, cz] = posCasa(n);
      if (fixas[n]) { fixas[n].forEach(([x, z, r]) => grs.push({ n, x: cx + x, y: 0.1 + 0.03, z: cz + z, r })); continue; }
      const h = alturaPilha(n);
      for (let k = 0; k < 2 ** (n - 1); k++) {
        let x = 0, y = 0, z = 0;
        for (let tent = 0; tent < 40; tent++) { x = (rnd() - 0.5) * 2 * 1.43 * h; z = (rnd() - 0.5) * 2 * 1.43 * h; y = rnd() * h; if (Math.hypot(x, z) <= 1.43 * (h - y) * 0.9) break; }
        grs.push({ n, x: cx + x, y: 0.1 + 0.03 + y * 0.85, z: cz + z, r: rnd() * 6.28 });
      }
    }
    // casas 1 a 3: aparecem quando a fala chega
    const t1 = C[2] + 0.35, t2 = C[3] + 0.3, t3 = C[3] + 1.5;
    let c2 = 0, c3 = 0;
    grs.forEach((g) => { if (g.n === 1) g.ta = t1; else if (g.n === 2) g.ta = t2 + 0.25 * c2++; else if (g.n === 3) g.ta = t3 + 0.18 * c3++; });
  }
  const grao = new THREE.InstancedMesh(geoGrao, matGrao, grs.length); grao.frustumCulled = false; mundoMesa.add(grao);
  const Q = new THREE.Quaternion(), V = new THREE.Vector3(), S3 = new THREE.Vector3(), E = new THREE.Euler();
  // pilhas das casas 10 a 64
  const montes = Array.from({ length: 65 }, (_, n) => { if (n < 10) return null; const [x, z] = posCasa(n); const m = MONTE(matArroz); m.position.set(x, 0.1, z); m.rotation.y = n * 1.7; m.visible = false; mundoMesa.add(m); return m; });
  const inventor1 = boneco(1, INVENTOR, -1.5, -3, -8.5, 0);

  // ===== 2: armazém (saco de 13 kg) =====
  const g2 = G[2];
  caixa(g2, mat("#b9bcc0", { roughness: 0.9 }), 60, 0.2, 60, 0, -0.1, 0);
  caixa(g2, mat("#d9d4c6"), 60, 14, 0.4, 0, 7, -12);
  caixa(g2, mat("#7a8fa8"), 0.4, 14, 60, -14, 7, 0);
  const saco = (pai: THREE.Object3D, x: number, y: number, z: number, ry = 0) => { const s = new THREE.Mesh(new RoundedBoxGeometry(0.95, 0.5, 0.6, 3, 0.12), mat("#eadfc3", { roughness: 0.9 })); s.position.set(x, y, z); s.rotation.y = ry; pai.add(s); return s; };
  for (let k = 0; k < 6; k++) for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) saco(g2, -7 + i * 1.0 + (j % 2) * 0.5, 0.25 + k * 0.5, -9 + j * 0.65, 0);
  for (let k = 0; k < 5; k++) for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) saco(g2, 5 + i * 1.0 + (j % 2) * 0.5, 0.25 + k * 0.5, -9 + j * 0.65, 0);
  const trab = boneco(2, NANDO, 0, 0, 0, 0);
  const sacoMao = new THREE.Group(); sacoMao.position.set(0, 1.55, 0.78); g2.add(sacoMao);
  const corpoSaco = new THREE.Mesh(new RoundedBoxGeometry(0.95, 1.25, 0.5, 4, 0.13), mat("#eadfc3", { roughness: 0.9 })); sacoMao.add(corpoSaco);
  const rotulo = criarQuadro(0.8, 0.8, (g, W, H) => { g.fillStyle = "#f4ecd6"; g.fillRect(0, 0, W, H); g.fillStyle = "#c0392b"; g.fillRect(0, 0, W, H * 0.22); g.fillStyle = "#fff"; g.font = `bold ${W * 0.13}px sans-serif`; g.textAlign = "center"; g.fillText("ARROZ", W / 2, H * 0.16); g.fillStyle = "#2a2a2a"; g.font = `bold ${W * 0.3}px sans-serif`; g.fillText("13", W / 2, H * 0.58); g.font = `bold ${W * 0.2}px sans-serif`; g.fillText("quilos", W / 2, H * 0.84); }, "#eadfc3");
  rotulo.raiz.position.set(0, 0.0, 0.27); sacoMao.add(rotulo.raiz);

  // ===== 3: estrada + carreta (13 t) =====
  const g3 = G[3];
  const gr3 = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), mat("#8fbf7a", { roughness: 1 })); gr3.rotation.x = -Math.PI / 2; gr3.position.y = -0.05; g3.add(gr3);
  caixa(g3, mat("#3b3f46", { roughness: 0.95 }), 600, 0.06, 9, 0, 0.0, 0);
  for (let i = -12; i <= 12; i++) caixa(g3, mat("#e8d36a"), 2.2, 0.02, 0.18, i * 5, 0.04, 3.2);
  const carreta = new THREE.Group(); g3.add(carreta);
  caixa(carreta, mat("#d9302b", { roughness: 0.3 }), 2.4, 2.8, 2.5, 3.6, 2.0, 0);
  caixa(carreta, mat("#8fd0f0", { metalness: 0.5, roughness: 0.1 }), 0.1, 1.0, 2.1, 4.85, 2.5, 0);
  caixa(carreta, mat("#2b2e35"), 14, 0.35, 2.3, -2.5, 0.75, 0);
  caixa(carreta, mat("#3a4a63"), 11.5, 0.2, 2.6, -3.7, 1.15, 0);
  [-1, 1].forEach((s) => caixa(carreta, mat("#3a4a63"), 11.5, 1.1, 0.12, -3.7, 1.75, s * 1.3));
  caixa(carreta, mat("#3a4a63"), 0.12, 1.1, 2.6, -9.5, 1.75, 0); caixa(carreta, mat("#3a4a63"), 0.12, 1.1, 2.6, 2.05, 1.75, 0);
  const cargaCaminhao = monteEm(carreta, 1.5, -3.7, 1.2, 0, 1.0); cargaCaminhao.scale.set(3.9, 1.65, 1.0);
  [-8.5, -6.9, -5.3, 1.9, 4.2].forEach((wx) => [-1.2, 1.2].forEach((wz) => {
    const r = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.5, 20), mat("#16181c", { roughness: 0.9 })); r.rotation.x = Math.PI / 2; r.position.set(wx, 0.62, wz); carreta.add(r);
    const a = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.52, 14), mat("#c4c9d0", { metalness: 0.8, roughness: 0.3 })); a.rotation.x = Math.PI / 2; a.position.set(wx, 0.62, wz); carreta.add(a);
  }));
  const mot = boneco(3, { ...NANDO, roupa: "#2f6fb3", corChapeu: "#2f6fb3" }, 6.6, 0, 3.6, -0.7);
  for (let i = 0; i < 9; i++) { const s = 1 + (i % 3) * 0.3; const tr = new THREE.Group(); caixa(tr, mat("#6b4a2b"), 0.3 * s, 1.6 * s, 0.3 * s, 0, 0.8 * s, 0); const c = new THREE.Mesh(new THREE.SphereGeometry(1.1 * s, 14, 10), mat("#3f9a4a")); c.position.y = 2.2 * s; tr.add(c); tr.position.set(-40 + i * 10, 0, -14 - (i % 2) * 5); g3.add(tr); }

  // ===== 4: navio graneleiro (13,7 mil t) =====
  const g4 = G[4];
  const agua = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000), mat("#2a6f9a", { roughness: 0.25, metalness: 0.1 })); agua.rotation.x = -Math.PI / 2; agua.position.y = -0.2; g4.add(agua);
  const contorno = new THREE.Shape(); contorno.moveTo(-75, -11); contorno.lineTo(55, -11); contorno.quadraticCurveTo(85, -8, 100, 0); contorno.quadraticCurveTo(85, 8, 55, 11); contorno.lineTo(-75, 11); contorno.closePath();
  const casco = new THREE.Mesh(new THREE.ExtrudeGeometry(contorno, { depth: 12, bevelEnabled: false }), mat("#a3261f", { roughness: 0.5 })); casco.rotation.x = Math.PI / 2; casco.position.y = 5; g4.add(casco);
  const faixa = new THREE.Mesh(new THREE.ExtrudeGeometry(contorno, { depth: 4.05, bevelEnabled: false }), mat("#26324a", { roughness: 0.55 })); faixa.rotation.x = Math.PI / 2; faixa.position.y = 5.01; faixa.scale.set(1.001, 1.001, 1); g4.add(faixa);
  caixa(g4, mat("#6b7280", { roughness: 0.8 }), 140, 0.4, 20, 5, 5.2, 0);
  [-50, -22, 6, 34, 56].forEach((x) => caixa(g4, mat("#2f8f5b"), 22, 1.6, 17, x - 5, 6.0, 0));
  caixa(g4, mat("#f2f2f2"), 16, 14, 18, -64, 12.5, 0); caixa(g4, mat("#8fd0f0", { metalness: 0.4, roughness: 0.1 }), 0.3, 3, 15, -55.9, 17, 0); caixa(g4, mat("#f2f2f2"), 8, 6, 12, -64, 21, 0);
  cil(g4, mat("#d9302b"), 2.2, 8, -68, 26, 0);
  const cargaNavio = monteEm(g4, 14, -8, 6.4, 0, 1.0); cargaNavio.scale.set(24, 14, 10);

  // ===== 5: fazenda (monte de 14 milhões de t ≈ 200 m) + silos =====
  const g5 = G[5];
  const campo = new THREE.Mesh(new THREE.PlaneGeometry(8000, 8000), mat("#a5c46a", { roughness: 1 })); campo.rotation.x = -Math.PI / 2; campo.position.y = -0.1; g5.add(campo);
  monteEm(g5, 202, 0, 0, -40, 1.0);
  const silos = new THREE.Group(); g5.add(silos);
  for (let i = 0; i < 4; i++) { const cx = -110 + i * 24, cz = 150; cil(silos, mat("#c9ced6", { metalness: 0.5, roughness: 0.35 }), 9, 34, cx, 17, cz, 28); const tp = new THREE.Mesh(new THREE.ConeGeometry(9.4, 6, 28), mat("#9aa2ac", { metalness: 0.5, roughness: 0.4 })); tp.position.set(cx, 37, cz); silos.add(tp); }
  caixa(silos, mat("#8a909a"), 100, 8, 10, -80, 4, 180);

  // ===== 6: barras (Brasil colhe x casa 50) =====
  const g6 = G[6];
  caixa(g6, mat("#f4f7fb", { roughness: 0.9 }), 80, 0.2, 80, 0, -0.1, 0);
  caixa(g6, mat("#dfe9f5", { roughness: 0.9 }), 80, 40, 0.3, 0, 20, -10);
  const barra = (x: number, cor: string) => { const m = new THREE.Mesh(new RoundedBoxGeometry(4.2, 1, 3.2, 3, 0.16), mat(cor, { roughness: 0.35 })); m.position.set(x, 0.5, 0); g6.add(m); return m; };
  const barBr = barra(-3.6, "#3fdc66"), barC50 = barra(3.6, "#e8d6a0");
  const rot6 = (txt: string, sub: string, cor: string) => criarQuadro(4.6, 1.4, (g, W, H) => { g.fillStyle = "#101826"; g.fillRect(0, 0, W, H); g.fillStyle = cor; g.textAlign = "center"; g.font = `bold ${W * 0.2}px sans-serif`; g.fillText(txt, W / 2, H * 0.55); g.fillStyle = "#cfd8e6"; g.font = `bold ${W * 0.09}px sans-serif`; g.fillText(sub, W / 2, H * 0.88); }, "#101826");
  const l1 = rot6("BRASIL", "colheita de 1 ano", "#3fdc66"), l2 = rot6("CASA 50", "uma casa só", "#ffd23f");
  l1.raiz.position.set(-3.6, 0.85, 1.9); l2.raiz.position.set(3.6, 0.85, 1.9); g6.add(l1.raiz, l2.raiz);

  // ===== 7: lavoura + calendário (600 anos) =====
  const g7 = G[7];
  const lav = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), mat("#7fae5a", { roughness: 1 })); lav.rotation.x = -Math.PI / 2; lav.position.y = -0.02; g7.add(lav);
  {
    const plantas = new THREE.InstancedMesh(new THREE.ConeGeometry(0.1, 0.9, 5), mat("#b5d45a", { roughness: 0.8 }), 2400); const rnd = sorteio(5);
    for (let i = 0; i < 2400; i++) { const x = ((i % 60) - 30) * 0.5 + (rnd() - 0.5) * 0.12, z = (Math.floor(i / 60) - 20) * 0.5 - 4; m4.compose(V.set(x, 0.45, z), Q.identity(), S3.set(1, 0.7 + rnd() * 0.7, 1)); plantas.setMatrixAt(i, m4); }
    g7.add(plantas);
  }
  const faz = boneco(7, FAZENDEIRO, 1.2, 0, 3.0, -0.4);
  const calend = criarQuadro(5.2, 6.4, (g, W, H) => {
    g.fillStyle = "#fffdf6"; g.fillRect(0, 0, W, H); g.fillStyle = "#c0392b"; g.fillRect(0, 0, W, H * 0.16); g.fillStyle = "#fff"; g.textAlign = "center"; g.font = `bold ${W * 0.11}px sans-serif`; g.fillText("CALENDÁRIO", W / 2, H * 0.11);
    g.fillStyle = "#b0b6c0"; for (let r = 0; r < 5; r++) for (let c = 0; c < 7; c++) g.fillRect(W * 0.07 + c * W * 0.125, H * 0.22 + r * H * 0.075, W * 0.1, H * 0.05);
    g.fillStyle = "#1c2330"; g.font = `bold ${W * 0.36}px sans-serif`; g.fillText("600", W / 2, H * 0.78); g.fillStyle = "#c0392b"; g.font = `bold ${W * 0.15}px sans-serif`; g.fillText("ANOS", W / 2, H * 0.92);
  }, "#3a2a1a");
  calend.raiz.position.set(-4.4, 3.4, -1); g7.add(calend.raiz);

  // ===== 8: mapa do Brasil (genérico) + maquete da régua =====
  const g8 = G[8];
  const mar = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), mat("#2a77b5", { roughness: 0.3 })); mar.rotation.x = -Math.PI / 2; mar.position.y = -0.05; g8.add(mar);
  const PT: [number, number][] = [[-60, 5.3], [-51.6, 4.3], [-50, 1.8], [-50, 0], [-48.5, -1.5], [-44.5, -2.4], [-41.5, -2.9], [-38.5, -3.7], [-35.2, -5.3], [-34.8, -7.2], [-35.4, -9.5], [-37.2, -11], [-38.5, -13], [-39, -17], [-39.8, -19.5], [-41, -22], [-44, -23], [-46.5, -24], [-48.6, -26], [-48.7, -28.5], [-50, -30.5], [-52, -32.5], [-53.4, -33.7], [-55.5, -30.5], [-57.6, -30.2], [-55.8, -28], [-54.5, -27], [-53.7, -25.6], [-54.6, -24], [-57.6, -22], [-58.2, -20], [-57.8, -17.6], [-60, -16.3], [-60.2, -13.5], [-63, -12.5], [-65, -10.3], [-68.5, -11], [-72.5, -9.5], [-73.5, -7.3], [-70, -4.2], [-69.8, -1], [-67, 2], [-64, 4.2], [-60.7, 5.2]];
  const K = 0.85, forma = new THREE.Shape(PT.map(([lo, la]) => new THREE.Vector2((lo + 57) * K, (la + 14) * K)));
  const terra = new THREE.Mesh(new THREE.ExtrudeGeometry(forma, { depth: 0.2, bevelEnabled: false }), mat("#3f9a4a", { roughness: 0.8 })); terra.rotation.x = -Math.PI / 2; g8.add(terra);
  const matCamada = mat("#f1e5c1", { roughness: 0.7 });
  const camada = new THREE.Mesh(new THREE.ExtrudeGeometry(forma, { depth: 1, bevelEnabled: false }), matCamada); camada.rotation.x = -Math.PI / 2; camada.position.y = 0.2; camada.scale.z = 0.001; g8.add(camada);
  const maq = new THREE.Group(); maq.position.set(100, 0, 0); g8.add(maq);
  caixa(maq, mat("#3f9a4a"), 9, 0.2, 8, 0, 0.1, 0.5);
  caixa(maq, matCamada, 8, 0.5, 6, 0, 0.45, -0.5);
  const regua = criarQuadro(0.46, 1.6, (g, W, H) => {
    g.fillStyle = "#f2c230"; g.fillRect(0, 0, W, H); g.fillStyle = "#1c1c1c"; g.font = `bold ${W * 0.2}px sans-serif`;
    for (let cm = 0; cm <= 15; cm++) { const y = H - (cm / 16) * H - H * 0.03; g.fillRect(0, y, cm % 5 === 0 ? W * 0.7 : W * 0.45, 3); if (cm % 5 === 0) { g.textAlign = "right"; g.fillText(String(cm), W * 0.98, y + 8); } }
  }, "#c9a227");
  regua.raiz.position.set(0.4, 0.2 + 0.8, 3.65); maq.add(regua.raiz);
  caixa(maq, mat("#d9302b"), 1.2, 0.025, 0.05, 0.35, 0.7, 3.35);
  const etiqueta = criarQuadro(1.1, 0.45, (g, W, H) => { g.fillStyle = "#d9302b"; g.fillRect(0, 0, W, H); g.fillStyle = "#fff"; g.font = `bold ${H * 0.75}px sans-serif`; g.textAlign = "center"; g.fillText("5 cm", W / 2, H * 0.78); }, "#d9302b");
  etiqueta.raiz.position.set(-0.95, 0.72, 3.6); maq.add(etiqueta.raiz);

  // ======= atualização por quadro =======
  const estado1 = (t: number) => {
    if (t >= C[16]) return { N: 0, s: 1, px: 0, pz: 0, vazio: true };
    if (t < C[4]) return { N: 3, s: 1, px: 0, pz: 0, vazio: false };
    const N = 3 + 61 * liso(t, C[4] + 0.05, C[4] + 2.75);
    const s = Math.min(1, HM / alturaPilha(N)), [px, pz] = posContinua(N);
    return { N, s, px, pz, vazio: false };
  };
  const atualizar = (t: number, _cam: THREE.Camera) => {
    const g = grupoEm(t), ox = X(g);
    G.forEach((gr, i) => { gr.visible = i === g; });
    sol.target.position.set(ox, 1, 0); sol.position.set(ox - 12, 22, 14);
    hemi.intensity = g === 0 ? 0.5 : 0.85; sol.intensity = g === 0 ? 1.0 : 1.9;
    const resp = { t };
    if (g === 0) {
      const riso = t < C[1], ri = riso ? 0.5 + 0.5 * Math.sin(t * 16) : 0;
      rei.aplicar({ ...resp, emocao: t < C[1] ? "feliz" : t < C[15] ? "surpreso" : "pensando", boca: t < C[1] ? ri : 0.3, olharX: t >= C[14] ? -0.4 : 0.2, bracoD: -0.5 });
      inv0.aplicar({ ...resp, emocao: "neutro", olharX: -0.5, bracoD: -0.3 });
    }
    if (g === 1) {
      const e = estado1(t);
      mundoMesa.scale.setScalar(e.s); mundoMesa.position.set(-e.s * e.px, 0, -e.s * e.pz);
      chao1.position.y = -3 * e.s;
      inventor1.raiz.visible = e.s === 1;
      sacoMesa.visible = t < C[2];
      inventor1.aplicar({ ...resp, emocao: t >= C[16] ? "feliz" : t < C[2] ? "neutro" : "feliz", bracoD: t >= C[16] ? -2.5 + 0.4 * Math.sin(t * 7) : -0.4, olharY: 0.2, boca: 0.2 });
      grs.forEach((gr, i) => {
        let a = 1, queda = 0;
        if (e.vazio) a = gr.n === 1 ? 1 : 0;
        else if (gr.ta !== undefined) { const u = (t - gr.ta) / 0.35; a = Math.max(0, Math.min(1, u * 3)); queda = Math.pow(1 - Math.min(1, Math.max(0, u)), 2) * 1.6; }
        else { a = Math.max(0, Math.min(1, e.N - gr.n + 1)); queda = Math.pow(1 - a, 2) * 0.8; }
        E.set((i % 3) * 0.12, gr.r, (i % 5) * 0.06); Q.setFromEuler(E);
        m4.compose(V.set(gr.x, gr.y + queda, gr.z), Q, S3.set(0.14 * a, 0.055 * a, 0.055 * a)); grao.setMatrixAt(i, m4);
      });
      grao.instanceMatrix.needsUpdate = true;
      montes.forEach((m, n) => { if (!m) return; const a = e.vazio ? 0 : Math.max(0, Math.min(1, e.N - n + 1)); m.visible = a > 0.001; if (m.visible) { const h = alturaPilha(n) * (0.3 + 0.7 * a); m.scale.set(h, h * a, h); } });
    }
    if (g === 2) { trab.aplicar({ ...resp, emocao: "feliz", bracoE: -1.35, bracoD: -1.35, abreE: 0.3, abreD: 0.3, olharX: 0.2 }); sacoMao.position.y = 1.55 + 0.03 * Math.sin((t - C[5]) * 4); }
    if (g === 3) mot.aplicar({ ...resp, emocao: "surpreso", bracoD: -2.4 + 0.3 * Math.sin(t * 5), olharX: 0.5 });
    if (g === 6) {
      const u = t - C[9], a = liso(u, 0.1, 1.0), b = liso(u, 0.9, 1.8);
      barBr.scale.y = 10.6 * a + 0.001; barBr.position.y = 0.5 * barBr.scale.y; barC50.scale.y = 14.07 * b + 0.001; barC50.position.y = 0.5 * barC50.scale.y;
    }
    if (g === 7) faz.aplicar({ ...resp, emocao: "surpreso", bracoD: -2.7 + 0.2 * Math.sin(t * 4), olharX: -0.6, olharY: 0.4 });
    if (g === 8) {
      const a = liso(t - C[13], 0.05, 1.5);
      camada.scale.z = Math.max(0.001, a); matCamada.color.set("#3f9a4a").lerp(new THREE.Color(CREME), a);
    }
  };
  return { raiz, atualizar };
};
