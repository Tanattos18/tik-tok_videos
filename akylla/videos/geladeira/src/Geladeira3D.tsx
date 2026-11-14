import { useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { random } from "remotion";
import { Y2, Y3, estadoCamera } from "./camera";
import { S, corGas, fase, janela, liso, pistao } from "./cinematica";

const TAU = Math.PI * 2;
const v3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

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
    g.addColorStop(0.45, "rgba(255,255,255,.8)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 64, 64);
  });

const pontos = (n: number, tam: number, tex: THREE.Texture, aditivo = false, semProfundidade = false) => {
  const geo = new THREE.BufferGeometry();
  const p = new THREE.BufferAttribute(new Float32Array(n * 3), 3);
  const c = new THREE.BufferAttribute(new Float32Array(n * 3), 3);
  geo.setAttribute("position", p);
  geo.setAttribute("color", c);
  const mat = new THREE.PointsMaterial({ size: tam, map: tex, vertexColors: true, transparent: true, depthWrite: false, depthTest: !semProfundidade, blending: aditivo ? THREE.AdditiveBlending : THREE.NormalBlending, fog: false, toneMapped: false });
  const obj = new THREE.Points(geo, mat);
  obj.frustumCulled = false;
  obj.renderOrder = 8;
  return { obj, p, c, mat, n };
};

// Circuito fechado: compressor -> condensador (traseira) -> tubo fino -> evaporador (congelador) -> volta
const zigue = (y0: number, y1: number, x: number, z: number, n: number, inicio = -1) => {
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= n; i++) {
    const y = y0 + ((y1 - y0) * i) / n;
    const lado = (i % 2 === 0 ? 1 : -1) * inicio;
    pts.push(v3(lado * x, y, z), v3(lado * x, y + (y1 - y0) / n / 2, z));
  }
  return pts;
};
const PTS_COND = zigue(1.4, 16.8, 3.1, -4.45, 9);
const PTS_EVA = zigue(16.8, 14.4, 2.5, -2.55, 4, 1);
const CURVA = new THREE.CatmullRomCurve3(
  [v3(0.6, 3, -2.6), v3(0.6, 3.1, -3.9), v3(0.8, 1.2, -4.45), ...PTS_COND, v3(-2.6, 17.6, -4.45), v3(-1, 18, -3.4), v3(1.6, 17.9, -2.9), ...PTS_EVA, v3(-3.1, 14.2, -2.75), v3(-3.1, 12, -3.4), v3(-3.1, 5, -3.5), v3(-0.6, 3.2, -3.4), v3(-0.6, 3, -2.6)],
  true,
  "catmullrom",
  0.15,
);
const trechoTubo = (a: number, b: number, n = 340) => {
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= n; i++) pts.push(CURVA.getPointAt(a + ((b - a) * i) / n));
  return new THREE.CatmullRomCurve3(pts);
};

const construir = (gl: THREE.WebGLRenderer) => {
  gl.localClippingEnabled = true;
  const pm = new THREE.PMREMGenerator(gl);
  const ambiente = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  const plano = new THREE.Plane(new THREE.Vector3(-1, 0, 0), 100);
  const planoCena = new THREE.Plane(new THREE.Vector3(0, 0, -1), 0);
  const cortar = [plano];
  const P = (cor: string, o: Partial<THREE.MeshStandardMaterialParameters> = {}) => new THREE.MeshStandardMaterial({ color: cor, roughness: 0.6, metalness: 0.05, fog: false, ...o });
  const raiz = new THREE.Group();
  const ponto = texPonto();
  const cena1 = new THREE.Group();
  raiz.add(cena1);

  // ---------- Cozinha ----------
  const cozinha = new THREE.Group();
  cena1.add(cozinha);
  const piso = new THREE.Mesh(
    new THREE.PlaneGeometry(240, 240),
    P("#ffffff", {
      map: canvasTex(
        256,
        256,
        (c) => {
          c.fillStyle = "#d9a06a";
          c.fillRect(0, 0, 256, 256);
          c.fillStyle = "#c98d58";
          c.fillRect(0, 0, 128, 128);
          c.fillRect(128, 128, 128, 128);
        },
        30,
        30,
      ),
    }),
  );
  piso.rotation.x = -Math.PI / 2;
  cena1.add(piso);
  const parede = new THREE.Mesh(new THREE.PlaneGeometry(240, 90), P("#7fc8b4"));
  parede.position.set(0, 45, -6.6);
  cozinha.add(parede);
  const azulejo = new THREE.Mesh(new THREE.PlaneGeometry(240, 5), P("#f6efe0"));
  azulejo.position.set(0, 12.6, -6.5);
  cozinha.add(azulejo);
  const armarioM = P("#e8824b", { flatShading: true });
  const bancada = new THREE.Mesh(new THREE.BoxGeometry(30, 9, 6), armarioM);
  bancada.position.set(-19.5, 4.5, -3.2);
  const tampo = new THREE.Mesh(new THREE.BoxGeometry(30.6, 0.7, 6.6), P("#f6efe0"));
  tampo.position.set(-19.5, 9.3, -3.1);
  const bancada2 = bancada.clone();
  bancada2.position.x = 19.5;
  const tampo2 = tampo.clone();
  tampo2.position.x = 19.5;
  const alto = new THREE.Mesh(new THREE.BoxGeometry(28, 7, 3.6), armarioM);
  alto.position.set(-19.5, 20.5, -4.4);
  const alto2 = alto.clone();
  alto2.position.x = 19.5;
  const direita = new THREE.Group();
  direita.add(bancada2, tampo2, alto2);
  cozinha.add(bancada, tampo, alto, direita);
  const vaso = new THREE.Mesh(new THREE.CylinderGeometry(1, 0.8, 1.6, 12), P("#b9583a"));
  vaso.position.set(-10, 10.5, -3);
  const folhas = new THREE.Mesh(new THREE.IcosahedronGeometry(1.8, 1), P("#4b9e5f", { flatShading: true }));
  folhas.position.set(-10, 12.8, -3);
  const panela = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.4, 1.5, 16), P("#d24b4b", { roughness: 0.3 }));
  panela.position.set(10, 10.4, -3);
  direita.add(panela);
  cozinha.add(vaso, folhas);

  // ---------- Geladeira ----------
  const branco = P("#f3f6f8", { roughness: 0.35, clippingPlanes: cortar, clipShadows: false });
  const espuma = P("#f0cd58", { side: THREE.BackSide, clippingPlanes: cortar, roughness: 0.9 });
  const parteDentro = P("#dde9f0", { roughness: 0.5, clippingPlanes: cortar, side: THREE.DoubleSide });
  const painel = (w: number, h: number, d: number, x: number, y: number, z: number) => {
    const g = new THREE.BoxGeometry(w, h, d);
    const m = new THREE.Group();
    m.add(new THREE.Mesh(g, branco), new THREE.Mesh(g, espuma));
    m.position.set(x, y, z);
    return m;
  };
  const gel = new THREE.Group();
  cena1.add(gel);
  gel.add(painel(0.5, 17.4, 7, -3.25, 9.3, 0), painel(0.5, 17.4, 7, 3.25, 9.3, 0), painel(7, 0.5, 7, 0, 17.75, 0), painel(7, 0.5, 7, 0, 0.85, 0), painel(7, 17.4, 0.5, 0, 9.3, -3.25), painel(7, 0.5, 7, 0, 13.4, 0));
  // Fundo do compartimento, degrau do motor
  gel.add(painel(6, 2.8, 3.2, 0, 3.0, 1.4));
  const fundoInterno = new THREE.Mesh(new THREE.PlaneGeometry(6, 16.6), parteDentro);
  fundoInterno.position.set(0, 9.3, -2.95);
  gel.add(fundoInterno);
  const pes = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.6, 6.4), P("#3a3d42", { clippingPlanes: cortar }));
  pes.position.y = 0.3;
  gel.add(pes);
  // Prateleiras
  const vidro = P("#bfe6f2", { transparent: true, opacity: 0.55, roughness: 0.15, clippingPlanes: cortar });
  [6.2, 9.2, 11.6].forEach((y) => {
    const s = new THREE.Mesh(new THREE.BoxGeometry(5.9, 0.12, 5.8), vidro);
    s.position.set(0, y, 0);
    gel.add(s);
  });
  const comida = new THREE.Group();
  const coisa = (m: THREE.Mesh, x: number, y: number, z: number) => {
    m.position.set(x, y, z);
    comida.add(m);
  };
  coisa(new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.55, 2.6, 14), P("#3a9e5c")), -1.6, 7.6, 1.2);
  coisa(new THREE.Mesh(new THREE.BoxGeometry(1.3, 2.3, 1), P("#f4f0e4")), -0.5, 7.45, -0.7);
  coisa(new THREE.Mesh(new THREE.SphereGeometry(0.7, 14, 10), P("#d8402f")), -2, 4.9 + 1.7, -1);
  coisa(new THREE.Mesh(new THREE.SphereGeometry(0.75, 14, 10), P("#f1b22b")), -0.8, 9.95, 1);
  coisa(new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.2, 1.6), P("#e27aa6")), -1.5, 9.85, -1.2);
  coisa(new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 0.8, 16), P("#f2e2a8")), -1.6, 12, 0.5);
  coisa(new THREE.Mesh(new THREE.BoxGeometry(2.2, 1, 1.8), P("#a7d5ec")), -1.3, 14.4, 0.8);
  coisa(new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.3, 1.4), P("#e6f3f8")), -2, 14.55, -1);
  comida.children.forEach((c) => {
    ((c as THREE.Mesh).material as THREE.MeshStandardMaterial).clippingPlanes = cortar;
  });
  gel.add(comida);
  // Portas com dobradiça em x = +3.5
  const eixoPorta = new THREE.Group();
  eixoPorta.position.set(3.5, 0, 3.5);
  const portaA = new THREE.Mesh(new THREE.BoxGeometry(7, 12.4, 0.8), branco);
  portaA.position.set(-3.5, 7.2, 0.4);
  const portaB = new THREE.Mesh(new THREE.BoxGeometry(7, 4.6, 0.8), branco);
  portaB.position.set(-3.5, 15.75, 0.4);
  const puxador = new THREE.Mesh(new THREE.BoxGeometry(0.3, 4, 0.3), P("#8a9199", { metalness: 0.7, roughness: 0.3 }));
  puxador.position.set(-6.5, 10, 1);
  const prateleiraPorta = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.2, 0.8), P("#cfe2ec"));
  prateleiraPorta.position.set(-3.5, 6, -0.4);
  eixoPorta.add(portaA, portaB, puxador, prateleiraPorta);
  gel.add(eixoPorta);
  const luzInterna = new THREE.PointLight("#eef8ff", 0, 26, 1.2);
  luzInterna.position.set(0, 11, 1.5);
  gel.add(luzInterna);

  // Compressor: a peça preta embaixo, atrás
  const compressor = new THREE.Mesh(new THREE.CapsuleGeometry(1.25, 0.9, 8, 18), P("#23262b", { roughness: 0.5, metalness: 0.5 }));
  compressor.position.set(0, 2.5, -2.7);
  gel.add(compressor);

  // ---------- Tubos ----------
  const tubo = (a: number, b: number, r: number, cor: string, o: Partial<THREE.MeshStandardMaterialParameters> = {}) => {
    const mat = P(cor, { metalness: 0.5, roughness: 0.35, ...o });
    const m = new THREE.Mesh(new THREE.TubeGeometry(trechoTubo(a, b), 800, r, 10), mat);
    gel.add(m);
    return mat;
  };
  const matCond = tubo(S.cond * 0.5, S.condFim, 0.16, "#2a2d31", { emissive: "#ff5a1a", emissiveIntensity: 0 });
  tubo(S.condFim, S.capFim, 0.05, "#f3b32a");
  const matEva = tubo(S.capFim, S.evaFim, 0.17, "#c3d9e6", { emissive: "#6ad0ff", emissiveIntensity: 0 });
  tubo(S.evaFim, 1, 0.13, "#c98050");
  tubo(0, S.cond * 0.5, 0.13, "#c98050");
  // Aletas do condensador
  const grade = new THREE.Mesh(new THREE.BoxGeometry(6.8, 16.6, 0.04), P("#3b3f45", { transparent: true, opacity: 0.45 }));
  grade.position.set(0, 9.2, -4.46);
  gel.add(grade);

  const moleculas = pontos(460, 0.38, ponto, false, true);
  const calorDentro = pontos(200, 0.5, ponto, true, true);
  const calorFora = pontos(340, 0.42, ponto, true);
  const arFrio = pontos(240, 0.9, ponto, false);
  const calorMotor = pontos(120, 0.7, ponto, true, true);
  gel.add(moleculas.obj, calorDentro.obj, calorFora.obj, arFrio.obj, calorMotor.obj);

  // ---------- Cena do pistão ----------
  const c2 = new THREE.Group();
  c2.position.y = Y2;
  raiz.add(c2);
  const cortarZ = [planoCena];
  const fundo2 = new THREE.Mesh(new THREE.SphereGeometry(120, 16, 12), new THREE.MeshBasicMaterial({ color: "#14242e", side: THREE.BackSide, fog: false }));
  c2.add(fundo2);
  const metal = P("#7f8c96", { metalness: 0.75, roughness: 0.35, side: THREE.DoubleSide, clippingPlanes: cortarZ });
  const cil = new THREE.Mesh(new THREE.CylinderGeometry(5, 5, 11, 40, 1, true), metal);
  cil.position.y = 3.5;
  c2.add(cil);
  const dentroCil = P("#c7d4dc", { metalness: 0.5, roughness: 0.3, side: THREE.BackSide, clippingPlanes: cortarZ });
  const cilD = new THREE.Mesh(new THREE.CylinderGeometry(4.95, 4.95, 11, 40, 1, true), dentroCil);
  cilD.position.y = 3.5;
  c2.add(cilD);
  const cabeca = new THREE.Mesh(new THREE.CylinderGeometry(5.6, 5.6, 1.4, 40), P("#5d6870", { metalness: 0.7, roughness: 0.4 }));
  cabeca.position.y = 9.7;
  c2.add(cabeca);
  const matPistao = P("#d7dde2", { metalness: 0.85, roughness: 0.22 });
  const pist = new THREE.Mesh(new THREE.CylinderGeometry(4.85, 4.85, 2.8, 40), matPistao);
  c2.add(pist);
  const biela = new THREE.Mesh(new THREE.BoxGeometry(1, 6, 1), P("#8b98a2", { metalness: 0.7, roughness: 0.35 }));
  c2.add(biela);
  const volante = new THREE.Mesh(new THREE.CylinderGeometry(3, 3, 1, 24), P("#2e3238", { metalness: 0.5 }));
  volante.rotation.x = Math.PI / 2;
  volante.position.set(0, -6.5, -0.5);
  c2.add(volante);
  const entrada = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 7, 16), P("#5cb8e6", { metalness: 0.3 }));
  entrada.rotation.z = Math.PI / 2;
  entrada.position.set(-7.5, 8.2, 0);
  const saida = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 7, 16), P("#e65c3a", { metalness: 0.3 }));
  saida.rotation.z = Math.PI / 2;
  saida.position.set(7.5, 8.2, 0);
  c2.add(entrada, saida);
  const NM = 110;
  const matMol = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.35, fog: false });
  const mols = new THREE.InstancedMesh(new THREE.SphereGeometry(0.42, 12, 10), matMol, NM);
  mols.frustumCulled = false;
  const corInst = new THREE.Color();
  for (let i = 0; i < NM; i++) mols.setColorAt(i, corInst.set("#ffffff"));
  c2.add(mols);
  c2.add(new THREE.HemisphereLight("#ffffff", "#27404d", 2.2));
  const dir2 = new THREE.DirectionalLight("#ffffff", 2);
  dir2.position.set(10, 20, 26);
  c2.add(dir2);

  // ---------- Cena do tubo fino ----------
  const c3 = new THREE.Group();
  c3.position.y = Y3;
  raiz.add(c3);
  const fundo3 = new THREE.Mesh(new THREE.SphereGeometry(120, 16, 12), new THREE.MeshBasicMaterial({ color: "#10202c", side: THREE.BackSide, fog: false }));
  c3.add(fundo3);
  const planoC3 = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
  const perfil = [[-16, 2.6], [-6.5, 2.6], [-5.2, 0.42], [4.5, 0.42], [6, 3.6], [22, 3.6]];
  const pts3 = perfil.map(([x, r]) => new THREE.Vector2(r, x));
  const g3 = new THREE.LatheGeometry(new THREE.SplineCurve(pts3).getPoints(80), 48);
  g3.rotateZ(-Math.PI / 2);
  g3.computeVertexNormals();
  const matC3 = P("#b9c6cf", { metalness: 0.65, roughness: 0.3, side: THREE.DoubleSide, clippingPlanes: [planoC3], emissive: "#79d2ff", emissiveIntensity: 0 });
  c3.add(new THREE.Mesh(g3, matC3));
  const liquido = pontos(1100, 0.5, ponto);
  const bolhas = pontos(620, 0.75, ponto);
  const calorEntra = pontos(320, 0.95, ponto, true);
  liquido.obj.position.z = bolhas.obj.position.z = 0;
  c3.add(liquido.obj, bolhas.obj, calorEntra.obj);
  c3.add(new THREE.HemisphereLight("#ffffff", "#27404d", 2.2));
  const dir3 = new THREE.DirectionalLight("#ffffff", 1.8);
  dir3.position.set(0, 16, -30);
  c3.add(dir3);

  // ---------- Luz da cozinha ----------
  const hemis = new THREE.HemisphereLight("#fff6e6", "#c79a6b", 1.7);
  const sol = new THREE.DirectionalLight("#fff0da", 2.1);
  sol.position.set(20, 40, 40);
  const luzFundo = new THREE.DirectionalLight("#fff0da", 0);
  luzFundo.position.set(-20, 30, -40);
  cena1.add(hemis, sol, sol.target, luzFundo, luzFundo.target);

  return { direita, raiz, cena1, c2, c3, cozinha, parede, azulejo, ambiente, plano, planoC3, planoCena, eixoPorta, luzInterna, matCond, matEva, moleculas, calorDentro, calorFora, arFrio, calorMotor, pist, biela, volante, mols, corInst, liquido, bolhas, calorEntra, matC3, fundo: new THREE.Color("#7fc8b4"), o: new THREE.Object3D() };
};

const cada = (n: number, fn: (i: number) => void) => {
  for (let i = 0; i < n; i++) fn(i);
};
const AZ = new THREE.Color("#5cc2ff");
const VE = new THREE.Color("#ff4a2a");

export const Geladeira3D: React.FC<{ t: number }> = ({ t }) => {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const m = useMemo(() => construir(gl), [gl]);
  const cam = estadoCamera(t);
  camera.position.copy(cam.p);
  camera.up.copy(cam.up);
  camera.fov = cam.fov;
  camera.near = 0.1;
  camera.far = 900;
  camera.lookAt(cam.l);
  camera.updateProjectionMatrix();
  scene.environment = m.ambiente;
  scene.environmentIntensity = 0.45;
  scene.background = m.fundo;

  m.cena1.visible = cam.cena === 1;
  m.c2.visible = cam.cena === 2;
  m.c3.visible = cam.cena === 3;

  // A parede sai da frente quando a câmera vai para trás da geladeira
  const atras = cam.p.z < -6;
  m.cozinha.visible = !atras;
  m.fundo.set(atras ? "#efe0c8" : "#7fc8b4");

  // Corte: a metade da frente some (x > 0)
  const corte = liso(t, 14.5, 15.8) * (1 - liso(t, 103.3, 103.7));
  m.direita.visible = corte < 0.5;
  m.plano.constant = corte > 0.001 ? 8 * (1 - corte) : 100;
  m.eixoPorta.rotation.y = t < 10 ? 1.75 * (1 - liso(t, 9, 10)) : t > 103.7 ? 1.75 * liso(t, 103.8, 105.4) : 0;
  const portaAberta = t < 10 ? 1 - liso(t, 9, 10) : t > 103.7 ? liso(t, 103.8, 105.4) : 0;
  m.luzInterna.intensity = 22 * Math.max(portaAberta, corte * 0.4);

  const rodando = fase(t);
  const verMol = t > 21.6 && t < 103.6 && cam.cena === 1;
  m.moleculas.obj.visible = verMol;
  if (verMol) {
    const on = liso(t, 21.6, 22.6);
    cada(m.moleculas.n, (i) => {
      const s = (i / m.moleculas.n + rodando * 0.075) % 1;
      const pp = (CURVA_PT.get(Math.floor(s * 800)) as THREE.Vector3) ?? v3(0, 0, 0);
      m.moleculas.p.setXYZ(i, pp.x, pp.y, pp.z);
      const [r, g, b] = corGas(s);
      m.moleculas.c.setXYZ(i, r * on, g * on, b * on);
    });
    m.moleculas.p.needsUpdate = m.moleculas.c.needsUpdate = true;
  }

  // Calor: da comida para cima (mudança), e pela traseira para a cozinha
  const dentroOn = Math.max(janela(t, 15, 16, 21.6, 22.4), janela(t, 90.3, 91, 95, 95.6));
  m.calorDentro.obj.visible = dentroOn > 0.01 && cam.cena === 1;
  if (m.calorDentro.obj.visible) {
    cada(m.calorDentro.n, (i) => {
      const s = (random(`dc${i}`) + t * 0.32) % 1;
      const ox = -2.4 + random(`dx${i}`) * 2.2;
      const oy = 5 + random(`dy${i}`) * 7.5;
      const oz = -1.6 + random(`dz${i}`) * 3.2;
      m.calorDentro.p.setXYZ(i, ox, oy + (15.5 - oy) * s * s, oz + (-2.5 - oz) * s);
      const f = Math.sin(s * Math.PI) * dentroOn;
      m.calorDentro.c.setXYZ(i, f, 0.55 * f, 0.12 * f);
    });
    m.calorDentro.p.needsUpdate = m.calorDentro.c.needsUpdate = true;
  }
  const foraOn = Math.max(janela(t, 18, 19, 21.6, 22.4), janela(t, 52, 53, 67, 67.6), janela(t, 109, 109.6, 117.6, 118), janela(t, 118, 119, 125, 125.5));
  m.calorFora.obj.visible = foraOn > 0.01 && cam.cena === 1;
  if (m.calorFora.obj.visible) {
    cada(m.calorFora.n, (i) => {
      const s = (random(`fc${i}`) + t * 0.3) % 1;
      const x = -3.2 + random(`fx${i}`) * 6.4;
      const y = 1.5 + random(`fy${i}`) * 15;
      m.calorFora.p.setXYZ(i, x + Math.sin(s * 9 + i) * 0.5, y + s * 9, -4.7 - s * 6);
      const f = (1 - s) * foraOn;
      m.calorFora.c.setXYZ(i, f, 0.42 * f, 0.08 * f);
    });
    m.calorFora.p.needsUpdate = m.calorFora.c.needsUpdate = true;
  }
  const brasa = Math.max(janela(t, 47, 48, 66, 67.5), janela(t, 109, 110, 125, 125.5) * 0.7);
  m.matCond.emissiveIntensity = brasa * 0.9;
  const gelo = janela(t, 86.8, 87.4, 103, 103.6);
  m.matEva.emissiveIntensity = gelo * 0.7;
  // Ar frio caindo da porta aberta (o que dá a falsa impressão)
  const frioOn = t < 10 ? portaAberta : janela(t, 104.5, 105.5, 108.8, 109.2);
  m.arFrio.obj.visible = frioOn > 0.01 && cam.cena === 1;
  if (m.arFrio.obj.visible) {
    cada(m.arFrio.n, (i) => {
      const s = (random(`ac${i}`) + t * 0.22) % 1;
      m.arFrio.p.setXYZ(i, -3 + random(`ax${i}`) * 6, 11 - s * 10 * (0.6 + random(`ay${i}`) * 0.5), 3.2 + s * 7 * (0.3 + random(`az${i}`)));
      const f = (1 - s) * frioOn * 0.75;
      m.arFrio.c.setXYZ(i, 0.75, 0.92, 1);
      void f;
    });
    (m.arFrio.mat as THREE.PointsMaterial).opacity = 0.27 * frioOn;
    m.arFrio.p.needsUpdate = m.arFrio.c.needsUpdate = true;
  }
  const motorOn = janela(t, 113.9, 114.3, 118, 118.2);
  m.calorMotor.obj.visible = motorOn > 0.01 && cam.cena === 1;
  if (m.calorMotor.obj.visible) {
    cada(m.calorMotor.n, (i) => {
      const s = (random(`mc${i}`) + t * 0.4) % 1;
      const a = random(`ma${i}`) * TAU;
      const r = 1.2 + s * 3;
      m.calorMotor.p.setXYZ(i, r * Math.cos(a), 2.5 + s * 5, -2.7 + r * Math.sin(a) * 0.6 - s * 2);
      const f = (1 - s) * motorOn;
      m.calorMotor.c.setXYZ(i, f, 0.25 * f, 0.05 * f);
    });
    m.calorMotor.p.needsUpdate = m.calorMotor.c.needsUpdate = true;
  }

  // ---------- Pistão ----------
  if (cam.cena === 2) {
    const v = pistao(t);
    const yPist = -3.5 + v * 8; // topo do pistão de -2.1 até 5.9; cabeça em 9
    m.pist.position.y = yPist;
    m.biela.position.y = yPist - 4;
    m.volante.rotation.y = t * 2.6;
    const topo = yPist + 1.4;
    const compressao = v;
    m.corInst.copy(AZ).lerp(VE, Math.min(1, compressao * 1.15));
    cada(110, (i) => {
      const a = random(`pa${i}`) * TAU + t * (0.8 + random(`pv${i}`) * 2);
      const r = Math.sqrt(random(`pr${i}`)) * 4.3;
      const fy = (random(`py${i}`) + Math.sin(t * 5 + i) * 0.05 + 1) % 1;
      m.o.position.set(r * Math.cos(a), topo + 0.45 + fy * (8.6 - topo - 0.1), r * Math.sin(a));
      m.o.updateMatrix();
      m.mols.setMatrixAt(i, m.o.matrix);
      m.mols.setColorAt(i, m.corInst);
    });
    m.mols.instanceMatrix.needsUpdate = true;
    if (m.mols.instanceColor) m.mols.instanceColor.needsUpdate = true;
  }

  // ---------- Tubo fino ----------
  if (cam.cena === 3) {
    const xLiq = (s: number) => -16 + s * 20.5;
    cada(m.liquido.n, (i) => {
      const s = (random(`ls${i}`) + t * 0.09) % 1;
      const x = xLiq(s);
      const rr = x < -6.5 ? 2.45 : x < -5.2 ? 2.45 - ((x + 6.5) / 1.3) * 2.1 : 0.34;
      const a = random(`la${i}`) * TAU;
      const r = Math.sqrt(random(`lr${i}`)) * rr;
      m.liquido.p.setXYZ(i, x, r * Math.cos(a), r * Math.abs(Math.sin(a)));
      m.liquido.c.setXYZ(i, 0.25, 0.6, 1);
    });
    m.liquido.p.needsUpdate = m.liquido.c.needsUpdate = true;
    const ferve = liso(t, 73, 75.8);
    (m.bolhas.mat as THREE.PointsMaterial).opacity = ferve;
    cada(m.bolhas.n, (i) => {
      const s = (random(`bs${i}`) + t * 0.17) % 1;
      const x = 4.6 + s * 16;
      const rr = Math.min(3.4, 0.4 + s * 16);
      const a = random(`ba${i}`) * TAU;
      const r = Math.sqrt(random(`br${i}`)) * rr;
      m.bolhas.p.setXYZ(i, x, r * Math.cos(a), r * Math.abs(Math.sin(a)));
      const f = 1 - s * 0.35;
      m.bolhas.c.setXYZ(i, 0.82 * f, 0.95 * f, 1 * f);
    });
    m.bolhas.p.needsUpdate = m.bolhas.c.needsUpdate = true;
    const ent = liso(t, 79.2, 80.2);
    m.calorEntra.obj.visible = ent > 0.01;
    cada(m.calorEntra.n, (i) => {
      const s = (random(`es${i}`) + t * 0.5) % 1;
      const x = 6 + random(`ex${i}`) * 13;
      const lado = i % 2 ? 1 : -1;
      const r = 10 - s * 7;
      m.calorEntra.p.setXYZ(i, x, lado * r, 0.4);
      const f = Math.sin(s * Math.PI) * ent;
      m.calorEntra.c.setXYZ(i, f, 0.5 * f, 0.1 * f);
    });
    m.calorEntra.p.needsUpdate = m.calorEntra.c.needsUpdate = true;
    m.matC3.emissiveIntensity = 0.5 * liso(t, 76, 80);
  }
  m.planoC3.set(new THREE.Vector3(0, 0, 1), 0);
  m.planoC3.applyMatrix4(m.c3.matrixWorld);
  m.planoCena.set(new THREE.Vector3(0, 0, -1), 0);

  return <primitive object={m.raiz} />;
};

const CURVA_PT = (() => {
  const mapa = new Map<number, THREE.Vector3>();
  for (let i = 0; i <= 800; i++) mapa.set(i, CURVA.getPointAt(Math.min(1, i / 800)));
  return mapa;
})();
