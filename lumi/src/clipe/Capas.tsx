import { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { loadFont } from "@remotion/google-fonts/Baloo2";
import { ELOA, LUMI, criarPessoa } from "../turma/pessoa";
import { aplicarVisual3d } from "../turma/visual3d";
import { criarBubu } from "../ep2/bubu";
import { Palavra } from "../marca/Marca";

// Capas no padrão do estudo do nicho: um rosto enorme olhando para a câmera, 1 a 3 palavras, fundo de uma cor só.
const BALOO = loadFont("normal", { weights: ["800"], subsets: ["latin"] }).fontFamily;
export const POSE = { t: 1, fase: 0, andar: 0, danca: 0, batida: 0, fala: 0, ergue: 0, aceno: 0, piscar: 0, medo: 0, triste: 0, pitch: 0, olhaX: 0, olhaY: 0, luz: 0, salto: 0 };
type V = [number, number, number];

export const caixa = (pai: THREE.Object3D, cor: number, w: number, h: number, d: number, x: number, y: number, z: number, brilho = 0.15) => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshLambertMaterial({ color: cor, emissive: cor, emissiveIntensity: brilho }));
  m.position.set(x, y, z);
  pai.add(m);
  return m;
};

const Cena = ({ montar, cam, alvo, fov }: { montar: (raiz: THREE.Group) => void; cam: V; alvo: V; fov: number }) => {
  const { camera } = useThree();
  const raiz = useMemo(() => {
    const r = new THREE.Group();
    r.add(new THREE.HemisphereLight(0xffffff, 0x8a7aa8, 2.4));
    r.add(new THREE.DirectionalLight(0xffe2bc, 2.8));
    montar(r);
    aplicarVisual3d(r, { alvo: [alvo[0], alvo[1], alvo[2]], sol: [alvo[0] - 6, alvo[1] + 9, alvo[2] + 10], area: 8 });
    return r;
  }, [montar, alvo]);
  const c = camera as THREE.PerspectiveCamera;
  c.position.set(...cam);
  c.lookAt(...alvo);
  c.fov = fov;
  c.updateProjectionMatrix();
  return <primitive object={raiz} />;
};

export const Capa = ({ fundo, montar, cam, alvo, fov, linhas, cores, lado }: { fundo: string; montar: (r: THREE.Group) => void; cam: V; alvo: V; fov: number; linhas: string[]; cores: string[]; lado: "esq" | "dir" }) => (
  <AbsoluteFill style={{ background: fundo }}>
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 55%, rgba(255,255,255,.35) 0%, rgba(255,255,255,0) 55%)" }} />
    <ThreeCanvas width={1920} height={1080} camera={{ fov, near: 0.1, far: 200 }} gl={{ antialias: true, alpha: true }} shadows>
      <Cena montar={montar} cam={cam} alvo={alvo} fov={fov} />
    </ThreeCanvas>
    <div style={{ position: "absolute", top: 40, ...(lado === "esq" ? { right: 56 } : { left: 56 }) }}>
      <Palavra texto="LUMI" cores={["#ff5a4a", "#ffc928", "#3fdc66", "#46a6ff"]} tam={22} />
    </div>
    <div style={{ position: "absolute", bottom: 50, ...(lado === "esq" ? { left: 60 } : { right: 60, textAlign: "right" }), transform: `rotate(${lado === "esq" ? -4 : 4}deg)`, fontFamily: BALOO, fontWeight: 800, lineHeight: 0.86, WebkitTextStroke: "18px #1a0f5c", paintOrder: "stroke fill", textShadow: "0 14px 0 #1a0f5c" }}>
      {linhas.map((l, i) => <div key={i} style={{ fontSize: i === linhas.length - 1 ? 230 : 150, color: cores[i] }}>{l}</div>)}
    </div>
  </AbsoluteFill>
);

const montarBloquinho = (r: THREE.Group) => {
  const l = criarPessoa(LUMI);
  l.raiz.rotation.y = -0.18;
  l.aplicar({ ...POSE, boca: 1, alegria: 0.6, maos: 1, olhaX: 0 });
  r.add(l.raiz);
  const b = caixa(r, 0x46a6ff, 1.1, 1.1, 1.1, 1.6, 3.6, 0.3, 0.35);
  b.rotation.set(0.4, 0.6, 0.2);
  const v = caixa(r, 0xff4a4a, 0.8, 0.8, 0.8, -1.5, 3.9, -0.2, 0.35);
  v.rotation.set(0.2, 0.9, -0.3);
  const a = caixa(r, 0xffc928, 0.6, 0.6, 0.6, 1.9, 2.0, 0.6, 0.35);
  a.rotation.set(0.6, 0.2, 0.4);
};
const montarVaquinha = (r: THREE.Group) => {
  const BR = 0xf6f3ec, ROSA = 0xffa3b8, PRETO = 0x1d1a24;
  const cab = new THREE.Group();
  cab.position.set(0.9, 2.4, 0);
  cab.rotation.set(0, -0.35, 0.12);
  r.add(cab);
  caixa(cab, BR, 2.2, 2.2, 2.2, 0, 0, 0);
  caixa(cab, ROSA, 2.0, 1.0, 0.8, 0, -0.75, 1.3);
  caixa(cab, PRETO, 0.25, 0.3, 0.1, -0.45, -0.6, 1.72);
  caixa(cab, PRETO, 0.25, 0.3, 0.1, 0.45, -0.6, 1.72);
  for (const s of [-1, 1]) {
    caixa(cab, 0xffffff, 0.6, 0.6, 0.06, s * 0.55, 0.35, 1.12);
    caixa(cab, PRETO, 0.3, 0.38, 0.06, s * 0.5, 0.3, 1.16);
    caixa(cab, 0xf2e2b0, 0.32, 0.7, 0.32, s * 0.8, 1.35, 0);
    caixa(cab, BR, 0.8, 0.3, 0.45, s * 1.4, 0.55, 0).rotation.z = s * -0.4;
  }
  caixa(cab, 0x8a4f2a, 0.9, 0.7, 0.06, 0.55, 0.85, 1.12);
  const e = criarPessoa(ELOA);
  e.raiz.position.set(-1.7, 0, 0.6);
  e.raiz.rotation.y = 0.3;
  e.aplicar({ ...POSE, boca: 0.9, alegria: 1, palmas: 1 });
  r.add(e.raiz);
};
const montarBanho = (r: THREE.Group) => {
  const BR = 0xf4f6fb;
  caixa(r, BR, 3.4, 1.0, 0.25, 0, 0.5, 0.95);
  caixa(r, BR, 3.4, 1.0, 0.25, 0, 0.5, -0.95);
  caixa(r, BR, 0.25, 1.0, 2.1, 1.6, 0.5, 0);
  caixa(r, BR, 0.25, 1.0, 2.1, -1.6, 0.5, 0);
  const bubu = criarBubu();
  bubu.raiz.position.set(0, 0.25, 0);
  bubu.raiz.rotation.y = -0.15;
  bubu.aplicar({ t: 1, boca: 0.9, piscar: 0, encolhido: 0, triste: 0, alegria: 1, estica: 0.5, danca: 0, batida: 0, olhaX: 0 });
  r.add(bubu.raiz);
  const esp = new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0xd8ecff, emissiveIntensity: 0.5 });
  for (let i = 0; i < 26; i++) {
    const s = new THREE.Mesh(new THREE.SphereGeometry(0.18 + ((i * 37) % 10) / 40, 14, 10), esp);
    s.position.set(-1.4 + ((i * 53) % 28) / 10, 1.0 + ((i * 17) % 5) / 14, -0.7 + ((i * 29) % 14) / 10);
    r.add(s);
  }
  const bol = new THREE.MeshPhongMaterial({ color: 0xcfeaff, emissive: 0x4a7ab0, transparent: true, opacity: 0.6, shininess: 120 });
  [[-2.2, 2.6, 0.5, 0.45], [2.3, 3.2, 0.2, 0.35], [-1.6, 3.6, -0.2, 0.3], [1.8, 2.0, 0.9, 0.25]].forEach(([x, y, z, s]) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(s, 18, 12), bol);
    m.position.set(x, y, z);
    r.add(m);
  });
};

export const CapaBloquinho = () => <Capa fundo="#ffcf2e" montar={montarBloquinho} cam={[0.9, 2.55, 4.6]} alvo={[0.15, 2.45, 0]} fov={40} linhas={["FUNK DO", "BLOQUINHO"]} cores={["#ffffff", "#46a6ff"]} lado="esq" />;
export const CapaVaquinha = () => <Capa fundo="#4fb4ff" montar={montarVaquinha} cam={[0.2, 2.2, 6.6]} alvo={[-0.2, 2.0, 0]} fov={40} linhas={["VAQUINHA", "QUADRADA"]} cores={["#ffffff", "#ffd84a"]} lado="dir" />;
export const CapaBanho = () => <Capa fundo="#3ed6c0" montar={montarBanho} cam={[-0.3, 2.3, 4.8]} alvo={[0.1, 1.5, 0]} fov={42} linhas={["HORA DO", "BANHO!"]} cores={["#ffffff", "#ffd84a"]} lado="esq" />;
