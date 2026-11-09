import * as THREE from "three";
import { janela, liso } from "../mat";
import { altura, LAGO } from "../tempo";
import { construirCenario, gradienteRadial, rnd } from "../ep2/cenario";
import { ELOA, LUMI, MIGUEL, criarPessoa } from "../turma/pessoa";
import { aplicarVisual3d } from "../turma/visual3d";
import { criarBubu } from "../ep2/bubu";
import {
  BLOCOS, C, CESTO, F, HORTA, MF, PRAT, QUEDAS, TORRE, andando, batidaDe, boca, bubu, emMusica, falando, gestos, jogaNoCesto, musicaEm, naHistoria, pos, prateleira, torre, vergonha,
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
  const peca = (pai: THREE.Object3D, mat: THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number) => {
    const m = new THREE.Mesh(geo, mat);
    m.scale.set(w, h, d);
    m.position.set(x, y, z);
    pai.add(m);
    return m;
  };
  const cor = (c: number) => new THREE.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: 0.12 });
  // Tapete de brincar
  peca(raiz, cor(0x9fd8ff), 14, 0.06, 7, HORTA.x, yH + 0.03, 1.4);
  // Prateleira de 3 andares (o Miguel monta)
  const prat = new THREE.Group();
  prat.position.set(PRAT.x, yH, PRAT.z);
  raiz.add(prat);
  const madeira = tipos.tabua as THREE.Material;
  [-2.6, 2.6].forEach((x) => peca(prat, madeira, 0.3, 4.2, 1.2, x, 2.1, 0));
  [0xffc928, 0x46a6ff, 0xff4a4a].forEach((c, k) => { peca(prat, madeira, 5.5, 0.22, 1.2, 0, 0.5 + k * 1.35, 0); peca(prat, cor(c), 5.2, 0.06, 0.08, 0, 0.62 + k * 1.35, 0.62); });
  // Cesto de brinquedos
  const cesto = new THREE.Group();
  cesto.position.set(CESTO[0], yH, CESTO[2]);
  raiz.add(cesto);
  peca(cesto, cor(0xd9a35a), 2.2, 0.25, 2.2, 0, 0.12, 0);
  [[0, 1], [0, -1], [1, 0], [-1, 0]].forEach(([dx, dz]) => peca(cesto, cor(0xe8b56a), dx ? 0.2 : 2.2, 1.3, dz ? 0.2 : 2.2, dx * 1.0, 0.75, dz * 1.0));
  const bb = criarBubu();
  bb.raiz.scale.setScalar(0.7);
  cesto.add(bb.raiz);
  // Blocos de brinquedo espalhados
  const espalhado = (i: number): [number, number, number] => [HORTA.x - 6 + rnd(i * 3.1 + 2) * 12, 0, -1.4 + rnd(i * 5.7 + 1) * 5];
  const blocos = BLOCOS.map((b, i) => ({ ...b, m: peca(raiz, cor(b.cor), 0.8, 0.8, 0.8, 0, 0, 0), de: espalhado(i), rot: rnd(i * 9.1) * 3 }));
  const extras = [0x3fdc66, 0xb566ff, 0xff74b8, 0x3fdc66].map((c, i) => ({ m: peca(raiz, cor(c), 0.7, 0.7, 0.7, 0, 0, 0), de: espalhado(i + 20) }));
  // Torre da Eloá
  const torreG = new THREE.Group();
  torreG.position.set(TORRE[0], yH, TORRE[2]);
  raiz.add(torreG);
  const torreB = [0xff74b8, 0xffc928, 0x46a6ff, 0xb566ff, 0xff4a4a, 0x3fdc66].map((c, k) => peca(torreG, cor(c), 0.9, 0.9, 0.9, 0, 0.45 + k * 0.9, 0));
  const estrela = peca(torreG, cor(0xffe14a), 0.5, 0.5, 0.2, 0, 6.1, 0);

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
  BLOCOS.forEach((b) => expl.push({ t: b.vai + 0.35, p: [PRAT.x - 1.8 + b.i * 1.2, yH + 0.9 + b.andar * 1.35, PRAT.z + 0.4], n: 24, v: 4, vida: 0.7, cor: [b.cor, 0xffffff], g: 5, s: 0.15 }));
  QUEDAS.forEach((a) => expl.push({ t: a, p: [HORTA.x, yH + 1, 1], n: 40, v: 6, vida: 0.9, cor: PALETA, g: 8, s: 0.18 }));
  expl.push({ t: F("juntos", 7), p: [CESTO[0], yH + 2, CESTO[2]], n: 110, v: 9, vida: 1.4, cor: PALETA, g: 4, s: 0.24 });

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

    // Brinquedos: espalhados -> cesto (e caem) -> prateleira por cor
    const hist = naHistoria(t);
    const pr = prateleira(t);
    prat.scale.set(1, Math.max(0.01, pr), 1);
    prat.visible = pr > 0.01;
    const jc = jogaNoCesto(t);
    blocos.forEach((b, i) => {
      const alvo: [number, number, number] = [PRAT.x - 1.8 + b.i * 1.2, b.andar * 1.35 + 1.05, PRAT.z];
      const chegou = !hist ? 1 : liso(t, b.vai, b.vai + 0.35);
      const noCesto: [number, number, number] = [CESTO[0] - 0.4 + (i % 3) * 0.4, yH + 1.4, CESTO[2] - 0.3 + (i % 2) * 0.6];
      const chaoB = altura(Math.round(b.de[0]), Math.round(b.de[2])) + 0.4;
      const x = b.de[0] + (noCesto[0] - b.de[0]) * jc, z = b.de[2] + (noCesto[2] - b.de[2]) * jc;
      const y0 = chaoB + (noCesto[1] - chaoB) * jc + jc * (1 - jc) * 6;
      const sx = x + (alvo[0] - x) * chegou, sz = z + (alvo[2] - z) * chegou;
      const sy = y0 + (yH + alvo[1] - y0) * chegou + Math.sin(Math.PI * chegou) * 2;
      b.m.position.set(sx, sy, sz);
      b.m.rotation.set(0, b.rot * (1 - chegou), 0);
    });
    extras.forEach((e, i) => { e.m.visible = hist && t < C("juntos").de + 6; e.m.position.set(e.de[0], altura(Math.round(e.de[0]), Math.round(e.de[2])) + 0.35, e.de[2]); e.m.rotation.y = i; });
    const tr = torre(t);
    torreG.visible = hist && tr.sobe > 0.01 && tr.some < 0.99;
    torreB.forEach((m, k) => {
      const nasce = liso(tr.sobe, k / 7, (k + 1) / 7);
      m.visible = nasce > 0.05;
      m.position.set(tr.cai * k * 0.5, 0.45 + k * 0.9 * (1 - tr.cai), tr.cai * k * 0.3);
      m.rotation.z = -tr.cai * (0.4 + k * 0.15);
    });
    estrela.visible = tr.sobe > 0.95 && tr.cai < 0.5;
    const bu = bubu(t);
    bb.raiz.visible = bu > 0.01;
    bb.raiz.position.set(0, 0.3 + bu * 0.6 + Math.abs(Math.sin(batidaDe(t) * Math.PI)) * 0.2 * (emMusica(t) > 0 ? 1 : 0), 0);
    bb.aplicar({ t, boca: 0, piscar: 0, encolhido: 0, triste: 0, alegria: 1, estica: 0.3, danca: emMusica(t), batida: batidaDe(t), olhaX: Math.sin(t * 0.5) * 0.4 });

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
      const alegria = Math.max(dan, janela(t, F("bagunca", 0), F("bagunca", 0) + 0.3, F("bagunca", 2), F("bagunca", 2) + 0.5), janela(t, F("juntos", 7), F("juntos", 7) + 0.2, 1e4, 1e4 + 1));
      p.aplicar({
        t, fase: (x + z) * 1.6, andar: Math.min(1, v * 0.8), danca: dan * (1 - Math.max(g.maos, g.toc) * 0.5), batida: bt, fala: fl * (1 - dan) * (1 - trab), boca: q === "L" ? boca.L(t) : boca[q](t), ergue: 0,
        aceno: janela(t, C("tchau").de, C("tchau").de + 0.4, 1e4, 1e4 + 1), piscar: pisc, medo: 0, triste: tedio * 0.5, alegria: Math.min(1, alegria) * (1 - tedio), pitch: trab * 0.45, olhaX: fl ? 0 : Math.sin(t * 0.37 + i) * 0.3, olhaY: 0,
        luz: 0, salto: 0, palmas: g.palmas, pe: g.pe, toc: Math.max(g.toc, q === "M" ? janela(t, F("juntos", 0) + 0.5, F("juntos", 0) + 0.8, F("juntos", 0) + 2.8, F("juntos", 0) + 3.1) : 0), maos: g.maos, carrega: q === "L" ? jogaNoCesto(t) : 0,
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
