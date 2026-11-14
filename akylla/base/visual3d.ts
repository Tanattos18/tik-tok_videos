import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { GTAOPass } from "three/examples/jsm/postprocessing/GTAOPass.js";
import { BokehPass } from "three/examples/jsm/postprocessing/BokehPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

// Cópia do visual 3D do Lumi (lumi/src/turma/visual3d.ts) para os vídeos do canal; raioMax limita o arredondamento (fração da caixa: com geometria unitária escalada, use ~0.04).
// Visual 3D padrão desde o EP 07 (aprovado pelo usuário em 07/11/2026): blocos arredondados, sombras reais,
// oclusão de ambiente (cantos escurecidos), luz quente com sombra azulada e desfoque leve de fundo.
// Uso: no useMemo do mundo, chame aplicarVisual3d(w.raiz, { sol: [x,y,z], alvo: [x,y,z] }) uma vez;
// troque o composer por compositor3d(gl, scene, camera, size); a cada quadro, chame focar(composer, dist)
// com a distância da câmera até o personagem em foco. Na <ThreeCanvas> passe a prop `shadows`.

const arredondar = (raiz: THREE.Object3D, raioMax = 99) => {
  const cache = new Map<string, THREE.BufferGeometry>();
  raiz.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    const g = m.geometry as THREE.BoxGeometry;
    if (g.type !== "BoxGeometry") return;
    const { width: w, height: h, depth: d } = g.parameters;
    const k = `${w.toFixed(3)}|${h.toFixed(3)}|${d.toFixed(3)}`;
    if (!cache.has(k)) cache.set(k, new RoundedBoxGeometry(w, h, d, 2, Math.min(Math.min(w, h, d) * 0.14, raioMax)));
    m.geometry = cache.get(k)!;
  });
};

export type OpcoesVisual = { sol?: [number, number, number]; alvo?: [number, number, number]; area?: number; quente?: boolean; raioMax?: number };

export const aplicarVisual3d = (raiz: THREE.Object3D, op: OpcoesVisual = {}) => {
  arredondar(raiz, op.raioMax);
  raiz.traverse((o) => {
    const m = o as THREE.Mesh;
    if (m.isMesh) {
      const basico = (m.material as THREE.MeshBasicMaterial).isMeshBasicMaterial;
      m.castShadow = !basico;
      m.receiveShadow = !basico;
      // Manchas de sombra falsas no chão saem: a sombra agora é de verdade
      if ((m.geometry as THREE.PlaneGeometry).type === "PlaneGeometry" && (m.material as THREE.Material).transparent && Math.abs(m.rotation.x + Math.PI / 2) < 0.01) m.visible = false;
    }
    const l = o as THREE.DirectionalLight;
    if (l.isDirectionalLight) {
      const [ax, ay, az] = op.alvo ?? [0, 4, 0];
      const [sx, sy, sz] = op.sol ?? [ax - 24, 34, az + 14];
      l.castShadow = true;
      if (op.quente !== false) l.color.set(0xffd9a8);
      l.position.set(sx, sy, sz);
      l.target.position.set(ax, ay, az);
      l.target.updateMatrixWorld();
      raiz.add(l.target);
      l.shadow.mapSize.set(4096, 4096);
      const a = op.area ?? 24;
      const c = l.shadow.camera as THREE.OrthographicCamera;
      c.left = -a; c.right = a; c.top = a; c.bottom = -a; c.near = 1; c.far = 200;
      c.updateProjectionMatrix();
      l.shadow.bias = -0.0004;
      l.shadow.normalBias = 0.04;
      l.shadow.radius = 4;
    }
    const h = o as THREE.HemisphereLight;
    if (h.isHemisphereLight && op.quente !== false) { h.color.set(0xb8d4ff); h.groundColor.set(0x6a5a8a); }
  });
};

export const compositor3d = (gl: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.Camera, size: { width: number; height: number }, bloom = 0.32) => {
  gl.shadowMap.enabled = true;
  gl.shadowMap.type = THREE.PCFSoftShadowMap;
  const c = new EffectComposer(gl);
  c.setPixelRatio(1);
  c.setSize(size.width, size.height);
  c.addPass(new RenderPass(scene, camera));
  const ao = new GTAOPass(scene, camera, size.width, size.height);
  ao.updateGtaoMaterial({ radius: 1.2, distanceExponent: 1.4, thickness: 1.5, scale: 1.3, samples: 16 });
  c.addPass(ao);
  c.addPass(new UnrealBloomPass(new THREE.Vector2(size.width / 2, size.height / 2), bloom, 0.5, 1.15));
  const bokeh = new BokehPass(scene, camera, { focus: 10, aperture: 0.0007, maxblur: 0.004 });
  c.addPass(bokeh);
  c.addPass(new OutputPass());
  return c;
};

// Mantém o desfoque centrado no personagem em foco
export const focar = (composer: EffectComposer, distancia: number) => {
  const b = composer.passes.find((p) => p instanceof BokehPass) as BokehPass | undefined;
  if (b) (b.uniforms as Record<string, { value: number }>).focus.value = distancia;
};
