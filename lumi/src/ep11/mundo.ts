import * as THREE from "three";
import { janela, liso } from "../mat";
import { altura, LAGO } from "../tempo";
import { construirCenario, gradienteRadial, rnd } from "../ep2/cenario";
import { ELOA, LUMI, MIGUEL, criarPessoa } from "../turma/pessoa";
import { aplicarVisual3d } from "../turma/visual3d";
import { criarBubu } from "../ep2/bubu";
import {
  C, CONTAGEM, DINO, F, FA, HORTA, MF, TCAI, YB, abraco, alegriaTurma, andando, batidaDe, boca, bubu, caretaEloa, culpaLumi, dancaEloa, dinoEstado, emMusica, espinho, falando, gestos, musicaEm, naHistoria, pecaSurge, pf, pos, pulaBubu, tristeEloa, tristeMiguel,
} from "./tempo";

const PALETA = [0xff5a4a, 0xffc928, 0x3fdc66, 0x46a6ff, 0xb566ff, 0xff74b8];
const ESCURO = 0x1d1a24;
type T6 = [number, number, number, number, number, number]; // x, y, z, rx, ry, rz

export const construirMundo = () => {
  const { raiz, cena, geo, tipos } = construirCenario({ livre: [[8, 44, -16, 9]] });

  // ---------- Céu ----------
  const ceu = new THREE.Group();
  ceu.renderOrder = -10;
  raiz.add(ceu);
  ceu.add(new THREE.Mesh(new THREE.SphereGeometry(600, 32, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, depthTest: false, fog: false,
    vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
    fragmentShader: `varying vec3 vP;
      void main(){ float y = clamp(vP.y,-0.1,1.0);
        vec3 alto = vec3(0.1,0.34,0.84), medio = vec3(0.32,0.6,0.98), baixo = vec3(0.8,0.9,1.0);
        vec3 c = mix(baixo, medio, smoothstep(0.0,0.2,y)); c = mix(c, alto, smoothstep(0.18,0.7,y));
        gl_FragColor = vec4(c,1.0); }`,
  })));
  const sol = new THREE.Sprite(new THREE.SpriteMaterial({ map: gradienteRadial("rgba(255,250,225,1)", "rgba(255,235,170,.55)"), depthWrite: false, fog: false, blending: THREE.AdditiveBlending }));
  sol.visible = false;
  ceu.add(sol);
  const nuvensL: { x: number; y: number; z: number; sx: number; sz: number }[] = [];
  for (let i = 0; i < 30; i++) {
    const x0 = -120 + rnd(i * 7) * 440, z0 = -170 + rnd(i * 3) * 90, y0 = 72 + rnd(i * 2) * 34;
    for (let k = 0; k < 5; k++) nuvensL.push({ x: x0 + rnd(i + k * 3) * 24, y: y0 + rnd(i * k + 3) * 3, z: z0 + rnd(i * 5 + k) * 12, sx: 10 + rnd(k * 9 + i) * 18, sz: 8 + rnd(k + i * 2) * 10 });
  }
  const nuvens = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x8a95c8 }), nuvensL.length);
  const dummy = new THREE.Object3D();
  const cV = new THREE.Color();
  nuvensL.forEach((n, i) => { dummy.position.set(n.x, n.y, n.z); dummy.scale.set(n.sx, 3.4, n.sz); dummy.updateMatrix(); nuvens.setMatrixAt(i, dummy.matrix); });
  raiz.add(nuvens);
  const agua = new THREE.Mesh(new THREE.PlaneGeometry(30, 80), new THREE.MeshLambertMaterial({ color: 0x3f9be6, emissive: 0x1a4a8a }));
  agua.rotation.x = -Math.PI / 2;
  agua.position.set(LAGO.x, LAGO.nivel, -4);
  raiz.add(agua);

  // ---------- Peças ----------
  const mats = new Map<number, THREE.Material>();
  const cor = (c: number) => { if (!mats.has(c)) mats.set(c, new THREE.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: 0.12 })); return mats.get(c)!; };
  const peca = (pai: THREE.Object3D, c: number | THREE.Material | THREE.Material[], w: number, h: number, d: number, x: number, y: number, z: number) => {
    const m = new THREE.Mesh(geo, typeof c === "number" ? cor(c) : c);
    m.scale.set(w, h, d);
    m.position.set(x, y, z);
    pai.add(m);
    return m;
  };
  const yH = YB;

  // Quintal: grama aparada clarinha
  peca(raiz, 0x9fdc6a, 24, 0.05, 9, 26, yH + 0.03, 0.4);

  // ---------- Cerca e casa da turma ----------
  for (let x = 9; x <= 43; x += 1.5) peca(raiz, tipos.tronco, 0.24, 1.4, 0.24, x, altura(Math.round(x), -8) + 0.7, -8);
  peca(raiz, tipos.tabua, 34.4, 0.18, 0.14, 26, yH + 1.05, -8);
  peca(raiz, tipos.tabua, 34.4, 0.18, 0.14, 26, yH + 0.55, -8);
  const casa = new THREE.Group();
  peca(casa, 0xffe6b0, 9, 5.4, 6, 0, 2.7, 0);
  peca(casa, 0x46a6ff, 1.6, 3, 0.1, 0, 1.5, 3.02);
  peca(casa, 0xffd84a, 0.2, 0.2, 0.12, 0.5, 1.5, 3.08);
  for (const wx of [-2.8, 2.8]) { peca(casa, 0xffffff, 1.7, 1.5, 0.08, wx, 3.1, 3.02); peca(casa, 0x9fd8ff, 1.4, 1.2, 0.1, wx, 3.1, 3.04); peca(casa, 0xff74b8, 1.9, 0.2, 0.3, wx, 2.3, 3.1); }
  const telhado = peca(casa, 0xe24a3a, 1, 1, 6.6, 0, 5.4, 0);
  telhado.rotation.z = Math.PI / 4;
  telhado.scale.set(6.6, 6.6, 6.6);
  casa.position.set(13, altura(13, -15), -15);
  raiz.add(casa);
  // Caixa de brinquedos com bloquinhos coloridos
  peca(raiz, 0xc8843a, 1.8, 0.9, 1.2, 37.2, yH + 0.45, -2.6);
  [[36.7, -2.5], [37.3, -2.8], [37.7, -2.4], [37.0, -2.7]].forEach(([x, z], i) => peca(raiz, PALETA[i], 0.45, 0.45, 0.45, x, yH + 1.05, z).rotation.y = i);
  // Bola e balanço de blocos
  const bola = new THREE.Mesh(new THREE.SphereGeometry(0.45, 20, 14), cor(0xff5a4a));
  bola.position.set(16.2, yH + 0.45, 1.6);
  raiz.add(bola);

  // ---------- Dinossauro de blocos ----------
  const VE = 0x51cf66, VE2 = 0x2f9e44, BAR = 0xd8f5a2;
  const dino = new THREE.Group();
  dino.position.set(DINO.x, yH, DINO.z);
  dino.rotation.y = 0.18;
  raiz.add(dino);
  type Peca = { g: THREE.Group; pe: T6; chao: T6; torto: T6; cabeca: boolean };
  const pecas: Peca[] = [];
  const nova = (w: number, h: number, d: number, c: number, pe: T6, chao: T6, torto: T6, cabeca = false) => {
    const g = new THREE.Group();
    peca(g, c, w, h, d, 0, 0, 0);
    dino.add(g);
    const p = { g, pe, chao, torto, cabeca };
    pecas.push(p);
    return p;
  };
  const H = Math.PI / 2;
  // patas, barriga, faixa clara, cauda, pescoço, cabeça (ordem de montagem)
  nova(0.45, 0.7, 0.45, VE2, [-0.75, 0.35, 0.4, 0, 0, 0], [-2.4, 0.23, 1.6, 0, 0.6, H], [-0.3, 3.95, 0.15, 0, 0.2, Math.PI]);
  nova(0.45, 0.7, 0.45, VE2, [-0.75, 0.35, -0.4, 0, 0, 0], [-1.2, 0.23, 2.3, 0, 1.4, H], [0.35, 3.95, -0.1, 0, -0.3, Math.PI]);
  nova(0.45, 0.7, 0.45, VE2, [0.75, 0.35, 0.4, 0, 0, 0], [1.9, 0.23, 1.9, 0, 0.3, H], [-0.95, 2.6, 0.2, 0, 0, 1.0]);
  nova(0.45, 0.7, 0.45, VE2, [0.75, 0.35, -0.4, 0, 0, 0], [2.9, 0.23, -0.5, 0, 2.1, H], [1.0, 2.9, 0, 0, 0, -1.1]);
  nova(2.4, 1.2, 1.2, VE, [0, 1.25, 0, 0, 0, 0], [0.2, 0.6, 0.2, 0, 0.5, 0], [0.05, 1.95, 0, 0, 0.1, H]);
  nova(1.6, 0.6, 0.06, BAR, [0, 1.05, 0.63, 0, 0, 0], [-0.4, 0.04, 2.9, -H, 0.4, 0], [0.05, 1.95, 0.64, 0, 0.1, H]);
  nova(1.0, 0.6, 0.6, VE, [1.6, 1.15, 0, 0, 0, -0.2], [3.0, 0.3, 1.3, 0, -0.7, 0], [1.25, 0.9, 0.4, 0, 0.3, 0.5]);
  nova(0.8, 0.4, 0.4, VE, [2.4, 0.8, 0, 0, 0, -0.35], [1.4, 0.2, 3.0, 0, 1.0, 0], [-0.1, 4.5, 0.05, 0, 0.8, 0.3]);
  nova(0.6, 1.0, 0.6, VE, [-1.15, 2.15, 0, 0, 0, 0.15], [-2.8, 0.3, -0.4, 0, 0.9, H], [-1.25, 0.3, 0.5, 0, -0.4, H]);
  const cab = nova(1.1, 0.75, 0.85, VE, [-1.55, 2.85, 0, 0, 0, 0], [-1.9, 0.38, 3.2, 0, -0.5, 0.25], [0.05, 0.38, 0.1, 0, 0.15, Math.PI], true);
  // olhos (dos dois lados), sorriso e narinas na cabeça
  for (const s of [-1, 1]) {
    peca(cab.g, 0xffffff, 0.26, 0.26, 0.04, -0.15, 0.13, s * 0.44);
    peca(cab.g, ESCURO, 0.13, 0.17, 0.04, -0.2, 0.12, s * 0.465);
    peca(cab.g, ESCURO, 0.36, 0.06, 0.04, -0.3, -0.2, s * 0.44);
  }
  peca(cab.g, ESCURO, 0.04, 0.08, 0.08, -0.56, 0.15, 0.18);
  peca(cab.g, ESCURO, 0.04, 0.08, 0.08, -0.56, 0.15, -0.18);
  // Espinhos coloridos da Eloá (losangos)
  const espinhos = [0, 1, 2, 3, 4].map((k) => {
    const m = peca(dino, PALETA[[0, 1, 3, 4, 5][k]], 0.34, 0.34, 0.34, -0.8 + k * 0.4, 1.95, 0);
    m.rotation.z = Math.PI / 4;
    return m;
  });

  const bb = criarBubu();
  bb.raiz.scale.setScalar(0.6);
  raiz.add(bb.raiz);

  // ---------- Personagens ----------
  const lumi = criarPessoa(LUMI), eloa = criarPessoa(ELOA), miguel = criarPessoa(MIGUEL);
  raiz.add(lumi.raiz, eloa.raiz, miguel.raiz);

  // ---------- Partículas ----------
  const fagulhas = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: 0xffffff }), 900);
  fagulhas.frustumCulled = false;
  raiz.add(fagulhas);
  const confete = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: 0xffffff }), 300);
  confete.frustumCulled = false;
  raiz.add(confete);
  const borboletas = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: 0xffffff }), 60);
  borboletas.frustumCulled = false;
  raiz.add(borboletas);

  aplicarVisual3d(raiz, { alvo: [HORTA.x + 3, 4, 1], sol: [HORTA.x - 26, 30, 10], area: 26 });

  type Ex = { t: number; p: [number, number, number]; n: number; v: number; vida: number; cor: number[]; g: number; s: number };
  const expl: Ex[] = [];
  const cabecaPe: [number, number, number] = [DINO.x - 1.5, yH + 2.9, DINO.z + 0.3];
  const ini = C("descoberta").de;
  expl.push({ t: pf("descoberta", 2, "pronto"), p: cabecaPe, n: 60, v: 5, vida: 1, cor: PALETA, g: 3, s: 0.18 });
  expl.push({ t: TCAI() + 0.4, p: [DINO.x, yH + 0.6, DINO.z + 0.8], n: 90, v: 6, vida: 1.2, cor: [0x51cf66, 0x2f9e44, 0xe6d3a3], g: 10, s: 0.2 });
  expl.push({ t: F("juntos", 1) + 0.3, p: [27.4, yH + 2.4, -0.2], n: 50, v: 3, vida: 1.6, cor: [0xff74b8, 0xff5a8a, 0xffffff], g: -1, s: 0.2 });
  expl.push({ t: pf("juntos", 6, "cima") + 0.2, p: cabecaPe, n: 70, v: 6, vida: 1.1, cor: PALETA, g: 3, s: 0.2 });
  CONTAGEM.forEach(([a], k) => expl.push({ t: a, p: [DINO.x - 0.8 + k * 0.4, yH + 2.2, DINO.z + 0.1], n: 30, v: 4, vida: 0.8, cor: [PALETA[[0, 1, 3, 4, 5][k]], 0xffffff], g: 3, s: 0.14 }));
  expl.push({ t: F("juntos", 10), p: [DINO.x, yH + 2.4, DINO.z], n: 110, v: 9, vida: 1.3, cor: PALETA, g: 4, s: 0.22 });
  expl.push({ t: F("juntos", 15) + 2.6, p: cabecaPe, n: 50, v: 5, vida: 1, cor: [0x3fdc66, 0xffffff], g: 6, s: 0.16 });
  void ini;

  const lerp = (a: number, b: number, m: number) => a + (b - a) * m;
  const hop = (t: number, a: number, h = 0.6, d = 0.45) => { const s = (t - a) / d; return s > 0 && s < 1 ? 4 * h * s * (1 - s) : 0; };

  const atualizar = (t: number, camera: THREE.Camera) => {
    ceu.position.copy(camera.position);
    cena.hemi.intensity = 2.0;
    cena.lua.intensity = 2.6;
    nuvens.position.set(t * 0.5, 0, 0);
    const hist = naHistoria(t);
    const dan = emMusica(t);
    const bt = batidaDe(t);
    const mus = musicaEm(t);

    // Dinossauro: peças entre os estados
    const est = dinoEstado(t);
    const N = pecas.length;
    const ordem = est.para === "torto" ? [4, 8, 9, 0, 1, 2, 3, 5, 6, 7] : [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
    pecas.forEach((p, i) => {
      const k = ordem.indexOf(i);
      const m = est.seq ? liso(est.m, (k / N) * 0.75, (k / N) * 0.75 + 0.25) : liso(est.m, i * 0.02, 0.8 + i * 0.02);
      const a = p[est.de], b = p[est.para];
      const arco = est.de === est.para ? 0 : Math.sin(Math.PI * m) * (est.para === "chao" ? 0.9 : 1.4);
      const gira = est.para === "chao" ? Math.sin(Math.PI * m) * 1.2 * (i % 2 ? 1 : -1) : 0;
      p.g.position.set(lerp(a[0], b[0], m), lerp(a[1], b[1], m) + arco, lerp(a[2], b[2], m));
      p.g.rotation.set(lerp(a[3], b[3], m) + gira, lerp(a[4], b[4], m), lerp(a[5], b[5], m));
      const s = pecaSurge(i, N - 1, p.cabeca, t);
      p.g.scale.setScalar(Math.max(0.001, s));
      p.g.visible = s > 0.01;
    });
    // Respiração de brinquedo e dança do dinossauro na música
    const pe = est.para === "pe" && est.m >= 0.999;
    dino.position.y = yH + (pe && dan > 0 ? Math.abs(Math.sin(bt * Math.PI)) * 0.12 : 0);
    cab.g.rotation.z = pe ? (dan > 0 ? Math.sin(bt * Math.PI) * 0.12 : 0) + Math.sin(t * 0.9) * 0.03 : cab.g.rotation.z;
    espinhos.forEach((m, k) => {
      const s = pe ? espinho(k, t) : 0;
      m.visible = s > 0.01;
      m.scale.setScalar(0.34 * Math.max(0.001, s) * (1 + 0.3 * Math.exp(-Math.max(0, t - (CONTAGEM[k]?.[0] ?? 0)) * 6) * (hist ? 1 : 0)));
    });

    // Bubu pula na cabeça do dinossauro
    const bu = bubu(t);
    const pb = pulaBubu(t);
    bb.raiz.visible = bu > 0.01;
    const bx = lerp(DINO.x - 3.6, cabecaPe[0], pb), bz = lerp(DINO.z + 2.4, cabecaPe[2], pb);
    bb.raiz.position.set(bx, lerp(yH + 0.25, yH + 3.3, liso(pb, 0, 1)) + Math.sin(Math.PI * pb) * 1.6, bz);
    bb.raiz.rotation.y = 0.5 - 0.3 * pb;
    bb.aplicar({ t, boca: 0.4 * janela(t, FA("juntos", 15) + 0.1, FA("juntos", 15) + 0.3, FA("juntos", 15) + 1.0, FA("juntos", 15) + 1.3), piscar: 0, encolhido: 0, triste: 0, alegria: 1, estica: 0.3 + 0.5 * Math.sin(Math.PI * pb), danca: emMusica(t), batida: bt, olhaX: Math.sin(t * 0.5) * 0.4 });

    // Personagens
    const g = mus ? gestos(t) : { maos: 0, palmas: 0, pe: 0, abraco: 0, bua: 0 };
    const ab = abraco(t);
    const trio = [["L", lumi, 0], ["E", eloa, 1.1], ["M", miguel, 2.3]] as const;
    trio.forEach(([q, p, o], i) => {
      const [x, y, z] = pos(q, t);
      p.raiz.position.set(x, y, z);
      const { vx, vz } = andando(q, t);
      const v = Math.hypot(vx, vz);
      const dir = v > 0.3 ? Math.atan2(vx, vz) : 0;
      // Parados: olham para o dinossauro quando mexem nele; no abraço, viram para o Miguel
      const paraDino = Math.atan2(DINO.x - x, DINO.z - z);
      const mexeDino = hist && (
        (q === "M" && (t < F("descoberta", 4) || (t > F("juntos", 4) && t < F("juntos", 7)))) ||
        (q === "L" && ((t > F("tentativas", 1) && t < FA("tentativas", 2)) || (t > F("juntos", 4) && t < F("juntos", 7)))) ||
        (q === "E" && t > F("juntos", 9) && t < FA("juntos", 9)));
      const olhaAbraco = q === "L" ? 1.2 : q === "E" ? -1.2 : 0;
      let repouso = dan > 0 ? Math.sin(bt * Math.PI * 0.5 + i) * 0.25 * dan : [0.2, 0.35, -0.25][i];
      if (mexeDino) repouso = paraDino * 0.75;
      if (ab > 0.01) repouso = repouso * (1 - ab) + olhaAbraco * ab;
      if (q === "E" && hist && t > F("tentativas", 6) && t < F("tentativas", 11)) repouso = -0.6;
      p.raiz.rotation.y = v > 0.3 ? dir * 0.6 : repouso;
      const fl = falando(q, t);
      const k = Math.floor((t + o) / 3.1);
      const pisc = Math.exp(-(((t + o - (k * 3.1 + rnd(k + o) * 2.4 + 0.3)) / 0.055) ** 2));
      const triste = q === "M" ? tristeMiguel(t) : q === "L" ? culpaLumi(t) : tristeEloa(t);
      const alegria = Math.max(dan, alegriaTurma(t));
      const dE = q === "E" ? dancaEloa(t) : 0;
      const montando = q === "L" ? Math.max(hist ? janela(t, F("tentativas", 1) + 0.4, F("tentativas", 1) + 0.7, FA("tentativas", 1), FA("tentativas", 1) + 0.3) : 0, hist ? janela(t, F("juntos", 4) + 0.3, F("juntos", 4) + 0.6, pf("juntos", 6, "cima"), pf("juntos", 6, "cima") + 0.3) : 0) : 0;
      const tocM = q === "M" && hist ? Math.max(janela(t, C("descoberta").de + 0.5, C("descoberta").de + 0.8, pf("descoberta", 2, "pronto") + 0.2, pf("descoberta", 2, "pronto") + 0.5), janela(t, F("juntos", 4), F("juntos", 4) + 0.3, pf("juntos", 6, "cima") + 0.2, pf("juntos", 6, "cima") + 0.5)) : 0;
      const tocE = q === "E" && hist ? janela(t, F("juntos", 9), F("juntos", 9) + 0.3, FA("juntos", 9) - 0.2, FA("juntos", 9) + 0.1) : 0;
      p.aplicar({
        t, fase: (x + z) * 1.6, andar: Math.min(1, v * 0.8), danca: Math.max(dan * (1 - Math.max(g.maos, g.abraco) * 0.5), dE), batida: dE > 0 ? t / 0.5 : bt, fala: fl * (1 - dan), boca: boca[q](t), ergue: 0,
        aceno: janela(t, C("tchau").de, C("tchau").de + 0.4, 1e4, 1e4 + 1), piscar: pisc, medo: q === "L" && hist ? janela(t, TCAI(), TCAI() + 0.2, FA("descoberta", 8), FA("descoberta", 8) + 0.4) : 0,
        triste: Math.max(triste * 0.85, g.bua * 0.7), alegria: Math.min(1, alegria) * (1 - Math.max(triste, g.bua)), pitch: q === "M" ? -0.25 * tristeMiguel(t) : 0, olhaX: fl ? 0 : Math.sin(t * 0.37 + i) * 0.3, olhaY: q === "M" ? -0.5 * tristeMiguel(t) : 0,
        luz: 0, salto: 0, palmas: g.palmas, pe: g.pe, careta: q === "E" ? caretaEloa(t) : 0,
        toc: Math.max(tocM, tocE), maos: g.maos, carrega: Math.max(montando, q !== "M" ? ab : 0, g.abraco * 0.8),
      });
    });
    void hop;

    // Borboletas (uma azul passa perto da Lumi)
    const coresB = [0xff74c6, 0xffe26a, 0x46e6ff, 0xff9c4a];
    for (let i = 0; i < 30; i++) {
      const bx2 = HORTA.x - 14 + rnd(i * 3.3 + 1) * 30, bz2 = -12 + rnd(i * 4.9 + 1) * 10;
      const px2 = bx2 + Math.sin(t * 0.3 + i) * 3, pz2 = bz2 + Math.cos(t * 0.25 + i * 2) * 2;
      const py2 = altura(Math.round(px2), Math.round(pz2)) + 1.6 + rnd(i * 2.7) * 3 + Math.sin(t * 1.6 + i) * 0.5;
      const asa = Math.sin(t * 14 + i) * 0.9;
      for (const lado of [-1, 1]) {
        dummy.position.set(px2 + lado * 0.16 * Math.cos(asa), py2 + 0.16 * Math.abs(Math.sin(asa)), pz2);
        dummy.rotation.set(0, Math.sin(t * 0.3 + i), lado * asa);
        dummy.scale.set(0.32, 0.03, 0.26);
        dummy.updateMatrix();
        const j = i * 2 + (lado > 0 ? 1 : 0);
        borboletas.setMatrixAt(j, dummy.matrix);
        borboletas.setColorAt(j, cV.set(coresB[i % 4]));
      }
    }
    borboletas.instanceMatrix.needsUpdate = true;
    borboletas.instanceColor!.needsUpdate = true;

    // Faíscas
    let nf = 0;
    for (const ex of expl) {
      const d = t - ex.t;
      if (d < 0 || d > ex.vida) continue;
      for (let i = 0; i < ex.n && nf < 900; i++) {
        const sd = ex.t * 13 + i;
        const a1 = rnd(sd) * Math.PI * 2, u = rnd(sd + 3) * 2 - 1, r1 = Math.sqrt(1 - u * u), vv = ex.v * (0.5 + rnd(sd + 7) * 0.6);
        const am = (1 - Math.exp(-d * 2.4)) / 2.4;
        dummy.position.set(ex.p[0] + Math.cos(a1) * r1 * vv * am, ex.p[1] + u * vv * am - 0.5 * ex.g * d * d, ex.p[2] + Math.sin(a1) * r1 * vv * am);
        dummy.rotation.set(sd, sd * 2, 0);
        dummy.scale.setScalar(ex.s * (1 - d / ex.vida));
        dummy.updateMatrix();
        fagulhas.setMatrixAt(nf, dummy.matrix);
        fagulhas.setColorAt(nf, cV.set(ex.cor[i % ex.cor.length]).multiplyScalar(1.3));
        nf++;
      }
    }
    dummy.rotation.set(0, 0, 0);
    for (let i = nf; i < 900; i++) { dummy.scale.setScalar(0); dummy.position.set(0, -100, 0); dummy.updateMatrix(); fagulhas.setMatrixAt(i, dummy.matrix); }
    fagulhas.instanceMatrix.needsUpdate = true;
    if (fagulhas.instanceColor) fagulhas.instanceColor.needsUpdate = true;

    // Confete na música final
    const festa = t >= C(MF).de;
    for (let i = 0; i < 300; i++) {
      if (!festa) { dummy.scale.setScalar(0); dummy.updateMatrix(); confete.setMatrixAt(i, dummy.matrix); continue; }
      const q = (t * (3.6 + rnd(i) * 2.4) + rnd(i * 3.7) * 24) % 24;
      dummy.position.set(HORTA.x - 14 + rnd(i * 1.9) * 34, yH + 20 - q, -10 + rnd(i * 5.3) * 16);
      dummy.rotation.set(t * 2 + i, t * 3 + i * 2, 0);
      dummy.scale.set(0.3, 0.3, 0.05);
      dummy.updateMatrix();
      confete.setMatrixAt(i, dummy.matrix);
      confete.setColorAt(i, cV.set(PALETA[i % 6]));
    }
    confete.instanceMatrix.needsUpdate = true;
    if (confete.instanceColor) confete.instanceColor.needsUpdate = true;
  };
  return { raiz, atualizar, extras: { lumi, eloa, miguel, fagulhas, confete } };
};
