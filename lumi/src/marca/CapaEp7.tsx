import { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useFrame, useThree } from "@react-three/fiber";
import { loadFont } from "@remotion/google-fonts/Baloo2";
import { construirMundo } from "../ep7/mundo";
import { compositor3d } from "../turma/visual3d";
import { C, HORTA } from "../ep7/tempo";
import { Palavra } from "./Marca";

const BALOO = loadFont("normal", { weights: ["800"], subsets: ["latin"] }).fontFamily;
const T = C("colheita").de + 8; // horta cheia de cores
const POSE = { fase: 0, andar: 0, danca: 0, batida: 0, fala: 0, ergue: 0, piscar: 0, medo: 0, triste: 0, pitch: 0, olhaY: 0, luz: 0, salto: 0 };

const Cena = () => {
  const { gl, scene, camera, size } = useThree();
  const w = useMemo(() => construirMundo(), []);
  const composer = useMemo(() => compositor3d(gl, scene, camera, size), [gl, scene, camera, size]);
  scene.fog = useMemo(() => new THREE.FogExp2(new THREE.Color(0.5, 0.68, 0.98), 0.0028), []);
  const cam = camera as THREE.PerspectiveCamera;
  cam.position.set(HORTA.x + 0.5, 8.2, HORTA.z + 9.5);
  cam.lookAt(HORTA.x + 0.5, 5.6, HORTA.z - 2);
  cam.fov = 44;
  cam.updateProjectionMatrix();
  w.atualizar(T, camera);
  const { lumi, eloa, miguel, confete, fagulhas } = w.extras;
  confete.visible = false;
  fagulhas.visible = false;
  lumi.raiz.position.set(HORTA.x + 1.6, 4, HORTA.z - 2.2);
  lumi.raiz.rotation.set(0, 0, 0);
  lumi.aplicar({ ...POSE, t: T, boca: 0.8, aceno: 0, alegria: 1, olhaX: 0, maos: 1 });
  eloa.raiz.position.set(HORTA.x - 1.6, 4, HORTA.z - 2.2);
  eloa.raiz.rotation.set(0, 0.3, 0);
  eloa.aplicar({ ...POSE, t: T, boca: 0.7, aceno: 1, alegria: 1, olhaX: 0.3 });
  miguel.raiz.position.set(HORTA.x + 4.9, 4, HORTA.z - 2.4);
  miguel.raiz.rotation.set(0, -0.3, 0);
  miguel.aplicar({ ...POSE, t: T, boca: 0.6, aceno: 0, alegria: 1, olhaX: -0.3, palmas: 1 });
  useFrame(() => composer.render(), 1);
  return <primitive object={w.raiz} />;
};

export const CapaEp7 = () => (
  <AbsoluteFill>
    <AbsoluteFill style={{ filter: "saturate(1.32) contrast(1.1)" }}>
      <ThreeCanvas width={1920} height={1080} camera={{ fov: 44, near: 0.1, far: 1300 }} gl={{ antialias: true }} shadows>
        <Cena />
      </ThreeCanvas>
    </AbsoluteFill>
    <AbsoluteFill style={{ background: "linear-gradient(0deg, rgba(20,14,90,.6) 0%, rgba(20,14,90,.1) 30%, rgba(20,14,90,0) 42%)" }} />
    <div style={{ position: "absolute", left: 56, top: 44 }}>
      <Palavra texto="LUMI" cores={["#ff5a4a", "#ffc928", "#3fdc66", "#46a6ff"]} tam={24} />
    </div>
    <div style={{ position: "absolute", left: 50, bottom: 34, transform: "rotate(-3deg)", transformOrigin: "left bottom", fontFamily: BALOO, fontWeight: 800, lineHeight: 0.9, WebkitTextStroke: "16px #1a0f5c", paintOrder: "stroke fill", textShadow: "0 13px 0 #1a0f5c" }}>
      <div style={{ fontSize: 132, color: "#ffffff" }}>Olha o que</div>
      <div style={{ fontSize: 190, color: "#ffd21f" }}>nasceu!</div>
    </div>
  </AbsoluteFill>
);
