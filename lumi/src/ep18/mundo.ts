import * as THREE from "three";
import { janela, liso } from "../mat";
import { construirCenario, gradienteRadial, rnd } from "../ep2/cenario";
import { altura } from "../tempo";
import { ELOA, LUMI, MIGUEL, criarPessoa, type Visual } from "../turma/pessoa";
import { aplicarVisual3d } from "../turma/visual3d";
import { criarBorboletas, criarNuvens, criarPassaros } from "../kit/vida";
import { criarCachorro } from "../kit/bichos";
import { criarFigurante, pose } from "../kit/figurantes";
import { criarCidadeAntiga, criarTocha, criarVaso } from "../kit/biblico";
import {
  BASE, C, CASA_D, CX, DX, DY, F, FA, MESA, MF, TEMPOS, TRONO, YB, ajoelha, anel, anjo, batidaDe, boca, coragemMiguel, desce, emMusica, encanto,
  falando, gestos, lendo, leoesPerto, leoesQuietos, luzLanterna, medoMiguel, medoTurma, musicaEm, naBiblia, naHistoria, noite, orando, pedra, pf, pos, reiDeUm, reiTriste, reverencia, andando, type Q,
} from "./tempo";

// EP 18 (série "Lumi na Bíblia"): quintal da turma + Babilônia (palácio do rei Dario e cova dos leões, Daniel 6), no mesmo mundo, longe um do outro.
// A Babilônia é um grupo em x = DX; só um dos dois lugares fica visível por vez.

export const construirMundo = () => {
  const tudo = new THREE.Group();
  const { raiz: quintal, cena, geo } = construirCenario({ livre: [[-8, 44, -16, 9]], enfeites: true });
  tudo.add(quintal);
  const { pa, co } = TEMPOS;

  // ---------- Kit (26/11/2026): quintal vivo e palácio com gente e objetos; vivos[] anima tudo a cada quadro ----------
  const vivos: ((t: number) => void)[] = [];
  const nuvens = criarNuvens(); quintal.add(nuvens.raiz); vivos.push(nuvens.atualizar);
  const passaros = criarPassaros({ centro: [10, 34, -70] }); quintal.add(passaros.raiz); vivos.push(passaros.atualizar);
  const borbo = criarBorboletas({ centro: [-19, altura(-19, 4) + 1.2, 4], raio: 6 }); quintal.add(borbo.raiz); vivos.push(borbo.atualizar);
  const cachorro = criarCachorro(); cachorro.raiz.position.set(-14, altura(-14, 2), 2); cachorro.raiz.rotation.y = 0.5; quintal.add(cachorro.raiz); vivos.push((t) => cachorro.atualizar(t));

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


  // ================= BABILÔNIA: PALÁCIO DO REI DARIO E COVA DOS LEÕES =================
  const bab = new THREE.Group();
  bab.position.set(DX, DY, 0);
  tudo.add(bab);
  const hemiD = new THREE.HemisphereLight(0xfff1d6, 0xb88a5a, 1.45);
  const solD = new THREE.DirectionalLight(0xfff0d0, 2.6);
  bab.add(hemiD, solD);
  const areia = 0xd9b676, areia2 = 0xc9a060, laje = 0xb9aa92, laje2 = 0xa89880, ouro = 0xe8b830, vinho = 0xb03a3a;
  bloco(bab, areia, 1000, 2, 700, 250, -1, -100);
  const pal = new THREE.Group(); // tudo do palácio e da casa de Daniel
  bab.add(pal);
  // Praça do palácio (lajotas) e tapete vermelho até o trono
  for (let i = -7; i <= 7; i++) for (let j = -9; j <= 5; j++) bloco(pal, (i + j) & 1 ? laje : laje2, 6, 0.12, 6, i * 6, 0.05, j * 6);
  bloco(pal, vinho, 5, 0.16, 46, TRONO.x, 0.12, -17);
  // Fundo do palácio: parede, colunas e viga
  bloco(pal, 0x2d63b0, 100, 17, 3, 0, 8.5, -54);
  for (let k = -6; k <= 6; k++) bloco(pal, 0xf0d060, 5, 1.2, 0.3, k * 8, 4, -52.4); // frisos dourados (portão azul de Babilônia)
  for (let k = -5; k <= 5; k++) {
    bloco(pal, 0xf6ead2, 2.8, 12.4, 2.8, k * 9, 6.2, -49);
    bloco(pal, ouro, 3.6, 0.7, 3.6, k * 9, 12.7, -49);
    bloco(pal, ouro, 3.6, 0.6, 3.6, k * 9, 0.3, -49);
  }
  bloco(pal, 0xf6ead2, 108, 2, 4, 0, 14, -49);
  bloco(pal, ouro, 108, 0.5, 4.4, 0, 15.2, -49);
  [-27, -9, 9, 27].forEach((x, k) => bloco(pal, [0x5a3aa8, 0xc84848][k % 2], 2.4, 7, 0.2, x, 8.5, -47.4));
  // Degraus e trono
  for (let s = 0; s < 3; s++) bloco(pal, s % 2 ? 0xc84848 : vinho, 22 - s * 4, 0.5, 11 - s * 2, TRONO.x, 0.25 + s * 0.5, -41);
  bloco(pal, ouro, 3.6, 1.3, 3, 0, 2.15, -43.2);
  bloco(pal, ouro, 3.8, 5.6, 0.6, 0, 4.6, -44.6);
  for (const s of [-1, 1]) bloco(pal, ouro, 0.5, 1.2, 3, s * 1.9, 2.8, -43.2);
  // Braseiros
  const chamas: THREE.Mesh[] = [];
  for (const x of [-26, -14, 14, 26]) {
    bloco(pal, 0x5a4a3a, 1.8, 1.8, 1.8, x, 0.9, -33);
    chamas.push(bloco(pal, new THREE.MeshBasicMaterial({ color: 0xff8a2a }), 1.1, 1.1, 1.1, x, 2.2, -33));
  }
  // Kit: guardas dos dois lados do trono, tochas entre as colunas, vasos e casas de tijolo nas laterais da praça
  const guardas = [-1, 1].map((s, k) => { const g = criarFigurante("soldado", 11 + k); g.raiz.position.set(s * 12.5, 0, -40); pal.add(g.raiz); return g; });
  vivos.push((t) => guardas.forEach((g, k) => g.aplicar(pose(t, { fase: k, olhaX: Math.sin(t * 0.4 + k) * 0.3 }))));
  for (const x of [-31.5, -22.5, -4.5, 4.5, 22.5, 31.5]) { const tc = criarTocha(); tc.raiz.position.set(x, 0, -46.5); tc.raiz.scale.setScalar(2.2); pal.add(tc.raiz); vivos.push(tc.atualizar); }
  [-36, -18, 18, 36].forEach((x, k) => { const v = criarVaso({ cor: [0xc0683a, 0x3a6aa8][k % 2] }); v.position.set(x, 0, -45); v.scale.setScalar(1.8); pal.add(v); });
  for (const s2 of [-1, 1]) { const cid = criarCidadeAntiga({ largura: 50, profundidade: 40, casas: 8, semente: 20 + s2 }); cid.position.set(s2 * 75, 0, 6); cid.rotation.y = Math.PI / 2; pal.add(cid); }
  // Palmeiras
  const palmeira = (pai: THREE.Object3D, x: number, z: number, s: number) => {
    const g = new THREE.Group();
    for (let i = 0; i < 6; i++) bloco(g, i % 2 ? 0x8a5a32 : 0x9c6a3c, 0.5, 0.9, 0.5, Math.sin(i * 0.4) * 0.3, 0.45 + i * 0.9, 0);
    for (let k = 0; k < 6; k++) { const f = bloco(g, k % 2 ? 0x3fae5a : 0x2f9b4a, 3.2, 0.18, 0.8, 0, 5.6, 0); f.rotation.y = (k / 6) * Math.PI * 2; f.rotation.z = -0.35; f.position.set(Math.cos((k / 6) * Math.PI * 2) * 1.4, 5.3, -Math.sin((k / 6) * Math.PI * 2) * 1.4); }
    g.position.set(x, 0, z); g.scale.setScalar(s);
    pai.add(g);
  };
  [[-62, 8], [62, 4], [-54, -22], [56, -24], [-70, -10], [72, -8]].forEach(([x, z], k) => palmeira(pal, x, z, 1 + rnd(k) * 0.3));
  // Cidade de Babilônia ao longe e um zigurate
  for (let k = 0; k < 40; k++) {
    const lado = k % 2 ? 1 : -1;
    const x = lado * (66 + rnd(k * 2.3) * 200), z = -75 - rnd(k * 4.1) * 180, w = 14 + rnd(k) * 22, h = 8 + rnd(k * 7) * 34;
    bloco(pal, [0xc47a4a, 0xb06a3c, 0xd98f5a][k % 3], w, h, w * 0.8, x, h / 2 - 0.5, z);
    if (h > 24) bloco(pal, ouro, w * 0.6, 1.2, w * 0.5, x, h + 0.1, z);
  }
  for (let s = 0; s < 5; s++) bloco(pal, [0xd8b07a, 0xc9a06a][s % 2], 60 - s * 10, 7, 60 - s * 10, -110, 3.5 + s * 7, -190);

  // ---------- Quarto de Daniel: janelas abertas para Jerusalém (Daniel 6:10) ----------
  const casaD = new THREE.Group();
  casaD.position.set(CASA_D.x, 0, CASA_D.z);
  pal.add(casaD);
  const paredeC = 0xe9d6ae;
  bloco(casaD, 0xb89462, 14, 0.3, 12, 0, 0.15, 0);
  bloco(casaD, 0x3d6ad9, 4, 0.12, 5, -3.5, 0.36, 0);
  bloco(casaD, paredeC, 14.8, 8, 0.8, 0, 4, -6);
  bloco(casaD, paredeC, 0.8, 8, 12.8, -7, 4, 0);
  bloco(casaD, paredeC, 0.8, 2.4, 12.8, 7, 1.2, 0); // lado direito: janela grande entre o peitoril e a verga
  bloco(casaD, paredeC, 0.8, 1.8, 12.8, 7, 7.1, 0);
  bloco(casaD, paredeC, 0.8, 4.2, 3.6, 7, 4.5, -4.6);
  bloco(casaD, paredeC, 0.8, 4.2, 3.6, 7, 4.5, 4.6);
  bloco(casaD, 0x8a5a2a, 0.9, 0.3, 5.6, 7, 2.5, 0);
  bloco(casaD, 0x8a5a2a, 0.9, 0.3, 5.6, 7, 6.1, 0);
  bloco(casaD, 0xd8b07a, 15, 0.6, 1.2, 0, 8.3, -6);

  // ---------- Príncipes e presidentes (instanciados) ----------
  const N = 24;
  const roupa = [0x7a3aa8, 0x3a6aa8, 0xa8505a, 0x5a8a4a, 0xb88a3a, 0x4a4a8a];
  const pano = [0xf2ead8, 0xe0c890, 0xb04848, 0x5a78b0, 0xf5f0e6, 0xcf9a4a];
  const peles = [0xc98a5e, 0xd9a07a, 0xa86d48, 0xe0b48e, 0x8a5a3a];
  const corpoI = new THREE.InstancedMesh(caixaG(0.9, 1.5, 0.6), new THREE.MeshLambertMaterial({ color: 0xffffff }), N);
  const cabecaI = new THREE.InstancedMesh(caixaG(0.8, 0.78, 0.76), new THREE.MeshLambertMaterial({ color: 0xffffff }), N);
  const panoI = new THREE.InstancedMesh(caixaG(0.9, 0.5, 0.86), new THREE.MeshLambertMaterial({ color: 0xffffff }), N);
  const faixaI = new THREE.InstancedMesh(caixaG(0.96, 0.14, 0.66), new THREE.MeshLambertMaterial({ color: 0xffffff }), N);
  [corpoI, cabecaI, panoI, faixaI].forEach((m) => { m.frustumCulled = false; pal.add(m); });
  for (let i = 0; i < N; i++) {
    corpoI.setColorAt(i, new THREE.Color(roupa[i % roupa.length]));
    cabecaI.setColorAt(i, new THREE.Color(peles[(i * 7) % peles.length]));
    panoI.setColorAt(i, new THREE.Color(pano[(i * 5) % pano.length]));
    faixaI.setColorAt(i, new THREE.Color(ouro));
  }
  // Cada príncipe tem lugar na corte (A), na janela de Daniel (B) e uma entrada pela frente (E)
  const lugarA = (i: number): [number, number] => [12 + Math.floor(i / 6) * 2.6 + (i % 2) * 0.7, -34 + (i % 6) * 2.6];
  const lugarB = (i: number): [number, number] => [-19 + Math.floor(i / 6) * 2.2 + (i % 2) * 0.6, -12 + (i % 6) * 1.7];
  const lugarE = (i: number): [number, number] => [lugarA(i)[0] + 26, 62];
  const sombras = 0;
  void sombras;

  // ---------- Cova dos leões (Daniel 6:16-23): gruta com a boca no teto, aberta para a câmera ----------
  const covaG = new THREE.Group();
  covaG.position.set(CX, 0, 0);
  bab.add(covaG);
  const rocha = 0x8a7660, rocha2 = 0x9a8670, terra = 0x7a6a50;
  bloco(covaG, rocha, 16, 14, 34, -22, 7, -21);   // lado esquerdo
  bloco(covaG, rocha, 16, 14, 34, 22, 7, -21);    // lado direito
  bloco(covaG, rocha2, 60, 14, 8, 0, 7, -34);     // fundo
  bloco(covaG, terra, 28, 0.3, 27, 0, -0.1, -17.5); // chão de terra
  // Teto com a boca no meio (buraco de 7 x 7)
  bloco(covaG, rocha, 10.5, 3, 26, -8.75, 9.5, -17);
  bloco(covaG, rocha, 10.5, 3, 26, 8.75, 9.5, -17);
  bloco(covaG, rocha, 7, 3, 6.5, 0, 9.5, -7.25);
  bloco(covaG, rocha, 7, 3, 12.5, 0, 9.5, -23.75);
  // Borda da boca e morro por cima
  for (const [x, z, w, d] of [[-4.3, -14, 1.6, 8.6], [4.3, -14, 1.6, 8.6], [0, -18.3, 7, 1.6], [0, -9.7, 7, 1.6]]) bloco(covaG, rocha2, w, 1.2, d, x, 11.6, z);
  bloco(covaG, rocha, 30, 4, 20, -15, 13, -26);
  bloco(covaG, rocha, 30, 4, 20, 15, 13, -26);
  // Palha, ossinhos de brinquedo não: só palha e pedras no chão
  for (let k = 0; k < 18; k++) bloco(covaG, [0xd8b050, 0xc8a040][k % 2], 1.4 + rnd(k) * 1.2, 0.2, 0.5, (rnd(k * 3) - 0.5) * 24, 0.15, -9 - rnd(k * 5) * 20);
  for (let k = 0; k < 10; k++) bloco(covaG, rocha2, 0.8 + rnd(k) * 1.2, 0.6, 0.8 + rnd(k * 2) * 1.0, (rnd(k * 7) - 0.5) * 24, 0.3, -7 - rnd(k * 9) * 22);
  // Tochas na entrada
  const tochas = [-12.4, 12.4].map((x) => {
    bloco(covaG, 0x5a3a22, 0.5, 2.6, 0.5, x, 1.3, -5);
    const ch = bloco(covaG, new THREE.MeshBasicMaterial({ color: 0xff9a30 }), 0.9, 1.0, 0.9, x, 3.0, -5);
    const l = new THREE.PointLight(0xffa24a, 70, 34, 1.3);
    l.position.set(x, 3.2, -4);
    covaG.add(l);
    return { ch, l };
  });
  // Pedra grande (desliza para a boca) e anel do rei
  const pedraG = bloco(covaG, 0x7a6e60, 9.4, 1.4, 9.4, 0, 12.9, -14);
  const anelG = bloco(covaG, new THREE.MeshBasicMaterial({ color: 0xffd84a }), 0.9, 0.5, 0.9, 0, 13.8, -14);
  // Morros e palmeiras em volta da cova
  for (let k = 0; k < 16; k++) {
    const lado = k % 2 ? 1 : -1;
    const x = lado * (40 + rnd(k * 2.3) * 90), z = -10 - rnd(k * 4.1) * 80, w = 16 + rnd(k) * 24, h = 5 + rnd(k * 7) * 9;
    bloco(covaG, k % 3 ? areia2 : areia, w, h, w * 0.8, x, h / 2 - 0.5, z);
  }
  [[-30, 8], [32, 14], [-46, -4], [48, 2]].forEach(([x, z], k) => palmeira(covaG, x, z, 1 + rnd(k + 4) * 0.3));
  // Leões de blocos (4)
  const leoes = Array.from({ length: 4 }, (_, k) => {
    const g = new THREE.Group();
    const pel = [0xd9a24a, 0xc8903a, 0xe0b05a, 0xcf9a46][k], juba = [0x8a5a2a, 0x6a4020, 0x9a6a30, 0x7a4a24][k];
    bloco(g, pel, 1.6, 1.5, 3.2, 0, 1.9, 0);
    const pernas = ([[-0.55, 1.1], [0.55, 1.1], [-0.55, -1.1], [0.55, -1.1]] as const).map(([x, z]) => {
      const p = new THREE.Group(); p.position.set(x, 1.3, z); g.add(p);
      bloco(p, pel, 0.55, 1.4, 0.55, 0, -0.65, 0);
      return p;
    });
    const cab = new THREE.Group(); cab.position.set(0, 2.6, 1.9); g.add(cab);
    bloco(cab, juba, 2.4, 2.4, 1.0, 0, 0, -0.15);
    bloco(cab, pel, 1.35, 1.25, 1.2, 0, -0.1, 0.55);
    bloco(cab, 0xf5e6c8, 0.9, 0.55, 0.45, 0, -0.5, 1.15);
    bloco(cab, 0x2a1a10, 0.3, 0.22, 0.1, 0, -0.18, 1.4);
    for (const s of [-1, 1]) { bloco(cab, 0x1a1010, 0.2, 0.2, 0.1, s * 0.38, 0.22, 1.18); bloco(cab, juba, 0.4, 0.4, 0.3, s * 0.7, 1.15, -0.1); }
    const rabo = new THREE.Group(); rabo.position.set(0, 2.3, -1.6); g.add(rabo);
    bloco(rabo, pel, 0.3, 0.3, 1.8, 0, 0, -0.9);
    bloco(rabo, juba, 0.5, 0.5, 0.5, 0, 0, -1.9);
    covaG.add(g);
    return { g, pernas, cab, rabo };
  });

  // ---------- Personagens bíblicos: Daniel, rei Dario ----------
  const DANIEL: Visual = { pele: 0xc98a5e, cabelo: 0x3a2a1e, roupa: 0x3d6ad9, roupa2: 0xe8dcc0, perna: 0x3d6ad9, tenis: 0x6a4a2a, sola: 0x4a3420, estiloCabelo: "bone", acessorio: 0xe8dcc0, roupaTipo: "vestido", estampa: "estrela", corEstampa: 0, semEstampa: true, barba: 0x3a2a1e, veu: 0xe8dcc0, escala: 1.2 };
  const daniel = criarPessoa(DANIEL);
  const DARIO: Visual = { pele: 0xc98a5e, cabelo: 0x2a1a10, roupa: 0x7a3aa8, roupa2: 0xe8b830, perna: 0x7a3aa8, tenis: 0x4a2a6a, sola: 0x3a2050, estiloCabelo: "bone", acessorio: 0x2a1a10, roupaTipo: "vestido", estampa: "estrela", corEstampa: 0, semEstampa: true, barba: 0x2a1a10, escala: 1.25 };
  const dario = criarPessoa(DARIO);
  const coroa = new THREE.Group();
  bloco(coroa, ouro, 1.9, 0.5, 1.8, 0, 0, 0);
  for (const [x, z] of [[-0.7, -0.7], [0.7, -0.7], [-0.7, 0.7], [0.7, 0.7], [0, 0]]) bloco(coroa, ouro, 0.34, 0.6, 0.34, x, 0.5, z);
  bloco(coroa, 0xd94f4f, 0.3, 0.3, 0.1, 0, 0.1, 0.92);
  coroa.position.set(0, 4.55, 0);
  dario.raiz.add(coroa);

  aplicarVisual3d(bab, { alvo: [0, 2, -20], sol: [-45, 60, 45], area: 70 }); // uma só vez: a 2ª passada vira cubos 1x1x1
  aplicarVisual3d(daniel.raiz, {});
  aplicarVisual3d(dario.raiz, {});
  bab.add(daniel.raiz, dario.raiz);

  // ---------- Anjo (só luz, sem rosto), depois do visual 3D: não arredonda ----------
  const luzM = new THREE.MeshBasicMaterial({ color: 0xfff3c0, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
  const anjoG = new THREE.Group();
  anjoG.position.set(0, 0, -17.5);
  covaG.add(anjoG);
  const peca2 = (c: THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number) => { const m = new THREE.Mesh(caixaG(w, h, d), c); m.position.set(x, y, z); anjoG.add(m); return m; };
  peca2(luzM, 2.0, 4.2, 1.2, 0, 5.2, 0); // corpo de luz
  peca2(luzM, 1.5, 1.5, 1.4, 0, 8.1, 0);  // cabeça lisa, sem rosto
  const asas = [-1, 1].map((s) => { const a = peca2(luzM, 4.6, 0.5, 2.6, s * 3.0, 6.4, -0.3); a.rotation.z = s * -0.5; return a; });
  const aureola = peca2(luzM, 2.6, 0.2, 2.6, 0, 9.3, 0);
  const coluna = new THREE.Mesh(caixaG(5.6, 60, 5.6), new THREE.MeshBasicMaterial({ color: 0xfff0b0, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
  coluna.position.set(0, 30, -14);
  covaG.add(coluna);
  const luzAnjo = new THREE.PointLight(0xffe9a8, 0, 60, 1.2);
  luzAnjo.position.set(0, 6, -14);
  covaG.add(luzAnjo);
  const corda = new THREE.Mesh(caixaG(0.14, 1, 0.14), new THREE.MeshBasicMaterial({ color: 0xb8924a }));
  covaG.add(corda);

  // ---------- Turma (normal no quintal, de turista na Bíblia: capacete de explorador e lanterna) ----------
  const TUR_L: Visual = { ...LUMI, chapeu: 0xd9c98a }, TUR_E: Visual = { ...ELOA, chapeu: 0xc9b27a, lanterna: true }, TUR_M: Visual = { ...MIGUEL, chapeu: 0xc9b27a, lanterna: true };
  const turmaG = new THREE.Group();
  tudo.add(turmaG);
  const casaT = { L: criarPessoa(LUMI), E: criarPessoa(ELOA), M: criarPessoa(MIGUEL) };
  const turT = { L: criarPessoa(TUR_L), E: criarPessoa(TUR_E), M: criarPessoa(TUR_M) };
  [...Object.values(casaT), ...Object.values(turT)].forEach((p) => turmaG.add(p.raiz));
  aplicarVisual3d(turmaG, {});

  // ---------- Partículas: poeira da noite, faíscas ----------
  const NF = 400;
  const fagulhas = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: 0xffffff }), NF);
  fagulhas.frustumCulled = false;
  tudo.add(fagulhas);
  type Ex = { t: number; p: [number, number, number]; n: number; v: number; vida: number; cor: number[]; g: number; s: number };
  const expl: Ex[] = [];
  expl.push({ t: pf("casa", 10, "dentro") - 0.6, p: [MESA.x, yH + 1.6, MESA.z], n: 120, v: 5, vida: 1.4, cor: [0xffe9a8, 0xffffff, 0xffd84a], g: -1, s: 0.16 });
  expl.push({ t: co(3) + 3.0, p: [DX + CX, DY + 13.8, -14], n: 70, v: 3, vida: 1.0, cor: [0xffd84a, 0xffffff], g: 0.5, s: 0.12 });
  expl.push({ t: co(8) + 0.3, p: [DX + CX, DY + 5, -15], n: 200, v: 7, vida: 1.8, cor: [0xfff3c0, 0xffffff, 0xffd84a], g: -0.6, s: 0.16 });
  expl.push({ t: co(14) + 4.2, p: [DX + CX, DY + 3, -4], n: 90, v: 4, vida: 1.2, cor: [0xffd84a, 0xffffff, 0x7fdcff], g: -0.4, s: 0.14 });

  const dummy = new THREE.Object3D();
  const cV = new THREE.Color();
  const lerp = (a: number, b: number, m: number) => a + (b - a) * m;
  const cv = C("cova").de;
  const mirar = (x: number, z: number, tx: number, tz: number) => Math.atan2(tx - x, tz - z);

  const atualizar = (t: number, camera: THREE.Camera) => {
    vivos.forEach((f) => f(t));
    ceu.position.copy(camera.position);
    const bib = naBiblia(t);
    quintal.visible = !bib;
    bab.visible = bib;
    const nt = noite(t), an = anjo(t);
    const aurora = bib ? janela(t, co(11) + 0.4, co(11) + 2.4, co(12) + 2, co(13) + 2) * 0.75 : 0;
    uCeu.uNoite.value = nt * 0.92;
    uCeu.uAurora.value = aurora;
    uCeu.uDeserto.value = bib ? 1 : 0;
    lua.visible = nt > 0.05;
    (lua.material as THREE.SpriteMaterial).opacity = nt;
    cena.hemi.intensity = 2.0;
    cena.lua.intensity = 2.6;
    hemiD.intensity = 1.45 * (1 - 0.7 * nt);
    solD.intensity = 2.5 * (1 - 0.9 * nt);
    solD.color.setRGB(1, 0.94 - 0.18 * aurora, 0.82 - 0.3 * aurora);
    hemiD.color.setRGB(1 - 0.5 * nt, 0.95 - 0.4 * nt, 0.84 - 0.1 * nt);
    // O sol (e a sombra) acompanha o lugar onde a turma está: palácio ou cova
    const cx0 = t < cv ? 0 : CX, cz0 = t < cv ? -20 : -16;
    solD.position.set(cx0 - 45, 60, cz0 + 45);
    solD.target.position.set(cx0, 2, cz0);
    solD.target.updateMatrixWorld();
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

    // ----- Fogo (braseiros e tochas) -----
    chamas.forEach((m, k) => { m.scale.setScalar(0.85 + 0.25 * Math.sin(t * 9 + k * 2) + 0.1 * Math.sin(t * 23 + k)); });
    tochas.forEach((o, k) => { const f = 0.9 + 0.12 * Math.sin(t * 11 + k * 3) + 0.06 * Math.sin(t * 27 + k); o.ch.scale.set(f, f * 1.1, f); o.l.intensity = 70 * f * (1 + 0.5 * nt); });

    // ----- Cova: pedra, anel, corda, anjo -----
    const pd = pedra(t);
    pedraG.position.set(lerp(13, 0, pd), 12.9, -14);
    pedraG.visible = pd > 0.001;
    anelG.visible = anel(t) > 0.01;
    anelG.position.set(0, 13.8 + 0.3 * anel(t), -14);
    anelG.scale.setScalar(0.6 + anel(t));
    luzM.opacity = 0.85 * an;
    (coluna.material as THREE.MeshBasicMaterial).opacity = 0.28 * an;
    coluna.visible = an > 0.01;
    anjoG.visible = an > 0.01;
    anjoG.position.y = 0.4 * Math.sin(t * 2.2);
    asas.forEach((a, k) => { a.rotation.z = (k ? 1 : -1) * (-0.5 + 0.18 * Math.sin(t * 3.2)); });
    aureola.rotation.y = t * 1.5;
    luzAnjo.intensity = 330 * an;

    // ----- Leões -----
    const lp = leoesPerto(t), lq = leoesQuietos(t);
    const Dz = -14;
    const restos = [[-5.5, Dz + 3.4], [5.5, Dz + 3.4], [-4.8, Dz - 4.2], [4.8, Dz - 4.2]];
    leoes.forEach((l, k) => {
      const sent = k % 2 ? 1 : -1;
      const th = k * Math.PI / 2 + t * 0.3 * sent;
      const rx = lerp(9.4, 3.8, lp), rz = lerp(6.4, 3.2, lp);
      const ox = Math.cos(th) * rx, oz = Dz + Math.sin(th) * rz;
      const vx = -Math.sin(th) * rx * 0.3 * sent, vz = Math.cos(th) * rz * 0.3 * sent;
      const x = lerp(ox, restos[k][0], lq), z = lerp(oz, restos[k][1], lq);
      const dir = lq > 0.6 ? mirar(x, z, 0, Dz) : Math.atan2(vx, vz);
      l.g.position.set(x, 0, z);
      l.g.rotation.y = lerp(Math.atan2(vx, vz), dir, lq);
      const anda = 1 - lq;
      l.pernas.forEach((p, j) => { p.rotation.x = Math.sin(t * 5 + k + (j % 2 ? 0 : Math.PI) + (j > 1 ? 1.3 : 0)) * 0.6 * anda; });
      l.g.scale.y = 1 - 0.3 * lq;
      l.cab.rotation.x = 0.38 * lq + 0.05 * Math.sin(t * 2 + k);
      l.rabo.rotation.y = Math.sin(t * 3 + k) * 0.5 * (0.3 + anda);
      l.g.visible = bib && t >= cv;
    });

    // ----- Rei Dario -----
    const falaR = falando("R", t);
    const emCova = t >= cv;
    let rx = 0, rz = -40.5, rr = 0, rAnda = 0;
    if (!emCova) {
      rx = 0; rz = -40.5; rr = reiDeUm(t) ? Math.sin(t * 0.7) * 0.05 : 0;
    } else {
      const m = liso(t, co(11), co(12) + 1.0);
      rx = lerp(CX - 34, CX - 6, m); rz = lerp(26, -1, m);
      rAnda = m > 0 && m < 1 ? 1 : 0;
      rr = rAnda ? Math.atan2(CX - 6 - (CX - 34), -1 - 26) : Math.PI - 0.25;
    }
    dario.raiz.visible = bib && (!emCova || t > co(11) - 0.1);
    dario.raiz.position.set(rx, emCova ? 0 : 1.5, rz);
    dario.raiz.rotation.y = rr;
    dario.aplicar({ t, fase: (rx + rz) * 1.6, andar: rAnda * 0.9, danca: 0, batida: bt, fala: falaR, boca: boca.R(t), ergue: 0, aceno: 0, piscar: 0, medo: 0, triste: reiTriste(t) + (emCova && !rAnda && t < co(13) ? 0.5 : 0), alegria: emCova && t > co(14) ? 0.8 : 0.1, pitch: reiTriste(t) * 0.12, olhaX: 0, olhaY: 0, luz: 0, salto: 0 });

    // ----- Daniel -----
    const falaO = falando("O", t);
    let dx = -8, dz = -33, dy = 0, dr = 0.2, dAnda = 0, dvis = false;
    if (!emCova) {
      dvis = t > pa(3) - 0.3;
      const qx = CASA_D.x + 3.4, qz = CASA_D.z;
      const dpal = (tt: number): [number, number] => {
        const a = liso(tt, pa(10) + 0.4, pa(11) + 3.2), b = liso(tt, pa(17) + 0.4, pa(18) + 3.0);
        return [lerp(lerp(-8, qx, a), -4, b), lerp(lerp(-33, qz, a), -33, b)];
      };
      [dx, dz] = dpal(t);
      const [px, pz] = dpal(t - 0.1);
      dAnda = Math.hypot(dx - px, dz - pz) > 0.005 ? 1 : 0;
      dr = dAnda ? Math.atan2(dx - px, dz - pz) : (t > pa(11) + 3.2 && t < pa(17) + 0.4 ? 1.15 : 0.15);
    } else {
      dvis = true;
      const sai = liso(t, co(14) + 0.5, co(14) + 4.4);
      dx = CX + sai * 0.8; dz = lerp(-14, -3.4, sai);
      dy = (1 - desce(t)) * 9;
      dAnda = sai > 0 && sai < 1 ? 1 : 0;
      dr = dAnda ? 0 : 0.1;
    }
    const kn = ajoelha(t);
    daniel.raiz.visible = bib && dvis;
    daniel.raiz.position.set(dx, dy - 1.35 * kn, dz);
    daniel.raiz.rotation.y = dr;
    daniel.aplicar({ t, fase: (dx + dz) * 1.6, andar: dAnda * 0.9, danca: 0, batida: kn > 0.1 ? 0.25 : bt, fala: falaO, boca: boca.O(t), ergue: emCova && an > 0.5 && t < co(11) ? 0.5 * an : 0, aceno: 0, piscar: 0, medo: 0, triste: 0, alegria: emCova && t > co(14) ? 0.8 : 0.2, pitch: 0.22 * reverencia(t) * kn, olhaX: 0, olhaY: 0, luz: 0, salto: 0, palmas: kn });
    corda.visible = bib && emCova && t < co(1) + 1 && desce(t) < 0.999;
    corda.scale.y = 13 - dy - 3.6;
    corda.position.set(0, dy + 3.6 + corda.scale.y / 2, -14);

    // ----- Príncipes e presidentes -----
    const toB = liso(t, pa(14), pa(15) + 0.6), backA = liso(t, FA("palacio", 15) - 2.2, FA("palacio", 15) + 1.6);
    const mix = toB * (1 - backA);
    for (let i = 0; i < N; i++) {
      const m0 = liso(t, pa(5) - 0.4 + (i % 6) * 0.25, pa(5) + 5.5 + (i % 6) * 0.25);
      const A = lugarA(i), B = lugarB(i), E = lugarE(i);
      const ax = lerp(E[0], A[0], m0), az = lerp(E[1], A[1], m0);
      const x = lerp(ax, B[0], mix), z = lerp(az, B[1], mix);
      const mexe = (m0 > 0 && m0 < 1) || (mix > 0 && mix < 1) ? 1 : 0;
      const dir = mix > 0.5 ? mirar(x, z, -29, -6) : m0 < 1 ? mirar(E[0], E[1], A[0], A[1]) : mirar(x, z, 0, -40.5);
      const ativoP = t >= pa(5) - 0.5 && t < cv;
      const bob = mexe * Math.abs(Math.sin(t * 7 + i)) * 0.12;
      const sc = ativoP ? (i % 4 === 0 ? 0.95 : 1.02 + (i % 3) * 0.05) : 0;
      dummy.rotation.set(0, dir, 0);
      dummy.scale.setScalar(sc);
      dummy.position.set(x, 0.75 * sc + bob, z);
      dummy.updateMatrix(); corpoI.setMatrixAt(i, dummy.matrix);
      dummy.position.set(x, 0.42 * sc + bob, z);
      dummy.updateMatrix(); faixaI.setMatrixAt(i, dummy.matrix);
      dummy.position.set(x, 1.9 * sc + bob, z);
      dummy.updateMatrix(); cabecaI.setMatrixAt(i, dummy.matrix);
      dummy.position.set(x, 2.25 * sc + bob, z);
      dummy.updateMatrix(); panoI.setMatrixAt(i, dummy.matrix);
    }
    [corpoI, cabecaI, panoI, faixaI].forEach((m) => { m.instanceMatrix.needsUpdate = true; });

    // ----- Turma -----
    const g = mus ? gestos(t) : { maos: 0, palmas: 0, pe: 0 };
    const orar = orando(t);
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
      // Na Bíblia, a turma olha (meio de lado, para a câmera ver o rosto) para onde a história acontece
      let alvoX = DX, alvoZ = -40;
      if (bib && t >= cv) { alvoX = DX + CX; alvoZ = -14; }
      else if (bib && x < DX - 15) { alvoX = DX + CASA_D.x + 3; alvoZ = CASA_D.z; }
      let rep = dan > 0 ? Math.sin(bt * Math.PI * 0.5 + i) * 0.25 * dan : [0.2, 0.35, -0.3][i];
      if (bib) rep = mirar(x, z, alvoX, alvoZ) * 0.4 + (i - 1) * 0.12;
      if (!bib && hist && lendo(t) > 0) rep = Math.atan2(MESA.x - x, MESA.z - z) * 0.5;
      ativo.raiz.rotation.y = v > 0.3 ? dirA : rep;
      const fl = falando(q, t);
      const o = i * 1.1;
      const k = Math.floor((t + o) / 3.1);
      const pisc = Math.exp(-(((t + o - (k * 3.1 + rnd(k + o) * 2.4 + 0.3)) / 0.055) ** 2)) * (1 - orar);
      const medo = q === "M" ? medoMiguel(t) : medoTurma(t);
      const alegria = Math.max(dan, encanto(t), q === "M" ? coragemMiguel(t) : 0);
      const segLuz = q === "L" ? luzLanterna(t) : 0;
      ativo.aplicar({
        t, fase: (x + z) * 1.6, andar: Math.min(1, v * 0.8), danca: dan * (1 - g.maos * 0.5), batida: orar > 0.01 ? 0.25 : dan ? bt : t * 2.2, fala: fl * (1 - dan), boca: boca[q](t),
        ergue: segLuz * 0.55, aceno: janela(t, C("tchau").de, C("tchau").de + 0.4, 1e4, 1e4 + 1), piscar: pisc, medo: medo * 0.9,
        triste: q === "M" ? 0.4 * medoMiguel(t) : 0, alegria: Math.min(1, alegria) * (1 - 0.6 * medo), pitch: orar * 0.2,
        olhaX: fl ? 0 : Math.sin(t * 0.37 + i) * 0.3, olhaY: q === "M" && medoMiguel(t) > 0.3 ? -0.4 : 0,
        luz: segLuz, salto: 0, palmas: Math.max(g.palmas, orar), pe: g.pe, careta: 0, toc: 0,
        maos: g.maos, carrega: 0,
      });
    });
    void BASE; void MF;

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
  // quem a câmera mantém no centro (turma/enquadrar.ts)
  const personagens = [...guardas.map((g) => g.raiz), daniel.raiz, dario.raiz, ...Object.values(casaT).map((p) => p.raiz), ...Object.values(turT).map((p) => p.raiz)];
  return { raiz: tudo, atualizar, personagens };
};
