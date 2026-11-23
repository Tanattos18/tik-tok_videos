import { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, Composition, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useFrame, useThree } from "@react-three/fiber";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { fazerCamera, type Cena, type K } from "../../../base/camera";
import { liso, pchip } from "../../../base/mat";
import { cada, pontos, texPonto } from "../../../base/tres";
import { aplicarVisual3d, compositor3d, focar } from "../../../base/visual3d";
import { Audios } from "../../../base/ui";
import { Assinatura, Capa, Etiqueta, LegendaCurta, blocosCurtos, fundoEstudio, type Et, type Palavra } from "../../../base/tela";
import transcript from "../public/transcript.json";

// Olho humano em corte (desenho próprio, sem modelos de terceiros). Eixo óptico = eixo X do mundo (córnea para a esquerda);
// o corte mostra a metade de trás (z<0). Todo o movimento deriva dos tempos das palavras da narração: Q("palavra", n).
const palavras = transcript as Palavra[];
const blocos = blocosCurtos(palavras);
const norm = (s: string) => s.toLowerCase().replace(/[.,!?;:]/g, "");
const Q = (w: string, n = 0) => {
  const m = palavras.filter((p) => norm(p.text) === w);
  if (!m.length) throw new Error(`palavra não achada: ${w}`);
  return (m[n] ?? m[m.length - 1]).start;
};
const FIM = palavras[palavras.length - 1].end + 0.3;
const DURACAO = Math.ceil((FIM + 1.2) * 10) / 10;
// Mantém os tempos crescentes (o pchip exige) sem mudar os que já estão certos
const cresc = <T extends [number, ...number[]]>(ks: T[]) => {
  let u = -1;
  return ks.map((k) => ((u = Math.max(k[0], u + 0.05)), [u, ...k.slice(1)] as unknown as T));
};

// ---------- câmera ----------
const cam = (t: number, lx: number, ly: number, d: number): K => [t, lx - 0.3 * d, ly + 0.12 * d, 0.93 * d, lx, ly, 0, 38];
const CENAS: Cena[] = [
  {
    cena: 1,
    ks: cresc<K>([
      cam(0, -17, 0, 150),
      cam(Q("árvore") + 1, -17, 0, 140),
      cam(Q("córnea") - 0.3, -11, 2, 44),
      cam(Q("córnea", 1) + 2, -11, 1, 40),
      cam(Q("íris") - 0.2, -7, 2, 40),
      cam(Q("pupila") + 0.2, -7, 0, 27),
      cam(Q("cristalino") - 0.2, -3, 0, 36),
      cam(Q("músculo") - 0.3, -3, 3, 30),
      cam(Q("vítreo") - 0.3, 2, 0, 50),
      cam(Q("retina") + 0.2, 8, -1, 40),
      cam(Q("cruzam") - 0.2, -3, 0, 64),
      cam(Q("bastonetes") - 0.4, 10, -1, 24),
      cam(Q("nervo") - 0.2, 14, -2, 40),
      cam(Q("cérebro", 1), 32, -1, 60),
      cam(Q("cérebro", 2) - 0.2, 46, 3, 52),
      cam(Q("fração") + 0.5, 40, 2, 62),
      cam(Q("agora") - 0.3, 40, 2, 62),
      cam(Q("agora") + 3.2, -4, 0, 76),
      cam(Q("fundo", 2) - 0.5, 4, -1, 56),
      cam(DURACAO, 5, -1, 44),
    ]),
  },
];
const estado = fazerCamera(CENAS);

// ---------- movimento ----------
const PUPILA = pchip(
  ...(() => {
    const k = cresc<[number, number]>([
      [0, 3], [Q("pupila"), 3], [Q("fecha", 1) - 0.2, 3], [Q("fecha", 1) + 0.5, 1.4], [Q("escuro") - 0.1, 1.4], [Q("abre", 1) + 0.4, 4.1],
      [Q("cristalino"), 4.1], [Q("cristalino") + 1.2, 2.8], [DURACAO, 2.8],
    ]);
    return [k.map((x) => x[0]), k.map((x) => x[1])] as [number[], number[]];
  })(),
);
const LENTE = pchip(
  ...(() => {
    const k = cresc<[number, number]>([
      [0, 0.6], [Q("perto") - 0.1, 0.6], [Q("perto") + 0.6, 0.85], [Q("longe") - 0.1, 0.85], [Q("longe") + 0.7, 0.42], [Q("vítreo") - 0.5, 0.42], [Q("vítreo"), 0.6], [DURACAO, 0.6],
    ]);
    return [k.map((x) => x[0]), k.map((x) => x[1])] as [number[], number[]];
  })(),
);

// Raios: 3 pontos da árvore (topo, meio, base), 2 raios cada, todos convergindo no mesmo ponto da retina (invertido)
const V = (x: number, y: number, z = 0) => new THREE.Vector3(x, y, z);
const XA = -38;
const CAMINHOS: THREE.Vector3[][] = [];
for (const y0 of [16, 1, -14]) {
  const y7c = y0 * (3 / (-4 - XA));
  const Ry = -y0 * (14.2 / (-4 - XA));
  const R = V(Math.sqrt(11.5 * 11.5 - Ry * Ry), Ry);
  for (const s of [-1, 1]) {
    const y7 = y7c + s * 1.1;
    CAMINHOS.push([V(XA, y0), V(-13.4, y0 + (y7 - y0) * 0.836), V(-7, y7), V(-3.2, y7 * 0.45), R]);
  }
}
const TEMPOS_RAIO = [Q("árvore"), Q("córnea") + 0.3, Q("pupila") + 0.5, Q("cristalino") + 0.6, Q("retina") + 0.3];
const CABECA = pchip(TEMPOS_RAIO.map((t, i) => t + i * 0.001), [0, 1, 2, 3, 4]);
const NERVO = new THREE.CatmullRomCurve3([V(11.4, -3), V(18, -3.5, 0.5), V(26, -1), V(33, 0)], false, "catmullrom", 0.4);

const arvore = () => {
  const g = new THREE.Group();
  const tronco = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.9, 10, 20), new THREE.MeshStandardMaterial({ color: "#7a4a2a", roughness: 0.8 }));
  tronco.position.y = -9;
  const verde = new THREE.MeshStandardMaterial({ color: "#2fbf71", roughness: 0.6, emissive: "#0c3a22" });
  const c1 = new THREE.Mesh(new THREE.ConeGeometry(8, 14, 28), verde);
  c1.position.y = 3;
  const c2 = new THREE.Mesh(new THREE.ConeGeometry(6, 12, 28), verde);
  c2.position.y = 10;
  g.add(tronco, c1, c2);
  const o = new THREE.Group();
  g.position.y = -1;
  o.add(g);
  return o;
};

const construir = (gl: THREE.WebGLRenderer) => {
  const pm = new THREE.PMREMGenerator(gl);
  const ambiente = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  const raiz = new THREE.Group();
  raiz.add(new THREE.Mesh(new THREE.SphereGeometry(400, 48, 24), new THREE.MeshBasicMaterial({ map: fundoEstudio(), side: THREE.BackSide, fog: false, toneMapped: false })));
  raiz.add(new THREE.HemisphereLight("#ffffff", "#2b2440", 1.2), new THREE.DirectionalLight("#ffffff", 2.4));
  const contra = new THREE.PointLight("#7fb6ff", 2.2, 120, 1.4);
  contra.position.set(20, 14, -12);
  const roxa = new THREE.PointLight("#8b3dff", 2.0, 90, 1.6);
  roxa.position.set(-30, -10, 14);
  raiz.add(contra, roxa);

  const mat = (cor: string, o: Partial<THREE.MeshStandardMaterialParameters> = {}) => new THREE.MeshStandardMaterial({ color: cor, roughness: 0.5, metalness: 0.05, side: THREE.DoubleSide, ...o });
  const lathe = (pts: [number, number][], m: THREE.Material) => new THREE.Mesh(new THREE.LatheGeometry(pts.map((p) => new THREE.Vector2(p[0], p[1])), 72, Math.PI / 2, Math.PI), m);
  const arco = (R: number, a0: number, a1: number, n = 36): [number, number][] =>
    Array.from({ length: n + 1 }, (_, i) => {
      const a = a0 + ((a1 - a0) * i) / n;
      return [R * Math.cos(a), R * Math.sin(a)];
    });
  const D = Math.PI / 180;

  // ----- olho (referencial do olho: eixo = Y, frente = +Y; o grupo gira para o eixo ficar em X) -----
  const olho = new THREE.Group();
  olho.rotation.z = Math.PI / 2;
  raiz.add(olho);
  const esclera = lathe([...arco(12, -90 * D, 41.8 * D)], mat("#f4eee6", { roughness: 0.55 }));
  const cornPts: [number, number][] = Array.from({ length: 24 }, (_, i) => {
    const b = 70 * D * (1 - i / 23);
    return [9.5 * Math.sin(b), 4.8 + 9.5 * Math.cos(b)];
  });
  const cornea = lathe(cornPts, mat("#bfe3ff", { transparent: true, opacity: 0.28, roughness: 0.05, metalness: 0.1, depthWrite: false }));
  const coroide = lathe(arco(11.7, -90 * D, 10 * D), mat("#8a2d2d", { roughness: 0.7 }));
  const retina = lathe(arco(11.55, -90 * D, 8 * D), mat("#e8693f", { roughness: 0.6, emissive: "#3a0f06" }));
  const vitreo = lathe(arco(11.3, -90 * D, -4 * D), mat("#a9dcff", { transparent: true, opacity: 0.1, depthWrite: false }));
  olho.add(esclera, cornea, coroide, retina, vitreo);

  // íris: duas "paredes" cortadas + o anel de trás, que muda com a pupila
  const matIris = mat("#2f86d6", { roughness: 0.35, emissive: "#0b2a55" });
  const iris = new THREE.Mesh(new THREE.RingGeometry(3, 8.8, 64, 1, 0, Math.PI), matIris);
  iris.rotation.x = -Math.PI / 2;
  iris.position.y = 7.2;
  const parede = [1, -1].map(() => {
    const b = new THREE.Mesh(new THREE.BoxGeometry(1, 0.7, 0.5), matIris);
    b.position.set(0, 7.2, -0.25);
    return b;
  });
  olho.add(iris, ...parede);

  // cristalino (meia lente + face do corte) e músculo ciliar
  const matLente = mat("#e9f6ff", { transparent: true, opacity: 0.62, roughness: 0.08, metalness: 0.1, depthWrite: false });
  const lente = new THREE.Group();
  lente.position.y = 3.5;
  const corpoL = new THREE.Mesh(new THREE.SphereGeometry(4.5, 40, 28, Math.PI, Math.PI), matLente);
  const corte = new THREE.Mesh(new THREE.CircleGeometry(4.5, 40), mat("#d7ecff", { transparent: true, opacity: 0.8 }));
  lente.add(corpoL, corte);
  const musculo = new THREE.Mesh(new THREE.TorusGeometry(5.6, 0.9, 14, 40, Math.PI), mat("#e0708a", { roughness: 0.6 }));
  musculo.rotation.x = -Math.PI / 2;
  musculo.position.y = 3.5;
  olho.add(lente, musculo);

  // fotorreceptores (bastonetes brancos, cones coloridos) sobre a retina
  const tex = texPonto();
  const NR = 420;
  const recep = pontos(NR, 0.5, tex, false);
  cada(NR, (i) => {
    const a = (-88 + (i * 97.3) % 92) * D;
    const ph = Math.PI / 2 + 0.1 + ((i * 0.7311) % 1) * (Math.PI - 0.2);
    const rr = 11.45 * Math.cos(a);
    recep.p.setXYZ(i, rr * Math.sin(ph), 11.45 * Math.sin(a), rr * Math.cos(ph));
  });
  recep.p.needsUpdate = true;
  olho.add(recep.obj);

  // nervo óptico (feixe de fibras) e cérebro
  const nervo = new THREE.Group();
  nervo.add(new THREE.Mesh(new THREE.TubeGeometry(NERVO, 60, 1.5, 16), mat("#f2e2b0", { roughness: 0.5 })));
  raiz.add(nervo);
  const cerebroG = new THREE.SphereGeometry(12, 96, 64);
  const pos = cerebroG.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const k = 1 + 0.05 * Math.sin(x * 0.9) * Math.sin(y * 1.1 + 1) + 0.04 * Math.sin(z * 1.3 + x * 0.5) + 0.03 * Math.sin((x + y) * 1.7);
    pos.setXYZ(i, x * k * 1.15, y * k * 0.86, z * k * 0.9);
  }
  cerebroG.computeVertexNormals();
  const matCer = mat("#e79bb3", { roughness: 0.55, emissive: "#000000", side: THREE.FrontSide });
  const cerebro = new THREE.Mesh(cerebroG, matCer);
  cerebro.position.set(46, 0, 0);
  raiz.add(cerebro);

  // árvore grande, e as pequenas: de cabeça para baixo na retina, em pé no cérebro
  const arv = arvore();
  arv.position.set(XA, 0, 0);
  const miniRetina = arvore();
  miniRetina.position.set(9.6, 0, -1);
  const miniCerebro = arvore();
  miniCerebro.position.set(46, 19, 0);
  raiz.add(arv, miniRetina, miniCerebro);

  // luz (pontos) e pulsos elétricos
  const luz = pontos(CAMINHOS.length * 40, 0.9, tex, true);
  const pulsos = pontos(22, 0.9, tex, true);
  raiz.add(luz.obj, pulsos.obj);

  aplicarVisual3d(raiz, { sol: [10, 24, 40], alvo: [0, 0, 0], area: 80, raioMax: 0.03 });
  [cornea, vitreo, corpoL, corte].forEach((m) => (m.castShadow = m.receiveShadow = false));
  return { raiz, olho, iris, parede, lente, corte, musculo, recep, luz, pulsos, miniRetina, miniCerebro, matCer, ambiente, arv };
};
type Mundo = ReturnType<typeof construir>;

const atualizar = (m: Mundo, t: number) => {
  // pupila
  const p = PUPILA(t);
  m.iris.geometry.dispose();
  m.iris.geometry = new THREE.RingGeometry(p, 8.8, 64, 1, 0, Math.PI);
  m.parede.forEach((b, i) => {
    b.scale.x = 8.8 - p;
    b.position.x = (i ? -1 : 1) * (p + 8.8) / 2;
  });
  // cristalino engorda (perto) ou afina (longe); o músculo acompanha
  const sy = LENTE(t);
  const k = (sy - 0.42) / 0.43;
  m.lente.scale.set(1 - 0.12 * k, sy, 1 - 0.12 * k);
  m.musculo.scale.set(1 - 0.1 * k, 1, 1 - 0.1 * k);
  // luz
  const h = CABECA(t);
  const tNerv = Q("elétrico");
  CAMINHOS.forEach((pts, ci) => {
    for (let j = 0; j < 40; j++) {
      const i = ci * 40 + j;
      if (h <= 0.02) {
        m.luz.c.setXYZ(i, 0, 0, 0);
        continue;
      }
      const u = (((j / 40 + t * 0.14 + ci * 0.07) % 1) * Math.min(h, 4)) as number;
      const s = Math.min(3, Math.floor(u));
      const q = u - s;
      const a = pts[s], b = pts[s + 1];
      m.luz.p.setXYZ(i, a.x + (b.x - a.x) * q, a.y + (b.y - a.y) * q, a.z + (b.z - a.z) * q + 0.4);
      m.luz.c.setXYZ(i, 1, 0.88, 0.45);
    }
  });
  m.luz.p.needsUpdate = m.luz.c.needsUpdate = true;
  // pulsos elétricos no nervo
  cada(m.pulsos.n, (i) => {
    if (t < tNerv) return m.pulsos.c.setXYZ(i, 0, 0, 0);
    const q = ((i / m.pulsos.n + (t - tNerv) * 0.3) % 1);
    const v = NERVO.getPoint(q);
    m.pulsos.p.setXYZ(i, v.x, v.y, v.z + 0.9);
    m.pulsos.c.setXYZ(i, 1, 0.8, 0.15);
  });
  m.pulsos.p.needsUpdate = m.pulsos.c.needsUpdate = true;
  // fotorreceptores acendem quando a narração fala deles
  const luzR = liso(t, Q("bastonetes") - 0.5, Q("bastonetes") + 0.3);
  cada(m.recep.n, (i) => {
    const cone = i % 14 < 1;
    const br = 0.25 + 0.75 * luzR * (0.55 + 0.45 * Math.sin(t * 4 + i));
    const cor = cone ? [[1, 0.3, 0.3], [0.3, 1, 0.4], [0.35, 0.5, 1]][i % 3] : [1, 1, 0.9];
    m.recep.c.setXYZ(i, cor[0] * br, cor[1] * br, cor[2] * br);
  });
  m.recep.c.needsUpdate = true;
  // árvore pequena invertida na retina (aparece quando os raios se cruzam) e em pé no cérebro
  const sR = 0.17 * liso(t, Q("cruzam") + 1, Q("cruzam") + 2) * (1 - liso(t, Q("cérebro", 2) - 0.3, Q("cérebro", 2) + 0.3));
  m.miniRetina.scale.set(Math.max(0.001, sR), Math.max(0.001, sR), Math.max(0.001, sR));
  m.miniRetina.rotation.z = Math.PI;
  const sC = 0.3 * liso(t, Q("pé") - 0.3, Q("pé") + 0.4);
  m.miniCerebro.scale.setScalar(Math.max(0.001, sC));
  m.matCer.emissive.set("#ff6a9a").multiplyScalar(0.55 * liso(t, Q("desvira", 1) - 0.2, Q("desvira", 1) + 0.5) * (0.7 + 0.3 * Math.sin(t * 6)));
};

const Cena3D: React.FC<{ t: number }> = ({ t }) => {
  const { gl, scene, camera, size } = useThree();
  const m = useMemo(() => construir(gl), [gl]);
  const composer = useMemo(() => {
    const c = compositor3d(gl, scene, camera, size, 0.35);
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = 0.9;
    scene.environment = m.ambiente;
    return c;
  }, [gl, scene, camera, size, m]);
  scene.environmentIntensity = 0.5;
  const c = estado(t);
  const pc = camera as THREE.PerspectiveCamera;
  pc.position.copy(c.p);
  pc.up.copy(c.up);
  pc.fov = c.fov;
  pc.near = 0.5;
  pc.far = 800;
  pc.lookAt(c.l);
  pc.updateProjectionMatrix();
  atualizar(m, t);
  focar(composer, c.p.distanceTo(c.l));
  useFrame(() => composer.render(), 1);
  return <primitive object={m.raiz} />;
};

const ETIQUETAS: Et[] = (
  [
    ["córnea", 0, "córnea", [-13.8, 6, 0]],
    ["íris", 0, "íris", [-7.2, 7.5, 0]],
    ["pupila", 0, "pupila", [-7.2, 0.3, 0]],
    ["cristalino", 0, "cristalino", [-3.5, -5, 0]],
    ["músculo", 0, "músculo ciliar", [-3.5, 6.6, 0]],
    ["vítreo", 0, "humor vítreo", [3, -4, 0]],
    ["retina", 0, "retina", [10, 7.5, 0]],
    ["bastonetes", 0, "bastonetes", [10.8, 4, 0]],
    ["cones", 0, "cones", [10.8, -4.5, 0]],
    ["nervo", 0, "nervo óptico", [22, -4.5, 0]],
    ["cérebro", 2, "cérebro", [46, -10, 0]],
  ] as [string, number, string, [number, number, number]][]
).map(([w, n, txt, p]) => [Q(w, n), Q(w, n) + 2.6, txt, () => p] as Et);

const Video: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  const c = estado(t);
  return (
    <AbsoluteFill style={{ background: "#0b0d12" }}>
      <ThreeCanvas width={width} height={height} style={{ position: "absolute" }} shadows gl={{ antialias: true }}>
        <Cena3D t={t} />
      </ThreeCanvas>
      <Capa t={t} ate={Q("vamos") - 0.2} a="DE CABEÇA" b="PARA BAIXO" />
      <Etiqueta t={t} lista={ETIQUETAS} cam={c} />
      <Assinatura t={t} de={FIM} a="O OLHO" />
      <LegendaCurta t={t} blocos={blocos} />
      <Audios volume={0.2} />
    </AbsoluteFill>
  );
};
export const RemotionRoot: React.FC = () => <Composition id="Video" component={Video} durationInFrames={Math.round(DURACAO * 30)} fps={30} width={1080} height={1920} />;
