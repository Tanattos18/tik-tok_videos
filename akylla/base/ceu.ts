/// <reference path="./arquivos.d.ts" />
import * as THREE from "three";
import { RGBELoader } from "three/examples/jsm/loaders/RGBELoader.js";
import { Sky } from "three/examples/jsm/objects/Sky.js";
import hdrNublado from "./texturas/kloofendal_overcast_puresky_2k.hdr";

// Céu e luz ambiente (testado na demo Tacoma v2, 25/11/2026). Duas peças:
// 1) HDRI: foto 360° de céu que ilumina e reflete na cena. Use SEMPRE no lugar do RoomEnvironment (luz de "sala").
//    Carregue fora do canvas com useTexturas() (base/texturas.ts) e aplique dentro da cena com usarHdri().
// 2) criarCeu(): céu físico do three.js (Sky.js) com sol, para cena de EXTERIOR de dia ou pôr do sol.
//    Precisa de exposição baixa (gl.toneMappingExposure ~0,5) senão estoura de branco.

export const HDR_NUBLADO = hdrNublado;

// Carrega o .hdr (equiretangular). Não precisa do renderer: chame antes de montar o <ThreeCanvas>.
export const carregarHdri = (url: string = HDR_NUBLADO) =>
  new Promise<THREE.DataTexture>((ok, erro) =>
    new RGBELoader().load(url, (t) => { t.mapping = THREE.EquirectangularReflectionMapping; ok(t); }, undefined, erro));

// Dentro da cena (precisa do gl): vira scene.environment (luz e reflexo) e, se fundo = true, o céu visível.
// Chame dentro de useMemo para gerar o PMREM uma vez só. intensidade ~0,9 de luz; o fundo um pouco mais escuro (0,85).
export const usarHdri = (gl: THREE.WebGLRenderer, scene: THREE.Scene, hdr: THREE.DataTexture, op: { fundo?: boolean; intensidade?: number } = {}) => {
  const env = new THREE.PMREMGenerator(gl).fromEquirectangular(hdr).texture;
  scene.environment = env;
  scene.environmentIntensity = op.intensidade ?? 0.9;
  if (op.fundo) { scene.background = hdr; scene.backgroundIntensity = 0.85; }
  return env;
};

export type OpcoesCeu = { elevacao?: number; azimute?: number; turbidez?: number; rayleigh?: number; mie?: number; mieG?: number };
// Valores que não estouram de branco (meio-dia): elevação 38°, turbidez 2,5, rayleigh 2,4, mie 0,003.
export const CEU_DIA: OpcoesCeu = { elevacao: 38, azimute: 210, turbidez: 2.5, rayleigh: 2.4, mie: 0.003, mieG: 0.8 };
export const CEU_POR_DO_SOL: OpcoesCeu = { elevacao: 3, azimute: 250, turbidez: 8, rayleigh: 2.6, mie: 0.005, mieG: 0.8 };

// Céu físico. A caixa do Sky tem que caber no camera.far: escala 2400 = metade 1200, então use far >= 1300
// (ou passe outra escala). Chame acompanhar(camera) a cada quadro. Adicione DEPOIS do aplicarVisual3d (ele mexe em materiais).
export const criarCeu = (op: OpcoesCeu = CEU_DIA, escala = 2400) => {
  const ceu = new Sky();
  ceu.scale.setScalar(escala);
  const u = ceu.material.uniforms, solDir = new THREE.Vector3();
  const ajustar = (o: OpcoesCeu) => {
    const v = { ...CEU_DIA, ...o };
    solDir.setFromSphericalCoords(1, THREE.MathUtils.degToRad(90 - v.elevacao!), THREE.MathUtils.degToRad(v.azimute!));
    u.turbidity.value = v.turbidez; u.rayleigh.value = v.rayleigh; u.mieCoefficient.value = v.mie; u.mieDirectionalG.value = v.mieG;
    u.sunPosition.value.copy(solDir);
  };
  ajustar(op);
  // solDir serve para alinhar a luz direcional (sol.position = solDir * 200) e o reflexo da água
  return { ceu, solDir, ajustar, acompanhar: (camera: THREE.Camera) => ceu.position.copy(camera.position) };
};
