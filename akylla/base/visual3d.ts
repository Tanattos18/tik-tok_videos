import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { GTAOPass } from "three/examples/jsm/postprocessing/GTAOPass.js";
import { BokehPass } from "three/examples/jsm/postprocessing/BokehPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";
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

// Detalhe de superfície (25/11/2026): tira o "plástico liso". Cada material ganha uma variação procedural de tom (±7%) e de
// aspereza calculada pela posição no mundo (ruído em 2 escalas), então duas caixas iguais nunca ficam idênticas e superfícies
// grandes ganham manchas suaves. Não mexe em material com textura (map) nem nos marcados com userData.liso = true (olhos, telas).
const RUIDO_GLSL = `
varying vec3 vPosMundo;
float hash3(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float ruido3(vec3 x) {
  vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(hash3(i), hash3(i + vec3(1,0,0)), f.x), mix(hash3(i + vec3(0,1,0)), hash3(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(hash3(i + vec3(0,0,1)), hash3(i + vec3(1,0,1)), f.x), mix(hash3(i + vec3(0,1,1)), hash3(i + vec3(1,1,1)), f.x), f.y), f.z);
}
float detalhe() { return 0.6 * ruido3(vPosMundo * 0.35) + 0.4 * ruido3(vPosMundo * 2.2); }
`;
const detalhar = (m: THREE.MeshStandardMaterial) => {
  if (m.userData.detalhado || m.userData.liso || m.map) return;
  m.userData.detalhado = true;
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = "varying vec3 vPosMundo;\n" + sh.vertexShader.replace("#include <project_vertex>", `#include <project_vertex>
      vec4 pmDet = vec4(transformed, 1.0);
      #ifdef USE_INSTANCING
        pmDet = instanceMatrix * pmDet;
      #endif
      vPosMundo = (modelMatrix * pmDet).xyz;`);
    sh.fragmentShader = RUIDO_GLSL + sh.fragmentShader
      .replace("#include <color_fragment>", "#include <color_fragment>\n  float nDet = detalhe();\n  diffuseColor.rgb *= 0.93 + 0.14 * nDet;")
      .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\n  roughnessFactor = clamp(roughnessFactor + (nDet - 0.5) * 0.3, 0.04, 1.0);");
  };
  m.customProgramCacheKey = () => "detalhe-v1";
};

export type OpcoesVisual = { sol?: [number, number, number]; alvo?: [number, number, number]; area?: number; quente?: boolean; raioMax?: number };

export const aplicarVisual3d = (raiz: THREE.Object3D, op: OpcoesVisual = {}) => {
  arredondar(raiz, op.raioMax);
  raiz.traverse((o) => {
    const m = o as THREE.Mesh;
    if (m.isMesh) {
      const basico = (m.material as THREE.MeshBasicMaterial).isMeshBasicMaterial;
      m.castShadow = !basico;
      (Array.isArray(m.material) ? m.material : [m.material]).forEach((mt) => { if ((mt as THREE.MeshStandardMaterial).isMeshStandardMaterial) detalhar(mt as THREE.MeshStandardMaterial); });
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

// Tratamento de cor de cinema (25/11/2026), no fim (depois do OutputPass, já em cores de tela): contraste em curva S,
// saturação +16%, sombras levemente frias e luzes quentes. Sem granulado (deixaria o MP4 pesado).
const TRATAMENTO_COR = {
  uniforms: { tDiffuse: { value: null } },
  vertexShader: "varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
  fragmentShader: `
    uniform sampler2D tDiffuse; varying vec2 vUv;
    void main() {
      vec4 t = texture2D(tDiffuse, vUv); vec3 c = t.rgb;
      c = mix(c, c * c * (3.0 - 2.0 * c), 0.4);
      float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
      c = mix(vec3(l), c, 1.16);
      c += (1.0 - l) * vec3(-0.012, 0.0, 0.03) + l * vec3(0.035, 0.012, -0.025);
      gl_FragColor = vec4(clamp(c, 0.0, 1.0), t.a);
    }`,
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
  c.addPass(new ShaderPass(TRATAMENTO_COR));
  return c;
};

// Mantém o desfoque centrado no personagem em foco
export const focar = (composer: EffectComposer, distancia: number) => {
  const b = composer.passes.find((p) => p instanceof BokehPass) as BokehPass | undefined;
  if (b) (b.uniforms as Record<string, { value: number }>).focus.value = distancia;
};
