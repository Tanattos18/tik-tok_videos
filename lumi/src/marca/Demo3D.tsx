import { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useFrame, useThree } from "@react-three/fiber";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { aplicarVisual3d, compositor3d, focar } from "../turma/visual3d";
import { loadFont } from "@remotion/google-fonts/Baloo2";
import { construirMundo } from "../ep4/mundo";
import { CASA, F } from "../ep4/tempo";

// Demonstração lado a lado: visual atual x visual com sombras, oclusão, blocos arredondados, luz quente e desfoque
const BALOO = loadFont("normal", { weights: ["800"], subsets: ["latin"] }).fontFamily;
const T = F("miguel", 7) + 0.6;
const POS = new THREE.Vector3(CASA.x + 1.4, 6.2, 9.5);
const ALVO = new THREE.Vector3(CASA.x + 0.6, 5.6, 0);

const Cena = ({ melhor }: { melhor: boolean }) => {
  const { gl, scene, camera, size } = useThree();
  const w = useMemo(() => {
    const w = construirMundo();
    if (melhor) aplicarVisual3d(w.raiz, { alvo: [CASA.x, 4, 0], sol: [CASA.x - 20, 30, 16] });
    return w;
  }, [melhor]);
  const composer = useMemo(() => {
    if (melhor) return compositor3d(gl, scene, camera, size);
    const c = new EffectComposer(gl);
    c.setPixelRatio(1);
    c.setSize(size.width, size.height);
    c.addPass(new RenderPass(scene, camera));
    c.addPass(new UnrealBloomPass(new THREE.Vector2(size.width / 2, size.height / 2), 0.32, 0.5, 1.15));
    c.addPass(new OutputPass());
    return c;
  }, [gl, scene, camera, size.width, size.height, melhor]);
  if (melhor) focar(composer, POS.distanceTo(ALVO));
  scene.fog = useMemo(() => new THREE.FogExp2(melhor ? new THREE.Color(0.62, 0.74, 0.95) : new THREE.Color(0.5, 0.68, 0.98), melhor ? 0.0055 : 0.0028), [melhor]);
  const cam = camera as THREE.PerspectiveCamera;
  cam.position.copy(POS);
  cam.lookAt(ALVO);
  cam.fov = 40;
  cam.updateProjectionMatrix();
  w.atualizar(T, camera);
  w.extras.caminhao.visible = false;
  if (melhor) {
    gl.toneMappingExposure = 1.05;
  }
  useFrame(() => composer.render(), 1);
  return <primitive object={w.raiz} />;
};

const Rotulo = ({ texto }: { texto: string }) => (
  <div style={{ position: "absolute", left: 40, top: 30, padding: "10px 26px", borderRadius: 40, background: "rgba(20,14,70,.75)", fontFamily: BALOO, fontWeight: 800, fontSize: 52, color: "#fff" }}>{texto}</div>
);

export const DemoAntes = () => (
  <AbsoluteFill>
    <ThreeCanvas width={1920} height={1080} camera={{ fov: 40, near: 0.1, far: 1300 }} gl={{ antialias: true }}>
      <Cena melhor={false} />
    </ThreeCanvas>
    <Rotulo texto="Atual" />
  </AbsoluteFill>
);
export const DemoDepois = () => (
  <AbsoluteFill>
    <ThreeCanvas width={1920} height={1080} camera={{ fov: 40, near: 0.1, far: 1300 }} gl={{ antialias: true }} shadows>
      <Cena melhor />
    </ThreeCanvas>
    <Rotulo texto="Com as melhorias" />
  </AbsoluteFill>
);
