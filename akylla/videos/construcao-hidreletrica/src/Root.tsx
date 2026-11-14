import { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, Composition, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { GTAOPass } from "three/examples/jsm/postprocessing/GTAOPass.js";
import { BokehPass } from "three/examples/jsm/postprocessing/BokehPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { Sky } from "three/examples/jsm/objects/Sky.js";
import { useFrame, useThree } from "@react-three/fiber";
import { janela, liso } from "../../../base/mat";
import { aplicarVisual3d, compositor3d } from "../../../base/visual3d";
import { AMARELO, AZUL, Audios, Frases, Gancho, INTER, Legenda, OSWALD, VERMELHO, fazerBlocos, type Fr, type Palavra } from "../../../base/ui";
import transcript from "../public/transcript.json";

// Construção de uma usina hidrelétrica (Akylla Studio, 9:16). Versão 2: céu com atmosfera e reflexo na água,
// relevo com rocha e mata, cidade com janelas, números como cotas presas aos objetos e contadores que chegam
// ao valor junto da fala. Câmera: plano novo a cada 2 a 3 s, sempre deslizando.
const DURACAO = 100.6;
const palavras = transcript as Palavra[];
const blocos = fazerBlocos(palavras);
const P = (texto: string, n = 0) => palavras.filter((w) => w.text.toLowerCase().replace(/[^a-zà-ú]/g, "").startsWith(texto))[n]?.start ?? 0;
const L = [0.2, 4.94, 9.97, 16.93, 21.64, 26.92, 31.16, 35.5, 38.41, 41.54, 44.75, 48.54, 52.86, 55.46, 59.45, 63.59, 67.66, 73.66, 77.7, 81.86, 86.56, 91.23, 94.81];

// ---------- Linha do tempo da obra ----------
const T = {
  cava0: L[1], cava1: L[2] + 5, explode: P("explosões"), cofer: P("ensecadeiras"), seca0: L[5], seca1: L[5] + 3.5,
  escava0: L[6], dam0: L[8] + 0.5, dam1: L[15] + 3.2, quente: L[12], racha: P("racha"), gelo: P("gelo"),
  casa0: L[16], tub: L[17], comporta: P("fecham", 1), lago0: L[19], lago1: L[20] + 3, gira: P("gira"), cidade: P("cidade"),
};
const progCanal = (t: number) => liso(t, T.cava0, T.cava1);
const aguaCanal = (t: number) => liso(t, T.explode, T.explode + 2) * (1 - liso(t, T.comporta, T.comporta + 2.5));
const cofer = (t: number) => liso(t, T.cofer - 0.3, T.cofer + 1.4);
const seco = (t: number) => liso(t, T.seca0, T.seca1);
const progDam = (t: number) => liso(t, T.dam0, T.dam1);
const lago = (t: number) => liso(t, T.lago0, T.lago1);
const anoitece = (t: number) => liso(t, L[21] - 1.5, L[22] + 0.8);

// ---------- Geometria do vale (1 unidade ~ 6 m) ----------
const MARGEM = 30, RIO_X = 15, CANAL_X0 = 22, CANAL_X1 = 32, CANAL_X = (CANAL_X0 + CANAL_X1) / 2;
const CAMADAS = 16, COLUNAS = 6, ALT = 2;
const BLOCOS_DAM: { x: number; y: number; z: number; prof: number; ordem: number }[] = [];
for (let k = 0; k < CAMADAS; k++) {
  const prof = 16 - k * 0.65;
  for (let c = 0; c < COLUNAS; c++) BLOCOS_DAM.push({ x: -RIO_X + 2.5 + c * 5, y: ALT * (k + 0.5), z: (16 - prof) / 2, prof, ordem: k * COLUNAS + (k % 2 ? COLUNAS - 1 - c : c) });
}
BLOCOS_DAM.sort((a, b) => a.ordem - b.ordem);
const N_BLOCOS = BLOCOS_DAM.length;
const I_QUENTE = 40;

// ---------- Ruído (texturas e relevo) ----------
const rnd = (s: number) => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const lat = (i: number, j: number, s: number) => rnd(i * 12.9898 + j * 78.233 + s * 37.719);
const vnoise = (x: number, z: number, s = 0, per = 0) => {
  const i = Math.floor(x), j = Math.floor(z), fx = x - i, fz = z - j;
  const ux = fx * fx * (3 - 2 * fx), uz = fz * fz * (3 - 2 * fz);
  const w = (a: number) => (per ? ((a % per) + per) % per : a);
  const a = lat(w(i), w(j), s), b = lat(w(i + 1), w(j), s), c = lat(w(i), w(j + 1), s), d = lat(w(i + 1), w(j + 1), s);
  return a + (b - a) * ux + (c - a) * uz + (a - b - c + d) * ux * uz;
};
const fbm = (x: number, z: number, oct = 4, s = 0, per = 0) => {
  let v = 0, amp = 0.5, f = 1;
  for (let k = 0; k < oct; k++) { v += amp * vnoise(x * f, z * f, s + k, per ? per * f : 0); amp *= 0.5; f *= 2; }
  return v / 0.9375;
};
const canvasTex = (n: number, pix: (x: number, y: number) => [number, number, number], srgb = true) => {
  const c = document.createElement("canvas");
  c.width = c.height = n;
  const g = c.getContext("2d")!;
  const img = g.createImageData(n, n);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const [r, gg, b] = pix(x, y), k = (y * n + x) * 4;
    img.data[k] = r; img.data[k + 1] = gg; img.data[k + 2] = b; img.data[k + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.anisotropy = 8;
  return t;
};
// Detalhe neutro (multiplica a cor do material)
const texDetalhe = (s: number, contraste: number, per = 8) => canvasTex(256, (x, y) => {
  const v = 255 * (1 - contraste + contraste * fbm((x / 256) * per, (y / 256) * per, 5, s, per));
  return [v, v, v];
});
const texOndas = () => {
  const n = 256, per = 6, h = (x: number, y: number) => fbm((x / n) * per, (y / n) * per, 4, 9, per);
  return canvasTex(n, (x, y) => {
    const dx = (h(x + 1, y) - h(x - 1, y)) * 6, dy = (h(x, y + 1) - h(x, y - 1)) * 6;
    const l = Math.hypot(dx, dy, 1);
    return [(-dx / l * 0.5 + 0.5) * 255, (-dy / l * 0.5 + 0.5) * 255, (1 / l * 0.5 + 0.5) * 255];
  }, false);
};
const sstep = (a: number, b: number, x: number) => { const u = Math.max(0, Math.min(1, (x - a) / (b - a))); return u * u * (3 - 2 * u); };

// ---------- Relevo ----------
const CIDADE = { x0: 52, x1: 104, z0: 102, z1: 152 };
const mascaraCidade = (x: number, z: number) => sstep(CIDADE.x0 - 14, CIDADE.x0, x) * (1 - sstep(CIDADE.x1, CIDADE.x1 + 14, x)) * sstep(CIDADE.z0 - 14, CIDADE.z0, z) * (1 - sstep(CIDADE.z1, CIDADE.z1 + 14, z));
const morros = (x: number, z: number, dist: number) => fbm(x * 0.018, z * 0.018, 4, 3) * 22 * sstep(4, 60, dist) + fbm(x * 0.12, z * 0.12, 2, 5) * 1.2 * sstep(1, 5, dist);
const altura = (x: number, z: number) => {
  if (x <= -RIO_X) return MARGEM * sstep(-RIO_X, -RIO_X - 1.6, x) + morros(x, z, -RIO_X - x);
  if (x >= CANAL_X1) return 2 + (MARGEM - 2) * sstep(CANAL_X1, CANAL_X1 + 1.6, x) + morros(x, z, x - CANAL_X1) * (1 - mascaraCidade(x, z));
  if (x >= RIO_X && x <= CANAL_X0) return Math.min(MARGEM * sstep(RIO_X, RIO_X + 1.6, x), 2 + (MARGEM - 2) * sstep(CANAL_X0, CANAL_X0 - 1.2, x));
  return 0;
};
const faixa = (a: number, b: number, fino: number[], passo: number) => {
  const xs = [...fino];
  let x = fino[fino.length - 1];
  while ((b - x) * Math.sign(b - a) > 0) { x += passo * Math.sign(b - a); xs.push(x); }
  return xs;
};
const terreno = (xs: number[], mat: THREE.Material) => {
  const zs: number[] = [];
  for (let z = -340; z <= 340; z += 4) zs.push(z);
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  zs.forEach((z) => xs.forEach((x) => { pos.push(x, altura(x, z), z); uv.push((x + altura(x, z)) / 10, z / 10); }));
  const nx = xs.length;
  for (let j = 0; j < zs.length - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const a = j * nx + i, b = a + 1, c = a + nx, d = c + 1;
    if (xs[1] > xs[0]) idx.push(a, c, b, b, c, d); else idx.push(a, b, c, b, d, c);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  const nrm = g.getAttribute("normal"), cor: number[] = [];
  const grama = new THREE.Color(), rocha = new THREE.Color(), terra = new THREE.Color(), c = new THREE.Color();
  for (let k = 0; k < pos.length / 3; k++) {
    const x = pos[k * 3], y = pos[k * 3 + 1], z = pos[k * 3 + 2];
    const n1 = fbm(x * 0.05, z * 0.05, 3, 11), n2 = fbm(x * 0.2, z * 0.2, 2, 13);
    grama.setRGB(0.3 + 0.12 * n1, 0.48 + 0.14 * n1 - 0.06 * n2, 0.2 + 0.06 * n2, THREE.SRGBColorSpace);
    rocha.setRGB(0.5 + 0.1 * n2, 0.45 + 0.08 * n2, 0.4 + 0.06 * n2, THREE.SRGBColorSpace);
    terra.setRGB(0.6 + 0.08 * n2, 0.48 + 0.06 * n2, 0.34 + 0.04 * n2, THREE.SRGBColorSpace);
    const ingreme = 1 - sstep(0.55, 0.85, nrm.getY(k));
    // Canteiro de obras: terra batida perto do eixo da barragem
    const canteiro = (1 - sstep(30, 48, Math.abs(z))) * (1 - sstep(8, 18, Math.min(Math.abs(x - RIO_X), Math.abs(x + RIO_X), Math.abs(x - CANAL_X1)))) * sstep(MARGEM - 4, MARGEM - 1, y);
    c.copy(grama).lerp(terra, canteiro * 0.85).lerp(rocha, ingreme);
    cor.push(c.r, c.g, c.b);
  }
  g.setAttribute("color", new THREE.Float32BufferAttribute(cor, 3));
  return new THREE.Mesh(g, mat);
};

// ---------- Cartões e cotas (números como objetos) ----------
type Cartao = { s: THREE.Sprite; desenhar: (num: string) => void; ultimo: string; ancora: THREE.Vector3 };
const cartao = (legenda: string, cor: string, largura = 0.3): Cartao => {
  const c = document.createElement("canvas");
  c.width = 1024; c.height = 400;
  const g = c.getContext("2d")!;
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false, transparent: true, sizeAttenuation: false }));
  s.scale.set(largura, largura * 0.39, 1);
  s.renderOrder = 12;
  const k: Cartao = {
    s, ultimo: "", ancora: new THREE.Vector3(),
    desenhar: (num: string) => {
      if (num === k.ultimo) return;
      k.ultimo = num;
      g.clearRect(0, 0, 1024, 400);
      g.fillStyle = "rgba(9,13,20,.86)";
      g.beginPath(); g.roundRect(6, 20, 1012, 360, 40); g.fill();
      g.fillStyle = cor;
      g.beginPath(); g.roundRect(6, 20, 26, 360, [40, 0, 0, 40]); g.fill();
      let tam = 190;
      g.font = `700 ${tam}px ${OSWALD}, Arial`;
      while (g.measureText(num).width > 900 && tam > 90) { tam -= 8; g.font = `700 ${tam}px ${OSWALD}, Arial`; }
      g.fillStyle = "#ffffff"; g.textBaseline = "middle"; g.textAlign = "left";
      g.fillText(num, 72, 168);
      g.font = `700 58px ${INTER}, Arial`;
      g.fillStyle = cor;
      g.fillText(legenda.toUpperCase(), 76, 318);
      tex.needsUpdate = true;
    },
  };
  return k;
};
const cota = (a: THREE.Vector3, b: THREE.Vector3, cor: number) => {
  const g = new THREE.Group();
  const mat = new THREE.MeshBasicMaterial({ color: cor, depthTest: false, transparent: true });
  const linha = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 1, 8), mat);
  const pontas = [0, 1].map(() => new THREE.Mesh(new THREE.SphereGeometry(0.85, 12, 8), mat));
  [linha, ...pontas].forEach((m) => { m.renderOrder = 11; g.add(m); });
  const dir = b.clone().sub(a), len = dir.length();
  linha.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
  return {
    g,
    atualizar: (p: number, op: number) => {
      g.visible = op > 0.01 && p > 0.01;
      mat.opacity = op;
      linha.position.copy(a).addScaledVector(dir, p / 2);
      linha.scale.set(1, Math.max(0.01, len * p), 1);
      pontas[0].position.copy(a);
      pontas[1].position.copy(a).addScaledVector(dir, p);
    },
  };
};
const brilho = (() => {
  let tex: THREE.Texture | null = null;
  return (cor: number, tam: number) => {
    if (!tex) {
      const c = document.createElement("canvas");
      c.width = c.height = 128;
      const g = c.getContext("2d")!;
      const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
      gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.25, "rgba(255,255,255,.55)"); gr.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
      tex = new THREE.CanvasTexture(c);
    }
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: cor, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
    s.scale.setScalar(tam);
    return s;
  };
})();

const construir = () => {
  const raiz = new THREE.Group();
  const geo = new THREE.BoxGeometry(1, 1, 1);
  const hemi = new THREE.HemisphereLight(0xcfe2ff, 0x6b5a48, 0.6);
  const sol = new THREE.DirectionalLight(0xfff0dc, 2.6);
  raiz.add(hemi, sol);
  const detalhe = texDetalhe(1, 0.35);
  const solo = new THREE.MeshStandardMaterial({ vertexColors: true, map: detalhe, roughness: 1 });
  const leito = new THREE.MeshStandardMaterial({ color: 0x8f7a5c, map: texDetalhe(2, 0.4), roughness: 1 });
  const rochaM = new THREE.MeshStandardMaterial({ color: 0x8a7f72, map: texDetalhe(3, 0.45), roughness: 0.95 });
  const concreto = new THREE.MeshStandardMaterial({ color: 0xa9a59e, map: texDetalhe(4, 0.22, 4), roughness: 0.9, envMapIntensity: 0.5 });
  const aco = new THREE.MeshStandardMaterial({ color: 0x6a7684, metalness: 0.7, roughness: 0.35 });
  const amarelo = new THREE.MeshStandardMaterial({ color: 0xf2b21c, roughness: 0.55 });
  const escuro = new THREE.MeshStandardMaterial({ color: 0x2a2a2a, roughness: 0.8 });
  const caixa = (mat: THREE.Material, sx: number, sy: number, sz: number, x: number, y: number, z: number, pai: THREE.Object3D = raiz) => {
    let m2 = mat;
    const ms = mat as THREE.MeshStandardMaterial;
    if (ms.map && !ms.transparent && !(ms as THREE.MeshStandardMaterial).vertexColors && Math.max(sx, sy, sz) > 6) {
      m2 = ms.clone();
      const c = ms.map.clone();
      c.repeat.set(Math.max(1, Math.max(sx, sz) / 14), Math.max(1, Math.max(sy, Math.min(sx, sz)) / 14));
      c.needsUpdate = true;
      (m2 as THREE.MeshStandardMaterial).map = c;
    }
    const m = new THREE.Mesh(geo, m2);
    m.scale.set(sx, sy, sz);
    m.position.set(x, y, z);
    pai.add(m);
    return m;
  };

  // Relevo: margem esquerda, faixa entre rio e canal, margem direita
  const fino = (a: number, b: number) => Array.from({ length: 9 }, (_, i) => a + ((b - a) * i) / 8);
  raiz.add(terreno(faixa(-RIO_X, -340, fino(-RIO_X, -RIO_X - 2.4), 3), solo));
  raiz.add(terreno([...fino(RIO_X, RIO_X + 2.4), 18.5, ...fino(CANAL_X0 - 1.8, CANAL_X0)], solo));
  raiz.add(terreno(faixa(CANAL_X1, 340, fino(CANAL_X1, CANAL_X1 + 2.4), 3), solo));
  caixa(leito, RIO_X * 2, 2, 680, 0, -1, 0);
  caixa(leito, CANAL_X1 - CANAL_X0, 2, 680, CANAL_X, 1, 0);
  // Rocha que vira canal: baixa conforme a escavação
  const rochaCanal = caixa(rochaM, CANAL_X1 - CANAL_X0, MARGEM - 2, 300, CANAL_X, (MARGEM + 2) / 2, 0);
  const tampao = caixa(rochaM, CANAL_X1 - CANAL_X0, 10, 6, CANAL_X, 7, -70);
  // Montanhas ao longe
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2 + rnd(i) * 0.2, r = 520 + rnd(i * 3) * 120, h = 60 + rnd(i * 5) * 90;
    const m = new THREE.Mesh(new THREE.ConeGeometry(70 + rnd(i * 7) * 60, h, 7), new THREE.MeshStandardMaterial({ color: new THREE.Color().setRGB(0.2, 0.3 + rnd(i) * 0.06, 0.22), flatShading: true, roughness: 1 }));
    m.position.set(Math.cos(a) * r, h / 2 - 4, Math.sin(a) * r);
    raiz.add(m);
  }
  // Mata nas margens
  const NARV = 900;
  const copas = new THREE.InstancedMesh(new THREE.ConeGeometry(1.7, 5.5, 7), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9, flatShading: true }), NARV);
  const troncos = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.25, 0.32, 1.6, 6), new THREE.MeshStandardMaterial({ color: 0x5a4030, roughness: 1 }), NARV);
  const d = new THREE.Object3D();
  let na = 0;
  for (let k = 0; na < NARV && k < 6000; k++) {
    const lado = rnd(k * 1.7) < 0.5 ? -1 : 1;
    const x = lado < 0 ? -RIO_X - 10 - rnd(k * 2.3) * 220 : CANAL_X1 + 12 + rnd(k * 2.3) * 220;
    const z = -330 + rnd(k * 3.1) * 660;
    if (fbm(x * 0.03, z * 0.03, 2, 21) < 0.45) continue;
    if (Math.abs(z) < 48 && Math.abs(x) < 60) continue;
    if (mascaraCidade(x, z) > 0.01) continue;
    if (x > 20 && x < 70 && z > 0 && z < 120) continue; // faixa da linha de transmissão
    const y = altura(x, z), s = 0.7 + rnd(k * 4.7) * 0.8;
    d.position.set(x, y + 3.4 * s, z); d.scale.setScalar(s); d.rotation.set(0, rnd(k) * 6, 0); d.updateMatrix();
    copas.setMatrixAt(na, d.matrix);
    copas.setColorAt(na, new THREE.Color().setRGB(0.16 + rnd(k * 5) * 0.1, 0.36 + rnd(k * 6) * 0.14, 0.16 + rnd(k * 8) * 0.06, THREE.SRGBColorSpace));
    d.position.set(x, y + 0.8 * s, z); d.updateMatrix();
    troncos.setMatrixAt(na, d.matrix);
    na++;
  }
  copas.count = troncos.count = na;
  raiz.add(copas, troncos);

  // Água (cada superfície com ondas próprias)
  const ondas = texOndas();
  const aguas: THREE.Texture[] = [];
  const aguaMat = (sx: number, sz: number) => {
    const n = ondas.clone();
    n.repeat.set(sx / 16, sz / 16);
    n.needsUpdate = true;
    aguas.push(n);
    return new THREE.MeshStandardMaterial({ color: 0x1e5f86, roughness: 0.06, metalness: 0.05, normalMap: n, normalScale: new THREE.Vector2(0.55, 0.55), transparent: true, opacity: 0.93, envMapIntensity: 1.3 });
  };
  const agua = (sx: number, sy: number, sz: number, x: number, y: number, z: number) => caixa(aguaMat(sx, sz), sx, sy, sz, x, y, z);
  const rioCima = agua(RIO_X * 2, 0.4, 318, 0, 4, -181);
  const rioMeio = agua(RIO_X * 2, 0.4, 44, 0, 4, 0);
  const rioBaixo = agua(RIO_X * 2, 0.4, 318, 0, 4, 181);
  const canal = agua(CANAL_X1 - CANAL_X0 - 0.4, 0.4, 300, CANAL_X, 4, 0);
  const lagoM = agua(RIO_X * 2 + 0.2, 1, 340, 0, 4, -170);

  // Ensecadeiras, bombas e jatos
  const ensec = [-22, 22].map((z) => caixa(leito, RIO_X * 2, 10, 5, 0, 5, z));
  const bombas = [-8, 0, 8].map((x) => {
    const g = new THREE.Group();
    caixa(new THREE.MeshStandardMaterial({ color: 0xe0452c, roughness: 0.5 }), 3, 2, 3, 0, 1, 0, g);
    caixa(escuro, 0.8, 0.8, 9, 0, 1.2, 5, g);
    g.position.set(x, 10, 22);
    raiz.add(g);
    return g;
  });
  const jatos = new THREE.InstancedMesh(new THREE.SphereGeometry(0.45, 8, 6), new THREE.MeshStandardMaterial({ color: 0x8cc8f5, transparent: true, opacity: 0.8, roughness: 0.1 }), 45);
  jatos.frustumCulled = false;
  raiz.add(jatos);
  // Caminhões
  const caminhoes = [0, 1, 2, 3].map((i) => {
    const g = new THREE.Group();
    caixa(amarelo, 2.2, 1.4, 4, 0, 1.6, 0, g);
    caixa(amarelo, 2, 1.6, 1.6, 0, 2, 2.6, g);
    caixa(new THREE.MeshStandardMaterial({ color: 0x9fd0ff, roughness: 0.1, metalness: 0.4 }), 1.8, 0.6, 0.1, 0, 2.3, 3.45, g);
    caixa(escuro, 2.4, 0.9, 1, 0, 0.6, -1.2, g);
    caixa(escuro, 2.4, 0.9, 1, 0, 0.6, 1.8, g);
    raiz.add(g);
    return { g, i };
  });

  // Barragem em blocos (cor de concreto fresco que clareia ao curar)
  const blocosDam = new THREE.InstancedMesh(geo, concreto, N_BLOCOS);
  blocosDam.frustumCulled = false;
  for (let i = 0; i < N_BLOCOS; i++) blocosDam.setColorAt(i, new THREE.Color(1, 1, 1));
  raiz.add(blocosDam);
  const quente = new THREE.MeshStandardMaterial({ color: 0xff6a2a, emissive: 0xff3a0a, emissiveIntensity: 0, roughness: 0.8 });
  const bq = BLOCOS_DAM.find((b) => b.ordem === I_QUENTE)!;
  const blocoQuente = caixa(quente, 5.2, ALT * 1.1, bq.prof + 0.4, bq.x, bq.y, bq.z);
  const rachas = [0, 1, 2].map((i) => caixa(new THREE.MeshBasicMaterial({ color: 0x140e0a }), 0.45, 2.1, 0.3, bq.x - 1.4 + i * 1.4, bq.y, 8.25));
  const calorG = brilho(0xff5a1a, 14);
  calorG.position.set(bq.x, bq.y + 1, 9.5);
  // Coroamento: pista, mureta e postes (quando a barragem fica pronta)
  const coroa = new THREE.Group();
  caixa(new THREE.MeshStandardMaterial({ color: 0x3b3f45, roughness: 0.9 }), 30, 0.4, 6.2, 0, 32.2, 4.9, coroa);
  caixa(concreto, 30, 1, 0.4, 0, 32.9, 7.8, coroa);
  caixa(concreto, 30, 1, 0.4, 0, 32.9, 2, coroa);
  const postes: THREE.Sprite[] = [];
  for (let i = 0; i < 6; i++) {
    caixa(aco, 0.25, 3, 0.25, -12.5 + i * 5, 34, 7.6, coroa);
    const b = brilho(0xffd9a0, 3.5);
    b.position.set(-12.5 + i * 5, 35.6, 7.6);
    postes.push(b);
    coroa.add(b);
  }
  raiz.add(coroa);
  // Guindastes de torre
  const guindastes = [-1, 1].map((lado) => {
    const g = new THREE.Group();
    for (let k = 0; k < 11; k++) caixa(amarelo, 1.8, 0.25, 1.8, 0, k * 4, 0, g);
    [[-0.8, -0.8], [0.8, -0.8], [-0.8, 0.8], [0.8, 0.8]].forEach(([a, b]) => caixa(amarelo, 0.25, 44, 0.25, a, 22, b, g));
    const lanca = new THREE.Group();
    lanca.position.y = 44;
    caixa(amarelo, 30, 1, 1, 10, 0, 0, lanca);
    caixa(new THREE.MeshStandardMaterial({ color: 0x777777 }), 5, 2.2, 2, -6, -0.6, 0, lanca);
    caixa(new THREE.MeshStandardMaterial({ color: 0x9fd0ff, roughness: 0.2 }), 1.6, 1.6, 1.6, 0.6, -1.4, 0, lanca);
    const cabo = caixa(new THREE.MeshBasicMaterial({ color: 0x222222 }), 0.12, 1, 0.12, 18, -10, 0, lanca);
    const balde = caixa(new THREE.MeshStandardMaterial({ color: 0x8a8f96, metalness: 0.4, roughness: 0.5 }), 2, 2, 2, 18, -20, 0, lanca);
    g.add(lanca);
    g.position.set(lado * 26, MARGEM, 12);
    raiz.add(g);
    return { g, lanca, cabo, balde, lado };
  });

  // Casa de força: prédio com faixa de vidro e ponte rolante no teto
  const casa = new THREE.Group();
  caixa(concreto, 28, 10, 10, 0, 5, 0, casa);
  caixa(new THREE.MeshStandardMaterial({ color: 0x24394d, roughness: 0.15, metalness: 0.5 }), 26, 2.2, 0.2, 0, 6.5, 5.05, casa);
  caixa(new THREE.MeshStandardMaterial({ color: 0x9aa6b2, roughness: 0.6 }), 28.6, 0.8, 10.6, 0, 10.4, 0, casa);
  casa.position.set(0, 0, 22);
  raiz.add(casa);
  const condutos = [-9, -3, 3, 9].map((x) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.3, 1, 24), aco);
    raiz.add(m);
    return { m, x };
  });
  // Geradores sobre a casa de força: carcaça + rotor que gira
  const turbinas = [-9, -3, 3, 9].map((x) => {
    const g = new THREE.Group();
    const carc = new THREE.Mesh(new THREE.CylinderGeometry(2.5, 2.7, 1.6, 32), new THREE.MeshStandardMaterial({ color: 0x3f6f9a, metalness: 0.5, roughness: 0.35 }));
    g.add(carc);
    const rotor = new THREE.Group();
    rotor.position.y = 1.0;
    const disco = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 1.9, 0.4, 32), new THREE.MeshStandardMaterial({ color: 0xd6a646, metalness: 0.8, roughness: 0.3 }));
    rotor.add(disco);
    for (let k = 0; k < 6; k++) {
      const pa = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0x23272d, roughness: 0.5 }));
      pa.scale.set(0.35, 0.5, 3.4);
      pa.rotation.y = (k / 6) * Math.PI;
      pa.position.y = 0.3;
      rotor.add(pa);
    }
    g.add(rotor);
    raiz.add(g);
    return { g, rotor, x };
  });
  // Comporta do canal de desvio: pilares, viga e porta que desce
  const gComporta = new THREE.Group();
  raiz.add(gComporta);
  const pilares = [CANAL_X0 + 0.6, CANAL_X1 - 0.6].map((x) => caixa(concreto, 1.2, 30, 4, x, 16, -60, gComporta));
  caixa(concreto, CANAL_X1 - CANAL_X0, 2, 4, CANAL_X, 31, -60, gComporta);
  const comporta = caixa(new THREE.MeshStandardMaterial({ color: 0xd9822b, roughness: 0.45, metalness: 0.3 }), CANAL_X1 - CANAL_X0 - 2.4, 26, 1.6, CANAL_X, 15, -60, gComporta);
  void pilares;

  // Linha de transmissão até a cidade
  const gLinha = new THREE.Group();
  raiz.add(gLinha);
  const torresPos = [[24, 34], [36, 56], [46, 78], [56, 98]].map(([x, z]) => new THREE.Vector3(x, altura(x, z), z));
  const pontosLinha = [new THREE.Vector3(0, 12, 22)];
  torresPos.forEach((p) => {
    const tg = new THREE.Group();
    [[-1.2, -1.2], [1.2, -1.2], [-1.2, 1.2], [1.2, 1.2]].forEach(([a, b]) => {
      const perna = caixa(aco, 0.3, 16, 0.3, a * 0.6, 8, b * 0.6, tg);
      perna.rotation.set(b * 0.05, 0, -a * 0.05);
    });
    for (let k = 1; k < 4; k++) caixa(aco, 2.2 - k * 0.3, 0.2, 2.2 - k * 0.3, 0, k * 4, 0, tg);
    caixa(aco, 9, 0.4, 0.4, 0, 15, 0, tg);
    tg.position.copy(p);
    gLinha.add(tg);
    pontosLinha.push(p.clone().add(new THREE.Vector3(0, 15, 0)));
  });
  pontosLinha.push(new THREE.Vector3(CIDADE.x0 + 6, MARGEM + 8, CIDADE.z0 + 4));
  const fios = new THREE.MeshBasicMaterial({ color: 0x1d1d1d });
  for (let k = 0; k < pontosLinha.length - 1; k++) {
    const a = pontosLinha[k], b = pontosLinha[k + 1];
    const f = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, a.distanceTo(b), 4), fios);
    f.position.copy(a).lerp(b, 0.5);
    f.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
    gLinha.add(f);
  }
  // Água descendo pelos condutos até as turbinas
  const fluxo = Array.from({ length: 24 }, () => { const s = brilho(0x9fe4ff, 3.6); raiz.add(s); return s; });
  const pulsos = Array.from({ length: 14 }, () => { const s = brilho(0xffe08a, 4); raiz.add(s); return s; });

  // Cidade: ruas, prédios com janelas e postes
  const cidade = new THREE.Group();
  const cx = (CIDADE.x0 + CIDADE.x1) / 2, cz = (CIDADE.z0 + CIDADE.z1) / 2;
  caixa(new THREE.MeshStandardMaterial({ color: 0x5d6168, roughness: 0.95 }), CIDADE.x1 - CIDADE.x0 + 6, 0.3, CIDADE.z1 - CIDADE.z0 + 6, cx, MARGEM + 0.1, cz, cidade);
  const predios: { m: THREE.MeshStandardMaterial; dist: number }[] = [];
  const lampadas: { s: THREE.Sprite; dist: number }[] = [];
  const fachadas = ["#c9c2b6", "#b9c4cc", "#d6cbb5", "#a9b3bd", "#e0d6c8", "#9fa7ae"];
  for (let bx = 0; bx < 6; bx++) for (let bz = 0; bz < 5; bz++) {
    const x0 = CIDADE.x0 + 3 + bx * 8.6, z0 = CIDADE.z0 + 3 + bz * 9.6;
    for (let q = 0; q < 2; q++) {
      const k = bx * 13 + bz * 7 + q;
      const centro = Math.max(0, 1 - Math.hypot(bx - 3, bz - 2) / 3.2);
      const h = 3 + rnd(k) * 5 + centro * (8 + rnd(k * 3) * 14), w = 3.2 + rnd(k * 5) * 1.4, dd = 3.4 + rnd(k * 7) * 1.6;
      const andares = Math.max(1, Math.round(h / 1.6)), cols = Math.max(2, Math.round(w / 1.1));
      const fach = fachadas[Math.floor(rnd(k * 9) * fachadas.length)];
      const cv = document.createElement("canvas"), ce = document.createElement("canvas");
      cv.width = ce.width = 128; cv.height = ce.height = 256;
      const g1 = cv.getContext("2d")!, g2 = ce.getContext("2d")!;
      g1.fillStyle = fach; g1.fillRect(0, 0, 128, 256);
      g2.fillStyle = "#000"; g2.fillRect(0, 0, 128, 256);
      for (let a = 0; a < andares; a++) for (let c2 = 0; c2 < cols; c2++) {
        const x = 8 + (c2 * 112) / cols, y = 8 + (a * 240) / andares, ww = 112 / cols - 10, hh = 240 / andares - 12;
        g1.fillStyle = "#2c3e50"; g1.fillRect(x, y, ww, hh);
        if (rnd(k * 31 + a * 7 + c2) < 0.68) { g2.fillStyle = rnd(k + a + c2 * 3) < 0.8 ? "#ffcf7a" : "#e8f2ff"; g2.fillRect(x, y, ww, hh); }
      }
      const t1 = new THREE.CanvasTexture(cv), t2 = new THREE.CanvasTexture(ce);
      t1.colorSpace = t2.colorSpace = THREE.SRGBColorSpace;
      const mat = new THREE.MeshStandardMaterial({ map: t1, emissiveMap: t2, emissive: 0xffffff, emissiveIntensity: 0, roughness: 0.7 });
      const px = x0 + (q ? 4.4 : 0.2) + w / 2, pz = z0 + 0.2 + dd / 2 + (q ? 3.2 : 0);
      const predio = caixa(mat, w, h, dd, px, MARGEM + h / 2, pz, cidade);
      caixa(new THREE.MeshStandardMaterial({ color: 0x55595f }), w * 0.9, 0.3, dd * 0.9, px, MARGEM + h + 0.15, pz, cidade);
      predios.push({ m: predio.material as THREE.MeshStandardMaterial, dist: Math.hypot(px - CIDADE.x0, pz - CIDADE.z0) });
    }
  }
  for (let i = 0; i < 7; i++) for (let j = 0; j < 6; j++) {
    const x = CIDADE.x0 + 1.5 + i * 8.6, z = CIDADE.z0 + 1.5 + j * 9.6;
    const s = brilho(0xffc070, 2.6);
    s.position.set(x, MARGEM + 2.2, z);
    cidade.add(s);
    lampadas.push({ s, dist: Math.hypot(x - CIDADE.x0, z - CIDADE.z0) });
  }
  raiz.add(cidade);

  // Gelo e explosão
  const gelo = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ color: 0xe6f6ff, transparent: true, opacity: 0.88, roughness: 0.05, metalness: 0.1 }), 60);
  gelo.frustumCulled = false;
  raiz.add(gelo);
  const poeira = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ color: 0x9a8a74, roughness: 1 }), 300);
  poeira.frustumCulled = false;
  raiz.add(poeira);
  const fogo = new THREE.PointLight(0xffa040, 0, 140, 1.5);
  fogo.position.set(CANAL_X, 14, -70);
  raiz.add(fogo);
  const clarao = brilho(0xffa040, 0);
  clarao.position.set(CANAL_X, 12, -70);
  raiz.add(clarao);

  aplicarVisual3d(raiz, { alvo: [0, 10, 0], sol: [-80, 120, 90], area: 95, raioMax: 0.04, quente: false });
  const sc = sol.shadow.camera as THREE.OrthographicCamera;
  sc.far = 450; sc.updateProjectionMatrix();
  sol.shadow.bias = -0.0012;
  sol.shadow.normalBias = 0.3;
  hemi.color.set(0xd6e6ff); hemi.groundColor.set(0x5a5040);

  // Céu com atmosfera (depois do visual 3D: não pode virar caixa arredondada nem fazer sombra)
  const ceu = new Sky();
  ceu.scale.setScalar(1000);
  const cu = ceu.material.uniforms;
  cu.turbidity.value = 5; cu.rayleigh.value = 1.4; cu.mieCoefficient.value = 0.004; cu.mieDirectionalG.value = 0.8;
  raiz.add(ceu);

  // Números como objetos: cotas e cartões
  const cotas = {
    km: cota(new THREE.Vector3(CANAL_X, 33, 110), new THREE.Vector3(CANAL_X, 33, -110), 0xffc53d),
    larg: cota(new THREE.Vector3(CANAL_X0, 32, 18), new THREE.Vector3(CANAL_X1, 32, 18), 0x6fc4ff),
    prof: cota(new THREE.Vector3(CANAL_X1 - 1.2, 30, 26), new THREE.Vector3(CANAL_X1 - 1.2, 2.2, 26), 0xff9a3c),
    alt: cota(new THREE.Vector3(-RIO_X + 0.6, 0.5, 10), new THREE.Vector3(-RIO_X + 0.6, 32.5, 10), 0xffc53d),
  };
  Object.values(cotas).forEach((c) => raiz.add(c.g));
  const cart = {
    km: cartao("de comprimento", AMARELO), larg: cartao("de largura", AZUL), prof: cartao("de profundidade", "#ff9a3c"),
    concreto: cartao("de concreto", AMARELO, 0.36), dia: cartao("num único dia", AZUL, 0.36), alt: cartao("de altura", AMARELO),
    calor: cartao("o cimento esquenta", VERMELHO), gelo: cartao("na mistura", AZUL),
  };
  Object.values(cart).forEach((c) => raiz.add(c.s));
  cart.km.ancora.set(CANAL_X, 40, -10);
  cart.larg.ancora.set(CANAL_X, 40, 18);
  cart.prof.ancora.set(CANAL_X - 2, 18, 26);
  cart.concreto.ancora.set(0, 44, 6);
  cart.dia.ancora.set(0, 44, 6);
  cart.alt.ancora.set(2, 42, 10);
  cart.calor.ancora.set(bq.x, bq.y + 7, 9);
  cart.gelo.ancora.set(12, 31, 12);

  const sombraSol = new THREE.Vector3(-80, 120, 90).normalize();
  const solDir = new THREE.Vector3();
  const atualizar = (t: number, cam: THREE.Camera) => {
    const noite = anoitece(t);
    // Sol desce até o horizonte no fim (o céu passa pelo pôr do sol)
    const elev = THREE.MathUtils.degToRad(42 - 39 * noite), azim = Math.atan2(sombraSol.z, sombraSol.x);
    solDir.set(Math.cos(elev) * Math.cos(azim), Math.sin(elev), Math.cos(elev) * Math.sin(azim));
    cu.sunPosition.value.copy(solDir);
    sol.position.copy(solDir).multiplyScalar(170);
    sol.intensity = 2.6 * (1 - noite) + 0.15;
    sol.color.setRGB(1, 0.94 - 0.35 * noite, 0.86 - 0.55 * noite);
    hemi.intensity = 0.6 - 0.3 * noite;
    ceu.position.copy(cam.position);
    aguas.forEach((n, i) => { n.offset.set(t * 0.012 * (i % 2 ? 1 : -1), -t * 0.05); });

    // Canal escavado e desvio
    const pc = progCanal(t);
    rochaCanal.scale.y = Math.max(0.01, (MARGEM - 2) * (1 - pc));
    rochaCanal.position.y = 2 + rochaCanal.scale.y / 2;
    tampao.visible = t < T.explode + 0.15;
    const ac = aguaCanal(t);
    canal.visible = ac > 0.01;
    canal.position.y = 2 + ac * 3.2;
    rioMeio.position.y = 4 - 6 * seco(t);
    rioMeio.visible = seco(t) < 0.98;
    const lg = lago(t);
    lagoM.scale.y = 0.4 + lg * 26;
    lagoM.position.y = 4 + lagoM.scale.y / 2 - 0.2;
    rioCima.visible = lg < 0.02;
    lagoM.visible = lg > 0.01;
    ensec.forEach((e, i) => {
      e.scale.y = Math.max(0.01, 10 * cofer(t));
      e.position.y = e.scale.y / 2;
      e.visible = cofer(t) > 0.01 && (i === 0 ? true : t < T.casa0);
    });
    rioBaixo.position.y = 4 - 1.5 * seco(t) * (1 - liso(t, T.gira, T.gira + 2));
    const bomb = janela(t, T.seca0 - 0.6, T.seca0, T.seca1 + 1, T.seca1 + 1.6);
    bombas.forEach((b) => { b.visible = bomb > 0.01; b.scale.setScalar(Math.max(0.01, bomb)); });
    for (let i = 0; i < 45; i++) {
      const k = i % 3, f = (t * 1.4 + i / 15) % 1;
      d.position.set([-8, 0, 8][k], 10.5 + f * 2 - f * f * 6, 31 + f * 6);
      d.scale.setScalar(bomb > 0.5 && t < T.seca1 + 0.8 ? 1 : 0);
      d.rotation.set(0, 0, 0);
      d.updateMatrix();
      jatos.setMatrixAt(i, d.matrix);
    }
    jatos.instanceMatrix.needsUpdate = true;
    const ec = liso(t, T.escava0 - 0.3, T.escava0 + 0.8) * (1 - liso(t, T.dam0 + 6, T.dam0 + 8));
    caminhoes.forEach(({ g, i }) => {
      g.visible = ec > 0.01;
      const fase = t * 0.35 + i * 0.25;
      g.position.set(-10 + i * 6.5, 0.05 - (1 - ec) * 4, -14 + Math.sin(fase * Math.PI * 2) * 10);
      g.rotation.y = Math.cos(fase * Math.PI * 2) > 0 ? Math.PI : 0;
    });

    // Barragem bloco por bloco
    const n = progDam(t) * N_BLOCOS;
    const cor = new THREE.Color();
    BLOCOS_DAM.forEach((b, i) => {
      const s = Math.max(0, Math.min(1, n - i));
      d.position.set(b.x, b.y + (1 - s) * 6, b.z);
      if (s > 0) d.scale.set(4.94, ALT * 0.985, b.prof); else d.scale.setScalar(0);
      d.rotation.set(0, 0, 0);
      d.updateMatrix();
      blocosDam.setMatrixAt(i, d.matrix);
      const cura = Math.max(0, Math.min(1, (n - i) / 14));
      const v = 0.72 + 0.28 * cura + (rnd(i) - 0.5) * 0.06;
      blocosDam.setColorAt(i, cor.setRGB(v, v * 0.995, v * 0.985));
    });
    blocosDam.instanceMatrix.needsUpdate = true;
    if (blocosDam.instanceColor) blocosDam.instanceColor.needsUpdate = true;
    const q = janela(t, T.quente, T.quente + 0.8, T.gelo + 1, T.gelo + 2);
    blocoQuente.visible = q > 0.01;
    quente.emissiveIntensity = 1.4 * q * (0.75 + 0.25 * Math.sin(t * 6));
    calorG.visible = q > 0.01;
    (calorG.material as THREE.SpriteMaterial).opacity = q * (0.6 + 0.2 * Math.sin(t * 5)) * (1 - liso(t, T.gelo, T.gelo + 1.5));
    rachas.forEach((r, i) => { r.visible = t > T.racha + i * 0.2 && t < T.gelo + 1.5; r.scale.y = 2.1 * liso(t, T.racha + i * 0.2, T.racha + i * 0.2 + 0.4) + 0.01; });
    coroa.visible = progDam(t) > 0.995;
    postes.forEach((p) => { (p.material as THREE.SpriteMaterial).opacity = noite; });
    const desceTurb = t > T.tub - 1 && t < T.tub + 4;
    const iTurb = Math.max(0, Math.min(3, Math.floor((t - T.tub) / 0.7)));
    const alvoG = desceTurb ? { x: [-9, -3, 3, 9][iTurb], y: 11.6 + (1 - liso(t, T.tub + iTurb * 0.7, T.tub + 1.6 + iTurb * 0.7)) * 30, z: 22 } : BLOCOS_DAM[Math.min(N_BLOCOS - 1, Math.floor(n))];
    guindastes.forEach(({ g, lanca, cabo, balde, lado }) => {
      const ativo = (progDam(t) > 0 && progDam(t) < 1) || desceTurb ? 1 : 0;
      const ax = alvoG.x - g.position.x, az = alvoG.z - g.position.z;
      lanca.rotation.y = Math.atan2(-az, ax) + Math.sin(t * 1.3 + lado) * 0.12 * ativo;
      const desce = 44 + MARGEM - (alvoG.y + 3) + Math.sin(t * 2 + lado) * 2;
      cabo.scale.y = Math.max(1, desce - MARGEM);
      cabo.position.set(Math.min(28, Math.hypot(ax, az)), -cabo.scale.y / 2, 0);
      balde.position.set(cabo.position.x, -cabo.scale.y, 0);
      g.visible = t > T.dam0 - 2 && t < T.lago0;
    });

    // Casa de força, condutos e geradores
    const scs = liso(t, T.casa0, T.casa0 + 1.5);
    casa.visible = scs > 0.01;
    casa.scale.set(1, Math.max(0.01, scs), 1);
    condutos.forEach(({ m, x }, i) => {
      const s = liso(t, T.casa0 + 1 + i * 0.4, T.casa0 + 2 + i * 0.4);
      const a = new THREE.Vector3(x, 26, 4), b = new THREE.Vector3(x, 5, 18);
      m.visible = s > 0.01;
      m.position.copy(a).lerp(b, 0.5);
      m.scale.set(1, a.distanceTo(b) * s, 1);
      m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
    });
    turbinas.forEach(({ g, rotor, x }, i) => {
      const s = liso(t, T.tub + i * 0.7, T.tub + 1.6 + i * 0.7);
      g.visible = t > T.tub - 0.2;
      g.position.set(x, 11.6 + (1 - s) * 30, 22);
      const u = Math.max(0, t - T.gira);
      rotor.rotation.y = u * (1.5 + u * 1.6);
    });
    gComporta.visible = t > L[17];
    gLinha.visible = t > T.casa0 + 1;
    const fecha = liso(t, T.comporta - 0.6, T.comporta + 1.2);
    comporta.position.y = 15 + (1 - fecha) * 24;

    const fl = janela(t, L[20] + 1.2, L[20] + 1.8, T.gira + 3, T.gira + 4);
    fluxo.forEach((sp, i) => {
      const x = [-9, -3, 3, 9][i % 4], f = (t * 0.9 + Math.floor(i / 4) / 6) % 1;
      sp.position.set(x, 26 + (5 - 26) * f, 4 + 14 * f).add(new THREE.Vector3(0, 1.1, 1.7));
      sp.visible = fl > 0.01;
      (sp.material as THREE.SpriteMaterial).opacity = fl;
    });
    // Energia correndo pela linha e cidade acendendo do lado da usina para longe
    const e = liso(t, T.gira, T.gira + 0.6);
    pulsos.forEach((p, i) => {
      const f = (((Math.max(0, t - T.gira) * 0.32 + i / pulsos.length) % 1) + 1) % 1;
      const seg = f * (pontosLinha.length - 1), k = Math.floor(seg), u = seg - k;
      p.position.copy(pontosLinha[k]).lerp(pontosLinha[Math.min(k + 1, pontosLinha.length - 1)], u);
      p.visible = e > 0.01;
      (p.material as THREE.SpriteMaterial).opacity = e;
    });
    const onda = Math.max(0, t - T.cidade + 0.4) * 34;
    predios.forEach(({ m, dist }) => { m.emissiveIntensity = 3.6 * sstep(dist - 6, dist, onda); });
    lampadas.forEach(({ s, dist }) => { s.visible = onda > dist - 6; (s.material as THREE.SpriteMaterial).opacity = sstep(dist - 6, dist, onda); });

    // Explosão
    const dx = t - T.explode;
    fogo.intensity = dx > 0 && dx < 1.2 ? 500 * Math.exp(-dx * 3) : 0;
    clarao.scale.setScalar(dx > 0 && dx < 1.5 ? 40 * (1 - dx / 1.5) * Math.min(1, dx * 8) : 0);
    for (let i = 0; i < 300; i++) {
      let px = 0, py = -50, pz = 0, s = 0;
      if (dx > 0 && dx < 3) {
        const a = rnd(i) * Math.PI * 2, u = rnd(i * 3), v = 6 + rnd(i * 7) * 16;
        px = CANAL_X + Math.cos(a) * u * v * Math.min(1, dx * 2); py = 8 + v * dx * 1.4 - 9 * dx * dx; pz = -70 + Math.sin(a) * u * v * Math.min(1, dx * 2); s = 0.6 + rnd(i * 5) * 1.4;
      }
      d.position.set(px, py, pz);
      d.rotation.set(i, i * 2, 0);
      d.scale.setScalar(Math.max(0, s * (1 - Math.max(0, dx - 2))));
      d.updateMatrix();
      poeira.setMatrixAt(i, d.matrix);
    }
    poeira.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < 60; i++) {
      const u = t - (T.gelo - 0.3 + rnd(i) * 2.5);
      d.position.set(4 + rnd(i * 3) * 12, 30 - u * 14, 6 + rnd(i * 5) * 6);
      d.rotation.set(u * 3 + i, u * 2, 0);
      d.scale.setScalar(u > 0 && u < 1.6 ? 1 : 0);
      d.updateMatrix();
      gelo.setMatrixAt(i, d.matrix);
    }
    gelo.instanceMatrix.needsUpdate = true;

    // Cotas desenham-se e cartões contam até o valor junto da fala
    const op = (de: number, ate: number) => janela(t, de - 0.1, de + 0.25, ate - 0.35, ate);
    const mostra = (c: Cartao, o: number, txt: string) => { c.s.visible = o > 0.01; (c.s.material as THREE.SpriteMaterial).opacity = o; if (o > 0.01) c.desenhar(txt); };
    const conta = (de: number, ate: number, fim: number) => Math.round(fim * liso(t, de, ate));
    const tKm = P("dois"), tLarg = P("cinquenta") - 0.5, tProf = P("noventa");
    cotas.km.atualizar(liso(t, tKm - 0.6, tKm + 0.6), op(tKm - 0.6, L[3]));
    cotas.larg.atualizar(liso(t, tLarg, tLarg + 0.5), op(tLarg, L[3]));
    cotas.prof.atualizar(liso(t, tProf - 0.3, tProf + 0.5), op(tProf - 0.3, L[3]));
    mostra(cart.km, op(tKm - 0.15, tLarg + 0.2), "2 km");
    mostra(cart.larg, op(tLarg, tProf),  `${conta(tLarg, P("cinquenta") + 0.2, 150)} m`);
    mostra(cart.prof, op(tProf - 0.15, L[3]), `${conta(tProf - 0.3, tProf + 0.3, 90)} m`);
    const tDoze = P("doze"), tSete = P("sete");
    mostra(cart.concreto, op(tDoze - 0.6, L[11]), `${conta(tDoze - 0.6, tDoze + 0.2, 12)} milhões m³`);
    mostra(cart.dia, op(tSete - 0.6, L[12]), `${conta(tSete - 0.6, tSete + 0.2, 7)} mil m³`);
    cart.calor.s.visible = false; // o título "O CIMENTO ESQUENTA" já diz isso; o brilho vermelho mostra o calor
    mostra(cart.gelo, op(T.gelo - 0.15, L[15]), "GELO");
    const tDuz = P("duzentos");
    cotas.alt.atualizar(liso(t, L[15], tDuz + 0.2), op(L[15], L[16]));
    mostra(cart.alt, op(L[15] + 0.3, L[16]), `≈ ${conta(L[15] + 0.3, tDuz + 0.2, 200)} m`);
  };
  // Cartão preso ao objeto, mas sempre dentro da tela (9:16 é estreito)
  const ndc = new THREE.Vector3();
  const prender = (cam: THREE.PerspectiveCamera) => {
    Object.values(cart).forEach((c) => {
      if (!c.s.visible) return;
      ndc.copy(c.ancora).project(cam);
      if (ndc.z > 1) return;
      ndc.x = Math.max(-0.12, Math.min(0.12, ndc.x));
      ndc.y = Math.max(-0.1, Math.min(0.42, ndc.y));
      c.s.position.copy(ndc.unproject(cam));
    });
  };
  return { raiz, atualizar, ceu, prender };
};

// ---------- Câmera: plano novo a cada 2 a 3 s, deslizando de A para B ----------
type V = [number, number, number];
type Plano = [number, V, V, V, V, number];
const PLANOS: Plano[] = [
  [0, [-70, 125, 175], [-55, 112, 150], [0, 4, -25], [0, 4, -35], 40],
  [L[0] + 2.4, [0, 42, 100], [0, 34, 76], [0, 4, 0], [0, 4, -12], 40],
  [L[1], [48, 82, 72], [38, 72, 50], [24, 8, -10], [26, 8, -16], 40],
  [L[1] + 2.4, [27, 52, 30], [27, 46, 16], [27, 6, -20], [27, 6, -30], 42],
  [L[2], [27, 100, 95], [27, 92, 74], [27, 10, -40], [27, 10, -50], 40],
  [P("cinquenta") - 0.6, [52, 72, 52], [44, 66, 42], [27, 26, 18], [27, 26, 18], 40],
  [P("noventa") - 0.4, [27, 42, 78], [27, 37, 66], [29, 14, 28], [29, 14, 28], 42],
  [L[3], [27, 52, -18], [27, 46, -30], [27, 8, -70], [27, 8, -72], 42],
  [T.explode + 0.6, [27, 62, -6], [27, 72, 10], [27, 4, -75], [27, 4, -75], 44],
  [L[4], [-32, 78, 88], [-22, 70, 72], [0, 4, 0], [0, 4, 0], 40],
  [P("ensecadeiras") + 0.6, [0, 66, -78], [0, 60, -62], [0, 2, 10], [0, 2, 10], 40],
  [L[5], [0, 26, 54], [0, 21, 45], [0, 8, 22], [0, 4, 4], 44],
  [L[5] + 2, [0, 78, 48], [0, 70, 32], [0, 0, -5], [0, 0, -5], 40],
  [L[6], [-12, 15, 22], [-6, 12, 13], [0, 1, -10], [0, 1, -12], 46],
  [L[6] + 2.2, [14, 13, -20], [8, 10, -13], [0, 1, 0], [0, 1, 0], 46],
  [L[7], [-38, 72, 62], [-26, 66, 50], [0, 0, 0], [0, 0, 0], 40],
  [L[8], [0, 52, 74], [0, 46, 62], [0, 6, 4], [0, 8, 4], 40],
  [L[9], [-38, 62, 58], [-26, 56, 48], [0, 10, 4], [0, 12, 4], 40],
  [L[9] + 1.6, [32, 56, 58], [22, 52, 48], [0, 14, 4], [0, 14, 4], 42],
  [L[10], [0, 70, 92], [0, 62, 78], [0, 26, 4], [0, 26, 4], 38],
  [L[11], [-42, 66, 48], [-30, 62, 42], [0, 22, 4], [0, 24, 4], 40],
  [L[12], [7, 23, 44], [7, 18, 35], [7, 13, 6], [7, 13, 6], 42],
  [L[13], [-9, 20, 35], [-4, 18, 30], [7, 13, 6], [7, 13, 6], 42],
  [L[14], [12, 36, 52], [12, 31, 45], [12, 20, 10], [12, 20, 10], 42],
  [L[14] + 2, [-6, 23, 40], [-2, 20, 33], [7, 14, 6], [7, 14, 6], 44],
  [L[15], [0, 12, 84], [0, 18, 72], [0, 18, 4], [0, 20, 4], 40],
  [L[15] + 1.8, [-32, 52, 64], [-24, 47, 54], [0, 16, 6], [0, 16, 6], 38],
  [L[16], [0, 42, 84], [0, 35, 70], [0, 12, 18], [0, 12, 18], 40],
  [L[16] + 2.8, [32, 50, 66], [24, 45, 56], [0, 12, 20], [0, 12, 20], 40],
  [L[17], [0, 54, 82], [0, 49, 72], [0, 24, 20], [0, 22, 20], 40],
  [L[17] + 2, [-26, 43, 58], [-20, 39, 51], [0, 16, 22], [0, 16, 22], 42],
  [L[18], [27, 62, -12], [27, 56, -24], [27, 10, -60], [27, 10, -60], 40],
  [P("fecham", 1) - 0.5, [27, 39, -28], [27, 35, -35], [27, 14, -60], [27, 14, -60], 42],
  [L[19] + 1.2, [-42, 84, 4], [-36, 78, -8], [0, 10, -70], [0, 10, -72], 40],
  [L[19] + 3.4, [0, 58, -120], [0, 54, -108], [0, 15, 0], [0, 15, 0], 40],
  [L[20], [0, 46, 58], [0, 41, 50], [0, 16, 10], [0, 16, 10], 40],
  [L[20] + 2, [32, 52, 74], [25, 46, 64], [0, 12, 22], [0, 12, 22], 40],
  [L[21], [0, 33, 64], [0, 29, 55], [0, 13, 22], [0, 13, 22], 42],
  [P("cidade") - 0.4, [22, 72, 42], [28, 66, 60], [72, 32, 125], [76, 32, 128], 40],
  [L[22], [26, 84, 52], [34, 76, 66], [78, 30, 128], [80, 30, 130], 40],
];
const ease = (u: number) => u * u * (3 - 2 * u);
const camera = (t: number) => {
  let i = 0;
  while (i + 1 < PLANOS.length && PLANOS[i + 1][0] <= t) i++;
  const [t0, a, b, aa, ab, fov] = PLANOS[i];
  const t1 = i + 1 < PLANOS.length ? PLANOS[i + 1][0] : DURACAO;
  const u = 0.15 + 0.85 * ease(Math.min(1, (t - t0) / Math.max(0.5, t1 - t0)));
  return { pos: new THREE.Vector3(...a).lerp(new THREE.Vector3(...b), u), alvo: new THREE.Vector3(...aa).lerp(new THREE.Vector3(...ab), u), fov };
};

const Cena3D: React.FC<{ t: number }> = ({ t }) => {
  const { gl, scene, camera: cam, size } = useThree();
  const w = useMemo(() => construir(), []);
  const composer = useMemo(() => {
    const c = compositor3d(gl, scene, cam, size, 0.25);
    // Escala de obra: oclusão, desfoque e brilho do Lumi geram blocos pretos; ficam desligados (sombras reais continuam)
    c.passes.forEach((p) => { if (p instanceof GTAOPass || p instanceof BokehPass || p instanceof UnrealBloomPass) p.enabled = false; });
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = 0.5;
    // Reflexo do céu na água e no metal
    const pm = new THREE.PMREMGenerator(gl);
    const sc = new THREE.Scene();
    const s2 = new Sky();
    s2.scale.setScalar(1000);
    s2.material.uniforms.sunPosition.value.set(-0.45, 0.68, 0.5);
    s2.material.uniforms.turbidity.value = 5;
    s2.material.uniforms.rayleigh.value = 1.4;
    sc.add(s2);
    scene.environment = pm.fromScene(sc).texture;
    return c;
  }, [gl, scene, cam, size]);
  const n = anoitece(t);
  scene.environmentIntensity = 0.45 - 0.3 * n;
  scene.fog = new THREE.Fog(new THREE.Color().setRGB(0.68 - 0.6 * n, 0.76 - 0.66 * n, 0.86 - 0.7 * n), 260, 900);
  const c = camera(t);
  const pc = cam as THREE.PerspectiveCamera;
  pc.position.copy(c.pos);
  pc.lookAt(c.alvo);
  pc.fov = c.fov;
  pc.near = 1;
  pc.far = 2400;
  pc.updateProjectionMatrix();
  w.atualizar(t, pc);
  pc.updateMatrixWorld();
  w.prender(pc);
  useFrame(() => composer.render(), 1);
  return <primitive object={w.raiz} />;
};

const FRASES: Fr[] = [
  [L[1] + 0.2, L[2] - 0.2, "PRIMEIRO,", "UM CANAL NA ROCHA", AZUL, 84],
  [T.explode - 0.1, T.explode + 2.4, "O RIO", "MUDA DE CAMINHO", AMARELO, 92],
  [T.cofer - 0.2, L[5] - 0.2, "AS", "ENSECADEIRAS", AMARELO, 92],
  [P("rocha", 1) - 0.3, L[7] + 2.2, "ATÉ A", "ROCHA FIRME", AMARELO, 96],
  [L[12], L[13] + 3.2, "O CIMENTO", "ESQUENTA", VERMELHO, 104],
  [T.comporta - 0.2, L[19] + 2, "COMPORTAS", "FECHADAS", AZUL, 92],
  [L[22] - 0.2, DURACAO, "DA FORÇA DO RIO", "À LUZ DA CIDADE", AMARELO, 78],
];

const Video: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  return (
    <AbsoluteFill style={{ background: "#9cc6f5" }}>
      <ThreeCanvas width={width} height={height} style={{ position: "absolute" }} shadows gl={{ antialias: true }}>
        <Cena3D t={t} />
      </ThreeCanvas>
      <Gancho t={t} ate={L[1] - 0.2} a="COMO SE" b="CONSTRÓI" c="UMA HIDRELÉTRICA" tamB={150} tam={92} />
      <Frases t={t} lista={FRASES} />
      <Legenda t={t} blocos={blocos} />
      <Audios volume={0.14} />
    </AbsoluteFill>
  );
};
export const RemotionRoot: React.FC = () => <Composition id="Video" component={Video} durationInFrames={Math.round(DURACAO * 30)} fps={30} width={1080} height={1920} />;
