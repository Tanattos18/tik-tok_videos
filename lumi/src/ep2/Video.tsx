import { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, Html5Audio, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useFrame, useThree } from "@react-three/fiber";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { posicionarCamera } from "./camera";
import { construirMundo } from "./mundo";
import { DUR, nublado } from "./tempo";
import { Interface } from "./ui";

export const DURACAO_EP2 = DUR;
const FPS = 30;

const Mundo = () => {
  const t = useCurrentFrame() / FPS;
  const { gl, scene, camera, size } = useThree();
  const w = useMemo(() => construirMundo(), []);
  const composer = useMemo(() => {
    const c = new EffectComposer(gl);
    c.setPixelRatio(1);
    c.setSize(size.width, size.height);
    c.addPass(new RenderPass(scene, camera));
    c.addPass(new UnrealBloomPass(new THREE.Vector2(size.width / 2, size.height / 2), 0.32, 0.5, 1.15));
    c.addPass(new OutputPass());
    return c;
  }, [gl, scene, camera, size.width, size.height]);
  useLayoutEffect(() => {
    scene.fog = new THREE.FogExp2(0xbcd8f5, 0.0028);
  }, [scene]);
  const f = scene.fog as THREE.FogExp2 | null;
  const n = nublado(t);
  if (f) f.color.setRGB(0.5 - 0.3 * n, 0.68 - 0.44 * n, 0.98 - 0.66 * n);
  posicionarCamera(camera as THREE.PerspectiveCamera, t);
  w.atualizar(t, camera);
  useFrame(() => composer.render(), 1);
  return <primitive object={w.raiz} />;
};

export const Video = () => {
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: "#7fb6f5" }}>
      <ThreeCanvas width={width} height={height} camera={{ fov: 38, near: 0.1, far: 1300, position: [0, 8, 30] }} gl={{ antialias: true }}>
        <Mundo />
      </ThreeCanvas>
      <Interface />
      <Html5Audio src={staticFile("ep2.wav")} />
    </AbsoluteFill>
  );
};
