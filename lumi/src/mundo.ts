import * as THREE from "three";
import { criarLumi } from "./lumi";
import { janela, liso } from "./mat";
import {
  BATIDA, C, CENAS, ESTRELA_CHAO, F, FA, J, J4, JD, LAGO, N_VAGA, TOPO_X, altura, batidaDe, boca, brilhoMundo, clima, emMusica, estrelaBrilho, estrelaOlho, estrelaPos, falandoLumi, luzLanterna, lumiPos, musicaEm, noSalto, vagalumeAtivo, velocidade,
} from "./tempo";

// Gerador simples e repetível
const rnd = (s: number) => {
  const x = Math.sin(s * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const textura = (desenho: (put: (x: number, y: number, c: string) => void, r: () => number) => void, n = 16) => {
  const cv = document.createElement("canvas");
  cv.width = cv.height = n;
  const g = cv.getContext("2d")!;
  let s = 1;
  desenho((x, y, c) => { g.fillStyle = c; g.fillRect(x, y, 1, 1); }, () => rnd(s++));
  const t = new THREE.CanvasTexture(cv);
  t.magFilter = THREE.NearestFilter;
  t.minFilter = THREE.NearestMipmapLinearFilter;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};
const manchas = (cores: string[]) => textura((put, r) => {
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) put(x, y, cores[Math.floor(r() * cores.length)]);
});
const gradienteRadial = (a: string, b: string) => {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!;
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, a);
  gr.addColorStop(0.28, b);
  gr.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = gr;
  g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
};

type Bl = { x: number; y: number; z: number; c?: number; s?: number; sy?: number };
const CHUNK = 40;

export const construirMundo = () => {
  const raiz = new THREE.Group();
  const cena = { hemi: new THREE.HemisphereLight(0x9fb4ff, 0x35506a, 1.2), lua: new THREE.DirectionalLight(0xc4d2ff, 1.2) };
  cena.lua.position.set(-40, 70, 50);
  raiz.add(cena.hemi, cena.lua);

  // ---------- Materiais ----------
  const topoGrama = manchas(["#3bcf95", "#35c28b", "#44d9a0", "#2fb681", "#3bcf95"]);
  const ladoGrama = textura((put, r) => {
    const cor = ["#6f4c82", "#634477", "#7a558e", "#5b3f6e"];
    const verde = ["#3bcf95", "#35c28b", "#2fb681"];
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      const limite = 3 + Math.floor(rnd(x * 3.3) * 2.5);
      put(x, y, y < limite ? verde[Math.floor(r() * 3)] : cor[Math.floor(r() * 4)]);
    }
  });
  const terra = manchas(["#6f4c82", "#634477", "#7a558e", "#5b3f6e"]);
  const pedra = manchas(["#5a6796", "#515d8a", "#6472a3", "#4a557f"]);
  const tronco = textura((put, r) => {
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) put(x, y, x % 4 === 0 ? "#573b2c" : ["#73503b", "#7e5a43", "#694733"][Math.floor(r() * 3)]);
  });
  const folha = textura((put, r) => {
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      const v = 170 + Math.floor(r() * 85);
      put(x, y, `rgb(${v},${v},${v})`);
    }
  });
  const tabua = textura((put, r) => {
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      const v = 200 + Math.floor(r() * 40) - (y % 4 === 3 ? 90 : 0);
      put(x, y, `rgb(${v},${Math.floor(v * 0.72)},${Math.floor(v * 0.5)})`);
    }
  });
  const lam = (map?: THREE.Texture, cor = 0xffffff) => new THREE.MeshLambertMaterial({ map, color: cor });
  const matCristal = new THREE.MeshBasicMaterial({ color: 0x2ad6ff });
  const tipos: Record<string, THREE.Material | THREE.Material[]> = {
    grama: [lam(ladoGrama), lam(ladoGrama), lam(topoGrama), lam(terra), lam(ladoGrama), lam(ladoGrama)],
    terra: lam(terra),
    pedra: lam(pedra),
    tronco: lam(tronco),
    folha: lam(folha),
    tabua: lam(tabua),
    telhado: lam(folha, 0xff7a9a),
    brilho: new THREE.MeshBasicMaterial({ color: 0xffffff }),
    cristal: matCristal,
    longe: new THREE.MeshBasicMaterial({ color: 0x3f3a8c }),
  };
  const blocos: Record<string, Record<number, Bl[]>> = {};
  const por = (tipo: string, x: number, y: number, z: number, c?: number, s?: number, sy?: number) => {
    const k = Math.floor(x / CHUNK);
    ((blocos[tipo] ??= {})[k] ??= []).push({ x, y, z, c, s, sy });
  };

  // ---------- Terreno ----------
  for (let x = -40; x < 226; x++) for (let z = -38; z < 30; z++) {
    const h = altura(x, z);
    const viz = Math.min(altura(x + 1, z), altura(x - 1, z), altura(x, z + 1), altura(x, z - 1));
    const v = 0.88 + rnd(x * 12.9 + z * 78.2) * 0.2;
    const c = new THREE.Color(v, v, v).getHex();
    const lago = ((x - LAGO.x) / 11) ** 2 + (z / 34) ** 2 < 1;
    por(lago ? "pedra" : "grama", x, h - 0.5, z, c);
    for (let y = h - 2; y >= Math.max(viz - 1, h - 7); y--) por(y > h - 4 ? "terra" : "pedra", x, y + 0.5, z, c);
  }

  // ---------- Árvores ----------
  const coresFolha = [0x2fb9a5, 0x7d5cff, 0xff7fc0, 0x38c6e8, 0x9b7bff, 0x3fd18f];
  const arvore = (x0: number, z0: number, h: number, r: number, cor: number, semente: number) => {
    const y0 = altura(x0, z0);
    for (let y = 0; y < h; y++) por("tronco", x0, y0 + y + 0.5, z0);
    for (let dx = -r; dx <= r; dx++) for (let dz = -r; dz <= r; dz++) for (let dy = -r; dy <= r; dy++) {
      const dd = (dx * dx + dz * dz) / (r * r) + (dy * dy) / ((r * 0.8) ** 2);
      if (dd > 1 + rnd(dx * 3.1 + dz * 7.7 + dy * 13 + semente) * 0.25 - 0.1) continue;
      if (dd < 0.45) continue; // só a casca
      const v = 0.82 + rnd(dx + dz * 9 + dy * 31 + semente) * 0.3;
      por("folha", x0 + dx, y0 + h + dy, z0 + dz, new THREE.Color(cor).multiplyScalar(v).getHex());
    }
  };
  for (let i = 0; i < 150; i++) {
    const x = -38 + rnd(i * 3.7) * 260;
    const z = -36 + rnd(i * 9.1) * 29;
    const gx = Math.round(x), gz = Math.round(z);
    if (((gx - LAGO.x) / 13) ** 2 + (gz / 36) ** 2 < 1) continue;
    if (gx > -16 && gx < 6 && gz > -18) continue; // lugar da casa
    if (gx > 120 && gx < 142 && gz > -20) continue; // árvore velha
    if (gx > 26 && gx < 42 && gz > -10) continue; // clareira
    if (gx > 164 && gx < 194 && gz > -24) continue; // topo do morro livre, para ver o céu
    arvore(gx, gz, 5 + Math.floor(rnd(i * 2.2) * 5), 3 + Math.floor(rnd(i * 5.5) * 2), coresFolha[i % coresFolha.length], i);
  }
  // Árvore velha
  {
    const x0 = 131, z0 = -9, y0 = altura(x0, z0);
    for (let y = 0; y < 17; y++) for (let dx = -2; dx <= 2; dx++) for (let dz = -2; dz <= 2; dz++) if (Math.abs(dx) + Math.abs(dz) < 4 - (y > 3 ? 1 : 0)) por("tronco", x0 + dx, y0 + y + 0.5, z0 + dz);
    for (let dx = -11; dx <= 11; dx++) for (let dz = -9; dz <= 9; dz++) for (let dy = -6; dy <= 7; dy++) {
      const dd = (dx * dx) / 121 + (dz * dz) / 81 + (dy * dy) / 42;
      if (dd > 1 || dd < 0.55 || rnd(dx * 2 + dz * 5 + dy * 11) < 0.08) continue;
      por("folha", x0 + dx, y0 + 21 + dy, z0 + dz, new THREE.Color(0xc77dff).multiplyScalar(0.8 + rnd(dx + dz * 7 + dy * 3) * 0.35).getHex());
      if (rnd(dx * 7 + dz + dy * 3) < 0.02) por("brilho", x0 + dx, y0 + 21 + dy - 1, z0 + dz + 0.6, new THREE.Color(1.6, 1.3, 0.5).getHex(), 0.34);
    }
  }
  // Cogumelos e flores que brilham, longe da trilha
  const coresB = [0x46e6ff, 0xff74c6, 0xffe26a, 0x9d7bff];
  for (let i = 0; i < 240; i++) {
    const x = Math.round(-38 + rnd(i * 4.1 + 7) * 260);
    const z = Math.round(-30 + rnd(i * 6.3 + 2) * 50);
    if (Math.abs(z) < 3 || ((x - LAGO.x) / 12) ** 2 + (z / 35) ** 2 < 1) continue;
    const y = altura(x, z);
    const cor = new THREE.Color(coresB[i % 4]).multiplyScalar(1.05);
    if (i % 3 === 0) {
      por("tronco", x, y + 0.3, z, 0xfff0d8, 0.3, 0.6);
      por("brilho", x, y + 0.75, z, cor.getHex(), 0.7, 0.28);
    } else {
      por("folha", x, y + 0.2, z, 0x36b37e, 0.12, 0.4);
      por("brilho", x, y + 0.5, z, cor.getHex(), 0.3);
    }
  }
  // Clareira cheia de flores
  for (let i = 0; i < 90; i++) {
    const a = rnd(i * 2.3) * Math.PI * 2, r = 2 + rnd(i * 8.8) * 9;
    const x = Math.round(34 + Math.cos(a) * r), z = Math.round(-2 + Math.sin(a) * r * 0.7);
    if (Math.abs(x - 31) < 2 && Math.abs(z) < 2) continue;
    const y = altura(x, z);
    por("folha", x, y + 0.2, z, 0x36b37e, 0.12, 0.4);
    por("brilho", x, y + 0.5, z, new THREE.Color(coresB[(i * 7) % 4]).multiplyScalar(0.8).getHex(), 0.32);
  }
  // Cristais do morro: apagados até os vagalumes chegarem
  for (let i = 0; i < 90; i++) {
    const x = Math.round(146 + rnd(i * 3.9) * 58), z = Math.round(-26 + rnd(i * 7.7) * 42);
    if (Math.abs(z) < 3) continue;
    const y = altura(x, z), n = 1 + Math.floor(rnd(i) * 3);
    for (let k = 0; k < n; k++) por("cristal", x, y + 0.5 + k, z, undefined, 0.8 - k * 0.2);
  }
  // Casinha da Lumi
  {
    const x0 = -9, z0 = -9, y0 = altura(-5, -5);
    for (let dx = -4; dx <= 4; dx++) for (let dz = -3; dz <= 3; dz++) {
      for (let y = 0; y < 5; y++) {
        const borda = Math.abs(dx) === 4 || Math.abs(dz) === 3;
        if (!borda) continue;
        const porta = dz === 3 && Math.abs(dx) < 1 && y < 2;
        const janelaF = dz === 3 && Math.abs(dx) === 2 && y >= 1 && y <= 2;
        if (porta) continue;
        if (janelaF) por("brilho", x0 + dx, y0 + y + 0.5, z0 + dz, new THREE.Color(2.2, 1.6, 0.6).getHex());
        else por(Math.abs(dx) === 4 && Math.abs(dz) === 3 ? "tronco" : "tabua", x0 + dx, y0 + y + 0.5, z0 + dz);
      }
      por("tabua", x0 + dx, y0 + 0.4, z0 + dz, 0x8888aa);
    }
    por("brilho", x0, y0 + 0.5, z0 + 2.95, new THREE.Color(1.6, 1.0, 0.4).getHex(), 0.9, 1);
    por("tabua", x0, y0 + 0.5, z0 + 3, 0xcc8855);
    por("tabua", x0, y0 + 1.5, z0 + 3, 0xcc8855);
    for (let n = 0; n < 5; n++) for (let dx = -5 - 0 + n; dx <= 5 - n; dx++) for (let dz = -4; dz <= 4; dz++) por("telhado", x0 + dx, y0 + 5.5 + n, z0 + dz, new THREE.Color(0xff7a9a).multiplyScalar(0.85 + rnd(dx + dz * 3 + n * 5) * 0.25).getHex());
    for (let y = 0; y < 3; y++) por("pedra", x0 + 3, y0 + 8.5 + y, z0 - 1);
  }
  // Chão que continua até o horizonte, para o mundo não acabar no vazio
  const chaoLonge = new THREE.Mesh(new THREE.PlaneGeometry(1600, 1600), new THREE.MeshLambertMaterial({ color: 0x1f7f73 }));
  chaoLonge.rotation.x = -Math.PI / 2;
  chaoLonge.position.set(90, 1.5, 0);
  raiz.add(chaoLonge);
  // Montanhas ao longe
  for (let i = 0; i < 44; i++) {
    const x = -130 + i * 10 + rnd(i) * 8, h = 6 + rnd(i * 3) * 14, l = 16 + rnd(i * 5) * 22;
    por("longe", x, h / 2, -125 - rnd(i * 7) * 50, new THREE.Color(0.7 + rnd(i * 9) * 0.5, 0.7 + rnd(i * 9) * 0.5, 0.75 + rnd(i * 9) * 0.5).getHex(), l, h);
  }

  const m4 = new THREE.Matrix4();
  const cx = new THREE.Color();
  const geo = new THREE.BoxGeometry(1, 1, 1);
  for (const tipo of Object.keys(blocos)) for (const k of Object.keys(blocos[tipo])) {
    const lista = blocos[tipo][Number(k)];
    const im = new THREE.InstancedMesh(geo, tipos[tipo], lista.length);
    lista.forEach((b, i) => {
      const s = b.s ?? 1;
      const sy = b.sy ?? s;
      m4.makeScale(s, sy, s).setPosition(b.x, b.y, b.z);
      im.setMatrixAt(i, m4);
      im.setColorAt(i, cx.set(b.c ?? 0xffffff));
    });
    raiz.add(im);
  }

  // ---------- Céu ----------
  const ceu = new THREE.Group();
  ceu.renderOrder = -10;
  raiz.add(ceu);
  const uCeu = { uTempo: { value: 0 }, uAurora: { value: 0 }, uBrilho: { value: 1 } };
  const domo = new THREE.Mesh(new THREE.SphereGeometry(600, 32, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, depthTest: false, fog: false, uniforms: uCeu,
    vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
    fragmentShader: `varying vec3 vP; uniform float uTempo, uAurora, uBrilho;
      void main(){ float y = clamp(vP.y,-0.1,1.0);
        vec3 alto = vec3(0.02,0.028,0.13), medio = vec3(0.06,0.05,0.25), baixo = vec3(0.17,0.11,0.36);
        vec3 c = mix(baixo, medio, smoothstep(0.0,0.22,y)); c = mix(c, alto, smoothstep(0.2,0.75,y)); c *= 0.55 + 0.45*uBrilho;
        float a = sin(vP.x*9.0 + uTempo*0.5 + sin(vP.z*7.0 + uTempo*0.3)*1.5);
        float banda = exp(-pow((y-0.42-0.12*a*0.5)*5.0,2.0));
        vec3 aur = mix(vec3(0.1,1.0,0.7), vec3(0.65,0.25,1.0), 0.5+0.5*sin(vP.x*5.0+uTempo*0.4));
        c += aur * banda * uAurora * (0.65+0.35*a);
        gl_FragColor = vec4(c,1.0); }`,
  }));
  ceu.add(domo);
  const nE = 1400;
  const pE = new Float32Array(nE * 3), sE = new Float32Array(nE);
  for (let i = 0; i < nE; i++) {
    const u = rnd(i * 1.3), v = 0.02 + rnd(i * 2.9) * 0.98;
    const a = u * Math.PI * 2, r = Math.sqrt(1 - v * v);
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
  const lua = new THREE.Sprite(new THREE.SpriteMaterial({ map: texLua, depthTest: false, depthWrite: false, fog: false, color: new THREE.Color(1.35, 1.35, 1.3) }));
  lua.position.set(-150, 300, -360);
  lua.scale.setScalar(92);
  ceu.add(lua);
  const haloLua = new THREE.Sprite(new THREE.SpriteMaterial({ map: gradienteRadial("rgba(190,200,255,.55)", "rgba(120,130,255,.14)"), depthTest: false, depthWrite: false, fog: false, blending: THREE.AdditiveBlending }));
  haloLua.position.copy(lua.position);
  haloLua.scale.setScalar(420);
  ceu.add(haloLua);

  // Nuvens de blocos
  const nuvensL: { x: number; y: number; z: number; sx: number; sz: number }[] = [];
  for (let i = 0; i < 26; i++) {
    const x0 = -100 + rnd(i * 7) * 400, z0 = -190 + rnd(i * 3) * 90, y0 = 84 + rnd(i * 2) * 26;
    for (let k = 0; k < 5; k++) nuvensL.push({ x: x0 + rnd(i + k * 3) * 22, y: y0 + rnd(i * k + 3) * 2.2, z: z0 + rnd(i * 5 + k) * 10, sx: 10 + rnd(k * 9 + i) * 16, sz: 6 + rnd(k + i * 2) * 8 });
  }
  const nuvens = new THREE.InstancedMesh(geo, new THREE.MeshLambertMaterial({ color: 0xaab3ee, emissive: 0x3c4490 }), nuvensL.length);
  raiz.add(nuvens);
  const dummy = new THREE.Object3D();

  // Água
  const uAgua = { uTempo: { value: 0 }, uBrilho: { value: 1 } };
  const agua = new THREE.Mesh(new THREE.PlaneGeometry(30, 80, 1, 1), new THREE.ShaderMaterial({
    uniforms: uAgua, transparent: true,
    vertexShader: "varying vec3 vW; void main(){ vec4 w = modelMatrix*vec4(position,1.0); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }",
    fragmentShader: `varying vec3 vW; uniform float uTempo, uBrilho;
      float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
      void main(){ vec2 c = floor(vW.xz*2.0); float t = floor(uTempo*5.0)/5.0;
        float o = sin(c.x*0.7+t*1.6)+sin(c.y*0.9-t*1.3)+sin((c.x+c.y)*0.33+t);
        vec3 cor = mix(vec3(0.05,0.2,0.55), vec3(0.09,0.42,0.86), 0.5+0.17*o);
        float lua = exp(-pow((vW.x-58.0+o*0.8)*0.22,2.0)) * step(0.35,fract(o*1.3+h(c)));
        cor += vec3(0.9,0.95,1.2)*lua*0.3;
        cor += vec3(1.6)*step(0.992, h(c+floor(uTempo*4.0)));
        gl_FragColor = vec4(cor*(0.45+0.4*uBrilho),0.93); }`,
  }));
  agua.rotation.x = -Math.PI / 2;
  agua.position.set(LAGO.x, LAGO.nivel, -4);
  raiz.add(agua);
  // Blocos da travessia
  const blocosPonte = [56, 62, 68].map((x, i) => {
    const b = new THREE.Mesh(geo, tipos.grama);
    b.scale.set(2.4, 1, 2.4);
    b.position.set(x, 3.5, 0);
    raiz.add(b);
    return { b, x, i };
  });

  const blocosMochila = [0, 1, 2].map(() => {
    const b = new THREE.Mesh(geo, tipos.grama);
    raiz.add(b);
    return b;
  });

  // Raios de luz da lua
  const raios: THREE.Mesh[] = [];
  const texRaio = (() => {
    const c = document.createElement("canvas");
    c.width = 64; c.height = 256;
    const g = c.getContext("2d")!;
    const gr = g.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, "rgba(170,190,255,.5)");
    gr.addColorStop(1, "rgba(170,190,255,0)");
    g.fillStyle = gr;
    g.fillRect(0, 0, 64, 256);
    const m = g.createLinearGradient(0, 0, 64, 0);
    m.addColorStop(0, "rgba(0,0,0,1)"); m.addColorStop(0.5, "rgba(0,0,0,0)"); m.addColorStop(1, "rgba(0,0,0,1)");
    g.globalCompositeOperation = "destination-out";
    g.fillStyle = m;
    g.fillRect(0, 0, 64, 256);
    return new THREE.CanvasTexture(c);
  })();
  for (let i = 0; i < 26; i++) {
    const r = new THREE.Mesh(new THREE.PlaneGeometry(5 + rnd(i) * 7, 42), new THREE.MeshBasicMaterial({ map: texRaio, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.5, fog: false, side: THREE.DoubleSide }));
    const x = -20 + i * 8.5 + rnd(i * 2) * 5;
    r.position.set(x, altura(Math.round(x), -12) + 18, -11 - rnd(i * 3) * 10);
    r.rotation.z = -0.32;
    raiz.add(r);
    raios.push(r);
  }

  // ---------- Lumi ----------
  const lumi = criarLumi();
  lumi.raiz.scale.setScalar(1);
  raiz.add(lumi.raiz);
  const sombra = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.2), new THREE.MeshBasicMaterial({ color: 0x060a22, transparent: true, opacity: 0.45, depthWrite: false }));
  sombra.rotation.x = -Math.PI / 2;
  raiz.add(sombra);
  const preenche = new THREE.PointLight(0xe0e6ff, 30, 16, 1.6);
  raiz.add(preenche);

  // ---------- Estrelinha ----------
  const estrela = new THREE.Group();
  raiz.add(estrela);
  const FORMA = ["...#...", "...#...", "..###..", "#######", ".#####.", "..###..", ".##.##.", ".#...#."];
  const matE = new THREE.MeshBasicMaterial({ color: 0xffe36a });
  FORMA.forEach((l, j) => [...l].forEach((ch, i) => {
    if (ch !== "#") return;
    const b = new THREE.Mesh(geo, matE);
    b.scale.setScalar(0.2);
    b.position.set((i - 3) * 0.2, (3.5 - j) * 0.2, 0);
    estrela.add(b);
  }));
  const olhosE = [-1, 1].map((s) => {
    const o = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0x3a2558 }));
    o.position.set(s * 0.2, 0.08, 0.115);
    o.scale.set(0.11, 0.17, 0.03);
    estrela.add(o);
    return o;
  });
  const haloE = new THREE.Sprite(new THREE.SpriteMaterial({ map: gradienteRadial("rgba(255,240,170,1)", "rgba(255,210,90,.35)"), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false }));
  raiz.add(haloE);
  const luzE = new THREE.PointLight(0xffe6a0, 30, 20, 1.8);
  raiz.add(luzE);

  // ---------- Vagalumes, faíscas e pista de dança ----------
  const matV = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const vaga = new THREE.InstancedMesh(geo, matV, N_VAGA + 140);
  vaga.frustumCulled = false;
  raiz.add(vaga);
  const cV = new THREE.Color();
  const lVaga = new THREE.PointLight(0xfff08a, 0, 90, 1.2);
  raiz.add(lVaga);
  const fagulhas = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: 0xffffff }), 1300);
  fagulhas.frustumCulled = false;
  raiz.add(fagulhas);
  const pista = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: 0xffffff }), 56);
  pista.frustumCulled = false;
  raiz.add(pista);

  // Explosões programadas: blocos que caem na água, queda da estrela e fogos da música final
  type Ex = { t: number; p: [number, number, number]; n: number; v: number; vida: number; cor: number[]; g: number; s: number };
  const expl: Ex[] = [];
  blocosPonte.forEach((b, i) => expl.push({ t: F("lagoa", 3 + i) + 0.42, p: [b.x, LAGO.nivel + 0.3, 0], n: 44, v: 5, vida: 1, cor: [0x9fdcff, 0xffffff, 0x4fa8ff], g: 9, s: 0.22 }));
  expl.push({ t: F("queda", 2) + 4, p: ESTRELA_CHAO, n: 110, v: 10, vida: 1.6, cor: [0xffe36a, 0xffffff, 0xffb347], g: 7, s: 0.26 });
  const fim = C("musica_final");
  for (let b = 0; b < 84; b += 2) {
    const tf = fim.de + fim.abre! + b * BATIDA;
    const i = b / 2;
    expl.push({ t: tf, p: [TOPO_X - 30 + rnd(i * 3.3) * 60, 37 + rnd(i * 5.1) * 11, -24 - rnd(i * 2.2) * 14], n: 70, v: 16 + rnd(i) * 8, vida: 1.5, cor: [[0xff5fa2, 0xffd84a], [0x46e6ff, 0xffffff], [0x9d7bff, 0xff9ee0], [0x7dff9a, 0xfff08a]][i % 4], g: 4, s: 0.62 });
  }
  const FOGOS = C("ceu").falas![4].ate;
  for (let i = 0; i < 6; i++) expl.push({ t: FOGOS - 2 + i * 0.5, p: [TOPO_X - 24 + i * 9, 52 + rnd(i) * 16, -40], n: 60, v: 18, vida: 1.5, cor: [[0xffe36a], [0x46e6ff], [0xff74c6]][i % 3], g: 4, s: 0.7 });

  const atualizar = (t: number, camera: THREE.Camera) => {
    const luzM = brilhoMundo(t);
    const cl = clima(t);
    cena.hemi.intensity = 1.5 * luzM;
    cena.lua.intensity = 1.25 * luzM;
    uCeu.uTempo.value = t;
    uCeu.uBrilho.value = luzM;
    uCeu.uAurora.value = 0.45 * cl;
    uAgua.uTempo.value = t;
    uAgua.uBrilho.value = luzM;
    ceu.position.copy(camera.position);
    for (const r of raios) (r.material as THREE.MeshBasicMaterial).opacity = 0.2 * Math.min(1, luzM) * (1 - 0.8 * liso(t, C("morro").de, F("morro", 3)));
    matCristal.color.setRGB(0.05 + 0.02 * cl, 0.08 + 0.5 * cl, 0.18 + 0.75 * cl);
    (tipos.longe as THREE.MeshBasicMaterial).color.setRGB(0.05 + 0.07 * luzM, 0.05 + 0.05 * luzM, 0.16 + 0.17 * luzM);

    // Nuvens
    nuvensL.forEach((n, i) => {
      dummy.position.set(n.x + t * 0.5, n.y, n.z);
      dummy.scale.set(n.sx, 3, n.sz);
      dummy.updateMatrix();
      nuvens.setMatrixAt(i, dummy.matrix);
    });
    nuvens.instanceMatrix.needsUpdate = true;

    // Blocos saem da mochila e flutuam acima da cabeça
    blocosMochila.forEach((b, i) => {
      const a = F("lagoa", 2) + 1 + i * 0.45;
      const s = liso(t, a, a + 0.5);
      b.visible = t >= a && t < F("lagoa", 3) + 0.1;
      const p = lumiPos(t);
      b.position.set(p[0] - 1.1 + i * 1.1, p[1] + 1.4 + s * 2.6 + Math.sin(t * 2.4 + i) * 0.08, -0.6 + s * 0.6);
      b.rotation.y = t + i;
      b.scale.setScalar(0.25 + 0.4 * s);
    });
    // Blocos da ponte caem do alto
    blocosPonte.forEach((b, i) => {
      const t0 = F("lagoa", 3 + i);
      const s = liso(t, t0, t0 + 0.42);
      b.b.visible = t >= t0;
      b.b.position.y = 3.5 + (1 - s) * 6 + Math.abs(Math.sin(Math.min(1, Math.max(0, (t - t0 - 0.42) / 0.3)) * Math.PI)) * 0.25;
    });

    // Lumi
    const [x, y, z] = lumiPos(t);
    const v = velocidade(t);
    const salto = noSalto(t);
    const andar = liso(v, 0.15, 0.9) * (salto ? 0 : 1);
    const dan = emMusica(t);
    const m = musicaEm(t);
    const contaWalk = m?.id === "musica_conta";
    const dancaF = contaWalk ? dan * 0.25 : dan;
    const bt = batidaDe(t);
    const giro = !contaWalk && dan > 0.5 ? (() => {
      const s = (bt % 16) / 16;
      return liso(s, 0.9, 1) * Math.PI * 2;
    })() : 0;
    lumi.raiz.position.set(x, y, z);
    const mochila = janela(t, F("lagoa", 2) + 0.2, F("lagoa", 2) + 0.7, F("lagoa", 2) + 2.8, F("lagoa", 2) + 3.3);
    lumi.raiz.rotation.y = mochila * 2.5 + liso(v, 0.2, 1.4) * 1.05 + giro + (dan > 0 && !contaWalk ? Math.sin(bt * Math.PI * 0.5) * 0.3 * dan : 0);
    const alegriaCenas = janela(t, 0, 1, 1, 1);
    void alegriaCenas;
    const fl = falandoLumi(t);
    const triste = janela(t, F("casa", 5) - 0.2, F("casa", 5) + 0.2, C("casa").ate - 0.3, C("casa").ate) + janela(t, F("arvore", 3) - 0.2, F("arvore", 3) + 0.2, F("arvore", 5), F("arvore", 6));
    const medo = janela(t, F("clareira", 6), F("clareira", 6) + 0.5, F("clareira", 7), F("clareira", 7) + 0.5) + janela(t, F("morro", 1), F("morro", 1) + 1, F("morro", 5), F("morro", 6));
    const alegria = Math.max(dan, janela(t, F("casa", 2), F("casa", 2) + 0.3, FA("casa", 2), FA("casa", 2) + 0.4), janela(t, F("lagoa", 6), F("lagoa", 6) + 0.2, FA("lagoa", 7), C("lagoa").ate), janela(t, F("ceu", 0), F("ceu", 1), DUR_FINAL(), DUR_FINAL() + 1), janela(t, F("clareira", 5) - 0.1, F("clareira", 5) + 0.2, FA("clareira", 5), FA("clareira", 5) + 0.3));
    const ceuOlha = janela(t, F("queda", 0) + 1, F("queda", 0) + 1.6, F("queda", 3), F("queda", 3) + 0.3) + janela(t, F("ceu", 2), F("ceu", 2) + 1, F("ceu", 7), F("ceu", 7) + 0.8);
    const pisca = (() => {
      const k = Math.floor(t / 3.1);
      const c = k * 3.1 + rnd(k) * 2.4 + 0.3;
      return Math.exp(-(((t - c) / 0.055) ** 2));
    })();
    const pitch = -0.42 * ceuOlha + 0.13 * janela(t, F("casa", 3), F("casa", 3) + 0.5, F("casa", 5) + 1, F("casa", 5) + 1.5) + 0.2 * janela(t, F("clareira", 1) - 2, F("clareira", 1), F("clareira", 5), F("clareira", 5) + 0.5) - 0.2 * janela(t, F("morro", 7), F("morro", 7) + 0.5, C("ceu").de, C("ceu").de + 1);
    lumi.aplicar({
      t, fase: x * 1.55, andar: andar, danca: dancaF, batida: bt, fala: fl * (1 - dan), boca: boca(t), ergue: janela(t, F("morro", 6), F("morro", 6) + 1, C("ceu").de + 1, F("ceu", 1)) * 0.95,
      aceno: Math.max(janela(t, F("ceu", 6) - 0.2, F("ceu", 6) + 0.2, FA("ceu", 6) + 0.4, FA("ceu", 6) + 0.8), janela(t, C("boanoite").de + 0.3, C("boanoite").de + 0.8, DUR_FINAL() + 8, DUR_FINAL() + 9), janela(t, F("casa", 2) - 0.1, F("casa", 2) + 0.2, F("casa", 2) + 1.3, F("casa", 2) + 1.7)),
      piscar: pisca, medo: Math.min(1, medo), triste: Math.min(1, triste), alegria: Math.min(1, alegria), pitch, olhaX: fl ? 0 : Math.sin(t * 0.37) * 0.35, olhaY: ceuOlha, luz: luzLanterna(t), salto: salto?.s ?? 0,
    });
    sombra.position.set(x, chaoBase(x) + 0.03, 0);
    sombra.visible = !(x > 50 && x < 74 && !salto ? false : false);
    const k = salto ? 1 - salto.h * 0.18 : 1;
    sombra.scale.setScalar(k);
    preenche.position.set(x + 1.5, y + 4, 6);
    preenche.intensity = 26 + 40 * (1 - Math.min(1, luzM));

    // Estrelinha
    const ep = estrelaPos(t);
    const eb = estrelaBrilho(t);
    estrela.position.set(ep[0], ep[1], ep[2]);
    estrela.rotation.y = Math.sin(t * 1.1) * 0.35;
    estrela.rotation.z = Math.sin(t * 0.9) * 0.08;
    estrela.scale.setScalar(ep[1] > 30 && t < F("queda", 2) ? 3.6 : 0.96 + 0.05 * Math.sin(t * 3));
    matE.color.setRGB(0.95 + 0.2 * eb, 0.74 + 0.16 * eb, 0.2 + 0.08 * eb);
    const ol = estrelaOlho(t);
    olhosE.forEach((o) => { o.scale.y = 0.02 + 0.15 * ol; });
    haloE.position.copy(estrela.position);
    haloE.scale.setScalar((1.4 + 1.5 * eb) * estrela.scale.x);
    haloE.material.opacity = Math.min(0.5, 0.14 + eb * 0.14);
    luzE.position.copy(estrela.position);
    luzE.intensity = 14 * eb;

    // Vagalumes
    for (let i = 0; i < N_VAGA; i++) {
      const a = vagalumeAtivo(i);
      const hx = TOPO_X - 70 - rnd(i * 2.1) * 90, hz = -30 + rnd(i * 5.7) * 44, hy = altura(Math.round(hx), Math.round(hz)) + 2 + rnd(i * 3.1) * 6;
      const on1 = liso(t, a.liga1, a.liga1 + 1) * (1 - liso(t, a.desl1, a.desl1 + 2.2));
      const on2 = liso(t, a.liga2, a.liga2 + 3.2);
      const ang = t * (0.8 + rnd(i) * 0.7) + i * 2.399;
      const rg = i < 12 ? 2.2 + (i % 3) * 0.6 : 2.2;
      const perto: [number, number, number] = [x + Math.cos(ang) * rg, y + 2.1 + Math.sin(ang * 1.7 + i) * 0.9, 0.3 + Math.sin(ang) * rg];
      const raio = 5 + rnd(i * 1.7) * 24;
      const giroG = t * (0.09 + rnd(i * 4.3) * 0.16) + i * 2.399;
      const sobeMais = liso(t, F("ceu", 2), F("ceu", 4)) * rnd(i * 7.1) * 16;
      const grande: [number, number, number] = [TOPO_X + Math.cos(giroG) * raio, altura(Math.round(TOPO_X + Math.cos(giroG) * raio), Math.round(Math.sin(giroG) * raio * 0.7)) + 2 + rnd(i * 8.3) * 13 + sobeMais + Math.sin(t + i) * 0.7, -5 - Math.abs(Math.sin(giroG)) * raio * 0.9];
      const e = i < 8 ? on2 * (1 - liso(t, C("ceu").de, C("ceu").de + 2)) : 0;
      const alvoS: [number, number, number] = [perto[0] + (grande[0] - perto[0]) * (1 - e), perto[1] + (grande[1] - perto[1]) * (1 - e), perto[2] + (grande[2] - perto[2]) * (1 - e)];
      const peso = Math.max(on1, on2);
      const al = on2 > on1 ? alvoS : perto;
      dummy.position.set(hx + (al[0] - hx) * peso, hy + (al[1] - hy) * peso, hz + (al[2] - hz) * peso);
      const pisca2 = 0.62 + 0.38 * Math.sin(t * (2 + rnd(i * 6.1) * 3) + i);
      dummy.scale.setScalar(peso > 0.01 ? 0.12 + 0.07 * peso + (i >= 12 ? 0.1 * on2 : 0) : 0);
      dummy.rotation.set(t + i, t * 0.7, 0);
      dummy.updateMatrix();
      vaga.setMatrixAt(i, dummy.matrix);
      vaga.setColorAt(i, cV.setRGB((1.7 + 0.6 * on2) * pisca2, (1.45 + 0.4 * on2) * pisca2, 0.4 * pisca2));
    }
    // Vagalumes soltos pela floresta, sempre piscando
    for (let i = 0; i < 140; i++) {
      const j = N_VAGA + i;
      const px = -30 + rnd(i * 3.3 + 1) * 230, pz = -22 + rnd(i * 4.9 + 1) * 30;
      const py = altura(Math.round(px), Math.round(pz)) + 1.5 + rnd(i * 2.7 + 1) * 6;
      dummy.position.set(px + Math.sin(t * 0.4 + i) * 2.2, py + Math.sin(t * 0.7 + i * 2) * 1.2, pz + Math.cos(t * 0.3 + i) * 2.2);
      const b = Math.max(0, Math.sin(t * (0.8 + rnd(i) * 1.3) + i * 1.9));
      dummy.scale.setScalar(0.13 * Math.min(1, b * 2.5));
      dummy.updateMatrix();
      vaga.setMatrixAt(j, dummy.matrix);
      vaga.setColorAt(j, cV.setRGB(1.5 * b, 1.4 * b, 0.5 * b));
    }
    vaga.instanceMatrix.needsUpdate = true;
    vaga.instanceColor!.needsUpdate = true;
    lVaga.position.set(TOPO_X, altura(TOPO_X, 0) + 24, 6);
    lVaga.intensity = 38 * cl;
    lVaga.distance = 110;

    // Faíscas: rastro da estrela e explosões
    let nf = 0;
    const faisca = (px: number, py: number, pz: number, s: number, cor: number) => {
      if (nf >= 1300) return;
      dummy.position.set(px, py, pz);
      dummy.rotation.set(px, py, 0);
      dummy.scale.setScalar(s);
      dummy.updateMatrix();
      fagulhas.setMatrixAt(nf, dummy.matrix);
      cV.set(cor).multiplyScalar(1.5);
      fagulhas.setColorAt(nf, cV);
      nf++;
    };
    const emVoo = (t > F("queda", 2) + 0.3 && t < F("queda", 2) + 4.4) || (t > F("ceu", 2) + 0.4 && t < F("ceu", 4) + 4);
    if (emVoo) {
      for (let i = 0; i < 90; i++) {
        const ta = t - i * 0.035;
        const p = estrelaPos(ta);
        const sc = 0.32 * (1 - i / 90);
        faisca(p[0] + (rnd(i * 3 + Math.floor(ta * 28)) - 0.5) * 1.4, p[1] + (rnd(i * 5 + Math.floor(ta * 28)) - 0.5) * 1.4, p[2] + (rnd(i * 7) - 0.5), sc, i % 3 === 0 ? 0xffffff : 0xffd65a);
      }
    }
    // Brilhos em volta da estrelinha e da lanterna, o tempo todo
    if (t > F("queda", 2)) for (let i = 0; i < 16; i++) {
      const fs = ((t * 0.6 + rnd(i)) % 1);
      const a2 = i * 2.4 + Math.floor(t * 0.6 + rnd(i)) * 1.7;
      faisca(ep[0] + Math.cos(a2) * (0.5 + fs), ep[1] - 0.2 + fs * 1.6, ep[2] + Math.sin(a2) * (0.5 + fs), 0.1 * (1 - fs), 0xffe9a0);
    }
    for (const ex of expl) {
      const d = t - ex.t;
      if (d < 0 || d > ex.vida) continue;
      for (let i = 0; i < ex.n; i++) {
        const sd = ex.t * 13 + i;
        const a1 = rnd(sd) * Math.PI * 2, u = rnd(sd + 3) * 2 - 1, r1 = Math.sqrt(1 - u * u), vv = ex.v * (0.5 + rnd(sd + 7) * 0.6);
        const amort = (1 - Math.exp(-d * 2.4)) / 2.4;
        faisca(ex.p[0] + Math.cos(a1) * r1 * vv * amort, ex.p[1] + u * vv * amort - 0.5 * ex.g * d * d, ex.p[2] + Math.sin(a1) * r1 * vv * amort, ex.s * (1 - d / ex.vida), ex.cor[i % ex.cor.length]);
      }
    }
    for (let i = nf; i < 1300; i++) {
      dummy.scale.setScalar(0);
      dummy.position.set(0, -100, 0);
      dummy.updateMatrix();
      fagulhas.setMatrixAt(i, dummy.matrix);
    }
    fagulhas.instanceMatrix.needsUpdate = true;
    if (fagulhas.instanceColor) fagulhas.instanceColor.needsUpdate = true;

    // Pista: blocos coloridos pulam na batida, em volta da Lumi
    const usaP = m && m.id !== "musica_conta" ? dan : 0;
    const cen = m?.id === "musica_tema" ? 0 : TOPO_X;
    const yb = altura(Math.round(cen), 0);
    const CORES = [0xff5fa2, 0xffd84a, 0x46e6ff, 0x9d7bff, 0x7dff9a];
    for (let i = 0; i < 56; i++) {
      const anel = i < 22 ? 7 : 10;
      const n = i < 22 ? 22 : 34;
      const a = ((i < 22 ? i : i - 22) / n) * Math.PI * 2;
      const bx = Math.round(cen + Math.cos(a) * anel), bz = Math.round(Math.sin(a) * anel);
      const onda = Math.max(0, Math.sin((bt * Math.PI) / 2 + a * 3 + (i < 22 ? 0 : 1)));
      dummy.position.set(bx, yb + 0.5 - 1.1 + usaP * (0.5 + onda * 1.0), bz);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.setScalar(usaP > 0.01 ? 0.8 : 0);
      dummy.updateMatrix();
      pista.setMatrixAt(i, dummy.matrix);
      pista.setColorAt(i, cV.set(CORES[i % 5]).multiplyScalar(0.55 + onda * 0.75));
    }
    pista.instanceMatrix.needsUpdate = true;
    pista.instanceColor!.needsUpdate = true;
  };

  return { raiz, atualizar, extras: { matE, haloE, lumi, estrela, olhosE, luzE, fagulhas } };
};

const DUR_FINAL = () => CENAS[CENAS.length - 1].de;
const chaoBase = (x: number) => (x > 50 && x < 74 ? 4 : altura(Math.round(x), 0));
void J; void J4; void JD;
