// Biblioteca 3D do canal: roda completa (pneu, aro, disco, pinça) e carro de passeio estilizado (desenho próprio).
// Escala: 1 unidade = 10 cm. O carro olha para -z, eixo das rodas em x, chão em y = 0.
// Criado no vídeo abs-freio (12/11/2026); reaproveite e amplie.
import * as THREE from "three";

const V2 = (x: number, y: number) => new THREE.Vector2(x, y);

const canvasTex = (w: number, h: number, f: (c: CanvasRenderingContext2D) => void, rep?: [number, number]) => {
  const cv = document.createElement("canvas");
  cv.width = w;
  cv.height = h;
  f(cv.getContext("2d")!);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (rep) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(rep[0], rep[1]);
  }
  return t;
};

export type Roda = {
  g: THREE.Group; // posicionar no centro da roda; gire g.rotation.y para esterçar
  gira: THREE.Group; // gira.rotation.x = -ângulo rodado (carro indo para -z)
  pinca: THREE.Group;
  pistao: THREE.Mesh; // pistão da pinça: escala/posição em x para apertar
  mPinca: THREE.MeshStandardMaterial;
  mDisco: THREE.MeshStandardMaterial;
  mPneu: THREE.MeshStandardMaterial;
  pneu: THREE.Mesh;
  raio: number;
  largura: number;
};

// lado = +1 roda do lado direito (x>0), -1 esquerdo: a face do aro fica para fora
export const criarRoda = (o: { raio?: number; largura?: number; lado?: number; corPinca?: string } = {}): Roda => {
  const R = o.raio ?? 3.1;
  const W = o.largura ?? 2.0;
  const lado = o.lado ?? 1;
  const g = new THREE.Group();
  const gira = new THREE.Group();
  g.add(gira);
  // Pneu: perfil revolvido (lathe em torno de y, depois deitado em x)
  const ri = R * 0.62;
  const perfil: THREE.Vector2[] = [];
  const h = W / 2;
  const pts: [number, number][] = [
    [ri, -h * 0.92], [ri + 0.15, -h], [R * 0.8, -h * 1.02], [R * 0.93, -h * 0.98], [R - 0.08, -h * 0.86], [R, -h * 0.7],
    [R, h * 0.7], [R - 0.08, h * 0.86], [R * 0.93, h * 0.98], [R * 0.8, h * 1.02], [ri + 0.15, h], [ri, h * 0.92],
  ];
  pts.forEach(([r, y]) => perfil.push(V2(r, y)));
  // Banda com sulcos (textura em listras que deixam ver o giro)
  const texBanda = canvasTex(512, 64, (c) => {
    c.fillStyle = "#1a1b1f";
    c.fillRect(0, 0, 512, 64);
    c.fillStyle = "#0b0b0d";
    for (let x = 0; x < 512; x += 16) {
      c.fillRect(x, 0, 5, 64);
    }
    c.fillRect(0, 18, 512, 4);
    c.fillRect(0, 42, 512, 4);
    c.fillStyle = "#2a2b30";
    c.font = "bold 20px sans-serif";
  });
  texBanda.wrapS = THREE.RepeatWrapping;
  texBanda.repeat.set(4, 1);
  const mPneu = new THREE.MeshStandardMaterial({ color: "#ffffff", map: texBanda, roughness: 0.88, metalness: 0 });
  const pneu = new THREE.Mesh(new THREE.LatheGeometry(perfil, 128), mPneu);
  pneu.rotation.z = Math.PI / 2;
  gira.add(pneu);
  // Aro: copo + 5 raios + cubo
  const mAro = new THREE.MeshStandardMaterial({ color: "#c7ccd4", metalness: 1, roughness: 0.22 });
  const copo = new THREE.Mesh(new THREE.CylinderGeometry(ri + 0.02, ri + 0.02, W * 0.86, 64, 1, true), new THREE.MeshStandardMaterial({ color: "#9aa0a8", metalness: 0.9, roughness: 0.35, side: THREE.DoubleSide }));
  copo.rotation.z = Math.PI / 2;
  gira.add(copo);
  const borda = new THREE.Mesh(new THREE.TorusGeometry(ri, 0.12, 12, 96), mAro);
  borda.rotation.y = Math.PI / 2;
  borda.position.x = lado * W * 0.43;
  gira.add(borda);
  const xFace = lado * W * 0.32;
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const s = new THREE.Shape();
    s.moveTo(-0.32, 0.5);
    s.lineTo(-0.2, ri - 0.1);
    s.lineTo(0.2, ri - 0.1);
    s.lineTo(0.32, 0.5);
    s.closePath();
    const raio = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.22, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 2 }), mAro);
    raio.rotation.y = Math.PI / 2;
    const q = new THREE.Group();
    q.rotation.x = a;
    q.position.x = xFace - 0.11;
    q.add(raio);
    gira.add(q);
  }
  const cubo = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.7, 0.4, 40), mAro);
  cubo.rotation.z = Math.PI / 2;
  cubo.position.x = xFace;
  gira.add(cubo);
  const tampa = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.12, 32), new THREE.MeshPhysicalMaterial({ color: "#3b6bff", metalness: 0.4, roughness: 0.3, clearcoat: 1 }));
  tampa.rotation.z = Math.PI / 2;
  tampa.position.x = xFace + lado * 0.24;
  gira.add(tampa);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + 0.6;
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.2, 12), mAro);
    p.rotation.z = Math.PI / 2;
    p.position.set(xFace + lado * 0.2, Math.cos(a) * 0.48, Math.sin(a) * 0.48);
    gira.add(p);
  }
  // Disco de freio ventilado com furos (textura alfa)
  const texFuros = canvasTex(256, 256, (c) => {
    c.fillStyle = "#fff";
    c.fillRect(0, 0, 256, 256);
    c.fillStyle = "#000";
    for (let k = 0; k < 36; k++) {
      const a = (k / 36) * Math.PI * 2;
      const r = 92 + (k % 3) * 12;
      c.beginPath();
      c.arc(128 + Math.cos(a) * r, 128 + Math.sin(a) * r, 4, 0, Math.PI * 2);
      c.fill();
    }
  });
  const rD = ri - 0.25;
  const mDisco = new THREE.MeshStandardMaterial({ color: "#b9bdc4", metalness: 1, roughness: 0.38, alphaMap: texFuros, alphaTest: 0.5 });
  const disco = new THREE.Mesh(new THREE.CylinderGeometry(rD, rD, 0.36, 72), mDisco);
  disco.rotation.z = Math.PI / 2;
  disco.position.x = -lado * W * 0.05;
  gira.add(disco);
  // Pinça (não gira): presa atrás, em cima
  const mPinca = new THREE.MeshStandardMaterial({ color: o.corPinca ?? "#d8262f", metalness: 0.3, roughness: 0.35 });
  const pinca = new THREE.Group();
  const corpo = new THREE.Mesh(new THREE.TorusGeometry(rD - 0.2, 0.36, 16, 32, 1.0), mPinca);
  corpo.rotation.y = -Math.PI / 2;
  corpo.scale.set(1, 1, 1.6);
  pinca.add(corpo);
  pinca.rotation.x = -0.15;
  pinca.position.x = -lado * W * 0.05;
  const pistao = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.3, 24), new THREE.MeshStandardMaterial({ color: "#c9ced6", metalness: 1, roughness: 0.25 }));
  pistao.rotation.z = Math.PI / 2;
  pistao.position.set(-lado * 0.45, (rD - 0.2) * Math.sin(0.5), (rD - 0.2) * Math.cos(0.5));
  pinca.add(pistao);
  g.add(pinca);
  return { g, gira, pinca, pistao, mPinca, mDisco, mPneu, pneu, raio: R, largura: W };
};

export type Carro = {
  g: THREE.Group;
  rodas: Roda[]; // 0 diant. esq., 1 diant. dir., 2 tras. esq., 3 tras. dir.
  mPintura: THREE.MeshPhysicalMaterial;
  mFreio: THREE.MeshStandardMaterial; // lanternas: emissiveIntensity sobe ao frear
  mVidro: THREE.MeshPhysicalMaterial;
  corpo: THREE.Group; // carroceria (some no raio-X, se quiser)
  entre: number; // entre-eixos / 2
  bitola: number; // bitola / 2
};

export const criarCarro = (o: { cor?: string; raio?: number } = {}): Carro => {
  const R = o.raio ?? 3.1;
  const g = new THREE.Group();
  const corpo = new THREE.Group();
  g.add(corpo);
  const E = 13;
  const B = 7.4;
  const L = 8.6; // meia largura da carroceria
  const mPintura = new THREE.MeshPhysicalMaterial({ color: o.cor ?? "#2f5cff", metalness: 0.45, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.08 });
  // Perfil lateral: u = comprimento (+ = frente), v = altura; arcos das rodas recortados
  const arA = 3.75;
  const vb = 1.7;
  const du = Math.sqrt(arA * arA - (R - vb) ** 2);
  const ang = Math.atan2(vb - R, du);
  const baixo = new THREE.Shape();
  baixo.moveTo(-20.6, vb + 0.6);
  baixo.lineTo(-20.0, vb);
  baixo.lineTo(-E - du, vb);
  baixo.absarc(-E, R, arA, Math.PI - ang, ang, true);
  baixo.lineTo(E - du, vb);
  baixo.absarc(E, R, arA, Math.PI - ang, ang, true);
  baixo.lineTo(20.4, vb + 0.2);
  baixo.lineTo(21.6, 3.2);
  baixo.lineTo(21.5, 5.6);
  baixo.lineTo(20.2, 6.6);
  baixo.lineTo(13, 7.7);
  baixo.lineTo(6, 8.3);
  baixo.lineTo(-17.5, 8.5);
  baixo.lineTo(-20.9, 8.3);
  baixo.lineTo(-21.5, 6.4);
  baixo.lineTo(-21.3, 3.0);
  baixo.closePath();
  const ext = (s: THREE.Shape, meia: number, bev: number, m: THREE.Material) => {
    const geo = new THREE.ExtrudeGeometry(s, { depth: 2 * (meia - bev), bevelEnabled: true, bevelSize: bev, bevelThickness: bev, bevelSegments: 4, curveSegments: 48 });
    geo.translate(0, 0, -(meia - bev));
    const m3 = new THREE.Mesh(geo, m);
    m3.rotation.y = Math.PI / 2; // u -> -z, extrusão -> x
    return m3;
  };
  corpo.add(ext(baixo, L, 0.7, mPintura));
  // Cabine: vidro escuro + teto pintado
  const mVidro = new THREE.MeshPhysicalMaterial({ color: "#0c1220", metalness: 0.2, roughness: 0.3, clearcoat: 0.3, clearcoatRoughness: 0.4, envMapIntensity: 0.15, transparent: true, opacity: 0.92 });
  const cab = new THREE.Shape();
  cab.moveTo(6.8, 8.0);
  cab.lineTo(-0.2, 12.5);
  cab.lineTo(-11.5, 12.8);
  cab.lineTo(-17.8, 9.4);
  cab.lineTo(-18.2, 8.0);
  cab.closePath();
  corpo.add(ext(cab, L - 1.1, 0.9, mVidro));
  const teto = new THREE.Shape();
  teto.moveTo(-0.6, 12.35);
  teto.lineTo(-11.4, 12.62);
  teto.lineTo(-11.6, 13.05);
  teto.lineTo(-0.4, 12.8);
  teto.closePath();
  corpo.add(ext(teto, L - 1.4, 0.5, mPintura));
  // Colunas do meio
  const mPreto = new THREE.MeshStandardMaterial({ color: "#121318", roughness: 0.5 });
  [-1, 1].forEach((s) => {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.25, 4.4, 0.8), mPreto);
    col.position.set(s * (L - 0.12), 10.4, 5.6);
    col.rotation.x = 0.08;
    corpo.add(col);
  });
  // Faróis, lanternas, grade, retrovisores, maçanetas
  const mFarol = new THREE.MeshStandardMaterial({ color: "#e8f2ff", emissive: new THREE.Color("#cfe4ff"), emissiveIntensity: 1.6, roughness: 0.1 });
  const mFreio = new THREE.MeshStandardMaterial({ color: "#7a0a12", emissive: new THREE.Color("#ff1a2a"), emissiveIntensity: 0.4, roughness: 0.2 });
  [-1, 1].forEach((s) => {
    const f = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.9, 0.6), mFarol);
    f.position.set(s * 5.6, 5.6, -21.2);
    const l = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.9, 0.5), mFreio);
    l.position.set(s * 5.6, 7.1, 21.15);
    const esp = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.9, 1.6), mPintura);
    esp.position.set(s * (L + 0.4), 9.0, -6.6);
    corpo.add(f, l, esp);
  });
  const grade = new THREE.Mesh(new THREE.BoxGeometry(7, 1.3, 0.4), mPreto);
  grade.position.set(0, 4.2, -21.55);
  corpo.add(grade);
  const placa = new THREE.Mesh(new THREE.BoxGeometry(3.6, 1.1, 0.2), new THREE.MeshStandardMaterial({ color: "#e9edf2", roughness: 0.4 }));
  placa.position.set(0, 4.2, 21.45);
  corpo.add(placa);
  // Caixas de roda escuras (fundo dos arcos)
  [-E, E].forEach((z) => {
    const fundo = new THREE.Mesh(new THREE.CylinderGeometry(arA - 0.05, arA - 0.05, 2 * L - 2.2, 48, 1, true, 0, Math.PI), new THREE.MeshStandardMaterial({ color: "#08080a", roughness: 0.9, side: THREE.DoubleSide }));
    fundo.rotation.z = Math.PI / 2;
    fundo.position.set(0, R, z);
    corpo.add(fundo);
  });
  // Rodas
  const rodas: Roda[] = [];
  [[-B, -E, -1], [B, -E, 1], [-B, E, -1], [B, E, 1]].forEach(([x, z, lado]) => {
    const r = criarRoda({ raio: R, lado });
    r.g.position.set(x, R, z);
    g.add(r.g);
    rodas.push(r);
  });
  return { g, rodas, mPintura, mFreio, mVidro, corpo, entre: E, bitola: B };
};
