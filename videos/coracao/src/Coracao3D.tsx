import { useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { random } from "remotion";
import { Y2, estadoCamera } from "./camera";
import { batidas, contracoes, janela, liso, rd, re } from "./cinematica";

const v3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const curva = (p: number[][]) => new THREE.CatmullRomCurve3(p.map((q) => v3(q[0], q[1], q[2])), false, "catmullrom", 0.4);
const TAU = Math.PI * 2;

const texPonto = () => {
  const cv = document.createElement("canvas");
  cv.width = cv.height = 64;
  const c = cv.getContext("2d")!;
  const g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.5, "rgba(255,255,255,.85)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  c.fillStyle = g;
  c.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(cv);
};
const pontos = (n: number, tam: number, tex: THREE.Texture, aditivo = false) => {
  const geo = new THREE.BufferGeometry();
  const p = new THREE.BufferAttribute(new Float32Array(n * 3), 3);
  const c = new THREE.BufferAttribute(new Float32Array(n * 3), 3);
  geo.setAttribute("position", p);
  geo.setAttribute("color", c);
  const mat = new THREE.PointsMaterial({ size: tam, map: tex, vertexColors: true, transparent: true, depthWrite: false, blending: aditivo ? THREE.AdditiveBlending : THREE.NormalBlending, toneMapped: false });
  const obj = new THREE.Points(geo, mat);
  obj.frustumCulled = false;
  obj.renderOrder = 6;
  return { obj, p, c, mat, n };
};

// Contorno do coração; a ponta aponta para a direita da tela (a esquerda do paciente), como no corpo.
const contorno = (v: number, a: number) => {
  const pts: THREE.Vector2[] = [];
  const rot = -0.18;
  for (let i = 0; i < 90; i++) {
    const s = (i / 90) * TAU;
    let x = 16 * Math.sin(s) ** 3 * 0.42;
    let y = (13 * Math.cos(s) - 5 * Math.cos(2 * s) - 2 * Math.cos(3 * s) - Math.cos(4 * s)) * 0.56 + 0.8;
    const emb = liso(-y, -2, 3);
    x *= 1 - 0.07 * v * emb - 0.04 * a * (1 - emb);
    y += 0.45 * v * emb;
    pts.push(new THREE.Vector2(x * Math.cos(rot) - (y - 1) * Math.sin(rot), x * Math.sin(rot) + (y - 1) * Math.cos(rot) + 1));
  }
  return pts;
};
// Câmaras [x, y, rx, ry, qual]: 0 átrio direito, 1 ventrículo direito, 2 átrio esquerdo, 3 ventrículo esquerdo
const CAM = [
  { x: -3.3, y: 3.9, rx: 2.15, ry: 2.25 },
  { x: -2.45, y: -1.45, rx: 1.95, ry: 2.55 },
  { x: 3.2, y: 3.9, rx: 2.05, ry: 1.95 },
  { x: 2.1, y: -1.5, rx: 1.2, ry: 2.45 },
];
const raios = (i: number, v: number, a: number) => {
  const k = i % 2 === 1 ? 1 - 0.3 * v + 0.1 * a : 1 - 0.28 * a + 0.1 * v;
  const c = CAM[i];
  return { rx: c.rx * k, ry: c.ry * (i % 2 === 1 ? 1 - 0.18 * v : k), x: c.x, y: c.y + (i % 2 === 1 ? 0.25 * v : 0) };
};

const PATH_D = curva([[-3.1, 15, 0.6], [-3.2, 8, 0.6], [-3.3, 4.2, 0.9], [-3, 1.5, 0.9], [-2.45, -1.8, 0.9], [-1.6, -0.3, 1.6], [-0.9, 3, 1.6], [-0.7, 7.2, 1.6], [-1.8, 14, 1.6]]);
const PATH_E = curva([[11, 9, 0.6], [6, 6.4, 0.6], [3.2, 4.2, 0.9], [2.8, 1.6, 0.9], [2.1, -1.8, 0.9], [1.4, -0.3, 1.6], [0.9, 3, 1.6], [0.9, 7, 1.6], [1.5, 10.5, 1.6], [4, 15, 1.6]]);

const construir = (gl: THREE.WebGLRenderer) => {
  const pm = new THREE.PMREMGenerator(gl);
  const ambiente = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  const raiz = new THREE.Group();
  const ponto = texPonto();
  const P = (cor: string, o: Partial<THREE.MeshStandardMaterialParameters> = {}) => new THREE.MeshStandardMaterial({ color: cor, roughness: 0.5, metalness: 0.05, ...o });

  const peito = new THREE.Group();
  raiz.add(peito);
  // Secção do músculo: redesenhada a cada quadro conforme a contração
  const secao = new THREE.Mesh(new THREE.BufferGeometry(), P("#a53c38", { roughness: 0.8, side: THREE.DoubleSide }));
  peito.add(secao);
  // Fundo das câmaras
  const corte = [new THREE.Plane(new THREE.Vector3(0, 0, -1), 0)];
  const bacias = CAM.map((_, i) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24), P(i < 2 ? "#4266b8" : "#d8392f", { side: THREE.BackSide, clippingPlanes: corte, roughness: 0.6 }));
    peito.add(m);
    return m;
  });
  const luzD = new THREE.PointLight("#9fbfff", 18, 16, 1.4);
  luzD.position.set(-3, 1, 2.5);
  const luzE = new THREE.PointLight("#ffb0a0", 18, 16, 1.4);
  luzE.position.set(3, 1, 2.5);
  peito.add(luzD, luzE);

  // Vasos
  const vaso = (c: THREE.Curve<THREE.Vector3>, r: number, cor: string) => {
    const m = new THREE.Mesh(new THREE.TubeGeometry(c, 90, r, 18), P(cor, { transparent: true, opacity: 0.3, depthWrite: false, roughness: 0.3 }));
    m.renderOrder = 2;
    peito.add(m);
    return m;
  };
  vaso(curva([[-3.1, 17, 0.5], [-3.2, 9, 0.5], [-3.3, 5.6, 0.5]]), 1.15, "#5f7fe0");
  vaso(curva([[-0.9, 2.2, 1.5], [-0.7, 7.2, 1.5], [-1.8, 16, 1.5]]), 0.85, "#6f6fe0");
  vaso(curva([[0.9, 1.6, 1.5], [0.9, 7, 1.5], [1.5, 10.5, 1.5], [4.6, 17, 1.5]]), 0.9, "#f2513f");
  vaso(curva([[13, 10, 0.5], [6, 6.4, 0.5], [4, 5.2, 0.5]]), 0.85, "#f2513f");

  // Válvulas: duas abas que se abrem. Posições (x, y, largura, rotação do eixo)
  const matValva = P("#f5e8d3", { roughness: 0.4, side: THREE.DoubleSide });
  const valvula = (x: number, y: number, lado: number, z: number) => {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    const a1 = new THREE.Group();
    const a2 = new THREE.Group();
    const f1 = new THREE.Mesh(new THREE.BoxGeometry(lado, 0.14, 0.8), matValva);
    const f2 = f1.clone();
    f1.position.x = lado / 2;
    f2.position.x = -lado / 2;
    a1.position.x = -lado;
    a2.position.x = lado;
    a1.add(f1);
    a2.add(f2);
    g.add(a1, a2);
    peito.add(g);
    return { a1, a2 };
  };
  const tricuspide = valvula(-3.15, 1.15, 0.9, 0.5);
  const mitral = valvula(2.95, 1.45, 0.8, 0.5);
  const pulmonar = valvula(-0.8, 6.0, 0.6, 1.5);
  const aortica = valvula(0.9, 5.2, 0.65, 1.5);

  // Sistema elétrico
  const matFio = new THREE.MeshBasicMaterial({ color: "#ffd84a", transparent: true, opacity: 0, depthWrite: false, toneMapped: false });
  const fioA = curva([[-4.1, 6.2, 1], [-1.6, 3.2, 1], [-0.1, 0.9, 1]]);
  const fioB = curva([[-0.1, 0.9, 1], [-0.1, -3.6, 1], [0.4, -6.1, 1], [3.9, -4, 1]]);
  const fioC = curva([[-0.1, -3.6, 1], [-1.1, -5.5, 1], [-4.5, -3, 1]]);
  [fioA, fioB, fioC].forEach((c) => {
    const m = new THREE.Mesh(new THREE.TubeGeometry(c, 50, 0.07, 8), matFio);
    m.renderOrder = 4;
    peito.add(m);
  });
  const no = new THREE.Mesh(new THREE.SphereGeometry(0.42, 18, 14), new THREE.MeshBasicMaterial({ color: "#fff2a0", transparent: true, opacity: 0, toneMapped: false, depthWrite: false }));
  no.position.set(-4.1, 6.2, 1);
  no.renderOrder = 5;
  peito.add(no);
  const pulso = pontos(40, 0.7, ponto, true);
  peito.add(pulso.obj);

  // Sangue e a gota
  const sangueD = pontos(320, 0.3, ponto);
  const sangueE = pontos(320, 0.3, ponto);
  peito.add(sangueD.obj, sangueE.obj);
  const matGota = new THREE.MeshStandardMaterial({ color: "#3a5ad6", emissive: "#3a5ad6", emissiveIntensity: 0.5, roughness: 0.2 });
  const gota = new THREE.Mesh(new THREE.SphereGeometry(0.42, 22, 18), matGota);
  gota.renderOrder = 7;
  peito.add(gota);
  const halo = pontos(1, 2.1, ponto, true);
  peito.add(halo.obj);

  // Exterior: coração fechado
  const forma = new THREE.Shape(contorno(0, 0));
  const geoFora = new THREE.ExtrudeGeometry(forma, { depth: 1, bevelEnabled: true, bevelThickness: 2.6, bevelSize: 0.9, bevelSegments: 10, curveSegments: 24 });
  geoFora.translate(0, 0, -0.5);
  const matFora = P("#c8382f", { transparent: true, roughness: 0.32 });
  const fora = new THREE.Group();
  const corpoFora = new THREE.Mesh(geoFora, matFora);
  corpoFora.renderOrder = 8;
  fora.add(corpoFora);
  const matCoron = P("#f2b8a0", { transparent: true });
  [curva([[-0.8, 6.4, 3.3], [0.2, 2.2, 3.5], [1.2, -2, 3.5], [1.5, -5.2, 2.9]]), curva([[0.2, 2.2, 3.5], [3, 0.6, 3.1], [4.6, -2.8, 1.6]]), curva([[-1, 5, 3.3], [-3.2, 1.6, 3], [-3, -2.8, 2.6]])].forEach((c) => {
    const m = new THREE.Mesh(new THREE.TubeGeometry(c, 40, 0.13, 8), matCoron);
    m.renderOrder = 9;
    fora.add(m);
  });
  const matTop = P("#7f8fe0", { transparent: true, roughness: 0.35 });
  const matTopR = P("#e2574a", { transparent: true, roughness: 0.35 });
  const t1 = new THREE.Mesh(new THREE.TubeGeometry(curva([[0.9, 5, 1], [0.9, 9, 1], [1.8, 11.2, 1], [5, 14, 1]]), 40, 1.15, 18), matTopR);
  const t2 = new THREE.Mesh(new THREE.TubeGeometry(curva([[-0.8, 5, 1.6], [-0.9, 9, 1.6], [-2.5, 13, 1.6]]), 40, 0.95, 18), matTop);
  const t3 = new THREE.Mesh(new THREE.TubeGeometry(curva([[-3.2, 6, 0], [-3.2, 15, 0]]), 20, 1.1, 18), matTop);
  [t1, t2, t3].forEach((m) => {
    m.renderOrder = 9;
    fora.add(m);
  });
  peito.add(fora);

  // ---------- Alvéolo ----------
  const alv = new THREE.Group();
  alv.position.y = Y2;
  raiz.add(alv);
  const bolha = new THREE.Mesh(new THREE.SphereGeometry(6.2, 40, 30), P("#ffb3c0", { transparent: true, opacity: 0.55, roughness: 0.1, depthWrite: false, side: THREE.DoubleSide }));
  bolha.position.set(3.4, 0, 0);
  alv.add(bolha);
  const capilar = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 40, 28, 1, true), P("#e87a70", { transparent: true, opacity: 0.32, side: THREE.DoubleSide, depthWrite: false }));
  capilar.position.set(-3.4, 0, 0);
  alv.add(capilar);
  const NC = 18;
  const matCel = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.45 });
  const celulas = new THREE.InstancedMesh(new THREE.TorusGeometry(0.42, 0.34, 10, 22), matCel, NC);
  celulas.frustumCulled = false;
  for (let i = 0; i < NC; i++) celulas.setColorAt(i, new THREE.Color("#ffffff"));
  alv.add(celulas);
  const co2 = pontos(120, 0.5, ponto);
  const o2 = pontos(120, 0.5, ponto);
  alv.add(co2.obj, o2.obj);
  alv.add(new THREE.HemisphereLight("#ffffff", "#401418", 2.4));
  const dirA = new THREE.DirectionalLight("#ffffff", 1.6);
  dirA.position.set(-6, 10, 20);
  alv.add(dirA);

  const hemis = new THREE.HemisphereLight("#fff3ee", "#30121c", 1.5);
  const sol = new THREE.DirectionalLight("#fff0e8", 2.1);
  sol.position.set(-8, 12, 30);
  peito.add(hemis, sol, sol.target);

  const fundo = new THREE.Color("#2a0b16");
  return { raiz, peito, alv, secao, bacias, tricuspide, mitral, pulmonar, aortica, matFio, no, pulso, sangueD, sangueE, gota, matGota, halo, fora, matFora, matCoron, matTop, matTopR, corpoFora, celulas, co2, o2, ambiente, fundo, fioA, fioB, fioC, o: new THREE.Object3D(), cor: new THREE.Color(), corA: new THREE.Color("#4560c8"), corB: new THREE.Color("#e8291f") };
};
const cada = (n: number, fn: (i: number) => void) => {
  for (let i = 0; i < n; i++) fn(i);
};
const abre = (v: { a1: THREE.Group; a2: THREE.Group }, x: number) => {
  v.a1.rotation.z = -x * 1.15;
  v.a2.rotation.z = x * 1.15;
};

export const Coracao3D: React.FC<{ t: number }> = ({ t }) => {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const m = useMemo(() => {
    gl.localClippingEnabled = true;
    return construir(gl);
  }, [gl]);
  const cam = estadoCamera(t);
  camera.position.copy(cam.p);
  camera.fov = cam.fov;
  camera.near = 0.1;
  camera.far = 900;
  camera.lookAt(cam.l);
  camera.updateProjectionMatrix();
  scene.environment = m.ambiente;
  scene.environmentIntensity = 0.45;
  scene.background = m.fundo;
  m.peito.visible = !cam.noAlveolo;
  m.alv.visible = cam.noAlveolo;

  const { atrio, ventriculo } = contracoes(t);
  if (!cam.noAlveolo) {
    // Exterior some ao entrar e volta no fim
    const opFora = 1 - liso(t, 8.2, 9.4) * (1 - liso(t, 104.7, 106.2));
    m.fora.visible = opFora > 0.01;
    m.matFora.opacity = opFora;
    m.matCoron.opacity = opFora;
    m.matTop.opacity = opFora;
    m.matTopR.opacity = opFora;
    m.fora.scale.setScalar(1 - 0.045 * ventriculo + 0.015 * atrio);

    // Secção atual
    const pts = contorno(ventriculo, atrio);
    const forma = new THREE.Shape(pts);
    CAM.forEach((_, i) => {
      const r = raios(i, ventriculo, atrio);
      const b = new THREE.Path();
      b.absellipse(r.x, r.y, r.rx, r.ry, 0, TAU, true, 0);
      forma.holes.push(b);
      m.bacias[i].position.set(r.x, r.y, 0);
      m.bacias[i].scale.set(r.rx, r.ry, 2.1);
    });
    m.secao.geometry.dispose();
    m.secao.geometry = new THREE.ShapeGeometry(forma, 40);

    abre(m.tricuspide, 1 - ventriculo * 1.4);
    abre(m.mitral, 1 - ventriculo * 1.4);
    abre(m.pulmonar, Math.min(1, ventriculo * 1.4));
    abre(m.aortica, Math.min(1, ventriculo * 1.4));

    // Fios e faísca
    const fio = janela(t, 24.5, 25.2, 46.5, 47.4);
    m.matFio.opacity = 0.75 * fio;
    const f = batidas(t) % 1;
    (m.no.material as THREE.MeshBasicMaterial).opacity = fio * (0.45 + 0.55 * Math.exp(-f * 8));
    m.no.scale.setScalar(1 + Math.exp(-f * 8));
    m.pulso.obj.visible = fio > 0.01;
    if (fio > 0.01) {
      cada(m.pulso.n, (i) => {
        // Atravessa os átrios, para no nó (a pausa) e desce pelos ventrículos
        const lado = i % 2;
        const d = (i / m.pulso.n) * 0.08;
        const fp = f - d;
        let p: THREE.Vector3;
        if (fp < 0.18) p = m.fioA.getPointAt(Math.max(0, fp / 0.18));
        else if (fp < 0.28) p = m.fioA.getPointAt(1);
        else p = (lado ? m.fioB : m.fioC).getPointAt(Math.min(1, (fp - 0.28) / 0.22));
        m.pulso.p.setXYZ(i, p.x, p.y, p.z + 0.2);
        const g = fp > 0.55 ? 0 : fio * (1 - d * 8);
        m.pulso.c.setXYZ(i, g, 0.85 * g, 0.28 * g);
      });
      m.pulso.p.needsUpdate = m.pulso.c.needsUpdate = true;
    }

    // Sangue correndo aos pulsos
    const avanço = batidas(t) * 0.11 + 0.02 * Math.sin(batidas(t) * TAU);
    const corre = (o: typeof m.sangueD, c: THREE.CatmullRomCurve3, sem: string, r: number, g: number, b: number) => {
      cada(o.n, (i) => {
        const s = (random(`${sem}${i}`) + avanço) % 1;
        const p = c.getPointAt(s);
        const dx = (random(`${sem}x${i}`) - 0.5) * 0.7;
        const dy = (random(`${sem}y${i}`) - 0.5) * 0.7;
        o.p.setXYZ(i, p.x + dx, p.y + dy, p.z + (random(`${sem}z${i}`) - 0.5) * 0.6);
        o.c.setXYZ(i, r, g, b);
      });
      o.p.needsUpdate = o.c.needsUpdate = true;
    };
    const onSangue = liso(t, 9, 10) * (1 - liso(t, 104.7, 105.5));
    m.sangueD.obj.visible = m.sangueE.obj.visible = onSangue > 0.01;
    (m.sangueD.mat as THREE.PointsMaterial).opacity = (m.sangueE.mat as THREE.PointsMaterial).opacity = onSangue * 0.95;
    if (onSangue > 0.01) {
      corre(m.sangueD, PATH_D, "d", 0.3, 0.38, 0.95);
      corre(m.sangueE, PATH_E, "e", 1, 0.2, 0.15);
    }

    // A gota
    const direita = t < 57;
    const vis = t >= 17 && t < 87.4 && !(t >= 56.8 && t < 65.7);
    m.gota.visible = m.halo.obj.visible = vis;
    if (vis) {
      const p = direita ? PATH_D.getPointAt(rd(t)) : PATH_E.getPointAt(re(t));
      m.gota.position.set(p.x, p.y, p.z + 0.5);
      const cor = direita ? "#3f62e8" : "#ff2f22";
      m.matGota.color.set(cor);
      m.matGota.emissive.set(cor);
      m.gota.scale.setScalar(1 + 0.12 * Math.sin(t * 6));
      m.halo.p.setXYZ(0, p.x, p.y, p.z + 0.5);
      const c = new THREE.Color(cor);
      m.halo.c.setXYZ(0, c.r, c.g, c.b);
      m.halo.p.needsUpdate = m.halo.c.needsUpdate = true;
    }
  } else {
    // Glóbulos em fila no capilar: chegam escuros, saem vermelhos
    cada(18, (i) => {
      const s = ((i / 18 + t * 0.05) % 1 + 1) % 1;
      const y = 14 - s * 28;
      m.o.position.set(-3.4, y, 0);
      m.o.rotation.set(Math.PI / 2 + 0.3 * Math.sin(i), 0.3 * Math.cos(i * 2), 0);
      m.o.updateMatrix();
      m.celulas.setMatrixAt(i, m.o.matrix);
      const oxi = liso(y, 5, -4) * liso(t, 60.5, 62.5) + liso(y, 2, -9) * (1 - liso(t, 60.5, 62.5));
      m.cor.copy(m.corA).lerp(m.corB, oxi);
      m.celulas.setColorAt(i, m.cor);
    });
    m.celulas.instanceMatrix.needsUpdate = true;
    if (m.celulas.instanceColor) m.celulas.instanceColor.needsUpdate = true;
    const on = liso(t, 60.8, 61.5);
    m.co2.obj.visible = m.o2.obj.visible = on > 0.01;
    cada(120, (i) => {
      const s = (random(`co${i}`) + t * 0.3) % 1;
      const y = (random(`coy${i}`) - 0.5) * 9;
      m.co2.p.setXYZ(i, -3 + s * 7, y + 2, (random(`coz${i}`) - 0.5) * 3);
      const f = Math.sin(s * Math.PI) * on;
      m.co2.c.setXYZ(i, 0.75 * f, 0.75 * f, 0.78 * f);
      const s2 = (random(`ox${i}`) + t * 0.3) % 1;
      const y2 = (random(`oxy${i}`) - 0.5) * 9;
      m.o2.p.setXYZ(i, 4 - s2 * 7, y2 - 2, (random(`oxz${i}`) - 0.5) * 3);
      const f2 = Math.sin(s2 * Math.PI) * on;
      m.o2.c.setXYZ(i, 0.35 * f2, 0.85 * f2, 1 * f2);
    });
    m.co2.p.needsUpdate = m.co2.c.needsUpdate = m.o2.p.needsUpdate = m.o2.c.needsUpdate = true;
  }
  return <primitive object={m.raiz} />;
};
