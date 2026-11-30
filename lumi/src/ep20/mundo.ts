import * as THREE from "three";
import { janela, liso } from "../mat";
import { construirCenario, gradienteRadial, rnd } from "../ep2/cenario";
import { altura } from "../tempo";
import { ELOA, LUMI, MIGUEL, criarPessoa, type Visual } from "../turma/pessoa";
import { aplicarVisual3d } from "../turma/visual3d";
import { criarBorboletas, criarNuvens, criarPassaros } from "../kit/vida";
import { criarBurrinho, criarCachorro, criarOvelha } from "../kit/bichos";
import { criarFigurante, pose, visualFigurante } from "../kit/figurantes";
import { criarArvoreGrande, criarCidadeAntiga, criarEstabulo } from "../kit/biblico";
import { criarPoeiraBrilho, criarRaiosDeLuz } from "../kit/efeitos";
import {
  ARVORE, BASE, C, DX, DY, EST, F, FOGO, MESA, TEMPOS, YB, alegriaPastores, andando, anjo, batidaDe, boca, coragemMiguel, emMusica, encanto, estrela, exercito, falando, gestos,
  impaciencia, lendo, luzAnjo, luzBebe, luzLanterna, maravilha, medoPastores, musicaEm, naBiblia, naHistoria, noEstabulo, partida, pf, pos, tristezaMiguel, type Q,
} from "./tempo";

// EP 20 (série "Lumi na Bíblia"): quintal da turma (Natal) + Belém (Lucas 2): campo de noite e estábulo, no mesmo mundo, longe do quintal.
// Belém é um grupo em x = DX; só um dos dois lugares fica visível por vez.

const mirar = (x: number, z: number, tx: number, tz: number) => Math.atan2(tx - x, tz - z);

export const construirMundo = () => {
  const tudo = new THREE.Group();
  const { raiz: quintal, cena, geo } = construirCenario({ livre: [[-8, 44, -16, 9]], enfeites: true });
  tudo.add(quintal);
  const { casa, ca } = TEMPOS;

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
  const lua = new THREE.Mesh(new THREE.BoxGeometry(34, 34, 6), matLuz(0xf6f0d0, 1.3));
  lua.position.set(-260, 250, -400);
  lua.rotation.set(0.3, 0.4, 0.2);
  lua.renderOrder = -9;
  noiteG.add(lua);
  noiteG.visible = false;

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

  // Árvore de Natal da turma, com enfeites e presentes (a Eloá só pensa neles)
  const gy = altura(ARVORE.x, ARVORE.z);
  const arv = new THREE.Group();
  arv.position.set(ARVORE.x, gy, ARVORE.z);
  quintal.add(arv);
  bloco(arv, 0x6a4a2a, 0.9, 1.2, 0.9, 0, 0.6, 0);
  const NIVEIS: [number, number, number][] = [[5.4, 1.4, 1.9], [4.2, 1.4, 3.2], [3.0, 1.4, 4.5], [1.8, 1.2, 5.7]];
  NIVEIS.forEach(([w, h, y], k) => bloco(arv, k % 2 ? 0x2f9a4a : 0x2a8a42, w, h, w, 0, y, 0));
  bloco(arv, 0xffd84a, 0.9, 0.9, 0.9, 0, 6.8, 0).rotation.set(0.3, 0.6, 0.4);
  const ENF = [0xff4a4a, 0x46a6ff, 0xffd84a, 0xff74b8, 0xffffff];
  for (let i = 0; i < 16; i++) {
    const n = NIVEIS[i % 4], a = (i / 16) * Math.PI * 2 * 1.7 + i, r = n[0] / 2 + 0.06;
    bloco(arv, ENF[i % 5], 0.38, 0.38, 0.38, Math.cos(a) * r * 0.98, n[2] + (rnd(i * 3) - 0.5) * 0.7, Math.sin(a) * r * 0.98);
  }
  const PRES: [number, number, number, number, number][] = [[-2.8, 1.8, 0xff4a4a, 1.3, 1.1], [2.9, 1.6, 0x46a6ff, 1.1, 1.3], [-1.2, 2.9, 0xffd84a, 1.0, 0.9], [1.7, 3.0, 0xff74b8, 1.2, 1.0]];
  for (const [x, z, c, w, h] of PRES) { bloco(arv, c, w, h, w, x, h / 2, z); bloco(arv, 0xffffff, w + 0.04, h + 0.04, 0.22, x, h / 2, z); bloco(arv, 0xffffff, 0.22, h + 0.04, w + 0.04, x, h / 2, z); }
  aplicarVisual3d(quintal, { alvo: [BASE.x + 2, 4, 1], sol: [BASE.x - 26, 30, 10], area: 26 });

  // ================= BELÉM (noite) =================
  const bel = new THREE.Group();
  bel.position.set(DX, DY, 0);
  tudo.add(bel);
  const hemiN = new THREE.HemisphereLight(0x8aa2e8, 0x30406a, 1.9);
  const luaN = new THREE.DirectionalLight(0xb4c4ff, 2.2);
  bel.add(hemiN, luaN);
  bloco(bel, 0x1f4a3a, 1000, 2, 700, 0, -1, -150);
  const VERDES = [0x2f6a4c, 0x3a7a55, 0x28603f, 0x35704f];
  const colina = (x: number, z: number, r: number, h: number, s: number) => {
    for (let k = 0; k < 3; k++) bloco(bel, VERDES[(s + k) % 4], r * 2 * (1 - k * 0.3), h * (1 - k * 0.2), r * 1.4 * (1 - k * 0.3), x, (h * (1 - k * 0.2)) / 2 + k * h * 0.5, z);
  };
  for (let i = 0; i < 16; i++) colina(-160 + i * 26 + rnd(i) * 10, -120 - rnd(i * 3) * 50, 14 + rnd(i * 5) * 12, 6 + rnd(i * 7) * 8, i);
  for (const [x, z, s] of [[-60, -50, 1], [-80, -20, 2], [120, -45, 3], [100, -70, 4], [30, -60, 5]] as const) colina(x, z, 12 + rnd(s) * 6, 4 + rnd(s * 2) * 3, s);
  // Árvores ao redor do campo e do estábulo
  for (const [x, z, h, s] of [[-30, -34, 8, 1], [26, -38, 9, 2], [-48, -8, 7, 3], [44, -6, 8, 4], [88, -30, 8, 5], [34, -4, 7, 6], [-22, -48, 9, 7]] as const) { const a = criarArvoreGrande({ h, semente: s }); a.raiz.position.set(x, 0, z); a.raiz.scale.setScalar(0.85); bel.add(a.raiz); }
  // Belém ao longe
  const vila = criarCidadeAntiga({ largura: 46, profundidade: 12, casas: 11, rua: 2, semente: 17 });
  vila.position.set(18, 0, -118);
  vila.scale.setScalar(1.15);
  bel.add(vila);

  // ----- Campo: fogueira, pastores, ovelhas -----
  const campoG = new THREE.Group();
  bel.add(campoG);
  const fogo = new THREE.Group();
  fogo.position.set(FOGO.x, 0, FOGO.z);
  campoG.add(fogo);
  for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2; bloco(fogo, i % 2 ? 0x8a8a96 : 0x6a6a76, 0.9, 0.7, 0.9, Math.cos(a) * 1.9, 0.35, Math.sin(a) * 1.9); }
  bloco(fogo, 0x6a4422, 2.8, 0.45, 0.45, 0, 0.5, 0).rotation.y = 0.6;
  bloco(fogo, 0x5a3818, 2.8, 0.45, 0.45, 0, 0.55, 0).rotation.y = -0.7;
  const chamaM = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xff8a2a).multiplyScalar(1.5), toneMapped: false });
  const chamaA = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffd23a).multiplyScalar(1.6), toneMapped: false });
  const chamas = [bloco(fogo, chamaM, 1.4, 1.8, 1.4, 0, 1.4, 0), bloco(fogo, chamaA, 0.8, 1.6, 0.8, 0.2, 1.7, 0.1), bloco(fogo, chamaM, 0.7, 1.2, 0.7, -0.5, 1.2, 0.3)];
  const luzFogo = new THREE.PointLight(0xff9a44, 90, 46, 1.4);
  luzFogo.position.set(FOGO.x, 3.2, FOGO.z + 0.5);
  campoG.add(luzFogo);
  // Pastores em volta da fogueira (Lucas 2:8)
  const PAST: [number, number][] = [[-3.6, 1.2], [3.8, 0.4], [0.4, -3.8]];
  const pastores = PAST.map((_, k) => { const g = criarFigurante("pastor", 11 + k * 7); campoG.add(g.raiz); return g; });
  // Ovelhas espalhadas pelo campo
  const OVS: [number, number, number][] = [[-9, -9, 0.4], [-12, -16, 1.5], [-6, -21, 2.2], [8, -21, -2.0], [11, -10, -0.8], [13, -16, -1.4], [5, -26, 3], [-15, -6, 1]];
  const ovelhas = OVS.map(([x, z, ry]) => { const o = criarOvelha(); o.raiz.position.set(x, 0, z); o.raiz.rotation.y = ry; o.raiz.scale.setScalar(1.1); campoG.add(o.raiz); return o; });
  // Anjo do Senhor (Lucas 2:9): só luz, sem rosto, com asas de blocos de luz
  const luzAnj = (c: number, f = 1.5) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(f), toneMapped: false });
  const anj = new THREE.Group();
  anj.position.set(0, 10, -22);
  campoG.add(anj);
  bloco(anj, luzAnj(0xfff4d0, 1.5), 1.6, 3.0, 1.0, 0, 0, 0);
  bloco(anj, luzAnj(0xffe9a0, 1.7), 1.2, 1.2, 1.1, 0, 2.3, 0);
  bloco(anj, luzAnj(0xffd84a, 1.8), 1.6, 0.14, 1.6, 0, 3.2, 0);
  const asas: THREE.Group[] = [];
  for (const s of [-1, 1]) {
    const a = new THREE.Group();
    a.position.set(s * 0.9, 0.9, -0.3);
    for (let k = 0; k < 4; k++) bloco(a, luzAnj(k % 2 ? 0xffffff : 0xfff0c0, 1.4), 1.9 - k * 0.25, 0.6, 0.18, s * (1.1 + k * 0.5), 0.9 - k * 0.55, 0).rotation.z = s * (0.35 - k * 0.1);
    anj.add(a);
    asas.push(a);
  }
  const luzAnjoP = new THREE.PointLight(0xfff0c0, 0, 110, 1.2);
  luzAnjoP.position.set(0, 12, -18);
  campoG.add(luzAnjoP);
  const raiosA = criarRaiosDeLuz({ raio: 8, altura: 70, n: 9 });
  raiosA.raiz.position.set(0, 0, -22);
  campoG.add(raiosA.raiz);
  const poeiraA = criarPoeiraBrilho({ n: 160, largura: 46, altura: 16 });
  poeiraA.raiz.position.set(0, 0, -16);
  campoG.add(poeiraA.raiz);
  // Exército celestial (Lucas 2:13): dezenas de anjos de luz cantando no céu
  const NS = 96;
  const corpoS = new THREE.InstancedMesh(new THREE.BoxGeometry(0.9, 1.5, 0.6), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), NS);
  const asaS = new THREE.InstancedMesh(new THREE.BoxGeometry(1.5, 0.5, 0.16), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), NS * 2);
  corpoS.frustumCulled = false; asaS.frustumCulled = false;
  const cS = new THREE.Color();
  for (let i = 0; i < NS; i++) { const c = cS.set(i % 3 ? 0xfff4d0 : 0xffe28a).multiplyScalar(1.5); corpoS.setColorAt(i, c); asaS.setColorAt(i * 2, c); asaS.setColorAt(i * 2 + 1, c); }
  campoG.add(corpoS, asaS);

  // ----- Estábulo (Lucas 2:7, 12, 16) -----
  const estG = new THREE.Group();
  estG.position.set(EST.x, 0, EST.z);
  bel.add(estG);
  const estab = criarEstabulo({ w: 12, d: 8, h: 6 });
  estG.add(estab.raiz);
  // O menino, envolto em panos, deitado na manjedoura
  const bebe = new THREE.Group();
  bebe.position.set(0, 2.0, 0.5);
  estG.add(bebe);
  bloco(bebe, 0xf4ecd8, 1.7, 0.45, 0.75, 0.15, 0.22, 0);
  bloco(bebe, 0xe6d8b8, 1.72, 0.12, 0.78, 0.15, 0.3, 0);
  bloco(bebe, 0xe0b48e, 0.62, 0.55, 0.6, -0.78, 0.5, 0);
  bloco(bebe, 0xf4ecd8, 0.66, 0.2, 0.64, -0.78, 0.8, 0);
  const luzBb = new THREE.PointLight(0xffe9a8, 0, 26, 1.4);
  luzBb.position.set(0, 4, 3);
  estG.add(luzBb);
  const luzEst = new THREE.PointLight(0xffb85a, 40, 30, 1.5);
  luzEst.position.set(0, 5, 3);
  estG.add(luzEst);
  const raiosE = criarRaiosDeLuz({ raio: 2.5, altura: 36, n: 6 });
  raiosE.raiz.position.set(0, 0, 0);
  estG.add(raiosE.raiz);
  const poeiraE = criarPoeiraBrilho({ n: 100, largura: 12, altura: 9 });
  poeiraE.raiz.position.set(0, 0, 0);
  estG.add(poeiraE.raiz);
  // Maria e José
  const MARIA: Visual = { pele: 0xd9a07a, cabelo: 0x3a2a1e, roupa: 0x3a6ad9, roupa2: 0xf2ead8, perna: 0x3a6ad9, tenis: 0x6a4a2a, sola: 0x4a3420, estiloCabelo: "bone", acessorio: 0xf2ead8, roupaTipo: "vestido", estampa: "estrela", corEstampa: 0, semEstampa: true, veu: 0xf2ead8, escala: 1.15 };
  const JOSE: Visual = { pele: 0xc98a5e, cabelo: 0x3a2a1e, roupa: 0x8a5a3a, roupa2: 0xe0c890, perna: 0x8a5a3a, tenis: 0x6a4a2a, sola: 0x4a3420, estiloCabelo: "bone", acessorio: 0xe0c890, roupaTipo: "vestido", estampa: "estrela", corEstampa: 0, semEstampa: true, barba: 0x3a2a1e, veu: 0xe0c890, escala: 1.2 };
  const maria = criarPessoa(MARIA), jose = criarPessoa(JOSE);
  maria.raiz.position.set(-2.5, 0, 2.4); maria.raiz.rotation.y = mirar(-2.5, 2.4, 0, 0.5);
  jose.raiz.position.set(2.6, 0, 2.4); jose.raiz.rotation.y = mirar(2.6, 2.4, 0, 0.5);
  estG.add(maria.raiz, jose.raiz);
  // Pastores que chegam e os bichinhos do estábulo
  const PE_: [number, number][] = [[-5.2, 5.4], [5.4, 5.4], [3.6, 7.0]];
  const pastE = PE_.map(([x, z], k) => { const g = criarFigurante("pastor", 11 + k * 7); g.raiz.position.set(x, 0, z); g.raiz.rotation.y = mirar(x, z, 0, 0.5); estG.add(g.raiz); return g; });
  const burro = criarBurrinho(); burro.raiz.position.set(4.4, 0, -2.2); burro.raiz.rotation.y = -0.5; estG.add(burro.raiz);
  const ovE = [[-4.2, -1.6, 0.6], [-2.8, -3.0, 0.2]].map(([x, z, r]) => { const o = criarOvelha(); o.raiz.position.set(x, 0, z); o.raiz.rotation.y = r; estG.add(o.raiz); return o; });
  aplicarVisual3d(bel, { alvo: [30, 2, -14], sol: [-45, 60, 45], area: 130 }); // uma só vez: a 2ª passada vira cubos 1x1x1

  // ---------- Turma (touca e cachecol: noite fria; a mesma roupa no quintal e em Belém) ----------
  const frio = (v: Visual, touca: number, cachecol: number): Visual => ({ ...v, touca, cachecol });
  const turmaG = new THREE.Group();
  tudo.add(turmaG);
  const gente = { L: criarPessoa(frio(LUMI, 0xd9423a, 0xffd84a)), E: criarPessoa(frio(ELOA, 0xff74b8, 0x46a6ff)), M: criarPessoa(frio(MIGUEL, 0x3a6ad9, 0xff9a3a)) };
  Object.values(gente).forEach((p) => turmaG.add(p.raiz));
  aplicarVisual3d(turmaG, {});

  // ---------- Partículas: faíscas da viagem e luz do anjo ----------
  const NF = 500;
  const fagulhas = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: 0xffffff }), NF);
  fagulhas.frustumCulled = false;
  tudo.add(fagulhas);
  type Ex = { t: number; p: [number, number, number]; n: number; v: number; vida: number; cor: number[]; g: number; s: number };
  const expl: Ex[] = [];
  expl.push({ t: pf("casa", 12, "dentro") - 0.6, p: [MESA.x, yH + 1.6, MESA.z], n: 120, v: 5, vida: 1.4, cor: [0xffe9a8, 0xffffff, 0xffd84a], g: -1, s: 0.16 });
  expl.push({ t: ca(4) + 0.1, p: [DX, DY + 10, -22], n: 150, v: 12, vida: 2.8, cor: [0xfff0b0, 0xffffff, 0xffd84a], g: -0.2, s: 0.3 });
  expl.push({ t: ca(9) + 0.9, p: [DX, DY + 18, -30], n: 200, v: 24, vida: 3.2, cor: [0xfff0b0, 0xffffff, 0xffd84a], g: -0.2, s: 0.4 });

  const dummy = new THREE.Object3D();
  const cV = new THREE.Color();
  const q4 = new THREE.Matrix4(), pq = new THREE.Quaternion(), pv = new THREE.Vector3(), ps = new THREE.Vector3(), eul = new THREE.Euler();

  const atualizar = (t: number, camera: THREE.Camera) => {
    vivos.forEach((f) => f(t));
    ceu.position.copy(camera.position);
    const bib = naBiblia(t);
    const est = bib && noEstabulo(t);
    quintal.visible = !bib;
    bel.visible = bib;
    campoG.visible = bib && !est;
    estG.visible = est;
    noiteG.visible = bib;
    uCeu.uNoite.value = bib ? 1 : 0;
    cena.hemi.intensity = 2.0;
    cena.lua.intensity = 2.6;
    hemiN.intensity = 0.6;
    luaN.intensity = 0.8;
    const ox = est ? EST.x : 0;
    luaN.position.set(ox - 45, 60, -5);
    luaN.target.position.set(ox, 2, -14);
    luaN.target.updateMatrixWorld();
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

    // ----- Fogueira -----
    chamas.forEach((c, k) => { c.scale.y = 0.8 + 0.35 * Math.sin(t * (9 + k * 3) + k * 2); c.scale.x = c.scale.z = 0.9 + 0.12 * Math.sin(t * (7 + k) + k); c.rotation.y = t * (1 + k * 0.5); });
    luzFogo.intensity = 90 * (0.85 + 0.15 * Math.sin(t * 13) * Math.sin(t * 5.3));

    // ----- Anjo, raios de luz e exército celestial -----
    const an = anjo(t), ex = exercito(t), la = luzAnjo(t);
    anj.visible = an > 0.01;
    anj.scale.setScalar(0.2 + 0.8 * an);
    anj.position.y = 10 + 0.5 * Math.sin(t * 1.6);
    asas.forEach((a, i) => { a.rotation.z = (i ? -1 : 1) * (0.05 + 0.1 * Math.sin(t * 2.4)); });
    luzAnjoP.intensity = 260 * la;
    raiosA.atualizar(t, la);
    poeiraA.atualizar(t, la);
    corpoS.visible = asaS.visible = ex > 0.01;
    if (ex > 0.01) {
      for (let i = 0; i < NS; i++) {
        const x = (rnd(i * 1.3) - 0.5) * 120, y = 12 + rnd(i * 2.9) * 22 + 0.7 * Math.sin(t * 1.5 + i), z = -26 - rnd(i * 4.1) * 38;
        const s = ex * (0.7 + 0.5 * rnd(i * 6.7));
        const bat = 0.35 * Math.sin(t * 3 + i);
        q4.compose(pv.set(x, y, z), pq.identity(), ps.setScalar(s));
        corpoS.setMatrixAt(i, q4);
        for (const [k, sg] of [[0, -1], [1, 1]] as const) {
          q4.compose(pv.set(x + sg * 1.1 * s, y + 0.4 * s, z - 0.1), pq.setFromEuler(eul.set(0, 0, sg * (0.35 + bat))), ps.setScalar(s));
          asaS.setMatrixAt(i * 2 + k, q4);
        }
      }
      corpoS.instanceMatrix.needsUpdate = true;
      asaS.instanceMatrix.needsUpdate = true;
      if (corpoS.instanceColor) corpoS.instanceColor.needsUpdate = true;
      if (asaS.instanceColor) asaS.instanceColor.needsUpdate = true;
    }

    // ----- Pastores no campo (medo, alegria, partida) -----
    const medo = medoPastores(t), alg = alegriaPastores(t), par = partida(t);
    pastores.forEach((g, k) => {
      const [dx, dz] = PAST[k];
      const x = FOGO.x + dx + par * 70, z = FOGO.z + dz + par * 14 * (k - 1);
      g.raiz.position.set(x, 0, z);
      g.raiz.rotation.y = par > 0.01 ? mirar(0, 0, 70, 14 * (k - 1)) : mirar(x, z, FOGO.x, FOGO.z) + (an > 0.3 ? 0.5 * Math.sin(t * 0.7 + k) : 0);
      g.aplicar(pose(t, { fase: t * 1.4 + k, andar: par > 0.01 && par < 0.99 ? 1 : 0, ergue: Math.max(0.5 * medo, 0.7 * alg), medo: medo * 0.9, alegria: alg, boca: alg * 0.5 * Math.abs(Math.sin(t * 6 + k)) }));
    });
    ovelhas.forEach((o, k) => o.atualizar(t + k * 1.7, 0));

    // ----- Estábulo -----
    const ma = maravilha(t);
    luzBb.intensity = 60 * luzBebe(t);
    raiosE.atualizar(t, estrela(t) * 0.8);
    poeiraE.atualizar(t, estrela(t));
    maria.aplicar(pose(t, { fase: 1, alegria: 0.5 + 0.3 * luzBebe(t), olhaY: -0.4, fala: 0 }));
    jose.aplicar(pose(t, { fase: 2, alegria: 0.4 + 0.2 * luzBebe(t), olhaY: -0.3 }));
    pastE.forEach((g, k) => g.aplicar(pose(t, { fase: t * 1.2 + k, alegria: 0.6 + 0.4 * ma, ergue: 0.6 * ma, olhaY: -0.2, boca: ma * 0.4 * Math.abs(Math.sin(t * 6 + k)) })));
    burro.atualizar(t); ovE.forEach((o, k) => o.atualizar(t + k, 0));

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
      if (bib) rep = est ? mirar(x, z, DX + EST.x, EST.z) * 0.6 + (i - 1) * 0.1 : mirar(x, z, DX + FOGO.x, FOGO.z) * 0.5 + (i - 1) * 0.12;
      if (!bib && hist && lendo(t) > 0) rep = Math.atan2(MESA.x - x, MESA.z - z) * 0.5;
      else if (!bib && hist && t < F("casa", 10)) rep = Math.atan2(ARVORE.x - x, ARVORE.z - z) * 0.35 + [0.1, 0.2, -0.1][i];
      ativo.raiz.rotation.y = vv > 0.3 ? dirA : rep;
      const fl = falando(qq, t);
      const o = i * 1.1;
      const k = Math.floor((t + o) / 3.1);
      const pisc = Math.exp(-(((t + o - (k * 3.1 + rnd(k + o) * 2.4 + 0.3)) / 0.055) ** 2));
      const imp = qq === "M" ? impaciencia(t) : 0;
      const alegria = Math.max(dan, encanto(t), qq === "M" ? coragemMiguel(t) : 0, ex * 0.6);
      const segLuz = qq === "L" ? luzLanterna(t) : 0;
      ativo.aplicar({
        t, fase: (x + z) * 1.6, andar: Math.min(1, vv * 0.8), danca: dan * (1 - g.maos * 0.5), batida: dan ? bt : t * 2.2, fala: fl * (1 - dan), boca: boca[qq](t),
        ergue: segLuz * 0.55 + (qq === "M" ? 0.35 * imp : 0), aceno: janela(t, C("tchau").de, C("tchau").de + 0.4, 1e4, 1e4 + 1), piscar: pisc, medo: 0,
        triste: qq === "M" ? 0.5 * tristezaMiguel(t) : 0, alegria: Math.min(1, alegria), pitch: 0,
        olhaX: fl ? 0 : Math.sin(t * 0.37 + i) * 0.3, olhaY: 0,
        luz: segLuz, salto: 0, palmas: g.palmas, pe: g.pe, careta: 0, toc: 0,
        maos: Math.max(g.maos, ex * 0.4), carrega: 0,
      });
    });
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
    void casa;
  };
  // quem a câmera mantém no centro (turma/enquadrar.ts): a turma; os pastores e a sagrada família ficam em volta
  const personagens = Object.values(gente).map((p) => p.raiz);
  void visualFigurante;
  return { raiz: tudo, atualizar, personagens };
};
