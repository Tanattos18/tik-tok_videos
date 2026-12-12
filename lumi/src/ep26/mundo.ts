import * as THREE from "three";
import { janela, liso } from "../mat";
import { construirCenario, gradienteRadial, rnd } from "../ep2/cenario";
import { altura } from "../tempo";
import { ELOA, LUMI, MIGUEL, criarPessoa, type Visual } from "../turma/pessoa";
import { aplicarVisual3d } from "../turma/visual3d";
import { planoLivre } from "./camera";
import { criarBorboletas, criarNuvens, criarPassaros } from "../kit/vida";
import { criarBurrinho, criarCachorro } from "../kit/bichos";
import { criarArvoreGrande, criarCasaTijolo, criarPalmeira } from "../kit/biblico";
import { criarMultidao, pose, visualFigurante } from "../kit/figurantes";
import { criarPoeiraBrilho, criarRaiosDeLuz } from "../kit/efeitos";
import {
  BASE, C, DX, DY, F, FA, FER, INN, MESA, YB, andando, batidaDe, boca, caido, centroTurma, coragemMiguel, atando, ataque,
  emMusica, encanto, falando, foco, gestos, impaciencia, lendo, luzLanterna, medoQ, milagre, montado, musicaEm, naBiblia, naHistoria,
  claridade, pagando, pf, pos, relampago, sacerdoteP, levitaP, samarP, samarVai, semCentro, sol, viajanteAnda, type Q,
} from "./tempo";

// EP 26 (série "Lumi na Bíblia"): quintal da turma (chapéu de sol e kit de primeiros socorros) + o monte à beira do mar da Galileia (João 6:1-14), no mesmo mundo, longe do quintal.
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
  bloco(bel, 0xc9a56a, 460, 0.07, 5.2, 0, -0.36, -8);
  for (let k = 0; k < 40; k++) bloco(bel, [0x9a8a78, 0xb8a888, 0xa89878][k % 3], 0.8 + rnd(k) * 1.6, 0.6 + rnd(k * 3) * 0.8, 0.8 + rnd(k * 5) * 1.4, -70 + rnd(k * 7) * 190, -0.1, -24 + rnd(k * 11) * 11);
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
  // A hospedaria (estalagem) à direita da estrada
  const hosp = criarCasaTijolo({ w: 13, d: 8, h: 6.5, semente: 4, corPorta: 0x8a4a2a });
  hosp.position.set(INN.x + 2, -0.4, INN.z - 4.5);
  bel.add(hosp);
  bloco(bel, 0x6a4a2a, 0.3, 4.6, 0.3, INN.x - 5, 2, INN.z + 0.6);
  bloco(bel, 0xffe6b0, 3.2, 1.6, 0.3, INN.x - 5, 4.6, INN.z + 0.6);
  bloco(bel, 0xe24a3a, 2.6, 0.4, 0.34, INN.x - 5, 4.6, INN.z + 0.6);
  for (const [x, z, h] of [[-30, -16, 7], [90, -18, 8], [-8, -26, 6]] as const) { const pm = criarPalmeira({ h, semente: x }); pm.position.set(x, -0.4, z); bel.add(pm); }

  // ---------- Gente da estrada ----------
  const vP = { ...visualFigurante("povo", 21), roupaTipo: "vestido" as const, barba: undefined, veu: undefined, cajado: false };
  const viajante = criarPessoa({ ...vP, estiloCabelo: "bone" as const, roupa: 0xc9b48a, roupa2: 0xa8946a, perna: 0xc9b48a, cabelo: 0x2a1a10, escala: 1.15 });
  const sacerdote = criarPessoa({ ...visualFigurante("povo", 12), estiloCabelo: "bone" as const, roupaTipo: "vestido", roupa: 0xf4efe2, roupa2: 0x2f4fa0, perna: 0xf4efe2, cabelo: 0x4a3a2a, barba: 0x4a3a2a, veu: 0x2f4fa0, cajado: false, escala: 1.25 });
  const levita = criarPessoa({ ...visualFigurante("povo", 15), estiloCabelo: "bone" as const, roupaTipo: "vestido", roupa: 0x6a8a5a, roupa2: 0xe0c890, perna: 0x6a8a5a, cabelo: 0x2a1a10, barba: 0x2a1a10, veu: 0xe0c890, cajado: true, escala: 1.25 });
  const samar = criarPessoa({ ...visualFigurante("povo", 33), estiloCabelo: "bone" as const, roupaTipo: "vestido", roupa: 0xd9742a, roupa2: 0xf2d27a, perna: 0xd9742a, cabelo: 0x2a1a10, barba: 0x2a1a10, veu: 0xf2d27a, cajado: false, escala: 1.3 });
  const hospedeiro = criarPessoa({ ...visualFigurante("povo", 44), estiloCabelo: "bone" as const, roupaTipo: "vestido", roupa: 0x8a3a5a, roupa2: 0xe0c890, perna: 0x8a3a5a, cabelo: 0x3a2a1a, barba: 0x3a2a1a, veu: 0xe0c890, cajado: false, escala: 1.25 });
  const burro = criarBurrinho();
  bel.add(viajante.raiz, sacerdote.raiz, levita.raiz, samar.raiz, hospedeiro.raiz, burro.raiz);
  // Bandagem branca e o frasco de azeite no homem ferido
  const faixa = new THREE.Group();
  bloco(faixa, 0xffffff, 0.5, 0.5, 1.5, 0, 0, 0);
  bloco(faixa, 0xff4a4a, 0.3, 0.3, 0.1, 0, 0.3, 0.8);
  bel.add(faixa);
  aplicarVisual3d(bel, { alvo: [-2, 2, -8], sol: [-45, 60, 45], area: 90 }); // uma só vez: a 2ª passada vira cubos 1x1x1
  // Três salteadores (instanciados)
  const multidao = criarMultidao(3, 51);
  bel.add(multidao.raiz);

  const raiosD = criarRaiosDeLuz({ raio: 6, altura: 60, n: 8 });
  raiosD.raiz.position.set(FER.x, 0, -12);
  bel.add(raiosD.raiz);
  const poeiraD = criarPoeiraBrilho({ n: 120, largura: 30, altura: 12 });
  poeiraD.raiz.position.set(FER.x, 0, -8);
  bel.add(poeiraD.raiz);

  // ---------- Turma (chapéu de piquenique e cesta; o mesmo no quintal e no monte) ----------
  const turmaG = new THREE.Group();
  tudo.add(turmaG);
  const turista = (v: Visual): Visual => ({ ...v, chapeu: 0xf2d27a, mochila: 0xe24a3a });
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
  expl.push({ t: F("c2", 4) + 0.3, p: [DX + FER.x, DY + 5, -9], n: 200, v: 18, vida: 3.0, cor: [0xfff0b0, 0xffffff, 0xffd84a], g: -0.2, s: 0.35 });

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
    nuvB.raiz.visible = bib;
    nuvB.atualizar(t);
    bando.raiz.visible = bib;
    bando.atualizar(t);
    raiosD.atualizar(t, milagre(t) * 0.2);
    poeiraD.atualizar(t, Math.min(1, milagre(t) * 0.9));
    colinas.visible = bib;

    // ----- Salteadores, viajante, sacerdote, levita, samaritano, burrinho, hospedeiro -----
    const vA = viajanteAnda(t), at = ataque(t), cd = caido(t), mt = montado(t), sv = samarVai(t), sp = samarP(t), atd = atando(t);
    const noCampo = bib && t > F("c1", 0) - 0.5;
    const vx0 = -10 + (FER.x - 2 - -10) * vA;
    // homem ferido: anda, cai e depois sobe no burrinho e vai à estalagem
    const bx = FER.x - 2 + (INN.x - 6 - (FER.x - 2)) * sv; // x do samaritano e do burrinho
    const vAndando = vA > 0.01 && vA < 0.99;
    let vxx = vx0, vyy = -0.4, vzz = -8;
    if (cd > 0) { vxx = FER.x; vzz = FER.z; vyy = -0.4 + 0.35 * cd; }
    if (mt > 0) { vxx = FER.x + (bx + 1.6 - FER.x) * (mt > 0.5 ? 1 : mt * 2); vzz = FER.z + (-7.0 - FER.z) * mt; vyy = -0.4 + 0.35 + (3.4 - 0.35) * mt; }
    if (sv > 0) { vxx = bx + 1.6 - 0.0; vzz = -7.0; }
    viajante.raiz.visible = noCampo;
    viajante.raiz.position.set(vxx, vyy, vzz);
    viajante.raiz.rotation.set(0, cd > 0.01 ? 0 : Math.PI / 2, cd * (Math.PI / 2));
    viajante.aplicar(pose(t, { fase: t * 5, andar: vAndando ? 1 : 0, olhaY: 0.1, triste: cd * 0.8, piscar: Math.sin(t * 0.8) > 0.985 ? 1 : 0 }));
    // salteadores
    multidao.raiz.visible = noCampo && at > 0.01;
    multidao.atualizar((i) => {
      const alvoX = FER.x + (i - 1) * 1.6, alvoZ = FER.z - 1.6 - (i % 2) * 0.9;
      const dentro = liso(t, F("c1", 2) - 0.6, F("c1", 2) + 0.9), fuga = liso(t, F("c1", 2) + 3.2, F("c1", 2) + 5.2);
      const x = (50 + i * 3) + (alvoX - 50 - i * 3) * dentro + (70 + i * 3 - alvoX) * fuga, z = -8 + (alvoZ + 8) * dentro * (1 - fuga);
      return { x, z, y: -0.4, ry: fuga > 0.02 ? Math.PI / 2 : -Math.PI / 2 + 0.4, andar: dentro > 0.02 && dentro < 0.98 || fuga > 0.02 && fuga < 0.98 ? 1 : 0, bracos: 0.3 * Math.sin(t * 6 + i) * (at > 0.1 && fuga < 0.1 ? 1 : 0) };
    });
    // sacerdote e levita: passam de largo pelo outro lado da estrada
    const sa = sacerdoteP(t), lv = levitaP(t);
    sacerdote.raiz.visible = noCampo && sa > 0.001 && sa < 0.999;
    sacerdote.raiz.position.set(-12 + 52 * sa, -0.4, -10.8 + 1.2 * Math.sin(Math.PI * sa));
    sacerdote.raiz.rotation.y = Math.PI / 2 + 0.25;
    sacerdote.aplicar(pose(t, { fase: t * 5, andar: 1, olhaY: -0.1 }));
    levita.raiz.visible = noCampo && lv > 0.001 && lv < 0.999;
    levita.raiz.position.set(-12 + 52 * lv, -0.4, -10.8 + 1.2 * Math.sin(Math.PI * lv));
    levita.raiz.rotation.y = Math.PI / 2 + 0.25;
    levita.aplicar(pose(t, { fase: t * 5, andar: 1, olhaY: -0.1 }));
    // samaritano e burrinho
    const sxx = -14 + (FER.x - 2.4 - -14) * sp + (bx - (FER.x - 2)) * (sv > 0 ? 1 : 0);
    const samAndando = (sp > 0.01 && sp < 0.99) || (sv > 0.01 && sv < 0.99) ? 1 : 0;
    const samVis = noCampo && t > F("c2", 4) - 5 && t < F("c3", 4) + 8;
    samar.raiz.visible = samVis;
    samar.raiz.position.set(sxx, -0.4, FER.z + 0.3 + (sv > 0 ? -0.3 : 0));
    samar.raiz.rotation.y = samAndando ? Math.PI / 2 : (sv > 0 ? 0.3 : 0.9);
    samar.aplicar(pose(t, { fase: t * 5, andar: samAndando, olhaY: 0.1, alegria: 0.6 * milagre(t), ergue: atd * (1 - mt) * 0.6, fala: 0, piscar: Math.sin(t * 0.7) > 0.985 ? 1 : 0 }));
    burro.raiz.visible = samVis;
    burro.raiz.position.set(sxx + 1.6 + (sv > 0 ? 0 : 0), -0.4, sv > 0 || mt > 0 ? -7.0 : FER.z - 1.8);
    burro.raiz.rotation.y = Math.PI / 2;
    burro.atualizar(t, samAndando);
    faixa.visible = noCampo && atd > 0.05;
    faixa.position.set(vxx, vyy + 0.55 + 0.1, vzz);
    faixa.rotation.y = Math.PI / 2;
    // hospedeiro à porta, recebendo as moedas
    hospedeiro.raiz.visible = noCampo && t > F("c3", 0) - 0.5;
    hospedeiro.raiz.position.set(INN.x + 1.4, -0.4, INN.z + 0.4);
    hospedeiro.raiz.rotation.y = -0.6;
    hospedeiro.aplicar(pose(t, { fase: t * 3, ergue: pagando(t) * 0.7, alegria: 0.5 * pagando(t), olhaY: 0.1, piscar: Math.sin(t * 0.9) > 0.985 ? 1 : 0 }));
    luzJesus.intensity = bib ? 40 * milagre(t) : 0;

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
    if (!semCentro(t)) { if (!planoLivre()) personagens.push(...Object.values(gente).map((p) => p.raiz)); for (const p of [viajante, sacerdote, levita, samar, hospedeiro]) if (p.raiz.visible) personagens.push(p.raiz); }
    void BASE; void DY; void centroTurma; void MESA; void caido; void C; void FA; void pf; void lendo;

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
