import * as THREE from "three";

// Enquadramento (pedido do usuário, 26/11/2026): os personagens ficam SEMPRE no centro da tela, mesmo com as mudanças de câmera.
// Uso no Video.tsx, a cada quadro, DEPOIS de posicionarCamera() e de w.atualizar(t, camera):
//   const d = centralizar(camera, w.personagens, distanciaFoco); focar(composer, d ?? distanciaFoco);
// A câmera continua no lugar planejado (movimento, corte, altura); só a mira passa para o centro de quem está em cena.
// Peso de cada personagem pelo lugar no plano planejado: 1 no miolo, caindo a 0 na borda (quem entra ou sai do quadro não dá
// pulo na câmera). Sem ninguém em cena (paisagem, close de objeto), a mira é a do plano. Devolve a distância até os
// personagens (para o desfoque focar neles) ou null.
const caixa = new THREE.Box3(), centro = new THREE.Vector3(), soma = new THREE.Vector3(), ndc = new THREE.Vector3(), mira = new THREE.Vector3();
const visivel = (o: THREE.Object3D) => { for (let p: THREE.Object3D | null = o; p; p = p.parent) if (!p.visible) return false; return true; };
const liso = (x: number, a: number, b: number) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };

export const centralizar = (cam: THREE.PerspectiveCamera, personagens: THREE.Object3D[], distPlano = 10, distMax = 90) => {
  cam.updateMatrixWorld();
  soma.set(0, 0, 0);
  let peso = 0;
  for (const o of personagens) {
    if (!visivel(o)) continue;
    caixa.setFromObject(o);
    if (caixa.isEmpty()) continue;
    caixa.getCenter(centro);
    if (centro.distanceTo(cam.position) > distMax) continue;
    ndc.copy(centro).project(cam);
    if (ndc.z > 1) continue;
    const w = 1 - liso(Math.max(Math.abs(ndc.x), Math.abs(ndc.y)), 0.75, 1.05);
    if (w <= 0) continue;
    soma.addScaledVector(centro, w);
    peso += w;
  }
  if (peso < 1e-3) return null;
  soma.divideScalar(peso);
  // mira do plano (o ponto à frente da câmera) misturada com o centro dos personagens; com alguém inteiro em cena, 100% neles
  cam.getWorldDirection(mira).multiplyScalar(distPlano).add(cam.position);
  mira.lerp(soma, Math.min(1, peso));
  cam.lookAt(mira);
  cam.updateMatrixWorld();
  return cam.position.distanceTo(soma);
};
