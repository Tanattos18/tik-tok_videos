import * as THREE from "three";
import { criarBoneco, criarQuadro } from "../../../../akylla/base/kit/boneco3d";
import { liso } from "../../../../akylla/base/mat";
import { aplicarVisual3d } from "../../../../akylla/base/visual3d";
import { CENAS, cenaEm, fala } from "./tempo";

// Suporte de TI, "backup-3-2-1". Cada cena é um grupo longe dos outros (x = 400·k); só a da vez fica visível.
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

const cart = (g: G, x: number, y: number, w: number, h: number, cor: string, t1: string, c1: string, tam = 40, t2?: string, c2 = "#1b2433") => {
  cartao(g, x, y, w, h, cor); texto(g, t1, x + w / 2, y + (t2 ? h * 0.36 : h / 2), tam, c1, "center"); if (t2) texto(g, t2, x + w / 2, y + h * 0.7, tam * 0.75, c2, "center");
};
const pasta = (g: G, x: number, y: number, cor: string) => { g.fillStyle = cor; g.beginPath(); g.roundRect(x, y, 70, 54, 8); g.fill(); g.fillRect(x, y - 12, 34, 16); };
const DESENHOS: Record<number, (g: G, W: number, H: number, u: number) => void> = {
  0: (g, W, H, u) => {
    g.fillStyle = "#1a0d10"; g.fillRect(0, 0, W, H);
    texto(g, "ERRO DE DISCO", W / 2, 260, 66, "#ff6a5a", "center");
    texto(g, "Nenhum disco encontrado", W / 2, 380, 42, "#ffffff", "center");
    g.strokeStyle = "#ff6a5a"; g.lineWidth = 14; g.beginPath(); g.moveTo(W / 2 - 70, 470); g.lineTo(W / 2 + 70, 610); g.moveTo(W / 2 + 70, 470); g.lineTo(W / 2 - 70, 610); g.stroke();
    if (Math.floor(u * 2) % 2 === 0) texto(g, "Arquivos: ?", W / 2, 720, 46, "#ffd23f", "center");
  },
  3: (g, W, H, u) => {
    fundoJanela(g, W, H, "Três cópias");
    [["Original", "no computador", "#dfe8ff"], ["Cópia 1", "backup", "#dff3e4"], ["Cópia 2", "backup", "#dff3e4"]].forEach(([a, b, c], i) => {
      const f = liso(u, 0.6 + i * 1.6, 1.0 + i * 1.6);
      g.globalAlpha = f; cart(g, 80, 150 + i * 150, W - 160, 125, c, a, "#1b2433", 54, b, "#5a6478"); pasta(g, 100, 190 + i * 150, i ? "#2fb86a" : "#3b6bff"); g.globalAlpha = 1;
    });
  },
  4: (g, W, H, u) => {
    fundoJanela(g, W, H, "Se uma falhar");
    cart(g, 80, 150, W - 160, 125, "#dfe8ff", "Original", "#1b2433", 54);
    const f = liso(u, 0.6, 1.0);
    cart(g, 80, 300, W - 160, 125, f > 0.5 ? "#fde3e0" : "#dff3e4", f > 0.5 ? "Cópia 1  ✘ falhou" : "Cópia 1", f > 0.5 ? "#c0392b" : "#1b2433", 54);
    cart(g, 80, 450, W - 160, 125, "#dff3e4", "Cópia 2  ✔", "#2a8a3a", 54);
    const b = liso(u, 1.6, 2.1); g.globalAlpha = b; texto(g, "Ainda sobram 2", W / 2, 650, 62, "#3b6bff", "center"); g.globalAlpha = 1;
  },
  5: (g, W, H, u) => {
    fundoJanela(g, W, H, "Dois tipos de lugar");
    const a = liso(u, 0.5, 0.9), b = liso(u, 1.6, 2.0);
    g.globalAlpha = a; cart(g, 70, 160, 440, 330, "#dfe8ff", "TIPO 1", "#3b6bff", 52, "HD externo"); g.globalAlpha = 1;
    g.globalAlpha = b; cart(g, 530, 160, 440, 330, "#e6dcff", "TIPO 2", "#8b3dff", 52, "Nuvem"); g.globalAlpha = 1;
  },
  6: (g, W, H, u) => {
    fundoJanela(g, W, H, "Backup em andamento");
    [["HD externo", "#3b6bff", 0.5], ["Nuvem", "#8b3dff", 2.4]].forEach(([nome, cor, t0], i) => {
      const y = 170 + i * 220; const p = liso(u, t0 as number, (t0 as number) + 2.2);
      texto(g, nome as string, 90, y, 46, "#1b2433");
      g.fillStyle = "#c5ccd8"; g.fillRect(90, y + 40, W - 180, 50); g.fillStyle = cor as string; g.fillRect(90, y + 40, (W - 180) * p, 50);
      if (p >= 1) texto(g, "✔", W - 90, y, 56, "#2a8a3a", "right");
    });
  },
  7: (g, W, H, u) => {
    fundoJanela(g, W, H, "Uma cópia fora");
    cart(g, 60, 220, 380, 300, "#dfe8ff", "EMPRESA", "#1b2433", 52, "3 cópias aqui?");
    const a = liso(u, 0.6, 1.2);
    g.globalAlpha = a; cart(g, 640, 220, 340, 300, "#dff3e4", "FORA", "#2a8a3a", 56, "1 cópia"); g.strokeStyle = "#3b6bff"; g.lineWidth = 14; g.beginPath(); g.moveTo(460, 370); g.lineTo(610, 370); g.lineTo(580, 340); g.moveTo(610, 370); g.lineTo(580, 400); g.stroke(); g.globalAlpha = 1;
  },
  8: (g, W, H, u) => {
    fundoJanela(g, W, H, "Onde guardar fora");
    const a = liso(u, 0.4, 0.8), b = liso(u, 1.8, 2.2);
    g.globalAlpha = a; cart(g, 70, 160, W - 140, 190, "#e6dcff", "Na nuvem", "#8b3dff", 60, "acessível de qualquer lugar"); g.globalAlpha = 1;
    g.globalAlpha = b; cart(g, 70, 400, W - 140, 190, "#dfe8ff", "HD na casa do dono", "#3b6bff", 52, "leve toda semana"); g.globalAlpha = 1;
  },
  9: (g, W, H, u) => {
    fundoJanela(g, W, H, "Se acontecer o pior");
    const a = liso(u, 0.3, 0.8), b = liso(u, 2.0, 2.6);
    g.globalAlpha = a; cart(g, 70, 150, W - 140, 220, "#fde3e0", "INCÊNDIO · ENCHENTE · ROUBO", "#c0392b", 40, "na empresa: cópias perdidas", "#1b2433"); g.globalAlpha = 1;
    g.globalAlpha = b; cart(g, 70, 410, W - 140, 220, "#dff3e4", "A cópia de fora está salva ✔", "#2a8a3a", 44, "o negócio continua", "#1b2433"); g.globalAlpha = 1;
  },
  10: (g, W, H, u) => {
    fundoJanela(g, W, H, "Teste do backup");
    ["Notas.pdf", "Clientes.xlsx", "Fotos"].forEach((n, i) => { cartao(g, 80, 150 + i * 90, W - 160, 76, i === 1 && u > 1.0 ? "#dfe8ff" : "#ffffff"); texto(g, n, 120, 188 + i * 90, 38, "#1b2433"); });
    const f = liso(u, 1.8, 2.4); g.globalAlpha = f; cart(g, 80, 450, W - 160, 150, "#dff3e4", "Abriu direitinho ✔", "#2a8a3a", 56, "agora você sabe que funciona"); g.globalAlpha = 1;
  },
  11: (g, W, H, u) => {
    fundoJanela(g, W, H, "Regra 3-2-1");
    [["3", "cópias dos dados"], ["2", "tipos de lugar"], ["1", "fora da empresa"]].forEach(([n, tx], i) => {
      const f = liso(u, 0.4 + i * 1.4, 0.8 + i * 1.4); g.globalAlpha = f;
      cartao(g, 80, 150 + i * 150, 140, 125, "#3b6bff"); texto(g, n, 150, 213 + i * 150, 90, "#fff", "center"); texto(g, tx, 250, 213 + i * 150, 46, "#1b2433"); g.globalAlpha = 1;
    });
  },
};
const desktop = (g: G, W: number, H: number) => { const gr = g.createLinearGradient(0, 0, W, H); gr.addColorStop(0, "#8b3dff"); gr.addColorStop(0.5, "#3b6bff"); gr.addColorStop(1, "#12d6ff"); g.fillStyle = gr; g.fillRect(0, 0, W, H); };

export const construirMundo = () => {
  const raiz = new THREE.Group();
  const cenas: THREE.Group[] = C.map((_, k) => { const g = new THREE.Group(); g.position.x = X(k); raiz.add(g); return g; });
  const hemi = new THREE.HemisphereLight("#eaf2ff", "#6a5a48", 1.1);
  const sol = new THREE.DirectionalLight("#fff4e0", 2.2); sol.castShadow = true;
  raiz.add(hemi, sol, sol.target);

  const donoLook = { pele: "#d9a47a", roupa: "#2f6fdb", roupa2: "#1d3f80", calca: "#2a2f3d", cabelo: "#2a1a12", oculos: true, escala: 1 };
  // ---------- escritório ----------
  const ESCRITORIO = [0, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
  type Esc = { k: number; dono: ReturnType<typeof criarBoneco>; tela: ReturnType<typeof criarQuadro>; cartas: THREE.Object3D[] };
  const escs: Esc[] = ESCRITORIO.map((k) => {
    const g = cenas[k];
    caixa(g, mat("#c9b79c", { roughness: 0.8 }), 40, 0.2, 24, 0, -0.1, 0);
    caixa(g, mat(k % 2 ? "#d7e8f2" : "#e6edf7"), 40, 12, 0.3, 0, 6, -3.4);
    caixa(g, mat("#8b3dff"), 7, 0.25, 0.1, -3.8, 5.2, -3.2);
    caixa(g, mat("#12d6ff"), 3, 0.25, 0.1, -1.0, 5.2, -3.2);
    const mesa = mat("#8a5a3a", { roughness: 0.7 });
    caixa(g, mesa, 7, 0.2, 2.4, 0, 1.3, -1.1);
    [-3.2, 3.2].forEach((x) => caixa(g, mesa, 0.2, 1.3, 2.2, x, 0.65, -1.1));
    // monitor, teclado e torre
    caixa(g, mat("#20242c"), 0.4, 0.9, 0.3, -1.3, 1.85, -1.5);
    caixa(g, mat("#20242c"), 1.4, 0.1, 0.8, -1.3, 1.45, -1.3);
    caixa(g, mat("#2a2f3d"), 1.6, 0.08, 0.5, -1.3, 1.45, -0.4);
    caixa(g, mat("#20242c"), 0.7, 1.5, 1.3, 2.4, 2.1, -1.3);
    caixa(g, mat("#12d6ff"), 0.05, 0.3, 0.05, 2.76, 2.5, -0.6);
    const desenho = DESENHOS[k];
    const tela = criarQuadro(2.4, 1.7, (c, W, H) => { if (desenho) desenho(c, W, H, 0); else desktop(c, W, H); }, "#15171c", 1024);
    tela.raiz.position.set(-1.3, 2.9, -1.15); g.add(tela.raiz);
    // planta
    caixa(g, mat("#b5533c"), 0.6, 0.6, 0.6, -4.3, 0.3, -1.4); const folha = new THREE.Mesh(new THREE.SphereGeometry(0.7, 14, 10), mat("#3fae5a")); folha.position.set(-4.3, 1.2, -1.4); g.add(folha);
    const dono = criarBoneco(donoLook);
    dono.raiz.position.set(0.4, 0, 0.8); g.add(dono.raiz);
    // cartões 1·2·3 (cena 2)
    const cartas: THREE.Object3D[] = [];
    if (k === 2 || k === 11) {
      ["CÓPIAS", "LUGARES", "FORA"].forEach((nome, i) => {
        const q = criarQuadro(1.5, 1.5, (c, W, H) => {
          c.fillStyle = "#0b0d12"; c.fillRect(0, 0, W, H);
          const gr = c.createLinearGradient(0, 0, W, H); gr.addColorStop(0, "#8b3dff"); gr.addColorStop(1, "#12d6ff"); c.fillStyle = gr; c.fillRect(0, 0, W, H * 0.62);
          c.fillStyle = "#fff"; c.font = "bold 420px Arial"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(["3", "2", "1"][i], W / 2, H * 0.33);
          c.fillStyle = "#ffd23f"; c.font = `bold ${nome.length > 5 ? 120 : 160}px Arial`; c.fillText(nome, W / 2, H * 0.8);
        }, "#ffffff", 512);
        q.raiz.position.set(-1.7 + i * 1.7, 4.3, -2.6); g.add(q.raiz); cartas.push(q.raiz);
      });
    }
    return { k, dono, tela, cartas };
  });

  // ---------- 1: por dentro (o HD gira o tempo todo, para, e os arquivos somem) ----------
  const g1 = cenas[1];
  caixa(g1, mat("#243049", { roughness: 0.9 }), 40, 0.2, 24, 0, -0.1, 0);
  caixa(g1, mat("#1a2236"), 40, 12, 0.3, 0, 6, -4);
  const rotulo = (txt: string, x: number, y: number, w: number) => { const q = criarQuadro(w, 0.55, (c, W, H) => { c.fillStyle = "#0b0d12"; c.fillRect(0, 0, W, H); c.fillStyle = "#fff"; c.font = "bold 64px Arial"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(txt, W / 2, H / 2); }, "#12d6ff", 512); q.raiz.position.set(x, y, 0.6); g1.add(q.raiz); };
  rotulo("HD (DISCO)", -2.4, 1.2, 2.4); rotulo("SEUS ARQUIVOS", 0, 4.3, 3.2);
  caixa(g1, mat("#3a3f4a"), 2.6, 0.5, 2.6, 0.8, 0.25, 0.6);
  const prato = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 0.12, 40), mat("#c9d1dd", { metalness: 0.6, roughness: 0.3 })); prato.position.set(0.8, 0.58, 0.6); g1.add(prato);
  const marca = caixa(g1, mat("#e0443a"), 1.0, 0.14, 0.12, 0.8 + 0.5, 0.66, 0.6); prato.add(marca); marca.position.set(0.5, 0.07, 0);
  const luz = mat("#2a9a4a", { emissive: "#0a3a1a" }); caixa(g1, luz, 0.3, 0.1, 0.3, 1.8, 0.55, 1.8);
  const cores = ["#e0443a", "#3b9be8", "#e0a030", "#2fb86a", "#9b59e8", "#ff8a3d", "#12d6ff", "#e84393"];
  const arqs = cores.map((cor, i) => { const b = caixa(g1, mat(cor), 0.7, 0.9, 0.12, -2.45 + i * 0.7, 3.0, 0.6); return b; });
  const sinalX = criarQuadro(1.1, 1.1, (c, W, H) => { c.fillStyle = "#0b0d12"; c.fillRect(0, 0, W, H); c.strokeStyle = "#ff3b30"; c.lineWidth = 60; c.beginPath(); c.moveTo(60, 60); c.lineTo(W - 60, H - 60); c.moveTo(W - 60, 60); c.lineTo(60, H - 60); c.stroke(); }, "#ff3b30", 256);
  sinalX.raiz.position.set(0.8, 1.9, 1.4); g1.add(sinalX.raiz);

  // ---------- extras do escritório: HD externo e nuvem ----------
  const nuvemMat = mat("#ffffff", { emissive: "#6a7a99", roughness: 0.9 });
  const extras = escs.map((e) => {
    const g = cenas[e.k];
    const hd = caixa(g, mat("#20242c"), 0.9, 0.2, 0.6, 0.6, 1.5, -0.5);
    caixa(g, mat("#12d6ff"), 0.1, 0.08, 0.04, 0.9, 1.5, -0.18);
    const nuvem = new THREE.Group();
    [[0, 0, 0.9], [-0.9, -0.15, 0.65], [0.9, -0.15, 0.7], [0.3, 0.45, 0.6]].forEach(([x, y, r]) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), nuvemMat); m.position.set(x, y, 0); nuvem.add(m); });
    nuvem.position.set(3.4, 4.4, -2.6); g.add(nuvem);
    hd.visible = e.k >= 5; nuvem.visible = [6, 8, 9, 11].includes(e.k);
    return nuvem;
  });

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
      if (k === 0) { emocao = u < 2.9 ? "bravo" : "surpreso"; olharX = -0.6; braD = -0.4; }
      if (k === 2) { emocao = "feliz"; olharX = 0; braD = -2.2 + Math.sin(t * 6) * 0.2; }
      if (k === 3 || k === 5 || k === 7) { emocao = "pensando"; olharX = 0; braD = -1.2 + Math.sin(t * 5) * 0.15; }
      if (k === 4 || k === 9) { emocao = "surpreso"; olharX = -0.6; braD = -1.6; }
      if (k === 6 || k === 8) { emocao = "pensando"; olharX = -0.6; }
      if (k === 10) { emocao = "feliz"; olharX = -0.6; braD = -1.4 + Math.sin(t * 7) * 0.12; }
      if (k === 11) { emocao = "feliz"; olharX = -0.5; pulo = Math.max(0, Math.sin((t - C[11]) * 9)) * 0.1; }
      if (k === 12) { emocao = "feliz"; olharX = 0; braD = -2.3 + Math.sin(t * 5) * 0.15; }
      e.dono.aplicar({ t, emocao, olharX, bracoD: braD, boca: falando, pulo });
      const c = e.tela.canvas, gx = c.getContext("2d")!;
      const d = DESENHOS[k];
      if (d) d(gx, c.width, c.height, u); else desktop(gx, c.width, c.height);
      e.tela.tex.needsUpdate = true;
      if (k === 2 || k === 11) e.cartas.forEach((q, i) => { const s = liso(u, 0.3 + i * 0.9, 0.6 + i * 0.9); q.scale.setScalar(Math.max(0.01, s)); q.position.y = 4.3 + 0.05 * Math.sin(t * 3 + i); });
    }
    if (k === 1) {
      const giro = u < 4.6 ? 14 : Math.max(0, 14 * (1 - liso(u, 4.6, 5.4)));
      prato.rotation.y += giro * 0.034;
      const parou = u > 5.4;
      luz.color.set(parou ? "#e0443a" : "#2a9a4a"); luz.emissive.set(parou ? "#8a1008" : "#0a3a1a");
      sinalX.raiz.visible = parou; sinalX.raiz.scale.setScalar(parou ? 0.9 + 0.1 * Math.sin(t * 8) : 1);
      arqs.forEach((b, i) => {
        const s0 = 6.0 + i * 0.7, p = liso(u, s0, s0 + 1.2);
        b.position.y = 3.0 - p * 3.0 + Math.sin(t * 3 + i) * (1 - p) * 0.06;
        b.rotation.z = p * (i % 2 ? 1.2 : -1.2);
        b.scale.setScalar(Math.max(0.01, 1 - p));
      });
    }
    extras.forEach((n) => { n.position.y = 4.4 + 0.08 * Math.sin(t * 2); });
  };
  return { raiz, atualizar };
};
