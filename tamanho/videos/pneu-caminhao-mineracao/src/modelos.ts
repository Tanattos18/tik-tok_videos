// Modelos 3D (1 unidade = 1 m): pessoa, pneu 59/80R63 (4,03 m) e caminhão de mineração de 20,6 m (inspirado no BelAZ 75710).
// Caminhão: comprimento em x (frente em -x), lado visível em +z. Pneu dianteiro externo em x=0, rodando em torno de z.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { material } from "../../../../akylla/base/tres";

const fisico = (cor: string, o: Partial<THREE.MeshPhysicalMaterialParameters> = {}) => new THREE.MeshPhysicalMaterial({ color: cor, metalness: 0.3, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.12, ...o });

export const R_PNEU = 2.015; // 4,03 m de diâmetro
export const L_PNEU = 1.5;
export const ALTURA_PESSOA = 1.7;

export const criarPessoa = () => {
  const g = new THREE.Group();
  const pele = material("#d9a77d", { roughness: 0.7, metalness: 0 });
  const camisa = material("#2f5cff", { roughness: 0.75, metalness: 0 });
  const calca = material("#262b38", { roughness: 0.8, metalness: 0 });
  const sapato = material("#15171c", { roughness: 0.6, metalness: 0 });
  const cabelo = material("#1c1410", { roughness: 0.9, metalness: 0 });
  const add = (geo: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z = 0) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.castShadow = true;
    m.receiveShadow = true;
    g.add(m);
    return m;
  };
  [-0.1, 0.1].forEach((x) => {
    add(new THREE.CapsuleGeometry(0.075, 0.62, 6, 14), calca, x, 0.46);
    add(new THREE.BoxGeometry(0.13, 0.08, 0.27), sapato, x, 0.04, 0.05);
  });
  add(new THREE.CapsuleGeometry(0.19, 0.38, 8, 18), camisa, 0, 1.1).scale.set(1, 1, 0.62);
  [-1, 1].forEach((l) => {
    const braco = add(new THREE.CapsuleGeometry(0.052, 0.5, 6, 12), camisa, l * 0.255, 1.08);
    braco.rotation.z = l * 0.07;
    add(new THREE.SphereGeometry(0.055, 12, 10), pele, l * 0.27, 0.78);
  });
  add(new THREE.CylinderGeometry(0.05, 0.06, 0.1, 12), pele, 0, 1.4);
  add(new THREE.SphereGeometry(0.115, 24, 18), pele, 0, 1.55).scale.set(0.9, 1.08, 0.95);
  const c = add(new THREE.SphereGeometry(0.12, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.55), cabelo, 0, 1.575);
  c.scale.set(0.95, 1.05, 1);
  return g;
};

export const criarPneu = () => {
  const g = new THREE.Group(); // eixo em z
  const borracha = material("#2b2e36", { roughness: 0.8, metalness: 0.05 });
  const perfil = [[0.83, -0.74], [1.0, -0.76], [1.4, -0.79], [1.8, -0.72], [1.97, -0.52], [R_PNEU, -0.26], [R_PNEU, 0.26], [1.97, 0.52], [1.8, 0.72], [1.4, 0.79], [1.0, 0.76], [0.83, 0.74]].map(([r, y]) => new THREE.Vector2(r, y * (L_PNEU / 1.58)));
  const corpo = new THREE.Mesh(new THREE.LatheGeometry(perfil, 96), borracha);
  corpo.rotation.x = Math.PI / 2;
  g.add(corpo);
  // blocos da banda de rodagem em zigue-zague
  const N = 54;
  const bloco = new THREE.InstancedMesh(new RoundedBoxGeometry(0.62, 0.17, 0.62, 2, 0.05), borracha, N * 2);
  const o = new THREE.Object3D();
  for (let i = 0; i < N; i++) {
    for (let s = 0; s < 2; s++) {
      const a = ((i + s * 0.5) / N) * Math.PI * 2;
      o.position.set(Math.cos(a) * (R_PNEU + 0.02), Math.sin(a) * (R_PNEU + 0.02), (s ? 1 : -1) * 0.36);
      o.rotation.set(0, 0, a - Math.PI / 2);
      o.rotation.order = "ZXY";
      o.rotateX(0);
      o.scale.set(1, 1, 1);
      o.updateMatrix();
      // bloco: comprimento tangencial em x local, altura radial em y local, largura axial em z
      bloco.setMatrixAt(i * 2 + s, o.matrix);
    }
  }
  g.add(bloco);
  // anéis finos na lateral (relevo)
  [-1, 1].forEach((l) => {
    [1.2, 1.55].forEach((r) => {
      const t = new THREE.Mesh(new THREE.TorusGeometry(r, 0.022, 8, 96), borracha);
      t.position.z = l * (L_PNEU / 2 + 0.005 + (r > 1.4 ? -0.03 : 0));
      g.add(t);
    });
  });
  // roda: disco, aro dourado, parafusos e cubo
  const amarelo = fisico("#e8a21c", { metalness: 0.5, roughness: 0.4 });
  const aco = material("#7c838e", { roughness: 0.35, metalness: 0.85 });
  [-1, 1].forEach((l) => {
    const disco = new THREE.Mesh(new THREE.CylinderGeometry(0.84, 0.84, 0.2, 48), amarelo);
    disco.rotation.x = Math.PI / 2;
    disco.position.z = l * 0.5;
    g.add(disco);
    const aro = new THREE.Mesh(new THREE.TorusGeometry(0.83, 0.05, 10, 56), aco);
    aro.position.z = l * 0.6;
    g.add(aro);
  });
  const cubo = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.46, 1.2, 36), aco);
  cubo.rotation.x = Math.PI / 2;
  g.add(cubo);
  const tampa = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.24, 0.1, 28), amarelo);
  tampa.rotation.x = Math.PI / 2;
  tampa.position.z = 0.63;
  g.add(tampa);
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.1, 10), aco);
    p.rotation.x = Math.PI / 2;
    p.position.set(Math.cos(a) * 0.32, Math.sin(a) * 0.32, 0.64);
    g.add(p);
  }
  g.traverse((m) => ((m as THREE.Mesh).isMesh && ((m.castShadow = true), (m.receiveShadow = true))));
  return g;
};

// Caminhão inteiro. Retorna o grupo (sem os pneus externos extras: tudo incluso). Altura total ~8,2 m.
export const criarCaminhao = () => {
  const g = new THREE.Group();
  const amarelo = fisico("#f0a915", { metalness: 0.35, roughness: 0.38 });
  const laranja = fisico("#d9650f", { metalness: 0.3, roughness: 0.4 });
  const chassi = material("#2a2e38", { roughness: 0.55, metalness: 0.7 });
  const aco = material("#8b929c", { roughness: 0.35, metalness: 0.85 });
  const vidro = new THREE.MeshPhysicalMaterial({ color: "#0f1a2a", metalness: 0.6, roughness: 0.08, clearcoat: 1 });
  const luz = new THREE.MeshStandardMaterial({ color: "#fff6d0", emissive: "#ffe9a0", emissiveIntensity: 1.6 });
  const cinza = material("#555c68", { roughness: 0.5, metalness: 0.6 });
  const ZC = -4.5; // eixo central
  const caixa = (w: number, h: number, d: number, mat: THREE.Material, x: number, y: number, z: number, r = 0.12) => {
    const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.2, h / 2.2, d / 2.2)), mat);
    m.position.set(x, y, z);
    m.castShadow = true;
    m.receiveShadow = true;
    g.add(m);
    return m;
  };

  // pneus: dois por roda (par), 4 rodas, eixos dianteiro (x=0) e traseiro (x=12)
  const pneu0 = criarPneu();
  [0, 12].forEach((x) => {
    [[-0.75, -2.4], [-6.6, -8.25]].forEach(([za, zb]) => {
      [za, zb].forEach((z) => {
        const p = pneu0.clone();
        p.position.set(x, R_PNEU, z);
        g.add(p);
      });
    });
    const eixo = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 8.6, 28), chassi);
    eixo.rotation.x = Math.PI / 2;
    eixo.position.set(x, R_PNEU, ZC);
    eixo.castShadow = true;
    g.add(eixo);
  });

  // chassi e plataforma
  caixa(19.2, 1.0, 5.4, chassi, 6.2, 3.1, ZC, 0.2);
  caixa(3.8, 2.4, 6.6, amarelo, -1.6, 3.6, ZC, 0.3); // capô / radiador
  caixa(0.2, 1.5, 4.4, material("#14161c", { roughness: 0.5, metalness: 0.6 }), -3.55, 3.5, ZC, 0.05); // grade
  [-1, 1].forEach((l) => {
    caixa(0.22, 0.34, 0.9, luz, -3.5, 4.4, ZC + l * 2.6, 0.08);
    caixa(0.5, 0.9, 1.9, laranja, -3.4, 2.5, ZC + l * 2.1, 0.12); // para-choque listrado
  });
  // paralamas sobre as rodas dianteiras e traseiras
  [0, 12].forEach((x) => [-1, 1].forEach((l) => caixa(4.6, 0.3, 3.4, amarelo, x, 4.45, ZC + l * 3.3 + (l > 0 ? 0.9 : -0.9), 0.1)));
  // cabine à esquerda (lado da câmera) e escada
  caixa(3.4, 2.7, 2.5, amarelo, -1.9, 6.25, -2.35, 0.3);
  caixa(0.14, 1.5, 2.1, vidro, -3.62, 6.6, -2.35, 0.05); // para-brisa
  caixa(2.6, 1.15, 0.12, vidro, -1.9, 6.7, -1.08, 0.05); // janela lateral
  caixa(3.9, 0.22, 3.0, laranja, -1.9, 7.7, -2.35, 0.1); // teto
  for (let i = 0; i < 6; i++) caixa(1.0, 0.1, 0.5, aco, -3.1, 3.5 + i * 0.5, -0.5, 0.03); // degraus
  caixa(0.1, 3.4, 0.1, aco, -3.6, 5.2, -0.4, 0.03);
  // escapamento e tanque
  [-0.2, 0.5].forEach((dx) => {
    const t = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 1.6, 14), aco);
    t.position.set(0.9 + dx, 5.5, -5.9);
    g.add(t);
  });
  const tanque = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 3.6, 28), laranja);
  tanque.rotation.x = Math.PI / 2;
  tanque.position.set(4.4, 3.4, -1.6);
  tanque.castShadow = true;
  g.add(tanque);

  // caçamba: perfil lateral extrudado, com costelas e cilindros hidráulicos
  const s = new THREE.Shape();
  [[0.4, 4.2], [17.6, 4.7], [18.0, 8.1], [14.0, 8.35], [2.0, 8.35], [-0.6, 7.95], [-0.6, 5.6]].forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
  const geo = new THREE.ExtrudeGeometry(s, { depth: 6.7, bevelEnabled: true, bevelSize: 0.16, bevelThickness: 0.16, bevelSegments: 3 });
  geo.translate(0, 0, ZC - 3.35);
  const cacamba = new THREE.Mesh(geo, amarelo);
  cacamba.castShadow = true;
  cacamba.receiveShadow = true;
  g.add(cacamba);
  [-1, 1].forEach((l) => {
    for (let x = 2.6; x < 17.6; x += 1.7) caixa(0.22, 3.0, 0.14, laranja, x, 6.5, ZC + l * 3.5 + (l > 0 ? 0.04 : -0.04), 0.04);
    const h = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 3.4, 16), cinza);
    h.position.set(11.5, 4.6, ZC + l * 2.0);
    h.rotation.z = -0.35;
    g.add(h);
  });
  caixa(18.2, 0.2, 6.9, laranja, 8.7, 8.3, ZC, 0.08); // borda superior
  g.traverse((m) => ((m as THREE.Mesh).isMesh && !(m as THREE.Mesh).castShadow && (m.castShadow = true)));
  return g;
};
