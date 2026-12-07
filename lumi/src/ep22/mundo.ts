import * as THREE from "three";
import { janela, liso } from "../mat";
import { construirCenario, gradienteRadial, rnd } from "../ep2/cenario";
import { altura } from "../tempo";
import { ELOA, LUMI, MIGUEL, criarPessoa, type Visual } from "../turma/pessoa";
import { aplicarVisual3d } from "../turma/visual3d";
import { criarBorboletas, criarNuvens, criarPassaros } from "../kit/vida";
import { criarCachorro } from "../kit/bichos";
import { criarBarco } from "../kit/biblico";
import { pose, visualFigurante } from "../kit/figurantes";
import { criarAguaBlocos } from "../kit/agua";
import { criarPoeiraBrilho, criarRaiosDeLuz } from "../kit/efeitos";
import {
  B1, B2, BASE, C, DX, DY, F, FOCO, MESA, YB, andando, batidaDe, boca, calma, chuva, claridade, coragemMiguel, emMusica, encanto, falando, gestos,
  impaciencia, jesusDeitado, lendo, luzLanterna, medoQ, milagre, musicaEm, naBiblia, naHistoria, pf, pos, relampago, rolar, semCentro, sol, subir, tormenta, type Q,
} from "./tempo";

// EP 22 (série "Lumi na Bíblia"): quintal da turma (tempestade) + o mar da Galileia (Marcos 4:35-41), no mesmo mundo, longe do quintal.
// O mar é um grupo em x = DX; só um dos dois lugares fica visível por vez.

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

  // ---------- Céu (dia no quintal; dusk, tempestade e calmaria no mar) ----------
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
  // Sol: aparece depois que Jesus acalma o mar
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

  aplicarVisual3d(quintal, { alvo: [BASE.x + 2, 4, 1], sol: [BASE.x - 26, 30, 10], area: 26 });

  // ================= O MAR DA GALILEIA (Marcos 4:35-41) =================
  const bel = new THREE.Group();
  bel.position.set(DX, DY, 0);
  tudo.add(bel);
  const hemiN = new THREE.HemisphereLight(0x9ab4f0, 0x40507a, 1.0);
  const luaN = new THREE.DirectionalLight(0xfff0d0, 1.0);
  const luzTurma = new THREE.PointLight(0xfff2d0, 0, 60, 1.3);
  luzTurma.position.set(-8.5, 7, 4);
  const luzJesus = new THREE.PointLight(0xffe2a0, 0, 50, 1.3);
  luzJesus.position.set(B1.x + 2, 8, B1.z + 4);
  bel.add(hemiN, luaN, luzTurma, luzJesus);
  // Colinas da outra margem, ao longe
  const VERDES = [0x3f9a4c, 0x4aa856, 0x358a44, 0x57b560];
  const colinas = new THREE.Group();
  colinas.position.set(0, -4, 0);
  bel.add(colinas);
  bloco(colinas, 0xe2c48e, 400, 3, 20, 0, 1.5, -112);
  const colina = (x: number, z: number, r: number, h: number, s: number) => {
    for (let k = 0; k < 3; k++) bloco(colinas, VERDES[(s + k) % 4], r * 2 * (1 - k * 0.3), h * (1 - k * 0.25) + (k ? 0 : 6), r * 1.5 * (1 - k * 0.3), x, k ? 6 + h * (0.5 + k * 0.5) * 0.8 : (h + 6) / 2, z);
  };
  for (let i = 0; i < 14; i++) colina(-190 + i * 30 + rnd(i) * 12, -125 - rnd(i * 3) * 40, 16 + rnd(i * 5) * 12, 8 + rnd(i * 7) * 14, i);
  const nuvB = criarNuvens({ y: 40, x0: -140, x1: 140, z0: -150, z1: -30 });
  bel.add(nuvB.raiz);
  const bando = criarPassaros({ n: 6, centro: [-6, 22, -30], raio: 40 });
  bel.add(bando.raiz);

  // Barco de Jesus: madeira, mastro e vela, com Jesus na popa e quatro discípulos
  const barcoJ = criarBarco({ comprimento: B1.comp, corVela: 0xf2ead8 });
  barcoJ.raiz.position.set(B1.x, -1.0, B1.z);
  bel.add(barcoJ.raiz);
  bloco(barcoJ.raiz, 0xe8d8a8, 1.4, 0.4, 1.6, 1.7, 0.8, 0); // almofada
  const JESUS: Visual = { ...visualFigurante("povo", 11), roupaTipo: "vestido", barba: 0x4a3020, veu: undefined, roupa: 0xf4efe2, roupa2: 0x5f7fc8, perna: 0xf4efe2, cabelo: 0x4a3020, escala: 1.2 };
  const jesus = criarPessoa(JESUS);
  barcoJ.raiz.add(jesus.raiz);
  const DISC: [number, number, "povo" | "pastor" | "sabio" | "mulher", number][] = [[-6.2, 0.3, "povo", 2], [-4.6, -0.4, "pastor", 5], [-3.0, 0.4, "povo", 8], [-1.4, -0.5, "pastor", 12]];
  const discipulos = DISC.map(([x, z, tipo, sd], i) => {
    const v = visualFigurante(tipo === "mulher" ? "povo" : tipo, sd);
    const f = criarPessoa({ ...v, veu: i % 2 ? v.veu : undefined, cajado: false, escala: 1.15 });
    f.raiz.position.set(x, 0.6, z);
    f.raiz.rotation.y = i % 2 ? 0.25 : -0.2;
    barcoJ.raiz.add(f.raiz);
    return f;
  });
  // Barquinho da turma ("havia também com ele outros barquinhos"): casco, bordas, bancos e faixa
  const barcoT = new THREE.Group();
  barcoT.position.set(B2.x, -1.0, B2.z);
  bel.add(barcoT);
  bloco(barcoT, 0x8a5a2a, B2.comp, 0.6, 4.2, 0, 0.3, 0);
  for (const sz of [-1, 1]) { bloco(barcoT, 0x6b4422, B2.comp, 1.3, 0.4, 0, 1.15, sz * 2.1); bloco(barcoT, 0xff7a1a, B2.comp, 0.18, 0.44, 0, 1.75, sz * 2.1); }
  for (const sx of [-1, 1]) { const pn = bloco(barcoT, 0x6b4422, 1.6, 1.7, 4.4, sx * (B2.comp / 2 + 0.4), 1.15, 0); pn.rotation.z = -sx * 0.3; }
  for (const bx of [-3.8, 3.8]) bloco(barcoT, 0xa87a4a, 0.5, 0.3, 3.8, bx, 1.1, 0);
  const luzPopa = bloco(barcoT, 0xffd84a, 0.5, 0.5, 0.5, B2.comp / 2 + 0.9, 2.1, 0); // lanterninha da popa
  void luzPopa;
  aplicarVisual3d(bel, { alvo: [-2, 2, -7], sol: [-45, 60, 45], area: 90 }); // uma só vez: a 2ª passada vira cubos 1x1x1
  // Água de blocos (depois do visual 3D: não arredonda): azul calmo, escura e agitada na tempestade
  const mar = criarAguaBlocos({ largura: 240, profundidade: 170, tam: 3, cor: 0x3fa8e6, corFundo: 0x1f5f9e });
  mar.raiz.position.set(0, -1.4, -55);
  bel.add(mar.raiz);
  // Luz do milagre (raios do alto sobre o barco de Jesus) e poeira de luz
  const raiosD = criarRaiosDeLuz({ raio: 6, altura: 60, n: 8 });
  raiosD.raiz.position.set(B1.x + 3, 0, B1.z);
  bel.add(raiosD.raiz);
  const poeiraD = criarPoeiraBrilho({ n: 120, largura: 30, altura: 12 });
  poeiraD.raiz.position.set(B1.x + 3, 0, B1.z + 1);
  bel.add(poeiraD.raiz);

  // ---------- Turma (colete salva-vidas; o mesmo no quintal e no mar) ----------
  const turmaG = new THREE.Group();
  tudo.add(turmaG);
  const gente = { L: criarPessoa({ ...LUMI, colete: true }), E: criarPessoa({ ...ELOA, colete: true }), M: criarPessoa({ ...MIGUEL, colete: true }) };
  Object.values(gente).forEach((p) => turmaG.add(p.raiz));
  aplicarVisual3d(turmaG, {});

  // ---------- Chuva (quintal e mar): riscos de blocos que caem em volta da câmera ----------
  const NCH = 520;
  const gotas = new THREE.InstancedMesh(new THREE.BoxGeometry(0.07, 1.6, 0.07), new THREE.MeshBasicMaterial({ color: 0xd2e2ff, transparent: true, opacity: 0.6 }), NCH);
  gotas.frustumCulled = false;
  tudo.add(gotas);

  // ---------- Partículas: faíscas da viagem e do milagre ----------
  const NF = 500;
  const fagulhas = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: 0xffffff }), NF);
  fagulhas.frustumCulled = false;
  tudo.add(fagulhas);
  type Ex = { t: number; p: [number, number, number]; n: number; v: number; vida: number; cor: number[]; g: number; s: number };
  const expl: Ex[] = [];
  expl.push({ t: pf("casa", 12, "dentro") - 0.6, p: [MESA.x, yH + 1.6, MESA.z], n: 120, v: 5, vida: 1.4, cor: [0xffe9a8, 0xffffff, 0xffd84a], g: -1, s: 0.16 });
  expl.push({ t: F("mar2", 9) + 0.2, p: [DX + B1.x + 3, DY + 4, B1.z], n: 200, v: 18, vida: 3.0, cor: [0xfff0b0, 0xffffff, 0xffd84a], g: -0.2, s: 0.35 });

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
    const cl = claridade(t), ch = chuva(t), rl = relampago(t);
    solM.visible = bib && sol(t) > 0.02;
    solM.scale.setScalar(Math.max(0.01, sol(t)));
    uCeu.uNoite.value = bib ? 1 - cl : 0.62 * ch;
    cena.hemi.intensity = 2.0 * (1 - 0.5 * ch) + 5 * rl;
    cena.lua.intensity = 2.6 * (1 - 0.65 * ch) + 3 * rl;
    hemiN.intensity = 0.25 + 1.5 * cl + 5 * rl;
    luaN.intensity = 0.1 + 2.0 * cl + 3 * rl;
    luaN.position.set(-45, 60, 5);
    luaN.target.position.set(0, 2, -14);
    luaN.target.updateMatrixWorld();
    luzTurma.intensity = bib ? 150 * (1 - 0.8 * cl) : 0;
    luzJesus.intensity = bib ? 110 * (1 - 0.7 * cl) : 0;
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

    // ----- Chuva -----
    const nCh = Math.round(NCH * Math.min(1, ch));
    const cp = camera.position;
    for (let i = 0; i < NCH; i++) {
      if (i >= nCh) { dummy.scale.setScalar(0); dummy.position.set(0, -100, 0); }
      else {
        dummy.scale.setScalar(1);
        const u = (rnd(i * 3.7) + t * (1.5 + rnd(i) * 0.5)) % 1;
        dummy.position.set(cp.x + (rnd(i * 1.3) - 0.5) * 80, cp.y + 22 - u * 44, cp.z + (rnd(i * 2.1) - 0.5) * 70);
      }
      dummy.rotation.set(0, 0, 0.14);
      dummy.updateMatrix();
      gotas.setMatrixAt(i, dummy.matrix);
    }
    gotas.instanceMatrix.needsUpdate = true;

    // ----- Mar, barcos e céu -----
    const tm = tormenta(t);
    mar.atualizar(t, Math.min(1, 0.08 + tm));
    mar.raiz.visible = bib;
    nuvB.raiz.visible = bib;
    nuvB.atualizar(t);
    bando.raiz.visible = bib && tm < 0.3;
    bando.atualizar(t);
    barcoJ.raiz.position.y = -1.0 + subir(t, 0);
    barcoJ.raiz.rotation.x = rolar(t, 0);
    barcoJ.raiz.rotation.z = 0.04 * Math.sin(t * 0.9) * (0.4 + tm);
    barcoJ.vela.visible = false; // vela arriada: não esconde Jesus nos planos
    barcoT.position.y = -1.0 + subir(t, 1);
    barcoT.rotation.x = rolar(t, 1);
    barcoT.rotation.z = 0.04 * Math.sin(t * 0.9 + 1) * (0.4 + tm);
    raiosD.atualizar(t, milagre(t));
    poeiraD.atualizar(t, Math.min(1, milagre(t) * 0.9));
    colinas.visible = bib;

    // ----- Jesus (de pé, dorme na popa, acorda) e os discípulos -----
    const dt = jesusDeitado(t);
    jesus.raiz.visible = bib;
    jesus.raiz.position.set(5.0 + 0.9 * dt, 0.6 + 0.78 * dt, 0);
    jesus.raiz.rotation.z = dt * Math.PI / 2;
    jesus.raiz.rotation.y = -0.15 * (1 - dt);
    const fj = falando("A", t);
    jesus.aplicar(pose(t, { fase: 3, fala: fj, boca: boca.A(t), piscar: dt > 0.5 ? 1 : 0, olhaY: 0.05, alegria: 0.25 * calma(t) }));
    discipulos.forEach((d, i) => {
      d.raiz.visible = bib;
      const medo = Math.min(1, tm * 1.1);
      const olha = janela(t, F("mar2", 6) - 0.2, F("mar2", 6) + 0.2, F("mar2", 8) + 1.0, F("mar2", 8) + 1.5);
      d.aplicar(pose(t, { fase: i * 1.7, medo, ergue: 0.5 * medo * (0.5 + 0.5 * Math.sin(t * 3 + i)), alegria: 0.7 * calma(t) * (1 - tm), triste: 0, olhaX: olha * (i % 2 ? -0.4 : 0.4), pitch: 0, piscar: Math.max(0, Math.sin(t * 0.7 + i * 2) > 0.985 ? 1 : 0) }));
    });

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
        ergue: segLuz * 0.55 + (qq === "M" ? 0.35 * imp : 0), aceno: janela(t, C("tchau").de, C("tchau").de + 0.4, 1e4, 1e4 + 1), piscar: pisc, medo: medoQ(qq, t),
        triste: 0, alegria: Math.min(1, alegria), pitch: 0,
        olhaX: fl ? 0 : Math.sin(t * 0.37 + i) * 0.3, olhaY: 0,
        luz: segLuz, salto: 0, palmas: g.palmas, pe: g.pe, careta: 0, toc: 0,
        maos: g.maos, carrega: 0,
      });
    });
    // quem a câmera mantém no centro (turma/enquadrar.ts): a turma, Jesus e os discípulos
    personagens.length = 0;
    if (!semCentro(t)) personagens.push(...Object.values(gente).map((p) => p.raiz), jesus.raiz, ...discipulos.map((d) => d.raiz));
    void BASE; void DY;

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
