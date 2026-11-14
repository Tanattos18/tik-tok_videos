import { useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { random } from "remotion";
import { estadoCamera, CURVA_ESCAPE, CURVA_LIQUIDO } from "./camera";
import {
  BIELA,
  CENTRO_ADM,
  CENTRO_ESC,
  CILINDROS_X,
  CX,
  DEFASAGEM,
  LEVANTE,
  MEIA_DUR,
  R,
  RAIO_CIL,
  TETO,
  chama,
  coroaY,
  faseDe,
  janela,
  levantePorFase,
  liso,
  pinoY,
  theta,
} from "./cinematica";

const G = Math.PI / 180;
const v3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const curvaDe = (pts: number[][]) => new THREE.CatmullRomCurve3(pts.map((p) => v3(p[0], p[1], p[2])));

// ---------- Texturas procedurais (sementes fixas: todo quadro desenha igual) ----------
const canvasTex = (w: number, h: number, pinta: (c: CanvasRenderingContext2D) => void, rx = 1, ry = 1) => {
  const cv = document.createElement("canvas");
  cv.width = w;
  cv.height = h;
  pinta(cv.getContext("2d")!);
  const t = new THREE.CanvasTexture(cv);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
};
const ruido = (c: CanvasRenderingContext2D, w: number, h: number, n: number, sem: string, a: number) => {
  for (let i = 0; i < n; i++) {
    const v = random(`${sem}v${i}`) > 0.5 ? 255 : 0;
    c.fillStyle = `rgba(${v},${v},${v},${a * random(`${sem}a${i}`)})`;
    c.fillRect(random(`${sem}x${i}`) * w, random(`${sem}y${i}`) * h, 1 + random(`${sem}w${i}`) * 3, 1 + random(`${sem}h${i}`) * 3);
  }
};
const texTubo = (base: string, anel: string, sem: string, rx: number, ry: number) =>
  canvasTex(
    512,
    512,
    (c) => {
      c.fillStyle = base;
      c.fillRect(0, 0, 512, 512);
      ruido(c, 512, 512, 7000, sem, 0.1);
      // anéis e nervuras dão a sensação de velocidade dentro do túnel
      c.fillStyle = anel;
      for (let i = 0; i < 4; i++) c.fillRect((i * 512) / 4, 0, 26, 512);
      c.fillStyle = "rgba(255,255,255,.1)";
      for (let i = 0; i < 4; i++) c.fillRect((i * 512) / 4 + 26, 0, 5, 512);
      c.fillStyle = "rgba(0,0,0,.28)";
      for (let i = 0; i < 6; i++) c.fillRect(0, (i * 512) / 6, 512, 12);
    },
    rx,
    ry,
  );
const texBrunido = () =>
  canvasTex(
    1024,
    1024,
    (c) => {
      c.fillStyle = "#8f959e";
      c.fillRect(0, 0, 1024, 1024);
      ruido(c, 1024, 1024, 9000, "br", 0.09);
      // riscos cruzados do brunimento, típicos da parede do cilindro
      c.lineWidth = 1;
      for (let i = 0; i < 520; i++) {
        const x = random(`bx${i}`) * 1024;
        const y = random(`by${i}`) * 1024;
        const s = i % 2 ? 1 : -1;
        c.strokeStyle = `rgba(30,32,38,${0.12 + random(`bo${i}`) * 0.24})`;
        c.beginPath();
        c.moveTo(x - 180, y - 100 * s);
        c.lineTo(x + 180, y + 100 * s);
        c.stroke();
      }
    },
    3,
    2,
  );
const texCoroa = () =>
  canvasTex(1024, 1024, (c) => {
    c.fillStyle = "#6d7075";
    c.fillRect(0, 0, 1024, 1024);
    ruido(c, 1024, 1024, 12000, "cr", 0.16);
    const g = c.createRadialGradient(512, 512, 40, 512, 512, 512);
    g.addColorStop(0, "rgba(30,25,20,.55)");
    g.addColorStop(0.7, "rgba(40,35,30,.15)");
    g.addColorStop(1, "rgba(0,0,0,.45)");
    c.fillStyle = g;
    c.fillRect(0, 0, 1024, 1024);
    c.strokeStyle = "rgba(0,0,0,.4)";
    c.lineWidth = 8;
    c.beginPath();
    c.arc(512, 512, 330, 0, Math.PI * 2);
    c.stroke();
  });
const texPapel = () =>
  canvasTex(
    512,
    512,
    (c) => {
      c.fillStyle = "#d9c9a4";
      c.fillRect(0, 0, 512, 512);
      ruido(c, 512, 512, 15000, "pp", 0.22);
      for (let i = 0; i < 700; i++) {
        c.strokeStyle = `rgba(90,70,40,${random(`pa${i}`) * 0.35})`;
        const x = random(`px${i}`) * 512;
        const y = random(`py${i}`) * 512;
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x + (random(`pu${i}`) - 0.5) * 40, y + (random(`pv${i}`) - 0.5) * 40);
        c.stroke();
      }
    },
    2,
    3,
  );
const texPonto = () => {
  const t = canvasTex(64, 64, (c) => {
    const g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.35, "rgba(255,255,255,.75)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 64, 64);
  });
  return t;
};

// ---------- Construção do mundo ----------
const tuboInterno = (curva: THREE.Curve<THREE.Vector3>, r: number, mat: THREE.Material, seg = 180) => new THREE.Mesh(new THREE.TubeGeometry(curva, seg, r, 40, false), mat);

// Duto de revolução em torno de um eixo paralelo a X: raio varia com x.
const dutoX = (pts: [number, number][], y: number, z: number, mat: THREE.Material) => {
  const lp = pts.map(([x, r]) => new THREE.Vector2(r, x));
  const g = new THREE.LatheGeometry(lp, 48);
  g.rotateZ(-Math.PI / 2); // eixo do torno (Y) vira X, com x crescente
  const m = new THREE.Mesh(g, mat);
  m.position.set(0, y, z);
  return m;
};

const construir = (gl: THREE.WebGLRenderer) => {
  const raiz = new THREE.Group();
  const motor = new THREE.Group();
  raiz.add(motor);

  const pmrem = new THREE.PMREMGenerator(gl);
  const ambiente = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  const ponto = texPonto();
  const std = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial(o);
  const aco = std({ color: "#aeb5bf", metalness: 0.92, roughness: 0.3 });
  const acoEscuro = std({ color: "#555c66", metalness: 0.85, roughness: 0.45 });
  const acoBrilho = std({ color: "#d5dae0", metalness: 1, roughness: 0.16 });
  const preto = std({ color: "#0d0f12", metalness: 0.4, roughness: 0.6 });
  const latao = std({ color: "#d9a441", metalness: 0.95, roughness: 0.28 });
  const interiorCil = std({ map: texBrunido(), metalness: 0.55, roughness: 0.42, side: THREE.BackSide });
  const matTeto = std({ color: "#5a5e65", metalness: 0.6, roughness: 0.6, side: THREE.DoubleSide });
  const matAdm = std({ map: texTubo("#3f5f86", "#2c4566", "ad", 40, 1), metalness: 0.55, roughness: 0.5, side: THREE.BackSide });
  const matColetor = std({ map: texTubo("#3f5f86", "#2c4566", "co", 14, 1), metalness: 0.55, roughness: 0.5, side: THREE.BackSide });
  const matEsc = std({ map: texTubo("#8a4a33", "#5a2a1b", "es", 34, 1), metalness: 0.6, roughness: 0.55, side: THREE.BackSide });
  const matEscReto = std({ map: texTubo("#7b4634", "#4d2a1e", "er", 18, 1), metalness: 0.6, roughness: 0.55, side: THREE.BackSide });
  const matLiq = std({ map: texTubo("#1d8f68", "#116148", "lq", 26, 1), metalness: 0.1, roughness: 0.28, side: THREE.BackSide });
  const casca = new THREE.MeshStandardMaterial({ color: "#7f98c0", metalness: 0.4, roughness: 0.5, transparent: true, opacity: 0.1, depthWrite: false });
  const arestas = new THREE.LineBasicMaterial({ color: "#7fa8e0", transparent: true, opacity: 0.32 });

  const caixaCasca = (w: number, h: number, d: number, x: number, y: number, z: number, pai: THREE.Object3D = motor) => {
    const g = new THREE.BoxGeometry(w, h, d);
    const m = new THREE.Mesh(g, casca);
    m.position.set(x, y, z);
    const l = new THREE.LineSegments(new THREE.EdgesGeometry(g), arestas);
    l.position.copy(m.position);
    pai.add(m, l);
  };
  caixaCasca(44, 13.4, 12.5, 0, 14.7, 0); // bloco
  caixaCasca(44, 14, 12.5, 0, 28.4, 0); // cabeçote
  caixaCasca(44, 15, 20, 0, -0.5, 0); // cárter

  // ---- Cilindros, pistões, bielas, flamas, válvulas e dutos, um conjunto por cilindro ----
  const paredeG = new THREE.CylinderGeometry(RAIO_CIL, RAIO_CIL, TETO - 8, 64, 1, true);
  const pistaoG = new THREE.CylinderGeometry(RAIO_CIL - 0.05, RAIO_CIL - 0.05, 6.2, 64);
  const matCoroa = std({ map: texCoroa(), metalness: 0.5, roughness: 0.55 });
  const matSaia = std({ color: "#b9bec6", metalness: 0.9, roughness: 0.32 });
  const anelG = new THREE.TorusGeometry(RAIO_CIL - 0.02, 0.07, 8, 64);
  anelG.rotateX(Math.PI / 2);
  const bielaG = (() => {
    const g = new THREE.BoxGeometry(0.9, BIELA - 2, 1.5);
    g.translate(0, BIELA / 2, 0);
    return g;
  })();
  const olhalG = new THREE.CylinderGeometry(1.3, 1.3, 1.6, 32);
  olhalG.rotateZ(Math.PI / 2);
  const olhalPeqG = new THREE.CylinderGeometry(1.0, 1.0, 1.4, 32);
  olhalPeqG.rotateZ(Math.PI / 2);
  const pinoG = new THREE.CylinderGeometry(0.75, 0.75, 7.6, 24);
  pinoG.rotateZ(Math.PI / 2);

  // Válvula: cabeça em tulipa, haste, tucho e mola
  const perfilValv = [
    [0.001, 0],
    [1.5, 0],
    [1.5, 0.12],
    [0.8, 0.42],
    [0.3, 0.75],
    [0.25, 1.2],
    [0.001, 1.2],
  ].map((p) => new THREE.Vector2(p[0], p[1]));
  const valvG = new THREE.LatheGeometry(perfilValv, 48);
  const hasteG = new THREE.CylinderGeometry(0.25, 0.25, 1, 16);
  hasteG.translate(0, 0.5, 0);
  const TOPO_HASTE = 31.8;
  const tuchoG = new THREE.CylinderGeometry(0.95, 0.95, 0.5, 32);
  tuchoG.translate(0, 0.25, 0);
  const molaG = new THREE.TubeGeometry(
    // @ts-expect-error construtor protegido nos tipos, mas válido
    new (class extends THREE.Curve<THREE.Vector3> {
      getPoint(t: number, alvo = new THREE.Vector3()) {
        const a = t * Math.PI * 2 * 6;
        return alvo.set(0.75 * Math.cos(a), t, 0.75 * Math.sin(a));
      }
    })(),
    220,
    0.08,
    8,
    false,
  );
  const matMola = std({ color: "#3e7ac0", metalness: 0.75, roughness: 0.35 });

  const conjuntos = CILINDROS_X.map((x, i) => {
    const parede = new THREE.Mesh(paredeG, interiorCil);
    parede.position.set(x, (TETO + 8) / 2, 0);
    motor.add(parede);

    // teto da câmara, com furos das válvulas
    const forma = new THREE.Shape();
    forma.absarc(0, 0, RAIO_CIL, 0, Math.PI * 2, false);
    for (const z of [-2.2, 2.2]) {
      const f = new THREE.Path();
      f.absarc(0, z, 1.55, 0, Math.PI * 2, true);
      forma.holes.push(f);
    }
    const tetoG = new THREE.ShapeGeometry(forma, 64);
    tetoG.rotateX(Math.PI / 2);
    const teto = new THREE.Mesh(tetoG, matTeto);
    teto.position.set(x, TETO, 0);
    motor.add(teto);

    // vela: corpo, isolador, eletrodo central e massa em L
    const vela = new THREE.Group();
    const c1 = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.1, 24), acoEscuro);
    c1.position.y = -0.05;
    const c2 = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.2, 0.26, 16), std({ color: "#e8e4d8", roughness: 0.4 }));
    c2.position.y = -0.2;
    const c3 = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.12, 12), acoBrilho);
    c3.position.y = -0.38;
    const m1 = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.48, 0.07), acoEscuro);
    m1.position.set(0.3, -0.27, 0);
    const m2 = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.07, 0.07), acoEscuro);
    m2.position.set(0.14, -0.5, 0);
    vela.add(c1, c2, c3, m1, m2);
    vela.position.set(x, TETO, 0);
    motor.add(vela);

    const pistao = new THREE.Group();
    const corpo = new THREE.Mesh(pistaoG, [matSaia, matCoroa, matSaia]);
    corpo.position.y = -3.1;
    pistao.add(corpo);
    for (const dy of [-0.7, -1.1, -1.5]) {
      const a = new THREE.Mesh(anelG, preto);
      a.position.y = dy;
      pistao.add(a);
    }
    motor.add(pistao);

    const pino = new THREE.Mesh(pinoG, acoBrilho);
    motor.add(pino);

    const biela = new THREE.Group();
    biela.add(new THREE.Mesh(bielaG, aco));
    biela.add(new THREE.Mesh(olhalG, aco));
    const peq = new THREE.Mesh(olhalPeqG, aco);
    peq.position.y = BIELA;
    biela.add(peq);
    motor.add(biela);

    const fazValvula = (z: number, cor: THREE.Material) => {
      const g = new THREE.Group();
      const cab = new THREE.Mesh(valvG, cor);
      const haste = new THREE.Mesh(hasteG, acoBrilho);
      haste.position.y = 0.5;
      haste.scale.y = TOPO_HASTE - TETO - 0.5;
      const tucho = new THREE.Mesh(tuchoG, aco);
      tucho.position.y = TOPO_HASTE - TETO - 0.5;
      g.add(cab, haste, tucho);
      g.position.set(x, TETO, z);
      motor.add(g);
      const mola = new THREE.Mesh(molaG, matMola);
      mola.position.set(x, 26, z);
      motor.add(mola);
      const assento = new THREE.Mesh(new THREE.TorusGeometry(1.55, 0.07, 8, 48).rotateX(Math.PI / 2), acoEscuro);
      assento.position.set(x, TETO, z);
      motor.add(assento);
      return { g, mola };
    };
    const admissao = fazValvula(-2.2, std({ color: "#aebccd", metalness: 0.95, roughness: 0.25 }));
    const escape = fazValvula(2.2, std({ color: "#8d7464", metalness: 0.85, roughness: 0.42 }));

    const portaAdm = curvaDe([
      [x, 24, -13.5],
      [x, 24.6, -9],
      [x, 24.4, -5],
      [x, 23.4, -3.4],
      [x, 22.3, -2.4],
      [x, 21.45, -2.2],
    ]);
    motor.add(tuboInterno(portaAdm, 1.6, matAdm));
    const boca = new THREE.Mesh(new THREE.TorusGeometry(1.65, 0.14, 8, 40), preto);
    boca.position.set(x, 24, -13.4);
    motor.add(boca);

    const portaEsc =
      i === 0
        ? CURVA_ESCAPE
        : curvaDe([
            [x, 21.45, 2.2],
            [x, 22.3, 2.6],
            [x, 23.4, 4],
            [x, 24, 8],
            [x, 18, 13],
            [x, 4, 15],
            [Math.min(21, x + 8), -7, 15],
            [22, -8, 15],
          ]);
    motor.add(tuboInterno(portaEsc, 1.55, matEsc));

    // chama: elipsoide aditivo que cresce a partir da vela e ocupa o volume dos gases
    const matChama = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      uniforms: { tempo: { value: 0 }, forca: { value: 0 } },
      vertexShader: `varying vec3 vP; varying vec3 vN; varying vec3 vV;
        void main(){ vP=position; vN=normalize(normalMatrix*normal); vec4 mv=modelViewMatrix*vec4(position,1.); vV=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }`,
      fragmentShader: `uniform float tempo; uniform float forca; varying vec3 vP; varying vec3 vN; varying vec3 vV;
        float h(vec3 p){ return fract(sin(dot(p,vec3(12.7,78.2,37.7)))*43758.5); }
        float n(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
          return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),
                     mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z); }
        void main(){
          float s=n(vP*3.+tempo*2.)*.55+n(vP*7.-tempo*3.)*.3+n(vP*15.+tempo*5.)*.15;
          float borda=pow(1.-abs(dot(normalize(vN),normalize(vV))),1.2);
          vec3 c=mix(vec3(1.,.28,.03),vec3(1.,.82,.45),smoothstep(.35,.75,s));
          c=mix(c,vec3(1.,.97,.85),smoothstep(.62,.85,s));
          gl_FragColor=vec4(c*(.6+s*1.3)*forca,(.45+.55*borda)*forca);
        }`,
    });
    const chamaM = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), matChama);
    motor.add(chamaM);

    return { x, i, pistao, pino, biela, admissao, escape, chamaM, matChama };
  });
  void R;

  // ---- Virabrequim: gira como um corpo só; cada moente segue a defasagem do cilindro ----
  const vira = new THREE.Group();
  motor.add(vira);
  const cilX = (r: number, len: number, seg = 32) => new THREE.CylinderGeometry(r, r, len, seg).rotateZ(Math.PI / 2);
  CILINDROS_X.forEach((x, i) => {
    const a = -DEFASAGEM[i] * G;
    const braco = new THREE.Group();
    braco.rotation.x = a;
    const pinoM = new THREE.Mesh(cilX(1.5, 2.2), acoBrilho);
    pinoM.position.y = R;
    braco.add(pinoM);
    for (const dx of [-1.6, 1.6]) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(1, 7.6, 3.6), aco);
      b.position.set(dx, 2, 0);
      braco.add(b);
      const cw = new THREE.Mesh(cilX(3.4, 1, 40), aco);
      cw.position.set(dx, -1.2, 0);
      cw.scale.set(1, 0.8, 1.1);
      braco.add(cw);
    }
    vira.add(braco);
  });
  let pontaEixo: THREE.Mesh = new THREE.Mesh();
  for (const x of [-20, -10, 0, 10, 20]) {
    const mancal = new THREE.Mesh(cilX(2, x === -20 ? 8 : 7.6), acoBrilho);
    mancal.position.x = x + (x === -20 ? -1 : 0);
    vira.add(mancal);
    if (x === -20) pontaEixo = mancal;
  }
  const eixoSaida = new THREE.Mesh(cilX(1.8, 4), acoBrilho);
  eixoSaida.position.x = 22;
  vira.add(eixoSaida);

  // Mancal em destaque (cena do óleo): anel externo e película dourada exagerada
  const mancalVis = new THREE.Group();
  const anelMancal = new THREE.Mesh(
    new THREE.ExtrudeGeometry(
      (() => {
        const s = new THREE.Shape();
        s.absarc(0, 0, 4.4, 0, Math.PI * 2, false);
        const f = new THREE.Path();
        f.absarc(0, 0, 2.7, 0, Math.PI * 2, true);
        s.holes.push(f);
        return s;
      })(),
      { depth: 1.6, bevelEnabled: false, curveSegments: 64 },
    ).rotateY(-Math.PI / 2),
    aco,
  );
  anelMancal.position.x = -19.2;
  // película desenhada bem mais grossa que a real, para ser visível
  const pelicula = new THREE.Mesh(new THREE.RingGeometry(2.02, 2.7, 72).rotateY(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: "#f0b02f", emissive: "#c9820f", emissiveIntensity: 1, metalness: 0.1, roughness: 0.25, side: THREE.DoubleSide }));
  pelicula.position.x = -20.82;
  // eixo curto, com uma marca para o giro aparecer de frente
  const eixoCurto = new THREE.Group();
  eixoCurto.add(new THREE.Mesh(cilX(2, 2.4), std({ color: "#8d939b", metalness: 0.6, roughness: 0.6 })));
  const marcaEixo = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.6, 0.3), std({ color: "#ffd84d", emissive: "#ffb000", emissiveIntensity: 0.8 }));
  marcaEixo.position.set(-1.21, 0.9, 0);
  eixoCurto.add(marcaEixo);
  eixoCurto.position.x = -20;
  mancalVis.add(anelMancal, pelicula, eixoCurto);
  motor.add(mancalVis);

  // ---- Volante, câmbio e roda ----
  const volante = new THREE.Group();
  volante.add(new THREE.Mesh(cilX(11, 1.8, 80), aco));
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2;
    const furo = new THREE.Mesh(cilX(1.2, 1.9, 24), preto);
    furo.position.set(0, Math.cos(a) * 7, Math.sin(a) * 7);
    volante.add(furo);
  }
  const dentes = new THREE.InstancedMesh(new THREE.BoxGeometry(1.8, 0.6, 0.5), acoEscuro, 90);
  const mtx = new THREE.Matrix4();
  for (let k = 0; k < 90; k++) {
    const a = (k / 90) * Math.PI * 2;
    mtx.makeRotationX(a).setPosition(0, Math.cos(a) * 11.2, Math.sin(a) * 11.2);
    dentes.setMatrixAt(k, mtx);
  }
  volante.add(dentes);
  volante.position.x = 24.5;
  motor.add(volante);
  caixaCasca(14, 18, 18, 33, 0, 0);
  const engrenagens: THREE.Mesh[] = [];
  for (const [ex, ey, r] of [
    [29, 0, 4.2],
    [33, -4.5, 3],
  ]) {
    const e = new THREE.Mesh(cilX(r, 2.4, 40), latao);
    e.position.set(ex, ey, 0);
    motor.add(e);
    engrenagens.push(e);
  }
  const semiEixo = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 34, 20).rotateX(Math.PI / 2), acoBrilho);
  semiEixo.position.set(33, -4.5, -25);
  motor.add(semiEixo);
  const roda = new THREE.Group();
  const pneu = new THREE.Mesh(new THREE.TorusGeometry(14, 4.6, 20, 64), std({ color: "#15171a", roughness: 0.85 }));
  const aro = new THREE.Mesh(new THREE.CylinderGeometry(11, 11, 3, 40).rotateX(Math.PI / 2), aco);
  roda.add(pneu, aro);
  for (let k = 0; k < 5; k++) {
    const r = new THREE.Mesh(new THREE.BoxGeometry(1.6, 11, 3.4), preto);
    r.rotation.z = (k / 5) * Math.PI * 2;
    r.position.set(Math.sin(-r.rotation.z) * 5.5, Math.cos(r.rotation.z) * 5.5, 0);
    roda.add(r);
  }
  roda.position.set(33, -4.5, -44);
  motor.add(roda);
  const pulsoM = new THREE.SpriteMaterial({ map: ponto, color: "#ffd27a", blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, depthTest: false });
  const pulsos = [0, 1, 2].map(() => {
    const s = new THREE.Sprite(pulsoM);
    motor.add(s);
    return s;
  });
  const caminhoForca = curvaDe([
    [24.5, 0, 0],
    [29, 0, 0],
    [33, -4.5, 0],
    [33, -4.5, -20],
    [33, -4.5, -44],
  ]);

  // ---- Comandos de válvulas: o ressalto é desenhado com a mesma curva de levantamento ----
  const R0 = 1.2;
  const ressalto = (centroFase: number) => {
    const s = new THREE.Shape();
    const n = 160;
    for (let k = 0; k <= n; k++) {
      const a = (k / n) * Math.PI * 2;
      let d = a / G;
      if (d > 180) d -= 360;
      const meia = MEIA_DUR / 2;
      const r = R0 + (Math.abs(d) < meia ? LEVANTE * Math.cos((Math.PI / 2) * (d / meia)) ** 2 : 0);
      const u = r * Math.sin(a);
      const w = r * Math.cos(a);
      if (k === 0) s.moveTo(u, w);
      else s.lineTo(u, w);
    }
    const g = new THREE.ExtrudeGeometry(s, { depth: 1.4, bevelEnabled: false });
    g.translate(0, 0, -0.7);
    g.rotateY(-Math.PI / 2);
    void centroFase;
    return g;
  };
  const fazComando = (z: number, centro: number) => {
    const g = new THREE.Group();
    const eixo = new THREE.Mesh(cilX(0.7, 42), acoBrilho);
    eixo.position.x = -1;
    g.add(eixo);
    const geo = ressalto(centro);
    CILINDROS_X.forEach((x, i) => {
      const m = new THREE.Mesh(geo, acoBrilho);
      m.position.x = x;
      // o ressalto aponta para baixo (pi) quando o cilindro está na fase de levantamento máximo
      m.rotation.x = Math.PI - ((DEFASAGEM[i] + centro) / 2) * G;
      g.add(m);
    });
    g.position.set(0, 33, z);
    motor.add(g);
    return g;
  };
  const comandoAdm = fazComando(-2.2, CENTRO_ADM);
  const comandoEsc = fazComando(2.2, CENTRO_ESC);

  // ---- Corrente e engrenagens de sincronismo (razão real de 2:1) ----
  const sinc = new THREE.Group();
  motor.add(sinc);
  const XS = -22;
  const fazCatraca = (r: number, dentesN: number, y: number, z: number) => {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(cilX(r, 0.7, 64), aco));
    const d = new THREE.InstancedMesh(new THREE.BoxGeometry(0.7, 0.42, 0.28), acoEscuro, dentesN);
    for (let k = 0; k < dentesN; k++) {
      const a = (k / dentesN) * Math.PI * 2;
      mtx.makeRotationX(a).setPosition(0, Math.cos(a) * r, Math.sin(a) * r);
      d.setMatrixAt(k, mtx);
    }
    g.add(d);
    const marca = new THREE.Mesh(new THREE.BoxGeometry(0.76, r * 0.9, 0.3), std({ color: "#ffd84d", emissive: "#ffb000", emissiveIntensity: 0.9 }));
    marca.position.y = r * 0.5;
    g.add(marca);
    g.position.set(XS, y, z);
    sinc.add(g);
    return g;
  };
  const catCrank = fazCatraca(1.05, 16, 0, 0);
  const catA = fazCatraca(2.1, 32, 33, -2.2);
  const catE = fazCatraca(2.1, 32, 33, 2.2);
  const caminhoCorrente = new THREE.CatmullRomCurve3(
    [
      ...[0, 1, 2, 3, 4, 5].map((k) => {
        const a = Math.PI / 2 + (k / 5) * Math.PI;
        return v3(XS, Math.cos(a) * 1.25, Math.sin(a) * 1.25);
      }),
      v3(XS, 16, -4.35),
      ...[0, 1, 2, 3, 4, 5].map((k) => {
        const a = (-Math.PI / 2) * (1 - k / 5);
        return v3(XS, 33 + Math.cos(a) * 2.3, -2.2 + Math.sin(a) * 2.3);
      }),
      v3(XS, 35.2, 0),
      ...[0, 1, 2, 3, 4, 5].map((k) => {
        const a = (Math.PI / 2) * (k / 5);
        return v3(XS, 33 + Math.cos(a) * 2.3, 2.2 + Math.sin(a) * 2.3);
      }),
      v3(XS, 16, 4.35),
    ],
    true,
  );
  const N_ELOS = 110;
  const elos = new THREE.InstancedMesh(new THREE.BoxGeometry(0.42, 0.46, 0.22), acoBrilho, N_ELOS);
  sinc.add(elos);
  const compCorrente = caminhoCorrente.getLength();

  // ---- Admissão: boca, caixa do filtro, duto, borboleta e plenum num só duto ----
  const coletor = dutoX(
    [
      [-20, 0.1],
      [-20, 4],
      [20, 4],
      [24, 3],
      [34, 3],
      [36, 8.6],
      [56, 8.6],
      [58, 3],
      [66, 3],
    ],
    24,
    -14,
    matColetor,
  );
  motor.add(coletor);
  // filtro plissado: sanfona de papel com uma fresta no meio, por onde a câmera passa
  const grupoFiltro = new THREE.Group();
  const matPapel = std({ map: texPapel(), roughness: 0.95, metalness: 0, side: THREE.DoubleSide });
  const matPapelEsc = std({ map: matPapel.map, color: "#6e6048", roughness: 0.95, metalness: 0, side: THREE.DoubleSide });
  for (let k = -8; k < 8; k++) {
    if (k === -1 || k === 0) continue;
    const z0 = k * 0.95;
    const altura = 2 * Math.sqrt(Math.max(1, 8.3 * 8.3 - (z0 + 0.47) ** 2));
    const dobra = new THREE.Mesh(new THREE.PlaneGeometry(4.2, altura), k % 2 ? matPapel : matPapelEsc);
    dobra.rotation.y = Math.PI / 2 + (k % 2 ? 0.3 : -0.3);
    dobra.position.set(45, 0, z0 + 0.47);
    grupoFiltro.add(dobra);
  }
  grupoFiltro.position.set(0, 24, -14);
  motor.add(grupoFiltro);
  // borboleta
  const borboleta = new THREE.Group();
  const discoB = new THREE.Mesh(new THREE.CylinderGeometry(2.95, 2.95, 0.16, 56).rotateZ(Math.PI / 2), std({ color: "#767c86", metalness: 0.7, roughness: 0.5 }));
  borboleta.add(discoB);
  const eixoBorboleta = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 6.1, 16), acoBrilho);
  eixoBorboleta.rotation.x = Math.PI / 2;
  borboleta.add(eixoBorboleta);
  borboleta.position.set(22, 24, -14);
  motor.add(borboleta);
  // bico injetor do cilindro 1
  const bico = new THREE.Group();
  const b1 = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.2, 1, 24), std({ color: "#222a35", metalness: 0.5, roughness: 0.45 }));
  const b2 = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.12, 0.3, 16), acoBrilho);
  b2.position.y = -0.62;
  bico.add(b1, b2);
  bico.position.set(CX, 26.0, -6.5);
  bico.rotation.x = -0.45;
  motor.add(bico);

  // ---- Escape em linha reta: catalisador e silencioso ----
  const escapeReto = dutoX(
    [
      [22, 1.55],
      [28, 1.55],
      [30, 5.2],
      [46, 5.2],
      [48, 1.8],
      [58, 1.8],
      [60, 7.4],
      [84, 7.4],
      [86, 1.8],
      [104, 1.8],
    ],
    -8,
    15,
    matEscReto,
  );
  motor.add(escapeReto);
  const colmeia = new THREE.Group();
  const matCol = std({ color: "#8f8877", metalness: 0.7, roughness: 0.45, side: THREE.DoubleSide });
  for (let k = -3; k <= 3; k++) {
    const pv = new THREE.Mesh(new THREE.PlaneGeometry(16, 9.8), matCol);
    pv.position.set(38, 0, (k + 0.5) * 1.5);
    colmeia.add(pv);
    const ph = new THREE.Mesh(new THREE.PlaneGeometry(16, 9.8), matCol);
    ph.rotation.x = Math.PI / 2;
    ph.position.set(38, (k + 0.5) * 1.5, 0);
    colmeia.add(ph);
  }
  colmeia.position.set(0, -8, 15);
  motor.add(colmeia);
  for (const xb of [66, 72, 78]) {
    const s = new THREE.Shape();
    s.absarc(0, 0, 7.4, 0, Math.PI * 2, false);
    const f = new THREE.Path();
    f.absarc(0, 0, 1.4, 0, Math.PI * 2, true);
    s.holes.push(f);
    const d = new THREE.Mesh(new THREE.ShapeGeometry(s, 48).rotateY(Math.PI / 2), std({ color: "#594336", metalness: 0.6, roughness: 0.6, side: THREE.DoubleSide }));
    d.position.set(xb, -8, 15);
    motor.add(d);
  }

  // ---- Arrefecimento ----
  const arref = new THREE.Group();
  raiz.add(arref);
  arref.add(tuboInterno(CURVA_LIQUIDO, 1.7, matLiq, 220));
  const radiador = new THREE.Group();
  const matTuboQ = std({ color: "#b0653f", metalness: 0.85, roughness: 0.35 });
  const nTubos = 22;
  for (let k = 0; k < nTubos; k++) {
    const t = new THREE.Mesh(new THREE.BoxGeometry(0.6, 30, 1.2), matTuboQ);
    t.position.set(0, 0, -21 + (k * 42) / (nTubos - 1));
    radiador.add(t);
  }
  const aletas = new THREE.InstancedMesh(new THREE.BoxGeometry(2.1, 0.1, 44), std({ color: "#c9cfd6", metalness: 0.9, roughness: 0.3 }), 90);
  for (let k = 0; k < 90; k++) {
    mtx.makeTranslation(0, -15 + (k * 30) / 89, 0);
    aletas.setMatrixAt(k, mtx);
  }
  radiador.add(aletas);
  for (const y of [-17, 17]) {
    const t = new THREE.Mesh(new THREE.BoxGeometry(3, 4, 46), acoEscuro);
    t.position.y = y;
    radiador.add(t);
  }
  radiador.position.set(-52, 18, 0);
  arref.add(radiador);

  // ---- Partículas ----
  const fazPontos = (n: number, tam: number, cor: string, aditivo = true) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    const m = new THREE.PointsMaterial({ size: tam, map: ponto, color: cor, transparent: true, depthWrite: false, blending: aditivo ? THREE.AdditiveBlending : THREE.NormalBlending, sizeAttenuation: true });
    const pts = new THREE.Points(g, m);
    pts.frustumCulled = false;
    raiz.add(pts);
    return { pts, m, a: g.getAttribute("position") as THREE.BufferAttribute, n };
  };
  const mistura = fazPontos(900, 0.16, "#7cc4ff");
  const spray = fazPontos(500, 0.05, "#cfe9ff");
  const campo = fazPontos(380, 0.12, "#ffffff");
  const queimados = fazPontos(800, 0.42, "#d9542a", false);
  const faiscaS = new THREE.Sprite(new THREE.SpriteMaterial({ map: ponto, color: "#9fd0ff", blending: THREE.AdditiveBlending, transparent: true, depthWrite: false }));
  raiz.add(faiscaS);
  const luzChama = new THREE.PointLight("#ffa050", 0, 30, 1.6);
  raiz.add(luzChama);
  const luzFaisca = new THREE.PointLight("#8fc4ff", 0, 8, 1.6);
  raiz.add(luzFaisca);

  // ---- Capô (só na abertura) ----
  const capo = new THREE.Group();
  const placa = new THREE.Mesh(new THREE.BoxGeometry(70, 2, 60), std({ color: "#123a7a", metalness: 0.85, roughness: 0.28 }));
  placa.position.z = -30;
  capo.add(placa);
  capo.position.set(0, 46, 30);
  raiz.add(capo);

  // ---- Lá fora: céu, estrada e carro ----
  const fora = new THREE.Group();
  raiz.add(fora);
  const ceu = new THREE.Mesh(
    new THREE.SphereGeometry(3000, 32, 24),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      vertexShader: "varying vec3 vP; void main(){ vP=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
      fragmentShader: `varying vec3 vP; void main(){ float h=normalize(vP).y; vec3 d=normalize(vP);
        vec3 c=mix(vec3(1.,.55,.28),vec3(.16,.28,.55),smoothstep(0.,.38,h));
        c=mix(c,vec3(.04,.08,.2),smoothstep(.3,.9,h));
        float s=pow(max(0.,dot(d,normalize(vec3(-1.,.06,-.05)))),60.);
        c+=vec3(1.,.7,.35)*s;
        if(h<0.) c=vec3(.05,.05,.07);
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`,
    }),
  );
  fora.add(ceu);
  const texEstrada = canvasTex(
    512,
    512,
    (c) => {
      c.fillStyle = "#23252b";
      c.fillRect(0, 0, 512, 512);
      ruido(c, 512, 512, 12000, "es2", 0.12);
      c.fillStyle = "#f2d24a";
      c.fillRect(0, 240, 256, 26);
    },
    20,
    1,
  );
  const estrada = new THREE.Mesh(new THREE.PlaneGeometry(6000, 900), std({ map: texEstrada, roughness: 0.75 }));
  estrada.rotation.x = -Math.PI / 2;
  estrada.position.set(-1000, -30, 150);
  fora.add(estrada);
  const campoAberto = new THREE.Mesh(new THREE.PlaneGeometry(9000, 9000), std({ color: "#20281f", roughness: 1 }));
  campoAberto.rotation.x = -Math.PI / 2;
  campoAberto.position.set(-1000, -31, 0);
  fora.add(campoAberto);
  const carro = new THREE.Group();
  const perfil = new THREE.Shape();
  [
    [104, -10],
    [108, 30],
    [100, 56],
    [60, 66],
    [14, 112],
    [-110, 118],
    [-180, 74],
    [-300, 58],
    [-335, 36],
    [-330, -10],
  ].forEach((p, i) => (i ? perfil.lineTo(p[0], p[1]) : perfil.moveTo(p[0], p[1])));
  const corpoC = new THREE.Mesh(new THREE.ExtrudeGeometry(perfil, { depth: 170, bevelEnabled: true, bevelSize: 6, bevelThickness: 8, bevelSegments: 3 }), std({ color: "#123a7a", metalness: 0.8, roughness: 0.3 }));
  corpoC.position.z = -85;
  carro.add(corpoC);
  const vidro = new THREE.Shape();
  [
    [56, 70],
    [14, 110],
    [-108, 116],
    [-172, 76],
  ].forEach((p, i) => (i ? vidro.lineTo(p[0], p[1]) : vidro.moveTo(p[0], p[1])));
  const vidroM = new THREE.Mesh(new THREE.ExtrudeGeometry(vidro, { depth: 178, bevelEnabled: false }), std({ color: "#0b1320", metalness: 0.9, roughness: 0.1 }));
  vidroM.position.z = -89;
  carro.add(vidroM);
  const lanterna = std({ color: "#ff2020", emissive: "#ff1a10", emissiveIntensity: 1.1 });
  for (const z of [-62, 62]) {
    const l = new THREE.Mesh(new THREE.BoxGeometry(5, 14, 34), lanterna);
    l.position.set(111, 40, z);
    carro.add(l);
  }
  const brilhoL = [-62, 62].map((z) => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: ponto, color: "#ff3a28", blending: THREE.AdditiveBlending, transparent: true, depthWrite: false }));
    s.scale.set(70, 40, 1);
    s.position.set(116, 40, z);
    carro.add(s);
    return s;
  });
  void brilhoL;
  const rodasC = [
    [50, -92],
    [50, 92],
    [-250, -92],
    [-250, 92],
  ].map(([x, z]) => {
    const r = new THREE.Mesh(new THREE.CylinderGeometry(30, 30, 20, 40).rotateX(Math.PI / 2), std({ color: "#101114", roughness: 0.8 }));
    r.position.set(x, 0, z);
    carro.add(r);
    return r;
  });
  const canoC = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 1.8, 12, 20).rotateZ(Math.PI / 2), acoBrilho);
  canoC.position.set(102, -8, 15);
  carro.add(canoC);
  fora.add(carro);

  // ---- Luzes ----
  const hemis = new THREE.HemisphereLight("#a9c4ff", "#20242c", 0);
  const sol = new THREE.DirectionalLight("#fff0dc", 0);
  sol.position.set(-60, 90, 70);
  raiz.add(hemis, sol, sol.target);
  const farol = new THREE.PointLight("#fff3e0", 14, 40, 1.5);
  raiz.add(farol);

  return {
    raiz,
    motor,
    ambiente,
    conjuntos,
    vira,
    volante,
    engrenagens,
    roda,
    comandoAdm,
    comandoEsc,
    catCrank,
    catA,
    catE,
    sinc,
    elos,
    caminhoCorrente,
    compCorrente,
    N_ELOS,
    coletor,
    borboleta,
    arref,
    pontaEixo,
    eixoCurto,
    colmeia,
    nevoa: new THREE.Fog("#04060a", 9000, 12000),
    mistura,
    spray,
    campo,
    queimados,
    faiscaS,
    luzChama,
    luzFaisca,
    capo,
    fora,
    carro,
    rodasC,
    texEstrada,
    hemis,
    sol,
    farol,
    pulsos,
    caminhoForca,
    mancalVis,
    mtx,
  };
};

// Abertura da borboleta: quase fechada e abre com o pé no acelerador.
export const aberturaBorboleta = (t: number) => 0.14 + 0.86 * liso(t, 16.6, 19.6);

// Quanto a cena é "plano aberto" (precisa de luz ambiente em vez do farol da câmera).
const aberto = (t: number) =>
  Math.max(janela(t, 2.15, 2.3, 7.6, 9.2), janela(t, 77.6, 78.6, 84, 85), janela(t, 84, 86, 97.8, 98), janela(t, 103.5, 106.5, 110.4, 111.2), janela(t, 120.6, 122, 124.7, 124.9), liso(t, 143.7, 144.3));

const fr = (x: number) => x - Math.floor(x);

export const Motor3D: React.FC<{ t: number }> = ({ t }) => {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const m = useMemo(() => construir(gl), [gl]);

  const th = theta(t);

  // Câmera
  const cam = estadoCamera(t);
  camera.position.copy(cam.p);
  camera.fov = cam.fov;
  camera.near = 0.03;
  camera.far = 8000;
  camera.up.set(0, 1, 0);
  camera.lookAt(cam.l);
  camera.updateProjectionMatrix();

  // Ambiente e luz
  const ab = aberto(t);
  scene.environment = m.ambiente;
  scene.environmentIntensity = 0.2 + ab * 0.4;
  scene.fog = m.nevoa;
  const emBiela = janela(t, 77.4, 78.4, 84, 84.7);
  m.nevoa.near = emBiela > 0.01 ? 40 + (1 - emBiela) * 400 : 9000;
  m.nevoa.far = emBiela > 0.01 ? 52 + (1 - emBiela) * 800 : 12000;
  scene.background = new THREE.Color("#04060a");
  m.hemis.intensity = ab * 1.3;
  m.sol.intensity = ab * 2.4;
  m.farol.position.copy(cam.p);
  // o papel do filtro é claro e está colado na câmera: farol mais fraco ali
  m.farol.intensity = (1 - ab) * (13 - 11 * janela(t, 9.8, 10.4, 12.2, 12.8) - 9 * janela(t, 13.6, 14.6, 20.2, 21) - 10.5 * janela(t, 97.8, 98, 103, 103.6));

  // Visibilidade por momento do vídeo
  const dentroCorredor = t > 23.4 && t < 34.4;
  m.motor.visible = t < 143.7;
  m.coletor.visible = !dentroCorredor && t < 39.5 ? true : t >= 39.5;
  m.sinc.visible = t < 10 || (t > 102 && t < 113);
  m.colmeia.visible = t > 136 && t < 141;
  m.mancalVis.visible = t > 97.5 && t < 103.5;
  m.arref.visible = t > 113 && t < 125;
  m.fora.visible = t > 143;
  m.capo.visible = t > 2.1 && t < 6.5;
  m.capo.rotation.x = liso(t, 2.5, 4.4) * 1.5;

  // Pistões, bielas, válvulas, chamas
  m.conjuntos.forEach((c) => {
    const f = faseDe(th, c.i);
    const a = f * G;
    const coroa = coroaY(f);
    c.pistao.position.set(c.x, coroa, 0);
    const py = pinoY(f);
    c.pino.position.set(c.x, py, 0);
    const by = R * Math.cos(a);
    const bz = R * Math.sin(a);
    c.biela.position.set(c.x, by, bz);
    c.biela.rotation.x = Math.atan2(-bz, py - by);

    const la = levantePorFase(f, CENTRO_ADM);
    const le = levantePorFase(f, CENTRO_ESC);
    c.admissao.g.position.y = TETO - la;
    c.escape.g.position.y = TETO - le;
    const altoMola = (l: number) => 31.3 - l - 26;
    c.admissao.mola.scale.y = altoMola(la);
    c.escape.mola.scale.y = altoMola(le);

    const { cresce, forca } = chama(f);
    const vis = forca > 0.005;
    c.chamaM.visible = vis;
    if (vis) {
      const y0 = TETO - 0.5;
      const yGas = (coroa + TETO) / 2;
      const altura = (TETO - coroa) / 2;
      const raio = 0.25 + (RAIO_CIL - 0.25 - 0.02) * cresce;
      c.chamaM.position.set(c.x, y0 + (yGas - y0) * cresce, 0);
      c.chamaM.scale.set(raio, Math.max(0.2, 0.25 + (altura - 0.25) * cresce), raio);
      c.matChama.uniforms.tempo.value = t;
      c.matChama.uniforms.forca.value = forca * (0.75 + 0.25 * cresce) * (t < 2.2 ? 0.5 : 1);
    }
  });
  m.vira.rotation.x = th * G;
  m.pontaEixo.visible = !((t > 78.2 && t < 84.7) || (t > 97.5 && t < 103.4));
  m.eixoCurto.rotation.x = th * G;
  m.volante.rotation.x = th * G;
  m.engrenagens[0].rotation.x = th * G;
  m.engrenagens[1].rotation.x = -th * G * 0.5;
  m.roda.rotation.z = -th * G * 0.3;
  m.comandoAdm.rotation.x = (th / 2) * G;
  m.comandoEsc.rotation.x = (th / 2) * G;
  m.catCrank.rotation.x = th * G;
  m.catA.rotation.x = (th / 2) * G;
  m.catE.rotation.x = (th / 2) * G;

  // Corrente anda na velocidade da periferia da catraca do virabrequim
  if (m.sinc.visible) {
    const avanco = ((th * G * 1.05) / m.compCorrente) % 1;
    const alvo = new THREE.Vector3();
    const tang = new THREE.Vector3();
    const q = new THREE.Quaternion();
    const yy = new THREE.Vector3(0, 1, 0);
    for (let k = 0; k < m.N_ELOS; k++) {
      const s = fr(k / m.N_ELOS + avanco);
      m.caminhoCorrente.getPointAt(s, alvo);
      m.caminhoCorrente.getTangentAt(s, tang);
      q.setFromUnitVectors(yy, tang);
      m.mtx.compose(alvo, q, new THREE.Vector3(1, 1, 1));
      m.elos.setMatrixAt(k, m.mtx);
    }
    m.elos.instanceMatrix.needsUpdate = true;
  }

  // Borboleta
  m.borboleta.rotation.z = (aberturaBorboleta(t) * Math.PI) / 2 - 0.08;

  // Mistura no cilindro 1: comprime junto com o pistão e esquenta
  const f1 = faseDe(th, 0);
  const coroa1 = coroaY(f1);
  const opMist = janela(t, 40.8, 42.2, 59.8, 65);
  m.mistura.pts.visible = opMist > 0.01;
  if (opMist > 0.01) {
    const compr = liso(21 - coroa1 > 0 ? 8.9 / (TETO - coroa1) : 1, 1.5, 10);
    const cor = new THREE.Color("#6fb6ff").lerp(new THREE.Color("#ff8a2c"), liso(t, 50.4, 55));
    m.mistura.m.color.copy(cor);
    m.mistura.m.opacity = opMist * 0.85;
    m.mistura.m.size = 0.055 + compr * 0.02;
    const giro = t * 0.8;
    for (let k = 0; k < m.mistura.n; k++) {
      const r = Math.sqrt(random(`mr${k}`)) * 3.85;
      const a = random(`ma${k}`) * Math.PI * 2 + giro * (0.6 + random(`mg${k}`) * 0.5);
      const h = random(`mh${k}`);
      m.mistura.a.setXYZ(k, CX + r * Math.cos(a), coroa1 + 0.04 + h * (TETO - coroa1 - 0.08), r * Math.sin(a));
    }
    m.mistura.a.needsUpdate = true;
  }

  // Spray do bico
  const opSpray = janela(t, 25.8, 26.1, 32, 34);
  m.spray.pts.visible = opSpray > 0.01;
  if (opSpray > 0.01) {
    m.spray.m.opacity = opSpray;
    for (let k = 0; k < m.spray.n; k++) {
      const idade = fr(t * (1.4 + random(`si${k}`) * 0.8) + random(`so${k}`));
      const ang = random(`sa${k}`) * Math.PI * 2;
      const ab2 = random(`sb${k}`) * 0.55;
      const d = idade * 3.3;
      const dx = Math.cos(ang) * ab2 * d;
      const dy = -d * 0.72 + Math.sin(ang) * ab2 * d * 0.55;
      const dz = d * 0.65;
      m.spray.a.setXYZ(k, CX + dx, 25.28 + dy, -6.55 + dz);
    }
    m.spray.a.needsUpdate = true;
  }

  // Gases queimados (fumaça vermelha) durante o escape: corrente em direção à válvula
  const opQ = janela(t, 125.3, 126, 133.6, 134.4);
  m.queimados.pts.visible = opQ > 0.01;
  if (opQ > 0.01) {
    m.queimados.m.opacity = opQ * 0.28;
    for (let k = 0; k < m.queimados.n; k++) {
      const r = Math.sqrt(random(`qr${k}`)) * 3.8;
      const a = random(`qa${k}`) * Math.PI * 2 + t * 0.4;
      const h = random(`qh${k}`);
      const x = CX + r * Math.cos(a);
      const z = r * Math.sin(a);
      const puxa = liso(t, 131, 134) * h;
      m.queimados.a.setXYZ(k, x + (CX - x) * puxa, coroa1 + 0.1 + h * (TETO - coroa1 - 0.2), z + (2.2 - z) * puxa);
    }
    m.queimados.a.needsUpdate = true;
  }

  // Campo de partículas em volta da câmera: poeira, ar, óleo, bolhas, gases e ar frio
  const perfil =
    t < 9.8
      ? null
      : t < 12.4
        ? { cor: "#d4b98a", tam: 0.11, op: 0.75, v: [-7, 0, 0], caixa: 5 }
        : t < 25.5
          ? { cor: "#bcdcff", tam: 0.07, op: 0.5, v: [-24, 0, 0], caixa: 3.2 }
          : t < 97.8
            ? null
            : t < 103.4
              ? { cor: "#f5b13c", tam: 0.14, op: 0.9, v: [1.2, -3, 0.9], caixa: 5 }
              : t < 113.5
                ? null
                : t < 120.8
                  ? { cor: "#d7fff0", tam: 0.13, op: 0.65, v: [-1.5, 2.5, 3], caixa: 3 }
                  : t < 124.8
                    ? { cor: "#a8d8ff", tam: 0.5, op: 0.55, v: [30, 0, 0], caixa: 30 }
                    : t < 134.4
                      ? null
                      : t < 143.5
                        ? { cor: "#ff9a60", tam: 0.17, op: 0.5, v: [20, 0, 0], caixa: 3 }
                        : null;
  m.campo.pts.visible = !!perfil;
  if (perfil) {
    const mudaCor = t > 137.8 && t < 143.6 ? new THREE.Color("#ff8a50").lerp(new THREE.Color("#dfe7ee"), liso(t, 137.8, 139.6)) : new THREE.Color(perfil.cor);
    m.campo.m.color.copy(mudaCor);
    m.campo.m.size = perfil.tam;
    m.campo.m.opacity = perfil.op;
    const S = perfil.caixa * 2;
    for (let k = 0; k < m.campo.n; k++) {
      const wrap = (val: number, c: number) => {
        const d = val - c;
        return c + (d - Math.floor(d / S + 0.5) * S);
      };
      m.campo.a.setXYZ(
        k,
        wrap(random(`cx${k}`) * 500 + perfil.v[0] * t, cam.p.x),
        wrap(random(`cy${k}`) * 500 + perfil.v[1] * t, cam.p.y),
        wrap(random(`cz${k}`) * 500 + perfil.v[2] * t, cam.p.z),
      );
    }
    m.campo.a.needsUpdate = true;
  }

  // Faísca e luz da chama no cilindro 1
  const faisca = janela(t, 58.2, 58.35, 59.5, 59.7) * (0.65 + 0.35 * Math.sin(t * 90));
  m.faiscaS.visible = faisca > 0.01;
  m.faiscaS.position.set(CX + 0.08, TETO - 0.47, 0);
  const tamF = 0.8 * faisca;
  m.faiscaS.scale.set(tamF, tamF, 1);
  m.luzFaisca.position.copy(m.faiscaS.position);
  m.luzFaisca.intensity = 3 * faisca;
  const fch = chama(f1);
  m.luzChama.position.set(CX, (coroa1 + TETO) / 2, 0);
  // só ilumina quando a câmera está dentro do cilindro: não há sombras, e vazaria pelas paredes
  m.luzChama.intensity = fch.forca * 60 * (t < 2.2 || (t > 57 && t < 77) ? 1 : 0);

  // Pulsos de força do volante à roda
  const opPul = janela(t, 94.8, 95.1, 97.4, 97.8);
  m.pulsos.forEach((s, i) => {
    s.visible = opPul > 0.01;
    if (opPul > 0.01) {
      s.position.copy(m.caminhoForca.getPointAt(fr(t * 0.6 + i / 3)));
      s.scale.set(5.5, 5.5, 1);
      s.material.opacity = opPul;
    }
  });

  // Lá fora: estrada correndo, depois o carro vai embora
  if (m.fora.visible) {
    const velo = (t - 143) * 600 * (1 - liso(t, 155, 159)) + 12 * 600 * liso(t, 155, 159);
    m.texEstrada.offset.x = fr((velo / 6000) * 20);
    const sai = Math.max(0, t - 155);
    m.carro.position.x = -sai * sai * 24;
    m.carro.position.y = 0;
    m.rodasC.forEach((r) => (r.rotation.z = (t - 143) * 16));
  }
  m.carro.position.y = 0;

  return <primitive object={m.raiz} />;
};
