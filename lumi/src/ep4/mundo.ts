import * as THREE from "three";
import { janela, liso } from "../mat";
import { altura, LAGO } from "../tempo";
import { criarBubu } from "../ep2/bubu";
import { construirCenario, gradienteRadial, rnd } from "../ep2/cenario";
import { criarTuca } from "../ep3/tuca";
import { ELOA, LUMI, MIGUEL, criarPessoa } from "../turma/pessoa";
import { C, CAIXAS, CAMINHAO, CASA, F, FA, JANELAS, MA, MF, PAREDES, PORTA, TELHADO, VX, VZM, batidaDe, boca, emMusica, falando, gestos, musicaEm, pos, visivel } from "./tempo";

const PALETA = [0xff5a4a, 0xffc928, 0x3fdc66, 0x46a6ff, 0xb566ff, 0xff74b8];

export const construirMundo = () => {
  const { raiz, cena, geo, tipos } = construirCenario({ livre: [[17, 31, -20, -3]] });

  // ---------- Céu de manhã ----------
  const ceu = new THREE.Group();
  ceu.renderOrder = -10;
  raiz.add(ceu);
  ceu.add(new THREE.Mesh(new THREE.SphereGeometry(600, 32, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, depthTest: false, fog: false,
    vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
    fragmentShader: `varying vec3 vP;
      void main(){ float y = clamp(vP.y,-0.1,1.0);
        vec3 alto = vec3(0.1,0.34,0.84), medio = vec3(0.32,0.6,0.98), baixo = vec3(0.78,0.9,1.0);
        vec3 c = mix(baixo, medio, smoothstep(0.0,0.2,y)); c = mix(c, alto, smoothstep(0.18,0.7,y));
        gl_FragColor = vec4(c,1.0); }`,
  })));
  const sol = new THREE.Sprite(new THREE.SpriteMaterial({ map: gradienteRadial("rgba(255,250,225,1)", "rgba(255,235,170,.55)"), depthWrite: false, fog: false, blending: THREE.AdditiveBlending }));
  sol.position.set(-140, 300, -360);
  sol.scale.setScalar(220);
  ceu.add(sol);
  const nuvensL: { x: number; y: number; z: number; sx: number; sz: number }[] = [];
  for (let i = 0; i < 34; i++) {
    const x0 = -120 + rnd(i * 7) * 440, z0 = -170 + rnd(i * 3) * 90, y0 = 72 + rnd(i * 2) * 34;
    for (let k = 0; k < 5; k++) nuvensL.push({ x: x0 + rnd(i + k * 3) * 24, y: y0 + rnd(i * k + 3) * 3, z: z0 + rnd(i * 5 + k) * 12, sx: 10 + rnd(k * 9 + i) * 18, sz: 8 + rnd(k + i * 2) * 10 });
  }
  const nuvens = new THREE.InstancedMesh(geo, new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x8a95c8 }), nuvensL.length);
  const dummy = new THREE.Object3D();
  const cV = new THREE.Color();
  nuvensL.forEach((n, i) => { dummy.position.set(n.x, n.y, n.z); dummy.scale.set(n.sx, 3.4, n.sz); dummy.updateMatrix(); nuvens.setMatrixAt(i, dummy.matrix); });
  raiz.add(nuvens);
  const uAgua = { uTempo: { value: 0 } };
  const agua = new THREE.Mesh(new THREE.PlaneGeometry(30, 80), new THREE.ShaderMaterial({
    uniforms: uAgua, transparent: true,
    vertexShader: "varying vec3 vW; void main(){ vec4 w = modelMatrix*vec4(position,1.0); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }",
    fragmentShader: `varying vec3 vW; uniform float uTempo;
      float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
      void main(){ vec2 c = floor(vW.xz*2.0); float t = floor(uTempo*5.0)/5.0;
        float o = sin(c.x*0.7+t*1.6)+sin(c.y*0.9-t*1.3)+sin((c.x+c.y)*0.33+t);
        vec3 cor = mix(vec3(0.05,0.4,0.72), vec3(0.2,0.72,0.98), 0.5+0.17*o);
        cor += vec3(1.1)*step(0.992, h(c+floor(uTempo*4.0)));
        gl_FragColor = vec4(cor,0.94); }`,
  }));
  agua.rotation.x = -Math.PI / 2;
  agua.position.set(LAGO.x, LAGO.nivel, -4);
  raiz.add(agua);

  // ---------- Casa nova, montada em etapas ----------
  const { x: cx, z: cz, y: cy, larg, prof, alt } = CASA;
  const piso = new THREE.Mesh(geo, tipos.tabua);
  piso.scale.set(larg + 1, 1.4, prof + 1);
  piso.position.set(cx, cy - 0.7, cz);
  raiz.add(piso);
  const paredes = [0, 1, 2, 3].map((i) => {
    const g = new THREE.Group();
    const comprimento = i % 2 === 0 ? larg : prof;
    const cor = [0xffd9a0, 0xffc6d9, 0xc8f0ff, 0xd8ffc8][i];
    for (let k = 0; k < comprimento; k++) for (let y = 0; y < alt; y++) {
      const ehJanela = (i === 1 || i === 3) && y >= 1 && y <= 2 && k === Math.floor(comprimento / 2);
      const ehPorta = i === 0 && y < 2 && k === Math.floor(comprimento / 2);
      if (ehJanela || ehPorta) continue;
      const b = new THREE.Mesh(geo, tipos.tabua);
      b.material = (tipos.tabua as THREE.Material).clone();
      ((b.material as THREE.MeshLambertMaterial).color as THREE.Color).set(cor);
      b.position.set(k - (comprimento - 1) / 2, y + 0.5, 0);
      g.add(b);
    }
    const lado = [[0, prof / 2, 0], [larg / 2, 0, Math.PI / 2], [0, -prof / 2, 0], [-larg / 2, 0, Math.PI / 2]][i];
    g.position.set(cx + lado[0], cy, cz + lado[1]);
    g.rotation.y = lado[2];
    raiz.add(g);
    return g;
  });
  const telhado = new THREE.Group();
  for (let n = 0; n < 4; n++) for (let dx = -(larg + 1) / 2 + n; dx <= (larg + 1) / 2 - n; dx++) for (let dz = -(prof + 1) / 2; dz <= (prof + 1) / 2; dz++) {
    const b = new THREE.Mesh(geo, tipos.telhado);
    b.position.set(dx, n + 0.5, dz);
    telhado.add(b);
  }
  telhado.position.set(cx, cy + alt, cz);
  raiz.add(telhado);
  const janelas = [1, 3].map((i) => {
    const j = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: new THREE.Color(0.75, 0.92, 1.1) }));
    j.scale.set(0.3, 2, 1);
    j.position.set(cx + (i === 1 ? 1 : -1) * larg / 2, cy + 2, cz);
    raiz.add(j);
    return j;
  });
  const porta = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color: 0xc8753e, map: (tipos.tabua as THREE.MeshLambertMaterial).map }));
  porta.scale.set(1, 2, 0.4);
  raiz.add(porta);
  const macaneta = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0xffd23b }));
  macaneta.scale.setScalar(0.16);
  raiz.add(macaneta);
  // Montão de blocos antes da obra
  const monte = new THREE.InstancedMesh(geo, tipos.tabua, 24);
  monte.frustumCulled = false;
  raiz.add(monte);
  const monteP: [number, number, number, number][] = Array.from({ length: 24 }, (_, i) => [cx - 3 + rnd(i * 3.1) * 6, cy + 0.5 + Math.floor(rnd(i * 7.7) * 2.6), cz + 1 - rnd(i * 5.3) * 4, rnd(i) * 3]);
  monteP.forEach((p, i) => monte.setColorAt(i, cV.set([0xffd9a0, 0xffc6d9, 0xc8f0ff, 0xd8ffc8][i % 4])));

  // Caixas da mudança: voam do caminhão para dentro da casa, uma por vez
  const caixas = [0, 1, 2].map((i) => {
    const b = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color: [0xc8955a, 0xd9a86c, 0xb98549][i], map: (tipos.tabua as THREE.MeshLambertMaterial).map }));
    b.scale.set(1.4, 1.1, 1.2);
    raiz.add(b);
    const fita = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0xfff1c8 }));
    fita.scale.set(1.42, 0.16, 1.22);
    b.add(fita);
    fita.scale.set(1.01, 0.15, 1.01);
    return b;
  });

  // ---------- Caminhão de mudança ----------
  const caminhao = new THREE.Group();
  const peca = (w: number, h: number, d: number, cor: number, x: number, y: number, z: number, basico = false) => {
    const m = new THREE.Mesh(geo, basico ? new THREE.MeshBasicMaterial({ color: cor }) : new THREE.MeshLambertMaterial({ color: cor, map: (tipos.folha as THREE.MeshLambertMaterial).map }));
    m.scale.set(w, h, d);
    m.position.set(x, y, z);
    caminhao.add(m);
  };
  peca(6, 3.2, 3, 0xffffff, 1.2, 2.3, 0);
  peca(2.4, 2.2, 2.9, 0xff5a4a, -3.1, 1.8, 0);
  peca(1.2, 1, 2.92, 0xbfe8ff, -3.6, 2.3, 0, true);
  for (const [x, z] of [[-3, 1.45], [-3, -1.45], [2.6, 1.45], [2.6, -1.45], [0, 1.45], [0, -1.45]]) peca(1.1, 1.1, 0.4, 0x2a2a3a, x, 0.6, z);
  for (let i = 0; i < 6; i++) peca(0.5, 0.5, 0.05, PALETA[i], -0.8 + i * 0.75, 2.6, 1.53, true);
  raiz.add(caminhao);

  // ---------- Personagens ----------
  const lumi = criarPessoa(LUMI), eloa = criarPessoa(ELOA), miguel = criarPessoa(MIGUEL);
  raiz.add(lumi.raiz, eloa.raiz, miguel.raiz);
  const bubu = criarBubu();
  bubu.raiz.scale.setScalar(1.15);
  const tuca = criarTuca();
  raiz.add(bubu.raiz, tuca.raiz);
  const sombras = [0, 1, 2].map(() => {
    const s = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.4), new THREE.MeshBasicMaterial({ color: 0x0b3d33, transparent: true, opacity: 0.32, depthWrite: false }));
    s.rotation.x = -Math.PI / 2;
    raiz.add(s);
    return s;
  });

  // ---------- Partículas ----------
  const fagulhas = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: 0xffffff }), 1200);
  fagulhas.frustumCulled = false;
  raiz.add(fagulhas);
  const pista = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: 0xffffff }), 56);
  pista.frustumCulled = false;
  raiz.add(pista);
  const borboletas = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: 0xffffff }), 100);
  borboletas.frustumCulled = false;
  raiz.add(borboletas);
  const confete = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: 0xffffff }), 360);
  confete.frustumCulled = false;
  raiz.add(confete);
  type Ex = { t: number; p: [number, number, number]; n: number; v: number; vida: number; cor: number[]; g: number; s: number };
  const expl: Ex[] = [];
  PAREDES.forEach((a, i) => expl.push({ t: a + 0.45, p: [cx + [0, larg / 2, 0, -larg / 2][i], cy + 2, cz + [prof / 2, 0, -prof / 2, 0][i]], n: 50, v: 8, vida: 1, cor: [PALETA[i], 0xffffff], g: 6, s: 0.24 }));
  expl.push({ t: TELHADO + 0.6, p: [cx, cy + alt + 2, cz], n: 90, v: 12, vida: 1.3, cor: [0xff7a9a, 0xffffff, 0xffd23b], g: 6, s: 0.3 });
  expl.push({ t: PORTA, p: [cx, cy + 1, cz + prof / 2 + 0.4], n: 110, v: 10, vida: 1.5, cor: [0xffd23b, 0xffffff, 0x46a6ff], g: 5, s: 0.28 });
  const fim = C(MF);
  for (let b = 0; b < 60; b += 2) {
    const i = b / 2;
    expl.push({ t: fim.de + fim.abre! + b * (fim.periodo ?? 0.46) * 2, p: [cx - 30 + rnd(i * 3.3) * 60, 30 + rnd(i * 5.1) * 18, -26 - rnd(i * 2.2) * 14], n: 60, v: 14 + rnd(i) * 8, vida: 1.4, cor: [PALETA[i % 6], 0xffffff], g: 4, s: 0.45 });
  }

  const atualizar = (t: number, camera: THREE.Camera) => {
    ceu.position.copy(camera.position);
    nuvens.position.x = t * 0.6;
    uAgua.uTempo.value = t;
    cena.hemi.intensity = 1.75;
    cena.lua.intensity = 1.45;

    // Obra
    const naHistoria = t >= C("chegada").de;
    const depois = t >= C(MF).de;
    paredes.forEach((g, i) => {
      const a = PAREDES[i];
      const s = depois || !naHistoria ? 1 : liso(t, a, a + 0.6);
      g.visible = s > 0.01 && (naHistoria || t < C("chegada").de);
      g.scale.set(1, Math.max(0.01, s), 1);
    });
    const sT = depois || !naHistoria ? 1 : liso(t, TELHADO, TELHADO + 0.6);
    telhado.visible = sT > 0.01;
    telhado.position.y = cy + alt + (1 - sT) * 8;
    janelas.forEach((j, i) => { j.visible = depois || !naHistoria || t >= JANELAS[i]; j.scale.y = 2 * (depois || !naHistoria ? 1 : liso(t, JANELAS[i], JANELAS[i] + 0.3)); });
    const sP = depois || !naHistoria ? 1 : liso(t, PORTA - 0.4, PORTA);
    porta.visible = sP > 0;
    // Miguel carrega a porta até o lugar
    const levando = naHistoria && !depois && t > F("miguel", 4) + 0.5 && t < PORTA - 0.4;
    const pm = pos("M", t);
    if (levando) porta.position.set(pm[0], pm[1] + 1.6, pm[2] + 0.5);
    else porta.position.set(cx, cy + 1, cz + prof / 2);
    porta.visible = levando || sP > 0;
    macaneta.visible = porta.visible && !levando;
    macaneta.position.set(cx + 0.3, cy + 1, cz + prof / 2 + 0.25);
    const restam = naHistoria && !depois ? 24 - PAREDES.filter((a) => t > a).length * 6 : 0;
    monteP.forEach((p, i) => {
      dummy.position.set(p[0], p[1], p[2]);
      dummy.rotation.set(0, p[3], 0);
      dummy.scale.setScalar(i < restam && t >= C("casa").de - 50 ? 1 : 0);
      dummy.updateMatrix();
      monte.setMatrixAt(i, dummy.matrix);
    });
    monte.instanceMatrix.needsUpdate = true;
    caixas.forEach((b, i) => {
      const a = CAIXAS[i];
      const s = liso(t, a - 0.2, a + 0.9);
      b.visible = naHistoria && !depois && t > C("casa").de && s < 1;
      const de = [35 - i * 1.2, 5.4, -1.2], para = [cx, cy + 1, cz + prof / 2 - 1.5];
      b.position.set(de[0] + (para[0] - de[0]) * s, de[1] + (para[1] - de[1]) * s + Math.sin(s * Math.PI) * 4, de[2] + (para[2] - de[2]) * s);
      b.rotation.set(0, s * 4 + i, s * 2);
    });
    const xc = CAMINHAO(t);
    caminhao.visible = naHistoria && !depois && xc < 200;
    caminhao.position.set(xc, altura(Math.round(xc), -3) + 0.02, -3);

    // Personagens
    const dan = emMusica(t);
    const m = musicaEm(t);
    const bt = batidaDe(t);
    const g = m ? gestos(t) : { toc: 0, palmas: 0, pe: 0 };
    const k = Math.floor(t / 3.1);
    const piscar = (o: number) => Math.exp(-(((t + o - (Math.floor((t + o) / 3.1) * 3.1 + rnd(Math.floor((t + o) / 3.1) + o) * 2.4 + 0.3)) / 0.055) ** 2));
    void k;
    const trio = [["L", lumi, 0], ["E", eloa, 1.1], ["M", miguel, 2.3]] as const;
    trio.forEach(([q, p, o], i) => {
      const [x, y, z] = pos(q, t);
      const vis = q === "L" ? true : visivel(q, t);
      p.raiz.visible = vis;
      p.raiz.position.set(x, y, z);
      const vx = VX[q](t);
      const vz = q === "M" ? VZM(t) : 0;
      const v = Math.hypot(vx, vz);
      const dir = v > 0.2 ? Math.atan2(vx, vz) : 0;
      const fl = falando(q, t);
      const timido = q === "M" ? janela(t, F("chegada", 5), F("chegada", 5) + 0.4, F("miguel", 1), F("miguel", 2)) : 0;
      const alegria = Math.max(dan, janela(t, F("casa", 11), F("casa", 11) + 0.3, 1e4, 1e4 + 1) * (q === "M" ? janela(t, F("miguel", 5), F("miguel", 5) + 0.3, 1e4, 1e4 + 1) : 1), q === "L" ? janela(t, F("chegada", 1), F("chegada", 1) + 0.2, F("chegada", 5), F("chegada", 5) + 0.3) : 0, q === "E" ? janela(t, F("chegada", 3), F("chegada", 3) + 0.2, F("chegada", 5), F("chegada", 5) + 0.3) : 0);
      const ola = q === "L" ? janela(t, F("chegada", 4), F("chegada", 4) + 0.3, FA("chegada", 4), FA("chegada", 4) + 0.3) : q === "E" ? janela(t, F("chegada", 3), F("chegada", 3) + 0.3, F("chegada", 3) + 1.4, F("chegada", 3) + 1.8) : janela(t, C("tchau").de + 2, C("tchau").de + 2.4, 1e4, 1e4 + 1);
      const tchau = janela(t, C("tchau").de, C("tchau").de + 0.4, 1e4, 1e4 + 1);
      const olhaObra = janela(t, F("casa", 4), F("casa", 4) + 0.5, F("casa", 7), F("casa", 7) + 0.5);
      const olhaLado = q === "M" ? 0 : q === "L" ? 0.5 : -0.4;
      p.raiz.rotation.y = v > 0.2 ? dir * liso(v, 0.2, 1.2) : (dan > 0 ? Math.sin(bt * Math.PI * 0.5 + i) * 0.25 * dan : olhaLado * (1 - dan) * (m ? 0 : 1) * (q === "L" || q === "E" ? 1 : 0) - olhaObra * 0.6 + timido * 0.5);
      p.aplicar({
        t, fase: (x + (q === "M" ? migZ(t) : 0)) * 1.6, andar: liso(v, 0.15, 0.9), danca: dan * (1 - Math.max(g.palmas, g.toc) * 0.6), batida: bt, fala: fl * (1 - dan), boca: q === "L" ? boca.L(t) : boca[q](t), ergue: 0,
        aceno: Math.max(ola, tchau), piscar: piscar(o), medo: timido * 0.5, triste: timido * 0.4, alegria: Math.min(1, alegria), pitch: -0.3 * olhaObra + timido * 0.15, olhaX: fl ? 0 : Math.sin(t * 0.37 + i) * 0.3 - timido * 0.6, olhaY: olhaObra,
        luz: 0, salto: 0, palmas: g.palmas, pe: g.pe, toc: g.toc, carrega: q === "M" && levando ? 1 : 0,
      });
      sombras[i].visible = vis;
      sombras[i].position.set(x, altura(Math.round(x), Math.round(z)) + 0.04, z);
    });
    // Bubu e Tuca aparecem para dançar na música final
    const naFesta = t >= C(MF).de;
    bubu.raiz.visible = naFesta;
    tuca.raiz.visible = naFesta;
    if (naFesta) {
      bubu.raiz.position.set(16.5, 4 + Math.abs(Math.sin(bt * Math.PI)) * 0.8 * dan, 1);
      bubu.raiz.rotation.y = 0.35;
      bubu.aplicar({ t, boca: 0, piscar: piscar(4), encolhido: 0, triste: 0, alegria: 1, estica: 0.2, danca: dan, batida: bt, olhaX: 0 });
      tuca.raiz.position.set(29.5, 4, 1);
      tuca.raiz.rotation.y = -0.4;
      tuca.aplicar({ t, fase: 0, andar: 0, boca: 0, piscar: piscar(5), triste: 0, alegria: 1, danca: dan, batida: bt, olhaX: 0 });
    }

    // Borboletas
    const coresB = [0xff74c6, 0xffe26a, 0x46e6ff, 0xff9c4a];
    for (let i = 0; i < 50; i++) {
      const px = -30 + rnd(i * 3.3 + 1) * 90 + Math.sin(t * 0.3 + i) * 5, pz = -14 + rnd(i * 4.9 + 1) * 11 + Math.cos(t * 0.25 + i * 2) * 3;
      const py = altura(Math.round(px), Math.round(pz)) + 1.4 + rnd(i * 2.7) * 3 + Math.sin(t * 1.6 + i) * 0.5;
      const asa = Math.sin(t * 14 + i) * 0.9;
      for (const lado of [-1, 1]) {
        dummy.position.set(px + lado * 0.16 * Math.cos(asa), py + 0.16 * Math.abs(Math.sin(asa)), pz);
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
    const faisca = (px: number, py: number, pz: number, s: number, cor: number) => {
      if (nf >= 1200) return;
      dummy.position.set(px, py, pz);
      dummy.rotation.set(px, py, 0);
      dummy.scale.setScalar(s);
      dummy.updateMatrix();
      fagulhas.setMatrixAt(nf, dummy.matrix);
      fagulhas.setColorAt(nf, cV.set(cor).multiplyScalar(1.4));
      nf++;
    };
    for (const ex of expl) {
      const d = t - ex.t;
      if (d < 0 || d > ex.vida) continue;
      for (let i = 0; i < ex.n; i++) {
        const sd = ex.t * 13 + i;
        const a1 = rnd(sd) * Math.PI * 2, u = rnd(sd + 3) * 2 - 1, r1 = Math.sqrt(1 - u * u), vv = ex.v * (0.5 + rnd(sd + 7) * 0.6);
        const am = (1 - Math.exp(-d * 2.4)) / 2.4;
        faisca(ex.p[0] + Math.cos(a1) * r1 * vv * am, ex.p[1] + u * vv * am - 0.5 * ex.g * d * d, ex.p[2] + Math.sin(a1) * r1 * vv * am, ex.s * (1 - d / ex.vida), ex.cor[i % ex.cor.length]);
      }
    }
    dummy.rotation.set(0, 0, 0);
    for (let i = nf; i < 1200; i++) { dummy.scale.setScalar(0); dummy.position.set(0, -100, 0); dummy.updateMatrix(); fagulhas.setMatrixAt(i, dummy.matrix); }
    fagulhas.instanceMatrix.needsUpdate = true;
    if (fagulhas.instanceColor) fagulhas.instanceColor.needsUpdate = true;

    // Confete na festa final
    for (let i = 0; i < 360; i++) {
      if (!naFesta) { dummy.scale.setScalar(0); dummy.updateMatrix(); confete.setMatrixAt(i, dummy.matrix); continue; }
      const q = (t * (3.6 + rnd(i) * 2.4) + rnd(i * 3.7) * 30) % 30;
      dummy.position.set(cx - 22 + rnd(i * 1.9) * 44 + Math.sin(t + i) * 0.6, cy + 24 - q, -14 + rnd(i * 5.3) * 18);
      dummy.rotation.set(t * 2 + i, t * 3 + i * 2, 0);
      dummy.scale.set(0.3, 0.3, 0.05);
      dummy.updateMatrix();
      confete.setMatrixAt(i, dummy.matrix);
      confete.setColorAt(i, cV.set(PALETA[i % 6]));
    }
    confete.instanceMatrix.needsUpdate = true;
    if (confete.instanceColor) confete.instanceColor.needsUpdate = true;

    // Pista de dança
    const usaP = m ? dan : 0;
    const cen = m?.id === MA ? 0 : cx - 1;
    for (let i = 0; i < 56; i++) {
      const anel = i < 22 ? 8.5 : 11.5;
      const nn = i < 22 ? 22 : 34;
      const a = ((i < 22 ? i : i - 22) / nn) * Math.PI * 2;
      const bx = Math.round(cen + Math.cos(a) * anel), bz = Math.round(Math.sin(a) * anel + 1);
      const onda = Math.max(0, Math.sin((bt * Math.PI) / 2 + a * 3 + (i < 22 ? 0 : 1)));
      dummy.position.set(bx, altura(bx, bz) + 0.5 - 1.1 + usaP * (0.5 + onda), bz);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.setScalar(usaP > 0.01 && bz <= 3 && (m?.id === MA || bz > cz + prof / 2 + 0.5) ? 0.8 : 0);
      dummy.updateMatrix();
      pista.setMatrixAt(i, dummy.matrix);
      pista.setColorAt(i, cV.set(PALETA[i % 6]).multiplyScalar(0.7 + onda * 0.6));
    }
    pista.instanceMatrix.needsUpdate = true;
    pista.instanceColor!.needsUpdate = true;
  };
  const migZ = (t: number) => pos("M", t)[2];
  return { raiz, atualizar, extras: { lumi, eloa, miguel, bubu, tuca, pista, fagulhas, confete, paredes, telhado, porta, caminhao } };
};
