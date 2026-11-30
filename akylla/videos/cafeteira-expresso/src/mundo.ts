import * as THREE from "three";
import { criarBoneco, criarMultidao, criarQuadro } from "../../../base/kit/boneco3d";
import { janela, liso } from "../../../base/mat";
import { aplicarVisual3d } from "../../../base/visual3d";
import { CENAS, cenaEm, fala } from "./tempo";

// Cafeteira-expresso, formato "história com gente": Achille Gaggia e o café de 9 bar que nasceu sem querer.
// Cada cena é um grupo longe dos outros (x = 400·k); só a da vez fica visível. Tudo deriva de t.
export const X = (k: number) => k * 400;
const mat = (cor: string, o: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color: cor, roughness: 0.6, ...o });
const caixa = (pai: THREE.Object3D, m: THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number) => {
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); pai.add(b); return b;
};
const cil = (pai: THREE.Object3D, m: THREE.Material, r: number, h: number, x: number, y: number, z: number, seg = 32) => {
  const b = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg), m); b.position.set(x, y, z); pai.add(b); return b;
};
const rnd = (s: number) => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const texPonto = (() => { let t: THREE.Texture | null = null; return () => { if (t) return t; const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d")!; const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, "rgba(255,255,255,1)"); r.addColorStop(0.4, "rgba(255,255,255,.6)"); r.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = r; g.fillRect(0, 0, 64, 64); t = new THREE.CanvasTexture(c); return t; }; })();
const pontos = (n: number, tam: number, aditivo = true) => {
  const geo = new THREE.BufferGeometry();
  const p = new THREE.BufferAttribute(new Float32Array(n * 3), 3), c = new THREE.BufferAttribute(new Float32Array(n * 3), 3);
  geo.setAttribute("position", p); geo.setAttribute("color", c);
  const m = new THREE.PointsMaterial({ size: tam, map: texPonto(), vertexColors: true, transparent: true, depthWrite: false, blending: aditivo ? THREE.AdditiveBlending : THREE.NormalBlending });
  const o = new THREE.Points(geo, m); o.frustumCulled = false;
  return { o, p, c, n, m };
};
const MAX = 12;
const angBar = (v: number) => -Math.PI * 0.75 + (v / MAX) * Math.PI * 1.5;

// Manômetro (relógio de pressão) de frente para +z: mostrador de canvas + ponteiro que gira
const manometro = (raio: number) => {
  const g = new THREE.Group();
  const q = criarQuadro(2, 2, (c, W, H) => {
    c.fillStyle = "#f7f3ea"; c.fillRect(0, 0, W, H);
    c.strokeStyle = "#1a1a1a"; c.fillStyle = "#1a1a1a"; c.textAlign = "center"; c.textBaseline = "middle";
    for (let i = 0; i <= MAX; i++) {
      const a = angBar(i) - Math.PI / 2, r0 = W * 0.36, r1 = W * 0.43;
      c.lineWidth = i % 3 ? 5 : 10; c.beginPath(); c.moveTo(W / 2 + Math.cos(a) * r0, H / 2 + Math.sin(a) * r0); c.lineTo(W / 2 + Math.cos(a) * r1, H / 2 + Math.sin(a) * r1); c.stroke();
      if (i % 3 === 0 || i === 9) { c.font = `bold ${W * 0.085}px Arial`; c.fillText(String(i), W / 2 + Math.cos(a) * W * 0.29, H / 2 + Math.sin(a) * W * 0.29); }
    }
    c.font = `bold ${W * 0.07}px Arial`; c.fillStyle = "#1a1a1a"; c.fillText("BAR", W / 2, H * 0.72);
  }, "#8a6a3a");
  const aro = new THREE.Mesh(new THREE.TorusGeometry(1.02, 0.1, 12, 40), mat("#c9a35a", { metalness: 0.9, roughness: 0.3 })); aro.position.z = 0.08; q.raiz.add(aro);
  const agulha = new THREE.Group(); agulha.position.z = 0.14;
  caixa(agulha, mat("#d23a2a"), 0.07, 0.8, 0.03, 0, 0.35, 0);
  q.raiz.add(agulha);
  const eixo = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 8), mat("#222")); eixo.position.z = 0.16; q.raiz.add(eixo);
  g.add(q.raiz); g.scale.setScalar(raio);
  return { g, ponteiro: (v: number) => { agulha.rotation.z = -angBar(v); } };
};

// Xícara com café, crema (camada dourada) e fumaça
const xicara = (escala = 1) => {
  const g = new THREE.Group();
  const branco = mat("#f7f3ea", { roughness: 0.25, side: THREE.DoubleSide });
  const corpo = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.42, 0.7, 36, 1, true), branco); corpo.position.y = 0.35; g.add(corpo);
  cil(g, branco, 0.42, 0.06, 0, 0.03, 0);
  const asa = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.05, 8, 20, Math.PI), branco); asa.rotation.z = -Math.PI / 2; asa.position.set(0.62, 0.38, 0); g.add(asa);
  cil(g, branco, 0.95, 0.05, 0, -0.02, 0, 40);
  const liquido = cil(g, mat("#2b1608", { roughness: 0.2 }), 0.57, 0.04, 0, 0.5, 0);
  const crema = cil(g, mat("#d9a35a", { roughness: 0.55 }), 0.56, 0.12, 0, 0.52, 0);
  crema.scale.set(1, 0.01, 1); crema.visible = false;
  const fum = pontos(40, 0.4, false); g.add(fum.o);
  g.scale.setScalar(escala);
  return { g, liquido, crema, atualizarFumaca: (t: number, ativo: number, cor: [number, number, number]) => {
    for (let i = 0; i < fum.n; i++) { const f = (t * 0.45 + rnd(i)) % 1; fum.p.setXYZ(i, (rnd(i * 3) - 0.5) * 0.7 + Math.sin(f * 6 + i) * 0.1, 0.6 + f * 1.8, (rnd(i * 5) - 0.5) * 0.7); fum.c.setXYZ(i, cor[0] * (1 - f * 0.4), cor[1] * (1 - f * 0.4), cor[2] * (1 - f * 0.4)); }
    fum.m.opacity = 0.6 * ativo; fum.p.needsUpdate = fum.c.needsUpdate = true;
  } };
};

// Mola helicoidal de aço
const mola = (altura = 1.6, raio = 0.35, voltas = 8) => {
  class Helice extends THREE.Curve<THREE.Vector3> { getPoint(u: number, t = new THREE.Vector3()) { const a = u * voltas * Math.PI * 2; return t.set(Math.cos(a) * raio, (u - 0.5) * altura, Math.sin(a) * raio); } }
  const m = new THREE.Mesh(new THREE.TubeGeometry(new Helice(), voltas * 24, 0.055, 8, false), mat("#cfd5dd", { metalness: 0.95, roughness: 0.25 }));
  const g = new THREE.Group(); g.add(m); return g;
};

// Máquina de expresso moderna (corpo vermelho e cromo, bica com xícara embaixo)
const maquina = () => {
  const g = new THREE.Group();
  const cromo = mat("#d9dde4", { metalness: 1, roughness: 0.2 });
  caixa(g, mat("#b3202a", { roughness: 0.35 }), 4, 2.4, 2, 0, 1.6, -0.2);
  caixa(g, cromo, 4.1, 0.15, 2.1, 0, 2.85, -0.2);
  caixa(g, mat("#222833"), 4, 0.4, 2.2, 0, 0.2, 0);
  caixa(g, cromo, 3.4, 0.08, 1.6, 0, 0.42, 0.5);
  cil(g, cromo, 0.5, 0.5, 0, 1.4, 0.95);
  cil(g, mat("#2a2d33", { metalness: 0.8 }), 0.42, 0.25, 0, 1.05, 0.95);
  caixa(g, mat("#222"), 0.2, 0.2, 1.3, 0, 1.05, 1.6);
  const x = xicara(0.5); x.g.position.set(0, 0.46, 0.95); g.add(x.g);
  const man = manometro(0.4); man.g.position.set(-1.4, 2.0, 0.85); g.add(man.g); man.ponteiro(9);
  const painel = caixa(g, mat("#b3202a", { roughness: 0.35 }), 0.12, 2.0, 1.8, 2.05, 1.5, -0.2);
  return { g, painel, xic: x };
};

export const construirMundo = () => {
  const raiz = new THREE.Group();
  const cenas: THREE.Group[] = CENAS.map((_, k) => { const g = new THREE.Group(); g.position.x = X(k); raiz.add(g); return g; });
  const hemi = new THREE.HemisphereLight("#fff0dc", "#4a3a30", 1.2);
  const sol = new THREE.DirectionalLight("#fff2dc", 2.3);
  sol.castShadow = true;
  raiz.add(hemi, sol, sol.target);
  const pele = ["#f0c8a8", "#c98a5e", "#a86d48", "#e8b89a"];

  // Bar (parede, piso, balcão, prateleira com xícaras)
  const bar = (g: THREE.Group, parede: string, piso: string, balcao = true) => {
    caixa(g, mat(piso, { roughness: 0.8 }), 50, 0.2, 40, 0, -0.1, 0);
    caixa(g, mat(parede, { roughness: 0.9 }), 50, 16, 0.3, 0, 8, -7);
    for (let i = 0; i < 12; i++) caixa(g, mat(["#f7f3ea", "#c9a35a", "#7a5232", "#3f7a5a"][i % 4]), 0.5, 0.5 + rnd(i) * 0.4, 0.4, -9 + i * 1.6, 5.2, -6.6);
    caixa(g, mat("#5a3c24"), 20, 0.15, 0.7, 0, 4.9, -6.6);
    if (balcao) { caixa(g, mat("#6e4a2b"), 16, 1.4, 1.6, 0, 0.7, -2); caixa(g, mat("#8a6238"), 16.4, 0.12, 2.0, 0, 1.45, -2); }
  };

  // ---------- 0 e 15: bar de 1901 (cliente de careta, caldeira a vapor ao fundo) ----------
  const cena0 = (k: number) => {
    const g = cenas[k]; bar(g, "#8a5a3a", "#4a3626");
    const cobre = mat("#b8693a", { metalness: 0.8, roughness: 0.35 });
    const cald = new THREE.Group(); g.add(cald);
    cil(cald, cobre, 0.9, 2.0, 0, 1.0, 0); const domo = new THREE.Mesh(new THREE.SphereGeometry(0.9, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2), cobre); domo.position.y = 2.0; cald.add(domo);
    cil(cald, mat("#5a3c24"), 0.14, 1.0, 0, 3.2, 0, 12);
    cald.position.set(-4.5, 1.5, -2.2);
    const vapor = pontos(80, 0.7, false); vapor.o.position.set(-4.5, 4.8, -2.2); g.add(vapor.o);
    const barista = criarBoneco({ pele: pele[1], roupa: "#f2efe6", roupa2: "#8a8a8a", calca: "#3a3a44", chapeu: null, cabelo: "#2a1a10", bigode: "#2a1a10" });
    barista.raiz.position.set(-0.6, 0, -4.4); g.add(barista.raiz);
    const cliente = criarBoneco({ pele: pele[0], roupa: "#6d7fa8", calca: "#3d4049", chapeu: "fedora", corChapeu: "#6b5a46", gravata: "#a8505a" });
    cliente.raiz.position.set(0.9, 0, 0.4); g.add(cliente.raiz);
    const x = xicara(0.5); g.add(x.g);
    return { g, vapor, barista, cliente, x };
  };
  const c0 = cena0(0), c15 = cena0(15);

  // ---------- 1: caldeira a vapor e o manômetro de 1,5 bar ----------
  const g1 = cenas[1]; bar(g1, "#7a5a3a", "#4a3626", false);
  const cobre1 = mat("#b8693a", { metalness: 0.8, roughness: 0.35 });
  cil(g1, cobre1, 1.5, 3.2, -1.6, 1.6, 0); const domo1 = new THREE.Mesh(new THREE.SphereGeometry(1.5, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), cobre1); domo1.position.set(-1.6, 3.2, 0); g1.add(domo1);
  [0.7, 2.4].forEach((y) => cil(g1, mat("#8a4a28", { metalness: 0.9 }), 1.54, 0.14, -1.6, y, 0));
  cil(g1, mat("#5a3c24"), 0.2, 1.4, -1.6, 5.2, 0, 12);
  const man1 = manometro(1.1); man1.g.position.set(1.6, 2.8, 0.6); g1.add(man1.g);
  const vapor1 = pontos(120, 0.9, false); g1.add(vapor1.o);

  // ---------- 2: café queimado: xícara preta e cliente de careta ----------
  const g2 = cenas[2]; bar(g2, "#8a5a3a", "#4a3626");
  const x2 = xicara(1.7); x2.g.position.set(-1.8, 1.55, -1.5); g2.add(x2.g);
  const cli2 = criarBoneco({ pele: pele[0], roupa: "#a8505a", calca: "#3d4049", chapeu: "fedora", corChapeu: "#6b5a46" }); cli2.raiz.position.set(1.3, 0, 0.8); g2.add(cli2.raiz);
  const q2 = criarQuadro(1.8, 0.7, (c, W, H) => { c.fillStyle = "#222"; c.fillRect(0, 0, W, H); c.fillStyle = "#ff6a3a"; c.font = `bold ${H * 0.6}px Arial`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("QUEIMADO!", W / 2, H / 2); }, "#8a2b2b");
  q2.raiz.position.set(-1.8, 4.4, -1.5); g2.add(q2.raiz);

  // ---------- 3: Gaggia no seu bar de Milão ----------
  const g3 = cenas[3]; bar(g3, "#d9c9a8", "#6b5a46");
  const letreiro = criarQuadro(7, 1.6, (c, W, H) => { c.fillStyle = "#1f4a2e"; c.fillRect(0, 0, W, H); c.fillStyle = "#ffd23f"; c.font = `bold ${H * 0.5}px Arial`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("BAR · MILÃO", W / 2, H * 0.52); }, "#c9a35a");
  letreiro.raiz.position.set(0, 7.2, -6.6); g3.add(letreiro.raiz);
  const gaggia = () => criarBoneco({ pele: pele[3], roupa: "#f2efe6", roupa2: "#3a3a44", calca: "#3a3a44", cabelo: "#3a2a20", chapeu: "bone", corChapeu: "#f2efe6", bigode: "#3a2a20", gravata: "#a02a2a" });
  const gg3 = gaggia(); gg3.raiz.position.set(0, 0, 0.5); g3.add(gg3.raiz);
  const flag = criarQuadro(1.4, 0.9, (c, W, H) => { c.fillStyle = "#1f9b4a"; c.fillRect(0, 0, W / 3, H); c.fillStyle = "#f7f3ea"; c.fillRect(W / 3, 0, W / 3, H); c.fillStyle = "#d23a2a"; c.fillRect((W * 2) / 3, 0, W / 3, H); }, "#5a3c24");
  flag.raiz.position.set(-5, 6, -6.5); g3.add(flag.raiz);

  // ---------- 4: a mola e a ideia ----------
  const g4 = cenas[4]; bar(g4, "#7a8a7a", "#6b5a46", false);
  caixa(g4, mat("#7a5232"), 6, 0.3, 2.4, 0, 1.5, 0); [-2.6, 2.6].forEach((x) => caixa(g4, mat("#5a3c24"), 0.3, 1.5, 2.2, x, 0.75, 0));
  const mola4 = mola(1.5, 0.45, 8); mola4.position.set(0.8, 2.4, 0.3); g4.add(mola4);
  const gg4 = gaggia(); gg4.raiz.position.set(-1.8, 0, 1.2); g4.add(gg4.raiz);
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.35, 18, 14), new THREE.MeshBasicMaterial({ color: "#fff1a8" })); g4.add(lamp);

  // ---------- 5: a alavanca (Gaggia puxa, a mola empurra a água) ----------
  const g5 = cenas[5]; bar(g5, "#d9c9a8", "#6b5a46");
  const corpo5 = new THREE.Group(); corpo5.position.set(1.4, 1.5, -1.6); g5.add(corpo5);
  caixa(corpo5, mat("#c9ced6", { metalness: 0.9, roughness: 0.25 }), 2.2, 2.6, 1.6, 0, 1.5, 0);
  cil(corpo5, mat("#2a2d33", { metalness: 0.8 }), 0.4, 0.4, 0, 0.25, 0.9);
  const alavanca = new THREE.Group(); alavanca.position.set(0, 2.8, 0.2); corpo5.add(alavanca);
  caixa(alavanca, mat("#222", { metalness: 0.6 }), 0.2, 2.2, 0.2, 0, 1.1, 0); cil(alavanca, mat("#c8202c"), 0.18, 0.5, 0, 2.3, 0, 14);
  const mola5 = mola(1.5, 0.3, 7); mola5.position.set(-0.6, 3.9, 0.2); corpo5.add(mola5);
  const x5 = xicara(0.6); x5.g.position.set(1.4, 1.58, -0.7); g5.add(x5.g);
  const gg5 = gaggia(); gg5.raiz.position.set(-1.2, 0, -0.2); gg5.raiz.rotation.y = 0.6; g5.add(gg5.raiz);
  const gotas5 = pontos(60, 0.25, false); g5.add(gotas5.o);

  // ---------- 6: a crema ----------
  const g6 = cenas[6]; bar(g6, "#d9c9a8", "#6b5a46");
  const x6 = xicara(1.9); x6.g.position.set(-0.4, 1.55, -1.3); g6.add(x6.g);
  const cli6 = criarBoneco({ pele: pele[2], roupa: "#7a8a4a", calca: "#3d4049", chapeu: "bone", corChapeu: "#8a5a3a" }); cli6.raiz.position.set(2.4, 0, 1); g6.add(cli6.raiz);
  const brilhos6 = pontos(60, 0.22); g6.add(brilhos6.o);

  // ---------- 7: nove bar no manômetro, Gaggia sem entender ----------
  const g7 = cenas[7]; bar(g7, "#d9c9a8", "#6b5a46");
  const man7 = manometro(1.9); man7.g.position.set(-1.0, 3.4, -2.2); g7.add(man7.g);
  const gg7 = gaggia(); gg7.raiz.position.set(2.8, 0, 0.3); gg7.raiz.rotation.y = -0.4; g7.add(gg7.raiz);
  const interr = criarQuadro(1.2, 1.4, (c, W, H) => { c.fillStyle = "#12d6ff"; c.fillRect(0, 0, W, H); c.fillStyle = "#0b0d12"; c.font = `bold ${H * 0.9}px Arial`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("?", W / 2, H * 0.54); }, "#0b0d12");
  interr.raiz.position.set(2.8, 4.5, 0.3); g7.add(interr.raiz);

  // ---------- 8: abrir a máquina moderna ----------
  const g8 = cenas[8]; bar(g8, "#2a2f3a", "#3a3a40", false);
  const maq8 = maquina(); g8.add(maq8.g);

  // ---------- 9 e 10: por dentro (água quente, pó e pressão) ----------
  const dentro = (g: THREE.Group) => {
    g.add(new THREE.Mesh(new THREE.SphereGeometry(60, 24, 16), new THREE.MeshBasicMaterial({ color: "#14101c", side: THREE.BackSide })));
    const aco = mat("#aab2bd", { metalness: 0.9, roughness: 0.3, side: THREE.DoubleSide });
    caixa(g, mat("#1d2028"), 5.2, 3.2, 0.1, 0, 0, -1.3);
    caixa(g, aco, 0.15, 3.2, 2.6, -2.6, 0, 0); caixa(g, aco, 0.15, 3.2, 2.6, 2.6, 0, 0);
    caixa(g, aco, 5.2, 0.15, 2.6, 0, -1.6, 0);
    const po = new THREE.InstancedMesh(new THREE.SphereGeometry(0.075, 8, 6), mat("#4a2a14", { roughness: 0.9 }), 900); po.frustumCulled = false; g.add(po);
    const dd = new THREE.Object3D();
    for (let i = 0; i < 900; i++) { dd.position.set(-2.4 + rnd(i * 3) * 4.8, -1.45 + rnd(i * 7) * 1.5, -1.1 + rnd(i * 11) * 2.1); dd.scale.setScalar(0.7 + rnd(i * 13) * 0.8); dd.updateMatrix(); po.setMatrixAt(i, dd.matrix); }
    const agua = pontos(600, 0.2); g.add(agua.o);
    return { agua };
  };
  const g9 = cenas[9], d9 = dentro(g9);
  const term = new THREE.Group(); g9.add(term); term.position.set(-4.2, 1.2, 0);
  term.add(new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 3.4, 16), new THREE.MeshStandardMaterial({ color: "#ffffff", transparent: true, opacity: 0.35 })));
  const merc = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 1, 14), new THREE.MeshBasicMaterial({ color: "#ff3b2a" })); term.add(merc);
  const bulbo = new THREE.Mesh(new THREE.SphereGeometry(0.34, 16, 12), new THREE.MeshBasicMaterial({ color: "#ff3b2a" })); bulbo.position.y = -1.8; term.add(bulbo);
  const g10 = cenas[10], d10 = dentro(g10);
  const pistao = new THREE.Group(); g10.add(pistao);
  caixa(pistao, mat("#c8202c", { metalness: 0.5 }), 5.0, 0.35, 2.4, 0, 0, 0);
  const setas = Array.from({ length: 9 }, (_, i) => { const s = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.5, 14), new THREE.MeshBasicMaterial({ color: "#ffd23f" })); s.rotation.z = Math.PI; s.position.set(-2.2 + i * 0.55, 0.55, 0.9); pistao.add(s); return s; });

  // ---------- 11: o óleo vira crema ----------
  const g11 = cenas[11]; bar(g11, "#2a2f3a", "#3a3a40", false);
  const cesta11 = new THREE.Group(); cesta11.position.set(0, 4.6, -1.0); g11.add(cesta11);
  cil(cesta11, mat("#aab2bd", { metalness: 0.9, roughness: 0.3 }), 1.4, 0.4, 0, 0, 0); cil(cesta11, mat("#4a2a14"), 1.25, 0.1, 0, 0.22, 0);
  const x11 = xicara(1.7); x11.g.position.set(0, 1.55, -1.0); g11.add(x11.g);
  const fio = pontos(120, 0.3, false); g11.add(fio.o);

  // ---------- 12: Faema 1961: a bomba elétrica no lugar da mola ----------
  const g12 = cenas[12]; bar(g12, "#cfd6e0", "#7a7f88", false);
  const cal = criarQuadro(3, 3.4, (c, W, H) => { c.fillStyle = "#fbf7ee"; c.fillRect(0, 0, W, H); c.fillStyle = "#d23a2a"; c.fillRect(0, 0, W, H * 0.22); c.fillStyle = "#fff"; c.font = `bold ${H * 0.13}px Arial`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("FAEMA", W / 2, H * 0.11); c.fillStyle = "#1a1a1a"; c.font = `bold ${H * 0.4}px Arial`; c.fillText("1961", W / 2, H * 0.6); }, "#3a2a1a");
  cal.raiz.position.set(-3.0, 4.6, -1.5); g12.add(cal.raiz);
  const bomba = new THREE.Group(); bomba.position.set(2.2, 1.7, 0.0); g12.add(bomba);
  cil(bomba, mat("#3b6bff", { metalness: 0.6, roughness: 0.35 }), 0.9, 1.6, 0, 0, 0, 36).rotation.z = Math.PI / 2;
  const helice = new THREE.Group(); bomba.add(helice); helice.position.x = 1.0;
  for (let i = 0; i < 3; i++) { const p = caixa(helice, mat("#d9dde4", { metalness: 1, roughness: 0.2 }), 0.08, 1.4, 0.3, 0, 0, 0); p.rotation.x = i * 2.094; }
  const man12 = manometro(0.9); man12.g.position.set(2.2, 4.1, 0.2); g12.add(man12.g); man12.ponteiro(9);
  const molaVelha = mola(1.3, 0.3, 7); molaVelha.position.set(-0.4, 0.4, 2.0); molaVelha.rotation.z = Math.PI / 2; g12.add(molaVelha);

  // ---------- 13: bares do mundo: fileira de máquinas e gente ----------
  const g13 = cenas[13]; bar(g13, "#3a2f2a", "#4a3626", false);
  const maq13 = [-6, -2, 2, 6].map((x) => { const m = maquina(); m.g.scale.setScalar(0.62); m.g.position.set(x, 0, -2.6); g13.add(m.g); return m; });
  ["#1f9b4a", "#d23a2a", "#3b6bff", "#ffd23f"].forEach((c, i) => { const q = criarQuadro(1.4, 0.9, (g, W, H) => { g.fillStyle = c; g.fillRect(0, 0, W, H); }, "#222"); q.raiz.position.set(-6 + i * 4, 4.6, -2.6); g13.add(q.raiz); });
  const multi = criarMultidao(18, ["#6d7fa8", "#a8505a", "#7a8a4a", "#c9a46a", "#8a5a3a", "#5a6a8a"], pele); g13.add(multi.raiz);

  // ---------- 14: o acaso (um dado rolando) e o Gaggia dando de ombros ----------
  const g14 = cenas[14]; bar(g14, "#d9c9a8", "#6b5a46", false);
  const faces = [1, 6, 2, 5, 3, 4].map((n) => {
    const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d")!;
    g.fillStyle = "#fbf7ee"; g.fillRect(0, 0, 256, 256); g.strokeStyle = "#ccc"; g.lineWidth = 8; g.strokeRect(4, 4, 248, 248); g.fillStyle = "#1a1a1a";
    const P: Record<number, number[][]> = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };
    P[n].forEach(([a, b]) => { g.beginPath(); g.arc(128 + a * 62, 128 + b * 62, 20, 0, 7); g.fill(); });
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; return new THREE.MeshStandardMaterial({ map: tx, roughness: 0.4 });
  });
  const dado = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.2, 2.2), faces); g14.add(dado);
  const gg14 = gaggia(); gg14.raiz.position.set(3.4, 0, 0.8); gg14.raiz.rotation.y = -0.5; g14.add(gg14.raiz);

  aplicarVisual3d(raiz, { alvo: [0, 1.5, 0], sol: [-12, 20, 14], area: 22 });

  // ================= animação =================
  const atualizar = (t: number, cam: THREE.Camera) => {
    const k = cenaEm(t);
    cenas.forEach((g, i) => { g.visible = i === k; });
    const ox = X(k);
    sol.target.position.set(ox, 1, 0); sol.position.set(ox - 12, 20, 14);
    const escuro = k >= 8 && k <= 11;
    hemi.intensity = escuro ? 0.8 : 1.2; sol.intensity = escuro ? 1.6 : 2.3;
    void cam;
    const u = t - CENAS[k];

    // ---- bar de 1901 (0 e 15 iguais): cliente prova e faz careta ----
    if (k === 0 || k === 15) {
      const c = k === 0 ? c0 : c15;
      c.cliente.aplicar({ t, bracoD: -1.2, abreD: 0.15, emocao: "tosse", olharY: 0.1, boca: 0 });
      c.barista.aplicar({ t, bracoE: -0.4, abreE: 0.5, emocao: "feliz", boca: k === 0 ? fala(t) * 0.4 : 0 });
      c.x.g.position.set(1.15, 1.45, 1.3);
      c.x.atualizarFumaca(t, 0.6, [0.4, 0.4, 0.4]);
      for (let i = 0; i < c.vapor.n; i++) { const f = (t * 0.5 + rnd(i)) % 1; c.vapor.p.setXYZ(i, Math.sin(f * 5 + i) * 0.2, f * 2.4, (rnd(i * 5) - 0.5) * 0.4); const v = 0.85 - f * 0.4; c.vapor.c.setXYZ(i, v, v, v); }
      c.vapor.m.opacity = 0.5; c.vapor.p.needsUpdate = c.vapor.c.needsUpdate = true;
    }
    if (k === 1) {
      man1.ponteiro(1.5 + Math.sin(t * 30) * 0.12 * liso(u, 0, 0.6));
      for (let i = 0; i < vapor1.n; i++) { const f = (t * 0.6 + rnd(i)) % 1; vapor1.p.setXYZ(i, -1.6 + Math.sin(f * 6 + i) * 0.4, 6.0 + f * 3, (rnd(i * 5) - 0.5) * 0.8); const v = 0.8 - f * 0.4; vapor1.c.setXYZ(i, v, v, v); }
      vapor1.m.opacity = 0.55; vapor1.p.needsUpdate = vapor1.c.needsUpdate = true;
    }
    if (k === 2) {
      x2.atualizarFumaca(t, 1, [0.25, 0.22, 0.2]);
      const prova = liso(u, 1.0, 1.4);
      cli2.aplicar({ t, bracoD: -1.2 * prova, emocao: u > 1.2 ? "tosse" : "neutro", olharX: -0.3, boca: 0 });
    }
    if (k === 3) {
      gg3.aplicar({ t, bracoD: -2.5 * janela(u, 0.4, 0.7, 1.5, 1.8), abreD: 0.4, emocao: u > 1.9 ? "pensando" : "feliz", olharX: 0, boca: fala(t) * 0.6 });
      flag.raiz.rotation.z = Math.sin(t * 3) * 0.08;
    }
    if (k === 4) {
      const ideia = liso(u, 1.3, 1.6);
      gg4.aplicar({ t, bracoD: -1.0 * ideia - 0.2, abreD: 0.3, emocao: ideia > 0.5 ? "surpreso" : "pensando", olharX: 0.3, olharY: ideia * 0.5, boca: fala(t) * 0.4 });
      mola4.rotation.y = t * 0.9; mola4.scale.y = 1 + 0.18 * Math.sin(t * 3);
      lamp.visible = ideia > 0.05; lamp.position.set(-1.8, 3.9 + Math.sin(t * 4) * 0.08, 1.2); lamp.scale.setScalar(ideia * (1 + 0.08 * Math.sin(t * 9)));
    }
    if (k === 5) {
      const puxa = liso(u, 0.7, 1.7);
      alavanca.rotation.x = 0.1 - puxa * 1.0;
      mola5.scale.y = 1.15 - 0.45 * puxa;
      gg5.aplicar({ t, bracoD: -1.5 - puxa * 0.6, bracoE: -0.5, abreD: 0.4, emocao: puxa > 0.5 ? "feliz" : "pensando", olharX: -0.3, boca: fala(t) * 0.3 });
      const agua = liso(u, 1.6, 1.9);
      x5.liquido.position.y = 0.2 + 0.3 * liso(u, 1.8, 3.2);
      for (let i = 0; i < gotas5.n; i++) { const f = (t * 1.4 + rnd(i)) % 1; gotas5.p.setXYZ(i, agua > 0.05 ? 1.4 + (rnd(i * 3) - 0.5) * 0.08 : 0, agua > 0.05 ? 3.0 - f * 1.5 : -50, agua > 0.05 ? -0.7 : 0); gotas5.c.setXYZ(i, 0.35, 0.2, 0.08); }
      gotas5.p.needsUpdate = gotas5.c.needsUpdate = true; gotas5.m.opacity = 0.9;
    }
    if (k === 6) {
      const cre = liso(u, 0.4, 1.7);
      x6.crema.visible = cre > 0.02; x6.crema.scale.set(1, Math.max(0.01, cre), 1); x6.crema.position.y = 0.5 + 0.06 * cre;
      x6.atualizarFumaca(t, 0.5, [0.8, 0.7, 0.55]);
      cli6.aplicar({ t, emocao: u > 1.5 ? "surpreso" : "neutro", olharX: -0.4, boca: 0 });
      for (let i = 0; i < brilhos6.n; i++) { const f = (t * 0.8 + rnd(i)) % 1; brilhos6.p.setXYZ(i, -0.4 + (rnd(i * 3) - 0.5) * 3.4, 3.0 + f * 1.6, -1.3 + (rnd(i * 5) - 0.5) * 2); brilhos6.c.setXYZ(i, 1, 0.8, 0.35); }
      brilhos6.m.opacity = 0.85 * liso(u, 1.2, 1.8); brilhos6.p.needsUpdate = brilhos6.c.needsUpdate = true;
    }
    if (k === 7) {
      man7.ponteiro(9 * liso(u, 0.3, 1.5) + Math.sin(t * 25) * 0.1 * liso(u, 1.5, 1.7));
      gg7.aplicar({ t, bracoD: -2.8 * liso(u, 1.6, 2.0), abreD: 0.2, emocao: "pensando", olharX: -0.6, olharY: 0.3, boca: 0 });
      interr.raiz.visible = u > 1.6; interr.raiz.position.y = 4.5 + Math.sin(t * 4) * 0.1; interr.raiz.scale.setScalar(Math.max(0.01, liso(u, 1.6, 1.9)));
    }
    if (k === 8) {
      const abre = liso(u, 0.9, 1.7);
      maq8.painel.rotation.y = -abre * 1.5; maq8.painel.position.set(2.05 + abre * 0.9, 1.5, -0.2 + abre * 0.9);
      maq8.g.rotation.y = -0.45 + 0.1 * u;
    }
    if (k === 9) {
      const quente = liso(u, 0.2, 1.4);
      merc.scale.y = 0.4 + 2.4 * quente; merc.position.y = -1.8 + merc.scale.y * 0.5;
      const cai = liso(u, 1.6, 2.0);
      for (let i = 0; i < d9.agua.n; i++) { const f = (t * 0.9 + rnd(i)) % 1; d9.agua.p.setXYZ(i, -2.3 + rnd(i * 3) * 4.6, cai > 0.05 ? 2.2 - f * 3.4 : -50, -1.0 + rnd(i * 5) * 2.0); d9.agua.c.setXYZ(i, 0.4, 0.75 + 0.2 * (1 - f), 1.0); }
      d9.agua.p.needsUpdate = d9.agua.c.needsUpdate = true;
    }
    if (k === 10) {
      const prensa = liso(u, 0.1, 1.2);
      pistao.position.set(0, 3.0 - 1.1 * prensa, 0);
      setas.forEach((s, i) => { const on = liso(u, 1.0 + i * 0.28, 1.2 + i * 0.28); s.visible = on > 0.1; s.scale.setScalar(Math.max(0.01, on * (1 + 0.12 * Math.sin(t * 9 + i)))); });
      const forca = liso(u, 1.0, 3.6);
      for (let i = 0; i < d10.agua.n; i++) { const f = (t * (0.5 + 1.8 * forca) + rnd(i)) % 1; d10.agua.p.setXYZ(i, -2.3 + rnd(i * 3) * 4.6, prensa > 0.9 ? 1.7 - f * 3.4 : -50, -1.0 + rnd(i * 5) * 2.0); d10.agua.c.setXYZ(i, 0.4, 0.75, 1.0); }
      d10.agua.p.needsUpdate = d10.agua.c.needsUpdate = true;
    }
    if (k === 11) {
      const cre = liso(u, 0.8, 3.0);
      x11.crema.visible = cre > 0.02; x11.crema.scale.set(1, Math.max(0.01, cre), 1); x11.crema.position.y = 0.5 + 0.06 * cre;
      for (let i = 0; i < fio.n; i++) { const f = (t * 1.3 + rnd(i)) % 1; fio.p.setXYZ(i, (rnd(i * 3) - 0.5) * 0.06, 4.2 - f * 2.6, -0.4); fio.c.setXYZ(i, 0.85, 0.55, 0.15); }
      fio.m.opacity = 0.95; fio.p.needsUpdate = fio.c.needsUpdate = true;
    }
    if (k === 12) {
      helice.rotation.x = t * 14;
      man12.ponteiro(9 + Math.sin(t * 20) * 0.12);
      molaVelha.visible = u < 2.3; molaVelha.position.y = 0.4 + 0.5 * liso(u, 1.2, 2.2);
    }
    if (k === 13) {
      maq13.forEach((m, i) => m.xic.atualizarFumaca(t + i, 0.7, [0.85, 0.8, 0.7]));
      multi.atualizar((i) => [-7 + (i % 9) * 1.8 + rnd(i) * 0.6, 1.5 + Math.floor(i / 9) * 1.8, (rnd(i * 5) - 0.5) * 0.5, Math.abs(Math.sin(t * 5 + i)) * 0.06, 0]);
    }
    if (k === 14) {
      const rola = 1 - liso(u, 0, 1.3);
      dado.position.set(-1.6 - rola * 3.0, 1.1 + Math.abs(Math.sin(u * 7)) * rola * 1.4, 0);
      dado.rotation.set(rola * 9.4, rola * 7.1, rola * 4.2);
      gg14.aplicar({ t, bracoD: -0.9, bracoE: -0.9, abreD: 0.9, abreE: 0.9, emocao: "feliz", boca: fala(t) * 0.6 });
    }
  };
  return { raiz, atualizar };
};
