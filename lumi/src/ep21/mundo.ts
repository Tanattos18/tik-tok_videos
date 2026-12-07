import * as THREE from "three";
import { janela, liso } from "../mat";
import { construirCenario, gradienteRadial, rnd } from "../ep2/cenario";
import { altura } from "../tempo";
import { ELOA, LUMI, MIGUEL, criarPessoa, type Visual } from "../turma/pessoa";
import { aplicarVisual3d } from "../turma/visual3d";
import { criarBorboletas, criarNuvens, criarPassaros } from "../kit/vida";
import { criarBurrinho, criarCachorro, criarCamelo, criarGato, criarOvelha, criarPeixe, criarPomba } from "../kit/bichos";
import { pose, visualFigurante } from "../kit/figurantes";
import { criarAguaBlocos } from "../kit/agua";
import { criarArvoreGrande, criarPalmeira } from "../kit/biblico";
import { criarPoeiraBrilho, criarRaiosDeLuz } from "../kit/efeitos";
import {
  BASE, C, DX, DY, F, FOCO, MESA, TEMPOS, YB, andando, aguaViva, aves, baleia, batidaDe, bichos, boca, ceuAzul, claridade, coragemMiguel, descanso, emMusica, encanto, entardecer, falando, flora, gente as gentePop, gestos,
  impaciencia, lendo, lixo, luz as luzDia, luzLanterna, musicaEm, naBiblia, naHistoria, palavraDeDeus, pf, pos, semCentro, terra, astros, tristezaMiguel, type Q,
} from "./tempo";

// EP 21 (série "Lumi na Bíblia"): quintal da turma (Natal) + Belém (Lucas 2): campo de noite e estábulo, no mesmo mundo, longe do quintal.
// Belém é um grupo em x = DX; só um dos dois lugares fica visível por vez.

const mirar = (x: number, z: number, tx: number, tz: number) => Math.atan2(tx - x, tz - z);

export const construirMundo = () => {
  const tudo = new THREE.Group();
  const { raiz: quintal, cena, geo } = construirCenario({ livre: [[-8, 44, -16, 9]], enfeites: true });
  tudo.add(quintal);
  const { casa, d1, d2, d3 } = TEMPOS;

  // ---------- Kit (26/11/2026): quintal vivo; vivos[] anima tudo a cada quadro ----------
  const vivos: ((t: number) => void)[] = [];
  const nuvens = criarNuvens(); quintal.add(nuvens.raiz); vivos.push(nuvens.atualizar);
  const passaros = criarPassaros({ centro: [10, 34, -70] }); quintal.add(passaros.raiz); vivos.push(passaros.atualizar);
  const borbo = criarBorboletas({ centro: [-19, altura(-19, 4) + 1.2, 4], raio: 6 }); quintal.add(borbo.raiz); vivos.push(borbo.atualizar);
  const cachorro = criarCachorro(); cachorro.raiz.position.set(-14, altura(-14, 2), 2); cachorro.raiz.rotation.y = 0.5; quintal.add(cachorro.raiz); vivos.push((t) => cachorro.atualizar(t));

  // ---------- Céu (dia no quintal, noite estrelada em Belém) ----------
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
  // Estrelas e lua (só aparecem à noite)
  const noiteG = new THREE.Group();
  ceu.add(noiteG);
  const matLuz = (c: number, f = 1.6) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(f), toneMapped: false, fog: false, depthTest: false, depthWrite: false });
  const estrelasG = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), matLuz(0xffffff, 1.4), 220);
  const dm = new THREE.Object3D();
  for (let i = 0; i < 220; i++) {
    const az = rnd(i * 1.7) * Math.PI * 2, el = 0.12 + rnd(i * 3.1) * 1.3, r = 520;
    dm.position.set(Math.cos(az) * Math.cos(el) * r, Math.sin(el) * r, Math.sin(az) * Math.cos(el) * r);
    dm.scale.setScalar(1.2 + rnd(i * 5.3) * 2.2);
    dm.rotation.set(i, i * 2, 0);
    dm.updateMatrix();
    estrelasG.setMatrixAt(i, dm.matrix);
  }
  estrelasG.frustumCulled = false;
  estrelasG.renderOrder = -9;
  noiteG.add(estrelasG);
  const lua = new THREE.Mesh(new THREE.BoxGeometry(46, 46, 8), matLuz(0xf6f0d0, 1.3));
  lua.position.set(120, 58, -430);
  lua.rotation.set(0.3, 0.4, 0.2);
  lua.renderOrder = -9;
  noiteG.add(lua);
  noiteG.visible = false;
  // Sol (dia 4): bloco de luz grande no alto do céu, à esquerda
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

  // Manta de piquenique, cesta e o lixo que a turma joga no chão (EP 21: cuidar da natureza)
  for (let i = 0; i < 6; i++) for (let k = 0; k < 4; k++) bloco(quintal, (i + k) % 2 ? 0xffffff : 0xe24a3a, 1.2, 0.06, 1.2, 21.4 + i * 1.2, yH + 0.07, -0.8 + k * 1.2);
  bloco(quintal, 0xc8843a, 1.4, 0.8, 1.0, 23.2, yH + 0.5, 0.2);
  bloco(quintal, 0xa86a2a, 1.5, 0.1, 1.1, 23.2, yH + 0.95, 0.2);
  const lixeira = new THREE.Group();
  lixeira.position.set(17, yH, 3.5);
  quintal.add(lixeira);
  bloco(lixeira, 0x3fbf6a, 1.5, 1.8, 1.5, 0, 0.9, 0);
  bloco(lixeira, 0x2f9b52, 1.7, 0.2, 1.7, 0, 1.9, 0);
  const LIXO_CORES = [0xc0c4cc, 0xff5a4a, 0xffffff, 0x46a6ff, 0xffd84a, 0xe8d8a8];
  const lixos = Array.from({ length: 16 }, (_, k) => {
    const x = 19 + rnd(k * 2.3) * 14, z = 1.2 + rnd(k * 4.1) * 5;
    const m = bloco(quintal, LIXO_CORES[k % 6], 0.7 + (k % 3) * 0.2, 0.3 + (k % 2) * 0.2, 0.6 + (k % 4) * 0.12, x, yH + 0.1, z);
    m.rotation.y = k;
    return { m, x, z, k };
  });
  aplicarVisual3d(quintal, { alvo: [BASE.x + 2, 4, 1], sol: [BASE.x - 26, 30, 10], area: 26 });

  // ================= A CRIAÇÃO (Gênesis 1 e 2) =================
  const bel = new THREE.Group();
  bel.position.set(DX, DY, 0);
  tudo.add(bel);
  const hemiN = new THREE.HemisphereLight(0x9ab4f0, 0x40507a, 1.0);
  const luaN = new THREE.DirectionalLight(0xfff0d0, 1.0);
  const luzTurma = new THREE.PointLight(0xfff2d0, 0, 60, 1.3);
  luzTurma.position.set(-8.5, 7, 4);
  bel.add(hemiN, luaN, luzTurma);
  // Ilhota de pedra onde a turma fica de pé (acima das águas escuras)
  bloco(bel, 0x8a8a96, 20, 3, 9, -8.7, -1.55, -2.7);
  bloco(bel, 0x9a9aa6, 18, 0.3, 7.4, -8.7, -0.18, -2.7);
  // Terra (dia 3): faixa de chão que sobe do meio do mar, com colinas e a praia
  const terraG = new THREE.Group();
  terraG.position.set(0, -6, 0);
  bel.add(terraG);
  bloco(terraG, 0xf0d890, 170, 5.85, 28, 0, 2.925, 2);
  bloco(terraG, 0x4fb04a, 150, 6, 19, 0, 3, -0.5);
  bloco(terraG, 0x5fc055, 60, 6.1, 10, -18, 3, 4);
  const VERDES = [0x3f9a4c, 0x4aa856, 0x358a44, 0x57b560];
  const colina = (x: number, z: number, r: number, h: number, s: number) => {
    for (let k = 0; k < 3; k++) bloco(terraG, VERDES[(s + k) % 4], r * 2 * (1 - k * 0.3), h * (1 - k * 0.25) + (k ? 0 : 6), r * 1.5 * (1 - k * 0.3), x, k ? 6 + h * (0.5 + k * 0.5) * 0.8 : (h + 6) / 2, z);
  };
  for (let i = 0; i < 12; i++) colina(-150 + i * 28 + rnd(i) * 12, -105 - rnd(i * 3) * 45, 16 + rnd(i * 5) * 12, 8 + rnd(i * 7) * 12, i);
  for (const [x, z, h, r, sd] of [[-62, -6, 12, 14, 1], [66, -4, 14, 16, 2], [-90, 6, 9, 12, 3], [96, 8, 10, 12, 4]] as const) colina(x, z, r, h, sd);
  // Plantas (dia 3): árvores, palmeiras e flores crescem do chão, uma por vez
  const flor: { g: THREE.Group; de: number }[] = [];
  const arvs: [number, number, number, number, number][] = [[-34, -6, 9, 1, 0], [-26, 8, 7, 3, 1], [16, -8, 9, 2, 0], [27, -7, 8, 4, 1], [38, 5, 7, 6, 0], [-44, 2, 8, 5, 1], [50, -5, 8, 7, 0], [-18, -9, 8, 8, 1], [34, 9, 6, 9, 1], [58, 6, 7, 10, 1], [-54, 7, 7, 11, 0], [3, -9, 7, 12, 1]];
  arvs.forEach(([x, z, h, sd, palm], i) => {
    const a = palm ? criarPalmeira({ h, semente: sd }) : criarArvoreGrande({ h, semente: sd });
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    const raiz = "raiz" in a ? (a as { raiz: THREE.Object3D }).raiz : (a as unknown as THREE.Object3D);
    g.add(raiz);
    bel.add(g);
    flor.push({ g, de: i / (arvs.length + 6) });
  });
  const FL = [0xff4a6a, 0xffd84a, 0xff74b8, 0xffffff, 0xb06aff, 0xff9a3a];
  for (let i = 0; i < 70; i++) {
    const x = -48 + rnd(i * 1.9) * 100, z = -8 + rnd(i * 3.7) * 18;
    if (x > -16 && x < -1 && z > -6 && z < 3) continue; // livre em volta da turma
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    bloco(g, 0x2f8a3a, 0.14, 0.7, 0.14, 0, 0.35, 0);
    bloco(g, FL[i % 6], 0.5, 0.26, 0.5, 0, 0.78, 0);
    bloco(g, 0xffe66a, 0.22, 0.3, 0.22, 0, 0.8, 0);
    bel.add(g);
    flor.push({ g, de: 0.35 + rnd(i * 5.1) * 0.6 });
  }
  // Bichos (dia 6)
  const mk = <T extends { raiz: THREE.Object3D }>(b: T, x: number, z: number, ry: number, esc = 1, pai: THREE.Object3D = bel) => { b.raiz.position.set(x, 0, z); b.raiz.rotation.y = ry; b.raiz.scale.setScalar(esc); pai.add(b.raiz); return b; };
  const fauna = [
    mk(criarOvelha(), -22, 1, 0.7, 1.15), mk(criarOvelha(), -19, 4, -0.3, 1.1), mk(criarOvelha(), -25, 5, 0.3, 1),
    mk(criarBurrinho(), 14, 3, -0.6), mk(criarCachorro(), 2, 4.5, 0.4, 1.2), mk(criarGato(), -0.5, 1, -0.3, 1.2), mk(criarCamelo(), 20, -3, -0.8),
  ];
  // Peixes, baleia e aves (dia 5)
  const peixes = [0x46c6e6, 0xff8a3a, 0xffd84a, 0x7a6aff, 0xff5a8a, 0x46e6a6, 0xff8a3a, 0x46c6e6].map((c, i) => {
    const p = criarPeixe({ cor: c, percurso: 3 });
    p.raiz.position.set(-30 + i * 9, -1.2, -22 - (i % 3) * 8);
    p.raiz.scale.setScalar(1.8);
    bel.add(p.raiz);
    return p;
  });
  const baleiaG = new THREE.Group();
  baleiaG.position.set(26, -1.8, -34);
  baleiaG.rotation.y = -0.5;
  bel.add(baleiaG);
  bloco(baleiaG, 0x3a5a9a, 7, 4.2, 15, 0, 0.6, 0);
  bloco(baleiaG, 0x3a5a9a, 5.6, 3.4, 4, 0, 0.6, 9);
  bloco(baleiaG, 0xcfe0f4, 6.6, 1.3, 13, 0, -0.9, 0.5);
  const cauda = new THREE.Group();
  cauda.position.set(0, 1.0, 11.5);
  baleiaG.add(cauda);
  bloco(cauda, 0x3a5a9a, 8, 0.9, 2.4, 0, 1.2, 1.2);
  bloco(baleiaG, 0xffffff, 0.8, 0.8, 0.2, 2.2, 1.6, -6.9);
  bloco(baleiaG, 0x1a1a22, 0.5, 0.5, 0.2, 2.2, 1.6, -7.0);
  const jato = [0, 1, 2].map((k) => bloco(baleiaG, 0xeaf6ff, 0.7, 2.4, 0.7, -1 + k * 0.5, 4.6, -3));
  const nuvB = criarNuvens({ y: 40, x0: -140, x1: 140, z0: -150, z1: -30 });
  bel.add(nuvB.raiz);
  const bando = criarPassaros({ n: 8, centro: [-6, 24, -30], raio: 40 });
  bel.add(bando.raiz);
  // Luz da voz de Deus (raios do alto) e poeira de luz
  const raiosD = criarRaiosDeLuz({ raio: 12, altura: 80, n: 9 });
  raiosD.raiz.position.set(-4, 0, -14);
  bel.add(raiosD.raiz);
  const poeiraD = criarPoeiraBrilho({ n: 180, largura: 60, altura: 20 });
  poeiraD.raiz.position.set(-4, 0, -8);
  bel.add(poeiraD.raiz);
  // O homem e a mulher (dia 6): Adão e Eva, com a luz de Deus sobre eles
  const ADAO: Visual = { ...visualFigurante("povo", 3), barba: undefined, veu: undefined, roupa: 0x9a6a3a, roupa2: 0xe0c890, perna: 0x9a6a3a, escala: 1.15 };
  const EVA: Visual = { ...visualFigurante("mulher", 8), veu: undefined, roupa: 0xd9608a, roupa2: 0xf6d0e0, perna: 0xd9608a, escala: 1.1 };
  const adao = criarPessoa(ADAO), eva = criarPessoa(EVA);
  adao.raiz.position.set(8, 0, -6); eva.raiz.position.set(11.6, 0, -6);
  adao.raiz.rotation.y = -0.2; eva.raiz.rotation.y = 0.25;
  bel.add(adao.raiz, eva.raiz);
  const raiosG = criarRaiosDeLuz({ raio: 4, altura: 30, n: 6 });
  raiosG.raiz.position.set(9.8, 0, -6);
  bel.add(raiosG.raiz);
  const pomba = criarPomba({ centro: [4, 13, -8], raio: 7 });
  bel.add(pomba.raiz);
  aplicarVisual3d(bel, { alvo: [0, 2, -14], sol: [-45, 60, 45], area: 130 }); // uma só vez: a 2ª passada vira cubos 1x1x1
  // Água de blocos (depois do visual 3D: não arredonda): mar escuro no começo, azul com a luz
  const mar = criarAguaBlocos({ largura: 240, profundidade: 170, tam: 3, cor: 0x3fa8e6, corFundo: 0x1f5f9e });
  mar.raiz.position.set(0, -1.7, -55);
  bel.add(mar.raiz);

  // ---------- Turma (jaleco de cientista e lupa; a mesma roupa no quintal e na criação) ----------
  const turmaG = new THREE.Group();
  tudo.add(turmaG);
  const gente = { L: criarPessoa({ ...LUMI, jaleco: true }), E: criarPessoa({ ...ELOA, jaleco: true, lupa: true }), M: criarPessoa({ ...MIGUEL, jaleco: true, lupa: true }) };
  Object.values(gente).forEach((p) => turmaG.add(p.raiz));
  aplicarVisual3d(turmaG, {});

  // ---------- Partículas: faíscas da viagem e da voz de Deus ----------
  const NF = 500;
  const fagulhas = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: 0xffffff }), NF);
  fagulhas.frustumCulled = false;
  tudo.add(fagulhas);
  type Ex = { t: number; p: [number, number, number]; n: number; v: number; vida: number; cor: number[]; g: number; s: number };
  const expl: Ex[] = [];
  expl.push({ t: pf("casa", 12, "dentro") - 0.6, p: [MESA.x, yH + 1.6, MESA.z], n: 120, v: 5, vida: 1.4, cor: [0xffe9a8, 0xffffff, 0xffd84a], g: -1, s: 0.16 });
  expl.push({ t: d1(4) + 0.1, p: [DX - 4, DY + 14, -14], n: 200, v: 22, vida: 3.0, cor: [0xfff0b0, 0xffffff, 0xffd84a], g: -0.2, s: 0.4 });
  expl.push({ t: d2(0) + 1.4, p: [DX - 4, DY + 26, -30], n: 160, v: 24, vida: 3.0, cor: [0xfff0b0, 0xffffff, 0xffd84a], g: -0.2, s: 0.4 });
  expl.push({ t: d3(3) + 1.4, p: [DX + 9.8, DY + 3, -6], n: 160, v: 8, vida: 2.8, cor: [0xfff0b0, 0xffffff, 0xff9ad0], g: -0.3, s: 0.22 });

  const dummy = new THREE.Object3D();
  const cV = new THREE.Color();
  const corCeu = new THREE.Color(), cEsc = new THREE.Color(0x070a1e), cDia = new THREE.Color(0xa8d4ff), cPor = new THREE.Color(0xffd8a0);
  const lixoDe = (k: number) => ({ a: casa(2) + 0.3 + k * 0.12 });

  const atualizar = (t: number, camera: THREE.Camera) => {
    vivos.forEach((f) => f(t));
    ceu.position.copy(camera.position);
    const bib = naBiblia(t);
    quintal.visible = !bib;
    bel.visible = bib;
    const cl = claridade(t), en = entardecer(t);
    // Céu: trevas, luz, céu azul; dia 4: lua e estrelas; dia 7: tom dourado
    noiteG.visible = bib && en > 0.25;
    solM.visible = bib && astros(t) > 0.02;
    solM.scale.setScalar(astros(t));
    uCeu.uNoite.value = bib ? 1 - cl : 0;
    cena.hemi.intensity = 2.0;
    cena.lua.intensity = 2.6;
    hemiN.intensity = 0.25 + 1.5 * cl;
    luaN.intensity = 0.1 + 2.0 * cl;
    luaN.position.set(-45, 60, 5);
    luaN.target.position.set(0, 2, -14);
    luaN.target.updateMatrixWorld();
    luzTurma.intensity = bib ? 150 * (1 - 0.8 * cl) : 0;
    const dan = emMusica(t);
    const bt = batidaDe(t);
    const mus = musicaEm(t);
    const hist = naHistoria(t);
    void corCeu; void cEsc; void cDia; void cPor;

    // ----- Bíblia aberta e brilhando -----
    const ab = hist ? liso(t, F("casa", 10) - 0.2, F("casa", 10) + 0.8) : 1;
    folhaE.rotation.z = (1 - ab) * -Math.PI * 0.98;
    const lz = luzLanterna(t) * (bib ? 0 : 1);
    brilhoPag.scale.setScalar(0.4 + 2.6 * lz + 0.15 * Math.sin(t * 6) * lz);
    (brilhoPag.material as THREE.SpriteMaterial).opacity = lz;
    luzPag.intensity = 6 * lz;
    paginaM.emissiveIntensity = 0.1 + 1.6 * lz;

    // ----- Lixo no quintal: aparece quando a turma joga e voa para a lixeira quando recolhe -----
    const lx = lixo(t);
    lixos.forEach(({ m, x, z, k }) => {
      const ap = liso(t, lixoDe(k).a, lixoDe(k).a + 0.35);
      const sai = liso(t, F("volta", 3) + 0.3 + k * 0.2, F("volta", 3) + 1.5 + k * 0.2);
      const s = ap * (1 - liso(sai, 0.85, 1));
      m.visible = lx > 0 && s > 0.01;
      m.scale.setScalar(Math.max(0.001, s));
      m.position.set(x + (17 - x) * sai, yH + 0.1 + 0.4 + Math.sin(sai * Math.PI) * 2.4 - 0.4 + (1 - ap) * 2.5, z + (3.5 - z) * sai);
    });

    // ----- Criação: luz, céu, terra, plantas, astros, vida -----
    const luzD = luzDia(t), ter = terra(t), flo = flora(t), pD = palavraDeDeus(t);
    terraG.scale.y = Math.max(0.001, ter);
    terraG.visible = ter > 0.001;
    flor.forEach(({ g, de }) => { const s = liso(flo, de, de + 0.35); g.visible = s > 0.01; g.scale.setScalar(Math.max(0.001, s)); });
    nuvB.raiz.visible = bib && ceuAzul(t) > 0.08;
    nuvB.atualizar(t);
    mar.atualizar(t, 0.08 + 0.1 * baleia(t));
    mar.raiz.visible = bib;
    raiosD.atualizar(t, Math.min(1, pD * 0.9 + 0.25 * luzD * (1 - ceuAzul(t))));
    poeiraD.atualizar(t, Math.min(1, pD + 0.3 * luzD));
    // peixes pulando e baleia (dia 5)
    const av = aguaViva(t), bl = baleia(t);
    peixes.forEach((p, k) => { p.atualizar(t + k * 1.3); p.raiz.visible = av > 0.02; p.raiz.scale.setScalar(1.8 * av); p.raiz.position.y = -1.2 + 1.2 * Math.max(0, Math.sin(t * 1.7 + k * 1.9)) * av; });
    baleiaG.visible = bl > 0.02;
    baleiaG.scale.setScalar(Math.max(0.01, bl));
    baleiaG.position.y = -1.8 + 0.8 * Math.sin(t * 0.9) - (1 - bl) * 4;
    cauda.rotation.x = 0.35 * Math.sin(t * 1.8);
    jato.forEach((j, k) => { const u = (t * 0.9 + k * 0.17) % 1; j.visible = bl > 0.5; j.scale.set(1, 0.3 + 0.9 * Math.sin(u * Math.PI), 1); j.position.y = 4.2 + 1.2 * Math.sin(u * Math.PI); });
    bando.raiz.visible = aves(t) > 0.02;
    bando.atualizar(t);
    // bichos (dia 6)
    const bi = bichos(t);
    fauna.forEach((b, k) => { const s = liso(bi, k / 9, k / 9 + 0.4); b.raiz.visible = s > 0.01; b.raiz.scale.setScalar(Math.max(0.001, s) * (k === 4 || k === 5 ? 1.2 : k < 3 ? 1.1 : 1)); b.atualizar(t + k * 1.7, 0); });
    // o homem e a mulher
    const gp = gentePop(t);
    adao.raiz.visible = eva.raiz.visible = gp > 0.01;
    adao.raiz.scale.setScalar(Math.max(0.001, gp) * 1.0);
    eva.raiz.scale.setScalar(Math.max(0.001, gp) * 1.0);
    adao.aplicar(pose(t, { fase: 1, alegria: 0.7, olhaY: 0.1, aceno: 0 }));
    eva.aplicar(pose(t, { fase: 2, alegria: 0.8, olhaY: 0.1 }));
    raiosG.atualizar(t, janela(t, d3(3) + 0.6, d3(3) + 1.6, d3(3) + 3.0, d3(3) + 5.0));
    // dia 7: pomba e descanso
    const de = descanso(t);
    pomba.raiz.visible = de > 0.02;
    pomba.atualizar(t);

    // ----- Turma -----
    const g = mus ? gestos(t) : { maos: 0, palmas: 0, pe: 0 };
    (["L", "E", "M"] as Q[]).forEach((qq, i) => {
      const ativo = gente[qq];
      ativo.raiz.visible = true;
      const [x, y, z] = pos(qq, t);
      ativo.raiz.position.set(x, y, z);
      const { vx, vz } = andando(qq, t);
      const vv = Math.hypot(vx, vz);
      const dirA = vv > 0.3 ? Math.atan2(vx, vz) : 0;
      let rep = dan > 0 ? Math.sin(bt * Math.PI * 0.5 + i) * 0.25 * dan : [0.2, 0.35, -0.3][i];
      if (bib) rep = mirar(x, z, DX + FOCO.x, FOCO.z) * 0.2 + (i - 1) * 0.12;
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
        ergue: segLuz * 0.55 + (qq === "M" ? 0.35 * imp : 0), aceno: janela(t, C("tchau").de, C("tchau").de + 0.4, 1e4, 1e4 + 1), piscar: pisc, medo: 0,
        triste: qq === "M" ? 0.5 * tristezaMiguel(t) : 0, alegria: Math.min(1, alegria), pitch: 0,
        olhaX: fl ? 0 : Math.sin(t * 0.37 + i) * 0.3, olhaY: 0,
        luz: segLuz, salto: 0, palmas: g.palmas, pe: g.pe, careta: 0, toc: 0,
        maos: g.maos, carrega: 0,
      });
    });
    // câmeras de céu: a mira não é puxada para a turma
    personagens.length = 0;
    if (!semCentro(t)) personagens.push(...Object.values(gente).map((p) => p.raiz));
    void BASE; void DY; void luzD;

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
    void casa; void d2;
  };
  // quem a câmera mantém no centro (turma/enquadrar.ts): a turma, menos nos planos de céu e paisagem
  const personagens: THREE.Object3D[] = [];
  return { raiz: tudo, atualizar, personagens };
};
