import * as THREE from "three";
import { criarLumi } from "../lumi";
import { janela, liso } from "../mat";
import { altura, LAGO } from "../tempo";
import { criarBubu } from "../ep2/bubu";
import { construirCenario, gradienteRadial, rnd } from "../ep2/cenario";
import { criarTuca } from "./tuca";
import {
  C, CAIU, CONTAS, DA_TUCA, F, FA, LINHAS1, MAX_LINHAS, MB, MF, MT, POLOC, TORRE, TORTA,
  balanco, batidaDe, blocoCorpo, bocaBubu, bocaLumi, bocaTuca, bubuNoAr, bubuPos, ceuTarde, emMusica, falando, linhasTorre, lumiPos, musicaEm, ouroVisivel, tucaPos, tucaVisivel, velLumi, type Lugar,
} from "./tempo";

const PALETA = [0xff5a4a, 0xffc928, 0x3fdc66, 0x46a6ff, 0xb566ff, 0xff74b8];

export const construirMundo = () => {
  const { raiz, cena, geo, tipos } = construirCenario();
  cena.hemi.color.set(0xffd9bd);
  cena.hemi.groundColor.set(0x8a6aa0);
  cena.lua.color.set(0xffb878);
  cena.lua.position.set(-50, 26, 60);
  (tipos.longe as THREE.MeshBasicMaterial).color.setRGB(0.3, 0.17, 0.42);

  // ---------- Céu de pôr do sol ----------
  const ceu = new THREE.Group();
  ceu.renderOrder = -10;
  raiz.add(ceu);
  const uCeu = { uTarde: { value: 0 }, uFesta: { value: 0 }, uTempo: { value: 0 } };
  ceu.add(new THREE.Mesh(new THREE.SphereGeometry(600, 32, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, depthTest: false, fog: false, uniforms: uCeu,
    vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
    fragmentShader: `varying vec3 vP; uniform float uTarde, uFesta, uTempo;
      void main(){ float y = clamp(vP.y,-0.1,1.0);
        vec3 alto = vec3(0.13,0.15,0.55), medio = vec3(0.86,0.36,0.52), baixo = vec3(1.0,0.66,0.3);
        vec3 c = mix(baixo, medio, smoothstep(0.0,0.2,y)); c = mix(c, alto, smoothstep(0.16,0.62,y));
        c *= 1.0 - 0.28*uTarde; c = mix(c, c*vec3(0.78,0.72,1.1), uTarde);
        float f = 0.5+0.5*sin(vP.x*6.0 + uTempo*0.8);
        c += uFesta * 0.1 * mix(vec3(1.0,0.5,0.8), vec3(0.5,0.9,1.0), f);
        gl_FragColor = vec4(c,1.0); }`,
  })));
  const sol = new THREE.Sprite(new THREE.SpriteMaterial({ map: gradienteRadial("rgba(255,244,190,1)", "rgba(255,170,90,.6)"), depthTest: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending }));
  sol.position.set(-250, 80, -480);
  sol.scale.setScalar(150);
  ceu.add(sol);
  const nE = 500;
  const pE = new Float32Array(nE * 3);
  for (let i = 0; i < nE; i++) {
    const a = rnd(i * 1.3) * Math.PI * 2, v = 0.35 + rnd(i * 2.9) * 0.65, r = Math.sqrt(1 - v * v);
    pE.set([Math.cos(a) * r * 500, v * 500, Math.sin(a) * r * 500], i * 3);
  }
  const gE = new THREE.BufferGeometry();
  gE.setAttribute("position", new THREE.BufferAttribute(pE, 3));
  const estrelas = new THREE.Points(gE, new THREE.PointsMaterial({ color: 0xffffff, size: 3, sizeAttenuation: false, transparent: true, opacity: 0, depthTest: false, depthWrite: false, fog: false }));
  ceu.add(estrelas);

  // Nuvens
  const nuvensL: { x: number; y: number; z: number; sx: number; sz: number }[] = [];
  for (let i = 0; i < 34; i++) {
    const x0 = -120 + rnd(i * 7) * 440, z0 = -170 + rnd(i * 3) * 90, y0 = 72 + rnd(i * 2) * 34;
    for (let k = 0; k < 5; k++) nuvensL.push({ x: x0 + rnd(i + k * 3) * 24, y: y0 + rnd(i * k + 3) * 3, z: z0 + rnd(i * 5 + k) * 12, sx: 10 + rnd(k * 9 + i) * 18, sz: 8 + rnd(k + i * 2) * 10 });
  }
  const nuvens = new THREE.InstancedMesh(geo, new THREE.MeshLambertMaterial({ color: 0xffc6c2, emissive: 0xc66b82 }), nuvensL.length);
  raiz.add(nuvens);
  const dummy = new THREE.Object3D();
  const cV = new THREE.Color();
  nuvensL.forEach((n, i) => {
    dummy.position.set(n.x, n.y, n.z);
    dummy.scale.set(n.sx, 3.4, n.sz);
    dummy.updateMatrix();
    nuvens.setMatrixAt(i, dummy.matrix);
  });

  // Água alaranjada
  const uAgua = { uTempo: { value: 0 } };
  const agua = new THREE.Mesh(new THREE.PlaneGeometry(30, 80), new THREE.ShaderMaterial({
    uniforms: uAgua, transparent: true,
    vertexShader: "varying vec3 vW; void main(){ vec4 w = modelMatrix*vec4(position,1.0); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }",
    fragmentShader: `varying vec3 vW; uniform float uTempo;
      float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
      void main(){ vec2 c = floor(vW.xz*2.0); float t = floor(uTempo*5.0)/5.0;
        float o = sin(c.x*0.7+t*1.6)+sin(c.y*0.9-t*1.3)+sin((c.x+c.y)*0.33+t);
        vec3 cor = mix(vec3(0.42,0.2,0.5), vec3(0.98,0.52,0.42), 0.5+0.17*o);
        cor += vec3(1.1,0.8,0.5)*step(0.992, h(c+floor(uTempo*4.0)));
        gl_FragColor = vec4(cor,0.94); }`,
  }));
  agua.rotation.x = -Math.PI / 2;
  agua.position.set(LAGO.x, LAGO.nivel, -4);
  raiz.add(agua);

  // ---------- Torres e pilhas ----------
  const matBloco = tipos.folha;
  const torre = new THREE.InstancedMesh(geo, matBloco, MAX_LINHAS);
  torre.frustumCulled = false;
  raiz.add(torre);
  for (let i = 0; i < MAX_LINHAS; i++) torre.setColorAt(i, cV.set(PALETA[i % 6]).multiplyScalar(0.92 + rnd(i) * 0.14));
  const ouro = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: new THREE.Color(1.3, 0.92, 0.25) }));
  ouro.scale.set(3.2, 1.1, 3.2);
  raiz.add(ouro);
  const haloOuro = new THREE.Sprite(new THREE.SpriteMaterial({ map: gradienteRadial("rgba(255,240,170,.9)", "rgba(255,200,90,.3)"), blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
  raiz.add(haloOuro);
  const primeira = new THREE.InstancedMesh(geo, matBloco, 7);
  primeira.frustumCulled = false;
  raiz.add(primeira);
  for (let i = 0; i < 7; i++) primeira.setColorAt(i, cV.set(PALETA[i % 6]));
  const torta = new THREE.InstancedMesh(geo, matBloco, 4);
  torta.frustumCulled = false;
  raiz.add(torta);
  for (let i = 0; i < 4; i++) torta.setColorAt(i, cV.set(PALETA[(i + 2) % 6]));
  const daTuca = new THREE.InstancedMesh(geo, matBloco, 2);
  daTuca.frustumCulled = false;
  raiz.add(daTuca);
  for (let i = 0; i < 2; i++) daTuca.setColorAt(i, cV.set(PALETA[(i + 4) % 6]));
  const pilhaLagoa = new THREE.InstancedMesh(geo, matBloco, 7);
  pilhaLagoa.frustumCulled = false;
  raiz.add(pilhaLagoa);
  [[44.6, -3], [46.2, -3], [47.8, -3], [45.4, -3], [47, -3], [46.2, -3], [49.2, -2]].forEach((p, i) => {
    const y = i < 3 ? 0.65 : i < 5 ? 1.95 : i === 5 ? 3.25 : 0.65;
    dummy.position.set(p[0], 4 + y, p[1]);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.setScalar(1.3);
    dummy.updateMatrix();
    pilhaLagoa.setMatrixAt(i, dummy.matrix);
    pilhaLagoa.setColorAt(i, cV.set(PALETA[i % 6]));
  });
  // Bloco que o Bubu leva e blocos no corpo durante as músicas
  const blocoBubu = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ map: (tipos.folha as THREE.MeshLambertMaterial).map, color: 0xffc928, emissive: 0x332200 }));
  raiz.add(blocoBubu);
  const noCorpo = [0xffd23b, 0xff5a4a, 0xff74b8].map((c) => {
    const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ map: (tipos.folha as THREE.MeshLambertMaterial).map, color: c, emissive: new THREE.Color(c).multiplyScalar(0.25) }));
    raiz.add(m);
    return m;
  });

  // ---------- Personagens ----------
  const lumi = criarLumi();
  raiz.add(lumi.raiz);
  const bubu = criarBubu();
  bubu.raiz.scale.setScalar(1.22);
  raiz.add(bubu.raiz);
  const tuca = criarTuca();
  tuca.raiz.scale.setScalar(1.05);
  raiz.add(tuca.raiz);
  const sombras = [0, 1, 2].map(() => {
    const s = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.7), new THREE.MeshBasicMaterial({ color: 0x2c1644, transparent: true, opacity: 0.32, depthWrite: false }));
    s.rotation.x = -Math.PI / 2;
    raiz.add(s);
    return s;
  });

  // ---------- Partículas ----------
  const fagulhas = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: 0xffffff }), 1500);
  fagulhas.frustumCulled = false;
  raiz.add(fagulhas);
  const confete = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: 0xffffff }), 420);
  confete.frustumCulled = false;
  raiz.add(confete);
  const pista = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: 0xffffff }), 56);
  pista.frustumCulled = false;
  raiz.add(pista);
  const borboletas = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: 0xffffff }), 100);
  borboletas.frustumCulled = false;
  raiz.add(borboletas);

  type Ex = { t: number; p: [number, number, number]; n: number; v: number; vida: number; cor: number[]; g: number; s: number };
  const expl: Ex[] = [];
  expl.push({ t: CAIU, p: [TORRE.x, 8, TORRE.z], n: 90, v: 11, vida: 1.5, cor: PALETA, g: 9, s: 0.3 });
  expl.push({ t: POLOC, p: [TORRE.x, TORRE.y + 47, TORRE.z], n: 160, v: 20, vida: 2, cor: [0xffe36a, 0xffffff, 0xff74b8, 0x46e6ff], g: 4, s: 0.5 });
  CONTAS.forEach((a, i) => expl.push({ t: a + 0.3, p: [TORRE.x, TORRE.y + 6 * (i + 2), TORRE.z], n: 40, v: 8, vida: 0.9, cor: [PALETA[i], 0xffffff], g: 6, s: 0.22 }));
  const fim = C(MF);
  for (let b = 0; b < 70; b += 2) {
    const i = b / 2;
    expl.push({ t: fim.de + fim.abre! + b * (fim.periodo ?? 0.46) * 2, p: [TORRE.x - 34 + rnd(i * 3.3) * 68, 30 + rnd(i * 5.1) * 26, -28 - rnd(i * 2.2) * 16], n: 70, v: 15 + rnd(i) * 8, vida: 1.5, cor: [PALETA[i % 6], 0xffffff], g: 4, s: 0.5 });
  }

  const posBloco = (l: Lugar, q: "L" | "B" | "T"): [number, number, number] => {
    if (q === "L") return l === "cabeca" ? [0, 3.72, 0] : l === "barriga" ? [0, 1.15, 0.55] : [0, 2.2, 0.92];
    if (q === "B") return l === "cabeca" ? [0, 2.75, 0.5] : l === "barriga" ? [0, 0.55, 1.24] : [0, 1.2, 1.5];
    return l === "cabeca" ? [0, 2.35, 0.2] : l === "barriga" ? [0, 0.7, 1.62] : [0, 1.02, 2.5];
  };

  const atualizar = (t: number, camera: THREE.Camera) => {
    const tarde = ceuTarde(t);
    const luz = 1 - 0.2 * tarde;
    const festa = liso(t, POLOC, POLOC + 0.6);
    cena.hemi.intensity = 1.55 * luz;
    cena.lua.intensity = 1.5 * luz;
    uCeu.uTarde.value = tarde;
    uCeu.uFesta.value = festa;
    uCeu.uTempo.value = t;
    uAgua.uTempo.value = t;
    ceu.position.copy(camera.position);
    (estrelas.material as THREE.PointsMaterial).opacity = tarde * 0.9;
    nuvens.position.x = t * 0.5;

    // Torre 1: sobe e cai
    const balanca = janela(t, F("ideia", 7), F("ideia", 7) + 0.3, CAIU - 0.1, CAIU + 0.05) * Math.sin(t * 9) * 0.05;
    LINHAS1.forEach((a, i) => {
      const dep = t - CAIU;
      if (t < a || t > C("ideia").ate) dummy.scale.setScalar(0);
      else if (dep > 0) {
        const lado = i - 2.6;
        const y = Math.max(0.7, i + 0.5 - 5 * dep * dep + dep * 2);
        dummy.position.set(TORRE.x + lado * dep * 2.1 + (dep > 1 ? (dep - 1) * 6 : 0), TORRE.y + y, TORRE.z + (i % 3 - 1) * dep * 1.5);
        dummy.rotation.set(dep * (i + 1), dep * 2, dep * lado);
        dummy.scale.setScalar(1.35);
      } else {
        dummy.position.set(TORRE.x + i * balanca * 6, TORRE.y + i + 0.5, TORRE.z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(2.8, 1, 2.8);
      }
      dummy.updateMatrix();
      primeira.setMatrixAt(i, dummy.matrix);
    });
    primeira.instanceMatrix.needsUpdate = true;
    pilhaLagoa.visible = t >= C("tuca").de && t < C(MT).de;

    // Tentativas separadas
    const naTentativa = t >= C("tentativa").de && t < C("construcao").de;
    TORTA.forEach((a, i) => {
      if (!naTentativa || t < a) dummy.scale.setScalar(0);
      else {
        dummy.position.set(2.2 + [0, 0.7, -0.6, 0.9][i], TORRE.y + i * 1.2 + 0.6 + (1 - liso(t, a, a + 0.15)) * 2, -2.5);
        dummy.rotation.set(0, i * 0.5, [0, 0.18, -0.22, 0.28][i]);
        dummy.scale.setScalar(1.6);
      }
      dummy.updateMatrix();
      torta.setMatrixAt(i, dummy.matrix);
    });
    torta.instanceMatrix.needsUpdate = true;
    DA_TUCA.forEach((a, i) => {
      if (!naTentativa || t < a) dummy.scale.setScalar(0);
      else {
        dummy.position.set(21, TORRE.y + i * 1.3 + 0.65, -1.6);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.setScalar(1.3 * liso(t, a, a + 1.2));
      }
      dummy.updateMatrix();
      daTuca.setMatrixAt(i, dummy.matrix);
    });
    daTuca.instanceMatrix.needsUpdate = true;

    // Torre principal
    const n = linhasTorre(t);
    const bal = balanco(t);
    for (let i = 0; i < MAX_LINHAS; i++) {
      if (i >= n) dummy.scale.setScalar(0);
      else {
        dummy.position.set(TORRE.x + bal * (i / 46) ** 2 * 1.3, TORRE.y + i + 0.5, TORRE.z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(3.2, 1.01, 3.2);
      }
      dummy.updateMatrix();
      torre.setMatrixAt(i, dummy.matrix);
    }
    torre.instanceMatrix.needsUpdate = true;
    ouro.visible = ouroVisivel(t);
    ouro.position.set(TORRE.x + bal * 1.3, TORRE.y + MAX_LINHAS + 0.55, TORRE.z);
    haloOuro.visible = ouro.visible;
    haloOuro.position.copy(ouro.position);
    haloOuro.scale.setScalar(13 + Math.sin(t * 3) * 1.4);
    (haloOuro.material as THREE.SpriteMaterial).opacity = 0.5;

    // Lumi
    const [x, y] = lumiPos(t);
    const vs = velLumi(t);
    const v = Math.abs(vs);
    const dan = emMusica(t);
    const m = musicaEm(t);
    const anda = m?.id === MT;
    const bt = batidaDe(t);
    const fL = falando("L", t);
    const fB = falando("B", t);
    const fT = falando("T", t);
    const giro = !anda && dan > 0.5 ? liso((bt % 32) / 32, 0.92, 1) * Math.PI * 2 : 0;
    lumi.raiz.position.set(x, y, 0);
    lumi.raiz.rotation.y = Math.sign(vs || 1) * liso(v, 0.2, 1.4) * 1.05 + giro + (dan > 0 && !anda ? Math.sin(bt * Math.PI * 0.5) * 0.28 * dan : 0);
    const k = Math.floor(t / 3.1);
    const pis = Math.exp(-(((t - (k * 3.1 + rnd(k) * 2.4 + 0.3)) / 0.055) ** 2));
    const triste = janela(t, F("ideia", 8) - 0.2, F("ideia", 8), C("ideia").ate - 1, C("ideia").ate);
    const alegria = Math.max(dan, janela(t, F("ideia", 0), F("ideia", 1), F("ideia", 7), F("ideia", 7) + 0.3), janela(t, F("tuca", 9) - 0.1, F("tuca", 9) + 0.2, C("tuca").ate, C("tuca").ate + 0.2), janela(t, F("tentativa", 5), F("tentativa", 5) + 0.2, 1e4, 1e4 + 1) * (1 - janela(t, F("construcao", 3), F("construcao", 3) + 0.2, F("construcao", 8), POLOC)));
    const olhaCima = Math.min(1, janela(t, F("construcao", 0), F("construcao", 0) + 0.5, F("construcao", 9) + 3, F("construcao", 9) + 4) + janela(t, F("ideia", 6), F("ideia", 6) + 0.4, CAIU, CAIU + 0.5));
    const aceno = Math.max(janela(t, C("tchau").de, C("tchau").de + 0.4, 1e4, 1e4 + 1), janela(t, F("construcao", 0) + 1, F("construcao", 0) + 1.3, F("construcao", 3), F("construcao", 3) + 0.4), janela(t, F("tuca", 9), F("tuca", 9) + 0.3, F("tuca", 9) + 1.5, F("tuca", 9) + 1.8));
    const medo = janela(t, F("construcao", 4), F("construcao", 4) + 0.4, F("construcao", 7), F("construcao", 8));
    lumi.aplicar({
      t, fase: x * 1.55, andar: liso(v, 0.15, 0.9), danca: anda ? dan * 0.25 : dan, batida: bt, fala: fL * (1 - dan), boca: bocaLumi(t), ergue: 0, aceno, piscar: pis, medo: medo * 0.6, triste: Math.min(1, triste), alegria: Math.min(1, alegria), pitch: -0.34 * olhaCima, olhaX: fL ? 0 : Math.sin(t * 0.37) * 0.35, olhaY: olhaCima, luz: 0, salto: 0,
    });
    sombras[0].position.set(x, altura(Math.round(x), 0) + 0.04, 0);

    // Bubu
    const bp = bubuPos(t);
    const altoB = bubuNoAr(t);
    const hB = bp[1] - altura(Math.round(bp[0]), 0);
    bubu.raiz.position.set(bp[0], bp[1], bp[2]);
    bubu.raiz.visible = t >= 0;
    const tristeB = janela(t, F("ideia", 9) - 0.2, F("ideia", 9), C("ideia").ate, C("ideia").ate + 0.2);
    const alegB = Math.max(dan, janela(t, F("construcao", 9), F("construcao", 9) + 0.3, 1e4, 1e4 + 1), janela(t, F("ideia", 2), F("ideia", 2) + 0.2, FA("ideia", 2), FA("ideia", 2) + 0.2));
    const k2 = Math.floor((t + 1.3) / 2.7);
    const pisB = Math.exp(-(((t + 1.3 - (k2 * 2.7 + rnd(k2 + 9) * 2)) / 0.055) ** 2));
    const velB = Math.abs(velLumi(t - 0.3));
    bubu.raiz.rotation.y = (anda ? Math.sign(velLumi(t - 0.3) || 1) * liso(velB, 0.2, 1.4) * 0.6 : 0) + (dan > 0 && !anda ? 0.12 : 0);
    bubu.aplicar({ t, boca: Math.max(bocaBubu(t), altoB > 1 ? 0.3 : 0), piscar: pisB, encolhido: 0, triste: Math.min(1, tristeB), alegria: Math.min(1, alegB), estica: altoB > 0.5 ? 1 : liso(hB, 0.3, 1.2) * 0.35, danca: dan, batida: bt, olhaX: fB ? 0 : Math.sin(t * 0.5) * 0.4 });
    sombras[1].position.set(bp[0], altura(Math.round(bp[0]), 0) + 0.04, 0);
    sombras[1].material.opacity = 0.32 * Math.max(0.1, 1 - hB * 0.08);
    // Bubu leva blocos na subida
    const naSubida = t >= F("construcao", 0) + 1.8 && altoB > 0.6 && t < POLOC;
    blocoBubu.visible = naSubida;
    blocoBubu.position.set(bp[0], bp[1] + 2.9, 0);
    blocoBubu.rotation.y = t * 2;
    blocoBubu.scale.setScalar(1.1);

    // Tuca
    const vis = tucaVisivel(t);
    tuca.raiz.visible = vis;
    const tp = tucaPos(t);
    tuca.raiz.position.set(tp[0], tp[1], tp[2]);
    const vTuca = anda ? Math.abs(velLumi(t - 0.9)) : 0;
    const dirT = anda ? Math.sign(velLumi(t - 0.9) || 1) : 0;
    const arruma = janela(t, F("construcao", 0), F("construcao", 0) + 0.3, F("construcao", 3), F("construcao", 3) + 0.3);
    tuca.raiz.rotation.y = dirT * 1.0 * liso(vTuca, 0.1, 0.5) + (dan > 0 && !anda ? -0.14 : -0.32) - arruma * 0.5;
    const tristeT = janela(t, F("tuca", 6), F("tuca", 6) + 0.3, F("tuca", 9) + 1, F("tuca", 9) + 1.6);
    const alegT = Math.max(dan, janela(t, F("tuca", 10), F("tuca", 10) + 0.2, C("tuca").ate, C("tuca").ate + 0.2), janela(t, F("construcao", 10), F("construcao", 10) + 0.2, 1e4, 1e4 + 1));
    const k3 = Math.floor(t / 4.3);
    const pisT = Math.exp(-(((t - (k3 * 4.3 + rnd(k3 + 3) * 3)) / 0.14) ** 2));
    tuca.aplicar({ t, fase: t * 3.2, andar: Math.max(liso(vTuca, 0.1, 0.5), arruma * 0.5), boca: bocaTuca(t), piscar: pisT, triste: Math.min(1, tristeT), alegria: Math.min(1, alegT), danca: dan * (anda ? 0.35 : 1), batida: bt, olhaX: fT ? 0 : Math.sin(t * 0.3) * 0.4 });
    sombras[2].visible = vis;
    sombras[2].position.set(tp[0], altura(Math.round(tp[0]), 0) + 0.04, 0.3);

    // Blocos no corpo, seguindo a letra
    const bc = blocoCorpo(t);
    const naBrincadeira = bc.v > 0.01 && (m?.id === MB || m?.id === MF);
    const quem: ["L" | "B" | "T", THREE.Object3D, number][] = [["L", lumi.raiz, 1], ["B", bubu.raiz, 1.22], ["T", tuca.raiz, 1.05]];
    quem.forEach(([q, alvo, esc], i) => {
      const b = noCorpo[i];
      b.visible = naBrincadeira && alvo.visible && (q !== "T" || m?.id === MF);
      if (!b.visible) return;
      const a = posBloco(bc.de, q), c = posBloco(bc.para, q);
      const px = a[0] + (c[0] - a[0]) * bc.m, py = a[1] + (c[1] - a[1]) * bc.m, pz = a[2] + (c[2] - a[2]) * bc.m;
      const quica = Math.sin(bc.m * Math.PI) * 0.5;
      const v3 = new THREE.Vector3(px, py + quica, pz).multiplyScalar(esc).applyAxisAngle(new THREE.Vector3(0, 1, 0), alvo.rotation.y);
      b.position.copy(alvo.position).add(v3);
      b.rotation.set(0, alvo.rotation.y, 0);
      b.scale.setScalar(0.62 * bc.v * esc);
    });

    // Borboletas
    const coresB = [0xff74c6, 0xffe26a, 0x46e6ff, 0xff9c4a];
    for (let i = 0; i < 50; i++) {
      const px = -30 + rnd(i * 3.3 + 1) * 230 + Math.sin(t * 0.3 + i) * 5, pz = -14 + rnd(i * 4.9 + 1) * 11 + Math.cos(t * 0.25 + i * 2) * 3;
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
      if (nf >= 1500) return;
      dummy.position.set(px, py, pz);
      dummy.rotation.set(px, py, 0);
      dummy.scale.setScalar(s);
      dummy.updateMatrix();
      fagulhas.setMatrixAt(nf, dummy.matrix);
      fagulhas.setColorAt(nf, cV.set(cor).multiplyScalar(1.4));
      nf++;
    };
    if (altoB > 2) for (let j = 0; j < 36; j++) {
      const p = bubuPos(t - j * 0.018);
      faisca(p[0] + (rnd(j * 7 + t * 3) - 0.5), p[1] + 0.5 + (rnd(j * 3 + t * 3) - 0.5), p[2], 0.24 * (1 - j / 36), PALETA[j % 6]);
    }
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
    for (let i = nf; i < 1500; i++) {
      dummy.scale.setScalar(0);
      dummy.position.set(0, -100, 0);
      dummy.updateMatrix();
      fagulhas.setMatrixAt(i, dummy.matrix);
    }
    fagulhas.instanceMatrix.needsUpdate = true;
    if (fagulhas.instanceColor) fagulhas.instanceColor.needsUpdate = true;

    // Confete
    for (let i = 0; i < 420; i++) {
      if (festa <= 0.01) { dummy.scale.setScalar(0); dummy.updateMatrix(); confete.setMatrixAt(i, dummy.matrix); continue; }
      const q = (t * (3.6 + rnd(i) * 2.4) + rnd(i * 3.7) * 44) % 44;
      dummy.position.set(TORRE.x - 34 + rnd(i * 1.9) * 68 + Math.sin(t + i) * 0.6, TORRE.y + 42 - q, -26 + rnd(i * 5.3) * 26);
      dummy.rotation.set(t * 2 + i, t * 3 + i * 2, 0);
      dummy.scale.set(0.3, 0.3, 0.05);
      dummy.updateMatrix();
      confete.setMatrixAt(i, dummy.matrix);
      confete.setColorAt(i, cV.set(PALETA[i % 6]));
    }
    confete.instanceMatrix.needsUpdate = true;
    if (confete.instanceColor) confete.instanceColor.needsUpdate = true;

    // Pista de dança
    const usaP = m && m.id !== MT ? dan : 0;
    const cen = m?.id === MB ? 0 : TORRE.x;
    for (let i = 0; i < 56; i++) {
      const anel = i < 22 ? 8.5 : 11.5;
      const nn = i < 22 ? 22 : 34;
      const a = ((i < 22 ? i : i - 22) / nn) * Math.PI * 2;
      const bx = Math.round(cen + Math.cos(a) * anel), bz = Math.round(Math.sin(a) * anel + 1);
      const onda = Math.max(0, Math.sin((bt * Math.PI) / 2 + a * 3 + (i < 22 ? 0 : 1)));
      dummy.position.set(bx, altura(bx, bz) + 0.5 - 1.1 + usaP * (0.5 + onda), bz);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.setScalar(usaP > 0.01 && bz <= 3 ? 0.8 : 0);
      dummy.updateMatrix();
      pista.setMatrixAt(i, dummy.matrix);
      pista.setColorAt(i, cV.set(PALETA[i % 6]).multiplyScalar(0.7 + onda * 0.6));
    }
    pista.instanceMatrix.needsUpdate = true;
    pista.instanceColor!.needsUpdate = true;
  };
  return { raiz, atualizar, extras: { pista, fagulhas, lumi, bubu, tuca, torre, ouro, haloOuro, noCorpo, blocoBubu } };
};
