import * as THREE from "three";
import { criarBoneco, criarQuadro } from "../../../../akylla/base/kit/boneco3d";
import { liso } from "../../../../akylla/base/mat";
import { aplicarVisual3d } from "../../../../akylla/base/visual3d";
import { CENAS, cenaEm, fala } from "./tempo";

// Suporte de TI, "pc-lento-inicializacao". Cada cena é um grupo longe dos outros (x = 400·k); só a da vez fica visível.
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

// Programas genéricos de inicialização (sem logo de marca): nome, impacto, cor
const APPS: [string, string, string][] = [
  ["Chat do trabalho", "Alto", "#e0443a"], ["Player de música", "Alto", "#9b59e8"], ["Atualizador", "Médio", "#e0a030"],
  ["Nuvem de arquivos", "Alto", "#3b9be8"], ["Loja de jogos", "Alto", "#2fb86a"], ["Driver de som", "Baixo", "#8a93a6"],
  ["Antivírus", "Médio", "#2a9a4a"],
];
const IMPACTO: Record<string, string> = { Alto: "#e0443a", Médio: "#e0a030", Baixo: "#2a9a4a" };
const lista = (g: G, W: number, off: number, desat: number, menu: number) => {
  texto(g, "Nome", 90, 150, 30, "#5a6478"); texto(g, "Status", 520, 150, 30, "#5a6478"); texto(g, "Impacto", W - 70, 150, 30, "#5a6478", "right");
  APPS.forEach(([nome, imp], i) => {
    const y = 190 + i * 62;
    const off1 = i === 0 && desat > 0.5;
    if (i === 0 && menu > 0) { g.fillStyle = "#dfe8ff"; g.fillRect(60, y - 6, W - 120, 58); }
    cartao(g, 78, y + 8, 30, 30, APPS[i][2]);
    texto(g, nome, 126, y + 24, 34, off1 ? "#9aa3b2" : "#1b2433");
    texto(g, off1 ? "Desativado" : "Ativado", 520, y + 24, 32, off1 ? "#9aa3b2" : "#2a8a3a");
    texto(g, off1 ? "Nenhum" : imp, W - 70, y + 24, 34, off1 ? "#9aa3b2" : IMPACTO[imp], "right");
  });
  void off;
};
const DESENHOS: Record<number, (g: G, W: number, H: number, u: number) => void> = {
  0: (g, W, H, u) => {
    g.fillStyle = "#0e1424"; g.fillRect(0, 0, W, H);
    g.strokeStyle = "#3b6bff"; g.lineWidth = 16; g.beginPath(); g.arc(W / 2, 300, 80, u * 5, u * 5 + 4.2); g.stroke();
    texto(g, "Iniciando…", W / 2, 470, 60, "#ffffff", "center");
    texto(g, "3 min e 40 s", W / 2, 600, 70, "#ff6a5a", "center");
  },
  3: (g, W, H, u) => {
    fundoJanela(g, W, H, "Gerenciador de Tarefas");
    const f = liso(u, 3.2, 3.8);
    if (f > 0.02) { g.globalAlpha = f; texto(g, "Processos", 90, 170, 40, "#1b2433"); texto(g, "Desempenho", 90, 250, 40, "#1b2433"); texto(g, "Aplicativos de inicialização", 90, 330, 40, "#1b2433"); g.globalAlpha = 1; }
    else {
      g.fillStyle = "#eef1f6"; g.fillRect(40, 102, W - 80, H - 142);
      ["Ctrl", "Shift", "Esc"].forEach((k, i) => {
        const a = liso(u, 0.8 + i * 0.5, 1.1 + i * 0.5);
        cartao(g, 90 + i * 300, 220 + (1 - a) * -20, 260, 200, a > 0.5 ? "#12d6ff" : "#c5ccd8"); texto(g, k, 220 + i * 300, 325, 70, "#0b0d12", "center");
      });
      texto(g, "Aperte juntas", W / 2, 560, 54, "#3b6bff", "center");
    }
  },
  4: (g, W, H, u) => {
    fundoJanela(g, W, H, "Gerenciador de Tarefas");
    ["Processos", "Desempenho", "Aplicativos de inicialização"].forEach((t, i) => {
      const sel = i === 2 && u > 1.0;
      cartao(g, 60 + i * 230 + (i === 2 ? 0 : 0), 130, i === 2 ? 380 : 210, 70, sel ? "#3b6bff" : "#dfe4ee");
      texto(g, i === 2 ? "Apps de inicialização" : t, 60 + i * 230 + (i === 2 ? 190 : 105), 165, i === 2 ? 28 : 30, sel ? "#fff" : "#1b2433", "center");
    });
    if (u > 1.0) lista(g, W, 0, 0, 0);
    if (u > 2.6) { cartao(g, 70, H - 160, W - 140, 90, "#fff1d6"); texto(g, "No Windows 10 a aba se chama Inicializar", W / 2, H - 115, 36, "#8a5a10", "center"); }
  },
  5: (g, W, H, u) => {
    fundoJanela(g, W, H, "Aplicativos de inicialização"); lista(g, W, 0, 0, 0);
    const f = liso(u, 0.6, 1.2);
    if (f > 0) { g.strokeStyle = "#e0443a"; g.lineWidth = 8; g.globalAlpha = f; g.strokeRect(W - 520, 128, 450, 8 + 62 * 5 + 40); g.globalAlpha = 1; }
  },
  6: (g, W, H, u) => {
    fundoJanela(g, W, H, "Aplicativos de inicialização");
    const d = liso(u, 2.8, 3.2);
    lista(g, W, 0, d, liso(u, 0.4, 0.7));
    const m = liso(u, 0.8, 1.1) * (1 - liso(u, 2.6, 2.8));
    if (m > 0) { g.globalAlpha = m; cartao(g, 300, 270, 420, 150, "#ffffff"); g.strokeStyle = "#8a93a6"; g.lineWidth = 3; g.strokeRect(300, 270, 420, 150); texto(g, "Abrir local", 340, 305, 32, "#5a6478"); cartao(g, 310, 340, 400, 60, u > 1.9 ? "#3b6bff" : "#eef1f6"); texto(g, "Desativar", 340, 370, 38, u > 1.9 ? "#fff" : "#1b2433"); g.globalAlpha = 1; }
  },
  7: (g, W, H, u) => {
    fundoJanela(g, W, H, "Antes de desativar");
    const a = liso(u, 0.3, 0.8), b = liso(u, 2.6, 3.1);
    g.globalAlpha = a; cartao(g, 70, 150, W - 140, 200, "#dff3e4"); texto(g, "Não apaga o programa ✔", 110, 215, 50, "#2a8a3a"); texto(g, "Ele só deixa de abrir sozinho", 110, 295, 36, "#1b2433"); g.globalAlpha = 1;
    g.globalAlpha = b; cartao(g, 70, 400, W - 140, 220, "#fff1d6"); texto(g, "Na dúvida, não mexa", 110, 465, 50, "#b07010"); texto(g, "Pesquise o nome antes", 110, 545, 36, "#1b2433"); g.globalAlpha = 1;
  },
  8: (g, W, H, u) => {
    fundoJanela(g, W, H, "Reiniciar");
    const f = liso(u, 1.4, 1.8);
    if (f < 0.5) { cartao(g, W / 2 - 230, 250, 460, 150, "#3b6bff"); texto(g, "Reiniciar", W / 2, 325, 64, "#fff", "center"); }
    else { g.strokeStyle = "#3b6bff"; g.lineWidth = 16; g.beginPath(); g.arc(W / 2, 330, 80, u * 6, u * 6 + 4.2); g.stroke(); texto(g, "Reiniciando…", W / 2, 520, 56, "#1b2433", "center"); }
  },
  9: (g, W, H, u) => {
    fundoJanela(g, W, H, "Tempo para ligar");
    const a = liso(u, 0.3, 0.8), b = liso(u, 1.6, 2.2);
    g.globalAlpha = a; cartao(g, 70, 150, W - 140, 190, "#fde3e0"); texto(g, "Antes: 3 min e 40 s", 110, 245, 56, "#c0392b"); g.globalAlpha = 1;
    g.globalAlpha = b; cartao(g, 70, 380, W - 140, 190, "#dff3e4"); texto(g, "Agora: 45 s ✔", 110, 475, 62, "#2a8a3a"); g.globalAlpha = 1;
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
  const ESCRITORIO = [0, 2, 3, 4, 5, 6, 7, 8, 9, 10];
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
    if (k === 2) {
      ["ABRIR", "DESATIVAR", "CONFERIR"].forEach((nome, i) => {
        const q = criarQuadro(1.5, 1.5, (c, W, H) => {
          c.fillStyle = "#0b0d12"; c.fillRect(0, 0, W, H);
          const gr = c.createLinearGradient(0, 0, W, H); gr.addColorStop(0, "#8b3dff"); gr.addColorStop(1, "#12d6ff"); c.fillStyle = gr; c.fillRect(0, 0, W, H * 0.62);
          c.fillStyle = "#fff"; c.font = "bold 420px Arial"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(String(i + 1), W / 2, H * 0.33);
          c.fillStyle = "#ffd23f"; c.font = `bold ${nome.length > 6 ? 120 : 160}px Arial`; c.fillText(nome, W / 2, H * 0.8);
        }, "#ffffff", 512);
        q.raiz.position.set(-1.7 + i * 1.7, 4.3, -2.6); g.add(q.raiz); cartas.push(q.raiz);
      });
    }
    return { k, dono, tela, cartas };
  });

  // ---------- 1: por dentro (dez programas brigando por processador e memória) ----------
  const g1 = cenas[1];
  caixa(g1, mat("#243049", { roughness: 0.9 }), 40, 0.2, 24, 0, -0.1, 0);
  caixa(g1, mat("#1a2236"), 40, 12, 0.3, 0, 6, -4);
  const porta = criarQuadro(2.2, 1.2, (c, W, H) => { c.fillStyle = "#0b0d12"; c.fillRect(0, 0, W, H); c.fillStyle = "#12d6ff"; c.font = "bold 150px Arial"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("LIGOU", W / 2, H / 2); }, "#3b6bff", 512);
  porta.raiz.position.set(-6.2, 1.6, 0.6); g1.add(porta.raiz);
  const cpuMat = mat("#3a3f4a", { emissive: "#000000" });
  const cpu = caixa(g1, cpuMat, 1.8, 0.5, 1.8, 0.8, 0.25, 0.6);
  const rotulo = (txt: string, x: number, y: number, w: number) => { const q = criarQuadro(w, 0.55, (c, W, H) => { c.fillStyle = "#0b0d12"; c.fillRect(0, 0, W, H); c.fillStyle = "#fff"; c.font = "bold 110px Arial"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(txt, W / 2, H / 2); }, "#12d6ff", 512); q.raiz.position.set(x, y, 0.6); g1.add(q.raiz); };
  rotulo("PROCESSADOR", 0.8, 1.7, 2.4); rotulo("MEMÓRIA", 3.6, 3.9, 1.8);
  const ram = Array.from({ length: 10 }, (_, i) => { const m = mat("#2a9a4a", { emissive: "#000000" }); const b = caixa(g1, m, 1.4, 0.28, 0.9, 3.6, 0.25 + i * 0.34, 0.6); return { b, m }; });
  const progs = Array.from({ length: 10 }, (_, i) => { const cor = ["#e0443a", "#9b59e8", "#e0a030", "#3b9be8", "#2fb86a", "#ff8a3d", "#12d6ff", "#e84393", "#8a93a6", "#ffd23f"][i]; const b = caixa(g1, mat(cor), 0.7, 0.7, 0.7, -6, 0.6, 0.6); return b; });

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
      if (k === 0) { emocao = u < 2.7 ? "bravo" : "surpreso"; olharX = -0.6; braD = -0.4; }
      if (k === 2) { emocao = "feliz"; olharX = 0; braD = -2.2 + Math.sin(t * 6) * 0.2; }
      if (k === 3) { emocao = "pensando"; olharX = -0.5; braD = -1.2 + Math.sin(t * 5) * 0.15; }
      if (k === 4) { emocao = "pensando"; olharX = -0.6; }
      if (k === 5) { emocao = "surpreso"; olharX = -0.6; braD = -1.6; }
      if (k === 6) { emocao = "feliz"; olharX = -0.6; braD = -1.4 + Math.sin(t * 7) * 0.12; }
      if (k === 7) { emocao = "pensando"; olharX = 0; }
      if (k === 8) { emocao = "pensando"; olharX = -0.6; }
      if (k === 9) { emocao = "feliz"; olharX = -0.5; pulo = Math.max(0, Math.sin((t - C[9]) * 9)) * 0.1; }
      if (k === 10) { emocao = "feliz"; olharX = 0; braD = -2.3 + Math.sin(t * 5) * 0.15; }
      e.dono.aplicar({ t, emocao, olharX, bracoD: braD, boca: falando, pulo });
      const c = e.tela.canvas, gx = c.getContext("2d")!;
      const d = DESENHOS[k];
      if (d) d(gx, c.width, c.height, u); else desktop(gx, c.width, c.height);
      e.tela.tex.needsUpdate = true;
      if (k === 2) e.cartas.forEach((q, i) => { const s = liso(u, 0.3 + i * 0.5, 0.6 + i * 0.5); q.scale.setScalar(Math.max(0.01, s)); q.position.y = 4.3 + 0.05 * Math.sin(t * 3 + i); });
    }
    if (k === 1) {
      const f = u % 6.8;
      let n = 0;
      progs.forEach((b, i) => {
        const a = i * 0.42, p = liso(f, a, a + 1.9);
        const lane = (i % 3) * 0.8 - 0.4;
        b.position.set(mix(-5.6, 0.8, p), 0.6 + (p < 1 ? Math.abs(Math.sin(f * 6 + i)) * 0.15 : 0), 0.6 + lane * (1 - p));
        b.scale.setScalar(p >= 1 ? Math.max(0.01, 1 - liso(f, a + 1.9, a + 2.2)) : 1);
        b.rotation.y = p * 3;
        if (p >= 1) n++;
      });
      ram.forEach((r, i) => {
        const on = i < n;
        r.m.color.set(on ? (i < 4 ? "#2a9a4a" : i < 7 ? "#e0a030" : "#e0443a") : "#2a3144");
        r.m.emissive.set(on ? (i < 4 ? "#0a3a1a" : i < 7 ? "#4a3000" : "#6a1008") : "#000000");
      });
      const stress = n / 10;
      cpuMat.color.set(stress > 0.6 ? "#c0392b" : "#3a3f4a"); cpuMat.emissive.set(stress > 0.3 ? "#6a1008" : "#000000"); cpuMat.emissiveIntensity = 0.4 + 0.6 * Math.abs(Math.sin(t * 8)) * stress;
      cpu.position.x = 0.8 + Math.sin(t * 40) * 0.04 * stress;
    }
  };
  return { raiz, atualizar };
};
