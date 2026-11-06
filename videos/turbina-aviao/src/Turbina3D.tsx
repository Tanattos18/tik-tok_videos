import { useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { random } from "remotion";
import { estadoCamera } from "./camera";
import { FILEIRAS, PA, TURBINA_BAIXA, X_ALTA, arDentro, arFora, carenagem, caixa, corAr, hub, janela, liso, meio, n1, n2, nacelaDentro, pontoPa } from "./cinematica";

const TAU = Math.PI * 2;

const canvasTex = (w: number, h: number, pinta: (c: CanvasRenderingContext2D) => void, rx = 1, ry = 1) => {
  const cv = document.createElement("canvas");
  cv.width = w;
  cv.height = h;
  pinta(cv.getContext("2d")!);
  const t = new THREE.CanvasTexture(cv);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};
const texPonto = () =>
  canvasTex(64, 64, (c) => {
    const g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.35, "rgba(255,255,255,.7)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 64, 64);
  });
const gradiente = (cores: [number, string][]) =>
  canvasTex(4, 512, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 512);
    cores.forEach(([p, cor]) => g.addColorStop(p, cor));
    c.fillStyle = g;
    c.fillRect(0, 0, 4, 512);
  });
const texCampos = () =>
  canvasTex(
    1024,
    1024,
    (c) => {
      const cores = ["#7fbf5a", "#93c95f", "#6bab52", "#b4cf63", "#8dbb4f", "#a4c56a"];
      for (let i = 0; i < 12; i++)
        for (let j = 0; j < 12; j++) {
          c.fillStyle = cores[Math.floor(random(`c${i}-${j}`) * cores.length)];
          c.fillRect(i * 85.4, j * 85.4, 86, 86);
        }
    },
    10,
    10,
  );

// Sólido de revolução em torno do eixo x, a partir de pares [x, r].
const torneado = (pts: [number, number][], seg = 64) => {
  const g = new THREE.LatheGeometry(pts.map(([x, r]) => new THREE.Vector2(Math.max(0.001, r), x)), seg);
  g.rotateZ(-Math.PI / 2);
  g.computeVertexNormals();
  return g;
};
const perfil = (f: (x: number) => number, a: number, b: number, n = 40): [number, number][] => Array.from({ length: n + 1 }, (_, i) => {
  const x = a + ((b - a) * i) / n;
  return [x, f(x)] as [number, number];
});

// Geometria de uma pá: seção elíptica torcida ao longo do raio.
const geoPa = (rA: number, rB: number, corda: number, esp: number, ang: number, torcao: number, largaNaPonta = 1) => {
  const nj = 7;
  const ni = 10;
  const pos: number[] = [];
  const idx: number[] = [];
  for (let j = 0; j <= nj; j++) {
    const v = j / nj;
    const y = rA + (rB - rA) * v;
    const fi = ang + torcao * v;
    const c = corda * (1 + (largaNaPonta - 1) * v);
    for (let i = 0; i < ni; i++) {
      const a = (i / ni) * TAU;
      const cx = (Math.cos(a) * c) / 2;
      const th = (Math.sin(a) * esp) / 2;
      pos.push(cx * Math.cos(fi) - th * Math.sin(fi), y, cx * Math.sin(fi) + th * Math.cos(fi));
    }
  }
  for (let j = 0; j < nj; j++)
    for (let i = 0; i < ni; i++) {
      const a = j * ni + i;
      const b = j * ni + ((i + 1) % ni);
      idx.push(a, a + ni, b, b, a + ni, b + ni);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
};
const fileira = (geo: THREE.BufferGeometry, n: number, mat: THREE.Material, x: number) => {
  const m = new THREE.InstancedMesh(geo, mat, n);
  const o = new THREE.Object3D();
  for (let i = 0; i < n; i++) {
    o.rotation.set((i / n) * TAU, 0, 0);
    o.updateMatrix();
    m.setMatrixAt(i, o.matrix);
  }
  m.position.x = x;
  m.frustumCulled = false;
  return m;
};

const pontos = (n: number, tamanho: number, tex: THREE.Texture, aditivo: boolean, planos: THREE.Plane[] = []) => {
  const geo = new THREE.BufferGeometry();
  const p = new THREE.BufferAttribute(new Float32Array(n * 3), 3);
  const c = new THREE.BufferAttribute(new Float32Array(n * 3), 3);
  geo.setAttribute("position", p);
  geo.setAttribute("color", c);
  const mat = new THREE.PointsMaterial({ size: tamanho, map: tex, vertexColors: true, transparent: true, depthWrite: false, blending: aditivo ? THREE.AdditiveBlending : THREE.NormalBlending, fog: false, clippingPlanes: planos });
  const obj = new THREE.Points(geo, mat);
  obj.frustumCulled = false;
  return { obj, p, c, mat, n };
};

const construir = (gl: THREE.WebGLRenderer) => {
  gl.localClippingEnabled = true;
  const pmrem = new THREE.PMREMGenerator(gl);
  const ambiente = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  const plano = new THREE.Plane(new THREE.Vector3(0, 0, 1), 1e4);
  const cortar = [plano];
  const P = (cor: string, o: Partial<THREE.MeshStandardMaterialParameters> = {}) =>
    new THREE.MeshStandardMaterial({ color: cor, metalness: 0.25, roughness: 0.55, side: THREE.DoubleSide, fog: false, clippingPlanes: cortar, ...o });

  const raiz = new THREE.Group();
  const motor = new THREE.Group();
  const mundo = new THREE.Group();
  raiz.add(mundo, motor);
  const ponto = texPonto();

  // ---------- Céu, campos e nuvens ----------
  const ceu = new THREE.Mesh(new THREE.SphereGeometry(6000, 24, 16), new THREE.MeshBasicMaterial({ map: gradiente([[0, "#2f8fe0"], [0.42, "#8fd0f5"], [0.52, "#eaf7fc"], [1, "#eaf7fc"]]), side: THREE.BackSide, fog: false }));
  mundo.add(ceu);
  const campos = texCampos();
  const chao = new THREE.Mesh(new THREE.PlaneGeometry(14000, 14000), new THREE.MeshLambertMaterial({ map: campos }));
  chao.rotation.x = -Math.PI / 2;
  chao.position.y = -170;
  mundo.add(chao);
  const nevoa = new THREE.Fog("#dff2fb", 500, 4200);
  const nuvens = new THREE.Group();
  const matNuvem = new THREE.MeshLambertMaterial({ color: "#ffffff", flatShading: true });
  const geoNuvem = new THREE.IcosahedronGeometry(1, 1);
  const baseNuvens: { g: THREE.Group; x: number }[] = [];
  for (let i = 0; i < 26; i++) {
    const g = new THREE.Group();
    const partes = 4 + Math.floor(random(`np${i}`) * 4);
    for (let j = 0; j < partes; j++) {
      const m = new THREE.Mesh(geoNuvem, matNuvem);
      const s = 16 + random(`ns${i}-${j}`) * 26;
      m.scale.set(s * 1.3, s * 0.8, s);
      m.position.set((j - partes / 2) * 24, random(`ny${i}-${j}`) * 12, random(`nz${i}-${j}`) * 24);
      g.add(m);
    }
    const x = (random(`nx${i}`) - 0.5) * 2600;
    g.position.set(x, -110 + random(`nh${i}`) * 300, 80 + random(`nd${i}`) * 900 - (i % 3 === 0 ? 1100 : 0));
    nuvens.add(g);
    baseNuvens.push({ g, x });
  }
  mundo.add(nuvens);

  // ---------- Avião: asa, fuselagem e pilone ----------
  const aviao = new THREE.Group();
  const branco = new THREE.MeshStandardMaterial({ color: "#f1f4f7", metalness: 0.15, roughness: 0.45, flatShading: true, fog: false });
  const asaG = new THREE.BoxGeometry(1, 1, 1, 1, 1, 1);
  const pA = asaG.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pA.count; i++) {
    const noExtremo = pA.getZ(i) < 0;
    const larg = noExtremo ? 15 : 38;
    const xBase = noExtremo ? -8 : 34 - 12;
    pA.setXYZ(i, xBase + (pA.getX(i) + 0.5) * larg, 14 + (noExtremo ? 12 : 0) + pA.getY(i) * (noExtremo ? 0.8 : 2.2), pA.getZ(i) < 0 ? -125 : 62);
  }
  asaG.computeVertexNormals();
  aviao.add(new THREE.Mesh(asaG, branco));
  const flape = new THREE.Mesh(new THREE.BoxGeometry(5, 0.6, 120), new THREE.MeshStandardMaterial({ color: "#c7ced6", roughness: 0.6, fog: false }));
  flape.position.set(44, 13.6, 2);
  flape.rotation.y = 0.08;
  aviao.add(flape);
  const fus = new THREE.Mesh(new THREE.CylinderGeometry(19, 19, 420, 32), branco);
  fus.rotation.z = Math.PI / 2;
  fus.position.set(40, 24, 78);
  aviao.add(fus);
  const faixa = new THREE.Mesh(new THREE.CylinderGeometry(19.2, 19.2, 420, 32, 1, true, Math.PI * 0.92, Math.PI * 0.16), new THREE.MeshStandardMaterial({ color: "#2b6fd6", side: THREE.DoubleSide, fog: false }));
  faixa.rotation.z = Math.PI / 2;
  faixa.position.copy(fus.position);
  aviao.add(faixa);
  const pilone = new THREE.Mesh(new THREE.BoxGeometry(30, 7, 1.8), branco);
  pilone.position.set(22, 11.5, 0);
  aviao.add(pilone);
  raiz.add(aviao);

  // ---------- Carcaças ----------
  const nacelaFora = new THREE.Mesh(
    torneado([[-14.6, 8.5], [-14.3, 9.5], [-11, 10.4], [0, 10.8], [14, 10], [28, 7.45]]),
    P("#f6f8fb", { roughness: 0.4, flatShading: true }),
  );
  const nacelaIn = new THREE.Mesh(torneado([[-14.6, 8.5], ...perfil(nacelaDentro, -14, 28, 20)]), P("#1f3f73", { roughness: 0.7, flatShading: true }));
  const cone = new THREE.Mesh(torneado([[-6.2, 0.02], [-5.5, 0.7], [-3.6, 1.6], [-1, 2.4], [0.6, 2.6]]), P("#eef2f7", { roughness: 0.35, map: canvasTex(256, 256, (c) => {
    c.fillStyle = "#eef2f7";
    c.fillRect(0, 0, 256, 256);
    c.strokeStyle = "#1a1d24";
    c.lineWidth = 12;
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(256, 256);
    c.stroke();
  }) }));
  const carenagemM = new THREE.Mesh(torneado([[2.6, 4.95], ...perfil(carenagem, 3, 54, 24), [54.5, 4.1], [58, 4]]), P("#d7dde4", { flatShading: true }));
  const casca = new THREE.Mesh(torneado(perfil(caixa, 3, 58, 56)), P("#59616e", { roughness: 0.6, metalness: 0.4 }));
  const tambor = new THREE.Mesh(torneado([[1, 2.6], ...perfil(hub, 3, 58, 56), [62, 0.7], [66, 0.02]]), P("#6a7584", { roughness: 0.55, metalness: 0.4 }));
  motor.add(nacelaFora, nacelaIn, cone, carenagemM, casca, tambor);
  // Paredes da câmara de combustão, com tom de calor
  const parede = P("#3a2a24", { emissive: "#ff5a12", emissiveIntensity: 0.45, roughness: 0.8 });
  motor.add(new THREE.Mesh(torneado([[31.2, 4.5], [33, 4.75], [38, 4.7]]), parede), new THREE.Mesh(torneado([[31.2, 3.4], [33, 3.2], [38, 3.2]]), parede));

  // ---------- Rotores ----------
  const roxoFan = P("#8fb2d6", { metalness: 0.75, roughness: 0.28 });
  const matN1 = P("#f0b429", { metalness: 0.55, roughness: 0.32, emissive: "#ffb400", emissiveIntensity: 0 });
  const matN2 = P("#ef5c44", { metalness: 0.55, roughness: 0.32, emissive: "#ff3010", emissiveIntensity: 0 });
  const estator = P("#aeb6c2", { metalness: 0.5, roughness: 0.45 });
  const giraN1 = new THREE.Group();
  const giraN2 = new THREE.Group();
  motor.add(giraN1, giraN2);
  giraN1.add(fileira(geoPa(2.6, 8.65, 3.2, 0.3, 0.55, 0.85, 1.35), 24, roxoFan, 0.8));
  FILEIRAS.forEach((f) => {
    const rA = hub(f.x);
    const rB = caixa(f.x) - 0.04;
    const corda = 1.3 - f.i * 0.05;
    (f.eixo === 1 ? giraN1 : giraN2).add(fileira(geoPa(rA, rB, corda, 0.16, 0.7, 0.45), f.n, f.eixo === 1 ? matN1 : matN2, f.x));
    const xs = f.x + 1;
    motor.add(fileira(geoPa(hub(xs), caixa(xs) - 0.02, corda * 0.9, 0.14, -0.6, -0.2), f.n + 4, estator, xs));
  });
  const quente = P("#d9713a", { metalness: 0.6, roughness: 0.35, emissive: "#ff5a10", emissiveIntensity: 0.55 });
  motor.add(fileira(geoPa(hub(38.9), caixa(38.9), 1.4, 0.34, -0.7, 0.1), 34, estator, 38.9));
  const matAlta = P("#ef7a3c", { metalness: 0.6, roughness: 0.3, emissive: "#ff4a10", emissiveIntensity: 0.6 });
  giraN2.add(fileira(geoPa(hub(X_ALTA), caixa(X_ALTA), 1.5, 0.42, 0.8, 0.1), 44, matAlta, X_ALTA));
  const matBaixa = P("#e9a52e", { metalness: 0.6, roughness: 0.32, emissive: "#ff9a10", emissiveIntensity: 0.2 });
  TURBINA_BAIXA.forEach((x) => {
    motor.add(fileira(geoPa(hub(x - 1.1), caixa(x - 1.1), 1.3, 0.28, -0.7, -0.2), 54, quente, x - 1.1));
    giraN1.add(fileira(geoPa(hub(x), caixa(x), 1.5, 0.28, 0.8, 0.3), 60, matBaixa, x));
  });

  // Eixos: um dentro do outro
  const eixoBaixa = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 54, 24), new THREE.MeshStandardMaterial({ color: "#f0b429", metalness: 0.6, roughness: 0.3, emissive: "#ffb400", emissiveIntensity: 0, fog: false }));
  eixoBaixa.rotation.z = Math.PI / 2;
  eixoBaixa.position.x = 26;
  const eixoAlta = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.75, 28, 24), new THREE.MeshStandardMaterial({ color: "#ef5c44", metalness: 0.6, roughness: 0.3, emissive: "#ff3010", emissiveIntensity: 0, fog: false, clippingPlanes: cortar, side: THREE.DoubleSide }));
  eixoAlta.rotation.z = Math.PI / 2;
  eixoAlta.position.x = 27;
  motor.add(eixoBaixa, eixoAlta);
  // Pulso de energia caminhando da turbina até o fan
  const pulso = new THREE.Mesh(new THREE.SphereGeometry(1.9, 20, 14), new THREE.MeshBasicMaterial({ color: "#fff6b0", transparent: true, opacity: 0, depthTest: false, fog: false, toneMapped: false }));
  pulso.renderOrder = 10;
  motor.add(pulso);

  // Bicos de querosene: no meio entre dois deles passa a câmera
  const nBicos = 12;
  const matBico = P("#c9ced6", { metalness: 0.8, roughness: 0.25 });
  for (let i = 0; i < nBicos; i++) {
    const a = (i / nBicos) * TAU;
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.36, 0.9, 10), matBico);
    b.rotation.z = Math.PI / 2;
    b.position.set(31.4, 3.95 * Math.cos(a), 3.95 * Math.sin(a));
    motor.add(b);
  }

  // ---------- Partículas de ar ----------
  const fora = pontos(2600, 0.4, ponto, false, cortar);
  const dentro = pontos(560, 0.42, ponto, true, cortar);
  const denso = pontos(1900, 0.15, ponto, true, cortar);
  const chama = pontos(2200, 0.38, ponto, true, cortar);
  const borrifo = pontos(700, 0.07, ponto, true, cortar);
  motor.add(fora.obj, dentro.obj, denso.obj, chama.obj, borrifo.obj);
  const luzChama = new THREE.PointLight("#ff8a3c", 0, 26, 1.4);
  luzChama.position.set(36, 4, 0);
  motor.add(luzChama);

  // ---------- A pá gigante (y = 400), dentro do gás quente ----------
  const pa = new THREE.Group();
  pa.position.set(0, 400, 0);
  raiz.add(pa);
  const fornalha = new THREE.Mesh(new THREE.SphereGeometry(180, 24, 16), new THREE.MeshBasicMaterial({ map: gradiente([[0, "#120300"], [0.36, "#4a1203"], [0.5, "#a83a08"], [0.64, "#4a1203"], [1, "#120300"]]), side: THREE.BackSide, fog: false }));
  pa.add(fornalha);
  const nv = 28;
  const nu = 48;
  const posP: number[] = [];
  const uvP: number[] = [];
  const posC: number[] = [];
  const idxP: number[] = [];
  for (let j = 0; j <= nv; j++)
    for (let i = 0; i < nu; i++) {
      const p = pontoPa((i / nu) * TAU, (j / nv - 0.5) * PA.altura);
      posC.push(...pontoPa((i / nu) * TAU, (j / nv - 0.5) * PA.altura, 0.09));
      posP.push(...p);
      uvP.push(i / nu, j / nv);
    }
  for (let j = 0; j < nv; j++)
    for (let i = 0; i < nu; i++) {
      const a = j * nu + i;
      const b = j * nu + ((i + 1) % nu);
      idxP.push(a, a + nu, b, b, a + nu, b + nu);
    }
  const geoP = new THREE.BufferGeometry();
  geoP.setAttribute("position", new THREE.Float32BufferAttribute(posP, 3));
  geoP.setIndex(idxP);
  geoP.setAttribute("uv", new THREE.Float32BufferAttribute(uvP, 2));
  geoP.computeVertexNormals();
  const geoC = new THREE.BufferGeometry();
  geoC.setAttribute("position", new THREE.Float32BufferAttribute(posC, 3));
  geoC.setIndex(idxP);
  geoC.computeVertexNormals();
  // Calor: bordas em brasa e centro mais escuro (u = 0,5 é a borda de ataque, u = 0 a de fuga)
  const brasa = canvasTex(512, 64, (c) => {
    const g = c.createLinearGradient(0, 0, 512, 0);
    [[0, "#ff5a10"], [0.1, "#7a1c04"], [0.32, "#2a0902"], [0.44, "#a12c05"], [0.5, "#ffb030"], [0.56, "#a12c05"], [0.68, "#2a0902"], [0.9, "#7a1c04"], [1, "#ff5a10"]].forEach(([p, cor]) => g.addColorStop(p as number, cor as string));
    c.fillStyle = g;
    c.fillRect(0, 0, 512, 64);
  });
  const metalTex = canvasTex(1024, 1024, (c) => {
    c.fillStyle = "#8d8078";
    c.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 16000; i++) {
      const v = random(`mt${i}`) > 0.5 ? 255 : 0;
      c.fillStyle = `rgba(${v},${v},${v},${random(`mo${i}`) * 0.1})`;
      c.fillRect(random(`mx${i}`) * 1024, random(`my${i}`) * 1024, 2 + random(`mw${i}`) * 4, 1 + random(`mh${i}`) * 2);
    }
  });
  const matPa = new THREE.MeshStandardMaterial({ map: metalTex, metalness: 0.85, roughness: 0.34, emissive: "#ffffff", emissiveMap: brasa, emissiveIntensity: 0.85, side: THREE.DoubleSide, fog: false, transparent: true });
  const corpoPa = new THREE.Mesh(geoP, matPa);
  corpoPa.renderOrder = 3;
  pa.add(corpoPa);
  const matCeramica = new THREE.MeshStandardMaterial({ color: "#efe8d8", metalness: 0, roughness: 0.75, emissive: "#ff9a4a", emissiveIntensity: 0.12, side: THREE.DoubleSide, fog: false, transparent: true, opacity: 0 });
  const ceramica = new THREE.Mesh(geoC, matCeramica);
  ceramica.renderOrder = 4;
  pa.add(ceramica);
  const plataforma = new THREE.Mesh(new THREE.BoxGeometry(17, 2.2, 9), new THREE.MeshStandardMaterial({ color: "#8d5f3e", metalness: 0.7, roughness: 0.4, emissive: "#ff4c0c", emissiveIntensity: 0.2, fog: false }));
  plataforma.position.y = -PA.altura / 2 - 1;
  const pe = new THREE.Mesh(new THREE.BoxGeometry(8, 7, 5), plataforma.material);
  pe.position.y = -PA.altura / 2 - 5;
  pa.add(plataforma, pe);

  // Canais internos: o ar sobe e desce em serpentina
  const curvaCanal = new THREE.CatmullRomCurve3(
    [[-3.6, -14, 0], [-3.6, 9.6, 0], [-2.9, 10.3, 0], [-1.8, 9.6, 0], [-1.6, -9.6, 0], [-0.6, -10.3, 0], [0.4, -9.6, 0], [0.6, 9.6, 0], [1.6, 10.3, 0], [2.6, 9.6, 0], [2.8, -9.6, 0]].map((p) => {
      const base = pontoPa(Math.acos(Math.max(-1, Math.min(1, (2 * p[0]) / PA.corda))), p[1]);
      const baixo = pontoPa(TAU - Math.acos(Math.max(-1, Math.min(1, (2 * p[0]) / PA.corda))), p[1]);
      return new THREE.Vector3(p[0], p[1], (base[2] + baixo[2]) / 2);
    }),
    false,
    "catmullrom",
    0.2,
  );
  const canal = new THREE.Mesh(new THREE.TubeGeometry(curvaCanal, 200, 0.62, 10), new THREE.MeshStandardMaterial({ color: "#25b4ff", emissive: "#14a4ff", emissiveIntensity: 1.5, transparent: true, opacity: 0, depthWrite: false, fog: false }));
  canal.renderOrder = 1;
  pa.add(canal);
  const canalAr = pontos(160, 0.55, ponto, true);
  canalAr.obj.renderOrder = 2;
  (canalAr.mat as THREE.PointsMaterial).depthTest = false;
  pa.add(canalAr.obj);

  // Furinhos e película de ar (face voltada para a câmera, z negativo)
  const A_FUROS = [Math.PI * 1.32, Math.PI * 1.5, Math.PI * 1.68];
  const posFuros: [number, number, number][] = [];
  A_FUROS.forEach((a) => {
    for (let k = 0; k < 15; k++) posFuros.push([a, (k / 14 - 0.5) * PA.altura * 0.84, 0]);
  });
  const matFuro = new THREE.MeshBasicMaterial({ color: "#1a0a04", transparent: true, opacity: 0, fog: false });
  const furos = new THREE.InstancedMesh(new THREE.SphereGeometry(0.11, 10, 8), matFuro, posFuros.length);
  const oF = new THREE.Object3D();
  posFuros.forEach((f, i) => {
    const p = pontoPa(f[0], f[1], 0.02);
    oF.position.set(p[0], p[1], p[2]);
    oF.updateMatrix();
    furos.setMatrixAt(i, oF.matrix);
  });
  furos.renderOrder = 5;
  pa.add(furos);
  const pelicula = pontos(1800, 0.26, ponto, true);
  pelicula.obj.renderOrder = 6;
  pa.add(pelicula.obj);
  const gas = pontos(1500, 0.42, ponto, true);
  gas.obj.renderOrder = 7;
  pa.add(gas.obj);

  // ---------- Luzes ----------
  const hemis = new THREE.HemisphereLight("#d8ecff", "#7d9970", 1.55);
  const sol = new THREE.DirectionalLight("#fff4e0", 2.3);
  sol.position.set(-80, 120, -90);
  const farol = new THREE.PointLight("#ffffff", 0, 26, 1.3);
  const luzPa = new THREE.PointLight("#ffe2c4", 170, 80, 1.2);
  luzPa.position.set(-8, 8, -22);
  pa.add(luzPa);
  raiz.add(hemis, sol, sol.target, farol);

  const fundoCor = new THREE.Color("#8fd0f5");
  return { raiz, motor, mundo, aviao, ceu, chao, campos, nevoa, nuvens: baseNuvens, ambiente, plano, giraN1, giraN2, matN1, matN2, matBaixa, matAlta, eixoBaixa, eixoAlta, pulso, fora, dentro, denso, chama, borrifo, luzChama, parede, pa, matPa, matCeramica, canal, canalAr, curvaCanal, matFuro, pelicula, gas, A_FUROS, hemis, sol, farol, fundoCor, fornalha };
};

const ESCURO = new THREE.Color("#0b1017");
const cada = (n: number, fn: (i: number) => void) => {
  for (let i = 0; i < n; i++) fn(i);
};

export const Turbina3D: React.FC<{ t: number }> = ({ t }) => {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const m = useMemo(() => construir(gl), [gl]);
  const cam = estadoCamera(t);
  camera.position.copy(cam.p);
  camera.up.copy(cam.up);
  camera.fov = cam.fov;
  camera.near = 0.04;
  camera.far = 16000;
  camera.lookAt(cam.l);
  camera.updateProjectionMatrix();

  scene.environment = m.ambiente;
  scene.environmentIntensity = 0.55;
  scene.fog = m.nevoa;
  scene.background = m.fundoCor;

  const noPa = cam.naPa;
  const emCorte = janela(t, 26.8, 27.8, 79.3, 79.5) + janela(t, 108, 108.6, 124, 124.4) + janela(t, 136, 136.2, 139.2, 139.4);
  const noNucleo = t >= 43 && t < 79.5;
  m.motor.visible = !noPa;
  m.mundo.visible = !noPa && emCorte < 0.5;
  m.aviao.visible = !noPa && emCorte < 0.01;
  m.fundoCor.set("#cfe9f7").lerp(ESCURO, liso(t, 41, 43) * (1 - liso(t, 79, 79.5)));
  m.pa.visible = noPa;
  m.plano.constant = 12 * (1 - emCorte) + (emCorte > 0.001 ? 0 : 1e4);

  m.giraN1.rotation.x = n1(t);
  m.giraN2.rotation.x = n2(t);
  m.campos.offset.x = -t * 0.32;
  m.nuvens.forEach((n) => {
    n.g.position.x = ((((n.x - t * 60 + 1300) % 2600) + 2600) % 2600) - 1300;
  });

  // Destaques dos dois eixos, ditos na narração
  const destAlta = janela(t, 116.6, 116.9, 118.3, 118.6) + 0.5 * janela(t, 112.2, 112.6, 116.2, 116.6);
  const destBaixa = janela(t, 118.3, 118.6, 120.2, 120.5) + 0.5 * janela(t, 112.2, 112.6, 116.2, 116.6) + janela(t, 120.5, 120.9, 123.6, 124);
  (m.eixoBaixa.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.05 + destBaixa * 1.5;
  (m.eixoAlta.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.05 + destAlta * 1.5;
  m.matN1.emissiveIntensity = destBaixa * 0.9;
  m.matN2.emissiveIntensity = destAlta * 0.9;
  m.matBaixa.emissiveIntensity = 0.2 + destBaixa * 0.8;
  m.matAlta.emissiveIntensity = 0.6 + destAlta * 0.8;
  const pp = liso(t, 120.8, 122.8);
  (m.pulso.material as THREE.MeshBasicMaterial).opacity = janela(t, 120.6, 120.9, 123, 123.5);
  m.pulso.position.x = 50 - pp * 50;

  m.farol.position.copy(cam.p);
  m.farol.intensity = noNucleo ? 14 : 0;
  m.hemis.intensity = noNucleo ? 1.0 : 1.55;
  m.sol.intensity = noPa ? 0 : 2.3;

  if (!noPa) {
    // Ar por fora
    cada(m.fora.n, (i) => {
      const s = (random(`f${i}`) + t * 0.11) % 1;
      const f = random(`ff${i}`);
      const a = random(`fa${i}`) * TAU;
      const { x, r } = arFora(s, f);
      m.fora.p.setXYZ(i, x, r * Math.cos(a), r * Math.sin(a));
      const fade = Math.min(1, s * 12) * Math.min(1, (1 - s) * 6);
      m.fora.c.setXYZ(i, 0.63 * fade + (1 - fade), 0.87 * fade + (1 - fade), 1);
    });
    m.fora.p.needsUpdate = m.fora.c.needsUpdate = true;
    m.fora.obj.visible = !noNucleo;
    m.dentro.obj.visible = !noNucleo;
    // Ar por dentro
    const ar = (o: typeof m.dentro, sem: string, vel: number) => {
      cada(o.n, (i) => {
        const s = (random(`${sem}${i}`) + t * vel) % 1;
        const f = 0.08 + random(`${sem}f${i}`) * 0.84;
        const a = random(`${sem}a${i}`) * TAU + (s > 0.3 ? s * 0.9 : 0);
        const { x, r } = arDentro(s, f);
        o.p.setXYZ(i, x, r * Math.cos(a), r * Math.sin(a));
        const [cr, cg, cb] = corAr(x);
        const fade = Math.min(1, s * 12) * Math.min(1, (1 - s) * 4);
        o.c.setXYZ(i, cr * fade, cg * fade, cb * fade);
      });
      o.p.needsUpdate = o.c.needsUpdate = true;
    };
    ar(m.dentro, "d", 0.1);
    m.denso.obj.visible = noNucleo;
    if (noNucleo) ar(m.denso, "e", 0.1);

    // Chama contínua: línguas saindo de cada bico
    const nb = 12;
    const fogoOn = liso(t, 26, 26.5);
    m.chama.obj.visible = fogoOn > 0 && (noNucleo || emCorte > 0);
    cada(m.chama.n, (i) => {
      const b = i % nb;
      const a0 = (b / nb) * TAU;
      const s = (random(`q${i}`) + t * (0.55 + random(`qv${i}`) * 0.5)) % 1;
      const x = 31.8 + s * 6.4;
      const abre = 0.1 + s * 0.45;
      const a = a0 + (random(`qa${i}`) - 0.5) * abre * 0.9 + Math.sin(t * 7 + i) * 0.02;
      const r = 3.95 + (random(`qr${i}`) - 0.5) * abre * 2.6;
      m.chama.p.setXYZ(i, x, r * Math.cos(a), r * Math.sin(a));
      const fim = 1 - s;
      m.chama.c.setXYZ(i, 1 * fim, (0.55 + 0.4 * fim) * fim * fim, 0.35 * fim * fim * fim * fim);
    });
    m.chama.p.needsUpdate = m.chama.c.needsUpdate = true;
    // Borrifo de querosene
    const bor = janela(t, 62.6, 63.2, 66.6, 67.4);
    m.borrifo.obj.visible = noNucleo && bor > 0.01;
    if (m.borrifo.obj.visible) {
      cada(m.borrifo.n, (i) => {
        const a0 = ((i % nb) / nb) * TAU;
        const s = (random(`b${i}`) + t * 1.5) % 1;
        const abre = s * 0.42;
        const a = a0 + (random(`ba${i}`) - 0.5) * abre;
        const r = 3.95 + (random(`br${i}`) - 0.5) * abre * 3;
        m.borrifo.p.setXYZ(i, 31.8 + s * 2, r * Math.cos(a), r * Math.sin(a));
        m.borrifo.c.setXYZ(i, 0.7 * (1 - s), 0.95 * (1 - s), 1 * (1 - s));
      });
      m.borrifo.p.needsUpdate = m.borrifo.c.needsUpdate = true;
    }
    m.luzChama.intensity = t > 59 && t < 80 ? 30 : 0;
    m.luzChama.position.set(34, meio(34), 0);
  } else {
    // Quanto do metal fica transparente para mostrar o oco
    const oco = janela(t, 88.6, 89.8, 95.2, 96);
    const coreia = janela(t, 90.6, 91.4, 96, 96.8);
    m.matPa.opacity = 1 - oco * 0.86;
    m.matPa.depthWrite = oco < 0.05;
    m.matPa.emissiveIntensity = 0.85 + 0.12 * Math.sin(t * 5);
    (m.canal.material as THREE.MeshStandardMaterial).opacity = oco * 0.92;
    m.canal.visible = oco > 0.01;
    m.canalAr.obj.visible = coreia > 0.01;
    if (coreia > 0.01) {
      cada(m.canalAr.n, (i) => {
        const s = (i / m.canalAr.n + t * 0.1) % 1;
        const p = m.curvaCanal.getPointAt(s);
        m.canalAr.p.setXYZ(i, p.x, p.y, p.z);
        m.canalAr.c.setXYZ(i, 0.75 * coreia, 0.95 * coreia, 1 * coreia);
      });
      m.canalAr.p.needsUpdate = m.canalAr.c.needsUpdate = true;
    }
    const furosOn = janela(t, 95.4, 95.9, 107, 108);
    m.matFuro.opacity = furosOn;
    const film = liso(t, 96.2, 97.2) * (1 - liso(t, 107.4, 108));
    const filmFim = t > 139 ? 1 : 0;
    const pel = Math.max(film, filmFim);
    m.pelicula.obj.visible = pel > 0.01;
    if (pel > 0.01) {
      cada(m.pelicula.n, (i) => {
        const nf = m.A_FUROS.length;
        const a0 = m.A_FUROS[i % nf];
        const y = (Math.floor(random(`py${i}`) * 15) / 14 - 0.5) * PA.altura * 0.84;
        const s = (random(`ps${i}`) + t * 0.7) % 1;
        // desliza pela superfície em direção à borda de fuga (a = 2pi)
        const a = a0 + s * (TAU - a0) * 0.95;
        const p = pontoPa(a, y + (random(`pj${i}`) - 0.5) * 0.5, 0.12 + s * 0.42);
        m.pelicula.p.setXYZ(i, p[0], p[1], p[2]);
        const f = (1 - s * 0.7) * pel;
        m.pelicula.c.setXYZ(i, 0.45 * f, 0.85 * f, 1 * f);
      });
      m.pelicula.p.needsUpdate = m.pelicula.c.needsUpdate = true;
    }
    m.matCeramica.opacity = t > 139 ? 0 : 1 * liso(t, 105, 106.3) * (1 - liso(t, 107.6, 108));
    // Gás quente passando em volta da pá
    cada(m.gas.n, (i) => {
      const s = (random(`g${i}`) + t * 0.42) % 1;
      const x = -34 + s * 68;
      const y = (random(`gy${i}`) - 0.5) * 40;
      let z = (random(`gz${i}`) - 0.5) * 42;
      if (Math.abs(y) < PA.altura / 2 && Math.abs(x) < PA.corda / 2 + 2) {
        const borda = (1 - (x / (PA.corda / 2 + 2)) ** 2) * (PA.esp / 2 + 2.2);
        if (Math.abs(z) < borda + PA.curva) z = Math.sign(z || 1) * (borda + PA.curva);
      }
      m.gas.p.setXYZ(i, x, y, z);
      const f = Math.sin(s * Math.PI);
      m.gas.c.setXYZ(i, 1 * f, (0.55 + random(`gc${i}`) * 0.3) * f, 0.12 * f);
    });
    m.gas.p.needsUpdate = m.gas.c.needsUpdate = true;
  }

  return <primitive object={m.raiz} />;
};
