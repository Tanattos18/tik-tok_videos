import * as THREE from "three";
import { criarBoneco, criarQuadro } from "../../../../akylla/base/kit/boneco3d";
import { liso } from "../../../../akylla/base/mat";
import { aplicarVisual3d } from "../../../../akylla/base/visual3d";
import { CENAS, cenaEm, fala } from "./tempo";

// Suporte de TI, "wifi-lento-escritorio". Cada cena é um grupo longe dos outros (x = 400·k); só a da vez fica visível.
// Telas desenhadas em canvas (genéricas, sem logo de marca). Tudo deriva de t.
export const X = (k: number) => k * 400;
const C = CENAS;
const mat = (cor: string, o: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color: cor, roughness: 0.6, ...o });
const caixa = (pai: THREE.Object3D, m: THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number) => {
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); pai.add(b); return b;
};
const mix = (a: number, b: number, f: number) => a + (b - a) * f;

// ---------- desenho das telas ----------
type G = CanvasRenderingContext2D;
const FONTE = "Inter, Arial, sans-serif";
const fundoJanela = (g: G, W: number, H: number, titulo: string) => {
  g.fillStyle = "#1c2a44"; g.fillRect(0, 0, W, H);
  g.fillStyle = "#eef1f6"; g.fillRect(40, 40, W - 80, H - 80);
  g.fillStyle = "#3b6bff"; g.fillRect(40, 40, W - 80, 62);
  g.fillStyle = "#fff"; g.font = `bold 34px ${FONTE}`; g.textBaseline = "middle"; g.fillText(titulo, 64, 72);
  g.fillStyle = "#ff5a5a"; g.beginPath(); g.arc(W - 80, 72, 14, 0, 7); g.fill();
};
const cartao = (g: G, x: number, y: number, w: number, h: number, cor: string) => { g.fillStyle = cor; g.beginPath(); g.roundRect(x, y, w, h, 18); g.fill(); };
const texto = (g: G, t: string, x: number, y: number, tam: number, cor: string, al: CanvasTextAlign = "left") => { g.fillStyle = cor; g.font = `bold ${tam}px ${FONTE}`; g.textAlign = al; g.textBaseline = "middle"; g.fillText(t, x, y); g.textAlign = "left"; };
const sinal = (g: G, x: number, y: number, n: number, cor: string, esc = 1) => {
  for (let i = 0; i < 4; i++) { g.fillStyle = i < n ? cor : "#c5ccd8"; const h = (20 + i * 22) * esc; g.fillRect(x + i * 30 * esc, y - h, 22 * esc, h); }
};
const ponto = (g: G, x: number, y: number, r: number, cor: string) => { g.fillStyle = cor; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
const mapa = (g: G, W: number, H: number, rx: number, ry: number, ok: boolean) => {
  g.fillStyle = "#ffffff"; g.fillRect(70, 140, W - 140, H - 280); g.strokeStyle = "#8a93a6"; g.lineWidth = 6; g.strokeRect(70, 140, W - 140, H - 280);
  g.strokeStyle = "#8a93a6"; g.lineWidth = 10; g.beginPath(); g.moveTo(W / 2 + 150, 140); g.lineTo(W / 2 + 150, 330); g.stroke(); // parede
  [["mesa", 190, 420], ["mesa", 420, 520], ["mesa", 730, 400]].forEach(([, x, y]) => { g.fillStyle = "#c9b79c"; g.fillRect(Number(x), Number(y), 130, 70); });
  const cor = ok ? "#2a9a4a" : "#e0443a";
  [60, 120, 180].forEach((r) => { g.strokeStyle = cor; g.globalAlpha = ok ? 0.5 - r / 500 : 0.25; g.lineWidth = 8; g.beginPath(); g.arc(rx, ry, r, 0, 7); g.stroke(); });
  g.globalAlpha = 1; ponto(g, rx, ry, 26, cor); texto(g, "Wi-Fi", rx, ry + 52, 28, "#1b2433", "center");
};
const DESENHOS: Record<number, (g: G, W: number, H: number, u: number) => void> = {
  0: (g, W, H, u) => {
    fundoJanela(g, W, H, "Reunião online");
    g.strokeStyle = "#3b6bff"; g.lineWidth = 14; g.beginPath(); g.arc(W / 2, 340, 90, u * 6, u * 6 + 4.2); g.stroke();
    texto(g, "Reconectando…", W / 2, 520, 56, "#1b2433", "center");
    sinal(g, W / 2 - 60, 700, 1, "#e0443a", 1.4); texto(g, "Sinal fraco", W / 2, 740, 38, "#c0392b", "center");
  },
  3: (g, W, H, u) => {
    fundoJanela(g, W, H, "Mapa do escritório");
    const f = liso(u, 1.2, 2.2);
    mapa(g, W, H + 0, mix(190, W / 2, f), mix(560, 400, f), f > 0.9);
    if (f > 0.9) texto(g, "CENTRO E ALTO ✔", W / 2, H - 150, 52, "#2a8a3a", "center");
  },
  4: (g, W, H, u) => {
    fundoJanela(g, W, H, "Onde NÃO colocar");
    ["No chão", "Atrás do armário", "No canto da sala"].forEach((t, i) => {
      const a = liso(u, 0.1 + i * 0.5, 0.4 + i * 0.5);
      cartao(g, 70, 150 + i * 190, W - 140, 150, "#ffffff"); texto(g, t, 110, 225 + i * 190, 54, "#1b2433");
      if (a > 0) texto(g, "✖", W - 150, 225 + i * 190, 100 * a, "#e0443a", "center");
    });
  },
  5: (g, W, H, u) => {
    fundoJanela(g, W, H, "Interferência");
    const f = liso(u, 1.2, 2.4);
    texto(g, "Micro-ondas", 80, 190, 52, "#1b2433"); texto(g, "Aquário", 80, 290, 52, "#1b2433"); texto(g, "Espelho grande", 80, 390, 52, "#1b2433");
    [190, 290, 390].forEach((y) => texto(g, f < 0.9 ? "perto ✖" : "longe ✔", W - 80, y, 50, f < 0.9 ? "#e0443a" : "#2a8a3a", "right"));
    sinal(g, W / 2 - 60, 700, f < 0.9 ? 2 : 4, f < 0.9 ? "#e0a030" : "#2a9a4a", 1.4);
  },
  6: (g, W, H, u) => {
    fundoJanela(g, W, H, "Distância");
    ponto(g, 170, 340, 34, "#2a9a4a"); texto(g, "Roteador", 170, 410, 36, "#1b2433", "center");
    ponto(g, W - 170, 340, 34, "#8a93a6"); texto(g, "Micro-ondas", W - 170, 410, 36, "#1b2433", "center");
    const a = liso(u, 0.2, 1.0);
    g.strokeStyle = "#3b6bff"; g.lineWidth = 12; g.beginPath(); g.moveTo(215, 340); g.lineTo(215 + (W - 430) * a, 340); g.stroke();
    texto(g, "3 METROS OU MAIS", W / 2, 540, 62, "#2a8a3a", "center");
  },
  7: (g, W, H, u) => {
    fundoJanela(g, W, H, "Sala dos fundos");
    const f = liso(u, 1.2, 2.2);
    texto(g, f < 0.8 ? "Sem 2º ponto" : "Com 2º ponto", 80, 190, 56, "#1b2433");
    sinal(g, 120, 520, f < 0.8 ? 1 : 4, f < 0.8 ? "#e0443a" : "#2a9a4a", 2.2);
    g.strokeStyle = "#3b6bff"; g.lineWidth = 14; g.beginPath(); g.moveTo(520, 420); g.lineTo(520 + 340 * liso(u, 0.3, 1.2), 420); g.stroke();
    texto(g, "cabo de rede", 690, 480, 38, "#3b6bff", "center");
  },
  8: (g, W, H) => {
    fundoJanela(g, W, H, "Cabo ou repetidor");
    cartao(g, 70, 150, W - 140, 200, "#dff3e4"); texto(g, "Com cabo ✔", 110, 215, 56, "#2a8a3a"); texto(g, "velocidade cheia", 110, 295, 38, "#1b2433");
    cartao(g, 70, 400, W - 140, 200, "#fff1d6"); texto(g, "Repetidor sem cabo", 110, 465, 52, "#b07010"); texto(g, "rende menos", 110, 545, 38, "#1b2433");
  },
  9: (g, W, H) => {
    fundoJanela(g, W, H, "Reunião online");
    ponto(g, W / 2, 330, 90, "#3b6bff"); texto(g, "Conectado ✔", W / 2, 520, 62, "#2a8a3a", "center");
    sinal(g, W / 2 - 100, 760, 4, "#2a9a4a", 2.2);
  },
};
const desktop = (g: G, W: number, H: number) => { const gr = g.createLinearGradient(0, 0, W, H); gr.addColorStop(0, "#8b3dff"); gr.addColorStop(0.5, "#3b6bff"); gr.addColorStop(1, "#12d6ff"); g.fillStyle = gr; g.fillRect(0, 0, W, H); };

// posições do escritório
const ALTO = new THREE.Vector3(0, 3.95, -3.0), PISO = new THREE.Vector3(-3.0, 0.15, -2.6);
export const AP2 = new THREE.Vector3(-6.6, 3.95, -3.0);

const criarRoteador = (pai: THREE.Object3D, cor = "#20242c") => {
  const g = new THREE.Group(); pai.add(g);
  caixa(g, mat(cor, { roughness: 0.4 }), 1.3, 0.22, 0.7, 0, 0.11, 0);
  [-0.5, 0.5].forEach((x) => { const a = caixa(g, mat(cor), 0.07, 0.8, 0.07, x, 0.6, -0.15); a.rotation.z = x * 0.3; });
  const led = new THREE.MeshBasicMaterial({ color: "#2a9a4a" });
  const l = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 8), led); l.position.set(0.45, 0.24, 0.3); g.add(l);
  return { g, led };
};
const criarAneis = (pai: THREE.Object3D) => {
  const mats = [0, 1, 2].map(() => new THREE.MeshBasicMaterial({ color: "#12d6ff", transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false }));
  const ms = mats.map((m) => { const r = new THREE.Mesh(new THREE.RingGeometry(0.92, 1, 48), m); pai.add(r); return r; });
  return (pos: THREE.Vector3, u: number, cor: string, alc: number) => ms.forEach((r, i) => {
    const f = ((u * 0.5 + i / 3) % 1);
    r.position.set(pos.x, pos.y + 0.5, pos.z + 0.2); r.scale.setScalar(0.3 + f * alc); mats[i].opacity = (1 - f) * 0.85; mats[i].color.set(cor);
  });
};

export const construirMundo = () => {
  const raiz = new THREE.Group();
  const cenas: THREE.Group[] = C.map((_, k) => { const g = new THREE.Group(); g.position.x = X(k); raiz.add(g); return g; });
  const hemi = new THREE.HemisphereLight("#eaf2ff", "#6a5a48", 1.1);
  const sol = new THREE.DirectionalLight("#fff4e0", 2.2); sol.castShadow = true;
  raiz.add(hemi, sol, sol.target);

  const donoLook = { pele: "#d9a47a", roupa: "#2f6fdb", roupa2: "#1d3f80", calca: "#2a2f3d", cabelo: "#2a1a12", oculos: true, escala: 1 };
  // ---------- escritório ----------
  const ESCRITORIO = [0, 2, 3, 4, 5, 6, 7, 8, 9, 11];
  type Esc = { k: number; dono: ReturnType<typeof criarBoneco>; tela?: ReturnType<typeof criarQuadro>; cartas: THREE.Object3D[]; rot: ReturnType<typeof criarRoteador>; ap: ReturnType<typeof criarRoteador>; micro: THREE.Group; aq: THREE.Group; cabo: THREE.Mesh; aneis: ReturnType<typeof criarAneis>; aneis2: ReturnType<typeof criarAneis> };
  const escs: Esc[] = ESCRITORIO.map((k) => {
    const g = cenas[k];
    caixa(g, mat("#c9b79c", { roughness: 0.8 }), 40, 0.2, 24, 0, -0.1, 0);
    caixa(g, mat(k % 2 ? "#d7e8f2" : "#e6edf7"), 40, 12, 0.3, 0, 6, -3.4);
    caixa(g, mat("#8b3dff"), 7, 0.25, 0.1, -3.8, 5.2, -3.2);
    caixa(g, mat("#12d6ff"), 3, 0.25, 0.1, -1.0, 5.2, -3.2);
    const mesa = mat("#8a5a3a", { roughness: 0.7 });
    caixa(g, mesa, 7, 0.2, 2.4, 0, 1.3, -1.1);
    [-3.2, 3.2].forEach((x) => caixa(g, mesa, 0.2, 1.3, 2.2, x, 0.65, -1.1));
    // armário baixo na parede (micro-ondas e aquário em cima) e prateleira do roteador
    caixa(g, mat("#e8e2d6"), 10, 2.2, 0.8, 0, 1.1, -3.0);
    caixa(g, mat("#8a5a3a"), 2.2, 0.15, 0.7, 0, 3.8, -3.0);
    caixa(g, mat("#8a5a3a"), 2.2, 0.15, 0.7, AP2.x, 3.8, -3.0);
    // monitor
    caixa(g, mat("#20242c"), 0.4, 0.9, 0.3, -1.3, 1.85, -1.5);
    caixa(g, mat("#20242c"), 1.4, 0.1, 0.8, -1.3, 1.45, -1.3);
    const desenho = DESENHOS[k];
    const tela = criarQuadro(2.4, 1.7, (c, W, H) => { if (desenho) desenho(c, W, H, 0); else desktop(c, W, H); }, "#15171c", 1024);
    tela.raiz.position.set(-1.3, 2.9, -1.15); g.add(tela.raiz);
    // roteador, segundo ponto, cabo
    const rot = criarRoteador(g); const ap = criarRoteador(g, "#8b3dff");
    const cabo = caixa(g, mat("#3b6bff"), 6.6, 0.07, 0.07, AP2.x / 2, 3.55, -3.05);
    // micro-ondas
    const micro = new THREE.Group(); g.add(micro);
    caixa(micro, mat("#9aa3b2", { metalness: 0.3 }), 1.1, 0.7, 0.7, 0, 0.35, 0);
    caixa(micro, mat("#111418"), 0.65, 0.45, 0.05, -0.1, 0.38, 0.36);
    caixa(micro, mat("#3fdc66"), 0.1, 0.3, 0.05, 0.4, 0.38, 0.36);
    // aquário
    const aq = new THREE.Group(); g.add(aq);
    caixa(aq, mat("#3a3f4a"), 1.3, 0.12, 0.7, 0, 0.06, 0);
    caixa(aq, mat("#4aa8e0", { transparent: true, opacity: 0.55, roughness: 0.1 }), 1.2, 0.8, 0.6, 0, 0.55, 0);
    const peixe = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 8), mat("#ff8a3d")); peixe.position.set(0.1, 0.6, 0); aq.add(peixe);
    // planta
    caixa(g, mat("#b5533c"), 0.6, 0.6, 0.6, -4.3, 0.3, -1.4); const folha = new THREE.Mesh(new THREE.SphereGeometry(0.7, 14, 10), mat("#3fae5a")); folha.position.set(-4.3, 1.2, -1.4); g.add(folha);
    const dono = criarBoneco(donoLook);
    dono.raiz.position.set(0.4, 0, 0.8); g.add(dono.raiz);
    // cartões 1·2·3 (cena 2)
    const cartas: THREE.Object3D[] = [];
    if (k === 2) {
      ["ALTO", "LONGE", "CABO"].forEach((nome, i) => {
        const q = criarQuadro(1.5, 1.5, (c, W, H) => {
          c.fillStyle = "#0b0d12"; c.fillRect(0, 0, W, H);
          const gr = c.createLinearGradient(0, 0, W, H); gr.addColorStop(0, "#8b3dff"); gr.addColorStop(1, "#12d6ff"); c.fillStyle = gr; c.fillRect(0, 0, W, H * 0.62);
          c.fillStyle = "#fff"; c.font = "bold 420px Arial"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(String(i + 1), W / 2, H * 0.33);
          c.fillStyle = "#ffd23f"; c.font = "bold 170px Arial"; c.fillText(nome, W / 2, H * 0.8);
        }, "#ffffff", 512);
        q.raiz.position.set(-1.7 + i * 1.7, 4.3, -2.6); g.add(q.raiz); cartas.push(q.raiz);
      });
    }
    return { k, dono, tela, cartas, rot, ap, micro, aq, cabo, aneis: criarAneis(g), aneis2: criarAneis(g) };
  });

  // ---------- 1: por dentro (o sinal bate nos obstáculos) ----------
  const g1 = cenas[1];
  caixa(g1, mat("#243049", { roughness: 0.9 }), 40, 0.2, 24, 0, -0.1, 0);
  caixa(g1, mat("#1a2236"), 40, 12, 0.3, 0, 6, -4);
  const rot1 = criarRoteador(g1); rot1.g.position.set(-2.8, 1.3, 0.6); caixa(g1, mat("#8a5a3a"), 0.9, 1.3, 0.8, -2.8, 0.65, 0.6);
  caixa(g1, mat("#8d8f94", { roughness: 0.9 }), 0.45, 3.6, 3.0, -1.3, 1.8, 0.6); // parede de concreto
  caixa(g1, mat("#3a3f4a"), 0.7, 0.7, 0.7, 0.4, 0.35, 0.6);
  caixa(g1, mat("#4aa8e0", { transparent: true, opacity: 0.6, roughness: 0.1 }), 1.1, 0.8, 0.7, 0.4, 1.1, 0.6); // aquário
  caixa(g1, mat("#8a5a3a"), 1.3, 0.9, 0.9, 1.9, 0.45, 0.6);
  caixa(g1, mat("#9aa3b2", { metalness: 0.3 }), 1.0, 0.65, 0.7, 1.9, 1.22, 0.6); // micro-ondas
  caixa(g1, mat("#111418"), 0.6, 0.4, 0.05, 1.8, 1.25, 0.97);
  caixa(g1, mat("#8a5a3a"), 1.2, 0.9, 0.9, 3.3, 0.45, 0.6);
  caixa(g1, mat("#20242c"), 0.9, 0.06, 0.6, 3.3, 0.93, 0.6); const lap = caixa(g1, mat("#20242c"), 0.9, 0.6, 0.05, 3.3, 1.25, 0.4); lap.rotation.x = -0.2;
  const tl1 = criarQuadro(0.8, 0.5, (c, W, H) => { c.fillStyle = "#e0443a"; c.fillRect(0, 0, W, H); c.fillStyle = "#fff"; c.font = "bold 150px Arial"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("!", W / 2, H / 2); }, "#15171c", 256);
  tl1.raiz.position.set(3.3, 1.26, 0.44); tl1.raiz.rotation.x = -0.2; g1.add(tl1.raiz);
  const STOP = [-1.5, -1.5, -1.5, 0.0, 1.4, 3.1], YS = [0.8, 1.8, 2.9, 1.1, 1.4, 1.2];
  const raios: { m: THREE.Mesh; mt: THREE.MeshBasicMaterial }[] = STOP.map(() => { const mt = new THREE.MeshBasicMaterial({ color: "#12d6ff", transparent: true }); const m = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 8), mt); g1.add(m); return { m, mt }; });

  // ---------- 10: fecho Akylla ----------
  const g10 = cenas[10];
  caixa(g10, mat("#c9b79c"), 40, 0.2, 24, 0, -0.1, 0);
  const logo = criarQuadro(9, 9, (c, W, H) => {
    const gr = c.createLinearGradient(0, 0, W, H); gr.addColorStop(0, "#8b3dff"); gr.addColorStop(0.5, "#3b6bff"); gr.addColorStop(1, "#12d6ff"); c.fillStyle = gr; c.fillRect(0, 0, W, H);
    c.fillStyle = "rgba(255,255,255,.18)"; c.font = "bold 900px Arial"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("A", W / 2, H * 0.55);
  }, "#0b0d12", 1024);
  logo.raiz.position.set(0, 4.2, -3); g10.add(logo.raiz);
  const tecnico = criarBoneco({ pele: "#8a5a3b", roupa: "#8b3dff", roupa2: "#4b1fa8", calca: "#20242c", chapeu: "bone", corChapeu: "#12d6ff", escala: 1 });
  tecnico.raiz.position.set(0, 0, 1); g10.add(tecnico.raiz);

  aplicarVisual3d(raiz, { alvo: [0, 1.5, 0], sol: [-12, 20, 14], area: 22 });

  // ================= animação =================
  const atualizar = (t: number, cam: THREE.Camera) => {
    const k = cenaEm(t);
    cenas.forEach((g, i) => { g.visible = i === k; });
    const ox = X(k);
    sol.target.position.set(ox, 1, 0); sol.position.set(ox - 10, 18, 14);
    hemi.intensity = k === 1 ? 0.7 : 1.1; sol.intensity = k === 1 ? 1.0 : 2.2;
    void cam;
    const u = t - C[k];
    const e = escs.find((x) => x.k === k);
    if (e) {
      const falando = fala(t);
      let emocao: "neutro" | "feliz" | "triste" | "bravo" | "surpreso" | "tosse" | "pensando" = "neutro";
      let olharX = -0.8, braD: number | undefined, pulo = 0;
      if (k === 0) { emocao = u < 2.4 ? "bravo" : "surpreso"; olharX = -0.6; braD = -0.4; }
      if (k === 2) { emocao = "feliz"; olharX = 0; braD = -2.2 + Math.sin(t * 6) * 0.2; }
      if (k === 3) { emocao = "pensando"; olharX = 0; braD = -2.4 + Math.sin(t * 5) * 0.15; }
      if (k === 4) { emocao = "bravo"; olharX = -0.3; }
      if (k === 5) { emocao = "pensando"; olharX = 0.3; braD = -1.5 + Math.sin(t * 8) * 0.12; }
      if (k === 6) { emocao = "feliz"; olharX = 0.5; }
      if (k === 7) { emocao = "feliz"; olharX = -0.6; braD = -2.3 + Math.sin(t * 5) * 0.15; }
      if (k === 8) { emocao = "pensando"; olharX = -0.3; }
      if (k === 9) { emocao = "feliz"; olharX = -0.5; pulo = Math.max(0, Math.sin((t - C[9]) * 9)) * 0.1; }
      if (k === 11) { emocao = "feliz"; olharX = 0; }
      e.dono.aplicar({ t, emocao, olharX, bracoD: braD, boca: falando, pulo });

      // roteador: no piso (problema) ou alto e no centro (solução)
      const sobe = k === 3 ? liso(u, 1.2, 2.2) : k >= 5 && k !== 11 ? 1 : k === 11 ? 1 : 0;
      const rp = new THREE.Vector3().lerpVectors(PISO, ALTO, sobe);
      e.rot.g.position.copy(rp);
      const bom = sobe > 0.95;
      e.rot.led.color.set(bom ? "#2a9a4a" : (Math.floor(t * 4) % 2 ? "#ff3b30" : "#5a1410"));
      e.aneis(rp, t, bom ? "#12d6ff" : "#ff6a5a", bom ? 4 : 1.2);
      // micro-ondas e aquário: perto do roteador (k < 5), afastam na cena 5, longe depois
      const af = k < 5 ? 0 : k === 5 ? liso(u, 1.2, 2.4) : 1;
      e.micro.position.set(mix(1.0, 4.2, af), 2.2, -3.0);
      e.aq.position.set(mix(-1.0, -3.6, af), 2.2, -3.0);
      // segundo ponto de acesso (passo 3) e repetidor (cena 8)
      const temAp = k === 7 || k === 8 || k === 9 || k === 11;
      e.ap.g.visible = temAp;
      const apP = k === 8 ? new THREE.Vector3(-5.2, 1.5, -2.9) : AP2;
      e.ap.g.position.copy(apP);
      e.ap.g.scale.setScalar(k === 8 ? 0.6 : 1);
      e.cabo.visible = k === 7 || k === 9 || k === 11;
      e.cabo.scale.x = k === 7 ? Math.max(0.01, liso(u, 0.6, 1.8)) : 1;
      e.cabo.position.x = k === 7 ? AP2.x / 2 + 3.3 * (1 - Math.max(0.01, liso(u, 0.6, 1.8))) : AP2.x / 2;
      if (temAp) { e.ap.led.color.set(k === 8 ? "#e0a030" : "#2a9a4a"); e.aneis2(apP, t + 0.5, k === 8 ? "#e0a030" : "#12d6ff", k === 8 ? 1.6 : 3.2); }
      else e.aneis2(new THREE.Vector3(0, -50, 0), t, "#12d6ff", 1);
      // tela redesenhada a cada quadro (só a cena visível)
      if (e.tela) {
        const c = e.tela.canvas, gx = c.getContext("2d")!;
        const d = DESENHOS[k];
        if (d) d(gx, c.width, c.height, u); else desktop(gx, c.width, c.height);
        e.tela.tex.needsUpdate = true;
      }
      if (k === 2) e.cartas.forEach((q, i) => { const s = liso(u, 1.3 + i * 0.5, 1.6 + i * 0.5); q.scale.setScalar(Math.max(0.01, s)); q.position.y = 4.3 + 0.05 * Math.sin(t * 3 + i); });
    }
    if (k === 1) {
      raios.forEach(({ m, mt }, i) => {
        const f = ((u * 0.45 + i / raios.length) % 1);
        const fim = i === 5 ? 1.0 : 0.8;
        const a = Math.min(f / fim, 1);
        const x = mix(-2.8, STOP[i], a);
        m.position.set(x, YS[i], 0.6); m.visible = true;
        if (f > fim && i !== 5) { const q = (f - fim) / (1 - fim); m.scale.setScalar(1 + q * 3); mt.color.set("#ff3b30"); mt.opacity = 1 - q; }
        else { m.scale.setScalar(i === 5 ? 0.6 : 1); mt.color.set(i === 5 ? "#e0a030" : "#12d6ff"); mt.opacity = 1; }
      });
      rot1.led.color.set("#2a9a4a");
    }
    if (k === 10) {
      tecnico.aplicar({ t, emocao: "feliz", bracoD: -2.6 + Math.sin(t * 8) * 0.4, olharX: 0, boca: fala(t) });
    }
  };
  return { raiz, atualizar };
};
