import { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, Html5Audio, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useFrame, useThree } from "@react-three/fiber";
import { distanciaFoco, posicionarCamera } from "./camera";
import { compositor3d, focar } from "../turma/visual3d";
import { centralizar } from "../turma/enquadrar";
import { construirMundo } from "./mundo";
import { DUR, chuva, claridade, naBiblia } from "./tempo";
import { Interface } from "./ui";

export const DURACAO_EP24 = DUR;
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
  // No mar: névoa escura na tempestade e azul-clara no mar calmo
  const bib = naBiblia(t);
  if (f) {
    const ch = chuva(t);
    if (bib) { const c = claridade(t); f.color.setRGB(0.02 + 0.46 * c, 0.03 + 0.64 * c, 0.1 + 0.86 * c); f.density = 0.0018 + 0.0012 * c + 0.0035 * ch; }
    else { f.color.setRGB(0.5 - 0.27 * ch, 0.68 - 0.3 * ch, 0.98 - 0.3 * ch); f.density = 0.0045 + 0.002 * ch; }
  }
  posicionarCamera(camera as THREE.PerspectiveCamera, t);
  w.atualizar(t, camera);
  // personagens sempre no centro da tela; o desfoque foca neles
  const d = centralizar(camera as THREE.PerspectiveCamera, w.personagens, distanciaFoco);
  focar(composer, d ?? distanciaFoco);
  useFrame(() => composer.render(), 1);
  return <primitive object={w.raiz} />;
};

// EP 24 (Lumi na Bíblia): só o episódio longo 16:9
export const Video = () => {
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: "#7fb6f5" }}>
      <ThreeCanvas width={width} height={height} camera={{ fov: 38, near: 0.1, far: 1300, position: [0, 8, 30] }} gl={{ antialias: true }} shadows>
        <Mundo />
      </ThreeCanvas>
      <Interface />
      <Html5Audio src={staticFile("ep24.wav")} />
    </AbsoluteFill>
  );
};
