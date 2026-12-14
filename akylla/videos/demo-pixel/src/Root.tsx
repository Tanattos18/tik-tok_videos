import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, Composition, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { useThree } from "@react-three/fiber";
import { Bang, ContaGiros, Etiqueta8, Fundo8, TelaPixel, mat8, rpmEm, voltas, COR8 } from "../../../base/pixel";
import etapasJson from "../public/etapas.json";

// Demo do formato "pixel por dentro" (14/12/2026): motor de 1 cilindro, 4 tempos, em corte. Imagem e som saem da mesma conta
// (voltas(t) da base/pixel.tsx e sons/sintetizar.py leem o mesmo public/etapas.json): cada "BANG!" cai no quadro da explosão.
const FPS = 30;
const ETAPAS = etapasJson as [number, number][];
const DUR = 8;
const R = 1, L = 3.2; // raio da manivela e comprimento da biela

// explosão a cada 2 voltas (4 tempos), na volta par
const ultimaExplosao = (t: number) => {
  const n = Math.floor(voltas(t, ETAPAS) / 2);
  if (n < 1) return -1;
  let a = t;
  while (a > t - 0.5 && Math.floor(voltas(a, ETAPAS) / 2) === n) a -= 1 / 240;
  return a + 1 / 240;
};

const Motor: React.FC<{ t: number }> = ({ t }) => {
  const m = useMemo(() => {
    const g = new THREE.Group();
    const caixa = (w: number, h: number, d: number, cor: string, x: number, y: number, z = 0, brilho = 0) => {
      const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat8(cor, brilho));
      o.position.set(x, y, z); g.add(o); return o;
    };
    caixa(0.35, 4.4, 1.6, "#5a6378", -1.35, 3.4); // paredes do cilindro (corte)
    caixa(0.35, 4.4, 1.6, "#5a6378", 1.35, 3.4);
    caixa(3.05, 0.5, 1.6, "#6b7590", 0, 5.85); // cabeçote
    const pistao = caixa(2.3, 1.1, 1.3, "#c9d0d9", 0, 0);
    const biela = caixa(0.32, L, 0.3, "#8b3dff", 0, 0);
    const manivela = new THREE.Group(); g.add(manivela);
    const disco = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.35, 0.4, 16), mat8("#3b6bff")); disco.rotation.x = Math.PI / 2; manivela.add(disco);
    const pino = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.6, 8), mat8("#12d6ff", 0.3)); pino.rotation.x = Math.PI / 2; pino.position.y = R; manivela.add(pino);
    const vAdm = caixa(0.18, 0.9, 0.18, "#7be3a3", -0.6, 6.1), vEsc = caixa(0.18, 0.9, 0.18, "#ff9a6a", 0.6, 6.1);
    caixa(0.22, 0.5, 0.22, "#f4f1e8", 0, 6.25); // vela
    const fogo = new THREE.Mesh(new THREE.SphereGeometry(0.9, 10, 8), new THREE.MeshBasicMaterial({ color: COR8.amarelo, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
    g.add(fogo);
    g.add(new THREE.HemisphereLight(0xb8d4ff, 0x241a4a, 1.2));
    const sol = new THREE.DirectionalLight(0xffffff, 2.2); sol.position.set(4, 8, 6); g.add(sol);
    return { g, pistao, biela, manivela, vAdm, vEsc, fogo };
  }, []);
  const { camera } = useThree();
  const cam = camera as THREE.PerspectiveCamera;
  cam.fov = 34; cam.position.set(8, 5, 22); cam.lookAt(0, 3.4, 0); cam.updateProjectionMatrix();
  const v = voltas(t, ETAPAS);
  const th = v * Math.PI * 2;
  const yPino = R * Math.cos(th), xPino = R * Math.sin(th);
  const yPistao = yPino + Math.sqrt(L * L - xPino * xPino);
  m.manivela.rotation.z = -th;
  m.pistao.position.y = yPistao + 0.3;
  m.biela.position.set(xPino / 2, (yPino + yPistao) / 2, 0.5);
  m.biela.rotation.z = Math.atan2(xPino, yPistao - yPino);
  const ciclo = (v % 2) / 2; // 0-0.25 admissão, 0.25-0.5 compressão, 0.5-0.75 explosão, 0.75-1 escape
  m.vAdm.position.y = 6.1 - (ciclo < 0.25 ? Math.sin(ciclo * 4 * Math.PI) * 0.35 : 0);
  m.vEsc.position.y = 6.1 - (ciclo > 0.75 ? Math.sin((ciclo - 0.75) * 4 * Math.PI) * 0.35 : 0);
  const k = ciclo >= 0.5 ? (ciclo - 0.5) / 0.25 : 1;
  m.fogo.visible = k < 1;
  m.fogo.position.y = yPistao + 1.4;
  m.fogo.scale.setScalar(0.6 + k * 0.8);
  (m.fogo.material as THREE.MeshBasicMaterial).opacity = 1 - k;
  return <primitive object={m.g} />;
};

const Demo: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const rpm = rpmEm(t, ETAPAS);
  const rotulo = t < 2.5 ? "CÂMERA LENTA" : t < 5.5 ? "MARCHA LENTA: 800 RPM" : "3.000 RPM";
  const sub = t < 2.5 ? "1 EXPLOSÃO A CADA 2 VOLTAS" : t < 5.5 ? "7 EXPLOSÕES POR SEGUNDO" : "25 EXPLOSÕES POR SEGUNDO";
  return (
    <AbsoluteFill>
      <Fundo8 t={t} />
      <TelaPixel escala={4}>
        <Motor t={t} />
      </TelaPixel>
      <Etiqueta8 texto={rotulo} y={200} seta />
      <Etiqueta8 texto={sub} y={300} cor={COR8.amarelo} tam={34} />
      <Bang t={t} tExp={ultimaExplosao(t)} x={540} y={760} />
      <ContaGiros rpm={rpm} max={4000} />
      <Audio src={staticFile("sons.wav")} />
    </AbsoluteFill>
  );
};


export const RemotionRoot: React.FC = () => <Composition id="Demo" component={Demo} durationInFrames={DUR * FPS} fps={FPS} width={1080} height={1920} />;
