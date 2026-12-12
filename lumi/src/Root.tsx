import { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, Composition, Html5Audio, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useFrame, useThree } from "@react-three/fiber";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { posicionarCamera } from "./camera";
import { construirMundo } from "./mundo";
import { brilhoMundo, DUR } from "./tempo";
import { Interface } from "./ui";
import { Video as VideoEp2, DURACAO_EP2 } from "./ep2/Video";
import { Video as VideoEp3, DURACAO_EP3 } from "./ep3/Video";
import { Video as VideoEp4, DURACAO_EP4 } from "./ep4/Video";
import { Video as VideoEp5, DURACAO_EP5 } from "./ep5/Video";
import { Video as VideoEp6, DURACAO_EP6 } from "./ep6/Video";
import { Video as VideoEp7, DURACAO_EP7 } from "./ep7/Video";
import { Video as VideoEp8, DURACAO_EP8, SHORTS_EP8, ShortEp8 } from "./ep8/Video";
import { Video as VideoEp9, DURACAO_EP9, SHORTS_EP9, ShortEp9 } from "./ep9/Video";
import { CapaEp9 } from "./ep9/Capa";
import { Video as VideoEp10, DURACAO_EP10, SHORTS_EP10, ShortEp10 } from "./ep10/Video";
import { CapaEp10 } from "./ep10/Capa";
import { Video as VideoEp11, DURACAO_EP11 } from "./ep11/Video";
import { CapaEp11 } from "./ep11/Capa";
import { Video as VideoEp12, DURACAO_EP12 } from "./ep12/Video";
import { CapaEp12 } from "./ep12/Capa";
import { Video as VideoEp13, DURACAO_EP13 } from "./ep13/Video";
import { CapaEp13 } from "./ep13/Capa";
import { Video as VideoEp14, DURACAO_EP14 } from "./ep14/Video";
import { CapaEp14 } from "./ep14/Capa";
import { Video as VideoEp15, DURACAO_EP15 } from "./ep15/Video";
import { CapaEp15 } from "./ep15/Capa";
import { Video as VideoEp16, DURACAO_EP16 } from "./ep16/Video";
import { CapaEp16 } from "./ep16/Capa";
import { Video as VideoEp17, DURACAO_EP17 } from "./ep17/Video";
import { CapaEp17 } from "./ep17/Capa";
import { Video as VideoEp18, DURACAO_EP18 } from "./ep18/Video";
import { CapaEp18 } from "./ep18/Capa";
import { Video as VideoEp19, DURACAO_EP19 } from "./ep19/Video";
import { CapaEp19 } from "./ep19/Capa";
import { Video as VideoEp20, DURACAO_EP20 } from "./ep20/Video";
import { CapaEp20 } from "./ep20/Capa";
import { Video as VideoEp21, DURACAO_EP21 } from "./ep21/Video";
import { CapaEp21 } from "./ep21/Capa";
import { Video as VideoEp22, DURACAO_EP22 } from "./ep22/Video";
import { CapaEp22 } from "./ep22/Capa";
import { Video as VideoEp23, DURACAO_EP23 } from "./ep23/Video";
import { Video as VideoEp24, DURACAO_EP24 } from "./ep24/Video";
import { CapaEp23 } from "./ep23/Capa";
import { CapaEp24 } from "./ep24/Capa";
import { Video as VideoEp25, DURACAO_EP25 } from "./ep25/Video";
import { CapaEp25 } from "./ep25/Capa";
import { Video as VideoEp26, DURACAO_EP26 } from "./ep26/Video";
import { CapaEp26 } from "./ep26/Capa";
import { Banner, Logo, LogoNome } from "./marca/Marca";
import { CapaEp1 } from "./marca/CapaEp1";
import { CapaEp2 } from "./marca/CapaEp2";
import { CapaEp3 } from "./marca/CapaEp3";
import { CapaEp4 } from "./marca/CapaEp4";
import { CapaEp5 } from "./marca/CapaEp5";
import { CapaEp6 } from "./marca/CapaEp6";
import { CapaEp7 } from "./marca/CapaEp7";
import { CapaEp8 } from "./ep8/Capa";
import { DemoAntes, DemoDepois } from "./marca/Demo3D";
import { Turma } from "./marca/Turma";
import { CapaBanho, CapaBloquinho, CapaVaquinha } from "./clipe/Capas";
import { DUR_SHORT, VideoClipe, duracaoClipe } from "./clipe/Clipe";
import { BLOQUINHO } from "./clipe/bloquinho";
import { VAQUINHA } from "./clipe/vaquinha";
import { BANHO } from "./clipe/banho";
import { NOVOS } from "./clipe/novos";
import { CAPAS_NOVAS } from "./clipe/capasNovas";
import { Vitrine, VITRINE_ESTACOES } from "./kit/Vitrine";

const CLIPES = [["Bloquinho", BLOQUINHO], ["Vaquinha", VAQUINHA], ["Banho", BANHO], ...NOVOS] as const;

const FPS = 30;

const Mundo = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const { gl, scene, camera, size } = useThree();
  const w = useMemo(() => construirMundo(), []);
  const composer = useMemo(() => {
    const c = new EffectComposer(gl);
    c.setPixelRatio(1);
    c.setSize(size.width, size.height);
    c.addPass(new RenderPass(scene, camera));
    c.addPass(new UnrealBloomPass(new THREE.Vector2(size.width / 2, size.height / 2), 0.5, 0.6, 0.92));
    c.addPass(new OutputPass());
    return c;
  }, [gl, scene, camera, size.width, size.height]);
  useLayoutEffect(() => {
    scene.fog = new THREE.FogExp2(0x2a2466, 0.0062);
  }, [scene]);
  const f = scene.fog as THREE.FogExp2 | null;
  if (f) f.color.setRGB(0.06 + 0.05 * brilhoMundo(t), 0.05 + 0.05 * brilhoMundo(t), 0.2 + 0.1 * brilhoMundo(t));
  posicionarCamera(camera as THREE.PerspectiveCamera, t);
  w.atualizar(t, camera);
  useFrame(() => composer.render(), 1);
  return <primitive object={w.raiz} />;
};

const Video = () => {
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: "#0a0c2e" }}>
      <ThreeCanvas width={width} height={height} camera={{ fov: 38, near: 0.1, far: 1300, position: [0, 8, 30] }} gl={{ antialias: true }}>
        <Mundo />
      </ThreeCanvas>
      <Interface />
      <Html5Audio src={staticFile("audio.wav")} />
    </AbsoluteFill>
  );
};

export const Root = () => (
  <>
    <Composition id="LumiEp12" component={VideoEp12} width={1920} height={1080} fps={FPS} durationInFrames={Math.ceil(DURACAO_EP12 * FPS)} />
    <Composition id="CapaEp12" component={CapaEp12} width={1920} height={1080} fps={FPS} durationInFrames={1} />
    <Composition id="LumiEp13" component={VideoEp13} width={1920} height={1080} fps={FPS} durationInFrames={Math.ceil(DURACAO_EP13 * FPS)} />
    <Composition id="CapaEp13" component={CapaEp13} width={1920} height={1080} fps={FPS} durationInFrames={1} />
    <Composition id="LumiEp14" component={VideoEp14} width={1920} height={1080} fps={FPS} durationInFrames={Math.ceil(DURACAO_EP14 * FPS)} />
    <Composition id="CapaEp14" component={CapaEp14} width={1920} height={1080} fps={FPS} durationInFrames={1} />
    <Composition id="LumiEp15" component={VideoEp15} width={1920} height={1080} fps={FPS} durationInFrames={Math.ceil(DURACAO_EP15 * FPS)} />
    <Composition id="CapaEp15" component={CapaEp15} width={1920} height={1080} fps={FPS} durationInFrames={1} />
    <Composition id="LumiEp16" component={VideoEp16} width={1920} height={1080} fps={FPS} durationInFrames={Math.ceil(DURACAO_EP16 * FPS)} />
    <Composition id="CapaEp16" component={CapaEp16} width={1920} height={1080} fps={FPS} durationInFrames={1} />
    <Composition id="LumiEp17" component={VideoEp17} width={1920} height={1080} fps={FPS} durationInFrames={Math.ceil(DURACAO_EP17 * FPS)} />
    <Composition id="CapaEp17" component={CapaEp17} width={1920} height={1080} fps={FPS} durationInFrames={1} />
    <Composition id="LumiEp18" component={VideoEp18} width={1920} height={1080} fps={FPS} durationInFrames={Math.ceil(DURACAO_EP18 * FPS)} />
    <Composition id="KitLumi" component={Vitrine} width={1920} height={1080} fps={FPS} durationInFrames={VITRINE_ESTACOES * 2 * FPS} />
    <Composition id="CapaEp18" component={CapaEp18} width={1920} height={1080} fps={FPS} durationInFrames={1} />
    <Composition id="LumiEp19" component={VideoEp19} width={1920} height={1080} fps={FPS} durationInFrames={Math.ceil(DURACAO_EP19 * FPS)} />
    <Composition id="CapaEp19" component={CapaEp19} width={1920} height={1080} fps={FPS} durationInFrames={1} />
    <Composition id="LumiEp20" component={VideoEp20} width={1920} height={1080} fps={FPS} durationInFrames={Math.ceil(DURACAO_EP20 * FPS)} />
    <Composition id="CapaEp20" component={CapaEp20} width={1920} height={1080} fps={FPS} durationInFrames={1} />
    <Composition id="LumiEp21" component={VideoEp21} width={1920} height={1080} fps={FPS} durationInFrames={Math.ceil(DURACAO_EP21 * FPS)} />
    <Composition id="CapaEp21" component={CapaEp21} width={1920} height={1080} fps={FPS} durationInFrames={1} />
    <Composition id="LumiEp22" component={VideoEp22} width={1920} height={1080} fps={FPS} durationInFrames={Math.ceil(DURACAO_EP22 * FPS)} />
    <Composition id="CapaEp22" component={CapaEp22} width={1920} height={1080} fps={FPS} durationInFrames={1} />
    <Composition id="LumiEp23" component={VideoEp23} width={1920} height={1080} fps={FPS} durationInFrames={Math.ceil(DURACAO_EP23 * FPS)} />
    <Composition id="LumiEp24" component={VideoEp24} width={1920} height={1080} fps={FPS} durationInFrames={Math.ceil(DURACAO_EP24 * FPS)} />
    <Composition id="CapaEp23" component={CapaEp23} width={1920} height={1080} fps={FPS} durationInFrames={1} />
    <Composition id="CapaEp24" component={CapaEp24} width={1920} height={1080} fps={FPS} durationInFrames={1} />
    <Composition id="LumiEp25" component={VideoEp25} width={1920} height={1080} fps={FPS} durationInFrames={Math.ceil(DURACAO_EP25 * FPS)} />
    <Composition id="LumiEp26" component={VideoEp26} width={1920} height={1080} fps={FPS} durationInFrames={Math.ceil(DURACAO_EP26 * FPS)} />
    <Composition id="CapaEp25" component={CapaEp25} width={1920} height={1080} fps={FPS} durationInFrames={1} />
    <Composition id="CapaEp26" component={CapaEp26} width={1920} height={1080} fps={FPS} durationInFrames={1} />
    <Composition id="LumiEp11" component={VideoEp11} width={1920} height={1080} fps={FPS} durationInFrames={Math.ceil(DURACAO_EP11 * FPS)} />
    <Composition id="CapaEp11" component={CapaEp11} width={1920} height={1080} fps={FPS} durationInFrames={1} />
    <Composition id="Lumi" component={Video} width={1920} height={1080} fps={FPS} durationInFrames={Math.ceil(DUR * FPS)} />
    {SHORTS_EP10.map((s) => <Composition key={`10${s.id}`} id={`ShortEp10${s.id}`} component={() => <ShortEp10 de={s.de} />} width={1080} height={1920} fps={FPS} durationInFrames={Math.ceil((s.ate - s.de) * FPS)} />)}
    <Composition id="LumiEp10" component={VideoEp10} width={1920} height={1080} fps={FPS} durationInFrames={Math.ceil(DURACAO_EP10 * FPS)} />
    <Composition id="CapaEp10" component={CapaEp10} width={1920} height={1080} fps={FPS} durationInFrames={1} />
    {SHORTS_EP9.map((s) => <Composition key={`9${s.id}`} id={`ShortEp9${s.id}`} component={() => <ShortEp9 de={s.de} />} width={1080} height={1920} fps={FPS} durationInFrames={Math.ceil((s.ate - s.de) * FPS)} />)}
    <Composition id="LumiEp9" component={VideoEp9} width={1920} height={1080} fps={FPS} durationInFrames={Math.ceil(DURACAO_EP9 * FPS)} />
    <Composition id="CapaEp9" component={CapaEp9} width={1920} height={1080} fps={FPS} durationInFrames={1} />
    {SHORTS_EP8.map((s) => <Composition key={s.id} id={`ShortEp8${s.id}`} component={() => <ShortEp8 de={s.de} />} width={1080} height={1920} fps={FPS} durationInFrames={Math.ceil((s.ate - s.de) * FPS)} />)}
    <Composition id="LumiEp8" component={VideoEp8} width={1920} height={1080} fps={FPS} durationInFrames={Math.ceil(DURACAO_EP8 * FPS)} />
    <Composition id="LumiEp7" component={VideoEp7} width={1920} height={1080} fps={FPS} durationInFrames={Math.ceil(DURACAO_EP7 * FPS)} />
    <Composition id="LumiEp6" component={VideoEp6} width={1920} height={1080} fps={FPS} durationInFrames={Math.ceil(DURACAO_EP6 * FPS)} />
    <Composition id="LumiEp5" component={VideoEp5} width={1920} height={1080} fps={FPS} durationInFrames={Math.ceil(DURACAO_EP5 * FPS)} />
    <Composition id="LumiEp4" component={VideoEp4} width={1920} height={1080} fps={FPS} durationInFrames={Math.ceil(DURACAO_EP4 * FPS)} />
    <Composition id="LumiTuca" component={VideoEp3} width={1920} height={1080} fps={FPS} durationInFrames={Math.ceil(DURACAO_EP3 * FPS)} />
    <Composition id="LumiBubu" component={VideoEp2} width={1920} height={1080} fps={FPS} durationInFrames={Math.ceil(DURACAO_EP2 * FPS)} />
    <Composition id="Banner" component={Banner} width={2560} height={1440} fps={FPS} durationInFrames={1} />
    <Composition id="Turma" component={Turma} width={1920} height={1080} fps={FPS} durationInFrames={1} />
    <Composition id="DemoAntes" component={DemoAntes} width={1920} height={1080} fps={FPS} durationInFrames={1} />
    <Composition id="DemoDepois" component={DemoDepois} width={1920} height={1080} fps={FPS} durationInFrames={1} />
    {CLIPES.map(([n, c]) => <Composition key={n} id={`Clipe${n}`} component={() => <VideoClipe clipe={c} />} width={1920} height={1080} fps={FPS} durationInFrames={Math.ceil(duracaoClipe(c) * FPS)} />)}
    {CLIPES.map(([n, c]) => <Composition key={`s${n}`} id={`Short${n}`} component={() => <VideoClipe clipe={c} short />} width={1080} height={1920} fps={FPS} durationInFrames={DUR_SHORT * FPS} />)}
    <Composition id="CapaBloquinho" component={CapaBloquinho} width={1920} height={1080} fps={FPS} durationInFrames={1} />
    <Composition id="CapaVaquinha" component={CapaVaquinha} width={1920} height={1080} fps={FPS} durationInFrames={1} />
    {CAPAS_NOVAS.map(([n, C]) => <Composition key={`c${n}`} id={`Capa${n}`} component={C} width={1920} height={1080} fps={FPS} durationInFrames={1} />)}
    <Composition id="CapaBanho" component={CapaBanho} width={1920} height={1080} fps={FPS} durationInFrames={1} />
    <Composition id="CapaEp8" component={CapaEp8} width={1920} height={1080} fps={FPS} durationInFrames={1} />
    <Composition id="CapaEp7" component={CapaEp7} width={1920} height={1080} fps={FPS} durationInFrames={1} />
    <Composition id="CapaEp6" component={CapaEp6} width={1920} height={1080} fps={FPS} durationInFrames={1} />
    <Composition id="CapaEp5" component={CapaEp5} width={1920} height={1080} fps={FPS} durationInFrames={1} />
    <Composition id="CapaEp4" component={CapaEp4} width={1920} height={1080} fps={FPS} durationInFrames={1} />
    <Composition id="CapaEp3" component={CapaEp3} width={1920} height={1080} fps={FPS} durationInFrames={1} />
    <Composition id="CapaEp2" component={CapaEp2} width={1920} height={1080} fps={FPS} durationInFrames={1} />
    <Composition id="CapaEp1" component={CapaEp1} width={1920} height={1080} fps={FPS} durationInFrames={1} />
    <Composition id="Logo" component={Logo} width={800} height={800} fps={FPS} durationInFrames={1} />
    <Composition id="LogoNome" component={LogoNome} width={1080} height={1080} fps={FPS} durationInFrames={1} />
  </>
);
