import * as THREE from "three";
import { janela, liso } from "../mat";
import { construirCenario, gradienteRadial, rnd } from "../ep2/cenario";
import { altura } from "../tempo";
import { ELOA, LUMI, MIGUEL, criarPessoa, type Visual } from "../turma/pessoa";
import { aplicarVisual3d } from "../turma/visual3d";
import {
  BASE, C, CONTAGEM, CHEGADA, DX, DY, F, FA, MESA, MF, OUTRO_LADO, TEMPOS, TRAVESSIA, YB, abertura, andando, batidaDe, boca, coragemMiguel, emMusica, encanto,
  exercito, falando, festa, gestos, lendo, luzLanterna, maoMoises, medoMiguel, medoTurma, musicaEm, naBiblia, naHistoria, noite, nuvemAtras, pf, pos, vento, type Q,
} from "./tempo";

// EP 14 (piloto "Lumi na Bíblia"): quintal da turma + o Mar Vermelho (Êxodo 14), no mesmo mundo, longe um do outro.
// O deserto é um grupo em x = DX; só um dos dois fica visível por vez.

const FUNDO_MAR = -6, NIVEL = -0.3, MURO = 10; // altura das paredes de água
const CORR = 9; // meia largura do corredor seco
const ZP = -10, ZO = -132; // praia de cá e de lá

export const construirMundo = () => {
  const tudo = new THREE.Group();
  const { raiz: quintal, cena, geo } = construirCenario({ livre: [[-8, 44, -16, 9]] });
  tudo.add(quintal);
  const { casa: tc, de, ma } = TEMPOS;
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
        vec3 n = mix(vec3(0.12,0.16,0.36), vec3(0.03,0.05,0.16), smoothstep(0.0,0.6,y));
        vec3 st = vec3(step(0.9975, h(floor(vP*260.0))) * smoothstep(0.05,0.3,y));
        n += st;
        vec3 a = mix(vec3(1.0,0.62,0.36), vec3(0.42,0.5,0.86), smoothstep(0.0,0.45,y));
        c = mix(c, a, uAurora);
        c = mix(c, n, uNoite);
        gl_FragColor = vec4(c,1.0); }`,
  })));
  const lua = new THREE.Sprite(new THREE.SpriteMaterial({ map: gradienteRadial("rgba(255,255,240,1)", "rgba(200,220,255,.4)"), depthWrite: false, fog: false, transparent: true }));
  lua.scale.setScalar(40);
  lua.position.set(-160, 220, -480);
  ceu.add(lua);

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

  // ================= DESERTO E MAR =================
  const deserto = new THREE.Group();
  deserto.position.set(DX, DY, 0);
  tudo.add(deserto);
  const hemiD = new THREE.HemisphereLight(0xfff1d6, 0xb88a5a, 1.45);
  const solD = new THREE.DirectionalLight(0xfff0d0, 2.6);
  deserto.add(hemiD, solD);
  const areia = 0xe8c98e, areia2 = 0xdcb877, areiaMolhada = 0xb89462;
  // Chão: praia de cá (o povo), praia de lá (depois da travessia), corredor e fundo do mar
  bloco(deserto, areia, 700, 2, 330, 0, -1, ZP + 165);
  bloco(deserto, areia, 700, 2, 300, 0, -1, ZO - 150);
  bloco(deserto, areiaMolhada, CORR * 2, 1, ZP - ZO, 0, -1.1, (ZP + ZO) / 2);
  bloco(deserto, 0x9a7a52, 700, 1, ZP - ZO, 0, FUNDO_MAR - 0.5, (ZP + ZO) / 2);
  // Rampas suaves do corredor (entrada e saída)
  for (const z of [ZP - 1.5, ZO + 1.5]) bloco(deserto, areiaMolhada, CORR * 2, 0.6, 3, 0, -0.3, z);
  // Conchas e algas no corredor
  for (let k = 0; k < 70; k++) {
    const x = (rnd(k * 3.1) - 0.5) * (CORR * 2 - 2), z = ZP - 4 - rnd(k * 5.7) * (ZP - ZO - 8);
    if (k % 3) bloco(deserto, [0xfff1e0, 0xffc0a8, 0xf5d9a0][k % 3], 0.3, 0.12, 0.3, x, -0.55, z);
    else { const a = bloco(deserto, [0x3f9b5a, 0x2f7d4a][k % 2], 0.18, 0.9 + rnd(k) * 0.8, 0.18, x, -0.2, z); a.rotation.z = (rnd(k * 9) - 0.5) * 0.5; }
  }
  // Dunas e montanhas
  for (let k = 0; k < 40; k++) {
    const lado = k % 2 ? 1 : -1;
    const x = lado * (60 + rnd(k * 2.3) * 220), z = -20 + rnd(k * 4.1) * 260, w = 18 + rnd(k) * 30, h = 3 + rnd(k * 7) * 6;
    bloco(deserto, k % 3 ? areia2 : areia, w, h, w * 0.8, x, h / 2 - 0.5, z);
    bloco(deserto, areia, w * 0.6, h * 0.5, w * 0.5, x + 2, h + h * 0.25 - 0.6, z - 1);
  }
  for (let k = 0; k < 26; k++) {
    const x = -300 + k * 24 + rnd(k) * 10, h = 30 + rnd(k * 3) * 45, w = 30 + rnd(k * 5) * 20;
    for (let s = 0; s < 4; s++) bloco(deserto, [0xc98e5a, 0xb97f4f, 0xd8a06a][(k + s) % 3], w * (1 - s * 0.22), h / 4, w * 0.6 * (1 - s * 0.2), x, (h / 4) * (s + 0.5) - 1, ZO - 150 - rnd(k) * 40);
  }
  for (let k = 0; k < 18; k++) {
    const x = -240 + k * 28 + rnd(k * 2) * 12, h = 14 + rnd(k * 4) * 18;
    bloco(deserto, [0xd8b07a, 0xc9a06a][k % 2], 26, h, 18, x, h / 2 - 1, 230 + rnd(k * 6) * 30);
  }
  // Palmeiras
  const palmeira = (x: number, z: number, s: number) => {
    const g = new THREE.Group();
    for (let i = 0; i < 6; i++) bloco(g, i % 2 ? 0x8a5a32 : 0x9c6a3c, 0.5, 0.9, 0.5, Math.sin(i * 0.4) * 0.3, 0.45 + i * 0.9, 0);
    for (let k = 0; k < 6; k++) { const f = bloco(g, k % 2 ? 0x3fae5a : 0x2f9b4a, 3.2, 0.18, 0.8, 0, 5.6, 0); f.rotation.y = (k / 6) * Math.PI * 2; f.rotation.z = -0.35; f.position.set(Math.cos((k / 6) * Math.PI * 2) * 1.4, 5.3, -Math.sin((k / 6) * Math.PI * 2) * 1.4); }
    g.position.set(x, 0, z); g.scale.setScalar(s);
    deserto.add(g);
  };
  [[-34, 6], [-40, 22], [32, 26], [40, 8], [-46, -150], [36, -158], [24, -170]].forEach(([x, z], k) => palmeira(x, z, 1 + rnd(k) * 0.3));
  // Pedras
  for (let k = 0; k < 24; k++) bloco(deserto, [0xb8a48a, 0xa8957c][k % 2], 1 + rnd(k) * 2, 0.6 + rnd(k * 2) * 1.2, 1 + rnd(k * 3) * 2, (rnd(k * 5) - 0.5) * 120, 0.2, -6 + rnd(k * 7) * 70);
  // Duna baixa da turma
  bloco(deserto, areia2, 9, 0.5, 4, 16, 0.25, 4.3);

  // ---------- Povo de Israel (instanciado) ----------
  const N = 300;
  const roupa = [0xc9a46a, 0x8a5a3a, 0xe8dcc0, 0x6d7fa8, 0xa8505a, 0x7a8a4a, 0xb88a5a, 0xd9c7a0, 0x5a6a8a];
  const pano = [0xf2ead8, 0xe0c890, 0xb04848, 0x5a78b0, 0xf5f0e6, 0xcf9a4a];
  const peles = [0xc98a5e, 0xd9a07a, 0xa86d48, 0xe0b48e, 0x8a5a3a];
  const corpoI = new THREE.InstancedMesh(caixaG(0.9, 1.5, 0.6), new THREE.MeshLambertMaterial({ color: 0xffffff }), N);
  const cabecaI = new THREE.InstancedMesh(caixaG(0.8, 0.78, 0.76), new THREE.MeshLambertMaterial({ color: 0xffffff }), N);
  const panoI = new THREE.InstancedMesh(caixaG(0.9, 0.5, 0.86), new THREE.MeshLambertMaterial({ color: 0xffffff }), N);
  const pescoco = new THREE.InstancedMesh(caixaG(0.86, 0.12, 0.62), new THREE.MeshLambertMaterial({ color: 0xffffff }), N); // faixa na cintura
  [corpoI, cabecaI, panoI, pescoco].forEach((m) => { m.frustumCulled = false; deserto.add(m); });
  type Pessoa = { gx: number; gz: number; fx: number; fz: number; lane: number; s: number; ts: number; dur: number; fase: number };
  const [ch0, ch1] = CHEGADA(), [tr0, tr1] = TRAVESSIA();
  const povo: Pessoa[] = Array.from({ length: N }, (_, i) => {
    let gx = -28 + rnd(i * 1.3) * 38, gz = -2 + rnd(i * 2.7) * 46;
    if (gx > 9 && gz < 12) gx -= 18; // deixa livre o canto da turma
    const s = rnd(i * 4.4) < 0.25 ? 0.68 : 0.92 + rnd(i * 5.1) * 0.16;
    const ordem = (gz + 2) / 46; // quem está na frente atravessa primeiro
    const ts = tr0 + ordem * (tr1 - tr0 - 13) + rnd(i * 6.6) * 2;
    return { gx, gz, fx: -30 + rnd(i * 7.7) * 60, fz: OUTRO_LADO - 6 - rnd(i * 8.8) * 34, lane: (rnd(i * 9.9) - 0.5) * (CORR * 2 - 3), s, ts, dur: 11 + rnd(i * 3.3) * 2, fase: rnd(i) * 6 };
  });
  povo.forEach((p, i) => {
    corpoI.setColorAt(i, new THREE.Color(roupa[i % roupa.length]));
    cabecaI.setColorAt(i, new THREE.Color(peles[(i * 7) % peles.length]));
    panoI.setColorAt(i, new THREE.Color(pano[(i * 5) % pano.length]));
    pescoco.setColorAt(i, new THREE.Color(pano[(i * 3 + 2) % pano.length]).multiplyScalar(0.8));
  });
  // Ovelhinhas
  const NO = 36;
  const ovelhaC = new THREE.InstancedMesh(caixaG(1.1, 0.8, 1.5), new THREE.MeshLambertMaterial({ color: 0xf6f2ea, emissive: 0xf6f2ea, emissiveIntensity: 0.1 }), NO);
  const ovelhaH = new THREE.InstancedMesh(caixaG(0.5, 0.5, 0.5), new THREE.MeshLambertMaterial({ color: 0x3a302a }), NO);
  [ovelhaC, ovelhaH].forEach((m) => { m.frustumCulled = false; deserto.add(m); });

  // ---------- Moisés e Miriã ----------
  const MOISES: Visual = { pele: 0xc98a5e, cabelo: 0xd8d4cc, roupa: 0x8a5a32, roupa2: 0xe8dcc0, perna: 0x8a5a32, tenis: 0x6a4a2a, sola: 0x4a3420, estiloCabelo: "bone", acessorio: 0xe8dcc0, roupaTipo: "vestido", estampa: "estrela", corEstampa: 0, semEstampa: true, barba: 0xe6e2da, veu: 0xe8dcc0, cajado: true, escala: 1.25 };
  const moises = criarPessoa(MOISES);
  moises.raiz.position.set(0, 0, ZP + 3.5);
  deserto.add(moises.raiz);
  const MIRIA: Visual = { pele: 0xc98a5e, cabelo: 0x3a2a1e, roupa: 0x5a78b0, roupa2: 0xf2ead8, perna: 0x5a78b0, tenis: 0x6a4a2a, sola: 0x4a3420, estiloCabelo: "bone", acessorio: 0xf2ead8, roupaTipo: "vestido", estampa: "estrela", corEstampa: 0, semEstampa: true, veu: 0xf2ead8, escala: 1.15 };
  const miria = criarPessoa(MIRIA);
  deserto.add(miria.raiz);
  const tamborim = new THREE.Group();
  bloco(tamborim, 0xc8843a, 0.9, 0.9, 0.16, 0, 0, 0); bloco(tamborim, 0xfff1d0, 0.7, 0.7, 0.18, 0, 0, 0);
  miria.raiz.add(tamborim);

  aplicarVisual3d(deserto, { alvo: [0, 2, -20], sol: [-45, 60, 45], area: 80 });

  // ---------- Água (depois do visual 3D: não arredonda) ----------
  const aguaM = new THREE.MeshLambertMaterial({ color: 0x2f8fe0, emissive: 0x15508f, emissiveIntensity: 0.55, transparent: true, opacity: 0.8, depthWrite: false });
  const aguaParede = new THREE.MeshLambertMaterial({ color: 0x3aa0f0, emissive: 0x1a5aa0, emissiveIntensity: 0.6, transparent: true, opacity: 0.72, depthWrite: false });
  const zc = (ZP + ZO) / 2, zl = ZP - ZO;
  const marE = peca(deserto, aguaM, 330, 1, zl + 60, -(CORR * 2 + 165), 0, zc);
  const marD = peca(deserto, aguaM, 330, 1, zl + 60, CORR * 2 + 165, 0, zc);
  const longe = peca(deserto, aguaM, 1400, 1, 300, 0, 0, zc - 60); // mar aberto dos dois lados, ao longe
  longe.position.x = 0; longe.scale.set(1400, 1, 60); longe.position.z = ZO - 330;
  const paredes = [-1, 1].map((s) => peca(deserto, aguaParede, CORR, 1, zl, s * (CORR * 1.5), 0, zc));
  const meio = peca(deserto, aguaM, CORR * 2, 1, zl, 0, 0, zc);
  const espumas = [-1, 1].map((s) => peca(deserto, new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0xcfe8ff, emissiveIntensity: 0.3, transparent: true, opacity: 0.55, depthWrite: false }), 1.2, 0.35, zl, s * (CORR + 0.7), 0, zc));
  // Brilhos na água (ondas)
  const NB = 160;
  const brilhos = new THREE.InstancedMesh(caixaG(1.6, 0.06, 0.25), new THREE.MeshBasicMaterial({ color: 0xdff2ff, transparent: true, opacity: 0.8 }), NB);
  brilhos.frustumCulled = false;
  deserto.add(brilhos);
  // Peixes dentro das paredes de água
  const NP = 70;
  const peixeC = new THREE.InstancedMesh(caixaG(0.5, 0.45, 1.1), new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0.25 }), NP);
  const peixeR = new THREE.InstancedMesh(caixaG(0.12, 0.5, 0.45), new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0.25 }), NP);
  const coresPeixe = [0xff8a2b, 0xffd23f, 0x46a6ff, 0xff5fa2, 0x3fdc66, 0xffffff];
  for (let i = 0; i < NP; i++) { const c = new THREE.Color(coresPeixe[i % coresPeixe.length]); peixeC.setColorAt(i, c); peixeR.setColorAt(i, c); }
  [peixeC, peixeR].forEach((m) => { m.frustumCulled = false; m.renderOrder = 2; deserto.add(m); });
  // Os três peixes da contagem (grandes, perto da turma, na parede da esquerda dela)
  const peixes3 = [0xff8a2b, 0xffd23f, 0xff5fa2].map((c, k) => {
    const g = new THREE.Group();
    bloco(g, c, 0.9, 0.8, 1.8, 0, 0, 0);
    bloco(g, c, 0.16, 0.9, 0.7, 0, 0, -1.2);
    bloco(g, 0xffffff, 0.92, 0.22, 0.22, 0, 0.12, 0.6);
    bloco(g, 0x1d1633, 0.95, 0.12, 0.12, 0, 0.12, 0.62);
    g.position.set(CORR + 0.9, 1.4 + k * 1.3, -50 - k * 4.2);
    g.rotation.y = Math.PI;
    deserto.add(g);
    return g;
  });

  // ---------- Coluna de nuvem / de fogo ----------
  const coluna = new THREE.Group();
  deserto.add(coluna);
  const nuvemM = new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0xdfe8ff, emissiveIntensity: 0.35, transparent: true, opacity: 0.92 });
  const puffs: THREE.Mesh[] = [];
  for (let k = 0; k < 34; k++) {
    const y = k * 1.4, r = 3.2 + Math.sin(k * 0.7) * 0.8 + rnd(k) * 1.2;
    const m = peca(coluna, nuvemM, r * 2, 2.6, r * 2, Math.sin(k * 1.9) * 1.2, y + 1.3, Math.cos(k * 1.3) * 1.2);
    m.rotation.y = k * 0.6;
    puffs.push(m);
  }
  const fogoL = new THREE.PointLight(0xff9a3c, 0, 120, 1.2);
  fogoL.position.y = 18;
  coluna.add(fogoL);

  // ---------- Exército do faraó (lá longe) ----------
  const exercitoG = new THREE.Group();
  deserto.add(exercitoG);
  const carros = Array.from({ length: 9 }, (_, k) => {
    const g = new THREE.Group();
    bloco(g, 0xd9a83a, 1.8, 1.2, 1.4, 0, 1.2, 0);
    for (const s of [-1, 1]) { const r = bloco(g, 0x5a3a22, 0.2, 1.4, 1.4, s * 1.0, 0.7, 0); r.rotation.x = Math.PI / 4; }
    bloco(g, 0x3a2a1e, 1.0, 1.2, 2.4, 0, 1.0, -2.4); // cavalo
    bloco(g, 0x3a2a1e, 0.6, 0.9, 0.9, 0, 1.9, -3.5);
    bloco(g, 0xc9a46a, 0.7, 1.2, 0.6, 0, 2.3, 0.2); // soldado
    bloco(g, 0x3d6ad9, 0.74, 0.4, 0.66, 0, 3.0, 0.2);
    g.position.set(-30 + k * 7.5 + rnd(k) * 3, 0, 0);
    g.rotation.y = Math.PI;
    exercitoG.add(g);
    return g;
  });
  const poeiraM = new THREE.SpriteMaterial({ map: gradienteRadial("rgba(230,205,160,.9)", "rgba(230,205,160,.3)"), transparent: true, depthWrite: false });
  const poeira = Array.from({ length: 22 }, () => { const s = new THREE.Sprite(poeiraM); exercitoG.add(s); return s; });

  // ---------- Turma (normal no quintal, de turista na Bíblia) ----------
  const TUR_L: Visual = { ...LUMI, chapeu: 0xf2e2b0 }, TUR_E: Visual = { ...ELOA, chapeu: 0xffe08a }, TUR_M: Visual = { ...MIGUEL, binoculo: true };
  const turmaG = new THREE.Group();
  tudo.add(turmaG);
  const casaT = { L: criarPessoa(LUMI), E: criarPessoa(ELOA), M: criarPessoa(MIGUEL) };
  const turT = { L: criarPessoa(TUR_L), E: criarPessoa(TUR_E), M: criarPessoa(TUR_M) };
  [...Object.values(casaT), ...Object.values(turT)].forEach((p) => turmaG.add(p.raiz));
  aplicarVisual3d(turmaG, {});

  // ---------- Partículas: areia no vento, borrifo, faíscas da contagem ----------
  const NV = 500;
  const graos = new THREE.InstancedMesh(caixaG(0.12, 0.12, 0.12), new THREE.MeshBasicMaterial({ color: 0xffffff }), NV);
  graos.frustumCulled = false;
  deserto.add(graos);
  const NF = 400;
  const fagulhas = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: 0xffffff }), NF);
  fagulhas.frustumCulled = false;
  tudo.add(fagulhas);
  const PALETA = [0xff5a4a, 0xffc928, 0x3fdc66, 0x46a6ff, 0xb566ff, 0xff74b8];
  type Ex = { t: number; p: [number, number, number]; n: number; v: number; vida: number; cor: number[]; g: number; s: number };
  const expl: Ex[] = [];
  CONTAGEM.forEach(([a], k) => { const p = peixes3[k].position; expl.push({ t: a, p: [DX + p.x - 0.6, DY + p.y, p.z], n: 40, v: 3.5, vida: 0.9, cor: [[0xff8a2b, 0xffd23f, 0xff5fa2][k], 0xffffff], g: 1, s: 0.14 }); });
  expl.push({ t: pf("casa", 10, "dentro") - 0.6, p: [MESA.x, yH + 1.6, MESA.z], n: 120, v: 5, vida: 1.4, cor: [0xffe9a8, 0xffffff, 0xffd84a], g: -1, s: 0.16 });

  const dummy = new THREE.Object3D();
  const cV = new THREE.Color();
  const lerp = (a: number, b: number, m: number) => a + (b - a) * m;

  const atualizar = (t: number, camera: THREE.Camera) => {
    ceu.position.copy(camera.position);
    const bib = naBiblia(t);
    quintal.visible = !bib;
    deserto.visible = bib;
    const nt = noite(t);
    const aurora = bib ? janela(t, TEMPOS.ma(4) - 1.0, TEMPOS.ma(4) + 1.5, TEMPOS.ma(7), TEMPOS.ma(9)) * 0.75 : 0;
    uCeu.uNoite.value = nt * 0.92;
    uCeu.uAurora.value = aurora;
    uCeu.uDeserto.value = bib ? 1 : 0;
    lua.visible = nt > 0.05;
    (lua.material as THREE.SpriteMaterial).opacity = nt;
    cena.hemi.intensity = 2.0;
    cena.lua.intensity = 2.6;
    hemiD.intensity = 1.45 * (1 - 0.75 * nt);
    solD.intensity = 2.5 * (1 - 0.88 * nt);
    solD.color.setRGB(1, 0.94 - 0.18 * aurora, 0.82 - 0.3 * aurora);
    hemiD.color.setRGB(1 - 0.5 * nt, 0.95 - 0.4 * nt, 0.84 - 0.1 * nt);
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

    // ----- Mar -----
    const a = abertura(t);
    const topoParede = lerp(NIVEL, MURO, liso(a, 0, 1));
    const hP = topoParede - FUNDO_MAR;
    paredes.forEach((p, k) => {
      p.scale.y = hP; p.position.y = FUNDO_MAR + hP / 2;
      // a parede se afasta um pouco do meio enquanto sobe
      p.position.x = (k ? 1 : -1) * (CORR * 1.5 + 0.0 * a);
    });
    espumas.forEach((e, k) => {
      e.visible = a > 0.05;
      e.position.y = topoParede + 0.15 + Math.sin(t * 3 + k) * 0.08;
      e.scale.y = 0.35 + 0.2 * a;
    });
    const hM = Math.max(0.01, (NIVEL - FUNDO_MAR) * (1 - liso(a, 0.1, 0.8)));
    meio.scale.y = hM; meio.position.y = FUNDO_MAR + hM / 2; meio.visible = hM > 0.05;
    [marE, marD].forEach((m) => { m.scale.y = NIVEL - FUNDO_MAR; m.position.y = FUNDO_MAR + (NIVEL - FUNDO_MAR) / 2; });
    longe.scale.y = NIVEL - FUNDO_MAR; longe.position.y = FUNDO_MAR + (NIVEL - FUNDO_MAR) / 2;
    const vt = vento(t);
    for (let i = 0; i < NB; i++) {
      const x = (rnd(i * 2.1) - 0.5) * 300, z = ZP - 2 - rnd(i * 3.3) * 140;
      const emCorr = Math.abs(x) < CORR * 2;
      const y = emCorr ? topoParede + 0.2 : NIVEL + 0.06;
      const vis = (Math.sin(t * (1.5 + vt * 4) + i) + 1) / 2;
      dummy.position.set(x + Math.sin(t * 0.7 + i) * 0.8, y, z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.setScalar(bib && vis > 0.45 && !(emCorr && a > 0.05 && a < 0.95) ? 1 + vt : 0);
      dummy.updateMatrix();
      brilhos.setMatrixAt(i, dummy.matrix);
    }
    brilhos.instanceMatrix.needsUpdate = true;
    // Peixes nadando dentro das paredes (só com o mar aberto)
    for (let i = 0; i < NP; i++) {
      const lado = i % 2 ? 1 : -1;
      const fundo = rnd(i * 4.4);
      const x = lado * (CORR + 0.6 + fundo * (CORR - 1.4));
      const yAlvo = FUNDO_MAR + 1 + rnd(i * 2.2) * (hP - 2.2);
      const vel = (0.8 + rnd(i * 5.5) * 1.4) * (i % 3 ? 1 : -1);
      const z = ZO + 4 + ((((rnd(i * 6.6) * (zl - 8) + t * vel) % (zl - 8)) + (zl - 8)) % (zl - 8));
      dummy.position.set(x, yAlvo + Math.sin(t * 2 + i) * 0.2, z);
      dummy.rotation.set(0, vel > 0 ? 0 : Math.PI, 0);
      dummy.scale.setScalar(a > 0.6 ? 1 : 0);
      dummy.updateMatrix();
      peixeC.setMatrixAt(i, dummy.matrix);
      dummy.translateZ(-0.7);
      dummy.rotation.y += Math.sin(t * 9 + i) * 0.4;
      dummy.updateMatrix();
      peixeR.setMatrixAt(i, dummy.matrix);
    }
    peixeC.instanceMatrix.needsUpdate = peixeR.instanceMatrix.needsUpdate = true;
    peixes3.forEach((g, k) => {
      g.visible = a > 0.7;
      const ct = CONTAGEM[k]?.[0] ?? -99;
      const pulso = 1 + 0.35 * Math.exp(-Math.max(0, t - ct) * 4) * (t > ct ? 1 : 0);
      g.scale.setScalar(pulso);
      g.position.z = -50 - k * 4.2 + Math.sin(t * 0.8 + k) * 1.2;
      g.position.y = 1.4 + k * 1.3 + Math.sin(t * 1.6 + k) * 0.15;
      g.children[1].rotation.y = Math.sin(t * 8 + k) * 0.5;
    });

    // ----- Coluna de nuvem (na frente, depois atrás do povo; de noite vira fogo) -----
    const na = nuvemAtras(t);
    coluna.position.set(lerp(-26, -6, na), 0, lerp(-34, 74, na));
    puffs.forEach((m, k) => { m.rotation.y = k * 0.6 + t * 0.15 * (k % 2 ? 1 : -1); });
    const fogo = nt;
    nuvemM.color.setRGB(1, 1 - 0.35 * fogo, 1 - 0.75 * fogo);
    nuvemM.emissive.setRGB(0.87 + 0.13 * fogo, 0.9 - 0.35 * fogo, 1 - 0.85 * fogo);
    nuvemM.emissiveIntensity = 0.35 + 0.9 * fogo;
    fogoL.intensity = 260 * fogo;

    // ----- Exército -----
    const ex = exercito(t);
    exercitoG.visible = bib && ex > 0.001;
    exercitoG.position.set(0, 0, lerp(175, 112, ex));
    carros.forEach((g, k) => { g.position.y = Math.abs(Math.sin(t * 9 + k)) * 0.12 * (ex < 0.999 ? 1 : 0); });
    poeira.forEach((s, k) => {
      const f = (t * 0.6 + k / 22) % 1;
      s.position.set(-34 + (k % 11) * 7, 1 + f * 5, 4 + f * 12);
      s.scale.setScalar(4 + f * 9);
      s.material.opacity = (1 - f) * 0.7 * (ex < 0.999 ? 1 : 0.25);
    });

    // ----- Moisés -----
    const mo = maoMoises(t);
    const falaMo = falando("O", t);
    moises.raiz.rotation.y = t < C("mar").de ? 0.2 : Math.PI + 0.25;
    moises.aplicar({ t, fase: 0, andar: 0, danca: 0, batida: bt, fala: falaMo, boca: boca.O(t), ergue: mo, aceno: 0, piscar: 0, medo: 0, triste: 0, alegria: 0.4 + 0.4 * festa(t), pitch: falaMo ? 0 : -0.1, olhaX: 0, olhaY: 0, luz: 0, salto: 0, maos: festa(t) * Math.abs(Math.sin(t * 3)) });
    // Depois da travessia, Moisés está do outro lado
    moises.raiz.position.set(t > TEMPOS.ma(15) ? 2 : 0, 0, t > TEMPOS.ma(15) ? ZO - 4 : ZP + 3.5);
    if (t > TEMPOS.ma(15)) moises.raiz.rotation.y = 0;

    // ----- Miriã com o tamborim (Êxodo 15:20) -----
    const fe = festa(t);
    miria.raiz.visible = fe > 0.01;
    miria.raiz.position.set(-3, 0, OUTRO_LADO - 2.5);
    miria.raiz.rotation.y = 0.3;
    miria.aplicar({ t, fase: 0, andar: 0, danca: fe, batida: bt * 1.2 + t * 2, fala: 0, boca: 0.4 * fe, ergue: fe, aceno: 0, piscar: 0, medo: 0, triste: 0, alegria: 1, pitch: 0, olhaX: 0, olhaY: 0, luz: 0, salto: 0 });
    tamborim.visible = fe > 0.01;
    tamborim.position.set(1.2, 2.8 + Math.sin(t * 9) * 0.12, 0.25);
    tamborim.rotation.set(0.2, 0.3, Math.sin(t * 9) * 0.3);

    // ----- Povo -----
    for (let i = 0; i < N; i++) {
      const p = povo[i];
      let x = p.gx, z = p.gz, mexe = 0, dir = Math.PI; // de frente para o mar (-z)
      const chega = liso(t, ch0 + (i % 30) * 0.25, ch1 + (i % 30) * 0.25);
      if (t < ch1 + 8) { z = p.gz + (1 - chega) * 40; mexe = chega < 1 && chega > 0 ? 1 : 0; }
      const u = (t - p.ts) / p.dur;
      if (u > 0) {
        const e = [p.lane, ZP + 2], s2 = [p.lane, ZO - 2];
        if (u < 0.15) { const m = u / 0.15; x = lerp(p.gx, e[0], m); z = lerp(p.gz, e[1], m); }
        else if (u < 0.85) { const m = (u - 0.15) / 0.7; x = e[0]; z = lerp(e[1], s2[1], m); }
        else { const m = Math.min(1, (u - 0.85) / 0.15); x = lerp(s2[0], p.fx, m); z = lerp(s2[1], p.fz, m); }
        mexe = u < 1 ? 1 : 0;
        if (u >= 1) dir = 0; // do outro lado, olhando para trás (para o mar)
      }
      const pula = fe * Math.max(0, Math.sin(t * 7 + p.fase)) * 0.5;
      const bob = mexe * Math.abs(Math.sin(t * 7 + p.fase)) * 0.12 + pula;
      const sc = p.s;
      const sway = medoTurma(t) * Math.sin(t * 20 + i) * 0.04;
      dummy.rotation.set(0, dir + Math.sin(p.fase + t * 0.3) * 0.25, sway);
      dummy.scale.setScalar(sc);
      dummy.position.set(x, 0.75 * sc + bob, z);
      dummy.updateMatrix(); corpoI.setMatrixAt(i, dummy.matrix);
      dummy.position.set(x, 0.42 * sc + bob, z);
      dummy.updateMatrix(); pescoco.setMatrixAt(i, dummy.matrix);
      dummy.position.set(x, 1.9 * sc + bob, z);
      dummy.updateMatrix(); cabecaI.setMatrixAt(i, dummy.matrix);
      dummy.position.set(x, 2.25 * sc + bob, z - 0.04 * sc);
      dummy.updateMatrix(); panoI.setMatrixAt(i, dummy.matrix);
      if (i < NO) {
        const k = i;
        dummy.rotation.set(0, dir, 0);
        dummy.scale.setScalar(1);
        const ox = 1.4 + (k % 3) * 0.6, oz = 0.8;
        dummy.position.set(x + ox, 0.7 + bob * 0.6, z + oz);
        dummy.updateMatrix(); ovelhaC.setMatrixAt(k, dummy.matrix);
        dummy.position.set(x + ox, 1.05 + bob * 0.6, z + oz + (dir === 0 ? 0.85 : -0.85));
        dummy.updateMatrix(); ovelhaH.setMatrixAt(k, dummy.matrix);
      }
    }
    [corpoI, cabecaI, panoI, pescoco, ovelhaC, ovelhaH].forEach((m) => { m.instanceMatrix.needsUpdate = true; });

    // ----- Areia voando no vento -----
    for (let i = 0; i < NV; i++) {
      const f = (t * (8 + rnd(i) * 6) + rnd(i * 3) * 120) % 120;
      dummy.position.set(-60 + f, 0.3 + rnd(i * 5) * 6, ZP + 4 - rnd(i * 7) * 120 + Math.sin(t + i) * 2);
      dummy.rotation.set(t + i, t * 2, 0);
      dummy.scale.setScalar(vt > 0.02 ? vt : 0);
      dummy.updateMatrix();
      graos.setMatrixAt(i, dummy.matrix);
      graos.setColorAt(i, cV.set(i % 3 ? 0xf2dcae : 0xcfe8ff));
    }
    graos.instanceMatrix.needsUpdate = true;
    if (graos.instanceColor) graos.instanceColor.needsUpdate = true;

    // ----- Turma -----
    const g = mus ? gestos(t) : { maos: 0, palmas: 0, pe: 0 };
    (["L", "E", "M"] as Q[]).forEach((q, i) => {
      const ativo = bib ? turT[q] : casaT[q];
      const outro = bib ? casaT[q] : turT[q];
      outro.raiz.visible = false;
      ativo.raiz.visible = true;
      const [x, y, z] = pos(q, t);
      ativo.raiz.position.set(x, y, z);
      const { vx, vz } = andando(q, t);
      const v = Math.hypot(vx, vz);
      const dirA = v > 0.3 ? Math.atan2(vx, vz) : 0;
      // No deserto, quando o mar é o assunto, a turma vira para o mar (meio de lado, para a câmera ver o rosto)
      const olhaMar = bib && t < TEMPOS.ma(11) && (t > TEMPOS.de(8) && t < FA("deserto", 9) + 0.5 || t > TEMPOS.ma(0) && t < FA("mar", 6) + 0.5);
      const olhaPovo = bib && t > TEMPOS.de(1) && t < FA("deserto", 3) + 0.3;
      const olhaPeixe = bib && t > TEMPOS.ma(12) && t < FA("mar", 13) + 0.2;
      let rep = dan > 0 ? Math.sin(bt * Math.PI * 0.5 + i) * 0.25 * dan : [0.2, 0.35, -0.3][i];
      if (olhaMar) rep = Math.PI * 0.72 * (q === "M" ? -1 : 1);
      if (olhaPovo) rep = -0.9;
      if (olhaPeixe) rep = Math.PI / 2 + 0.4;
      if (!bib && hist && lendo(t) > 0) rep = Math.atan2(MESA.x - x, MESA.z - z) * 0.5;
      ativo.raiz.rotation.y = v > 0.3 ? dirA : rep;
      const fl = falando(q, t);
      const o = i * 1.1;
      const k = Math.floor((t + o) / 3.1);
      const pisc = Math.exp(-(((t + o - (k * 3.1 + rnd(k + o) * 2.4 + 0.3)) / 0.055) ** 2));
      const medo = q === "M" ? medoMiguel(t) : medoTurma(t);
      const alegria = Math.max(dan, encanto(t), q === "M" ? coragemMiguel(t) : 0, festa(t));
      const segLuz = q === "L" ? luzLanterna(t) : 0;
      ativo.aplicar({
        t, fase: (x + z) * 1.6, andar: Math.min(1, v * 0.8), danca: Math.max(dan, festa(t) * 0.8) * (1 - g.maos * 0.5), batida: dan ? bt : t * 2.2, fala: fl * (1 - dan), boca: boca[q](t),
        ergue: Math.max(segLuz * 0.55, q === "E" ? vento(t) * 0.8 : 0), aceno: janela(t, C("tchau").de, C("tchau").de + 0.4, 1e4, 1e4 + 1), piscar: pisc, medo: medo * 0.9,
        triste: q === "M" ? 0.4 * medoMiguel(t) : 0, alegria: Math.min(1, alegria) * (1 - 0.6 * medo), pitch: olhaMar ? -0.05 : 0,
        olhaX: fl ? 0 : Math.sin(t * 0.37 + i) * 0.3, olhaY: q === "M" && medoMiguel(t) > 0.3 ? -0.4 : olhaPeixe ? 0.25 : 0,
        luz: segLuz, salto: 0, palmas: Math.max(g.palmas, festa(t) * Math.max(0, Math.sin(t * 6))), pe: g.pe, careta: 0, toc: 0,
        maos: Math.max(g.maos, bib ? janela(t, TEMPOS.ma(5) - 0.1, TEMPOS.ma(5) + 0.2, FA("mar", 5), FA("mar", 5) + 0.3) : 0, q === "M" ? janela(t, TEMPOS.ma(14) + 0.8, TEMPOS.ma(14) + 1.1, FA("mar", 14), FA("mar", 14) + 0.3) : 0),
        carrega: 0,
      });
    });
    void de; void ma; void BASE; void MF;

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
    void PALETA;
  };
  return { raiz: tudo, atualizar };
};
