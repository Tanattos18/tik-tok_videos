import * as THREE from "three";
import { janela, liso } from "../mat";
import { construirCenario, gradienteRadial, rnd } from "../ep2/cenario";
import { altura } from "../tempo";
import { ELOA, LUMI, MIGUEL, criarPessoa, type Visual } from "../turma/pessoa";
import { aplicarVisual3d } from "../turma/visual3d";
import { criarBorboletas, criarNuvens, criarPassaros } from "../kit/vida";
import { criarCachorro } from "../kit/bichos";
import { criarFigurante, criarMultidao, pose, visualFigurante } from "../kit/figurantes";
import { criarCidadeAntiga, criarDunas, criarMuralha, criarPalmeira, criarPortao } from "../kit/biblico";
import { criarRaiosDeLuz } from "../kit/efeitos";
import {
  BASE, C, CASTELO, DX, DY, ELIPSE, F, FA, JOSUE, MESA, MF, TEMPOS, YB, andando, aurora, batidaDe, boca, comemora, coragemMiguel, emMusica, encanto, entra, falando, gestos, grito,
  impaciencia, josueErgue, lendo, luzDeus, luzLanterna, musicaEm, naBiblia, naHistoria, pf, pos, queda, QUEDA0, reconstroi, tocando, torreCai, torreSobe, tristezaMiguel, voltas, velVoltas, type Q,
} from "./tempo";

// EP 19 (série "Lumi na Bíblia"): quintal da turma (castelo de blocos) + Jericó (Josué 6), no mesmo mundo, longe um do outro.
// Jericó é um grupo em x = DX; só um dos dois lugares fica visível por vez.

const TH0 = 0.9; // ângulo da cabeça da procissão em repouso (frente, à direita da cidade)
const mirar = (x: number, z: number, tx: number, tz: number) => Math.atan2(tx - x, tz - z);

export const construirMundo = () => {
  const tudo = new THREE.Group();
  const { raiz: quintal, cena, geo } = construirCenario({ livre: [[-8, 44, -16, 9]], enfeites: true });
  tudo.add(quintal);
  const { casa, mu } = TEMPOS;

  // ---------- Kit (26/11/2026): quintal vivo; vivos[] anima tudo a cada quadro ----------
  const vivos: ((t: number) => void)[] = [];
  const nuvens = criarNuvens(); quintal.add(nuvens.raiz); vivos.push(nuvens.atualizar);
  const passaros = criarPassaros({ centro: [10, 34, -70] }); quintal.add(passaros.raiz); vivos.push(passaros.atualizar);
  const borbo = criarBorboletas({ centro: [-19, altura(-19, 4) + 1.2, 4], raio: 6 }); quintal.add(borbo.raiz); vivos.push(borbo.atualizar);
  const cachorro = criarCachorro(); cachorro.raiz.position.set(-14, altura(-14, 2), 2); cachorro.raiz.rotation.y = 0.5; quintal.add(cachorro.raiz); vivos.push((t) => cachorro.atualizar(t));

  // ---------- Céu (um só, com dia e amanhecer) ----------
  const ceu = new THREE.Group();
  ceu.renderOrder = -10;
  tudo.add(ceu);
  const uCeu = { uNoite: { value: 0 }, uAurora: { value: 0 }, uDeserto: { value: 0 } };
  ceu.add(new THREE.Mesh(new THREE.SphereGeometry(600, 32, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, depthTest: false, fog: false, uniforms: uCeu,
    vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
    fragmentShader: `varying vec3 vP; uniform float uNoite; uniform float uAurora; uniform float uDeserto;
      void main(){ float y = clamp(vP.y,-0.1,1.0);
        vec3 alto = vec3(0.1,0.34,0.84), medio = vec3(0.32,0.6,0.98), baixo = mix(vec3(0.8,0.9,1.0), vec3(0.98,0.9,0.74), uDeserto);
        vec3 c = mix(baixo, medio, smoothstep(0.0,0.2,y)); c = mix(c, alto, smoothstep(0.18,0.7,y));
        vec3 a = mix(vec3(1.0,0.62,0.36), vec3(0.42,0.5,0.86), smoothstep(0.0,0.45,y));
        c = mix(c, a, uAurora);
        gl_FragColor = vec4(c,1.0); }`,
  })));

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

  // Castelo de blocos da turma: começo (base incompleta + torre do Miguel) e castelo completo (reconstruído no fim)
  const cz = CASTELO.z, cx = CASTELO.x, gy = altura(cx, cz);
  const CORES_C = [0xff6b4a, 0x46a6ff, 0xffd84a, 0x3fbf6a, 0xff74b8, 0x9a6aff];
  const peca = (c: number) => { const m = bloco(quintal, c, 1.4, 1.4, 1.4, 0, 0, 0); m.visible = false; return m; };
  type Peca = { m: THREE.Mesh; home: [number, number, number]; rest: [number, number, number]; giro: [number, number, number] };
  const cedo: Peca[] = [
    [-1.4, 0.7, 0], [0, 0.7, 0], [1.4, 0.7, 0], // base incompleta
    [0, 2.1, 0], [0, 3.5, 0], [0, 4.9, 0],      // torre do Miguel (cai)
  ].map(([x, y, z], k) => ({
    m: peca(CORES_C[k % CORES_C.length]), home: [cx + x, gy + y, cz + z] as [number, number, number],
    rest: k < 3 ? [cx + x, gy + y, cz + z] : ([[cx - 3.4, gy + 0.7, cz + 1.8], [cx + 3.6, gy + 0.7, cz + 2.4], [cx + 2.0, gy + 0.7, cz - 2.0]][k - 3] as [number, number, number]),
    giro: [rnd(k * 3) * 2 - 1, rnd(k * 5) * 3, rnd(k * 7) * 2 - 1],
  }));
  const final: { m: THREE.Mesh; home: [number, number, number] }[] = [
    ...[-2.8, -1.4, 0, 1.4, 2.8].map((x) => [x, 0.7, 0]), ...[-1.4, 0, 1.4].map((x) => [x, 2.1, 0]), [0, 3.5, 0], [0, 4.9, 0], [0, 6.3, 0],
  ].map(([x, y, z], k) => ({ m: peca(CORES_C[(k + 2) % CORES_C.length]), home: [cx + x, gy + y, cz + z] as [number, number, number] }));
  const bandeira = bloco(quintal, 0xffd84a, 0.9, 0.6, 0.12, cx + 0.5, gy + 7.4, cz); bandeira.visible = false;
  aplicarVisual3d(quintal, { alvo: [BASE.x + 2, 4, 1], sol: [BASE.x - 26, 30, 10], area: 26 });

  // ================= JERICÓ =================
  const jer = new THREE.Group();
  jer.position.set(DX, DY, 0);
  tudo.add(jer);
  const hemiD = new THREE.HemisphereLight(0xfff1d6, 0xb88a5a, 1.45);
  const solD = new THREE.DirectionalLight(0xfff0d0, 2.6);
  jer.add(hemiD, solD);
  const areia = 0xd9b676;
  bloco(jer, areia, 1000, 2, 700, 0, -1, -150);
  // Dunas e palmeiras ao redor
  for (const [x, z, s] of [[-120, -40, 1], [120, -50, 2], [0, -150, 3], [-90, -110, 4], [90, -120, 5]] as const) { const d = criarDunas({ largura: 70, profundidade: 50, n: 8, semente: s * 11 }); d.position.set(x, 0, z); jer.add(d); }
  for (const [x, z, h] of [[-40, -66, 10], [43, -62, 9], [-46, -6, 8], [48, -8, 10], [-52, -40, 9], [54, -34, 8]] as const) { const p = criarPalmeira({ h, semente: x }); p.position.set(x, 0, z); jer.add(p); }
  // Cidade: casas dentro das muralhas
  const cid = criarCidadeAntiga({ largura: 22, profundidade: 20, casas: 6, rua: 3, semente: 31 });
  cid.position.set(0, 0, -41);
  jer.add(cid);
  // Muralhas (4 lados, em segmentos) e portão; frente para o lado de fora (+z local): giram para fora ao cair
  type Parede = { raiz: THREE.Group; segs: THREE.Object3D[]; ry: number };
  const paredes: Parede[] = [];
  const parede = (comp: number, x: number, z: number, ry: number) => {
    const m = criarMuralha({ comprimento: comp, altura: 9, espessura: 3, seg: 4, semente: 3 + paredes.length * 11 });
    m.raiz.position.set(x, 0, z);
    m.raiz.rotation.y = ry;
    jer.add(m.raiz);
    paredes.push({ raiz: m.raiz, segs: m.segmentos, ry });
  };
  parede(8, -10, -30, 0); parede(8, 10, -30, 0);
  parede(22, -14, -41, -Math.PI / 2); parede(22, 14, -41, Math.PI / 2);
  parede(28, 0, -52, Math.PI);
  const portao = criarPortao({ largura: 4, altura: 9, semente: 5 });
  portao.raiz.position.set(0, 0, -30);
  jer.add(portao.raiz);

  // ---------- Procissão (Josué 6:3-13): homens armados, 7 sacerdotes com trombetas, a arca e o povo atrás ----------
  const guardas = [0, 1, 2, 3].map((k) => { const g = criarFigurante("soldado", 21 + k); jer.add(g.raiz); return g; });
  const roupaSac = { roupaTipo: "vestido" as const, roupa: 0xf6ead2, roupa2: 0xe8b830, perna: 0xf6ead2, veu: 0xf6ead2, barba: 0x2a1a10 };
  const sacerdotes = Array.from({ length: 7 }, (_, k) => { const g = criarPessoa({ ...visualFigurante("povo", 40 + k), ...roupaSac }); jer.add(g.raiz); return g; });
  const carregadores = [0, 1].map((k) => { const g = criarPessoa({ ...visualFigurante("povo", 60 + k), ...roupaSac, roupa: 0x5a78b0 }); jer.add(g.raiz); return g; });
  const NM = 36;
  const povo = criarMultidao(NM, 9);
  jer.add(povo.raiz);
  // A arca da aliança: caixa dourada com tampa e varas (sem rosto nem figura)
  const ouroM = new THREE.MeshLambertMaterial({ color: 0xe8b830, emissive: 0xe8b830, emissiveIntensity: 0.35 });
  const arca = new THREE.Group();
  bloco(arca, ouroM, 1.5, 1.2, 2.6, 0, 0, 0);
  bloco(arca, 0xffe27a, 1.7, 0.2, 2.8, 0, 0.7, 0);
  for (const s of [-1, 1]) { bloco(arca, 0xffe27a, 0.55, 0.9, 0.55, s * 0.5, 1.2, -0.8); bloco(arca, 0xffe27a, 0.55, 0.9, 0.55, s * 0.5, 1.2, 0.8); bloco(arca, 0x7a5230, 0.2, 0.2, 5.4, s * 1.05, -0.3, 0); }
  jer.add(arca);
  // Trombetas de chifre de carneiro (shofar): uma por sacerdote
  const chifres = sacerdotes.map(() => {
    const g = new THREE.Group();
    bloco(g, 0xd8c8a0, 0.3, 0.3, 0.9, 0, 0, 0.45);
    const m2 = bloco(g, 0xc4ae7c, 0.42, 0.42, 0.9, 0, 0.05, 1.3); m2.rotation.x = -0.12;
    const m3 = bloco(g, 0x8a6a40, 0.62, 0.62, 0.7, 0, 0.2, 2.0); m3.rotation.x = -0.26;
    jer.add(g);
    return g;
  });
  const raios = criarRaiosDeLuz({ raio: 16, altura: 70, n: 9 });
  raios.raiz.position.set(0, 0, -41);
  jer.add(raios.raiz);
  // Josué
  const JOSUE_V: Visual = { pele: 0xc98a5e, cabelo: 0x3a2a1e, roupa: 0xa83a3a, roupa2: 0xe8dcc0, perna: 0xa83a3a, tenis: 0x6a4a2a, sola: 0x4a3420, estiloCabelo: "bone", acessorio: 0xe8dcc0, roupaTipo: "vestido", estampa: "estrela", corEstampa: 0, semEstampa: true, barba: 0x3a2a1e, veu: 0xe8dcc0, escala: 1.2 };
  const josue = criarPessoa(JOSUE_V);
  jer.add(josue.raiz);
  aplicarVisual3d(jer, { alvo: [0, 2, -30], sol: [-45, 60, 45], area: 80 }); // uma só vez: a 2ª passada vira cubos 1x1x1

  // ---------- Turma (normal no quintal, de turista na Bíblia: boné de aventureiro e mochila) ----------
  const TUR_L: Visual = { ...LUMI, chapeu: 0xc9a85a }, TUR_E: Visual = { ...ELOA, chapeu: 0xc9a85a, mochila: 0xd9553a, lanterna: true }, TUR_M: Visual = { ...MIGUEL, chapeu: 0xc9a85a, mochila: 0x3a6ad9, lanterna: true };
  const turmaG = new THREE.Group();
  tudo.add(turmaG);
  const casaT = { L: criarPessoa(LUMI), E: criarPessoa(ELOA), M: criarPessoa(MIGUEL) };
  const turT = { L: criarPessoa(TUR_L), E: criarPessoa(TUR_E), M: criarPessoa(TUR_M) };
  [...Object.values(casaT), ...Object.values(turT)].forEach((p) => turmaG.add(p.raiz));
  aplicarVisual3d(turmaG, {});

  // ---------- Partículas: poeira da queda das muralhas, faíscas da viagem ----------
  const NF = 500;
  const fagulhas = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: 0xffffff }), NF);
  fagulhas.frustumCulled = false;
  tudo.add(fagulhas);
  type Ex = { t: number; p: [number, number, number]; n: number; v: number; vida: number; cor: number[]; g: number; s: number };
  const expl: Ex[] = [];
  expl.push({ t: pf("casa", 12, "dentro") - 0.6, p: [MESA.x, yH + 1.6, MESA.z], n: 120, v: 5, vida: 1.4, cor: [0xffe9a8, 0xffffff, 0xffd84a], g: -1, s: 0.16 });
  expl.push({ t: torreCai(), p: [CASTELO.x, gy + 3, CASTELO.z], n: 40, v: 3, vida: 1.0, cor: [0xffffff, 0xffe9a8], g: 0.5, s: 0.12 });
  for (const [x, z] of [[0, -30], [-14, -41], [14, -41], [0, -52], [-8, -30], [8, -30]]) expl.push({ t: QUEDA0() + 0.5, p: [DX + x, DY + 3, z], n: 70, v: 9, vida: 3.2, cor: [0xe2d0a8, 0xcdb894, 0xf2e6c8], g: -0.4, s: 0.55 });
  expl.push({ t: QUEDA0() + 1.6, p: [DX, DY + 2, -30], n: 60, v: 10, vida: 3.0, cor: [0xe2d0a8, 0xf2e6c8], g: -0.3, s: 0.6 });

  const dummy = new THREE.Object3D();
  const cV = new THREE.Color();
  const sob = (a: number, b: number, k: number) => a + (b - a) * k;

  // Posição na elipse: d = deslocamento em voltas (negativo = atrás da cabeça), rad = afastamento para dentro/fora
  const anel = (d: number, v: number, rad: number) => {
    const th = TH0 + 2 * Math.PI * (v + d);
    const x = ELIPSE.cx + (ELIPSE.rx + rad) * Math.sin(th), z = ELIPSE.cz + (ELIPSE.rz + rad) * Math.cos(th);
    const dx = ELIPSE.rx * Math.cos(th), dz = -ELIPSE.rz * Math.sin(th);
    return { x, z, ry: Math.atan2(dx, dz) };
  };
  // Lugares na cidade para onde o povo sobe depois da queda
  const destino = (i: number): [number, number] => [-12 + (i % 14) * 1.85, -41 + (Math.floor(i / 14) - 1) * 2.1];
  const sobeY = (x: number, z: number) => 2.4 * liso(z, -33, -30) * (1 - liso(z, -24, -19)) * (1 - liso(Math.abs(x), 13, 16));
  type Marc = { d: number; rad: number; idx: number };
  const marcG: Marc[] = guardas.map((_, k) => ({ d: -0.014 * k, rad: k % 2 ? 0.9 : -0.9, idx: k }));
  const marcS: Marc[] = sacerdotes.map((_, k) => ({ d: -0.2 - 0.014 * k, rad: 0, idx: 4 + k }));
  const marcC: Marc[] = [{ d: -0.325, rad: 0, idx: 11 }, { d: -0.345, rad: 0, idx: 12 }];
  const dPovo = (i: number) => (i < 12 ? -0.07 - 0.013 * i : -0.39 - 0.013 * (i - 12));
  const radPovo = (i: number) => (i % 2 ? 1.0 : -1.0);
  const perim = 165; // perímetro aproximado da elipse (para a velocidade de caminhada)

  const atualizar = (t: number, camera: THREE.Camera) => {
    vivos.forEach((f) => f(t));
    ceu.position.copy(camera.position);
    const bib = naBiblia(t);
    quintal.visible = !bib;
    jer.visible = bib;
    const au = aurora(t);
    uCeu.uAurora.value = au;
    uCeu.uDeserto.value = bib ? 1 : 0;
    cena.hemi.intensity = 2.0;
    cena.lua.intensity = 2.6;
    hemiD.intensity = 1.45;
    solD.intensity = 2.5;
    solD.color.setRGB(1, 0.94 - 0.2 * au, 0.82 - 0.35 * au);
    hemiD.color.setRGB(1, 0.95 - 0.1 * au, 0.84 - 0.2 * au);
    solD.position.set(-45, 60, -5);
    solD.target.position.set(0, 2, -20);
    solD.target.updateMatrixWorld();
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

    // ----- Castelo de blocos: base incompleta, torre do Miguel que cai e castelo novo, bloco por bloco -----
    const sobe = torreSobe(t), caiu = t >= torreCai() ? liso(t, torreCai(), torreCai() + 0.9) : 0;
    const rec = reconstroi(t);
    cedo.forEach((p, k) => {
      const topo = k >= 3;
      p.m.visible = !bib && rec <= 0 && (!topo || t >= casa(3) + 0.2);
      if (!p.m.visible) return;
      if (!topo) { p.m.position.set(...p.home); p.m.rotation.set(0, 0, 0); return; }
      const alt = (k - 3) * 1.4;
      const tomba = t < torreCai() ? Math.sin(t * 18) * 0.06 * liso(t, torreCai() - 1.0, torreCai()) : 0;
      const [hx, hy, hz] = p.home, [rx, ry, rz] = p.rest;
      p.m.position.set(sob(hx, rx, caiu) + tomba, sob(hy + (1 - sobe) * 3.0 * (k === 3 ? 1 : 0) + 0 * alt, ry, caiu) + 2.2 * Math.sin(Math.PI * caiu) * (1 + k * 0.2), sob(hz, rz, caiu));
      p.m.rotation.set(p.giro[0] * caiu * 3, p.giro[1] * caiu, p.giro[2] * caiu * 3 + tomba * 3);
      p.m.scale.setScalar(0.35 + 0.65 * Math.max(sobe, caiu > 0 ? 1 : 0));
    });
    final.forEach((p, k) => {
      const u = liso(rec * (final.length + 1) - k, 0, 1);
      p.m.visible = !bib && u > 0.001;
      if (!p.m.visible) return;
      p.m.position.set(...p.home);
      p.m.position.y += (1 - u) * 1.2;
      p.m.scale.setScalar(u * (1 + 0.18 * Math.exp(-(rec * (final.length + 1) - k) * 4) * (u < 1 ? 1 : 0)));
    });
    bandeira.visible = !bib && rec > 0.98;
    bandeira.position.y = gy + 7.4 + 0.1 * Math.sin(t * 3);

    // ----- Muralhas caem (Josué 6:20): cada segmento tomba para fora, em ritmos diferentes -----
    const q = queda(t);
    paredes.forEach((p, w) => {
      p.segs.forEach((s, j) => {
        const dl = rnd(w * 9 + j * 2.7) * 0.4;
        const u = liso(q, dl, dl + 0.55);
        s.rotation.x = u * (1.3 + 0.08 * rnd(j + w));
        s.position.y = -u * 1.1;
        s.rotation.z = 0.06 * u * Math.sin(j * 2 + w);
      });
    });
    const up = liso(q, 0.1, 0.75);
    portao.raiz.rotation.x = up * 1.32;
    portao.raiz.position.y = -up * 1.0;
    raios.atualizar(t, luzDeus(t));

    // ----- Procissão -----
    const v = voltas(t);
    const vel = velVoltas(t);
    const anda = Math.min(1, Math.abs(vel) * perim / 5);
    const tocar = tocando(t), gr = grito(t), cm = comemora(t), en = entra(t);
    const caminho = (d: number, rad: number, idx: number) => {
      const a = anel(d, v, rad);
      const [dx0, dz0] = destino(idx);
      const x = sob(a.x, dx0, en), z = sob(a.z, dz0, en);
      return { x, z, ry: en > 0.02 && en < 0.98 ? mirar(a.x, a.z, dx0, dz0) : sob(a.ry, Math.PI, en > 0.98 ? 1 : 0), y: sobeY(x, z) * (en > 0 ? 1 : 0), e: en > 0 && en < 1 ? 1 : 0 };
    };
    const vivoP = bib;
    const festa = Math.max(cm * (1 - en * 0.5), 0);
    guardas.forEach((g, k) => {
      const c = caminho(marcG[k].d, marcG[k].rad, marcG[k].idx);
      g.raiz.visible = vivoP;
      g.raiz.position.set(c.x, c.y, c.z);
      g.raiz.rotation.y = c.ry;
      const mv = Math.max(anda, c.e);
      g.aplicar(pose(t, { fase: v * 40 + k, andar: mv, ergue: festa * 0.9, alegria: festa, boca: gr * (0.5 + 0.5 * Math.abs(Math.sin(t * 9 + k))), palmas: 0 }));
    });
    sacerdotes.forEach((s, k) => {
      const c = caminho(marcS[k].d, marcS[k].rad, marcS[k].idx);
      s.raiz.visible = vivoP;
      s.raiz.position.set(c.x, c.y, c.z);
      s.raiz.rotation.y = c.ry;
      const mv = Math.max(anda, c.e);
      s.aplicar(pose(t, { fase: v * 40 + k * 1.3, andar: mv, ergue: Math.max(tocar * 0.5, festa * 0.8), alegria: Math.max(festa, tocar * 0.4), boca: tocar * (0.3 + 0.3 * Math.abs(Math.sin(t * 5 + k))) }));
      // trombeta: na mão ao lado do corpo; quando toca, sobe até a boca
      const ch = chifres[k];
      const fx = Math.sin(c.ry), fz = Math.cos(c.ry), sx = Math.cos(c.ry), sz = -Math.sin(c.ry);
      const lado = 0.75 * (1 - tocar);
      ch.visible = vivoP;
      ch.position.set(c.x + fx * sob(0.55, 0.45, tocar) + sx * lado, c.y + sob(1.7, 3.0, tocar), c.z + fz * sob(0.55, 0.45, tocar) + sz * lado);
      ch.rotation.set(sob(0.9, -0.55, tocar), c.ry, 0, "YXZ");
    });
    carregadores.forEach((cg, k) => {
      const c = caminho(marcC[k].d, marcC[k].rad, marcC[k].idx);
      cg.raiz.visible = vivoP;
      cg.raiz.position.set(c.x, c.y, c.z);
      cg.raiz.rotation.y = c.ry;
      cg.aplicar(pose(t, { fase: v * 40 + k * 2.1, andar: Math.max(anda, c.e), ergue: 0.0, alegria: festa }));
    });
    const ca = caminho(-0.335, 0, 13);
    arca.visible = vivoP;
    arca.position.set(ca.x, ca.y + 1.9, ca.z);
    arca.rotation.y = ca.ry;
    povo.raiz.visible = vivoP;
    povo.atualizar((i) => {
      const c = caminho(dPovo(i), radPovo(i), 14 + i);
      return { x: c.x, z: c.z, y: c.y, ry: c.ry, andar: Math.max(anda, c.e), bracos: festa, pulo: festa * 0.55 * Math.abs(Math.sin(t * 7 + i * 1.7)) };
    });

    // ----- Josué: erguido ao mandar gritar, de braços para cima na queda -----
    const falaJ = falando("J", t);
    josue.raiz.visible = bib;
    josue.raiz.position.set(JOSUE.x, 0, JOSUE.z);
    josue.raiz.rotation.y = -1.2;
    josue.aplicar({ t, fase: 0, andar: 0, danca: 0, batida: bt, fala: falaJ, boca: boca.J(t), ergue: Math.max(josueErgue(t) * 0.9, festa * 0.8), aceno: 0, piscar: 0, medo: 0, triste: 0, alegria: Math.max(festa, 0.2), pitch: 0, olhaX: 0, olhaY: 0, luz: 0, salto: 0 });

    // ----- Turma -----
    const g = mus ? gestos(t) : { maos: 0, palmas: 0, pe: 0 };
    (["L", "E", "M"] as Q[]).forEach((qq, i) => {
      const ativo = bib ? turT[qq] : casaT[qq];
      const outro = bib ? casaT[qq] : turT[qq];
      outro.raiz.visible = false;
      ativo.raiz.visible = true;
      const [x, y, z] = pos(qq, t);
      ativo.raiz.position.set(x, y, z);
      const { vx, vz } = andando(qq, t);
      const vv = Math.hypot(vx, vz);
      const dirA = vv > 0.3 ? Math.atan2(vx, vz) : 0;
      let rep = dan > 0 ? Math.sin(bt * Math.PI * 0.5 + i) * 0.25 * dan : [0.2, 0.35, -0.3][i];
      if (bib) rep = mirar(x, z, DX, -30) * 0.4 + (i - 1) * 0.12;
      if (!bib && hist && lendo(t) > 0) rep = Math.atan2(MESA.x - x, MESA.z - z) * 0.5;
      else if (!bib && hist && t < F("casa", 10)) rep = Math.atan2(CASTELO.x - x, CASTELO.z - z) * 0.35 + [0.1, 0.2, -0.1][i];
      ativo.raiz.rotation.y = vv > 0.3 ? dirA : rep;
      const fl = falando(qq, t);
      const o = i * 1.1;
      const k = Math.floor((t + o) / 3.1);
      const pisc = Math.exp(-(((t + o - (k * 3.1 + rnd(k + o) * 2.4 + 0.3)) / 0.055) ** 2));
      const imp = qq === "M" ? impaciencia(t) : 0;
      const alegria = Math.max(dan, encanto(t), qq === "M" ? coragemMiguel(t) : 0, grito(t) * 0.8, comemora(t) * 0.8);
      const segLuz = qq === "L" ? luzLanterna(t) : 0;
      ativo.aplicar({
        t, fase: (x + z) * 1.6, andar: Math.min(1, vv * 0.8), danca: dan * (1 - g.maos * 0.5), batida: dan ? bt : t * 2.2, fala: fl * (1 - dan), boca: boca[qq](t),
        ergue: segLuz * 0.55 + (qq === "M" ? 0.35 * imp : 0), aceno: janela(t, C("tchau").de, C("tchau").de + 0.4, 1e4, 1e4 + 1), piscar: pisc, medo: 0,
        triste: qq === "M" ? 0.5 * tristezaMiguel(t) : 0, alegria: Math.min(1, alegria) * (1 - 0.7 * (qq === "M" ? tristezaMiguel(t) : 0)), pitch: 0,
        olhaX: fl ? 0 : Math.sin(t * 0.37 + i) * 0.3, olhaY: qq === "M" && tristezaMiguel(t) > 0.3 ? -0.4 : 0,
        luz: segLuz, salto: 0, palmas: Math.max(g.palmas, comemora(t) * 0.8), pe: g.pe, careta: 0, toc: 0,
        maos: Math.max(g.maos, grito(t) * 0.7), carrega: 0,
      });
    });
    void BASE; void MF; void ELIPSE; void FA; void mu;

    // ----- Faíscas e poeira -----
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
  // quem a câmera mantém no centro (turma/enquadrar.ts): a turma de turista e o Josué; o povo anda em volta
  const personagens = [josue.raiz, ...Object.values(casaT).map((p) => p.raiz), ...Object.values(turT).map((p) => p.raiz)];
  return { raiz: tudo, atualizar, personagens };
};
