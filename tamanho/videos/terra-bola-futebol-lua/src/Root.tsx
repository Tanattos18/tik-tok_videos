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
import { Legenda, fazerBlocos, type Pal } from "./legenda";
import transcript from "../public/transcript.json";

// Se a Terra fosse uma bola de futebol: 1 unidade = 1 cm. Terra = bola nº 5 (raio 11), Lua = bola de tênis (raio 3, 6 cm),
// distância centro a centro = 30,17 diâmetros da Terra = 663,7 cm. O mundo gira em torno de Y para o caminho (local -z)
// apontar um pouco para a direita da câmera. Tudo deriva de t: posição da bola de tênis S(t) e câmera KS.
const DURACAO = 44.6;
const RF = 11;
const RT = 3;
const DIST = 663.7;
const S0 = 11.6; // bola de tênis encostada na de futebol
const ANG = (25 * Math.PI) / 180;
const blocos = fazerBlocos(transcript as Pal[]);
const EIXO = new THREE.Vector3(0, 1, 0);
// ponto no mundo: d ao longo do caminho, lado, altura
const P = (d: number, y = 0, lado = 0) => new THREE.Vector3(lado, y, -d).applyAxisAngle(EIXO, -ANG);

// [t, S] — acompanha a fala: "passo" 18,8; "passos" 21,7 e 23,8; "para" 28,5
const SS: [number, number][] = [[0, S0], [17.9, S0], [19.2, 75], [21.9, 225], [24.4, 450], [28.4, DIST], [99, DIST]];
const S = pchip(SS.map((a) => a[0]), SS.map((a) => a[1]));
const PASSO = 75;
const MARCAS = [1, 2, 3, 4, 5, 6, 7, 8].map((k) => k * PASSO).concat([DIST]);

type K = [number, number, number, number, number, number, number]; // t, recuo, altura, lado, alvo d, alvo y, fov
const vista = (t: number, st: number, fov = 38): K => [t, 0.45 * st + 70, 0.6 * st + 50, -0.1 * st - 20, 0.5 * st, 4, fov];
const KS: K[] = [
  [0, 10, 22, -142, 6, 9, 30],
  [4.6, 8, 20, -128, 6, 9, 30],
  [8.4, 4, 14, -95, 3, 6, 30],
  [11.0, 0, 11, -85, 3, 6, 30],
  [14.2, 6, 14, -95, 3, 6, 30],
  [16.6, 150, 110, -20, 60, 4, 36],
  [18.0, 150, 110, -20, 60, 4, 36],
  vista(19.3, 75),
  vista(21.9, 225),
  vista(24.4, 450),
  vista(28.4, DIST),
  vista(36.0, DIST),
  [38.6, 369, 450, -20, 332, 4, 38],
  [41.0, 500, 1500, -300, 332, 4, 38],
  [44.6, 600, 3000, -500, 332, 4, 38],
];
const ch = [1, 2, 3, 4, 5, 6].map((n) => pchip(KS.map((k) => k[0]), KS.map((k) => k[n])));
const camera = (t: number) => {
  const v = ch.map((f) => f(t));
  const p = P(-v[0], v[1], v[2]);
  const l = P(v[3], v[4], 0);
  return { p, l, fov: v[5], up: new THREE.Vector3(0, 1, 0) };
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

const texFutebol = () =>
  canvasTex(2048, 1024, (c) => {
    c.fillStyle = "#f4f5f7";
    c.fillRect(0, 0, 2048, 1024);
    const r = rnd(4);
    for (let i = 0; i < 6000; i++) {
      c.fillStyle = `rgba(120,125,140,${0.02 + r() * 0.04})`;
      c.fillRect(r() * 2048, r() * 1024, 2, 2);
    }
    const pent = (lon: number, lat: number) => {
      const x = (lon / 360 + 0.5) * 2048, y = (0.5 - lat / 180) * 1024;
      const ry = 100, rx = ry / Math.max(0.28, Math.cos((lat * Math.PI) / 180));
      for (const dx of [-2048, 0, 2048]) {
        c.fillStyle = "#15181f";
        c.beginPath();
        for (let k = 0; k < 5; k++) {
          const a = (k / 5) * Math.PI * 2 - Math.PI / 2;
          c.lineTo(x + dx + Math.cos(a) * rx, y + Math.sin(a) * ry);
        }
        c.closePath();
        c.fill();
      }
    };
    const lat = (Math.atan(0.5) * 180) / Math.PI;
    for (let i = 0; i < 5; i++) {
      pent(-180 + i * 72, lat);
      pent(-144 + i * 72, -lat);
    }
    c.fillStyle = "#15181f";
    c.fillRect(0, 0, 2048, 70);
    c.fillRect(0, 954, 2048, 70);
    // costuras entre pentágonos
    c.strokeStyle = "rgba(60,64,78,.55)";
    c.lineWidth = 3;
    for (let i = 0; i < 5; i++) {
      const x = ((-180 + i * 72) / 360 + 0.5) * 2048, x2 = ((-144 + i * 72) / 360 + 0.5) * 2048;
      c.beginPath();
      c.moveTo(x, (0.5 - lat / 180) * 1024 + 100);
      c.lineTo(x2, (0.5 + lat / 180) * 1024 - 100);
      c.stroke();
    }
  });
const texTenis = () =>
  canvasTex(1024, 512, (c) => {
    const r = rnd(8);
    c.fillStyle = "#cbdc2b";
    c.fillRect(0, 0, 1024, 512);
    for (let i = 0; i < 14000; i++) {
      const v = r();
      c.fillStyle = v < 0.5 ? "rgba(235,245,120,.35)" : "rgba(150,170,20,.35)";
      c.fillRect(r() * 1024, r() * 512, 2, 2);
    }
    c.strokeStyle = "#f6f7ef";
    c.lineWidth = 14;
    for (const ph of [0, Math.PI]) {
      c.beginPath();
      for (let x = 0; x <= 1024; x += 8) {
        const y = 256 + Math.sin((x / 1024) * Math.PI * 2 + ph) * 130;
        x === 0 ? c.moveTo(x, y) : c.lineTo(x, y);
      }
      c.stroke();
    }
  });
const texGrama = () => {
  const t = canvasTex(256, 256, (c) => {
    const r = rnd(3);
    c.fillStyle = "#2f8a3f";
    c.fillRect(0, 0, 256, 128);
    c.fillStyle = "#37984a";
    c.fillRect(0, 128, 256, 128);
    for (let i = 0; i < 5000; i++) {
      c.fillStyle = `rgba(${r() < 0.5 ? "20,80,30" : "90,170,90"},${0.06 + r() * 0.1})`;
      c.fillRect(r() * 256, r() * 256, 1, 3);
    }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(1, 1);
  return t;
};
const texSombra = () =>
  canvasTex(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "rgba(0,0,0,.75)");
    g.addColorStop(0.55, "rgba(0,0,0,.3)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  });

const construir = (gl: THREE.WebGLRenderer) => {
  const pm = new THREE.PMREMGenerator(gl);
  const ambiente = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  const raiz = new THREE.Group();
  const mundo = new THREE.Group();
  mundo.rotation.y = -ANG;
  raiz.add(mundo);

  // gramado com listras de corte (cada faixa 240 cm) e linhas do campo
  const grama = texGrama();
  grama.repeat.set(1, 40000 / 480);
  const chao = new THREE.Mesh(new THREE.PlaneGeometry(40000, 40000), new THREE.MeshStandardMaterial({ map: grama, roughness: 0.95, metalness: 0 }));
  chao.rotation.x = -Math.PI / 2;
  chao.position.set(0, 0, -332);
  mundo.add(chao);
  const branco = new THREE.MeshBasicMaterial({ color: "#eef3ee" });
  const linha = (geo: THREE.BufferGeometry, x: number, z: number) => {
    const m = new THREE.Mesh(geo, branco);
    m.rotation.x = -Math.PI / 2;
    m.position.set(x, 0.06, z);
    mundo.add(m);
  };
  linha(new THREE.RingGeometry(915 - 6, 915 + 6, 160), 0, -332); // círculo central
  linha(new THREE.CircleGeometry(14, 32), 0, -332);
  linha(new THREE.PlaneGeometry(12, 6000), -2400, -332); // lateral
  linha(new THREE.PlaneGeometry(12, 6000), 2400, -332);
  linha(new THREE.PlaneGeometry(4812, 12), 0, -332); // linha do meio

  const sombraTex = texSombra();
  const sombra = (r: number) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(r * 3.2, r * 3.2), new THREE.MeshBasicMaterial({ map: sombraTex, transparent: true, depthWrite: false }));
    m.rotation.x = -Math.PI / 2;
    m.position.y = 0.1;
    return m;
  };

  const geoF = new THREE.SphereGeometry(RF, 64, 48);
  const matF = new THREE.MeshPhysicalMaterial({ map: texFutebol(), roughness: 0.38, metalness: 0, clearcoat: 0.6, clearcoatRoughness: 0.3 });
  const futebol = new THREE.Mesh(geoF, matF);
  futebol.position.set(0, RF, 0);
  const sF = sombra(RF);
  mundo.add(futebol, sF);

  // bola de tênis (Lua)
  const ruidoBump = canvasTex(256, 128, (c) => {
    const r = rnd(2);
    c.fillStyle = "#808080";
    c.fillRect(0, 0, 256, 128);
    for (let i = 0; i < 4000; i++) {
      c.fillStyle = `rgba(${r() < 0.5 ? 255 : 0},${r() < 0.5 ? 255 : 0},${r() < 0.5 ? 255 : 0},.25)`;
      c.fillRect(r() * 256, r() * 128, 1, 1);
    }
  });
  const tenis = new THREE.Mesh(new THREE.SphereGeometry(RT, 48, 36), new THREE.MeshStandardMaterial({ map: texTenis(), bumpMap: ruidoBump, bumpScale: 0.6, roughness: 0.95, metalness: 0 }));
  const tenisG = new THREE.Group();
  tenisG.add(tenis);
  const sT = sombra(RT);
  mundo.add(tenisG, sT);

  // marcas dos passos (pílulas ciano no chão, de lado a lado do caminho)
  const marcas = MARCAS.map((d, i) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(1, 0.3, 1), new THREE.MeshBasicMaterial({ color: i === MARCAS.length - 1 ? "#12d6ff" : "#8bd8ff", transparent: true, opacity: 0.95 }));
    m.position.set(0, 0.18, -d);
    mundo.add(m);
    return m;
  });
  // fita entre as bolas (revelação)
  const fita = new THREE.Mesh(new THREE.BoxGeometry(1, 0.3, 1), new THREE.MeshBasicMaterial({ color: "#12d6ff", transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false }));
  fita.position.y = 0.3;
  mundo.add(fita);

  // 30 bolas de futebol enfileiradas (a primeira é a Terra)
  const cadeia = Array.from({ length: 29 }, (_, i) => {
    const m = new THREE.Mesh(geoF, matF);
    m.position.set(0, RF, -(i + 1) * 22);
    const s = sombra(RF);
    s.position.set(0, 0.1, -(i + 1) * 22);
    mundo.add(m, s);
    return { m, s };
  });

  const sol = new THREE.DirectionalLight("#fff1dc", 3.0);
  sol.position.set(-600, 900, 500);
  const hemi = new THREE.HemisphereLight("#bcd4ff", "#254a2a", 0.9);
  raiz.add(sol, hemi);
  const halo = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), new THREE.MeshBasicMaterial({ color: "#eaff5a", transparent: true, opacity: 0.4, blending: THREE.AdditiveBlending, depthWrite: false }));
  mundo.add(halo);
  return { raiz, ambiente, halo, futebol, tenis, tenisG, sT, marcas, fita, cadeia, chao };
};
type Mundo = ReturnType<typeof construir>;

const T_CAD = (i: number) => 32.5 + i * (1.8 / 28);

const atualizar = (w: Mundo, t: number, dist: number) => {
  const s = S(t);
  const d0 = s - S0;
  w.tenisG.position.set(0, RT + Math.abs(Math.sin(((s - S0) / PASSO) * Math.PI)) * (t > 18 && t < 28.4 ? 2.2 : 0), -s);
  w.tenis.rotation.x = -(s - S0) / RT;
  w.sT.position.set(0, 0.1, -s);
  const hs = Math.max(0, dist * 0.006 - 2.5);
  w.halo.visible = hs > 0.5;
  w.halo.scale.setScalar(Math.max(hs, 0.01));
  w.halo.position.set(0, RT, -s);
  w.futebol.rotation.y = t * 0.12;
  const larg = Math.max(2.5, dist * 0.012);
  w.marcas.forEach((m, i) => {
    const d = MARCAS[i];
    const a = liso(s, d - 4, d + 2) * (t < 31.8 ? 1 : 1 - liso(t, 31.8, 32.4));
    m.visible = a > 0.01;
    m.scale.set(larg * 3.4 * a, 1, larg * 0.7);
    m.position.z = -d;
  });
  const fa = liso(t, 29.3, 30.4) * (1 - liso(t, 32.3, 32.9));
  w.fita.visible = fa > 0.01;
  w.fita.scale.set(larg * 0.6, 1, DIST * fa);
  w.fita.position.z = -(DIST * fa) / 2;
  w.cadeia.forEach((c, i) => {
    const a = liso(t, T_CAD(i), T_CAD(i) + 0.22);
    const pop = a > 0 ? 1 + 0.12 * Math.sin(a * Math.PI) : 0;
    c.m.visible = a > 0.01;
    c.m.scale.setScalar(Math.max(0.001, a * pop));
    c.m.position.y = RF + (1 - a) * 18;
    c.s.visible = a > 0.01;
    c.s.scale.setScalar(Math.max(0.001, a));
    c.m.rotation.y = i * 0.7;
  });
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
    c.addPass(new UnrealBloomPass(new THREE.Vector2(size.width / 2, size.height / 2), 0.25, 0.5, 0.97));
    c.addPass(new OutputPass());
    return c;
  }, [gl, scene, cam, size, w]);
  scene.environmentIntensity = 0.45;
  scene.background = new THREE.Color("#0c1a33");
  scene.fog = new THREE.Fog("#0c1a33", 2500, 14000);
  const e = camera(t);
  const pc = cam as THREE.PerspectiveCamera;
  const dist = e.p.distanceTo(e.l);
  pc.position.copy(e.p);
  pc.up.copy(e.up);
  pc.fov = e.fov;
  pc.near = Math.max(0.5, dist * 0.01);
  pc.far = 60000;
  pc.lookAt(e.l);
  pc.updateProjectionMatrix();
  atualizar(w, t, dist);
  useFrame(() => composer.render(), 1);
  return <primitive object={w.raiz} />;
};

const posD = (d: number, y: number): [number, number, number] => {
  const v = P(d, y, 0);
  return [v.x, v.y, v.z];
};
const ETIQUETAS: Et[] = [
  [3.6, 8.0, "TERRA", () => posD(0, 26)],
  [8.2, 11.0, "LUA", () => posD(S0, 14)],
  [19.0, 20.8, "1 passo", () => posD(75, 6)],
  [21.8, 23.4, "3 passos", () => posD(225, 6)],
  [23.8, 25.4, "6 passos", () => posD(450, 6)],
  [28.2, 29.6, "quase 9", () => posD(DIST, 14)],
];

const Video: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  const e = camera(t);
  const legendaTop = t > 29.2 && t < 31.8 ? 1480 : t > 31.8 && t < 38 ? 1300 : 1245;
  return (
    <AbsoluteFill style={{ background: "#0c1a33" }}>
      <ThreeCanvas width={width} height={height} style={{ position: "absolute" }} gl={{ antialias: true }}>
        <Cena3D t={t} />
      </ThreeCanvas>
      <Capa t={t} ate={3.4} a="TERRA = BOLA DE FUTEBOL" b="ONDE ESTÁ A LUA?" />
      <Etiqueta t={t} lista={ETIQUETAS} cam={e} />
      <Numero t={t} de={29.4} ate={31.7} valor="6,6 m" unidade="seis metros e meio" />
      <Numero t={t} de={32.4} ate={35.2} valor="30 bolas" unidade="de futebol enfileiradas" />
      <Numero t={t} de={35.4} ate={38.4} valor="30 Terras" unidade="de distância até a Lua" />
      <Assinatura t={t} de={40.8} a="E O" b="SOL?" />
      <Legenda t={t} fps={fps} blocos={blocos} top={legendaTop} />
      <Escuro t={t} cortes={[]} fim={DURACAO} />
      <Audio src={staticFile("sons.wav")} volume={0.55} />
      <Audio src={staticFile("musica.wav")} volume={1} />
      <Audio src={staticFile("narracao.wav")} />
    </AbsoluteFill>
  );
};

export const RemotionRoot: React.FC = () => <Composition id="Video" component={Video} durationInFrames={Math.round(DURACAO * 30)} fps={30} width={1080} height={1920} />;
