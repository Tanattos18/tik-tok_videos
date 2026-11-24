import * as THREE from "three";

// KIT DE CENA do Akylla (24/11/2026, formato "história com gente"): boneco 3D próprio do canal.
// Corpo de brinquedo de vinil (cápsula), cabeça grande redonda, olhos grandes com sobrancelha, braços e pernas curtos.
// Desenho original (nada de copiar personagens de outros canais). ~2,4 unidades de altura; os pés ficam em y = 0.
// Uso: const b = criarBoneco({ pele, roupa, ... }); cena.add(b.raiz); a cada quadro b.aplicar({ t, ... }).

export type Chapeu = "fedora" | "bone" | "capuz" | "capacete" | null;
export type Look = {
  pele: string; roupa: string; roupa2?: string; calca: string; sapato?: string; cabelo?: string;
  chapeu?: Chapeu; corChapeu?: string; oculos?: boolean; bigode?: string; gravata?: string; escala?: number;
};
export type Emocao = "neutro" | "feliz" | "triste" | "bravo" | "surpreso" | "tosse" | "pensando";
export type Pose = {
  t: number; andar?: number; fase?: number; bracoE?: number; bracoD?: number; abreE?: number; abreD?: number;
  olharX?: number; olharY?: number; boca?: number; emocao?: Emocao; pulo?: number; inclina?: number; piscar?: boolean;
};

const mat = (cor: string, o: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color: cor, roughness: 0.55, metalness: 0, ...o });
const piscada = (t: number, s: number) => { const k = Math.floor((t + s) / 3.3); const c = k * 3.3 + 1.1 + ((Math.sin(k * 91.7 + s) * 0.5 + 0.5) * 1.6); return Math.abs(t + s - c) < 0.07; };

export const criarBoneco = (l: Look) => {
  const raiz = new THREE.Group();
  const corpo = new THREE.Group();
  corpo.scale.setScalar(l.escala ?? 1);
  raiz.add(corpo);
  const mRoupa = mat(l.roupa), mRoupa2 = mat(l.roupa2 ?? l.roupa), mPele = mat(l.pele, { roughness: 0.6 }), mCalca = mat(l.calca), mSapato = mat(l.sapato ?? "#2a2a2e");
  // Pernas
  const pernas = [-1, 1].map((s) => {
    const g = new THREE.Group(); g.position.set(s * 0.2, 0.62, 0); corpo.add(g);
    const p = new THREE.Mesh(new THREE.CapsuleGeometry(0.13, 0.36, 4, 10), mCalca); p.position.y = -0.27; g.add(p);
    const sap = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 10), mSapato); sap.scale.set(1, 0.6, 1.45); sap.position.set(0, -0.56, 0.06); g.add(sap);
    return g;
  });
  // Tronco
  const tronco = new THREE.Group(); tronco.position.y = 0.62; corpo.add(tronco);
  const barriga = new THREE.Mesh(new THREE.CapsuleGeometry(0.4, 0.42, 6, 16), mRoupa); barriga.position.y = 0.42; tronco.add(barriga);
  const cinto = new THREE.Mesh(new THREE.CylinderGeometry(0.405, 0.405, 0.09, 24), mRoupa2); cinto.position.y = 0.12; tronco.add(cinto);
  if (l.gravata) { const gv = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.36, 4), mat(l.gravata)); gv.rotation.z = Math.PI; gv.position.set(0, 0.62, 0.39); tronco.add(gv); }
  // Braços (pivô no ombro)
  const bracos = [-1, 1].map((s) => {
    const g = new THREE.Group(); g.position.set(s * 0.42, 0.72, 0); tronco.add(g);
    const b = new THREE.Mesh(new THREE.CapsuleGeometry(0.1, 0.36, 4, 10), mRoupa); b.position.y = -0.26; g.add(b);
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 10), mPele); m.position.y = -0.52; g.add(m);
    return g;
  });
  // Cabeça
  const cabeca = new THREE.Group(); cabeca.position.y = 1.43; tronco.add(cabeca);
  const cranio = new THREE.Mesh(new THREE.SphereGeometry(0.52, 28, 20), mPele); cranio.scale.set(1.05, 0.98, 0.98); cabeca.add(cranio);
  if (l.cabelo) { const c = new THREE.Mesh(new THREE.SphereGeometry(0.535, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.42), mat(l.cabelo, { roughness: 0.8 })); c.rotation.x = -0.25; c.scale.set(1.05, 1, 1); cabeca.add(c); }
  // Olhos (brancos grandes, pupila que mexe, pálpebra que pisca)
  const mBranco = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.25 });
  const mPupila = new THREE.MeshStandardMaterial({ color: "#141018", roughness: 0.2 });
  const olhos = [-1, 1].map((s) => {
    const g = new THREE.Group(); g.position.set(s * 0.18, 0.08, 0.43); cabeca.add(g);
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 12), mBranco); b.scale.set(0.9, 1.15, 0.55); g.add(b);
    const p = new THREE.Mesh(new THREE.SphereGeometry(0.065, 12, 10), mPupila); p.position.z = 0.06; g.add(p);
    const brilho = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 6), new THREE.MeshBasicMaterial({ color: "#ffffff" })); brilho.position.set(0.02, 0.03, 0.09); p.add(brilho);
    const sobr = new THREE.Mesh(new THREE.CapsuleGeometry(0.025, 0.14, 3, 8), mat(l.cabelo ?? "#3a2a22")); sobr.rotation.z = Math.PI / 2; sobr.position.set(0, 0.21, 0.04); g.add(sobr);
    return { g, b, p, sobr };
  });
  // Boca (abre na fala), bochechas
  const mBoca = new THREE.MeshStandardMaterial({ color: "#5a1420", roughness: 0.6 });
  const boca = new THREE.Mesh(new THREE.SphereGeometry(0.09, 14, 10), mBoca); boca.scale.set(1.3, 0.25, 0.4); boca.position.set(0, -0.2, 0.47); cabeca.add(boca);
  [-1, 1].forEach((s) => { const bo = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), mat("#ff8a7a", { roughness: 0.8 })); bo.scale.set(1, 0.6, 0.3); bo.position.set(s * 0.33, -0.08, 0.4); cabeca.add(bo); });
  if (l.bigode) { const bg = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.2, 3, 8), mat(l.bigode, { roughness: 0.8 })); bg.rotation.z = Math.PI / 2; bg.position.set(0, -0.11, 0.49); cabeca.add(bg); }
  if (l.oculos) {
    const mAro = new THREE.MeshStandardMaterial({ color: "#1d1d22", metalness: 0.4, roughness: 0.3 });
    [-1, 1].forEach((s) => { const a = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.018, 8, 24), mAro); a.position.set(s * 0.18, 0.08, 0.53); cabeca.add(a); });
    const ponte = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.02, 0.02), mAro); ponte.position.set(0, 0.1, 0.54); cabeca.add(ponte);
  }
  // Chapéus
  const cc = mat(l.corChapeu ?? "#3a3530", { roughness: 0.7 });
  if (l.chapeu === "fedora") {
    const aba = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.05, 32), cc); aba.position.y = 0.38; cabeca.add(aba);
    const copa = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.47, 0.36, 28), cc); copa.position.y = 0.58; cabeca.add(copa);
    const fita = new THREE.Mesh(new THREE.CylinderGeometry(0.475, 0.475, 0.08, 28), mat("#1c1a18")); fita.position.y = 0.45; cabeca.add(fita);
  } else if (l.chapeu === "bone") {
    const copa = new THREE.Mesh(new THREE.SphereGeometry(0.55, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), cc); copa.position.y = 0.12; cabeca.add(copa);
    const aba = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.04, 24, 1, false, -Math.PI / 2, Math.PI), cc); aba.position.set(0, 0.16, 0.42); cabeca.add(aba);
  } else if (l.chapeu === "capuz") {
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.6, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.62), cc); cap.rotation.x = -0.5; cap.position.set(0, 0.02, -0.05); cabeca.add(cap);
  } else if (l.chapeu === "capacete") {
    const c = new THREE.Mesh(new THREE.SphereGeometry(0.58, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), cc); c.position.y = 0.1; cabeca.add(c);
    const aba = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.66, 0.04, 28), cc); aba.position.y = 0.12; cabeca.add(aba);
  }

  const aplicar = (p: Pose) => {
    const andar = p.andar ?? 0, fase = p.fase ?? p.t * 9;
    const passo = Math.sin(fase) * andar;
    pernas[0].rotation.x = passo * 0.7; pernas[1].rotation.x = -passo * 0.7;
    const quica = Math.abs(Math.sin(fase)) * 0.06 * andar + (p.pulo ?? 0);
    const resp = Math.sin(p.t * 2.2) * 0.012;
    tronco.position.y = 0.62 + quica + resp;
    tronco.rotation.z = Math.sin(fase) * 0.05 * andar;
    tronco.rotation.x = p.inclina ?? 0;
    const em = p.emocao ?? "neutro";
    // braços: valor em radianos (para a frente = negativo em x); "abre" para o lado
    const tosse = em === "tosse" ? 1 : 0;
    bracos[0].rotation.x = (p.bracoE ?? -passo * 0.6) - tosse * 1.9;
    bracos[1].rotation.x = (p.bracoD ?? passo * 0.6) - tosse * 1.6;
    bracos[0].rotation.z = -(p.abreE ?? 0.12) + tosse * 0.6;
    bracos[1].rotation.z = (p.abreD ?? 0.12) - tosse * 0.5;
    cabeca.rotation.y = (p.olharX ?? 0) * 0.5;
    cabeca.rotation.x = -(p.olharY ?? 0) * 0.3 + tosse * 0.25 * Math.abs(Math.sin(p.t * 9));
    cabeca.rotation.z = em === "pensando" ? 0.15 : 0;
    const pisc = p.piscar !== false && piscada(p.t, l.pele.length);
    olhos.forEach((o, i) => {
      const s = i ? 1 : -1;
      o.b.scale.y = pisc || tosse ? 0.12 : em === "surpreso" ? 1.4 : em === "feliz" ? 0.85 : 1.15;
      o.p.position.x = (p.olharX ?? 0) * 0.04; o.p.position.y = (p.olharY ?? 0) * 0.04 + (em === "triste" ? -0.02 : 0);
      o.p.visible = !(pisc || tosse);
      const ang = em === "bravo" ? -0.45 : em === "triste" ? 0.4 : em === "surpreso" ? 0.1 : em === "pensando" && i ? -0.3 : 0;
      o.sobr.rotation.z = Math.PI / 2 + s * ang;
      o.sobr.position.y = em === "surpreso" ? 0.28 : 0.21;
    });
    const b = Math.max(p.boca ?? 0, em === "surpreso" ? 0.8 : 0, tosse * (0.6 + 0.4 * Math.abs(Math.sin(p.t * 12))));
    boca.scale.set(em === "feliz" ? 1.6 : 1.3 - b * 0.4, 0.25 + b * 1.5, 0.4);
    boca.position.y = em === "triste" ? -0.24 : -0.2;
  };
  aplicar({ t: 0 });
  return { raiz, aplicar };
};

// Multidão barata (instanciada): corpo + cabeça + 2 olhos por pessoa, cores variadas.
export const criarMultidao = (n: number, cores: string[], peles: string[]) => {
  const g = new THREE.Group();
  const corpo = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.38, 0.5, 4, 10), mat("#ffffff"), n);
  const cab = new THREE.InstancedMesh(new THREE.SphereGeometry(0.46, 16, 12), mat("#ffffff", { roughness: 0.6 }), n);
  const olho = new THREE.InstancedMesh(new THREE.SphereGeometry(0.11, 10, 8), new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.3 }), n * 2);
  const pup = new THREE.InstancedMesh(new THREE.SphereGeometry(0.055, 8, 6), new THREE.MeshStandardMaterial({ color: "#141018" }), n * 2);
  [corpo, cab, olho, pup].forEach((m) => { m.frustumCulled = false; g.add(m); });
  for (let i = 0; i < n; i++) {
    corpo.setColorAt(i, new THREE.Color(cores[i % cores.length]));
    cab.setColorAt(i, new THREE.Color(peles[(i * 7) % peles.length]));
  }
  const d = new THREE.Object3D();
  // pos(i) devolve [x, z, rotY, quica, tosse(0..1)]
  const atualizar = (pos: (i: number) => [number, number, number, number, number]) => {
    for (let i = 0; i < n; i++) {
      const [x, z, ry, q, tos] = pos(i);
      d.rotation.set(tos * 0.35, ry, 0); d.scale.setScalar(1);
      d.position.set(x, 0.75 + q, z); d.updateMatrix(); corpo.setMatrixAt(i, d.matrix);
      d.position.set(x, 1.75 + q - tos * 0.1, z); d.updateMatrix(); cab.setMatrixAt(i, d.matrix);
      for (let k = 0; k < 2; k++) {
        const s = k ? 1 : -1;
        const ox = Math.cos(ry) * s * 0.16 + Math.sin(ry) * 0.4, oz = -Math.sin(ry) * s * 0.16 + Math.cos(ry) * 0.4;
        d.position.set(x + ox, 1.82 + q - tos * 0.12, z + oz);
        d.scale.set(1, tos > 0.5 ? 0.15 : 1.2, 1); d.updateMatrix(); olho.setMatrixAt(i * 2 + k, d.matrix);
        d.position.set(x + ox * 1.12, 1.82 + q - tos * 0.12, z + oz * 1.12); d.scale.setScalar(tos > 0.5 ? 0 : 1); d.updateMatrix(); pup.setMatrixAt(i * 2 + k, d.matrix);
      }
    }
    [corpo, cab, olho, pup].forEach((m) => { m.instanceMatrix.needsUpdate = true; });
  };
  return { raiz: g, atualizar };
};

// Quadro com textura desenhada em canvas (planta azul, lousa, cartaz). desenhar(ctx, w, h) é chamado uma vez.
export const criarQuadro = (w: number, h: number, desenhar: (g: CanvasRenderingContext2D, W: number, H: number) => void, moldura = "#6b4a2b", px = 1024) => {
  const c = document.createElement("canvas");
  c.width = px; c.height = Math.round((px * h) / w);
  desenhar(c.getContext("2d")!, c.width, c.height);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const g = new THREE.Group();
  const placa = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85 }));
  placa.position.z = 0.06; g.add(placa);
  const m = new THREE.Mesh(new THREE.BoxGeometry(w + 0.4, h + 0.4, 0.1), mat(moldura, { roughness: 0.7 })); g.add(m);
  return { raiz: g, tex, canvas: c };
};
