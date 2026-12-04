import * as THREE from "three";
import { criarBoneco, criarQuadro } from "../../../../akylla/base/kit/boneco3d";
import { liso } from "../../../../akylla/base/mat";
import { aplicarVisual3d } from "../../../../akylla/base/visual3d";
import { CENAS, cenaEm, fala } from "./tempo";

// Suporte de TI, "impressora-fila-travada". Cada cena é um grupo longe dos outros (x = 400·k); só a da vez fica visível.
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
const tecla = (g: G, x: number, y: number, txt: string, apertada: boolean) => {
  g.fillStyle = apertada ? "#ffd23f" : "#f4f6fa"; g.beginPath(); g.roundRect(x, y + (apertada ? 10 : 0), 190, 190, 28); g.fill();
  g.strokeStyle = "#0b0d12"; g.lineWidth = 6; g.stroke();
  g.fillStyle = "#0b0d12"; g.font = `bold 90px ${FONTE}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(txt, x + 95, y + 100 + (apertada ? 10 : 0)); g.textAlign = "left";
};
const SERV = ["Agendador de Tarefas", "Áudio do Sistema", "Spooler de Impressão", "Rede sem Fio", "Atualizações"];
const desenharServicos = (g: G, W: number, H: number, spooler: string, corSp: string, clicarParar: number, clicarIniciar: number) => {
  fundoJanela(g, W, H, "Serviços");
  SERV.forEach((s, i) => {
    const sp = i === 2;
    linha(g, 70, 130 + i * 84, W - 140, 76, s, sp ? spooler : "Em execução", sp ? corSp : "#2a8a3a", sp);
  });
  botao(g, 70, H - 170, 260, 80, "Parar", "#e0443a", clicarParar > 0);
  botao(g, 360, H - 170, 260, 80, "Iniciar", "#2a9a4a", clicarIniciar > 0);
  const alvoX = clicarIniciar >= 0 && clicarIniciar !== 0 ? 400 : 110;
  void alvoX;
};
const DESENHOS: Record<number, (g: G, W: number, H: number, u: number) => void> = {
  0: (g, W, H, u) => {
    fundoJanela(g, W, H, "Fila de impressão");
    linha(g, 70, 140, W - 140, 90, "Relatorio_cliente.pdf", "Na fila...", "#c77d00");
    linha(g, 70, 230, W - 140, 90, "Orcamento.docx", "Na fila...", "#c77d00");
    linha(g, 70, 320, W - 140, 90, "Nota_fiscal.pdf", "Na fila...", "#c77d00");
    g.fillStyle = "#e0443a"; g.beginPath(); g.roundRect(70, 470, W - 140, 120, 20); g.fill();
    g.fillStyle = "#fff"; g.font = `bold 52px ${FONTE}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("NADA SAI DA IMPRESSORA", W / 2, 530); g.textAlign = "left";
    g.strokeStyle = "#3b6bff"; g.lineWidth = 8; g.beginPath(); g.arc(W - 130, H - 130, 30, u * 6, u * 6 + 4.2); g.stroke();
  },
  3: (g, W, H, u) => {
    fundoJanela(g, W, H, "Fila de impressão");
    const docs = [["Relatorio_cliente.pdf", "Erro"], ["Orcamento.docx", "Na fila"], ["Nota_fiscal.pdf", "Na fila"], ["Contrato.pdf", "Na fila"]];
    const cancel = liso(u, 2.1, 2.5);
    docs.forEach(([n, s], i) => {
      const ris = liso(u, 2.1 + i * 0.15, 2.5 + i * 0.15);
      if (u > 3.0) return;
      linha(g, 70, 130 + i * 86, W - 140, 78, n, s, s === "Erro" ? "#e0443a" : "#c77d00", false, ris);
    });
    if (u > 3.0) { g.fillStyle = "#2a8a3a"; g.font = `bold 60px ${FONTE}`; g.textAlign = "center"; g.fillText("Fila vazia ✔", W / 2, 300); g.textAlign = "left"; }
    botao(g, 70, H - 190, W - 140, 90, "Cancelar todos os documentos", "#3b6bff", cancel > 0.5 && u < 2.8);
    const cx = 330 + (1 - liso(u, 0.6, 2.0)) * 380, cy = H - 120 + (1 - liso(u, 0.6, 2.0)) * -240;
    cursor(g, cx, cy);
  },
  5: (g, W, H, u) => {
    if (u < 1.6) {
      g.fillStyle = "#1c2a44"; g.fillRect(0, 0, W, H);
      g.fillStyle = "#fff"; g.font = `bold 44px ${FONTE}`; g.textAlign = "center"; g.fillText("Aperte juntas as teclas", W / 2, 140); g.textAlign = "left";
      tecla(g, 230, 240, "⊞", u > 0.5); tecla(g, 610, 240, "R", u > 0.7);
      g.fillStyle = "#ffd23f"; g.font = `bold 90px ${FONTE}`; g.fillText("+", 470, 340);
    } else if (u < 3.6) {
      g.fillStyle = "#1c2a44"; g.fillRect(0, 0, W, H);
      g.fillStyle = "#eef1f6"; g.fillRect(80, 160, W - 160, 380);
      g.fillStyle = "#3b6bff"; g.fillRect(80, 160, W - 160, 62);
      g.fillStyle = "#fff"; g.font = `bold 34px ${FONTE}`; g.textBaseline = "middle"; g.fillText("Executar", 104, 192);
      g.fillStyle = "#1b2433"; g.font = `34px ${FONTE}`; g.fillText("Digite o nome do programa:", 110, 290);
      g.fillStyle = "#fff"; g.fillRect(110, 340, W - 220, 80); g.strokeStyle = "#3b6bff"; g.lineWidth = 4; g.strokeRect(110, 340, W - 220, 80);
      const txt = "services.msc".slice(0, Math.floor(liso(u, 1.8, 3.1) * 12));
      g.fillStyle = "#0b0d12"; g.font = `bold 52px ${FONTE}`; g.fillText(txt + (Math.floor(u * 3) % 2 ? "|" : ""), 130, 382);
    } else {
      const v = u - 3.6;
      const parado = v > 1.7;
      desenharServicos(g, W, H, parado ? "Parado" : "Em execução", parado ? "#e0443a" : "#2a8a3a", v > 1.5 && v < 2.0 ? 1 : 0, 0);
      cursor(g, 110 + (1 - liso(v, 0.2, 1.4)) * 500, H - 150 - (1 - liso(v, 0.2, 1.4)) * 200);
    }
  },
  6: (g, W, H, u) => {
    fundoJanela(g, W, H, "Explorador de Arquivos");
    g.fillStyle = "#fff"; g.fillRect(70, 124, W - 140, 56); g.strokeStyle = "#c5ccd8"; g.strokeRect(70, 124, W - 140, 56);
    g.fillStyle = "#1b2433"; g.font = `bold 28px ${FONTE}`; g.textBaseline = "middle"; g.fillText("Windows › System32 › spool › PRINTERS", 86, 152);
    const arqs = ["00012.SPL", "00012.SHD", "00013.SPL", "00013.SHD"];
    arqs.forEach((a, i) => {
      const ris = liso(u, 3.0 + i * 0.2, 3.5 + i * 0.2);
      if (u > 4.4) return;
      linha(g, 70, 210 + i * 86, W - 140, 78, "📄 " + a, "trabalho preso", "#888", false, ris);
    });
    if (u > 4.4) { g.fillStyle = "#2a8a3a"; g.font = `bold 56px ${FONTE}`; g.textAlign = "center"; g.fillText("Pasta vazia ✔", W / 2, 360); g.textAlign = "left"; }
    g.fillStyle = "#b02020"; g.font = `bold 34px ${FONTE}`; g.fillText("Apague só os arquivos de dentro", 90, H - 110);
  },
  7: (g, W, H) => {
    fundoJanela(g, W, H, "Meus Documentos");
    ["Contratos", "Clientes", "Fotos", "Notas", "Orçamentos", "Relatórios"].forEach((n, i) => {
      const x = 90 + (i % 3) * 300, y = 150 + Math.floor(i / 3) * 190;
      g.fillStyle = "#f2b83a"; g.beginPath(); g.roundRect(x, y, 240, 130, 14); g.fill();
      g.fillStyle = "#1b2433"; g.font = `bold 30px ${FONTE}`; g.textBaseline = "middle"; g.fillText(n, x + 20, y + 100);
    });
    g.fillStyle = "#2a9a4a"; g.beginPath(); g.roundRect(70, H - 190, W - 140, 100, 20); g.fill();
    g.fillStyle = "#fff"; g.font = `bold 44px ${FONTE}`; g.textAlign = "center"; g.fillText("Tudo aqui, intacto ✔", W / 2, H - 140); g.textAlign = "left";
  },
  8: (g, W, H, u) => {
    const ok = u > 1.5;
    desenharServicos(g, W, H, ok ? "Em execução" : "Parado", ok ? "#2a8a3a" : "#e0443a", 0, u > 1.2 && u < 1.8 ? 1 : 0);
    cursor(g, 640 - (1 - liso(u, 0.1, 1.1)) * 300, H - 120 - (1 - liso(u, 0.1, 1.1)) * -80);
  },
  9: (g, W, H, u) => {
    fundoJanela(g, W, H, "Fila de impressão");
    g.fillStyle = "#2a8a3a"; g.font = `bold 66px ${FONTE}`; g.textAlign = "center"; g.fillText("Impresso ✔", W / 2, 330); g.textAlign = "left";
    void u;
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
    // impressora
    const imp = new THREE.Group(); imp.position.set(1.9, 1.4, -1); g.add(imp);
    caixa(imp, mat("#f2f3f5", { roughness: 0.45 }), 1.8, 0.7, 1.3, 0, 0.35, 0);
    caixa(imp, mat("#c9ced6"), 1.8, 0.14, 1.0, 0, 0.77, -0.1);
    caixa(imp, mat("#b8bec8"), 1.4, 0.06, 0.6, 0, 0.12, 0.85);
    caixa(imp, mat("#20242c"), 1.0, 0.2, 0.05, 0, 0.5, 0.66);
    const led = new THREE.MeshBasicMaterial({ color: "#ff3b30" });
    const ledM = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 8), led); ledM.position.set(0.65, 0.52, 0.7); imp.add(ledM);
    const papel = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.02, 0.65), mat("#ffffff")); papel.position.set(0, 0.2, 0.9); imp.add(papel);
    // planta
    caixa(g, mat("#b5533c"), 0.6, 0.6, 0.6, -3.6, 0.3, -2.4); const folha = new THREE.Mesh(new THREE.SphereGeometry(0.7, 14, 10), mat("#3fae5a")); folha.position.set(-3.6, 1.2, -2.4); g.add(folha);
    const dono = criarBoneco(donoLook);
    dono.raiz.position.set(0.4, 0, 0.8); g.add(dono.raiz);
    // cartões 1·2·3 (cena 2)
    const cartas: THREE.Object3D[] = [];
    if (k === 2) {
      ["CANCELAR", "PARAR", "APAGAR"].forEach((nome, i) => {
        const q = criarQuadro(1.5, 1.5, (c, W, H) => {
          c.fillStyle = "#0b0d12"; c.fillRect(0, 0, W, H);
          const gr = c.createLinearGradient(0, 0, W, H); gr.addColorStop(0, "#8b3dff"); gr.addColorStop(1, "#12d6ff"); c.fillStyle = gr; c.fillRect(0, 0, W, H * 0.62);
          c.fillStyle = "#fff"; c.font = "bold 420px Arial"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(String(i + 1), W / 2, H * 0.33);
          c.fillStyle = "#ffd23f"; c.font = "bold 150px Arial"; c.fillText(nome, W / 2, H * 0.8);
        }, "#ffffff", 512);
        q.raiz.position.set(-1.7 + i * 1.7, 4.3, -2.6); g.add(q.raiz); cartas.push(q.raiz);
      });
    }
    return { k, dono, led, papel, tela, cartas };
  });

  // ---------- 1: o spooler por dentro ----------
  const g1 = cenas[1];
  caixa(g1, mat("#243049", { roughness: 0.9 }), 40, 0.2, 24, 0, -0.1, 0);
  caixa(g1, mat("#1a2236"), 40, 12, 0.3, 0, 6, -4);
  caixa(g1, mat("#3a4256", { metalness: 0.4 }), 14, 0.25, 2.2, -3, 0.12, 0);
  caixa(g1, mat("#12d6ff", { emissive: new THREE.Color("#12d6ff"), emissiveIntensity: 0.6 }), 14, 0.06, 0.08, -3, 0.28, 1.1);
  caixa(g1, mat("#12d6ff", { emissive: new THREE.Color("#12d6ff"), emissiveIntensity: 0.6 }), 14, 0.06, 0.08, -3, 0.28, -1.1);
  const mini = new THREE.Group(); mini.position.set(3.4, 0, 0); g1.add(mini);
  caixa(mini, mat("#f2f3f5"), 1.8, 1.4, 1.6, 0, 0.9, 0);
  const ledMini = new THREE.MeshBasicMaterial({ color: "#ff3b30" }); const lm = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 8), ledMini); lm.position.set(-0.5, 1.4, 0.82); mini.add(lm);
  const placa = criarQuadro(3.6, 1.0, (c, W, H) => { c.fillStyle = "#0b0d12"; c.fillRect(0, 0, W, H); c.fillStyle = "#12d6ff"; c.font = "bold 150px Arial"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("SPOOLER", W / 2, H / 2); }, "#3b6bff", 1024);
  placa.raiz.position.set(0, 3.6, -1.5); g1.add(placa.raiz);
  const docs: { g: THREE.Group; marca: THREE.Mesh[] }[] = [];
  for (let i = 0; i < 7; i++) {
    const d = new THREE.Group();
    const erro = i === 0;
    caixa(d, mat(erro ? "#e0443a" : "#ffffff", { roughness: 0.5 }), 0.9, 1.3, 0.1, 0, 0.75, 0);
    if (!erro) [0.3, 0.05, -0.2, -0.45].forEach((y) => caixa(d, mat("#aab3c4"), 0.6, 0.06, 0.02, 0, 0.75 + y, 0.06));
    else { [0.7, -0.7].forEach((a) => { const x = caixa(d, mat("#ffffff"), 0.12, 0.8, 0.02, 0, 0.75, 0.06); x.rotation.z = a; }); }
    g1.add(d); docs.push({ g: d, marca: [] });
  }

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
      if (k === 0) { emocao = u < 3.3 ? "bravo" : "surpreso"; olharX = u > 1.7 && u < 3.1 ? 0.8 : -0.4; braD = -0.4; }
      if (k === 2) { emocao = "feliz"; olharX = 0; braD = -2.2 + Math.sin(t * 6) * 0.2; }
      if (k === 3) { emocao = "pensando"; olharX = -0.9; braD = -1.4 + Math.sin(t * 9) * 0.12; }
      if (k === 4) { emocao = u < 3 ? "pensando" : "feliz"; olharX = 0.9; }
      if (k === 5) { olharX = -0.9; braD = -1.5 + Math.sin(t * 12) * 0.12; }
      if (k === 6) { emocao = "pensando"; olharX = -0.9; braD = -1.5 + Math.sin(t * 10) * 0.12; }
      if (k === 7) { emocao = "feliz"; olharX = -0.3; }
      if (k === 8) { olharX = -0.9; braD = -1.5 + Math.sin(t * 8) * 0.1; }
      if (k === 9) { emocao = "feliz"; olharX = 0.9; pulo = Math.max(0, Math.sin((t - C[9]) * 9)) * 0.1; }
      if (k === 11) { emocao = "feliz"; olharX = 0; }
      e.dono.aplicar({ t, emocao, olharX, bracoD: braD, boca: falando, pulo });
      // LED e papel
      let cor = "#2a9a4a", papelZ = 0.9, papelY = 0.2, papelRot = 0;
      if (k === 0) { cor = Math.floor(t * 3) % 2 ? "#ff3b30" : "#5a1612"; papelZ = 0.8; papelRot = 0.35; }
      if (k === 4) cor = u < 0.9 ? "#ff3b30" : u < 2.9 ? "#111111" : "#2a9a4a";
      if (k === 9) { cor = "#2a9a4a"; const s = liso(u, 0.3, 1.5); papelZ = 0.5 + s * 0.55; papelY = 0.2 + (1 - s) * 0.1; }
      e.led.color.set(cor); e.papel.position.set(0, papelY, papelZ); e.papel.rotation.set(0, 0, papelRot);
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
      const gate = 1.0;
      docs.forEach((d, i) => {
        const alvo = gate - i * 1.0;
        const x = i === 0 ? gate + 0.05 * Math.sin(t * 40) * liso(u, 0.8, 1.2) : Math.min(alvo, -6 - i * 1.0 + u * (7 + i * 0.2));
        d.g.position.set(x, 0, 0); d.g.rotation.set(0, 0, i > 0 && x >= alvo - 0.01 ? Math.sin(t * 7 + i) * 0.03 : 0);
      });
      ledMini.color.set(Math.floor(t * 3) % 2 ? "#ff3b30" : "#5a1612");
    }
    if (k === 10) {
      tecnico.aplicar({ t, emocao: "feliz", bracoD: -2.6 + Math.sin(t * 8) * 0.4, olharX: 0, boca: fala(t) });
    }
  };
  return { raiz, atualizar };
};
