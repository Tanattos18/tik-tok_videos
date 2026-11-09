import * as THREE from "three";
import { janela, liso } from "../mat";
import { altura, LAGO } from "../tempo";
import { construirCenario, gradienteRadial, rnd } from "../ep2/cenario";
import { ELOA, LUMI, MIGUEL, criarPessoa } from "../turma/pessoa";
import { aplicarVisual3d } from "../turma/visual3d";
import { criarBubu } from "../ep2/bubu";
import {
  C, CIRC, F, HORTA, MF, PILHA, QUEDAS, TRI, andando, batidaDe, boca, bubu, circulo, emMusica, falando, gestos, lagoa, musicaEm, naHistoria, pilha, pos, pulaBubu, quadrado, triangulo, triTorto, vergonha,
} from "./tempo";
const chuva = (_t: number) => 0, solForte = (_t: number) => 0;

const PALETA = [0xff5a4a, 0xffc928, 0x3fdc66, 0x46a6ff, 0xb566ff, 0xff74b8];

export const construirMundo = () => {
  const { raiz, cena, geo, tipos } = construirCenario({ livre: [[16, 32, -6, 9]] });

  // ---------- Céu ----------
  const ceu = new THREE.Group();
  ceu.renderOrder = -10;
  raiz.add(ceu);
  const uCeu = { uNublado: { value: 0 } };
  ceu.add(new THREE.Mesh(new THREE.SphereGeometry(600, 32, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, depthTest: false, fog: false, uniforms: uCeu,
    vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
    fragmentShader: `varying vec3 vP; uniform float uNublado;
      void main(){ float y = clamp(vP.y,-0.1,1.0);
        vec3 alto = vec3(0.1,0.34,0.84), medio = vec3(0.32,0.6,0.98), baixo = vec3(0.8,0.9,1.0);
        vec3 c = mix(baixo, medio, smoothstep(0.0,0.2,y)); c = mix(c, alto, smoothstep(0.18,0.7,y));
        c = mix(c, vec3(0.42,0.46,0.56), uNublado*0.8);
        gl_FragColor = vec4(c,1.0); }`,
  })));
  const sol = new THREE.Sprite(new THREE.SpriteMaterial({ map: gradienteRadial("rgba(255,250,225,1)", "rgba(255,235,170,.55)"), depthWrite: false, fog: false, blending: THREE.AdditiveBlending }));
  sol.position.set(-200, 260, -300);
  sol.scale.setScalar(200);
  ceu.add(sol);
  sol.visible = false; // o sprite do sol vira mancha preta na câmera vertical (Short); ver clipe/motor.ts
  const nuvensL: { x: number; y: number; z: number; sx: number; sz: number }[] = [];
  for (let i = 0; i < 30; i++) {
    const x0 = -120 + rnd(i * 7) * 440, z0 = -170 + rnd(i * 3) * 90, y0 = 72 + rnd(i * 2) * 34;
    for (let k = 0; k < 5; k++) nuvensL.push({ x: x0 + rnd(i + k * 3) * 24, y: y0 + rnd(i * k + 3) * 3, z: z0 + rnd(i * 5 + k) * 12, sx: 10 + rnd(k * 9 + i) * 18, sz: 8 + rnd(k + i * 2) * 10 });
  }
  const matNuvem = new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x8a95c8 });
  const nuvens = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), matNuvem, nuvensL.length);
  const dummy = new THREE.Object3D();
  const cV = new THREE.Color();
  nuvensL.forEach((n, i) => { dummy.position.set(n.x, n.y, n.z); dummy.scale.set(n.sx, 3.4, n.sz); dummy.updateMatrix(); nuvens.setMatrixAt(i, dummy.matrix); });
  raiz.add(nuvens);
  const agua = new THREE.Mesh(new THREE.PlaneGeometry(30, 80), new THREE.MeshLambertMaterial({ color: 0x3f9be6, emissive: 0x1a4a8a }));
  agua.rotation.x = -Math.PI / 2;
  agua.position.set(LAGO.x, LAGO.nivel, -4);
  raiz.add(agua);

  // ---------- Horta ----------
  const yH = altura(HORTA.x, HORTA.z);
  void tipos;
  const peca = (pai: THREE.Object3D, mat: THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number) => {
    const m = new THREE.Mesh(geo, mat);
    m.scale.set(w, h, d);
    m.position.set(x, y, z);
    pai.add(m);
    return m;
  };
  const cor = (c: number) => new THREE.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: 0.12 });
  const QUAD = PILHA;
  // Tapete de brincar
  peca(raiz, cor(0xbfe8a8), 15, 0.06, 7.5, HORTA.x, yH + 0.03, 0.8);
  // Quadrado azul (acende quando a Lumi acha)
  const matQ = cor(0x46a6ff);
  const quadM = peca(raiz, matQ, 1.4, 1.4, 1.4, QUAD[0], yH + 0.7, QUAD[2] - 1.2);
  // Pilha quadradinha da Lumi (2x2x2)
  const pilhaG = new THREE.Group();
  pilhaG.position.set(QUAD[0], yH, QUAD[2] + 0.4);
  raiz.add(pilhaG);
  const pilhaB = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => peca(pilhaG, cor(PALETA[i % 6]), 0.7, 0.7, 0.7, (i % 2) * 0.72 - 0.36, 0.35 + Math.floor(i / 4) * 0.72, (Math.floor(i / 2) % 2) * 0.72 - 0.36));
  // Triângulo torto da Eloá
  const torto = new THREE.Group();
  torto.position.set(TRI[0], yH, TRI[2] + 0.6);
  raiz.add(torto);
  const tortoB = [[-0.5, 0.35, 0xff74b8], [0.5, 0.35, 0xb566ff], [0.1, 1.05, 0xffc928]].map(([x, y, c]) => peca(torto, cor(c), 0.75, 0.7, 0.7, x, y, 0));
  // Triângulo de verdade, em degraus: base 3, meio 2, ponta 1
  const triG = new THREE.Group();
  triG.position.set(TRI[0], yH, TRI[2] - 1.4);
  raiz.add(triG);
  const triAndares = [[3, 0], [2, 1], [1, 2]].map(([n, k]) => { const g = new THREE.Group(); for (let i = 0; i < n; i++) peca(g, cor(0xffc928), 0.9, 0.9, 0.9, (i - (n - 1) / 2) * 0.92, 0.45 + k * 0.92, 0); triG.add(g); return g; });
  // Círculo de bloquinhos (anel) e a lagoa no meio
  const NC = 28;
  const anel = Array.from({ length: NC }, (_, i) => { const a = (i / NC) * Math.PI * 2; return peca(raiz, cor(PALETA[i % 6]), 0.8, 0.8, 0.8, CIRC.x + Math.cos(a) * CIRC.r, yH + 0.4, CIRC.z + Math.sin(a) * CIRC.r); });
  const agua2 = new THREE.Mesh(new THREE.CylinderGeometry(CIRC.r - 0.35, CIRC.r - 0.35, 0.3, 40), new THREE.MeshLambertMaterial({ color: 0x5fb6ff, emissive: 0x1a5a9a, emissiveIntensity: 0.35 }));
  agua2.position.set(CIRC.x, yH + 0.18, CIRC.z);
  raiz.add(agua2);
  const bb = criarBubu();
  bb.raiz.scale.setScalar(0.7);
  raiz.add(bb.raiz);
  const yC = altura(Math.round(CIRC.x), Math.round(CIRC.z));
  void yC;

  // ---------- Personagens ----------
  const lumi = criarPessoa(LUMI), eloa = criarPessoa(ELOA), miguel = criarPessoa(MIGUEL);
  raiz.add(lumi.raiz, eloa.raiz, miguel.raiz);

  // ---------- Partículas ----------
  const gotas = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: 0xa8d8ff, transparent: true, opacity: 0.7 }), 500);
  gotas.frustumCulled = false;
  raiz.add(gotas);
  const fagulhas = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: 0xffffff }), 900);
  fagulhas.frustumCulled = false;
  raiz.add(fagulhas);
  const confete = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: 0xffffff }), 300);
  confete.frustumCulled = false;
  raiz.add(confete);
  const borboletas = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: 0xffffff }), 60);
  borboletas.frustumCulled = false;
  raiz.add(borboletas);

  // Visual 3D novo: blocos arredondados, sombras reais, luz quente. Sol de lado para a sombra cair no chão.
  aplicarVisual3d(raiz, { alvo: [HORTA.x, 4, 1], sol: [HORTA.x - 26, 30, 10], area: 22 });

  type Ex = { t: number; p: [number, number, number]; n: number; v: number; vida: number; cor: number[]; g: number; s: number };
  const expl: Ex[] = [];
  QUEDAS.forEach((a) => expl.push({ t: a, p: [HORTA.x, yH + 1, 1], n: 40, v: 6, vida: 0.9, cor: PALETA, g: 8, s: 0.18 }));
  expl.push({ t: F("descoberta", 7), p: [QUAD[0], yH + 1.4, QUAD[2]], n: 50, v: 6, vida: 1, cor: [0x46a6ff, 0xffffff], g: 3, s: 0.2 });
  expl.push({ t: F("juntos", 2), p: [TRI[0], yH + 2, TRI[2]], n: 60, v: 6, vida: 1.1, cor: [0xffc928, 0xffffff], g: 3, s: 0.2 });
  expl.push({ t: F("juntos", 8), p: [CIRC.x, yH + 1, CIRC.z], n: 90, v: 8, vida: 1.2, cor: PALETA, g: 3, s: 0.22 });
  expl.push({ t: F("juntos", 13) + 0.8, p: [CIRC.x, yH + 0.6, CIRC.z], n: 120, v: 7, vida: 1.2, cor: [0x9fd8ff, 0xffffff, 0x46a6ff], g: 9, s: 0.18 });

  const atualizar = (t: number, camera: THREE.Camera) => {
    ceu.position.copy(camera.position);
    const ch = chuva(t);
    const sf = solForte(t);
    uCeu.uNublado.value = ch;
    cena.hemi.intensity = 2.0 * (1 - 0.3 * ch) + 0.25 * sf;
    cena.lua.intensity = 2.6 * (1 - 0.55 * ch) + 0.5 * sf;
    matNuvem.color.setScalar(1 - 0.4 * ch);
    nuvens.position.set(t * 0.5, -ch * 20, ch * 60);
    (sol.material as THREE.SpriteMaterial).opacity = 1 - ch;
    sol.scale.setScalar(200 + 120 * sf);

    // Formas: quadrado que acende, pilha da Lumi, triângulo torto, triângulo de verdade, círculo e lagoa
    const hist = naHistoria(t);
    const qd = quadrado(t);
    matQ.emissiveIntensity = 0.12 + 0.7 * qd;
    quadM.position.y = yH + 0.7 + 0.25 * qd * Math.abs(Math.sin(t * 4));
    const pl = pilha(t);
    pilhaG.visible = hist && pl > 0.01;
    pilhaB.forEach((b, i) => { b.visible = pl > (i + 1) / 9; });
    const tt = triTorto(t);
    torto.visible = hist && tt.sobe > 0.01 && tt.some < 0.99;
    tortoB.forEach((b, k) => {
      b.visible = liso(tt.sobe, k / 3, (k + 1) / 3) > 0.05;
      b.rotation.z = (k === 2 ? 0.35 : 0.12) + tt.cai * (k === 2 ? 1.3 : -0.6 + k * 1.2);
      b.position.y = (k === 2 ? 1.05 : 0.35) * (1 - tt.cai) + tt.cai * 0.35;
      b.position.x = (k === 0 ? -0.5 : k === 1 ? 0.5 : 0.1) + tt.cai * (k - 1) * 0.8;
    });
    const tr = triangulo(t);
    triAndares.forEach((g, k) => { g.visible = tr[k] > 0.01; g.position.y = (1 - tr[k]) * 3; g.scale.setScalar(Math.max(0.01, tr[k])); });
    const ci = circulo(t);
    anel.forEach((m, i) => { const s = liso(ci, i / NC, (i + 1) / NC); m.visible = s > 0.02; m.scale.setScalar(0.8 * s); });
    const lg = lagoa(t);
    agua2.visible = lg > 0.01;
    agua2.scale.set(1, Math.max(0.01, lg), 1);
    const bu = bubu(t);
    const pb = pulaBubu(t);
    bb.raiz.visible = bu > 0.01;
    const bx = CIRC.x + CIRC.r + 1.4 - (CIRC.r + 1.4) * pb, bz = CIRC.z + 0.4;
    bb.raiz.position.set(bx, yH + 0.25 + Math.sin(Math.PI * pb) * 2.4 + Math.abs(Math.sin(batidaDe(t) * Math.PI)) * 0.2 * (emMusica(t) > 0 ? 1 : 0) - (pb > 0.95 ? 0.15 : 0), bz);
    bb.raiz.rotation.y = -0.4;
    bb.aplicar({ t, boca: 0.4 * janela(t, F("juntos", 12), F("juntos", 12) + 0.2, F("juntos", 14), F("juntos", 14) + 0.3), piscar: 0, encolhido: 0, triste: 0, alegria: 1, estica: 0.3 + 0.5 * Math.sin(Math.PI * pb), danca: emMusica(t), batida: batidaDe(t), olhaX: Math.sin(t * 0.5) * 0.4 });

    // Personagens
    const dan = emMusica(t);
    const bt = batidaDe(t);
    const m = musicaEm(t);
    const g = m ? gestos(t) : { toc: 0, palmas: 0, maos: 0, pe: 0 };
    const trio = [["L", lumi, 0], ["E", eloa, 1.1], ["M", miguel, 2.3]] as const;
    trio.forEach(([q, p, o], i) => {
      const [x, y, z] = pos(q, t);
      p.raiz.position.set(x, y, z);
      const { vx, vz } = andando(q, t);
      const v = Math.hypot(vx, vz);
      const trab = 0;
      const viraHorta = 0;
      const dir = v > 0.3 ? Math.atan2(vx, vz) : 0;
      p.raiz.rotation.y = v > 0.3 ? dir * 0.6 : viraHorta > 0.5 ? 0 : (dan > 0 ? Math.sin(bt * Math.PI * 0.5 + i) * 0.25 * dan : [0.15, 0.3, -0.3][i]);
      const fl = falando(q, t);
      const k = Math.floor((t + o) / 3.1);
      const pisc = Math.exp(-(((t + o - (k * 3.1 + rnd(k + o) * 2.4 + 0.3)) / 0.055) ** 2));
      const tedio = q === "M" ? vergonha(t) : q === "L" ? janela(t, F("tentativas", 2), F("tentativas", 2) + 0.3, F("tentativas", 3), F("tentativas", 3) + 0.4) : janela(t, F("tentativas", 5), F("tentativas", 5) + 0.3, F("tentativas", 6), F("tentativas", 6) + 0.4);
      const alegria = Math.max(dan, janela(t, F("descoberta", 1), F("descoberta", 1) + 0.3, F("descoberta", 3), F("descoberta", 3) + 0.5), janela(t, F("juntos", 7), F("juntos", 7) + 0.2, 1e4, 1e4 + 1));
      p.aplicar({
        t, fase: (x + z) * 1.6, andar: Math.min(1, v * 0.8), danca: dan * (1 - Math.max(g.maos, g.toc) * 0.5), batida: bt, fala: fl * (1 - dan) * (1 - trab), boca: q === "L" ? boca.L(t) : boca[q](t), ergue: 0,
        aceno: janela(t, C("tchau").de, C("tchau").de + 0.4, 1e4, 1e4 + 1), piscar: pisc, medo: 0, triste: tedio * 0.5, alegria: Math.min(1, alegria) * (1 - tedio), pitch: trab * 0.45, olhaX: fl ? 0 : Math.sin(t * 0.37 + i) * 0.3, olhaY: 0,
        luz: 0, salto: 0, palmas: g.palmas, pe: g.pe, toc: Math.max(g.toc, q === "M" ? janela(t, F("juntos", 5) + 0.5, F("juntos", 5) + 0.8, F("juntos", 8) - 0.5, F("juntos", 8)) : 0), maos: g.maos, carrega: q === "L" ? janela(t, F("tentativas", 0) + 0.5, F("tentativas", 0) + 1, F("tentativas", 1) + 2, F("tentativas", 1) + 2.5) : 0,
      });
    });
    const rg = 0;
    const lp = pos("L", t);

    // Chuva e água do regador
    for (let i = 0; i < 500; i++) {
      let px = 0, py = -100, pz = 0, s = 0;
      if (ch > 0.01) {
        const q = (t * (18 + rnd(i) * 6) + rnd(i * 3.7) * 30) % 30;
        px = camera.position.x - 24 + rnd(i * 1.9) * 48; pz = camera.position.z - 38 + rnd(i * 5.3) * 40; py = camera.position.y + 20 - q; s = 1;
      } else if (rg > 0.3 && i < 60) {
        const q = (t * 2.4 + rnd(i)) % 1;
        px = lp[0] - 0.4 + rnd(i * 3) * 0.5; pz = lp[2] + 1.6 + q * 0.6 + rnd(i * 7) * 0.3; py = lp[1] + 1.3 - q * 1.6; s = 1;
      }
      dummy.position.set(px, py, pz);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(0.05 * s, 0.6 * s, 0.05 * s);
      dummy.updateMatrix();
      gotas.setMatrixAt(i, dummy.matrix);
    }
    gotas.instanceMatrix.needsUpdate = true;

    // Borboletas
    const coresB = [0xff74c6, 0xffe26a, 0x46e6ff, 0xff9c4a];
    for (let i = 0; i < 30; i++) {
      const bx = HORTA.x - 14 + rnd(i * 3.3 + 1) * 28, bz = -12 + rnd(i * 4.9 + 1) * 10;
      const px2 = bx + Math.sin(t * 0.3 + i) * 3, pz2 = bz + Math.cos(t * 0.25 + i * 2) * 2;
      const py2 = altura(Math.round(px2), Math.round(pz2)) + 1.6 + rnd(i * 2.7) * 3 + Math.sin(t * 1.6 + i) * 0.5;
      const asa = Math.sin(t * 14 + i) * 0.9;
      for (const lado of [-1, 1]) {
        dummy.position.set(px2 + lado * 0.16 * Math.cos(asa), py2 + 0.16 * Math.abs(Math.sin(asa)), pz2);
        dummy.rotation.set(0, Math.sin(t * 0.3 + i), lado * asa);
        dummy.scale.set(ch > 0.2 ? 0 : 0.32, 0.03, 0.26);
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
      dummy.position.set(HORTA.x - 16 + rnd(i * 1.9) * 32, yH + 20 - q, -10 + rnd(i * 5.3) * 16);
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
