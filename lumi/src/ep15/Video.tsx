import { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, Html5Audio, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useFrame, useThree } from "@react-three/fiber";
import { distanciaFoco, posicionarCamera } from "./camera";
import { compositor3d, focar } from "../turma/visual3d";
import { construirMundo } from "./mundo";
import { DUR, lugar, tempestade } from "./tempo";
import { Interface } from "./ui";

export const DURACAO_EP15 = DUR;
const FPS = 30;

const Mundo = () => {
  const t = useCurrentFrame() / FPS;
  const { gl, scene, camera, size } = useThree();
  const w = useMemo(() => construirMundo(), []);
  const composer = useMemo(() => compositor3d(gl, scene, camera, size), [gl, scene, camera, size]);
  useLayoutEffect(() => {
    scene.fog = new THREE.FogExp2(0xbcd8f5, 0.0045);
  }, [scene]);
  const f = scene.fog as THREE.FogExp2 | null;
  // Porto/praia: névoa clara (cinza na tempestade); fundo do mar: azul fechado
  const lg = lugar(t), tp = tempestade(t);
  if (f) {
    if (lg === "sup") { f.color.setRGB(0.8 - 0.3 * tp, 0.9 - 0.34 * tp, 1 - 0.36 * tp); f.density = 0.0016 + 0.0034 * tp; }
    else if (lg === "fundo") { f.color.setRGB(0.04, 0.3, 0.52); f.density = 0.0105; }
    else { f.color.setRGB(0.5, 0.68, 0.98); f.density = 0.0045; }
  }
  posicionarCamera(camera as THREE.PerspectiveCamera, t);
  focar(composer, distanciaFoco);
  w.atualizar(t, camera);
  useFrame(() => composer.render(), 1);
  return <primitive object={w.raiz} />;
};

// EP 15 (Lumi na Bíblia): só o episódio longo 16:9
export const Video = () => {
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: "#7fb6f5" }}>
      <ThreeCanvas width={width} height={height} camera={{ fov: 38, near: 0.1, far: 1300, position: [0, 8, 30] }} gl={{ antialias: true }} shadows>
        <Mundo />
      </ThreeCanvas>
      <Interface />
      <Html5Audio src={staticFile("ep15.wav")} />
    </AbsoluteFill>
  );
};
