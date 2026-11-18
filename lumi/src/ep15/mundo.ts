import * as THREE from "three";
import { janela, liso } from "../mat";
import { construirCenario, gradienteRadial, rnd } from "../ep2/cenario";
import { altura } from "../tempo";
import { ELOA, LUMI, MIGUEL, criarPessoa, type Visual } from "../turma/pessoa";
import { aplicarVisual3d } from "../turma/visual3d";
import {
  BASE, C, CONTAGEM, DX, DX2, DY, F, FA, MESA, MF, NAVIO_X, NIN, T_ABRE, T_EMBARCA, T_ENGOLE, T_LANCA, T_NINIVE, T_PRAIA, T_VOMITA, TEMPOS, YB, andando, batidaDe, boca,
  bocaPeixe, chegaPeixe, coragemMiguel, cospe, creu, emMusica, encanto, engolido, falando, gestos, joelhos, jonasDorme, jonasNoPeixe, lanca, lendo, lugar, luzDeus, luzLanterna,
  marinheiroMedo, medoMiguel, medoTurma, musicaEm, navioZ, oracao, peixeSai, pf, pos, peixeFx, reiSaco, tempestade, tristeEloa, type Q,
  naHistoria,
} from "./tempo";

// EP 15 (série "Lumi na Bíblia"): quintal da turma + porto/praia/Nínive (grupo em x = DX) + fundo do mar (grupo em x = DX2).
// Só um dos três lugares fica visível por vez (lugar(t) em tempo.ts).

const NIVEL = -0.3;
const FUNDO_SUP = -8.5;
const AREIA = 0xe8c98e, AREIA2 = 0xdcb877, AREIA_M = 0xb89462;
const ALVO_JONAS_PRAIA: [number, number] = [-4, 7];

const mat = (c: number, emissive = 0.12) => new THREE.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: emissive });

export const construirMundo = () => {
  const tudo = new THREE.Group();
  const { raiz: quintal, cena, geo } = construirCenario({ livre: [[-8, 44, -16, 9]] });
  tudo.add(quintal);

  // ---------- Céu (um só: dia, tempestade e fundo do mar) ----------
  const ceu = new THREE.Group();
  ceu.renderOrder = -10;
  tudo.add(ceu);
  const uCeu = { uTemp: { value: 0 }, uFundo: { value: 0 } };
  ceu.add(new THREE.Mesh(new THREE.SphereGeometry(600, 32, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, depthTest: false, fog: false, uniforms: uCeu,
    vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
    fragmentShader: `varying vec3 vP; uniform float uTemp; uniform float uFundo;
      void main(){ float y = clamp(vP.y,-0.1,1.0);
        vec3 alto = vec3(0.1,0.34,0.84), medio = vec3(0.32,0.6,0.98), baixo = vec3(0.8,0.9,1.0);
        vec3 c = mix(baixo, medio, smoothstep(0.0,0.2,y)); c = mix(c, alto, smoothstep(0.18,0.7,y));
        vec3 s = mix(vec3(0.5,0.54,0.6), vec3(0.2,0.23,0.3), smoothstep(0.0,0.6,y));
        c = mix(c, s, uTemp);
        vec3 f = mix(vec3(0.2,0.62,0.86), vec3(0.02,0.16,0.42), smoothstep(-0.1,0.7,y));
        c = mix(c, f, uFundo);
        gl_FragColor = vec4(c,1.0); }`,
  })));

  // ---------- Peças ----------
  const mats = new Map<number, THREE.Material>();
  const cor = (c: number) => { if (!mats.has(c)) mats.set(c, mat(c)); return mats.get(c)!; };
  const geos = new Map<string, THREE.BoxGeometry>();
  const caixaG = (w: number, h: number, d: number) => { const k = `${w}|${h}|${d}`; if (!geos.has(k)) geos.set(k, new THREE.BoxGeometry(w, h, d)); return geos.get(k)!; };
  const bloco = (pai: THREE.Object3D, c: number | THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number) => {
    const m = new THREE.Mesh(caixaG(w, h, d), typeof c === "number" ? cor(c) : c);
    m.position.set(x, y, z);
    pai.add(m);
    return m;
  };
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
  bloco(folhaD, 0xffd84a, 0.12, 0.02, 0.12, 0.3, 0.09, 0.2);
  const brilhoPag = new THREE.Sprite(new THREE.SpriteMaterial({ map: gradienteRadial("rgba(255,240,190,1)", "rgba(255,210,120,.5)"), depthWrite: false, transparent: true, blending: THREE.AdditiveBlending }));
  brilhoPag.position.set(0, 0.5, 0);
  brilhoPag.visible = false; // sprite + GTAO vira retângulo preto (PROCESSO, armadilhas)
  biblia.add(brilhoPag);
  const luzPag = new THREE.PointLight(0xffd27a, 0, 9, 1.6);
  luzPag.position.set(0, 1.2, 0.6);
  biblia.add(luzPag);
  aplicarVisual3d(quintal, { alvo: [BASE.x + 2, 4, 1], sol: [BASE.x - 26, 30, 10], area: 26 });

  // ---------- Pessoas (fábrica de pose) ----------
  const pose = (t: number, bt: number, o: Partial<Record<string, number>> = {}) => ({
    t, fase: 0, andar: 0, danca: 0, batida: bt, fala: 0, boca: 0, ergue: 0, aceno: 0, piscar: 0, medo: 0, triste: 0, alegria: 0, pitch: 0, olhaX: 0, olhaY: 0, luz: 0, salto: 0, ...o,
  });
  const JONAS: Visual = { pele: 0xc98a5e, cabelo: 0x2a1a10, roupa: 0x6d7fa8, roupa2: 0xe8dcc0, perna: 0x6d7fa8, tenis: 0x6a4a2a, sola: 0x4a3420, estiloCabelo: "bone", acessorio: 0xcfa86a, roupaTipo: "vestido", estampa: "estrela", corEstampa: 0, semEstampa: true, barba: 0x2a1a10, veu: 0xcfa86a, escala: 1.2 };
  const marinheiro = (pele: number, barba: number | undefined, camisa: number): Visual => ({ pele, cabelo: 0x3a2a1e, roupa: camisa, roupa2: 0x2a5db0, perna: 0x2a3a5a, tenis: 0x4a3420, sola: 0x2a1a10, estiloCabelo: "bone", acessorio: 0xb04848, roupaTipo: "camiseta", estampa: "estrela", corEstampa: 0, semEstampa: true, barba, escala: 1.2 });
  const REI: Visual = { pele: 0xc98a5e, cabelo: 0x4a4a4a, roupa: 0x7a3db8, roupa2: 0xffd24a, perna: 0x7a3db8, tenis: 0x6a4a2a, sola: 0x4a3420, estiloCabelo: "bone", acessorio: 0xffd24a, roupaTipo: "vestido", estampa: "estrela", corEstampa: 0, semEstampa: true, barba: 0xdcdcdc, veu: 0xffd24a, escala: 1.25 };
  const REI_SACO: Visual = { ...REI, roupa: 0x7a6e5e, roupa2: 0x5a5046, perna: 0x7a6e5e, veu: 0x6a6054, acessorio: 0x6a6054 };

  // ================= SUPERFÍCIE: porto, praia e Nínive =================
  const sup = new THREE.Group();
  sup.position.set(DX, DY, 0);
  tudo.add(sup);
  const hemiS = new THREE.HemisphereLight(0xfff1d6, 0xb88a5a, 1.5);
  const solS = new THREE.DirectionalLight(0xfff0d0, 2.6);
  sup.add(hemiS, solS);
  // Chão: praia (z de 0 a 330) e degraus de areia descendo para o fundo do mar
  bloco(sup, AREIA, 700, 2, 330, 0, -1, 165);
  for (let k = 0; k < 9; k++) bloco(sup, k % 2 ? AREIA_M : AREIA2, 700, 1, 4.2, 0, -0.8 - k, -2 - k * 4);
  bloco(sup, AREIA_M, 1400, 1, 500, 0, FUNDO_SUP - 0.5, -280);
  // Faixa de grama atrás da praia, pedras e palmeiras
  bloco(sup, 0x7fcf6a, 700, 0.1, 280, 0, 0.05, 190);
  for (let k = 0; k < 40; k++) bloco(sup, [0xb8a48a, 0xa8957c][k % 2], 1 + rnd(k) * 2.4, 0.6 + rnd(k * 2) * 1.4, 1 + rnd(k * 3) * 2.4, (rnd(k * 5) - 0.5) * 150, 0.3, 3 + rnd(k * 7) * 24);
  const palmeira = (x: number, z: number, s: number) => {
    const g = new THREE.Group();
    for (let i = 0; i < 6; i++) bloco(g, i % 2 ? 0x8a5a32 : 0x9c6a3c, 0.5, 0.9, 0.5, Math.sin(i * 0.4) * 0.3, 0.45 + i * 0.9, 0);
    for (let k = 0; k < 6; k++) { const f = bloco(g, k % 2 ? 0x3fae5a : 0x2f9b4a, 3.2, 0.18, 0.8, 0, 5.6, 0); f.rotation.y = (k / 6) * Math.PI * 2; f.rotation.z = -0.35; f.position.set(Math.cos((k / 6) * Math.PI * 2) * 1.4, 5.3, -Math.sin((k / 6) * Math.PI * 2) * 1.4); }
    g.position.set(x, 0, z); g.scale.setScalar(s);
    sup.add(g);
  };
  [[34, 16], [40, 26], [-30, 14], [-44, 24], [48, 12], [-58, 20], [60, 30]].forEach(([x, z], k) => palmeira(x, z, 1 + rnd(k) * 0.3));
  // Casinhas do porto de Jope
  const casas = [[-70, 40], [-50, 52], [-28, 44], [-6, 56], [16, 46], [40, 54], [62, 42], [84, 50]];
  casas.forEach(([x, z], k) => {
    const g = new THREE.Group();
    const w = 7 + rnd(k) * 3, h = 4 + rnd(k * 2) * 3;
    bloco(g, [0xffe6b0, 0xf2d4a0, 0xe8e0d0, 0xf6c9a0][k % 4], w, h, 6, 0, h / 2, 0);
    const tel = bloco(g, [0xe24a3a, 0xc9573a, 0xb04030][k % 3], w * 0.72, w * 0.72, 6.2, 0, h + w * 0.25, 0);
    tel.rotation.z = Math.PI / 4;
    bloco(g, 0x46a6ff, 1.2, 2.2, 0.1, 0, 1.1, 3.02);
    bloco(g, 0x9fd8ff, 1.2, 1.0, 0.1, w * 0.3, h * 0.62, 3.02);
    g.position.set(x, 0, z);
    sup.add(g);
  });
  // Ilhas ao longe
  for (let k = 0; k < 7; k++) { const w = 40 + rnd(k) * 60; bloco(sup, [0x5a8a6a, 0x4d7a5e][k % 2], w, 6 + rnd(k * 3) * 14, 30, -260 + k * 90 + rnd(k) * 30, 2, -330 - rnd(k * 2) * 80); }
  // Barquinhos atracados à direita e à esquerda
  const barquinhos: THREE.Group[] = [];
  [[-40, -10], [-58, -7], [-24, -9]].forEach(([x, z], k) => {
    const g = new THREE.Group();
    bloco(g, 0xf2ead8, 2.2, 0.9, 5, 0, 0.3, 0); bloco(g, [0x3d8bff, 0xff5a4a, 0x3fdc66][k], 2.3, 0.3, 5.1, 0, 0.8, 0);
    bloco(g, 0x6a3f20, 0.2, 4, 0.2, 0, 3, 0); bloco(g, 0xfff6dc, 1.6, 2.4, 0.1, 0, 3.4, 0.2);
    g.position.set(x, 0, z);
    sup.add(g);
    barquinhos.push(g);
  });
  // Rampa de tábuas até o navio
  const rampa = bloco(sup, 0xb8844a, 1.6, 0.2, 4.4, NAVIO_X, 1.0, 0);
  rampa.rotation.x = 0.46;

  // ---------- O navio de Jope a Társis ----------
  const navio = new THREE.Group();
  sup.add(navio);
  bloco(navio, 0x7a4a28, 5.6, 1.8, 11.6, 0, 0.7, 0.4);
  bloco(navio, 0x8f5a30, 4.2, 1.6, 2.6, 0, 0.8, -6.4);
  bloco(navio, 0x8f5a30, 2.4, 1.4, 2.0, 0, 0.9, -8.2);
  bloco(navio, 0xb8844a, 5.4, 0.2, 12.4, 0, 1.7, 0.2);
  bloco(navio, 0xffd24a, 5.8, 0.18, 12.2, 0, 1.2, 0.3);
  for (const s of [-1, 1]) bloco(navio, 0x6a3f20, 0.2, 0.9, 11.4, s * 2.8, 2.25, 0.6);
  bloco(navio, 0xc8843a, 4.8, 2.4, 3.2, 0, 2.9, 4.6);
  bloco(navio, 0xe24a3a, 5.2, 0.4, 3.6, 0, 4.3, 4.6);
  bloco(navio, 0x9fd8ff, 1.0, 0.8, 0.1, -1.2, 3.1, 6.25); bloco(navio, 0x9fd8ff, 1.0, 0.8, 0.1, 1.2, 3.1, 6.25);
  bloco(navio, 0x6a3f20, 0.45, 11, 0.45, 0, 7.2, -1.6);
  bloco(navio, 0x6a3f20, 4.6, 0.3, 0.3, 0, 5.0, -1.6);
  bloco(navio, 0xf6efe0, 4.4, 4.2, 0.16, 0, 7.4, -1.3);
  bloco(navio, 0xc0392b, 4.4, 0.6, 0.18, 0, 9.0, -1.3);
  bloco(navio, 0xffd24a, 1.2, 0.8, 0.1, 0.8, 12.6, -1.6);
  // Barris da carga (jogados ao mar na tempestade)
  const barris = [[-1.6, -4.4], [1.4, -3.6], [-1.2, -2.4]].map(([x, z], k) => {
    const g = new THREE.Group();
    bloco(g, 0x8a5a2a, 1.0, 1.2, 1.0, 0, 0.6, 0); bloco(g, 0x3a2a1e, 1.04, 0.14, 1.04, 0, 0.3, 0); bloco(g, 0x3a2a1e, 1.04, 0.14, 1.04, 0, 0.9, 0);
    g.position.set(x, 1.8, z);
    navio.add(g);
    return { g, x, z, k };
  });
  const jonasS = criarPessoa(JONAS);
  const marin = [criarPessoa(marinheiro(0xd9a07a, 0x6a4a2a, 0xf2f2f2)), criarPessoa(marinheiro(0xa86d48, undefined, 0xe8e0d0)), criarPessoa(marinheiro(0xe0b48e, 0xdcdcdc, 0xf2f2f2))];
  const MARIN_POS: [number, number, number][] = [[-1.4, 1.8, -2.0], [1.5, 1.8, -0.2], [-0.4, 1.8, 3.4]];
  marin.forEach((m, k) => { navio.add(m.raiz); m.raiz.position.set(...MARIN_POS[k]); });
  sup.add(jonasS.raiz);

  // ---------- Nínive ----------
  const parede = 0xd8b07a;
  bloco(sup, parede, 130, 18, 4, 0, 9, 192);
  for (let i = -30; i <= 30; i++) if (i % 2 === 0) bloco(sup, 0xc9a06a, 2.2, 3, 4.4, i * 2.1, 19.5, 192);
  bloco(sup, 0x6a4a2a, 13, 11, 4.4, 0, 5.5, 191.6);
  bloco(sup, 0x4a3320, 13.4, 1.4, 4.6, 0, 11.6, 191.6);
  for (const s of [-1, 1]) {
    bloco(sup, 0xc9a06a, 11, 28, 11, s * 44, 14, 192);
    bloco(sup, 0xb8844a, 13, 2, 13, s * 44, 29, 192);
    bloco(sup, 0x3d6ad9, 1, 5, 1, s * 44, 32, 192);
  }
  for (let k = 0; k < 5; k++) bloco(sup, [0xd8a870, 0xcf9d64, 0xc8935a, 0xc08a52, 0xe8c88a][k], 64 - k * 11, 6, 44 - k * 7, 0, 3 + k * 6 + 8, 228);
  for (let k = 0; k < 16; k++) { const x = -66 + k * 9 + rnd(k) * 3, h = 9 + rnd(k * 2) * 8; bloco(sup, [0xe0c08a, 0xd0a870, 0xc9a06a][k % 3], 7 + rnd(k) * 3, h, 6, x, h / 2, 204 + rnd(k * 3) * 8); }
  bloco(sup, 0xb8844a, 3.2, 1.2, 3.2, -4, 0.6, NIN.z);
  const jonasN = criarPessoa(JONAS);
  sup.add(jonasN.raiz);
  const trono = new THREE.Group();
  bloco(trono, 0x8a5a2a, 3.4, 0.7, 3.4, 0, 0.35, 0);
  bloco(trono, 0xffd24a, 3.6, 0.2, 3.6, 0, 0.78, 0);
  bloco(trono, 0x8a5a2a, 0.5, 3.2, 3.2, 1.5, 2.2, 0);
  trono.position.set(22, 0, 150);
  sup.add(trono);
  const rei = criarPessoa(REI), reiS = criarPessoa(REI_SACO);
  sup.add(rei.raiz, reiS.raiz);
  rei.raiz.position.set(22, 0.8, 150); reiS.raiz.position.set(22, 0.8, 150);
  rei.raiz.rotation.y = reiS.raiz.rotation.y = -Math.PI / 2;

  // Povo de Nínive (instanciado): roupas coloridas, depois pano de saco
  const NPOVO = 220;
  const corpoI = new THREE.InstancedMesh(caixaG(0.9, 1.5, 0.6), new THREE.MeshLambertMaterial({ color: 0xffffff }), NPOVO);
  const cabecaI = new THREE.InstancedMesh(caixaG(0.8, 0.78, 0.76), new THREE.MeshLambertMaterial({ color: 0xffffff }), NPOVO);
  const panoI = new THREE.InstancedMesh(caixaG(0.9, 0.5, 0.86), new THREE.MeshLambertMaterial({ color: 0xffffff }), NPOVO);
  const faixaI = new THREE.InstancedMesh(caixaG(0.86, 0.12, 0.62), new THREE.MeshLambertMaterial({ color: 0xffffff }), NPOVO);
  [corpoI, cabecaI, panoI, faixaI].forEach((m) => { m.frustumCulled = false; sup.add(m); });
  const roupa = [0xc9a46a, 0x8a5a3a, 0xe8dcc0, 0x6d7fa8, 0xa8505a, 0x7a8a4a, 0xb88a5a, 0xd9c7a0, 0x5a6a8a];
  const pano = [0xf2ead8, 0xe0c890, 0xb04848, 0x5a78b0, 0xf5f0e6, 0xcf9a4a];
  const peles = [0xc98a5e, 0xd9a07a, 0xa86d48, 0xe0b48e, 0x8a5a3a];
  const saco = [0x7a6e5e, 0x6e6558, 0x857a68, 0x62594c];
  type Pe = { x: number; z: number; s: number; fase: number };
  const povo: Pe[] = Array.from({ length: NPOVO }, (_, i) => ({ x: 8 + rnd(i * 1.3) * 26 + (i % 2) * 0.01, z: 134 + rnd(i * 2.7) * 34, s: rnd(i * 4.4) < 0.25 ? 0.68 : 0.92 + rnd(i * 5.1) * 0.16, fase: rnd(i) * 6 }));
  const cV = new THREE.Color(), cV2 = new THREE.Color();

  aplicarVisual3d(sup, { alvo: [12, 2, 0], sol: [-40, 60, 40], area: 90 });

  // ---------- Água do mar (depois do visual 3D: não arredonda) ----------
  const aguaM = new THREE.MeshLambertMaterial({ color: 0x2f8fe0, emissive: 0x15508f, emissiveIntensity: 0.55, transparent: true, opacity: 0.82, depthWrite: false });
  const mar = peca(sup, aguaM, 1400, 8, 520, 0, NIVEL - 4, -260);
  void mar;
  const NB = 220;
  const brilhos = new THREE.InstancedMesh(caixaG(1.6, 0.08, 0.3), new THREE.MeshBasicMaterial({ color: 0xeaf6ff, transparent: true, opacity: 0.85 }), NB);
  brilhos.frustumCulled = false;
  sup.add(brilhos);
  // Chuva (acompanha a câmera)
  const NR = 700;
  const chuva = new THREE.InstancedMesh(caixaG(0.06, 1.6, 0.06), new THREE.MeshBasicMaterial({ color: 0xcfe4ff, transparent: true, opacity: 0.55 }), NR);
  chuva.frustumCulled = false;
  tudo.add(chuva);
  // Luz do Senhor (nunca com rosto)
  const feixe = new THREE.Mesh(caixaG(3.2, 70, 3.2), new THREE.MeshBasicMaterial({ color: 0xfff1b0, transparent: true, opacity: 0.4, blending: THREE.AdditiveBlending, depthWrite: false }));
  sup.add(feixe);

  // ---------- Peixe grande (fábrica: usada no fundo e na praia) ----------
  const criarPeixe = () => {
    const g = new THREE.Group();
    const mats = [0x5b7fa8, 0xdfe7ef, 0x4a6a92, 0x8a1f2e].map((c) => new THREE.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: 0.18, transparent: true, opacity: 1 }));
    const [mC, mB, mN, mV] = mats;
    bloco(g, mC, 10, 4.6, 4.4, 0, 0.3, 0);
    bloco(g, mB, 9.4, 1.5, 4.0, 0, -1.8, 0);
    bloco(g, mV, 0.4, 2.6, 3.6, -5.0, 0, 0); // fundo da boca
    const cima = new THREE.Group(); cima.position.set(-5, 1.0, 0); g.add(cima);
    bloco(cima, mC, 3.8, 1.3, 4.2, -1.9, 0.3, 0);
    const baixo = new THREE.Group(); baixo.position.set(-5, -1.0, 0); g.add(baixo);
    bloco(baixo, mB, 3.6, 1.1, 4.0, -1.8, -0.2, 0);
    for (const s of [-1, 1]) {
      bloco(g, 0xffffff, 0.9, 0.9, 0.1, -3.6, 1.5, s * 2.25);
      bloco(g, 0x1d1633, 0.5, 0.5, 0.12, -3.7, 1.5, s * 2.28);
      const nad = bloco(g, mN, 2.0, 0.3, 1.6, -1.2, -1.9, s * 2.9); nad.rotation.x = s * 0.5;
    }
    bloco(g, mN, 2.4, 1.8, 0.4, 0.5, 3.2, 0);
    const rabo = new THREE.Group(); rabo.position.set(5, 0, 0); g.add(rabo);
    bloco(rabo, mC, 3.4, 3.2, 3.2, 1.7, 0, 0);
    const nadadeira = new THREE.Group(); nadadeira.position.set(3.4, 0, 0); rabo.add(nadadeira);
    bloco(nadadeira, mN, 0.5, 6.0, 1.4, 0.6, 0, 0);
    return { g, cima, baixo, rabo, nadadeira, mats };
  };
  const dia = (t: number, p: ReturnType<typeof criarPeixe>, abertura: number, nada = 1) => {
    p.baixo.rotation.z = abertura * 0.75;
    p.cima.rotation.z = -abertura * 0.25;
    p.rabo.rotation.y = Math.sin(t * 3.2) * 0.28 * nada;
    p.nadadeira.rotation.y = Math.sin(t * 3.2 - 1) * 0.3 * nada;
  };
  const peixeS = criarPeixe();
  peixeS.g.scale.setScalar(1.25);
  peixeS.g.rotation.y = Math.PI / 2;
  sup.add(peixeS.g);
  // Cabeça acima da água na praia: os materiais da praia ficam opacos
  peixeS.mats.forEach((m) => { m.opacity = 1; });

  // ================= FUNDO DO MAR =================
  const fundo = new THREE.Group();
  fundo.position.set(DX2, DY, 0);
  tudo.add(fundo);
  const hemiF = new THREE.HemisphereLight(0xaee8ff, 0x2a6a8a, 1.7);
  const solF = new THREE.DirectionalLight(0xdff6ff, 2.2);
  fundo.add(hemiF, solF);
  bloco(fundo, 0xe8d8a8, 900, 2, 560, 0, -1, -170);
  for (let k = 0; k < 80; k++) bloco(fundo, [0xd9c690, 0xf0e2b8][k % 2], 2 + rnd(k) * 6, 0.1, 1 + rnd(k * 2) * 2, (rnd(k * 3) - 0.5) * 140, 0.06, -rnd(k * 5) * 90 + 4);
  // Corais e pedras (fora da área da turma)
  const corais = [0xff5fa2, 0xff8a2b, 0xb566ff, 0xffd23f, 0x3fdc66];
  for (let k = 0; k < 80; k++) {
    const x = (rnd(k * 2.3) - 0.5) * 150, z = 4 - rnd(k * 3.9) * 100;
    if (x > 14 && x < 40 && z > -12) continue;
    const g = new THREE.Group();
    const c = corais[k % corais.length], n = 3 + (k % 3);
    for (let i = 0; i < n; i++) { const h = 1 + rnd(k * 7 + i) * 3.2; bloco(g, c, 0.7 + rnd(i + k) * 0.6, h, 0.7 + rnd(i * 3 + k) * 0.6, (i - n / 2) * 0.7, h / 2, rnd(i * 5 + k) - 0.5); }
    g.position.set(x, 0, z);
    fundo.add(g);
  }
  for (let k = 0; k < 40; k++) bloco(fundo, [0x6a7a8a, 0x5a6a7c][k % 2], 2 + rnd(k) * 5, 1.5 + rnd(k * 2) * 3.5, 2 + rnd(k * 3) * 5, (rnd(k * 5) - 0.5) * 220, 0.8, -30 - rnd(k * 7) * 90);
  for (let k = 0; k < 14; k++) { const h = 20 + rnd(k) * 40; bloco(fundo, [0x2a5a7a, 0x23506e][k % 2], 24 + rnd(k * 2) * 20, h, 20, -150 + k * 24, h / 2 - 1, -150 - rnd(k * 4) * 20); }
  // Algas (balançam)
  const NK = 70;
  const algaI = new THREE.InstancedMesh(caixaG(0.5, 1, 0.5), new THREE.MeshLambertMaterial({ color: 0xffffff }), NK);
  algaI.frustumCulled = false;
  for (let i = 0; i < NK; i++) algaI.setColorAt(i, new THREE.Color([0x2f9b4a, 0x3fae5a, 0x1f7d4a][i % 3]));
  fundo.add(algaI);
  const jonasF = criarPessoa(JONAS);
  fundo.add(jonasF.raiz);
  const peixeF = criarPeixe();
  peixeF.g.scale.setScalar(1.25);
  fundo.add(peixeF.g);
  aplicarVisual3d(fundo, { alvo: [20, 3, -12], sol: [10, 70, 20], area: 80 });
  // Cardume de peixinhos coloridos e bolhas (depois do visual 3D)
  const NP = 110;
  const peixeC = new THREE.InstancedMesh(caixaG(0.5, 0.45, 1.1), new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0.25 }), NP);
  const peixeR = new THREE.InstancedMesh(caixaG(0.12, 0.5, 0.45), new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0.25 }), NP);
  const coresPeixe = [0xff8a2b, 0xffd23f, 0x46a6ff, 0xff5fa2, 0x3fdc66, 0xffffff];
  for (let i = 0; i < NP; i++) { const c = new THREE.Color(coresPeixe[i % coresPeixe.length]); peixeC.setColorAt(i, c); peixeR.setColorAt(i, c); }
  [peixeC, peixeR].forEach((m) => { m.frustumCulled = false; fundo.add(m); });
  const NBU = 90;
  const bolhas = new THREE.InstancedMesh(caixaG(0.3, 0.3, 0.3), new THREE.MeshBasicMaterial({ color: 0xe8fbff, transparent: true, opacity: 0.6 }), NBU);
  bolhas.frustumCulled = false;
  fundo.add(bolhas);
  const raios = Array.from({ length: 7 }, (_, k) => {
    const m = new THREE.Mesh(caixaG(3.4, 80, 0.1), new THREE.MeshBasicMaterial({ color: 0xcff4ff, transparent: true, opacity: 0.07, blending: THREE.AdditiveBlending, depthWrite: false }));
    m.position.set(-30 + k * 14, 36, -40 + (k % 3) * 8);
    m.rotation.z = 0.28;
    fundo.add(m);
    return m;
  });

  // ---------- Turma (normal no quintal, de mergulho na história) ----------
  const mergulho = (v: Visual, corMer: number, corPerna: number, extra: Partial<Visual> = {}): Visual => ({ ...v, roupa: corMer, perna: corPerna, roupaTipo: "moletom", mascara: true, nadadeiras: true, ...extra });
  const DIV_L = mergulho(LUMI, 0x1f6fd1, 0x14325c), DIV_E = mergulho(ELOA, 0xd9368a, 0x6d28c7), DIV_M = mergulho(MIGUEL, 0x1fa35c, 0x14503a);
  const turmaG = new THREE.Group();
  tudo.add(turmaG);
  const casaT = { L: criarPessoa(LUMI), E: criarPessoa(ELOA), M: criarPessoa(MIGUEL) };
  const divT = { L: criarPessoa(DIV_L), E: criarPessoa(DIV_E), M: criarPessoa(DIV_M) };
  [...Object.values(casaT), ...Object.values(divT)].forEach((p) => turmaG.add(p.raiz));
  aplicarVisual3d(turmaG, {});

  // ---------- Faíscas ----------
  const NF = 400;
  const fagulhas = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: 0xffffff }), NF);
  fagulhas.frustumCulled = false;
  tudo.add(fagulhas);
  type Ex = { t: number; p: [number, number, number]; n: number; v: number; vida: number; cor: number[]; g: number; s: number };
  const expl: Ex[] = [];
  CONTAGEM.forEach(([a], k) => expl.push({ t: a, p: [DX2 - 6, DY + 11 + k * 0.4, -22], n: 40, v: 3.5, vida: 0.9, cor: [[0xffd23f, 0xffffff, 0xff8a2b][k], 0xffffff], g: -0.3, s: 0.14 }));
  expl.push({ t: pf("casa", 10, "dentro") - 0.6, p: [MESA.x, yH + 1.6, MESA.z], n: 120, v: 5, vida: 1.4, cor: [0xffe9a8, 0xffffff, 0xffd84a], g: -1, s: 0.16 });
  expl.push({ t: T_LANCA() + 0.8, p: [DX + NAVIO_X + 8, DY - 0.2, navioZ(T_LANCA()) + 1.5], n: 90, v: 5, vida: 1.2, cor: [0xffffff, 0xcfe8ff, 0x6fb8ff], g: 1.2, s: 0.18 });
  expl.push({ t: T_ENGOLE(), p: [DX2 - 8, DY + 4, -24], n: 70, v: 4, vida: 1.2, cor: [0xe8fbff, 0xffffff], g: -0.8, s: 0.14 });
  expl.push({ t: T_VOMITA() + 0.3, p: [DX - 4, DY + 0.8, -1.5], n: 110, v: 5, vida: 1.3, cor: [0xffffff, 0xcfe8ff, 0x6fb8ff], g: 1.2, s: 0.18 });
  expl.push({ t: ALVO_T_PERDAO(), p: [DX + 12, DY + 8, 150], n: 100, v: 6, vida: 1.6, cor: [0xffe9a8, 0xffffff, 0xffd84a, 0xff74b8], g: 0.6, s: 0.18 });

  const dummy = new THREE.Object3D();
  const lerp = (a: number, b: number, m: number) => a + (b - a) * m;
  const raio = (t: number) => [na(7) + 5.0, na(9) + 2.0].reduce((a, s) => Math.max(a, t >= s ? Math.exp(-(t - s) * 9) : 0), 0);
  function na(i: number) { return F("navio", i); }
  function ALVO_T_PERDAO() { return pf("ninive", 8, "castigo"); }

  const atualizar = (t: number, camera: THREE.Camera) => {
    ceu.position.copy(camera.position);
    const lg = lugar(t);
    quintal.visible = lg === "quintal";
    sup.visible = lg === "sup";
    fundo.visible = lg === "fundo";
    const tp = tempestade(t);
    const rl = lg === "sup" ? raio(t) : 0;
    uCeu.uTemp.value = lg === "sup" ? tp : 0;
    uCeu.uFundo.value = lg === "fundo" ? 1 : 0;
    cena.hemi.intensity = 2.0;
    cena.lua.intensity = 2.6;
    hemiS.intensity = 1.5 * (1 - 0.55 * tp) + rl * 2.5;
    solS.intensity = 2.6 * (1 - 0.8 * tp) + rl * 4;
    hemiF.intensity = 1.7; solF.intensity = 2.2;
    const dan = emMusica(t);
    const bt = batidaDe(t);
    const mus = musicaEm(t);
    const hist = naHistoria(t);

    // ----- Bíblia aberta e brilhando -----
    const ab = hist ? liso(t, F("casa", 8) - 0.2, F("casa", 8) + 0.8) : 1;
    folhaE.rotation.z = (1 - ab) * -Math.PI * 0.98;
    const lz = luzLanterna(t) * (lg === "quintal" ? 1 : 0);
    brilhoPag.scale.setScalar(0.4 + 2.6 * lz + 0.15 * Math.sin(t * 6) * lz);
    (brilhoPag.material as THREE.SpriteMaterial).opacity = lz;
    luzPag.intensity = 6 * lz;
    paginaM.emissiveIntensity = 0.1 + 1.6 * lz;

    // ----- Mar, ondas e chuva (superfície) -----
    if (lg === "sup") {
      for (let i = 0; i < NB; i++) {
        const x = (rnd(i * 2.1) - 0.5) * 220, z = -4 - rnd(i * 3.3) * 150;
        const vis = (Math.sin(t * (1.5 + tp * 4) + i) + 1) / 2;
        dummy.position.set(x + Math.sin(t * 0.7 + i) * 0.8, NIVEL + 0.08 + tp * 0.3 * Math.abs(Math.sin(t * 2 + i)), z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.setScalar(vis > 0.45 ? 1 + tp * 2.4 : 0);
        dummy.updateMatrix();
        brilhos.setMatrixAt(i, dummy.matrix);
      }
      brilhos.instanceMatrix.needsUpdate = true;
      barquinhos.forEach((b, k) => { b.position.y = NIVEL + 0.3 + Math.sin(t * 1.3 + k * 2) * (0.12 + 0.3 * tp); b.rotation.z = Math.sin(t * 1.1 + k) * (0.03 + 0.12 * tp); });
    }
    chuva.visible = lg === "sup" && tp > 0.05;
    if (chuva.visible) {
      for (let i = 0; i < NR; i++) {
        const f = (t * (28 + rnd(i) * 10) + rnd(i * 3) * 40) % 40;
        dummy.position.set(camera.position.x + (rnd(i * 5) - 0.5) * 70 + f * 0.6, camera.position.y + 24 - f, camera.position.z + (rnd(i * 7) - 0.5) * 70);
        dummy.rotation.set(0, 0, 0.25);
        dummy.scale.setScalar(tp);
        dummy.updateMatrix();
        chuva.setMatrixAt(i, dummy.matrix);
      }
      chuva.instanceMatrix.needsUpdate = true;
    }

    // ----- Navio -----
    const nz = navioZ(t);
    const roll = (0.03 + 0.2 * tp) * Math.sin(t * 1.4), pit = (0.015 + 0.09 * tp) * Math.sin(t * 1.05 + 1);
    navio.position.set(NAVIO_X, NIVEL + 0.5 + 0.4 * tp * Math.sin(t * 1.7), nz);
    navio.rotation.set(pit, 0, roll);
    rampa.visible = t < T_EMBARCA() + 0.8;
    barris.forEach(({ g, x, z, k }) => {
      const tj = pf("navio", 9, "jogaram") + k * 0.35;
      const u = liso(t, tj, tj + 1.0);
      g.visible = u < 0.999;
      const s = x < 0 ? -1 : 1;
      g.position.set(x + s * 4.2 * u, 1.8 + 1.6 * Math.sin(Math.PI * Math.min(1, u)) - 5 * u * u, z);
      g.rotation.z = s * u * 3;
    });
    // marinheiros
    marin.forEach((m, k) => {
      const md = marinheiroMedo(t);
      const [bx, by, bz] = MARIN_POS[k];
      m.raiz.position.set(bx + Math.sin(t * 1.8 + k * 2) * 0.7 * tp, by, bz + Math.cos(t * 1.5 + k) * 0.5 * tp);
      m.raiz.rotation.y = Math.PI * 0.5 * (k % 2 ? 1 : -1) * 0.5 + (md > 0.3 ? Math.sin(t * 2 + k) * 0.8 : 0.3 * (k - 1));
      m.aplicar(pose(t, bt, { fase: t * 6 + k, andar: tp * 0.5, medo: md * 0.9, ergue: md * (0.5 + 0.5 * Math.abs(Math.sin(t * 3 + k))), alegria: 0, piscar: 0, olhaX: Math.sin(t * 0.4 + k) * 0.3, pitch: md * -0.1 }));
    });

    // ----- Jonas na superfície (porto, navio, praia, Nínive) -----
    const emb = T_EMBARCA();
    const antes = t < emb + 1.3;
    const praia = t >= T_PRAIA();
    const nin = t >= T_NINIVE();
    jonasS.raiz.visible = lg === "sup" && !nin;
    jonasN.raiz.visible = lg === "sup" && nin;
    feixe.visible = lg === "sup" && luzDeus(t) > 0.01;
    (feixe.material as THREE.MeshBasicMaterial).opacity = 0.42 * luzDeus(t);
    feixe.position.set(nin ? -30 : NAVIO_X, 35, nin ? 150 : 3);
    if (lg === "sup" && !nin) {
      const j = jonasS;
      if (!praia) {
        if (antes) {
          navio.remove(j.raiz); sup.add(j.raiz);
          const u = liso(t, emb - 1.2, emb + 1.2);
          const sobe = liso(u, 0.55, 1);
          j.raiz.position.set(NAVIO_X + 0.8 * u, 2.0 * sobe, 4 - 11.8 * u);
          j.raiz.rotation.set(0, u > 0 ? Math.PI : 0.2, 0);
          j.aplicar(pose(t, bt, { fase: t * 8, andar: u > 0.02 && u < 0.98 ? 0.9 : 0, fala: falando("J", t), boca: boca.J(t), olhaY: luzDeus(t) * 0.6, pitch: luzDeus(t) * -0.25, triste: 0.2 }));
        } else {
          sup.remove(j.raiz); navio.add(j.raiz);
          const dorme = jonasDorme(t), lc = lanca(t);
          const bx = lerp(0.8, -1.4, dorme), bz = lerp(1.2, 3.0, dorme);
          let x = bx, y = 1.85, z = bz;
          if (lc > 0) { x = bx + 7.5 * lc; y = 1.85 + 3.2 * Math.sin(Math.PI * Math.min(1, lc)) - 5.5 * lc * lc; z = bz - 0.8 * lc; }
          j.raiz.visible = lc < 0.999;
          j.raiz.position.set(x, y, z);
          j.raiz.rotation.set(-Math.PI / 2 * dorme + lc * 1.4, lerp(0.6, 0.2, dorme) + lc * 2, 0);
          const fl = falando("J", t);
          j.aplicar(pose(t, bt, { fala: fl, boca: boca.J(t), triste: 0.5, medo: lc * 0.9 + marinheiroMedo(t) * 0.4, ergue: lc, piscar: dorme > 0.5 ? 1 : 0, olhaY: -0.2 }));
        }
      } else {
        // Praia: o peixe cospe Jonas em terra seca
        navio.remove(jonasS.raiz); sup.add(jonasS.raiz);
        const u = cospe(t);
        const lev = liso(u, 0.55, 1);
        jonasS.raiz.visible = u > 0.001;
        jonasS.raiz.position.set(lerp(-4, ALVO_JONAS_PRAIA[0], u), Math.max(0, 1.6 + 4 * Math.sin(Math.PI * u) - 1.6 * u), lerp(-1.2, ALVO_JONAS_PRAIA[1], u));
        jonasS.raiz.rotation.set((Math.PI / 2) * (1 - lev) + (lev < 1 ? 0 : 0), 0.4, 0);
        jonasS.aplicar(pose(t, bt, { triste: 0.3 * (1 - lev), alegria: lev * 0.5, olhaY: 0.2, medo: (1 - lev) * 0.5 }));
      }
    }
    // Nínive: Jonas anda até o púlpito e anuncia
    if (lg === "sup" && nin) {
      const u = liso(t, F("ninive", 2) + 0.5, F("ninive", 3) + 1.0);
      jonasN.raiz.position.set(lerp(-34, -4, u), 1.2 * liso(u, 0.9, 1), NIN.z);
      jonasN.raiz.rotation.y = Math.PI / 2;
      const fala4 = t > F("ninive", 4) && t < FA("ninive", 4) ? 1 : 0;
      jonasN.aplicar(pose(t, bt, { fase: t * 8, andar: u > 0.02 && u < 0.97 ? 0.9 : 0, ergue: fala4 * 0.8, fala: fala4, boca: fala4 * (0.4 + 0.5 * Math.abs(Math.sin(t * 9))), olhaY: luzDeus(t) * 0.6, pitch: luzDeus(t) * -0.25, alegria: 0.3 }));
    }
    // Peixe da praia
    {
      const visivel = lg === "sup" && t >= T_PRAIA() - 0.1 && t < T_VOMITA() + 6;
      peixeS.g.visible = visivel;
      if (visivel) {
        const ch = chegaPeixe(t), sai = peixeSai(t);
        const zc = lerp(-82, -8.2, ch) - 36 * sai;
        peixeS.g.position.set(-4, 0.9 + Math.sin(t * 1.3) * 0.12 - 1.5 * sai, zc);
        dia(t, peixeS, bocaPeixe2(t), ch < 1 ? 1 : 0.3);
      }
    }

    // ----- Fundo do mar -----
    if (lg === "fundo") {
      const fx = peixeFx(t);
      const fy = 5.2 + Math.sin(t * 0.9) * 0.25;
      peixeF.g.position.set(fx, fy, -24);
      peixeF.g.rotation.z = Math.sin(t * 0.9) * 0.03;
      dia(t, peixeF, bocaPeixe(t), 1);
      const eng = engolido(t);
      const op = 1 - 0.42 * eng;
      peixeF.mats.slice(0, 3).forEach((m) => { m.opacity = op; });
      peixeF.mats[3].opacity = 1 - 0.3 * eng;
      // Jonas afunda, entra na boca e fica dentro do peixe
      const j = jonasF;
      const desc = liso(t, C("fundo").de, T_ABRE() + 0.1);
      const dentro = jonasNoPeixe(t);
      if (!dentro) {
        fundo.add(j.raiz);
        const mx = fx - 6 * 1.25, my = fy - 1.2;
        const entra = liso(t, T_ABRE() + 0.1, T_ENGOLE() + 0.3);
        const px = lerp(-8, mx, entra), py = lerp(26, 3.8, desc) + (my - 3.8) * entra;
        j.raiz.position.set(px, py, -24);
        j.raiz.rotation.set(0, Math.sin(t * 0.7) * 0.5, Math.sin(t * 0.9) * 0.15);
        j.raiz.scale.setScalar(1);
        j.aplicar(pose(t, bt, { fase: t * 3, ergue: 0.8, medo: 0.7, triste: 0.5, olhaY: 0.3 }));
      } else {
        peixeF.g.add(j.raiz);
        const e2 = liso(t, T_ENGOLE() + 0.3, T_ENGOLE() + 1.8);
        j.raiz.position.set(lerp(-6, 0.2, e2), lerp(-1.0, -2.1, e2), 0);
        j.raiz.rotation.set(0, 0, 0);
        j.raiz.scale.setScalar(lerp(0.8, 0.62, e2));
        const o = oracao(t);
        const fl = falando("J", t);
        j.aplicar(pose(t, bt, { fase: 0, fala: fl, boca: boca.J(t), ergue: 0.3 + 0.7 * o, triste: 0.6 * (1 - o), alegria: o * 0.5, medo: 0.4 * (1 - o), olhaY: 0.2 * o, pitch: o * -0.15 }));
      }
      j.raiz.visible = true;
      // Cardume
      for (let i = 0; i < NP; i++) {
        const lado = i % 2 ? 1 : -1, vel = (0.9 + rnd(i * 5.5) * 1.6) * lado;
        const x = ((rnd(i * 4.4) * 150 + t * vel + 75) % 150 + 150) % 150 - 75;
        const y = 2 + rnd(i * 2.2) * 16 + Math.sin(t * 1.5 + i) * 0.4, z = -8 - rnd(i * 6.6) * 70;
        dummy.position.set(x, y, z);
        dummy.rotation.set(0, vel > 0 ? Math.PI / 2 : -Math.PI / 2, 0);
        dummy.scale.setScalar(1 + (i % 3) * 0.35);
        dummy.updateMatrix();
        peixeC.setMatrixAt(i, dummy.matrix);
        dummy.translateZ(-0.7);
        dummy.rotation.y += Math.sin(t * 9 + i) * 0.4;
        dummy.updateMatrix();
        peixeR.setMatrixAt(i, dummy.matrix);
      }
      peixeC.instanceMatrix.needsUpdate = peixeR.instanceMatrix.needsUpdate = true;
      for (let i = 0; i < NBU; i++) {
        const f = (t * (1.6 + rnd(i) * 1.4) + rnd(i * 3) * 30) % 30;
        dummy.position.set(20 + rnd(i * 5) * 16 + Math.sin(t * 1.4 + i) * 0.5, f, -6 + rnd(i * 7) * 6);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.setScalar(0.5 + rnd(i * 9));
        dummy.updateMatrix();
        bolhas.setMatrixAt(i, dummy.matrix);
      }
      bolhas.instanceMatrix.needsUpdate = true;
      for (let i = 0; i < NK; i++) {
        const x = (rnd(i * 1.7) - 0.5) * 160, z = 6 - rnd(i * 2.9) * 90;
        if ((x > 14 && x < 40 && z > -12) || (x > -55 && x < 45 && z > -40)) { dummy.scale.setScalar(0); dummy.updateMatrix(); algaI.setMatrixAt(i, dummy.matrix); continue; }
        const h = 4 + rnd(i * 3.3) * 6;
        dummy.position.set(x, h / 2, z);
        dummy.rotation.set(0, 0, Math.sin(t * 1.2 + i) * 0.12);
        dummy.scale.set(1, h, 1);
        dummy.updateMatrix();
        algaI.setMatrixAt(i, dummy.matrix);
      }
      algaI.instanceMatrix.needsUpdate = true;
      raios.forEach((r, k) => { (r.material as THREE.MeshBasicMaterial).opacity = 0.05 + 0.05 * Math.sin(t * 0.6 + k * 1.7); });
    }

    // ----- Nínive: povo, rei -----
    if (lg === "sup" && nin) {
      const cr = creu(t), jo = joelhos(t);
      const pula = hop(t, ALVO_T_PERDAO() + 0.2, 0.5, 0.5);
      for (let i = 0; i < NPOVO; i++) {
        const p = povo[i];
        const sc = p.s, kn = 1 - 0.3 * jo;
        const bob = pula * (i % 3 ? 1 : 0.6);
        const sway = Math.sin(t * 1.3 + p.fase) * 0.03 + cr * Math.sin(t * 2 + p.fase) * 0.02;
        dummy.rotation.set(0, -Math.PI / 2 + Math.sin(p.fase) * 0.3 + (cr > 0.2 ? 0.2 : 0), sway + jo * 0.08);
        dummy.scale.set(sc, sc * kn, sc);
        dummy.position.set(p.x, 0.75 * sc * kn + bob, p.z);
        dummy.updateMatrix(); corpoI.setMatrixAt(i, dummy.matrix);
        dummy.position.set(p.x, 0.42 * sc * kn + bob, p.z);
        dummy.updateMatrix(); faixaI.setMatrixAt(i, dummy.matrix);
        dummy.scale.setScalar(sc);
        dummy.position.set(p.x, (1.9 * kn - (1 - kn) * 0.3) * sc + bob, p.z);
        dummy.updateMatrix(); cabecaI.setMatrixAt(i, dummy.matrix);
        dummy.position.set(p.x, (2.25 * kn - (1 - kn) * 0.3) * sc + bob, p.z);
        dummy.updateMatrix(); panoI.setMatrixAt(i, dummy.matrix);
        corpoI.setColorAt(i, cV.set(roupa[i % roupa.length]).lerp(cV2.set(saco[i % saco.length]), cr));
        cabecaI.setColorAt(i, cV.set(peles[(i * 7) % peles.length]));
        panoI.setColorAt(i, cV.set(pano[(i * 5) % pano.length]).lerp(cV2.set(saco[(i + 1) % saco.length]), cr));
        faixaI.setColorAt(i, cV.set(pano[(i * 3 + 2) % pano.length]).multiplyScalar(0.8).lerp(cV2.set(0x4a4238), cr));
      }
      [corpoI, cabecaI, panoI, faixaI].forEach((m) => { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; });
      const rs = reiSaco(t);
      rei.raiz.visible = rs < 0.5; reiS.raiz.visible = rs >= 0.5;
      const fe = t >= F("ninive", 6) ? 1 : 0;
      const sobe = 1 - liso(t, F("ninive", 6) + 0.5, F("ninive", 6) + 2.0);
      [rei, reiS].forEach((r) => {
        r.raiz.position.y = 0.8 + sobe * 0.3;
        r.aplicar(pose(t, bt, { triste: rs * 0.8, ergue: fe * (1 - rs) * 0.8, fala: fe * (1 - rs), boca: fe * (1 - rs) * 0.5 * Math.abs(Math.sin(t * 8)), alegria: 0.2 * (1 - rs), olhaY: -0.1 * rs }));
      });
    } else {
      rei.raiz.visible = reiS.raiz.visible = false;
    }

    // ----- Turma -----
    const g = mus ? gestos(t) : { maos: 0, palmas: 0, pe: 0 };
    (["L", "E", "M"] as Q[]).forEach((q, i) => {
      const ativo = lg === "quintal" ? casaT[q] : divT[q];
      const outro = lg === "quintal" ? divT[q] : casaT[q];
      outro.raiz.visible = false;
      ativo.raiz.visible = true;
      const [x, y, z] = pos(q, t);
      ativo.raiz.position.set(x, y, z);
      const { vx, vz } = andando(q, t);
      const v = Math.hypot(vx, vz);
      const fl = falando(q, t);
      // Na história: enquanto a narradora conta, a turma olha para a ação (de perfil); quando fala, vira para a câmera
      const olhaAcao = lg !== "quintal" && !mus && falando("N", t) > 0;
      const lado = lg === "sup" && t >= T_NINIVE() ? 1 : -1;
      let rep = dan > 0 ? Math.sin(bt * Math.PI * 0.5 + i) * 0.25 * dan : [0.2, 0.35, -0.3][i];
      if (olhaAcao) rep = lado * (1.15 + 0.12 * i);
      if (lg === "quintal" && hist && lendo(t) > 0) rep = Math.atan2(MESA.x - x, MESA.z - z) * 0.5;
      ativo.raiz.rotation.y = v > 0.3 ? Math.atan2(vx, vz) : rep;
      const o = i * 1.1;
      const k = Math.floor((t + o) / 3.1);
      const pisc = Math.exp(-(((t + o - (k * 3.1 + rnd(k + o) * 2.4 + 0.3)) / 0.055) ** 2));
      const medo = q === "M" ? medoMiguel(t) : medoTurma(t);
      const alegria = Math.max(dan, encanto(t), q === "M" ? coragemMiguel(t) : 0);
      const segLuz = q === "L" ? luzLanterna(t) : 0;
      const tr = q === "E" ? tristeEloa(t) : 0;
      ativo.aplicar({
        t, fase: (x + z) * 1.6, andar: 0, danca: dan * (1 - g.maos * 0.5), batida: dan ? bt : t * 2.2, fala: fl * (1 - dan), boca: boca[q](t),
        ergue: segLuz * 0.55, aceno: janela(t, C("tchau").de, C("tchau").de + 0.4, 1e4, 1e4 + 1), piscar: pisc, medo: medo * 0.9,
        triste: Math.max(tr * 0.8, q === "M" ? 0.4 * medoMiguel(t) : 0), alegria: Math.min(1, alegria) * (1 - 0.6 * medo), pitch: olhaAcao ? -0.05 : 0,
        olhaX: fl ? 0 : Math.sin(t * 0.37 + i) * 0.3, olhaY: q === "M" && medoMiguel(t) > 0.3 ? -0.4 : 0,
        luz: segLuz, salto: 0, palmas: g.palmas, pe: g.pe, careta: 0, toc: 0,
        maos: g.maos,
        carrega: 0,
      });
    });
    void TEMPOS; void FA; void MF; void medoTurma;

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

  // Boca do peixe da praia: abre quando vai cuspir Jonas
  const bocaPeixe2 = (t: number) => janela(t, T_VOMITA() - 0.5, T_VOMITA() - 0.1, T_VOMITA() + 1.2, T_VOMITA() + 2.0);
  const hop = (t: number, a: number, h = 0.9, dd = 0.5) => { const s = (t - a) / dd; return s > 0 && s < 1 ? 4 * h * s * (1 - s) : 0; };
  return { raiz: tudo, atualizar };
};
