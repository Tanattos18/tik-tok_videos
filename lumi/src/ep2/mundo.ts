import * as THREE from "three";
import { criarLumi } from "../lumi";
import { janela, liso } from "../mat";
import { altura, LAGO } from "../tempo";
import { criarBubu } from "./bubu";
import { construirCenario, gradienteRadial, rnd } from "./cenario";
import {
  ARCO, BATIDA, BLOCOS, BUBU_LAGOA, C, CORES_ARCO, F, FA, J_ARCO, J_ARVORE, J_LAGOA, LARGURA_VAO, PICO_ARCO, PICO_ARVORE, POUSO_ARCO, POUSO_ARVORE, ROXO_LOC, SOBE_TORRE, TOPO_X, TOPO_Y, TORRE,
  anguloVao, arcoCompleto, batidaDe, blocoEstado, bocaBubu, bocaLumi, bubuPos, bubuVisivel, chuva, emMusica, falando, lumiPos, musicaEm, nublado, pegaEm, preencheEm, quebraEm, relampago, velocidade, ventania, vaoPos,
} from "./tempo";

export const construirMundo = () => {
  const { raiz, cena, geo, tipos } = construirCenario();

  // ---------- Céu de dia ----------
  const ceu = new THREE.Group();
  ceu.renderOrder = -10;
  raiz.add(ceu);
  const uCeu = { uNublado: { value: 0 }, uFesta: { value: 0 }, uTempo: { value: 0 }, uRelampago: { value: 0 } };
  ceu.add(new THREE.Mesh(new THREE.SphereGeometry(600, 32, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, depthTest: false, fog: false, uniforms: uCeu,
    vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
    fragmentShader: `varying vec3 vP; uniform float uNublado, uFesta, uTempo, uRelampago;
      void main(){ float y = clamp(vP.y,-0.1,1.0);
        vec3 alto = vec3(0.1,0.32,0.82), medio = vec3(0.3,0.58,0.98), baixo = vec3(0.72,0.86,1.0);
        vec3 c = mix(baixo, medio, smoothstep(0.0,0.2,y)); c = mix(c, alto, smoothstep(0.18,0.7,y));
        vec3 nuvem = mix(vec3(0.3,0.33,0.42), vec3(0.14,0.15,0.22), smoothstep(0.0,0.6,y));
        c = mix(c, nuvem, uNublado) + vec3(0.9,0.9,1.0)*uRelampago;
        float f = 0.5+0.5*sin(vP.x*6.0 + uTempo*0.8);
        c += uFesta * 0.12 * mix(vec3(1.0,0.5,0.8), vec3(0.5,0.9,1.0), f);
        gl_FragColor = vec4(c,1.0); }`,
  })));
  const sol = new THREE.Sprite(new THREE.SpriteMaterial({ map: gradienteRadial("rgba(255,250,225,1)", "rgba(255,235,170,.55)"), depthTest: false, depthWrite: false, fog: false, blending: THREE.AdditiveBlending }));
  sol.position.set(-120, 320, -340);
  sol.scale.setScalar(300);
  ceu.add(sol);

  // Nuvens
  const nuvensL: { x: number; y: number; z: number; sx: number; sz: number }[] = [];
  for (let i = 0; i < 34; i++) {
    const x0 = -120 + rnd(i * 7) * 440, z0 = -170 + rnd(i * 3) * 90, y0 = 72 + rnd(i * 2) * 34;
    for (let k = 0; k < 5; k++) nuvensL.push({ x: x0 + rnd(i + k * 3) * 24, y: y0 + rnd(i * k + 3) * 3, z: z0 + rnd(i * 5 + k) * 12, sx: 10 + rnd(k * 9 + i) * 18, sz: 8 + rnd(k + i * 2) * 10 });
  }
  const matNuvem = new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0xc8d4f0 });
  const nuvens = new THREE.InstancedMesh(geo, matNuvem, nuvensL.length);
  raiz.add(nuvens);
  const dummy = new THREE.Object3D();
  const cV = new THREE.Color();

  // Água de dia
  const uAgua = { uTempo: { value: 0 }, uLuz: { value: 1 } };
  const agua = new THREE.Mesh(new THREE.PlaneGeometry(30, 80), new THREE.ShaderMaterial({
    uniforms: uAgua, transparent: true,
    vertexShader: "varying vec3 vW; void main(){ vec4 w = modelMatrix*vec4(position,1.0); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }",
    fragmentShader: `varying vec3 vW; uniform float uTempo, uLuz;
      float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
      void main(){ vec2 c = floor(vW.xz*2.0); float t = floor(uTempo*5.0)/5.0;
        float o = sin(c.x*0.7+t*1.6)+sin(c.y*0.9-t*1.3)+sin((c.x+c.y)*0.33+t);
        vec3 cor = mix(vec3(0.05,0.4,0.72), vec3(0.2,0.72,0.98), 0.5+0.17*o);
        cor += vec3(1.1)*step(0.992, h(c+floor(uTempo*4.0)));
        gl_FragColor = vec4(cor*uLuz,0.94); }`,
  }));
  agua.rotation.x = -Math.PI / 2;
  agua.position.set(LAGO.x, LAGO.nivel, -4);
  raiz.add(agua);

  // Vitória-régia e poça
  const folhaLago = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, 0.12, 8), new THREE.MeshLambertMaterial({ color: 0x4fce6b }));
  folhaLago.position.set(BUBU_LAGOA, LAGO.nivel + 0.04, 0);
  raiz.add(folhaLago);
  for (const [x, z, sx, sz] of [[108, 1.5, 5, 3], [104, -3.5, 3, 2], [96, 3, 3, 2.4], [24, 2.5, 3.4, 2], [14, 3, 2.4, 1.6]]) {
    const p = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color: 0x5cb8f5, emissive: 0x2a6db0 }));
    p.scale.set(sx, 0.05, sz);
    p.position.set(x, altura(Math.round(x), Math.round(z)) + 0.03, z);
    raiz.add(p);
  }

  // ---------- Arco-íris de blocos ----------
  const matArco = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const ladoArco = 2.2;
  const vox: { x: number; y: number; c: number; a: number }[][] = [[], [], [], [], [], []];
  ARCO.r.forEach((r, i) => {
    const passo = ladoArco / r;
    for (let a = 0; a <= Math.PI; a += passo) {
      const dentro = Math.abs(a - anguloVao[i]) < LARGURA_VAO;
      const grupo = dentro ? i : 5;
      vox[grupo].push({ x: Math.cos(a) * r, y: Math.sin(a) * r, c: i, a });
    }
  });
  const arcos = vox.map((lista) => {
    const im = new THREE.InstancedMesh(geo, matArco, lista.length);
    lista.forEach((v, k) => {
      dummy.position.set(ARCO.x + v.x, ARCO.y + v.y, ARCO.z);
      dummy.rotation.set(0, 0, v.a);
      dummy.scale.set(ladoArco, ladoArco * 1.02, 3);
      dummy.updateMatrix();
      im.setMatrixAt(k, dummy.matrix);
      im.setColorAt(k, cV.set(CORES_ARCO[v.c]).multiplyScalar(0.88 + rnd(k * 3.1 + v.c) * 0.2));
    });
    im.frustumCulled = false;
    raiz.add(im);
    return im;
  });
  // ---------- Blocos coloridos ----------
  const blocos = CORES_ARCO.map((c) => {
    const g = new THREE.Group();
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(1.15) }));
    g.add(m);
    for (const [x, y, s] of [[-0.25, 0.25, 0.3], [0.2, -0.2, 0.2]] as const) {
      const d = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: new THREE.Color(c).lerp(new THREE.Color(0xffffff), 0.55) }));
      d.scale.set(s, s, 0.04);
      d.position.set(x, y, 0.5);
      g.add(d);
    }
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: gradienteRadial("rgba(255,255,255,.85)", `#${new THREE.Color(c).getHexString()}55`), blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
    halo.scale.setScalar(3.2);
    g.add(halo);
    raiz.add(g);
    return g;
  });
  // Escada da árvore e torre do morro
  const pilha = [0, 1, 2].map((i) => {
    const b = new THREE.Mesh(geo, tipos.grama);
    b.scale.set(2, 1, 2);
    b.position.set(127.4, altura(127, -2) + 0.5 + i, -2);
    raiz.add(b);
    return b;
  });
  const torre = [0, 1, 2].map((i) => {
    const b = new THREE.Mesh(geo, tipos.tabua);
    b.scale.set(2.4, 1, 2.4);
    b.position.set(TORRE.x, TOPO_Y + 0.5 + i, TORRE.z);
    raiz.add(b);
    return b;
  });

  // ---------- Personagens ----------
  const lumi = criarLumi();
  raiz.add(lumi.raiz);
  const bubu = criarBubu();
  bubu.raiz.scale.setScalar(1.22);
  raiz.add(bubu.raiz);
  const sombras = [0, 1].map(() => {
    const s = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 1.5), new THREE.MeshBasicMaterial({ color: 0x0b3d33, transparent: true, opacity: 0.32, depthWrite: false }));
    s.rotation.x = -Math.PI / 2;
    raiz.add(s);
    return s;
  });

  // ---------- Partículas ----------
  const chuvaM = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: 0xbcd4ff, transparent: true, opacity: 0.55 }), 650);
  chuvaM.frustumCulled = false;
  raiz.add(chuvaM);
  const fagulhas = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: 0xffffff }), 1500);
  fagulhas.frustumCulled = false;
  raiz.add(fagulhas);
  const borboletas = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: 0xffffff }), 120);
  borboletas.frustumCulled = false;
  raiz.add(borboletas);
  const confete = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: 0xffffff }), 420);
  confete.frustumCulled = false;
  raiz.add(confete);
  const pista = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: 0xffffff }), 56);
  pista.frustumCulled = false;
  raiz.add(pista);

  type Ex = { t: number; p: [number, number, number]; n: number; v: number; vida: number; cor: number[]; g: number; s: number };
  const expl: Ex[] = [];
  CORES_ARCO.forEach((c, i) => {
    expl.push({ t: quebraEm() + i * 0.55 + 2.3, p: [[22.4, 5, -0.6], [33.4, 5, -0.6], [BUBU_LAGOA, 4, 0], [107.2, 5, -0.6], ROXO_LOC][i] as [number, number, number], n: 60, v: 9, vida: 1.3, cor: [c, 0xffffff], g: 8, s: 0.26 });
    expl.push({ t: quebraEm() + i * 0.55, p: vaoPos(i), n: 70, v: 14, vida: 1.6, cor: [c], g: 7, s: 0.5 });
    expl.push({ t: pegaEm(i), p: [0, 0, 0], n: 40, v: 7, vida: 0.9, cor: [c, 0xffffff], g: 6, s: 0.18 }); // posição definida ao vivo
    expl.push({ t: preencheEm(i), p: vaoPos(i), n: 110, v: 18, vida: 1.7, cor: [c, 0xffffff], g: 5, s: 0.6 });
  });
  expl.push({ t: J_LAGOA + 0.7, p: [53, 5, 0], n: 26, v: 6, vida: 0.7, cor: [0xffffff, 0x9fdcff], g: 9, s: 0.16 });
  expl.push({ t: J_LAGOA, p: [BUBU_LAGOA, 4, 0], n: 44, v: 7, vida: 0.9, cor: [0x9fdcff, 0xffffff], g: 9, s: 0.2 });
  const fim = C("musica_cores");
  for (let b = 0; b < 72; b += 2) {
    const i = b / 2;
    expl.push({ t: fim.de + fim.abre! + b * BATIDA, p: [TOPO_X - 30 + rnd(i * 3.3) * 60, 37 + rnd(i * 5.1) * 11, -22 - rnd(i * 2.2) * 12], n: 70, v: 16 + rnd(i) * 8, vida: 1.5, cor: [[CORES_ARCO[i % 5], 0xffffff]][0], g: 4, s: 0.55 });
  }

  const atualizar = (t: number, camera: THREE.Camera) => {
    const nub = nublado(t);
    const rel = relampago(t);
    const completo = arcoCompleto(t);
    const luz = 1 - 0.52 * nub + rel * 0.8;
    cena.hemi.intensity = 1.75 * luz;
    cena.lua.intensity = 1.45 * luz * (1 - 0.6 * nub);
    uCeu.uNublado.value = nub;
    uCeu.uRelampago.value = rel;
    uCeu.uFesta.value = completo;
    uCeu.uTempo.value = t;
    uAgua.uTempo.value = t;
    uAgua.uLuz.value = 1 - 0.45 * nub;
    ceu.position.copy(camera.position);
    (sol.material as THREE.SpriteMaterial).opacity = 1 - nub;
    matNuvem.color.setScalar(1 - 0.55 * nub);
    matNuvem.emissive.setRGB(0.42 - 0.3 * nub, 0.46 - 0.33 * nub, 0.56 - 0.4 * nub);

    nuvensL.forEach((n, i) => {
      dummy.position.set(n.x + t * 0.6, n.y - nub * 22, n.z + nub * 50);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(n.sx, 3.4, n.sz);
      dummy.updateMatrix();
      nuvens.setMatrixAt(i, dummy.matrix);
    });
    nuvens.instanceMatrix.needsUpdate = true;

    // Arco-íris: só aparece depois da chuva
    const apar = liso(t, F("chuva", 1) + 1.4, F("chuva", 1) + 3.4);
    const antes = t < C("chuva").de ? 1 : apar;
    const qb = quebraEm();
    arcos.forEach((a, i) => {
      a.visible = antes > 0.01 && (i === 5 || t < qb + i * 0.55 || t >= preencheEm(i));
    });
    const pulso = completo * (0.35 + 0.25 * Math.sin(t * 3));
    matArco.color.setScalar((0.25 + 0.75 * antes) * (1 + pulso));
    const trem = ventania(t) * Math.sin(t * 26) * 0.35;
    arcos.forEach((a) => a.position.set(trem, antes < 1 ? (1 - antes) * -6 : 0, 0));

    // Blocos
    CORES_ARCO.forEach((_, i) => {
      const e = blocoEstado(i, t);
      const g = blocos[i];
      g.visible = e.v;
      if (e.v) {
        g.position.set(e.p[0], e.p[1], e.p[2]);
        g.rotation.set(Math.sin(t * 0.8 + i) * 0.3, t * 1.1 + i, 0);
        g.scale.setScalar(e.s);
      }
    });
    pilha.forEach((b, i) => {
      const a = F("arvore", 2) + 0.9 * (i + 1) - 0.2;
      b.visible = t >= a && t < C("topo").de;
      b.position.y = altura(127, -2) + 0.5 + i + (1 - liso(t, a, a + 0.2)) * 2.5;
    });
    torre.forEach((b, i) => {
      const a = F("topo", 6) + 0.4 + i * 0.6 - 0.18;
      b.visible = t >= a;
      b.position.y = TOPO_Y + 0.5 + i + (1 - liso(t, a, a + 0.18)) * 3;
    });

    // Lumi
    const [x, y] = lumiPos(t);
    const v = velocidade(t);
    const dan = emMusica(t);
    const m = musicaEm(t);
    const anda = m?.id === "musica_pula";
    const bt = batidaDe(t);
    const fL = falando("L", t);
    const fB = falando("B", t);
    const giro = !anda && dan > 0.5 ? liso((bt % 16) / 16, 0.9, 1) * Math.PI * 2 : 0;
    const viraAoBubu = janela(t, F("lagoa", 3), F("lagoa", 3) + 0.5, C("lagoa").ate - 2, C("lagoa").ate - 1);
    lumi.raiz.position.set(x, y, 0);
    lumi.raiz.rotation.y = liso(v, 0.2, 1.4) * 1.05 + giro + (dan > 0 && !anda ? Math.sin(bt * Math.PI * 0.5) * 0.3 * dan : 0) + viraAoBubu * 0.6;
    const k = Math.floor(t / 3.1);
    const pis = Math.exp(-(((t - (k * 3.1 + rnd(k) * 2.4 + 0.3)) / 0.055) ** 2));
    const triste = janela(t, F("arvore", 3) - 0.2, F("arvore", 3) + 0.2, F("arvore", 5), F("arvore", 5) + 0.4) + janela(t, F("chuva", 5) - 0.1, F("chuva", 5) + 0.2, F("chuva", 7) - 0.3, F("chuva", 7));
    const alegria = Math.max(dan, janela(t, F("chuva", 2), F("chuva", 2) + 0.3, F("chuva", 4), F("chuva", 4) + 0.5), janela(t, F("busca", 1), F("busca", 1) + 0.2, FA("busca", 2), FA("busca", 2) + 0.2), janela(t, F("busca", 4), F("busca", 4) + 0.2, FA("busca", 5), FA("busca", 5) + 0.2), janela(t, F("lagoa", 4), F("lagoa", 4) + 0.2, FA("lagoa", 6), FA("lagoa", 6) + 0.2), janela(t, F("lagoa", 9), F("lagoa", 9) + 0.2, C("lagoa").ate, C("lagoa").ate + 0.2), janela(t, F("topo", 10), F("topo", 10) + 0.5, 1e4, 1e4 + 1), janela(t, F("floresta", 1), F("floresta", 1) + 0.2, FA("floresta", 2), FA("floresta", 2) + 0.2), janela(t, FA("arvore", 8), FA("arvore", 8) + 0.2, C("arvore").ate, C("arvore").ate + 0.2));
    const olhaCima = Math.min(1, janela(t, F("chuva", 2) - 0.3, F("chuva", 2), F("chuva", 7), F("chuva", 7) + 0.3) + janela(t, F("arvore", 0) + 4, F("arvore", 0) + 4.5, F("arvore", 3), F("arvore", 3) + 0.3) + janela(t, F("arvore", 7), F("arvore", 7) + 0.4, F("arvore", 9), F("arvore", 9) + 0.4) + janela(t, F("topo", 1) - 0.5, F("topo", 1), F("topo", 5), F("topo", 5) + 0.4) + janela(t, F("topo", 8), F("topo", 8) + 0.4, F("topo", 11), F("topo", 11) + 0.4));
    const aceno = Math.max(janela(t, F("chuva", 2) - 0.1, F("chuva", 2) + 0.2, F("chuva", 2) + 1.5, F("chuva", 2) + 1.9), janela(t, C("tchau").de, C("tchau").de + 0.4, C("tchau").ate + 9, C("tchau").ate + 10), janela(t, F("topo", 1), F("topo", 1) + 0.15, F("topo", 1) + 1, F("topo", 1) + 1.2), janela(t, F("topo", 3), F("topo", 3) + 0.15, F("topo", 3) + 1, F("topo", 3) + 1.2), janela(t, F("lagoa", 4), F("lagoa", 4) + 0.2, F("lagoa", 4) + 1.2, F("lagoa", 4) + 1.5));
    lumi.aplicar({
      t, fase: x * 1.55, andar: liso(v, 0.15, 0.9), danca: anda ? dan * 0.25 : dan, batida: bt, fala: fL * (1 - dan), boca: bocaLumi(t), ergue: janela(t, F("arvore", 6), F("arvore", 6) + 0.3, FA("arvore", 8), FA("arvore", 8) + 0.5) * 0.95,
      aceno, piscar: pis, medo: 0, triste: Math.min(1, triste), alegria: Math.min(1, alegria), pitch: -0.34 * olhaCima, olhaX: fL ? 0 : Math.sin(t * 0.37) * 0.35, olhaY: olhaCima, luz: 0, salto: 0,
    });
    sombras[0].position.set(x, altura(Math.round(x), 0) + 0.03, 0);

    // Bubu
    const bp = bubuPos(t);
    const visivel = bubuVisivel(t);
    bubu.raiz.visible = visivel;
    const noArvore = t >= J_ARVORE && t < POUSO_ARVORE;
    const noArco = t >= J_ARCO && t < POUSO_ARCO;
    const hopLagoa = t >= J_LAGOA && t < J_LAGOA + 0.7;
    const noAr = noArvore || noArco || hopLagoa;
    bubu.raiz.position.set(bp[0], bp[1], bp[2]);
    const abre = liso(t, F("lagoa", 2) + 1.2, F("lagoa", 2) + 1.7);
    const encolhido = t < 5 ? 0 : 1 - liso(t, F("lagoa", 2) + 1.7, F("lagoa", 2) + 3.1);
    const dBubu = m && m.id !== "musica_tema" ? dan : 0;
    const altoSobre = bp[1] - altura(Math.round(bp[0]), Math.round(bp[2]));
    const tristeB = janela(t, F("lagoa", 7), F("lagoa", 7) + 0.3, F("lagoa", 9) + 1, F("lagoa", 9) + 1.5) + janela(t, F("arvore", 4), F("arvore", 4) + 0.3, F("arvore", 5), F("arvore", 5) + 0.3) * 0.5;
    const alegB = Math.max(dBubu, janela(t, F("lagoa", 10), F("lagoa", 10) + 0.2, C("lagoa").ate, C("lagoa").ate + 0.2), janela(t, F("arvore", 9), F("arvore", 9) + 0.2, C("arvore").ate, C("arvore").ate + 0.2), janela(t, F("topo", 10), F("topo", 10) + 0.4, 1e4, 1e4 + 1));
    const k2 = Math.floor((t + 1.3) / 2.7);
    const pisB = Math.exp(-(((t + 1.3 - (k2 * 2.7 + rnd(k2 + 9) * 2)) / 0.055) ** 2));
    bubu.raiz.rotation.y = (t < C("musica_pula").de ? -0.55 * viraAoBubu : 0) + (dBubu > 0 && t >= C("musica_cores").de ? 0.12 : 0) + liso(velocidade(t - 0.3), 0.2, 1.4) * 0.5 + (noArco ? -0.9 : 0);
    bubu.aplicar({
      t, boca: Math.max(bocaBubu(t), noAr ? 0.3 : 0, abre > 0 && abre < 1 ? 0 : 0), piscar: pisB, encolhido, triste: Math.min(1, tristeB), alegria: Math.min(1, alegB), estica: noAr ? 1 : liso(altoSobre, 0.3, 1.2) * 0.35, danca: dBubu, batida: bt, olhaX: fB ? 0 : Math.sin(t * 0.5) * 0.4,
    });
    sombras[1].visible = visivel && !(bp[0] > 50 && bp[0] < 74);
    sombras[1].position.set(bp[0], altura(Math.round(bp[0]), Math.round(bp[2])) + 0.03, bp[2]);
    sombras[1].material.opacity = 0.32 * Math.max(0.15, 1 - altoSobre * 0.12);
    void PICO_ARCO; void PICO_ARVORE; void SOBE_TORRE;

    // Chuva caindo em volta da câmera
    const ch = chuva(t);
    for (let i = 0; i < 650; i++) {
      if (ch < 0.01) { dummy.scale.setScalar(0); dummy.updateMatrix(); chuvaM.setMatrixAt(i, dummy.matrix); continue; }
      const q = (t * (20 + rnd(i) * 8) + rnd(i * 3.7) * 40) % 40;
      const px = camera.position.x - 26 + rnd(i * 1.9) * 52, pz = camera.position.z - 42 + rnd(i * 5.3) * 46;
      dummy.position.set(px + q * 0.08, camera.position.y + 22 - q, pz);
      dummy.rotation.set(0, 0, 0.08);
      dummy.scale.set(0.05, 0.9, 0.05);
      dummy.updateMatrix();
      chuvaM.setMatrixAt(i, dummy.matrix);
    }
    chuvaM.instanceMatrix.needsUpdate = true;

    // Borboletas
    const coresB = [0xff74c6, 0xffe26a, 0x46e6ff, 0xff9c4a];
    for (let i = 0; i < 60; i++) {
      const bx = -30 + rnd(i * 3.3 + 1) * 230, bz = -14 + rnd(i * 4.9 + 1) * 11;
      const px = bx + Math.sin(t * 0.3 + i) * 5, pz = bz + Math.cos(t * 0.25 + i * 2) * 3;
      const py = altura(Math.round(px), Math.round(pz)) + 1.4 + rnd(i * 2.7) * 3 + Math.sin(t * 1.6 + i) * 0.5;
      const asa = Math.sin(t * 14 + i) * 0.9;
      const vis = nub < 0.2 ? 1 : 0;
      for (const lado of [-1, 1]) {
        dummy.position.set(px + lado * 0.16 * Math.cos(asa), py + 0.16 * Math.abs(Math.sin(asa)), pz);
        dummy.rotation.set(0, Math.sin(t * 0.3 + i), lado * asa);
        dummy.scale.set(0.32 * vis, 0.03 * vis, 0.26 * vis);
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
    const faisca = (px: number, py: number, pz: number, s: number, cor: number, br = 1.3) => {
      if (nf >= 1500) return;
      dummy.position.set(px, py, pz);
      dummy.rotation.set(px, py, 0);
      dummy.scale.setScalar(s);
      dummy.updateMatrix();
      fagulhas.setMatrixAt(nf, dummy.matrix);
      fagulhas.setColorAt(nf, cV.set(cor).multiplyScalar(br));
      nf++;
    };
    // Rastro e brilho dos blocos
    CORES_ARCO.forEach((c, i) => {
      const e = blocoEstado(i, t);
      if (!e.v) return;
      for (let j = 0; j < 8; j++) {
        const fs = (t * 0.7 + rnd(j + i * 9)) % 1;
        const a = j * 2.4 + Math.floor(t * 0.7 + rnd(j + i * 9)) * 1.7;
        faisca(e.p[0] + Math.cos(a) * (0.6 + fs) * e.s * 0.6, e.p[1] - 0.2 + fs * 1.6 * e.s * 0.6, e.p[2] + Math.sin(a) * (0.6 + fs) * e.s * 0.6, 0.11 * (1 - fs), j % 2 ? 0xffffff : c);
      }
      const voa = (t > BLOCOS[i].q && t < BLOCOS[i].q + 2.3) || (i < 4 && t > F("topo", i + 1) && t < preencheEm(i));
      if (voa) for (let j = 0; j < 30; j++) {
        const p = blocoEstado(i, t - j * 0.03).p;
        faisca(p[0] + (rnd(j * 3 + t) - 0.5), p[1] + (rnd(j * 5 + t) - 0.5), p[2], 0.34 * (1 - j / 30), j % 3 ? c : 0xffffff);
      }
    });
    // Rastro do Bubu nos pulos grandes
    if (noArvore || noArco) for (let j = 0; j < 44; j++) {
      const p = bubuPos(t - j * 0.03);
      faisca(p[0] + (rnd(j * 7 + t * 3) - 0.5) * 1.3, p[1] + 0.5 + (rnd(j * 3 + t * 3) - 0.5) * 1.3, p[2], 0.3 * (1 - j / 44), CORES_ARCO[j % 5]);
    }
    for (const ex of expl) {
      const d = t - ex.t;
      if (d < 0 || d > ex.vida) continue;
      const ao = ex.p[0] === 0 && ex.p[1] === 0 ? lumiPos(t) : null;
      for (let i = 0; i < ex.n; i++) {
        const sd = ex.t * 13 + i;
        const a1 = rnd(sd) * Math.PI * 2, u = rnd(sd + 3) * 2 - 1, r1 = Math.sqrt(1 - u * u), vv = ex.v * (0.5 + rnd(sd + 7) * 0.6);
        const am = (1 - Math.exp(-d * 2.4)) / 2.4;
        const bx = ao ? ao[0] + 2 : ex.p[0], by = ao ? ao[1] + 1.2 : ex.p[1], bz = ao ? ao[2] : ex.p[2];
        faisca(bx + Math.cos(a1) * r1 * vv * am, by + u * vv * am - 0.5 * ex.g * d * d, bz + Math.sin(a1) * r1 * vv * am, ex.s * (1 - d / ex.vida), ex.cor[i % ex.cor.length]);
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

    // Confete depois que o arco-íris acende
    for (let i = 0; i < 420; i++) {
      if (completo <= 0.01) { dummy.scale.setScalar(0); dummy.updateMatrix(); confete.setMatrixAt(i, dummy.matrix); continue; }
      const q = (t * (3.6 + rnd(i) * 2.4) + rnd(i * 3.7) * 34) % 34;
      dummy.position.set(TOPO_X - 34 + rnd(i * 1.9) * 68 + Math.sin(t + i) * 0.6, TOPO_Y + 28 - q, -26 + rnd(i * 5.3) * 26);
      dummy.rotation.set(t * 2 + i, t * 3 + i * 2, 0);
      dummy.scale.set(0.3, 0.3, 0.05);
      dummy.updateMatrix();
      confete.setMatrixAt(i, dummy.matrix);
      confete.setColorAt(i, cV.set(CORES_ARCO[i % 5]));
    }
    confete.instanceMatrix.needsUpdate = true;
    if (confete.instanceColor) confete.instanceColor.needsUpdate = true;

    // Pista de dança
    const usaP = m && m.id !== "musica_pula" ? dan : 0;
    const cen = m?.id === "musica_tema" ? 0 : TOPO_X;
    const yb = altura(Math.round(cen), 0);
    for (let i = 0; i < 56; i++) {
      const anel = i < 22 ? 7 : 10;
      const n = i < 22 ? 22 : 34;
      const a = ((i < 22 ? i : i - 22) / n) * Math.PI * 2;
      const onda = Math.max(0, Math.sin((bt * Math.PI) / 2 + a * 3 + (i < 22 ? 0 : 1)));
      dummy.position.set(Math.round(cen + Math.cos(a) * anel), yb + 0.5 - 1.1 + usaP * (0.5 + onda), Math.round(Math.sin(a) * anel));
      dummy.rotation.set(0, 0, 0);
      dummy.scale.setScalar(usaP > 0.01 ? 0.8 : 0);
      dummy.updateMatrix();
      pista.setMatrixAt(i, dummy.matrix);
      pista.setColorAt(i, cV.set(CORES_ARCO[i % 5]).multiplyScalar(0.7 + onda * 0.6));
    }
    pista.instanceMatrix.needsUpdate = true;
    pista.instanceColor!.needsUpdate = true;
  };
  return { raiz, atualizar, extras: { pista, fagulhas, torre, lumi: lumi.raiz, bubu: bubu.raiz, lumiA: lumi, bubuA: bubu, blocos } };
};
