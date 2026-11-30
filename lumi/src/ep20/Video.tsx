import { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, Html5Audio, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useFrame, useThree } from "@react-three/fiber";
import { distanciaFoco, posicionarCamera } from "./camera";
import { compositor3d, focar } from "../turma/visual3d";
import { centralizar } from "../turma/enquadrar";
import { construirMundo } from "./mundo";
import { DUR, naBiblia } from "./tempo";
import { Interface } from "./ui";

export const DURACAO_EP20 = DUR;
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
  // Em Belém: névoa azul-escura de noite
  const bib = naBiblia(t);
  if (f) {
    if (bib) { f.color.setRGB(0.03, 0.05, 0.16); f.density = 0.0018; }
    else { f.color.setRGB(0.5, 0.68, 0.98); f.density = 0.0045; }
  }
  posicionarCamera(camera as THREE.PerspectiveCamera, t);
  w.atualizar(t, camera);
  // personagens sempre no centro da tela; o desfoque foca neles
  const d = centralizar(camera as THREE.PerspectiveCamera, w.personagens, distanciaFoco);
  focar(composer, d ?? distanciaFoco);
  useFrame(() => composer.render(), 1);
  return <primitive object={w.raiz} />;
};

// EP 20 (Lumi na Bíblia): só o episódio longo 16:9
export const Video = () => {
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: "#7fb6f5" }}>
      <ThreeCanvas width={width} height={height} camera={{ fov: 38, near: 0.1, far: 1300, position: [0, 8, 30] }} gl={{ antialias: true }} shadows>
        <Mundo />
      </ThreeCanvas>
      <Interface />
      <Html5Audio src={staticFile("ep20.wav")} />
    </AbsoluteFill>
  );
};
