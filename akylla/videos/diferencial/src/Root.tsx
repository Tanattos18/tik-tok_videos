import { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, Composition, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useFrame, useThree } from "@react-three/fiber";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { fazerCamera, cortesDe, type Cena, type K } from "../../../base/camera";
import { janela, liso, pchip, quando } from "../../../base/mat";
import { aplicarVisual3d, compositor3d, focar } from "../../../base/visual3d";
import { Audios, Escuro } from "../../../base/ui";
import { Assinatura, Capa, Etiqueta, Numero, LegendaCurta, blocosCurtos, fundoEstudio, type Et, type Palavra } from "../../../base/tela";
import { criarCarro, criarRoda } from "../../../base/biblioteca/carro";
import transcript from "../public/transcript.json";

// Diferencial por dentro. Dois mundos: A = carro numa rotatória (o carro fica parado na origem e o chão gira em volta
// do centro da curva), B = diferencial em corte, com o eixo na vertical da tela (1 unidade ≈ 10 cm).
// Todo movimento deriva do tempo: ângulo do chão, de cada roda, da gaiola, dos satélites e dos planetários.
const DURACAO = 90;
const palavras = transcript as Palavra[];
const blocos = blocosCurtos(palavras);
const LINHAS = [0.2, 4.31, 8.38, 12.31, 17.49, 20.87, 25.59, 29.63, 34.45, 39.17, 42.61, 46.97, 50.52, 55.93, 58.8, 62.86, 68.89, 73.32, 79.21, 84.98];
const L = (i: number) => LINHAS[i];
const P = (w: string, linha: number) => quando(palavras, w, L(linha) - 0.05);
const T = {
  fora0: P("fora", 0),
  dentro0: P("dentro", 0),
  terco: P("terço", 2),
  dif: P("diferencial", 3),
  pinhao5: P("pinhão", 5),
  coroa: P("coroa", 5),
  gaiola: P("gaiola", 6),
  sat6: P("satélites", 6),
  laterais: P("laterais", 7),
  carona: P("carona", 8),
  girar: P("girar", 11),
  devagar: P("devagar", 12),
  depressa: P("depressa", 12),
  gelo: P("gelo", 15),
  patina: P("patina", 15),
  auto: P("autoblocantes", 16),
  sat18: P("satélites", 18),
  plan: P("planetários", 18),
};

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

// ---------- Mundo A: carro na curva ----------
const RC = 45; // raio da curva até o meio do eixo traseiro
const BIT = 7.4; // meia bitola
const ENT = 13; // meio entre-eixos
const RODA = 3.1;
const C0 = V(-RC, 0, ENT); // centro da curva
const VCAR = 22;
const PSI = VCAR / RC; // rad/s do carro em volta do centro
const wRoda = (x: number, z: number) => (PSI * Math.hypot(x - C0.x, z - C0.z)) / RODA; // rad/s de cada roda
const ESTER = Math.atan(2 * ENT / RC);

// ---------- Mundo B: diferencial ----------
const WC = 1.8; // rad/s da gaiola
const dif = pchip(
  [0, L(10) + 0.5, L(10) + 3.4, T.gelo - 0.2, T.patina + 1.2, T.auto + 0.2, T.auto + 3.0, L(17) + 0.4, DURACAO],
  [0, 0, 0.5, 0.5, 1, 1, 0.12, 0.5, 0.5],
);
const DT = 1 / 60;
const NT = Math.ceil(DURACAO / DT) + 2;
const tabD = (() => {
  const a = new Float32Array(NT);
  for (let i = 1; i < NT; i++) a[i] = a[i - 1] + WC * dif(i * DT) * DT;
  return a;
})();
const delta = (t: number) => {
  const x = Math.max(0, t) / DT;
  const i = Math.min(NT - 2, Math.floor(x));
  return tabD[i] + (tabD[i + 1] - tabD[i]) * (x - i);
};

// ---------- Câmera ----------
const k = (t: number, a: [number, number, number], d: number, az: number, el: number, fov = 38): K => {
  const A = (az * Math.PI) / 180;
  const E = (el * Math.PI) / 180;
  return [t, a[0] + d * Math.cos(E) * Math.sin(A), a[1] + d * Math.sin(E), a[2] + d * Math.cos(E) * Math.cos(A), a[0], a[1], a[2], fov];
};
const CB = V(300, 0, 0);
// ponto do diferencial (x do eixo, y, z locais) -> mundo (o eixo vira o y da tela: x local -> y, y local -> -x)
const bw = (x: number, y: number, z: number): [number, number, number] => [CB.x - y, CB.y + x, CB.z + z];
const CENAS: Cena[] = [
  {
    cena: 1,
    ks: [
      k(0, [0, 3, -4], 105, 162, 20),
      k(L(1), [0, 3, -2], 100, 128, 24),
      k(L(2) - 0.6, [-14, 0, 0], 140, 100, 70),
      k(L(2) + 1.5, [-14, 0, 0], 140, 90, 82),
      k(L(3), [-14, 0, 0], 135, 90, 82),
    ],
  },
  { cena: 2, ks: [k(L(3), [0, 4, 9], 44, 28, 14), k(T.dif + 1.5, [0, 3.5, 7], 36, 50, 18), k(L(4), [0, 3, 3], 56, 80, 20)] },
  {
    cena: 3,
    ks: [
      k(L(4), bw(0, 8, -14), 46, 150, 12),
      k(L(5), bw(0, 7, -9), 30, 120, 14),
      k(T.coroa, bw(0, 4.5, 0), 44, 100, 32),
      k(L(6), bw(0, 0, 0), 40, 80, 18),
      k(T.sat6, bw(0, 0, 0), 26, 15, 3),
      k(L(7), bw(0, 0, 0), 24, 8, 3),
      k(T.laterais, bw(0, 2.5, 0), 22, 0, 2),
      k(L(8), bw(0, 0, 0), 70, 55, 6),
      k(L(8) + 2, bw(0, 0, 0), 96, 52, 3),
      k(L(10) + 3, bw(0, 0, 0), 96, 52, 3),
      k(T.girar - 0.3, bw(0, 0, 0), 30, 10, 3),
      k(T.girar + 1.2, bw(0, 0, 0), 22, 0, 2),
      k(L(12), bw(0, 0, 0), 96, 52, 3),
      k(L(13) - 0.5, bw(0, 0, 0), 96, 52, 3),
      k(L(13) + 0.8, bw(0, 0, 0), 34, 15, 3),
      k(L(14), bw(0, 0, 0), 38, 20, 3),
    ],
  },
  { cena: 4, ks: [k(L(14), [0, 3, 0], 110, -150, 16), k(L(15), [0, 3, 0], 100, -125, 16)] },
  { cena: 5, ks: [k(L(15), bw(0, 0, 0), 96, 52, 3), k(L(16), bw(0, 0, 0), 94, 62, 3), k(L(17), bw(0, 0, 0), 92, 70, 3)] },
  { cena: 6, ks: [k(L(17), [0, 3, 0], 110, 120, 26), k(L(18), [0, 3, 0], 100, 78, 20)] },
  {
    cena: 7,
    ks: [k(L(18), bw(0, 0, 0), 26, 12, 3), k(T.sat18 - 0.2, bw(0, 0, 0), 22, 4, 2), k(T.plan - 0.2, bw(0, 2.5, 0), 20, 0, 2), k(L(19), bw(0, 0, 0), 30, 6, 3)],
  },
  { cena: 8, ks: [k(L(19), [0, 3, -4], 105, 162, 20), k(DURACAO, [0, 3, -4], 100, 150, 20)] },
];
const estado0 = fazerCamera(CENAS);
const estado = (t: number) => estado0(t);
const mundoDe = (cena: number) => (cena === 3 || cena === 5 || cena === 7 ? "B" : "A");

// ---------- Materiais e ajudantes ----------
const MARCA = new THREE.Color("#3b6bff");
const CIANO = new THREE.Color("#12d6ff");
const mat = {
  aco: (c = "#c9ced6") => new THREE.MeshStandardMaterial({ color: c, metalness: 1, roughness: 0.28 }),
  metal: (c: string) => new THREE.MeshStandardMaterial({ color: c, metalness: 0.9, roughness: 0.32 }),
  plastico: (c: string, r = 0.5) => new THREE.MeshStandardMaterial({ color: c, metalness: 0, roughness: r }),
  luz: (c: string) => new THREE.MeshStandardMaterial({ color: c, emissive: new THREE.Color(c), emissiveIntensity: 1.2, roughness: 0.5 }),
};
const caixa = (w: number, h: number, d: number, m: THREE.Material, x = 0, y = 0, z = 0) => {
  const bx = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
  bx.position.set(x, y, z);
  return bx;
};
const cil = (r: number, h: number, m: THREE.Material, eixo: "x" | "y" | "z", x = 0, y = 0, z = 0, segs = 40, r2?: number) => {
  const cy = new THREE.Mesh(new THREE.CylinderGeometry(r2 ?? r, r, h, segs), m);
  if (eixo === "x") cy.rotation.z = Math.PI / 2;
  if (eixo === "z") cy.rotation.x = Math.PI / 2;
  cy.position.set(x, y, z);
  return cy;
};
const luzes = (g: THREE.Group, alvo: THREE.Vector3, area: number, roxo: THREE.Vector3, sol: [number, number, number] = [6, 11, 8]) => {
  const hemi = new THREE.HemisphereLight("#ffffff", "#2b2440", 1.0);
  const s = new THREE.DirectionalLight("#ffffff", 2.6);
  g.add(hemi, s);
  aplicarVisual3d(g, { sol: [alvo.x + sol[0], alvo.y + sol[1], alvo.z + sol[2]], alvo: [alvo.x, alvo.y, alvo.z], area, raioMax: 0.04 });
  const contra = new THREE.DirectionalLight("#7fb6ff", 2.2);
  contra.position.set(alvo.x - 6, alvo.y + 8, alvo.z - 12);
  contra.target.position.copy(alvo);
  const pl = new THREE.PointLight("#8b3dff", 6, area * 2.4, 1.5);
  pl.position.copy(roxo);
  g.add(contra, contra.target, pl);
};
const destacar = (lista: THREE.MeshStandardMaterial[], s: number) => {
  lista.forEach((x) => {
    x.emissive.copy(MARCA).lerp(CIANO, 0.4).multiplyScalar(0.55 * s);
    x.emissiveIntensity = 1;
  });
};

// ---------- Mundo A ----------
const construirA = () => {
  const g = new THREE.Group();
  const carro = criarCarro({ cor: "#2f5cff" });
  g.add(carro.g);
  // Chão que gira em volta do centro da curva
  const pivo = new THREE.Group();
  pivo.position.copy(C0);
  const chao = new THREE.Group();
  pivo.add(chao);
  const base = new THREE.Mesh(new THREE.CircleGeometry(420, 64), new THREE.MeshStandardMaterial({ color: "#14161e", roughness: 1 }));
  base.rotation.x = -Math.PI / 2;
  base.position.y = -0.05;
  chao.add(base);
  const asfalto = new THREE.Mesh(new THREE.RingGeometry(20, 70, 160, 1), new THREE.MeshStandardMaterial({ color: "#2a2d37", roughness: 0.92 }));
  asfalto.rotation.x = -Math.PI / 2;
  asfalto.position.y = 0.01;
  chao.add(asfalto);
  const anel = (r0: number, r1: number, m: THREE.Material, y: number) => {
    const a = new THREE.Mesh(new THREE.RingGeometry(r0, r1, 160, 1), m);
    a.rotation.x = -Math.PI / 2;
    a.position.y = y;
    chao.add(a);
  };
  const linha = new THREE.MeshStandardMaterial({ color: "#e9ecf5", roughness: 0.7 });
  anel(20.6, 21.2, linha, 0.02);
  anel(69.0, 69.6, linha, 0.02);
  // faixas radiais (dão a noção do chão passando) e tracejado central
  for (let i = 0; i < 48; i++) {
    const a = (i / 48) * Math.PI * 2;
    const f = caixa(0.5, 0.04, 6, linha.clone(), Math.cos(a) * RC, 0.03, Math.sin(a) * RC);
    f.rotation.y = -a;
    chao.add(f);
    const r = caixa(48, 0.03, 0.35, new THREE.MeshStandardMaterial({ color: "#3a3f4d", roughness: 0.9 }), Math.cos(a) * RC, 0.025, Math.sin(a) * RC);
    r.rotation.y = -a;
    chao.add(r);
  }
  // Marcas do caminho de cada roda traseira: pontos a cada 5 graus (espaçamento maior por fora)
  const mDentro = mat.luz("#12d6ff");
  const mFora = mat.luz("#8b3dff");
  anel(RC - BIT - 0.28, RC - BIT + 0.28, mDentro, 0.045);
  anel(RC + BIT - 0.28, RC + BIT + 0.28, mFora, 0.045);
  for (let i = 0; i < 72; i++) {
    const a = (i / 72) * Math.PI * 2;
    const d1 = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 0.12, 20), mDentro);
    d1.position.set(Math.cos(a) * (RC - BIT), 0.07, Math.sin(a) * (RC - BIT));
    const d2 = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 0.12, 20), mFora);
    d2.position.set(Math.cos(a) * (RC + BIT), 0.07, Math.sin(a) * (RC + BIT));
    chao.add(d1, d2);
  }
  // cones na borda de fora e postes na ilha de dentro (referências para o movimento)
  const laranja = new THREE.MeshStandardMaterial({ color: "#ff8a2a", roughness: 0.6 });
  for (let i = 0; i < 36; i++) {
    const a = (i / 36) * Math.PI * 2;
    const c1 = new THREE.Mesh(new THREE.ConeGeometry(1.5, 4, 20), laranja);
    c1.position.set(Math.cos(a) * 73, 2, Math.sin(a) * 73);
    const c2 = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 3, 16), new THREE.MeshStandardMaterial({ color: "#c9ced6", metalness: 0.6, roughness: 0.4 }));
    c2.position.set(Math.cos(a) * 17, 1.5, Math.sin(a) * 17);
    chao.add(c1, c2);
  }
  g.add(pivo);
  // Raio-X: eixo cardã, diferencial e eixo traseiro
  const raiox = new THREE.Group();
  const aco = mat.aco("#aeb4be");
  raiox.add(cil(1.0, 36, mat.metal("#ff8a2a"), "z", 0, RODA + 1.2, -3));
  raiox.add(cil(0.9, 2 * BIT, aco, "x", 0, RODA, ENT));
  const caixaDif = new THREE.Mesh(new THREE.SphereGeometry(3.3, 40, 28), new THREE.MeshStandardMaterial({ color: "#b8bec7", metalness: 0.8, roughness: 0.35 }));
  caixaDif.scale.set(1.15, 1, 1);
  caixaDif.position.set(0, RODA, ENT);
  raiox.add(caixaDif);
  raiox.add(caixa(9, 8, 9, mat.metal("#8b3dff"), 0, 5.5, -15)); // motor
  raiox.add(cil(2.6, 8, mat.aco("#d6dae2"), "z", 0, RODA + 1.6, -6)); // câmbio
  g.add(raiox);
  const mats: THREE.Material[] = [];
  carro.corpo.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    (Array.isArray(m.material) ? m.material : [m.material]).forEach((x) => {
      if (!mats.includes(x)) mats.push(x);
    });
  });
  mats.forEach((x) => ((x as THREE.Material & { _op?: number })._op = x.opacity));
  const luzGhost = new THREE.PointLight("#bcd4ff", 0, 60, 1.2);
  luzGhost.position.set(0, 12, 8);
  g.add(luzGhost);
  luzes(g, V(0, 4, 0), 62, V(-12, 6, 14), [14, 22, 12]);
  return { g, carro, pivo, raiox, caixaDif, mats, ghost: false, luzGhost };
};

// ---------- Mundo B: diferencial ----------
const dentesBisel = (m: THREE.Material, n = 12) => {
  const g = new THREE.Group();
  g.add(cil(1.8, 2.4, m, "y", 0, 3.4, 0, 48, 3.9));
  g.add(cil(3.5, 0.4, mat.aco("#7d838e"), "y", 0, 4.8, 0, 48));
  g.add(cil(1.3, 1.2, mat.aco("#e8ebf2"), "y", 0, 5.3, 0, 24));
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    g.add(cil(0.35, 0.5, mat.aco("#e8ebf2"), "y", Math.cos(a) * 2.5, 5.1, Math.sin(a) * 2.5, 12));
  }
  for (let i = 0; i < n; i++) {
    const p = new THREE.Group();
    p.rotation.y = (i / n) * Math.PI * 2;
    const t = caixa(0.6, 3.2, 0.75, m, 3.15, 3.4, 0);
    t.rotation.z = -Math.PI / 4;
    p.add(t);
    g.add(p);
  }
  return g;
};
const construirB = () => {
  const g = new THREE.Group(); // em CB, sem rotação (luzes ficam aqui)
  const raiz = new THREE.Group(); // eixo local x -> y da tela
  raiz.rotation.z = Math.PI / 2;
  g.add(raiz);
  const mCoroa = mat.aco("#c9ced6");
  const mPinhao = mat.metal("#ff8a2a");
  const mSat = mat.metal("#ffc53d");
  const mPlanE = mat.metal("#12d6ff");
  const mPlanD = mat.metal("#8b3dff");
  const mGaiola = new THREE.MeshPhysicalMaterial({ color: "#9fc4ff", transparent: true, opacity: 0.2, roughness: 0.15, side: THREE.DoubleSide, depthWrite: false });
  const mFixo = mat.aco("#e8ebf2");

  // Gaiola + coroa + satélites (giram com a gaiola)
  const gaiola = new THREE.Group();
  raiz.add(gaiola);
  gaiola.add(cil(6.6, 12.4, mGaiola, "x", 0, 0, 0, 56));
  [-6.2, 6.2].forEach((x) => {
    const aro = new THREE.Mesh(new THREE.TorusGeometry(6.6, 0.5, 14, 56), mat.aco("#aeb4be"));
    aro.rotation.y = Math.PI / 2;
    aro.position.x = x;
    gaiola.add(aro);
  });
  const sh = new THREE.Shape();
  sh.absarc(0, 0, 12.5, 0, Math.PI * 2, false);
  const furo = new THREE.Path();
  furo.absarc(0, 0, 6.4, 0, Math.PI * 2, true);
  sh.holes.push(furo);
  const disco = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 2, bevelEnabled: false, curveSegments: 72 }), mCoroa);
  disco.rotation.y = Math.PI / 2;
  disco.position.x = 3.5;
  gaiola.add(disco);
  for (let i = 0; i < 40; i++) {
    const a = (i / 40) * Math.PI * 2;
    const d = caixa(1.3, 2.6, 0.85, mCoroa, 6.15, Math.cos(a) * 10.8, Math.sin(a) * 10.8);
    d.rotation.x = a;
    gaiola.add(d);
  }
  gaiola.add(cil(0.6, 9.6, mFixo, "y", 0, 0, 0, 24)); // pino cruzado
  const satT = new THREE.Group();
  const satB = new THREE.Group();
  const gT = dentesBisel(mSat);
  const gB = dentesBisel(mSat);
  satT.add(gT);
  satB.add(gB);
  satB.rotation.x = Math.PI;
  gaiola.add(satT, satB);

  // Planetários (cada um preso a um semi-eixo e a uma roda)
  const planE = new THREE.Group();
  const planD = new THREE.Group();
  const gPE = dentesBisel(mPlanE);
  const gPD = dentesBisel(mPlanD);
  const eixoE = cil(1.0, 17.2, mFixo, "y", 0, 13.4, 0, 28);
  const eixoD = cil(1.0, 17.2, mFixo, "y", 0, 13.4, 0, 28);
  const marcaE = caixa(0.35, 12, 0.35, mat.luz("#ffffff"), 1.05, 12.5, 0);
  const marcaD = caixa(0.35, 12, 0.35, mat.luz("#ffffff"), 1.05, 12.5, 0);
  gPE.add(eixoE, marcaE);
  gPD.add(eixoD, marcaD);
  planE.add(gPE);
  planD.add(gPD);
  planE.rotation.z = Math.PI / 2; // local +y -> -x (esquerda)
  planD.rotation.z = -Math.PI / 2; // local +y -> +x (direita)
  raiz.add(planE, planD);

  // Rodas nas pontas
  const rodaE = criarRoda({ raio: RODA, lado: -1 });
  const rodaD = criarRoda({ raio: RODA, lado: 1 });
  rodaE.g.scale.setScalar(1.9);
  rodaD.g.scale.setScalar(1.9);
  rodaE.g.position.set(-25.5, 0, 0);
  rodaD.g.position.set(25.5, 0, 0);
  raiz.add(rodaE.g, rodaD.g);
  // "Chão" (fica do lado -x da tela): gelo sob a roda direita, asfalto sob a esquerda
  const gelo = caixa(9, 0.4, 16, new THREE.MeshPhysicalMaterial({ color: "#bfe6ff", roughness: 0.08, metalness: 0.1, transparent: true, opacity: 0.6, clearcoat: 1 }), 0, 0, 0);
  gelo.position.set(25.5, RODA * 1.9 + 0.2, 0);
  const asf = caixa(9, 0.4, 16, new THREE.MeshStandardMaterial({ color: "#2a2d37", roughness: 0.95 }), 0, 0, 0);
  asf.position.set(-25.5, RODA * 1.9 + 0.2, 0);
  raiz.add(gelo, asf);

  // Pinhão e eixo de transmissão
  const pinhao = new THREE.Group();
  pinhao.position.set(9.0, 0, -10.8);
  pinhao.add(cil(2.6, 3.2, mPinhao, "z", 0, 0, 0, 40));
  for (let i = 0; i < 11; i++) {
    const a = (i / 11) * Math.PI * 2;
    const t = caixa(0.6, 0.8, 3.2, mPinhao, Math.cos(a) * 3.0, Math.sin(a) * 3.0, 0);
    t.rotation.z = a;
    pinhao.add(t);
  }
  pinhao.add(cil(1.7, 5, mPinhao, "z", 0, 0, -4));
  pinhao.add(cil(1.3, 34, mat.metal("#ffb066"), "z", 0, 0, -23));
  pinhao.add(caixa(0.4, 0.4, 24, mat.luz("#ffffff"), 0, 1.35, -22));
  raiz.add(pinhao);
  const mancal = caixa(6, 6, 3, mat.aco("#8d939e"), 9, 0, -15.5);
  raiz.add(mancal);

  const destaque = {
    pinhao: [mPinhao],
    coroa: [mCoroa],
    gaiola: [mGaiola as unknown as THREE.MeshStandardMaterial],
    sat: [mSat],
    plan: [mPlanE, mPlanD],
  };
  luzes(g, V(0, 0, 0), 48, V(-14, 4, 14), [10, 16, 14]);
  const luzE = new THREE.PointLight("#bcd4ff", 10, 40, 1.5);
  luzE.position.set(-10, 6, 14);
  g.add(luzE);
  return { g, gaiola, satT, satB, gT, gB, planE, planD, gPE, gPD, rodaE, rodaD, pinhao, gelo, asf, destaque };
};

const construir = (gl: THREE.WebGLRenderer) => {
  const pm = new THREE.PMREMGenerator(gl);
  const ambiente = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  const raiz = new THREE.Group();
  const A = construirA();
  const B = construirB();
  B.g.position.copy(CB);
  raiz.add(A.g, B.g);
  const cupula = new THREE.Mesh(new THREE.SphereGeometry(900, 48, 24), new THREE.MeshBasicMaterial({ map: fundoEstudio(), side: THREE.BackSide, fog: false, toneMapped: false }));
  raiz.add(cupula);
  const nevoa = new THREE.Fog("#141833", 200, 520);
  return { raiz, A, B, ambiente, nevoa };
};
type Mundo = ReturnType<typeof construir>;

const atualizarA = (w: Mundo["A"], t: number, cena: number) => {
  const c = w.carro;
  w.pivo.rotation.y = -PSI * t;
  c.rodas.forEach((r, i) => {
    const x = (i % 2 === 0 ? -1 : 1) * BIT;
    const z = i < 2 ? -ENT : ENT;
    r.gira.rotation.x = -wRoda(x, z) * t;
    r.g.rotation.y = i < 2 ? ESTER : 0;
  });
  c.mFreio.emissiveIntensity = 0;
  // raio-X: carroceria fica quase transparente
  const fantasma = cena === 2 ? janela(t, L(3) + 0.1, L(3) + 0.9, L(4) - 0.6, L(4) - 0.05) : 0;
  const ligar = fantasma > 0.001;
  w.raiox.visible = ligar;
  const op = 1 - 0.9 * fantasma;
  const mudou = ligar !== w.ghost;
  if (mudou) {
    w.ghost = ligar;
    w.mats.forEach((x) => {
      x.transparent = ligar;
      x.depthWrite = !ligar;
      x.needsUpdate = true;
    });
  }
  if (ligar || mudou) w.mats.forEach((x) => (x.opacity = ((x as THREE.Material & { _op?: number })._op ?? 1) * (ligar ? op : 1)));
  const pulso = janela(t, T.dif - 0.1, T.dif + 0.3, T.dif + 2.2, T.dif + 2.6);
  const m = w.caixaDif.material as THREE.MeshStandardMaterial;
  m.emissive.copy(MARCA).lerp(CIANO, 0.4).multiplyScalar(0.7 * pulso);
  m.emissiveIntensity = 1;
  w.luzGhost.intensity = 30 * fantasma;
};

const atualizarB = (w: Mundo["B"], t: number) => {
  const phiC = WC * t;
  const d = delta(t);
  const phiR = phiC + d; // roda direita (de fora)
  const phiL = phiC - d; // roda esquerda (de dentro)
  w.gaiola.rotation.x = -phiC;
  w.gT.rotation.y = d;
  w.gB.rotation.y = d;
  w.gPD.rotation.y = -phiR;
  w.gPE.rotation.y = phiL;
  w.rodaD.gira.rotation.x = -phiR;
  w.rodaE.gira.rotation.x = -phiL;
  w.pinhao.rotation.z = 3.5 * phiC;
  const gelo = liso(t, T.gelo - 0.4, T.gelo + 0.3) * (1 - liso(t, L(17) - 0.3, L(17)));
  w.gelo.visible = gelo > 0.01;
  w.asf.visible = gelo > 0.01;
  const D = w.destaque;
  const hl = (a: number, b: number) => janela(t, a, a + 0.35, b - 0.5, b);
  destacar(D.pinhao, hl(T.pinhao5, T.pinhao5 + 2.0));
  destacar(D.coroa, hl(T.coroa, T.coroa + 2.2));
  destacar(D.gaiola, hl(T.gaiola, T.gaiola + 1.8));
  destacar(D.sat, Math.max(hl(T.sat6, T.sat6 + 2.2), hl(T.girar, T.girar + 2.0), hl(T.sat18, T.sat18 + 1.6)));
  destacar(D.plan, Math.max(hl(T.laterais, T.laterais + 2.4), hl(T.plan, T.plan + 2.2)));
};

const atualizar = (w: Mundo, t: number, cena: number) => {
  const m = mundoDe(cena);
  w.A.g.visible = m === "A";
  w.B.g.visible = m === "B";
  if (m === "A") atualizarA(w.A, t, cena);
  else atualizarB(w.B, t);
};

const Cena3D: React.FC<{ t: number }> = ({ t }) => {
  const { gl, scene, camera: cam, size } = useThree();
  const w = useMemo(() => construir(gl), [gl]);
  const composer = useMemo(() => {
    const c0 = compositor3d(gl, scene, cam, size, 0.36);
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = 0.95;
    scene.environment = w.ambiente;
    return c0;
  }, [gl, scene, cam, size, w]);
  scene.environmentIntensity = 0.5;
  const e = estado(t);
  scene.fog = mundoDe(e.cena) === "A" ? w.nevoa : null;
  const pc = cam as THREE.PerspectiveCamera;
  pc.position.copy(e.p);
  pc.up.copy(e.up);
  pc.fov = e.fov;
  pc.near = 0.05;
  pc.far = 1800;
  pc.lookAt(e.l);
  pc.updateProjectionMatrix();
  atualizar(w, t, e.cena);
  focar(composer, e.p.distanceTo(e.l));
  useFrame(() => composer.render(), 1);
  return <primitive object={w.raiz} />;
};

const ETIQUETAS: Et[] = [
  [T.fora0, T.dentro0 - 0.05, "roda de fora", () => [BIT, 6.4, -ENT]],
  [T.dentro0, L(1) + 0.6, "roda de dentro", () => [-BIT, 6.4, -ENT]],
  [T.dif + 0.05, T.dif + 2.6, "diferencial", () => [0, 6.8, ENT]],
  [T.pinhao5 + 0.05, T.pinhao5 + 2.0, "pinhão", () => bw(9, 0, -10.8)],
  [T.coroa + 0.05, T.coroa + 2.3, "coroa", () => bw(5, 12, 0)],
  [T.gaiola + 0.05, T.gaiola + 1.7, "gaiola", () => bw(-5.5, 0, 6)],
  [T.sat6 + 0.05, T.sat6 + 2.3, "satélites", () => bw(0, 4.2, 0)],
  [T.laterais + 0.05, T.laterais + 2.4, "planetário", () => bw(4.2, 0, 0)],
  [T.carona + 0.6, T.carona + 2.6, "satélite parado", () => bw(0, 4.2, 0)],
  [T.girar + 0.05, T.girar + 2.0, "satélite girando", () => bw(0, 4.2, 0)],
  [T.devagar + 0.05, T.devagar + 1.8, "mais devagar", () => bw(-25.5, 0, 0)],
  [T.depressa + 0.05, T.depressa + 1.8, "mais depressa", () => bw(25.5, 0, 0)],
  [T.patina + 0.05, T.patina + 2.0, "patina", () => bw(25.5, 0, 0)],
  [T.auto + 0.05, T.auto + 2.4, "autoblocante", () => bw(0, 0, 0)],
  [T.sat18 + 0.05, T.sat18 + 1.4, "satélites", () => bw(0, 4.2, 0)],
  [T.plan + 0.05, T.plan + 2.0, "planetários", () => bw(4.2, 0, 0)],
];

const Video: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  const e = estado(t);
  return (
    <AbsoluteFill style={{ background: "#0b0d12" }}>
      <ThreeCanvas width={width} height={height} style={{ position: "absolute" }} shadows gl={{ antialias: true }}>
        <Cena3D t={t} />
      </ThreeCanvas>
      <Capa t={t} ate={3.2} a="RODA DE FORA" b="GIRA MAIS" />
      <Etiqueta t={t} lista={ETIQUETAS} cam={e} />
      <Numero t={t} de={T.terco - 0.1} ate={L(3) - 0.15} valor="+1/3" unidade="de caminho na roda de fora" />
      <Assinatura t={t} de={DURACAO - 1.5} a="O DIFERENCIAL" />
      <LegendaCurta t={t} blocos={blocos} />
      <Escuro t={t} cortes={cortesDe(CENAS)} fim={DURACAO + 1} />
      <Audios volume={0.24} />
    </AbsoluteFill>
  );
};
export const RemotionRoot: React.FC = () => <Composition id="Video" component={Video} durationInFrames={Math.round(DURACAO * 30)} fps={30} width={1080} height={1920} />;
