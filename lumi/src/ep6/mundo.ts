import * as THREE from "three";
import { janela, liso } from "../mat";
import { altura, LAGO } from "../tempo";
import { construirCenario, gradienteRadial, rnd, textura } from "../ep2/cenario";
import { ELOA, LUMI, MIGUEL, criarPessoa } from "../turma/pessoa";
import { BARRACA, C, ESTACAS, F, FOGO, LANTERNA, MF, MONTA, batidaDe, boca, deitado, dentro, emMusica, escuridao, falando, fogo, musicaEm, pos, vagalumesAtivos } from "./tempo";

// Noite de acampamento no quintal da Lumi: céu estrelado, lua, fogueira, barraca e vagalumes
export const construirMundo = () => {
  const { raiz, cena, geo, tipos } = construirCenario({ livre: [[-2, 12, -9, 6]] });
  cena.hemi.color.set(0x9fb4ff);
  cena.hemi.groundColor.set(0x35506a);
  cena.lua.color.set(0xc4d2ff);
  (tipos.longe as THREE.MeshBasicMaterial).color.setRGB(0.08, 0.08, 0.24);

  // ---------- Céu de noite ----------
  const ceu = new THREE.Group();
  ceu.renderOrder = -10;
  raiz.add(ceu);
  const uCeu = { uTempo: { value: 0 }, uBrilho: { value: 1 } };
  ceu.add(new THREE.Mesh(new THREE.SphereGeometry(600, 32, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, depthTest: false, fog: false, uniforms: uCeu,
    vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
    fragmentShader: `varying vec3 vP; uniform float uTempo, uBrilho;
      void main(){ float y = clamp(vP.y,-0.1,1.0);
        vec3 alto = vec3(0.02,0.028,0.13), medio = vec3(0.06,0.05,0.25), baixo = vec3(0.2,0.12,0.4);
        vec3 c = mix(baixo, medio, smoothstep(0.0,0.22,y)); c = mix(c, alto, smoothstep(0.2,0.75,y)); c *= 0.6 + 0.4*uBrilho;
        gl_FragColor = vec4(c,1.0); }`,
  })));
  const nE = 1600;
  const pE = new Float32Array(nE * 3), sE = new Float32Array(nE);
  for (let i = 0; i < nE; i++) {
    const a = rnd(i * 1.3) * Math.PI * 2, v = 0.04 + rnd(i * 2.9) * 0.96, r = Math.sqrt(1 - v * v);
    pE.set([Math.cos(a) * r * 500, v * 500, Math.sin(a) * r * 500], i * 3);
    sE[i] = rnd(i * 4.4);
  }
  const gE = new THREE.BufferGeometry();
  gE.setAttribute("position", new THREE.BufferAttribute(pE, 3));
  gE.setAttribute("aS", new THREE.BufferAttribute(sE, 1));
  ceu.add(new THREE.Points(gE, new THREE.ShaderMaterial({
    depthWrite: false, depthTest: false, transparent: true, blending: THREE.AdditiveBlending, uniforms: uCeu,
    vertexShader: "attribute float aS; varying float vB; uniform float uTempo; void main(){ vB = (0.45+0.55*sin(uTempo*(1.0+aS*2.6)+aS*50.0))*(0.5+aS); gl_PointSize = 2.0 + aS*aS*4.5; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }",
    fragmentShader: "varying float vB; void main(){ gl_FragColor = vec4(vec3(1.5,1.5,1.9)*vB, 1.0); }",
  })));
  const texLua = textura((put) => {
    for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) {
      const d = Math.hypot(x - 15.5, y - 15.5);
      if (d > 15) continue;
      const cr = Math.hypot(x - 10, y - 12) < 3.2 || Math.hypot(x - 20, y - 20) < 4 || Math.hypot(x - 21, y - 9) < 2.2;
      put(x, y, cr ? "#cfd2ea" : "#fbf6df");
    }
  }, 32);
  texLua.minFilter = THREE.NearestFilter;
  const lua = new THREE.Sprite(new THREE.SpriteMaterial({ map: texLua, depthWrite: false, fog: false, color: new THREE.Color(1.35, 1.35, 1.3) }));
  lua.position.set(-150, 230, -360);
  lua.scale.setScalar(80);
  ceu.add(lua);
  const haloLua = new THREE.Sprite(new THREE.SpriteMaterial({ map: gradienteRadial("rgba(190,200,255,.5)", "rgba(120,130,255,.12)"), depthWrite: false, fog: false, blending: THREE.AdditiveBlending }));
  haloLua.position.copy(lua.position);
  haloLua.scale.setScalar(360);
  ceu.add(haloLua);
  // Estrelinha que pisca (lembra o EP 01)
  const estrelinha = new THREE.Sprite(new THREE.SpriteMaterial({ map: gradienteRadial("rgba(255,244,190,1)", "rgba(255,220,120,.4)"), depthWrite: false, fog: false, blending: THREE.AdditiveBlending }));
  estrelinha.position.set(60, 260, -380);
  ceu.add(estrelinha);

  const uAgua = { uTempo: { value: 0 } };
  const agua = new THREE.Mesh(new THREE.PlaneGeometry(30, 80), new THREE.ShaderMaterial({
    uniforms: uAgua, transparent: true,
    vertexShader: "varying vec3 vW; void main(){ vec4 w = modelMatrix*vec4(position,1.0); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }",
    fragmentShader: `varying vec3 vW; uniform float uTempo;
      void main(){ vec2 c = floor(vW.xz*2.0); float t = floor(uTempo*5.0)/5.0;
        float o = sin(c.x*0.7+t*1.6)+sin(c.y*0.9-t*1.3);
        vec3 cor = mix(vec3(0.03,0.08,0.3), vec3(0.06,0.2,0.5), 0.5+0.2*o);
        gl_FragColor = vec4(cor,0.93); }`,
  }));
  agua.rotation.x = -Math.PI / 2;
  agua.position.set(LAGO.x, LAGO.nivel, -4);
  raiz.add(agua);

  // ---------- Barraca ----------
  const barraca = new THREE.Group();
  const lona = (cor: number) => new THREE.MeshLambertMaterial({ color: cor, map: (tipos.folha as THREE.MeshLambertMaterial).map, emissive: new THREE.Color(cor).multiplyScalar(0.12) });
  const cores = [0xff8a3c, 0xffc928];
  for (let n = 0; n < 4; n++) for (let dx = -3 + n; dx <= 3 - n; dx++) for (let dz = -2; dz <= 2; dz++) {
    const b = new THREE.Mesh(geo, lona(cores[(n + Math.abs(dx)) % 2]));
    b.position.set(dx, n + 0.5, dz);
    barraca.add(b);
  }
  const portaB = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0x1a0c2a }));
  portaB.scale.set(1.6, 1.8, 0.2);
  portaB.position.set(0, 0.9, 2.45);
  barraca.add(portaB);
  const luzDentro = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: new THREE.Color(1.4, 1.0, 0.45) }));
  luzDentro.scale.set(1.2, 1.2, 0.1);
  luzDentro.position.set(0, 0.9, 2.5);
  barraca.add(luzDentro);
  barraca.position.set(BARRACA.x, altura(Math.round(BARRACA.x), Math.round(BARRACA.z)), BARRACA.z);
  raiz.add(barraca);
  const estacas = [[-3.4, 2.6], [3.4, 2.6], [-3.4, -2.6], [3.4, -2.6]].map(([x, z]) => {
    const e = new THREE.Mesh(geo, tipos.tronco);
    e.scale.set(0.25, 0.9, 0.25);
    e.position.set(BARRACA.x + x, 4.45, BARRACA.z + z);
    raiz.add(e);
    return e;
  });

  // ---------- Fogueira ----------
  const fogueira = new THREE.Group();
  for (let i = 0; i < 4; i++) {
    const lenha = new THREE.Mesh(geo, tipos.tronco);
    lenha.scale.set(1.6, 0.3, 0.3);
    lenha.rotation.y = (i * Math.PI) / 4;
    lenha.position.y = 0.15;
    fogueira.add(lenha);
  }
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1], [0, -1.3], [0, 1.3], [-1.3, 0], [1.3, 0]]) {
    const p = new THREE.Mesh(geo, tipos.pedra);
    p.scale.setScalar(0.5);
    p.position.set(x, 0.25, z);
    fogueira.add(p);
  }
  const chamas = [0, 1, 2, 3, 4].map((i) => {
    const c = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: new THREE.Color([1.3, 1.45, 1.1, 1.5, 1.2][i], [0.55, 0.85, 0.32, 1.05, 0.65][i], 0.12) }));
    fogueira.add(c);
    return c;
  });
  const luzFogo = new THREE.PointLight(0xff9a4a, 30, 22, 1.6);
  luzFogo.position.y = 1.4;
  fogueira.add(luzFogo);
  const haloFogo = new THREE.Sprite(new THREE.SpriteMaterial({ map: gradienteRadial("rgba(255,190,110,.7)", "rgba(255,120,40,.2)"), depthWrite: false, fog: false, blending: THREE.AdditiveBlending }));
  haloFogo.position.y = 1;
  fogueira.add(haloFogo);
  fogueira.position.set(FOGO.x, altura(Math.round(FOGO.x), Math.round(FOGO.z)), FOGO.z);
  raiz.add(fogueira);

  // ---------- Personagens ----------
  const lumi = criarPessoa(LUMI), eloa = criarPessoa(ELOA), miguel = criarPessoa(MIGUEL);
  raiz.add(lumi.raiz, eloa.raiz, miguel.raiz);
  const preenche = new THREE.PointLight(0xc8d4ff, 18, 18, 1.6);
  raiz.add(preenche);

  // ---------- Vagalumes e faíscas ----------
  const matV = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const vaga = new THREE.InstancedMesh(geo, matV, 200);
  vaga.frustumCulled = false;
  raiz.add(vaga);
  const faiscas = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: 0xffffff }), 60);
  faiscas.frustumCulled = false;
  raiz.add(faiscas);
  const dummy = new THREE.Object3D();
  const cV = new THREE.Color();

  const atualizar = (t: number, camera: THREE.Camera) => {
    ceu.position.copy(camera.position);
    uAgua.uTempo.value = t;
    const esc = escuridao(t);
    const brilho = 1 - 0.45 * esc + 0.15 * liso(t, F("medo", 9), F("medo", 10));
    uCeu.uTempo.value = t;
    uCeu.uBrilho.value = brilho;
    cena.hemi.intensity = 1.25 * brilho;
    cena.lua.intensity = 1.1 * brilho;
    const pisca = janela(t, F("estrelas", 4) + 1.2, F("estrelas", 4) + 1.6, F("estrelas", 4) + 2.8, F("estrelas", 4) + 3.4);
    estrelinha.scale.setScalar(22 + 26 * pisca + 4 * Math.sin(t * 2));

    // Barraca e estacas montando
    const sB = t < MONTA[0] ? (t < C("barraca").de ? 1 : 0) : liso(t, MONTA[0], MONTA[1]);
    barraca.scale.set(1, Math.max(0.01, sB), 1);
    barraca.visible = sB > 0.01;
    estacas.forEach((e, i) => { e.visible = t < C("barraca").de || t >= ESTACAS[i]; e.position.y = 4.45 + (1 - liso(t, ESTACAS[i], ESTACAS[i] + 0.3)) * 2; });
    const dd = dentro(t);
    (luzDentro.material as THREE.MeshBasicMaterial).color.setRGB(0.2 + 1.3 * dd, 0.12 + 0.9 * dd, 0.05 + 0.4 * dd);

    // Fogueira
    const f = t < C("barraca").de ? 1 : fogo(t);
    fogueira.visible = f > 0.01;
    chamas.forEach((c, i) => {
      const a = (i / 5) * Math.PI * 2 + t * 0.6;
      const h = (0.5 + 0.5 * Math.abs(Math.sin(t * (5 + i) + i))) * f;
      c.position.set(Math.cos(a) * 0.25, 0.45 + h * 0.6, Math.sin(a) * 0.25);
      c.scale.set(0.42, 0.25 + h, 0.42);
      c.rotation.y = t + i;
    });
    luzFogo.intensity = 22 * f * (0.85 + 0.15 * Math.sin(t * 13));
    haloFogo.scale.setScalar(3.2 * f);
    haloFogo.material.opacity = 0.6;

    // Personagens
    const dan = emMusica(t);
    const bt = batidaDe(t);
    const d = deitado(t);
    const trio = [["L", lumi, 0], ["E", eloa, 1.1], ["M", miguel, 2.3]] as const;
    trio.forEach(([q, p, o], i) => {
      const [x, y, z] = pos(q, t);
      p.raiz.position.set(x, y + d * 0.5, z);
      p.raiz.visible = dd < 0.92;
      // Deitados de costas, olhando o céu
      p.raiz.rotation.set(-d * 1.45, (1 - d) * (q === "E" ? 0.4 : q === "M" ? -0.4 : 0.1), 0);
      const fl = falando(q, t);
      const k = Math.floor((t + o) / 3.4);
      const pisc = Math.exp(-(((t + o - (k * 3.4 + rnd(k + o) * 2.6 + 0.3)) / 0.06) ** 2));
      const medo = q === "M" ? janela(t, F("medo", 1), F("medo", 1) + 0.5, F("medo", 9), F("medo", 11)) : 0;
      const sono = janela(t, F("dormir", 3), F("dormir", 3) + 1, 1e4, 1e4 + 1);
      const alegria = Math.max(dan * 0.6, janela(t, F("barraca", 1), F("barraca", 1) + 0.3, F("barraca", 4), F("barraca", 4) + 0.4), janela(t, F("estrelas", 1), F("estrelas", 1) + 0.3, F("medo", 0), F("medo", 0) + 0.5), janela(t, F("medo", 9), F("medo", 9) + 0.4, F("dormir", 4), F("dormir", 4) + 0.5));
      const ergue = q === "L" ? janela(t, LANTERNA - 0.4, LANTERNA, F("medo", 10), F("medo", 10) + 0.6) : 0;
      p.aplicar({
        t, fase: 0, andar: 0, danca: dan * 0.35 * (1 - d), batida: bt, fala: fl * (1 - d), boca: q === "L" ? boca.L(t) : boca[q](t), ergue,
        aceno: q === "L" ? janela(t, C("tchau").de, C("tchau").de + 0.4, 1e4, 1e4 + 1) : 0, piscar: Math.max(pisc, sono * 0.75), medo, triste: medo * 0.5, alegria: Math.min(1, alegria) * (1 - medo),
        pitch: (q === "M" ? 0 : 0) - 0.2 * janela(t, F("estrelas", 0), F("estrelas", 0) + 1, F("estrelas", 5), F("estrelas", 5) + 1) * (1 - d), olhaX: fl ? 0 : Math.sin(t * 0.3 + i) * 0.3, olhaY: d,
        luz: q === "L" ? 0.3 + 0.9 * liso(t, LANTERNA, LANTERNA + 0.5) * (1 - liso(t, F("dormir", 0), F("dormir", 0) + 2)) : 0, salto: 0,
      });
    });
    const lp = pos("L", t);
    preenche.position.set(lp[0] + 1, lp[1] + 5, 7);

    // Vagalumes: chegam um a um do mato e ficam em volta da turma
    const n = vagalumesAtivos(t);
    const centro = pos("L", t);
    for (let i = 0; i < 200; i++) {
      const ativo = i < n || t >= C(MF).de;
      const casa: [number, number, number] = [-20 + rnd(i * 2.1) * 50, 6 + rnd(i * 3.3) * 6, -24 + rnd(i * 4.7) * 10];
      const a = t * (0.5 + rnd(i) * 0.6) + i * 2.399;
      const r = 2 + rnd(i * 1.7) * 7;
      const alvo: [number, number, number] = [centro[0] + Math.cos(a) * r, 5.2 + rnd(i * 6.1) * 4 + Math.sin(a * 1.6) * 0.6, Math.sin(a) * r * 0.6 - 1];
      const chegada = (() => {
        const marcas = [vagalumesAtivos(t)];
        void marcas;
        return liso(t, F("medo", 8) + (i < 10 ? i * 0.35 : 3 + (i % 50) * 0.08), F("medo", 8) + (i < 10 ? i * 0.35 : 3 + (i % 50) * 0.08) + 2.5);
      })();
      const m = ativo ? (t >= C(MF).de ? 1 : chegada) : 0;
      dummy.position.set(casa[0] + (alvo[0] - casa[0]) * m, casa[1] + (alvo[1] - casa[1]) * m, casa[2] + (alvo[2] - casa[2]) * m);
      const pis = 0.6 + 0.4 * Math.sin(t * (2 + rnd(i * 6.1) * 3) + i);
      dummy.scale.setScalar(ativo ? 0.16 : 0);
      dummy.rotation.set(t + i, t, 0);
      dummy.updateMatrix();
      vaga.setMatrixAt(i, dummy.matrix);
      vaga.setColorAt(i, cV.setRGB(2.4 * pis, 2.1 * pis, 0.55 * pis));
    }
    vaga.instanceMatrix.needsUpdate = true;
    vaga.instanceColor!.needsUpdate = true;
    // Faíscas da fogueira subindo
    for (let i = 0; i < 60; i++) {
      const q = (t * (0.6 + rnd(i) * 0.5) + rnd(i * 3.7)) % 1;
      dummy.position.set(FOGO.x + (rnd(i * 5.1) - 0.5) * 1.2 + Math.sin(t * 2 + i) * 0.3 * q, 5 + q * 6, FOGO.z + (rnd(i * 7.3) - 0.5) * 1.2);
      dummy.scale.setScalar(f > 0.05 ? 0.07 * (1 - q) : 0);
      dummy.updateMatrix();
      faiscas.setMatrixAt(i, dummy.matrix);
      faiscas.setColorAt(i, cV.setRGB(1.5, 0.8 + rnd(i) * 0.4, 0.2));
    }
    faiscas.instanceMatrix.needsUpdate = true;
    faiscas.instanceColor!.needsUpdate = true;
    void musicaEm;
  };
  return { raiz, atualizar, extras: { lumi, eloa, miguel, vaga, barraca, fogueira } };
};
