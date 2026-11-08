import { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { construirCenario } from "../ep2/cenario";
import { ELOA, LUMI, MIGUEL, criarPessoa } from "../turma/pessoa";

// Ficha da turma principal: Lumi, Eloá e Miguel lado a lado
const Cena = () => {
  const { scene, camera } = useThree();
  const raiz = useMemo(() => {
    const { raiz } = construirCenario();
    const pose = { t: 1, fase: 0, andar: 0, danca: 0, batida: 0, fala: 0, boca: 0, ergue: 0, aceno: 0, piscar: 0, medo: 0, triste: 0, alegria: 1, pitch: 0, olhaX: 0, olhaY: 0, luz: 0, salto: 0 };
    ([[ELOA, -2.6, 0.2], [LUMI, 0, 0], [MIGUEL, 2.4, -0.2]] as const).forEach(([v, x, r]) => {
      const p = criarPessoa(v);
      p.raiz.position.set(x, 4, 0);
      p.raiz.rotation.y = r;
      p.aplicar({ ...pose, aceno: v === MIGUEL ? 1 : 0 });
      raiz.add(p.raiz);
    });
    return raiz;
  }, []);
  scene.background = new THREE.Color(0x9cc8f5);
  camera.position.set(0, 6.2, 11);
  camera.lookAt(0, 5.6, 0);
  return <primitive object={raiz} />;
};

export const Turma = () => (
  <AbsoluteFill>
    <ThreeCanvas width={1920} height={1080} camera={{ fov: 36, near: 0.1, far: 1300 }} gl={{ antialias: true }}>
      <Cena />
    </ThreeCanvas>
  </AbsoluteFill>
);
