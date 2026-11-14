import { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, Audio, Composition, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useFrame, useThree } from "@react-three/fiber";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { fazerCamera, type Cena } from "../../../../akylla/base/camera";
import { janela } from "../../../../akylla/base/mat";
import { material } from "../../../../akylla/base/tres";
import { aplicarVisual3d, compositor3d, focar } from "../../../../akylla/base/visual3d";
import { Escuro } from "../../../../akylla/base/ui";
import { Assinatura, Capa, Etiqueta, Numero, SPACE, DEGRADE, fundoEstudio, type Et } from "../../../../akylla/base/tela";
import { criarCarro } from "../../../../akylla/base/biblioteca/carro";
import { criarAviao, criarCarrosInstanciados } from "./modelos";
import { Legenda, fazerBlocos, type Pal } from "./legenda";
import transcript from "../public/transcript.json";

// Carros x avião: balança de dois pratos. 1 unidade = 1 m. Viga em x, avião no prato esquerdo, carros no direito.
// Tudo deriva de t: contagem de carros (CONT), ângulo da viga (angulo) e a câmera (CENAS).
const DURACAO = 58.6;
const H = 115; // altura do eixo da balança
const BRACO = 80; // meia viga
const CORRENTE = 42;
const PAN = 76; // lado do prato
const A0 = 0.12; // inclinação inicial (avião pesa mais)
const N_TOTAL = 497;
const COLS = 32, FILAS = 16;
const blocos = fazerBlocos(transcript as Pal[]);

// [t, n]: número de carros no prato, acompanhando a fala (os tempos são os da narração)
const CONT: [number, number][] = [[0, 1], [26.4, 1], [27.5, 2], [28.1, 3], [29.0, 4], [30.3, 10], [31.9, 40], [33.3, 100], [34.8, 150], [35.5, 200], [37.0, 250], [38.9, 300], [40.0, 350], [41.5, 400], [44.3, 497], [99, 497]];
const nDe = (t: number) => {
  for (let i = 1; i < CONT.length; i++) if (t <= CONT[i][0]) { const [t0, n0] = CONT[i - 1], [t1, n1] = CONT[i]; return n0 + ((n1 - n0) * (t - t0)) / (t1 - t0); }
  return N_TOTAL;
};
const tDe = (n: number) => {
  for (let i = 1; i < CONT.length; i++) if (n <= CONT[i][1]) { const [t0, n0] = CONT[i - 1], [t1, n1] = CONT[i]; return n1 === n0 ? t1 : t0 + ((t1 - t0) * (n - n0)) / (n1 - n0); }
  return 99;
};
// Viga: inclinada com o avião pesando mais, vai a zero conforme chegam carros, passa do ponto e assenta
const angulo = (t: number) => {
  const lin = A0 * (1 - (nDe(t) - 1) / (N_TOTAL - 1));
  const d = Math.max(0, t - 44.3);
  const osc = d > 0 ? 0.03 * Math.exp(-d * 1.7) * Math.sin(d * 6.2) : 0;
  const treme = 0.0035 * Math.sin((t - 36.5) * 46) * janela(t, 36.5, 36.8, 38.2, 38.8);
  return lin + osc + treme;
};
const extremos = (t: number) => {
  const a = angulo(t);
  return { esq: new THREE.Vector3(-BRACO * Math.cos(a), H - BRACO * Math.sin(a), 0), dir: new THREE.Vector3(BRACO * Math.cos(a), H + BRACO * Math.sin(a), 0), a };
};
const panEsq = (t = 0) => extremos(t).esq.clone().add(new THREE.Vector3(0, -CORRENTE, 0));
const panDir = (t = 0) => extremos(t).dir.clone().add(new THREE.Vector3(0, -CORRENTE, 0));
const COL_W = 1.85, FILA_L = 4.15;
const slotXZ = (k: number) => [((k % COLS) - (COLS - 1) / 2) * COL_W, (FILAS - 1) / 2 * FILA_L - Math.floor(k / COLS) * FILA_L] as const;
// carro herói: o primeiro, na fila da frente, ao centro
const HEROI_SLOT = 15;
const HEROI = slotXZ(HEROI_SLOT);
const heroiMundo = (): [number, number, number] => { const p = panDir(0); return [p.x, p.y + 0.6, p.z + HEROI[1]]; };
const aviaoMundo = (): [number, number, number] => { const p = panEsq(0); return [p.x, p.y + 0.6 + 7.4, p.z]; };
const hm = heroiMundo(), am = aviaoMundo();
const PD = panDir(0);

const CENAS: Cena[] = [
  {
    cena: 1,
    ks: [
      [0, 0, 150, 570, 0, 76, 0, 40],
      [4.2, -10, 120, 400, -14, 76, 0, 40],
      [5.9, -118, 86, 175, -PD.x * 0 - 80, 71, 0, 40],
      [7.6, -30, 92, 190, 40, 80, 0, 40],
      [9.0, 85, 98, 125, PD.x, PD.y, 0, 40],
      [10.2, hm[0] + 8.5, hm[1] + 4.6, hm[2] + 14, hm[0], hm[1] + 1.1, hm[2], 36],
      [13.9, hm[0] + 9.5, hm[1] + 4.2, hm[2] + 12.5, hm[0], hm[1] + 1.0, hm[2] - 0.5, 36],
      [16.0, hm[0] + 17, hm[1] + 15, hm[2] + 38, hm[0], hm[1], hm[2] - 14, 40],
      [18.2, -20, 98, 150, am[0], am[1] + 2, 0, 40],
      [21.5, am[0] + 58, am[1] + 14, 118, am[0], am[1] + 3, 0, 40],
      [25.6, am[0] + 34, am[1] + 10, 96, am[0] + 2, am[1] + 3, 0, 40],
      [27.4, PD.x + 5, PD.y + 34, 80, PD.x, PD.y + 1, 22, 40],
      [29.4, PD.x - 8, PD.y + 52, 108, PD.x, PD.y + 1, 14, 40],
      [31.6, PD.x - 6, PD.y + 70, 148, PD.x, PD.y + 1, 6, 40],
      [34.2, 64, PD.y + 100, 240, 40, 88, 0, 40],
      [38.0, 30, 170, 380, 0, 80, 0, 40],
      [43.0, 4, 220, 520, 0, 76, 0, 40],
      [46.5, 0, 250, 620, 0, 74, 0, 40],
      [52.0, 46, 262, 630, 0, 74, 0, 40],
      [58.6, 90, 285, 680, 0, 74, 0, 40],
    ],
  },
];
const estado = fazerCamera(CENAS);

const construir = (gl: THREE.WebGLRenderer) => {
  const pm = new THREE.PMREMGenerator(gl);
  const ambiente = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  const raiz = new THREE.Group();
  const aco = material("#aab2bd", { roughness: 0.35, metalness: 0.85 });
  const escuro = material("#2b3140", { roughness: 0.5, metalness: 0.7 });
  const ouro = material("#ffc53d", { roughness: 0.3, metalness: 0.8 });

  // Chão de estúdio com leve reflexo e círculo de base
  const chao = new THREE.Mesh(new THREE.CircleGeometry(1400, 64), material("#141a2e", { roughness: 0.38, metalness: 0.5 }));
  chao.rotation.x = -Math.PI / 2;
  chao.position.y = 0;
  const aro = new THREE.Mesh(new THREE.CylinderGeometry(30, 32, 2, 64), escuro);
  aro.position.y = 1;
  const base = new THREE.Mesh(new THREE.CylinderGeometry(14, 22, 6, 48), aco);
  base.position.y = 4;
  const pilar = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 6.2, H - 6, 40), aco);
  pilar.position.y = 6 + (H - 6) / 2;
  const cubo = new THREE.Mesh(new THREE.CylinderGeometry(6.5, 6.5, 8, 40), ouro);
  cubo.rotation.x = Math.PI / 2;
  cubo.position.set(0, H, 0);
  raiz.add(chao, aro, base, pilar, cubo);

  // Mostrador com ponteiro no pilar
  const placa = new THREE.Mesh(new THREE.CylinderGeometry(15, 15, 1.4, 64), material("#f1f3f7", { roughness: 0.4, metalness: 0.1 }));
  placa.rotation.x = Math.PI / 2;
  placa.position.set(0, H - 28, 4.2);
  const moldura = new THREE.Mesh(new THREE.TorusGeometry(15, 0.9, 16, 64), ouro);
  moldura.position.set(0, H - 28, 4.8);
  raiz.add(placa, moldura);
  for (let i = -6; i <= 6; i++) {
    const tq = new THREE.Mesh(new THREE.BoxGeometry(0.5, i === 0 ? 3.4 : 1.8, 0.3), material(i === 0 ? "#3b6bff" : "#2b3140"));
    const ang = (i / 6) * 0.9;
    tq.position.set(Math.sin(ang) * 12.3, H - 28 + Math.cos(ang) * 12.3 - 1, 5);
    tq.rotation.z = -ang;
    raiz.add(tq);
  }
  const ponteiro = new THREE.Group();
  const agulha = new THREE.Mesh(new THREE.BoxGeometry(0.9, 12.5, 0.5), material("#d63b3b", { roughness: 0.4 }));
  agulha.position.y = 5.8;
  const eixo = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 1, 20), ouro);
  eixo.rotation.x = Math.PI / 2;
  ponteiro.add(agulha, eixo);
  ponteiro.position.set(0, H - 29.5, 5.6);
  raiz.add(ponteiro);

  // Viga e ganchos
  const viga = new THREE.Group();
  viga.position.set(0, H, 0);
  const barra = new THREE.Mesh(new THREE.BoxGeometry(BRACO * 2 + 6, 4.4, 5), aco);
  viga.add(barra);
  [-1, 1].forEach((l) => {
    const ponta = new THREE.Mesh(new THREE.SphereGeometry(3.4, 24, 16), ouro);
    ponta.position.x = l * BRACO;
    viga.add(ponta);
  });
  raiz.add(viga);

  // Prato: placa, borda, quatro correntes até o gancho
  const prato = () => {
    const g = new THREE.Group();
    const placaP = new THREE.Mesh(new THREE.BoxGeometry(PAN, 1.2, PAN), material("#59616e", { roughness: 0.45, metalness: 0.75 }));
    placaP.position.y = -0.6;
    g.add(placaP);
    const bordaM = material("#ffc53d", { roughness: 0.35, metalness: 0.7 });
    [[0, PAN / 2, PAN, 1.4], [0, -PAN / 2, PAN, 1.4], [PAN / 2, 0, 1.4, PAN], [-PAN / 2, 0, 1.4, PAN]].forEach(([x, z, w, d]) => {
      const b = new THREE.Mesh(new THREE.BoxGeometry(w, 1.2, d), bordaM);
      b.position.set(x, 0.1, z);
      g.add(b);
    });
    const topo = new THREE.Vector3(0, CORRENTE, 0);
    [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(([sx, sz]) => {
      const a = new THREE.Vector3(sx * (PAN / 2 - 0.5), 0, sz * (PAN / 2 - 0.5));
      const d = topo.clone().sub(a);
      const c = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, d.length(), 10), escuro);
      c.position.copy(a).addScaledVector(d, 0.5);
      c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
      g.add(c);
    });
    const anel = new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.6, 12, 24), ouro);
    anel.position.y = CORRENTE;
    g.add(anel);
    return g;
  };
  const pEsq = prato(), pDir = prato();
  raiz.add(pEsq, pDir);

  const aviao = criarAviao();
  aviao.position.y = 0.6;
  aviao.rotation.y = 0;
  pEsq.add(aviao);

  const heroi = criarCarro({ cor: "#2f5cff" });
  const caixa = new THREE.Box3().setFromObject(heroi.g);
  const esc = 4.0 / (caixa.max.z - caixa.min.z);
  const cc = caixa.getCenter(new THREE.Vector3());
  const heroiG = new THREE.Group();
  heroi.g.position.set(-cc.x, -caixa.min.y, -cc.z);
  heroiG.add(heroi.g);
  heroiG.scale.setScalar(esc);
  heroiG.position.set(HEROI[0], 0.6, HEROI[1]);
  pDir.add(heroiG);

  const frota = criarCarrosInstanciados(N_TOTAL);
  [frota.corpo, frota.cabine, frota.saia].forEach((m) => pDir.add(m));

  // Luzes: hemisfério + sol de estúdio com sombra + contraluz fria
  const hemi = new THREE.HemisphereLight("#ffffff", "#2b3a48", 1.5);
  const sol = new THREE.DirectionalLight("#ffffff", 2.6);
  const contra = new THREE.DirectionalLight("#7fa8ff", 1.2);
  contra.position.set(120, 80, -160);
  raiz.add(hemi, sol, sol.target, contra);
  aplicarVisual3d(raiz, { sol: [-70, 215, 120], alvo: [0, 70, 0], area: 190, raioMax: 0.04 });
  raiz.traverse((o) => {
    const l = o as THREE.DirectionalLight;
    if (l.isDirectionalLight && l.castShadow) (l.shadow.camera as THREE.OrthographicCamera).far = 700;
  });
  contra.castShadow = false;
  [frota.corpo, frota.cabine, frota.saia].forEach((m) => { m.castShadow = true; m.receiveShadow = true; });

  const fundo = fundoEstudio("#241c4a", "#10152b", "#06070d");
  const nevoa = new THREE.Fog("#0b0e1c", 700, 1900);
  return { raiz, ambiente, viga, pEsq, pDir, ponteiro, frota, heroiG, fundo, nevoa };
};

type Mundo = ReturnType<typeof construir>;

const atualizar = (w: Mundo, t: number) => {
  const { esq, dir, a } = extremos(t);
  w.viga.rotation.z = a;
  w.ponteiro.rotation.z = a * 5.5;
  w.pEsq.position.set(esq.x, esq.y - CORRENTE, 0);
  w.pDir.position.set(dir.x, dir.y - CORRENTE, 0);
  // Carros caem no prato um depois do outro, no ritmo da fala
  let cont = 0;
  for (let k = 0; k < N_TOTAL - 1; k++) {
    const quando = tDe(k + 2);
    const idade = t - quando;
    if (idade < 0) break;
    const [x, z] = slotXZ(k + (k >= HEROI_SLOT ? 1 : 0));
    const e = Math.min(1, idade / 0.4);
    const cai = (1 - e) * (1 - e);
    const pop = 0.82 + 0.18 * Math.min(1, idade / 0.18);
    w.frota.pos(cont, x, 0.6 + 14 * cai, z, pop);
    cont++;
  }
  w.frota.fim(cont);
};

const Cena3D: React.FC<{ t: number }> = ({ t }) => {
  const { gl, scene, camera: cam, size } = useThree();
  const w = useMemo(() => construir(gl), [gl]);
  const composer = useMemo(() => {
    const c0 = compositor3d(gl, scene, cam, size, 0.3);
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
  pc.far = 3200;
  pc.lookAt(e.l);
  pc.updateProjectionMatrix();
  atualizar(w, t);
  focar(composer, e.p.distanceTo(e.l));
  useFrame(() => composer.render(), 1);
  return <primitive object={w.raiz} />;
};

const Contador: React.FC<{ t: number; de: number; ate: number }> = ({ t, de, ate }) => {
  const op = janela(t, de, de + 0.3, ate - 0.3, ate);
  if (op <= 0) return null;
  const n = Math.min(N_TOTAL, Math.floor(nDe(t)));
  return (
    <>
      <AbsoluteFill style={{ opacity: op, background: "linear-gradient(180deg, rgba(6,8,14,.8) 0%, rgba(6,8,14,.4) 24%, rgba(6,8,14,0) 36%)" }} />
      <div style={{ position: "absolute", top: 210, left: 0, right: 0, textAlign: "center", opacity: op, fontFamily: SPACE, fontWeight: 700, lineHeight: 1 }}>
        <div style={{ fontSize: 210, letterSpacing: -6, background: DEGRADE, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", filter: "drop-shadow(0 4px 18px rgba(0,0,0,.8))" }}>{n}</div>
        <div style={{ fontSize: 48, color: "#fff", textShadow: "0 4px 22px rgba(0,0,0,.85)", marginTop: 6 }}>{n === 1 ? "carro popular" : "carros populares"}</div>
      </div>
    </>
  );
};

const ETIQUETAS: Et[] = [
  [5.1, 8.3, "Boeing 747-8", () => [am[0], am[1] + 6, am[2] + 20]],
  [9.9, 13.2, "carro popular", () => [hm[0], hm[1] + 1.8, hm[2]]],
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
      <Capa t={t} ate={3.9} a="QUANTOS CARROS" b="= 1 AVIÃO?" />
      <Etiqueta t={t} lista={ETIQUETAS} cam={e} />
      <Numero t={t} de={12.6} ate={15.2} valor="0,9 t" unidade="um carro popular" />
      <Numero t={t} de={21.3} ate={26.1} valor="447 t" unidade="o avião no peso máximo" />
      <Contador t={t} de={26.4} ate={47.0} />
      <Numero t={t} de={47.2} ate={55.3} valor="≈ 500" unidade="carros = 1 avião" />
      <Assinatura t={t} de={55.6} a="E UM NAVIO" b="INTEIRO?" />
      <Legenda t={t} fps={fps} blocos={blocos} />
      <Escuro t={t} cortes={[]} fim={DURACAO} />
      <Audio src={staticFile("sons.wav")} volume={0.55} />
      <Audio src={staticFile("musica.wav")} volume={1} />
      <Audio src={staticFile("narracao.wav")} />
    </AbsoluteFill>
  );
};

export const RemotionRoot: React.FC = () => <Composition id="Video" component={Video} durationInFrames={Math.round(DURACAO * 30)} fps={30} width={1080} height={1920} />;
