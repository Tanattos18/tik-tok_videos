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
import { construirMundo } from "../ep4/mundo";
import { CASA, F } from "../ep4/tempo";
import { Palavra } from "./Marca";

const BALOO = loadFont("normal", { weights: ["800"], subsets: ["latin"] }).fontFamily;
const T = F("miguel", 6); // casa pronta, com porta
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
  scene.fog = useMemo(() => new THREE.FogExp2(new THREE.Color(0.5, 0.68, 0.98), 0.0028), []);
  const cam = camera as THREE.PerspectiveCamera;
  cam.position.set(CASA.x + 1.2, 6.4, 12.5);
  cam.lookAt(CASA.x + 1.2, 6.6, -2);
  cam.fov = 44;
  cam.updateProjectionMatrix();
  w.atualizar(T, camera);
  const { lumi, eloa, miguel, caminhao, fagulhas } = w.extras;
  caminhao.visible = false;
  fagulhas.visible = false;
  lumi.raiz.position.set(CASA.x + 5.3, 4, 3);
  lumi.raiz.rotation.y = -0.3;
  lumi.aplicar({ ...POSE, t: T, boca: 0.7, aceno: 1, alegria: 1, olhaX: -0.4, palmas: 0 });
  eloa.raiz.position.set(CASA.x + 1.2, 4, 4.2);
  eloa.raiz.rotation.y = 0.05;
  eloa.aplicar({ ...POSE, t: T, boca: 0.8, aceno: 0, alegria: 1, olhaX: 0, toc: 1 });
  miguel.raiz.position.set(CASA.x - 1.3, 4, 2.6);
  miguel.raiz.rotation.y = 0.35;
  miguel.aplicar({ ...POSE, t: T, boca: 0.15, aceno: 0.8, alegria: 0.6, triste: 0, medo: 0.2, olhaX: 0.5 });
  useFrame(() => composer.render(), 1);
  return <primitive object={w.raiz} />;
};

export const CapaEp4 = () => (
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
      <div style={{ fontSize: 138, color: "#ffffff" }}>Toc, toc!</div>
      <div style={{ fontSize: 160, color: "#ffd21f" }}>Quem chegou?</div>
    </div>
  </AbsoluteFill>
);
