import * as THREE from "three";
import { criarBoneco, criarQuadro } from "../../../../akylla/base/kit/boneco3d";
import { criarCarro } from "../../../../akylla/base/biblioteca/carro";
import { liso } from "../../../../akylla/base/mat";
import { aplicarVisual3d } from "../../../../akylla/base/visual3d";
import { CENAS, cenaEm } from "./tempo";

// Lesma do Oiapoque ao Chuí: 17 cenas (cada uma num grupo em x = 400·k). Tudo deriva de t.
export const X = (k: number) => k * 400;
const mat = (cor: string, o: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color: cor, roughness: 0.6, ...o });
const caixa = (pai: THREE.Object3D, m: THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number) => {
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = true; b.receiveShadow = true; pai.add(b); return b;
};
const rnd = (s: number) => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const placa = (w: number, h: number, linhas: [string, number, string][], fundo: string, moldura = "#2a2d35") => criarQuadro(w, h, (g, W, H) => {
  g.fillStyle = fundo; g.fillRect(0, 0, W, H); g.textAlign = "center";
  linhas.forEach(([txt, y, cor], i) => { g.fillStyle = cor; g.font = `bold ${W * (i === 0 ? 0.16 : 0.1)}px sans-serif`; g.fillText(txt, W / 2, H * y); });
}, moldura);
const arvore = (g: THREE.Object3D, x: number, z: number, s = 1, cor = "#3f9a4a") => {
  caixa(g, mat("#6b4a2b"), 0.3 * s, 1.6 * s, 0.3 * s, x, 0.8 * s, z);
  const c = new THREE.Mesh(new THREE.SphereGeometry(1.1 * s, 14, 10), mat(cor)); c.position.set(x, 2.2 * s, z); c.castShadow = true; g.add(c);
  const c2 = new THREE.Mesh(new THREE.SphereGeometry(0.8 * s, 12, 9), mat(cor)); c2.position.set(x + 0.6 * s, 2.9 * s, z); c2.castShadow = true; g.add(c2);
};

// Lesma original: corpo alongado (cabeça em +x), manto escuro, dois tentáculos com olhos, rastro de baba
const criarLesma = () => {
  const g = new THREE.Group();
  const corpo = new THREE.Group(); g.add(corpo);
  const mCorpo = mat("#e9a64f", { roughness: 0.35 }), mManto = mat("#a8541c", { roughness: 0.4 });
  const seg = (r: number, x: number, sy: number, m: THREE.Material) => { const s = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 14), m); s.scale.set(1.5, sy, 1); s.position.set(x, r * sy, 0); s.castShadow = true; corpo.add(s); return s; };
  seg(0.38, -0.7, 0.8, mCorpo); seg(0.46, -0.1, 0.9, mCorpo); seg(0.4, 0.55, 0.85, mCorpo); seg(0.3, 1.05, 0.8, mCorpo);
  const manto = new THREE.Mesh(new THREE.SphereGeometry(0.5, 18, 14), mManto); manto.scale.set(1.5, 0.75, 1.0); manto.position.set(0.05, 0.62, 0); manto.castShadow = true; corpo.add(manto);
  const pe = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.05, 0.62), mat("#f4d28a", { roughness: 0.5 })); pe.position.set(0.15, 0.03, 0); corpo.add(pe);
  const tent = [-1, 1].map((s) => {
    const t = new THREE.Group(); t.position.set(1.15, 0.5, s * 0.14); corpo.add(t);
    const h = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 0.62, 8), mCorpo); h.position.y = 0.31; t.add(h);
    const o = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 10), mat("#ffffff", { roughness: 0.2 })); o.position.y = 0.64; t.add(o);
    const p = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 6), mat("#141018")); p.position.set(0.05, 0.65, 0); t.add(p);
    return t;
  });
  const baba = new THREE.Mesh(new THREE.BoxGeometry(1, 0.02, 0.4), new THREE.MeshStandardMaterial({ color: "#f2f8ff", roughness: 0.1, transparent: true, opacity: 0.55 })); baba.position.y = 0.012; baba.receiveShadow = true; g.add(baba);
  // `comp`: comprimento do rastro atrás da lesma; `ondas`: quanto ela estica ao andar; `encolhe` 0..1: se recolhe
  const aplicar = (t: number, comp: number, ondas = 1, encolhe = 0) => {
    const e = Math.sin(t * 3.2) * 0.07 * ondas;
    corpo.scale.set(1 + e - 0.35 * encolhe, 1 - e * 0.5 + 0.2 * encolhe, 1 + 0.15 * encolhe);
    tent.forEach((tt, i) => { tt.rotation.z = -0.12 + 0.12 * Math.sin(t * 2.1 + i * 1.7) - 0.9 * encolhe; tt.rotation.x = (i ? 0.25 : -0.25) + 0.08 * Math.sin(t * 1.7 + i); });
    baba.scale.x = Math.max(0.001, comp); baba.position.x = -1.2 - comp / 2; baba.visible = comp > 0.05;
  };
  aplicar(0, 0);
  return { raiz: g, aplicar };
};

const TITO = { pele: "#b9805a", roupa: "#2f7fd0", roupa2: "#ffd23f", calca: "#2a3a6a", cabelo: "#2a1a12" };
const PESSOA = { pele: "#d9a074", roupa: "#d9342b", roupa2: "#ffffff", calca: "#3a3f4a", cabelo: "#5a3a22" };

export const construirMundo = () => {
  const raiz = new THREE.Group();
  const cenas: THREE.Group[] = CENAS.map((_, k) => { const g = new THREE.Group(); g.position.x = X(k); raiz.add(g); return g; });
  const hemi = new THREE.HemisphereLight("#e6f0ff", "#5a6a50", 1.4);
  const sol = new THREE.DirectionalLight("#fff4e0", 2.6); sol.castShadow = true;
  raiz.add(hemi, sol, sol.target);
  const chao = (k: number, cor: string, w = 120, d = 120) => { const m = caixa(cenas[k], mat(cor, { roughness: 0.95 }), w, 0.2, d, 0, -0.1, 0); m.castShadow = false; return cenas[k]; };
  const boneco = (k: number, look: object, x: number, z: number, ry = 0) => { const b = criarBoneco(look as never); b.raiz.position.set(x, 0, z); b.raiz.rotation.y = ry; cenas[k].add(b.raiz); return b; };
  const lesma = (k: number, s = 1) => { const l = criarLesma(); l.raiz.scale.setScalar(s); cenas[k].add(l.raiz); return l; };
  const mata = (k: number) => { chao(k, "#5aa84a"); for (let i = 0; i < 14; i++) arvore(cenas[k], -22 + i * 3.4 + rnd(i) * 1.5, -8 - rnd(i + 3) * 6, 1.3 + rnd(i + 1) * 0.8, i % 3 ? "#3f9a4a" : "#2f7f3a"); };

  // 0: Tito, 6 anos, na porta da escola
  chao(0, "#9fd68a");
  caixa(cenas[0], mat("#f2d9a0"), 14, 5, 0.6, 0, 2.5, -4.5); caixa(cenas[0], mat("#c0392b"), 14.4, 0.6, 1, 0, 5.2, -4.4); caixa(cenas[0], mat("#6b4a2b"), 1.8, 3, 0.2, 3.5, 1.5, -4.1);
  const escola = placa(3, 0.9, [["ESCOLA", 0.7, "#ffffff"]], "#2f7fd0", "#1d5fa8"); escola.raiz.position.set(-1.2, 3.1, -4.1); cenas[0].add(escola.raiz);
  const tito0 = boneco(0, { ...TITO, escala: 0.8 }, 0, 0, 0.25);
  caixa(tito0.raiz, mat("#ff8a2b"), 0.5, 0.7, 0.25, 0, 1.0, -0.4);
  [-5.5, 5.5].forEach((x) => arvore(cenas[0], x, -3, 1.2));
  // 1, 14, 15: floresta do Oiapoque; 1 tem a placa
  mata(1); mata(14); mata(15);
  const pOia = placa(3.6, 1.1, [["OIAPOQUE", 0.62, "#ffffff"], ["AMAPÁ", 0.9, "#ffd23f"]], "#1f7a3a", "#6b4a2b"); pOia.raiz.position.set(0.6, 2.3, -2.5); caixa(cenas[1], mat("#6b4a2b"), 0.2, 2.2, 0.2, 0.6, 1.1, -2.55); cenas[1].add(pOia.raiz);
  const les1 = lesma(1, 0.75), les14 = lesma(14, 0.75), les15 = lesma(15, 0.9);
  // 4 e 5: estrada (a pista corre para trás)
  const estrada = [4, 5].map((k) => {
    chao(k, "#7bbf6a"); caixa(cenas[k], mat("#3a3d44", { roughness: 0.9 }), 120, 0.1, 5, 0, 0.0, 0).castShadow = false;
    const faixas = new THREE.Group(); cenas[k].add(faixas);
    for (let i = -10; i < 10; i++) caixa(faixas, mat("#f4f0d8"), 2, 0.02, 0.2, i * 5, 0.07, 0).castShadow = false;
    const arv = new THREE.Group(); cenas[k].add(arv);
    for (let i = 0; i < 12; i++) arvore(arv, -30 + i * 5.4, -5 - rnd(i + k) * 3, 1.3);
    return { faixas, arv };
  });
  const carro = criarCarro({ cor: "#c8202c" }); carro.g.scale.setScalar(0.13); carro.g.rotation.y = -Math.PI / 2; carro.g.position.set(0, 0.05, 0); cenas[4].add(carro.g);
  const pessoa = boneco(5, PESSOA, 0, 0, Math.PI / 2);
  // 6 e 7: lesma de perto, régua e dia que passa
  chao(6, "#7a5c3a"); chao(7, "#7a5c3a");
  const les6 = lesma(6, 0.8), les7 = lesma(7, 0.75);
  const regua = new THREE.Group(); regua.position.set(0, 0, -1.6); cenas[6].add(regua);
  for (let i = -10; i < 10; i++) { const c = caixa(regua, mat(i % 2 ? "#ffd23f" : "#ffffff"), 0.5, 0.08, 0.35, i * 0.5, 0.04, 0); c.castShadow = false; }
  const astro = new THREE.Mesh(new THREE.SphereGeometry(0.9, 20, 14), new THREE.MeshBasicMaterial({ color: "#ffd23f" })); cenas[7].add(astro);
  const lua = new THREE.Mesh(new THREE.SphereGeometry(0.7, 20, 14), new THREE.MeshBasicMaterial({ color: "#eef2ff" })); cenas[7].add(lua);
  // 11: chegada ao Chuí
  chao(11, "#a3d46f");
  const pChui = placa(3.4, 1.1, [["CHUÍ", 0.62, "#ffffff"], ["RS", 0.9, "#ffd23f"]], "#1f4f9a", "#6b4a2b"); pChui.raiz.position.set(0.3, 3.6, -3); caixa(cenas[11], mat("#6b4a2b"), 0.2, 3.2, 0.2, 0.3, 1.6, -3.05); cenas[11].add(pChui.raiz);
  const les11 = lesma(11);
  const tito16 = boneco(11, { ...TITO, escala: 1.0, roupa: "#2a9d5a" }, 1.2, 0.6, -0.5);
  // 12: lesma numa folha; 13: foge do sol debaixo da folha
  chao(12, "#5aa84a"); chao(13, "#5aa84a");
  const folha = (k: number) => { const f = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 12), mat("#3f9a4a", { roughness: 0.5 })); f.scale.set(2.8, 0.12, 1.8); f.castShadow = true; cenas[k].add(f); return f; };
  folha(12).position.set(0, 0.15, 0);
  const les12 = lesma(12); les12.raiz.position.y = 0.25;
  const les13 = lesma(13);
  const folha13 = folha(13);
  const sol13 = new THREE.Mesh(new THREE.SphereGeometry(1.6, 24, 16), new THREE.MeshBasicMaterial({ color: "#fff1a0" })); sol13.position.set(-4, 7, -4); cenas[13].add(sol13);
  // 16: Tito pensando
  chao(16, "#a3d46f");
  const tito16b = boneco(16, { ...TITO, escala: 1.0, roupa: "#2a9d5a" }, 0, 0, 0.2);
  const interr = placa(1.8, 1.8, [["?", 0.78, "#ffd23f"]], "#1f4f9a", "#6b4a2b"); interr.raiz.position.set(2.4, 3.2, -1); cenas[16].add(interr.raiz);
  [2, 3, 8, 9, 10].forEach((k) => chao(k, "#cfe8c0"));

  aplicarVisual3d(raiz, { alvo: [0, 1.5, 0], sol: [-12, 20, 14], area: 40 });
  const atualizar = (t: number, _cam: THREE.Camera) => {
    const k = cenaEm(t); const ox = X(k); const u = t - CENAS[k];
    cenas.forEach((g, i) => { g.visible = i === k; });
    sol.target.position.set(ox, 1, 0); sol.position.set(ox - 12, 20, 14);
    const resp = { t };
    if (k === 0) tito0.aplicar({ ...resp, emocao: "feliz", bracoD: -2.4 + 0.5 * Math.sin(t * 7), olharX: 0.3 });
    if (k === 1) { les1.raiz.position.set(-0.7 + 0.2 * u, 0, 1); les1.aplicar(t, 1 + u * 0.6); }
    if (k === 4) {
      estrada[0].faixas.position.x = -((t * 22) % 5); estrada[0].arv.position.x = -((t * 14) % 5.4);
      carro.g.rotation.z = 0.01 * Math.sin(t * 20); carro.g.position.y = 0.05 + 0.01 * Math.sin(t * 25);
    }
    if (k === 5) {
      estrada[1].faixas.position.x = -((t * 2.6) % 5); estrada[1].arv.position.x = -((t * 1.6) % 5.4);
      pessoa.aplicar({ ...resp, andar: 1.1, fase: t * 7, emocao: "neutro" });
    }
    if (k === 6) { les6.raiz.position.set(-0.4 + 0.08 * u, 0, 0); les6.aplicar(t, 0.5 + u * 0.2, 1.4); regua.position.x = -0.12 * u; }
    if (k === 7) {
      les7.raiz.position.set(-0.9 + 0.3 * u, 0, 0); les7.aplicar(t, 1 + u * 0.5, 1.4);
      const a = Math.PI * (u / 2.6); astro.position.set(Math.cos(a) * -5, 2 + Math.sin(a) * 6, -6); astro.visible = u < 1.3;
      lua.position.set(Math.cos(a) * -5, 2 + Math.sin(a) * 6, -6); lua.visible = u >= 1.3; // dia vira noite
    }
    if (k === 11) {
      const x = -4 + 3.4 * liso(u, 0, 1.6); les11.raiz.position.set(x, 0, 0.6); les11.aplicar(t, 4 * liso(u, 0, 1.6), 1.4 * (1 - liso(u, 1.4, 1.7)));
      tito16.aplicar({ ...resp, emocao: "feliz", bracoD: -2.5 + 0.4 * Math.sin(t * 6), pulo: u > 1.7 ? Math.max(0, Math.sin((u - 1.7) * 7)) * 0.15 : 0, olharX: -0.4 });
    }
    if (k === 12) les12.aplicar(t, 0, 1.2);
    if (k === 13) {
      folha13.position.set(0, 3.2 - 3.0 * liso(u, 1.0, 2.0), 0); les13.raiz.position.set(0, 0, 0); les13.aplicar(t, 0, 1, liso(u, 0.9, 1.8));
      sol13.scale.setScalar(1 + 0.05 * Math.sin(t * 3));
    }
    if (k === 14) { les14.raiz.position.set(-0.7 + 0.2 * u, 0, 1); les14.aplicar(t, 1 + u * 0.6); }
    if (k === 15) { les15.raiz.position.set(-0.6 + 0.15 * u, 0, 0.6); les15.aplicar(t, 2, 1); }
    if (k === 16) tito16b.aplicar({ ...resp, emocao: "pensando", olharX: 0.5, olharY: 0.5, bracoD: -1.4 });
  };
  return { raiz, atualizar };
};
