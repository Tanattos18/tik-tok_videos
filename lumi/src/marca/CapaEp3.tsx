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
import { construirMundo } from "../ep3/mundo";
import { F } from "../ep3/tempo";
import { Palavra } from "./Marca";

const BALOO = loadFont("normal", { weights: ["800"], subsets: ["latin"] }).fontFamily;
const T = F("ideia", 0); // antes da festa: céu limpo, sem blocos soltos
const Y = 4;
const LINHAS = 11;
const DX = -33; // trecho plano do mundo
const BASE_X = 10 + DX;
const topoX = (i: number) => BASE_X + i * i * 0.036;
const VOAM: [number, number, number, number][] = [[20 + DX, 15.6, -2, 1.05], [5.6 + DX, 14.8, -2, 1], [24 + DX, 11.6, -1, 0.95], [3.2 + DX, 10.6, -2, 0.95]];

const Cena = () => {
  const { gl, scene, camera, size } = useThree();
  const w = useMemo(() => construirMundo(), []);
  const composer = useMemo(() => {
    const c = new EffectComposer(gl);
    c.setPixelRatio(1);
    c.setSize(size.width, size.height);
    c.addPass(new RenderPass(scene, camera));
    c.addPass(new UnrealBloomPass(new THREE.Vector2(size.width / 2, size.height / 2), 0.3, 0.5, 1.1));
    c.addPass(new OutputPass());
    return c;
  }, [gl, scene, camera, size.width, size.height]);
  scene.fog = useMemo(() => new THREE.FogExp2(new THREE.Color(0.86, 0.5, 0.46), 0.0036), []);
  const cam = camera as THREE.PerspectiveCamera;
  cam.position.set(13 + DX, 6.4, 17);
  cam.lookAt(13 + DX, 10.2, -2);
  cam.fov = 50;
  cam.updateProjectionMatrix();
  w.atualizar(T, camera);
  const { pista, fagulhas, lumi, bubu, tuca, torre, noCorpo, blocoBubu } = w.extras;
  pista.visible = false;
  fagulhas.visible = false;
  // Torre tortinha, quase caindo
  const d = new THREE.Object3D();
  for (let i = 0; i < torre.count; i++) {
    if (i < LINHAS) {
      d.position.set(topoX(i), Y + i + 0.5, -4);
      d.rotation.set(0, 0, -i * 0.042);
      d.scale.set(3.2, 1.02, 3.2);
    } else d.scale.setScalar(0);
    d.updateMatrix();
    torre.setMatrixAt(i, d.matrix);
  }
  torre.instanceMatrix.needsUpdate = true;
  // Bubu lá em cima, assustado
  bubu.raiz.visible = true;
  bubu.raiz.position.set(topoX(LINHAS) + 0.2, Y + LINHAS + 0.35, -3.2);
  bubu.raiz.rotation.set(0, 0.1, -0.34);
  bubu.raiz.scale.setScalar(1.5);
  bubu.aplicar({ t: T, boca: 0.72, piscar: 0, encolhido: 0, triste: 0, alegria: 1, estica: 0.55, danca: 0, batida: 0, olhaX: 0 });
  // Tuca e Lumi embaixo
  tuca.raiz.visible = true;
  tuca.raiz.position.set(12.6 + DX, Y, 3.4);
  tuca.raiz.rotation.y = 0.05;
  tuca.raiz.scale.setScalar(1.55);
  tuca.aplicar({ t: T, fase: 0, andar: 0, boca: 0.75, piscar: 0, triste: 0, alegria: 1, danca: 0, batida: 0, olhaX: 0 });
  lumi.raiz.position.set(19.2 + DX, Y, 3.4);
  lumi.raiz.rotation.y = -0.34;
  lumi.aplicar({ t: T, fase: 0, andar: 0, danca: 0, batida: 0, fala: 0, boca: 0.72, ergue: 0, aceno: 1, piscar: 0, medo: 0.5, triste: 0, alegria: 0.6, pitch: -0.25, olhaX: -0.8, olhaY: 0.8, luz: 0, salto: 0 });
  // Blocos caindo
  [...noCorpo, blocoBubu].forEach((b, i) => {
    const [x, y, z, s] = VOAM[i];
    b.visible = true;
    b.position.set(x, y, z);
    b.rotation.set(0.5 + i, 0.7 + i, 0.3 * i);
    b.scale.setScalar(s);
  });
  useFrame(() => composer.render(), 1);
  return <primitive object={w.raiz} />;
};

export const CapaEp3 = () => (
  <AbsoluteFill>
    <AbsoluteFill style={{ filter: "saturate(1.32) contrast(1.1)" }}>
      <ThreeCanvas width={1920} height={1080} camera={{ fov: 50, near: 0.1, far: 1300 }} gl={{ antialias: true }}>
        <Cena />
      </ThreeCanvas>
    </AbsoluteFill>
    <AbsoluteFill style={{ background: "linear-gradient(0deg, rgba(40,10,70,.62) 0%, rgba(40,10,70,.1) 30%, rgba(40,10,70,0) 42%)" }} />
    <div style={{ position: "absolute", left: 56, top: 44 }}>
      <Palavra texto="LUMI" cores={["#ff5a4a", "#ffc928", "#3fdc66", "#46a6ff"]} tam={24} />
    </div>
    <div style={{ position: "absolute", left: 50, bottom: 34, transform: "rotate(-3deg)", transformOrigin: "left bottom", fontFamily: BALOO, fontWeight: 800, lineHeight: 0.9, WebkitTextStroke: "16px #1a0f5c", paintOrder: "stroke fill", textShadow: "0 13px 0 #1a0f5c" }}>
      <div style={{ fontSize: 138, color: "#ffffff" }}>A torre</div>
      <div style={{ fontSize: 196, color: "#ffd21f" }}>vai cair!</div>
    </div>
  </AbsoluteFill>
);
