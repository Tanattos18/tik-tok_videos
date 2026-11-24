import * as THREE from "three";
import { janela, liso } from "../mat";
import { construirCenario, gradienteRadial, rnd } from "../ep2/cenario";
import { altura } from "../tempo";
import { ELOA, LUMI, MIGUEL, criarPessoa, type Visual } from "../turma/pessoa";
import { aplicarVisual3d } from "../turma/visual3d";
import {
  BASE, C, DX, DY, F, FA, MESA, MF, TEMPOS, YB, ZG, andando, batidaDe, boca, coragemEloa, daviAnda, daviAparece, daviPos, emMusica, encanto,
  falando, festa, foge, gestos, gira, golAnda, golAparece, golGrita, golQueda, golZ, lendo, luzLanterna, medoTurma, musicaEm, naBiblia, naHistoria,
  noite, pf, pos, T_HIT, tristezaEloa, voo, type Q,
} from "./tempo";

// EP 17 (série "Lumi na Bíblia"): quintal da turma + o vale de Elá (1 Samuel 17), no mesmo mundo, longe um do outro.
// O deserto é um grupo em x = DX; só um dos dois fica visível por vez.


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

// ================= VALE DE ELÁ =================
  const deserto = new THREE.Group();
  deserto.position.set(DX, DY, 0);
  tudo.add(deserto);
  const hemiD = new THREE.HemisphereLight(0xeaf6ff, 0x7aa860, 1.5);
  const solD = new THREE.DirectionalLight(0xfff4dc, 2.6);
  deserto.add(hemiD, solD);
  const grama = 0x7ec850, grama2 = 0x6cb642;
  bloco(deserto, grama, 900, 2, 600, 0, -1, -150);
  bloco(deserto, 0xc9b27a, 60, 0.1, 110, 0, 0.02, -55); // terra batida do vale
  // Colinas e montanhas ao longe
  for (let k = 0; k < 34; k++) {
    const lado = k % 2 ? 1 : -1;
    const x = lado * (70 + rnd(k * 2.3) * 220), z = -260 + rnd(k * 4.1) * 330, w = 30 + rnd(k) * 40, h = 6 + rnd(k * 7) * 12;
    bloco(deserto, k % 3 ? grama2 : grama, w, h, w * 0.8, x, h / 2 - 0.5, z);
    bloco(deserto, grama, w * 0.6, h * 0.5, w * 0.5, x + 2, h + h * 0.25 - 0.6, z - 1);
  }
  for (let k = 0; k < 22; k++) {
    const x = -320 + k * 30 + rnd(k) * 10, h = 40 + rnd(k * 3) * 50, w = 36 + rnd(k * 5) * 22;
    for (let s = 0; s < 4; s++) bloco(deserto, [0x8a9ab5, 0x7d8fae, 0x95a5c0][(k + s) % 3], w * (1 - s * 0.22), h / 4, w * 0.6 * (1 - s * 0.2), x, (h / 4) * (s + 0.5) - 1, -330 - rnd(k) * 40);
  }
  // Carvalhos (o vale do Carvalho)
  const carvalho = (x: number, z: number, s: number) => {
    const g = new THREE.Group();
    bloco(g, 0x7a5232, 1, 3, 1, 0, 1.5, 0);
    bloco(g, 0x3f9b3a, 5, 3, 5, 0, 4.4, 0);
    bloco(g, 0x4fae45, 3.4, 2.4, 3.4, 0, 6.5, 0);
    g.position.set(x, 0, z); g.scale.setScalar(s);
    deserto.add(g);
  };
  [[-52, -20], [-58, 10], [32, -4], [40, 18], [48, -40], [-46, -60], [30, -70], [-40, -88], [58, -90], [26, 30]].forEach(([x, z], k) => carvalho(x, z, 1.1 + rnd(k) * 0.4));
  // Flores no chão
  for (let k = 0; k < 60; k++) bloco(deserto, [0xffd23f, 0xff6fa8, 0xffffff][k % 3], 0.3, 0.3, 0.3, (rnd(k * 5) - 0.5) * 120, 0.15, -120 + rnd(k * 7) * 150);
  // As cinco pedrinhas lisas do riacho
  const pedras5 = Array.from({ length: 5 }, (_, k) => bloco(deserto, [0xb8b8b8, 0xa8a8b0, 0xc8c4bc, 0xa0a0a0, 0xbcb4a8][k], 0.5, 0.4, 0.5, -1.6 + k * 0.8, 0.12, -29.4 - (k % 2) * 0.4));

  // ---------- Os dois exércitos (instanciados) ----------
  const peles = [0xc98a5e, 0xd9a07a, 0xa86d48, 0xe0b48e, 0x8a5a3a];
  const dummy = new THREE.Object3D();
  const criarTropa = (n: number, xa: number, xb: number, za: number, zb: number, cores: number[], panos: number[], seed: number, fugaDist: number) => {
    const mat = () => new THREE.MeshLambertMaterial({ color: 0xffffff });
    const corpo = new THREE.InstancedMesh(caixaG(0.9, 1.5, 0.6), mat(), n);
    const cab = new THREE.InstancedMesh(caixaG(0.8, 0.78, 0.76), mat(), n);
    const capa = new THREE.InstancedMesh(caixaG(0.9, 0.5, 0.86), mat(), n);
    const lanca = new THREE.InstancedMesh(caixaG(0.12, 6, 0.12), new THREE.MeshLambertMaterial({ color: 0x7a5232 }), n);
    const todos = [corpo, cab, capa, lanca];
    todos.forEach((m) => { m.frustumCulled = false; deserto.add(m); });
    const ps = Array.from({ length: n }, (_, i) => ({ x: xa + rnd(i * 1.3 + seed) * (xb - xa), z: za + rnd(i * 2.7 + seed) * (zb - za), s: 0.9 + rnd(i * 4.4 + seed) * 0.2, fase: rnd(i + seed) * 6, atraso: rnd(i * 3.3 + seed) * 3 }));
    ps.forEach((_q, i) => {
      corpo.setColorAt(i, new THREE.Color(cores[i % cores.length]));
      cab.setColorAt(i, new THREE.Color(peles[(i * 7) % peles.length]));
      capa.setColorAt(i, new THREE.Color(panos[(i * 5) % panos.length]));
    });
    const atualizar = (t: number, dirBase: number, fuga: number, pula: number, treme: number) => {
      ps.forEach((q, i) => {
        const z = q.z + fuga * fugaDist * (0.8 + q.atraso * 0.1);
        const anda = fuga > 0 && fuga < 1 ? 1 : 0;
        const salto = pula * Math.max(0, Math.sin(t * 7 + q.fase));
        const bob = anda * Math.abs(Math.sin(t * 9 + q.fase)) * 0.15 + salto * 0.5;
        const dir = fuga > 0 ? dirBase + Math.PI : dirBase + Math.sin(q.fase + t * 0.3) * 0.25;
        const sway = treme * Math.sin(t * 20 + i) * 0.04;
        const s = q.s;
        dummy.rotation.set(0, dir, sway);
        dummy.scale.setScalar(s);
        dummy.position.set(q.x, 0.75 * s + bob, z); dummy.updateMatrix(); corpo.setMatrixAt(i, dummy.matrix);
        dummy.position.set(q.x, 1.9 * s + bob, z); dummy.updateMatrix(); cab.setMatrixAt(i, dummy.matrix);
        dummy.position.set(q.x, 2.25 * s + bob, z); dummy.updateMatrix(); capa.setMatrixAt(i, dummy.matrix);
        dummy.position.set(q.x + 0.7 * s, 3 * s + bob + salto * 0.4, z); dummy.updateMatrix(); lanca.setMatrixAt(i, dummy.matrix);
      });
      todos.forEach((m) => { m.instanceMatrix.needsUpdate = true; });
    };
    return { atualizar };
  };
  const israel = criarTropa(150, -42, 6, -3, 30, [0xc9a46a, 0x8a5a3a, 0xe8dcc0, 0x6d7fa8, 0xa8505a, 0x7a8a4a], [0xf2ead8, 0xe0c890, 0xb04848, 0x5a78b0, 0xcf9a4a], 11, 0);
  const filisteus = criarTropa(80, -52, 52, -122, -104, [0x8a3a3a, 0x4a6a8a, 0x6a4a8a, 0x3a3a4a], [0xb8873a, 0xc8c8d0, 0x9a9aa4], 77, -240);

  // ---------- Golias (quase 3 m de altura: 9 blocos) ----------
  const gol = new THREE.Group();
  deserto.add(gol);
  const BR = 0xc08a3a, BR2 = 0xe0b050, PELE = 0xd9a07a;
  for (const s of [-1, 1]) { bloco(gol, 0x7a5232, 1.5, 2.0, 1.5, s * 1.0, 1.0, 0); bloco(gol, BR, 1.7, 2.1, 1.7, s * 1.0, 3.0, 0); }
  const torso = new THREE.Group();
  torso.position.set(0, 4.1, 0);
  gol.add(torso);
  bloco(torso, BR, 4.4, 3.6, 2.5, 0, 1.8, 0);
  bloco(torso, BR2, 4.5, 0.35, 2.6, 0, 2.5, 0); bloco(torso, BR2, 4.5, 0.35, 2.6, 0, 1.3, 0);
  bloco(torso, 0x6a3a22, 4.5, 0.5, 2.6, 0, 0.2, 0);
  bloco(torso, PELE, 2.2, 2.2, 2.2, 0, 4.7, 0);
  for (const s of [-1, 1]) { bloco(torso, 0x1d1633, 0.35, 0.35, 0.1, s * 0.5, 4.9, 1.12); const sb = bloco(torso, 0x3a1e10, 0.8, 0.2, 0.1, s * 0.5, 5.35, 1.12); sb.rotation.z = s * 0.35; }
  const boquinha = bloco(torso, 0x7a2a2a, 0.9, 0.25, 0.1, 0, 4.25, 1.12);
  bloco(torso, 0x3a1e10, 1.8, 0.7, 0.3, 0, 3.85, 1.05);
  bloco(torso, BR, 2.5, 1.0, 2.5, 0, 6.0, 0); bloco(torso, BR2, 2.6, 0.3, 2.6, 0, 5.55, 0); bloco(torso, 0xc0392b, 0.4, 0.9, 2.2, 0, 6.8, 0);
  bloco(torso, PELE, 1.3, 3.2, 1.3, -3.0, 1.9, 0);
  bloco(torso, BR2, 0.4, 3.6, 3.2, -3.9, 1.6, 0.6);
  const armD = new THREE.Group();
  armD.position.set(3.0, 3.4, 0);
  torso.add(armD);
  bloco(armD, PELE, 1.3, 3.2, 1.3, 0, -1.5, 0);
  bloco(armD, 0x7a5232, 0.5, 8, 0.5, 0, -1.0, 1.0);
  bloco(armD, 0xd8d8e0, 0.9, 1.8, 0.9, 0, 3.9, 1.0);

  // ---------- Davi, o menino pastor, com a funda e a pedra ----------
  const DAVI: Visual = { pele: 0xd9a07a, cabelo: 0xb5502a, roupa: 0xc9a46a, roupa2: 0x8a5a32, perna: 0x8a5a32, tenis: 0x6a4a2a, sola: 0x4a3420, estiloCabelo: "bone", acessorio: 0xc9a46a, roupaTipo: "vestido", estampa: "estrela", corEstampa: 0, semEstampa: true, cajado: true, escala: 1.0 };
  const davi = criarPessoa(DAVI);
  deserto.add(davi.raiz);
  bloco(davi.raiz, 0x7a5232, 0.9, 0.9, 0.5, 1.0, 1.5, 0.2); // alforje de pastor
  const slingG = new THREE.Group();
  slingG.position.set(0.8, 4.3, 0);
  davi.raiz.add(slingG);
  bloco(slingG, 0x5a3a22, 1.6, 0.06, 0.06, 0.8, 0, 0);
  bloco(slingG, 0x9a9a9a, 0.35, 0.35, 0.35, 1.7, 0, 0);
  const stoneF = bloco(deserto, 0xd8d8d8, 1.0, 1.0, 1.0, 0, -50, 0);

  aplicarVisual3d(deserto, { alvo: [0, 2, -40], sol: [-45, 60, 45], area: 140 });

  // ---------- Riacho (depois do visual 3D: não arredonda) ----------
  const aguaM = new THREE.MeshLambertMaterial({ color: 0x3aa0f0, emissive: 0x1a5aa0, emissiveIntensity: 0.45, transparent: true, opacity: 0.8, depthWrite: false });
  peca(deserto, aguaM, 900, 0.25, 5, 0, 0.08, -31);


  // ---------- Turma (normal no quintal, de turista na Bíblia) ----------
  const TUR_L: Visual = { ...LUMI, chapeu: 0xb8935a }, TUR_E: Visual = { ...ELOA, chapeu: 0xa8834a, cajado: true }, TUR_M: Visual = { ...MIGUEL, chapeu: 0xc0a064, cajado: true };
  const turmaG = new THREE.Group();
  tudo.add(turmaG);
  const casaT = { L: criarPessoa(LUMI), E: criarPessoa(ELOA), M: criarPessoa(MIGUEL) };
  const turT = { L: criarPessoa(TUR_L), E: criarPessoa(TUR_E), M: criarPessoa(TUR_M) };
  [...Object.values(casaT), ...Object.values(turT)].forEach((p) => turmaG.add(p.raiz));
  aplicarVisual3d(turmaG, {});

// ---------- Partículas: faíscas da luz e da vitória ----------
  const NF = 400;
  const fagulhas = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: 0xffffff }), NF);
  fagulhas.frustumCulled = false;
  tudo.add(fagulhas);
  type Ex = { t: number; p: [number, number, number]; n: number; v: number; vida: number; cor: number[]; g: number; s: number };
  const expl: Ex[] = [];
  expl.push({ t: pf("casa", 10, "dentro") - 0.6, p: [MESA.x, yH + 1.6, MESA.z], n: 120, v: 5, vida: 1.4, cor: [0xffe9a8, 0xffffff, 0xffd84a], g: -1, s: 0.16 });
  expl.push({ t: T_HIT(), p: [DX, DY + 7.6, ZG.encontro + 1.5], n: 70, v: 4, vida: 1.1, cor: [0xffe9a8, 0xffffff, 0xffd84a, 0xff9a3c], g: 2, s: 0.18 });
  const cV = new THREE.Color();
  const lerp = (a: number, b: number, m: number) => a + (b - a) * m;

  
  const atualizar = (t: number, camera: THREE.Camera) => {
    ceu.position.copy(camera.position);
    const bib = naBiblia(t);
    quintal.visible = !bib;
    deserto.visible = bib;
    const nt = noite(t);
    const aurora = 0;
    uCeu.uNoite.value = nt * 0.92;
    uCeu.uAurora.value = aurora;
    uCeu.uDeserto.value = 0;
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

// ----- Vale: Golias, Davi, funda e pedra -----
    const gz = golZ(t), gq = golQueda(t), gA = golAnda(t), gg = golGrita(t);
    gol.visible = bib && golAparece(t);
    gol.position.set(0, gA * Math.abs(Math.sin(t * 5)) * 0.18 * (1 - gq), gz);
    gol.rotation.set(gq * Math.PI / 2, 0, gA * Math.sin(t * 5) * 0.03 * (1 - gq));
    armD.rotation.set(-gg * 0.3, 0, -gg * 0.5 + Math.sin(t * 3) * 0.02);
    boquinha.scale.y = 0.6 + 2.2 * boca.G(t);
    const [dvx, dvz] = daviPos(t);
    davi.raiz.visible = bib && daviAparece(t);
    davi.raiz.position.set(dvx, 0, dvz);
    const dA = daviAnda(t), dv = Math.hypot(dA.vx, dA.vz), falaD = falando("D", t);
    davi.raiz.rotation.y = dv > 0.3 ? Math.atan2(dA.vx, dA.vz) : t < TEMPOS.ma(0) ? Math.PI - 0.3 : Math.PI;
    const gi = gira(t);
    davi.aplicar({ t, fase: (dvx + dvz) * 1.6, andar: Math.min(1, dv * 0.8), danca: 0, batida: bt, fala: falaD, boca: boca.D(t), ergue: gi, aceno: 0, piscar: 0, medo: 0, triste: 0, alegria: 0.3 + 0.5 * festa(t), pitch: 0, olhaX: 0, olhaY: 0, luz: 0, salto: 0, maos: festa(t) * Math.abs(Math.sin(t * 3)) });
    slingG.visible = gi > 0;
    slingG.rotation.y = t * 20;
    const u = voo(t);
    stoneF.visible = u > 0 && u < 1;
    stoneF.position.set(lerp(dvx + 0.8, 0, u), lerp(4.3, 7.6, u) + 2.2 * Math.sin(Math.PI * u), lerp(dvz, ZG.encontro + 1.3, u));
    pedras5.forEach((q, k) => { q.visible = t < TEMPOS.ma(0) + 2.2 + k * 0.8; });
    israel.atualizar(t, Math.PI, 0, festa(t), medoTurma(t));
    filisteus.atualizar(t, 0, foge(t), 0, 0);

    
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
      const olhaMar = bib && ((t > TEMPOS.de(2) && t < FA("deserto", 11) + 0.5) || (t > TEMPOS.ma(2) && t < FA("mar", 13) + 0.5));
      const olhaPovo = false;
      const olhaPeixe = false;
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
      const medo = medoTurma(t);
      const alegria = Math.max(dan, encanto(t), q === "E" ? coragemEloa(t) : 0, festa(t));
      const segLuz = q === "L" ? luzLanterna(t) : 0;
      ativo.aplicar({
        t, fase: (x + z) * 1.6, andar: Math.min(1, v * 0.8), danca: Math.max(dan, festa(t) * 0.8) * (1 - g.maos * 0.5), batida: dan ? bt : t * 2.2, fala: fl * (1 - dan), boca: boca[q](t),
        ergue: Math.max(segLuz * 0.55, 0), aceno: janela(t, C("tchau").de, C("tchau").de + 0.4, 1e4, 1e4 + 1), piscar: pisc, medo: medo * 0.9,
        triste: q === "E" ? 0.5 * tristezaEloa(t) : 0, alegria: Math.min(1, alegria) * (1 - 0.6 * medo), pitch: olhaMar ? -0.05 : 0,
        olhaX: fl ? 0 : Math.sin(t * 0.37 + i) * 0.3, olhaY: q === "E" && tristezaEloa(t) > 0.3 ? -0.4 : 0,
        luz: segLuz, salto: 0, palmas: Math.max(g.palmas, festa(t) * Math.max(0, Math.sin(t * 6))), pe: g.pe, careta: 0, toc: 0,
        maos: Math.max(g.maos, bib ? janela(t, TEMPOS.ma(11), TEMPOS.ma(11) + 0.2, FA("mar", 11), FA("mar", 11) + 0.3) : 0),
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
  };
  return { raiz: tudo, atualizar };
};
