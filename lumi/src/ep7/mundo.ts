import * as THREE from "three";
import { janela, liso } from "../mat";
import { altura, LAGO } from "../tempo";
import { construirCenario, gradienteRadial, rnd } from "../ep2/cenario";
import { ELOA, LUMI, MIGUEL, criarPessoa } from "../turma/pessoa";
import { aplicarVisual3d } from "../turma/visual3d";
import {
  BURACOS, C, CANTEIROS, F, HORTA, MF, andando, batidaDe, boca, cavando, chuva, colhidos, crescimento, emMusica, falando, gestos, musicaEm, pos, regando, semeando, solForte,
} from "./tempo";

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
  const terraM = new THREE.MeshLambertMaterial({ color: 0x8a5a36, map: (tipos.terra as THREE.MeshLambertMaterial).map, emissive: 0x2a160a });
  const yH = altura(HORTA.x, HORTA.z);
  const cerca = new THREE.Group();
  for (let x = -6; x <= 6; x++) for (const z of [2.6]) {
    const b = new THREE.Mesh(geo, tipos.tronco);
    b.scale.set(0.3, 0.9, 0.3);
    b.position.set(HORTA.x + x, yH + 0.45, HORTA.z + z);
    cerca.add(b);
  }
  for (const z of [2.6]) {
    const t = new THREE.Mesh(geo, tipos.tabua);
    t.scale.set(13, 0.16, 0.2);
    t.position.set(HORTA.x, yH + 0.75, HORTA.z + z);
    cerca.add(t);
  }
  raiz.add(cerca);
  const canteiros = CANTEIROS.map((x) => {
    const c = new THREE.Mesh(geo, terraM);
    c.scale.set(2.4, 0.5, 3.4);
    c.position.set(x, yH + 0.25, HORTA.z);
    raiz.add(c);
    return c;
  });
  void canteiros;
  const buracos = CANTEIROS.map((x) => {
    const b = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color: 0x3a2418 }));
    b.scale.set(0.8, 0.05, 0.8);
    b.position.set(x, yH + 0.52, HORTA.z);
    raiz.add(b);
    return b;
  });
  const sementes = CANTEIROS.map((x) => {
    const s = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color: 0xf2d29a }));
    s.scale.setScalar(0.22);
    s.position.set(x, yH + 0.62, HORTA.z);
    raiz.add(s);
    return s;
  });
  // Plantas: cenouras, tomateiro e alface, cada uma num canteiro
  const verde = new THREE.MeshLambertMaterial({ color: 0x3fbf5a, emissive: 0x0e3a18 });
  const verde2 = new THREE.MeshLambertMaterial({ color: 0x7ee06a, emissive: 0x1a4a14 });
  const laranja = new THREE.MeshLambertMaterial({ color: 0xff8a2b, emissive: 0x4a2008 });
  const vermelho = new THREE.MeshLambertMaterial({ color: 0xff3b3b, emissive: 0x4a0a0a });
  const peca = (pai: THREE.Object3D, mat: THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number) => {
    const m = new THREE.Mesh(geo, mat);
    m.scale.set(w, h, d);
    m.position.set(x, y, z);
    pai.add(m);
    return m;
  };
  const cenouras = [-0.6, 0, 0.6].map((dz) => {
    const g = new THREE.Group();
    const corpo = peca(g, laranja, 0.4, 0.7, 0.4, 0, 0.1, 0);
    const f = [peca(g, verde, 0.12, 0.6, 0.12, -0.08, 0.7, 0), peca(g, verde, 0.12, 0.7, 0.12, 0.08, 0.75, 0.04), peca(g, verde, 0.12, 0.5, 0.12, 0, 0.65, -0.08)];
    g.position.set(CANTEIROS[0], yH + 0.5, HORTA.z + dz);
    raiz.add(g);
    return { g, corpo, f };
  });
  const tomateiro = new THREE.Group();
  peca(tomateiro, verde, 0.18, 2.2, 0.18, 0, 1.1, 0);
  for (const [x, y, z] of [[-0.45, 1.2, 0], [0.45, 1.5, 0], [0, 1.9, 0.4], [0, 0.9, -0.4]]) peca(tomateiro, verde2, 0.7, 0.2, 0.5, x, y, z);
  const tomates = [[-0.5, 1, 0.25], [0.5, 1.3, 0.25], [-0.2, 1.7, 0.45], [0.3, 0.75, -0.3]].map(([x, y, z]) => peca(tomateiro, vermelho, 0.38, 0.38, 0.38, x, y, z));
  tomateiro.position.set(CANTEIROS[1], yH + 0.5, HORTA.z);
  raiz.add(tomateiro);
  const alface = new THREE.Group();
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2;
    const fo = peca(alface, i % 2 ? verde2 : verde, 0.6, 0.5, 0.9, Math.cos(a) * 0.45, 0.3 + (i % 3) * 0.08, Math.sin(a) * 0.45);
    fo.rotation.y = -a;
    fo.rotation.z = 0.35;
  }
  peca(alface, verde2, 0.7, 0.6, 0.7, 0, 0.35, 0);
  alface.position.set(CANTEIROS[2], yH + 0.5, HORTA.z);
  raiz.add(alface);
  const brotos = CANTEIROS.map((x) => {
    const g = new THREE.Group();
    peca(g, verde, 0.1, 0.35, 0.1, 0, 0.17, 0);
    peca(g, verde2, 0.3, 0.06, 0.16, -0.12, 0.36, 0).rotation.z = 0.4;
    peca(g, verde2, 0.3, 0.06, 0.16, 0.12, 0.36, 0).rotation.z = -0.4;
    g.position.set(x, yH + 0.5, HORTA.z);
    raiz.add(g);
    return g;
  });
  // Cesta da colheita
  const cesta = new THREE.Group();
  peca(cesta, tipos.tabua as THREE.Material, 1.4, 0.7, 1, 0, 0.35, 0);
  const naCesta = [...[0, 1, 2].map((i) => peca(cesta, laranja, 0.3, 0.3, 0.6, -0.4 + i * 0.4, 0.8, 0)), ...[0, 1, 2, 3].map((i) => peca(cesta, vermelho, 0.3, 0.3, 0.3, -0.45 + i * 0.3, 0.85, 0.25))];
  cesta.position.set(HORTA.x + 6, yH, 0.6);
  raiz.add(cesta);
  // Regador
  const regador = new THREE.Group();
  peca(regador, new THREE.MeshLambertMaterial({ color: 0x46a6ff, emissive: 0x0e2a50 }), 0.6, 0.5, 0.4, 0, 0, 0);
  peca(regador, new THREE.MeshLambertMaterial({ color: 0x46a6ff }), 0.5, 0.1, 0.1, 0.5, 0.15, 0).rotation.z = 0.5;
  raiz.add(regador);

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
  BURACOS.forEach((a, i) => expl.push({ t: a, p: [CANTEIROS[i], yH + 0.8, HORTA.z], n: 30, v: 4, vida: 0.8, cor: [0x7a4f2e, 0x5a3a22], g: 8, s: 0.16 }));
  expl.push({ t: F("espera", 8), p: [HORTA.x, yH + 1, HORTA.z], n: 60, v: 6, vida: 1.2, cor: [0x7ee06a, 0xffffff, 0xffe36a], g: 3, s: 0.2 });
  expl.push({ t: F("colheita", 1), p: [HORTA.x, yH + 2, HORTA.z], n: 120, v: 10, vida: 1.5, cor: PALETA, g: 4, s: 0.26 });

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

    // Horta: buracos, sementes, brotos, plantas e frutos
    const naHist = t >= C("sementes").de && t < C(MF).de;
    const cr = crescimento(t);
    buracos.forEach((b, i) => { b.visible = naHist && t > BURACOS[i] && cr < 1; });
    sementes.forEach((s, i) => { s.visible = naHist && semeando(t) > 0 && t > F("sementes", 6) + 0.6 + i * 0.6 && cr < 0.5; });
    const sBroto = Math.min(1, cr) * (1 - liso(cr, 1.2, 1.6));
    brotos.forEach((b) => { b.visible = naHist && sBroto > 0.02; b.scale.setScalar(0.4 + sBroto * 0.8); });
    const sPlanta = liso(cr, 1, 2);
    const sFruto = liso(cr, 2, 3);
    const cc = colhidos(t);
    cenouras.forEach((c, i) => {
      c.g.visible = sPlanta > 0.02 && i >= cc.cenoura;
      c.g.scale.setScalar(sPlanta);
      c.corpo.visible = sFruto > 0.3;
      c.corpo.position.y = 0.1 + (1 - sFruto) * -0.4;
    });
    tomateiro.visible = sPlanta > 0.02;
    tomateiro.scale.setScalar(0.2 + 0.8 * sPlanta);
    tomates.forEach((m, i) => { m.visible = sFruto > 0.2 && i >= cc.tomate; m.scale.setScalar(0.38 * sFruto); });
    alface.visible = sPlanta > 0.02;
    alface.scale.setScalar(0.2 + (sPlanta * 0.6 + sFruto * 0.5));
    cesta.visible = t >= F("colheita", 2) && t < C(MF).de;
    naCesta.forEach((m, i) => { m.visible = i < 3 ? i < cc.cenoura : i - 3 < cc.tomate; });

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
      const trab = q === "M" ? cavando(t) : q === "E" ? semeando(t) : regando(t);
      const viraHorta = Math.max(trab, janela(t, F("espera", 4), F("espera", 4) + 0.5, F("espera", 9), F("espera", 9) + 0.5) * (q === "E" ? 1 : 0.3));
      const dir = v > 0.3 ? Math.atan2(vx, vz) : 0;
      p.raiz.rotation.y = v > 0.3 ? dir * 0.6 : viraHorta > 0.5 ? 0 : (dan > 0 ? Math.sin(bt * Math.PI * 0.5 + i) * 0.25 * dan : [0.15, 0.3, -0.3][i]);
      const fl = falando(q, t);
      const k = Math.floor((t + o) / 3.1);
      const pisc = Math.exp(-(((t + o - (k * 3.1 + rnd(k + o) * 2.4 + 0.3)) / 0.055) ** 2));
      const tedio = q === "E" ? janela(t, F("espera", 4) + 1, F("espera", 4) + 2, F("espera", 8) - 0.3, F("espera", 8)) : 0;
      const alegria = Math.max(dan, janela(t, F("sementes", 1), F("sementes", 1) + 0.3, F("sementes", 4), F("sementes", 4) + 0.5), janela(t, F("espera", 8), F("espera", 8) + 0.2, 1e4, 1e4 + 1));
      p.aplicar({
        t, fase: (x + z) * 1.6, andar: Math.min(1, v * 0.8), danca: dan * (1 - Math.max(g.maos, g.toc) * 0.5), batida: bt, fala: fl * (1 - dan) * (1 - trab), boca: q === "L" ? boca.L(t) : boca[q](t), ergue: 0,
        aceno: janela(t, C("tchau").de, C("tchau").de + 0.4, 1e4, 1e4 + 1), piscar: pisc, medo: 0, triste: tedio * 0.5, alegria: Math.min(1, alegria) * (1 - tedio), pitch: trab * 0.45, olhaX: fl ? 0 : Math.sin(t * 0.37 + i) * 0.3, olhaY: 0,
        luz: 0, salto: 0, palmas: g.palmas, pe: g.pe, toc: Math.max(g.toc, q === "M" ? cavando(t) : 0, q === "E" ? semeando(t) : 0), maos: g.maos, carrega: q === "L" ? regando(t) : 0,
      });
    });
    // Regador: na mão da Lumi enquanto rega; senão, no chão
    const rg = regando(t);
    const lp = pos("L", t);
    if (rg > 0.05) {
      regador.position.set(lp[0] + 0.2, lp[1] + 1.4, lp[2] + 1.2);
      regador.rotation.set(0, Math.PI / 2, 0.7 * rg);
    } else {
      regador.position.set(HORTA.x - 6.2, yH + 0.25, 0.4);
      regador.rotation.set(0, 0.3, 0);
    }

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
  return { raiz, atualizar, extras: { lumi, eloa, miguel, tomateiro, alface, cenouras, fagulhas, confete } };
};
