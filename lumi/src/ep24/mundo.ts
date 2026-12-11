import * as THREE from "three";
import { janela, liso } from "../mat";
import { construirCenario, gradienteRadial, rnd } from "../ep2/cenario";
import { altura } from "../tempo";
import { ELOA, LUMI, MIGUEL, criarPessoa, type Visual } from "../turma/pessoa";
import { aplicarVisual3d } from "../turma/visual3d";
import { criarBorboletas, criarNuvens, criarPassaros } from "../kit/vida";
import { criarCachorro } from "../kit/bichos";
import { criarArvoreGrande } from "../kit/biblico";
import { criarMultidao, pose, visualFigurante } from "../kit/figurantes";
import { criarAguaBlocos } from "../kit/agua";
import { criarPoeiraBrilho, criarRaiosDeLuz } from "../kit/efeitos";
import {
  ARV, B1, B2, BASE, C, DX, DY, F, FOCO, MESA, MESAP, MORRO, YB, andando, aoLado, batidaDe, boca, calma, chegada, chuva, claridade, corre, coragemMiguel, desce, emMusica,
  encanto, falando, gestos, impaciencia, jesusAnda, jesusDeitado, lendo, luzLanterna, medoQ, milagre, musicaEm, naBiblia, naHistoria,
  pf, pos, relampago, rolar, semCentro, sobe, sol, subir, tormenta, type Q,
} from "./tempo";

// EP 24 (série "Lumi na Bíblia"): quintal da turma (piquenique) + o monte à beira do mar da Galileia (João 6:1-14), no mesmo mundo, longe do quintal.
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
  luzJesus.position.set(MORRO.x + 2, 9, MORRO.z + 6);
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
  // O sicômoro de Zaqueu (galho baixo virado para Jesus) e as casas de Jericó ao fundo
  const arvore = criarArvoreGrande({ h: ARV.h, semente: ARV.a });
  arvore.raiz.position.set(ARV.x, -0.4, ARV.z);
  bel.add(arvore.raiz);
  const CASAS = [0xf0d9a8, 0xe8c48a, 0xf4e6c4, 0xd9b077];
  for (let k = 0; k < 9; k++) {
    const cx = -64 + k * 17 + rnd(k) * 5, cz = -34 - rnd(k * 3) * 6;
    bloco(bel, CASAS[k % 4], 8 + rnd(k * 5) * 3, 5 + rnd(k * 7) * 2, 6, cx, 2.1, cz);
    bloco(bel, 0xb8793a, 8.6, 0.5, 6.6, cx, 4.9 + rnd(k * 7) * 2, cz);
    bloco(bel, 0x5a3a22, 1.4, 2.4, 0.2, cx, 1.0, cz + 3.05);
  }
  // Mar ao fundo (calmo) depois do visual 3D: não arredonda
  const mar = criarAguaBlocos({ largura: 460, profundidade: 120, tam: 3, cor: 0x3fa8e6, corFundo: 0x1f5f9e });
  mar.raiz.position.set(0, -1.4, -190);
  const raiosD = criarRaiosDeLuz({ raio: 6, altura: 60, n: 8 });
  raiosD.raiz.position.set(MESAP.x, 0, MESAP.z);
  bel.add(raiosD.raiz);
  const poeiraD = criarPoeiraBrilho({ n: 120, largura: 30, altura: 12 });
  poeiraD.raiz.position.set(MESAP.x, 0, MESAP.z + 1);
  bel.add(poeiraD.raiz);

  // ---------- Gente da rua ----------
  // Jesus (anda pela rua e para debaixo da árvore) e Zaqueu (baixinho, roupa rica)
  const JESUS: Visual = { ...visualFigurante("povo", 11), roupaTipo: "vestido", barba: 0x4a3020, veu: undefined, roupa: 0xf4efe2, roupa2: 0x5f7fc8, perna: 0xf4efe2, cabelo: 0x4a3020, escala: 1.25 };
  const jesus = criarPessoa(JESUS);
  bel.add(jesus.raiz);
  const zaqueu = criarPessoa({ ...visualFigurante("sabio", 6), roupaTipo: "vestido", roupa: 0x8a3fb8, roupa2: 0xffd84a, perna: 0x8a3fb8, cabelo: 0x2a1a10, barba: undefined, veu: undefined, cajado: false, escala: 0.8 });
  bel.add(zaqueu.raiz);
  aplicarVisual3d(bel, { alvo: [-2, 2, -8], sol: [-45, 60, 45], area: 90 }); // uma só vez: a 2ª passada vira cubos 1x1x1
  // Multidão ao longo da rua (atrás de Jesus) e uma fileira na frente, onde o Zaqueu não consegue ver
  const lugares: { x: number; z: number; r: number }[] = [];
  for (let fila = 0; fila < 4; fila++) for (let col = 0; col < 24; col++) {
    const x = -42 + col * 3.7 + (fila % 2) * 1.6 + (rnd(fila * 31 + col) - 0.5) * 1.2, z = -11.6 - fila * 2.7 + (rnd(fila * 17 + col * 3) - 0.5) * 0.8;
    if (x > -1.8 && x < 4.0) continue;
    lugares.push({ x, z, r: rnd(fila * 5 + col * 9) });
  }
  for (let col = 0; col < 7; col++) lugares.push({ x: 9.5 + col * 2.5 + (rnd(col * 4) - 0.5) * 0.6, z: -5.9 + (rnd(col * 9) - 0.5) * 0.5, r: rnd(col * 5 + 2) });
  const multidao = criarMultidao(lugares.length, 21);
  bel.add(multidao.raiz);

  // ---------- Turma (chapéu de piquenique e cesta; o mesmo no quintal e no monte) ----------
  const turmaG = new THREE.Group();
  tudo.add(turmaG);
  const turista = (v: Visual): Visual => ({ ...v, boneVirado: 0xe8c55a, binoculo: true });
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
  expl.push({ t: F("c2", 1) + 0.8, p: [DX + ARV.x + 2, DY + 5, ARV.z + 2], n: 200, v: 18, vida: 3.0, cor: [0xfff0b0, 0xffffff, 0xffd84a], g: -0.2, s: 0.35 });
  expl.push({ t: F("c3", 1) + 0.6, p: [DX + MORRO.x, DY + 3, MORRO.z], n: 140, v: 12, vida: 2.4, cor: [0xfff0b0, 0xffffff, 0xffd84a], g: -0.2, s: 0.3 });

  const dummy = new THREE.Object3D();
  const cV = new THREE.Color();
  const personagens: THREE.Object3D[] = [];
  const dp = (q: Q, t: number) => pos(q, t);
  const lim = (x: number) => Math.min(1, Math.max(0, x));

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
    luzJesus.intensity = bib ? 40 * milagre(t) : 0;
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
    raiosD.atualizar(t, milagre(t) * 0.35);
    poeiraD.atualizar(t, Math.min(1, milagre(t) * 0.9));
    colinas.visible = bib;

    const se = 0;
    // ----- Multidão: chega andando, senta, come -----
    const ch = chegada(t), co = 0;
    multidao.atualizar((i) => {
      const l = lugares[i];
      const u = lim(ch * 1.7 - l.r * 0.7);
      const x0 = -75 - l.r * 20, z0 = l.z + 6 + l.r * 6;
      const x = x0 + (l.x - x0) * u, z = z0 + (l.z - z0) * u;
      const anda = u > 0 && u < 1 ? 1 : 0;
      const s = lim(se * 1.4 - l.r * 0.4);
      const ry = anda ? Math.atan2(l.x - x0, l.z - z0) : Math.atan2(MORRO.x - l.x, MORRO.z - l.z);
      const y = -0.4 - 0.85 * s + (anda ? 0.12 * Math.abs(Math.sin(t * 6 + i)) : 0);
      return { x, z, y, ry, andar: anda, bracos: co * (0.18 + 0.2 * Math.sin(t * 3 + i * 1.7)) * (1 - 0 * l.r) };
    });
    multidao.raiz.visible = bib && ch > 0.001;

    // ----- Jesus anda pela rua e para sob a árvore; Zaqueu corre, sobe, desce e vai até ele -----
    const ja = jesusAnda(t), jAnda = ja > 0.001 && ja < 0.999 ? 1 : 0;
    jesus.raiz.visible = bib && t > F("c1", 1) - 0.8;
    jesus.raiz.position.set(MORRO.x + 26 * (1 - ja), -0.4, MORRO.z);
    jesus.raiz.rotation.y = jAnda ? -Math.PI / 2 + 0.15 : Math.atan2(ARV.x + 2 - MORRO.x, ARV.z - MORRO.z + 1.5) * 0.55;
    jesus.aplicar(pose(t, { fase: t * 4.5, andar: jAnda, fala: falando("A", t), boca: boca.A(t), olhaY: 0.05 + 0.25 * milagre(t) * (1 - desce(t)), alegria: 0.3 + 0.5 * milagre(t), ergue: 0, piscar: Math.sin(t * 0.7) > 0.985 ? 1 : 0 }));
    const co1 = corre(t), su = sobe(t), de = desce(t), al = aoLado(t);
    const bx = ARV.x + Math.sin(ARV.a) * 2.5, bz = ARV.z + Math.cos(ARV.a) * 2.5, by = 4.25 - 0.4 - 0.4;
    zaqueu.raiz.visible = bib && t > F("c1", 2) - 0.3;
    const rx = 13.8 + (3.0 - 13.8) * co1, rz = -5.9 + (-7.7 - -5.9) * co1;
    const noAlto = su * (1 - de);
    const x0 = rx + (bx - rx) * noAlto + (5.3 - 3.0) * al, z0 = rz + (bz - rz) * noAlto + (-7.6 - -7.7) * al;
    const corr = (co1 > 0.01 && co1 < 0.99) || (al > 0.01 && al < 0.99) ? 1 : 0;
    zaqueu.raiz.position.set(x0, -0.4 + (by + 0.4) * noAlto, z0);
    zaqueu.raiz.rotation.y = corr && al < 0.01 ? Math.atan2(-10.8, -1.8) : al > 0.01 ? Math.atan2(MORRO.x - x0, MORRO.z - z0) : su > 0.01 && de < 0.99 ? 0.9 : Math.atan2(MORRO.x - 13.8, MORRO.z + 5.9) + 0.6;
    const sobeAnd = su > 0.02 && su < 0.98 ? 1 : 0, desceAnd = de > 0.02 && de < 0.98 ? 1 : 0;
    zaqueu.aplicar(pose(t, { fase: t * 7, andar: Math.max(corr, sobeAnd, desceAnd), fala: falando("Z", t), boca: boca.Z(t), olhaY: 0.2 * (1 - co1), alegria: 0.4 + 0.5 * de, ergue: noAlto > 0.9 && t < F("c2", 1) + 1.2 ? 0.0 : 0.3 * de, piscar: Math.sin(t * 0.9) > 0.985 ? 1 : 0 }));
    void MESAP; void FOCO;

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
      if (bib) rep = mirar(x, z, DX + FOCO.x, FOCO.z) * 0.35 + (i - 1) * 0.1;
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
    if (!semCentro(t)) { personagens.push(...Object.values(gente).map((p) => p.raiz), jesus.raiz); if (zaqueu.raiz.visible && t > F("c1", 6) + 3.2 && t < F("c2", 2) + 1.5) personagens.push(zaqueu.raiz); }
    void BASE; void DY; void B1; void B2; void subir; void rolar; void tormenta; void chuva; void jesusDeitado; void calma;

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
