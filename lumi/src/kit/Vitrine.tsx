import { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useFrame, useThree } from "@react-three/fiber";
import { aplicarVisual3d, compositor3d } from "../turma/visual3d";
import { criarCasaTijolo, criarMuralha, criarPortao, criarPalmeira, criarDunas, criarEstabulo, criarBarco, criarArvoreGrande, criarColuna, criarTapecaria, criarVaso, criarTocha, criarCidadeAntiga } from "./biblico";
import { criarOvelha, criarCamelo, criarBurrinho, criarCachorro, criarGato, criarPomba, criarPeixe } from "./bichos";
import { criarFigurante, criarMultidao, pose } from "./figurantes";
import { criarRaiosDeLuz, criarPoeiraBrilho, criarConfete } from "./efeitos";
import { criarAguaBlocos } from "./agua";
import { criarSala, criarQuarto, criarIgrejinha } from "./lugares";
import { criarNuvens, criarPassaros } from "./vida";
import { bloco } from "./pecas";

// Vitrine do kit da Lumi (26/11/2026): composição "KitLumi" só para conferir as peças em fotos (sem áudio).
// Cada estação fica 2 s na tela: 0 cidade e muralha, 1 estábulo e bichos, 2 barco no mar, 3 árvore e efeitos, 4 sala, 5 quarto, 6 igrejinha, 7 palácio.
export const VITRINE_ESTACOES = 8;
const FPS = 30;
type Est = { cam: [number, number, number]; alvo: [number, number, number] };

const Cena = () => {
  const t = useCurrentFrame() / FPS;
  const { gl, scene, camera, size } = useThree();
  const w = useMemo(() => {
    const raiz = new THREE.Group(), vivos: ((t: number) => void)[] = [], est: Est[] = [];
    raiz.add(new THREE.HemisphereLight(0xfff1d6, 0xb88a5a, 1.6));
    const sol = new THREE.DirectionalLight(0xfff0d0, 2.4); sol.position.set(-40, 80, 60); raiz.add(sol);
    const estacao = (k: number, chao: number, cam: Est["cam"], alvo: Est["alvo"]) => { const g = new THREE.Group(); g.position.x = k * 400; raiz.add(g); bloco(g, chao, 300, 1, 300, 0, -0.5, 0); est.push({ cam: [cam[0] + k * 400, cam[1], cam[2]], alvo: [alvo[0] + k * 400, alvo[1], alvo[2]] }); return g; };
    // 0 cidade antiga, muralha com portão, palmeiras, dunas e multidão andando em volta
    { const g = estacao(0, 0xd9b676, [0, 16, 52], [0, 6, -6]);
      const m = criarMuralha({ comprimento: 60 }); m.raiz.position.set(0, 0, -18); g.add(m.raiz);
      const p = criarPortao(); p.raiz.position.set(0, 0, -15.5); g.add(p.raiz);
      const cid = criarCidadeAntiga({ largura: 50, profundidade: 30 }); cid.position.set(0, 0, -40); g.add(cid);
      const d = criarDunas({ largura: 260, profundidade: 80 }); d.position.set(0, 0, -110); g.add(d);
      [[-26, 6], [24, 4], [-34, -8]].forEach(([x, z], k) => { const pl = criarPalmeira({ semente: k + 1 }); pl.position.set(x, 0, z); g.add(pl); });
      const mult = criarMultidao(30); g.add(mult.raiz);
      vivos.push((t) => mult.atualizar((i) => { const a = t * 0.15 + (i / 30) * Math.PI * 1.2; return { x: Math.cos(a) * 26, z: -6 + Math.sin(a) * 9, ry: -a, andar: 1, bracos: i % 5 === 0 ? 1 : 0 }; })); }
    // 1 estábulo com manjedoura, ovelhas, camelo, burrinho, pastor e pomba
    { const g = estacao(1, 0x8fbf5a, [6, 7, 24], [0, 3, -2]);
      const e = criarEstabulo(); e.raiz.position.set(0, 0, -6); g.add(e.raiz);
      const bs = [[criarOvelha(), -6, 3], [criarOvelha(), -8, 6], [criarCamelo(), 10, -2], [criarBurrinho(), 7, 4], [criarCachorro(), -3, 7], [criarGato(), 3, 7]] as const;
      bs.forEach(([b, x, z], k) => { b.raiz.position.set(x, 0, z); b.raiz.rotation.y = 0.4 - k * 0.2; g.add(b.raiz); vivos.push((t) => b.atualizar(t + k)); });
      const pastor = criarFigurante("pastor", 3); pastor.raiz.position.set(-4, 0, 1); g.add(pastor.raiz); vivos.push((t) => pastor.aplicar(pose(t, { aceno: 0.6 })));
      const pomba = criarPomba({ centro: [0, 11, -4], raio: 3 }); g.add(pomba.raiz); vivos.push(pomba.atualizar); }
    // 2 barco no mar de blocos agitado, com peixes
    { const g = estacao(2, 0x2a5a7a, [14, 9, 26], [0, 2, 0]);
      const agua = criarAguaBlocos({ largura: 90, profundidade: 70 }); g.add(agua.raiz); vivos.push((t) => agua.atualizar(t, 0.8));
      const b = criarBarco(); b.raiz.position.set(0, 0.6, 0); g.add(b.raiz); vivos.push((t) => { b.raiz.rotation.z = Math.sin(t * 1.6) * 0.12; b.raiz.rotation.x = Math.sin(t * 1.1) * 0.06; });
      for (let k = 0; k < 3; k++) { const pe = criarPeixe({ cor: [0xffb02e, 0x46c6e6, 0xff74c6][k] }); pe.raiz.position.set(-6 + k * 6, 0.4, 9); g.add(pe.raiz); vivos.push((t) => pe.atualizar(t + k)); } }
    // 3 árvore grande (Zaqueu), raios de luz, poeira brilhando e confete
    { const g = estacao(3, 0x8fbf5a, [0, 10, 34], [0, 8, 0]);
      const a = criarArvoreGrande(); g.add(a.raiz);
      const r = criarRaiosDeLuz({ raio: 6 }); r.raiz.position.set(0, 0, 0); g.add(r.raiz); vivos.push((t) => r.atualizar(t, 1));
      const po = criarPoeiraBrilho({ largura: 20 }); g.add(po.raiz); vivos.push((t) => po.atualizar(t, 1));
      const c = criarConfete({ t0: 3 * 2 + 0.2 }); c.raiz.position.set(8, 0, 6); g.add(c.raiz); vivos.push(c.atualizar);
      const z = criarFigurante("povo", 8); z.raiz.position.copy(a.galhos[0]); g.add(z.raiz); vivos.push((t) => z.aplicar(pose(t, { aceno: 1 }))); }
    // 4, 5, 6 lugares da vida real
    [criarSala(), criarQuarto(), criarIgrejinha()].forEach((l, k) => { const g = estacao(4 + k, 0xd8c8a8, [0, 7, 15], [0, 3, -1]); g.add(l.raiz); });
    // 7 palácio: colunas, tapeçarias, vasos, tochas, guardas e a multidão
    { const g = estacao(7, 0xb9aa92, [0, 9, 30], [0, 5, -6]);
      for (let k = -2; k <= 2; k++) { const c = criarColuna(); c.position.set(k * 8, 0, -12); g.add(c); }
      [-12, -4, 4, 12].forEach((x, k) => { const tp = criarTapecaria({ cor: [0xb03a48, 0x5a3aa8][k % 2] }); tp.position.set(x, 4, -13.2); g.add(tp); });
      [-14, 14].forEach((x) => { const v = criarVaso(); v.position.set(x, 0, -9); v.scale.setScalar(1.6); g.add(v); });
      [-8, 8].forEach((x) => { const tc = criarTocha(); tc.raiz.position.set(x, 0, -8); tc.raiz.scale.setScalar(1.8); g.add(tc.raiz); vivos.push(tc.atualizar); });
      [-3, 3].forEach((x, k) => { const s = criarFigurante("soldado", k + 1); s.raiz.position.set(x, 0, -7); g.add(s.raiz); vivos.push((t) => s.aplicar(pose(t))); });
      const sab = criarFigurante("sabio", 4); sab.raiz.position.set(0, 0, -3); g.add(sab.raiz); vivos.push((t) => sab.aplicar(pose(t, { fala: 1 })));
      const m = criarMultidao(18); g.add(m.raiz); vivos.push((t) => m.atualizar((i) => ({ x: -12 + (i % 9) * 3, z: 4 + Math.floor(i / 9) * 3, ry: Math.PI, bracos: Math.sin(t * 2 + i) > 0.6 ? 1 : 0 }))); }
    aplicarVisual3d(raiz, { sol: [-40, 80, 60], alvo: [0, 0, 0] });
    const nuv = criarNuvens({ x0: -200, x1: 3200, z0: -300, z1: -150 }); raiz.add(nuv.raiz); vivos.push(nuv.atualizar);
    const pas = criarPassaros({ centro: [400, 30, -60] }); raiz.add(pas.raiz); vivos.push(pas.atualizar);
    return { raiz, est, atualizar: (t: number) => vivos.forEach((f) => f(t)) };
  }, []);
  const composer = useMemo(() => compositor3d(gl, scene, camera, size), [gl, scene, camera, size]);
  const k = Math.min(VITRINE_ESTACOES - 1, Math.floor(t / 2));
  scene.background = new THREE.Color(k >= 4 && k <= 6 ? 0x2a2a34 : 0x8ec8f5);
  const e = w.est[k];
  camera.position.set(...e.cam);
  camera.lookAt(...e.alvo);
  (camera as THREE.PerspectiveCamera).far = 1500; (camera as THREE.PerspectiveCamera).updateProjectionMatrix();
  w.atualizar(t);
  useFrame(() => composer.render(), 1);
  return <primitive object={w.raiz} />;
};

export const Vitrine = () => (
  <AbsoluteFill style={{ background: "#8ec8f5" }}>
    <ThreeCanvas width={1920} height={1080} camera={{ fov: 40, near: 0.1, far: 1500 }} gl={{ antialias: true }} shadows>
      <Cena />
    </ThreeCanvas>
  </AbsoluteFill>
);
