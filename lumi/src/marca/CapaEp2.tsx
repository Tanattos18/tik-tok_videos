import { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useFrame, useThree } from "@react-three/fiber";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { loadFont } from "@remotion/google-fonts/Baloo2";
import { construirMundo } from "../ep2/mundo";
import { F, TOPO_X, TOPO_Y } from "../ep2/tempo";
import { Palavra } from "./Marca";

const BALOO = loadFont("normal", { weights: ["800"], subsets: ["latin"] }).fontFamily;
const T = F("busca", 3); // céu limpo, arco-íris já com os buracos
const Y = TOPO_Y;
const VOAM: [number, number, number, number][] = [[-12.2, 6.6, -1, 1.25], [-2.6, 8.7, -2, 1.15], [-13.2, 3.4, -1, 1.15], [2, 7.2, -2, 1.1], [-0.6, 5.8, -3, 1.15]];

const Cena = () => {
  const { gl, scene, camera, size } = useThree();
  const w = useMemo(() => construirMundo(), []);
  const composer = useMemo(() => {
    const c = new EffectComposer(gl);
    c.setPixelRatio(1);
    c.setSize(size.width, size.height);
    c.addPass(new RenderPass(scene, camera));
    c.addPass(new UnrealBloomPass(new THREE.Vector2(size.width / 2, size.height / 2), 0.28, 0.5, 1.15));
    c.addPass(new OutputPass());
    return c;
  }, [gl, scene, camera, size.width, size.height]);
  scene.fog = useMemo(() => new THREE.FogExp2(new THREE.Color(0.5, 0.68, 0.98), 0.0028), []);
  const cam = camera as THREE.PerspectiveCamera;
  cam.position.set(TOPO_X - 2, Y + 2.2, 15);
  cam.lookAt(TOPO_X - 4.6, Y + 4.7, 0);
  cam.fov = 40;
  cam.updateProjectionMatrix();
  w.atualizar(T, camera);
  const { pista, fagulhas, torre, lumiA, bubuA, blocos } = w.extras;
  pista.visible = false;
  fagulhas.visible = false;
  torre.forEach((b) => { b.visible = false; });
  // Lumi no chão, apontando para o alto
  lumiA.raiz.position.set(TOPO_X - 0.6, Y, 2);
  lumiA.raiz.rotation.y = -0.36;
  lumiA.aplicar({ t: T, fase: 0, andar: 0, danca: 0, batida: 0, fala: 0, boca: 0.6, ergue: 0, aceno: 1, piscar: 0, medo: 0, triste: 0, alegria: 1, pitch: -0.14, olhaX: -0.9, olhaY: 0.7, luz: 0, salto: 0 });
  // Bubu no meio do pulão
  bubuA.raiz.visible = true;
  bubuA.raiz.position.set(TOPO_X - 6.2, Y + 2.8, 2.2);
  bubuA.raiz.rotation.set(0, 0.14, 0.08);
  bubuA.raiz.scale.setScalar(1.55);
  bubuA.aplicar({ t: T, boca: 0.5, piscar: 0, encolhido: 0, triste: 0, alegria: 1, estica: 0.65, danca: 0, batida: 0, olhaX: 0 });
  // Blocos coloridos voando
  blocos.forEach((g, i) => {
    const [dx, dy, dz, s] = VOAM[i];
    g.visible = true;
    g.position.set(TOPO_X + dx, Y + dy, dz);
    g.rotation.set(0.5 + i, 0.7 + i * 1.3, 0.2 * i);
    g.scale.setScalar(s);
  });
  useFrame(() => composer.render(), 1);
  return <primitive object={w.raiz} />;
};

const Brilho = ({ x, y, t, c }: { x: number; y: number; t: number; c: string }) => (
  <div style={{ position: "absolute", left: x, top: y, width: t, height: t, background: c, clipPath: "polygon(50% 0,60% 40%,100% 50%,60% 60%,50% 100%,40% 60%,0 50%,40% 40%)", filter: `drop-shadow(0 0 ${t * 0.15}px #ffffff)` }} />
);

export const CapaEp2 = () => (
  <AbsoluteFill>
    <AbsoluteFill style={{ filter: "saturate(1.42) contrast(1.13)" }}>
      <ThreeCanvas width={1920} height={1080} camera={{ fov: 40, near: 0.1, far: 1300 }} gl={{ antialias: true }}>
        <Cena />
      </ThreeCanvas>
    </AbsoluteFill>
    <AbsoluteFill style={{ background: "linear-gradient(0deg, rgba(20,14,90,.62) 0%, rgba(20,14,90,.1) 30%, rgba(20,14,90,0) 45%), radial-gradient(ellipse at 55% 45%, rgba(0,0,0,0) 68%, rgba(20,14,90,.3) 100%)" }} />
    <Brilho x={1660} y={110} t={90} c="#fff6b8" />
    <Brilho x={700} y={120} t={60} c="#ffffff" />
    <Brilho x={140} y={430} t={60} c="#fff6b8" />
    <div style={{ position: "absolute", left: 56, top: 44 }}>
      <Palavra texto="LUMI" cores={["#ff5a4a", "#ffc928", "#3fdc66", "#46a6ff"]} tam={24} />
    </div>
    <div style={{ position: "absolute", left: 50, bottom: 34, transform: "rotate(-3deg)", transformOrigin: "left bottom", fontFamily: BALOO, fontWeight: 800, lineHeight: 0.9, WebkitTextStroke: "16px #1a0f5c", paintOrder: "stroke fill", textShadow: "0 13px 0 #1a0f5c" }}>
      <div style={{ fontSize: 138, color: "#ffffff" }}>O arco-íris</div>
      <div style={{ fontSize: 196, color: "#ffd21f" }}>quebrou!</div>
    </div>
  </AbsoluteFill>
);
