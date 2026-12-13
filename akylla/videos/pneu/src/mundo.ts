import * as THREE from "three";
import { criarCarro } from "../../../base/biblioteca/carro";
import { criarBoneco, criarMultidao } from "../../../base/kit/boneco3d";
import { liso } from "../../../base/mat";
import { aplicarVisual3d } from "../../../base/visual3d";
import { CENAS, cenaEm, fala, quando } from "./tempo";

// Pneu, formato "história com gente". Cada cena é um grupo longe dos outros (x = 400·k); só a da vez fica visível.
export const X = (k: number) => k * 400;
const mat = (cor: string, o: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color: cor, roughness: 0.6, ...o });
const caixa = (pai: THREE.Object3D, m: THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number) => {
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); pai.add(b); return b;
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
// cilindro/caixa esticado entre dois pontos
const ligar = (m: THREE.Object3D, a: THREE.Vector3, b: THREE.Vector3) => {
  const v = b.clone().sub(a); const len = v.length();
  m.position.copy(a).addScaledVector(v, 0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.normalize());
  m.scale.set(1, len, 1);
};

// ---------- Pneu ----------
// Eixo em z (roda de frente para a câmera). R = raio até o centro do tubo, tubo = meio-largura do pneu.
// corte = true: fatia de 270° mostrando as camadas (banda, cintas de aço, lonas, forro) na face que olha para +z (após girar -90° em y).
export const criarPneu = (corte: boolean, R = 0.8, tubo = 0.45) => {
  const raiz = new THREE.Group();
  const gira = new THREE.Group(); raiz.add(gira);
  const mBorracha = mat("#17181c", { roughness: 0.8 });
  const camadas: { nome: string; m: THREE.MeshStandardMaterial }[] = [];
  if (!corte) {
    gira.add(new THREE.Mesh(new THREE.TorusGeometry(R, tubo, 20, 56), mBorracha));
    const aro = new THREE.Mesh(new THREE.CylinderGeometry(R - tubo * 0.85, R - tubo * 0.85, tubo * 1.4, 32), mat("#c9ced6", { metalness: 0.85, roughness: 0.3 }));
    aro.rotation.x = Math.PI / 2; gira.add(aro);
    for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; const p = new THREE.Mesh(new THREE.BoxGeometry(0.1, R - tubo * 0.85 - 0.12, 0.12), mat("#8d949e", { metalness: 0.8, roughness: 0.35 })); p.position.set(Math.cos(a) * 0.17, Math.sin(a) * 0.17, tubo * 0.72); p.rotation.z = a - Math.PI / 2; gira.add(p); }
    const n = 34;
    for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; const b = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.09, tubo * 1.35), mBorracha); b.position.set(Math.cos(a) * (R + tubo - 0.02), Math.sin(a) * (R + tubo - 0.02), 0); b.rotation.z = a - Math.PI / 2; gira.add(b); }
  } else {
    const defs: [string, string, number, number, object?][] = [
      ["banda", "#1b1c21", tubo, tubo * 0.86], ["cintas", "#aab4c0", tubo * 0.86, tubo * 0.72, { metalness: 0.9, roughness: 0.25 }],
      ["lonas", "#efdc9a", tubo * 0.72, tubo * 0.58], ["forro", "#3b86e8", tubo * 0.58, tubo * 0.44], ["ar", "#dfe9f5", tubo * 0.44, 0],
    ];
    const corpo = new THREE.Group(); corpo.rotation.z = Math.PI / 2; gira.add(corpo);
    defs.forEach(([nome, cor, rExt, rInt, extra]) => {
      const m = mat(cor, { side: THREE.DoubleSide, ...(extra as object) });
      if (nome !== "ar") corpo.add(new THREE.Mesh(new THREE.TorusGeometry(R, rExt, 20, 48, Math.PI * 1.5), m));
      const cap = new THREE.Mesh(new THREE.RingGeometry(rInt, rExt, 32), m); // face de corte em (0, R, 0), normal +x
      cap.position.set(0, R, 0); cap.rotation.y = Math.PI / 2; gira.add(cap);
      camadas.push({ nome, m });
    });
    gira.rotation.y = -Math.PI / 2; // a face de corte passa a olhar para +z
  }
  return { raiz, gira, mBorracha, camadas, R, tubo };
};

export const construirMundo = () => {
  const raiz = new THREE.Group();
  const cenas: THREE.Group[] = CENAS.map((_, k) => { const g = new THREE.Group(); g.position.x = X(k); raiz.add(g); return g; });
  const hemi = new THREE.HemisphereLight("#dfe8ff", "#3a3040", 1.2);
  const sol = new THREE.DirectionalLight("#fff2dc", 2.4);
  sol.castShadow = true;
  raiz.add(hemi, sol, sol.target);
  const brilho = new THREE.PointLight("#ff8a3c", 0, 14, 1.5);
  raiz.add(brilho);

  const goodyear = () => criarBoneco({ pele: "#f0c8a8", roupa: "#7a5638", roupa2: "#58402c", calca: "#34302c", sapato: "#241c16", cabelo: "#5a4030", chapeu: "fedora", corChapeu: "#2f2a26", gravata: "#a8322e" });

  // ---------- 0 e 12: rua de dia, asfalto quente, o pneu e o curioso ----------
  const rua = (k: number) => {
    const g = cenas[k];
    caixa(g, mat("#3c3f46", { roughness: 0.95 }), 80, 0.2, 40, 0, -0.1, 0);
    caixa(g, mat("#b9b2a6"), 80, 0.25, 4, 0, 0.12, -7);
    for (let i = 0; i < 6; i++) caixa(g, mat(["#e0b48a", "#8fb4d8", "#d9d2c0", "#c98a7a", "#9ec7a8", "#e8cf8e"][i]), 8, 7 + rnd(i + k) * 6, 6, -22 + i * 8.6, 3.5, -12);
    const pneu = criarPneu(false); pneu.raiz.scale.setScalar(1.15); pneu.raiz.position.set(2.5, 1.45, 0.8); g.add(pneu.raiz);
    const carro = criarCarro({ cor: "#e24a3b" }); carro.g.scale.setScalar(0.16); carro.g.rotation.y = -Math.PI / 2; carro.g.position.set(-3.5, 0, -4.5); g.add(carro.g);
    const curioso = criarBoneco({ pele: "#c98a5e", roupa: "#3b6bff", roupa2: "#2a4fc0", calca: "#2b3350", chapeu: "bone", corChapeu: "#ffd23f" });
    curioso.raiz.position.set(0, 0, 0.8); g.add(curioso.raiz);
    const calor = pontos(160, 0.7, false); g.add(calor.o);
    return { g, pneu, curioso, calor };
  };
  const r0 = rua(0), r12 = rua(12);

  // ---------- 1: borracha virando gosma no calor ----------
  const g1 = cenas[1];
  caixa(g1, mat("#c9b896", { roughness: 0.95 }), 40, 0.2, 30, 0, -0.1, 0);
  caixa(g1, mat("#d8c7a4"), 40, 14, 0.3, 0, 7, -5);
  const sol1 = new THREE.Mesh(new THREE.SphereGeometry(0.9, 24, 18), new THREE.MeshBasicMaterial({ color: "#ffd23f" })); sol1.position.set(3.4, 6.2, -2.5); g1.add(sol1);
  const lump = new THREE.Mesh(new THREE.SphereGeometry(0.85, 28, 20), mat("#4a2f22", { roughness: 0.25, metalness: 0.05 })); g1.add(lump);
  const poca = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 0.05, 32), mat("#3a241a", { roughness: 0.2 })); poca.position.y = 0.03; g1.add(poca);
  const raios1 = pontos(140, 0.5); g1.add(raios1.o);
  const gy1 = goodyear(); gy1.raiz.position.set(-2.6, 0, 0.8); gy1.raiz.rotation.y = 0.6; g1.add(gy1.raiz);

  // ---------- 2: oficina do Goodyear (gastou tudo) ----------
  const g2 = cenas[2];
  caixa(g2, mat("#7a6048", { roughness: 0.9 }), 40, 0.2, 30, 0, -0.1, 0);
  caixa(g2, mat("#b9a98c"), 40, 14, 0.3, 0, 7, -5);
  caixa(g2, mat("#8a5a34"), 7, 0.25, 2.2, 0.5, 1.4, -1.6);
  [-2.8, 3.8].forEach((x) => caixa(g2, mat("#5a3c24"), 0.25, 1.4, 2, x, 0.7, -1.6));
  for (let i = 0; i < 6; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.22 + rnd(i) * 0.16, 14, 10), mat(["#4a2f22", "#6a4a38", "#2f2420"][i % 3], { roughness: 0.35 })); b.scale.y = 0.65; b.position.set(-2 + i * 1.05, 1.65, -1.6 + (rnd(i * 3) - 0.5) * 0.7); g2.add(b); }
  const gy2 = goodyear(); gy2.raiz.position.set(0.4, 0, 0.6); g2.add(gy2.raiz);

  // ---------- 3: cadeia (preso por dívidas) ----------
  const g3 = cenas[3];
  caixa(g3, mat("#6a6c74", { roughness: 0.95 }), 40, 0.2, 30, 0, -0.1, 0);
  caixa(g3, mat("#8a8c94"), 40, 14, 0.3, 0, 7, -4);
  const barra = mat("#2a2d34", { metalness: 0.7, roughness: 0.4 });
  for (let i = 0; i < 9; i++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 6, 12), barra); b.position.set(-3.6 + i * 0.9, 3, 2.3); g3.add(b); }
  caixa(g3, barra, 8, 0.2, 0.2, 0, 5.5, 2.3); caixa(g3, barra, 8, 0.2, 0.2, 0, 0.8, 2.3);
  const gy3 = goodyear(); gy3.raiz.position.set(0, 0, 0.3); g3.add(gy3.raiz);
  const janelaCela = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.8), new THREE.MeshBasicMaterial({ color: "#aee0ff" })); janelaCela.position.set(3.4, 4.6, -3.8); g3.add(janelaCela);

  // ---------- 4: o fogão ----------
  const g4 = cenas[4];
  caixa(g4, mat("#7a6048", { roughness: 0.9 }), 40, 0.2, 30, 0, -0.1, 0);
  caixa(g4, mat("#b9a98c"), 40, 14, 0.3, 0, 7, -4);
  caixa(g4, mat("#d9d6cf", { roughness: 0.4 }), 3.4, 1.8, 1.8, 1.3, 0.9, 0);
  const boca4 = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.1, 28), mat("#2a2420", { emissive: "#ff4a10", emissiveIntensity: 0 })); boca4.position.set(1.3, 1.85, 0); g4.add(boca4);
  const lump4 = new THREE.Mesh(new THREE.SphereGeometry(0.42, 22, 16), mat("#4a2f22", { roughness: 0.3 })); g4.add(lump4);
  const enxofre = pontos(90, 0.22, false); g4.add(enxofre.o);
  const fumo4 = pontos(120, 0.8, false); g4.add(fumo4.o);
  const gy4 = goodyear(); gy4.raiz.position.set(-1.3, 0, 1.3); gy4.raiz.rotation.y = 0.5; g4.add(gy4.raiz);

  // ---------- 5: a borracha ficou elástica (bola que quica) ----------
  const g5 = cenas[5];
  caixa(g5, mat("#7a6048", { roughness: 0.9 }), 40, 0.2, 30, 0, -0.1, 0);
  caixa(g5, mat("#c8b894"), 40, 14, 0.3, 0, 7, -4);
  const bola = new THREE.Mesh(new THREE.SphereGeometry(0.62, 28, 20), mat("#2b2c33", { roughness: 0.4 })); g5.add(bola);
  const estrelas = pontos(60, 0.4); g5.add(estrelas.o);
  const gy5 = goodyear(); gy5.raiz.position.set(-1.7, 0, 0.2); gy5.raiz.rotation.y = 0.35; g5.add(gy5.raiz);

  // ---------- 6: pneu inteiro ----------
  const g6 = cenas[6];
  caixa(g6, mat("#c9d0da"), 60, 0.2, 40, 0, -0.1, 0);
  caixa(g6, mat("#8fa4c8"), 60, 20, 0.3, 0, 10, -6);
  const pneu6 = criarPneu(false); pneu6.raiz.scale.setScalar(1.3); pneu6.raiz.position.set(0, 1.65, 0); g6.add(pneu6.raiz);

  // ---------- 7: pneu cortado, camadas ----------
  const g7 = cenas[7];
  caixa(g7, mat("#c9d0da"), 60, 0.2, 40, 0, -0.1, 0);
  caixa(g7, mat("#8fa4c8"), 60, 20, 0.3, 0, 10, -6);
  const corte7 = criarPneu(true); corte7.raiz.position.set(0, 1.25, 0); g7.add(corte7.raiz);

  // ---------- 8: molde/prensa ----------
  const g8 = cenas[8];
  caixa(g8, mat("#58606c"), 60, 0.2, 40, 0, -0.1, 0);
  caixa(g8, mat("#3a3f4a"), 60, 20, 0.3, 0, 10, -6);
  const mPlaca = mat("#7a828e", { metalness: 0.8, roughness: 0.35, emissive: "#ff5a10", emissiveIntensity: 0 });
  caixa(g8, mat("#4a505a", { metalness: 0.6 }), 5.4, 0.3, 5.4, 0, 0.15, 0);
  caixa(g8, mPlaca, 4.6, 0.6, 4.6, 0, 0.6, 0);
  const placaCima = caixa(g8, mPlaca, 4.6, 0.6, 4.6, 0, 4, 0);
  [-2.6, 2.6].forEach((x) => caixa(g8, mat("#4a505a", { metalness: 0.6 }), 0.4, 6, 0.4, x, 3, -2.4));
  const pneu8 = criarPneu(false); pneu8.raiz.rotation.x = -Math.PI / 2; pneu8.raiz.scale.setScalar(1.35); pneu8.raiz.position.set(0, 0.9 + 0.45 * 1.35, 0); g8.add(pneu8.raiz);
  const vapor = pontos(160, 0.9, false); g8.add(vapor.o);

  // ---------- 9: moléculas (teia) ----------
  const g9 = cenas[9];
  caixa(g9, mat("#16213a"), 60, 0.2, 40, 0, -0.1, 0);
  const fundo9 = new THREE.Mesh(new THREE.PlaneGeometry(40, 20), new THREE.MeshBasicMaterial({ color: "#1b2c52" })); fundo9.position.set(0, 4, -3); g9.add(fundo9);
  const NC = 7, NJ = 12;
  const esf = new THREE.InstancedMesh(new THREE.SphereGeometry(0.17, 14, 10), mat("#7fd0ff", { roughness: 0.3, emissive: "#2a78c8", emissiveIntensity: 0.5 }), NC * NJ);
  esf.frustumCulled = false; g9.add(esf);
  const NP = 14;
  const pontes: THREE.Mesh[] = [];
  const mEnx = mat("#ffd23f", { emissive: "#ffb000", emissiveIntensity: 0.7, roughness: 0.3 });
  for (let i = 0; i < NP; i++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1, 8), mEnx); b.visible = false; g9.add(b); pontes.push(b); }
  const ponteDe = (i: number): [number, number, number] => [i % (NC - 1), 1 + Math.floor((i * 5) % (NJ - 2)), 0]; // cadeia, altura
  const posEsf = (t: number, c: number, j: number, amp: number) => new THREE.Vector3(-2.7 + c * 0.9 + Math.sin(t * 1.7 + c * 1.9 + j * 0.45) * 0.28 * amp, 0.9 + j * 0.27 + Math.sin(t * 1.1 + c * 2.3) * 0.45 * amp, Math.cos(c + j * 0.3) * 0.15);

  // ---------- 10: dívida ----------
  const g10 = cenas[10];
  caixa(g10, mat("#7a6048", { roughness: 0.9 }), 40, 0.2, 30, 0, -0.1, 0);
  caixa(g10, mat("#b9a98c"), 40, 14, 0.3, 0, 7, -4);
  const gy10 = goodyear(); gy10.raiz.position.set(-0.6, 0, 0.5); g10.add(gy10.raiz);
  const NM = 90;
  const moedas = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.36, 0.36, 0.1, 20), mat("#ffc83a", { metalness: 0.9, roughness: 0.25 }), NM);
  moedas.frustumCulled = false; g10.add(moedas);

  // ---------- 11: estrada, carros rodando ----------
  const g11 = cenas[11];
  caixa(g11, mat("#3a3d44", { roughness: 0.95 }), 120, 0.2, 14, 0, -0.1, 0);
  caixa(g11, mat("#5fa860", { roughness: 1 }), 120, 0.2, 40, 0, -0.12, -20);
  const faixas: THREE.Mesh[] = [];
  for (let i = 0; i < 16; i++) faixas.push(caixa(g11, new THREE.MeshBasicMaterial({ color: "#f4f1e8" }), 2, 0.02, 0.2, 0, 0.02, 0));
  const carros11 = ["#e24a3b", "#ffd23f", "#3b86e8", "#4fbf6a"].map((cor, i) => {
    const c = criarCarro({ cor }); c.g.scale.setScalar(0.16); c.g.rotation.y = -Math.PI / 2; c.g.position.set(0, 0, i % 2 ? 2.2 : -1.2); g11.add(c.g); return c;
  });
  const gy11 = goodyear(); gy11.raiz.position.set(7, 0, 5.5); gy11.raiz.rotation.y = -0.6; g11.add(gy11.raiz);

  aplicarVisual3d(raiz, { alvo: [0, 1.5, 0], sol: [-12, 20, 14], area: 22 });

  // ================= animação =================
  const d = new THREE.Object3D();
  const v1 = new THREE.Vector3(), v2 = new THREE.Vector3();
  const atualizar = (t: number, _cam: THREE.Camera) => {
    void _cam;
    const k = cenaEm(t);
    cenas.forEach((g, i) => { g.visible = i === k; });
    const ox = X(k);
    sol.target.position.set(ox, 1, 0); sol.position.set(ox - 12, 20, 14);
    hemi.intensity = k === 9 ? 0.7 : 1.2; sol.intensity = k === 9 ? 1.0 : 2.4;
    brilho.intensity = 0;
    const u = t - CENAS[k];

    // ---- rua (0 e 12) ----
    const animaRua = (r: typeof r0) => {
      r.curioso.aplicar({ t, emocao: u < 1.4 ? "pensando" : "surpreso", olharX: 0.7, boca: fala(t) * 0.5 });
      r.pneu.gira.rotation.z = 0; r.pneu.raiz.rotation.y = -0.35 + 0.05 * Math.sin(t);
      for (let i = 0; i < r.calor.n; i++) {
        const f = (t * 0.45 + rnd(i)) % 1;
        r.calor.p.setXYZ(i, -10 + rnd(i * 3) * 20, 0.2 + f * 2.6, -6 + rnd(i * 5) * 9 + Math.sin(t * 3 + i) * 0.1);
        const v = 0.9 - f * 0.55; r.calor.c.setXYZ(i, v, v * 0.92, v * 0.8);
      }
      r.calor.m.opacity = 0.35;
      r.calor.p.needsUpdate = r.calor.c.needsUpdate = true;
    };
    if (k === 0) animaRua(r0);
    if (k === 12) animaRua(r12);

    // ---- 1: gosma ----
    if (k === 1) {
      const m = liso(u, 0.3, 3.2);
      lump.scale.set(1 + 0.95 * m, 1 - 0.78 * m, 1 + 0.95 * m); lump.position.set(0, 0.85 * (1 - 0.78 * m), 0);
      poca.scale.set(0.2 + 2.0 * m, 1, 0.2 + 2.0 * m);
      gy1.aplicar({ t, emocao: "triste", olharX: -0.5, olharY: -0.3, boca: fala(t) * 0.4 });
      for (let i = 0; i < raios1.n; i++) { const f = (t * 0.8 + rnd(i)) % 1; raios1.p.setXYZ(i, 3.4 - f * 3.4 + (rnd(i * 3) - 0.5) * 0.9, 6.2 - f * 5.2, -2.5 + f * 2.5); raios1.c.setXYZ(i, 1, 0.8 - f * 0.3, 0.25); }
      raios1.m.opacity = 0.7; raios1.p.needsUpdate = raios1.c.needsUpdate = true;
    }
    // ---- 2: oficina ----
    if (k === 2) gy2.aplicar({ t, emocao: u < 1.35 ? "pensando" : "triste", olharX: 0.3 * Math.sin(t), olharY: -0.2, bracoE: -0.4, bracoD: -0.4, boca: fala(t) * 0.5 });
    // ---- 3: cadeia ----
    if (k === 3) gy3.aplicar({ t, emocao: "triste", bracoE: -2.4, bracoD: -2.4, abreE: 0.3, abreD: 0.3, olharY: 0.1, boca: fala(t) * 0.4 });
    // ---- 4: fogão ----
    if (k === 4) {
      const cai = quando("derrubou", CENAS[4]);
      const f = liso(t, cai, cai + 0.55);
      lump4.position.set(1.3, 5.2 - f * (5.2 - 2.3), 0);
      const quente = liso(t, cai + 0.5, cai + 2.2);
      (boca4.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.5 + 1.6 * liso(t, CENAS[4] + 1.2, cai);
      brilho.intensity = 18 * quente; brilho.position.set(ox + 1.3, 2.6, 1.2);
      (lump4.material as THREE.MeshStandardMaterial).color.set("#4a2f22").lerp(new THREE.Color("#25262c"), quente);
      lump4.scale.setScalar(1 - 0.12 * Math.sin(Math.min(1, (t - cai) * 1.2) * Math.PI) * (t > cai ? 1 : 0));
      for (let i = 0; i < enxofre.n; i++) { const g = ((t - cai) * 0.9 + rnd(i)) % 1; const an = rnd(i * 3) * 6.28; const vis = t > cai - 0.4; enxofre.p.setXYZ(i, vis ? lump4.position.x + Math.cos(an) * (0.2 + g * 0.5) : 0, vis ? lump4.position.y + 0.25 + g * 0.6 : -50, Math.sin(an) * (0.2 + g * 0.5)); enxofre.c.setXYZ(i, 1, 0.85, 0.15); }
      enxofre.p.needsUpdate = enxofre.c.needsUpdate = true;
      for (let i = 0; i < fumo4.n; i++) { const g = (t * 0.4 + rnd(i)) % 1; const vis = t > cai + 0.5; fumo4.p.setXYZ(i, 1.3 + Math.sin(i * 3 + t * 2) * 0.35 * g, vis ? 2.0 + g * 2.6 : -50, Math.cos(i) * 0.3); const v = 0.7 - g * 0.3; fumo4.c.setXYZ(i, v, v, v); }
      fumo4.m.opacity = 0.35; fumo4.p.needsUpdate = fumo4.c.needsUpdate = true;
      gy4.aplicar({ t, emocao: t > cai - 0.3 ? "surpreso" : "pensando", olharX: 0.8, olharY: 0.2, bracoD: t > cai ? -1.1 : 0.1, boca: fala(t) * 0.5 });
    }
    // ---- 5: bola elástica ----
    if (k === 5) {
      const dur = 0.62, ph = ((u * 1.0) % dur) / dur;
      const h = 4 * ph * (1 - ph);
      const toca = Math.max(0, 1 - Math.abs(ph - (ph < 0.5 ? 0 : 1)) * 14);
      bola.position.set(0.9, 0.55 + h * 2.4 - toca * 0.12, 0); bola.scale.set(1 + toca * 0.3, 1 - toca * 0.28, 1 + toca * 0.3);
      for (let i = 0; i < estrelas.n; i++) { const g = (u * 0.7 + rnd(i)) % 1; estrelas.p.setXYZ(i, 0.9 + Math.cos(i * 2.3) * (0.8 + g * 1.4), 1.2 + g * 2.4 + Math.sin(i) * 0.5, Math.sin(i * 1.7) * 0.8); estrelas.c.setXYZ(i, 1, 0.9, 0.4); }
      estrelas.m.opacity = u > 0.9 ? 0.7 : 0; estrelas.p.needsUpdate = estrelas.c.needsUpdate = true;
      gy5.aplicar({ t, emocao: "feliz", bracoE: -2.3, bracoD: -2.3, abreE: 0.5, abreD: 0.5, olharX: 0.6, pulo: Math.abs(Math.sin(u * 5)) * 0.15, boca: fala(t) * 0.6 });
    }
    // ---- 6: pneu inteiro girando ----
    if (k === 6) { pneu6.gira.rotation.z = -u * 2.2; pneu6.raiz.rotation.y = -0.7 + 0.5 * Math.sin(u * 0.9); }
    // ---- 7: camadas ----
    if (k === 7) {
      const janelas: Record<string, [number, number]> = { cintas: [quando("cintas", CENAS[7]), quando("lonas", CENAS[7]) - 0.05], lonas: [quando("lonas", CENAS[7]), quando("forro", CENAS[7]) - 0.05], forro: [quando("forro", CENAS[7]), quando("segura", CENAS[7]) + 0.9], banda: [CENAS[7], quando("cintas", CENAS[7]) - 0.05] };
      corte7.camadas.forEach((c) => {
        const j = janelas[c.nome]; const on = j ? (t >= j[0] && t < j[1] ? 1 : 0) : 0;
        c.m.emissive.set(c.nome === "forro" ? "#3b86e8" : c.nome === "lonas" ? "#e8c860" : c.nome === "banda" ? "#5a6070" : "#ffffff"); c.m.emissiveIntensity = on * (0.4 + 0.2 * Math.sin(t * 9));
      });
    }
    // ---- 8: molde ----
    if (k === 8) {
      const fecha = liso(u, 0.3, 1.9);
      placaCima.position.y = 4.4 - fecha * (4.4 - 2.05);
      const calor = liso(u, 1.6, 3.2);
      mPlaca.emissiveIntensity = 0.1 + 1.1 * calor; brilho.intensity = 35 * calor; brilho.position.set(ox, 1.6, 4);
      pneu8.mBorracha.color.set("#6a625a").lerp(new THREE.Color("#101114"), calor);
      for (let i = 0; i < vapor.n; i++) { const g = (t * 0.5 + rnd(i)) % 1; const vis = fecha > 0.9; const a = rnd(i * 3) * 6.28; vapor.p.setXYZ(i, vis ? Math.cos(a) * (2.4 + g * 0.7) : 0, vis ? 1.0 + g * 2.8 : -50, vis ? Math.sin(a) * (2.4 + g * 0.7) : 0); const v = 0.95 - g * 0.4; vapor.c.setXYZ(i, v, v, v); }
      vapor.m.opacity = 0.4; vapor.p.needsUpdate = vapor.c.needsUpdate = true;
    }
    // ---- 9: teia de moléculas ----
    if (k === 9) {
      const ligadas = Math.floor(NP * liso(u, 0.6, 2.4));
      const amp = 1 - 0.85 * liso(u, 0.6, 2.6);
      for (let c = 0; c < NC; c++) for (let j = 0; j < NJ; j++) { const p = posEsf(t, c, j, amp); d.position.copy(p); d.rotation.set(0, 0, 0); d.scale.setScalar(1); d.updateMatrix(); esf.setMatrixAt(c * NJ + j, d.matrix); }
      esf.instanceMatrix.needsUpdate = true;
      pontes.forEach((b, i) => {
        const [c, j] = ponteDe(i);
        b.visible = i < ligadas;
        if (b.visible) { ligar(b, posEsf(t, c, j, amp), posEsf(t, c + 1, j, amp)); b.scale.x = b.scale.z = 1 + 0.6 * Math.exp(-Math.max(0, u - 0.6 - (i / NP) * 1.8) * 4); }
      });
      void v1; void v2;
    }
    // ---- 10: dívida ----
    if (k === 10) {
      const n = Math.round(NM * liso(u, 0.3, 2.4));
      for (let i = 0; i < NM; i++) { const col = i % 3, alt = Math.floor(i / 3); d.position.set(1.7 + col * 0.8 + (rnd(i) - 0.5) * 0.08, 0.05 + alt * 0.105, 0.3 + (col === 1 ? 0.4 : 0)); d.rotation.set(0, rnd(i * 3) * 6, 0); d.scale.setScalar(i < n ? 1 : 0); d.updateMatrix(); moedas.setMatrixAt(i, d.matrix); }
      moedas.instanceMatrix.needsUpdate = true;
      gy10.aplicar({ t, emocao: "triste", olharX: 0.6, olharY: -0.3, bracoE: 0.1, bracoD: 0.1, boca: fala(t) * 0.5 });
    }
    // ---- 11: estrada ----
    if (k === 11) {
      faixas.forEach((f, i) => { f.position.x = ((((i * 6 - u * 11) + 48) % 96) + 96) % 96 - 48; f.position.z = 0.5; });
      carros11.forEach((c, i) => {
        const x = ((((i * 10 + u * 7) + 20) % 40) + 40) % 40 - 20; c.g.position.x = x;
        c.rodas.forEach((r) => { r.gira.rotation.x = -(u * 7 + i * 10) / (r.raio * 0.16); });
      });
      gy11.aplicar({ t, emocao: "feliz", bracoD: -2.4, abreD: 0.4, olharX: -0.8, boca: fala(t) * 0.5 });
    }
  };
  void criarMultidao;
  return { raiz, atualizar };
};
