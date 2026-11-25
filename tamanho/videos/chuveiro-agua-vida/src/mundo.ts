import * as THREE from "three";
import { criarBoneco, criarQuadro } from "../../../../akylla/base/kit/boneco3d";
import { liso } from "../../../../akylla/base/mat";
import { aplicarVisual3d } from "../../../../akylla/base/visual3d";
import { CENAS, cenaEm } from "./tempo";

// Quanta água um chuveiro gasta numa vida de banhos: 17 cenas (cada uma num grupo em x = 400·k). Tudo deriva de t.
export const X = (k: number) => k * 400;
const mat = (cor: string, o: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color: cor, roughness: 0.6, ...o });
const caixa = (pai: THREE.Object3D, m: THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number) => {
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = true; b.receiveShadow = true; pai.add(b); return b;
};
const rnd = (s: number) => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const placa = (w: number, h: number, linhas: [string, number, string][], fundo: string, moldura = "#2a2d35") => criarQuadro(w, h, (g, W, H) => {
  g.fillStyle = fundo; g.fillRect(0, 0, W, H); g.textAlign = "center";
  linhas.forEach(([txt, y, cor], i) => { g.fillStyle = cor; g.font = `bold ${W * (i === 0 ? 0.2 : 0.1)}px sans-serif`; g.fillText(txt, W / 2, H * y); });
}, moldura);
const CIDA = { pele: "#c98f63", roupa: "#e0559a", roupa2: "#f4c2dc", calca: "#6a4a8a", cabelo: "#cfcfd6" };
const arvore = (g: THREE.Group, x: number, z: number, s = 1, cor = "#3f9a4a") => {
  caixa(g, mat("#6b4a2b"), 0.3 * s, 1.6 * s, 0.3 * s, x, 0.8 * s, z);
  const c = new THREE.Mesh(new THREE.SphereGeometry(1.1 * s, 14, 10), mat(cor)); c.position.set(x, 2.2 * s, z); c.castShadow = true; g.add(c);
};
const plano = (geo: THREE.BufferGeometry) => { (geo as unknown as { type: string }).type = "Plano"; return geo; }; // não deixa o visual arredondar a caixa

// Campo de caixas d'água de 1.000 L (instanciadas): `mostrar(f)` mostra a fração f delas, na ordem das filas
const MAT_CX = mat("#2f7fd0", { roughness: 0.4 }), MAT_TP = mat("#1d5fa8", { roughness: 0.4 });
const campoCaixas = (pai: THREE.Group, n: number, cols: number, z0: number, esp = 2.5) => {
  const corpo = new THREE.InstancedMesh(new THREE.CylinderGeometry(1.0, 1.0, 1.3, 14), MAT_CX, n);
  const tampa = new THREE.InstancedMesh(new THREE.CylinderGeometry(1.06, 1.06, 0.14, 14), MAT_TP, n);
  const d = new THREE.Object3D();
  for (let i = 0; i < n; i++) {
    const c = i % cols, r = Math.floor(i / cols);
    d.position.set((c - (cols - 1) / 2) * esp, 0.65, z0 - r * esp); d.updateMatrix(); corpo.setMatrixAt(i, d.matrix);
    d.position.y = 1.37; d.updateMatrix(); tampa.setMatrixAt(i, d.matrix);
  }
  corpo.castShadow = n < 600; tampa.castShadow = false; corpo.receiveShadow = false;
  corpo.frustumCulled = false; tampa.frustumCulled = false;
  pai.add(corpo, tampa);
  return { mostrar: (f: number) => { corpo.count = tampa.count = Math.max(0, Math.min(n, Math.round(n * f))); } };
};

// Piscina olímpica 50 x 25 m (1 m = 1,4 unidade): eixo longo em z, deck elevado a H, água sobe/desce com `nivel(f)`
export const PL = 70, PW = 35, PH = 2.8;
const piscina = (pai: THREE.Group, x: number, z: number) => {
  const p = new THREE.Group(); p.position.set(x, 0, z); pai.add(p);
  const deck = mat("#c9b88f", { roughness: 0.85 });
  caixa(p, deck, PW + 22, PH, 11, 0, PH / 2, -PL / 2 - 5.5); caixa(p, deck, PW + 22, PH, 11, 0, PH / 2, PL / 2 + 5.5);
  caixa(p, deck, 11, PH, PL, -PW / 2 - 5.5, PH / 2, 0); caixa(p, deck, 11, PH, PL, PW / 2 + 5.5, PH / 2, 0);
  caixa(p, mat("#5fb8d6", { roughness: 0.3 }), PW, 0.2, PL, 0, 0.1, 0);
  const agua = new THREE.Mesh(plano(new THREE.BoxGeometry(PW - 0.2, 1, PL - 0.2)), mat("#1fa0e0", { roughness: 0.12, metalness: 0.1, transparent: true, opacity: 0.92 }));
  agua.receiveShadow = true; p.add(agua);
  const cordas = Array.from({ length: 7 }, (_, i) => { const c = new THREE.Mesh(plano(new THREE.BoxGeometry(0.16, 0.12, PL - 0.4)), mat(i % 2 ? "#ff6a4a" : "#fff3c4")); c.position.x = -PW / 2 + (i + 1) * PW / 8; p.add(c); return c; });
  const blocos = Array.from({ length: 8 }, (_, i) => caixa(p, mat("#30343c"), 2.4, 0.6, 2, -PW / 2 + (i + 0.5) * PW / 8, PH + 0.3, PL / 2 + 1.2));
  blocos.forEach((b) => (b.castShadow = false));
  const nivel = (f: number) => { const h = Math.max(0.02, PH * f); agua.scale.y = h; agua.position.y = h / 2 + 0.2; cordas.forEach((c) => (c.position.y = h + 0.22)); };
  nivel(0);
  return { nivel };
};

export const construirMundo = () => {
  const raiz = new THREE.Group();
  const cenas: THREE.Group[] = CENAS.map((_, k) => { const g = new THREE.Group(); g.position.x = X(k); raiz.add(g); return g; });
  const hemi = new THREE.HemisphereLight("#e6f0ff", "#5a6a50", 1.4);
  const sol = new THREE.DirectionalLight("#fff4e0", 2.6); sol.castShadow = true;
  raiz.add(hemi, sol, sol.target);
  const chao = (k: number, cor: string, w = 700, d = 700) => { const m = caixa(cenas[k], mat(cor, { roughness: 0.95 }), w, 0.2, d, 0, -0.1, 0); m.castShadow = false; return cenas[k]; };
  const cida = (k: number, o: Partial<Parameters<typeof criarBoneco>[0]> = {}, x = 0, z = 0, ry = 0, y = 0) => { const b = criarBoneco({ ...CIDA, ...o }); b.raiz.position.set(x, y, z); b.raiz.rotation.y = ry; cenas[k].add(b.raiz); return b; };
  const touca = { chapeu: "capuz" as const, corChapeu: "#7fd6f5" };

  // Banheiro (cenas 0, 1, 2, 12, 13, 16): azulejo, box de vidro, chuveiro com gotas que caem
  const parede: THREE.Mesh[] = [];
  const NG = 70, bonecos: Record<number, ReturnType<typeof criarBoneco>> = {};
  const gotas: Record<number, THREE.InstancedMesh> = {};
  const vapores: Record<number, THREE.Mesh[]> = {};
  const registro: Record<number, THREE.Mesh> = {};
  [0, 1, 2, 12, 13, 16].forEach((k) => {
    const g = chao(k, "#f1ede4", 40, 34);
    parede.push(caixa(g, mat("#6cc3d8", { roughness: 0.9 }), 40, 12, 0.4, 0, 6, -4.5)); caixa(g, mat("#ffffff", { roughness: 0.9 }), 40, 0.3, 0.45, 0, 4.4, -4.25);
    for (let i = -9; i <= 9; i++) caixa(g, mat("#ffffff", { roughness: 0.9 }), 0.06, 8, 0.1, i * 2.2, 0.4 + 4, -4.28).castShadow = false; // rejunte
    caixa(g, mat("#b5c3c9"), 6.6, 0.12, 5.5, 0.1, 0.06, -1.7); // base do box
    caixa(g, mat("#c9d2d6", { metalness: 0.8, roughness: 0.25 }), 0.14, 4.6, 0.14, 0.6, 2.3, -4.2); // cano
    caixa(g, mat("#c9d2d6", { metalness: 0.8, roughness: 0.25 }), 0.14, 0.14, 1.6, 0.6, 4.6, -3.5); // braço
    const cab = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.5, 0.16, 20), mat("#dfe5e8", { metalness: 0.8, roughness: 0.2 })); cab.position.set(0.6, 4.55, -2.75); cab.rotation.x = 0.12; g.add(cab);
    const r = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.2, 14), mat("#d9342b")); r.rotation.x = Math.PI / 2; r.position.set(2.4, 2.8, -4.15); g.add(r); registro[k] = r;
    const gm = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.035, 0.035, 0.6, 5), new THREE.MeshBasicMaterial({ color: "#bfe9ff", transparent: true, opacity: 0.8 }), NG);
    gm.frustumCulled = false; g.add(gm); gotas[k] = gm;
    vapores[k] = Array.from({ length: 7 }, (_, i) => { const s = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0, depthWrite: false })); g.add(s); return s; });
    bonecos[k] = cida(k, touca, 0.6, -2.7, 0);
  });
  const relogio = placa(2.8, 2.8, [["15", 0.58, "#ffffff"], ["MINUTOS", 0.85, "#ffd23f"]], "#1f4d3a", "#6b4a2b"); relogio.raiz.position.set(-3.6, 5.6, -4.1); cenas[1].add(relogio.raiz);
  const relogio5 = placa(2.8, 2.8, [["5", 0.6, "#ffffff"], ["MINUTOS", 0.85, "#7fe39a"]], "#1f4d3a", "#6b4a2b"); relogio5.raiz.position.set(-3.6, 5.6, -4.1); cenas[13].add(relogio5.raiz);
  // 2: baldes de 10 L (13 e meio = 135 L) em volta dela
  const baldeMat = mat("#ff8a2b", { roughness: 0.45 }), aguaMat = mat("#34b8ea", { roughness: 0.1 });
  const baldes = Array.from({ length: 14 }, (_, i) => {
    const b = new THREE.Group(); const meio = i === 13;
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.42, 0.9, 16, 1, true), new THREE.MeshStandardMaterial({ color: "#ff8a2b", roughness: 0.45, side: THREE.DoubleSide })); c.position.y = 0.45; c.castShadow = true; b.add(c);
    const fundo = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.06, 16), baldeMat); fundo.position.y = 0.03; b.add(fundo);
    const ag = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.45, meio ? 0.4 : 0.78, 16), aguaMat); ag.position.y = meio ? 0.25 : 0.43; b.add(ag);
    const linha = Math.floor(i / 7), col = i % 7;
    b.position.set(-3.6 + col * 1.2, 0, 1.6 - linha * 1.5 + 2); cenas[2].add(b); return b;
  });
  // 3: uma caixa d'água de 1.000 L e as 7 gotas (banhos)
  { const g = chao(3, "#8fcf78"); [-14, 15].forEach((x, i) => arvore(g, x, -9 - i * 2, 1.4));
    const c = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 1.9, 2.4, 28), mat("#2f7fd0", { roughness: 0.35 })); c.position.set(0.6, 1.2, -1); c.castShadow = true; g.add(c);
    const t = new THREE.Mesh(new THREE.CylinderGeometry(1.98, 1.98, 0.22, 28), mat("#1d5fa8", { roughness: 0.35 })); t.position.set(0.6, 2.5, -1); t.castShadow = true; g.add(t);
    const q = placa(2.4, 1.2, [["1.000 L", 0.7, "#ffffff"]], "#2f7fd0", "#1d5fa8"); q.raiz.position.set(0.6, 1.2, 0.95); g.add(q.raiz); }
  const sete = Array.from({ length: 7 }, (_, i) => { const s = new THREE.Mesh(new THREE.SphereGeometry(0.34, 14, 10), mat("#34b8ea", { roughness: 0.1 })); s.scale.y = 1.3; s.castShadow = true; s.position.set(-2.4 + i * 0.95 + 0.6, 4.6, -1); cenas[3].add(s); return s; });
  bonecos[3] = cida(3, touca, -3.6, 1.4, 0.5);
  // 4 a 8: campos de caixas d'água
  const campos = {
    4: campoCaixas(chao(4, "#8fcf78"), 49, 7, -3),
    5: campoCaixas(chao(5, "#8fcf78"), 490, 22, -6),
    6: campoCaixas(chao(6, "#8fcf78"), 1972, 45, -8),
    8: campoCaixas(chao(8, "#8fcf78"), 3698, 62, -10),
  };
  [4, 5, 6, 7, 8].forEach((k) => { if (k === 7) chao(7, "#8fcf78"); [-14, 15].forEach((x, i) => arvore(cenas[k], x - (k > 4 ? 60 : 0) * (x < 0 ? 1 : -1), 6 - i * 1, 1.4)); });
  bonecos[4] = cida(4, touca, 0, 4.5, 0.2); bonecos[5] = cida(5, touca, 0, 5, 0.1); bonecos[6] = cida(6, touca, 0, 5, 0.1); bonecos[7] = cida(7, touca, 0, 1.4, 0.3); bonecos[8] = cida(8, touca, 0, 5, 0.1);
  const bolo = placa(1.6, 1.0, [["40", 0.72, "#ffd23f"]], "#d9342b", "#6b4a2b"); bolo.raiz.position.set(1.7, 2.2, 5.4); cenas[6].add(bolo.raiz);
  const folhas = Array.from({ length: 46 }, (_, i) => { const f = new THREE.Group(); const p = caixa(f, mat("#fffaf0", { roughness: 0.9 }), 0.9, 0.02, 1.1, 0, 0, 0); p.castShadow = false; caixa(f, mat("#d9342b"), 0.9, 0.025, 0.28, 0, 0.005, -0.4).castShadow = false; cenas[7].add(f); return { f, i }; });
  // 9, 10, 11, 14, 15: piscinas
  const grama = [9, 10, 11, 14, 15].map((k) => { const g = chao(k, "#8fcf78"); g.add(new THREE.Group()); return g; });
  void grama;
  const A9 = piscina(cenas[9], 0, 0);
  const A10 = piscina(cenas[10], 0, -43), B10 = piscina(cenas[10], 0, 43);
  const A11 = piscina(cenas[11], 0, 0); A11.nivel(1);
  const A14 = piscina(cenas[14], 0, 0);
  const A15 = piscina(cenas[15], 0, -43), B15 = piscina(cenas[15], 0, 43);
  bonecos[9] = cida(9, touca, -PW / 2 - 3, PL / 2 - 4, -0.5, PH); bonecos[11] = cida(11, touca, -PW / 2 - 3, PL / 2 - 6, 0.2, PH);
  [9, 11, 14].forEach((k) => [-1, 1].forEach((s) => arvore(cenas[k], s * 32, -20 + s * 5, 2.2)));

  aplicarVisual3d(raiz, { alvo: [0, 1.5, 0], sol: [-12, 20, 14], area: 40 });
  parede.forEach((m) => (m.receiveShadow = false)); // sombras grandes na parede viravam manchas
  const solGrande = (ox: number, grande: boolean) => { sol.target.position.set(ox, 1, grande ? -10 : 0); sol.position.set(ox - 12, 20, grande ? 4 : 14); };
  const atualizar = (t: number, _cam: THREE.Camera) => {
    const k = cenaEm(t); const ox = X(k); const u = t - CENAS[k];
    cenas.forEach((g, i) => { g.visible = i === k; });
    solGrande(ox, [5, 6, 8].includes(k));
    if (k >= 9 && [9, 10, 14, 15].includes(k)) { sol.position.set(ox - 30, 80, 60); sol.target.position.set(ox, 0, 0); const c = sol.shadow.camera as THREE.OrthographicCamera; c.left = -110; c.right = 110; c.top = 110; c.bottom = -110; c.far = 400; c.updateProjectionMatrix(); }
    else { const c = sol.shadow.camera as THREE.OrthographicCamera; if (c.right !== 40) { c.left = -40; c.right = 40; c.top = 40; c.bottom = -40; c.far = 200; c.updateProjectionMatrix(); } }
    const resp = { t };
    const d = new THREE.Object3D();
    // Chuveiro: gotas e vapor (forca 0 a 1)
    if (gotas[k]) {
      const forca = k === 12 ? 0.16 : k === 13 ? (u < 2.1 ? 1 : 0) : k === 16 ? (u < 0.5 ? 0.12 : 0) : 1;
      const n = Math.round(NG * forca);
      gotas[k].count = n;
      for (let i = 0; i < n; i++) {
        const vel = k === 12 ? 2.2 : 7 + rnd(i + 3) * 2.5; const ph = ((rnd(i) * 6 + t * vel / 4.4) % 1);
        const ang = rnd(i + 9) * Math.PI * 2, raio = Math.sqrt(rnd(i + 5)) * (k === 12 ? 0.25 : 0.55);
        d.position.set(0.6 + Math.cos(ang) * raio * (0.5 + ph * 0.5), 4.45 - ph * 4.4, -2.75 + Math.sin(ang) * raio * (0.5 + ph * 0.5)); d.scale.set(1, k === 12 ? 0.6 : 1, 1); d.updateMatrix(); gotas[k].setMatrixAt(i, d.matrix);
      }
      gotas[k].instanceMatrix.needsUpdate = true;
      vapores[k].forEach((s, i) => { const v = (u * 0.18 + i / 7) % 1; s.position.set(-0.8 + rnd(i) * 3.2, 1.5 + v * 3.5, -3.2 + rnd(i + 2) * 1.4); s.scale.setScalar(0.5 + v * 1.2); (s.material as THREE.MeshBasicMaterial).opacity = 0; });
      if (k === 13) registro[k].rotation.z = -liso(u, 1.9, 2.3) * 2.2;
    }
    if (k === 0) bonecos[0].aplicar({ ...resp, emocao: "feliz", bracoD: -2.5 + 0.5 * Math.sin(t * 6), bracoE: -2.2 + 0.4 * Math.sin(t * 6 + 2), olharX: 0.3 });
    if (k === 1) bonecos[1].aplicar({ ...resp, emocao: u < 0.9 ? "neutro" : "feliz", bracoD: -1.0 - 1.2 * liso(u, 0.9, 1.4), olharX: -0.4, boca: u > 0.9 ? 0.5 * Math.abs(Math.sin(t * 13)) : 0 });
    if (k === 2) {
      bonecos[2].raiz.position.set(2.8, 0, -1.2); bonecos[2].aplicar({ ...resp, emocao: "surpreso", olharX: -0.5, olharY: -0.2 });
      baldes.forEach((b, i) => { const s = 1 - Math.pow(1 - liso(u, 0.3 + i * 0.1, 0.55 + i * 0.1), 2); b.scale.setScalar(Math.max(0.001, s * (1 + 0.15 * Math.sin(Math.min(1, (u - 0.3 - i * 0.1) * 3) * Math.PI)))); });
    }
    if (k === 3) {
      bonecos[3].aplicar({ ...resp, emocao: "pensando", olharX: 0.5, bracoD: -1.6 });
      sete.forEach((s, i) => { const p = liso(u, 0.3 + i * 0.28, 0.55 + i * 0.28); s.scale.set(p, 1.3 * p, p); s.position.y = 4.6 + 0.12 * Math.sin(t * 4 + i); });
    }
    if (k === 4) { campos[4].mostrar(liso(u, 0.3, 2.4)); bonecos[4].aplicar({ ...resp, emocao: "feliz", olharY: 0.3, bracoD: -1.5 }); }
    if (k === 5) { campos[5].mostrar(liso(u, 0.2, 2.3)); bonecos[5].aplicar({ ...resp, emocao: "surpreso", olharY: 0.4 }); }
    if (k === 6) { campos[6].mostrar(liso(u, 0.2, 3.0)); bonecos[6].aplicar({ ...resp, emocao: "feliz", bracoD: -2.4 + 0.3 * Math.sin(t * 5), olharY: 0.3 }); }
    if (k === 7) {
      bonecos[7].aplicar({ ...resp, emocao: "surpreso", olharY: 0.5 });
      folhas.forEach(({ f, i }) => { const y = ((((rnd(i) * 14 - u * (7 + rnd(i + 2) * 3)) % 14) + 14) % 14) - 0.5; f.position.set(-4 + rnd(i + 7) * 8, y, -1.5 + rnd(i + 9) * 4); f.rotation.set(0.6 + t * (1 + rnd(i)), t * 0.7 + i, 0); });
    }
    if (k === 8) { campos[8].mostrar(liso(u, 0.4, 4.0)); bonecos[8].aplicar({ ...resp, emocao: "surpreso", olharY: 0.5, pulo: u > 3.8 ? Math.max(0, Math.sin((u - 3.8) * 8)) * 0.15 : 0 }); }
    if (k === 9) { A9.nivel(liso(u, 0.6, 3.0)); bonecos[9].aplicar({ ...resp, emocao: "surpreso", olharX: 0.5, bracoD: -2.0 * liso(u, 0.3, 0.8) }); }
    if (k === 10) { A10.nivel(liso(u, 0.3, 1.5)); B10.nivel(0.48 * liso(u, 1.5, 2.6)); }
    if (k === 11) bonecos[11].aplicar({ ...resp, emocao: "feliz", abreE: 0.6, abreD: 0.6, bracoE: -0.6, bracoD: -0.6, olharX: 0.4 });
    if (k === 12) bonecos[12].aplicar({ ...resp, emocao: "pensando", olharX: -0.3, olharY: 0.6, bracoD: -1.3 });
    if (k === 13) bonecos[13].aplicar({ ...resp, emocao: u < 2.1 ? "feliz" : "neutro", bracoD: -2.2 + 0.5 * Math.sin(t * 8), bracoE: -1.6 + 0.5 * Math.sin(t * 8 + 2), olharX: 0.3 });
    if (k === 14) A14.nivel(1 - 0.52 * liso(u, 0.4, 1.4));
    if (k === 15) { A15.nivel(1); B15.nivel(0.48 * liso(u, 0.2, 1.6)); }
    if (k === 16) bonecos[16].aplicar({ ...resp, emocao: u < 1.4 ? "pensando" : "feliz", olharX: 0.5, olharY: 0.5, bracoD: -1.4 });
  };
  return { raiz, atualizar };
};
