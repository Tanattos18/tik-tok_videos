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
import { pchip, liso } from "../../../../akylla/base/mat";
import { Escuro } from "../../../../akylla/base/ui";
import { Assinatura, Capa, Etiqueta, Numero, type Et } from "../../../../akylla/base/tela";
import { criarCarro } from "../../../../akylla/base/biblioteca/carro";
import { Legenda, fazerBlocos, type Pal } from "./legenda";
import transcript from "../public/transcript.json";

// Carro até a Lua: estrada reta da Terra à Lua em escala real (1 unidade = 100 km). A estrada corre ao longo de +x;
// a câmera gira 90° (roll) para a estrada ficar em pé no 9:16. Tudo deriva de t: dia da viagem (DIAS) e câmera (KS).
const DURACAO = 48.6;
const RT = 63.71; // raio da Terra
const RL = 17.37; // raio da Lua
const MC = 3844; // centro da Lua
const FIM = MC - RL; // superfície da Lua
const VOLTA = 400.75; // uma volta na Terra (40.075 km)
const DIAS_TOTAL = 160.2;
const CARRO_L = 6;
const blocos = fazerBlocos(transcript as Pal[]);

// [t, dia da viagem], acompanhando a fala
const DIAS: [number, number][] = [[0, 0], [10.4, 0], [14.0, 1], [19.7, 16.7], [21.0, 30], [24.2, 60], [26.8, 100], [29.9, 120], [32.2, 152], [33.6, DIAS_TOTAL], [99, DIAS_TOTAL]];
const dia = pchip(DIAS.map((d) => d[0]), DIAS.map((d) => d[1]));
const RT0 = RT + CARRO_L / 2 + 0.4; // o carro parte encostado na Terra
const xDoDia = (d: number) => RT0 + (Math.min(d, DIAS_TOTAL) / DIAS_TOTAL) * (FIM - RT0);
const xCarro = (t: number) => xDoDia(dia(t));

type K = [number, number, number, number, number, number, number, number, number]; // t, posição, alvo, fov, roll
const R90 = Math.PI / 2;
const X0 = RT0;
const C = xCarro;
const KS: K[] = [
  [0, X0 + 0.8, 2.4, 27, X0 + 0.2, 1.3, 0, 34, 0],
  [3.0, X0 + 1.6, 3.0, 26, X0 + 0.6, 1.6, 0, 34, 0],
  [4.6, X0 + 30, 22, 90, X0 + 8, 2, 0, 38, 0.5],
  [6.4, 1920, 0, 6200, 1920, 0, 0, 40, R90],
  [9.8, 1920, 0, 6000, 1920, 0, 0, 40, R90],
  [10.9, 150, 0, 380, 90, 0, 0, 40, R90],
  [11.9, C(11.9) + 1, 0.5, 21, C(11.9) + 1.5, 0.4, 0, 36, R90],
  [14.2, C(14.2) + 1, 0.5, 21, C(14.2) + 1.5, 0.4, 0, 36, R90],
  [16.0, C(16) + 40, 0, 150, C(16) + 30, 0, 0, 38, R90],
  [17.4, RT + 6, 0, 440, RT + 8, 0, 0, 40, R90],
  [20.2, RT + 12, 0, 440, RT + 10, 0, 0, 40, R90],
  [21.4, 700, 0, 1300, 700, 0, 0, 40, R90],
  [24.2, 1480, 0, 1800, 1420, 0, 0, 40, R90],
  [26.8, 2380, 0, 1800, 2320, 0, 0, 40, R90],
  [29.9, 2900, 0, 1800, 2880, 0, 0, 40, R90],
  [32.0, 3560, 0, 700, 3600, 0, 0, 40, R90],
  [33.8, FIM - 24, 0, 120, FIM + 4, 0, 0, 40, R90],
  [35.0, 3300, 0, 700, 3700, 0, 0, 40, R90],
  [37.0, 1920, 0, 6200, 1920, 0, 0, 40, R90],
  [41.0, 1920, 0, 6300, 1920, 0, 0, 40, R90],
  [48.6, 1920, 0, 10400, 1920, 0, 0, 40, R90],
];
const ch = [1, 2, 3, 4, 5, 6, 7, 8].map((n) => pchip(KS.map((k) => k[0]), KS.map((k) => k[n])));
const camera = (t: number) => {
  const v = ch.map((f) => f(t));
  const r = v[7];
  return { p: new THREE.Vector3(v[0], v[1], v[2]), l: new THREE.Vector3(v[3], v[4], v[5]), fov: v[6], up: new THREE.Vector3(Math.sin(r), Math.cos(r), 0) };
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

const texTerra = () =>
  canvasTex(2048, 1024, (c) => {
    const r = rnd(5);
    const g = c.createLinearGradient(0, 0, 0, 1024);
    g.addColorStop(0, "#1b4a8c");
    g.addColorStop(0.5, "#0f4c9a");
    g.addColorStop(1, "#1b4a8c");
    c.fillStyle = g;
    c.fillRect(0, 0, 2048, 1024);
    const continente = (cx: number, cy: number, rx: number, ry: number, n: number) => {
      for (let i = 0; i < n; i++) {
        const x = cx + (r() - 0.5) * rx * 2, y = cy + (r() - 0.5) * ry * 2, s = 30 + r() * 80;
        const k = Math.abs(y - 512) / 512;
        c.fillStyle = k > 0.8 ? "#e8eef2" : r() < 0.35 ? "#b59a5b" : r() < 0.5 ? "#2f7a3a" : "#3f8f45";
        c.beginPath();
        c.ellipse(x, y, s, s * (0.5 + r() * 0.5), r() * 3, 0, 7);
        c.fill();
      }
    };
    continente(700, 330, 260, 120, 60);
    continente(780, 700, 110, 190, 40);
    continente(1300, 420, 160, 130, 50);
    continente(1560, 360, 330, 120, 70);
    continente(1750, 760, 120, 70, 24);
    continente(1000, 220, 90, 40, 10);
    for (let i = 0; i < 90; i++) {
      c.fillStyle = `rgba(255,255,255,${0.1 + r() * 0.22})`;
      c.beginPath();
      c.ellipse(r() * 2048, 80 + r() * 860, 40 + r() * 120, 10 + r() * 28, 0, 0, 7);
      c.fill();
    }
  });
const texLua = () =>
  canvasTex(1024, 512, (c) => {
    const r = rnd(11);
    c.fillStyle = "#a7a39b";
    c.fillRect(0, 0, 1024, 512);
    for (let i = 0; i < 90; i++) {
      c.fillStyle = `rgba(80,76,72,${0.12 + r() * 0.18})`;
      c.beginPath();
      c.ellipse(r() * 1024, r() * 512, 20 + r() * 70, 14 + r() * 50, 0, 0, 7);
      c.fill();
    }
    for (let i = 0; i < 260; i++) {
      const x = r() * 1024, y = r() * 512, s = 3 + r() * r() * 26;
      c.fillStyle = "rgba(70,66,62,.5)";
      c.beginPath();
      c.arc(x, y, s, 0, 7);
      c.fill();
      c.strokeStyle = "rgba(230,226,218,.55)";
      c.lineWidth = Math.max(1, s * 0.18);
      c.beginPath();
      c.arc(x - s * 0.1, y - s * 0.1, s, 0, 7);
      c.stroke();
    }
  });
const texEstrada = () => {
  const t = canvasTex(256, 64, (c) => {
    c.fillStyle = "#2a2f3c";
    c.fillRect(0, 0, 256, 64);
    c.fillStyle = "#f4f6fb";
    c.fillRect(0, 4, 256, 4);
    c.fillRect(0, 56, 256, 4);
    c.fillStyle = "#ffc53d";
    c.fillRect(24, 29, 80, 6);
  });
  t.wrapS = THREE.RepeatWrapping;
  t.repeat.set((FIM - RT0) / 8, 1);
  return t;
};

const COR_VOLTA = ["#8b3dff", "#3b6bff", "#12d6ff"];
const T_VOLTA = (i: number) => 37.9 + i * 0.27;
const MARCOS = [30, 60, 100, 120];

const construir = (gl: THREE.WebGLRenderer) => {
  const pm = new THREE.PMREMGenerator(gl);
  const ambiente = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  const raiz = new THREE.Group();

  const terra = new THREE.Mesh(new THREE.SphereGeometry(RT, 96, 64), new THREE.MeshStandardMaterial({ map: texTerra(), roughness: 0.75, metalness: 0 }));
  const atmo = new THREE.Mesh(new THREE.SphereGeometry(RT * 1.045, 64, 32), new THREE.MeshBasicMaterial({ color: "#6fb4ff", transparent: true, opacity: 0.16, side: THREE.BackSide, blending: THREE.AdditiveBlending, depthWrite: false }));
  const lua = new THREE.Mesh(new THREE.SphereGeometry(RL, 64, 48), new THREE.MeshStandardMaterial({ map: texLua(), roughness: 0.95, metalness: 0 }));
  lua.position.x = MC;
  raiz.add(terra, atmo, lua);

  // Estrada: caixa fina com faixas + brilho
  const estrada = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ map: texEstrada(), roughness: 0.6, metalness: 0.1, emissive: new THREE.Color("#2a4fd0"), emissiveIntensity: 0.3 }));
  estrada.position.x = (RT0 + FIM) / 2;
  const brilho = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: "#3b6bff", transparent: true, opacity: 0.12, blending: THREE.AdditiveBlending, depthWrite: false }));
  brilho.position.x = (RT0 + FIM) / 2;
  raiz.add(estrada, brilho);

  // Carro: de lado, olhando para +x, comprimento CARRO_L
  const c = criarCarro({ cor: "#2f5cff" });
  const caixa = new THREE.Box3().setFromObject(c.g);
  const esc = CARRO_L / (caixa.max.z - caixa.min.z);
  const cc = caixa.getCenter(new THREE.Vector3());
  c.g.position.set(-cc.x, -caixa.min.y, -cc.z);
  const carroG = new THREE.Group();
  carroG.add(c.g);
  carroG.scale.setScalar(esc);
  carroG.rotation.y = -Math.PI / 2;
  const carro = new THREE.Group();
  carro.add(carroG);
  raiz.add(carro);
  const farol = new THREE.PointLight("#ffe9b0", 0, 0, 1.6);
  farol.position.set(CARRO_L * 0.6, 3, 4);
  carro.add(farol);

  // Sinalizador do carro nas tomadas abertas
  const farolGrande = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), new THREE.MeshBasicMaterial({ color: "#12d6ff" }));
  const halo = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), new THREE.MeshBasicMaterial({ color: "#12d6ff", transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, depthWrite: false }));
  raiz.add(farolGrande, halo);

  // Marcos de dias: anéis em volta da estrada
  const marcos = MARCOS.map((d, i) => {
    const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.06, 12, 56), new THREE.MeshBasicMaterial({ color: COR_VOLTA[i % 3] }));
    m.rotation.y = R90;
    m.position.x = xDoDia(d);
    raiz.add(m);
    return m;
  });

  // Volta na Terra: anel que se desenha em volta da Terra (plano xy), saindo do ponto de partida
  const pts: THREE.Vector3[] = [];
  const RA = RT * 1.06;
  for (let i = 0; i <= 240; i++) {
    const a = (i / 240) * Math.PI * 2;
    pts.push(new THREE.Vector3(Math.cos(a) * RA, Math.sin(a) * RA, 0));
  }
  const geoAnel = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 240, 2.2, 8, false);
  const anel = new THREE.Mesh(geoAnel, new THREE.MeshBasicMaterial({ color: "#12d6ff" }));
  const totalIdx = geoAnel.index!.count;
  raiz.add(anel);

  // Voltas ao longo da estrada (cada trecho = uma volta na Terra)
  const voltas = Array.from({ length: 10 }, (_, i) => {
    const comp = i < 9 ? VOLTA : FIM - RT - 9 * VOLTA;
    const m = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: COR_VOLTA[i % 3], transparent: true, opacity: 0.9 }));
    raiz.add(m);
    return { m, comp, x0: RT + i * VOLTA };
  });

  // Estrelas presas à câmera
  const N = 1800, pos = new Float32Array(N * 3), r = rnd(3);
  for (let i = 0; i < N; i++) {
    const u = r() * 2 - 1, a = r() * 6.2832, s = Math.sqrt(1 - u * u);
    pos.set([Math.cos(a) * s * 1500, u * 1500, Math.sin(a) * s * 1500], i * 3);
  }
  const eg = new THREE.BufferGeometry();
  eg.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const estrelas = new THREE.Points(eg, new THREE.PointsMaterial({ color: "#dfe8ff", size: 2.2, sizeAttenuation: false, transparent: true, opacity: 0.85, depthWrite: false, fog: false }));
  estrelas.frustumCulled = false;
  estrelas.renderOrder = -1;
  raiz.add(estrelas);

  const sol = new THREE.DirectionalLight("#fff4e0", 3.4);
  sol.position.set(-500, 700, 1200);
  const hemi = new THREE.HemisphereLight("#9db8ff", "#2a2540", 0.9);
  raiz.add(sol, hemi);

  return { raiz, ambiente, estrada, brilho, carro, farol, farolGrande, halo, marcos, anel, totalIdx, voltas, estrelas, geoAnel };
};
type Mundo = ReturnType<typeof construir>;

const atualizar = (w: Mundo, t: number, camPos: THREE.Vector3, dist: number) => {
  const x = xCarro(t);
  w.carro.position.set(x, 0, 0);
  w.farol.intensity = dist < 80 ? 40 : 0;
  const larg = Math.min(26, Math.max(4.4, dist * 0.0045));
  w.estrada.scale.set(FIM - RT0, 0.4, larg);
  w.estrada.position.y = -0.2;
  w.brilho.scale.set(FIM - RT0, larg * 0.5, larg * 3);
  w.brilho.visible = dist > 60;
  const rb = Math.max(0, dist - 50) * 0.011;
  w.farolGrande.visible = rb > 0.2;
  w.farolGrande.scale.setScalar(Math.max(rb, 0.01));
  w.farolGrande.position.set(x, 0, 0);
  w.halo.visible = rb > 0.2;
  w.halo.scale.setScalar(Math.max(rb * 2.6, 0.01));
  w.halo.position.set(x, 0, 0);
  w.marcos.forEach((m) => {
    const s = Math.max(4, dist * 0.012);
    m.scale.set(s, s, s);
    m.visible = t > 20 && dist > 60 && t < 36;
  });
  // anel da volta na Terra: se desenha de 17,5 a 19,9 s, some depois
  const prog = liso(t, 17.5, 19.9);
  w.anel.visible = t > 17.3 && t < 21.0;
  w.geoAnel.setDrawRange(0, Math.floor((w.totalIdx * prog) / 3) * 3);
  w.voltas.forEach((v, i) => {
    const a = liso(t, T_VOLTA(i), T_VOLTA(i) + 0.3);
    v.m.visible = a > 0.01 && t < 44.2;
    const larg2 = Math.max(10, dist * 0.014);
    v.m.scale.set(Math.max(0.01, v.comp * 0.985 * a), larg2 * 0.5, larg2 * 1.4 * (0.4 + 0.6 * a));
    v.m.position.set(v.x0 + (v.comp * a) / 2, 0, 0);
  });
  w.estrelas.position.copy(camPos);
};

const Cena3D: React.FC<{ t: number }> = ({ t }) => {
  const { gl, scene, camera: cam, size } = useThree();
  const w = useMemo(() => construir(gl), [gl]);
  const composer = useMemo(() => {
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = 1.0;
    scene.environment = w.ambiente;
    const c = new EffectComposer(gl);
    c.setPixelRatio(1);
    c.setSize(size.width, size.height);
    c.addPass(new RenderPass(scene, cam));
    c.addPass(new UnrealBloomPass(new THREE.Vector2(size.width / 2, size.height / 2), 0.38, 0.55, 0.95));
    c.addPass(new OutputPass());
    return c;
  }, [gl, scene, cam, size, w]);
  scene.environmentIntensity = 0.35;
  scene.background = new THREE.Color("#04060f");
  const e = camera(t);
  const pc = cam as THREE.PerspectiveCamera;
  const dist = e.p.distanceTo(e.l);
  pc.position.copy(e.p);
  pc.up.copy(e.up);
  pc.fov = e.fov;
  pc.near = Math.max(0.1, dist * 0.01);
  pc.far = Math.max(2400, dist * 6);
  pc.lookAt(e.l);
  pc.updateProjectionMatrix();
  atualizar(w, t, e.p, dist);
  useFrame(() => composer.render(), 1);
  return <primitive object={w.raiz} />;
};

const ETIQUETAS: Et[] = [
  [6.6, 9.9, "384.400 km", () => [1920, 0, 0]],
  [21.2, 23.3, "30 dias", () => [xDoDia(30), 0, 0]],
  [24.3, 26.3, "60 dias", () => [xDoDia(60), 0, 0]],
  [26.9, 29.0, "100 dias", () => [xDoDia(100), 0, 0]],
  [30.0, 31.9, "120 dias", () => [xDoDia(120), 0, 0]],
];

const Video: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  const e = camera(t);
  const legendaTop = t > 34.8 && t < 41.2 ? 1480 : 1245;
  return (
    <AbsoluteFill style={{ background: "#04060f" }}>
      <ThreeCanvas width={width} height={height} style={{ position: "absolute" }} gl={{ antialias: true }}>
        <Cena3D t={t} />
      </ThreeCanvas>
      <Capa t={t} ate={3.4} a="CARRO A 100 KM/H" b="ATÉ A LUA?" />
      <Etiqueta t={t} lista={ETIQUETAS} cam={e} />
      <Numero t={t} de={10.9} ate={14.6} valor="2.400 km" unidade="por dia, a 100 km/h" />
      <Numero t={t} de={17.3} ate={20.4} valor="40.075 km" unidade="uma volta na Terra" />
      <Numero t={t} de={33.2} ate={37.6} valor="160 dias" unidade="mais de 5 meses sem parar" />
      <Numero t={t} de={37.8} ate={41.2} valor="≈ 10 voltas" unidade="ao redor da Terra" />
      <Assinatura t={t} de={45.0} a="E ATÉ" b="O SOL?" />
      <Legenda t={t} fps={fps} blocos={blocos} top={legendaTop} />
      <Escuro t={t} cortes={[]} fim={DURACAO} />
      <Audio src={staticFile("sons.wav")} volume={0.55} />
      <Audio src={staticFile("musica.wav")} volume={1} />
      <Audio src={staticFile("narracao.wav")} />
    </AbsoluteFill>
  );
};

export const RemotionRoot: React.FC = () => <Composition id="Video" component={Video} durationInFrames={Math.round(DURACAO * 30)} fps={30} width={1080} height={1920} />;
