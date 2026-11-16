import { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, Audio, Composition, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useFrame, useThree } from "@react-three/fiber";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { pchip, liso, janela } from "../../../../akylla/base/mat";
import { Escuro } from "../../../../akylla/base/ui";
import { Assinatura, Capa, Etiqueta, Numero, SPACE, DEGRADE, type Et } from "../../../../akylla/base/tela";
import { criarCarro } from "../../../../akylla/base/biblioteca/carro";
import { criarCarrosInstanciados } from "./modelos";
import { Legenda, fazerBlocos, type Pal } from "./legenda";
import transcript from "../public/transcript.json";

// Navio de carga x tanques de carro. 1 unidade = 1 m. Navio de 380 m ao longo de x (proa em +x), cais com estacionamento em z > 36.
// 4.000 carros (200 colunas x 20 filas) = um dia de combustível (~200 t ≈ 200.000 L ÷ 50 L). Tudo deriva de t.
const DURACAO = 44.6;
const COLS = 200;
const N = 4000;
const X0 = 199; // x do 1º carro (a fila enche da proa para a popa)
const Z0 = 47;
const blocos = fazerBlocos(transcript as Pal[]);

// [t, n]: carros no estacionamento, acompanhando a fala
const CONT: [number, number][] = [[0, 0], [14.7, 0], [15.2, 1], [17.3, 1], [18.0, 3], [18.8, 6], [19.6, 14], [20.5, 40], [21.8, 100], [22.6, 300], [23.9, 1000], [25.0, 1500], [26.3, 2000], [27.2, 3000], [28.9, 4000], [99, 4000]];
const nDe = pchip(CONT.map((a) => a[0]), CONT.map((a) => a[1]));

type K = [number, number, number, number, number, number, number, number]; // t, alvo xyz, azimute°, inclinação°, distância, fov
const KS: K[] = [
  [0, 90, 28, 0, -35, 7, 360, 34],
  [4.6, 30, 28, 0, -50, 9, 340, 34],
  [8.2, -95, 36, 0, -62, 10, 300, 34],
  [10.6, 150, 12, 25, -12, 10, 210, 34],
  [11.8, 199, 3.2, 47, 28, 7, 24, 32],
  [16.4, 199, 3.0, 47, -5, 9, 20, 32],
  [17.5, 197, 4, 50, 30, 28, 80, 34],
  [19.8, 165, 4, 56, 50, 36, 170, 34],
  [21.9, 70, 4, 70, 70, 44, 300, 35],
  [24.0, 0, 6, 70, 100, 55, 520, 36],
  [27.0, 0, 0, 62, 150, 70, 700, 36],
  [29.4, 0, 0, 60, 180, 80, 830, 36],
  [34.5, 0, 0, 60, 180, 80, 860, 36],
  [38.5, 0, 0, 60, 170, 62, 900, 36],
  [44.6, 0, 0, 60, 150, 45, 1500, 38],
];
const ch = [1, 2, 3, 4, 5, 6, 7].map((n) => pchip(KS.map((k) => k[0]), KS.map((k) => k[n])));
const camera = (t: number) => {
  const v = ch.map((f) => f(t));
  const az = (v[3] * Math.PI) / 180, inc = (v[4] * Math.PI) / 180;
  const l = new THREE.Vector3(v[0], v[1], v[2]);
  const p = l.clone().add(new THREE.Vector3(Math.cos(inc) * Math.cos(az), Math.sin(inc), Math.cos(inc) * Math.sin(az)).multiplyScalar(v[5]));
  const k = liso(v[4], 58, 78);
  const h = new THREE.Vector3(-Math.cos(az), 0, -Math.sin(az));
  const up = new THREE.Vector3(0, 1, 0).multiplyScalar(1 - k).add(h.multiplyScalar(k)).normalize();
  return { p, l, fov: v[6], up };
};

const canvasTex = (w: number, h: number, f: (c: CanvasRenderingContext2D) => void) => {
  const cv = document.createElement("canvas");
  cv.width = w;
  cv.height = h;
  f(cv.getContext("2d")!);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
};
const rnd = (s: number) => () => ((s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296);
const fis = (cor: string, o: Partial<THREE.MeshPhysicalMaterialParameters> = {}) => new THREE.MeshPhysicalMaterial({ color: cor, metalness: 0.35, roughness: 0.4, clearcoat: 0.6, clearcoatRoughness: 0.25, ...o });

const texAgua = () => {
  const t = canvasTex(512, 512, (c) => {
    const r = rnd(5);
    c.fillStyle = "#ffffff";
    c.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 900; i++) {
      const x = r() * 512, y = r() * 512, L = 10 + r() * 40;
      c.strokeStyle = `rgba(150,190,215,${0.12 + r() * 0.2})`;
      c.lineWidth = 1 + r() * 2;
      c.beginPath();
      c.moveTo(x, y);
      c.quadraticCurveTo(x + L / 2, y - 3, x + L, y);
      c.stroke();
    }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(70, 70);
  return t;
};
const texAsfalto = () => {
  const t = canvasTex(256, 256, (c) => {
    const r = rnd(9);
    c.fillStyle = "#30343d";
    c.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 5000; i++) {
      c.fillStyle = `rgba(${r() < 0.5 ? "255,255,255" : "0,0,0"},${0.03 + r() * 0.06})`;
      c.fillRect(r() * 256, r() * 256, 2, 2);
    }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(40, 20);
  return t;
};
const texContainer = () =>
  canvasTex(128, 64, (c) => {
    c.fillStyle = "#ffffff";
    c.fillRect(0, 0, 128, 64);
    for (let x = 0; x < 128; x += 5) {
      c.fillStyle = "rgba(0,0,0,.18)";
      c.fillRect(x, 4, 2, 56);
    }
    c.fillStyle = "rgba(0,0,0,.25)";
    c.fillRect(0, 0, 128, 4);
    c.fillRect(0, 60, 128, 4);
  });
const texJanelas = () => {
  const t = canvasTex(256, 256, (c) => {
    c.fillStyle = "#eef0f2";
    c.fillRect(0, 0, 256, 256);
    for (let y = 8; y < 256; y += 32) {
      c.fillStyle = "#2a3f5c";
      c.fillRect(0, y, 256, 14);
      c.fillStyle = "rgba(255,255,255,.35)";
      c.fillRect(0, y, 256, 3);
    }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
};
const texSombra = () =>
  canvasTex(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "rgba(0,0,0,.7)");
    g.addColorStop(0.55, "rgba(0,0,0,.3)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  });
const texCeu = () => {
  const cv = document.createElement("canvas");
  cv.width = 4;
  cv.height = 512;
  const c = cv.getContext("2d")!;
  const g = c.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0, "#2f5a9e");
  g.addColorStop(0.5, "#86b6da");
  g.addColorStop(0.68, "#f0d8b8");
  g.addColorStop(1, "#bcd6e6");
  c.fillStyle = g;
  c.fillRect(0, 0, 4, 512);
  const tx = new THREE.CanvasTexture(cv);
  tx.colorSpace = THREE.SRGBColorSpace;
  return tx;
};

// contorno do casco visto de cima: (x, z); popa reta, bochechas, proa em ponta curva
const casco = (esc = 1, folga = 0) => {
  const s = new THREE.Shape();
  const a = 29 * esc + folga, b = 22 * esc + folga;
  const x0 = -188 * esc - folga, x1 = 100 * esc, x2 = 192 * esc + folga;
  s.moveTo(x0, -b);
  s.lineTo(x0, b);
  s.quadraticCurveTo(-186 * esc, a, -172 * esc, a);
  s.lineTo(x1, a);
  s.bezierCurveTo(150 * esc, a, 180 * esc, 12 * esc, x2, 0);
  s.bezierCurveTo(180 * esc, -12 * esc, 150 * esc, -a, x1, -a);
  s.lineTo(-172 * esc, -a);
  s.quadraticCurveTo(-186 * esc, -a, x0, -b);
  return s;
};
const meiaLargura = (x: number) => (x < 100 ? 28.5 : Math.max(0, 28.5 * Math.sqrt(Math.max(0, 1 - ((x - 100) / 94) ** 2))));

const extruda = (s: THREE.Shape, y0: number, alt: number, bev: number, mats: THREE.Material[]) => {
  const geo = new THREE.ExtrudeGeometry(s, { depth: alt - 2 * bev, bevelEnabled: bev > 0, bevelSize: bev, bevelThickness: bev, bevelSegments: 3, curveSegments: 48 });
  geo.rotateX(-Math.PI / 2); // (x, y, z) -> (x, z, -y): extrusão sobe em y
  const m = new THREE.Mesh(geo, mats);
  m.position.y = y0 + bev;
  return m;
};

const construir = (gl: THREE.WebGLRenderer) => {
  const pm = new THREE.PMREMGenerator(gl);
  const ambiente = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  const raiz = new THREE.Group();

  // mar
  const aguaTex = texAgua();
  const agua = new THREE.Mesh(new THREE.PlaneGeometry(9000, 9000), new THREE.MeshStandardMaterial({ color: "#1d6a92", map: aguaTex, roughness: 0.5, metalness: 0.1, envMapIntensity: 0.5 }));
  agua.rotation.x = -Math.PI / 2;
  raiz.add(agua);

  // navio
  const navio = new THREE.Group();
  raiz.add(navio);
  const mVerm = fis("#a3262b", { roughness: 0.55 });
  const mAzul = fis("#2a3d5e", { roughness: 0.45 });
  const mConves = fis("#6d727a", { roughness: 0.8, metalness: 0.1, clearcoat: 0 });
  navio.add(extruda(casco(0.985), -9, 10.5, 0.4, [mVerm, mVerm]));
  navio.add(extruda(casco(), 1.5, 28.5, 0.5, [mConves, mAzul]));
  // espuma e sombra na água
  const espuma = new THREE.Mesh(new THREE.ShapeGeometry(casco(1.03, 1.6), 48), new THREE.MeshBasicMaterial({ color: "#e8f4fb", transparent: true, opacity: 0.45, depthWrite: false }));
  espuma.rotation.x = -Math.PI / 2;
  espuma.position.y = 0.12;
  const escuro = new THREE.Mesh(new THREE.ShapeGeometry(casco(1.1, 5), 48), new THREE.MeshBasicMaterial({ color: "#04202f", transparent: true, opacity: 0.38, depthWrite: false }));
  escuro.rotation.x = -Math.PI / 2;
  escuro.position.y = 0.06;
  raiz.add(escuro, espuma);
  // superestrutura e chaminé
  const tex = texJanelas();
  tex.repeat.set(1, 1);
  const torre = new THREE.Mesh(new THREE.BoxGeometry(24, 40, 40), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.5, metalness: 0.1 }));
  torre.position.set(-118, 50, 0);
  const ponte = new THREE.Mesh(new THREE.BoxGeometry(22, 5, 56), fis("#eef0f2", { metalness: 0.1 }));
  ponte.position.set(-118, 72.5, 0);
  const vidro = new THREE.Mesh(new THREE.BoxGeometry(22.4, 2.6, 56.4), fis("#18283d", { metalness: 0.6, roughness: 0.12 }));
  vidro.position.set(-118, 72.5, 0);
  const topo = new THREE.Mesh(new THREE.BoxGeometry(14, 4, 24), fis("#eef0f2", { metalness: 0.1 }));
  topo.position.set(-120, 77, 0);
  const mastro = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.8, 22, 10), fis("#c8ccd2"));
  mastro.position.set(-120, 90, 0);
  const chamine = new THREE.Mesh(new THREE.BoxGeometry(15, 24, 17), fis("#c0282d", { roughness: 0.5 }));
  chamine.position.set(-148, 42, 0);
  const faixaCh = new THREE.Mesh(new THREE.BoxGeometry(15.2, 4, 17.2), fis("#f2f2f2", { metalness: 0.1 }));
  faixaCh.position.set(-148, 44, 0);
  const topoCh = new THREE.Mesh(new THREE.BoxGeometry(15.4, 3, 17.4), fis("#15171c", { metalness: 0.2 }));
  topoCh.position.set(-148, 55.5, 0);
  navio.add(torre, ponte, vidro, topo, mastro, chamine, faixaCh, topoCh);

  // contêineres em instâncias (12,2 x 2,5 x 2,6 m), cores de frota, com nervuras
  const CORES = ["#b8332e", "#2c5aa8", "#d89b25", "#2f8456", "#d9632a", "#7f8792", "#e6e8ea", "#6f3b9b", "#33414f"];
  const lista: { x: number; y: number; z: number; cor: string }[] = [];
  const r = rnd(21);
  const baia = (x: number, alt: number) => {
    const w = meiaLargura(x) - 1.6;
    const cols = Math.min(22, Math.floor((2 * w) / 2.62));
    for (let c = 0; c < cols; c++) {
      const z = (c - (cols - 1) / 2) * 2.62;
      const h = Math.max(1, Math.round(alt + (r() < 0.25 ? -1 : 0) + (r() < 0.2 ? 1 : 0) - Math.abs(z) / 24));
      const cor = CORES[Math.floor(r() * r() * CORES.length * 1.4) % CORES.length];
      for (let n = 0; n < h; n++) lista.push({ x, y: 30 + 1.3 + n * 2.6, z, cor: r() < 0.82 ? cor : CORES[Math.floor(r() * CORES.length)] });
    }
  };
  for (let x = -90; x < 184; x += 12.4) baia(x, x > 150 ? 3 : x > 110 ? 5 : 7);
  for (let x = -186; x < -160; x += 12.4) baia(x, 5);
  const cont = new THREE.InstancedMesh(new THREE.BoxGeometry(12.2, 2.5, 2.52), new THREE.MeshStandardMaterial({ map: texContainer(), roughness: 0.55, metalness: 0.3 }), lista.length);
  const o = new THREE.Object3D();
  const cc = new THREE.Color();
  lista.forEach((q, i) => {
    o.position.set(q.x, q.y, q.z);
    o.updateMatrix();
    cont.setMatrixAt(i, o.matrix);
    cont.setColorAt(i, cc.set(q.cor).multiplyScalar(0.85 + r() * 0.3));
  });
  cont.frustumCulled = false;
  navio.add(cont);

  // cais com estacionamento
  const cais = new THREE.Mesh(new THREE.BoxGeometry(560, 8, 200), new THREE.MeshStandardMaterial({ map: texAsfalto(), roughness: 0.9, metalness: 0 }));
  cais.position.set(0, 0, 136);
  raiz.add(cais);
  const borda = new THREE.Mesh(new THREE.BoxGeometry(560, 0.3, 1.6), new THREE.MeshBasicMaterial({ color: "#e8b923" }));
  borda.position.set(0, 4.1, 37.2);
  raiz.add(borda);
  const bolardos = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.9, 1.1, 1.6, 12), fis("#15171c"), 14);
  for (let i = 0; i < 14; i++) {
    o.position.set(-250 + i * 38, 4.8, 38.6);
    o.updateMatrix();
    bolardos.setMatrixAt(i, o.matrix);
  }
  raiz.add(bolardos);

  // carros
  const frota = criarCarrosInstanciados(N);
  [frota.corpo, frota.cabine, frota.saia].forEach((m) => raiz.add(m));
  const CC = ["#f2f2f2", "#c9ced6", "#d63b3b", "#2f5cff", "#202328", "#8a9099", "#f2f2f2", "#e8a21c", "#3f8f5a"];
  const rc = rnd(77);
  for (let i = 0; i < N; i++) {
    cc.set(CC[Math.floor(rc() * CC.length)]);
    frota.corpo.setColorAt(i, cc);
    frota.cabine.setColorAt(i, cc.clone().multiplyScalar(0.55));
  }
  const heroi = criarCarro({ cor: "#2f5cff" });
  const caixa = new THREE.Box3().setFromObject(heroi.g);
  const esc = 4.0 / (caixa.max.z - caixa.min.z);
  const ctr = caixa.getCenter(new THREE.Vector3());
  const heroiG = new THREE.Group();
  heroi.g.position.set(-ctr.x, -caixa.min.y, -ctr.z);
  heroiG.add(heroi.g);
  heroiG.scale.setScalar(esc);
  heroiG.position.set(X0, 4, Z0);
  raiz.add(heroiG);
  const sTex = texSombra();
  const sh = new THREE.Mesh(new THREE.PlaneGeometry(7, 7), new THREE.MeshBasicMaterial({ map: sTex, transparent: true, depthWrite: false }));
  sh.rotation.x = -Math.PI / 2;
  sh.position.set(X0, 4.06, Z0);
  raiz.add(sh);

  const sol = new THREE.DirectionalLight("#ffe6bf", 2.6);
  sol.position.set(600, 600, -150);
  const hemi = new THREE.HemisphereLight("#cfe3ff", "#3a5568", 1.0);
  const contra = new THREE.DirectionalLight("#9fc2ff", 0.9);
  contra.position.set(-400, 300, -500);
  raiz.add(sol, hemi, contra);
  return { raiz, ambiente, frota, heroiG, sh, agua, aguaTex, navio };
};
type Mundo = ReturnType<typeof construir>;

const atualizar = (w: Mundo, t: number) => {
  const n = nDe(t);
  const cheio = Math.floor(n);
  for (let i = 0; i < N; i++) {
    const s = i === 0 ? 0 : Math.max(0, Math.min(1, (n - i) / 3));
    const e = 1 - Math.pow(1 - s, 3);
    const col = i % COLS, fila = Math.floor(i / COLS);
    w.frota.pos(i, X0 - col * 2, 4 + (1 - e) * 9, Z0 + fila * 4.2, s <= 0 ? 0.0001 : e * (1 + 0.08 * Math.sin(s * Math.PI)));
  }
  w.frota.fim(N);
  void cheio;
  w.heroiG.visible = true;
  w.heroiG.rotation.y = 0;
  w.aguaTex.offset.set(t * 0.004, -t * 0.012);
  w.navio.position.y = Math.sin(t * 0.9) * 0.15;
  w.navio.rotation.z = Math.sin(t * 0.7) * 0.0012;
  w.heroiG.position.y = 4;
};

const Cena3D: React.FC<{ t: number }> = ({ t }) => {
  const { gl, scene, camera: cam, size } = useThree();
  const w = useMemo(() => construir(gl), [gl]);
  const ceu = useMemo(() => texCeu(), []);
  const composer = useMemo(() => {
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = 1.0;
    scene.environment = w.ambiente;
    const c = new EffectComposer(gl);
    c.setPixelRatio(1);
    c.setSize(size.width, size.height);
    c.addPass(new RenderPass(scene, cam));
    c.addPass(new UnrealBloomPass(new THREE.Vector2(size.width / 2, size.height / 2), 0.18, 0.5, 0.98));
    c.addPass(new OutputPass());
    return c;
  }, [gl, scene, cam, size, w]);
  scene.environmentIntensity = 0.5;
  scene.background = ceu;
  scene.fog = new THREE.Fog("#9cc0d8", 2500, 9000);
  const e = camera(t);
  const pc = cam as THREE.PerspectiveCamera;
  const dist = e.p.distanceTo(e.l);
  pc.position.copy(e.p);
  pc.up.copy(e.up);
  pc.fov = e.fov;
  pc.near = Math.max(0.3, dist * 0.008);
  pc.far = 20000;
  pc.lookAt(e.l);
  pc.updateProjectionMatrix();
  atualizar(w, t);
  useFrame(() => composer.render(), 1);
  return <primitive object={w.raiz} />;
};

const ETIQUETAS: Et[] = [
  [5.6, 8.2, "NAVIO", () => [-118, 82, 0]],
  [11.9, 13.5, "CARRO POPULAR", () => [X0, 7, Z0]],
  [13.7, 16.6, "50 litros", () => [X0, 7, Z0]],
  [35.2, 36.9, "4.000 carros", () => [0, 6, 90]],
  [37.0, 38.6, "navio: 400 m", () => [0, 34, 0]],
];

const fmt = (n: number) => Math.round(n).toLocaleString("pt-BR");
const Contador: React.FC<{ t: number }> = ({ t }) => {
  const op = janela(t, 15.0, 15.4, 29.0, 29.4);
  if (op <= 0) return null;
  const n = Math.max(1, nDe(t));
  return (
    <>
      <AbsoluteFill style={{ opacity: op, background: "linear-gradient(180deg, rgba(6,8,14,.8) 0%, rgba(6,8,14,.4) 24%, rgba(6,8,14,0) 36%)" }} />
      <div style={{ position: "absolute", top: 210, left: 0, right: 0, textAlign: "center", opacity: op, fontFamily: SPACE, fontWeight: 700, lineHeight: 1 }}>
        <div style={{ fontSize: 200, letterSpacing: -6, background: DEGRADE, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", WebkitTextFillColor: "transparent" }}>{fmt(n)}</div>
        <div style={{ fontSize: 48, color: "#fff", textShadow: "0 4px 22px rgba(0,0,0,.85)", marginTop: 6 }}>{n < 1.5 ? "tanque de carro" : "tanques de carro"}</div>
      </div>
    </>
  );
};

const Video: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  const e = camera(t);
  const legendaTop = t > 29.4 && t < 35 ? 1320 : 1245;
  return (
    <AbsoluteFill style={{ background: "#2f5a9e" }}>
      <ThreeCanvas width={width} height={height} style={{ position: "absolute" }} gl={{ antialias: true }}>
        <Cena3D t={t} />
      </ThreeCanvas>
      <Capa t={t} ate={3.4} a="QUANTO COMBUSTÍVEL" b="EM UM DIA?" />
      <Etiqueta t={t} lista={ETIQUETAS} cam={e} />
      <Contador t={t} />
      <Numero t={t} de={29.5} ate={32.0} valor="≈ 4.000" unidade="tanques de 50 litros" />
      <Numero t={t} de={32.2} ate={35.0} valor="3 a 5 mil" unidade="estimativas variam" />
      <Assinatura t={t} de={40.4} a="E EM" b="UM MÊS?" />
      <Legenda t={t} fps={fps} blocos={blocos} top={legendaTop} />
      <Escuro t={t} cortes={[]} fim={DURACAO} />
      <Audio src={staticFile("sons.wav")} volume={0.55} />
      <Audio src={staticFile("musica.wav")} volume={1} />
      <Audio src={staticFile("narracao.wav")} />
    </AbsoluteFill>
  );
};

export const RemotionRoot: React.FC = () => <Composition id="Video" component={Video} durationInFrames={Math.round(DURACAO * 30)} fps={30} width={1080} height={1920} />;
