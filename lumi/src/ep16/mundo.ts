import * as THREE from "three";
import { janela, liso } from "../mat";
import { construirCenario, gradienteRadial, rnd } from "../ep2/cenario";
import { altura } from "../tempo";
import { ELOA, LUMI, MIGUEL, criarPessoa, type Visual } from "../turma/pessoa";
import { aplicarVisual3d } from "../turma/visual3d";
import {
  ARCA_Z, BASE, C, CAMINHADA, CONTAGEM, DX, DY, F, FA, MESA, MF, NCASAIS, SAIDA, TD, TEMPOS, VOOS, YB, agua, andando, arcaY, arco, batidaDe, boca, cabine, chuvaI, construcao,
  coragemMiguel, emMusica, encanto, entra, falando, festaB, folhaOliveira, gestos, lendo, luzLanterna, martelo, medoMiguel, medoTurma, musicaEm, naBiblia, naHistoria, noConves, pf, pos,
  tempestade, type Q,
} from "./tempo";

type V3 = [number, number, number];

// EP 16 ("Lumi na Bíblia"): quintal da turma + a arca de Noé (Gênesis 6 a 9), no mesmo mundo, longe um do outro.
// A arca é um grupo em x = DX; só um dos dois lugares fica visível por vez.


export const construirMundo = () => {
  const tudo = new THREE.Group();
  const { raiz: quintal, cena, geo } = construirCenario({ livre: [[-8, 44, -16, 9]] });
  tudo.add(quintal);
  const { casa: tc, ar, ch, arA: _arA, chA } = TEMPOS;
  void _arA;
  void tc;

  // ---------- Céu (um só, com dia, noite e amanhecer) ----------
  const ceu = new THREE.Group();
  ceu.renderOrder = -10;
  tudo.add(ceu);
  const uCeu = { uNoite: { value: 0 }, uAurora: { value: 0 }, uDeserto: { value: 0 } };
  ceu.add(new THREE.Mesh(new THREE.SphereGeometry(600, 32, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, depthTest: false, fog: false, uniforms: uCeu,
    vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
    fragmentShader: `varying vec3 vP; uniform float uNoite; uniform float uAurora; uniform float uDeserto;
      float h(vec3 p){ return fract(sin(dot(p, vec3(12.9898,78.233,45.164))) * 43758.5453); }
      void main(){ float y = clamp(vP.y,-0.1,1.0);
        vec3 alto = vec3(0.1,0.34,0.84), medio = vec3(0.32,0.6,0.98), baixo = mix(vec3(0.8,0.9,1.0), vec3(0.98,0.9,0.74), uDeserto);
        vec3 c = mix(baixo, medio, smoothstep(0.0,0.2,y)); c = mix(c, alto, smoothstep(0.18,0.7,y));
        vec3 n = mix(vec3(0.5,0.54,0.6), vec3(0.28,0.31,0.38), smoothstep(0.0,0.6,y));
        vec3 st = vec3(0.0);
        n += st;
        vec3 a = mix(vec3(1.0,0.62,0.36), vec3(0.42,0.5,0.86), smoothstep(0.0,0.45,y));
        c = mix(c, a, uAurora);
        c = mix(c, n, uNoite);
        gl_FragColor = vec4(c,1.0); }`,
  })));


  // ---------- Peças ----------
  const mats = new Map<number, THREE.Material>();
  const cor = (c: number) => { if (!mats.has(c)) mats.set(c, new THREE.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: 0.12 })); return mats.get(c)!; };
  const geos = new Map<string, THREE.BoxGeometry>();
  const caixaG = (w: number, h: number, d: number) => { const k = `${w}|${h}|${d}`; if (!geos.has(k)) geos.set(k, new THREE.BoxGeometry(w, h, d)); return geos.get(k)!; };
  // Peça com geometria do tamanho real (fica bem arredondada pelo visual 3D)
  const bloco = (pai: THREE.Object3D, c: number | THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number) => {
    const m = new THREE.Mesh(caixaG(w, h, d), typeof c === "number" ? cor(c) : c);
    m.position.set(x, y, z);
    pai.add(m);
    return m;
  };
  // Peça escalável (animada): geometria unitária
  const peca = (pai: THREE.Object3D, c: number | THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number) => {
    const m = new THREE.Mesh(geo, typeof c === "number" ? cor(c) : c);
    m.scale.set(w, h, d);
    m.position.set(x, y, z);
    pai.add(m);
    return m;
  };
  const yH = YB;

  // ================= QUINTAL =================
  bloco(quintal, 0x9fdc6a, 24, 0.05, 9, 26, yH + 0.03, 0.4);
  const casaG = new THREE.Group();
  bloco(casaG, 0xffe6b0, 9, 5.4, 6, 0, 2.7, 0);
  bloco(casaG, 0x46a6ff, 1.6, 3, 0.1, 0, 1.5, 3.02);
  for (const wx of [-2.8, 2.8]) { bloco(casaG, 0xffffff, 1.7, 1.5, 0.08, wx, 3.1, 3.02); bloco(casaG, 0x9fd8ff, 1.4, 1.2, 0.1, wx, 3.1, 3.04); bloco(casaG, 0xff74b8, 1.9, 0.2, 0.3, wx, 2.3, 3.1); }
  const telhado = bloco(casaG, 0xe24a3a, 6.6, 6.6, 6.6, 0, 5.4, 0);
  telhado.rotation.z = Math.PI / 4;
  casaG.position.set(30, altura(30, -15), -15);
  quintal.add(casaG);
  // Mesinha de blocos com a Bíblia
  const mesa = new THREE.Group();
  mesa.position.set(MESA.x, yH, MESA.z);
  quintal.add(mesa);
  bloco(mesa, 0xc8843a, 1.8, 0.9, 1.2, 0, 0.45, 0);
  bloco(mesa, 0xa86a2a, 1.9, 0.12, 1.3, 0, 0.94, 0);
  const biblia = new THREE.Group();
  biblia.position.set(0, 1.02, 0);
  mesa.add(biblia);
  const capa = 0x6a1f2a;
  const paginaM = new THREE.MeshLambertMaterial({ color: 0xfff6dc, emissive: 0xffd88a, emissiveIntensity: 0.1 });
  const folhaE = new THREE.Group(), folhaD = new THREE.Group();
  biblia.add(folhaE, folhaD);
  bloco(folhaE, capa, 0.62, 0.05, 0.86, -0.31, 0, 0); bloco(folhaE, paginaM, 0.56, 0.06, 0.8, -0.3, 0.05, 0);
  bloco(folhaD, capa, 0.62, 0.05, 0.86, 0.31, 0, 0); bloco(folhaD, paginaM, 0.56, 0.06, 0.8, 0.3, 0.05, 0);
  bloco(folhaD, 0xffd84a, 0.12, 0.02, 0.12, 0.3, 0.09, 0.2); // marcador
  const brilhoPag = new THREE.Sprite(new THREE.SpriteMaterial({ map: gradienteRadial("rgba(255,240,190,1)", "rgba(255,210,120,.5)"), depthWrite: false, transparent: true, blending: THREE.AdditiveBlending }));
  brilhoPag.position.set(0, 0.5, 0);
  brilhoPag.visible = false; // sprite + GTAO vira retângulo preto (PROCESSO, armadilhas)
  biblia.add(brilhoPag);
  const luzPag = new THREE.PointLight(0xffd27a, 0, 9, 1.6);
  luzPag.position.set(0, 1.2, 0.6);
  biblia.add(luzPag);
  aplicarVisual3d(quintal, { alvo: [BASE.x + 2, 4, 1], sol: [BASE.x - 26, 30, 10], area: 26 });
  // ================= A ARCA =================
  const cenaB = new THREE.Group();
  cenaB.position.set(DX, DY, 0);
  tudo.add(cenaB);
  const hemiD = new THREE.HemisphereLight(0xfff6e0, 0x7a8a5a, 1.6);
  const solD = new THREE.DirectionalLight(0xfff3d8, 2.6);
  cenaB.add(hemiD, solD);
  const grama = 0x7cc65a, grama2 = 0x6ab84c;
  bloco(cenaB, grama, 1000, 2, 800, 0, -1, -250);
  bloco(cenaB, 0xc9a46a, 170, 0.06, 5.2, 0, 0.03, -12.2); // caminho dos bichos
  bloco(cenaB, 0xb8935a, 14, 0.06, 6, 0, 0.04, -14.5);   // chão batido ao pé da rampa
  // Colinas verdes e as montanhas de Ararate (com neve) ao longe
  for (let k = 0; k < 30; k++) {
    const x = -330 + k * 23 + rnd(k) * 10, h = 8 + rnd(k * 3) * 16, w = 40 + rnd(k * 5) * 30;
    bloco(cenaB, k % 2 ? grama : grama2, w, h, w * 0.7, x, h / 2 - 1, -150 - rnd(k * 7) * 40);
  }
  for (let k = 0; k < 16; k++) {
    const x = -330 + k * 42 + rnd(k * 2) * 14, h = 55 + rnd(k * 4) * 55, w = 46 + rnd(k * 6) * 22;
    for (let s = 0; s < 5; s++) bloco(cenaB, s === 4 ? 0xffffff : [0x8a8f9c, 0x7a8090, 0x6c7284, 0x9aa0ae][s], w * (1 - s * 0.2), h / 5, w * 0.6 * (1 - s * 0.2), x, (h / 5) * (s + 0.5) - 1, -330 - rnd(k) * 40);
  }
  // Árvores e flores
  const arvore = (x: number, z: number, s: number) => {
    const g = new THREE.Group();
    bloco(g, 0x7a4e2a, 0.9, 3.2, 0.9, 0, 1.6, 0);
    bloco(g, 0x3fae5a, 4.2, 3.4, 4.2, 0, 4.6, 0);
    bloco(g, 0x4dbf68, 3.0, 2.4, 3.0, 0, 6.8, 0);
    g.position.set(x, 0, z); g.scale.setScalar(s);
    cenaB.add(g);
  };
  for (let k = 0; k < 46; k++) {
    const lado = k % 2 ? 1 : -1;
    const x = lado * (46 + rnd(k * 1.7) * 150), z = 6 - rnd(k * 2.9) * 150;
    arvore(x, z, 0.9 + rnd(k) * 0.7);
  }
  for (let k = 0; k < 90; k++) {
    const x = (rnd(k * 2.2) - 0.5) * 140, z = 8 - rnd(k * 3.7) * 18;
    if (Math.abs(z + 12) < 3.5) continue;
    bloco(cenaB, 0x2f8a3a, 0.12, 0.5, 0.12, x, 0.25, z);
    bloco(cenaB, [0xff5fa2, 0xffd23f, 0xffffff, 0xb566ff][k % 4], 0.4, 0.4, 0.4, x, 0.65, z);
  }

  // ---------- A arca: três andares, porta ao lado, janela no alto (Gênesis 6:14-16) ----------
  const arcaG = new THREE.Group();
  arcaG.position.set(0, 0, ARCA_Z);
  cenaB.add(arcaG);
  const madeira = [0xa8743c, 0x9a6a3a, 0xb07e44, 0x8f6032];
  for (let a = 0; a < 2; a++) for (let r = 0; r < 4; r++) bloco(arcaG, madeira[(r + a) % 4], 56, 1, 16, 0, a * 4 + r + 0.5, 0);
  const andar3 = new THREE.Group();
  andar3.position.y = 8;
  arcaG.add(andar3);
  for (let r = 0; r < 4; r++) bloco(andar3, madeira[(r + 2) % 4], 56, 1, 16, 0, r + 0.5, 0);
  for (const s of [-1, 1]) { // proa e popa levantadas
    bloco(arcaG, 0x8a5a2e, 3, 12, 14, s * 29.5, 6, 0);
    bloco(arcaG, 0x7a4a24, 3, 8, 9, s * 32, 9, 0);
    bloco(arcaG, 0x6a3f1f, 2.4, 3, 5, s * 34, 12.2, 0);
  }
  for (let k = 0; k < 15; k++) for (const s of [-1, 1]) bloco(arcaG, 0x6a4222, 0.5, 8, 0.3, -28 + k * 4, 4, s * 8.05); // costelas
  bloco(arcaG, 0xd9b06a, 5, 5.8, 0.2, 0, 2.9, 8.08); // batente da porta
  const porta = bloco(arcaG, 0x2a1a10, 4, 5.2, 0.3, 0, 2.6, 8.15);
  for (let k = 0; k < 8; k++) bloco(arcaG, 0x2a1a10, 1.3, 1.1, 0.2, -24 + k * 6.6 + (k > 3 ? 4 : 0), 6.2, 8.1); // janelas do 2º andar
  const cabineG = new THREE.Group();
  cabineG.position.y = 12;
  arcaG.add(cabineG);
  bloco(cabineG, 0xb88a52, 24, 4, 9, 0, 2, 0);
  bloco(cabineG, 0x2a1a10, 2.2, 1.6, 0.25, -6, 2.4, 4.55); // a janela no alto
  bloco(cabineG, 0xd9b06a, 3, 0.3, 0.9, -6, 1.5, 4.85);    // parapeito, onde a pomba pousa
  const telhadoA = bloco(cabineG, 0x7a3a22, 24, 6.6, 6.6, 0, 3.4, 0);
  telhadoA.rotation.x = Math.PI / 4;
  // Rampa até a porta
  const rampa = bloco(cenaB, 0xb88a52, 5, 0.4, 11.2, 0, 2.1, -17.2);
  rampa.rotation.x = Math.atan2(4.2, 10);
  const RZ0 = -12, RZ1 = -22; // pé da rampa e porta (z local)

  // ---------- Os bichos, de dois em dois ----------
  type Animal = { g: THREE.Group; pernas: THREE.Mesh[]; s: number };
  const bichos = (tipo: number): Animal => {
    const g = new THREE.Group();
    const pernas: THREE.Mesh[] = [];
    const perna = (c: number, w: number, h: number, x: number, z: number, topo: number) => {
      const m = bloco(g, c, w, h, w, x, topo - h / 2, z);
      m.geometry = m.geometry.clone();
      m.geometry.translate(0, -h / 2, 0); // pivô no quadril
      m.position.y = topo;
      pernas.push(m);
    };
    let s = 1;
    if (tipo === 0) { // elefante
      const c = 0x9aa3ad;
      bloco(g, c, 2.4, 2.2, 3.6, 0, 2.4, 0); bloco(g, c, 1.7, 1.7, 1.5, 0, 3.0, 2.3); bloco(g, 0x8a939d, 0.7, 2.0, 0.7, 0, 1.9, 3.3);
      for (const x of [-1.3, 1.3]) bloco(g, 0x8a939d, 0.25, 1.5, 1.2, x * 0.95 + (x > 0 ? 0.2 : -0.2), 3.3, 2.0);
      bloco(g, 0xffffff, 0.2, 0.2, 0.9, -0.5, 2.5, 3.2); bloco(g, 0xffffff, 0.2, 0.2, 0.9, 0.5, 2.5, 3.2);
      for (const [x, z] of [[-0.8, -1.2], [0.8, -1.2], [-0.8, 1.2], [0.8, 1.2]]) perna(c, 0.8, 1.5, x, z, 1.5);
    } else if (tipo === 1) { // girafa
      const c = 0xf2c24a;
      bloco(g, c, 1.3, 1.4, 2.6, 0, 3.2, 0); bloco(g, c, 0.6, 3.8, 0.6, 0, 5.4, 1.1); bloco(g, c, 0.9, 0.8, 1.4, 0, 7.5, 1.5);
      for (const [x, y, z] of [[-0.66, 3.4, -0.4], [0.66, 3.6, 0.5], [0, 3.9, -0.8], [0.32, 5.4, 1.1]]) bloco(g, 0xb5651d, 0.2, 0.5, 0.5, x, y, z);
      bloco(g, 0x7a4a24, 0.2, 0.5, 0.2, -0.2, 8.1, 1.3); bloco(g, 0x7a4a24, 0.2, 0.5, 0.2, 0.2, 8.1, 1.3);
      for (const [x, z] of [[-0.4, -0.9], [0.4, -0.9], [-0.4, 0.9], [0.4, 0.9]]) perna(c, 0.38, 2.5, x, z, 2.5);
      s = 0.85;
    } else if (tipo === 2) { // ovelha
      bloco(g, 0xf6f2ea, 1.6, 1.3, 2.1, 0, 1.6, 0); bloco(g, 0x3a302a, 0.8, 0.8, 0.9, 0, 1.9, 1.4);
      for (const [x, z] of [[-0.5, -0.7], [0.5, -0.7], [-0.5, 0.7], [0.5, 0.7]]) perna(0x3a302a, 0.3, 0.9, x, z, 0.95);
    } else if (tipo === 3) { // leão
      const c = 0xe0a43a;
      bloco(g, c, 1.3, 1.3, 2.6, 0, 1.9, 0); bloco(g, 0x8a4a1a, 1.9, 1.9, 0.9, 0, 2.3, 1.3); bloco(g, c, 1.0, 1.0, 0.9, 0, 2.2, 1.9);
      bloco(g, c, 0.25, 0.25, 1.3, 0, 2.0, -1.8); bloco(g, 0x8a4a1a, 0.4, 0.4, 0.4, 0, 2.0, -2.5);
      for (const [x, z] of [[-0.4, -0.9], [0.4, -0.9], [-0.4, 0.9], [0.4, 0.9]]) perna(c, 0.4, 1.2, x, z, 1.25);
    } else if (tipo === 4) { // coelho
      bloco(g, 0xf5efe6, 0.9, 0.8, 1.2, 0, 0.8, 0); bloco(g, 0xf5efe6, 0.6, 0.6, 0.6, 0, 1.2, 0.8);
      bloco(g, 0xf5efe6, 0.15, 0.8, 0.15, -0.15, 1.9, 0.8); bloco(g, 0xf5efe6, 0.15, 0.8, 0.15, 0.15, 1.9, 0.8);
      for (const [x, z] of [[-0.25, -0.4], [0.25, -0.4], [-0.25, 0.4], [0.25, 0.4]]) perna(0xf5efe6, 0.22, 0.45, x, z, 0.5);
      s = 1.1;
    } else { // zebra
      const c = 0xf5f5f5;
      bloco(g, c, 1.3, 1.5, 2.8, 0, 2.5, 0); bloco(g, c, 0.7, 1.7, 0.8, 0, 3.3, 1.5); bloco(g, c, 0.8, 0.8, 1.2, 0, 4.1, 1.9);
      for (let i = 0; i < 4; i++) bloco(g, 0x222222, 1.34, 1.52, 0.25, 0, 2.5, -1.0 + i * 0.7);
      for (const [x, z] of [[-0.4, -1.0], [0.4, -1.0], [-0.4, 1.0], [0.4, 1.0]]) perna(0xe8e8e8, 0.36, 1.8, x, z, 1.8);
    }
    cenaB.add(g);
    return { g, pernas, s };
  };
  const NA = NCASAIS * 2;
  const animais: Animal[] = Array.from({ length: NA }, (_, i) => bichos(Math.floor(i / 2)));
  // Caminho do casal k (j = 0 ou 1): pela estrada em x e depois rampa acima
  const caminho = (k: number, j: number, u: number): [number, number, number, number] => {
    const L1 = 62, L2 = 11, tot = L1 + L2;
    const d = u * tot;
    const zf = RZ0 - 0.6 - j * 1.7;
    if (d < L1) return [-64 + d, 0, zf, Math.PI / 2];
    const m = Math.min(1, (d - L1) / L2);
    const x = (j ? 1 : -1) * 1.1 * (1 - 0.3 * m);
    const z = zf + (RZ1 - zf) * m;
    return [x * Math.min(1, (d - L1) / 2) , 0.25 + Math.min(1, m * 1.25) * 3.95, z, Math.PI];
  };
  const posCasal = (k: number, t: number): [number, number] => {
    const u = (t - (entra(k) - CAMINHADA)) / CAMINHADA;
    const [x, , z] = caminho(k, 0, Math.min(Math.max(u, 0), 1));
    return [x, z];
  };

  // ---------- Noé, a família e a esposa ----------
  const base = { pele: 0xc98a5e, cabelo: 0x2a1a10, tenis: 0x6a4a2a, sola: 0x4a3420, estiloCabelo: "bone" as const, roupaTipo: "vestido" as const, estampa: "estrela" as const, corEstampa: 0, semEstampa: true };
  const NOE: Visual = { ...base, cabelo: 0xdcdcdc, roupa: 0x8a5a32, roupa2: 0xe8dcc0, perna: 0x8a5a32, acessorio: 0xe8dcc0, barba: 0xe6e6e6, veu: 0xe8dcc0, cajado: true, escala: 1.25 };
  const ESPOSA: Visual = { ...base, cabelo: 0x8a8a8a, roupa: 0xb04848, roupa2: 0xf2ead8, perna: 0xb04848, acessorio: 0xf2ead8, veu: 0xf2ead8, escala: 1.15 };
  const filho = (roupa: number, mant: number): Visual => ({ ...base, pele: 0xd9a07a, roupa, roupa2: 0xe8dcc0, perna: roupa, acessorio: mant, veu: mant, escala: 1.2 });
  const nora = (roupa: number, mant: number): Visual => ({ ...base, pele: 0xd9a07a, cabelo: 0x3a2a1e, roupa, roupa2: 0xf2ead8, perna: roupa, acessorio: mant, veu: mant, escala: 1.1 });
  // ordem de entrada: filhos e noras primeiro, esposa e Noé por último
  const FAM = [
    { v: filho(0x6d7fa8, 0xcfa86a), a: [-17.5, -17.6], b: [-6, -13.2] },
    { v: filho(0x7a8a4a, 0xe0c890), a: [13, -17.6], b: [7.2, -13.4] },
    { v: filho(0xc9a46a, 0xb04848), a: [21.5, -17.6], b: [9.2, -14.2] },
    { v: nora(0x5a78b0, 0xf2ead8), a: [5.5, -14.4], b: [3.2, -14.4] },
    { v: nora(0xcf9a4a, 0xf5f0e6), a: [8.6, -14.8], b: [5.0, -15.0] },
    { v: nora(0x8a5a8a, 0xe0c890), a: [11.6, -14.2], b: [6.6, -14.0] },
    { v: ESPOSA, a: [0.2, -14.8], b: [-1.4, -14.8] },
    { v: NOE, a: [-3.4, -14.8], b: [-3.4, -14.2] },
  ].map((f) => ({ ...f, p: criarPessoa(f.v) }));
  FAM.forEach((f) => cenaB.add(f.p.raiz));
  const NFAM = FAM.length;
  const T_ENTRA = () => F("arca", 15) + 0.1;
  const T_SAI = () => SAIDA() + 5.5;

  aplicarVisual3d(cenaB, { alvo: [0, 6, -30], sol: [-45, 60, 45], area: 90 });

  // ---------- Água do dilúvio (depois do visual 3D: não arredonda) ----------
  const aguaM = new THREE.MeshLambertMaterial({ color: 0x3a7fc0, emissive: 0x1a4a7a, emissiveIntensity: 0.5, transparent: true, opacity: 0.84, depthWrite: false });
  const mar = peca(cenaB, aguaM, 1100, 1, 900, 0, -0.5, -230);
  mar.renderOrder = 1;
  // ---------- Chuva, nuvens, arco-íris, pomba ----------
  const NCH = 900;
  const gotas = new THREE.InstancedMesh(caixaG(0.06, 1.5, 0.06), new THREE.MeshBasicMaterial({ color: 0xcfe6ff, transparent: true, opacity: 0.75 }), NCH);
  gotas.frustumCulled = false;
  cenaB.add(gotas);
  const nuvensG = new THREE.Group();
  cenaB.add(nuvensG);
  const nuvemM = new THREE.MeshLambertMaterial({ color: 0x8a93a2, emissive: 0x4a5262, emissiveIntensity: 0.5, transparent: true, opacity: 0.95 });
  for (let k = 0; k < 40; k++) peca(nuvensG, nuvemM, 30 + rnd(k) * 30, 5 + rnd(k * 2) * 4, 22 + rnd(k * 3) * 18, -180 + (k % 10) * 40 + rnd(k * 4) * 20, 52 + rnd(k * 5) * 10, -170 + Math.floor(k / 10) * 55 + rnd(k * 6) * 20);
  const RCOR = [0xff3b3b, 0xff8a2b, 0xffd23f, 0x3fdc66, 0x3fb8ff, 0x4a5aff, 0xb566ff];
  const NARC = 40;
  const arcoI = RCOR.map((c, i) => {
    const m = new THREE.InstancedMesh(caixaG(3.2, 2.6, 2.6), new THREE.MeshBasicMaterial({ color: c }), NARC);
    m.frustumCulled = false;
    cenaB.add(m);
    void i;
    return m;
  });
  const pomba = new THREE.Group();
  bloco(pomba, 0xffffff, 0.8, 0.7, 1.4, 0, 0, 0); bloco(pomba, 0xffffff, 0.5, 0.5, 0.5, 0, 0.4, 0.8); bloco(pomba, 0xffa84a, 0.15, 0.12, 0.3, 0, 0.35, 1.15);
  bloco(pomba, 0xe8e8e8, 0.6, 0.2, 0.9, 0, 0, -0.9);
  const asaE = bloco(pomba, 0xf4f4f4, 1.4, 0.12, 0.8, -0.9, 0.2, 0), asaD = bloco(pomba, 0xf4f4f4, 1.4, 0.12, 0.8, 0.9, 0.2, 0);
  const folha = new THREE.Group();
  bloco(folha, 0x3fae5a, 0.5, 0.08, 0.3, 0, 0, 0); bloco(folha, 0x2f8a46, 0.35, 0.08, 0.2, 0.3, 0, 0.1);
  folha.position.set(0, 0.32, 1.45);
  pomba.add(folha);
  cenaB.add(pomba);
  const JANELA: V3 = [-6, 14.2, ARCA_Z + 4.6];

  // ---------- Turma (normal no quintal, de capa de chuva amarela e galochas na história) ----------
  const capaChuva = (v: Visual, galocha: number): Visual => ({ ...v, roupa: 0xffd23f, roupa2: 0xe0a800, roupaTipo: "moletom", semEstampa: true, chapeu: 0xffd23f, tenis: galocha, sola: 0x1d3f7a, mochila: undefined });
  const TUR_L = capaChuva(LUMI, 0x2f7de6), TUR_E = capaChuva(ELOA, 0xff4a8a), TUR_M = capaChuva(MIGUEL, 0x27a85a);
  const turmaG = new THREE.Group();
  tudo.add(turmaG);
  const casaT = { L: criarPessoa(LUMI), E: criarPessoa(ELOA), M: criarPessoa(MIGUEL) };
  const turT = { L: criarPessoa(TUR_L), E: criarPessoa(TUR_E), M: criarPessoa(TUR_M) };
  [...Object.values(casaT), ...Object.values(turT)].forEach((p) => turmaG.add(p.raiz));
  aplicarVisual3d(turmaG, {});

  // ---------- Faíscas (viagem e contagem dos casais) ----------
  const NF = 400;
  const fagulhas = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: 0xffffff }), NF);
  fagulhas.frustumCulled = false;
  tudo.add(fagulhas);
  type Ex = { t: number; p: [number, number, number]; n: number; v: number; vida: number; cor: number[]; g: number; s: number };
  const expl: Ex[] = [];
  CONTAGEM.forEach(([a], k) => { const [px, pz] = posCasal(k + 1, a); expl.push({ t: a, p: [DX + px, DY + 4.5, pz], n: 40, v: 3.5, vida: 0.9, cor: [[0xffd23f, 0xff8a2b, 0xff5fa2][k], 0xffffff], g: 1, s: 0.14 }); });
  expl.push({ t: pf("casa", 10, "dentro") - 0.6, p: [MESA.x, yH + 1.6, MESA.z], n: 120, v: 5, vida: 1.4, cor: [0xffe9a8, 0xffffff, 0xffd84a], g: -1, s: 0.16 });
  expl.push({ t: TD() + 0.3, p: [DX + 0, DY + 3, ARCA_Z + 9], n: 70, v: 4, vida: 1.2, cor: [0xffe9a8, 0xffffff, 0xffd84a], g: -0.6, s: 0.14 });

  const dummy = new THREE.Object3D();
  const cV = new THREE.Color();
  const lerp = (a: number, b: number, m: number) => a + (b - a) * m;
  const POSE0 = { fase: 0, andar: 0, danca: 0, batida: 0, fala: 0, boca: 0, ergue: 0, aceno: 0, piscar: 0, medo: 0, triste: 0, alegria: 0.4, pitch: 0, olhaX: 0, olhaY: 0, luz: 0, salto: 0 };

  const atualizar = (t: number, camera: THREE.Camera) => {
    ceu.position.copy(camera.position);
    const bib = naBiblia(t);
    quintal.visible = !bib;
    cenaB.visible = bib;
    const tem = tempestade(t);
    const W = agua(t), AY = arcaY(t);
    uCeu.uNoite.value = tem;
    uCeu.uAurora.value = 0;
    uCeu.uDeserto.value = 0;
    cena.hemi.intensity = 2.0;
    cena.lua.intensity = 2.6;
    hemiD.intensity = 1.6 * (1 - 0.5 * tem);
    solD.intensity = 2.5 * (1 - 0.72 * tem);
    const dan = emMusica(t);
    const bt = batidaDe(t);
    const mus = musicaEm(t);
    const hist = naHistoria(t);

    // ----- Bíblia aberta e brilhando -----
    const ab = hist ? liso(t, F("casa", 8) - 0.2, F("casa", 8) + 0.8) : 1;
    folhaE.rotation.z = (1 - ab) * -Math.PI * 0.98;
    folhaE.position.x = (1 - ab) * 0.0;
    const lz = luzLanterna(t) * (bib ? 0 : 1);
    brilhoPag.scale.setScalar(0.4 + 2.6 * lz + 0.15 * Math.sin(t * 6) * lz);
    (brilhoPag.material as THREE.SpriteMaterial).opacity = lz;
    luzPag.intensity = 6 * lz;
    paginaM.emissiveIntensity = 0.1 + 1.6 * lz;

    // ----- Arca: construção, boiando e pousando -----
    const pr = construcao(t), cb = cabine(t);
    andar3.scale.y = Math.max(0.02, 0.4 + 0.6 * pr);
    cabineG.scale.y = Math.max(0.02, cb);
    cabineG.visible = cb > 0.03;
    const flut = Math.min(1, W / 1.5);
    arcaG.position.y = AY + Math.sin(t * 0.9) * 0.25 * flut;
    arcaG.rotation.z = Math.sin(t * 0.7) * 0.025 * flut;
    arcaG.rotation.x = Math.sin(t * 0.5 + 1) * 0.015 * flut;
    rampa.visible = W < 1;
    porta.visible = true;
    mar.visible = W > -0.3;
    mar.position.y = W - 0.5;
    mar.scale.set(1100, 1, 900);

    // ----- Água sobe: brilho do sol e cor -----
    aguaM.color.setRGB(0.22 - 0.1 * tem, 0.5 - 0.2 * tem, 0.75 - 0.25 * tem);

    // ----- Chuva -----
    const ri = chuvaI(t);
    const nVis = Math.floor(NCH * ri);
    const baseY = Math.max(W, 0) - 2;
    for (let i = 0; i < NCH; i++) {
      const alto = 46;
      const y = baseY + alto - ((t * 34 + rnd(i * 1.7) * alto) % alto);
      dummy.position.set(-100 + rnd(i * 2.3) * 200, y, -110 + rnd(i * 3.1) * 125);
      dummy.rotation.set(0, 0, 0.12);
      dummy.scale.setScalar(i < nVis ? 1 : 0);
      dummy.updateMatrix();
      gotas.setMatrixAt(i, dummy.matrix);
    }
    gotas.instanceMatrix.needsUpdate = true;
    nuvensG.visible = tem > 0.02;
    nuvensG.position.set(Math.sin(t * 0.02) * 6, 0, 0);
    nuvemM.opacity = Math.min(0.95, tem * 1.3);
    const luzS = 1 - tem;
    nuvemM.color.setRGB(0.55 * luzS + 0.3, 0.58 * luzS + 0.3, 0.64 * luzS + 0.32);

    // ----- Arco-íris -----
    const ar7 = arco(t);
    arcoI.forEach((m, i) => {
      const R = 70 - i * 2.7;
      for (let k = 0; k < NARC; k++) {
        const f = k / (NARC - 1);
        const ang = Math.PI * (1 - f);
        const on = f <= ar7 ? 1 : 0;
        dummy.position.set(-6 + Math.cos(ang) * R, -3 + Math.sin(ang) * R * 0.78, -128);
        dummy.rotation.set(0, 0, ang - Math.PI / 2);
        dummy.scale.setScalar(on ? 1 : 0);
        dummy.updateMatrix();
        m.setMatrixAt(k, dummy.matrix);
      }
      m.instanceMatrix.needsUpdate = true;
    });

    // ----- Pomba (e a folha de oliveira) -----
    let voando = 0, pv: V3 = JANELA;
    VOOS.forEach(([a, b], k) => {
      if (t > a && t < b) {
        voando = 1;
        const u = (t - a) / (b - a);
        const ang = u * Math.PI * 2 + k;
        const raio = 22 * Math.sin(u * Math.PI);
        pv = [JANELA[0] + Math.cos(ang) * raio * 0.9, JANELA[1] + 5 * Math.sin(u * Math.PI) + Math.sin(ang * 2) * 2, JANELA[2] + 4 + Math.sin(ang) * raio * 0.7];
        pomba.rotation.y = Math.atan2(-Math.sin(ang) * 0.9, Math.cos(ang) * 0.7) + (u > 0.5 ? 0 : 0);
      }
    });
    pomba.visible = bib && t > VOOS[0][0] - 0.8 && t < ch(12) + 4;
    if (!voando) { pomba.rotation.y = 0; pv = [JANELA[0], JANELA[1], JANELA[2]]; }
    pomba.position.set(pv[0], pv[1] + AY, pv[2]);
    asaE.rotation.z = voando ? Math.sin(t * 22) * 0.9 : 0.1;
    asaD.rotation.z = voando ? -Math.sin(t * 22) * 0.9 : -0.1;
    folha.visible = folhaOliveira(t) > 0;

    // ----- Bichos -----
    for (let i = 0; i < NA; i++) {
      const k = Math.floor(i / 2), j = i % 2, a = animais[i];
      const u = (t - (entra(k) - CAMINHADA)) / CAMINHADA;
      let x = 0, y = 0, z = 0, dir = 0, anda = 0, vis = false;
      if (u >= 0 && u < 1) { [x, y, z, dir] = caminho(k, j, u); vis = true; anda = 1; }
      const ts = SAIDA() + k * 1.15;
      const us = (t - ts) / 7;
      if (us >= 0) {
        // desce a rampa e se espalha pelo campo
        const fx = (k - 2.5) * 14 + (j ? 3.2 : -3.2) + Math.sin(k * 3 + j) * 3, fz = -8.5 + (j ? 1.6 : -1.6) + Math.sin(k * 5) * 2;
        if (us < 0.35) { const m = us / 0.35; x = (j ? 1 : -1) * 1.1; z = lerp(RZ1, RZ0 + 1, m); y = lerp(4.2, 0.25, m); dir = 0; anda = 1; }
        else { const m = Math.min(1, (us - 0.35) / 0.65); x = lerp((j ? 1 : -1) * 1.1, fx, liso(m, 0, 1)); z = lerp(RZ0 + 1, fz, liso(m, 0, 1)); y = 0; dir = Math.atan2(fx - (j ? 1 : -1) * 1.1, fz - RZ0 - 1); anda = m < 1 ? 1 : 0; }
        if (us >= 1) dir = 0.6 * Math.sin(k + j) + 0.2;
        vis = true;
      }
      const hop = us >= 1 ? Math.max(0, Math.sin(t * 5 + i * 1.7)) * 0.5 * festaB(t) : 0;
      const pulso = (k >= 1 && k <= 3 ? 1 + 0.3 * Math.exp(-Math.max(0, t - (CONTAGEM[k - 1]?.[0] ?? -99)) * 4) * (t > (CONTAGEM[k - 1]?.[0] ?? 1e9) ? 1 : 0) : 1);
      a.g.visible = bib && vis && W < 1;
      a.g.position.set(x, y + hop + Math.abs(Math.sin(t * 6 + i)) * 0.12 * anda, z);
      a.g.rotation.y = dir;
      a.g.scale.setScalar(a.s * pulso);
      a.pernas.forEach((p, n) => { p.rotation.x = Math.sin(t * 6 + i + (n % 2 ? 0 : Math.PI) + (n > 1 ? 1.3 : 0)) * 0.5 * anda; });
    }

    // ----- Família de Noé -----
    FAM.forEach((f, i) => {
      const e0 = T_ENTRA() + i * 0.55, e1 = e0 + 3.0;
      const s0 = T_SAI() + (NFAM - 1 - i) * 0.45, s1 = s0 + 4.5;
      let x = f.a[0], z = f.a[1], y = 0, dir = Math.PI + (f.a[0] > 8 ? 0.35 : f.a[0] < -4 ? -0.35 : 0), anda = 0, vis = true;
      const trab = i < 3 ? martelo(t) : 0;
      if (t >= e0 && t < e1) {
        const m = (t - e0) / 3.0;
        const foot: [number, number] = [f.a[0] > 0 ? 1.5 : -1.5, RZ0 + 0.6];
        if (m < 0.55) { const q = liso(m / 0.55, 0, 1); x = lerp(f.a[0], foot[0], q); z = lerp(f.a[1], foot[1], q); dir = Math.atan2(foot[0] - f.a[0], foot[1] - f.a[1]); }
        else { const q = (m - 0.55) / 0.45; x = lerp(foot[0], 0, q); z = lerp(foot[1], RZ1, q); y = 0.25 + q * 3.95; dir = Math.PI; }
        anda = 1;
      } else if (t >= e1 && t < s0) vis = false;
      else if (t >= s0) {
        const m = Math.min(1, (t - s0) / 4.5);
        const fx = f.b[0] + 4, fz = -9.5 + (i % 3) * 1.4;
        if (m < 0.35) { const q = m / 0.35; x = 0; z = lerp(RZ1, RZ0 + 0.6, q); y = lerp(4.2, 0.25, q); dir = 0; }
        else { const q = liso((m - 0.35) / 0.65, 0, 1); x = lerp(0, fx, q); z = lerp(RZ0 + 0.6, fz, q); dir = Math.atan2(fx, fz - RZ0); }
        anda = m < 1 ? 1 : 0;
        if (m >= 1) dir = 0.5 * Math.sin(i) + 0.3;
      }
      f.p.raiz.visible = bib && vis && W < 1;
      f.p.raiz.position.set(x, y, z);
      f.p.raiz.rotation.y = dir;
      f.p.aplicar({ ...POSE0, t, fase: (x + z) * 1.6 + i, andar: anda, batida: bt, alegria: 0.4 + 0.5 * festaB(t), ergue: t >= s1 ? 0 : (i === 7 && t < ar(10) ? 0.3 : 0) + festaB(t) * 0.8 * Math.abs(Math.sin(t * 4 + i)), piscar: 0, toc: trab * 0.9, maos: festaB(t) * Math.abs(Math.sin(t * 3 + i)) * 0.8 });
    });
    void T_ENTRA;

    // ----- Turma -----
    const g = mus ? gestos(t) : { maos: 0, palmas: 0, pe: 0 };
    (["L", "E", "M"] as Q[]).forEach((q, i) => {
      const ativo = bib ? turT[q] : casaT[q];
      const outro = bib ? casaT[q] : turT[q];
      outro.raiz.visible = false;
      ativo.raiz.visible = true;
      const [x, y, z] = pos(q, t);
      ativo.raiz.position.set(x, y, z);
      ativo.raiz.rotation.z = 0;
      const { vx, vz } = andando(q, t);
      const v = Math.hypot(vx, vz);
      const dirA = v > 0.3 ? Math.atan2(vx, vz) : 0;
      const olhaArca = bib && !noConves(t) && t < ar(12) - 0.2;
      const olhaBichos = bib && !noConves(t) && t >= ar(12) - 0.2;
      const olhaArco = bib && noConves(t) && t > ch(14);
      let rep = dan > 0 ? Math.sin(bt * Math.PI * 0.5 + i) * 0.25 * dan : [0.2, 0.35, -0.3][i];
      if (olhaArca) rep = Math.PI * 0.82 * (q === "M" ? -1 : 1) + (q === "L" ? 0.1 : 0);
      if (olhaBichos) rep = -Math.PI * 0.7 + (q === "E" ? 0.15 : 0);
      if (olhaArco) rep = Math.PI * 0.55 * (q === "M" ? -1 : 1);
      if (!bib && hist && lendo(t) > 0) rep = Math.atan2(MESA.x - x, MESA.z - z) * 0.5;
      ativo.raiz.rotation.y = v > 0.3 ? dirA : rep;
      const fl = falando(q, t);
      const o = i * 1.1;
      const k = Math.floor((t + o) / 3.1);
      const pisc = Math.exp(-(((t + o - (k * 3.1 + rnd(k + o) * 2.4 + 0.3)) / 0.055) ** 2));
      const medo = q === "M" ? medoMiguel(t) : medoTurma(t);
      const alegria = Math.max(dan, encanto(t), q === "M" ? coragemMiguel(t) : 0, festaB(t));
      const segLuz = q === "L" ? luzLanterna(t) : 0;
      ativo.aplicar({
        t, fase: (x + z) * 1.6, andar: Math.min(1, v * 0.8), danca: Math.max(dan, festaB(t) * 0.8) * (1 - g.maos * 0.5), batida: dan ? bt : t * 2.2, fala: fl * (1 - dan), boca: boca[q](t),
        ergue: segLuz * 0.55, aceno: janela(t, C("tchau").de, C("tchau").de + 0.4, 1e4, 1e4 + 1), piscar: pisc, medo: medo * 0.9,
        triste: q === "M" ? 0.4 * medoMiguel(t) : 0, alegria: Math.min(1, alegria) * (1 - 0.6 * medo), pitch: olhaArca ? -0.05 : 0,
        olhaX: fl ? 0 : Math.sin(t * 0.37 + i) * 0.3, olhaY: q === "M" && medoMiguel(t) > 0.3 ? -0.4 : 0,
        luz: segLuz, salto: 0, palmas: Math.max(g.palmas, festaB(t) * Math.max(0, Math.sin(t * 6))), pe: g.pe, careta: 0, toc: 0,
        maos: Math.max(g.maos, bib ? janela(t, ch(15), ch(15) + 0.3, chA(15), chA(15) + 0.3) : 0),
        carrega: 0,
      });
    });
    void BASE; void MF; void ar; void F; void FA;

    // ----- Faíscas -----
    let nf = 0;
    for (const e of expl) {
      const dd = t - e.t;
      if (dd < 0 || dd > e.vida) continue;
      for (let i = 0; i < e.n && nf < NF; i++) {
        const sd = e.t * 13 + i;
        const a1 = rnd(sd) * Math.PI * 2, u = rnd(sd + 3) * 2 - 1, r1 = Math.sqrt(1 - u * u), v2 = e.v * (0.5 + rnd(sd + 7) * 0.6);
        const am = (1 - Math.exp(-dd * 2.4)) / 2.4;
        dummy.position.set(e.p[0] + Math.cos(a1) * r1 * v2 * am, e.p[1] + u * v2 * am - 0.5 * e.g * dd * dd, e.p[2] + Math.sin(a1) * r1 * v2 * am);
        dummy.rotation.set(sd, sd * 2, 0);
        dummy.scale.setScalar(e.s * (1 - dd / e.vida));
        dummy.updateMatrix();
        fagulhas.setMatrixAt(nf, dummy.matrix);
        fagulhas.setColorAt(nf, cV.set(e.cor[i % e.cor.length]).multiplyScalar(1.3));
        nf++;
      }
    }
    dummy.rotation.set(0, 0, 0);
    for (let i = nf; i < NF; i++) { dummy.scale.setScalar(0); dummy.position.set(0, -100, 0); dummy.updateMatrix(); fagulhas.setMatrixAt(i, dummy.matrix); }
    fagulhas.instanceMatrix.needsUpdate = true;
    if (fagulhas.instanceColor) fagulhas.instanceColor.needsUpdate = true;
  };
  return { raiz: tudo, atualizar };
};
