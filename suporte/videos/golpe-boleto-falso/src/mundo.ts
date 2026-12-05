import * as THREE from "three";
import { criarBoneco, criarQuadro } from "../../../../akylla/base/kit/boneco3d";
import { liso } from "../../../../akylla/base/mat";
import { aplicarVisual3d } from "../../../../akylla/base/visual3d";
import { CENAS, cenaEm, fala } from "./tempo";

// Suporte de TI, "golpe-boleto-falso". Cada cena é um grupo longe dos outros (x = 400·k); só a da vez fica visível.
// Telas desenhadas em canvas (genéricas, sem logo de marca). Tudo deriva de t.
export const X = (k: number) => k * 400;
const C = CENAS;
const mat = (cor: string, o: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color: cor, roughness: 0.6, ...o });
const caixa = (pai: THREE.Object3D, m: THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number) => {
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); pai.add(b); return b;
};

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
const linha = (g: G, x: number, y: number, w: number, h: number, txt: string, st: string, corSt: string, marcada = false, riscada = 0) => {
  g.fillStyle = marcada ? "#cfe0ff" : "#ffffff"; g.fillRect(x, y, w, h);
  g.strokeStyle = "#c5ccd8"; g.lineWidth = 2; g.strokeRect(x, y, w, h);
  g.fillStyle = "#1b2433"; g.font = `bold 34px ${FONTE}`; g.textBaseline = "middle"; g.fillText(txt, x + 24, y + h / 2);
  g.fillStyle = corSt; g.font = `bold 30px ${FONTE}`; g.textAlign = "right"; g.fillText(st, x + w - 24, y + h / 2); g.textAlign = "left";
  if (riscada > 0) { g.fillStyle = "#e0443a"; g.fillRect(x + 12, y + h / 2 - 3, (w - 24) * riscada, 6); }
};
const botao = (g: G, x: number, y: number, w: number, h: number, txt: string, cor: string, apertado = false) => {
  g.fillStyle = cor; g.beginPath(); g.roundRect(x, y + (apertado ? 4 : 0), w, h, 16); g.fill();
  if (apertado) { g.strokeStyle = "#ffd23f"; g.lineWidth = 8; g.stroke(); }
  g.fillStyle = "#fff"; g.font = `bold 36px ${FONTE}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(txt, x + w / 2, y + h / 2 + (apertado ? 4 : 0)); g.textAlign = "left";
};
const cursor = (g: G, x: number, y: number) => {
  g.fillStyle = "#111"; g.strokeStyle = "#fff"; g.lineWidth = 4; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 52); g.lineTo(x + 14, y + 40); g.lineTo(x + 34, y + 40); g.closePath(); g.stroke(); g.fill();
};
const barras = (g: G, x: number, y: number, w: number, h: number) => {
  g.fillStyle = "#111"; let px = x; let i = 0;
  while (px < x + w) { const l = 3 + ((i * 7 + 3) % 5) * 2; g.fillRect(px, y, l, h); px += l + 3 + (i % 3) * 2; i++; }
};
const cartao = (g: G, x: number, y: number, w: number, h: number, cor: string) => { g.fillStyle = cor; g.beginPath(); g.roundRect(x, y, w, h, 18); g.fill(); };
const texto = (g: G, t: string, x: number, y: number, tam: number, cor: string, al: CanvasTextAlign = "left") => { g.fillStyle = cor; g.font = `bold ${tam}px ${FONTE}`; g.textAlign = al; g.textBaseline = "middle"; g.fillText(t, x, y); g.textAlign = "left"; };
const telaPagamento = (g: G, W: number, H: number, benef: string, ok: boolean, destaque: number) => {
  fundoJanela(g, W, H, "Pagamento de boleto");
  texto(g, "Valor", 80, 150, 30, "#5a6478"); texto(g, "R$ 4.850,00", 80, 200, 56, "#1b2433");
  texto(g, "Vencimento: amanhã", 80, 260, 30, "#5a6478");
  texto(g, "Beneficiário", 80, 330, 30, "#5a6478");
  if (destaque > 0) { g.strokeStyle = "#ffd23f"; g.lineWidth = 10; g.strokeRect(60, 355, W - 120, 90); }
  texto(g, benef, 80, 400, 44, ok ? "#2a8a3a" : "#c0392b");
  botao(g, 80, H - 190, W - 160, 90, "Pagar", "#2a9a4a");
};
const DESENHOS: Record<number, (g: G, W: number, H: number, u: number) => void> = {
  0: (g, W, H, u) => {
    fundoJanela(g, W, H, "Caixa de entrada");
    linha(g, 70, 130, W - 140, 80, "Fornecedor: boleto de hoje", "novo", "#3b6bff", true);
    cartao(g, 70, 240, W - 140, 330, "#ffffff");
    texto(g, "BOLETO", 100, 290, 40, "#1b2433"); texto(g, "R$ 4.850,00", W - 100, 290, 46, "#1b2433", "right");
    barras(g, 100, 340, W - 200, 130);
    texto(g, "Valor igual ao combinado ✔", 100, 520, 34, "#2a8a3a");
    const a = liso(u, 2.4, 3.0);
    if (a > 0) { cartao(g, 140, 600, W - 280, 110, "#e0443a"); texto(g, "SERÁ QUE É SEU?", W / 2, 655, 46, "#fff", "center"); }
  },
  3: (g, W, H, u) => {
    telaPagamento(g, W, H, "J R Comércio Digital ME", false, u > 1.0 ? 1 : 0);
    cursor(g, 640 - liso(u, 0.3, 1.2) * 300, 520 - liso(u, 0.3, 1.2) * 90);
  },
  4: (g, W, H, u) => {
    fundoJanela(g, W, H, "Conferir");
    texto(g, "A empresa que você deve", 80, 160, 34, "#5a6478"); texto(g, "Papelaria Estrela Ltda", 80, 215, 50, "#2a8a3a");
    texto(g, "Beneficiário no banco", 80, 310, 34, "#5a6478"); texto(g, "J R Comércio Digital ME", 80, 365, 50, "#c0392b");
    const a = liso(u, 1.0, 1.4);
    if (a > 0) { cartao(g, 70, 470, W - 140, 120, "#e0443a"); texto(g, "NOMES DIFERENTES ✖", W / 2, 530, 52, "#fff", "center"); }
  },
  5: (g, W, H, u) => {
    fundoJanela(g, W, H, "Boleto");
    texto(g, "Banco do boleto: Banco Alfa (111)", 80, 150, 38, "#1b2433");
    barras(g, 80, 220, W - 160, 150);
    texto(g, "Código de barras:", 80, 430, 32, "#5a6478");
    const ligado = u > 1.2;
    if (ligado) { g.fillStyle = "#ffd23f"; g.fillRect(70, 470, 190, 90); }
    texto(g, "222", 90, 515, 70, "#1b2433"); texto(g, "9 8765 43210 …", 290, 515, 54, "#1b2433");
    if (u > 2.4) texto(g, "← 3 primeiros = banco", 80, 620, 38, "#c0392b");
  },
  6: (g, W, H, u) => {
    fundoJanela(g, W, H, "Conferir banco");
    texto(g, "Banco Alfa  =  111", 80, 190, 56, "#2a8a3a"); texto(g, "Código de barras  =  222", 80, 290, 56, "#c0392b");
    const a = 0.6 + 0.4 * Math.abs(Math.sin(u * 5));
    g.globalAlpha = a; cartao(g, 70, 400, W - 140, 150, "#e0443a"); g.globalAlpha = 1;
    texto(g, "OUTRO BANCO ✖", W / 2, 475, 70, "#fff", "center");
  },
  7: (g, W, H, u) => {
    fundoJanela(g, W, H, "Agenda de contatos");
    texto(g, "Papelaria Estrela", 80, 170, 54, "#1b2433"); texto(g, "número que você já tinha", 80, 235, 34, "#5a6478");
    botao(g, 80, 330, W - 160, 100, u > 1.0 ? "Ligando…" : "Ligar", "#2a9a4a", u > 0.9 && u < 1.4);
    cartao(g, 80, 490, W - 160, 110, "#fff1d6"); texto(g, "Nunca o telefone do e-mail", W / 2, 545, 42, "#b02020", "center");
    cursor(g, 500 - liso(u, 0.2, 0.9) * 200, 450 - liso(u, 0.2, 0.9) * 40);
  },
  8: (g, W, H, u) => {
    telaPagamento(g, W, H, "Ainda sem confirmar", false, 0);
    cartao(g, 60, H - 210, W - 120, 120, "#e0443a");
    texto(g, "NÃO PAGUE AINDA ✖", W / 2, H - 150, 54, "#fff", "center"); void u;
  },
  9: (g, W, H, u) => {
    telaPagamento(g, W, H, "Papelaria Estrela Ltda", true, 0);
    cartao(g, 60, H - 210, W - 120, 120, "#2a9a4a");
    texto(g, "PAGO PARA QUEM DEVE ✔", W / 2, H - 150, 50, "#fff", "center"); void u;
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
  // ---------- escritório (cenas 0, 2, 3, 4, 5, 6, 7, 8, 9, 11) ----------
  const ESCRITORIO = [0, 2, 3, 4, 5, 6, 7, 8, 9, 11];
  type Esc = { k: number; dono: ReturnType<typeof criarBoneco>; led: THREE.MeshBasicMaterial; papel: THREE.Mesh; tela?: ReturnType<typeof criarQuadro>; cartas: THREE.Object3D[] };
  const escs: Esc[] = ESCRITORIO.map((k) => {
    const g = cenas[k];
    caixa(g, mat("#c9b79c", { roughness: 0.8 }), 40, 0.2, 24, 0, -0.1, 0);
    caixa(g, mat(k % 2 ? "#d7e8f2" : "#e6edf7"), 40, 12, 0.3, 0, 6, -3.4);
    caixa(g, mat("#8b3dff"), 7, 0.25, 0.1, -3.8, 4.6, -3.2); // faixa de cor da marca na parede
    caixa(g, mat("#12d6ff"), 3, 0.25, 0.1, -1.0, 4.6, -3.2);
    const mesa = mat("#8a5a3a", { roughness: 0.7 });
    caixa(g, mesa, 7, 0.2, 2.4, 0, 1.3, -1.1);
    [-3.2, 3.2].forEach((x) => caixa(g, mesa, 0.2, 1.3, 2.2, x, 0.65, -1.1));
    // monitor
    caixa(g, mat("#20242c"), 0.4, 0.9, 0.3, -1.3, 1.85, -1.5);
    caixa(g, mat("#20242c"), 1.4, 0.1, 0.8, -1.3, 1.45, -1.3);
    const desenho = DESENHOS[k];
    let tela: ReturnType<typeof criarQuadro> | undefined;
    tela = criarQuadro(2.4, 1.7, (c, W, H) => { if (desenho) desenho(c, W, H, 0); else desktop(c, W, H); }, "#15171c", 1024);
    tela.raiz.position.set(-1.3, 2.9, -1.15); g.add(tela.raiz);
    // telefone de mesa
    const imp = new THREE.Group(); imp.position.set(1.9, 1.4, -1); g.add(imp);
    caixa(imp, mat("#20242c", { roughness: 0.4 }), 1.3, 0.25, 0.9, 0, 0.12, 0);
    const mao = caixa(imp, mat("#2d333f"), 1.4, 0.18, 0.32, 0, 0.35, -0.1); mao.rotation.z = 0;
    caixa(imp, mat("#12d6ff", { emissive: new THREE.Color("#12d6ff"), emissiveIntensity: 0.5 }), 0.5, 0.03, 0.3, 0.3, 0.27, 0.25);
    const led = new THREE.MeshBasicMaterial({ color: "#2a9a4a" });
    const ledM = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 8), led); ledM.position.set(-0.5, 0.28, 0.3); imp.add(ledM);
    const papel = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.01, 0.01), mat("#ffffff")); papel.visible = false; imp.add(papel);
    // planta
    caixa(g, mat("#b5533c"), 0.6, 0.6, 0.6, -3.6, 0.3, -2.4); const folha = new THREE.Mesh(new THREE.SphereGeometry(0.7, 14, 10), mat("#3fae5a")); folha.position.set(-3.6, 1.2, -2.4); g.add(folha);
    const dono = criarBoneco(donoLook);
    dono.raiz.position.set(0.4, 0, 0.8); g.add(dono.raiz);
    // cartões 1·2·3 (cena 2)
    const cartas: THREE.Object3D[] = [];
    if (k === 2) {
      ["NOME", "BANCO", "LIGAR"].forEach((nome, i) => {
        const q = criarQuadro(1.5, 1.5, (c, W, H) => {
          c.fillStyle = "#0b0d12"; c.fillRect(0, 0, W, H);
          const gr = c.createLinearGradient(0, 0, W, H); gr.addColorStop(0, "#8b3dff"); gr.addColorStop(1, "#12d6ff"); c.fillStyle = gr; c.fillRect(0, 0, W, H * 0.62);
          c.fillStyle = "#fff"; c.font = "bold 420px Arial"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(String(i + 1), W / 2, H * 0.33);
          c.fillStyle = "#ffd23f"; c.font = "bold 170px Arial"; c.fillText(nome, W / 2, H * 0.8);
        }, "#ffffff", 512);
        q.raiz.position.set(-1.7 + i * 1.7, 4.3, -2.6); g.add(q.raiz); cartas.push(q.raiz);
      });
    }
    return { k, dono, led, papel, tela, cartas };
  });

  // ---------- 1: o dinheiro desviado ----------
  const g1 = cenas[1];
  caixa(g1, mat("#243049", { roughness: 0.9 }), 40, 0.2, 24, 0, -0.1, 0);
  caixa(g1, mat("#1a2236"), 40, 12, 0.3, 0, 6, -4);
  const predio = (x: number, cor: string, nome: string, corNome: string) => {
    caixa(g1, mat(cor), 2.0, 2.6, 1.6, x, 1.3, 0); caixa(g1, mat("#e8edf5"), 2.3, 0.3, 1.9, x, 2.75, 0);
    [-0.6, 0, 0.6].forEach((dx) => caixa(g1, mat("#e8edf5"), 0.25, 1.8, 0.3, x + dx, 1.0, 1.0));
    const pl = criarQuadro(2.3, 0.7, (c, W, H) => { c.fillStyle = "#0b0d12"; c.fillRect(0, 0, W, H); c.fillStyle = corNome; c.font = "bold 150px Arial"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(nome, W / 2, H / 2); }, "#3b6bff", 1024);
    pl.raiz.position.set(x, 3.7, 0.4); g1.add(pl.raiz);
  };
  predio(-2.5, "#2a9a4a", "FORNECEDOR", "#3fdc66");
  predio(2.5, "#8a2a2a", "GOLPISTA", "#ff6a5a");
  const boleto = new THREE.Group(); boleto.position.set(0, 0, 1.6); g1.add(boleto);
  caixa(boleto, mat("#ffffff", { roughness: 0.5 }), 1.5, 1.9, 0.1, 0, 1.2, 0);
  [0.5, 0.2].forEach((y) => caixa(boleto, mat("#aab3c4"), 1.0, 0.07, 0.02, 0, 1.2 + y, 0.06));
  for (let i = 0; i < 9; i++) caixa(boleto, mat("#111111"), 0.05 + (i % 3) * 0.03, 0.5, 0.02, -0.55 + i * 0.14, 0.85, 0.06);
  const moedas: THREE.Mesh[] = [];
  for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.07, 18), mat("#ffd23f", { metalness: 0.6, roughness: 0.3 })); m.rotation.x = Math.PI / 2; g1.add(m); moedas.push(m); }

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
      if (k === 0) { emocao = u < 2.4 ? "feliz" : "surpreso"; olharX = u > 1.4 ? 0.8 : -0.4; braD = -0.4; }
      if (k === 2) { emocao = "feliz"; olharX = 0; braD = -2.2 + Math.sin(t * 6) * 0.2; }
      if (k === 3) { emocao = "pensando"; olharX = -0.9; braD = -1.4 + Math.sin(t * 9) * 0.12; }
      if (k === 4) { emocao = u < 1.3 ? "pensando" : "bravo"; olharX = -0.9; }
      if (k === 5) { emocao = "pensando"; olharX = -0.9; braD = -1.5 + Math.sin(t * 12) * 0.12; }
      if (k === 6) { emocao = "surpreso"; olharX = -0.9; }
      if (k === 7) { emocao = "feliz"; olharX = 0.9; braD = -2.3 + Math.sin(t * 5) * 0.15; }
      if (k === 8) { emocao = "bravo"; olharX = -0.3; braD = -1.2; }
      if (k === 9) { emocao = "feliz"; olharX = -0.5; pulo = Math.max(0, Math.sin((t - C[9]) * 9)) * 0.1; }
      if (k === 11) { emocao = "feliz"; olharX = 0; }
      e.dono.aplicar({ t, emocao, olharX, bracoD: braD, boca: falando, pulo });
      // LED e papel
      let cor = "#2a9a4a";
      if (k === 7) cor = Math.floor(t * 4) % 2 ? "#3fdc66" : "#145a28";
      if (k === 6) cor = "#ff3b30";
      e.led.color.set(cor);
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
      moedas.forEach((m, i) => {
        const f = ((u * 0.45 + i / moedas.length) % 1);
        const x = liso(f, 0, 1) * 2.5; // do boleto para o prédio do golpista
        m.position.set(x, 1.6 + Math.sin(f * Math.PI) * 1.6, 1.0); m.rotation.y = t * 6 + i;
        m.visible = u > 0.4;
      });
      boleto.rotation.y = Math.sin(t * 2) * 0.15;
    }
    if (k === 10) {
      tecnico.aplicar({ t, emocao: "feliz", bracoD: -2.6 + Math.sin(t * 8) * 0.4, olharX: 0, boca: fala(t) });
    }
  };
  return { raiz, atualizar };
};
