import * as THREE from "three";
import { caixaG } from "./pecas";

// Água de blocos para a Lumi (26/11/2026): um tabuleiro de cubos azuis que sobem e descem em ondas, com espuma clara nas
// cristas. Combina com o mundo de blocos (a água realista da base do Akylla não combina). Use no mar, rio e lago:
//   const a = criarAguaBlocos({ largura: 80, profundidade: 50 }); a.atualizar(t, agitacao)
// agitacao 0 = calmo (espelho), 1 = tempestade (ondas altas e mar escuro). Jesus acalma o mar: anime de 1 para 0.
export const criarAguaBlocos = (o: { largura?: number; profundidade?: number; tam?: number; cor?: number; corFundo?: number } = {}) => {
  const { largura = 80, profundidade = 50, tam = 1, cor = 0x3fa8e6, corFundo = 0x1f5f9e } = o;
  const nx = Math.round(largura / tam), nz = Math.round(profundidade / tam), n = nx * nz;
  const raiz = new THREE.Group();
  const im = new THREE.InstancedMesh(caixaG(tam, tam, tam), new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x1a3a5a, emissiveIntensity: 0.25 }), n);
  im.frustumCulled = false;
  raiz.add(im);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), s = new THREE.Vector3(1, 1, 1);
  const cA = new THREE.Color(cor), cF = new THREE.Color(corFundo), cTempestade = new THREE.Color(0x1d3550), espuma = new THREE.Color(0xeaf6ff), c = new THREE.Color();
  const atualizar = (t: number, agitacao = 0) => {
    const amp = 0.15 + agitacao * 1.6, vel = 0.8 + agitacao * 1.6;
    for (let ix = 0; ix < nx; ix++) for (let iz = 0; iz < nz; iz++) {
      const i = ix * nz + iz, x = (ix - nx / 2 + 0.5) * tam, z = (iz - nz / 2 + 0.5) * tam;
      const h = amp * (Math.sin(x * 0.35 + t * vel) * 0.6 + Math.sin(z * 0.5 - t * vel * 1.3) * 0.4 + Math.sin((x + z) * 0.2 + t * vel * 0.7) * 0.3);
      m4.compose(v.set(x, Math.round((h / tam) * 2) * (tam / 2) - tam / 2, z), q, s);
      im.setMatrixAt(i, m4);
      const k = Math.min(1, Math.max(0, (h / Math.max(amp, 0.01) + 1) / 2));
      c.copy(cF).lerp(cA, k).lerp(cTempestade, agitacao * 0.6);
      if (k > 0.85 && agitacao > 0.25) c.lerp(espuma, (k - 0.85) * 5);
      im.setColorAt(i, c);
    }
    im.instanceMatrix.needsUpdate = true;
    if (im.instanceColor) im.instanceColor.needsUpdate = true;
  };
  atualizar(0, 0);
  return { raiz, atualizar };
};
