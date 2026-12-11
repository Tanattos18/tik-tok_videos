import * as THREE from "three";

// Personagens de blocos da turma principal (Lumi, Eloá e Miguel), todos originais.
// Mesma estrutura da Lumi dos episódios 1 a 3, com cabelo, roupa, estampa e altura configuráveis.

export type Visual = {
  pele: number; cabelo: number; mecha?: number; roupa: number; roupa2: number; perna: number; tenis: number; sola: number;
  estiloCabelo: "coques" | "cachos" | "bone"; acessorio?: number; roupaTipo: "moletom" | "vestido" | "camiseta";
  estampa: "estrela" | "coracao" | "dino"; corEstampa: number; mochila?: number; lanterna?: boolean; escala?: number;
  // 16/11/2026 (série bíblica): chapéu de turista, binóculo no pescoço, barba, véu/manto de cabeça e cajado
  chapeu?: number; boneVirado?: number; turbante?: number; touca?: number; cachecol?: number; binoculo?: boolean; barba?: number; veu?: number; cajado?: boolean; semEstampa?: boolean;
  // 18/11/2026 (EP 15): máscara e pé de pato de mergulho
  mascara?: boolean; nadadeiras?: boolean;
  // 07/12/2026 (EP 21): jaleco de cientista e lupa
  jaleco?: boolean; lupa?: boolean;
  // 07/12/2026 (EP 22): colete salva-vidas
  colete?: boolean;
};

export const LUMI: Visual = { pele: 0xc98a5e, cabelo: 0x3a2558, mecha: 0x25d6c6, roupa: 0xff6b4a, roupa2: 0xd94f33, perna: 0x3657c9, tenis: 0xf4f1e8, sola: 0xffc93c, estiloCabelo: "coques", roupaTipo: "moletom", estampa: "estrela", corEstampa: 0xffd84a, mochila: 0x3fbf6a, lanterna: true };
// Eloá, 7 anos, irmã mais nova do Miguel (mesmo tom de pele)
export const ELOA: Visual = { pele: 0xd9a07a, cabelo: 0x24150e, roupa: 0xffc928, roupa2: 0xf0a81c, perna: 0x9b5cf6, tenis: 0xff74b8, sola: 0xffffff, estiloCabelo: "cachos", acessorio: 0xff5fa2, roupaTipo: "vestido", estampa: "coracao", corEstampa: 0xff4f8b, escala: 0.92 };
// Miguel, 9 anos, irmão mais velho
export const MIGUEL: Visual = { pele: 0xd9a07a, cabelo: 0x5a3a22, roupa: 0x3fbf6a, roupa2: 0x2f9b52, perna: 0xd9b98a, tenis: 0xff4a4a, sola: 0xffffff, estiloCabelo: "bone", acessorio: 0x2f7de6, roupaTipo: "camiseta", estampa: "dino", corEstampa: 0xff8a2b, escala: 1.1 };

const tex = (() => {
  let t: THREE.CanvasTexture | null = null;
  return () => {
    if (t) return t;
    const c = document.createElement("canvas");
    c.width = c.height = 8;
    const g = c.getContext("2d")!;
    let s = 7;
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
      s = (s * 16807) % 2147483647;
      const v = 214 + (s % 42);
      g.fillStyle = `rgb(${v},${v},${v})`;
      g.fillRect(x, y, 1, 1);
    }
    t = new THREE.CanvasTexture(c);
    t.magFilter = t.minFilter = THREE.NearestFilter;
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };
})();
const caixa = (w: number, h: number, d: number, cor: number, x = 0, y = 0, z = 0, pai?: THREE.Object3D, liso = false) => {
  const c = new THREE.Color(cor);
  const m = new THREE.MeshLambertMaterial({ color: c, map: liso ? undefined : tex(), emissive: c, emissiveIntensity: 0.16 });
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
  b.position.set(x, y, z);
  pai?.add(b);
  return b;
};
const grupo = (x: number, y: number, z: number, pai: THREE.Object3D) => {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  pai.add(g);
  return g;
};
const pseudo = (s: number) => { const x = Math.sin(s * 91.7) * 4373.1; return x - Math.floor(x); };

export type Pose = {
  fase: number; andar: number; danca: number; batida: number; fala: number; boca: number; ergue: number; aceno: number;
  piscar: number; medo: number; triste: number; alegria: number; pitch: number; olhaX: number; olhaY: number; luz: number; t: number; salto: number;
  palmas?: number; pe?: number; toc?: number; carrega?: number; maos?: number; careta?: number;
};

export const criarPessoa = (v: Visual) => {
  const raiz = new THREE.Group();
  const escala = new THREE.Group();
  escala.scale.setScalar(v.escala ?? 1);
  raiz.add(escala);
  const corpo = grupo(0, 0, 0, escala);
  const pernaE = grupo(-0.25, 0.64, 0, corpo);
  const pernaD = grupo(0.25, 0.64, 0, corpo);
  for (const p of [pernaE, pernaD]) {
    caixa(0.42, 0.42, 0.46, v.perna, 0, -0.2, 0, p);
    caixa(0.42, 0.13, 0.5, v.roupaTipo === "vestido" ? v.perna : v.pele, 0, -0.44, 0, p);
    caixa(0.44, 0.12, 0.6, v.tenis, 0, -0.54, 0.04, p);
    caixa(0.45, 0.04, 0.62, v.sola, 0, -0.62, 0.04, p);
    if (v.nadadeiras) { caixa(0.62, 0.07, 1.0, 0xffb000, 0, -0.6, 0.62, p); caixa(0.7, 0.06, 0.5, 0xff8a00, 0, -0.6, 1.2, p); }
  }
  const tronco = grupo(0, 0.64, 0, corpo);
  caixa(1, 0.98, 0.62, v.roupa, 0, 0.49, 0, tronco);
  caixa(1.02, 0.14, 0.64, v.roupa2, 0, 0.06, 0, tronco);
  if (v.roupaTipo === "vestido") {
    caixa(1.24, 0.46, 0.84, v.roupa, 0, 0.0, 0, tronco);
    caixa(1.26, 0.08, 0.86, v.roupa2, 0, -0.2, 0, tronco);
  }
  // Estampa do peito, em pixels
  const desenhos = {
    estrela: [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]],
    coracao: [[-1, 1], [1, 1], [-1, 0], [0, 0], [1, 0], [0, -1]],
    dino: [[-1, 0], [0, 0], [1, 0], [1, 1], [2, 1], [-1, -1], [1, -1], [-2, 0]],
  } as const;
  if (!v.semEstampa) for (const [x, y] of desenhos[v.estampa]) caixa(0.1, 0.1, 0.02, v.corEstampa, x * 0.1, 0.5 + y * 0.1, 0.32, tronco, true);
  if (v.mochila) {
    caixa(0.8, 0.8, 0.3, v.mochila, 0, 0.5, -0.44, tronco);
    caixa(0.6, 0.3, 0.1, new THREE.Color(v.mochila).multiplyScalar(0.75).getHex(), 0, 0.32, -0.62, tronco);
  }
  const ombroE = grupo(-0.66, 0.9, 0, tronco);
  const ombroD = grupo(0.66, 0.9, 0, tronco);
  for (const o of [ombroE, ombroD]) {
    const manga = v.roupaTipo === "moletom" ? 0.66 : 0.3;
    caixa(0.32, manga, 0.36, v.roupa, 0, -manga / 2 + 0.03, 0, o);
    if (v.roupaTipo === "moletom") caixa(0.34, 0.1, 0.38, v.roupa2, 0, -0.62, 0, o);
    else caixa(0.28, 0.42, 0.32, v.pele, 0, -0.5, 0, o);
    caixa(0.3, 0.2, 0.32, v.pele, 0, -0.76, 0, o);
  }
  // Lanterna (só a Lumi)
  const lanterna = grupo(0, -0.92, 0.04, ombroD);
  const nucleoM = new THREE.MeshBasicMaterial({ color: 0xffd27a });
  const luz = new THREE.PointLight(0xffc77a, 0, 22, 1.8);
  if (v.lanterna) {
    caixa(0.04, 0.14, 0.04, 0x665544, 0, -0.04, 0, lanterna, true);
    caixa(0.42, 0.06, 0.42, 0x8a5a2b, 0, -0.12, 0, lanterna);
    caixa(0.42, 0.06, 0.42, 0x8a5a2b, 0, -0.54, 0, lanterna);
    for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) caixa(0.05, 0.42, 0.05, 0x8a5a2b, a * 0.18, -0.33, b * 0.18, lanterna, true);
    const nucleo = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.32, 0.28), nucleoM);
    nucleo.position.set(0, -0.33, 0);
    lanterna.add(nucleo);
    luz.position.set(0.6, 0.8, 1.6);
    lanterna.add(luz);
  }

  if (v.lupa) {
    caixa(0.06, 0.46, 0.06, 0x6a4a2a, 0, -0.28, 0.12, lanterna, true);
    caixa(0.44, 0.06, 0.06, 0x2a2d33, 0, -0.5, 0.14, lanterna, true);
    caixa(0.44, 0.06, 0.06, 0x2a2d33, 0, -0.9, 0.14, lanterna, true);
    for (const sx of [-0.2, 0.2]) caixa(0.06, 0.46, 0.06, 0x2a2d33, sx, -0.7, 0.14, lanterna, true);
    caixa(0.34, 0.34, 0.03, 0xbfe8ff, 0, -0.7, 0.14, lanterna, true);
  }

  const cabeca = grupo(0, 1.04, 0, tronco);
  caixa(1.4, 1.22, 1.24, v.pele, 0, 0.61, 0, cabeca);
  if (v.estiloCabelo === "coques") {
    caixa(1.5, 0.36, 1.34, v.cabelo, 0, 1.2, 0, cabeca);
    caixa(1.5, 1.0, 0.3, v.cabelo, 0, 0.72, -0.56, cabeca);
    caixa(0.14, 0.86, 1.3, v.cabelo, -0.72, 0.8, 0, cabeca);
    caixa(0.14, 0.86, 1.3, v.cabelo, 0.72, 0.8, 0, cabeca);
    caixa(0.5, 0.2, 0.08, v.cabelo, -0.46, 1.03, 0.64, cabeca);
    caixa(0.3, 0.14, 0.08, v.mecha ?? v.cabelo, 0.05, 1.06, 0.64, cabeca);
    caixa(0.46, 0.2, 0.08, v.cabelo, 0.46, 1.03, 0.64, cabeca);
    caixa(0.5, 0.5, 0.5, v.cabelo, -0.62, 1.52, -0.1, cabeca);
    caixa(0.5, 0.5, 0.5, v.cabelo, 0.62, 1.52, -0.1, cabeca);
    caixa(0.24, 0.12, 0.52, v.mecha ?? v.cabelo, -0.62, 1.26, -0.1, cabeca);
    caixa(0.24, 0.12, 0.52, v.mecha ?? v.cabelo, 0.62, 1.26, -0.1, cabeca);
  } else if (v.estiloCabelo === "cachos") {
    // Cabelo cacheado volumoso, com faixa
    caixa(1.62, 0.46, 1.46, v.cabelo, 0, 1.28, -0.02, cabeca);
    caixa(1.8, 1.5, 0.5, v.cabelo, 0, 0.62, -0.58, cabeca);
    caixa(0.3, 1.26, 1.3, v.cabelo, -0.82, 0.62, -0.06, cabeca);
    caixa(0.3, 1.26, 1.3, v.cabelo, 0.82, 0.62, -0.06, cabeca);
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * Math.PI * 2;
      const r = 0.86 + pseudo(i) * 0.12;
      const y = 0.15 + pseudo(i + 9) * 1.45;
      const z = Math.sin(a) * 0.7 - 0.12;
      if (z > 0.45 && y < 1.1) continue; // deixa o rosto livre
      const s = 0.3 + pseudo(i + 3) * 0.16;
      caixa(s, s, s, new THREE.Color(v.cabelo).multiplyScalar(0.9 + pseudo(i + 5) * 0.4).getHex(), Math.cos(a) * r, y, z, cabeca);
    }
    for (const x of [-0.5, -0.15, 0.2, 0.52]) caixa(0.32, 0.26, 0.2, v.cabelo, x, 1.1, 0.62, cabeca);
    caixa(1.66, 0.14, 1.5, v.acessorio ?? 0xff5fa2, 0, 1.3, -0.02, cabeca);
    caixa(0.34, 0.24, 0.2, v.acessorio ?? 0xff5fa2, 0.56, 1.42, 0.6, cabeca);
  } else {
    // Cabelo curto e boné
    caixa(1.5, 0.3, 1.34, v.cabelo, 0, 1.18, 0, cabeca);
    caixa(1.5, 0.7, 0.24, v.cabelo, 0, 0.86, -0.56, cabeca);
    caixa(0.12, 0.5, 1.2, v.cabelo, -0.72, 0.95, -0.02, cabeca);
    caixa(0.12, 0.5, 1.2, v.cabelo, 0.72, 0.95, -0.02, cabeca);
    const cor = v.acessorio ?? 0x2f7de6;
    caixa(1.56, 0.34, 1.42, cor, 0, 1.36, -0.02, cabeca);
    caixa(1.2, 0.08, 0.6, new THREE.Color(cor).multiplyScalar(0.8).getHex(), 0, 1.2, 0.86, cabeca);
    caixa(0.16, 0.08, 0.16, 0xffffff, 0, 1.56, -0.02, cabeca);
    caixa(0.5, 0.22, 0.04, 0xffffff, 0, 1.38, 0.7, cabeca);
  }
  // Touca com pompom e cachecol (EP 20, noite fria de Belém)
  if (v.touca !== undefined) {
    const topo = v.estiloCabelo === "cachos" ? 1.56 : v.estiloCabelo === "coques" ? 1.5 : 1.6;
    caixa(1.62, 0.5, 1.5, v.touca, 0, topo + 0.1, 0, cabeca);
    caixa(1.68, 0.2, 1.56, 0xffffff, 0, topo - 0.14, 0, cabeca);
    caixa(0.36, 0.3, 0.36, 0xffffff, 0, topo + 0.5, 0, cabeca);
  }
  if (v.cachecol !== undefined) {
    caixa(1.16, 0.24, 0.8, v.cachecol, 0, 1.0, 0, tronco);
    caixa(0.3, 0.8, 0.1, v.cachecol, 0.3, 0.62, 0.38, tronco);
    caixa(0.3, 0.12, 0.12, 0xffffff, 0.3, 0.26, 0.38, tronco);
  }
  // Acessórios da série bíblica (opcionais)
  if (v.chapeu !== undefined) {
    const topo = v.estiloCabelo === "cachos" ? 1.56 : v.estiloCabelo === "coques" ? 1.5 : 1.6;
    caixa(2.3, 0.08, 2.1, v.chapeu, 0, topo, 0.02, cabeca);
    caixa(1.5, 0.42, 1.4, v.chapeu, 0, topo + 0.24, 0, cabeca);
    caixa(1.52, 0.12, 1.42, 0xff6b4a, 0, topo + 0.08, 0, cabeca);
  }
  if (v.turbante !== undefined) {
    // Turbante de viajante: pano enrolado em volta da cabeça, com a ponta caída atrás
    const topo = v.estiloCabelo === "cachos" ? 1.56 : v.estiloCabelo === "coques" ? 1.5 : 1.6;
    caixa(1.58, 0.3, 1.48, v.turbante, 0, topo + 0.06, 0, cabeca);
    caixa(1.5, 0.22, 1.4, new THREE.Color(v.turbante).multiplyScalar(0.85).getHex(), 0, topo + 0.3, 0, cabeca);
    caixa(0.9, 0.16, 0.9, v.turbante, 0, topo + 0.48, 0, cabeca);
    caixa(1.62, 0.1, 1.52, 0xffd84a, 0, topo - 0.06, 0, cabeca);
    caixa(0.4, 0.7, 0.14, v.turbante, 0.4, topo - 0.34, -0.78, cabeca);
  }
  if (v.boneVirado !== undefined) {
    const topo = v.estiloCabelo === "cachos" ? 1.56 : v.estiloCabelo === "coques" ? 1.5 : 1.6;
    caixa(1.5, 0.4, 1.4, v.boneVirado, 0, topo + 0.2, 0, cabeca);
    caixa(1.52, 0.1, 1.42, 0xffffff, 0, topo + 0.02, 0, cabeca);
    caixa(1.2, 0.08, 0.7, v.boneVirado, 0, topo + 0.04, -0.95, cabeca);
  }
  if (v.veu !== undefined) {
    caixa(1.62, 0.3, 1.46, v.veu, 0, 1.28, -0.02, cabeca);
    caixa(1.62, 1.5, 0.3, v.veu, 0, 0.62, -0.66, cabeca);
    caixa(0.16, 1.5, 1.3, v.veu, -0.78, 0.62, -0.06, cabeca);
    caixa(0.16, 1.5, 1.3, v.veu, 0.78, 0.62, -0.06, cabeca);
    caixa(1.64, 0.1, 1.48, new THREE.Color(v.veu).multiplyScalar(0.7).getHex(), 0, 1.14, -0.02, cabeca);
  }
  if (v.barba !== undefined) {
    caixa(1.3, 0.62, 0.14, v.barba, 0, 0.05, 0.62, cabeca);
    caixa(0.9, 0.32, 0.14, v.barba, 0, -0.38, 0.6, cabeca);
    caixa(0.2, 0.7, 1.0, v.barba, -0.64, 0.3, 0.12, cabeca);
    caixa(0.2, 0.7, 1.0, v.barba, 0.64, 0.3, 0.12, cabeca);
    caixa(0.62, 0.1, 0.12, v.barba, 0, 0.36, 0.66, cabeca); // bigode
  }
  if (v.colete) {
    caixa(1.16, 1.0, 0.76, 0xff7a1a, 0, 0.5, 0, tronco);
    caixa(0.16, 1.02, 0.78, 0xf6f8fc, 0, 0.5, 0, tronco);
    caixa(1.18, 0.14, 0.78, 0xffe84a, 0, 0.18, 0, tronco);
    caixa(0.3, 0.3, 0.04, 0xffe84a, -0.3, 0.55, 0.39, tronco, true);
    caixa(1.18, 0.16, 0.5, 0xff7a1a, 0, 1.0, 0, tronco);
  }
  if (v.jaleco) {
    caixa(1.1, 1.0, 0.7, 0xf6f8fc, 0, 0.5, 0, tronco);
    caixa(0.14, 1.02, 0.72, v.roupa, 0, 0.5, 0, tronco);
    caixa(1.12, 0.46, 0.72, 0xf6f8fc, 0, -0.04, 0, tronco);
    caixa(0.3, 0.26, 0.04, 0xdfe6f0, 0.3, 0.38, 0.37, tronco, true);
    caixa(0.05, 0.2, 0.05, 0x3a7aff, 0.36, 0.5, 0.4, tronco, true);
  }
  if (v.binoculo) {
    caixa(0.5, 0.3, 0.22, 0x2a2d33, 0, 0.62, 0.42, tronco);
    for (const s of [-0.13, 0.13]) caixa(0.18, 0.18, 0.08, 0x9fd8ff, s, 0.62, 0.54, tronco, true);
    caixa(0.06, 0.06, 0.66, 0x2a2d33, 0, 0.9, 0.12, tronco, true);
  }
  if (v.mascara) {
    const az = 0x1b2a40;
    caixa(1.3, 0.1, 0.1, az, 0, 0.94, 0.68, cabeca);
    caixa(1.3, 0.1, 0.1, az, 0, 0.34, 0.68, cabeca);
    for (const s of [-1, 1]) caixa(0.1, 0.7, 0.1, az, s * 0.66, 0.64, 0.68, cabeca);
    caixa(0.1, 0.5, 0.1, az, 0, 0.64, 0.68, cabeca);
    caixa(1.5, 0.12, 1.3, az, 0, 0.98, -0.02, cabeca);
    caixa(0.1, 0.9, 0.12, 0xffb000, 0.8, 1.0, 0.1, cabeca);
  }
  if (v.cajado) {
    caixa(0.12, 3.4, 0.12, 0x7a5230, 0, -0.1, 0.12, lanterna);
    caixa(0.36, 0.12, 0.12, 0x7a5230, -0.12, 1.6, 0.12, lanterna);
  }
  const fz = 0.63;
  const olhos: { g: THREE.Group; p: THREE.Mesh }[] = [];
  for (const s of [-1, 1]) {
    const g = grupo(s * 0.32, 0.64, fz, cabeca);
    (caixa(0.34, 0.4, 0.03, 0xffffff, 0, 0, 0, g, true) as THREE.Mesh<THREE.BoxGeometry, THREE.Material>).material = new THREE.MeshBasicMaterial({ color: 0xd4d9e2 });
    const p = caixa(0.2, 0.28, 0.03, 0x1d1633, 0, -0.02, 0.02, g, true);
    caixa(0.07, 0.08, 0.02, 0xffffff, 0.04, 0.05, 0.02, p, true);
    olhos.push({ g, p });
    caixa(0.24, 0.12, 0.02, 0xff8f7a, s * 0.5, 0.3, fz, cabeca, true);
  }
  const sobr = [-1, 1].map((s) => caixa(0.36, 0.08, 0.03, new THREE.Color(v.cabelo).multiplyScalar(0.85).getHex(), s * 0.32, 0.92, fz, cabeca, true));
  const bocaM = caixa(0.32, 0.08, 0.03, 0x7a1f2e, 0, 0.26, fz, cabeca, true);
  const lingua = caixa(0.2, 0.06, 0.02, 0xff6f7d, 0, -0.1, 0.02, bocaM, true);
  const cantos = [-1, 1].map((s) => caixa(0.08, 0.08, 0.03, 0x7a1f2e, s * 0.2, 0.3, fz, cabeca, true));

  const aplicar = (p: Pose) => {
    const palmas = p.palmas ?? 0, pe = p.pe ?? 0, toc = p.toc ?? 0, carrega = p.carrega ?? 0, maos = p.maos ?? 0, careta = p.careta ?? 0;
    const braco = Math.sin(p.fase) * 0.85 * p.andar * (1 - carrega);
    pernaE.rotation.x = Math.sin(p.fase) * 0.8 * p.andar;
    pernaD.rotation.x = -Math.sin(p.fase) * 0.8 * p.andar;
    const respira = Math.sin(p.t * 1.9) * 0.012;
    const b = p.batida * Math.PI;
    const quica = Math.abs(Math.sin(b)) * 0.28 * p.danca;
    const passo = Math.sin(b) * 0.3 * p.danca;
    // Bater o pé: uma perna sobe e desce na batida
    const pisada = Math.max(0, Math.sin(b * 2)) * pe;
    pernaD.rotation.x -= pisada * 0.9;
    corpo.position.y = quica + Math.abs(Math.sin(p.fase)) * 0.08 * p.andar + pisada * 0.1;
    const sq = 1 + respira + (p.danca > 0 ? (Math.abs(Math.sin(b)) - 0.5) * 0.05 * p.danca : 0);
    corpo.scale.set(2 - sq, sq, 2 - sq);
    corpo.rotation.z = passo * 0.4;
    pernaE.rotation.x += Math.max(0, Math.sin(b)) * -0.5 * p.danca * (1 - pe);
    pernaD.rotation.x += Math.max(0, -Math.sin(b)) * -0.5 * p.danca * (1 - pe);
    const livre = 1 - Math.max(palmas, toc, carrega);
    const ladoD = (0.7 + 1.5 * Math.max(0, Math.sin(b + 0.6))) * p.danca * livre;
    const ladoE = (0.7 + 1.5 * Math.max(0, -Math.sin(b + 0.6))) * p.danca * livre;
    const gesto = p.fala * Math.sin(p.t * 5.4) * 0.28 * livre;
    // Palmas: braços para frente, mãos batendo no ritmo
    const bate = Math.abs(Math.cos(b * 2));
    ombroE.rotation.x = braco - p.fala * 0.5 * livre + gesto - palmas * 1.35 - carrega * 1.25;
    ombroE.rotation.z = -ladoE - p.aceno * 2.7 * livre - Math.sin(p.t * 9) * 0.35 * p.aceno * livre + palmas * (0.08 + 0.42 * bate) - carrega * 0.25;
    ombroD.rotation.x = -braco - palmas * 1.35 - toc * (1.45 + Math.max(0, Math.sin(p.t * 16)) * 0.35) - carrega * 1.25;
    ombroD.rotation.z = ladoD + p.ergue * 2.75 * livre - palmas * (0.08 + 0.42 * bate) + carrega * 0.25;
    // Os dois braços para cima (estátua)
    ombroE.rotation.z = ombroE.rotation.z * (1 - maos) - 2.75 * maos;
    ombroD.rotation.z = ombroD.rotation.z * (1 - maos) + 2.75 * maos;
    ombroE.rotation.x *= 1 - maos;
    ombroD.rotation.x *= 1 - maos;
    lanterna.rotation.z = -ombroD.rotation.z + Math.sin(p.t * 3) * 0.08;
    lanterna.rotation.x = -ombroD.rotation.x;
    tronco.rotation.x = p.andar * 0.08 + p.medo * 0.06;
    tronco.position.y = 0.64 - p.medo * 0.05;
    tronco.position.x = Math.sin(p.t * 34) * 0.012 * p.medo;
    cabeca.rotation.x = p.pitch + p.fala * Math.sin(p.t * 3.1) * 0.04 + (p.danca * Math.sin(b * 2) * 0.05);
    cabeca.rotation.y = p.olhaX * 0.5 + p.fala * Math.sin(p.t * 1.7) * 0.07;
    cabeca.rotation.z = passo * -0.5 + p.triste * 0.06;
    for (const o of olhos) {
      o.g.scale.y = (0.08 + 0.92 * (1 - p.piscar)) * (1 - careta * 0.45);
      o.g.scale.x = 1 + p.medo * 0.15;
      o.p.position.x = p.olhaX * 0.06;
      o.p.position.y = -0.02 + p.olhaY * 0.06;
    }
    sobr.forEach((s, i) => {
      const lado = i === 0 ? -1 : 1;
      s.rotation.z = lado * (p.triste * 0.42 + p.medo * 0.3 - p.alegria * 0.12) + (i === 0 ? careta * 0.5 : -careta * 0.2);
      s.position.y = 0.92 + p.alegria * 0.05 + p.medo * 0.05;
    });
    bocaM.scale.y = 1 + Math.max(p.boca, careta * 0.7) * 3.4;
    bocaM.scale.x = 1 + p.alegria * 0.2 - p.boca * 0.15;
    bocaM.position.y = 0.26 - p.boca * 0.1 - p.triste * 0.02;
    lingua.visible = p.boca > 0.5 || careta > 0.5;
    lingua.position.y = careta > 0.5 ? -0.16 : -0.1;
    cantos.forEach((s, i) => {
      s.position.x = (i === 0 ? -1 : 1) * (0.19 + p.alegria * 0.03);
      s.position.y = bocaM.position.y + 0.06 * (p.alegria - p.triste * 1.3);
      s.visible = p.boca < 0.25;
    });
    nucleoM.color.setRGB(0.25 + 1.6 * p.luz, 0.17 + 1.2 * p.luz, 0.1 + 0.5 * p.luz);
    luz.intensity = 11 * p.luz;
  };
  return { raiz, aplicar };
};
