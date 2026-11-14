import { useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { random } from "remotion";
import { Y2, Y3, estadoCamera } from "./camera";
import { Y_ESCALA, agua, janela, liso, pitch, profundidade } from "./cinematica";

const TAU = Math.PI * 2;
const texPonto = () => {
  const cv = document.createElement("canvas");
  cv.width = cv.height = 64;
  const c = cv.getContext("2d")!;
  const g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.55, "rgba(255,255,255,.8)");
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

const construir = (gl: THREE.WebGLRenderer) => {
  gl.localClippingEnabled = true;
  const pm = new THREE.PMREMGenerator(gl);
  const ambiente = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  const P = (cor: string, o: Partial<THREE.MeshStandardMaterialParameters> = {}) => new THREE.MeshStandardMaterial({ color: cor, roughness: 0.5, metalness: 0.2, ...o });
  const raiz = new THREE.Group();
  const ponto = texPonto();

  // ---------- Mar aberto ----------
  const fora = new THREE.Group();
  raiz.add(fora);
  const geoMar = new THREE.PlaneGeometry(900, 900, 70, 70);
  geoMar.rotateX(-Math.PI / 2);
  const marM = new THREE.Mesh(geoMar, new THREE.MeshStandardMaterial({ color: "#1f8db8", roughness: 0.55, metalness: 0, flatShading: true, transparent: true, opacity: 0.92, side: THREE.DoubleSide }));
  fora.add(marM);
  const ceu = new THREE.Mesh(new THREE.SphereGeometry(800, 24, 12, 0, TAU, 0, Math.PI / 2), new THREE.MeshBasicMaterial({ color: "#a7ddf4", side: THREE.BackSide, fog: false }));
  fora.add(ceu);
  const fundoFixo = new THREE.Color("#1e7fb0");
  const nevoa = new THREE.Fog("#1e7fb0", 40, 240);

  // Submarino: x é o eixo; proa em -x
  const sub = new THREE.Group();
  fora.add(sub);
  const casco = P("#3f4a54", { roughness: 0.55, metalness: 0.35, flatShading: false });
  const pts = [[-23, 0.02], [-22, 1.6], [-19, 2.9], [-14, 3.4], [12, 3.4], [18, 2.6], [23, 0.9], [25, 0.02]].map(([x, r]) => new THREE.Vector2(r, x));
  const gCasco = new THREE.LatheGeometry(new THREE.SplineCurve(pts).getPoints(60), 48);
  gCasco.rotateZ(-Math.PI / 2);
  sub.add(new THREE.Mesh(gCasco, casco));
  const faixaF = new THREE.Mesh(new THREE.CylinderGeometry(3.42, 3.42, 24, 40, 1, true), P("#ffb12f", { roughness: 0.5, side: THREE.DoubleSide }));
  faixaF.rotation.z = Math.PI / 2;
  faixaF.scale.set(1, 0.2, 1);
  faixaF.position.x = -1;
  const vela = new THREE.Mesh(new THREE.BoxGeometry(7, 3.8, 2.2, 1, 1, 1), casco);
  vela.position.set(-4, 4.7, 0);
  const topoV = new THREE.Mesh(new THREE.BoxGeometry(5, 0.3, 1.8), P("#2e3840"));
  topoV.position.set(-4.2, 6.75, 0);
  const peri = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 2.8, 10), P("#2e3840"));
  peri.position.set(-3, 8, 0);
  sub.add(vela, topoV, peri);
  const leme = (x: number, y: number, comp: number, z: number) => {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    const m = new THREE.Mesh(new THREE.BoxGeometry(3, 0.28, comp), P("#e8872f", { roughness: 0.7, metalness: 0 }));
    m.position.z = (Math.sign(z) * comp) / 2;
    g.add(m);
    sub.add(g);
    return g;
  };
  const lemes = [leme(-15, 0, 4, 3.1), leme(-15, 0, 4, -3.1), leme(20, 0, 4, 1.8), leme(20, 0, 4, -1.8)];
  const estab = new THREE.Mesh(new THREE.BoxGeometry(3, 6.6, 0.28), P("#e8872f"));
  estab.position.set(20, 0, 0);
  sub.add(estab);
  const helice = new THREE.Group();
  helice.position.x = 24.8;
  const matH = P("#c7a34a", { metalness: 0.75, roughness: 0.28 });
  for (let i = 0; i < 6; i++) {
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.3, 2.5, 0.7), matH);
    b.position.y = 1.3;
    const o = new THREE.Group();
    o.rotation.x = (i / 6) * TAU;
    b.rotation.y = 0.55;
    o.add(b);
    helice.add(o);
  }
  sub.add(helice);
  const luzS = new THREE.PointLight("#c8ecff", 0, 70, 1.3);
  luzS.position.set(-12, 12, -18);
  sub.add(luzS);
  const neve = pontos(320, 0.26, ponto);
  const bolhasF = pontos(320, 0.55, ponto);
  fora.add(neve.obj, bolhasF.obj);
  const hemi = new THREE.HemisphereLight("#d2ecff", "#123f58", 1.7);
  const sol = new THREE.DirectionalLight("#fff6e0", 2.2);
  sol.position.set(-40, 60, -60);
  fora.add(hemi, sol, sol.target);

  // ---------- Corte transversal ----------
  const corte = new THREE.Group();
  corte.position.y = Y2;
  raiz.add(corte);
  const anel = (a: number, b: number, cor: string, o: Partial<THREE.MeshStandardMaterialParameters> = {}) => new THREE.Mesh(new THREE.RingGeometry(a, b, 96), P(cor, { side: THREE.DoubleSide, roughness: 0.55, ...o }));
  const nivel = new THREE.Plane(new THREE.Vector3(0, -1, 0), 0);
  const ar = anel(4.6, 6.3, "#dcf1fb", { roughness: 0.9 });
  ar.position.z = -0.1;
  const aguaT = anel(4.6, 6.3, "#2f7fd6", { clippingPlanes: [nivel], roughness: 0.25 });
  corte.add(ar, aguaT);
  const externo = anel(6.3, 6.65, "#3f4a54");
  const pressao = anel(4.2, 4.65, "#88939e", { metalness: 0.6, roughness: 0.35 });
  externo.position.z = pressao.position.z = 0.05;
  corte.add(externo, pressao);
  const dentro = new THREE.Mesh(new THREE.CircleGeometry(4.2, 64), P("#f3e6cb", { roughness: 0.85 }));
  dentro.position.z = -0.05;
  corte.add(dentro);
  const piso = (y: number, w: number, cor: string, h = 0.16) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.1), P(cor));
    m.position.set(0, y, 0.02);
    corte.add(m);
    return m;
  };
  piso(-1.6, 7.6, "#7a6a55");
  piso(1.4, 7.8, "#7a6a55");
  const caixa = (x: number, y: number, w: number, h: number, cor: string) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.1), P(cor));
    m.position.set(x, y, 0.02);
    corte.add(m);
  };
  caixa(-2.4, 2.1, 1.8, 1.0, "#5d7f9e");
  caixa(2.4, 2.1, 1.8, 1.0, "#8fb0c4");
  caixa(-2.6, -0.9, 1.5, 1.2, "#b86a4a");
  caixa(2.6, -0.9, 1.5, 1.2, "#6c8f6a");
  const pessoa = (x: number, y: number, cor: string) => {
    const g = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 0.7, 6, 12), P(cor));
    g.position.set(x, y, 0.1);
    const c = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), P("#e4b58f"));
    c.position.set(x, y + 0.72, 0.1);
    corte.add(g, c);
  };
  pessoa(-0.6, -0.65, "#20475f");
  pessoa(0.8, -0.65, "#20475f");
  pessoa(0.3, 2.3, "#315a78");
  // Válvulas de cima e aberturas de baixo
  const valvA = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.26, 0.2), P("#ff9a2e"));
  valvA.position.set(0, 6.5, 0.15);
  corte.add(valvA);
  const mkFlood = (x: number) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.22, 0.2), P("#ff9a2e"));
    m.position.set(x, -5.95, 0.15);
    m.rotation.z = -x * 0.08;
    corte.add(m);
  };
  mkFlood(-2);
  mkFlood(2);
  // Cilindros de ar comprimido
  const matCil = P("#d5563a", { metalness: 0.3 });
  const cilindros = [-3.9, 3.9].map((x) => {
    const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.42, 0.8, 8, 16), matCil);
    m.position.set(x, 2.5, 0.2);
    m.visible = false;
    corte.add(m);
    return m;
  });
  const bolhasC = pontos(420, 0.34, ponto);
  corte.add(bolhasC.obj);
  // Setas de pressão em volta
  const NS = 16;
  const setas = new THREE.InstancedMesh(new THREE.ConeGeometry(0.45, 1.5, 12), new THREE.MeshBasicMaterial({ color: "#ff7a2c", toneMapped: false }), NS);
  setas.frustumCulled = false;
  corte.add(setas);
  corte.add(new THREE.HemisphereLight("#ffffff", "#30546b", 2.2));
  const dirC = new THREE.DirectionalLight("#ffffff", 1.4);
  dirC.position.set(4, 8, 24);
  corte.add(dirC);

  // ---------- Por dentro do casco ----------
  const inte = new THREE.Group();
  inte.position.y = Y3;
  raiz.add(inte);
  const tubo = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.2, 60, 40, 1, true), P("#a7b2ad", { side: THREE.BackSide, roughness: 0.6 }));
  tubo.rotation.z = Math.PI / 2;
  inte.add(tubo);
  const costelas = new THREE.InstancedMesh(new THREE.TorusGeometry(4.1, 0.2, 10, 48), P("#7b8c94", { metalness: 0.6, roughness: 0.35 }), 21);
  const oCost = new THREE.Object3D();
  for (let i = 0; i < 21; i++) {
    oCost.position.set(-30 + i * 3, 0, 0);
    oCost.rotation.y = Math.PI / 2;
    oCost.updateMatrix();
    costelas.setMatrixAt(i, oCost.matrix);
  }
  costelas.frustumCulled = false;
  inte.add(costelas);
  const pisoI = new THREE.Mesh(new THREE.BoxGeometry(60, 0.2, 5.8), P("#5d6a70"));
  pisoI.position.y = -2.3;
  inte.add(pisoI);
  [-3, -2.2, 2.2, 3].forEach((z, k) => {
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 60, 10), P(k % 2 ? "#c8452f" : "#e2b34a", { metalness: 0.4 }));
    c.rotation.z = Math.PI / 2;
    c.position.set(0, 2.2 - Math.abs(z) * 0.35, z);
    inte.add(c);
  });
  for (let i = 0; i < 12; i++) {
    const lamp = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.08, 0.35), new THREE.MeshBasicMaterial({ color: "#fff5d0", toneMapped: false }));
    lamp.position.set(-28 + i * 5, 3.5, 0);
    inte.add(lamp);
  }
  inte.add(new THREE.HemisphereLight("#fff8e6", "#39464c", 2.4));
  const luzI = new THREE.PointLight("#fff2c8", 40, 30, 1.2);
  inte.add(luzI);

  const fundo = new THREE.Color("#a7ddf4");
  return { raiz, fora, corte, inte, marM, geoMar, ceu, nevoa, fundoFixo, sub, helice, lemes, luzS, neve, bolhasF, hemi, sol, nivel, aguaT, valvA, cilindros, bolhasC, setas, luzI, ambiente, fundo, o: new THREE.Object3D() };
};
const cada = (n: number, fn: (i: number) => void) => {
  for (let i = 0; i < n; i++) fn(i);
};
const RASA = new THREE.Color("#1e87b6");
const FUNDA = new THREE.Color("#04121f");

export const Submarino3D: React.FC<{ t: number }> = ({ t }) => {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const m = useMemo(() => construir(gl), [gl]);
  const cam = estadoCamera(t);
  const prof = profundidade(t);
  const flutua = Math.sin(t * 1.1) * 0.12 * (1 - liso(prof, 0, 8));
  const sy = -prof * Y_ESCALA + 1 + flutua;
  const noMundo = cam.cena === 1;
  const camY = noMundo ? cam.p.y + sy : cam.p.y;
  camera.position.set(cam.p.x, camY, cam.p.z);
  camera.fov = cam.fov;
  camera.near = 0.1;
  camera.far = 2400;
  camera.lookAt(cam.l.x, noMundo ? cam.l.y + sy : cam.l.y, cam.l.z);
  camera.updateProjectionMatrix();
  scene.environment = m.ambiente;
  scene.environmentIntensity = 0.4;
  m.fora.visible = noMundo;
  m.corte.visible = cam.cena === 2;
  m.inte.visible = cam.cena === 3;

  const acimaDagua = camY > 0.1;
  if (noMundo) {
    const fundoNivel = liso(prof, 8, 280);
    const cor = RASA.clone().lerp(FUNDA, fundoNivel);
    if (acimaDagua) {
      m.fundo.set("#a7ddf4");
      scene.fog = null;
    } else {
      m.fundo.copy(cor);
      m.nevoa.color.copy(cor);
      m.nevoa.far = 240 - 150 * fundoNivel;
      scene.fog = m.nevoa;
    }
    scene.background = m.fundo;
    m.hemi.intensity = 1.7 - 1.25 * fundoNivel;
    m.sol.intensity = 2.2 * (1 - fundoNivel);
    m.luzS.intensity = 900 * fundoNivel;
    m.ceu.visible = acimaDagua;
    // Ondas
    const pa = m.geoMar.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pa.count; i++) {
      const x = pa.getX(i);
      const z = pa.getZ(i);
      pa.setY(i, Math.sin(x * 0.06 + t * 1.1) * 0.35 + Math.cos(z * 0.09 + t * 0.8) * 0.28);
    }
    pa.needsUpdate = true;
    m.geoMar.computeVertexNormals();
    m.sub.position.y = sy;
    m.sub.rotation.z = pitch(t);
    m.helice.rotation.x = t * (prof > 1 ? 7 : 2);
    const incl = 0.34 * janela(t, 92.9, 93.6, 97, 97.8) - 0.34 * janela(t, 47.5, 48.5, 60, 65) + 0.34 * janela(t, 103, 104, 107.5, 108.5);
    m.lemes.forEach((l) => {
      l.rotation.z = incl;
    });
    // Partículas na água, passando com o movimento
    m.neve.obj.visible = !acimaDagua;
    if (m.neve.obj.visible) {
      cada(m.neve.n, (i) => {
        const y = ((random(`ny${i}`) * 90 + prof * Y_ESCALA + t * 0.25) % 90) - 45;
        const x = ((random(`nx${i}`) * 110 - t * 1.4) % 110) - 40 + (t * 0);
        m.neve.p.setXYZ(i, x, sy + y, -40 + random(`nz${i}`) * 72);
        const g = 0.55 - 0.3 * fundoNivel;
        m.neve.c.setXYZ(i, g, g + 0.06, g + 0.12);
      });
      m.neve.p.needsUpdate = m.neve.c.needsUpdate = true;
    }
    // Bolhas ao mergulhar e ao soprar
    const onB = Math.max(janela(t, 47.5, 47.8, 52, 53), janela(t, 103.8, 104.2, 108, 109));
    m.bolhasF.obj.visible = onB > 0.01;
    if (onB > 0.01) {
      (m.bolhasF.mat as THREE.PointsMaterial).opacity = onB;
      cada(m.bolhasF.n, (i) => {
        const s = (random(`bs${i}`) + t * 0.4) % 1;
        m.bolhasF.p.setXYZ(i, -16 + random(`bx${i}`) * 30 + Math.sin(s * 9 + i) * 0.5, sy + 3 + s * 12, (random(`bz${i}`) - 0.5) * 5.5);
        m.bolhasF.c.setXYZ(i, 0.92, 0.98, 1);
      });
      m.bolhasF.p.needsUpdate = m.bolhasF.c.needsUpdate = true;
    }
  } else if (cam.cena === 2) {
    m.fundo.copy(RASA).lerp(FUNDA, liso(prof, 8, 280) * 0.85 + 0.15);
    scene.background = m.fundo;
    scene.fog = null;
    const L = -6.3 + 12.6 * agua(t);
    m.nivel.set(new THREE.Vector3(0, -1, 0), Y2 + L);
    const abertaC = janela(t, 40.5, 41, 47.5, 48.5);
    m.valvA.position.x = abertaC * 1.1;
    m.cilindros.forEach((c) => {
      c.visible = t > 99 && t < 107;
    });
    // Bolhas: ar saindo por cima ao mergulhar, ar entrando e água saindo por baixo ao soprar
    const mergulho = janela(t, 40.7, 41.2, 47, 47.5);
    const sopro = janela(t, 99.9, 100.5, 106, 106.8);
    m.bolhasC.obj.visible = mergulho > 0.01 || sopro > 0.01;
    if (m.bolhasC.obj.visible) {
      cada(m.bolhasC.n, (i) => {
        const s = (random(`cs${i}`) + t * 0.5) % 1;
        if (mergulho > 0.01) {
          m.bolhasC.p.setXYZ(i, (random(`cx${i}`) - 0.5) * 1.1 + 0.8, 6.6 + s * 6, 0.5);
          m.bolhasC.c.setXYZ(i, 0.95, 1, 1);
        } else if (i % 2) {
          const ang = random(`ca${i}`) * TAU;
          const r = 4.75 + random(`cr${i}`) * 1.4;
          m.bolhasC.p.setXYZ(i, r * Math.cos(ang), r * Math.sin(ang), 0.5);
          m.bolhasC.c.setXYZ(i, 0.95 * (1 - s * 0.4), 0.98, 1);
        } else {
          const lado = i % 4 === 0 ? -2 : 2;
          m.bolhasC.p.setXYZ(i, lado + (random(`cx${i}`) - 0.5) * 0.7, -6 - s * 5, 0.5);
          m.bolhasC.c.setXYZ(i, 0.3, 0.68, 1);
        }
      });
      m.bolhasC.p.needsUpdate = m.bolhasC.c.needsUpdate = true;
    }
    const pressao = janela(t, 65.6, 66.2, 70.2, 70.6);
    m.setas.visible = pressao > 0.01;
    if (m.setas.visible) {
      cada(16, (i) => {
        const a = (i / 16) * TAU;
        const r = 7.7 - 0.25 * Math.sin(t * 5 + i);
        m.o.position.set(r * Math.cos(a), r * Math.sin(a), 0.6);
        m.o.rotation.set(0, 0, a + Math.PI / 2);
        m.o.scale.setScalar(pressao);
        m.o.updateMatrix();
        m.setas.setMatrixAt(i, m.o.matrix);
      });
      m.setas.instanceMatrix.needsUpdate = true;
    }
  } else {
    m.fundo.set("#0c1216");
    scene.background = m.fundo;
    scene.fog = null;
    m.luzI.position.copy(camera.position);
    m.luzI.position.y -= Y3;
    const trem = janela(t, 75, 75.3, 79.3, 79.8);
    camera.position.y += Math.sin(t * 42) * 0.015 * trem;
    camera.position.z += Math.sin(t * 37) * 0.015 * trem;
  }
  return <primitive object={m.raiz} />;
};
