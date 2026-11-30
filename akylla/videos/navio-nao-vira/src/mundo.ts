import * as THREE from "three";
import { liso } from "../../../base/mat";
import { L, LF, quando } from "./tempo";

// Maquete do piloto "você constrói" (30/11/2026): um bloco de mar transparente em cima da mesa (dá para ver o casco por
// baixo d'água) e o navio que o espectador vai "construindo". Escala: 1 unidade = 5 m. O navio aponta para +z (proa).
// Icon of the Seas: 365 m de comprimento (73), 48,5 m de boca (9,7), calado 9,25 m (1,85), 20 andares.

const COMP = 42; // maquete: mais curto que a escala real (73) para o navio inteiro caber no 9:16
const BOCA = 9.7;
const CALADO = 1.85;
const CONVES = 2.6; // altura do casco acima da água
const ANDAR = 0.62;
const NANDARES = 18; // + casco = 20 andares
const ESTREITO = 0.46; // casco estreito do começo (antes de alargar)
const AGUA = { x: 22, z: 30, fundo: -9 };

const mat = (cor: string, o: Partial<THREE.MeshStandardMaterialParameters> = {}) => new THREE.MeshStandardMaterial({ color: cor, roughness: 0.55, metalness: 0.05, ...o });
// impulso amortecido: começa em `a` com amplitude `amp` (rad) e volta ao zero balançando
const amortecido = (t: number, a: number, amp: number, w = 3.2, dec = 0.9) => (t < a ? 0 : amp * Math.sin((t - a) * w + Math.PI / 2) * Math.exp(-(t - a) * dec));

// Formato do casco visto de cima: popa reta, proa em ponta
const contorno = () => {
  const s = new THREE.Shape();
  const h = 0.5; // meia boca (escala 1); a largura real vem do scale.x
  s.moveTo(-h, COMP / 2 - 6);
  s.lineTo(-h, -COMP / 2);
  s.lineTo(h, -COMP / 2);
  s.lineTo(h, COMP / 2 - 6);
  s.quadraticCurveTo(h * 0.9, COMP / 2 - 2, 0, COMP / 2);
  s.quadraticCurveTo(-h * 0.9, COMP / 2 - 2, -h, COMP / 2 - 6);
  return s;
};
// extrusão em y de y0 a y1 (o contorno usa x, z)
const casco = (y0: number, y1: number, m: THREE.Material) => {
  const g = new THREE.ExtrudeGeometry(contorno(), { depth: y1 - y0, bevelEnabled: false, curveSegments: 16 });
  g.rotateX(-Math.PI / 2); // (x, z do contorno) -> (x, -z): corrige abaixo
  g.scale(1, 1, -1);
  g.translate(0, y0, 0);
  g.computeVertexNormals();
  const me = new THREE.Mesh(g, m);
  me.castShadow = me.receiveShadow = true;
  return me;
};

const texJanelas = (cor: string) => {
  const c = document.createElement("canvas");
  c.width = 512; c.height = 64;
  const g = c.getContext("2d")!;
  g.fillStyle = "#f6f7f9"; g.fillRect(0, 0, 512, 64);
  g.fillStyle = cor;
  for (let x = 6; x < 512; x += 16) g.fillRect(x, 18, 10, 26);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = THREE.RepeatWrapping;
  t.repeat.set(10, 1);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};

const rotulo = (txt: string, cor = "#0b0d12", fundo = "#ffd23f") => {
  const c = document.createElement("canvas");
  c.width = 512; c.height = 160;
  const g = c.getContext("2d")!;
  g.fillStyle = fundo;
  g.beginPath(); g.roundRect(8, 20, 496, 120, 60); g.fill();
  g.fillStyle = cor; g.font = "bold 76px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText(txt, 256, 84);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true }));
  s.renderOrder = 20;
  s.scale.set(6.4, 2, 1);
  return s;
};

const seta = (cor: string) => {
  const g = new THREE.Group();
  const m = new THREE.MeshBasicMaterial({ color: cor, depthTest: false, transparent: true });
  const corpo = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 1, 12), m);
  const ponta = new THREE.Mesh(new THREE.ConeGeometry(0.7, 1.4, 16), m);
  corpo.renderOrder = ponta.renderOrder = 19;
  g.add(corpo, ponta);
  // aponta para +y; comprimento ajustável
  const definir = (comp: number) => { corpo.scale.y = Math.max(0.01, comp); corpo.position.y = comp / 2; ponta.position.y = comp + 0.6; };
  definir(3);
  return { g, definir, m };
};

export const construirMundo = () => {
  const raiz = new THREE.Group();

  // ---------- mesa e bloco de mar ----------
  const mesa = new THREE.Mesh(new THREE.CircleGeometry(90, 64), mat("#dfe8ee", { roughness: 0.9 }));
  mesa.rotation.x = -Math.PI / 2; mesa.position.y = AGUA.fundo - 0.05; mesa.receiveShadow = true;
  raiz.add(mesa);
  const areia = new THREE.Mesh(new THREE.BoxGeometry(AGUA.x * 2, 0.6, AGUA.z * 2), mat("#d9c59a", { roughness: 1 }));
  areia.position.y = AGUA.fundo + 0.3; areia.receiveShadow = true;
  raiz.add(areia);
  const volume = new THREE.Mesh(new THREE.BoxGeometry(AGUA.x * 2, -AGUA.fundo - 0.6, AGUA.z * 2),
    new THREE.MeshStandardMaterial({ color: "#2d8fd0", transparent: true, opacity: 0.32, roughness: 0.2, depthWrite: false, side: THREE.DoubleSide }));
  volume.position.y = (AGUA.fundo + 0.6) / 2;
  volume.renderOrder = 5;
  raiz.add(volume);
  // superfície com ondas (vértices mexem a cada quadro)
  const supG = new THREE.PlaneGeometry(AGUA.x * 2, AGUA.z * 2, 52, 92);
  supG.rotateX(-Math.PI / 2);
  const base = Float32Array.from(supG.attributes.position.array);
  const sup = new THREE.Mesh(supG, new THREE.MeshStandardMaterial({ color: "#3fa7e6", transparent: true, opacity: 0.6, roughness: 0.12, metalness: 0.1, depthWrite: false }));
  sup.renderOrder = 6;
  raiz.add(sup);
  const bordaM = new THREE.MeshBasicMaterial({ color: "#1d6fa8" });
  for (const [w, d, x, z] of [[AGUA.x * 2, 0.12, 0, AGUA.z], [AGUA.x * 2, 0.12, 0, -AGUA.z], [0.12, AGUA.z * 2, AGUA.x, 0], [0.12, AGUA.z * 2, -AGUA.x, 0]] as const) {
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, 0.12, d), bordaM);
    b.position.set(x, 0.02, z);
    raiz.add(b);
  }

  // ---------- navio ----------
  const navio = new THREE.Group(); // gira em torno da linha d'água (rolagem)
  raiz.add(navio);
  const largura = new THREE.Group(); // escala x = boca
  navio.add(largura);
  const fundoMat = mat("#b8322e", { roughness: 0.7 });
  const costadoMat = mat("#1f2d4d", { roughness: 0.45 });
  const corte = new THREE.Plane(new THREE.Vector3(0, 0, -1), -COMP / 2); // "imprime" o casco da popa à proa
  fundoMat.clippingPlanes = costadoMat.clippingPlanes = [corte];
  const fundo = casco(-CALADO, 0.25, fundoMat);
  const costado = casco(0.25, CONVES, costadoMat);
  const faixa = casco(CONVES - 0.35, CONVES - 0.2, mat("#ffffff"));
  (faixa.material as THREE.MeshStandardMaterial).clippingPlanes = [corte];
  largura.add(fundo, costado, faixa);

  // andares (cada um um bloco branco com janelas)
  const janelas = texJanelas("#2f6fb3");
  const andares: THREE.Mesh[] = [];
  for (let i = 0; i < NANDARES; i++) {
    const comp = COMP * (i < 4 ? 0.82 : i < 12 ? 0.74 : 0.6);
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.9, ANDAR, comp), [
      mat("#f6f7f9", { map: janelas }), mat("#f6f7f9", { map: janelas }), mat("#eef0f3"), mat("#eef0f3"), mat("#f6f7f9", { map: janelas }), mat("#f6f7f9", { map: janelas }),
    ]);
    m.position.set(0, CONVES + ANDAR * (i + 0.5), -COMP * 0.06 - (COMP - comp) * 0.12);
    m.castShadow = m.receiveShadow = true;
    largura.add(m);
    andares.push(m);
  }
  // chaminé, piscina e tobogã no topo
  const topo = new THREE.Group();
  topo.position.y = CONVES + ANDAR * NANDARES;
  const chamine = new THREE.Mesh(new THREE.BoxGeometry(0.35, 2.4, 3.5), mat("#ffffff"));
  chamine.position.set(0, 1.2, -9);
  const listra = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.5, 3.52), mat("#2f6fb3"));
  listra.position.set(0, 2.1, -9);
  const piscina = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.05, 4), mat("#36c2ef", { emissive: new THREE.Color("#0c4a66"), emissiveIntensity: 0.4 }));
  piscina.position.set(0, 0.03, 1);
  const toboga = new THREE.Mesh(new THREE.TorusGeometry(1.2, 0.12, 8, 24, Math.PI * 1.5), mat("#ff8a3c"));
  toboga.rotation.y = Math.PI / 2; toboga.position.set(0, 1.2, 6);
  topo.add(chamine, listra, piscina, toboga);
  largura.add(topo);

  // interior: o que é pesado vai no fundo (motores, combustível, lastro)
  const interior = new THREE.Group();
  const motorM = mat("#5b6474", { metalness: 0.5, roughness: 0.35 });
  for (const z of [-6.2, -3.6]) {
    const mo = new THREE.Mesh(new THREE.BoxGeometry(0.7, 1.4, 3.4), motorM);
    mo.position.set(0, -1.0, z);
    
    interior.add(mo);
  }
  const combM = mat("#ff8a1f", { emissive: new THREE.Color("#6a2a00"), emissiveIntensity: 0.4 });
  for (const z of [-0.9, 1.5]) {
    const tq = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.3, 2.2), combM);
    tq.position.set(0, -1.15, z);
    interior.add(tq);
  }
  const lastroCaixa: THREE.Mesh[] = [];
  const lastroAgua: THREE.Mesh[] = [];
  for (const z of [4.2, 6.8]) {
    const cx = new THREE.Mesh(new THREE.BoxGeometry(0.82, 1.3, 2.4), new THREE.MeshStandardMaterial({ color: "#ffffff", transparent: true, opacity: 0.25 }));
    cx.position.set(0, -1.1, z);
    const ag = new THREE.Mesh(new THREE.BoxGeometry(0.78, 1.25, 2.3), mat("#1f7fd1", { emissive: new THREE.Color("#0b3a66"), emissiveIntensity: 0.3 }));
    ag.position.set(0, -1.1, z);
    interior.add(cx, ag);
    lastroCaixa.push(cx); lastroAgua.push(ag);
  }
  largura.add(interior);

  // aletas estabilizadoras: 4, duas de cada lado, abaixo da água
  const aletas: THREE.Mesh[] = [];
  const aletaM = mat("#ffd21f", { metalness: 0.2, roughness: 0.4, emissive: new THREE.Color("#5a4300"), emissiveIntensity: 0.5 });
  for (const lado of [-1, 1]) for (const z of [7, -5]) {
    const a = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.26, 2.6), aletaM);
    a.castShadow = true;
    a.userData = { lado, z };
    navio.add(a);
    aletas.push(a);
  }

  // marcadores: o peso (G) e a água empurrando (B)
  const peso = new THREE.Mesh(new THREE.SphereGeometry(0.75, 24, 16), new THREE.MeshBasicMaterial({ color: "#ffd23f", depthTest: false, transparent: true }));
  peso.renderOrder = 21;
  const pesoRot = rotulo("PESO");
  navio.add(peso, pesoRot);
  const setaPeso = seta("#ff4d4d");
  setaPeso.g.rotation.z = Math.PI; // para baixo
  navio.add(setaPeso.g);
  const empuxos = [seta("#29a3ff"), seta("#29a3ff"), seta("#29a3ff")];
  empuxos.forEach((s) => raiz.add(s.g));
  const aguaRot = rotulo("ÁGUA EMPURRA", "#ffffff", "#1f7fd1");
  raiz.add(aguaRot);
  // cotas do começo: 9 m embaixo, 20 andares em cima
  const cota9 = rotulo("9 m", "#ffffff", "#1f7fd1");
  const cota20 = rotulo("20 ANDARES");
  raiz.add(cota9, cota20);

  // respingo do tombo
  const NP = 120;
  const respG = new THREE.BufferGeometry();
  respG.setAttribute("position", new THREE.BufferAttribute(new Float32Array(NP * 3), 3));
  const resp = new THREE.Points(respG, new THREE.PointsMaterial({ color: "#ffffff", size: 0.6, transparent: true, opacity: 0.9 }));
  raiz.add(resp);
  const rnd = (i: number) => { const x = Math.sin(i * 127.1) * 43758.5453; return x - Math.floor(x); };

  // luz
  const hemi = new THREE.HemisphereLight("#ffffff", "#9fb4c4", 1.4);
  const sol = new THREE.DirectionalLight("#fff4e0", 2.6);
  sol.position.set(30, 50, 40);
  sol.castShadow = true;
  sol.shadow.mapSize.set(2048, 2048);
  Object.assign(sol.shadow.camera, { left: -60, right: 60, top: 60, bottom: -60, near: 1, far: 160 });
  raiz.add(hemi, sol);

  // ---------- linha do tempo ----------
  const tVazio = L(3); // "Você quer levar uma cidade": mar vazio
  const tCasco = L(4); // casco aparece (estreito)
  const tEmpuxo = L(5);
  const tAndares = L(6);
  const tTomba = quando("primeira", L(7)); // a onda
  const tVolta = L(8); // rebobina e alarga
  const tInclina = L(9);
  const tBoia = L(10);
  const tPesado = L(11);
  const tFundo = L(12);
  const tLastro = L(13);
  const tEmpurra = quando("empurra", L(13));
  const tBalanca = L(14);
  const tAletas = L(15);
  const tGiram = L(16);
  const tFim = L(17);

  const atualizar = (t: number) => {
    // ondas
    const pos = supG.attributes.position as THREE.BufferAttribute;
    const forte = t >= tBalanca && t < tFim ? 1.6 : 1;
    for (let i = 0; i < pos.count; i++) {
      const x = base[i * 3], z = base[i * 3 + 2];
      pos.setY(i, (Math.sin(x * 0.35 + t * 1.6) * 0.12 + Math.sin(z * 0.22 - t * 1.1) * 0.1) * forte);
    }
    pos.needsUpdate = true;
    supG.computeVertexNormals();

    // o navio existe no gancho (pronto), some em tVazio e é construído de novo
    const gancho = t < tVazio;
    const fimPronto = t >= tFim;
    const pronto = gancho || fimPronto;
    navio.visible = gancho || t >= tCasco || fimPronto;
    // casco "impresso" da popa à proa
    const imp = pronto ? 1 : liso(t, tCasco + 0.2, tCasco + 2.6);
    corte.constant = -COMP / 2 + imp * (COMP + 1) - 0.5;
    corte.normal.set(0, 0, -1);
    corte.constant = -(-COMP / 2 - 0.5 + imp * (COMP + 1));
    // a normal (0,0,-1) com constante c mostra z <= -c ... ajustado: mostra z <= limite
    const limite = -COMP / 2 - 0.5 + imp * (COMP + 1);
    corte.normal.set(0, 0, -1);
    corte.constant = limite;

    // largura: estreito até alargar
    const boca = pronto ? 1 : ESTREITO + (1 - ESTREITO) * liso(t, tVolta + 0.35, tVolta + 1.7);
    largura.scale.x = BOCA * boca;
    // andares caindo um a um
    andares.forEach((a, i) => {
      const quandoCai = tAndares + 0.15 + i * 0.12;
      const k = pronto ? 1 : liso(t, quandoCai, quandoCai + 0.22);
      a.visible = k > 0.001;
      a.position.y = CONVES + ANDAR * (i + 0.5) + (1 - k) * 6;
    });
    topo.visible = pronto || t > tAndares + 0.15 + NANDARES * 0.12;

    // rolagem (em torno da linha d'água)
    let rolagem = 0;
    if (gancho) rolagem = Math.sin(t * 1.3) * 0.03 + (t > L(2) ? amortecido(t, L(2) + 0.2, 0.12, 2.6, 0.8) : 0);
    else if (t < tVolta) {
      const onda = t > tTomba ? liso(t, tTomba, tTomba + 1.6) : 0;
      rolagem = Math.sin(t * 2) * 0.03 * (t > tAndares ? 1 : 0.3) + onda * 1.45;
    } else if (t < tVolta + 0.6) rolagem = 1.45 * (1 - liso(t, tVolta, tVolta + 0.55)); // rebobina
    else if (t < tFundo) rolagem = amortecido(t, tInclina + 0.3, 0.32, 2.4, 0.55) + (t > tBoia ? amortecido(t, tBoia + 0.4, 0.22, 3.4, 0.9) : 0) + Math.sin(t * 1.4) * 0.02;
    else if (t < tBalanca) rolagem = amortecido(t, tEmpurra, 0.42, 4.2, 1.1) + Math.sin(t * 1.4) * 0.02;
    else if (t < tFim) {
      const amp = t < tGiram ? 0.21 : 0.21 - 0.18 * liso(t, tGiram, tGiram + 2.5);
      rolagem = Math.sin((t - tBalanca) * 2.6) * amp;
    } else rolagem = Math.sin(t * 1.2) * 0.025;
    navio.rotation.z = rolagem;
    navio.position.y = t > tTomba && t < tVolta ? -0.6 * liso(t, tTomba + 0.8, tVolta) : 0;

    // respingo quando tomba
    const r = t > tTomba + 1.0 && t < tVolta ? (t - tTomba - 1.0) / (tVolta - tTomba - 1.0) : -1;
    resp.visible = r >= 0;
    if (r >= 0) {
      const p = respG.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < NP; i++) {
        const a = rnd(i) * Math.PI * 2, v = 4 + rnd(i * 3) * 6;
        p.setXYZ(i, -6 + Math.cos(a) * v * r, Math.max(0, 7 * r - 9 * r * r) * (0.5 + rnd(i * 7)), (rnd(i * 5) - 0.5) * 30);
      }
      p.needsUpdate = true;
    }

    // interior aparece com o casco transparente
    const verDentro = t >= tFundo && t < tBalanca ? 1 : 0;
    const vd = verDentro ? liso(t, tFundo, tFundo + 0.6) * (1 - liso(t, tBalanca - 0.6, tBalanca)) : 0;
    interior.visible = vd > 0.01;
    for (const m of [fundoMat, costadoMat]) { m.transparent = vd > 0.01; m.opacity = 1 - 0.7 * vd; m.depthWrite = vd < 0.5; }
    interior.children.forEach((c, i) => { c.scale.setScalar(Math.max(0.001, liso(t, tFundo + 0.3 + i * 0.35, tFundo + 0.7 + i * 0.35))); });
    lastroAgua.forEach((a, i) => { const k = liso(t, tLastro - 1.6 + i * 0.3, tLastro + 0.2 + i * 0.3); a.scale.y = Math.max(0.001, k); a.position.y = -1.1 - 0.575 * (1 - k); });
    void lastroCaixa;

    // o peso (G): sobe com os andares, desce com o lastro
    const verPeso = (t >= tEmpuxo - 0.2 && t < tBalanca) || false;
    const andaresK = pronto ? 1 : liso(t, tAndares, tAndares + 2.3);
    const desce = liso(t, tLastro - 0.4, tLastro + 1.2);
    const gy = 1.2 + andaresK * 6.5 * (1 - desce) - desce * 1.6;
    peso.position.set(0, gy, 0);
    pesoRot.position.set(0, gy + 1.8, 0);
    peso.visible = pesoRot.visible = verPeso;
    setaPeso.g.visible = verPeso;
    setaPeso.g.position.set(0, gy - 0.6, 0);
    setaPeso.definir(2.2);

    // água empurrando (B): embaixo do casco; vai para o lado que afunda quando inclina
    const verAgua = t >= tEmpuxo && t < tPesado;
    const desloc = Math.sin(rolagem) * BOCA * boca * 0.9;
    empuxos.forEach((s, i) => {
      s.g.visible = verAgua;
      const x = (i - 1) * BOCA * boca * 0.28 + desloc * (i === 0 && rolagem < 0 ? 1.4 : i === 2 && rolagem > 0 ? 1.4 : 0.6);
      s.g.position.set(x, -CALADO - 3.6, 4);
      const forca = 2.2 + (Math.sign(x) === Math.sign(desloc) ? Math.abs(desloc) * 0.5 : -Math.abs(desloc) * 0.25);
      s.definir(Math.max(0.6, forca));
    });
    aguaRot.visible = verAgua && t < tAndares;
    aguaRot.position.set(0, -CALADO - 5.2, 8);

    // aletas: saem do casco e viram contra o balanço
    const ka = liso(t, tAletas + 0.4, tAletas + 1.6);
    aletas.forEach((a) => {
      const { lado, z } = a.userData as { lado: number; z: number };
      a.visible = ka > 0.01 || fimPronto;
      const sai = fimPronto ? 1 : ka;
      a.position.set(lado * (BOCA * boca / 2 + 1.6 * sai), -CALADO * 0.55, z);
      a.scale.x = Math.max(0.01, sai);
      a.rotation.x = t >= tGiram && t < tFim ? -Math.cos((t - tBalanca) * 2.6) * 0.5 * lado : 0;
    });

    // cotas do gancho
    const verCotas = t >= L(1) - 0.1 && t < L(2) + 0.6;
    cota9.visible = cota20.visible = verCotas;
    cota9.position.set(BOCA / 2 + 5, -CALADO / 2 - 0.6, 12);
    cota20.position.set(BOCA / 2 + 6, CONVES + 7, 10);
  };

  return { raiz, atualizar, navio };
};

export const AGUA_LIMITES = AGUA;
export { LF };
