import * as THREE from "three";
import { LAGO, altura } from "../tempo";
import { liso } from "../mat";
import { bloco as kb } from "../kit/pecas";
void liso;

// Gerador simples e repetível
export const rnd = (s: number) => {
  const x = Math.sin(s * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
export const textura = (desenho: (put: (x: number, y: number, c: string) => void, r: () => number) => void, n = 16) => {
  const cv = document.createElement("canvas");
  cv.width = cv.height = n;
  const g = cv.getContext("2d")!;
  let s = 1;
  desenho((x, y, c) => { g.fillStyle = c; g.fillRect(x, y, 1, 1); }, () => rnd(s++));
  const t = new THREE.CanvasTexture(cv);
  t.magFilter = THREE.NearestFilter;
  t.minFilter = THREE.NearestMipmapLinearFilter;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};
const manchas = (cores: string[]) => textura((put, r) => {
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) put(x, y, cores[Math.floor(r() * cores.length)]);
});
export const gradienteRadial = (a: string, b: string) => {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!;
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, a);
  gr.addColorStop(0.28, b);
  gr.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = gr;
  g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
};

type Bl = { x: number; y: number; z: number; c?: number; s?: number; sy?: number };
const CHUNK = 40;

export const construirCenario = (opcoes: { livre?: [number, number, number, number][]; enfeites?: boolean } = {}) => {
  const tomQ = (c: number, k: number) => new THREE.Color(c).multiplyScalar(0.85 + rnd(k * 3.7) * 0.25).getHex();
  const livre = (x: number, z: number) => (opcoes.livre ?? []).some(([x0, x1, z0, z1]) => x >= x0 && x <= x1 && z >= z0 && z <= z1);
  const raiz = new THREE.Group();
  const cena = { hemi: new THREE.HemisphereLight(0xffffff, 0x9ab89a, 2.2), lua: new THREE.DirectionalLight(0xfff2d6, 2) };
  cena.lua.position.set(-40, 70, 50);
  raiz.add(cena.hemi, cena.lua);

  // ---------- Materiais ----------
  const topoGrama = manchas(["#3bcf95", "#35c28b", "#44d9a0", "#2fb681", "#3bcf95"]);
  const ladoGrama = textura((put, r) => {
    const cor = ["#6f4c82", "#634477", "#7a558e", "#5b3f6e"];
    const verde = ["#3bcf95", "#35c28b", "#2fb681"];
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      const limite = 3 + Math.floor(rnd(x * 3.3) * 2.5);
      put(x, y, y < limite ? verde[Math.floor(r() * 3)] : cor[Math.floor(r() * 4)]);
    }
  });
  const terra = manchas(["#6f4c82", "#634477", "#7a558e", "#5b3f6e"]);
  const pedra = manchas(["#5a6796", "#515d8a", "#6472a3", "#4a557f"]);
  const tronco = textura((put, r) => {
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) put(x, y, x % 4 === 0 ? "#573b2c" : ["#73503b", "#7e5a43", "#694733"][Math.floor(r() * 3)]);
  });
  const folha = textura((put, r) => {
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      const v = 170 + Math.floor(r() * 85);
      put(x, y, `rgb(${v},${v},${v})`);
    }
  });
  const tabua = textura((put, r) => {
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      const v = 200 + Math.floor(r() * 40) - (y % 4 === 3 ? 90 : 0);
      put(x, y, `rgb(${v},${Math.floor(v * 0.72)},${Math.floor(v * 0.5)})`);
    }
  });
  const lam = (map?: THREE.Texture, cor = 0xffffff) => new THREE.MeshLambertMaterial({ map, color: cor });
  const matCristal = new THREE.MeshBasicMaterial({ color: 0x7fe6ff });
  const tipos: Record<string, THREE.Material | THREE.Material[]> = {
    grama: [lam(ladoGrama), lam(ladoGrama), lam(topoGrama), lam(terra), lam(ladoGrama), lam(ladoGrama)],
    terra: lam(terra),
    pedra: lam(pedra),
    tronco: lam(tronco),
    folha: lam(folha),
    tabua: lam(tabua),
    telhado: lam(folha, 0xff7a9a),
    brilho: new THREE.MeshBasicMaterial({ color: 0xffffff }),
    cristal: matCristal,
    longe: new THREE.MeshBasicMaterial({ color: new THREE.Color(0.26, 0.42, 0.76) }),
  };
  const blocos: Record<string, Record<number, Bl[]>> = {};
  const por = (tipo: string, x: number, y: number, z: number, c?: number, s?: number, sy?: number) => {
    const k = Math.floor(x / CHUNK);
    ((blocos[tipo] ??= {})[k] ??= []).push({ x, y, z, c, s, sy });
  };

  // ---------- Terreno ----------
  for (let x = -40; x < 226; x++) for (let z = -38; z < 30; z++) {
    const h = altura(x, z);
    const viz = Math.min(altura(x + 1, z), altura(x - 1, z), altura(x, z + 1), altura(x, z - 1));
    const v = 0.88 + rnd(x * 12.9 + z * 78.2) * 0.2;
    const c = new THREE.Color(v, v, v).getHex();
    const lago = ((x - LAGO.x) / 11) ** 2 + (z / 34) ** 2 < 1;
    por(lago ? "pedra" : "grama", x, h - 0.5, z, c);
    for (let y = h - 2; y >= Math.max(viz - 1, h - 7); y--) por(y > h - 4 ? "terra" : "pedra", x, y + 0.5, z, c);
  }

  // ---------- Árvores ----------
  const coresFolha = [0x2fb9a5, 0x7d5cff, 0xff7fc0, 0x38c6e8, 0x9b7bff, 0x3fd18f];
  const arvore = (x0: number, z0: number, h: number, r: number, cor: number, semente: number) => {
    const y0 = altura(x0, z0);
    for (let y = 0; y < h; y++) por("tronco", x0, y0 + y + 0.5, z0);
    for (let dx = -r; dx <= r; dx++) for (let dz = -r; dz <= r; dz++) for (let dy = -r; dy <= r; dy++) {
      const dd = (dx * dx + dz * dz) / (r * r) + (dy * dy) / ((r * 0.8) ** 2);
      if (dd > 1 + rnd(dx * 3.1 + dz * 7.7 + dy * 13 + semente) * 0.25 - 0.1) continue;
      if (dd < 0.45) continue; // só a casca
      const v = 0.82 + rnd(dx + dz * 9 + dy * 31 + semente) * 0.3;
      por("folha", x0 + dx, y0 + h + dy, z0 + dz, new THREE.Color(cor).multiplyScalar(v).getHex());
    }
  };
  for (let i = 0; i < 150; i++) {
    const x = -38 + rnd(i * 3.7) * 260;
    const z = -36 + rnd(i * 9.1) * 29;
    const gx = Math.round(x), gz = Math.round(z);
    if (((gx - LAGO.x) / 13) ** 2 + (gz / 36) ** 2 < 1) continue;
    if (gx > -16 && gx < 6 && gz > -18) continue; // lugar da casa
    if (gx > 120 && gx < 142 && gz > -20) continue; // árvore velha
    if (livre(gx, gz)) continue;
    if (gx > 26 && gx < 42 && gz > -10) continue; // clareira
    if (gx > 164 && gx < 194 && gz > -24) continue; // topo do morro livre, para ver o céu
    arvore(gx, gz, 5 + Math.floor(rnd(i * 2.2) * 5), 3 + Math.floor(rnd(i * 5.5) * 2), coresFolha[i % coresFolha.length], i);
  }
  // Árvore velha
  {
    const x0 = 131, z0 = -9, y0 = altura(x0, z0);
    for (let y = 0; y < 17; y++) for (let dx = -2; dx <= 2; dx++) for (let dz = -2; dz <= 2; dz++) if (Math.abs(dx) + Math.abs(dz) < 4 - (y > 3 ? 1 : 0)) por("tronco", x0 + dx, y0 + y + 0.5, z0 + dz);
    for (let dx = -11; dx <= 11; dx++) for (let dz = -9; dz <= 9; dz++) for (let dy = -6; dy <= 7; dy++) {
      const dd = (dx * dx) / 121 + (dz * dz) / 81 + (dy * dy) / 42;
      if (dd > 1 || dd < 0.55 || rnd(dx * 2 + dz * 5 + dy * 11) < 0.08) continue;
      por("folha", x0 + dx, y0 + 21 + dy, z0 + dz, new THREE.Color(0xc77dff).multiplyScalar(0.8 + rnd(dx + dz * 7 + dy * 3) * 0.35).getHex());
      if (rnd(dx * 7 + dz + dy * 3) < 0.02) por("brilho", x0 + dx, y0 + 21 + dy - 1, z0 + dz + 0.6, new THREE.Color(1.6, 1.3, 0.5).getHex(), 0.34);
    }
  }
  // Cogumelos e flores que brilham, longe da trilha
  const coresB = [0x46e6ff, 0xff74c6, 0xffe26a, 0x9d7bff];
  for (let i = 0; i < 240; i++) {
    const x = Math.round(-38 + rnd(i * 4.1 + 7) * 260);
    const z = Math.round(-30 + rnd(i * 6.3 + 2) * 50);
    if (Math.abs(z) < 3 || ((x - LAGO.x) / 12) ** 2 + (z / 35) ** 2 < 1 || livre(x, z)) continue;
    const y = altura(x, z);
    const cor = new THREE.Color(coresB[i % 4]).multiplyScalar(1.05);
    if (i % 3 === 0) {
      por("tronco", x, y + 0.3, z, 0xfff0d8, 0.3, 0.6);
      por("brilho", x, y + 0.75, z, cor.getHex(), 0.7, 0.28);
    } else {
      por("folha", x, y + 0.2, z, 0x36b37e, 0.12, 0.4);
      por("brilho", x, y + 0.5, z, cor.getHex(), 0.3);
    }
  }
  // Clareira cheia de flores
  for (let i = 0; i < 90; i++) {
    const a = rnd(i * 2.3) * Math.PI * 2, r = 2 + rnd(i * 8.8) * 9;
    const x = Math.round(34 + Math.cos(a) * r), z = Math.round(-2 + Math.sin(a) * r * 0.7);
    if ((Math.abs(x - 31) < 2 && Math.abs(z) < 2) || livre(x, z)) continue;
    const y = altura(x, z);
    por("folha", x, y + 0.2, z, 0x36b37e, 0.12, 0.4);
    por("brilho", x, y + 0.5, z, new THREE.Color(coresB[(i * 7) % 4]).multiplyScalar(0.8).getHex(), 0.32);
  }
  // Cristais do morro: apagados até os vagalumes chegarem
  for (let i = 0; i < 90; i++) {
    const x = Math.round(146 + rnd(i * 3.9) * 58), z = Math.round(-26 + rnd(i * 7.7) * 42);
    if (Math.abs(z) < 3) continue;
    const y = altura(x, z), n = 1 + Math.floor(rnd(i) * 3);
    for (let k = 0; k < n; k++) por("cristal", x, y + 0.5 + k, z, undefined, 0.8 - k * 0.2);
  }
  // Casinha da Lumi
  {
    const x0 = -9, z0 = -9, y0 = altura(-5, -5);
    for (let dx = -4; dx <= 4; dx++) for (let dz = -3; dz <= 3; dz++) {
      for (let y = 0; y < 5; y++) {
        const borda = Math.abs(dx) === 4 || Math.abs(dz) === 3;
        if (!borda) continue;
        const porta = dz === 3 && Math.abs(dx) < 1 && y < 2;
        const janelaF = dz === 3 && Math.abs(dx) === 2 && y >= 1 && y <= 2;
        if (porta) continue;
        if (janelaF) por("brilho", x0 + dx, y0 + y + 0.5, z0 + dz, new THREE.Color(2.2, 1.6, 0.6).getHex());
        else por(Math.abs(dx) === 4 && Math.abs(dz) === 3 ? "tronco" : "tabua", x0 + dx, y0 + y + 0.5, z0 + dz);
      }
      por("tabua", x0 + dx, y0 + 0.4, z0 + dz, 0x8888aa);
    }
    por("brilho", x0, y0 + 0.5, z0 + 2.95, new THREE.Color(1.6, 1.0, 0.4).getHex(), 0.9, 1);
    por("tabua", x0, y0 + 0.5, z0 + 3, 0xcc8855);
    por("tabua", x0, y0 + 1.5, z0 + 3, 0xcc8855);
    for (let n = 0; n < 5; n++) for (let dx = -5 - 0 + n; dx <= 5 - n; dx++) for (let dz = -4; dz <= 4; dz++) por("telhado", x0 + dx, y0 + 5.5 + n, z0 + dz, new THREE.Color(0xff7a9a).multiplyScalar(0.85 + rnd(dx + dz * 3 + n * 5) * 0.25).getHex());
    for (let y = 0; y < 3; y++) por("pedra", x0 + 3, y0 + 8.5 + y, z0 - 1);
  }
  // ---------- Quintal vivo (26/11/2026, opção enfeites: true; episódios antigos não mudam) ----------
  // Nada entra nas áreas livres do episódio (onde a turma atua): só nas bordas, atrás e do lado da casa.
  if (opcoes.enfeites) {
    const enf = new THREE.Group();
    raiz.add(enf);
    const y = (x: number, z: number) => altura(Math.round(x), Math.round(z));
    // caminho de pedras da porta da casa até a frente
    for (let k = 0; k < 15; k++) { const z = -5 + k, x = -9 + Math.sin(k * 0.6) * 0.6; if (!livre(x, z)) kb(enf, tomQ(0xb8b0c8, k), 1.1, 0.16, 0.9, x, y(x, z) + 0.08, z); }
    // cerca baixa branca no fundo e do lado esquerdo
    const cerca = (x0: number, z0: number, x1: number, z1: number) => {
      const n = Math.round(Math.hypot(x1 - x0, z1 - z0));
      for (let k = 0; k <= n; k++) {
        const x = x0 + ((x1 - x0) * k) / n, z = z0 + ((z1 - z0) * k) / n;
        if (livre(x, z)) continue;
        const h = y(x, z);
        kb(enf, 0xf8f2e6, 0.25, 1.5, 0.25, x, h + 0.75, z);
        if (k < n) for (const yy of [0.5, 1.1]) { const r = kb(enf, 0xefe6d6, 1, 0.15, 0.12, x + (x1 - x0) / n / 2, h + yy, z + (z1 - z0) / n / 2); r.rotation.y = -Math.atan2(z1 - z0, x1 - x0); }
      }
    };
    cerca(-36, -21, 14, -21);
    cerca(-36, -21, -36, 12);
    // balanço de madeira
    { const x0 = -25, z0 = -6, h = y(x0, z0);
      for (const s of [-1, 1]) { const p = kb(enf, 0x8a5a2a, 0.35, 4.6, 0.35, x0 + s * 2.2, h + 2.2, z0 - 0.6); p.rotation.x = 0.15; const q = kb(enf, 0x8a5a2a, 0.35, 4.6, 0.35, x0 + s * 2.2, h + 2.2, z0 + 0.6); q.rotation.x = -0.15; }
      kb(enf, 0x7a4a22, 4.9, 0.35, 0.35, x0, h + 4.4, z0);
      for (const s of [-1, 1]) kb(enf, 0xd8c8a8, 0.08, 2.9, 0.08, x0 + s * 0.6, h + 2.9, z0);
      kb(enf, 0xff6b4a, 1.6, 0.18, 0.6, x0, h + 1.4, z0); }
    // caixa de correio
    { const x0 = -13, z0 = 8, h = y(x0, z0); kb(enf, 0x8a5a2a, 0.25, 1.4, 0.25, x0, h + 0.7, z0); kb(enf, 0x3f7fd9, 0.9, 0.6, 0.6, x0, h + 1.6, z0); kb(enf, 0xd93a3a, 0.08, 0.5, 0.15, x0 + 0.5, h + 1.9, z0 + 0.1); }
    // varal com roupinhas coloridas
    { const z0 = -15, xa = -33, xb = -21, h = y(-27, z0);
      for (const x of [xa, xb]) kb(enf, 0x8a5a2a, 0.3, 3.4, 0.3, x, h + 1.7, z0);
      kb(enf, 0xd8d8e0, xb - xa, 0.06, 0.06, (xa + xb) / 2, h + 3.2, z0);
      [0xff74c6, 0xffd23f, 0x46c6e6, 0x7ad96a, 0xff6b4a].forEach((c, k) => { kb(enf, c, 1.3, 1.5, 0.08, xa + 1.6 + k * 2.2, h + 2.4, z0); kb(enf, 0xffffff, 0.12, 0.2, 0.1, xa + 1.2 + k * 2.2, h + 3.15, z0); });
    }
    // banquinho e canteiros de flores atrás da área da turma
    { const x0 = -19, z0 = 4, h = y(x0, z0); kb(enf, 0xa8784a, 3, 0.25, 1, x0, h + 0.9, z0); for (const s of [-1, 1]) kb(enf, 0x7a5030, 0.3, 0.8, 0.9, x0 + s * 1.2, h + 0.4, z0); }
    const coresFlor = [0xff74c6, 0xffd23f, 0xff6b4a, 0xb27bff, 0xffffff, 0x46c6e6];
    for (let i = 0; i < 160; i++) {
      const x = Math.round(-6 + rnd(i * 2.7 + 5) * 46), z = Math.round(-20 + rnd(i * 4.3 + 1) * 3);
      if (livre(x, z)) continue;
      const h = y(x, z);
      kb(enf, 0x2fa86a, 0.15, 0.6, 0.15, x, h + 0.3, z);
      kb(enf, coresFlor[i % coresFlor.length], 0.4, 0.3, 0.4, x, h + 0.7, z);
    }
    // tufos de grama pelo quintal (baixinhos: podem ficar na área livre sem atrapalhar)
    for (let i = 0; i < 260; i++) {
      const x = Math.round(-34 + rnd(i * 6.1 + 3) * 80), z = Math.round(-19 + rnd(i * 2.9 + 8) * 30);
      if ((x > -16 && x < 6 && z > -15 && z < -3) || Math.abs(x + 9) < 1.2) continue; // casa e caminho
      const h = y(x, z), cor2 = tomQ(0x46c98a, i);
      for (let k = 0; k < 3; k++) kb(enf, cor2, 0.12, 0.35 + rnd(i + k) * 0.3, 0.12, x + (k - 1) * 0.18, h + 0.2, z + rnd(i * 3 + k) * 0.3);
    }
    // mais duas camadas de montanhas (perto e verde-azulada; longe e clara): dá profundidade ao fundo
    for (let i = 0; i < 30; i++) {
      const x = -120 + i * 14 + rnd(i * 2) * 8, h = 10 + rnd(i * 4) * 16;
      por("longe", x, h / 2, -95 - rnd(i * 6) * 20, new THREE.Color(0.45, 0.85, 0.75).multiplyScalar(0.9 + rnd(i * 8) * 0.2).getHex(), 18 + rnd(i * 3) * 16, h);
      por("longe", x + 7, (h * 1.6) / 2, -260 - rnd(i * 5) * 40, new THREE.Color(1.6, 1.7, 1.9).multiplyScalar(0.9 + rnd(i * 9) * 0.15).getHex(), 30 + rnd(i * 7) * 20, h * 1.6);
    }
  }
  // Chão que continua até o horizonte, para o mundo não acabar no vazio
  const chaoLonge = new THREE.Mesh(new THREE.PlaneGeometry(1600, 1600), new THREE.MeshLambertMaterial({ color: 0x4fbf9a }));
  chaoLonge.rotation.x = -Math.PI / 2;
  chaoLonge.position.set(90, 1.5, 0);
  raiz.add(chaoLonge);
  // Montanhas ao longe
  for (let i = 0; i < 44; i++) {
    const x = -130 + i * 10 + rnd(i) * 8, h = 6 + rnd(i * 3) * 14, l = 16 + rnd(i * 5) * 22;
    por("longe", x, h / 2, -125 - rnd(i * 7) * 50, new THREE.Color(0.7 + rnd(i * 9) * 0.5, 0.7 + rnd(i * 9) * 0.5, 0.75 + rnd(i * 9) * 0.5).getHex(), l, h);
  }

  const m4 = new THREE.Matrix4();
  const cx = new THREE.Color();
  const geo = new THREE.BoxGeometry(1, 1, 1);
  for (const tipo of Object.keys(blocos)) for (const k of Object.keys(blocos[tipo])) {
    const lista = blocos[tipo][Number(k)];
    const im = new THREE.InstancedMesh(geo, tipos[tipo], lista.length);
    lista.forEach((b, i) => {
      const s = b.s ?? 1;
      const sy = b.sy ?? s;
      m4.makeScale(s, sy, s).setPosition(b.x, b.y, b.z);
      im.setMatrixAt(i, m4);
      im.setColorAt(i, cx.set(b.c ?? 0xffffff));
    });
    raiz.add(im);
  }
  return { raiz, cena, geo, tipos };
};
