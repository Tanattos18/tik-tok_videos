import { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, Composition, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { fazerCamera, cortesDe, type Cena } from "../../../base/camera";
import { janela, liso } from "../../../base/mat";
import { cada, curva, luzes, material, pontos, texPonto } from "../../../base/tres";
import { AMARELO, Audios, AZUL, Escuro, Fim, Frases, Gancho, LARANJA, Legenda, Rotulo, VERMELHO, fazerBlocos, type Fr, type Palavra, type Rot } from "../../../base/ui";
import transcript from "../public/transcript.json";

// Foguete de dois estágios, desenho próprio. Tudo deriva de t (segundos da narração).
const DURACAO = 80;
const Y2 = 400, Y3 = 800, Y4 = 1200;
const CENAS: Cena[] = [
  { cena: 1, ks: [[0, 14, 14, 96, 0, 22, 0, 34], [7.7, 6, 18, 84, 0, 22, 0, 34]] },
  { cena: 2, ks: [[7.7, 0, Y2 + 17, 78, 0, Y2 + 15, 0, 30], [10.5, 2, Y2 + 19, 34, 0, Y2 + 18.5, 0, 30], [15.2, -2, Y2 + 8, 34, 0, Y2 + 7.5, 0, 30], [18.7, 0, Y2 + 12, 52, 0, Y2 + 11, 0, 30], [23.1, 8, Y2 + 6, 40, 0, Y2 + 5, 0, 30], [26.4, 4, Y2 + 1, 15, 0, Y2 + 0.3, 0, 30], [30.7, -4, Y2 - 1, 15, 0, Y2 - 1.5, 0, 30], [34.7, 0, Y2 - 3, 20, 0, Y2 - 3.5, 0, 30], [37.1, 5, Y2 - 5, 24, 0, Y2 - 7, 0, 30], [42.1, 0, Y2 + 2, 78, 0, Y2 + 6, 0, 32], [48.7, 0, Y2 + 4, 82, 0, Y2 + 6, 0, 32]] },
  { cena: 3, ks: [[48.7, 26, Y3 + 20, 96, 0, Y3 + 19, 0, 34], [58.2, 28, Y3 + 14, 108, 0, Y3 + 14, 0, 34], [64.9, 30, Y3 + 10, 118, 0, Y3 + 12, 0, 36]] },
  { cena: 4, ks: [[64.9, 8, Y4 + 18, 92, 0, Y4 + 16, 0, 34], [69.5, 12, Y4 + 10, 72, 0, Y4 + 12, 0, 34]] },
  { cena: 3, ks: [[69.5, 40, Y3 + 70, 150, 0, Y3 + 12, 0, 38], [74.5, 50, Y3 + 80, 160, 0, Y3 + 12, 0, 38]] },
  { cena: 1, ks: [[74.5, 18, 10, 100, 0, 24, 0, 34], [80, 14, 12, 112, 0, 34, 0, 34]] },
];
const estado = fazerCamera(CENAS);
const R = 2;

const chama = (larg: number, comp: number) => {
  const g = new THREE.Group();
  const fora = new THREE.Mesh(new THREE.ConeGeometry(larg, comp, 28, 1, true), new THREE.MeshBasicMaterial({ color: "#ff8a2a", transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, side: THREE.DoubleSide }));
  const dentro = new THREE.Mesh(new THREE.ConeGeometry(larg * 0.55, comp * 0.6, 24, 1, true), new THREE.MeshBasicMaterial({ color: "#fff3b0", transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, side: THREE.DoubleSide }));
  fora.rotation.x = dentro.rotation.x = Math.PI;
  fora.position.y = -comp / 2;
  dentro.position.y = -comp * 0.3;
  g.add(fora, dentro);
  return g;
};
const sino = (r0: number, r1: number, h: number, cor: string) => {
  const pts: THREE.Vector2[] = [];
  for (let i = 0; i <= 16; i++) { const k = i / 16; pts.push(new THREE.Vector2(r0 + (r1 - r0) * Math.pow(k, 1.6), -h * k)); }
  return new THREE.Mesh(new THREE.LatheGeometry(pts, 40), material(cor, { metalness: 0.75, roughness: 0.32, side: THREE.DoubleSide }));
};
// Foguete inteiro por fora: s1 = 1º estágio (y 0..24), s2 = 2º estágio e coifa (y 24..41)
const foguete = () => {
  const g = new THREE.Group(), s1 = new THREE.Group(), s2 = new THREE.Group();
  const branco = material("#f2f4f7", { roughness: 0.35, metalness: 0.1 });
  const c1 = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 24, 48), branco);
  c1.position.y = 12;
  const faixa = new THREE.Mesh(new THREE.CylinderGeometry(R * 1.01, R * 1.01, 2, 48), material("#20242c"));
  faixa.position.y = 23;
  const motor = sino(0.7, 1.7, 3.2, "#5a5f68");
  const pernas = [0, 1, 2, 3].map((k) => {
    const p = new THREE.Group();
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.35, 6, 0.6), material("#2a2e36"));
    b.position.y = -3;
    p.add(b);
    p.position.set(Math.sin(k * Math.PI / 2) * R, 5, Math.cos(k * Math.PI / 2) * R);
    p.rotation.y = k * Math.PI / 2;
    s1.add(p);
    return p;
  });
  s1.add(c1, faixa, motor);
  const c2 = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 10, 48), branco);
  c2.position.y = 30;
  const coifa = new THREE.Mesh(new THREE.ConeGeometry(R, 7, 48), branco);
  coifa.position.y = 38.5;
  const motor2 = sino(0.5, 1.2, 2.2, "#5a5f68");
  motor2.position.y = 25;
  const bandeira = new THREE.Mesh(new THREE.BoxGeometry(1.4, 3, 0.1), material("#2f7de6"));
  bandeira.position.set(0, 16, R + 0.02);
  s1.add(bandeira);
  s2.add(c2, coifa, motor2);
  const f1 = chama(1.6, 12), f2 = chama(1.1, 8);
  f1.position.y = -3.2;
  f2.position.y = 22.8;
  s1.add(f1);
  s2.add(f2);
  g.add(s1, s2);
  return { g, s1, s2, f1, f2, pernas };
};

const construir = (gl: THREE.WebGLRenderer) => {
  const pm = new THREE.PMREMGenerator(gl);
  const ambiente = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  const raiz = new THREE.Group();
  const tex = texPonto();

  // ---------- 1: plataforma ----------
  const c1 = new THREE.Group();
  raiz.add(c1);
  const chao = new THREE.Mesh(new THREE.CylinderGeometry(160, 160, 1, 48), material("#6f8a5a", { roughness: 0.95, metalness: 0 }));
  chao.position.y = -0.5;
  const base = new THREE.Mesh(new THREE.BoxGeometry(14, 3, 14), material("#9aa0a8", { roughness: 0.8 }));
  base.position.y = 1.5;
  const torre = new THREE.Group();
  cada(12, (i) => { const b = new THREE.Mesh(new THREE.BoxGeometry(3, 3.6, 3), material(i % 2 ? "#c8402a" : "#a8331f", { metalness: 0.4 })); b.position.y = 1.8 + i * 3.6; torre.add(b); });
  torre.position.set(-7.5, 3, -1);
  const fg1 = foguete();
  fg1.g.position.y = 6;
  const fumaca = pontos(500, 3.4, tex);
  c1.add(chao, base, torre, fg1.g, fumaca.obj);
  luzes(c1, 1.7, 2.4, "#ffffff", "#5a6a48");

  // ---------- 2: corte ----------
  const c2 = new THREE.Group();
  c2.position.y = Y2;
  raiz.add(c2);
  const casca = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 41, 48, 1, true, Math.PI / 2, Math.PI), material("#e6e9ee", { side: THREE.DoubleSide, roughness: 0.4 }));
  casca.position.y = 20.5;
  const tanque = (y0: number, y1: number, cor: string, emis: string) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(R * 0.86, R * 0.86, y1 - y0, 40), new THREE.MeshStandardMaterial({ color: cor, emissive: emis, emissiveIntensity: 0.15, transparent: true, opacity: 0.88, roughness: 0.2 }));
    m.position.y = (y0 + y1) / 2;
    c2.add(m);
    return m;
  };
  const lox = tanque(14, 23, "#5fb6ff", "#2a7ad8");
  const rp1 = tanque(3, 12, "#ffae52", "#d86a12");
  const tuboL = curva([[0, 14, 0], [0, 8, 0], [0, 2.4, 0], [0.3, 1.2, 0.6]]);
  const tuboR = curva([[1.2, 3, 0.4], [1.4, 1.6, 0.8], [0.6, 1.0, 0.8]]);
  [tuboL, tuboR].forEach((c, i) => c2.add(new THREE.Mesh(new THREE.TubeGeometry(c, 60, 0.22, 10), material(i ? "#d8893a" : "#7ab8e8", { metalness: 0.7, roughness: 0.3 }))));
  const bomba = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 1.4, 32), material("#8a9099", { metalness: 0.8, roughness: 0.3 }));
  bomba.position.set(0, 0.5, 0.5);
  const rotor = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.25, 0.25), material("#ffd84a", { emissive: "#ffb000", emissiveIntensity: 0.4 }));
  rotor.position.set(0, 0.5, 1.45);
  const camara = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.7, 2, 32), material("#c87a3a", { metalness: 0.85, roughness: 0.28, emissive: "#ff6a10", emissiveIntensity: 0 }));
  camara.position.y = -1.0;
  const bocal = sino(0.7, 1.9, 4.8, "#b06a32");
  bocal.position.y = -2;
  const chama2 = chama(1.8, 14);
  chama2.position.y = -6.8;
  const fluxo = pontos(240, 0.5, tex, true);
  const escape = pontos(400, 1.1, tex, true);
  c2.add(casca, bomba, rotor, camara, bocal, chama2, fluxo.obj, escape.obj);
  luzes(c2, 1.6, 2.2, "#ffffff", "#1d2633");

  // ---------- 3: no céu (separação e órbita) ----------
  const c3 = new THREE.Group();
  c3.position.y = Y3;
  raiz.add(c3);
  const fg3 = foguete();
  const terra = new THREE.Mesh(new THREE.SphereGeometry(600, 96, 48), material("#2f6fd0", { roughness: 0.7, metalness: 0, emissive: "#1a3f80", emissiveIntensity: 0.35 }));
  terra.position.set(0, -720, -260);
  const atm = new THREE.Mesh(new THREE.SphereGeometry(612, 96, 48), new THREE.MeshBasicMaterial({ color: "#8fd0ff", transparent: true, opacity: 0.25, side: THREE.BackSide, toneMapped: false }));
  atm.position.copy(terra.position);
  const estrelas = pontos(700, 1.6, tex, true, false);
  cada(700, (i) => { const a = i * 2.39996, b = Math.acos(1 - 2 * ((i * 0.618) % 1)); estrelas.p.setXYZ(i, 900 * Math.sin(b) * Math.cos(a), 300 + 900 * Math.cos(b) * 0.5, -500 + 900 * Math.sin(b) * Math.sin(a) * 0.4); estrelas.c.setXYZ(i, 1, 1, 1); });
  c3.add(fg3.g, terra, atm, estrelas.obj);
  luzes(c3, 1.6, 2.4, "#ffffff", "#20304a");

  // ---------- 4: o 1º estágio pousando ----------
  const c4 = new THREE.Group();
  c4.position.y = Y4;
  raiz.add(c4);
  const mar = new THREE.Mesh(new THREE.CylinderGeometry(200, 200, 1, 48), material("#2a6fa8", { roughness: 0.3, metalness: 0.3 }));
  mar.position.y = -0.5;
  const balsa = new THREE.Mesh(new THREE.BoxGeometry(24, 1.6, 16), material("#3a3f48", { roughness: 0.7 }));
  balsa.position.y = 0.8;
  const alvo = new THREE.Mesh(new THREE.CylinderGeometry(4, 4, 0.1, 40), new THREE.MeshBasicMaterial({ color: "#ffd84a" }));
  alvo.position.y = 1.65;
  const fg4 = foguete();
  fg4.s2.visible = false;
  c4.add(mar, balsa, alvo, fg4.g);
  luzes(c4, 1.7, 2.3, "#ffe8c8", "#24384a");

  return { raiz, c1, c2, c3, c4, fg1, fg3, fg4, fumaca, lox, rp1, rotor, camara, chama2, fluxo, escape, tuboL, tuboR, estrelas, ambiente };
};

const cicl = (t: number, f: number) => 1 + 0.12 * Math.sin(t * 37 * f) + 0.06 * Math.sin(t * 61 * f);
const Cena3D: React.FC<{ t: number }> = ({ t }) => {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const m = useMemo(() => construir(gl), [gl]);
  const c = estado(t);
  camera.position.copy(c.p);
  camera.up.copy(c.up);
  camera.fov = c.fov;
  camera.near = 0.5;
  camera.far = 3000;
  camera.lookAt(c.l);
  camera.updateProjectionMatrix();
  scene.environment = m.ambiente;
  scene.environmentIntensity = 0.7;
  [m.c1, m.c2, m.c3, m.c4].forEach((g, i) => (g.visible = c.cena === i + 1));
  const ceu = new THREE.Color();
  if (c.cena === 1) {
    ceu.set("#8cc4f5");
    const sobe = Math.max(0, t - 76.3);
    m.fg1.g.position.y = 6 + 2.4 * sobe * sobe;
    m.fg1.f1.visible = t > 75.6;
    m.fg1.f1.scale.set(cicl(t, 1), cicl(t, 1.3) * (0.6 + 0.4 * liso(t, 75.6, 76.6)), cicl(t, 1));
    m.fg1.f2.visible = false;
    const fum = liso(t, 75.6, 77);
    cada(m.fumaca.n, (i) => {
      const k = ((t * 0.4 + i * 0.0137) % 1), a = i * 2.4;
      const r = 3 + k * 24;
      m.fumaca.p.setXYZ(i, Math.cos(a) * r, 3 + k * 5 + (i % 7) * 0.3, Math.sin(a) * r);
      m.fumaca.c.setXYZ(i, 0.93, 0.93, 0.95);
    });
    m.fumaca.p.needsUpdate = m.fumaca.c.needsUpdate = true;
    m.fumaca.obj.visible = fum > 0.01;
    m.fumaca.mat.opacity = 0.85 * fum;
  } else if (c.cena === 2) {
    ceu.set("#141a24");
    const realce = (mat: THREE.Material, de: number, ate: number) => ((mat as THREE.MeshStandardMaterial).emissiveIntensity = 0.15 + 0.9 * janela(t, de, de + 0.4, ate - 0.3, ate));
    realce(m.lox.material as THREE.Material, 10.5, 15.2);
    realce(m.rp1.material as THREE.Material, 15.2, 18.7);
    const liga = liso(t, 23.1, 24);
    m.rotor.rotation.z = t > 26.4 ? (t - 26.4) * 40 : 0;
    (m.camara.material as THREE.MeshStandardMaterial).emissiveIntensity = 2.2 * liso(t, 30.7, 32) * cicl(t, 1);
    m.chama2.visible = t > 33.5;
    m.chama2.scale.set(cicl(t, 1), liso(t, 33.5, 35) * cicl(t, 1.2), cicl(t, 1));
    cada(m.fluxo.n, (i) => {
      const k = (t * 0.5 + i / m.fluxo.n * 3) % 1;
      const lox = i % 2 === 0;
      const p = (lox ? m.tuboL : m.tuboR).getPoint(k);
      m.fluxo.p.setXYZ(i, p.x, p.y, p.z + 0.3);
      const v = liga;
      lox ? m.fluxo.c.setXYZ(i, 0.4 * v, 0.75 * v, 1 * v) : m.fluxo.c.setXYZ(i, 1 * v, 0.6 * v, 0.2 * v);
    });
    const sai = liso(t, 36.5, 37.6);
    cada(m.escape.n, (i) => {
      const k = (t * 1.6 + i * 0.0071) % 1, a = i * 2.4;
      m.escape.p.setXYZ(i, Math.cos(a) * (0.6 + k * 2.6), -6.5 - k * 26, Math.sin(a) * (0.6 + k * 2.6));
      const v = sai * (1 - k);
      m.escape.c.setXYZ(i, v, 0.55 * v, 0.2 * v);
    });
    m.fluxo.p.needsUpdate = m.fluxo.c.needsUpdate = m.escape.p.needsUpdate = m.escape.c.needsUpdate = true;
  } else if (c.cena === 3) {
    const alto = liso(t, 48.7, 70);
    ceu.set("#5a98e0").lerp(new THREE.Color("#04050b"), alto);
    (m.estrelas.mat as THREE.PointsMaterial).opacity = liso(t, 60, 72);
    const solta = Math.max(0, t - 58.2);
    m.fg3.s1.position.set(-0.8 * solta, -3.2 * solta * solta - solta * 2, 0);
    m.fg3.s1.rotation.z = 0.04 * solta * solta;
    m.fg3.f1.visible = t < 58;
    m.fg3.f1.scale.set(cicl(t, 1), cicl(t, 1.2) * 1.4, cicl(t, 1));
    m.fg3.f2.visible = t > 61.1;
    m.fg3.f2.scale.set(cicl(t, 1.1), liso(t, 61.1, 61.8) * cicl(t, 1.3) * 1.6, cicl(t, 1.1));
    m.fg3.s2.position.y = t > 61.1 ? 1.5 * (t - 61.1) : 0;
    m.fg3.pernas.forEach((p) => (p.rotation.x = 0));
  } else {
    ceu.set("#f2b37a").lerp(new THREE.Color("#8cc4f5"), 0.5);
    const k = liso(t, 64.9, 68.6);
    m.fg4.g.position.y = 2.4 + 40 * (1 - k) * (1 - k);
    m.fg4.f1.visible = t < 68.7;
    m.fg4.f1.scale.set(cicl(t, 1), cicl(t, 1.2) * 0.9, cicl(t, 1));
    const abre = liso(t, 66.2, 67.6);
    m.fg4.pernas.forEach((p) => (p.rotation.x = 0.55 * abre));
  }
  scene.background = ceu;
  return <primitive object={m.raiz} />;
};

const palavras = transcript as Palavra[];
const blocos = fazerBlocos(palavras);
const ROTS: Rot[] = [
  [10.6, 15, "oxigênio líquido, −183 °C", AZUL],
  [15.3, 18.6, "querosene", LARANJA],
  [23.2, 26.2, "tubos até o motor"],
  [26.5, 30.5, "turbobomba"],
  [30.8, 34.6, "câmara de combustão", VERMELHO],
  [37.2, 42, "bocal"],
  [58.3, 61, "1º estágio se solta"],
  [61.2, 64.8, "2º estágio acende"],
  [65, 69.4, "1º estágio voltando"],
];
const FRASES: Fr[] = [
  [18.8, 23, "NO ESPAÇO", "NÃO TEM AR", AZUL, 100],
  [34.8, 37, "+3.000 °C", undefined, VERMELHO, 140],
  [42.2, 48.6, "GÁS PARA BAIXO", "FOGUETE PARA CIMA", AMARELO, 78],
  [50.4, 55.4, "TANQUE VAZIO", "= PESO MORTO", VERMELHO, 92],
  [69.6, 74.4, "28.000 KM/H", "PARA FICAR EM ÓRBITA", AZUL, 84],
];
const Video: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  return (
    <AbsoluteFill style={{ background: "#141a24" }}>
      <ThreeCanvas width={width} height={height} linear={false} style={{ position: "absolute" }}>
        <Cena3D t={t} />
      </ThreeCanvas>
      <Gancho t={t} ate={7.4} a="90% DESTE" b="FOGUETE" c="É COMBUSTÍVEL" tamB={150} tam={96} />
      <Frases t={t} lista={FRASES} />
      <Rotulo t={t} lista={ROTS} />
      <Fim t={t} de={76.5} a="O FOGUETE" />
      <Legenda t={t} blocos={blocos} />
      <Escuro t={t} cortes={cortesDe(CENAS)} fim={DURACAO} />
      <Audios volume={0.14} />
    </AbsoluteFill>
  );
};
export const RemotionRoot: React.FC = () => <Composition id="Video" component={Video} durationInFrames={Math.round(DURACAO * 30)} fps={30} width={1080} height={1920} />;
