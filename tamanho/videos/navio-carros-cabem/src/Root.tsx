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


// Navio de carros (Höegh Aurora: ~200 m x 37,6 m, 14 andares, 9.100 carros) em corte. 1 unidade = 1 m.
// Eixo do navio = z (proa em +z); a lateral +x está aberta (corte). 650 carros por andar (9.100 / 14): 17 fileiras x 38,2 colunas.
const DURACAO = 48.6;
const N = 9100;
const ANDARES = 14;
const POR_ANDAR = 650;
const FIL = 17;
const PASSO_Z = 4.3;
const Z0 = -90;
const XR0 = -17;
const PASSO_X = 2.1;
const W = 18.8; // meia boca
const Y0 = 2; // piso do 1º andar
const PASSO_Y = 2.7;
const HX = XR0 + (FIL - 1) * PASSO_X; // x da fileira da frente (visível no corte)
const blocos = fazerBlocos(transcript as Pal[]);

// [t, n]: carros a bordo, acompanhando a fala
const CONT: [number, number][] = [[0, 0], [14.8, 0], [15.3, 1], [16.1, 2], [16.9, 4], [17.5, 10], [18.2, 120], [19.5, 650], [20.3, 700], [21.5, 880], [22.5, 1000], [23.8, 3000], [24.7, 5000], [26.0, 7000], [26.7, 8000], [27.9, 8800], [28.6, 9100], [99, 9100]];
const nDe = pchip(CONT.map((a) => a[0]), CONT.map((a) => a[1]));

type K = [number, number, number, number, number, number, number, number]; // t, alvo xyz, azimute°, inclinação°, distância, fov
const KS: K[] = [
  [0, 0, 16, 0, 42, 12, 520, 34],
  [3.4, 0, 16, -8, 32, 9, 450, 34],
  [6.4, 0, 18, 0, 4, 4, 600, 34],
  [8.3, -30, 21, 0, 2, 3, 300, 34],
  [10.4, 0, 22, -40, -8, 7, 170, 34],
  [12.2, HX, 3.4, Z0 + 1, 24, 6, 30, 32],
  [14.6, HX, 4, Z0 + 4, 18, 5, 40, 32],
  [16.4, HX - 2, 4.5, Z0 + 6, 6, 4, 50, 32],
  [17.8, 0, 6, -62, 0, 3, 120, 34],
  [19.4, 0, 6, -10, 0, 3, 210, 34],
  [20.8, 0, 22, 0, 0, 4, 340, 34],
  [24.0, 0, 22, 0, 0, 4, 360, 34],
  [27.0, 0, 24, 0, -4, 6, 420, 34],
  [29.0, 0, 20, 0, 22, 12, 600, 34],
  [32.0, 0, 18, 0, 42, 18, 760, 34],
  [35.0, 0, 18, 0, 50, 20, 820, 34],
  [43.6, 0, 18, 0, 50, 20, 820, 34],
  [48.6, 0, 16, 0, 42, 12, 560, 34],
];
const ch = [1, 2, 3, 4, 5, 6, 7].map((n) => pchip(KS.map((k) => k[0]), KS.map((k) => k[n])));
const camera = (t: number) => {
  const v = ch.map((f) => f(t));
  const az = (v[3] * Math.PI) / 180, inc = (v[4] * Math.PI) / 180;
  const l = new THREE.Vector3(v[0], v[1], v[2]);
  const p = l.clone().add(new THREE.Vector3(Math.cos(inc) * Math.cos(az), Math.sin(inc), Math.cos(inc) * Math.sin(az)).multiplyScalar(v[5]));
  return { p, l, fov: v[6], up: new THREE.Vector3(0, 1, 0) };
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


// contorno do casco visto de cima (coordenadas da forma: x, sy; mundo z = -sy). Popa reta em z=-100, proa em ponta curva em z=+100.
const casco = (esc = 1, folga = 0) => {
  const s = new THREE.Shape();
  const w = W * esc + folga, z0 = -100 * esc - folga;
  s.moveTo(-w + 3, -z0);
  s.lineTo(w - 3, -z0);
  s.quadraticCurveTo(w, -z0, w, -z0 - 3);
  s.lineTo(w, -80);
  s.bezierCurveTo(w, -92, 9, -99 * esc - folga, 0, -102 * esc - folga);
  s.bezierCurveTo(-9, -99 * esc - folga, -w, -92, -w, -80);
  s.lineTo(-w, -z0 - 3);
  s.quadraticCurveTo(-w, -z0, -w + 3, -z0);
  return s;
};

const extruda = (s: THREE.Shape, y0: number, alt: number, bev: number, mats: THREE.Material | THREE.Material[]) => {
  const geo = new THREE.ExtrudeGeometry(s, { depth: alt - 2 * bev, bevelEnabled: bev > 0, bevelSize: bev, bevelThickness: bev, bevelSegments: 3, curveSegments: 48 });
  geo.rotateX(-Math.PI / 2); // (x, y, z) -> (x, z, -y): extrusão sobe em y
  const m = new THREE.Mesh(geo, mats);
  m.position.y = y0 + bev;
  return m;
};

const pos = (i: number) => {
  const andar = Math.floor(i / POR_ANDAR), j = i % POR_ANDAR;
  return { x: HX - (j % FIL) * PASSO_X, y: Y0 + andar * PASSO_Y + 0.15, z: Z0 + Math.floor(j / FIL) * PASSO_Z };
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
  const mVerm = fis("#8f2a2e", { roughness: 0.55 });
  const mCasco = fis("#1f2f4a", { roughness: 0.45 });
  const mPiso = fis("#5d6572", { roughness: 0.8, metalness: 0.1, clearcoat: 0 });
  const mParede = fis("#222a36", { roughness: 0.85, metalness: 0.1, clearcoat: 0 });
  const mBranco = fis("#eef0f2", { metalness: 0.1 });
  navio.add(extruda(casco(0.99), -9, 9, 0.3, mVerm));
  navio.add(extruda(casco(), 0, Y0, 0.3, mCasco));
  // andares: lajes finas; a última é o teto
  for (let k = 0; k <= ANDARES; k++) navio.add(extruda(casco(0.985), Y0 + k * PASSO_Y - 0.15, 0.3, 0, k === ANDARES ? mBranco : mPiso));
  // parede do fundo (lado -x), faixa amarela de segurança no piso e colunas no lado aberto
  const altura = ANDARES * PASSO_Y;
  const fundo = new THREE.Mesh(new THREE.BoxGeometry(0.6, altura, 188), mParede);
  fundo.position.set(-W + 0.3, Y0 + altura / 2, -6);
  navio.add(fundo);
  const colunas = new THREE.InstancedMesh(new THREE.BoxGeometry(0.7, altura, 0.7), fis("#b8bec7", { roughness: 0.6 }), 9);
  const o = new THREE.Object3D();
  for (let i = 0; i < 9; i++) {
    o.position.set(W - 0.35, Y0 + altura / 2, -96 + i * 23);
    o.updateMatrix();
    colunas.setMatrixAt(i, o.matrix);
  }
  navio.add(colunas);
  // marca d'água e espuma
  const espuma = new THREE.Mesh(new THREE.ShapeGeometry(casco(1.03, 1.6), 48), new THREE.MeshBasicMaterial({ color: "#e8f4fb", transparent: true, opacity: 0.45, depthWrite: false }));
  espuma.rotation.x = -Math.PI / 2;
  espuma.position.y = 0.12;
  const escuro = new THREE.Mesh(new THREE.ShapeGeometry(casco(1.1, 5), 48), new THREE.MeshBasicMaterial({ color: "#04202f", transparent: true, opacity: 0.38, depthWrite: false }));
  escuro.rotation.x = -Math.PI / 2;
  escuro.position.y = 0.06;
  raiz.add(escuro, espuma);
  // superestrutura na popa (sobre o teto) e chaminé
  const topoY = Y0 + altura + 0.15;
  const tex = texJanelas();
  tex.repeat.set(1, 1);
  const torre = new THREE.Mesh(new THREE.BoxGeometry(30, 22, 15), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.5, metalness: 0.1 }));
  torre.position.set(0, topoY + 11, -90);
  const ponte = new THREE.Mesh(new THREE.BoxGeometry(34, 4, 16), mBranco);
  ponte.position.set(0, topoY + 24, -90);
  const vidro = new THREE.Mesh(new THREE.BoxGeometry(34.4, 2.2, 16.4), fis("#18283d", { metalness: 0.6, roughness: 0.12 }));
  vidro.position.set(0, topoY + 24, -90);
  const mastro = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.7, 14, 10), fis("#c8ccd2"));
  mastro.position.set(0, topoY + 33, -90);
  const chamine = new THREE.Mesh(new THREE.BoxGeometry(8, 14, 10), fis("#1f2f4a", { roughness: 0.5 }));
  chamine.position.set(-10, topoY + 29, -80);
  const topoCh = new THREE.Mesh(new THREE.BoxGeometry(8.2, 2.2, 10.2), fis("#15171c", { metalness: 0.2 }));
  topoCh.position.set(-10, topoY + 35.5, -80);
  const painel = new THREE.Mesh(new THREE.BoxGeometry(26, 0.3, 120), fis("#27406b", { metalness: 0.5, roughness: 0.35 }));
  painel.position.set(0, topoY + 0.2, 0);
  navio.add(torre, ponte, vidro, mastro, chamine, topoCh, painel);

  // carros (instâncias) e o carro herói (o 1º)
  const frota = criarCarrosInstanciados(N);
  [frota.corpo, frota.cabine, frota.saia].forEach((m) => raiz.add(m));
  const CC = ["#f2f2f2", "#c9ced6", "#d63b3b", "#2f5cff", "#202328", "#8a9099", "#f2f2f2", "#e8a21c", "#3f8f5a"];
  const rc = rnd(77);
  const cc = new THREE.Color();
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
  const p0 = pos(0);
  heroiG.position.set(p0.x, p0.y, p0.z);
  raiz.add(heroiG);

  const sol = new THREE.DirectionalLight("#ffe6bf", 2.2);
  sol.position.set(600, 500, 250);
  const hemi = new THREE.HemisphereLight("#cfe3ff", "#3a5568", 1.3);
  const contra = new THREE.DirectionalLight("#9fc2ff", 0.9);
  contra.position.set(-400, 300, -500);
  const dentro = new THREE.DirectionalLight("#fff4de", 1.6);
  dentro.position.set(200, 30, 30); // luz rasante de fora para dentro do corte
  raiz.add(sol, hemi, contra, dentro);
  return { raiz, ambiente, frota, heroiG, agua, aguaTex, navio };
};
type Mundo = ReturnType<typeof construir>;

const atualizar = (w: Mundo, t: number) => {
  const n = nDe(t);
  for (let i = 0; i < N; i++) {
    const s = i === 0 ? 0 : Math.max(0, Math.min(1, (n - i) / 3));
    const e = 1 - Math.pow(1 - s, 3);
    const q = pos(i);
    w.frota.pos(i, q.x, q.y + (1 - e) * 1.6, q.z, s <= 0 ? 0.0001 : e * (1 + 0.08 * Math.sin(s * Math.PI)));
  }
  w.frota.fim(N);
  w.aguaTex.offset.set(t * 0.004, -t * 0.012);
  w.navio.position.y = Math.sin(t * 0.9) * 0.15;
  w.navio.rotation.x = Math.sin(t * 0.7) * 0.0012;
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
  scene.environmentIntensity = 0.55;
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
  [4.2, 6.3, "NAVIO DE CARROS", () => [0, 60, 0]],
  [8.5, 10.3, "14 andares", () => [W, Y0 + 7 * PASSO_Y, 20]],
  [12.5, 14.6, "CARRO POPULAR · 4 m", () => [HX, 3.4, Z0]],
  [18.2, 20.2, "≈ 650 por andar", () => [W, Y0 + 2, -10]],
];

const fmt = (n: number) => Math.round(n).toLocaleString("pt-BR");
const Contador: React.FC<{ t: number }> = ({ t }) => {
  const op = janela(t, 15.0, 15.4, 29.2, 29.5);
  if (op <= 0) return null;
  const n = Math.max(1, nDe(t));
  return (
    <>
      <AbsoluteFill style={{ opacity: op, background: "linear-gradient(180deg, rgba(6,8,14,.8) 0%, rgba(6,8,14,.4) 24%, rgba(6,8,14,0) 36%)" }} />
      <div style={{ position: "absolute", top: 210, left: 0, right: 0, textAlign: "center", opacity: op, fontFamily: SPACE, fontWeight: 700, lineHeight: 1 }}>
        <div style={{ fontSize: 200, letterSpacing: -6, background: DEGRADE, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", WebkitTextFillColor: "transparent" }}>{fmt(n)}</div>
        <div style={{ fontSize: 48, color: "#fff", textShadow: "0 4px 22px rgba(0,0,0,.85)", marginTop: 6 }}>{n < 1.5 ? "carro" : "carros"}</div>
      </div>
    </>
  );
};

// Fila de 9.100 carros (≈ 41 km) sobre 3 pontes Rio-Niterói (13,3 km cada): 2D, enche junto da fala
const Carrinho: React.FC = () => (
  <g>
    <rect x="1" y="12" width="20" height="8" rx="3" fill="#e9edf5" />
    <path d="M5 12 L8 6 H15 L18 12 Z" fill="#aab6cc" />
    <circle cx="6" cy="21" r="3" fill="#10131a" />
    <circle cx="16" cy="21" r="3" fill="#10131a" />
  </g>
);
const Fila: React.FC<{ t: number }> = ({ t }) => {
  const op = janela(t, 34.8, 35.3, 43.3, 43.8);
  if (op <= 0) return null;
  const p = liso(t, 35.9, 40.4); // progresso da fila (0 a 1 em 3 pontes)
  const LARG = 880, X = 100;
  const linhas = [0, 1, 2].map((i) => Math.max(0, Math.min(1, p * 3 - i)));
  const valor = Math.round(p * 40);
  return (
    <AbsoluteFill style={{ opacity: op, background: "linear-gradient(180deg,#1d1838 0%,#0f1324 55%,#05060a 100%)" }}>
      <div style={{ position: "absolute", top: 210, left: 0, right: 0, textAlign: "center", fontFamily: SPACE, fontWeight: 700, lineHeight: 1 }}>
        <div style={{ fontSize: 200, letterSpacing: -6, background: DEGRADE, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", WebkitTextFillColor: "transparent" }}>≈ {valor} km</div>
        <div style={{ fontSize: 48, color: "#fff", marginTop: 6 }}>de carros em fila</div>
      </div>
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        <defs>
          <pattern id="car" width="46" height="72" patternUnits="userSpaceOnUse">
            <g transform="translate(2,14) scale(1.9)"><Carrinho /></g>
          </pattern>
        </defs>
        {linhas.map((f, i) => {
          const y = 620 + i * 250;
          const ap = liso(t, 40.6 + i * 0.8, 41.1 + i * 0.8);
          return (
            <g key={i}>
              <text x={X} y={y - 38} fontFamily="Space Grotesk, Inter, sans-serif" fontWeight={700} fontSize={40} fill="#fff" opacity={0.35 + 0.65 * ap}>
                {`PONTE RIO–NITERÓI ${i + 1}`}
              </text>
              <text x={X + LARG} y={y - 38} textAnchor="end" fontFamily="Space Grotesk, Inter, sans-serif" fontWeight={700} fontSize={40} fill="#12d6ff" opacity={ap}>
                13,3 km
              </text>
              <rect x={X} y={y} width={LARG} height={72} rx={14} fill="#2a3150" />
              <rect x={X} y={y} width={LARG * f} height={72} fill="url(#car)" />
              <rect x={X} y={y} width={LARG} height={72} rx={14} fill="none" stroke="rgba(255,255,255,.25)" strokeWidth={2} />
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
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
      <Capa t={t} ate={3.4} a="QUANTOS CARROS" b="CABEM?" />
      <Etiqueta t={t} lista={ETIQUETAS} cam={e} />
      <Contador t={t} />
      <Numero t={t} de={29.5} ate={31.9} valor="9.100" unidade="carros de uma vez só" />
      <Numero t={t} de={32.0} ate={34.8} valor="1,3 dia" unidade="de carros novos do Brasil" />
      <Fila t={t} />
      <Assinatura t={t} de={43.9} a="E UM ANO" b="DE VENDAS?" />
      <Legenda t={t} fps={fps} blocos={blocos} top={legendaTop} />
      <Escuro t={t} cortes={[]} fim={DURACAO} />
      <Audio src={staticFile("sons.wav")} volume={0.55} />
      <Audio src={staticFile("musica.wav")} volume={1} />
      <Audio src={staticFile("narracao.wav")} />
    </AbsoluteFill>
  );
};

export const RemotionRoot: React.FC = () => <Composition id="Video" component={Video} durationInFrames={Math.round(DURACAO * 30)} fps={30} width={1080} height={1920} />;
