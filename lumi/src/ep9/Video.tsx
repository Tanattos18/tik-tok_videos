import { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, Html5Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useFrame, useThree } from "@react-three/fiber";
import { distanciaFoco, posicionarCamera } from "./camera";
import { compositor3d, focar } from "../turma/visual3d";
import { construirMundo } from "./mundo";
import { C, DUR, F, FA, MF } from "./tempo";
import { Interface } from "./ui";

export const DURACAO_EP9 = DUR;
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
  const n = 0;
  if (f) f.color.setRGB(0.5 - 0.3 * n, 0.68 - 0.44 * n, 0.98 - 0.66 * n);
  posicionarCamera(camera as THREE.PerspectiveCamera, t);
  focar(composer, distanciaFoco);
  w.atualizar(t, camera);
  useFrame(() => composer.render(), 1);
  return <primitive object={w.raiz} />;
};

export const Video = () => {
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: "#7fb6f5" }}>
      <ThreeCanvas width={width} height={height} camera={{ fov: 38, near: 0.1, far: 1300, position: [0, 8, 30] }} gl={{ antialias: true }} shadows>
        <Mundo />
      </ThreeCanvas>
      <Interface />
      <Html5Audio src={staticFile("ep9.wav")} />
    </AbsoluteFill>
  );
};

// 4 Shorts do episódio (9:16): a mesma cena deslocada no tempo; a câmera abre o campo na vertical
export const SHORTS_EP9 = [
  { id: "Refrao", de: C(MF).de, ate: C(MF).de + 42 },
  { id: "Tentativas", de: F("tentativas", 0) - 0.4, ate: FA("tentativas", 5) + 1 },
  { id: "Triangulo", de: F("juntos", 0) - 0.4, ate: FA("juntos", 4) + 1 },
  { id: "Ingles", de: F("juntos", 5) - 0.4, ate: FA("juntos", 14) + 1 },
];
export const ShortEp9 = ({ de }: { de: number }) => (
  <Sequence from={-Math.round(de * FPS)}>
    <Video />
  </Sequence>
);
