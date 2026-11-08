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
import { construirMundo } from "../mundo";
import { C, TOPO_X, altura, brilhoMundo } from "../tempo";
import { Palavra } from "./Marca";

const BALOO = loadFont("normal", { weights: ["800"], subsets: ["latin"] }).fontFamily;
const T = C("ceu").de + 0.9; // lanterna erguida, Estrelinha ao lado e os vagalumes em volta
const Y = altura(TOPO_X, 0);

const Cena = () => {
  const { gl, scene, camera, size } = useThree();
  const w = useMemo(() => construirMundo(), []);
  // Sorriso da Estrelinha e rastro de brilho
  const { extras, rastro } = useMemo(() => {
    const extras = new THREE.Group();
    const boca = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.06, 0.03), new THREE.MeshBasicMaterial({ color: 0x3a2558 }));
    boca.position.set(0, -0.11, 0.115);
    extras.add(boca);
    for (const s of [-1, 1]) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.03), boca.material);
      b.position.set(s * 0.12, -0.07, 0.115);
      extras.add(b);
    }
    for (const s of [-1, 1]) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.05, 0.02), new THREE.MeshBasicMaterial({ color: 0xffffff }));
      b.position.set(s * 0.2 + 0.02, 0.13, 0.135);
      extras.add(b);
    }
    w.raiz.add(extras);
    const cores = [0xffe36a, 0xffffff, 0xff8ad2, 0x6fe9ff, 0xffb347];
    const rastro = Array.from({ length: 70 }, (_, i) => {
      const c = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: new THREE.Color(cores[i % 5]).multiplyScalar(1.5) }));
      w.raiz.add(c);
      return c;
    });
    return { extras, rastro };
  }, [w]);
  const composer = useMemo(() => {
    const c = new EffectComposer(gl);
    c.setPixelRatio(1);
    c.setSize(size.width, size.height);
    c.addPass(new RenderPass(scene, camera));
    c.addPass(new UnrealBloomPass(new THREE.Vector2(size.width / 2, size.height / 2), 0.5, 0.6, 0.92));
    c.addPass(new OutputPass());
    return c;
  }, [gl, scene, camera, size.width, size.height]);
  const b = brilhoMundo(T);
  scene.fog = useMemo(() => new THREE.FogExp2(new THREE.Color(0.06 + 0.05 * b, 0.05 + 0.05 * b, 0.2 + 0.1 * b), 0.0062), [b]);
  const cam = camera as THREE.PerspectiveCamera;
  cam.position.set(TOPO_X - 2.5, Y + 1.9, 10.5);
  cam.lookAt(TOPO_X - 2.5, Y + 3, 0);
  cam.fov = 36;
  cam.updateProjectionMatrix();
  w.atualizar(T, camera);
  // Pose de cartaz: Lumi empolgada, apontando para a Estrelinha que cai
  const { lumi, estrela, olhosE, matE, haloE, luzE, fagulhas } = w.extras;
  lumi.raiz.rotation.y = -0.32;
  lumi.aplicar({ t: T, fase: 0, andar: 0, danca: 0, batida: 0, fala: 0, boca: 0.65, ergue: 0, aceno: 1, piscar: 0, medo: 0, triste: 0, alegria: 1, pitch: -0.1, olhaX: -0.9, olhaY: 0.7, luz: 0.45, salto: 0 });
  estrela.position.set(TOPO_X - 2.75, Y + 4.55, 0.7);
  estrela.rotation.set(0, 0, 0.1);
  estrela.scale.setScalar(1.5);
  matE.color.setRGB(1.0, 0.72, 0.05);
  olhosE.forEach((o) => o.scale.set(0.12, 0.2, 0.03));
  haloE.position.copy(estrela.position);
  haloE.scale.setScalar(6.5);
  haloE.material.opacity = 0.42;
  luzE.position.set(TOPO_X - 2.4, Y + 4.4, 4);
  luzE.intensity = 6;
  fagulhas.visible = false;
  extras.position.copy(estrela.position);
  extras.rotation.z = 0.1;
  extras.scale.setScalar(1.5);
  rastro.forEach((c, i) => {
    const k = i / rastro.length;
    const a = 0.52 + Math.sin(i * 12.9) * 0.16;
    const d = 1.4 + k * 9;
    c.position.set(estrela.position.x - Math.cos(a) * d + Math.sin(i * 7.3) * (0.3 + k), estrela.position.y + Math.sin(a) * d + Math.cos(i * 4.1) * (0.3 + k), estrela.position.z - 0.5);
    c.rotation.set(i, i * 2, i * 3);
    c.scale.setScalar(0.42 * (1 - k * 0.75));
  });
  useFrame(() => composer.render(), 1);
  return <primitive object={w.raiz} />;
};

const Brilho = ({ x, y, t, c }: { x: number; y: number; t: number; c: string }) => (
  <div style={{ position: "absolute", left: x, top: y, width: t, height: t, background: c, clipPath: "polygon(50% 0,60% 40%,100% 50%,60% 60%,50% 100%,40% 60%,0 50%,40% 40%)", filter: `drop-shadow(0 0 ${t * 0.2}px ${c})` }} />
);

export const CapaEp1 = () => (
  <AbsoluteFill>
    <AbsoluteFill style={{ filter: "saturate(1.4) contrast(1.12)" }}>
      <ThreeCanvas width={1920} height={1080} camera={{ fov: 36, near: 0.1, far: 1300 }} gl={{ antialias: true }}>
        <Cena />
      </ThreeCanvas>
    </AbsoluteFill>
    {/* Raios saindo da Estrelinha */}
    <AbsoluteFill style={{ mixBlendMode: "screen", background: "repeating-conic-gradient(from 8deg at 47% 30%, rgba(255,214,90,.42) 0deg 9deg, rgba(255,214,90,0) 9deg 24deg)", WebkitMaskImage: "radial-gradient(circle at 47% 30%, #000 8%, rgba(0,0,0,.55) 40%, transparent 75%)" }} />
    <AbsoluteFill style={{ background: "linear-gradient(0deg, rgba(14,6,60,.78) 0%, rgba(14,6,60,.2) 34%, rgba(14,6,60,0) 50%), radial-gradient(ellipse at 55% 45%, rgba(0,0,0,0) 62%, rgba(14,6,60,.5) 100%)" }} />
    <Brilho x={160} y={500} t={70} c="#fff3a8" />
    <Brilho x={1480} y={110} t={120} c="#fff3a8" />
    <Brilho x={1780} y={380} t={70} c="#7feaff" />
    <Brilho x={1100} y={90} t={60} c="#ff9ad8" />
    <Brilho x={620} y={520} t={50} c="#7feaff" />
    <div style={{ position: "absolute", left: 56, top: 44 }}>
      <Palavra texto="LUMI" cores={["#ff5a4a", "#ffc928", "#3fdc66", "#46a6ff"]} tam={24} />
    </div>
    <div style={{ position: "absolute", left: 50, bottom: 34, transform: "rotate(-3deg)", transformOrigin: "left bottom", fontFamily: BALOO, fontWeight: 800, lineHeight: 0.9, WebkitTextStroke: "16px #1a0f5c", paintOrder: "stroke fill", textShadow: "0 13px 0 #1a0f5c, 0 0 40px rgba(255,190,40,.6)" }}>
      <div style={{ fontSize: 150, color: "#ffffff" }}>A estrelinha</div>
      <div style={{ fontSize: 210, color: "#ffd21f" }}>caiu!</div>
    </div>
  </AbsoluteFill>
);
