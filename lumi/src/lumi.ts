import * as THREE from "three";

// Lumi: personagem original de blocos. Cabeça grande, coque duplo, moletom coral, mochila verde e lanterna.
const COR = { pele: 0xc98a5e, cabelo: 0x3a2558, mecha: 0x25d6c6, moletom: 0xff6b4a, moletom2: 0xd94f33, short: 0x3657c9, tenis: 0xf4f1e8, sola: 0xffc93c, mochila: 0x3fbf6a, olho: 0xffffff, pupila: 0x1d1633, boca: 0x7a1f2e, bochecha: 0xff8f7a, sobrancelha: 0x2a1a40 };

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

export type Pose = {
  fase: number; andar: number; danca: number; batida: number; fala: number; boca: number; ergue: number; aceno: number;
  piscar: number; medo: number; triste: number; alegria: number; pitch: number; olhaX: number; olhaY: number; luz: number; t: number; salto: number;
};

export const criarLumi = () => {
  const raiz = new THREE.Group();
  const corpo = grupo(0, 0, 0, raiz);
  const pernaE = grupo(-0.25, 0.64, 0, corpo);
  const pernaD = grupo(0.25, 0.64, 0, corpo);
  for (const p of [pernaE, pernaD]) {
    caixa(0.42, 0.42, 0.46, COR.short, 0, -0.2, 0, p);
    caixa(0.42, 0.13, 0.5, COR.pele, 0, -0.44, 0, p);
    caixa(0.44, 0.12, 0.6, COR.tenis, 0, -0.54, 0.04, p);
    caixa(0.45, 0.04, 0.62, COR.sola, 0, -0.62, 0.04, p);
  }
  const tronco = grupo(0, 0.64, 0, corpo);
  caixa(1, 0.98, 0.62, COR.moletom, 0, 0.49, 0, tronco);
  caixa(1.02, 0.14, 0.64, COR.moletom2, 0, 0.06, 0, tronco);
  // Estrela do peito, em pixels
  for (const [x, y] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]] as const) caixa(0.1, 0.1, 0.02, 0xffd84a, x * 0.1, 0.5 + y * 0.1, 0.32, tronco, true);
  // Mochila
  caixa(0.8, 0.8, 0.3, COR.mochila, 0, 0.5, -0.44, tronco);
  caixa(0.6, 0.3, 0.1, 0x2d9452, 0, 0.32, -0.62, tronco);
  const ombroE = grupo(-0.66, 0.9, 0, tronco);
  const ombroD = grupo(0.66, 0.9, 0, tronco);
  for (const o of [ombroE, ombroD]) {
    caixa(0.32, 0.66, 0.36, COR.moletom, 0, -0.3, 0, o);
    caixa(0.34, 0.1, 0.38, COR.moletom2, 0, -0.62, 0, o);
    caixa(0.3, 0.2, 0.32, COR.pele, 0, -0.76, 0, o);
  }
  // Lanterna, na mão direita de quem olha
  const lanterna = grupo(0, -0.92, 0.04, ombroD);
  caixa(0.04, 0.14, 0.04, 0x665544, 0, -0.04, 0, lanterna, true);
  const armacao = caixa(0.42, 0.06, 0.42, 0x8a5a2b, 0, -0.12, 0, lanterna);
  caixa(0.42, 0.06, 0.42, 0x8a5a2b, 0, -0.54, 0, lanterna);
  for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) caixa(0.05, 0.42, 0.05, 0x8a5a2b, a * 0.18, -0.33, b * 0.18, lanterna, true);
  void armacao;
  const nucleoM = new THREE.MeshBasicMaterial({ color: 0xffd27a });
  const nucleo = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.32, 0.28), nucleoM);
  nucleo.position.set(0, -0.33, 0);
  lanterna.add(nucleo);
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g2 = c.getContext("2d")!;
  const gr = g2.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, "rgba(255,225,150,1)");
  gr.addColorStop(0.3, "rgba(255,190,90,.35)");
  gr.addColorStop(1, "rgba(255,170,60,0)");
  g2.fillStyle = gr;
  g2.fillRect(0, 0, 64, 64);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
  halo.position.set(0, -0.33, 0);
  lanterna.add(halo);
  const luz = new THREE.PointLight(0xffc77a, 40, 22, 1.8);
  luz.position.set(0.6, 0.8, 1.6);
  lanterna.add(luz);

  const cabeca = grupo(0, 1.04, 0, tronco);
  caixa(1.4, 1.22, 1.24, COR.pele, 0, 0.61, 0, cabeca);
  // Cabelo: topo, nuca, franja e dois coques
  caixa(1.5, 0.36, 1.34, COR.cabelo, 0, 1.2, 0, cabeca);
  caixa(1.5, 1.0, 0.3, COR.cabelo, 0, 0.72, -0.56, cabeca);
  caixa(0.14, 0.86, 1.3, COR.cabelo, -0.72, 0.8, 0, cabeca);
  caixa(0.14, 0.86, 1.3, COR.cabelo, 0.72, 0.8, 0, cabeca);
  caixa(0.5, 0.2, 0.08, COR.cabelo, -0.46, 1.03, 0.64, cabeca);
  caixa(0.3, 0.14, 0.08, COR.mecha, 0.05, 1.06, 0.64, cabeca);
  caixa(0.46, 0.2, 0.08, COR.cabelo, 0.46, 1.03, 0.64, cabeca);
  caixa(0.5, 0.5, 0.5, COR.cabelo, -0.62, 1.52, -0.1, cabeca);
  caixa(0.5, 0.5, 0.5, COR.cabelo, 0.62, 1.52, -0.1, cabeca);
  caixa(0.24, 0.12, 0.52, COR.mecha, -0.62, 1.26, -0.1, cabeca);
  caixa(0.24, 0.12, 0.52, COR.mecha, 0.62, 1.26, -0.1, cabeca);
  // Rosto
  const fz = 0.63;
  const olhos: { g: THREE.Group; p: THREE.Mesh }[] = [];
  for (const s of [-1, 1]) {
    const g = grupo(s * 0.32, 0.64, fz, cabeca);
    (caixa(0.34, 0.4, 0.03, COR.olho, 0, 0, 0, g, true) as THREE.Mesh<THREE.BoxGeometry, THREE.Material>).material = new THREE.MeshBasicMaterial({ color: 0xd4d9e2 });
    const p = caixa(0.2, 0.28, 0.03, COR.pupila, 0, -0.02, 0.02, g, true);
    caixa(0.07, 0.08, 0.02, 0xffffff, 0.04, 0.05, 0.02, p, true);
    olhos.push({ g, p });
    caixa(0.24, 0.12, 0.02, COR.bochecha, s * 0.5, 0.3, fz, cabeca, true);
  }
  const sobr = [-1, 1].map((s) => caixa(0.36, 0.08, 0.03, COR.sobrancelha, s * 0.32, 0.92, fz, cabeca, true));
  const bocaM = caixa(0.32, 0.08, 0.03, COR.boca, 0, 0.26, fz, cabeca, true);
  const lingua = caixa(0.2, 0.06, 0.02, 0xff6f7d, 0, -0.1, 0.02, bocaM, true);
  const cantos = [-1, 1].map((s) => caixa(0.08, 0.08, 0.03, COR.boca, s * 0.2, 0.3, fz, cabeca, true));

  const aplicar = (p: Pose) => {
    const braco = Math.sin(p.fase) * 0.85 * p.andar;
    pernaE.rotation.x = Math.sin(p.fase) * 0.8 * p.andar;
    pernaD.rotation.x = -Math.sin(p.fase) * 0.8 * p.andar;
    const respira = Math.sin(p.t * 1.9) * 0.012;
    // Dança: quica na batida e balança os braços
    const b = p.batida * Math.PI;
    const quica = Math.abs(Math.sin(b)) * 0.28 * p.danca;
    const passo = Math.sin(b) * 0.3 * p.danca;
    corpo.position.y = quica + Math.abs(Math.sin(p.fase)) * 0.08 * p.andar;
    const sq = 1 + respira + (p.danca > 0 ? (Math.abs(Math.sin(b)) - 0.5) * 0.05 * p.danca : 0);
    corpo.scale.set(2 - sq, sq, 2 - sq);
    corpo.rotation.z = passo * 0.4;
    pernaE.rotation.x += Math.max(0, Math.sin(b)) * -0.5 * p.danca;
    pernaD.rotation.x += Math.max(0, -Math.sin(b)) * -0.5 * p.danca;
    const ladoD = (0.7 + 1.5 * Math.max(0, Math.sin(b + 0.6))) * p.danca;
    const ladoE = (0.7 + 1.5 * Math.max(0, -Math.sin(b + 0.6))) * p.danca;
    const gesto = p.fala * Math.sin(p.t * 5.4) * 0.28;
    ombroE.rotation.x = braco - p.fala * 0.5 + gesto;
    ombroE.rotation.z = -ladoE - p.aceno * 2.7 - Math.sin(p.t * 9) * 0.35 * p.aceno;
    ombroD.rotation.x = -braco;
    ombroD.rotation.z = ladoD + p.ergue * 2.75;
    lanterna.rotation.z = -ombroD.rotation.z + Math.sin(p.t * 3) * 0.08;
    lanterna.rotation.x = -ombroD.rotation.x;
    tronco.rotation.x = p.andar * 0.08 + p.medo * 0.06;
    tronco.position.y = 0.64 - p.medo * 0.05;
    tronco.position.x = Math.sin(p.t * 34) * 0.012 * p.medo;
    cabeca.rotation.x = p.pitch + p.fala * Math.sin(p.t * 3.1) * 0.04 + (p.danca * Math.sin(b * 2) * 0.05);
    cabeca.rotation.y = p.olhaX * 0.5 + p.fala * Math.sin(p.t * 1.7) * 0.07;
    cabeca.rotation.z = passo * -0.5 + p.triste * 0.06;
    for (const o of olhos) {
      o.g.scale.y = 0.08 + 0.92 * (1 - p.piscar);
      o.p.position.x = p.olhaX * 0.06;
      o.p.position.y = -0.02 + p.olhaY * 0.06;
    }
    const arregala = 1 + p.medo * 0.15;
    for (const o of olhos) o.g.scale.x = arregala;
    sobr.forEach((s, i) => {
      const lado = i === 0 ? -1 : 1;
      s.rotation.z = lado * (p.triste * 0.42 + p.medo * 0.3 - p.alegria * 0.12);
      s.position.y = 0.92 + p.alegria * 0.05 + p.medo * 0.05;
    });
    bocaM.scale.y = 1 + p.boca * 3.4;
    bocaM.scale.x = 1 + p.alegria * 0.2 - p.boca * 0.15;
    bocaM.position.y = 0.26 - p.boca * 0.1 - p.triste * 0.02;
    lingua.visible = p.boca > 0.5;
    cantos.forEach((s, i) => {
      s.position.x = (i === 0 ? -1 : 1) * (0.19 + p.alegria * 0.03);
      s.position.y = bocaM.position.y + 0.06 * (p.alegria - p.triste * 1.3);
      s.visible = p.boca < 0.25;
    });
    const l = p.luz;
    nucleoM.color.setRGB(0.25 + 1.6 * l, 0.17 + 1.2 * l, 0.1 + 0.5 * l);
    halo.scale.setScalar(0.3 + 1.7 * l);
    halo.material.opacity = Math.min(0.7, l * 0.7);
    luz.intensity = 11 * l;
  };
  return { raiz, aplicar };
};
