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
  B1, B2, BASE, C, DX, DY, F, FOCO, MESA, MESAP, MORRO, YB, andando, batidaDe, boca, calma, cestos, chegada, chuva, claridade, comendo, coragemMiguel, emMusica,
  encanto, falando, gestos, graças, impaciencia, jesusDeitado, lendo, luzLanterna, medoQ, menino, milagre, multiplica, musicaEm, naBiblia, naHistoria, paesNaMesa,
  pf, pos, relampago, rolar, semCentro, sentados, sol, subir, tormenta, type Q,
} from "./tempo";

// EP 23 (série "Lumi na Bíblia"): quintal da turma (piquenique) + o monte à beira do mar da Galileia (João 6:1-14), no mesmo mundo, longe do quintal.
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
  // Cesta de piquenique (a turma leva uma na mão): corpo de palha, tampa xadrez e alça
  const cesta = () => {
    const c = new THREE.Group();
    bloco(c, 0xb8883e, 1.0, 0.7, 0.8, 0, 0, 0);
    bloco(c, 0x8a5e24, 1.1, 0.1, 0.9, 0, 0.38, 0);
    bloco(c, 0xe24a3a, 0.9, 0.1, 0.7, 0, 0.46, 0);
    bloco(c, 0x8a5e24, 0.08, 0.6, 0.08, -0.42, 0.7, 0); bloco(c, 0x8a5e24, 0.08, 0.6, 0.08, 0.42, 0.7, 0); bloco(c, 0x8a5e24, 0.92, 0.08, 0.08, 0, 1.0, 0);
    return c;
  };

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
  bloco(bel, 0x6cc04a, 460, 2, 190, 0, -1.4, -25);
  for (let k = 0; k < 90; k++) bloco(bel, k % 2 ? 0x7ccf55 : 0x5eb040, 4 + rnd(k) * 6, 0.05, 3 + rnd(k * 3) * 5, -90 + rnd(k * 7) * 190, -0.38, -70 + rnd(k * 11) * 90);
  for (let k = 0; k < 120; k++) { const fx = -80 + rnd(k * 13) * 170, fz = -75 + rnd(k * 17) * 80; bloco(bel, [0xffe14a, 0xffffff, 0xff7ab8][k % 3], 0.3, 0.3, 0.3, fx, -0.1, fz); }
  bloco(bel, 0xe2c48e, 460, 0.7, 14, 0, -0.75, -125);
  const VERDES = [0x3f9a4c, 0x4aa856, 0x358a44, 0x57b560];
  const colinas = new THREE.Group();
  colinas.position.set(0, -4, -90);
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
  // Morrinho onde Jesus se assentou, com a mesa dos pães ao pé dele
  bloco(bel, 0x5fae45, 16, 1.2, 11, MORRO.x, -0.4 + 0.6, MORRO.z);
  bloco(bel, 0x5aa840, 11, MORRO.h - 1.2, 7.5, MORRO.x, -0.4 + 1.2 + (MORRO.h - 1.2) / 2, MORRO.z);
  const mesaP = new THREE.Group();
  mesaP.position.set(MESAP.x, -0.4, MESAP.z);
  bel.add(mesaP);
  bloco(mesaP, 0xa86a2a, 3.8, 1.0, 1.6, 0, 0.5, 0);
  bloco(mesaP, 0xf4efe2, 4.0, 0.12, 1.8, 0, 1.04, 0);
  const TOPO = 1.1;
  // Cinco pães de cevada e dois peixinhos (sobre a mesa; sobem um pouco quando Jesus dá graças)
  const paesG = new THREE.Group();
  mesaP.add(paesG);
  const paes: THREE.Mesh[] = [];
  for (let i = 0; i < 5; i++) paes.push(bloco(paesG, 0xd9a14a, 0.7, 0.45, 0.55, -1.3 + i * 0.55, TOPO + 0.23, 0.1 * (i % 2 ? 1 : -1)));
  for (let i = 0; i < 2; i++) { bloco(paesG, 0x6aa8c8, 0.95, 0.28, 0.42, 0.9 + i * 0.35, TOPO + 0.15, -0.35 + i * 0.7); bloco(paesG, 0x4a8aa8, 0.25, 0.22, 0.4, 1.45 + i * 0.35, TOPO + 0.15, -0.35 + i * 0.7); }
  // Pilha que se multiplica (30 pãezinhos que vão surgindo)
  const pilha: THREE.Mesh[] = [];
  for (let i = 0; i < 30; i++) pilha.push(bloco(mesaP, 0xe0aa55, 0.7, 0.42, 0.55, -1.5 + (i % 6) * 0.6, TOPO + 0.22 + Math.floor(i / 12) * 0.45, -0.55 + Math.floor((i % 12) / 6) * 1.1));
  // Doze cestos (aparecem na ordem no chão, ao lado da mesa)
  const cestosG: THREE.Group[] = [];
  for (let i = 0; i < 12; i++) {
    const c = new THREE.Group();
    c.position.set(12.5 + (i % 6) * 1.75, -0.4, -8.8 - Math.floor(i / 6) * 1.8);
    bloco(c, 0xb8883e, 1.2, 0.8, 1.0, 0, 0.4, 0);
    bloco(c, 0x8a5e24, 1.3, 0.12, 1.1, 0, 0.8, 0);
    bloco(c, 0xe0aa55, 0.9, 0.35, 0.7, 0, 1.0, 0);
    bloco(c, 0x8a5e24, 0.1, 0.8, 0.1, -0.5, 1.3, 0); bloco(c, 0x8a5e24, 0.1, 0.8, 0.1, 0.5, 1.3, 0); bloco(c, 0x8a5e24, 1.1, 0.1, 0.1, 0, 1.7, 0);
    c.scale.setScalar(0.001);
    bel.add(c);
    cestosG.push(c);
  }
  // Mar ao fundo (calmo) depois do visual 3D: não arredonda
  const mar = criarAguaBlocos({ largura: 460, profundidade: 120, tam: 3, cor: 0x3fa8e6, corFundo: 0x1f5f9e });
  mar.raiz.position.set(0, -1.4, -190);
  bel.add(mar.raiz);
  const raiosD = criarRaiosDeLuz({ raio: 6, altura: 60, n: 8 });
  raiosD.raiz.position.set(MESAP.x, 0, MESAP.z);
  bel.add(raiosD.raiz);
  const poeiraD = criarPoeiraBrilho({ n: 120, largura: 30, altura: 12 });
  poeiraD.raiz.position.set(MESAP.x, 0, MESAP.z + 1);
  bel.add(poeiraD.raiz);

  // ---------- Gente do monte ----------
  // Jesus (no morrinho), quatro discípulos, o rapaz com a cesta e a multidão sentada na grama
  const JESUS: Visual = { ...visualFigurante("povo", 11), roupaTipo: "vestido", barba: 0x4a3020, veu: undefined, roupa: 0xf4efe2, roupa2: 0x5f7fc8, perna: 0xf4efe2, cabelo: 0x4a3020, escala: 1.25 };
  const jesus = criarPessoa(JESUS);
  jesus.raiz.position.set(MORRO.x, -0.4 + MORRO.h, MORRO.z + 0.4);
  bel.add(jesus.raiz);
  const DISC: [number, number, "povo" | "pastor" | "sabio", number][] = [[2.4, -9.8, "povo", 2], [9.8, -9.6, "pastor", 5], [-0.3, -11.4, "povo", 8], [12.2, -11.2, "pastor", 12]];
  const bandeja = () => {
    const b = new THREE.Group();
    bloco(b, 0xa86a2a, 1.6, 0.12, 1.1, 0, 0, 0);
    for (let i = 0; i < 6; i++) bloco(b, 0xe0aa55, 0.6, 0.4, 0.45, -0.5 + (i % 3) * 0.5, 0.26, -0.25 + Math.floor(i / 3) * 0.5);
    b.position.set(0, 1.55, 1.1);
    b.visible = false;
    return b;
  };
  const bandejas: THREE.Group[] = [];
  const discipulos = DISC.map(([x, z, tipo, sd], i) => {
    const v = visualFigurante(tipo, sd);
    const f = criarPessoa({ ...v, cabelo: 0x6a4428, veu: i % 2 ? v.veu : undefined, cajado: false, escala: 1.15 });
    f.raiz.position.set(x, -0.4, z);
    const bj = bandeja();
    f.raiz.add(bj);
    bandejas.push(bj);
    bel.add(f.raiz);
    return f;
  });
  const rapaz = criarPessoa({ ...visualFigurante("crianca", 4), escala: 0.85 });
  bel.add(rapaz.raiz);
  const cestaRapaz = cesta(); cestaRapaz.position.set(0.9, 0.9, 0.35);
  rapaz.raiz.add(cestaRapaz);
  aplicarVisual3d(bel, { alvo: [-2, 2, -8], sol: [-45, 60, 45], area: 90 }); // uma só vez: a 2ª passada vira cubos 1x1x1
  // Multidão: quase cinco mil (aqui umas 80 pessoas). Corredor livre no meio, para Jesus, a mesa e os discípulos
  const lugares: { x: number; z: number; r: number }[] = [];
  for (let fila = 0; fila < 5; fila++) for (let col = 0; col < 24; col++) {
    const x = -42 + col * 3.7 + (fila % 2) * 1.6 + (rnd(fila * 31 + col) - 0.5) * 1.2, z = -4.8 - fila * 2.7 + (rnd(fila * 17 + col * 3) - 0.5) * 0.8;
    if (x > -1.5 && x < 13.5) continue;
    lugares.push({ x, z, r: rnd(fila * 5 + col * 9) });
  }
  const multidao = criarMultidao(lugares.length, 21);
  bel.add(multidao.raiz);

  // ---------- Turma (chapéu de piquenique e cesta; o mesmo no quintal e no monte) ----------
  const turmaG = new THREE.Group();
  tudo.add(turmaG);
  const turista = (v: Visual): Visual => ({ ...v, chapeu: 0xe8c55a });
  const gente = { L: criarPessoa(turista(LUMI)), E: criarPessoa(turista(ELOA)), M: criarPessoa(turista(MIGUEL)) };
  Object.values(gente).forEach((p) => { const c = cesta(); c.position.set(1.0, 0.9, 0.3); p.raiz.add(c); turmaG.add(p.raiz); });
  aplicarVisual3d(turmaG, {});

  // ---------- Partículas: faíscas da viagem e do milagre ----------
  const NF = 500;
  const fagulhas = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: 0xffffff }), NF);
  fagulhas.frustumCulled = false;
  tudo.add(fagulhas);
  type Ex = { t: number; p: [number, number, number]; n: number; v: number; vida: number; cor: number[]; g: number; s: number };
  const expl: Ex[] = [];
  expl.push({ t: pf("casa", 12, "dentro") - 0.6, p: [MESA.x, yH + 1.6, MESA.z], n: 120, v: 5, vida: 1.4, cor: [0xffe9a8, 0xffffff, 0xffd84a], g: -1, s: 0.16 });
  expl.push({ t: F("c2", 4) + 1.0, p: [DX + MESAP.x, DY + 4, MESAP.z], n: 200, v: 18, vida: 3.0, cor: [0xfff0b0, 0xffffff, 0xffd84a], g: -0.2, s: 0.35 });
  expl.push({ t: F("c3", 0) + 1.0, p: [DX + 16, DY + 3, -9.5], n: 140, v: 12, vida: 2.4, cor: [0xfff0b0, 0xffffff, 0xffd84a], g: -0.2, s: 0.3 });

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
    raiosD.atualizar(t, milagre(t));
    poeiraD.atualizar(t, Math.min(1, milagre(t) * 0.9));
    colinas.visible = bib;

    // ----- Pães, peixes e cestos -----
    const pm = paesNaMesa(t), gr = graças(t), mu = multiplica(t), ce = cestos(t);
    paesG.visible = pm > 0.01;
    paesG.scale.setScalar(Math.max(0.01, pm));
    paesG.position.y = 1.5 * gr;
    pilha.forEach((m, i) => { m.visible = i < Math.round(mu * 30); });
    cestosG.forEach((c, i) => c.scale.setScalar(Math.max(0.001, lim(ce * 12 - i))));
    void paes;

    // ----- Multidão: chega andando, senta, come -----
    const ch = chegada(t), se = sentados(t), co = comendo(t);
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

    // ----- Jesus (de pé no morrinho: senta, ergue as mãos para dar graças) e os discípulos -----
    jesus.raiz.visible = bib;
    jesus.raiz.rotation.y = 0;
    jesus.aplicar(pose(t, { fase: 3, fala: falando("A", t), boca: boca.A(t), olhaY: 0.05, alegria: 0.25 + 0.5 * gr, ergue: gr, piscar: Math.sin(t * 0.7) > 0.985 ? 1 : 0 }));
    discipulos.forEach((d, i) => {
      d.raiz.visible = bib;
      const dist = lim((t - F("c2", 6) + 0.2) / 0.8) * (1 - lim((t - (F("c2", 9) - 0.2)) / 0.8));
      const px = DISC[i][0] + dist * (i % 2 ? 7 : -7) * Math.sin(t * 0.6 + i), pz = DISC[i][1] + dist * 3.5 * (0.5 + 0.5 * Math.sin(t * 0.8 + i * 2));
      d.raiz.position.set(DISC[i][0] + (px - DISC[i][0]) * (0.4 + 0.6 * dist), -0.4, DISC[i][1] + (pz - DISC[i][1]) * 0.5);
      d.raiz.rotation.y = dist > 0.1 ? Math.atan2(Math.cos(t * 0.6 + i) * (i % 2 ? 7 : -7), 3) : (i % 2 ? -0.3 : 0.3);
      bandejas[i].visible = dist > 0.05;
      d.aplicar(pose(t, { fase: i * 1.7 + t * 4 * dist, andar: dist, carrega: dist, alegria: 0.5 + 0.3 * mu, olhaX: 0, pitch: 0, piscar: Math.max(0, Math.sin(t * 0.7 + i * 2) > 0.985 ? 1 : 0) }));
    });
    // O rapaz leva o lanche até a mesa (André o apresenta em c1 9)
    const mn = menino(t);
    rapaz.raiz.visible = bib && t > F("c1", 8) - 0.2;
    rapaz.raiz.position.set(5.2 + 3.3 * mn, -0.4, -3.0 - 6.0 * mn);
    rapaz.raiz.rotation.y = mn < 0.95 ? Math.atan2(3.3, -6.0) + Math.PI : -1.9;
    rapaz.aplicar(pose(t, { fase: t * 5, andar: mn > 0.02 && mn < 0.97 ? 1 : 0, alegria: 0.7, piscar: Math.sin(t * 0.9) > 0.985 ? 1 : 0 }));
    cestaRapaz.visible = t < F("c2", 4) + 0.2;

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
    if (!semCentro(t)) personagens.push(...Object.values(gente).map((p) => p.raiz), jesus.raiz);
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
