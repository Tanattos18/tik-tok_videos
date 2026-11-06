import { useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { random } from "remotion";
import { YC, YE, YT, YV, estadoCamera } from "./camera";
import { ZP, ZR, ZS, angulos, bomba, janela, liso, modoEm, turbina, velTurbina } from "./cinematica";

const TAU = Math.PI * 2;
const M = 0.42; // módulo: raio primitivo = Z * M / 2
const texPonto = () => {
  const cv = document.createElement("canvas");
  cv.width = cv.height = 64;
  const c = cv.getContext("2d")!;
  const g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.5, "rgba(255,255,255,.8)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  c.fillStyle = g;
  c.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(cv);
};
const pontos = (n: number, tam: number, tex: THREE.Texture) => {
  const geo = new THREE.BufferGeometry();
  const p = new THREE.BufferAttribute(new Float32Array(n * 3), 3);
  const c = new THREE.BufferAttribute(new Float32Array(n * 3), 3);
  geo.setAttribute("position", p);
  geo.setAttribute("color", c);
  const mat = new THREE.PointsMaterial({ size: tam, map: tex, vertexColors: true, transparent: true, depthWrite: false, toneMapped: false });
  const obj = new THREE.Points(geo, mat);
  obj.frustumCulled = false;
  obj.renderOrder = 6;
  return { obj, p, c, mat, n };
};

// Engrenagem externa: dentes trapezoidais; a fase deixa um dente centrado no ângulo 0.
const perfilDentes = (z: number, rp: number, add: number, ded: number) => {
  const pts: THREE.Vector2[] = [];
  const passo = TAU / z;
  for (let i = 0; i < z; i++) {
    const a = i * passo;
    const q = passo / 4;
    [[-q * 1.25, rp - ded], [-q * 0.72, rp + add], [q * 0.72, rp + add], [q * 1.25, rp - ded]].forEach(([d, r]) => pts.push(new THREE.Vector2(r * Math.cos(a + d), r * Math.sin(a + d))));
  }
  return pts;
};
const geoEngrenagem = (z: number, furo: number, esp = 1.6) => {
  const rp = (z * M) / 2;
  const s = new THREE.Shape(perfilDentes(z, rp, M * 0.92, M * 1.08));
  if (furo > 0) {
    const h = new THREE.Path();
    h.absarc(0, 0, furo, 0, TAU, true);
    s.holes.push(h);
  }
  const g = new THREE.ExtrudeGeometry(s, { depth: esp, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 1, curveSegments: 16 });
  g.translate(0, 0, -esp / 2);
  return g;
};
const geoAnel = (z: number, rFora: number, esp = 1.6) => {
  const rp = (z * M) / 2;
  const s = new THREE.Shape();
  s.absarc(0, 0, rFora, 0, TAU, false);
  // Dentes para dentro: o vão fica no ângulo 0, onde entra o dente da planetária
  const pts: THREE.Vector2[] = [];
  const passo = TAU / z;
  for (let i = 0; i < z; i++) {
    const a = (i + 0.5) * passo;
    const q = passo / 4;
    [[-q * 1.25, rp + M * 1.08], [-q * 0.72, rp - M * 0.92], [q * 0.72, rp - M * 0.92], [q * 1.25, rp + M * 1.08]].forEach(([d, r]) => pts.push(new THREE.Vector2(r * Math.cos(a + d), r * Math.sin(a + d))));
  }
  s.holes.push(new THREE.Path(pts.reverse()));
  const g = new THREE.ExtrudeGeometry(s, { depth: esp, bevelEnabled: false, curveSegments: 64 });
  g.translate(0, 0, -esp / 2);
  return g;
};

const conjunto = (P: (c: string, o?: Partial<THREE.MeshStandardMaterialParameters>) => THREE.MeshStandardMaterial, gS: THREE.BufferGeometry, gP: THREE.BufferGeometry, gR: THREE.BufferGeometry) => {
  const raiz = new THREE.Group();
  const matS = P("#f2b02c", { metalness: 0.35, roughness: 0.45, emissive: "#ff3020", emissiveIntensity: 0 });
  const matP = P("#3fb7c2", { metalness: 0.25, roughness: 0.55 });
  const matR = P("#c5cdd6", { metalness: 0.75, roughness: 0.28, emissive: "#ff3020", emissiveIntensity: 0 });
  const matC = P("#8d5fd3", { metalness: 0.4, roughness: 0.4, emissive: "#ff3020", emissiveIntensity: 0 });
  const sol = new THREE.Mesh(gS, matS);
  const anel = new THREE.Mesh(gR, matR);
  raiz.add(sol, anel);
  const suporte = new THREE.Group();
  raiz.add(suporte);
  const rc = ((ZS + ZP) * M) / 2;
  const planetas: THREE.Mesh[] = [];
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * TAU;
    const p = new THREE.Mesh(gP, matP);
    p.position.set(rc * Math.cos(a), rc * Math.sin(a), 0);
    suporte.add(p);
    planetas.push(p);
    // Pino e braço do suporte
    const pino = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 2.6, 18), matC);
    pino.rotation.x = Math.PI / 2;
    pino.position.copy(p.position);
    suporte.add(pino);
    const braco = new THREE.Mesh(new THREE.BoxGeometry(rc, 0.75, 0.4), matC);
    braco.position.set((rc / 2) * Math.cos(a), (rc / 2) * Math.sin(a), 1.2);
    braco.rotation.z = a;
    suporte.add(braco);
  }
  const miolo = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 0.4, 28), matC);
  miolo.rotation.x = Math.PI / 2;
  miolo.position.z = 1.2;
  suporte.add(miolo);
  return { raiz, sol, anel, suporte, planetas, matS, matR, matC, matP };
};
const girar = (c: ReturnType<typeof conjunto>, t: number, k = 1) => {
  const a = angulos(t);
  c.sol.rotation.z = a.s * k;
  c.anel.rotation.z = a.r * k;
  c.suporte.rotation.z = a.c * k;
  c.planetas.forEach((p, i) => {
    // Fase de cada planetária: mantém os dentes encaixados no sol e no anel
    const b = (i / 3) * TAU;
    p.rotation.z = (a.p - a.c) * k + (b * (ZS + ZP)) / ZP + Math.PI / ZP;
  });
};

const construir = (gl: THREE.WebGLRenderer) => {
  gl.localClippingEnabled = true;
  const pm = new THREE.PMREMGenerator(gl);
  const ambiente = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  const P = (cor: string, o: Partial<THREE.MeshStandardMaterialParameters> = {}) => new THREE.MeshStandardMaterial({ color: cor, roughness: 0.45, metalness: 0.3, ...o });
  const raiz = new THREE.Group();
  const ponto = texPonto();
  const gS = geoEngrenagem(ZS, 0.9);
  const gP = geoEngrenagem(ZP, 0.55);
  const gR = geoAnel(ZR, (ZR * M) / 2 + 1.5);

  // Cena 1: planetário
  const pl = new THREE.Group();
  raiz.add(pl);
  const c1 = conjunto(P, gS, gP, gR);
  pl.add(c1.raiz);
  const hemi1 = new THREE.HemisphereLight("#ffffff", "#27384a", 1.8);
  const dir1 = new THREE.DirectionalLight("#ffffff", 2.4);
  dir1.position.set(-8, 14, 30);
  pl.add(hemi1, dir1);

  // Cena 2: conversor de torque, com eixo na vertical
  const con = new THREE.Group();
  con.position.y = YC;
  raiz.add(con);
  const corte = [new THREE.Plane(new THREE.Vector3(-0.6, 0, -0.8), 0)];
  const casca = (y: number, cor: string) => {
    const pts = [[0.8, 0], [4, 0.1], [7.6, 1.2], [8.4, 2.8], [7.4, 4.2], [5, 4.6]].map(([r, h]) => new THREE.Vector2(r, y > 0 ? h : -h));
    const m = new THREE.Mesh(new THREE.LatheGeometry(new THREE.SplineCurve(pts).getPoints(30), 64), P(cor, { metalness: 0.65, side: THREE.DoubleSide, clippingPlanes: corte }));
    m.position.y = y;
    con.add(m);
    return m;
  };
  casca(1.1, "#d4a657");
  casca(-1.1, "#5c95b8");
  const pas = (n: number, cor: string, sinal: number) => {
    const g = new THREE.Group();
    const matP = P(cor, { metalness: 0.5, roughness: 0.35, side: THREE.DoubleSide });
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU;
      const b = new THREE.Mesh(new THREE.BoxGeometry(4.4, 2.8, 0.12), matP);
      b.position.set(5.6 * Math.cos(a), sinal * 2.6, 5.6 * Math.sin(a));
      b.rotation.y = -a;
      b.rotation.z = sinal * 0.25;
      g.add(b);
    }
    con.add(g);
    return g;
  };
  const gBomba = pas(30, "#f0b44a", 1);
  const gTurb = pas(30, "#5fb6e0", -1);
  const eixo1 = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 12, 20), P("#f0b44a", { metalness: 0.7 }));
  eixo1.position.y = 11;
  const eixo2 = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 12, 20), P("#5fb6e0", { metalness: 0.7 }));
  eixo2.position.y = -11;
  con.add(eixo1, eixo2);
  const discoTrava = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 4.6, 0.3, 40), P("#ef5c44", { metalness: 0.4, emissive: "#ff3010", emissiveIntensity: 0.3 }));
  con.add(discoTrava);
  const oleo = pontos(1100, 0.55, ponto);
  con.add(oleo.obj);
  con.add(new THREE.HemisphereLight("#ffffff", "#2b3a48", 1.8));
  const dirC = new THREE.DirectionalLight("#ffffff", 2);
  dirC.position.set(20, 16, 24);
  con.add(dirC);

  // Cena 3: embreagens multidisco
  const emb = new THREE.Group();
  emb.position.y = YE;
  raiz.add(emb);
  const pilha = (x: number, cor: string) => {
    const g = new THREE.Group();
    g.position.x = x;
    const discos: THREE.Mesh[] = [];
    for (let i = 0; i < 9; i++) {
      const d = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.4, 0.28, 44, 1), P(i % 2 ? "#b8c0c8" : cor, { metalness: i % 2 ? 0.8 : 0.1, roughness: i % 2 ? 0.25 : 0.8 }));
      g.add(d);
      discos.push(d);
    }
    const pist = new THREE.Mesh(new THREE.CylinderGeometry(3.6, 3.6, 1.2, 44), P("#6f7d8c", { metalness: 0.7 }));
    g.add(pist);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(3.6, 3.6, 0.5, 44), P("#6f7d8c", { metalness: 0.7 }));
    base.position.y = -2.2;
    g.add(base);
    emb.add(g);
    return { g, discos, pist };
  };
  const pA = pilha(-4.4, "#ef8b3c");
  const pB = pilha(4.4, "#4ab2dc");
  const oleoE = pontos(240, 0.42, ponto);
  emb.add(oleoE.obj);
  emb.add(new THREE.HemisphereLight("#ffffff", "#2b3a48", 2));
  const dirE = new THREE.DirectionalLight("#ffffff", 1.8);
  dirE.position.set(8, 20, 24);
  emb.add(dirE);

  // Cena 4: labirinto de canais
  const vlv = new THREE.Group();
  vlv.position.y = YV;
  raiz.add(vlv);
  const placa = new THREE.Mesh(new THREE.BoxGeometry(18, 30, 0.8), P("#64717f", { metalness: 0.5, roughness: 0.55 }));
  vlv.add(placa);
  const canais = [
    [[-6, 13, 0], [-6, 6, 0], [-2, 6, 0], [-2, 1, 0], [-6, 1, 0], [-6, -5, 0], [-2, -5, 0], [-2, -12, 0]],
    [[-2, 6, 0], [3, 6, 0], [3, 10, 0], [6, 10, 0], [6, 3, 0], [2, 3, 0], [2, -2, 0], [6, -2, 0], [6, -12, 0]],
    [[-2, 1, 0], [2, 1, 0]],
  ].map((c) => new THREE.CatmullRomCurve3(c.map((q) => new THREE.Vector3(q[0], q[1], 0.45)), false, "catmullrom", 0.05));
  canais.forEach((c) => vlv.add(new THREE.Mesh(new THREE.TubeGeometry(c, 160, 0.55, 8), P("#2b3640", { roughness: 0.75 }))));
  const valvs = [[-4, 6], [0.5, 1], [4.5, 10], [4, -2], [-4, -5]].map(([x, y]) => {
    const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.52, 1.5, 6, 14), P("#f2b02c", { metalness: 0.7 }));
    m.rotation.z = Math.PI / 2;
    m.position.set(x, y, 0.75);
    vlv.add(m);
    return m;
  });
  const oleoV = pontos(420, 0.42, ponto);
  vlv.add(oleoV.obj);
  vlv.add(new THREE.HemisphereLight("#ffffff", "#2b3a48", 2));
  const dirV = new THREE.DirectionalLight("#ffffff", 1.8);
  dirV.position.set(-6, 10, 24);
  vlv.add(dirV);

  // Cena 5: vários conjuntos em fila
  const tudo = new THREE.Group();
  tudo.position.y = YT;
  raiz.add(tudo);
  const fila = [-7.2, -2.4, 2.4, 7.2].map((y) => {
    const c = conjunto(P, gS, gP, gR);
    c.raiz.rotation.x = Math.PI / 2;
    c.raiz.position.y = y;
    c.raiz.scale.setScalar(0.88);
    tudo.add(c.raiz);
    return c;
  });
  const eixoT = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 30, 18), P("#d4d9df", { metalness: 0.8 }));
  tudo.add(eixoT);
  tudo.add(new THREE.HemisphereLight("#ffffff", "#2b3a48", 1.8));
  const dirT = new THREE.DirectionalLight("#ffffff", 2.2);
  dirT.position.set(20, 22, 26);
  tudo.add(dirT);

  return { raiz, pl, con, emb, vlv, tudo, c1, gBomba, gTurb, discoTrava, oleo, pA, pB, oleoE, canais, valvs, oleoV, fila, ambiente, fundo: new THREE.Color("#141c26") };
};
const cada = (n: number, fn: (i: number) => void) => {
  for (let i = 0; i < n; i++) fn(i);
};
const AMAR = new THREE.Color("#ffc53d");

export const Cambio3D: React.FC<{ t: number }> = ({ t }) => {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const m = useMemo(() => construir(gl), [gl]);
  const cam = estadoCamera(t);
  camera.position.copy(cam.p);
  camera.fov = cam.fov;
  camera.near = 0.1;
  camera.far = 900;
  camera.lookAt(cam.l);
  camera.updateProjectionMatrix();
  scene.environment = m.ambiente;
  scene.environmentIntensity = 0.5;
  scene.background = m.fundo;
  m.pl.visible = cam.cena === 1;
  m.con.visible = cam.cena === 2;
  m.emb.visible = cam.cena === 3;
  m.vlv.visible = cam.cena === 4;
  m.tudo.visible = cam.cena === 5;

  if (cam.cena === 1) {
    girar(m.c1, t);
    const modo = modoEm(t);
    const trava = t >= 56.3 && t < 74.5;
    const ver = trava ? 1 : 0;
    m.c1.matS.emissiveIntensity = (modo === "sol" || modo === "direto") && ver ? 0.55 : 0;
    m.c1.matR.emissiveIntensity = (modo === "anel" || modo === "direto") && ver ? 0.55 : 0;
    m.c1.matC.emissiveIntensity = modo === "re" && ver ? 0.55 : 0;
    // Destaque ao apresentar cada peça
    m.c1.matS.emissive.set("#ff3020");
    if (t > 39 && t < 40.8) {
      m.c1.matS.emissive.copy(AMAR);
      m.c1.matS.emissiveIntensity = 0.5;
    }
  } else if (cam.cena === 2) {
    m.gBomba.rotation.y = -bomba(t);
    m.gTurb.rotation.y = -turbina(t);
    // Trava do conversor encosta na estrada
    const trava = liso(t, 103.8, 105.4) * (t > 100 ? 1 : 0);
    m.discoTrava.position.y = -0.5 + trava * 1;
    m.discoTrava.visible = t > 100;
    const vt = velTurbina(t);
    const forca = t > 103.5 ? 0.25 : 1;
    (m.oleo.mat as THREE.PointsMaterial).opacity = t < 11 ? liso(t, 9.8, 11) : 1;
    cada(m.oleo.n, (i) => {
      // Laço em toro: desce pela bomba, sobe pela turbina
      const a0 = random(`oa${i}`) * TAU + bomba(t) * 0.5 + vt * t * 0.08;
      const s = ((random(`os${i}`) + t * 0.55 * forca) % 1) * TAU;
      const r = 5.6 + 1.8 * Math.cos(s) + (random(`ox${i}`) - 0.5) * 0.3;
      const y = 3 * Math.sin(s);
      m.oleo.p.setXYZ(i, r * Math.cos(a0), y, r * Math.sin(a0));
      const f = y > 0 ? 1 : 0.8;
      m.oleo.c.setXYZ(i, 1 * f, 0.72 * f, 0.18 * f);
    });
    m.oleo.p.needsUpdate = m.oleo.c.needsUpdate = true;
  } else if (cam.cena === 3) {
    // Primeiro a embreagem A aperta; depois uma solta enquanto a outra aperta
    const a = t < 91.8 ? 0.5 + 0.5 * Math.sin(t * 1.9 - 1.5) : 1 - liso(t, 92.4, 94.4);
    const b = t < 91.8 ? 0 : liso(t, 92.4, 94.4);
    const monta = (o: typeof m.pA, k: number) => {
      const folga = 0.28 + 0.38 * (1 - k);
      o.discos.forEach((d, i) => {
        d.position.y = -1.8 + i * folga + 0;
      });
      o.pist.position.y = -1.8 + 9 * folga + 0.35;
      o.g.rotation.y = i2(t, o === m.pA ? 1.2 : -0.8);
    };
    monta(m.pA, a);
    monta(m.pB, b);
    cada(m.oleoE.n, (i) => {
      const lado = i % 2 ? -4.4 : 4.4;
      const k = i % 2 ? a : b;
      const s = (random(`ee${i}`) + t * 0.8) % 1;
      const ang = random(`ea${i}`) * TAU;
      m.oleoE.p.setXYZ(i, lado + 2.6 * Math.cos(ang) * random(`er${i}`), 8.5 - s * 3.5, 2.6 * Math.sin(ang) * random(`ez${i}`));
      const f = k * (1 - s * 0.6);
      m.oleoE.c.setXYZ(i, f, 0.72 * f, 0.18 * f);
    });
    m.oleoE.p.needsUpdate = m.oleoE.c.needsUpdate = true;
  } else if (cam.cena === 4) {
    m.valvs.forEach((v, i) => {
      v.position.x += 0;
      v.scale.x = 1;
      v.position.z = 0.75 + 0.02 * Math.sin(t * 2 + i);
    });
    const n = m.oleoV.n;
    cada(n, (i) => {
      const c = m.canais[i % 3 === 2 ? 2 : i % 3];
      const s = (i / n + t * 0.1 * (i % 3 === 0 ? 1 : 0.8)) % 1;
      const pt = c.getPointAt(s);
      m.oleoV.p.setXYZ(i, pt.x, pt.y, pt.z + 0.75);
      m.oleoV.c.setXYZ(i, 1, 0.74, 0.2);
    });
    m.oleoV.p.needsUpdate = m.oleoV.c.needsUpdate = true;
  } else {
    m.fila.forEach((c, i) => girar(c, t + i * 0.8, 1));
  }
  return <primitive object={m.raiz} />;
};
const i2 = (t: number, w: number) => t * w;
void janela;
void YE;
