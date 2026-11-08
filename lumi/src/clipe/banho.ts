import * as THREE from "three";
import { liso } from "../mat";
import { rnd } from "../ep2/cenario";
import { criarBubu } from "../ep2/bubu";
import { hop, pop, X0, Y0, type Clipe, type Ctx, type Musica } from "./motor";
import musica from "../../audio/ace/banho.json";

// "Hora do Banho do Bubu": banheira na frente da turma, Bubu dentro, bolhas que sobem e estouram no "ploft".
const B = { x: X0, z: 2.0 };

const cenografia = ({ raiz, peca, T, explodir }: Ctx) => {
  const BR = 0xf4f6fb, AZ = 0x9fd8ff;
  const banheira = new THREE.Group();
  banheira.position.set(B.x, Y0, B.z);
  raiz.add(banheira);
  peca(banheira, BR, 3.6, 0.3, 2.0, 0, 0.45, 0);
  peca(banheira, BR, 3.6, 1.1, 0.25, 0, 1.0, 0.88);
  peca(banheira, BR, 3.6, 1.1, 0.25, 0, 1.0, -0.88);
  peca(banheira, BR, 0.25, 1.1, 2.0, 1.68, 1.0, 0);
  peca(banheira, BR, 0.25, 1.1, 2.0, -1.68, 1.0, 0);
  for (const [px, pz] of [[-1.5, -0.8], [1.5, -0.8], [-1.5, 0.8], [1.5, 0.8]]) peca(banheira, 0xffc928, 0.3, 0.32, 0.3, px, 0.16, pz);
  peca(banheira, 0xc8ced8, 0.2, 0.7, 0.2, -1.68, 1.8, -0.6);
  peca(banheira, 0xc8ced8, 0.5, 0.16, 0.16, -1.48, 2.1, -0.6);
  const agua = peca(banheira, AZ, 3.1, 0.1, 1.5, 0, 1.25, 0);
  agua.material = new THREE.MeshLambertMaterial({ color: AZ, emissive: 0x2a6aa0, emissiveIntensity: 0.4 });
  const pato = new THREE.Group();
  peca(pato, 0xffd83a, 0.5, 0.36, 0.4, 0, 0.18, 0);
  peca(pato, 0xffd83a, 0.3, 0.3, 0.3, 0.18, 0.5, 0);
  peca(pato, 0xff8a2b, 0.18, 0.08, 0.16, 0.38, 0.47, 0);
  peca(pato, 0x1d1a24, 0.06, 0.06, 0.04, 0.25, 0.56, 0.16);
  banheira.add(pato);

  const bubu = criarBubu();
  bubu.raiz.scale.setScalar(1.05);
  bubu.raiz.position.set(0.35, 0.75, -0.05);
  banheira.add(bubu.raiz);
  const toalha = peca(banheira, 0xff8fb6, 1.9, 0.12, 1.7, 0.35, 2.15, -0.05);
  const touca = new THREE.Group();
  peca(touca, 0x5b6cff, 1.2, 0.35, 1.1, 0, 0, 0);
  peca(touca, 0x5b6cff, 0.7, 0.35, 0.7, 0.15, 0.3, 0);
  peca(touca, 0xffffff, 0.3, 0.3, 0.3, 0.45, 0.5, 0);
  banheira.add(touca);

  // Espuma: monte de bolinhas brancas sobre a água, cresce com "espuma" / "esfrega"
  const nEsp = 40;
  const espuma = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 12, 8), new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0xc8e4ff, emissiveIntensity: 0.4 }), nEsp);
  espuma.position.copy(banheira.position);
  raiz.add(espuma);
  // Bolhas que sobem
  const nBol = 70;
  const bolhas = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 14, 10), new THREE.MeshPhongMaterial({ color: 0xcfeaff, emissive: 0x4a7ab0, transparent: true, opacity: 0.55, shininess: 120, specular: 0xffffff }), nBol);
  bolhas.frustumCulled = false;
  raiz.add(bolhas);
  const dummy = new THREE.Object3D();

  const espumas = T.marcas("espuma", "esfrega", "bolhinha");
  const plofts = T.marcas("ploft", "plof", "ploc");
  const xuas = T.marcas("xua");
  plofts.forEach((a) => explodir({ t: a, p: [B.x, Y0 + 3, B.z], n: 60, v: 7, vida: 0.9, cor: [0xffffff, 0xcfeaff, 0x9fd8ff], g: 3, s: 0.18 }));
  xuas.forEach((a) => explodir({ t: a, p: [B.x, Y0 + 1.4, B.z + 0.4], n: 50, v: 5, vida: 0.9, cor: [0x9fd8ff, 0x6ac0ff, 0xffffff], g: 9, s: 0.14 }));
  const tToalha = T.em(21, "toalha"), tPijama = T.em(22, "pijaminha");
  const naoSai = T.linhaIni(13);
  explodir({ t: tPijama, p: [B.x + 0.35, Y0 + 2.6, B.z], n: 70, v: 5, vida: 1.1, cor: [0x5b6cff, 0xffd84a, 0xffffff], g: 3, s: 0.2 });
  const bocaB = T.marcas("bubu", "sapao");

  return {
    foco: [B.x, Y0 + 1.8, B.z] as [number, number, number],
    eventos: [...plofts, tToalha, tPijama, ...xuas.slice(0, 2)],
    noite: (t: number) => liso(t, T.linhaIni(27) - 2, T.linhaIni(27) + 1.5) * 0.85,
    atualizar: (t: number) => {
      const bt = T.batida(t);
      const esp = Math.min(1, 0.35 + espumas.filter((a) => t > a).length * 0.06);
      const ploft = plofts.reduce((a, s) => Math.max(a, liso(t, s - 0.05, s + 0.05) * (1 - liso(t, s + 0.1, s + 0.9))), 0);
      for (let i = 0; i < nEsp; i++) {
        const r = 0.18 + rnd(i * 3.1) * 0.22;
        dummy.position.set(-1.35 + rnd(i * 1.7) * 2.7, 1.3 + rnd(i * 2.3) * 0.25 * esp + Math.sin(t * 2 + i) * 0.03, -0.6 + rnd(i * 4.1) * 1.2);
        dummy.scale.setScalar(r * (0.5 + esp) * (1 - 0.6 * ploft));
        dummy.updateMatrix();
        espuma.setMatrixAt(i, dummy.matrix);
      }
      espuma.instanceMatrix.needsUpdate = true;
      for (let i = 0; i < nBol; i++) {
        const vel = 0.5 + rnd(i * 5.3) * 0.5;
        const q = (t * vel * 0.35 + rnd(i * 7.7)) % 1;
        const vivo = i < 10 + 26 * esp ? 1 : 0;
        const r = (0.1 + rnd(i * 2.9) * 0.16) * vivo * (1 - ploft) * liso(q, 0, 0.08) * (1 - liso(q, 0.9, 1));
        const lado = rnd(i * 9.1) < 0.5 ? -1 : 1;
        dummy.position.set(B.x + lado * (0.9 + rnd(i * 1.3) * 1.6 + q * 1.2) + Math.sin(t * 1.5 + i) * 0.3, Y0 + 1.5 + q * 7, B.z - 0.6 + rnd(i * 3.7) * 1.2 + Math.cos(t + i) * 0.2);
        dummy.scale.setScalar(r);
        dummy.updateMatrix();
        bolhas.setMatrixAt(i, dummy.matrix);
      }
      bolhas.instanceMatrix.needsUpdate = true;
      pato.position.set(-0.95 + Math.sin(t * 0.7) * 0.25, 1.22 + Math.sin(t * 3) * 0.04, 0.35);
      pato.rotation.y = Math.sin(t * 0.5) * 0.5 - 0.3;
      agua.position.y = 1.25 + Math.sin(t * 2.4) * 0.02;
      const tw = liso(t, tToalha - 0.1, tToalha + 0.3) * (1 - liso(t, tPijama - 0.2, tPijama + 0.1));
      toalha.visible = tw > 0.02;
      toalha.position.y = 2.95 + (1 - tw) * 3;
      const tc = pop(t, tPijama, 0.4);
      touca.visible = tc > 0.01;
      touca.scale.setScalar(tc);
      touca.position.set(0.35, 2.85 + hop(t, tPijama + 0.4, 0.2), -0.05);
      const sai = liso(t, naoSai, naoSai + 0.4) * (1 - liso(t, naoSai + 3, naoSai + 3.6));
      bubu.raiz.position.y = 0.75 + Math.abs(Math.sin(bt * Math.PI)) * 0.12 + hop(t, plofts.find((a) => a <= t && t < a + 0.6) ?? -9, 0.5, 0.5);
      bubu.raiz.rotation.y = -0.35 + Math.sin(bt * Math.PI * 0.5) * 0.2;
      const k = Math.floor(t / 2.7);
      bubu.aplicar({
        t, boca: bocaB.reduce((a, s) => Math.max(a, liso(t, s, s + 0.08) * (1 - liso(t, s + 0.25, s + 0.4))), 0), piscar: Math.exp(-(((t - (k * 2.7 + rnd(k) * 2)) / 0.06) ** 2)),
        encolhido: 0, triste: 0, alegria: 1, estica: sai * 0.6, danca: 1 - 0.7 * tw, batida: bt, olhaX: Math.sin(t * 0.4) * 0.4,
      });
    },
  };
};

export const BANHO: Clipe = {
  id: "banho", nome: "Hora do Banho do Bubu", musica: musica as Musica, audio: "clipe-banho.mp3",
  trio: { L: [X0 - 3.3, 0.8], E: [X0 + 3.3, 0.8], M: [X0 + 5.9, -0.4] },
  gestos: { toc: ["esfrega", "seca"], palmas: ["lava"], maos: ["xua", "sapao", "beleza"], pulo: ["ploft", "plof"] },
  cantam: ["L", "E"], confete: 23, cenografia, short: 1,
};
