import { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, Composition, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useFrame, useThree } from "@react-three/fiber";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { fazerCamera, cortesDe, type Cena } from "../../../base/camera";
import { janela, liso, quando } from "../../../base/mat";
import { cada, pontos, texPonto } from "../../../base/tres";
import { aplicarVisual3d, compositor3d, focar } from "../../../base/visual3d";
import { Audios, Escuro } from "../../../base/ui";
import { Assinatura, Capa, Etiqueta, LegendaCurta, Numero, blocosCurtos, fundoEstudio, type Et, type Palavra } from "../../../base/tela";
import transcript from "../public/transcript.json";

// Embreagem monodisco a seco em corte (desenho próprio; 1 unidade ≈ 10 cm). O conjunto é montado com o eixo em z
// local e girado para o eixo x do mundo: motor em x negativo, câmbio em x positivo. Tudo deriva de t.
const DURACAO = 86;
const palavras = transcript as Palavra[];
const blocos = blocosCurtos(palavras);
// Início de cada linha da narração
const LINHAS = [0, 4.18, 8.96, 10.89, 15.78, 20.96, 25.57, 31.68, 37.22, 41.41, 45.6, 50.88, 54.87, 59.64, 65.03, 70.38, 75.32, 79.94];
const L = (i: number) => LINHAS[i];
const P = (w: string, linha: number) => quando(palavras, w, L(linha) - 0.05);
const T = {
  volante: P("volante", 3),
  disco: P("disco", 4),
  eixo: P("eixo", 5),
  plato: P("platô", 6),
  mola: P("mola", 6),
  pisa: P("pisa", 8),
  rolamento: P("rolamento", 8),
  solto: P("solto", 9),
  soltar: P("soltar", 11),
  oitocentos: P("oitocentos", 13),
  agarra: P("agarra", 14),
  apaga: P("apaga", 15),
  calor: P("calor", 16),
};
const GRUDA = quando(palavras, "uma", L(14)) + 0.15; // "solta o pedal de uma vez"

// Pedal: 0 solto, 1 no fundo
const pedal = (t: number) => {
  if (t < L(13)) return liso(t, T.pisa, T.pisa + 0.5) * (1 - liso(t, T.soltar + 0.3, L(12) + 2.6));
  if (t < L(16)) return 1 - liso(t, GRUDA, GRUDA + 0.14);
  if (t < L(17)) return 0.55;
  return 0.55 * (1 - liso(t, L(17), L(17) + 1.5));
};
// Giro do motor e do disco (voltas por segundo na tela, não o real)
const W = 0.75;
const giroMotor = (t: number) => (t >= GRUDA && t < L(16) ? W * (1 - liso(t, GRUDA, GRUDA + 0.75)) : W);
const giroDisco = (t: number) => {
  if (t < L(13)) {
    const solto = liso(t, T.pisa + 0.2, T.pisa + 3.5);
    const volta = liso(t, T.soltar + 1.2, L(12) + 3.4);
    return W * (1 - solto + volta);
  }
  if (t < L(16)) return 0;
  return W * (0.35 + 0.65 * liso(t, L(17), L(17) + 1.8));
};
// Ângulos integrados numa tabela (determinístico, igual em todo quadro)
const PASSO = 1 / 240;
const tabela = (() => {
  const n = Math.ceil(DURACAO / PASSO) + 2;
  const a = new Float64Array(n);
  const b = new Float64Array(n);
  for (let i = 1; i < n; i++) {
    const t = (i - 0.5) * PASSO;
    a[i] = a[i - 1] + giroMotor(t) * PASSO * Math.PI * 2;
    b[i] = b[i - 1] + giroDisco(t) * PASSO * Math.PI * 2;
  }
  return { a, b };
})();
const angulo = (t: number) => {
  const i = Math.min(tabela.a.length - 1, Math.max(0, Math.round(t / PASSO)));
  return { motor: tabela.a[i], disco: tabela.b[i] };
};
const explode = (t: number) => janela(t, 9.3, 11, 31.0, 33.0) + (t >= L(16) ? 0.55 * (1 - liso(t, L(17) + 0.2, L(17) + 2.2)) : 0);
// Calor no material de atrito (escorregando)
const calor = (t: number) =>
  Math.max(0.75 * janela(t, T.soltar + 1.3, T.soltar + 2.4, L(12) + 2.4, L(12) + 3.6), 0.6 * janela(t, GRUDA, GRUDA + 0.1, GRUDA + 0.5, GRUDA + 1.6), janela(t, L(16) + 0.3, L(16) + 1.5, L(17) + 0.6, L(17) + 2));
const capaAberta = (t: number) => 0.1 + 0.3 * (1 - liso(t, 5.2, 8.0)) + 0.55 * liso(t, 82, 85.5);

const CENAS: Cena[] = [
  {
    cena: 1,
    ks: [
      [0, 3.0, 1.9, 7.4, -1.15, 0, 0, 36],
      [L(1), 2.2, 1.5, 6.6, -1.3, 0, 0, 36],
      [8.6, 1.8, 2.0, 7.2, -1.3, 0, 0, 36],
      [11.0, 4.0, 3.4, 8.6, -1.4, 0.1, 0, 38],
      [T.volante - 0.3, 3.4, 3.1, 8.0, -1.6, 0.1, 0, 38],
      [T.volante + 1.2, 0.0, 0.9, 5.0, -2.75, 0.1, 0, 38],
      [T.disco - 0.4, -0.3, 1.1, 4.6, -2.6, 0.1, 0, 38],
      [T.disco + 1.0, 0.9, 0.9, 4.3, -1.5, 0.1, 0, 38],
      [T.eixo - 0.3, 1.1, 1.0, 4.4, -1.3, 0, 0, 38],
      [T.eixo + 1.2, 2.4, 1.6, 4.8, 0.1, -0.1, 0, 38],
      [T.plato - 0.3, 2.5, 1.7, 4.6, -0.1, 0, 0, 38],
      [T.plato + 1.0, 1.7, 1.4, 3.7, -0.45, 0.05, 0, 38],
      [L(7) - 0.2, 2.0, 1.6, 4.0, -0.5, 0.05, 0, 38],
      [L(7) + 1.8, 3.2, 1.9, 6.0, -1.2, 0, 0, 38],
      [L(8) - 0.2, 2.6, 1.6, 5.2, -1.15, 0, 0, 38],
      [T.rolamento, 1.3, 1.2, 3.5, -1.05, 0, 0, 38],
      [L(10), 1.0, 1.4, 3.3, -1.15, 0, 0, 38],
      [L(10) + 1.6, 0.6, 1.3, 4.5, -1.35, 0, 0, 38],
      [L(11), 0.4, 1.2, 4.3, -1.4, 0.1, 0, 38],
      [L(11) + 2.2, -0.35, 1.0, 3.2, -1.5, 0.45, 0, 38],
      [L(13), -0.5, 1.1, 3.0, -1.5, 0.45, 0, 38],
    ],
  },
  {
    cena: 2,
    ks: [
      [L(13), 3.2, 2.6, 7.0, -1.4, 0.2, 0, 38],
      [GRUDA, 2.3, 1.8, 5.6, -1.4, 0.1, 0, 38],
      [L(16), 2.0, 1.6, 5.2, -1.4, 0.1, 0, 38],
    ],
  },
  {
    cena: 3,
    ks: [
      [L(16), -0.8, 0.9, 2.9, -1.75, 0.35, 0.1, 38],
      [L(17), -0.4, 0.8, 2.7, -1.65, 0.35, 0.1, 38],
      [L(17) + 3.0, 2.6, 1.8, 6.8, -1.2, 0, 0, 36],
      [DURACAO, 3.0, 1.9, 7.4, -1.15, 0, 0, 36],
    ],
  },
];
const estado0 = fazerCamera(CENAS);
// Recuo geral da câmera (1ª folha: peças cortadas de perto demais)
const estado = (t: number) => {
  const c = estado0(t);
  c.p.sub(c.l).multiplyScalar(1.32).add(c.l);
  return c;
};

// ---------- Peças ----------
const MARCA = new THREE.Color("#3b6bff");
const mat = {
  usinado: () => new THREE.MeshStandardMaterial({ color: "#cfd3da", metalness: 1, roughness: 0.26 }),
  ferro: () => new THREE.MeshStandardMaterial({ color: "#5d636c", metalness: 0.75, roughness: 0.55 }),
  estampado: () => new THREE.MeshStandardMaterial({ color: "#a3acb7", metalness: 0.9, roughness: 0.38 }),
  mola: () => new THREE.MeshStandardMaterial({ color: "#3e434c", metalness: 0.85, roughness: 0.32 }),
  pintura: () => new THREE.MeshPhysicalMaterial({ color: "#26324a", metalness: 0.35, roughness: 0.45, clearcoat: 0.8, clearcoatRoughness: 0.15 }),
  aluminio: () => new THREE.MeshStandardMaterial({ color: "#b9c0c8", metalness: 0.45, roughness: 0.5 }),
  plastico: (c: string) => new THREE.MeshStandardMaterial({ color: c, metalness: 0, roughness: 0.45 }),
};
// Textura do material de atrito: vista de cima do anel, com ranhuras, rebites e grão
const texAtrito = () => {
  const cv = document.createElement("canvas");
  cv.width = cv.height = 1024;
  const c = cv.getContext("2d")!;
  c.fillStyle = "#5a4a3c";
  c.fillRect(0, 0, 1024, 1024);
  let s = 7;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 26000; i++) {
    const v = 60 + rnd() * 70;
    c.fillStyle = `rgba(${v + 20},${v + 8},${v - 6},${0.35 + rnd() * 0.4})`;
    c.fillRect(rnd() * 1024, rnd() * 1024, 2 + rnd() * 3, 2 + rnd() * 3);
  }
  c.strokeStyle = "rgba(25,18,12,.9)";
  c.lineWidth = 9;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    c.beginPath();
    c.moveTo(512 + Math.cos(a) * 270, 512 + Math.sin(a) * 270);
    c.lineTo(512 + Math.cos(a) * 512, 512 + Math.sin(a) * 512);
    c.stroke();
  }
  for (let i = 0; i < 24; i++) {
    const a = ((i + 0.5) / 24) * Math.PI * 2;
    const r = i % 2 ? 330 : 420;
    c.fillStyle = "#1a140f";
    c.beginPath();
    c.arc(512 + Math.cos(a) * r, 512 + Math.sin(a) * r, 13, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "#b58a4a";
    c.beginPath();
    c.arc(512 + Math.cos(a) * r, 512 + Math.sin(a) * r, 7, 0, Math.PI * 2);
    c.fill();
  }
  const tx = new THREE.CanvasTexture(cv);
  tx.colorSpace = THREE.SRGBColorSpace;
  tx.anisotropy = 8;
  return tx;
};
const anel = (r0: number, r1: number, prof: number, segs = 96) => {
  const s = new THREE.Shape();
  s.absarc(0, 0, r1, 0, Math.PI * 2, false);
  const h = new THREE.Path();
  h.absarc(0, 0, r0, 0, Math.PI * 2, true);
  s.holes.push(h);
  return new THREE.ExtrudeGeometry(s, { depth: prof, bevelEnabled: true, bevelThickness: Math.min(0.012, prof / 4), bevelSize: 0.008, bevelSegments: 2, curveSegments: segs });
};
const engrenagem = (r: number, dentes: number, alt: number, prof: number) => {
  const s = new THREE.Shape();
  for (let i = 0; i < dentes; i++) {
    const a = (i / dentes) * Math.PI * 2;
    const d = (Math.PI * 2) / dentes;
    const pts = [[a, r], [a + d * 0.18, r + alt], [a + d * 0.5, r + alt], [a + d * 0.68, r]];
    pts.forEach(([aa, rr], k) => (i === 0 && k === 0 ? s.moveTo(Math.cos(aa) * rr, Math.sin(aa) * rr) : s.lineTo(Math.cos(aa) * rr, Math.sin(aa) * rr)));
  }
  const h = new THREE.Path();
  h.absarc(0, 0, r - 0.09, 0, Math.PI * 2, true);
  s.holes.push(h);
  return new THREE.ExtrudeGeometry(s, { depth: prof, bevelEnabled: false, curveSegments: 4 });
};
// Cilindro ao longo de z (o eixo do conjunto)
const cilZ = (r: number, comp: number, m: THREE.Material, z: number, segs = 48, r2 = r) => {
  const g = new THREE.Mesh(new THREE.CylinderGeometry(r2, r, comp, segs), m);
  g.rotation.x = Math.PI / 2;
  g.position.z = z + comp / 2;
  return g;
};
const em = (pai: THREE.Object3D, ...f: THREE.Object3D[]) => (pai.add(...f), pai);
const molaHelice = (comp: number, raio: number, voltas: number, fio: number, m: THREE.Material) => {
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= voltas * 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    pts.push(new THREE.Vector3((i / (voltas * 24) - 0.5) * comp, Math.cos(a) * raio, Math.sin(a) * raio));
  }
  return new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), voltas * 24, fio, 8), m);
};

const construir = (gl: THREE.WebGLRenderer) => {
  const pm = new THREE.PMREMGenerator(gl);
  const ambiente = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  const raiz = new THREE.Group();
  const conj = new THREE.Group(); // eixo local z = eixo x do mundo
  conj.rotation.y = Math.PI / 2;
  raiz.add(conj);

  // Motor (lado esquerdo): bloco pintado, flange do virabrequim
  const mBloco = mat.pintura();
  const motor = new THREE.Group();
  const bloco = new THREE.Mesh(new THREE.BoxGeometry(3.3, 3.7, 2.3), mBloco);
  bloco.position.set(0, -0.15, -3.25);
  const nervuras = new THREE.Group();
  cada(5, (i) => { const n = new THREE.Mesh(new THREE.BoxGeometry(3.42, 0.12, 0.12), mBloco); n.position.set(0, -1.6 + i * 0.75, -2.15); nervuras.add(n); });
  const carter = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.5, 2.0), mat.ferro());
  carter.position.set(0, -2.2, -3.2);
  em(motor, bloco, nervuras, carter);
  const mVira = mat.usinado();
  const vira = new THREE.Group();
  em(vira, cilZ(0.45, 0.25, mVira, -2.1));
  conj.add(motor, vira);

  // Volante: disco pesado, face de atrito polida, coroa dentada, parafusos
  const mVol = mat.ferro();
  const mFace = mat.usinado();
  const volante = new THREE.Group();
  const vCorpo = cilZ(1.45, 0.3, mVol, -1.85, 96);
  const vFace = new THREE.Mesh(anel(0.66, 1.3, 0.012), mFace);
  vFace.position.z = -1.56;
  const coroa = new THREE.Mesh(engrenagem(1.5, 110, 0.08, 0.14), mat.usinado());
  coroa.position.z = -1.85;
  em(volante, vCorpo, vFace, coroa);
  cada(6, (i) => { const a = (i / 6) * Math.PI * 2; const p = cilZ(0.06, 0.08, mFace, -1.56, 6); p.position.x = Math.cos(a) * 0.3; p.position.y = Math.sin(a) * 0.3; volante.add(p); });
  cada(6, (i) => { const a = ((i + 0.5) / 6) * Math.PI * 2; const p = cilZ(0.05, 0.06, mFace, -1.56, 6); p.position.x = Math.cos(a) * 1.36; p.position.y = Math.sin(a) * 1.36; volante.add(p); });
  conj.add(volante);

  // Disco de embreagem: chapa de aço, duas faces de atrito, cubo estriado, molas de amortecimento
  const tx = texAtrito();
  tx.repeat.set(1 / 2.3, 1 / 2.3);
  tx.offset.set(0.5, 0.5);
  const mAtrito = new THREE.MeshStandardMaterial({ map: tx, color: "#ffffff", metalness: 0.05, roughness: 0.92, emissive: new THREE.Color("#ff6a1a"), emissiveIntensity: 0, emissiveMap: tx });
  const mChapa = mat.estampado();
  const mMolaD = mat.mola();
  const disco = new THREE.Group();
  const lado1 = new THREE.Mesh(anel(0.62, 1.15, 0.05), mAtrito);
  lado1.position.z = -1.55;
  const chapa = new THREE.Mesh(anel(0.3, 1.1, 0.03), mChapa);
  chapa.position.z = -1.5;
  const lado2 = new THREE.Mesh(anel(0.62, 1.15, 0.05), mAtrito);
  lado2.position.z = -1.47;
  const cubo = cilZ(0.3, 0.36, mChapa, -1.66, 32);
  const flangeCubo = new THREE.Mesh(anel(0.25, 0.58, 0.05), mat.usinado());
  flangeCubo.position.z = -1.43;
  em(disco, lado1, chapa, lado2, cubo, flangeCubo);
  cada(6, (i) => {
    const a = (i / 6) * Math.PI * 2;
    const m = molaHelice(0.26, 0.055, 6, 0.013, mMolaD);
    const g = new THREE.Group();
    g.rotation.z = a;
    m.position.set(0, 0.45, -1.4);
    g.add(m);
    disco.add(g);
  });
  conj.add(disco);

  // Platô: anel de pressão, tampa estampada com janelas, mola-prato com dedos
  const mPress = mat.usinado();
  const mTampa = mat.estampado();
  const mDiaf = mat.mola();
  const plato = new THREE.Group();
  const anelPressao = new THREE.Mesh(anel(0.66, 1.18, 0.16), mPress);
  anelPressao.position.z = -1.42;
  const perfil = [new THREE.Vector2(1.46, 0), new THREE.Vector2(1.26, 0.02), new THREE.Vector2(1.25, 0.06), new THREE.Vector2(1.25, 0.42), new THREE.Vector2(1.2, 0.45), new THREE.Vector2(0.96, 0.45), new THREE.Vector2(0.95, 0.42)];
  const tampa = new THREE.Group();
  cada(3, (i) => {
    const m = new THREE.Mesh(new THREE.LatheGeometry(perfil, 40, (i / 3) * Math.PI * 2, Math.PI * 2 * 0.24), mTampa);
    m.material.side = THREE.DoubleSide;
    tampa.add(m);
  });
  const borda = new THREE.Mesh(anel(1.0, 1.46, 0.025), mTampa);
  borda.position.z = 0.43 - 0.43;
  tampa.add(borda);
  const tampaPos = new THREE.Group();
  tampaPos.rotation.x = Math.PI / 2;
  tampaPos.add(tampa);
  const tampaZ = new THREE.Group();
  tampaZ.position.z = -1.55;
  tampaZ.add(tampaPos);
  // A tampa vira o eixo y para z: lathe em y, gira x +90° → y vira z
  tampa.children.forEach((m) => m.rotation.set(0, 0, 0));
  borda.rotation.x = -Math.PI / 2;
  const diaf = new THREE.Group();
  diaf.position.z = -1.17;
  const anelDiaf = new THREE.Mesh(anel(0.86, 1.16, 0.03), mDiaf);
  anelDiaf.position.z = -0.015;
  diaf.add(anelDiaf);
  const dedos: THREE.Group[] = [];
  cada(18, (i) => {
    const g = new THREE.Group();
    g.rotation.z = (i / 18) * Math.PI * 2;
    const piv = new THREE.Group();
    piv.position.y = 0.9;
    const d = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.62, 0.025), mDiaf);
    d.position.y = -0.31;
    piv.add(d);
    g.add(piv);
    diaf.add(g);
    dedos.push(piv);
  });
  cada(9, (i) => { const a = (i / 9) * Math.PI * 2; const r = cilZ(0.035, 0.06, mat.usinado(), -1.14, 8); r.position.x = Math.cos(a) * 0.98; r.position.y = Math.sin(a) * 0.98; plato.add(r); });
  em(plato, tampaZ, diaf);
  const pressao = new THREE.Group();
  pressao.add(anelPressao);
  conj.add(plato, pressao);

  // Rolamento de embreagem (colar), empurrado pelo pedal
  const rolamento = new THREE.Group();
  const mRol = mat.usinado();
  const mVed = mat.plastico("#2457c5");
  em(rolamento, cilZ(0.36, 0.1, mRol, 0, 40), cilZ(0.3, 0.025, mVed, 0.1, 40), cilZ(0.22, 0.32, mat.ferro(), 0.12, 32));
  conj.add(rolamento);

  // Eixo de entrada do câmbio (estriado) e caixa do câmbio
  const mEixo = mat.usinado();
  const eixo = new THREE.Group();
  em(eixo, cilZ(0.16, 5.1, mEixo, -1.7, 32));
  cada(10, (i) => { const a = (i / 10) * Math.PI * 2; const e = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 1.0), mEixo); e.position.set(Math.cos(a) * 0.16, Math.sin(a) * 0.16, -1.1); eixo.add(e); });
  conj.add(eixo);
  const mCaixa = mat.aluminio();
  const caixa = new THREE.Group();
  const cx = new THREE.Mesh(new THREE.BoxGeometry(2.3, 2.2, 3.0), mCaixa);
  cx.position.set(0, -0.25, 1.75);
  cada(4, (i) => { const n = new THREE.Mesh(new THREE.BoxGeometry(2.42, 2.32, 0.1), mCaixa); n.position.set(0, -0.25, 0.6 + i * 0.75); caixa.add(n); });
  caixa.add(cx);
  conj.add(caixa);

  // Capa seca (alumínio), em raio-X
  const mCapa = new THREE.MeshStandardMaterial({ color: "#c3cad3", metalness: 0.7, roughness: 0.4, transparent: true, opacity: 0.4, side: THREE.DoubleSide, depthWrite: false });
  const capa = new THREE.Mesh(new THREE.LatheGeometry([new THREE.Vector2(1.95, -2.1), new THREE.Vector2(1.98, -1.95), new THREE.Vector2(1.85, -0.9), new THREE.Vector2(1.25, 0.2), new THREE.Vector2(1.0, 0.26)], 72), mCapa);
  capa.rotation.x = Math.PI / 2;
  capa.castShadow = false;
  conj.add(capa);

  // Chão do estúdio
  const chao = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.MeshStandardMaterial({ color: "#151826", metalness: 0.3, roughness: 0.55 }));
  chao.rotation.x = -Math.PI / 2;
  chao.position.y = -2.5;
  raiz.add(chao);
  // Cúpula de fundo em degradê (com profundidade, para a oclusão não gerar blocos pretos no vazio)
  const cupula = new THREE.Mesh(new THREE.SphereGeometry(60, 48, 24), new THREE.MeshBasicMaterial({ map: fundoEstudio(), side: THREE.BackSide, fog: false, toneMapped: false }));
  raiz.add(cupula);

  // Luzes: principal quente (aplicarVisual3d) + contraluz fria + preenchimento roxo da marca
  const hemi = new THREE.HemisphereLight("#ffffff", "#2b2440", 1.1);
  const sol = new THREE.DirectionalLight("#ffffff", 2.6);
  raiz.add(hemi, sol);
  aplicarVisual3d(raiz, { sol: [4, 9, 7], alvo: [-1.3, 0, 0], area: 6, raioMax: 0.03 });
  const contra = new THREE.DirectionalLight("#7fb6ff", 2.2);
  contra.position.set(-3, 5, -8);
  const roxa = new THREE.PointLight("#8b3dff", 6, 12, 1.6);
  roxa.position.set(-4, 1, 4);
  const brasa = new THREE.PointLight("#ff6a1a", 0, 6, 2);
  brasa.position.set(-1.5, 0.4, 1.4);
  const preenche = new THREE.PointLight("#9ec4ff", 4, 9, 1.5);
  preenche.position.set(1.4, 0.6, 2.4);
  raiz.add(contra, contra.target, roxa, brasa, preenche);
  capa.castShadow = false;
  capa.receiveShadow = false;

  // Partículas: poeira do estúdio e pó/faísca do atrito
  const tex = texPonto();
  const poeira = pontos(140, 0.05, tex, true);
  const po = pontos(260, 0.07, tex, true);
  raiz.add(poeira.obj, po.obj);

  const destaques = {
    volante: [mVol, mFace],
    disco: [mAtrito, mChapa],
    eixo: [mEixo],
    plato: [mPress, mTampa],
    mola: [mDiaf],
    rolamento: [mRol, mVed],
  } as Record<string, THREE.MeshStandardMaterial[]>;
  return { raiz, conj, motor, vira, volante, disco, plato, pressao, dedos, rolamento, eixo, caixa, capa, mCapa, mAtrito, brasa, poeira, po, destaques, ambiente };
};
type Mundo = ReturnType<typeof construir>;

const realce: [string, number, number][] = [
  ["volante", T.volante, T.volante + 3],
  ["disco", T.disco, T.disco + 3],
  ["eixo", T.eixo, T.eixo + 3],
  ["plato", T.plato, T.plato + 2.6],
  ["mola", T.mola, T.mola + 2.6],
  ["rolamento", T.rolamento, T.rolamento + 2.8],
  ["mola", L(9), L(9) + 2.2],
];

const atualizar = (m: Mundo, t: number) => {
  const e = explode(t);
  const p = pedal(t);
  const ang = angulo(t);
  const h = calor(t);
  // Posições ao longo do eixo (z local)
  const dzMotor = -1.0 * e;
  m.motor.position.z = dzMotor;
  m.vira.position.z = dzMotor;
  m.volante.position.z = dzMotor;
  m.disco.position.z = 0.05 * p;
  m.plato.position.z = 0.9 * e;
  m.pressao.position.z = 0.9 * e + 0.16 * p;
  const a = -0.3 + 0.36 * p; // dedos da mola-prato: pedal no fundo empurra o centro para o motor
  m.dedos.forEach((d) => (d.rotation.x = a));
  const ponta = -1.17 + 0.62 * Math.sin(-a) + 0.9 * e;
  m.rolamento.position.z = ponta + 0.01;
  m.caixa.position.z = 0.8 * e;
  m.eixo.position.z = 0;
  // Giros: lado do motor com o virabrequim, disco com o eixo do câmbio
  m.vira.rotation.z = ang.motor;
  m.volante.rotation.z = ang.motor;
  m.plato.rotation.z = ang.motor;
  m.pressao.rotation.z = ang.motor;
  m.disco.rotation.z = ang.disco;
  m.eixo.rotation.z = ang.disco;
  m.rolamento.rotation.z = p > 0.2 ? ang.motor : 0;
  // Capa em raio-X
  const op = capaAberta(t) * (1 - Math.min(1, e * 1.6));
  m.mCapa.opacity = op;
  m.capa.visible = op > 0.01;
  // Peça citada acende
  Object.values(m.destaques).flat().forEach((x) => { x.emissive.setRGB(0, 0, 0); x.emissiveIntensity = 1; });
  const capa0 = 1 - liso(t, 3.2, 4.2);
  const lista: [string, number][] = realce.map(([k, a0, a1]) => [k, janela(t, a0, a0 + 0.35, a1 - 0.5, a1)]);
  lista.push(["disco", 0.6 * capa0]);
  lista.forEach(([k, v]) => { if (v > 0) m.destaques[k].forEach((x) => x.emissive.copy(MARCA).multiplyScalar(0.55 * v)); });
  if (h > 0.01) m.mAtrito.emissive.setRGB(1, 0.33, 0.05).multiplyScalar(1.1 * h);
  m.brasa.intensity = 2.5 * h;
  // Vibração do motor ligado e tranco quando o disco agarra com o carro parado
  const vivo = giroMotor(t) / W;
  const tranco = janela(t, GRUDA, GRUDA + 0.08, GRUDA + 0.3, GRUDA + 1.1);
  m.raiz.position.y = 0.006 * vivo * Math.sin(t * 2 * Math.PI * 13.3) + 0.03 * tranco * Math.sin((t - GRUDA) * 30);
  m.raiz.rotation.x = 0.012 * tranco * Math.sin((t - GRUDA) * 24);
  // Poeira flutuando no estúdio
  cada(m.poeira.n, (i) => {
    const x = -4 + ((i * 0.618 * 9.7) % 8);
    const y = -2 + ((i * 0.37 * 7.1 + t * 0.05 * (1 + (i % 3))) % 5);
    const z = -2.5 + ((i * 0.913 * 5.3) % 6);
    m.poeira.p.setXYZ(i, x + 0.15 * Math.sin(t * 0.4 + i), y, z);
    const b = 0.18 + 0.12 * Math.sin(i * 1.7 + t);
    m.poeira.c.setXYZ(i, b * 0.8, b * 0.8, b);
  });
  m.poeira.p.needsUpdate = m.poeira.c.needsUpdate = true;
  // Pó do atrito saindo pela borda do disco quando esquenta
  const xDisco = -1.5 + 0.05 * p;
  cada(m.po.n, (i) => {
    const vida = 1.1;
    const k = ((t + i * 0.0137 * 3.1) % vida) / vida;
    const a0 = i * 2.399 + ang.motor;
    const r = 1.17 + k * 1.3;
    const a1 = a0 + k * 0.9;
    m.po.p.setXYZ(i, xDisco + (i % 2 ? 0.08 : -0.08) + k * 0.25 * (i % 2 ? 1 : -1), Math.cos(a1) * r - k * k * 0.6, -Math.sin(a1) * r);
    const f = h * (1 - k);
    m.po.c.setXYZ(i, f, f * 0.45, f * 0.12);
  });
  m.po.p.needsUpdate = m.po.c.needsUpdate = true;
};

const Cena3D: React.FC<{ t: number }> = ({ t }) => {
  const { gl, scene, camera: cam, size } = useThree();
  const m = useMemo(() => construir(gl), [gl]);
  const composer = useMemo(() => {
    const c = compositor3d(gl, scene, cam, size, 0.35);
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = 0.85;
    scene.environment = m.ambiente;
    return c;
  }, [gl, scene, cam, size, m]);
  scene.environmentIntensity = 0.4;
  const c = estado(t);
  const pc = cam as THREE.PerspectiveCamera;
  pc.position.copy(c.p);
  pc.up.copy(c.up);
  pc.fov = c.fov;
  pc.near = 0.1;
  pc.far = 200;
  pc.lookAt(c.l);
  pc.updateProjectionMatrix();
  atualizar(m, t);
  focar(composer, c.p.distanceTo(c.l));
  useFrame(() => composer.render(), 1);
  return <primitive object={m.raiz} />;
};

// Pontos 3D (mundo) para as etiquetas: x do mundo = z local
const ETIQUETAS: Et[] = [
  [T.volante + 0.2, T.volante + 2.9, "volante", (t) => [-1.7 - explode(t), 1.45, 0]],
  [T.disco + 0.1, T.disco + 2.8, "disco de embreagem", () => [-1.5, 1.15, 0]],
  [T.eixo + 0.3, T.eixo + 2.9, "eixo do câmbio", (t) => [-0.35 + 0.0 * explode(t), 0.16, 0]],
  [T.plato + 0.1, T.plato + 2.4, "platô", (t) => [-1.3 + 0.9 * explode(t), 1.25, 0]],
  [T.mola + 0.1, T.mola + 2.6, "mola-prato", (t) => [-1.05 + 0.9 * explode(t), 0.55, 0.2]],
  [T.rolamento + 0.1, T.rolamento + 2.7, "rolamento", (t) => [-1.0 + 0.0 * explode(t), 0.36, 0]],
  [T.solto, T.solto + 2.4, "disco solto", (t) => [-1.5 + 0.05 * pedal(t), 1.15, 0]],
];

const Video: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  const c = estado(t);
  const rpm = Math.round((800 * giroMotor(t)) / W / 10) * 10;
  return (
    <AbsoluteFill style={{ background: "#0b0d12" }}>
      <ThreeCanvas width={width} height={height} style={{ position: "absolute" }} shadows gl={{ antialias: true }}>
        <Cena3D t={t} />
      </ThreeCanvas>
      <Capa t={t} ate={4.0} a="POR QUE O CARRO" b="MORRE?" />
      <Etiqueta t={t} lista={ETIQUETAS} cam={c} />
      <Numero t={t} de={T.oitocentos - 0.1} ate={T.apaga + 1.2} valor={String(rpm)} unidade="giros por minuto" />
      <Assinatura t={t} de={L(17) + 2.4} a="A EMBREAGEM" />
      <LegendaCurta t={t} blocos={blocos} />
      <Escuro t={t} cortes={cortesDe(CENAS)} fim={DURACAO + 1} />
      <Audios volume={0.2} />
    </AbsoluteFill>
  );
};
export const RemotionRoot: React.FC = () => <Composition id="Video" component={Video} durationInFrames={Math.round(DURACAO * 30)} fps={30} width={1080} height={1920} />;
