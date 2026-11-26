import * as THREE from "three";
import { caixaG, liso, rnd } from "./pecas";

// Efeitos de momento-chave em blocos (26/11/2026): raios de luz descendo, poeira brilhando e festa (confete).
// Todos com atualizar(t, forca): forca 0 = some, 1 = cheio (faça a forca subir com liso() no momento da história).

// Raios de luz: colunas translúcidas que descem do alto e giram devagar (anjos, a glória de Deus, a criação da luz)
export const criarRaiosDeLuz = (o: { n?: number; raio?: number; altura?: number; cor?: number } = {}) => {
  const { n = 7, raio = 5, altura = 40, cor = 0xfff2b8 } = o;
  const raiz = new THREE.Group();
  const mat = new THREE.MeshBasicMaterial({ color: cor, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
  const raios = Array.from({ length: n }, (_, i) => {
    const m = new THREE.Mesh(caixaG(1.2 + rnd(i) * 1.5, altura, 0.15), mat);
    const a = (i / n) * Math.PI * 2;
    m.position.set(Math.cos(a) * raio * rnd(i * 3 + 1), altura / 2, Math.sin(a) * raio * rnd(i * 5 + 1));
    m.rotation.set(0.12 * (rnd(i * 7) - 0.5), a, 0.12 * (rnd(i * 9) - 0.5));
    raiz.add(m);
    return m;
  });
  const atualizar = (t: number, forca = 1) => {
    mat.opacity = 0.22 * forca;
    raiz.visible = forca > 0.01;
    raiz.rotation.y = t * 0.08;
    raios.forEach((r, i) => { r.scale.x = 0.8 + 0.3 * Math.sin(t * 1.5 + i); });
  };
  atualizar(0, 0);
  return { raiz, atualizar };
};

// Poeira brilhando: cubinhos que sobem devagar e piscam (magia, presença de Deus, a turma entrando na história)
export const criarPoeiraBrilho = (o: { n?: number; largura?: number; altura?: number; cor?: number } = {}) => {
  const { n = 120, largura = 16, altura = 10, cor = 0xfff0a0 } = o;
  const raiz = new THREE.Group();
  const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(cor).multiplyScalar(1.6), toneMapped: false, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  const im = new THREE.InstancedMesh(caixaG(0.12, 0.12, 0.12), mat, n);
  im.frustumCulled = false;
  raiz.add(im);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), s = new THREE.Vector3();
  const atualizar = (t: number, forca = 1) => {
    raiz.visible = forca > 0.01;
    for (let i = 0; i < n; i++) {
      const y = ((rnd(i * 3.3) * altura + t * (0.4 + rnd(i) * 0.6)) % altura);
      const brilho = forca * (0.4 + 0.6 * Math.abs(Math.sin(t * 3 + i))) * liso(y, 0, 1) * (1 - liso(y, altura - 1.5, altura));
      m4.compose(v.set((rnd(i * 5.1) - 0.5) * largura + Math.sin(t + i) * 0.3, y, (rnd(i * 7.7) - 0.5) * largura * 0.6), q, s.setScalar(brilho));
      im.setMatrixAt(i, m4);
    }
    im.instanceMatrix.needsUpdate = true;
  };
  atualizar(0, 0);
  return { raiz, atualizar };
};

// Festa: confete de blocos coloridos que estoura a partir de t0 e cai girando (muralhas caindo, celebração, cesto cheio)
export const criarConfete = (o: { n?: number; t0?: number; altura?: number; espalha?: number } = {}) => {
  const { n = 160, t0 = 0, altura = 10, espalha = 10 } = o;
  const raiz = new THREE.Group();
  const cores = [0xffd23f, 0xff74c6, 0x46e6ff, 0x7ad96a, 0xff6b4a, 0xb27bff];
  const im = new THREE.InstancedMesh(caixaG(0.25, 0.25, 0.06), new THREE.MeshBasicMaterial({ color: 0xffffff }), n);
  im.frustumCulled = false;
  const c = new THREE.Color();
  for (let i = 0; i < n; i++) im.setColorAt(i, c.set(cores[i % cores.length]));
  raiz.add(im);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), s = new THREE.Vector3();
  const atualizar = (t: number) => {
    const dt = t - t0;
    raiz.visible = dt > 0 && dt < 6;
    if (!raiz.visible) return;
    for (let i = 0; i < n; i++) {
      const a = rnd(i * 3.1) * Math.PI * 2, vel = 4 + rnd(i * 5.3) * 6, sobe = 8 + rnd(i * 7.9) * 6;
      const y = Math.max(0.1, altura * 0.3 + sobe * dt - 4.9 * dt * dt * 0.35);
      m4.compose(v.set(Math.cos(a) * vel * Math.min(dt, 1.2) * (espalha / 10), y, Math.sin(a) * vel * Math.min(dt, 1.2) * (espalha / 10)), q.setFromEuler(e.set(dt * 5 + i, dt * 3, i)), s.setScalar(1 - liso(dt, 4.5, 6)));
      im.setMatrixAt(i, m4);
    }
    im.instanceMatrix.needsUpdate = true;
  };
  atualizar(t0 - 1);
  return { raiz, atualizar };
};
