import * as THREE from "three";
import { janela, liso } from "../mat";
import { altura, LAGO } from "../tempo";
import { construirCenario, gradienteRadial, rnd } from "../ep2/cenario";
import { ELOA, LUMI, MIGUEL, criarPessoa } from "../turma/pessoa";
import { aplicarVisual3d } from "../turma/visual3d";
import { criarBubu } from "../ep2/bubu";
import {
  C, CO, F, FA, GALINHEIRO, HORTA, LAMA, MF, MUSICA_CO, MUSICA_MUU, MUSICA_OINC, MUUS, NINHO, OINCS, VACA, YB, andando, batidaDe, boca, bubu, emMusica, falando, flores, galinhaSai, gestos, irmaos, musicaEm, naHistoria, ninho, noColo, pintoAparece, pintoParaMae, porcoAcorda, pos, pulaBubu, vergonha,
} from "./tempo";

const PALETA = [0xff5a4a, 0xffc928, 0x3fdc66, 0x46a6ff, 0xb566ff, 0xff74b8];
type P7 = [number, number, number, number, number, number, number];
const ESCURO = 0x1d1a24;

export const construirMundo = () => {
  const { raiz, cena, geo, tipos } = construirCenario({ livre: [[8, 40, -16, 9]] });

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
  sol.visible = false; // o sprite do sol vira mancha preta na câmera vertical (Short); ver clipe/motor.ts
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
  const peca = (pai: THREE.Object3D, c: number | THREE.Material | THREE.Material[], w: number, h: number, d: number, x: number, y: number, z: number) => {
    const m = new THREE.Mesh(geo, typeof c === "number" ? cor(c) : c);
    m.scale.set(w, h, d);
    m.position.set(x, y, z);
    pai.add(m);
    return m;
  };
  const grupo = (pai: THREE.Object3D, partes: P7[]) => { const g = new THREE.Group(); partes.forEach(([c, w, h, d, x, y, z]) => peca(g, c, w, h, d, x, y, z)); pai.add(g); return g; };
  const yH = YB;

  // Terreiro de terra batida
  peca(raiz, 0xd9c08a, 22, 0.06, 9, HORTA.x, yH + 0.03, 0.6);

  // ---------- Cerca, celeiro e galinheiro ----------
  for (let x = 9; x <= 39; x += 1.5) peca(raiz, tipos.tronco, 0.24, 1.4, 0.24, x, altura(Math.round(x), -8) + 0.7, -8);
  peca(raiz, tipos.tabua, 30.4, 0.18, 0.14, 24, yH + 1.05, -8);
  peca(raiz, tipos.tabua, 30.4, 0.18, 0.14, 24, yH + 0.55, -8);
  const celeiro = new THREE.Group();
  peca(celeiro, 0xd8423a, 9, 6, 6, 0, 3, 0);
  peca(celeiro, 0xffffff, 3, 3.8, 0.1, 0, 1.9, 3.02);
  peca(celeiro, 0xffffff, 3, 0.25, 0.12, 0, 1.9, 3.06).rotation.z = 0.9;
  peca(celeiro, 0xffffff, 3, 0.25, 0.12, 0, 1.9, 3.06).rotation.z = -0.9;
  peca(celeiro, 0xffffff, 1.2, 1.2, 0.1, 0, 4.9, 3.02);
  const telhado = peca(celeiro, 0x7a4a3a, 1, 1, 6.4, 0, 6, 0);
  telhado.rotation.z = Math.PI / 4;
  telhado.scale.set(6.6, 6.6, 6.4);
  celeiro.position.set(32, altura(32, -13), -13);
  raiz.add(celeiro);
  // Feno ao lado do celeiro
  [[25.5, -11.5], [26.8, -11.8], [26.1, -11.6]].forEach(([x, z], i) => peca(raiz, 0xe8c25a, 1.2, 1.1, 1.2, x, yH + 0.55 + (i === 2 ? 1.1 : 0), z));
  const gal = new THREE.Group();
  peca(gal, 0xf2e4c4, 3.6, 2.4, 2.6, 0, 1.4, 0);
  peca(gal, 0x8a5a3a, 0.2, 2.8, 0.2, -1.7, 1.4, 1.2);
  peca(gal, 0x8a5a3a, 0.2, 2.8, 0.2, 1.7, 1.4, 1.2);
  peca(gal, 0x3a2a24, 1.1, 1.2, 0.08, 0.6, 0.85, 1.32);
  peca(gal, 0xff8a2b, 1.0, 0.18, 2.0, 0.6, 0.12, 2.1).rotation.x = 0.28;
  const tg = peca(gal, 0xc8483a, 1, 1, 3.0, 0, 2.9, 0);
  tg.rotation.z = Math.PI / 4;
  tg.scale.set(2.8, 2.8, 3.0);
  peca(gal, 0xffd84a, 0.5, 0.5, 0.06, -0.8, 1.7, 1.32); // janelinha
  gal.position.set(GALINHEIRO.x, altura(Math.round(GALINHEIRO.x), Math.round(GALINHEIRO.z)), GALINHEIRO.z);
  raiz.add(gal);
  const porta: [number, number] = [GALINHEIRO.x + 0.6, GALINHEIRO.z + 2.6];

  // Lama do porquinho
  const lama = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 1.9, 0.12, 32), new THREE.MeshLambertMaterial({ color: 0x7a5232, emissive: 0x3a2412, emissiveIntensity: 0.2 }));
  lama.position.set(LAMA.x, yH + 0.07, LAMA.z);
  lama.scale.set(1.2, 1, 0.8);
  raiz.add(lama);

  // ---------- Bichos ----------
  // Vaca virada para a esquerda (-x), olhos do lado da câmera (+z)
  const BR = 0xf6f3ec, ROSA = 0xffa3b8, CHIF = 0xf2e2b0;
  const vaca = new THREE.Group();
  vaca.position.set(VACA.x, yH, VACA.z);
  vaca.rotation.y = 0.25;
  raiz.add(vaca);
  peca(vaca, BR, 3.2, 1.7, 1.6, 0, 1.75, 0);
  for (const [lx, lz] of [[-1.15, -0.5], [-1.15, 0.5], [1.15, -0.5], [1.15, 0.5]]) { peca(vaca, BR, 0.5, 1.0, 0.5, lx, 0.5, lz); peca(vaca, ESCURO, 0.52, 0.18, 0.52, lx, 0.09, lz); }
  peca(vaca, 0x8a4f2a, 1.1, 0.9, 0.06, 0.6, 1.9, 0.82);
  peca(vaca, ESCURO, 0.9, 0.7, 0.06, -0.7, 2.1, 0.82);
  peca(vaca, 0x8a4f2a, 0.8, 0.6, 0.06, 0.1, 1.2, 0.82);
  peca(vaca, ROSA, 0.7, 0.3, 0.7, 0.3, 0.8, 0);
  const rabo = peca(vaca, BR, 0.16, 1.0, 0.16, 1.7, 1.9, 0);
  const cab = new THREE.Group();
  cab.position.set(-1.9, 2.3, 0);
  vaca.add(cab);
  peca(cab, BR, 1.3, 1.3, 1.3, -0.2, 0.15, 0);
  const focinho = peca(cab, ROSA, 0.6, 0.7, 1.1, -0.95, -0.15, 0);
  peca(cab, ESCURO, 0.06, 0.16, 0.16, -1.26, -0.05, 0.25);
  peca(cab, ESCURO, 0.06, 0.16, 0.16, -1.26, -0.05, -0.25);
  for (const ox of [0.05, -0.5]) { peca(cab, 0xffffff, 0.34, 0.34, 0.04, ox, 0.35, 0.66); peca(cab, ESCURO, 0.18, 0.22, 0.04, ox - 0.04, 0.33, 0.69); }
  peca(cab, CHIF, 0.2, 0.45, 0.2, -0.1, 0.95, 0.45);
  peca(cab, CHIF, 0.2, 0.45, 0.2, -0.1, 0.95, -0.45);
  peca(cab, BR, 0.5, 0.2, 0.3, 0.2, 0.55, 0.8).rotation.x = 0.4;
  peca(cab, BR, 0.5, 0.2, 0.3, 0.2, 0.55, -0.8).rotation.x = -0.4;

  // Porquinho na lama, cabeça para a direita (+x), virado um pouco para a câmera
  const RS = 0xff9cb4;
  const porco = grupo(raiz, [[RS, 1.4, 0.9, 0.9, 0, 0.75, 0], [RS, 0.8, 0.8, 0.8, 0.9, 0.95, 0], [0xff6f96, 0.2, 0.3, 0.4, 1.35, 0.85, 0], [RS, 0.25, 0.4, 0.25, -0.45, 0.2, 0.3], [RS, 0.25, 0.4, 0.25, 0.45, 0.2, 0.3], [RS, 0.25, 0.4, 0.25, -0.45, 0.2, -0.3], [RS, 0.25, 0.4, 0.25, 0.45, 0.2, -0.3], [RS, 0.25, 0.25, 0.1, 0.75, 1.42, 0.3], [RS, 0.25, 0.25, 0.1, 0.75, 1.42, -0.3], [0x8a5a3a, 0.5, 0.3, 0.05, -0.2, 0.9, 0.46], [0x8a5a3a, 0.3, 0.25, 0.05, 0.4, 0.55, 0.46]]);
  const olhosPorco = [peca(porco, ESCURO, 0.1, 0.12, 0.04, 1.0, 1.1, 0.42), peca(porco, ESCURO, 0.1, 0.12, 0.04, 0.7, 1.1, 0.42)];
  const fechados = [peca(porco, ESCURO, 0.14, 0.03, 0.04, 1.0, 1.08, 0.42), peca(porco, ESCURO, 0.14, 0.03, 0.04, 0.7, 1.08, 0.42)];
  porco.rotation.y = -0.45;

  // Galinha (mamãe) e pintinhos: cabeça para +x, olhos dos dois lados
  const criarGalinha = () => {
    const g = new THREE.Group();
    const B = 0xfff6e6;
    peca(g, B, 1.2, 1.0, 0.95, 0, 1.15, 0);
    peca(g, B, 0.5, 0.7, 0.8, -0.65, 1.55, 0).rotation.z = 0.5;
    peca(g, B, 0.6, 0.65, 0.6, 0.55, 1.95, 0);
    peca(g, 0xff3b3b, 0.4, 0.28, 0.14, 0.55, 2.35, 0);
    peca(g, 0xffa21f, 0.26, 0.16, 0.22, 0.95, 1.95, 0);
    peca(g, 0xff3b3b, 0.12, 0.24, 0.12, 0.88, 1.72, 0);
    for (const s of [-1, 1]) { peca(g, 0xffffff, 0.2, 0.2, 0.04, 0.7, 2.05, s * 0.31); peca(g, ESCURO, 0.11, 0.13, 0.04, 0.74, 2.05, s * 0.33); }
    const asas = [-1, 1].map((s) => { const a = new THREE.Group(); a.position.set(0.1, 1.45, s * 0.5); peca(a, 0xf1e2c8, 0.85, 0.12, 0.1, -0.2, -0.25, 0).rotation.z = 0; peca(a, 0xf1e2c8, 0.8, 0.5, 0.1, -0.2, -0.05, 0); g.add(a); return a; });
    const pernas = [-1, 1].map((s) => peca(g, 0xffa21f, 0.1, 0.65, 0.1, 0.05, 0.33, s * 0.22));
    return { g, asas, pernas };
  };
  const criarPinto = () => {
    const g = new THREE.Group();
    const A = 0xffe14a;
    peca(g, A, 0.6, 0.55, 0.55, 0, 0.42, 0);
    peca(g, A, 0.45, 0.45, 0.45, 0.22, 0.86, 0);
    peca(g, 0xff8a2b, 0.18, 0.1, 0.16, 0.5, 0.84, 0);
    for (const s of [-1, 1]) { peca(g, ESCURO, 0.08, 0.1, 0.04, 0.32, 0.95, s * 0.23); peca(g, 0xffd21a, 0.3, 0.25, 0.06, -0.05, 0.45, s * 0.3); }
    peca(g, A, 0.12, 0.14, 0.12, 0.2, 1.14, 0);
    peca(g, 0xff8a2b, 0.08, 0.16, 0.08, 0, 0.08, 0.12);
    peca(g, 0xff8a2b, 0.08, 0.16, 0.08, 0, 0.08, -0.12);
    g.scale.setScalar(0.8);
    raiz.add(g);
    return g;
  };
  const galinha = criarGalinha();
  galinha.g.scale.setScalar(0.78);
  raiz.add(galinha.g);
  const pinto = criarPinto();
  const manos = [criarPinto(), criarPinto()];

  // Ninho de palha (Miguel) com flores (Eloá)
  const ninhoG = new THREE.Group();
  ninhoG.position.set(NINHO[0], yH, NINHO[2]);
  raiz.add(ninhoG);
  const NN = 12;
  const palha = Array.from({ length: NN }, (_, i) => { const a = (i / NN) * Math.PI * 2; const m = peca(ninhoG, i % 2 ? 0xe8c25a : 0xd4a83e, 0.5, 0.4, 0.5, Math.cos(a) * 0.85, 0.2, Math.sin(a) * 0.62); m.rotation.y = -a; return m; });
  const fundoN = peca(ninhoG, 0xd4a83e, 1.5, 0.12, 1.1, 0, 0.06, 0);
  const florN = [0, 2, 4, 6, 8, 10].map((i, k) => { const a = (i / NN) * Math.PI * 2 + 0.25; return peca(ninhoG, [0xff74b8, 0xffffff, 0xb566ff, 0xff5a4a, 0x46a6ff, 0xffc928][k], 0.22, 0.22, 0.22, Math.cos(a) * 0.9, 0.48, Math.sin(a) * 0.66); });

  const bb = criarBubu();
  bb.raiz.scale.setScalar(0.6);
  raiz.add(bb.raiz);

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
  const borboletas = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: 0xffffff }), 60);
  borboletas.frustumCulled = false;
  raiz.add(borboletas);

  aplicarVisual3d(raiz, { alvo: [HORTA.x, 4, 1], sol: [HORTA.x - 26, 30, 10], area: 24 });

  type Ex = { t: number; p: [number, number, number]; n: number; v: number; vida: number; cor: number[]; g: number; s: number };
  const expl: Ex[] = [];
  const GAL_FIM: [number, number] = [21.8, 3.4];
  expl.push({ t: F("descoberta", 4) + 0.8, p: [NINHO[0], yH + 0.8, NINHO[2]], n: 40, v: 4, vida: 0.9, cor: [0xffe14a, 0xffffff], g: 3, s: 0.16 });
  OINCS.forEach((a) => expl.push({ t: a, p: [LAMA.x, yH + 0.4, LAMA.z], n: 70, v: 6, vida: 1.1, cor: [0x7a5232, 0x5a3a20, 0x9a6a42], g: 12, s: 0.2 }));
  expl.push({ t: FA("juntos", 3) - 0.3, p: [NINHO[0], yH + 0.6, NINHO[2]], n: 60, v: 5, vida: 1, cor: [0xe8c25a, 0xffffff], g: 3, s: 0.18 });
  expl.push({ t: FA("juntos", 4) - 0.3, p: [NINHO[0], yH + 0.7, NINHO[2]], n: 60, v: 5, vida: 1, cor: PALETA, g: 3, s: 0.18 });
  expl.push({ t: F("juntos", 11), p: [GAL_FIM[0], yH + 1.6, GAL_FIM[1]], n: 60, v: 5, vida: 1.3, cor: [0xffffff, 0xfff6e6], g: 1.5, s: 0.16 });
  expl.push({ t: F("juntos", 12), p: [GAL_FIM[0] + 0.8, yH + 1.2, GAL_FIM[1]], n: 90, v: 8, vida: 1.2, cor: PALETA, g: 3, s: 0.22 });
  expl.push({ t: F("juntos", 18) + 2.2, p: [NINHO[0], yH + 0.6, NINHO[2]], n: 60, v: 5, vida: 1, cor: [0xe8c25a, 0x3fdc66], g: 8, s: 0.18 });

  const pulso = (lista: number[], t: number, d = 0.6) => lista.reduce((a, s) => Math.max(a, liso(t, s - 0.05, s + 0.1) * (1 - liso(t, s + d, s + d + 0.3))), 0);
  const hop = (t: number, a: number, h = 0.6, d = 0.45) => { const s = (t - a) / d; return s > 0 && s < 1 ? 4 * h * s * (1 - s) : 0; };
  const caminho = (pts: [number, number][], m: number): [number, number] => {
    const k = Math.min(pts.length - 2, Math.floor(m * (pts.length - 1)));
    const s = m * (pts.length - 1) - k;
    return [pts[k][0] + (pts[k + 1][0] - pts[k][0]) * s, pts[k][1] + (pts[k + 1][1] - pts[k][1]) * s];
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
    const balanco = (i: number) => Math.abs(Math.sin(bt * Math.PI + i)) * (dan > 0 ? 0.14 : 0);

    // Vaca: muuu levanta a cabeça
    const mu = Math.max(pulso(MUUS, t, 1.8), mus ? pulso(MUSICA_MUU, t, 0.5) : 0);
    cab.rotation.z = -0.35 * mu + Math.sin(t * 0.8) * 0.04;
    focinho.position.y = -0.15 - 0.12 * mu;
    rabo.rotation.z = Math.sin(t * 3) * 0.35;
    vaca.position.y = yH + balanco(0);

    // Porquinho: dorme deitado, acorda e pula no "oinc"
    const ac = porcoAcorda(t);
    const oi = Math.max(pulso(OINCS, t, 0.8), mus ? pulso(MUSICA_OINC, t, 0.4) : 0);
    porco.position.set(LAMA.x - 0.4, yH + 0.05 - 0.25 * (1 - ac) + hop(t, OINCS[0], 0.9, 0.5) + balanco(1) + (1 - ac) * Math.sin(t * 1.5) * 0.03, LAMA.z);
    porco.rotation.z = -0.15 * oi;
    porco.scale.set(1, 0.85 + 0.15 * ac, 1);
    olhosPorco.forEach((o) => { o.visible = ac > 0.5; });
    fechados.forEach((o) => { o.visible = ac <= 0.5; });

    // Mamãe galinha: escondida no galinheiro, sai correndo até perto do ninho
    const gs = galinhaSai(t);
    const co = Math.max(pulso(CO, t, 1.2), mus ? pulso(MUSICA_CO, t, 0.35) : 0, janela(t, F("juntos", 10), F("juntos", 10) + 0.2, F("juntos", 11) + 0.6, F("juntos", 11) + 1));
    galinha.g.visible = gs > 0.001 || !hist;
    const [gx, gz] = caminho([porta, [porta[0] + 0.2, porta[1] + 2.4], GAL_FIM], gs);
    const correndo = gs > 0.01 && gs < 0.99;
    galinha.g.position.set(gx, yH + (correndo ? Math.abs(Math.sin(t * 14)) * 0.18 : 0) + balanco(2), gz);
    const [gx2, gz2] = caminho([porta, [porta[0] + 0.2, porta[1] + 2.4], GAL_FIM], Math.min(1, gs + 0.02));
    galinha.g.rotation.y = correndo ? Math.atan2(-(gz2 - gz), gx2 - gx) : -0.75;
    galinha.asas.forEach((a, k) => { a.rotation.x = (k ? 1 : -1) * co * (0.6 + 0.5 * Math.sin(t * 22)); });
    galinha.pernas.forEach((p, k) => { p.rotation.z = correndo ? Math.sin(t * 16 + k * Math.PI) * 0.6 : 0; });

    // Pintinho: no chão, no colo da Lumi ou correndo para a mamãe
    const pa = pintoAparece(t);
    const colo = noColo(t);
    const pm = pintoParaMae(t);
    pinto.visible = pa > 0.01;
    const lp = pos("L", t);
    const chaoP: [number, number, number] = [NINHO[0] + (GAL_FIM[0] + 0.9 - NINHO[0]) * pm, yH + 0.12 * ninho(t) * (1 - pm), NINHO[2] + (GAL_FIM[1] + 0.6 - NINHO[2]) * pm];
    const maosL: [number, number, number] = [lp[0], lp[1] + 1.25, lp[2] + 0.65];
    pinto.position.set(chaoP[0] + (maosL[0] - chaoP[0]) * colo, chaoP[1] + (maosL[1] - chaoP[1]) * colo + (pm > 0.01 && pm < 0.99 ? Math.abs(Math.sin(t * 16)) * 0.15 : 0) + balanco(3) * 0.6, chaoP[2] + (maosL[2] - chaoP[2]) * colo);
    pinto.scale.setScalar(0.8 * Math.max(0.01, pa));
    pinto.rotation.y = pm > 0.01 && pm < 0.99 ? Math.atan2(-(GAL_FIM[1] - NINHO[2]), GAL_FIM[0] - NINHO[0]) : colo > 0.5 ? -1.4 : -1.1 + Math.sin(t * 2.3) * 0.25;
    // Irmãozinhos saem do galinheiro atrás da mamãe
    const ir = irmaos(t);
    manos.forEach((m, k) => {
      const fim: [number, number] = k === 0 ? [GAL_FIM[0] - 0.9, GAL_FIM[1] + 0.5] : [GAL_FIM[0] + 0.1, GAL_FIM[1] + 1.1];
      const mk = liso(ir, k * 0.15, 0.85 + k * 0.15);
      m.visible = (hist && ir > 0.01) || !hist;
      const [mx, mz] = caminho([porta, [porta[0] + 0.2, porta[1] + 2.4], fim], hist ? mk : 1);
      const vai = mk > 0.01 && mk < 0.99;
      m.position.set(mx, yH + (vai ? Math.abs(Math.sin(t * 16 + k)) * 0.15 : 0) + balanco(4 + k) * 0.6, mz);
      m.rotation.y = vai ? -1.2 : -1.1 + Math.sin(t * 2 + k * 2) * 0.3;
    });

    // Ninho e flores
    const nn = ninho(t);
    palha.forEach((m, i) => { const s = liso(nn, i / NN, (i + 1) / NN); m.visible = s > 0.02; m.scale.set(0.5 * s, 0.4 * s, 0.5 * s); });
    fundoN.visible = nn > 0.02;
    const fl = flores(t);
    florN.forEach((m, i) => { const s = liso(fl, i / 6, (i + 1) / 6); m.visible = s > 0.02; m.scale.setScalar(0.22 * s); });

    // Bubu pula no ninho
    const bu = bubu(t);
    const pb = pulaBubu(t);
    bb.raiz.visible = bu > 0.01;
    const bx = NINHO[0] + 2.6 - 2.6 * pb, bz = NINHO[2] + 0.7 - 0.7 * pb;
    bb.raiz.position.set(bx, yH + 0.25 + Math.sin(Math.PI * pb) * 2.2, bz);
    bb.raiz.rotation.y = -0.6 + 0.6 * pb;
    bb.aplicar({ t, boca: 0.4 * janela(t, F("juntos", 18) + 1, F("juntos", 18) + 1.2, F("juntos", 19), F("juntos", 19) + 0.3), piscar: 0, encolhido: 0, triste: 0, alegria: 1, estica: 0.3 + 0.5 * Math.sin(Math.PI * pb), danca: emMusica(t), batida: bt, olhaX: Math.sin(t * 0.5) * 0.4 });

    // Personagens
    const m = mus;
    const g = m ? gestos(t) : { toc: 0, palmas: 0, maos: 0, pe: 0 };
    const cocorico = janela(t, F("juntos", 6), F("juntos", 6) + 0.2, FA("juntos", 8), FA("juntos", 8) + 0.3);
    const trio = [["L", lumi, 0], ["E", eloa, 1.1], ["M", miguel, 2.3]] as const;
    trio.forEach(([q, p, o], i) => {
      const [x, y, z] = pos(q, t);
      p.raiz.position.set(x, y, z);
      const { vx, vz } = andando(q, t);
      const v = Math.hypot(vx, vz);
      const dir = v > 0.3 ? Math.atan2(vx, vz) : 0;
      // Parados: olham para o bicho da vez (vaca à direita, lama à esquerda, ninho na frente)
      const olhaVaca = q === "L" ? janela(t, F("tentativas", 1), F("tentativas", 1) + 0.5, F("tentativas", 8), F("tentativas", 8) + 0.5) : 0;
      const olhaLama = q === "E" ? janela(t, F("tentativas", 10), F("tentativas", 10) + 0.5, F("tentativas", 17), F("tentativas", 17) + 0.5) : 0;
      const repouso = olhaVaca > 0.5 ? 0.9 : olhaLama > 0.5 ? -0.9 : dan > 0 ? Math.sin(bt * Math.PI * 0.5 + i) * 0.25 * dan : [0.15, 0.3, -0.3][i];
      p.raiz.rotation.y = v > 0.3 ? dir * 0.6 : repouso;
      const fl = falando(q, t);
      const k = Math.floor((t + o) / 3.1);
      const pisc = Math.exp(-(((t + o - (k * 3.1 + rnd(k + o) * 2.4 + 0.3)) / 0.055) ** 2));
      const tedio = q === "M" ? vergonha(t) : q === "L" ? janela(t, F("tentativas", 8), F("tentativas", 8) + 0.3, F("tentativas", 9), F("tentativas", 9) + 0.4) : Math.max(janela(t, F("tentativas", 13), F("tentativas", 13) + 0.3, F("tentativas", 14), F("tentativas", 14) + 0.4), janela(t, F("tentativas", 17), F("tentativas", 17) + 0.3, F("tentativas", 18), F("tentativas", 18) + 0.4));
      const alegria = Math.max(dan, janela(t, F("descoberta", 1), F("descoberta", 1) + 0.3, F("descoberta", 3), F("descoberta", 3) + 0.5), janela(t, F("descoberta", 5), F("descoberta", 5) + 0.3, F("descoberta", 6), F("descoberta", 6) + 0.5), janela(t, F("tentativas", 4), F("tentativas", 4) + 0.2, F("tentativas", 8), F("tentativas", 8) + 0.3), janela(t, F("juntos", 11), F("juntos", 11) + 0.2, 1e4, 1e4 + 1));
      p.aplicar({
        t, fase: (x + z) * 1.6, andar: Math.min(1, v * 0.8), danca: dan * (1 - Math.max(g.maos, g.toc) * 0.5), batida: bt, fala: fl * (1 - dan), boca: boca[q](t), ergue: 0,
        aceno: janela(t, C("tchau").de, C("tchau").de + 0.4, 1e4, 1e4 + 1), piscar: pisc, medo: 0, triste: tedio * 0.5, alegria: Math.min(1, alegria) * (1 - tedio), pitch: 0, olhaX: fl ? 0 : Math.sin(t * 0.37 + i) * 0.3, olhaY: 0,
        luz: 0, salto: 0, palmas: Math.max(g.palmas, cocorico), pe: g.pe,
        toc: Math.max(g.toc, q === "M" ? janela(t, F("juntos", 3) + 0.4, F("juntos", 3) + 0.7, FA("juntos", 3) - 0.4, FA("juntos", 3)) : 0, q === "E" ? janela(t, F("juntos", 4) + 0.4, F("juntos", 4) + 0.7, FA("juntos", 4) - 0.4, FA("juntos", 4)) : 0),
        maos: Math.max(g.maos, q === "E" ? janela(t, F("tentativas", 10), F("tentativas", 10) + 0.3, FA("tentativas", 10), FA("tentativas", 10) + 0.3) : 0), carrega: q === "L" ? colo : 0,
      });
    });

    // Borboletas
    const coresB = [0xff74c6, 0xffe26a, 0x46e6ff, 0xff9c4a];
    for (let i = 0; i < 30; i++) {
      const bx2 = HORTA.x - 14 + rnd(i * 3.3 + 1) * 28, bz2 = -12 + rnd(i * 4.9 + 1) * 10;
      const px2 = bx2 + Math.sin(t * 0.3 + i) * 3, pz2 = bz2 + Math.cos(t * 0.25 + i * 2) * 2;
      const py2 = altura(Math.round(px2), Math.round(pz2)) + 1.6 + rnd(i * 2.7) * 3 + Math.sin(t * 1.6 + i) * 0.5;
      const asa = Math.sin(t * 14 + i) * 0.9;
      for (const lado of [-1, 1]) {
        dummy.position.set(px2 + lado * 0.16 * Math.cos(asa), py2 + 0.16 * Math.abs(Math.sin(asa)), pz2);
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
