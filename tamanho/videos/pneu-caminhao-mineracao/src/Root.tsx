import { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, Audio, Composition, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useFrame, useThree } from "@react-three/fiber";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { fazerCamera, type Cena } from "../../../../akylla/base/camera";
import { material } from "../../../../akylla/base/tres";
import { aplicarVisual3d, compositor3d, focar } from "../../../../akylla/base/visual3d";
import { Escuro } from "../../../../akylla/base/ui";
import { Assinatura, Capa, Etiqueta, Numero, fundoEstudio, type Et } from "../../../../akylla/base/tela";
import { criarCarro } from "../../../../akylla/base/biblioteca/carro";
import { criarCaminhao, criarPessoa, R_PNEU } from "./modelos";
import { Legenda, fazerBlocos, type Pal } from "./legenda";
import transcript from "../public/transcript.json";

// Pneu do maior caminhão de mineração x carro popular. 1 unidade = 1 m. Caminhão ao longo de x, lado visível em +z.
// Linha do tempo (tempos da narração): 5,6 pessoa; 9,0 carro; 12,8 pneu; 17,0 dobro (carro empilhado); 31,1 afasta; 40,5 fila de 5 carros.
const DURACAO = 50.4;
const blocos = fazerBlocos(transcript as Pal[]);
const CARRO_L = 4.16, CARRO_A = 1.47;
const PESSOA: [number, number] = [-8.3, 3.4];
const CARRO: [number, number] = [-4.4, 3.4];
const T_PESSOA = 5.65, T_CARRO = 9.0, T_DOBRO = 17.8, T_FILA = [40.5, 40.95, 41.35, 41.75, 42.15];

const pop = (t: number, t0: number, dur = 0.45) => {
  const x = (t - t0) / dur;
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  return 1 - Math.pow(1 - x, 3) * Math.cos(x * 9) ; // mola com leve passagem do ponto
};

const CENAS: Cena[] = [
  {
    cena: 1,
    ks: [
      [0, 3.5, 1.0, 12, 0, 2.3, 0, 42],
      [4.6, 2.2, 1.3, 10.2, 0, 2.3, 0, 42],
      [6.0, -7.0, 1.2, 13.5, -8.2, 1.0, 3.4, 38],
      [8.0, -7.4, 1.2, 13.0, -8.0, 1.0, 3.4, 38],
      [9.8, -5.6, 1.3, 19.5, -5.6, 1.0, 3.4, 38],
      [12.2, -4.6, 1.5, 24.0, -4.6, 1.2, 3.0, 38],
      [13.9, -3.0, 1.8, 36.0, -3.0, 1.9, 0, 38],
      [17.0, -2.8, 1.7, 35.0, -2.8, 2.0, 0, 38],
      [21.5, -2.6, 1.8, 34.0, -2.6, 2.1, 0, 38],
      [22.8, 4.5, 1.4, 13.5, 0, 2.2, 0, 40],
      [28.8, 3.0, 1.6, 12.5, 0, 2.3, 0, 40],
      [31.0, 4.0, 2.0, 16.0, 0.5, 2.8, -0.5, 40],
      [33.2, 10, 3.6, 30, 2.5, 3.6, -2, 40],
      [35.6, 22, 8, 46, 6, 4.0, -3, 40],
      [38.0, 27, 15, 62, 6.5, 2.0, -3.5, 40],
      [44.0, 29, 18, 66, 6.5, 1.0, -3.5, 40],
      [50.4, 31, 20, 70, 6.5, 0.5, -3.5, 40],
    ],
  },
];
const estado = fazerCamera(CENAS);

const construir = (gl: THREE.WebGLRenderer) => {
  const pm = new THREE.PMREMGenerator(gl);
  const ambiente = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  const raiz = new THREE.Group();

  // Chão: terra de mina escura com leve reflexo, faixa de estrada e círculo de luz
  const chao = new THREE.Mesh(new THREE.CircleGeometry(1400, 64), material("#1a1a22", { roughness: 0.55, metalness: 0.35 }));
  chao.rotation.x = -Math.PI / 2;
  const faixa = new THREE.Mesh(new THREE.PlaneGeometry(400, 0.35), material("#3a3d4c", { roughness: 0.6 }));
  faixa.rotation.x = -Math.PI / 2;
  faixa.position.set(0, 0.01, 12);
  raiz.add(chao, faixa);

  const caminhao = criarCaminhao();
  raiz.add(caminhao);

  const pessoa = criarPessoa();
  pessoa.position.set(PESSOA[0], 0, PESSOA[1]);
  raiz.add(pessoa);

  // carro popular: escala pelo comprimento (z) e gira para mostrar a lateral
  const fazCarro = (cor: string) => {
    const c = criarCarro({ cor });
    const cx = new THREE.Box3().setFromObject(c.g);
    const esc = CARRO_L / (cx.max.z - cx.min.z);
    const ct = cx.getCenter(new THREE.Vector3());
    c.g.position.set(-ct.x, -cx.min.y, -ct.z);
    const interno = new THREE.Group();
    interno.add(c.g);
    interno.scale.setScalar(esc);
    const externo = new THREE.Group();
    externo.add(interno);
    externo.rotation.y = Math.PI / 2;
    const raizC = new THREE.Group();
    raizC.add(externo);
    raizC.userData.esc = esc;
    raizC.traverse((m) => ((m as THREE.Mesh).isMesh && ((m.castShadow = true), (m.receiveShadow = true))));
    return raizC;
  };
  const carro = fazCarro("#2f5cff");
  carro.position.set(CARRO[0], 0, CARRO[1]);
  const fantasma = fazCarro("#d63b3b");
  fantasma.position.set(CARRO[0], CARRO_A, CARRO[1]);
  const cores = ["#f2f2f2", "#d63b3b", "#202328", "#2f5cff", "#e8a21c"];
  const fila = cores.map((c, i) => {
    const f = fazCarro(c);
    f.position.set(-3.0 + CARRO_L * 0.5 + i * CARRO_L, 0, 8.4);
    return f;
  });
  raiz.add(carro, fantasma, ...fila);

  // régua da altura do pneu (4,03 m) e do carro (1,47 m)
  const ciano = new THREE.MeshStandardMaterial({ color: "#12d6ff", emissive: "#12d6ff", emissiveIntensity: 1.4 });
  const regua = new THREE.Group();
  const linha = new THREE.Mesh(new THREE.BoxGeometry(12.2, 0.05, 0.05), ciano);
  linha.position.set(-3.4, 2 * R_PNEU, 3.4);
  const linhaC = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.04, 0.04), ciano);
  linhaC.position.set(-6.9, CARRO_A, 3.4);
  const haste = new THREE.Mesh(new THREE.BoxGeometry(0.05, 2 * R_PNEU, 0.05), ciano);
  haste.position.set(2.7, R_PNEU, 3.4);
  regua.add(linha, haste);
  raiz.add(regua);

  const hemi = new THREE.HemisphereLight("#ffffff", "#2b3a48", 1.4);
  const sol = new THREE.DirectionalLight("#ffffff", 2.8);
  const contra = new THREE.DirectionalLight("#7fa8ff", 1.3);
  contra.position.set(30, 20, -40);
  raiz.add(hemi, sol, sol.target, contra);
  aplicarVisual3d(raiz, { sol: [-30, 60, 55], alvo: [5, 2, -1], area: 52, raioMax: 0.03 });
  raiz.traverse((o) => {
    const l = o as THREE.DirectionalLight;
    if (l.isDirectionalLight && l.castShadow) (l.shadow.camera as THREE.OrthographicCamera).far = 300;
  });
  contra.castShadow = false;

  const fundo = fundoEstudio("#2a1d52", "#10152b", "#06070d");
  const nevoa = new THREE.Fog("#0b0e1c", 160, 520);
  return { raiz, ambiente, pessoa, carro, fantasma, fila, regua, fundo, nevoa };
};

type Mundo = ReturnType<typeof construir>;

const mostrar = (o: THREE.Object3D, s: number, escBase = 1) => {
  o.visible = s > 0.001;
  o.scale.setScalar(Math.max(s, 0.0001) * escBase);
};

const atualizar = (w: Mundo, t: number) => {
  mostrar(w.pessoa, pop(t, T_PESSOA));
  w.pessoa.scale.y *= 1 + 0.004 * Math.sin(t * 2.2);
  mostrar(w.carro, pop(t, T_CARRO));
  const sai = t > 22 ? Math.max(0, 1 - (t - 22) / 0.5) : 1;
  mostrar(w.fantasma, pop(t, T_DOBRO) * sai);
  w.regua.visible = t > 14.5 && t < 22.4;
  w.fila.forEach((f, i) => mostrar(f, pop(t, T_FILA[i])));
};

const Cena3D: React.FC<{ t: number }> = ({ t }) => {
  const { gl, scene, camera: cam, size } = useThree();
  const w = useMemo(() => construir(gl), [gl]);
  const composer = useMemo(() => {
    const c0 = compositor3d(gl, scene, cam, size, 0.28);
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = 0.95;
    scene.environment = w.ambiente;
    return c0;
  }, [gl, scene, cam, size, w]);
  scene.environmentIntensity = 0.55;
  scene.background = w.fundo;
  scene.fog = w.nevoa;
  const e = estado(t);
  const pc = cam as THREE.PerspectiveCamera;
  pc.position.copy(e.p);
  pc.up.copy(e.up);
  pc.fov = e.fov;
  pc.near = 0.3;
  pc.far = 1800;
  pc.lookAt(e.l);
  pc.updateProjectionMatrix();
  atualizar(w, t);
  focar(composer, e.p.distanceTo(e.l));
  useFrame(() => composer.render(), 1);
  return <primitive object={w.raiz} />;
};

const ETIQUETAS: Et[] = [
  [6.3, 8.9, "pessoa · 1,70 m", () => [PESSOA[0], 2.05, PESSOA[1]]],
  [9.7, 12.6, "carro popular · 1,47 m", () => [CARRO[0], 2.1, CARRO[1]]],
];

const Video: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  const e = estado(t);
  return (
    <AbsoluteFill style={{ background: "#0b0d12" }}>
      <ThreeCanvas width={width} height={height} style={{ position: "absolute" }} shadows gl={{ antialias: true }}>
        <Cena3D t={t} />
      </ThreeCanvas>
      <Capa t={t} ate={4.4} a="QUANTO MEDE O" b="PNEU?" />
      <Etiqueta t={t} lista={ETIQUETAS} cam={e} />
      <Numero t={t} de={14.5} ate={17.0} valor="4,03 m" unidade="a altura do pneu" />
      <Numero t={t} de={17.1} ate={22.2} valor="2,7×" unidade="a altura do carro" />
      <Numero t={t} de={22.7} ate={29.0} valor="≈ 5 t" unidade="só um pneu" />
      <Numero t={t} de={38.0} ate={43.2} valor="20,6 m" unidade="o caminhão inteiro" />
      <Assinatura t={t} de={45.5} a="E O MAIOR" b="NAVIO?" />
      <Legenda t={t} fps={fps} blocos={blocos} />
      <Escuro t={t} cortes={[]} fim={DURACAO} />
      <Audio src={staticFile("sons.wav")} volume={0.55} />
      <Audio src={staticFile("musica.wav")} volume={1} />
      <Audio src={staticFile("narracao.wav")} />
    </AbsoluteFill>
  );
};

export const RemotionRoot: React.FC = () => <Composition id="Video" component={Video} durationInFrames={Math.round(DURACAO * 30)} fps={30} width={1080} height={1920} />;
