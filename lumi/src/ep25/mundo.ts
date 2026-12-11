import * as THREE from "three";
import { janela, liso } from "../mat";
import { construirCenario, gradienteRadial, rnd } from "../ep2/cenario";
import { altura } from "../tempo";
import { ELOA, LUMI, MIGUEL, criarPessoa, type Visual } from "../turma/pessoa";
import { aplicarVisual3d } from "../turma/visual3d";
import { planoLivre } from "./camera";
import { criarBorboletas, criarNuvens, criarPassaros } from "../kit/vida";
import { criarCachorro, criarCamelo, criarOvelha } from "../kit/bichos";
import { criarArvoreGrande, criarColuna, criarTapecaria, criarTocha, criarPalmeira } from "../kit/biblico";
import { criarMultidao, pose, visualFigurante } from "../kit/figurantes";
import { criarAguaBlocos } from "../kit/agua";
import { criarPoeiraBrilho, criarRaiosDeLuz } from "../kit/efeitos";
import {
  B1, B2, BASE, C, DOTA, DX, DY, EG, F, FA, JACO, MESA, MORRO, POCO, TUNICA_ATE, TUNICA_DE, YB, abraco, andando, batidaDe, boca, carIn, carOut, centroTurma, coragemMiguel, desceJose,
  emMusica, encanto, falando, foco, gestos, impaciencia, inclinados, irmaosCercam, josePega, lendo, luzLanterna, medoQ, milagre, musicaEm, naBiblia, naCova, naHistoria,
  claridade, noEgito, pf, pos, relampago, semCentro, sol, vaiDota, type Q,
} from "./tempo";

// EP 25 (série "Lumi na Bíblia"): quintal da turma (piquenique) + o monte à beira do mar da Galileia (João 6:1-14), no mesmo mundo, longe do quintal.
// O monte é um grupo em x = DX; só um dos dois lugares fica visível por vez.

const mirar = (x: number, z: number, tx: number, tz: number) => Math.atan2(tx - x, tz - z);

export const construirMundo = () => {
  const tudo = new THREE.Group();
  const { raiz: quintal, cena, geo } = construirCenario({ livre: [[-8, 44, -16, 9]], enfeites: true });
  tudo.add(quintal);

  // ---------- Kit (26/11/2026): quintal vivo; vivos[] anima tudo a cada quadro ----------
  const vivos: ((t: number) => void)[] = [];
  const nuvens = criarNuvens(); quintal.add(nuvens.raiz); vivos.push(nuvens.atualizar);
  const passaros = criarPassaros({ centro: [10, 34, -70] }); quintal.add(passaros.raiz); vivos.push(passaros.atualizar);
  const borbo = criarBorboletas({ centro: [-19, altura(-19, 4) + 1.2, 4], raio: 6 }); quintal.add(borbo.raiz); vivos.push(borbo.atualizar);
  const cachorro = criarCachorro(); cachorro.raiz.position.set(-14, altura(-14, 2), 2); cachorro.raiz.rotation.y = 0.5; quintal.add(cachorro.raiz); vivos.push((t) => cachorro.atualizar(t));

  // ---------- Céu (dia no quintal e no monte) ----------
  const ceu = new THREE.Group();
  ceu.renderOrder = -10;
  tudo.add(ceu);
  const uCeu = { uNoite: { value: 0 }, uAurora: { value: 0 }, uDeserto: { value: 0 } };
  ceu.add(new THREE.Mesh(new THREE.SphereGeometry(600, 32, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, depthTest: false, fog: false, uniforms: uCeu,
    vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
    fragmentShader: `varying vec3 vP; uniform float uNoite; uniform float uAurora; uniform float uDeserto;
      void main(){ float y = clamp(vP.y,-0.1,1.0);
        vec3 alto = mix(vec3(0.1,0.34,0.84), vec3(0.01,0.02,0.12), uNoite), medio = mix(vec3(0.32,0.6,0.98), vec3(0.03,0.05,0.2), uNoite), baixo = mix(vec3(0.8,0.9,1.0), vec3(0.07,0.1,0.3), uNoite);
        vec3 c = mix(baixo, medio, smoothstep(0.0,0.2,y)); c = mix(c, alto, smoothstep(0.18,0.7,y));
        gl_FragColor = vec4(c,1.0); }`,
  })));
  const matLuz = (c: number, f = 1.6) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(f), toneMapped: false, fog: false, depthTest: false, depthWrite: false });
  // Sol sobre o monte
  const solM = new THREE.Mesh(new THREE.BoxGeometry(64, 64, 10), matLuz(0xffd84a, 1.8));
  solM.position.set(-105, 62, -430);
  solM.rotation.set(0.2, 0.3, 0.4);
  solM.renderOrder = -9;
  ceu.add(solM);
  solM.visible = false;

  // ---------- Peças ----------
  const mats = new Map<number, THREE.Material>();
  const cor = (c: number) => { if (!mats.has(c)) mats.set(c, new THREE.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: 0.12 })); return mats.get(c)!; };
  const geos = new Map<string, THREE.BoxGeometry>();
  const caixaG = (w: number, h: number, d: number) => { const k = `${w}|${h}|${d}`; if (!geos.has(k)) geos.set(k, new THREE.BoxGeometry(w, h, d)); return geos.get(k)!; };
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

  // Toalha de piquenique xadrez e o lanche do Miguel
  bloco(quintal, 0xe24a3a, 9.5, 0.06, 5.4, 25.3, yH + 0.05, 1.3);
  for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) if ((i + j) % 2 === 0) bloco(quintal, 0xffffff, 1.5, 0.07, 1.7, 21.6 + i * 1.5, yH + 0.07, -0.5 + j * 1.7);
  bloco(quintal, 0xe0aa55, 0.9, 0.5, 0.7, 28.6, yH + 0.4, 2.6);
  bloco(quintal, 0xffd84a, 0.6, 0.3, 0.5, 29.4, yH + 0.3, 2.9);
  bloco(quintal, 0xff4a4a, 0.5, 0.5, 0.5, 27.9, yH + 0.35, 3.1);
  aplicarVisual3d(quintal, { alvo: [BASE.x + 2, 4, 1], sol: [BASE.x - 26, 30, 10], area: 26 });

  // ================= O MONTE À BEIRA DO MAR DA GALILEIA (João 6:1-14) =================
  const bel = new THREE.Group();
  bel.position.set(DX, DY, 0);
  tudo.add(bel);
  const hemiN = new THREE.HemisphereLight(0xdcecff, 0x6a9a50, 1.5);
  const solL = new THREE.DirectionalLight(0xfff4d8, 2.4);
  solL.position.set(-45, 60, 25);
  solL.target.position.set(0, 0, -10);
  solL.target.updateMatrixWorld();
  const luzJesus = new THREE.PointLight(0xffe2a0, 0, 50, 1.3);
  luzJesus.position.set(11, 9, -2);
  bel.add(hemiN, solL, luzJesus);
  // Grama (muita relva naquele lugar), faixa de areia e colinas da outra margem
  bloco(bel, 0x6cc04a, 460, 2, 330, 0, -1.4, -100);
  for (let k = 0; k < 90; k++) bloco(bel, k % 2 ? 0x7ccf55 : 0x5eb040, 4 + rnd(k) * 6, 0.05, 3 + rnd(k * 3) * 5, -90 + rnd(k * 7) * 190, -0.38, -70 + rnd(k * 11) * 90);
  for (let k = 0; k < 120; k++) { const fx = -80 + rnd(k * 13) * 170, fz = -75 + rnd(k * 17) * 80; bloco(bel, [0xffe14a, 0xffffff, 0xff7ab8][k % 3], 0.3, 0.3, 0.3, fx, -0.1, fz); }
  bloco(bel, 0xd9b77a, 460, 0.06, 3.6, 0, -0.36, MORRO.z);
  const VERDES = [0x3f9a4c, 0x4aa856, 0x358a44, 0x57b560];
  const colinas = new THREE.Group();
  colinas.position.set(0, -4, -150);
  bel.add(colinas);
  const colina = (x: number, z: number, r: number, h: number, s: number) => {
    for (let k = 0; k < 3; k++) bloco(colinas, VERDES[(s + k) % 4], r * 2 * (1 - k * 0.3), h * (1 - k * 0.25) + (k ? 0 : 6), r * 1.5 * (1 - k * 0.3), x, k ? 6 + h * (0.5 + k * 0.5) * 0.8 : (h + 6) / 2, z);
  };
  for (let i = 0; i < 14; i++) colina(-190 + i * 30 + rnd(i) * 12, -125 - rnd(i * 3) * 40, 16 + rnd(i * 5) * 12, 8 + rnd(i * 7) * 14, i);
  const nuvB = criarNuvens({ y: 40, x0: -140, x1: 140, z0: -150, z1: -30 });
  bel.add(nuvB.raiz);
  const bando = criarPassaros({ n: 6, centro: [-6, 22, -30], raio: 40 });
  bel.add(bando.raiz);
  // Árvores grandes nas bordas
  for (const [x, z, s] of [[-34, -22, 3], [40, -20, 5], [-52, -8, 8], [58, -6, 2], [-26, -40, 6], [30, -44, 9]] as const) {
    const ag = criarArvoreGrande({ h: 7 + (s % 3), semente: s });
    ag.raiz.position.set(x, -0.4, z);
    bel.add(ag.raiz);
  }
  // Ovelhas de Dotã (campo) e a cova (cisterna de pedras, vazia)
  const ovelhas = [[-12, -6], [-8, -12], [-18, -9], [22, -14], [28, -4], [-24, -3], [32, -12]].map(([x, z], i) => {
    const o = criarOvelha(); o.raiz.position.set(x, -0.4, z); o.raiz.rotation.y = rnd(i * 5) * 6; o.raiz.scale.setScalar(0.9); bel.add(o.raiz); vivos.push((t) => o.atualizar(t + i, 0)); return o;
  });
  void ovelhas;
  const PEDRA = [0xb8a888, 0xa89878, 0xc4b494];
  const anel: [number, number, number, number][] = [[0, -1.6, 3.6, 0.8], [0, 1.6, 3.6, 0.8], [-1.6, 0, 0.8, 3.6], [1.6, 0, 0.8, 3.6]];
  anel.forEach(([dx, dz, w, d], k) => bloco(bel, PEDRA[k % 3], w, 1.5, d, POCO.x + dx, 0.35, POCO.z + dz));
  bloco(bel, 0x4a3a2a, 2.4, 0.06, 2.4, POCO.x, -0.36, POCO.z);
  // A túnica de várias cores no chão, depois que os irmãos a tiram
  const tunica = new THREE.Group();
  [0xe24a3a, 0xffd84a, 0x3fbf6a, 0x2fa0e0, 0xff74b8, 0x8a3fb8].forEach((c, k) => bloco(tunica, c, 0.45, 0.12, 2.0, -1.2 + k * 0.45, 0, 0));
  tunica.position.set(POCO.x - 3.4, -0.3, POCO.z + 2.4);
  tunica.rotation.y = 0.4;
  bel.add(tunica);
  // ---------- O Egito (palácio), deslocado EG para o lado ----------
  const egi = new THREE.Group();
  egi.position.set(EG, 0, 0);
  bel.add(egi);
  bloco(egi, 0xe2c88e, 130, 2, 90, 0, -1.4, -26);
  for (let k = 0; k < 40; k++) bloco(egi, k % 2 ? 0xd8bb7c : 0xeed49a, 5 + rnd(k) * 6, 0.05, 4 + rnd(k * 3) * 5, -50 + rnd(k * 7) * 100, -0.38, -45 + rnd(k * 11) * 60);
  bloco(egi, 0xf0e2c0, 64, 16, 3, 0, 7, -34);
  bloco(egi, 0xe8b830, 64, 0.8, 3.2, 0, 14.4, -34);
  bloco(egi, 0xd9a860, 14, 1.0, 8, 4, 0.1, -14);
  bloco(egi, 0xc99850, 10, 1.0, 6, 4, 1.1, -14.4);
  bloco(egi, 0xb22a3a, 2.6, 2.2, 2.2, 4, 2.7, -15.2);
  for (const [x, z] of [[-24, -30], [-12, -30], [20, -30], [32, -30], [-26, -10], [34, -10]] as const) { const c = criarColuna({ h: 11 }); c.position.set(x, -0.4, z); egi.add(c); }
  for (const x of [-4, 4, 12]) { const tp = criarTapecaria({ w: 5, h: 8, cor: [0xb22a3a, 0x2f6fc0, 0xb22a3a][Math.round((x + 4) / 8)], corDetalhe: 0xe8b830 }); tp.position.set(x, 7, -32.2); egi.add(tp); }
  const tochas = [-8, 16].map((x) => { const tc = criarTocha(); tc.raiz.position.set(x, -0.4, -26); egi.add(tc.raiz); vivos.push(tc.atualizar); return tc; });
  void tochas;
  for (const [x, z, h] of [[-38, -22, 8], [46, -24, 9], [-30, -4, 7]] as const) { const pm = criarPalmeira({ h, semente: x }); pm.position.set(x, -0.4, z); egi.add(pm); }
  const luzEgito = new THREE.PointLight(0xffe2a0, 0, 60, 1.3);
  luzEgito.position.set(4, 8, -10);
  egi.add(luzEgito);

  // ---------- Gente de Canaã e do Egito ----------
  const vJose = { ...visualFigurante("povo", 21), roupaTipo: "vestido" as const, barba: undefined, veu: undefined, cajado: false };
  const josePlano = criarPessoa({ ...vJose, roupa: 0xd9c9a0, roupa2: 0xcbb98a, perna: 0xd9c9a0, cabelo: 0x2a1a10, escala: 0.85 });
  const joseTunica = criarPessoa({ ...vJose, roupa: 0xe24a3a, roupa2: 0xffd84a, perna: 0x2fa0e0, cabelo: 0x2a1a10, escala: 0.85 });
  const joseGov = criarPessoa({ ...vJose, roupa: 0xf4efe2, roupa2: 0xe8b830, perna: 0xf4efe2, cabelo: 0x2a1a10, veu: 0xe8b830, barba: 0x2a1a10, escala: 1.3 });
  const jaco = criarPessoa({ ...visualFigurante("povo", 12), roupaTipo: "vestido", roupa: 0x8a6a4a, roupa2: 0xe0c890, perna: 0x8a6a4a, cabelo: 0x6a6a6a, barba: 0xd8d8d8, veu: 0xe0c890, cajado: true, escala: 1.25 });
  const camelos = [0, 1, 2].map((k) => { const c = criarCamelo(); c.raiz.scale.setScalar(0.85); bel.add(c.raiz); return c; });
  const mercadores = [0, 1].map((k) => { const p = criarPessoa({ ...visualFigurante("pastor", 31 + k), cajado: true, escala: 1.15 }); bel.add(p.raiz); return p; });
  bel.add(josePlano.raiz, joseTunica.raiz, joseGov.raiz, jaco.raiz);
  aplicarVisual3d(bel, { alvo: [-2, 2, -8], sol: [-45, 60, 45], area: 90 }); // uma só vez: a 2ª passada vira cubos 1x1x1
  // Os dez irmãos (instanciados)
  const multidao = criarMultidao(10, 33);
  bel.add(multidao.raiz);

  // Mar ao fundo (calmo) depois do visual 3D: não arredonda
  const mar = criarAguaBlocos({ largura: 460, profundidade: 120, tam: 3, cor: 0x3fa8e6, corFundo: 0x1f5f9e });
  mar.raiz.position.set(0, -1.4, -190);
  const raiosD = criarRaiosDeLuz({ raio: 6, altura: 60, n: 8 });
  raiosD.raiz.position.set(EG + 4, 0, -20);
  bel.add(raiosD.raiz);
  const poeiraD = criarPoeiraBrilho({ n: 120, largura: 30, altura: 12 });
  poeiraD.raiz.position.set(EG + 4, 0, -8);
  bel.add(poeiraD.raiz);

  // ---------- Turma (chapéu de piquenique e cesta; o mesmo no quintal e no monte) ----------
  const turmaG = new THREE.Group();
  tudo.add(turmaG);
  const turista = (v: Visual): Visual => ({ ...v, turbante: 0xf2ead8, mochila: v.mochila ?? 0x8a5a2a });
  const gente = { L: criarPessoa(turista(LUMI)), E: criarPessoa(turista(ELOA)), M: criarPessoa(turista(MIGUEL)) };
  Object.values(gente).forEach((p) => turmaG.add(p.raiz));
  aplicarVisual3d(turmaG, {});

  // ---------- Partículas: faíscas da viagem e do milagre ----------
  const NF = 500;
  const fagulhas = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: 0xffffff }), NF);
  fagulhas.frustumCulled = false;
  tudo.add(fagulhas);
  type Ex = { t: number; p: [number, number, number]; n: number; v: number; vida: number; cor: number[]; g: number; s: number };
  const expl: Ex[] = [];
  expl.push({ t: pf("casa", 12, "dentro") - 0.6, p: [MESA.x, yH + 1.6, MESA.z], n: 120, v: 5, vida: 1.4, cor: [0xffe9a8, 0xffffff, 0xffd84a], g: -1, s: 0.16 });
  expl.push({ t: F("c3", 5) + 0.3, p: [DX + EG + 4, DY + 5, -9], n: 200, v: 18, vida: 3.0, cor: [0xfff0b0, 0xffffff, 0xffd84a], g: -0.2, s: 0.35 });

  const dummy = new THREE.Object3D();
  const cV = new THREE.Color();
  const personagens: THREE.Object3D[] = [];
  const dp = (q: Q, t: number) => pos(q, t);

  const atualizar = (t: number, camera: THREE.Camera) => {
    vivos.forEach((f) => f(t));
    ceu.position.copy(camera.position);
    const bib = naBiblia(t);
    quintal.visible = !bib;
    bel.visible = bib;
    const cl = claridade(t), rl = relampago(t);
    solM.visible = bib && sol(t) > 0.02;
    solM.scale.setScalar(Math.max(0.01, sol(t)));
    uCeu.uNoite.value = 0;
    cena.hemi.intensity = 2.0 + 5 * rl;
    cena.lua.intensity = 2.6 + 3 * rl;
    hemiN.intensity = 1.2 + 0.6 * cl;
    solL.intensity = 2.2;
    luzJesus.intensity = bib ? 40 * milagre(t) * (noEgito(t) ? 0 : 1) : 0;
    const dan = emMusica(t);
    const bt = batidaDe(t);
    const mus = musicaEm(t);
    const hist = naHistoria(t);

    // ----- Bíblia aberta e brilhando -----
    const ab = hist ? liso(t, F("casa", 10) - 0.2, F("casa", 10) + 0.8) : 1;
    folhaE.rotation.z = (1 - ab) * -Math.PI * 0.98;
    const lz = luzLanterna(t) * (bib ? 0 : 1);
    brilhoPag.scale.setScalar(0.4 + 2.6 * lz + 0.15 * Math.sin(t * 6) * lz);
    (brilhoPag.material as THREE.SpriteMaterial).opacity = lz;
    luzPag.intensity = 6 * lz;
    paginaM.emissiveIntensity = 0.1 + 1.6 * lz;

    // ----- Mar, céu e bichos do monte -----
    mar.atualizar(t, 0.05);
    mar.raiz.visible = bib;
    nuvB.raiz.visible = bib;
    nuvB.atualizar(t);
    bando.raiz.visible = bib;
    bando.atualizar(t);
    raiosD.atualizar(t, milagre(t) * 0.2);
    poeiraD.atualizar(t, Math.min(1, milagre(t) * 0.9));
    colinas.visible = bib;

    // ----- Os dez irmãos: esperam em Dotã, cercam José e, no Egito, se inclinam e se juntam a ele -----
    const eg = noEgito(t), cerca = irmaosCercam(t), inc = inclinados(t), des = desceJose(t), abr = abraco(t);
    const jx0 = JACO.x - 2.6, jz0 = JACO.z + 0.3;
    multidao.atualizar((i) => {
      const bx = DOTA.x + (i % 5) * 2.3 - 1.0 + (rnd(i * 3) - 0.5) * 0.6, bz = DOTA.z - 1.2 + Math.floor(i / 5) * 2.8;
      if (eg) {
        const fx = EG + 4 + (i - 4.5) * 2.1, fz = -6.4 + (i % 2) * 1.0;
        const gx = EG + 4 + (i - 4.5) * 0.95, gz = -9.2 + (i % 2) * 1.0;
        const x = fx + (gx - fx) * des, z = fz + (gz - fz) * des;
        return { x, z, y: -0.4 - 0.75 * inc, ry: Math.atan2(EG + 4 - x, -13 - z) * (1 - des) + Math.atan2(EG + 4 - x, -9.6 - z) * des, bracos: abr * (0.7 + 0.3 * Math.sin(t * 5 + i)) };
      }
      const ang = Math.PI * (i / 9) + 0.1;
      const cx = POCO.x + 4.6 * Math.cos(ang), cz = POCO.z - 1.0 - 3.2 * Math.sin(ang);
      const x = bx + (cx - bx) * cerca, z = bz + (cz - bz) * cerca;
      return { x, z, y: -0.4, ry: Math.atan2((cerca > 0.5 ? POCO.x : jx0 + 4) - x, (cerca > 0.5 ? POCO.z : jz0) - z), bracos: 0.05 };
    });
    multidao.raiz.visible = bib && t > F("c1", 0) - 0.5;

    // ----- Jacó, José (simples, de túnica colorida e governador) e a caravana -----
    const vd = vaiDota(t), nc = naCova(t);
    const caiu = liso(t, F("c2", 1) - 0.2, F("c2", 1) + 0.8), saiu = liso(t, F("c2", 6) + 0.2, F("c2", 6) + 1.2);
    const jp = josePega(t), cIn = carIn(t), cOut = carOut(t);
    const cx = 70 + (21 - 70) * cIn + (70 - 21) * cOut;
    const noCampo = bib && !eg;
    const comTunica = t >= TUNICA_DE() && t < TUNICA_ATE();
    // posição de José no campo
    const andaX = 0.3 + (POCO.x - 2.2 - 0.3) * vd, andaZ = JACO.z + 0.3 + (POCO.z + 0.2 - JACO.z - 0.3) * vd;
    let jx = andaX + (POCO.x - andaX) * caiu, jz = andaZ + (POCO.z - andaZ) * caiu;
    let jy = -0.4 + 1.3 * Math.sin(Math.PI * caiu * (1 - saiu)) * (caiu < 1 ? 1 : 0) + 1.0 * Math.sin(Math.PI * saiu) * (saiu > 0 && saiu < 1 ? 1 : 0);
    const sx = cx - 4.6, sz = -3.4;
    jx += (sx - jx) * jp; jz += (sz - jz) * jp; jy = jy + (-0.4 - jy) * jp;
    const jAnda = (vd > 0.01 && vd < 0.99) || (jp > 0.01 && jp < 1) || (cOut > 0.001 && cOut < 0.999) ? 1 : 0;
    if (cOut > 0) { jx = cx - 4.6; jz = sz; }
    const jRot = cOut > 0.001 || jp > 0.4 ? Math.PI / 2 : jAnda ? Math.atan2(POCO.x - jx, POCO.z - jz) : Math.atan2(JACO.x - jx, JACO.z - jz) * (nc > 0.5 ? 0 : 1);
    const visJose = noCampo && t > F("c1", 0) - 0.5 && cOut < 0.995;
    const poseJ = pose(t, { fase: t * 5, andar: jAnda, olhaY: 0.1, alegria: comTunica ? 0.7 : 0.1, triste: janela(t, F("c2", 1), F("c2", 2), F("c2", 6), F("c2", 6) + 0.6) * 0.8, ergue: 0, piscar: Math.sin(t * 0.8) > 0.985 ? 1 : 0 });
    josePlano.raiz.visible = visJose && !comTunica;
    joseTunica.raiz.visible = visJose && comTunica;
    for (const p of [josePlano, joseTunica]) { p.raiz.position.set(jx, jy, jz); p.raiz.rotation.y = jRot; p.aplicar(poseJ); }
    tunica.visible = noCampo && t >= TUNICA_ATE();
    jaco.raiz.visible = noCampo && t > F("c1", 0) - 0.5 && t < F("c2", 5);
    jaco.raiz.position.set(JACO.x, -0.4, JACO.z);
    jaco.raiz.rotation.y = Math.atan2(andaX - JACO.x, andaZ - JACO.z);
    jaco.aplicar(pose(t, { fase: t * 3, ergue: janela(t, F("c1", 2) - 0.2, F("c1", 2) + 0.3, F("c1", 3) + 0.5, F("c1", 3) + 1.4) * 0.7, alegria: 0.5, olhaY: 0.1, piscar: Math.sin(t * 0.7) > 0.985 ? 1 : 0 }));
    // José governador: no Egito
    const gy = 0.6 * (1 - des) - 0.4 * des + 0.0, gz = -13 + (-8.4 + 13) * des;
    joseGov.raiz.visible = bib && eg;
    joseGov.raiz.position.set(EG + 4, gy < -0.4 ? -0.4 : gy, gz);
    joseGov.raiz.rotation.y = 0;
    joseGov.aplicar(pose(t, { fase: t * 4, andar: des > 0.02 && des < 0.98 ? 1 : 0, fala: falando("J", t), boca: boca.J(t), olhaY: 0.05, alegria: 0.3 + 0.6 * abr, triste: janela(t, F("c3", 4), F("c3", 4) + 0.5, FA("c3", 6), FA("c3", 6) + 0.6) * 0.5, ergue: abr * 0.8, piscar: Math.sin(t * 0.9) > 0.985 ? 1 : 0 }));
    luzEgito.intensity = bib && eg ? 30 * (0.4 + 0.6 * milagre(t)) : 0;
    // Caravana de ismaelitas
    const cv = bib && !eg && cIn > 0.001 && cOut < 0.999;
    const cAnda = (cIn > 0.001 && cIn < 0.999) || (cOut > 0.001 && cOut < 0.999) ? 1 : 0;
    camelos.forEach((c, k) => { c.raiz.visible = cv; c.raiz.position.set(cx + 5 * k, -0.4, -3.2); c.raiz.rotation.y = cOut > 0.001 ? Math.PI / 2 : -Math.PI / 2; c.atualizar(t + k, cAnda); });
    mercadores.forEach((p, k) => { p.raiz.visible = cv; p.raiz.position.set(cx + 2.6 + 5 * k, -0.4, -5.3); p.raiz.rotation.y = cOut > 0.001 ? Math.PI / 2 : -Math.PI / 2; p.aplicar(pose(t, { fase: t * 5 + k, andar: cAnda, olhaY: 0.05 })); });
    

    // ----- Turma -----
    const g = mus ? gestos(t) : { maos: 0, palmas: 0, pe: 0 };
    (["L", "E", "M"] as Q[]).forEach((qq, i) => {
      const ativo = gente[qq];
      ativo.raiz.visible = true;
      const [x, y, z] = dp(qq, t);
      ativo.raiz.position.set(x, y, z);
      const { vx, vz } = andando(qq, t);
      const vv = Math.hypot(vx, vz);
      const dirA = vv > 0.3 ? Math.atan2(vx, vz) : 0;
      let rep = dan > 0 ? Math.sin(bt * Math.PI * 0.5 + i) * 0.25 * dan : [0.2, 0.35, -0.3][i];
      if (bib) { const [fx, fz] = foco(t); rep = mirar(x, z, DX + fx, fz) * 0.35 + (i - 1) * 0.1; }
      if (!bib && hist && lendo(t) > 0) rep = Math.atan2(MESA.x - x, MESA.z - z) * 0.5;
      ativo.raiz.rotation.y = vv > 0.3 ? dirA : rep;
      const fl = falando(qq, t);
      const o = i * 1.1;
      const k = Math.floor((t + o) / 3.1);
      const pisc = Math.exp(-(((t + o - (k * 3.1 + rnd(k + o) * 2.4 + 0.3)) / 0.055) ** 2));
      const imp = qq === "M" ? impaciencia(t) : 0;
      const alegria = Math.max(dan, encanto(t), qq === "M" ? coragemMiguel(t) : 0);
      const segLuz = qq === "L" ? luzLanterna(t) : 0;
      ativo.aplicar({
        t, fase: (x + z) * 1.6, andar: Math.min(1, vv * 0.8), danca: dan * (1 - g.maos * 0.5), batida: dan ? bt : t * 2.2, fala: fl * (1 - dan), boca: boca[qq](t),
        ergue: segLuz * 0.55 + (qq === "M" ? 0.35 * imp : 0), aceno: janela(t, C("tchau").de, C("tchau").de + 0.4, 1e4, 1e4 + 1), piscar: pisc, medo: medoQ(qq, t),
        triste: 0, alegria: Math.min(1, alegria), pitch: 0,
        olhaX: fl ? 0 : Math.sin(t * 0.37 + i) * 0.3, olhaY: 0,
        luz: segLuz, salto: 0, palmas: g.palmas, pe: g.pe, careta: 0, toc: 0,
        maos: g.maos, carrega: 0,
      });
    });
    // quem a câmera mantém no centro (turma/enquadrar.ts): a turma e Jesus
    personagens.length = 0;
    if (!semCentro(t)) { if (!planoLivre()) personagens.push(...Object.values(gente).map((p) => p.raiz)); for (const p of [jaco, josePlano, joseTunica, joseGov]) if (p.raiz.visible) personagens.push(p.raiz); }
    void BASE; void DY; void B1; void B2; void centroTurma; void MESA;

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
        fagulhas.setColorAt(nf, cV.set(e.cor[i % e.cor.length]).multiplyScalar(1.15));
        nf++;
      }
    }
    dummy.rotation.set(0, 0, 0);
    for (let i = nf; i < NF; i++) { dummy.scale.setScalar(0); dummy.position.set(0, -100, 0); dummy.updateMatrix(); fagulhas.setMatrixAt(i, dummy.matrix); }
    fagulhas.instanceMatrix.needsUpdate = true;
    if (fagulhas.instanceColor) fagulhas.instanceColor.needsUpdate = true;
  };
  return { raiz: tudo, atualizar, personagens };
};
