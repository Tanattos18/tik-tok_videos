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
import { construirMundo } from "../ep2/mundo";
import { C, TOPO_X, TOPO_Y } from "../ep2/tempo";

const BALOO = loadFont("normal", { weights: ["800"], subsets: ["latin"] }).fontFamily;

// Letras de blocos, desenho próprio (5x7)
const FONTE: Record<string, string[]> = {
  L: ["#....", "#....", "#....", "#....", "#....", "#....", "#####"],
  U: ["#...#", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."],
  M: ["#...#", "##.##", "#.#.#", "#.#.#", "#...#", "#...#", "#...#"],
  A: [".###.", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"],
  I: ["#####", "..#..", "..#..", "..#..", "..#..", "..#..", "#####"],
  C: [".####", "#....", "#....", "#....", "#....", "#....", ".####"],
  R: ["####.", "#...#", "#...#", "####.", "#.#..", "#..#.", "#...#"],
  F: ["#####", "#....", "#....", "####.", "#....", "#....", "#...."],
  T: ["#####", "..#..", "..#..", "..#..", "..#..", "..#..", "..#.."],
  B: ["####.", "#...#", "#...#", "####.", "#...#", "#...#", "####."],
  O: [".###.", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."],
  Q: [".###.", "#...#", "#...#", "#...#", "#.#.#", "#..#.", ".##.#"],
  N: ["#...#", "##..#", "#.#.#", "#.#.#", "#..##", "#...#", "#...#"],
  H: ["#...#", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"],
  S: [".####", "#....", "#....", ".###.", "....#", "....#", "####."],
};
const CORES_LUMI = ["#ff5a4a", "#ffc928", "#3fdc66", "#46a6ff"];
const CORES_NOME = ["#b566ff", "#ff5fa2", "#ff8a3c", "#ffc928", "#3fdc66", "#46e6ff", "#46a6ff"];

const Letra = ({ c, tam, cor }: { c: string; tam: number; cor: string }) => (
  <div style={{ display: "grid", gridTemplateColumns: `repeat(5, ${tam}px)`, gridAutoRows: `${tam}px` }}>
    {FONTE[c].flatMap((l, y) => [...l].map((p, x) => (
      <div key={`${x}${y}`} style={p === "#" ? { background: cor, boxShadow: `inset -${tam * 0.16}px -${tam * 0.16}px 0 rgba(0,0,0,.28), inset ${tam * 0.12}px ${tam * 0.12}px 0 rgba(255,255,255,.45)` } : undefined} />
    )))}
  </div>
);
export const Palavra = ({ texto, cores, tam }: { texto: string; cores: string[]; tam: number }) => (
  <div style={{ display: "flex", gap: tam * 0.8, filter: `drop-shadow(0 0 ${tam * 0.22}px #15103f) drop-shadow(0 0 ${tam * 0.22}px #15103f) drop-shadow(0 ${tam * 0.32}px 0 #15103f)` }}>
    {[...texto].map((c, i) => <Letra key={i} c={c} tam={tam} cor={cores[i % cores.length]} />)}
  </div>
);

type V = [number, number, number];
const Cena = ({ pos, alvo, fov, t, soLumi = false }: { pos: V; alvo: V; fov: number; t: number; soLumi?: boolean }) => {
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
  cam.position.set(...pos);
  cam.lookAt(...alvo);
  cam.fov = fov;
  cam.updateProjectionMatrix();
  w.atualizar(t, camera);
  w.extras.pista.visible = false;
  w.extras.fagulhas.visible = false;
  w.extras.torre.forEach((b) => { b.visible = false; });
  w.extras.lumi.rotation.y = -0.14;
  w.extras.bubu.rotation.y = 0.22;
  w.extras.bubu.visible = !soLumi;
  useFrame(() => composer.render(), 1);
  return <primitive object={w.raiz} />;
};

// Momento da música final: arco-íris completo, confete e os dois dançando
const T = C("musica_cores").de + C("musica_cores").abre! + 9;
const X = TOPO_X - 1.5, Y = TOPO_Y;

export const Banner = () => (
  <AbsoluteFill>
    <ThreeCanvas width={2560} height={1440} camera={{ fov: 30, near: 0.1, far: 1300 }} gl={{ antialias: true }}>
      <Cena t={T} fov={30} pos={[X - 5.6, Y + 0.6, 30]} alvo={[X - 5.6, Y + 1.9, -4]} />
    </ThreeCanvas>
    {/* Área segura do YouTube: 1546 x 423 no centro */}
    <div style={{ position: "absolute", left: 520, top: 512, width: 1100, height: 416, display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 20 }}>
      <Palavra texto="LUMI" cores={CORES_LUMI} tam={29} />
      <Palavra texto="BLOQUINHOS" cores={CORES_NOME} tam={15} />
      <div style={{ fontFamily: BALOO, fontWeight: 800, fontSize: 40, lineHeight: 1, color: "#fff", WebkitTextStroke: "3px #15103f", paintOrder: "stroke fill", textShadow: "0 4px 0 #15103f" }}>Historinhas e músicas no mundo de blocos</div>
    </div>
  </AbsoluteFill>
);

// Logo do canal: o rosto da Lumi precisa funcionar em círculo e em tamanho pequeno
export const Logo = () => (
  <AbsoluteFill>
    <ThreeCanvas width={800} height={800} camera={{ fov: 30, near: 0.1, far: 1300 }} gl={{ antialias: true }}>
      <Cena soLumi t={T} fov={30} pos={[TOPO_X + 0.8, Y + 2.7, 9.5]} alvo={[TOPO_X, Y + 2.55, 0]} />
    </ThreeCanvas>
  </AbsoluteFill>
);

// Logo com o nome, para vídeos, redes e materiais
export const LogoNome = () => (
  <AbsoluteFill>
    <ThreeCanvas width={1080} height={1080} camera={{ fov: 30, near: 0.1, far: 1300 }} gl={{ antialias: true }}>
      <Cena t={T} fov={30} pos={[X, Y + 2.2, 15]} alvo={[X, Y - 0.1, 0]} />
    </ThreeCanvas>
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 56, display: "flex", flexDirection: "column", alignItems: "center", gap: 22 }}>
      <Palavra texto="LUMI" cores={CORES_LUMI} tam={26} />
      <Palavra texto="BLOQUINHOS" cores={CORES_NOME} tam={15} />
    </div>
  </AbsoluteFill>
);
