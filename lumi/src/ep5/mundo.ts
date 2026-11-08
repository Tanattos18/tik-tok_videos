import * as THREE from "three";
import { janela } from "../mat";
import { emMusica as emMusica2 } from "./tempo";
import { altura, LAGO } from "../tempo";
import { criarBubu } from "../ep2/bubu";
import { construirCenario, gradienteRadial, rnd } from "../ep2/cenario";
import { criarTuca } from "../ep3/tuca";
import { ELOA, LUMI, MIGUEL, criarPessoa } from "../turma/pessoa";
import { C, CENTRO, DANCA1, DANCA2, F, MF, SOLTA2, batidaDe, boca, bubuNoAr, bubuPos, bubuVisivel, congelado, congeladoMusica, dancaDe, falando, gestos, musicaEm, pos, ultimaEstatua } from "./tempo";

const PALETA = [0xff5a4a, 0xffc928, 0x3fdc66, 0x46a6ff, 0xb566ff, 0xff74b8];

export const construirMundo = () => {
  const { raiz, cena, geo } = construirCenario();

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
  const cx = CENTRO, cy = 4;
  [DANCA1[1], DANCA2[1]].forEach((a) => expl.push({ t: a, p: [cx, cy + 3, 0], n: 70, v: 10, vida: 1.1, cor: [0x9fe8ff, 0xffffff], g: 3, s: 0.22 }));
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

    // Personagens
    const dan = dancaDe(t);
    const m = musicaEm(t);
    const cm = m ? congeladoMusica(t) : 0;
    const ult = ultimaEstatua(t);
    const bt = cm > 0.5 && ult !== null ? batidaDe(ult) : batidaDe(t);
    const g = m ? gestos(t) : { palmas: 0, pe: 0, gira: 0 };
    const piscar = (o: number) => Math.exp(-(((t + o - (Math.floor((t + o) / 3.1) * 3.1 + rnd(Math.floor((t + o) / 3.1) + o) * 2.4 + 0.3)) / 0.055) ** 2));
    const trio = [["L", lumi, 0], ["E", eloa, 1.1], ["M", miguel, 2.3]] as const;
    trio.forEach(([q, p, o], i) => {
      const [x, y, z] = pos(q, t);
      p.raiz.position.set(x, y, z);
      const fl = falando(q, t);
      const cg = congelado(q, t);
      const btq = cg > 0.5 ? batidaDe(Math.min(DANCA1[1], t)) + i * 0.3 : bt + (cm > 0.5 ? i * 0.3 : 0);
      const riso = q === "E" ? janela(t, F("rodada", 5), F("rodada", 5) + 0.2, F("rodada", 7), F("rodada", 7) + 0.3) + janela(t, F("bubu", 5), F("bubu", 5) + 0.2, F("bubu", 7), F("bubu", 7) + 0.3) : janela(t, F("bubu", 6), F("bubu", 6) + 0.2, F("bubu", 7), F("bubu", 7) + 0.3);
      const alegria = Math.max(dan, Math.min(1, riso), janela(t, F("convite", 3), F("convite", 3) + 0.3, F("convite", 7) + 1, F("convite", 7) + 1.5), janela(t, F("licao", 2), F("licao", 2) + 0.2, 1e4, 1e4 + 1));
      const tedio = janela(t, F("convite", 0) + 1, F("convite", 0) + 1.5, F("convite", 3), F("convite", 3) + 0.4) * (q === "L" ? 0.3 : 1);
      const olhaBubu = janela(t, F("bubu", 0), F("bubu", 0) + 0.5, F("bubu", 2), F("bubu", 2) + 0.3) + janela(t, F("bubu", 3), F("bubu", 3) + 0.3, F("bubu", 6), F("bubu", 6) + 0.4);
      const tchau = janela(t, C("tchau").de, C("tchau").de + 0.4, 1e4, 1e4 + 1);
      const voltaE = q === "E" ? 0.25 : q === "M" ? -0.25 : 0;
      p.raiz.rotation.y = (m || dan > 0.05 ? Math.sin(btq * Math.PI * 0.5 + i) * 0.25 * dan + (cm > 0.5 ? 0 : g.gira) : voltaE) + olhaBubu * (q === "E" ? 0.9 : 0.6);
      const congelaPose = cg > 0.5;
      const poseEspecial = congelaPose && t < SOLTA2 - 2 && t > DANCA1[1] && t < DANCA2[0];
      p.aplicar({
        t: congelaPose ? Math.min(DANCA1[1], t) : t, fase: 0, andar: 0, danca: congelaPose ? 1 : dan, batida: congelaPose && poseEspecial && q === "L" ? 0.25 : btq, fala: fl * (1 - dan), boca: congelaPose ? 0 : boca[q](t), ergue: 0,
        aceno: tchau, piscar: congelaPose ? 0 : piscar(o) + Math.min(1, riso) * 0.5 * (0.5 + 0.5 * Math.sin(t * 20)), medo: 0, triste: tedio * 0.4, alegria: Math.min(1, alegria) * (1 - tedio), pitch: tedio * 0.15 - olhaBubu * 0.12 * (bubuNoAr(t) ? 2 : 0), olhaX: fl ? 0 : olhaBubu * 0.8 + Math.sin(t * 0.37 + i) * 0.3 * (1 - olhaBubu), olhaY: bubuNoAr(t) ? olhaBubu : 0,
        luz: 0, salto: 0, palmas: g.palmas * (1 - cm), pe: poseEspecial && q === "L" ? 1 : g.pe * (1 - cm), maos: poseEspecial && q === "M" ? 1 : 0, careta: poseEspecial && q === "E" && t < F("rodada", 5) ? 1 : 0,
      });
      sombras[i].position.set(x, altura(Math.round(x), Math.round(z)) + 0.04, z);
    });
    // Bubu entra na segunda rodada e congela no ar; Tuca só dança no final
    const bv = bubuVisivel(t);
    bubu.raiz.visible = bv;
    if (bv) {
      const bp = bubuPos(t);
      bubu.raiz.position.set(bp[0], bp[1], bp[2]);
      bubu.raiz.rotation.y = -0.35;
      const noAr = bubuNoAr(t);
      bubu.aplicar({ t, boca: Math.max(boca.B(t), noAr ? 0.35 : 0), piscar: noAr ? 0 : piscar(4), encolhido: 0, triste: 0, alegria: 1, estica: noAr ? 1 : 0.2, danca: congelado("B", t) > 0.5 ? 0 : dan, batida: bt, olhaX: 0 });
    }
    const naFesta = t >= C(MF).de;
    tuca.raiz.visible = naFesta;
    if (naFesta) {
      tuca.raiz.position.set(CENTRO - 6.6, 4, 0.6);
      tuca.raiz.rotation.y = 0.4;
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
    const usaP = m ? emMusica2(t) : 0;
    const cen = CENTRO;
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
  return { raiz, atualizar, extras: { lumi, eloa, miguel, bubu, tuca, pista, fagulhas, confete } };
};
