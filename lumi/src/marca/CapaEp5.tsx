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
import { construirMundo } from "../ep5/mundo";
import { CENTRO, F } from "../ep5/tempo";
import { Palavra } from "./Marca";

const BALOO = loadFont("normal", { weights: ["800"], subsets: ["latin"] }).fontFamily;
const T = F("convite", 0) + 1; // antes da brincadeira, céu limpo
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
  cam.position.set(CENTRO + 0.6, 6.2, 12.5);
  cam.lookAt(CENTRO + 0.6, 6.6, -2);
  cam.fov = 44;
  cam.updateProjectionMatrix();
  w.atualizar(T, camera);
  const { lumi, eloa, miguel, bubu, fagulhas, pista } = w.extras;
  fagulhas.visible = false;
  pista.visible = false;
  // Estátuas engraçadas: Lumi num pé só, Miguel com os braços para cima, Eloá fazendo careta, Bubu congelado no ar
  lumi.raiz.position.set(CENTRO + 0.6, 4, 3.2);
  lumi.raiz.rotation.y = -0.15;
  lumi.aplicar({ ...POSE, t: T, danca: 1, batida: 0.25, boca: 0, aceno: 0, alegria: 1, olhaX: 0, pe: 1 });
  miguel.raiz.position.set(CENTRO + 4.6, 4, 2.4);
  miguel.raiz.rotation.y = -0.35;
  miguel.aplicar({ ...POSE, t: T, boca: 0.5, aceno: 0, alegria: 1, olhaX: -0.4, maos: 1 });
  eloa.raiz.position.set(CENTRO - 3.4, 4, 3.6);
  eloa.raiz.rotation.y = 0.3;
  eloa.aplicar({ ...POSE, t: T, boca: 0, aceno: 0, alegria: 0, olhaX: 0.3, careta: 1 });
  bubu.raiz.visible = true;
  bubu.raiz.position.set(CENTRO + 7.2, 8.1, -1.5);
  bubu.raiz.rotation.set(0, -0.4, -0.2);
  bubu.aplicar({ t: T, boca: 0.4, piscar: 0, encolhido: 0, triste: 0, alegria: 1, estica: 1, danca: 0, batida: 0, olhaX: 0 });
  useFrame(() => composer.render(), 1);
  return <primitive object={w.raiz} />;
};

export const CapaEp5 = () => (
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
      <div style={{ fontSize: 132, color: "#ffffff" }}>Ninguém</div>
      <div style={{ fontSize: 190, color: "#ffd21f" }}>se mexe!</div>
    </div>
  </AbsoluteFill>
);
