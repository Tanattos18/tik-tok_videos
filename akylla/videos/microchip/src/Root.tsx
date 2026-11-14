import { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, Composition, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useFrame, useThree } from "@react-three/fiber";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { fazerCamera, cortesDe, type Cena, type K } from "../../../base/camera";
import { janela, liso, quando } from "../../../base/mat";
import { cada, pontos, texPonto } from "../../../base/tres";
import { aplicarVisual3d, compositor3d, focar } from "../../../base/visual3d";
import { Audios, Escuro } from "../../../base/ui";
import { Assinatura, Capa, Etiqueta, Numero, LegendaCurta, blocosCurtos, fundoEstudio, type Et, type Palavra } from "../../../base/tela";
import transcript from "../public/transcript.json";

// Como um chip é fabricado, da areia ao disco com centenas de chips. Oito mundos 3D (um por trecho):
// 0 areia, 1 átomos (silício e oxigênio), 2 cadinho e lingote, 3 fatias (wafers), 4 sala limpa,
// 5 corte do disco (óxido, resina, máscara, luz, corrosão, íons, camadas, cobre), 6 disco com chips, 7 chip na areia.
// Todo movimento deriva do tempo e das palavras da narração. Desenho próprio.
const DURACAO = 85.5;
const palavras = transcript as Palavra[];
const blocos = blocosCurtos(palavras);
const LINHAS = [0.2, 5.093, 11.758, 16.57, 19.531, 25.558, 30.834, 36.132, 42.206, 46.614, 51.09, 57.951, 62.0, 66.06, 70.849, 75.546, 80.092];
const L = (i: number) => LINHAS[i];
const P = (w: string, linha: number) => quando(palavras, w, L(linha) - 0.05);
const T = {
  silicio1: P("silício", 1),
  oxigenio: P("oxigênio", 1),
  forno: P("forno", 1),
  separa: P("separa", 1),
  puro: P("puro", 1),
  derretido: P("derretido", 2),
  cristal: P("cristal", 2),
  merg: P("mergulhado", 2),
  erguido: P("erguido", 2),
  lingote: P("lingote", 3),
  serra4: P("serra", 4),
  fatia: P("fatia", 4),
  wafers: P("wafers", 4),
  polido: P("polido", 4),
  sala: P("sala", 5),
  filtrado: P("filtrado", 5),
  poeira: P("poeira", 5),
  vidro: P("vidro", 6),
  oxido: P("óxido", 6),
  resina6: P("resina", 6),
  uv: P("ultravioleta", 7),
  mascara: P("máscara", 7),
  lente: P("lente", 7),
  encolhe: P("encolhe", 7),
  luz8: P("luz", 8),
  resina8: P("resina", 8),
  revel: P("revelador", 8),
  gas: P("gás", 9),
  corroi: P("corrói", 9),
  gravado: P("gravado", 9),
  ions: P("íons", 10),
  transistores: P("transistores", 10),
  resina11: P("resina", 11),
  outra: P("outra", 11),
  dezenas: P("dezenas", 12),
  camada: P("camada", 12),
  cobre: P("cobre", 13),
  ligam: P("ligam", 13),
  centenas: P("centenas", 14),
  testado: P("testado", 14),
  serra15: P("serra", 15),
  embal: P("embalagem", 15),
  pinos: P("pinos", 15),
  areia16: P("areia", 16),
  bilhoes: P("bilhões", 16),
};

const cl = (x: number) => Math.min(1, Math.max(0, x));
const frac = (x: number) => x - Math.floor(x);
const rnd = (i: number, s = 1) => frac(Math.sin(i * 12.9898 + s * 78.233) * 43758.5453);
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const OFF = (i: number) => i * 400;
const W = (i: number, x: number, y: number, z: number): [number, number, number] => [OFF(i) + x, y, z];
const k = (t: number, a: [number, number, number], d: number, az: number, el: number, fov = 38): K => {
  const A = (az * Math.PI) / 180;
  const E = (el * Math.PI) / 180;
  return [t, a[0] + d * Math.cos(E) * Math.sin(A), a[1] + d * Math.sin(E), a[2] + d * Math.cos(E) * Math.cos(A), a[0], a[1], a[2], fov];
};
// mundos: 0 areia, 1 átomos, 2 cadinho, 3 fatias, 4 sala, 5 corte, 6 disco, 7 chip
const MUNDO: Record<number, number> = { 1: 0, 2: 1, 3: 2, 4: 2, 5: 3, 6: 4, 7: 5, 8: 5, 9: 5, 10: 5, 11: 5, 12: 5, 13: 5, 14: 5, 15: 6, 16: 7, 17: 7 };

// ---------- Quadro e ajudantes ----------
const MARCA = new THREE.Color("#3b6bff");
const CIANO = new THREE.Color("#12d6ff");
const brilhar = (m: THREE.MeshStandardMaterial, s: number, cor: THREE.Color = CIANO) => {
  m.emissive.copy(MARCA).lerp(cor, 0.5).multiplyScalar(0.7 * s);
  m.emissiveIntensity = 1;
};
const fisico = (c: string, o: Partial<THREE.MeshPhysicalMaterialParameters> = {}) => new THREE.MeshPhysicalMaterial({ color: c, metalness: 0.2, roughness: 0.3, ...o });
const metal = (c: string, r = 0.25) => new THREE.MeshStandardMaterial({ color: c, metalness: 1, roughness: r });
const caixa = (w: number, h: number, d: number, m: THREE.Material, x = 0, y = 0, z = 0) => {
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
  b.position.set(x, y, z);
  return b;
};
// bloco com base fixa em y0 e altura animável (scale.y)
const camada = (w: number, d: number, m: THREE.Material, x: number, y0: number, z = 0) => {
  const g = new THREE.Group();
  g.position.set(x, y0, z);
  g.add(caixa(w, 1, d, m, 0, 0.5, 0));
  return g;
};
const altura = (g: THREE.Object3D, h: number) => {
  g.scale.y = Math.max(h, 1e-4);
  g.visible = h > 0.004;
};
const luzes = (g: THREE.Group, alvo: THREE.Vector3, area: number, roxo: THREE.Vector3, sol: [number, number, number] = [6, 11, 8]) => {
  g.add(new THREE.HemisphereLight("#ffffff", "#2b2440", 1.0), new THREE.DirectionalLight("#ffffff", 2.6));
  aplicarVisual3d(g, { sol: [alvo.x + sol[0], alvo.y + sol[1], alvo.z + sol[2]], alvo: [alvo.x, alvo.y, alvo.z], area, raioMax: 0.04 });
  const contra = new THREE.DirectionalLight("#7fb6ff", 2.2);
  contra.position.set(alvo.x - 6, alvo.y + 8, alvo.z - 12);
  contra.target.position.copy(alvo);
  const pl = new THREE.PointLight("#8b3dff", 6, area * 2.4, 1.5);
  pl.position.copy(roxo);
  g.add(contra, contra.target, pl);
};
const piso = (g: THREE.Group, y: number, r: number, cor = "#161a2a") => {
  const p = new THREE.Mesh(new THREE.CircleGeometry(r, 96), new THREE.MeshStandardMaterial({ color: cor, roughness: 0.55, metalness: 0.3, envMapIntensity: 0.3 }));
  p.rotation.x = -Math.PI / 2;
  p.position.y = y;
  p.receiveShadow = true;
  g.add(p);
  return p;
};
const mundo = (i: number) => {
  const g = new THREE.Group();
  g.position.x = OFF(i);
  return g;
};
const tmp = V(0, 0, 0);

// ---------- Mundo 0: areia ----------
const areiaMat = () => new THREE.MeshStandardMaterial({ color: "#d8b87a", roughness: 0.95, metalness: 0 });
const MONTES: [number, number, number, number, number][] = [[0, 0, 9, 5.2, 0.4], [-8.5, 3.5, 5.5, 2.8, 0.3], [7.5, 5, 4.5, 2.2, 0.3], [4, -7, 6, 3, 0.3]];
const graosDe = (g: THREE.Group, montes: [number, number, number, number, number][], n: number) => {
  const gr = pontos(n, 0.16, texPonto(), false);
  cada(n, (i) => {
    const m = montes[Math.floor(rnd(i, 9) * montes.length)];
    const y = rnd(i, 1) * m[3];
    const r = m[4] + (m[2] - m[4]) * (1 - y / m[3]) + 0.04;
    const a = rnd(i, 2) * Math.PI * 2;
    gr.p.setXYZ(i, m[0] + Math.cos(a) * r, y + 0.04, m[1] + Math.sin(a) * r);
    const v = 0.7 + 0.3 * rnd(i, 3);
    gr.c.setXYZ(i, 0.95 * v, 0.78 * v, 0.48 * v);
  });
  g.add(gr.obj);
  return gr;
};
const construirS = () => {
  const g = mundo(0);
  MONTES.forEach(([x, z, r, h, rt]) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, r, h, 56, 1), areiaMat());
    m.position.set(x, h / 2, z);
    g.add(m);
  });
  const gr = graosDe(g, MONTES, 2600);
  piso(g, -0.02, 60, "#1a1a24");
  luzes(g, V(0, 2, 0), 22, V(-8, 6, 7), [8, 12, 8]);
  return { g, gr };
};
const atualizarS = (w: ReturnType<typeof construirS>, t: number) => {
  cada(w.gr.n, (i) => {
    const s = 0.65 + 0.5 * Math.pow(0.5 + 0.5 * Math.sin(t * 5 + i * 7.3), 6);
    const v = 0.7 + 0.3 * rnd(i, 3);
    w.gr.c.setXYZ(i, 0.95 * v * s, 0.78 * v * s, 0.48 * v * s);
  });
  w.gr.c.needsUpdate = true;
};

// ---------- Mundo 1: átomos de silício e oxigênio ----------
const SI: [number, number, number][] = [];
const OX: [number, number, number][] = [];
cada(4, (ix) => cada(4, (iy) => cada(4, (iz) => {
  SI.push([ix * 2 - 3, iy * 2 - 3, iz * 2 - 3]);
  if (ix < 3) OX.push([ix * 2 - 2, iy * 2 - 3, iz * 2 - 3]);
  if (iz < 3) OX.push([ix * 2 - 3, iy * 2 - 3, iz * 2 - 2]);
})));
const CENT_AT = V(0, 4.5, 0);
const construirAT = () => {
  const g = mundo(1);
  const rot = new THREE.Group();
  rot.position.copy(CENT_AT);
  g.add(rot);
  const mSi = new THREE.MeshStandardMaterial({ color: "#7f9bff", metalness: 0.7, roughness: 0.22 });
  const mO = new THREE.MeshStandardMaterial({ color: "#ff5a5a", metalness: 0.1, roughness: 0.4, emissive: new THREE.Color("#ff2020"), emissiveIntensity: 0.3 });
  const mB = new THREE.MeshStandardMaterial({ color: "#aab2c4", metalness: 0.8, roughness: 0.3 });
  const si = new THREE.InstancedMesh(new THREE.SphereGeometry(0.66, 28, 18), mSi, SI.length);
  const ox = new THREE.InstancedMesh(new THREE.SphereGeometry(0.38, 24, 16), mO, OX.length);
  const lig = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.1, 0.1, 2, 8), mB, OX.length);
  si.frustumCulled = ox.frustumCulled = lig.frustumCulled = false;
  rot.add(si, ox, lig);
  cada(SI.length, (i) => si.setMatrixAt(i, new THREE.Matrix4().makeTranslation(...SI[i])));
  const calor = new THREE.PointLight("#ff7a2a", 0, 40, 1.4);
  calor.position.set(0, -5, 0);
  g.add(calor);
  piso(g, -4, 50, "#14141f");
  luzes(g, V(0, 4, 0), 24, V(-8, 6, 7), [8, 12, 8]);
  return { g, rot, si, ox, lig, mSi, mO, calor };
};
const M4 = new THREE.Matrix4();
const Q0 = new THREE.Quaternion();
const atualizarAT = (w: ReturnType<typeof construirAT>, t: number) => {
  w.rot.rotation.y = t * 0.35;
  w.rot.rotation.x = 0.18;
  const quente = janela(t, T.forno - 0.2, T.forno + 0.5, T.separa + 1, T.separa + 2.5);
  w.calor.intensity = quente * (80 + 25 * Math.sin(t * 17));
  w.mSi.emissive.set("#ff6a1c").multiplyScalar(quente * 0.35);
  const sepIni = T.separa + 0.2;
  cada(OX.length, (i) => {
    const d = rnd(i, 4) * 1.5;
    const s = liso(t, sepIni + d, sepIni + d + 2.6);
    const b = OX[i];
    const dir = V(b[0], b[1] + 6, b[2]).normalize().multiplyScalar(26 * s);
    const esc = 1 - liso(t, sepIni + d + 1.4, sepIni + d + 2.6);
    w.ox.setMatrixAt(i, M4.compose(V(b[0] + dir.x, b[1] + dir.y, b[2] + dir.z), Q0, V(esc, esc, esc).addScalar(1e-4)));
    const along = i % 2 === 0 ? 0 : 1;
    const q = new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), along === 0 ? Math.PI / 2 : 0);
    if (OX[i][2] % 2 !== 0 && i % 2 === 1) q.setFromAxisAngle(V(1, 0, 0), Math.PI / 2);
    const lb = 1 - liso(t, sepIni + d, sepIni + d + 0.5);
    w.lig.setMatrixAt(i, M4.compose(V(b[0], b[1], b[2]), q, V(lb, lb, lb).addScalar(1e-4)));
  });
  w.ox.instanceMatrix.needsUpdate = w.lig.instanceMatrix.needsUpdate = true;
  const brilho = liso(t, T.separa + 1.2, T.puro + 0.5);
  w.mSi.color.set("#7f9bff").lerp(new THREE.Color("#dbe8ff"), brilho);
  w.mSi.metalness = 0.7 + 0.3 * brilho;
};

// ---------- Mundo 2: cadinho e lingote ----------
const YB0 = 5;
const ybase = (t: number) => YB0 + 14 * liso(t, T.lingote - 0.2, T.lingote + 3.0);
const compr = (t: number) => 16 * liso(t, T.merg + 0.8, T.lingote - 0.1);
const construirCR = () => {
  const g = mundo(2);
  const grafite = new THREE.MeshStandardMaterial({ color: "#2b2e38", metalness: 0.5, roughness: 0.5, side: THREE.DoubleSide });
  const parede = new THREE.Mesh(new THREE.CylinderGeometry(7.4, 6.6, 6, 64, 1, true), grafite);
  parede.position.y = 3;
  g.add(parede, new THREE.Mesh(new THREE.CylinderGeometry(6.6, 6.6, 0.4, 64), grafite));
  g.children[g.children.length - 1].position.y = 0.2;
  const mMelt = new THREE.MeshStandardMaterial({ color: "#ff9a3c", emissive: new THREE.Color("#ff6a14"), emissiveIntensity: 1.6, roughness: 0.2, metalness: 0.2 });
  const melt = new THREE.Mesh(new THREE.CylinderGeometry(6.9, 6.9, 0.2, 64), mMelt);
  melt.position.y = 4.9;
  g.add(melt);
  const aq = new THREE.Mesh(new THREE.TorusGeometry(8.4, 0.5, 14, 64), new THREE.MeshStandardMaterial({ color: "#c46a2c", emissive: new THREE.Color("#ff4a10"), emissiveIntensity: 0.9, roughness: 0.4, metalness: 0.5 }));
  aq.rotation.x = Math.PI / 2;
  aq.position.y = 2.2;
  g.add(aq);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(10, 11, 1.2, 64), metal("#3a3f4d", 0.4));
  base.position.y = -0.6;
  g.add(base);
  // cristal: haste, ombro cônico, corpo
  const mCrist = new THREE.MeshPhysicalMaterial({ color: "#aeb8cc", metalness: 1, roughness: 0.16, clearcoat: 0.6 });
  const rod = new THREE.Group();
  g.add(rod);
  const haste = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 60, 16), metal("#c9ced6", 0.2));
  const ombro = new THREE.Mesh(new THREE.CylinderGeometry(3, 0.35, 2.6, 48), mCrist);
  const corpo = new THREE.Mesh(new THREE.CylinderGeometry(3, 3, 1, 48), mCrist);
  rod.add(haste, ombro, corpo);
  const vapor = pontos(260, 0.5, texPonto(), true);
  g.add(vapor.obj);
  const calor = new THREE.PointLight("#ff7a2a", 40, 50, 1.4);
  calor.position.set(0, 7, 0);
  g.add(calor);
  piso(g, -1.2, 60, "#12141e");
  luzes(g, V(0, 8, 0), 26, V(-8, 8, 8), [8, 14, 10]);
  return { g, rod, haste, ombro, corpo, mMelt, vapor, mCrist, melt };
};
const atualizarCR = (w: ReturnType<typeof construirCR>, t: number) => {
  const yb = ybase(t);
  const len = compr(t);
  const tocar = liso(t, T.cristal - 0.2, T.merg + 0.8);
  const yPonta = len > 0.01 ? yb : 15 - 10 * tocar; // antes de puxar, a ponta desce até tocar o líquido
  const comp = Math.max(len, 0.5);
  w.rod.rotation.y = t * 0.8;
  const ombroH = 2.6;
  const corpoH = Math.max(comp - ombroH, 1e-3);
  w.corpo.scale.y = corpoH;
  w.corpo.position.y = yPonta + corpoH / 2;
  w.ombro.position.y = yPonta + corpoH + ombroH / 2;
  w.corpo.visible = len > ombroH + 0.05;
  w.ombro.visible = tocar > 0.01;
  w.ombro.scale.setScalar(1);
  const topo = yPonta + corpoH + ombroH;
  w.haste.position.y = topo + 30 - 1.5;
  w.mMelt.emissiveIntensity = 1.4 + 0.35 * Math.sin(t * 3) - 0.9 * liso(t, T.lingote + 1.2, T.lingote + 3.2);
  w.melt.visible = true;
  w.mCrist.emissive.set("#ff6a14").multiplyScalar(0.25 * (1 - liso(t, T.lingote, T.lingote + 3)));
  w.mCrist.emissiveIntensity = 1;
  cada(w.vapor.n, (i) => {
    const u = frac(i / w.vapor.n + t * 0.1 + rnd(i, 7));
    const a = rnd(i, 1) * 6.283 + t * 0.4;
    const r = 1 + rnd(i, 2) * 5.5;
    w.vapor.p.setXYZ(i, Math.cos(a) * r, 5.2 + u * 9, Math.sin(a) * r);
    const bb = (1 - u) * 0.22 * (1 - liso(t, T.lingote + 1, T.lingote + 3));
    w.vapor.c.setXYZ(i, 1.0 * bb, 0.55 * bb, 0.22 * bb);
  });
  w.vapor.p.needsUpdate = w.vapor.c.needsUpdate = true;
};

// ---------- Mundo 3: fatias (wafers) ----------
const NF = 14;
const construirFA = () => {
  const g = mundo(3);
  const mats: THREE.MeshPhysicalMaterial[] = [];
  const discos: THREE.Mesh[] = [];
  cada(NF, (i) => {
    const m = new THREE.MeshPhysicalMaterial({ color: "#9aa3b8", metalness: 1, roughness: 0.55, clearcoat: 0.8, clearcoatRoughness: 0.1, iridescence: 0 });
    mats.push(m);
    const d = new THREE.Mesh(new THREE.CylinderGeometry(3.6, 3.6, 0.6, 72), m);
    discos.push(d);
    g.add(d);
  });
  const mFio = new THREE.MeshBasicMaterial({ color: "#12d6ff", transparent: true, opacity: 0, toneMapped: false });
  const fios: THREE.Mesh[] = [];
  cada(NF - 1, () => {
    const f = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 9, 8), mFio);
    f.rotation.z = Math.PI / 2;
    fios.push(f);
    g.add(f);
  });
  const fag = pontos(160, 0.2, texPonto(), true);
  g.add(fag.obj);
  piso(g, 0, 50, "#14161f");
  luzes(g, V(0, 6, 0), 22, V(-8, 8, 7), [7, 12, 9]);
  return { g, mats, discos, fios, mFio, fag };
};
const atualizarFA = (w: ReturnType<typeof construirFA>, t: number) => {
  const cortando = janela(t, T.fatia - 0.2, T.fatia + 0.2, T.wafers - 0.1, T.wafers + 0.3);
  w.mFio.opacity = 0.9 * cortando;
  const abre = liso(t, T.fatia, T.wafers + 0.2);
  const arruma = liso(t, T.polido - 0.2, T.polido + 1.8);
  cada(NF, (i) => {
    const sep = 0.65 + abre * 0.55;
    const y0 = 1 + i * sep;
    const girar = arruma * 0.0;
    w.discos[i].position.set(0, y0, girar);
    w.discos[i].rotation.y = i * 0.2 * (1 - arruma) + t * 0.15 * arruma;
    const pol = liso(t, T.polido + i * 0.04, T.polido + 1.6 + i * 0.04);
    w.mats[i].roughness = 0.55 - 0.47 * pol;
    w.mats[i].color.set("#9aa3b8").lerp(new THREE.Color("#e4ebf7"), pol);
    w.mats[i].iridescence = 0.6 * pol;
  });
  cada(NF - 1, (i) => {
    const y = 1 + i * (0.65 + abre * 0.55) + 0.3 + (0.65 + abre * 0.55 - 0.6) / 2 + 0.3;
    w.fios[i].position.set(0, y - 0.3, 0.6 * Math.sin(t * 40 + i));
    w.fios[i].visible = w.mFio.opacity > 0.02;
  });
  cada(w.fag.n, (i) => {
    const a = rnd(i, 1) * 6.28;
    const u = frac(t * 0.8 + rnd(i, 2));
    w.fag.p.setXYZ(i, Math.cos(a) * 3.6 * (0.6 + 0.6 * u), 1 + rnd(i, 3) * (NF * 0.9), Math.sin(a) * 3.6 * (0.6 + 0.6 * u));
    const b = cortando * 0.5 * (1 - u);
    w.fag.c.setXYZ(i, 0.3 * b, 0.85 * b, b);
  });
  w.fag.p.needsUpdate = w.fag.c.needsUpdate = true;
};

// ---------- Mundo 4: sala limpa ----------
const construirSL = () => {
  const g = mundo(4);
  const chao = new THREE.Mesh(new THREE.BoxGeometry(80, 1, 60), new THREE.MeshStandardMaterial({ color: "#2a2d38", roughness: 0.35, metalness: 0.5 }));
  chao.position.y = -0.5;
  g.add(chao);
  // grade do piso
  const gradeM = new THREE.MeshStandardMaterial({ color: "#0c0e14", roughness: 0.6, metalness: 0.4 });
  for (let i = -19; i <= 19; i++) {
    g.add(caixa(0.12, 0.05, 60, gradeM, i * 2, 0.02, 0));
  }
  for (let j = -14; j <= 14; j++) g.add(caixa(80, 0.05, 0.12, gradeM, 0, 0.02, j * 2));
  // teto com painéis de luz amarela
  const tetoM = new THREE.MeshStandardMaterial({ color: "#3a3d4a", roughness: 0.7 });
  const painelM = new THREE.MeshStandardMaterial({ color: "#ffd36a", emissive: new THREE.Color("#ffc030"), emissiveIntensity: 1.5, roughness: 0.5 });
  g.add(caixa(80, 0.8, 60, tetoM, 0, 25, 0));
  for (let i = -3; i <= 3; i++) for (let j = -2; j <= 2; j++) g.add(caixa(8, 0.3, 6, painelM, i * 10.5, 24.5, j * 10.5));
  // paredes de fundo e equipamentos
  const paredeM = new THREE.MeshStandardMaterial({ color: "#d9dde8", roughness: 0.5, metalness: 0.2 });
  g.add(caixa(80, 26, 1, paredeM, 0, 12, -30));
  const tinta = ["#3b6bff", "#8b3dff", "#12d6ff"];
  cada(8, (i) => {
    const h = 6 + rnd(i, 1) * 5;
    const eq = new THREE.Group();
    eq.add(caixa(7, h, 6, new THREE.MeshStandardMaterial({ color: "#eef0f6", roughness: 0.35, metalness: 0.3 }), 0, h / 2, 0));
    eq.add(caixa(5.4, 0.35, 0.3, new THREE.MeshStandardMaterial({ color: tinta[i % 3], emissive: new THREE.Color(tinta[i % 3]), emissiveIntensity: 0.9 }), 0, h * 0.6, 3.05));
    eq.position.set(-30 + i * 8.6, 0, -22 + (i % 2) * 2);
    g.add(eq);
  });
  // pedestal e disco
  const ped = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 2.2, 3, 40), metal("#c9ced6", 0.3));
  ped.position.y = 1.5;
  g.add(ped);
  const mDisco = new THREE.MeshPhysicalMaterial({ color: "#e4ebf7", metalness: 1, roughness: 0.08, clearcoat: 1, iridescence: 0.8 });
  const disco = new THREE.Mesh(new THREE.CylinderGeometry(5, 5, 0.25, 96), mDisco);
  disco.position.y = 3.2;
  g.add(disco);
  const ar = pontos(1400, 0.18, texPonto(), true);
  const po = pontos(34, 0.55, texPonto(), false);
  g.add(ar.obj, po.obj);
  luzes(g, V(0, 5, 0), 30, V(-6, 10, 10), [8, 18, 12]);
  return { g, disco, ar, po };
};
const atualizarSL = (w: ReturnType<typeof construirSL>, t: number) => {
  w.disco.rotation.y = t * 0.25;
  const fl = (t - T.sala) * 1.0;
  cada(w.ar.n, (i) => {
    const x = (rnd(i, 1) - 0.5) * 60;
    const z = (rnd(i, 2) - 0.5) * 40 - 4;
    const y = 24 - frac(rnd(i, 3) + t * 0.18) * 24;
    w.ar.p.setXYZ(i, x, y, z);
    const bb = 0.1 + 0.25 * liso(t, T.sala - 0.5, T.filtrado + 0.5);
    w.ar.c.setXYZ(i, 0.5 * bb, 0.8 * bb, bb);
  });
  w.ar.p.needsUpdate = w.ar.c.needsUpdate = true;
  cada(w.po.n, (i) => {
    const ini = T.poeira - 1.4 + rnd(i, 4) * 0.6;
    const s = t - ini;
    const x0 = (rnd(i, 1) - 0.5) * 36;
    const z0 = (rnd(i, 2) - 0.5) * 16 + 4;
    const y = Math.max(-1, 12 - s * (s > 0 ? 1.0 + 2.2 * liso(s, 1.6, 3.2) : 0));
    const vis = s > 0 && y > 0 ? 1 : 0;
    w.po.p.setXYZ(i, x0 + Math.sin(s * 1.5 + i) * 0.8, y, z0);
    w.po.c.setXYZ(i, 0.55 * vis * 0.9, 0.34 * vis * 0.9, 0.2 * vis * 0.9);
  });
  w.po.p.needsUpdate = w.po.c.needsUpdate = true;
};

// ---------- Mundo 5: corte do disco ----------
const OXH = 0.8;
const REH = 1.2;
const SEGS: [number, number, number][] = [[-13, -9, 0], [-9, -6, 1], [-6, -1.5, 0], [-1.5, 1.5, 1], [1.5, 6, 0], [6, 9, 1], [9, 13, 0]];
const SLOTS = [-7.5, 0, 7.5];
const DEPTH = 4;
const frusto = (xt: number, hxt: number, hzt: number, yt: number, xb: number, hxb: number, hzb: number, yb: number, m: THREE.Material) => {
  const v = [
    [xt - hxt, yt, -hzt], [xt + hxt, yt, -hzt], [xt + hxt, yt, hzt], [xt - hxt, yt, hzt],
    [xb - hxb, yb, -hzb], [xb + hxb, yb, -hzb], [xb + hxb, yb, hzb], [xb - hxb, yb, hzb],
  ];
  const idx = [0, 1, 5, 0, 5, 4, 1, 2, 6, 1, 6, 5, 2, 3, 7, 2, 7, 6, 3, 0, 4, 3, 4, 7, 0, 2, 1, 0, 3, 2, 4, 5, 6, 4, 6, 7];
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(v.flat()), 3));
  geo.setIndex(idx);
  const mesh = new THREE.Mesh(geo, m);
  mesh.frustumCulled = false;
  return mesh;
};
const CURVAS_CU = [
  [[-12, 6.4, -1.4], [-8, 6.4, -1.4], [-6, 6.4, 1.2], [-1, 6.4, 1.2], [2, 6.4, -1.0], [8, 6.4, -1.0], [12, 6.4, 0.4]],
  [[-12, 7.6, 1.2], [-7, 7.6, 1.2], [-3, 7.6, -1.2], [3, 7.6, -1.2], [7, 7.6, 1.2], [12, 7.6, 1.2]],
];
const construirCO = () => {
  const g = mundo(5);
  const sub = caixa(26, 3, DEPTH, metal("#8794b0", 0.3), 0, -1.5, 0);
  g.add(sub);
  const mDop = new THREE.MeshStandardMaterial({ color: "#12d6ff", emissive: new THREE.Color("#12d6ff"), emissiveIntensity: 1.1, roughness: 0.4 });
  const dop = SLOTS.map((x) => {
    const d = camada(3, DEPTH + 0.02, mDop, x, -0.7);
    g.add(d);
    return d;
  });
  const mOx = fisico("#7fbaff", { transparent: true, opacity: 0.6, roughness: 0.15, clearcoat: 1, depthWrite: false });
  const mRe = new THREE.MeshStandardMaterial({ color: "#ffb347", roughness: 0.4, metalness: 0.1 });
  const mReL = new THREE.MeshStandardMaterial({ color: "#ffb347", roughness: 0.4, metalness: 0.1, emissive: new THREE.Color("#8b3dff"), emissiveIntensity: 0 });
  const ox = SEGS.map(([a, b]) => {
    const c = camada(b - a, DEPTH, mOx, (a + b) / 2, 0);
    g.add(c);
    return c;
  });
  const re = SEGS.map(([a, b, s]) => {
    const c = camada(b - a, DEPTH, s ? mReL : mRe, (a + b) / 2, OXH);
    g.add(c);
    return c;
  });
  const gate = SLOTS.map((x) => {
    const c = camada(1.1, DEPTH - 0.4, metal("#e0b04a", 0.25), x, 0.0);
    g.add(c);
    return c;
  });
  // luz, máscara, lente e feixes
  const fonte = caixa(60, 0.6, 22, new THREE.MeshBasicMaterial({ color: "#a068ff", toneMapped: false }), 0, 22, 0);
  g.add(fonte);
  const mascM = (c: string) => new THREE.MeshStandardMaterial({ color: c, metalness: 0.6, roughness: 0.35 });
  const mascara = (c: string) => {
    const m = new THREE.Group();
    const mm = mascM(c);
    [[-22, 8], [-7.5, 9], [7.5, 9], [22, 8]].forEach(([x, w]) => m.add(caixa(w, 0.4, 8, mm, x, 0, 0)));
    m.add(caixa(52, 0.4, 4, mm, 0, 0, 6), caixa(52, 0.4, 4, mm, 0, 0, -6));
    m.position.y = 14;
    g.add(m);
    return m;
  };
  const m1 = mascara("#232736");
  const m2 = mascara("#4a2c78");
  const lente = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 24), fisico("#bcd8ff", { transparent: true, opacity: 0.28, roughness: 0.05, clearcoat: 1, depthWrite: false }));
  lente.scale.set(24, 1.3, 7);
  lente.position.y = 9;
  g.add(lente);
  const mFeixe = new THREE.MeshBasicMaterial({ color: "#a068ff", transparent: true, opacity: 0, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
  const feixes = new THREE.Group();
  SLOTS.forEach((x) => {
    feixes.add(frusto(x * 2, 3, 4, 14, x * 2, 3, 4, 9.2, mFeixe), frusto(x * 2, 3, 4, 9.2, x, 1.5, 2, 2.0, mFeixe));
  });
  g.add(feixes);
  // camadas empilhadas
  const cores = ["#3a5bd9", "#8b3dff", "#12a8d6", "#3b6bff", "#a76bff"];
  const alts = [1.6, 1.0, 1.0, 1.0, 1.0];
  let y0 = 0;
  const pilha = cores.map((c, i) => {
    const cm = fisico(c, { roughness: 0.28, clearcoat: 0.8, transparent: true, opacity: 0.93, metalness: 0.15 });
    const l = camada(26.3, DEPTH + 0.3, cm, 0, y0);
    y0 += alts[i];
    g.add(l);
    return { l, h: alts[i], m: cm };
  });
  // fios de cobre e vias
  const cobreM = new THREE.MeshStandardMaterial({ color: "#d9803a", metalness: 1, roughness: 0.22, emissive: new THREE.Color("#ff6a1c"), emissiveIntensity: 0.15 });
  const fios = CURVAS_CU.map((p) => {
    const cv = new THREE.CatmullRomCurve3(p.map((q) => V(q[0], q[1], q[2])), false, "catmullrom", 0.3);
    const geo = new THREE.TubeGeometry(cv, 140, 0.34, 12);
    const m = new THREE.Mesh(geo, cobreM);
    g.add(m);
    return { cv, geo, m, total: geo.index!.count };
  });
  const vias = [-10, -4, 3, 9].map((x, i) => {
    const v = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 1.6, 16), cobreM);
    v.position.set(x, 6.4 - 0.6 + (i % 2) * 1.2, i % 2 ? 1.2 : -1.2);
    g.add(v);
    return v;
  });
  const pulsos = pontos(160, 0.4, texPonto(), true);
  g.add(pulsos.obj);
  const gas = pontos(360, 0.26, texPonto(), true);
  const lav = pontos(140, 0.3, texPonto(), true);
  const ion = pontos(300, 0.3, texPonto(), true);
  g.add(gas.obj, lav.obj, ion.obj);
  piso(g, -3, 70, "#12152a");
  luzes(g, V(0, 3, 0), 30, V(-8, 10, 10), [8, 16, 12]);
  return { g, sub, dop, ox, re, gate, mReL, fonte, m1, m2, lente, mFeixe, feixes, pilha, fios, vias, pulsos, gas, lav, ion, mOx, cobreM };
};
const atualizarCO = (w: ReturnType<typeof construirCO>, t: number) => {
  const oxCresc = liso(t, T.vidro, T.oxido + 1.4);
  const reCresc = liso(t, T.resina6, T.resina6 + 1.6);
  const revelou = liso(t, T.revel, T.revel + 1.4);
  const corroido = liso(t, T.corroi, T.gravado + 0.6);
  const resSai = liso(t, T.resina11 - 0.1, T.resina11 + 1.2);
  const camadas = t >= T.dezenas - 0.2;
  SEGS.forEach(([, , s], i) => {
    const oxH = OXH * oxCresc * (s ? 1 - corroido : 1);
    altura(w.ox[i], camadas ? 0 : oxH);
    const reH = REH * reCresc * (s ? 1 - revelou : 1) * (1 - resSai);
    altura(w.re[i], reH);
    w.re[i].position.y = OXH;
  });
  w.re.forEach((r, i) => {
    if (SEGS[i][2]) w.mReL.color.set("#ffb347").lerp(new THREE.Color("#fff1c9"), liso(t, T.luz8 + 0.4, T.luz8 + 1.0));
  });
  w.mReL.emissiveIntensity = 1.4 * janela(t, T.luz8, T.luz8 + 0.4, T.resina8 + 0.8, T.revel);
  // luz, máscara, lente, feixes
  const optica = janela(t, T.uv - 0.4, T.uv + 0.4, T.revel - 0.2, T.revel + 0.4);
  const trocaMasc = liso(t, T.outra - 0.2, T.outra + 1.0);
  const m1fora = camadas ? 1 : trocaMasc;
  w.m1.position.x = -70 * m1fora;
  w.m1.visible = optica > 0.01 || (t > T.uv - 0.6 && t < T.dezenas && m1fora < 0.99);
  const m2in = (1 - liso(t, T.outra + 0.5, T.outra + 1.8)) * 70;
  w.m2.position.x = m2in;
  w.m2.visible = t > T.outra - 0.1 && t < T.dezenas - 0.1;
  const mostraMasc = t > T.uv - 0.6 && t < T.dezenas;
  w.m1.visible = mostraMasc && m1fora < 0.99;
  w.m1.position.y = 14 + (1 - liso(t, T.mascara - 0.3, T.mascara + 0.5)) * 6;
  w.lente.visible = t > T.lente - 0.4 && t < T.dezenas - 0.2;
  w.lente.position.y = 9 + (1 - liso(t, T.lente - 0.3, T.lente + 0.5)) * 4;
  const expo = janela(t, T.luz8 - 0.2, T.luz8 + 0.3, T.resina8 + 1.0, T.revel - 0.1) + janela(t, T.uv + 0.5, T.uv + 1.0, T.encolhe + 2.2, T.luz8 - 0.3) * 0.7;
  w.mFeixe.opacity = 0.34 * expo;
  w.feixes.visible = expo > 0.01 && t < T.dezenas;
  w.fonte.visible = expo > 0.01 || (t > T.uv && t < T.revel);
  (w.fonte.material as THREE.MeshBasicMaterial).color.setRGB(0.5 * (0.3 + 0.7 * expo), 0.22 * (0.3 + 0.7 * expo), 1.0 * (0.3 + 0.7 * expo));
  // gotas do revelador
  cada(w.lav.n, (i) => {
    const s = t - (T.revel + 0.1);
    const on = s > 0 && s < 2.2 ? 1 : 0;
    const x = SLOTS[i % 3] + (rnd(i, 1) - 0.5) * 2.8;
    const y = 3 - frac(rnd(i, 2) + t * 1.4) * 3.4;
    w.lav.p.setXYZ(i, x, y, (rnd(i, 3) - 0.5) * 3);
    const bb = on * 0.7;
    w.lav.c.setXYZ(i, 0.9 * bb, 0.6 * bb, 0.2 * bb);
  });
  w.lav.p.needsUpdate = w.lav.c.needsUpdate = true;
  // gás de corrosão
  cada(w.gas.n, (i) => {
    const on = janela(t, T.gas, T.gas + 0.4, T.gravado + 1.6, T.gravado + 2.2);
    const x = SLOTS[i % 3] + (rnd(i, 1) - 0.5) * 2.8;
    const topo = 9;
    const y = topo - frac(rnd(i, 2) + t * 0.9) * (topo + 0.2);
    const pisoY = OXH * (1 - corroido);
    w.gas.p.setXYZ(i, x, Math.max(y, pisoY + 0.02), (rnd(i, 3) - 0.5) * 3.2);
    const bb = on * 0.8;
    w.gas.c.setXYZ(i, 0.3 * bb, 0.95 * bb, 1.1 * bb);
  });
  w.gas.p.needsUpdate = w.gas.c.needsUpdate = true;
  // íons
  cada(w.ion.n, (i) => {
    const on = janela(t, T.ions, T.ions + 0.3, T.transistores + 0.5, T.transistores + 1.0);
    const x = SLOTS[i % 3] + (rnd(i, 1) - 0.5) * 2.6;
    const u = frac(rnd(i, 2) + t * 1.8);
    w.ion.p.setXYZ(i, x, 11 - u * 11.6, (rnd(i, 3) - 0.5) * 3);
    const bb = on * (0.4 + 0.7 * (1 - u));
    w.ion.c.setXYZ(i, 0.8 * bb, 0.5 * bb, 1.2 * bb);
  });
  w.ion.p.needsUpdate = w.ion.c.needsUpdate = true;
  const doped = liso(t, T.ions + 0.6, T.transistores + 0.6);
  w.dop.forEach((d) => altura(d, 0.7 * doped * (1 - 0.0)));
  w.dop.forEach((d, i) => {
    d.visible = d.visible && !(t >= T.dezenas);
  });
  const gateH = liso(t, T.transistores + 0.4, T.transistores + 1.4);
  w.gate.forEach((gt, i) => altura(gt, 0.5 * gateH * (camadas ? 0 : 1)));
  // pilha de camadas e fios
  w.pilha.forEach((p, i) => {
    const a = T.dezenas + 0.1 + i * 0.75;
    altura(p.l, p.h * liso(t, a, a + 0.7));
  });
  const cu = liso(t, T.cobre, T.cobre + 2.0);
  w.fios.forEach((f, i) => {
    const prog = liso(t, T.cobre + i * 0.6, T.cobre + 2.0 + i * 0.6);
    f.geo.setDrawRange(0, Math.floor((prog * f.total) / 6) * 6);
    f.m.visible = prog > 0.01;
  });
  w.vias.forEach((v, i) => {
    v.visible = t > T.cobre + 0.2 + i * 0.25;
  });
  const lig = liso(t, T.ligam - 0.3, T.ligam + 0.4);
  w.cobreM.emissiveIntensity = 0.15 + 0.5 * lig * (0.6 + 0.4 * Math.sin(t * 6));
  const n = w.pulsos.n;
  cada(n, (i) => {
    const f = w.fios[i % 2];
    const u = frac(i / n * 2 - t * 0.22);
    f.cv.getPointAt(u, tmp);
    w.pulsos.p.setXYZ(i, tmp.x, tmp.y + 0.05, tmp.z);
    const bb = lig * (0.2 + 0.8 * Math.pow(0.5 + 0.5 * Math.sin((u * 8 - t * 1.5) * Math.PI), 3));
    w.pulsos.c.setXYZ(i, 0.3 * bb, 0.85 * bb, bb);
  });
  w.pulsos.p.needsUpdate = w.pulsos.c.needsUpdate = true;
};

// ---------- Mundo 6: disco com os chips ----------
const DIES: [number, number][] = [];
for (let x = -11; x <= 11; x += 1.4) for (let z = -11; z <= 11; z += 1.1) if ((Math.abs(x) + 0.55) ** 2 + (Math.abs(z) + 0.43) ** 2 < 11.5 * 11.5) DIES.push([x, z]);
const RUIM = DIES.map((_, i) => rnd(i, 17) < 0.1);
const construirDI = () => {
  const g = mundo(6);
  const disco = new THREE.Mesh(new THREE.CylinderGeometry(12.4, 12.4, 0.5, 120), new THREE.MeshPhysicalMaterial({ color: "#8e97ab", metalness: 1, roughness: 0.12, clearcoat: 1 }));
  disco.position.y = 0.25;
  g.add(disco);
  const dm = new THREE.MeshStandardMaterial({ color: "#ffffff", metalness: 0.8, roughness: 0.22 });
  const dies = new THREE.InstancedMesh(new THREE.BoxGeometry(1.15, 0.14, 0.88), dm, DIES.length);
  dies.frustumCulled = false;
  dies.castShadow = dies.receiveShadow = true;
  g.add(dies);
  // linha de teste e lâmina
  const mLinha = new THREE.MeshBasicMaterial({ color: "#12d6ff", transparent: true, opacity: 0, toneMapped: false });
  const linha = caixa(26, 0.06, 0.12, mLinha, 0, 0.6, 0);
  g.add(linha);
  const lamina = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.2, 0.1, 64), metal("#dfe5f0", 0.2));
  lamina.rotation.z = Math.PI / 2;
  g.add(lamina);
  const fa = pontos(160, 0.22, texPonto(), true);
  g.add(fa.obj);
  piso(g, 0, 70, "#12152a");
  luzes(g, V(0, 1, 0), 24, V(-8, 8, 9), [8, 14, 10]);
  return { g, disco, dies, mLinha, linha, lamina, fa };
};
const Q1 = new THREE.Quaternion();
const COR = new THREE.Color();
const atualizarDI = (w: ReturnType<typeof construirDI>, t: number) => {
  const tt = T.testado;
  const corta = liso(t, T.serra15 - 0.3, T.serra15 + 3.2);
  const caiu = liso(t, T.serra15 + 1.0, T.serra15 + 2.4);
  cada(DIES.length, (i) => {
    const [x, z] = DIES[i];
    const s = (z + 11) / 22;
    const a = liso(t, tt + s * 2.4, tt + s * 2.4 + 0.3);
    const hue = 0.62 + 0.16 * (x / 12) + 0.04 * Math.sin(z * 0.5 + t);
    COR.setHSL(hue, 0.55, 0.52);
    const res = RUIM[i] ? COR.clone().set("#ff4d5e") : COR.clone().set("#2fe38a");
    COR.lerp(res, a);
    w.dies.setColorAt(i, COR);
    const f = 1 + 0.16 * corta;
    const baixo = RUIM[i] ? caiu : 0;
    const esc = 1 - baixo;
    w.dies.setMatrixAt(i, M4.compose(V(x * f, 0.57 - baixo * 1.2, z * f), Q1, V(esc, esc, esc).addScalar(1e-4)));
  });
  w.dies.instanceMatrix.needsUpdate = true;
  if (w.dies.instanceColor) w.dies.instanceColor.needsUpdate = true;
  const sweep = janela(t, tt - 0.1, tt + 0.1, tt + 2.5, tt + 2.9);
  w.mLinha.opacity = 0.9 * sweep;
  w.linha.position.z = -11.5 + 23 * cl((t - tt) / 2.4);
  w.linha.visible = sweep > 0.01;
  // lâmina da serra
  const sw = janela(t, T.serra15 - 0.4, T.serra15 - 0.1, T.serra15 + 2.8, T.serra15 + 3.2);
  const pass = frac((t - T.serra15) * 0.7);
  w.lamina.position.set(-9 + 18 * Math.floor((t - T.serra15) * 0.7 + 2) % 18 * 0 + (-8 + 4 * Math.floor(Math.max(0, (t - T.serra15) * 0.7))), 1.7 * sw - 1.2, -13 + 26 * pass);
  w.lamina.visible = sw > 0.02;
  w.lamina.rotation.x = t * 20;
  cada(w.fa.n, (i) => {
    const bb = sw * (0.3 + 0.7 * rnd(i, 5));
    w.fa.p.setXYZ(i, w.lamina.position.x + (rnd(i, 1) - 0.5) * 1.6, 0.8 + rnd(i, 2) * 1.0, w.lamina.position.z + (rnd(i, 3) - 0.5) * 1.6);
    w.fa.c.setXYZ(i, 0.3 * bb, 0.9 * bb, bb);
  });
  w.fa.p.needsUpdate = w.fa.c.needsUpdate = true;
  w.disco.rotation.y = 0;
};

// ---------- Mundo 7: chip embalado, em cima da areia ----------
const MONTES_PK: [number, number, number, number, number][] = [[0, 0, 12, 2.5, 7], [-11, 5, 6, 3, 0.4], [10, 6, 5, 2.4, 0.3], [9, -8, 6, 3.2, 0.4], [-9, -9, 5, 2.2, 0.3]];
const construirPK = () => {
  const g = mundo(7);
  MONTES_PK.forEach(([x, z, r, h, rt]) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, r, h, 56, 1), areiaMat());
    m.position.set(x, h / 2, z);
    g.add(m);
  });
  const gr = graosDe(g, MONTES_PK, 2400);
  const chip = new THREE.Group();
  const mPlast = new THREE.MeshPhysicalMaterial({ color: "#14161d", roughness: 0.35, clearcoat: 0.8, metalness: 0.2 });
  chip.add(caixa(8, 1.0, 8, mPlast, 0, 0.9, 0));
  const mTampa = new THREE.MeshStandardMaterial({ color: "#c4ccdb", metalness: 1, roughness: 0.18 });
  chip.add(caixa(5.2, 0.16, 5.2, mTampa, 0, 1.46, 0));
  const mPino = new THREE.MeshStandardMaterial({ color: "#e0b04a", metalness: 1, roughness: 0.2, emissive: new THREE.Color("#12d6ff"), emissiveIntensity: 0 });
  cada(4, (lado) => cada(12, (i) => {
    const p = new THREE.Group();
    const u = -3.4 + i * (6.8 / 11);
    p.add(caixa(0.36, 0.14, 1.3, mPino, 0, 0.9, 4.45), caixa(0.36, 0.9, 0.14, mPino, 0, 0.45, 5.0));
    p.rotation.y = (lado * Math.PI) / 2;
    const q = new THREE.Group();
    q.rotation.y = (lado * Math.PI) / 2;
    p.rotation.y = 0;
    p.position.x = u;
    q.add(p);
    chip.add(q);
  }));
  chip.position.set(0, 2.5, 0);
  g.add(chip);
  piso(g, -0.02, 70, "#1a1a24");
  luzes(g, V(0, 3, 0), 28, V(-8, 7, 8), [8, 14, 9]);
  return { g, gr, chip, mPino, mTampa };
};
const atualizarPK = (w: ReturnType<typeof construirPK>, t: number) => {
  w.chip.rotation.y = 0.5 + t * 0.12;
  w.chip.position.y = 2.5 + 0.12 * Math.sin(t * 1.4);
  const pinosOn = janela(t, T.pinos - 0.1, T.pinos + 0.3, T.pinos + 2.0, T.pinos + 2.6);
  w.mPino.emissiveIntensity = 0.9 * pinosOn + 0.5 * liso(t, T.bilhoes - 0.2, T.bilhoes + 0.8) * (0.6 + 0.4 * Math.sin(t * 5));
  w.mTampa.emissive.set("#8b3dff").multiplyScalar(0.7 * liso(t, T.bilhoes - 0.2, T.bilhoes + 0.8) * (0.7 + 0.3 * Math.sin(t * 4)));
  w.mTampa.emissiveIntensity = 1;
  atualizarS(w as unknown as ReturnType<typeof construirS>, t);
};

// ---------- Câmera ----------
const AT0 = W(1, 0, 4.5, 0);
const CENAS: Cena[] = [
  { cena: 1, ks: [k(0, W(0, 0, 3, 0), 46, 24, 16), k(2.6, W(0, -1, 2.5, 1), 36, 70, 12), k(L(1) - 0.1, W(0, -1, 2, 1), 17, 100, 8)] },
  { cena: 2, ks: [k(L(1), AT0, 24, 20, 18), k(T.oxigenio, AT0, 20, 40, 14), k(T.separa, AT0, 24, 62, 12), k(T.puro, [OFF(1), 8, 0], 36, 80, 10), k(L(2) - 0.1, [OFF(1), 6, 0], 30, 95, 8)] },
  { cena: 3, ks: [k(L(2), W(2, 0, 7, 0), 38, 24, 16), k(T.cristal, W(2, 0, 8, 0), 30, 38, 14), k(T.merg, W(2, 0, 9, 0), 28, 50, 12), k(T.erguido, W(2, 0, 11, 0), 36, 62, 12), k(L(3) - 0.1, W(2, 0, 13, 0), 44, 70, 12)] },
  { cena: 4, ks: [k(L(3), W(2, 0, 11, 0), 46, -30, 10), k(T.lingote + 1.5, W(2, 0, 16, 0), 40, -45, 8), k(L(4) - 0.1, W(2, 0, 22, 0), 38, -60, 6)] },
  { cena: 5, ks: [k(L(4), W(3, 0, 5, 0), 26, 24, 10), k(T.fatia, W(3, 0, 5.5, 0), 26, 32, 8), k(T.wafers, W(3, 0, 6, 0), 32, 44, 6), k(T.polido, W(3, 0, 6.5, 0), 28, 20, 14), k(L(5) - 0.1, W(3, 0, 6.5, 0), 26, -10, 20)] },
  { cena: 6, ks: [k(L(5), W(4, 0, 6, 0), 40, 20, 18), k(T.filtrado, W(4, 0, 8, 0), 44, 28, 18), k(T.poeira, W(4, 0, 6, 0), 36, 14, 14), k(L(6) - 0.1, W(4, 0, 4, 0), 30, 8, 18)] },
  { cena: 7, ks: [k(L(6), W(5, 0, 1, 0), 32, 18, 14), k(T.vidro, W(5, 0, 1, 0), 28, 30, 12), k(T.oxido, W(5, -2, 1.2, 0), 18, 24, 12), k(T.resina6, W(5, -2, 1.8, 0), 18, 20, 14), k(L(7) - 0.1, W(5, 0, 2, 0), 26, 14, 16)] },
  { cena: 8, ks: [k(L(7), W(5, 0, 9, 0), 52, 20, 10), k(T.mascara, W(5, 0, 12, 0), 36, 28, 12), k(T.lente, W(5, 0, 9, 0), 40, 14, 6), k(T.encolhe, W(5, 0, 6, 0), 48, 0, 8), k(L(8) - 0.1, W(5, 0, 5, 0), 50, -12, 10)] },
  { cena: 9, ks: [k(L(8), W(5, 0, 6, 0), 46, -14, 8), k(T.luz8, W(5, -2, 2, 0), 24, -8, 12), k(T.resina8 + 0.4, W(5, 0, 2, 0), 22, 6, 14), k(T.revel, W(5, 0, 2, 0), 20, 10, 18), k(L(9) - 0.1, W(5, 0, 1.4, 0), 20, 16, 22)] },
  { cena: 10, ks: [k(L(9), W(5, 0, 3, 0), 30, 20, 26), k(T.gas, W(5, 0, 3, 0), 26, 14, 24), k(T.corroi, W(5, 0, 2, 0), 20, 8, 22), k(T.gravado, W(5, 0, 1, 0), 20, 14, 26), k(L(10) - 0.1, W(5, 0, 1, 0), 24, 22, 28)] },
  { cena: 11, ks: [k(L(10), W(5, 0, 5, 0), 36, -24, 14), k(T.ions, W(5, 0, 4, 0), 28, -18, 12), k(T.transistores, W(5, -1, 0.5, 0), 22, -14, 16), k(L(11) - 0.1, W(5, 0, 1, 0), 26, -10, 20)] },
  { cena: 12, ks: [k(L(11), W(5, 0, 6, 0), 54, 30, 14), k(T.resina11 + 0.4, W(5, 0, 5, 0), 50, 24, 12), k(T.outra, W(5, 0, 7, 0), 50, 18, 12), k(L(12) - 0.1, W(5, 0, 4, 0), 44, 12, 14)] },
  { cena: 13, ks: [k(L(12), W(5, 0, 2, 0), 38, 36, 18), k(T.camada, W(5, 0, 3, 0), 40, 46, 20), k(L(13) - 0.1, W(5, 0, 4, 0), 44, 54, 22)] },
  { cena: 14, ks: [k(L(13), W(5, 0, 5, 0), 36, 60, 30), k(T.ligam, W(5, 0, 5.5, 0), 30, 40, 34), k(L(14) - 0.1, W(5, 0, 5.5, 0), 40, 20, 40)] },
  { cena: 15, ks: [k(L(14), W(6, 0, 0.4, 0), 42, 14, 56), k(T.testado, W(6, 0, 0.4, 0), 36, 10, 62), k(T.serra15, W(6, 0, 0.4, 0), 32, -20, 54), k(T.embal - 0.3, W(6, 0, 0.4, 0), 26, -34, 46)] },
  { cena: 16, ks: [k(T.embal - 0.2, W(7, 0, 3.4, 0), 22, 10, 22), k(T.pinos, W(7, 0, 3, 0), 20, 45, 22), k(L(16) - 0.1, W(7, 0, 3.2, 0), 24, 80, 18)] },
  { cena: 17, ks: [k(L(16), W(7, 0, 3.4, 0), 32, 120, 20), k(T.bilhoes, W(7, 0, 3.4, 0), 30, 150, 18), k(DURACAO, W(7, 0, 3.6, 0), 28, 215, 14)] },
];
const estado = fazerCamera(CENAS);

const construir = (gl: THREE.WebGLRenderer) => {
  const pm = new THREE.PMREMGenerator(gl);
  const ambiente = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  const raiz = new THREE.Group();
  const S = construirS();
  const AT = construirAT();
  const CR = construirCR();
  const FA = construirFA();
  const SL = construirSL();
  const CO = construirCO();
  const DI = construirDI();
  const PK = construirPK();
  raiz.add(S.g, AT.g, CR.g, FA.g, SL.g, CO.g, DI.g, PK.g);
  const cupula = new THREE.Mesh(new THREE.SphereGeometry(1500, 48, 24), new THREE.MeshBasicMaterial({ map: fundoEstudio(), side: THREE.BackSide, fog: false, toneMapped: false }));
  raiz.add(cupula);
  return { raiz, S, AT, CR, FA, SL, CO, DI, PK, cupula, ambiente };
};
type Mundo = ReturnType<typeof construir>;

const atualizar = (w: Mundo, t: number, cena: number) => {
  const m = MUNDO[cena];
  const gs = [w.S.g, w.AT.g, w.CR.g, w.FA.g, w.SL.g, w.CO.g, w.DI.g, w.PK.g];
  gs.forEach((g, i) => (g.visible = i === m));
  w.cupula.position.x = OFF(m);
  if (m === 0) atualizarS(w.S, t);
  if (m === 1) atualizarAT(w.AT, t);
  if (m === 2) atualizarCR(w.CR, t);
  if (m === 3) atualizarFA(w.FA, t);
  if (m === 4) atualizarSL(w.SL, t);
  if (m === 5) atualizarCO(w.CO, t);
  if (m === 6) atualizarDI(w.DI, t);
  if (m === 7) atualizarPK(w.PK, t);
};

const Cena3D: React.FC<{ t: number }> = ({ t }) => {
  const { gl, scene, camera: cam, size } = useThree();
  const w = useMemo(() => construir(gl), [gl]);
  const composer = useMemo(() => {
    const c0 = compositor3d(gl, scene, cam, size, 0.4);
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = 0.95;
    scene.environment = w.ambiente;
    return c0;
  }, [gl, scene, cam, size, w]);
  scene.environmentIntensity = 0.5;
  const e = estado(t);
  const pc = cam as THREE.PerspectiveCamera;
  pc.position.copy(e.p);
  pc.up.copy(e.up);
  pc.fov = e.fov;
  pc.near = 0.05;
  pc.far = 3000;
  pc.lookAt(e.l);
  pc.updateProjectionMatrix();
  atualizar(w, t, e.cena);
  focar(composer, e.p.distanceTo(e.l));
  useFrame(() => composer.render(), 1);
  return <primitive object={w.raiz} />;
};

const ETIQUETAS: Et[] = [
  [T.silicio1 + 0.05, T.oxigenio - 0.1, "silício", () => W(1, -2.5, 8.2, 0)],
  [T.oxigenio + 0.05, T.separa - 0.2, "oxigênio", () => W(1, 2.4, 6.2, 2.8)],
  [T.puro + 0.05, L(2) - 0.4, "silício puro", () => W(1, 0, 9, 0)],
  [T.derretido + 0.05, T.cristal - 0.1, "silício derretido", () => W(2, 3, 5.3, 4)],
  [T.cristal + 0.05, T.erguido - 0.2, "cristal", (t) => W(2, 0, ybase(t) + 1.2, 3)],
  [T.lingote + 0.05, L(4) - 0.2, "lingote", (t) => W(2, 3.1, ybase(t) + compr(t) * 0.5, 0)],
  [T.wafers + 0.05, T.polido - 0.1, "wafer", () => W(3, 3.6, 5, 0)],
  [T.sala + 0.05, T.filtrado - 0.1, "sala limpa", () => W(4, 0, 9, -5)],
  [T.poeira + 0.05, L(6) - 0.3, "poeira", () => W(4, 3, 4.5, 6)],
  [T.oxido + 0.05, T.resina6 - 0.1, "óxido", () => W(5, -6, 0.7, 2)],
  [T.resina6 + 0.05, L(7) - 0.3, "resina", () => W(5, -6, 1.8, 2)],
  [T.mascara + 0.05, T.lente - 0.1, "máscara", () => W(5, -16, 14, 4)],
  [T.lente + 0.05, T.encolhe - 0.1, "lente", () => W(5, 11, 9, 0)],
  [T.revel + 0.05, L(9) - 0.2, "revelador", () => W(5, 0, 2.2, 0)],
  [T.gas + 0.05, T.gravado - 0.3, "gás", () => W(5, 0, 5, 0)],
  [T.ions + 0.05, T.transistores - 0.1, "íons", () => W(5, 0, 6, 0)],
  [T.transistores + 0.05, L(11) - 0.2, "transistor", () => W(5, 0, 0.3, 2)],
  [T.cobre + 0.05, T.ligam + 1.4, "cobre", () => W(5, -3, 7, 1)],
  [T.testado + 0.05, T.serra15 - 0.3, "teste", () => W(6, 0, 0.7, 0)],
  [T.pinos + 0.05, L(16) - 0.3, "pinos", () => W(7, 4.6, 3.4, 3.4)],
];

const Video: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  const e = estado(t);
  return (
    <AbsoluteFill style={{ background: "#0b0d12" }}>
      <ThreeCanvas width={width} height={height} style={{ position: "absolute" }} shadows gl={{ antialias: true }}>
        <Cena3D t={t} />
      </ThreeCanvas>
      <Capa t={t} ate={4.3} a="DA AREIA AO" b="CHIP" />
      <Etiqueta t={t} lista={ETIQUETAS} cam={e} />
      <Numero t={t} de={T.centenas - 0.1} ate={T.testado - 0.15} valor="centenas" unidade="de chips em cada disco" />
      <Numero t={t} de={T.bilhoes - 0.1} ate={DURACAO - 1.6} valor="bilhões" unidade="de interruptores no chip" />
      <Assinatura t={t} de={DURACAO - 1.5} a="O CHIP" />
      <LegendaCurta t={t} blocos={blocos} />
      <Escuro t={t} cortes={cortesDe(CENAS)} fim={DURACAO + 1} />
      <Audios volume={0.3} />
    </AbsoluteFill>
  );
};
export const RemotionRoot: React.FC = () => <Composition id="Video" component={Video} durationInFrames={Math.round(DURACAO * 30)} fps={30} width={1080} height={1920} />;
