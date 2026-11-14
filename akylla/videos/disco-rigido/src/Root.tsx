import { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, Composition, useCurrentFrame, useVideoConfig, random } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { fazerCamera, cortesDe, type Cena } from "../../../base/camera";
import { janela, liso, pchip } from "../../../base/mat";
import { TAU, cada, luzes, material, pontos, texPonto } from "../../../base/tres";
import { AMARELO, Audios, AZUL, Barra, Escuro, FUNDO, Fim, Frases, Gancho, INTER, Legenda, OSWALD, Rotulo, VERMELHO, fazerBlocos, type Fr, type Palavra, type Rot } from "../../../base/ui";
import transcript from "../public/transcript.json";

const DURACAO = 125.5;
const NB = 40;
const NT = 7;
const Y2 = 400;
const Y3 = 800;
const CENAS: Cena[] = [
  { cena: 2, ks: [[0, -9, Y2 + 2.2, 15, 0, Y2 + 1, 0, 34], [9, -6, Y2 + 2, 13, 0, Y2 + 1, 0, 34]] },
  { cena: 1, ks: [[9, 4, 30, 19, 0, 0, 0, 30], [14.9, 3, 30, 15, 0, 0, 0, 30], [20.6, 1, 26, 15, 0, 0, 1, 30], [25.2, -5, 14, 16, -1, 0, 2, 32], [28.6, 9, 16, 15, 4, 0, -1, 32], [33.2, 7, 7, 12, 1, 0.5, 2, 30]] },
  { cena: 2, ks: [[33.2, -7, Y2 + 2.4, 15, 0, Y2 + 1, 0, 34], [39, -6, Y2 + 2, 13, 0, Y2 + 1, 0, 34], [45.9, 4, Y2 + 1.4, 7, 0, Y2 + 0.6, 0, 26], [51.4, 3, Y2 + 1, 5.6, 0, Y2 + 0.45, 0, 22]] },
  { cena: 3, ks: [[51.4, -2, Y3 + 11, 18, 0, Y3, 0, 34], [58.1, -1, Y3 + 8, 15, 0, Y3, 0, 34], [66, 0, Y3 + 7, 13, 0, Y3 + 0.5, 0, 34], [79.2, 2, Y3 + 8, 15, 0, Y3 + 0.5, 0, 34], [84.9, 0, Y3 + 12, 18, 0, Y3, 0, 34]] },
  { cena: 1, ks: [[84.9, 0, 30, 14, 1, 0, 0, 30], [98.3, 2, 30, 13, 1, 0, 0, 30], [107.4, 5, 20, 16, 3, 0, 0, 30], [114.2, 2, 13, 13, 1, 0.5, 1.5, 30], [117.3, 4, 26, 15, 1, 0, 0, 30], [126, -2, 30, 18, 0, 0, 0, 30]] },
];
const estado = fazerCamera(CENAS);
const CENTRO = new THREE.Vector3(-1.6, 0, 2);
const RP = 4.7;
const PIVO = new THREE.Vector3(5.4, 0, -3.6);
// Ângulo do braço: estacionado (0.3), lendo (de -0.62 a -0.05 aprox.) e voltando à rampa.
const angBraco = (t: number) => {
  const base = pchip([0, 28, 30, 84.9, 87.5, 102.6, 104.5, 107.4, 109, 112, 114, 126], [0.48, 0.48, -0.25, -0.25, -0.2, -0.25, -0.25, 0.48, -0.32, -0.32, 0.48, 0.48])(t);
  const salto = t > 87.5 && t < 102.6 ? 0.2 * Math.sin(Math.floor(t * 2.2) * 2.4) : 0;
  return base + salto * liso(t, 87.5, 88);
};

const construir = (gl: THREE.WebGLRenderer) => {
  const pm = new THREE.PMREMGenerator(gl);
  const ambiente = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  const raiz = new THREE.Group();
  const ponto = texPonto();
  // ---------- HD aberto ----------
  const hd = new THREE.Group();
  raiz.add(hd);
  const chassi = new THREE.Mesh(new THREE.BoxGeometry(14.6, 1.1, 20), material("#39404a", { metalness: 0.45, roughness: 0.55 }));
  chassi.position.set(0, -1.6, 0);
  const mesa = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), material("#233243", { roughness: 0.8, metalness: 0 }));
  mesa.rotation.x = -Math.PI / 2;
  mesa.position.y = -2.2;
  hd.add(chassi, mesa);
  const paredes = [[7.4, 0, 0, 0.3, 2.4, 20], [-7.4, 0, 0, 0.3, 2.4, 20], [0, 0, 10, 15, 2.4, 0.3], [0, 0, -10, 15, 2.4, 0.3]];
  paredes.forEach(([x, y, z, w, h, d]) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material("#4a525c", { metalness: 0.5, roughness: 0.5 }));
    m.position.set(x, y - 0.8, z);
    hd.add(m);
  });
  const tampa = new THREE.Mesh(new THREE.BoxGeometry(15.2, 0.3, 20.4), material("#bcc4cc", { metalness: 0.7, roughness: 0.38 }));
  hd.add(tampa);
  const tex = (() => {
    const cv = document.createElement("canvas");
    cv.width = cv.height = 512;
    const c = cv.getContext("2d")!;
    c.fillStyle = "#8f9bb0";
    c.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 120; i++) {
      c.strokeStyle = `rgba(${i % 2 ? 40 : 240},${i % 2 ? 50 : 245},${i % 2 ? 70 : 255},.09)`;
      c.beginPath();
      c.arc(256, 256, 40 + i * 1.8, 0, TAU);
      c.stroke();
    }
    return new THREE.CanvasTexture(cv);
  })();
  const pratos = new THREE.Group();
  pratos.position.copy(CENTRO);
  [0.6, -0.1, -0.8].forEach((y) => {
    const d = new THREE.Mesh(new THREE.CylinderGeometry(RP, RP, 0.1, 96), [material("#c6ccd6", { metalness: 1, roughness: 0.14 }), material("#ffffff", { metalness: 1, roughness: 0.1, map: tex }), material("#ffffff", { metalness: 1, roughness: 0.1, map: tex })]);
    d.position.y = y;
    pratos.add(d);
  });
  const cubo = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 1.9, 40), material("#d8dde3", { metalness: 0.85, roughness: 0.25 }));
  pratos.add(cubo);
  const marca = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.05, 0.2), material("#2a2f36"));
  marca.position.y = 0.97;
  pratos.add(marca);
  hd.add(pratos);
  const braco = new THREE.Group();
  braco.position.copy(PIVO);
  const matBr = material("#3f464e", { metalness: 0.6, roughness: 0.4 });
  const cabo = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.16, 7.2), matBr);
  cabo.position.set(0, 0.85, 3.6);
  const eixoB = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 2, 28), material("#c0c6cd", { metalness: 0.8 }));
  eixoB.position.y = 0;
  const cabeca = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.2, 0.55), material("#ff7a2c", { emissive: "#ff5a10", emissiveIntensity: 0.6 }));
  cabeca.position.set(0, 0.74, 7.3);
  const bobina = new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.4, 12, 30), material("#c97a2a", { metalness: 0.6, roughness: 0.35 }));
  bobina.rotation.x = Math.PI / 2;
  bobina.position.set(0, 0.2, -2);
  braco.add(cabo, eixoB, cabeca, bobina);
  hd.add(braco);
  const ima = new THREE.Mesh(new THREE.BoxGeometry(5, 0.8, 3), material("#2b2f35", { metalness: 0.7, roughness: 0.25 }));
  ima.position.set(PIVO.x - 0.2, -0.9, PIVO.z - 2.2);
  hd.add(ima);
  const rampa = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.7, 1.8), material("#ef8b3c"));
  rampa.position.set(5.3, 0.4, 3.4);
  hd.add(rampa);
  const risco = new THREE.Mesh(new THREE.RingGeometry(3.3, 3.42, 80), new THREE.MeshBasicMaterial({ color: "#ff3a2a", transparent: true, opacity: 0, side: THREE.DoubleSide, toneMapped: false }));
  risco.rotation.x = -Math.PI / 2;
  risco.position.set(CENTRO.x, 0.67, CENTRO.z);
  hd.add(risco);
  luzes(hd, 1.5, 2.2);

  // ---------- Cabeça voando ----------
  const voo = new THREE.Group();
  voo.position.y = Y2;
  raiz.add(voo);
  const texPista = (() => {
    const cv = document.createElement("canvas");
    cv.width = cv.height = 1024;
    const c = cv.getContext("2d")!;
    c.fillStyle = "#515a68";
    c.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 16; i++) {
      c.fillStyle = i % 2 ? "#5d6776" : "#484f5c";
      c.fillRect(0, i * 64, 1024, 64);
      c.fillStyle = "rgba(170,195,235,.6)";
      c.fillRect(0, i * 64, 1024, 2);
    }
    for (let i = 0; i < 2600; i++) {
      c.fillStyle = `rgba(190,215,250,${random(`p${i}`) * 0.32})`;
      c.fillRect(random(`x${i}`) * 1024, random(`y${i}`) * 1024, 6 + random(`w${i}`) * 22, 2);
    }
    const t = new THREE.CanvasTexture(cv);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(3, 3);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  })();
  const pista = new THREE.Mesh(new THREE.PlaneGeometry(70, 70), material("#ffffff", { map: texPista, metalness: 0.75, roughness: 0.32 }));
  pista.rotation.x = -Math.PI / 2;
  voo.add(pista);
  const slider = new THREE.Group();
  const corpoS = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.55, 1.8), material("#3a3f46", { metalness: 0.45, roughness: 0.35 }));
  const polo = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.14, 0.7), material("#ff7a2c", { emissive: "#ff5a10", emissiveIntensity: 0.9 }));
  polo.position.set(1.15, -0.33, 0);
  const haste = new THREE.Mesh(new THREE.BoxGeometry(5, 0.1, 0.55), material("#c5ccd4", { metalness: 0.8 }));
  haste.position.set(-1.5, 0.75, 0);
  haste.rotation.z = -0.25;
  slider.add(corpoS, polo, haste);
  voo.add(slider);
  const fluxo = pontos(420, 0.09, ponto, false);
  voo.add(fluxo.obj);
  luzes(voo, 1.8, 2.2);

  // ---------- Grãos magnéticos ----------
  const bits = new THREE.Group();
  bits.position.y = Y3;
  raiz.add(bits);
  const grao = new THREE.InstancedMesh(new THREE.BoxGeometry(0.86, 0.34, 0.86), new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.42, metalness: 0.2 }), NB * NT);
  grao.frustumCulled = false;
  for (let i = 0; i < NB * NT; i++) grao.setColorAt(i, new THREE.Color("#ffffff"));
  bits.add(grao);
  const setas = new THREE.InstancedMesh(new THREE.ConeGeometry(0.17, 0.46, 12), new THREE.MeshBasicMaterial({ color: "#ffffff", toneMapped: false }), NB * NT);
  setas.frustumCulled = false;
  bits.add(setas);
  const cab3 = new THREE.Group();
  const corpo3 = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.3, 1.3), material("#3a3f46", { metalness: 0.45 }));
  corpo3.position.y = 1.55;
  const polo3 = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.55, 0.76), material("#ff7a2c", { emissive: "#ff5a10", emissiveIntensity: 0.9 }));
  polo3.position.y = 0.75;
  cab3.add(corpo3, polo3);
  bits.add(cab3);
  const campo = pontos(120, 0.16, ponto, true);
  bits.add(campo.obj);
  luzes(bits, 1.8, 2);
  const fundo = new THREE.Color("#121a24");
  return { raiz, hd, voo, bits, tampa, pratos, braco, risco, texPista, slider, fluxo, grao, setas, campo, ambiente, fundo, o: new THREE.Object3D(), c: new THREE.Color() };
};
const VERM = new THREE.Color("#e8473a");
const AZ = new THREE.Color("#3a7ce8");
const valorBit = (fila: number, i: number) => (random(`bit${fila}-${i}`) > 0.5 ? 1 : 0);

const Cena3D: React.FC<{ t: number }> = ({ t }) => {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const m = useMemo(() => construir(gl), [gl]);
  const c = estado(t);
  camera.position.copy(c.p);
  camera.up.copy(c.up);
  camera.fov = c.fov;
  camera.near = 0.05;
  camera.far = 600;
  camera.lookAt(c.l);
  camera.updateProjectionMatrix();
  scene.environment = m.ambiente;
  scene.environmentIntensity = 0.5;
  scene.background = m.fundo;
  m.hd.visible = c.cena === 1;
  m.voo.visible = c.cena === 2;
  m.bits.visible = c.cena === 3;
  if (c.cena === 1) {
    const abre = liso(t, 11, 14);
    m.tampa.position.set(abre * 34, 0.7 + abre * 1.5, 0);
    m.tampa.visible = abre < 0.98;
    const gira = liso(t, 20.6, 23);
    m.pratos.rotation.y = -t * (0.5 + 6 * gira);
    m.braco.rotation.y = angBraco(t);
    (m.risco.material as THREE.MeshBasicMaterial).opacity = janela(t, 109.2, 109.8, 113.8, 114.2);
  } else if (c.cena === 2) {
    const sobe = liso(t, 38, 40);
    m.texPista.offset.x = -t * 1.1;
    const gap = t < 33 ? 0.72 : 0.12 + sobe * 0.6;
    m.slider.position.set(0, gap + 0.27, 0);
    m.slider.rotation.z = -0.07 * sobe;
    m.fluxo.obj.visible = sobe > 0.01 || t < 33;
    cada(m.fluxo.n, (i) => {
      const s = (random(`fl${i}`) + t * 0.42) % 1;
      m.fluxo.p.setXYZ(i, -8 + s * 16, 0.08 + random(`fy${i}`) * (gap - 0.05), (random(`fz${i}`) - 0.5) * 2.6);
      m.fluxo.c.setXYZ(i, 0.75, 0.92, 1);
    });
    m.fluxo.p.needsUpdate = m.fluxo.c.needsUpdate = true;
  } else {
    const pass = t * 1.1;
    const escreve = janela(t, 66, 66.3, 70.3, 70.5);
    cada(NB, (ib) => {
      cada(NT, (it) => {
        const idx = ib * NT + it;
        const base = ((ib - pass) % NB + NB) % NB;
        const x = base - NB / 2;
        const z = (it - (NT - 1) / 2) * 1.06;
        const inteiro = Math.floor(pass) + ib;
        let v = valorBit(it, inteiro);
        // Na trilha central, a cabeça vira os grãos ao passar quando está gravando
        if (it === 3 && escreve > 0.5 && x > 0) v = 1 - v;
        m.o.position.set(x, 0, z);
        m.o.rotation.set(0, 0, 0);
        m.o.scale.setScalar(1);
        m.o.updateMatrix();
        m.grao.setMatrixAt(idx, m.o.matrix);
        m.grao.setColorAt(idx, v ? VERM : AZ);
        m.o.position.set(x, 0.3, z);
        m.o.rotation.set(0, 0, v ? -Math.PI / 2 : Math.PI / 2);
        m.o.updateMatrix();
        m.setas.setMatrixAt(idx, m.o.matrix);
      });
    });
    m.grao.instanceMatrix.needsUpdate = true;
    m.setas.instanceMatrix.needsUpdate = true;
    if (m.grao.instanceColor) m.grao.instanceColor.needsUpdate = true;
    m.campo.obj.visible = escreve > 0.01;
    cada(120, (i) => {
      const s = (random(`ca${i}`) + t * 0.9) % 1;
      const a = s * Math.PI;
      m.campo.p.setXYZ(i, Math.cos(a) * 1.4, 0.3 + Math.sin(a) * 0.5, (random(`cz${i}`) - 0.5) * 0.7);
      m.campo.c.setXYZ(i, 1, 0.7, 0.2);
    });
    m.campo.p.needsUpdate = m.campo.c.needsUpdate = true;
  }
  return <primitive object={m.raiz} />;
};

const palavras = transcript as Palavra[];
const blocos = fazerBlocos(palavras);
const ROTS: Rot[] = [
  [15, 20.4, "pratos magnéticos", AZUL],
  [28.7, 33, "cabeça de leitura"],
  [58.2, 62.8, "grãos magnéticos", AZUL],
  [66.1, 70.3, "gravando", VERMELHO],
  [70.6, 74, "lendo", AZUL],
  [87.6, 92.6, "ímã e bobina"],
  [102.7, 107.2, "rampa de descanso"],
];
const FRASES: Fr[] = [
  [4.8, 8.8, "UM AVIÃO", "A 1 MM DO CHÃO", AMARELO, 92],
  [25.3, 28.4, "NA BORDA:", "+ DE 100 KM/H", AMARELO, 92],
  [35.5, 37.7, "NÃO", "ENCOSTA", VERMELHO, 110],
  [37.9, 39, "ELA", "VOA", AZUL, 128],
  [45.9, 48.1, "POUCOS", "NANÔMETROS", AMARELO, 96],
  [74.3, 79, "SUA FOTO É UMA", "FILA DE ÍMÃS", AMARELO, 78],
  [79.3, 84.7, "SEM ENERGIA,", "NÃO ESQUECE", AZUL, 84],
  [98.4, 102.4, "O TEC-TEC", "É O BRAÇO", AMARELO, 92],
  [107.5, 113.9, "CRASH", "DE CABEÇA", VERMELHO, 100],
  [114.3, 117, "HD LIGADO", "ODEIA PANCADA", VERMELHO, 84],
];
const Fluxo01: React.FC<{ t: number }> = ({ t }) => {
  const op = janela(t, 63.1, 63.5, 65.8, 66);
  if (op <= 0) return null;
  const k = Math.floor(t * 1.1);
  return (
    <div style={{ position: "absolute", top: 300, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 14, opacity: op }}>
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
        const v = valorBit(3, k + i + 16);
        return <span key={i} style={{ fontFamily: OSWALD, fontWeight: 700, fontSize: 72, width: 70, textAlign: "center", color: "#fff", background: v ? "#e8473a" : "#3a7ce8", borderRadius: 12 }}>{v}</span>;
      })}
    </div>
  );
};
const Escala: React.FC<{ t: number }> = ({ t }) => {
  const op = janela(t, 48.3, 48.6, 51.2, 51.4);
  if (op <= 0) return null;
  return (
    <div style={{ position: "absolute", top: 190, left: 70, right: 70, background: FUNDO, borderRadius: 18, padding: "16px 22px", opacity: op, fontFamily: INTER, fontWeight: 700, color: "#fff", fontSize: 32, textAlign: "center" }}>
      fio de cabelo: milhares de vezes mais grosso
    </div>
  );
};

const Video: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  return (
    <AbsoluteFill style={{ background: "#121a24" }}>
      <ThreeCanvas width={width} height={height} linear={false} style={{ position: "absolute" }}>
        <Cena3D t={t} />
      </ThreeCanvas>
      <Gancho t={t} ate={4.6} a="VOANDO" b="A NANÔMETROS" c="DO DISCO" tamB={124} />
      <Frases t={t} lista={FRASES} />
      <Rotulo t={t} lista={ROTS} />
      <Barra t={t} de={39.2} ate={45.6} txt="desenho fora de escala" v={liso(t, 39.2, 40.2)} top={190} />
      <Escala t={t} />
      <Fluxo01 t={t} />
      <Fim t={t} de={118} a="O HD" />
      <Legenda t={t} blocos={blocos} />
      <Escuro t={t} cortes={cortesDe(CENAS)} fim={DURACAO} />
      <Audios volume={0.1} />
    </AbsoluteFill>
  );
};
export const RemotionRoot: React.FC = () => <Composition id="Video" component={Video} durationInFrames={Math.round(DURACAO * 30)} fps={30} width={1080} height={1920} />;
