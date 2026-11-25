/// <reference path="./arquivos.d.ts" />
import * as THREE from "three";
import { Water } from "three/examples/jsm/objects/Water.js";
import normaisUrl from "./texturas/waternormals.jpg";

// Água com reflexo e ondas (Water.js do three.js; testado na demo Tacoma v2, 25/11/2026).
// CUSTO: o Water.js desenha a cena de novo para o reflexo (duas passadas por quadro). Na demo de 60 s o render total subiu
// ~10%, mas em cena pesada pode chegar perto de 2x. Deixe visível SÓ na cena que tem mar/rio (agua.visible = false nas outras).
// Adicione DEPOIS do aplicarVisual3d (ele mexe em materiais) e carregue a textura com useTexturas({ agua: true }).

export const NORMAIS_AGUA = normaisUrl;

export type OpcoesAgua = { largura?: number; profundidade?: number; y?: number; cor?: number; resolucao?: number };
export const criarAgua = (normais: THREE.Texture, op: OpcoesAgua = {}) => {
  normais.wrapS = normais.wrapT = THREE.RepeatWrapping;
  const agua = new Water(new THREE.PlaneGeometry(op.largura ?? 8000, op.profundidade ?? 4000), {
    textureWidth: op.resolucao ?? 512, textureHeight: op.resolucao ?? 512, waterNormals: normais,
    sunDirection: new THREE.Vector3(-0.5, 0.6, 0.6).normalize(), sunColor: 0xffffff, waterColor: op.cor ?? 0x123a52, distortionScale: 2, fog: true,
  });
  agua.rotation.x = -Math.PI / 2;
  agua.position.y = op.y ?? -1;
  const u = agua.material.uniforms;
  // t em segundos (do quadro, nunca do relógio); ventania = ondas mais rápidas e mais fortes; solDir do criarCeu()
  const atualizarAgua = (t: number, ventania = false, solDir?: THREE.Vector3, cor?: number) => {
    u.time.value = t * (ventania ? 1.2 : 0.5);
    u.distortionScale.value = ventania ? 4 : 2;
    if (solDir) u.sunDirection.value.copy(solDir);
    if (cor !== undefined) u.waterColor.value.set(cor);
  };
  return { agua, atualizarAgua };
};
