import * as THREE from "three";
import { janela, liso } from "../mat";
import { altura, LAGO } from "../tempo";
import { construirCenario, gradienteRadial, rnd } from "../ep2/cenario";
import { ELOA, LUMI, MIGUEL, criarPessoa } from "../turma/pessoa";
import { aplicarVisual3d } from "../turma/visual3d";
import { criarTuca } from "../ep3/tuca";
import {
  ARVORE, BOLO, C, CONTAGEM, CORES_BALAO, DEGRAUS, F, FA, HORTA, MA, MF, TCAI, TEMPOS, YB, alegriaTurma, andando, balanco, balaoFase, balaoTam, batidaDe, boca, boloEstado,
  chamas, construindoM, culpaLumi, degrau, emMusica, empilhando, enchendo, falando, gestos, giro, medoEloa, musicaEm, naHistoria, pensando, pf, pintando, pintura, pos,
  segurandoBaloes, sopro, surpresa, tristeEloa, tucaAndando, tucaFeliz, tucaPos, velas, vergonhaMiguel, type EstBolo,
} from "./tempo";

const PALETA = [0xff5a4a, 0xffc928, 0x3fdc66, 0x46a6ff, 0xb566ff, 0xff74b8];
const CINZA = 0xa9adb8;
const ANDAR = [0xff74b8, 0xffd23f, 0x46a6ff]; // rosa, amarelo, azul (a Eloá pinta)
type T6 = [number, number, number, number, number, number]; // x, y, z, rx, ry, rz

export const construirMundo = () => {
  const { raiz, cena, geo, tipos } = construirCenario({ livre: [[-8, 44, -16, 9]] });
  const { d, te, ju, jA } = TEMPOS;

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
  const peca = (pai: THREE.Object3D, c: number | THREE.Material | THREE.Material[], w: number, h: number, dd: number, x: number, y: number, z: number) => {
    const m = new THREE.Mesh(geo, typeof c === "number" ? cor(c) : c);
    m.scale.set(w, h, dd);
    m.position.set(x, y, z);
    pai.add(m);
    return m;
  };
  const yH = YB;

  // Quintal: grama aparada clarinha e trilha de terra por onde a Tuca vem
  peca(raiz, 0x9fdc6a, 24, 0.05, 9, 26, yH + 0.03, 0.4);
  peca(raiz, 0xd9b77a, 34, 0.04, 1.6, 4, yH + 0.025, 2.4);

  // ---------- Casa da turma (ao fundo) ----------
  const casa = new THREE.Group();
  peca(casa, 0xffe6b0, 9, 5.4, 6, 0, 2.7, 0);
  peca(casa, 0x46a6ff, 1.6, 3, 0.1, 0, 1.5, 3.02);
  peca(casa, 0xffd84a, 0.2, 0.2, 0.12, 0.5, 1.5, 3.08);
  for (const wx of [-2.8, 2.8]) { peca(casa, 0xffffff, 1.7, 1.5, 0.08, wx, 3.1, 3.02); peca(casa, 0x9fd8ff, 1.4, 1.2, 0.1, wx, 3.1, 3.04); peca(casa, 0xff74b8, 1.9, 0.2, 0.3, wx, 2.3, 3.1); }
  const telhado = peca(casa, 0xe24a3a, 1, 1, 6.6, 0, 5.4, 0);
  telhado.rotation.z = Math.PI / 4;
  telhado.scale.set(6.6, 6.6, 6.6);
  casa.position.set(30, altura(30, -15), -15);
  raiz.add(casa);
  // Bandeirinhas de festa entre duas estacas, atrás do bolo
  for (const x of [22, 36]) peca(raiz, tipos.tronco, 0.24, 4.2, 0.24, x, yH + 2.1, -4.2);
  const bandeiras: THREE.Mesh[] = [];
  for (let k = 0; k < 13; k++) {
    const x = 22.4 + k * 1.05, y = yH + 3.9 - Math.sin((Math.PI * (k + 0.5)) / 13) * 0.9;
    const b = peca(raiz, PALETA[k % 6], 0.55, 0.55, 0.04, x, y - 0.3, -4.2);
    b.rotation.z = Math.PI / 4;
    bandeiras.push(b);
  }
  // Caixa de blocos
  peca(raiz, 0xc8843a, 1.8, 0.9, 1.2, 34.8, yH + 0.45, -1.8);
  [[34.3, -1.7], [34.9, -2.0], [35.3, -1.6], [34.6, -1.9]].forEach(([x, z], i) => peca(raiz, PALETA[i], 0.45, 0.45, 0.45, x, yH + 1.05, z).rotation.y = i);

  // ---------- Árvore dos balões ----------
  const arv = new THREE.Group();
  arv.position.set(ARVORE.x, yH, ARVORE.z);
  raiz.add(arv);
  peca(arv, tipos.tronco, 0.9, 5.4, 0.9, 0, 2.7, 0);
  const folhas = [0x3fd18f, 0x2fb9a5, 0x5fe0a0];
  [[0, 5.8, 0, 5.6, 1.4, 4.4], [0, 7.0, 0, 4.4, 1.2, 3.6], [0, 7.9, 0, 2.6, 0.9, 2.4], [-1.4, 6.3, 1.0, 1.4, 1.0, 1.2], [1.6, 6.2, -0.8, 1.2, 1.0, 1.4]]
    .forEach(([x, y, z, w, h, dd], i) => peca(arv, folhas[i % 3], w, h, dd, x + 0.4, y, z));

  // ---------- Escadinha de blocos do Miguel ----------
  const degraus = DEGRAUS.map(([x, z, h], k) => peca(raiz, [0xffc928, 0x46a6ff, 0xff5a4a][k], 0.8, h, 1.0, x, yH + h / 2, z));

  // ---------- Bolo de blocos ----------
  const bolo = new THREE.Group();
  bolo.position.set(BOLO.x, yH, BOLO.z);
  raiz.add(bolo);
  type Peca = { g: THREE.Group; m: THREE.Mesh; andar: number; est: Record<EstBolo, T6> };
  const pecas: Peca[] = [];
  const nova = (w: number, h: number, dd: number, andar: number, bol: T6, pil: T6, tor: T6, cai: T6) => {
    const g = new THREE.Group();
    const m = peca(g, new THREE.MeshLambertMaterial({ color: CINZA, emissive: CINZA, emissiveIntensity: 0.12 }), w, h, dd, 0, 0, 0);
    bolo.add(g);
    pecas.push({ g, m, andar, est: { bolo: bol, pilha: pil, torre: tor, caido: cai } });
  };
  // andar de baixo (4 blocos), do meio (4) e de cima (1): na torre da Eloá viram uma pilha alta e torta
  let yT = 0;
  const torre = (h: number, k: number): T6 => { const y = yT + h / 2; yT += h; return [Math.sin(k * 1.7) * 0.12, y, Math.cos(k * 2.3) * 0.1, 0, k * 0.4, Math.sin(k) * 0.04]; };
  const lados: [number, number][] = [[-1, -1], [1, -1], [-1, 1], [1, 1]];
  lados.forEach(([sx, sz], k) => nova(1.2, 0.7, 1.2, 0, [sx * 0.6, 0.35, sz * 0.6, 0, 0, 0], [-1.8 + k * 0.5, 0.35, 1.0 + (k % 2) * 0.3, 0, k * 0.5, 0], torre(0.7, k), [sx * 1.6 + rnd(k) * 0.6, 0.35, sz * 1.2 + 0.9, 0, k, 0]));
  lados.forEach(([sx, sz], k) => nova(0.9, 0.6, 0.9, 1, [sx * 0.45, 1.0, sz * 0.45, 0, 0, 0], [-1.6 + k * 0.7, 0.3, -0.3 + (k % 2) * 0.4, 0, k * 0.8, 0], torre(0.6, k + 4), [sx * 2.2 - 0.4, 0.3, sz * 0.8 + 1.6, 0, k * 1.3, Math.PI / 2]));
  nova(1.2, 0.5, 1.2, 2, [0, 1.55, 0, 0, 0, 0], [0.2, 0.95, 0.0, 0, 0.3, 0], torre(0.5, 8), [-2.6, 0.25, 2.2, 0, 0.7, 0.2]);
  // velinhas com chamas
  const velasG = new THREE.Group();
  velasG.position.y = 1.8;
  bolo.add(velasG);
  const chamasM: THREE.Mesh[] = [];
  [-0.35, 0, 0.35].forEach((x, k) => {
    peca(velasG, [0xff5a4a, 0xffffff, 0x3fdc66][k], 0.12, 0.42, 0.12, x, 0.21, 0.1);
    const ch = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0xffc040 }));
    ch.scale.set(0.12, 0.2, 0.12);
    ch.position.set(x, 0.55, 0.1);
    ch.rotation.y = Math.PI / 4;
    velasG.add(ch);
    chamasM.push(ch);
  });
  const brilhoVela = new THREE.PointLight(0xffb040, 0, 4);
  brilhoVela.position.set(0, 2.6, 0.4);
  bolo.add(brilhoVela);

  // ---------- Balões ----------
  const baloes = CORES_BALAO.map((c) => {
    const g = new THREE.Group();
    const corpo = new THREE.Mesh(new THREE.SphereGeometry(0.42, 20, 14), new THREE.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: 0.22 }));
    corpo.scale.set(1, 1.2, 1);
    g.add(corpo);
    const brilho = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff }));
    brilho.position.set(-0.17, 0.2, 0.32);
    g.add(brilho);
    peca(g, c, 0.12, 0.12, 0.12, 0, -0.53, 0);
    const fio = peca(g, 0xffffff, 0.025, 1, 0.025, 0, -0.6, 0);
    raiz.add(g);
    return { g, corpo, fio };
  });
  const noAr = (k: number): [number, number, number] => [ARVORE.x + 0.8 + k * 0.45, yH + 4.75 + (k % 2) * 0.25, ARVORE.z + 1.5 + (k % 3) * 0.2];
  const noBolo = (k: number): [number, number, number] => [BOLO.x - 1.1 + k * 0.55, yH + 3.9 + (k % 2) * 0.4, BOLO.z - 0.4 + (k % 2) * 0.2];

  // ---------- Tuca ----------
  const tuca = criarTuca();
  tuca.raiz.scale.setScalar(0.62);
  raiz.add(tuca.raiz);
  const chapeu = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.6, 12), new THREE.MeshLambertMaterial({ color: 0xff74c6, emissive: 0xff74c6, emissiveIntensity: 0.2 }));
  tuca.raiz.add(chapeu);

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

  aplicarVisual3d(raiz, { alvo: [HORTA.x + 3, 4, 1], sol: [HORTA.x - 26, 30, 10], area: 26 });

  type Ex = { t: number; p: [number, number, number]; n: number; v: number; vida: number; cor: number[]; g: number; s: number };
  const expl: Ex[] = [];
  const topo: [number, number, number] = [BOLO.x, yH + 2.0, BOLO.z + 0.3];
  expl.push({ t: TCAI() + 0.4, p: [BOLO.x - 0.4, yH + 0.6, BOLO.z + 1.0], n: 90, v: 6, vida: 1.2, cor: [CINZA, 0xd8dbe2, 0xe6d3a3], g: 10, s: 0.2 });
  expl.push({ t: FA("tentativas", 13) - 0.4, p: topo, n: 40, v: 4, vida: 1, cor: [0xffffff, CINZA], g: 4, s: 0.14 });
  expl.push({ t: pf("juntos", 2, "peguei"), p: [DEGRAUS[2][0] - 0.2, yH + 4.0, DEGRAUS[2][1]], n: 50, v: 4, vida: 1, cor: PALETA, g: 3, s: 0.16 });
  CONTAGEM.forEach(([a], k) => { const p = noBolo(k); expl.push({ t: a, p: [p[0], p[1], p[2] + 0.2], n: 30, v: 4, vida: 0.8, cor: [CORES_BALAO[k], 0xffffff], g: 3, s: 0.14 }); });
  ["rosa", "amarelo", "azul"].forEach((w, k) => expl.push({ t: pf("juntos", 10, w), p: [BOLO.x, yH + [0.4, 1.0, 1.55][k], BOLO.z + 0.8], n: 40, v: 4, vida: 0.9, cor: [ANDAR[k], 0xffffff], g: 3, s: 0.15 }));
  expl.push({ t: pf("juntos", 10, "lanterninhas"), p: [BOLO.x, yH + 2.3, BOLO.z + 0.2], n: 40, v: 3, vida: 0.9, cor: [0xffd23f, 0xffffff], g: 2, s: 0.12 });
  [ju(18), ju(19), ju(20)].forEach((a) => expl.push({ t: a + 0.1, p: [BOLO.x, yH + 2.6, BOLO.z + 0.4], n: 120, v: 9, vida: 1.4, cor: PALETA, g: 4, s: 0.22 }));
  expl.push({ t: pf("juntos", 27, "fuuu") + 0.2, p: [BOLO.x, yH + 2.4, BOLO.z + 0.2], n: 50, v: 3, vida: 1.2, cor: [0xffffff, 0xdddddd], g: -1, s: 0.14 });

  const lerp = (a: number, b: number, m: number) => a + (b - a) * m;
  const bolaPos = (k: number, t: number, lp: [number, number, number]): [number, number, number] => {
    const perto: [number, number, number] = [lp[0] - 0.9 + k * 0.42, lp[1] + 2.7 + (k % 2) * 0.35, lp[2] - 0.3 - (k % 3) * 0.15];
    const f = balaoFase(t);
    if (f.fase === "maos" || f.fase === "pega") return perto;
    if (f.fase === "voa") {
      const m = liso(f.m, k * 0.06, 0.7 + k * 0.06);
      const a = perto, b = noAr(k);
      return [lerp(a[0], b[0], m) + Math.sin(m * 9 + k) * 0.3 * (1 - m), lerp(a[1], b[1], m) + Math.sin(Math.PI * m) * 1.4, lerp(a[2], b[2], m)];
    }
    if (f.fase === "arvore") return noAr(k);
    const b = noBolo(k);
    if (f.m >= 1) return b;
    const a = perto; // saindo da mão da Lumi para o bolo
    const m = f.m;
    return [lerp(a[0], b[0], m), lerp(a[1], b[1], m) + Math.sin(Math.PI * m) * 0.4, lerp(a[2], b[2], m)];
  };

  const atualizar = (t: number, camera: THREE.Camera) => {
    ceu.position.copy(camera.position);
    cena.hemi.intensity = 2.0;
    cena.lua.intensity = 2.6;
    nuvens.position.set(t * 0.5, 0, 0);
    const hist = naHistoria(t);
    const dan = emMusica(t);
    const bt = batidaDe(t);
    const mus = musicaEm(t);
    bandeiras.forEach((b, k) => { b.rotation.x = Math.sin(t * 2.2 + k * 0.9) * 0.25; });

    // Bolo: peças entre os estados
    const est = boloEstado(t);
    const N = pecas.length;
    pecas.forEach((p, i) => {
      const m = est.seq ? liso(est.m, (i / N) * 0.8, (i / N) * 0.8 + 0.2) : liso(est.m, i * 0.02, 0.8 + i * 0.02);
      const a = p.est[est.de], b = p.est[est.para];
      const arco = est.de === est.para ? 0 : Math.sin(Math.PI * m) * (est.para === "caido" ? 0.6 : 1.2);
      const gira = est.para === "caido" ? Math.sin(Math.PI * m) * 1.4 * (i % 2 ? 1 : -1) : 0;
      p.g.position.set(lerp(a[0], b[0], m), lerp(a[1], b[1], m) + arco, lerp(a[2], b[2], m));
      p.g.rotation.set(lerp(a[3], b[3], m) + gira, lerp(a[4], b[4], m), lerp(a[5], b[5], m));
      const pint = est.para === "bolo" && est.m >= 0.999 ? pintura(p.andar, t) : 0;
      (p.m.material as THREE.MeshLambertMaterial).color.set(CINZA).lerp(cV.set(ANDAR[p.andar]), pint);
      (p.m.material as THREE.MeshLambertMaterial).emissive.set(CINZA).lerp(cV.set(ANDAR[p.andar]), pint);
    });
    bolo.rotation.z = balanco(t);
    const pronto = est.para === "bolo" && est.m >= 0.999;
    bolo.position.y = yH + (pronto && dan > 0 ? Math.abs(Math.sin(bt * Math.PI)) * 0.06 : 0);
    const vv = pronto ? velas(t) : 0;
    velasG.visible = vv > 0.01;
    velasG.scale.setScalar(Math.max(0.001, vv));
    const ch = pronto ? chamas(t) : 0;
    chamasM.forEach((c, k) => { c.visible = ch > 0.02; c.scale.set(0.12, (0.2 + 0.05 * Math.sin(t * 17 + k * 2)) * ch, 0.12); c.rotation.z = sopro(t) * 0.6; });
    brilhoVela.intensity = 3 * ch;

    // Escadinha
    degraus.forEach((m, k) => { const s = degrau(k, t); m.visible = s > 0.01; m.scale.y = DEGRAUS[k][2] * Math.max(0.001, s); m.position.y = yH + (DEGRAUS[k][2] * s) / 2; });

    // Balões
    const lp = pos("L", t);
    baloes.forEach((b, k) => {
      const s = balaoTam(k, t);
      b.g.visible = s > 0.01;
      const [x, y, z] = bolaPos(k, t, lp);
      const ct = CONTAGEM[k]?.[0] ?? -99;
      const pulso = hist ? 1 + 0.25 * Math.exp(-Math.max(0, t - ct) * 5) * (t > ct ? 1 : 0) : 1;
      const bal = dan > 0 ? Math.sin(bt * Math.PI + k) * 0.08 : 0;
      b.g.position.set(x + Math.sin(t * 1.3 + k * 1.7) * 0.06, y + Math.sin(t * 1.1 + k) * 0.06 + bal, z);
      b.g.rotation.z = Math.sin(t * 0.9 + k) * 0.12;
      b.corpo.scale.set(s * pulso, 1.2 * s * pulso, s * pulso);
      const fase = balaoFase(t).fase;
      const comprido = fase === "bolo" ? 1.9 : 1.5;
      b.fio.scale.y = comprido * Math.min(1, s * 1.5);
      b.fio.position.y = -0.58 - (comprido * Math.min(1, s * 1.5)) / 2;
    });

    // Tuca
    const [tx, tz] = tucaPos(t);
    const tA = tucaAndando(t);
    tuca.raiz.position.set(tx, yH, tz);
    tuca.raiz.rotation.y = hist && tA ? Math.PI / 2 : 0.5;
    chapeu.position.set(0.15, 2.0, 0.85);
    chapeu.rotation.z = -0.2;
    chapeu.visible = !hist || t > F("juntos", 21);
    tuca.aplicar({ t, fase: t * 3.2, andar: tA, boca: sopro(t) * 0.8 + 0.35 * surpresa(t), piscar: hist && t > pf("juntos", 27, "fechou") && t < pf("juntos", 27, "fuuu") ? 1 : 0, triste: 0, alegria: tucaFeliz(t), danca: dan, batida: bt, olhaX: 0 });

    // Personagens
    const g = mus ? gestos(t) : { maos: 0, palmas: 0, pe: 0 };
    const gi = mus ? giro(t) : 0;
    const trio = [["L", lumi, 0], ["E", eloa, 1.1], ["M", miguel, 2.3]] as const;
    const tucaChegou = hist && t > F("juntos", 15) + 1.5;
    trio.forEach(([q, p, o], i) => {
      const [x, y, z] = pos(q, t);
      p.raiz.position.set(x, y, z);
      const { vx, vz } = andando(q, t);
      const v = Math.hypot(vx, vz);
      const dir = v > 0.3 ? Math.atan2(vx, vz) : 0;
      const paraBolo = Math.atan2(BOLO.x - x, BOLO.z - z);
      const paraArvore = Math.atan2(ARVORE.x + 1.6 - x, ARVORE.z + 1.6 - z);
      const paraTuca = Math.atan2(tx - x, tz - z);
      const mexeBolo = hist && ((q === "E" && empilhando(t) > 0) || (q === "M" && construindoM(t) > 0 && t < ju(0)) || (q === "E" && pintando(t) > 0) || (q === "L" && t > ju(3) && t < ju(4)));
      const olhaArvore = hist && ((q === "L" && t > F("tentativas", 3) && t < FA("tentativas", 5)) || (t > F("tentativas", 4) && t < FA("tentativas", 4) + 0.5) || (q === "L" && t > ju(1) + 4.2 && t < jA(2)));
      let repouso = dan > 0 ? Math.sin(bt * Math.PI * 0.5 + i) * 0.25 * dan : [0.2, 0.35, -0.3][i];
      if (mexeBolo) repouso = paraBolo * 0.8;
      if (olhaArvore) repouso = paraArvore * 0.6;
      if (q === "M" && hist && construindoM(t) > 0 && t > ju(0)) repouso = -1.2;
      if (tucaChegou && t < FA("juntos", 22)) repouso = paraTuca * 0.55;
      p.raiz.rotation.y = (v > 0.3 ? dir * 0.6 : repouso) + gi;
      const fl = falando(q, t);
      const k = Math.floor((t + o) / 3.1);
      const pisc = Math.exp(-(((t + o - (k * 3.1 + rnd(k + o) * 2.4 + 0.3)) / 0.055) ** 2));
      const triste = q === "M" ? vergonhaMiguel(t) : q === "L" ? culpaLumi(t) : tristeEloa(t);
      const alegria = Math.max(dan, alegriaTurma(t), surpresa(t));
      const segura = q === "L" ? segurandoBaloes(t) : 0;
      const toc = hist ? (q === "E" ? Math.max(empilhando(t), pintando(t)) : q === "M" ? construindoM(t) : q === "L" ? enchendo(t) * 0.6 : 0) : 0;
      p.aplicar({
        t, fase: (x + z) * 1.6, andar: Math.min(1, v * 0.8), danca: dan * (1 - g.maos * 0.5), batida: bt, fala: fl * (1 - dan), boca: boca[q](t), ergue: segura,
        aceno: janela(t, C("tchau").de, C("tchau").de + 0.4, 1e4, 1e4 + 1), piscar: pisc, medo: q === "E" ? medoEloa(t) : q === "L" && hist ? janela(t, pf("tentativas", 3, "voltem") - 0.4, pf("tentativas", 3, "voltem"), te(4) + 1, te(4) + 1.4) : 0,
        triste: triste * 0.85, alegria: Math.min(1, alegria) * (1 - triste), pitch: q === "M" ? -0.25 * vergonhaMiguel(t) : q === "L" && olhaArvore ? 0.3 : 0,
        olhaX: fl ? 0 : Math.sin(t * 0.37 + i) * 0.3 + pensando(t) * 0.3, olhaY: q === "M" ? -0.5 * vergonhaMiguel(t) : q === "L" && olhaArvore ? 0.5 : 0,
        luz: 0, salto: 0, palmas: Math.max(g.palmas, hist ? janela(t, FA("juntos", 20) + 0.2, FA("juntos", 20) + 0.4, FA("juntos", 20) + 1.8, FA("juntos", 20) + 2.1) : 0), pe: g.pe, careta: 0,
        toc, maos: Math.max(g.maos, hist ? janela(t, F("juntos", 18) - 0.1, F("juntos", 18) + 0.1, FA("juntos", 20), FA("juntos", 20) + 0.3) : 0),
        carrega: 0,
      });
    });
    void d; void MA;

    // Faíscas
    let nf = 0;
    for (const ex of expl) {
      const dd = t - ex.t;
      if (dd < 0 || dd > ex.vida) continue;
      for (let i = 0; i < ex.n && nf < 900; i++) {
        const sd = ex.t * 13 + i;
        const a1 = rnd(sd) * Math.PI * 2, u = rnd(sd + 3) * 2 - 1, r1 = Math.sqrt(1 - u * u), vv2 = ex.v * (0.5 + rnd(sd + 7) * 0.6);
        const am = (1 - Math.exp(-dd * 2.4)) / 2.4;
        dummy.position.set(ex.p[0] + Math.cos(a1) * r1 * vv2 * am, ex.p[1] + u * vv2 * am - 0.5 * ex.g * dd * dd, ex.p[2] + Math.sin(a1) * r1 * vv2 * am);
        dummy.rotation.set(sd, sd * 2, 0);
        dummy.scale.setScalar(ex.s * (1 - dd / ex.vida));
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

    // Confete: nas duas músicas e depois do "Surpresa!"
    const festa = !hist || t >= F("juntos", 18);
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
