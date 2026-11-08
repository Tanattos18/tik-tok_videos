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
import { construirMundo } from "../ep6/mundo";
import { ACAMP, F } from "../ep6/tempo";
import { Palavra } from "./Marca";

const BALOO = loadFont("normal", { weights: ["800"], subsets: ["latin"] }).fontFamily;
const T = F("medo", 10); // vagalumes em volta da turma
const POSE = { fase: 0, andar: 0, danca: 0, batida: 0, fala: 0, ergue: 0, piscar: 0, medo: 0, triste: 0, pitch: 0, olhaY: 0, luz: 0, salto: 0 };

const Cena = () => {
  const { gl, scene, camera, size } = useThree();
  const w = useMemo(() => construirMundo(), []);
  const composer = useMemo(() => {
    const c = new EffectComposer(gl);
    c.setPixelRatio(1);
    c.setSize(size.width, size.height);
    c.addPass(new RenderPass(scene, camera));
    c.addPass(new UnrealBloomPass(new THREE.Vector2(size.width / 2, size.height / 2), 0.3, 0.5, 1.15));
    c.addPass(new OutputPass());
    return c;
  }, [gl, scene, camera, size.width, size.height]);
  scene.fog = useMemo(() => new THREE.FogExp2(new THREE.Color(0.09, 0.08, 0.26), 0.006), []);
  const cam = camera as THREE.PerspectiveCamera;
  cam.position.set(ACAMP.x + 0.4, 6.3, 11.5);
  cam.lookAt(ACAMP.x + 0.4, 7.2, -2);
  cam.fov = 46;
  cam.updateProjectionMatrix();
  w.atualizar(T, camera);
  const { lumi, eloa, miguel } = w.extras;
  lumi.raiz.position.set(ACAMP.x + 0.4, 4, 2.4);
  lumi.raiz.rotation.set(0, 0, 0);
  lumi.aplicar({ ...POSE, t: T, boca: 0.5, aceno: 0, alegria: 1, olhaX: 0, ergue: 1, luz: 1.2, olhaY: 0.6, pitch: -0.15 });
  eloa.raiz.position.set(ACAMP.x - 3, 4, 2);
  eloa.raiz.rotation.set(0, 0.35, 0);
  eloa.aplicar({ ...POSE, t: T, boca: 0.7, aceno: 0, alegria: 1, olhaX: 0.4, olhaY: 0.6, pitch: -0.15 });
  miguel.raiz.position.set(ACAMP.x + 3.6, 4, 2);
  miguel.raiz.rotation.set(0, -0.35, 0);
  miguel.aplicar({ ...POSE, t: T, boca: 0.8, aceno: 0, alegria: 1, olhaX: -0.4, olhaY: 0.6, pitch: -0.15 });
  useFrame(() => composer.render(), 1);
  return <primitive object={w.raiz} />;
};

export const CapaEp6 = () => (
  <AbsoluteFill>
    <AbsoluteFill style={{ filter: "saturate(1.32) contrast(1.1)" }}>
      <ThreeCanvas width={1920} height={1080} camera={{ fov: 44, near: 0.1, far: 1300 }} gl={{ antialias: true }}>
        <Cena />
      </ThreeCanvas>
    </AbsoluteFill>
    <AbsoluteFill style={{ background: "linear-gradient(0deg, rgba(20,14,90,.6) 0%, rgba(20,14,90,.1) 30%, rgba(20,14,90,0) 42%)" }} />
    <div style={{ position: "absolute", left: 56, top: 44 }}>
      <Palavra texto="LUMI" cores={["#ff5a4a", "#ffc928", "#3fdc66", "#46a6ff"]} tam={24} />
    </div>
    <div style={{ position: "absolute", left: 50, bottom: 34, transform: "rotate(-3deg)", transformOrigin: "left bottom", fontFamily: BALOO, fontWeight: 800, lineHeight: 0.9, WebkitTextStroke: "16px #1a0f5c", paintOrder: "stroke fill", textShadow: "0 13px 0 #1a0f5c" }}>
      <div style={{ fontSize: 120, color: "#ffffff" }}>Quem tem medo</div>
      <div style={{ fontSize: 190, color: "#ffd21f" }}>do escuro?</div>
    </div>
  </AbsoluteFill>
);
