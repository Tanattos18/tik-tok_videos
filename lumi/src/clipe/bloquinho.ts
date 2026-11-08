import * as THREE from "three";
import { altura } from "../tempo";
import { hop, pop, X0, Y0, type Clipe, type Ctx, type Musica } from "./motor";
import musica from "../../audio/ace/bloquinho.json";

// "Funk do Bloquinho": cada cor cantada vira um bloco que cai na torre daquela cor; na contagem, 5 blocos gigantes.
const TORRES = [
  { cor: 0x46a6ff, x: X0 - 7.4, z: -1.6, palavras: ["azul"] },
  { cor: 0xff4a4a, x: X0 - 5.0, z: -2.6, palavras: ["vermelho"] },
  { cor: 0xffc928, x: X0 + 5.0, z: -2.6, palavras: ["amarelo", "plim"] },
  { cor: 0x3fdc66, x: X0 + 7.4, z: -1.6, palavras: ["verdinho", "bum"] },
];

const cenografia = ({ raiz, peca, T, explodir }: Ctx) => {
  const torres = TORRES.map((tr) => {
    const quedas = T.marcas(...tr.palavras).slice(0, 7);
    const yb = altura(Math.round(tr.x), Math.round(tr.z));
    const blocos = quedas.map(() => peca(raiz, tr.cor, 1.5, 1.5, 1.5, tr.x, yb + 0.75, tr.z));
    quedas.forEach((q, i) => explodir({ t: q + 0.32, p: [tr.x, yb + 1.5 * i + 0.2, tr.z + 0.6], n: 26, v: 4, vida: 0.7, cor: [tr.cor, 0xffffff], g: 6, s: 0.16 }));
    return { ...tr, quedas, blocos, yb };
  });
  // Pista de dança: só ladrilhos atrás e dos lados da turma
  const ladrilhos: { m: THREE.Mesh; i: number; j: number }[] = [];
  for (let i = -5; i <= 5; i++) for (let j = -4; j <= 1; j++) {
    const m = peca(raiz, 0xffffff, 0.94, 0.08, 0.94, X0 + i * 1.05, Y0 + 0.04, j * 1.05 - 0.3);
    m.material = new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0.25 });
    ladrilhos.push({ m, i, j });
  }
  // Contagem: 5 blocos grandes em arco acima da turma
  const cont = T.naLinha(22).filter((p) => ["um", "dois", "tres", "quatro", "cinco"].includes(p.text.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, ""))).map((p) => p.start);
  const cores = [0xff4a4a, 0xffc928, 0x3fdc66, 0x46a6ff, 0xb566ff];
  const grandes = cores.map((c, i) => peca(raiz, c, 1.6, 1.6, 1.6, X0 - 5.2 + i * 2.6, Y0 + 6.2 + Math.sin((i / 4) * Math.PI) * 1.2, -1.5));
  cont.forEach((a, i) => explodir({ t: a, p: [X0 - 5.2 + i * 2.6, Y0 + 6.4, -1.5], n: 50, v: 6, vida: 1, cor: [cores[i], 0xffffff], g: 3, s: 0.2 }));
  const cV = new THREE.Color();

  return {
    // A câmera vai até a torre que vai crescer nesse plano; na contagem, os blocos gigantes acima da turma
    foco: (t0: number): [number, number, number] => {
      const passo = T.per * 4;
      if (cont.some((a) => a >= t0 - 0.3 && a < t0 + passo)) return [X0, Y0 + 4.2, -0.5];
      const tr = torres.find((x) => x.quedas.some((q) => q >= t0 - 0.3 && q < t0 + passo)) ?? torres.find((x) => x.quedas.some((q) => q >= t0 - 2 && q < t0)) ?? torres[0];
      const n = tr.quedas.filter((q) => q < t0 + passo).length;
      return [tr.x, tr.yb + Math.max(1.5, n * 1.5 - 0.5), tr.z];
    },
    eventos: [...torres.flatMap((t) => t.quedas), ...cont],
    atualizar: (t: number) => {
      const bt = T.batida(t);
      const pulso = Math.exp(-((bt % 1 + 1) % 1) * 5);
      torres.forEach((tr) => tr.blocos.forEach((b, i) => {
        const q = tr.quedas[i];
        const cai = Math.min(1, Math.max(0, (t - q) / 0.32));
        b.visible = t >= q;
        b.position.y = tr.yb + 0.75 + i * 1.5 + (1 - cai * cai) * 9 + hop(t, q + 0.32, 0.25, 0.25);
        b.rotation.y = (1 - cai) * 1.5;
        const s = 1 + 0.06 * pulso;
        b.scale.set(1.5 * s, 1.5 * s, 1.5 * s);
      }));
      ladrilhos.forEach(({ m, i, j }) => {
        const k = Math.floor(bt);
        const c = cores[((i + j + k) % 5 + 5) % 5];
        const mat = m.material as THREE.MeshLambertMaterial;
        mat.color.set(c);
        mat.emissive.copy(cV.set(c)).multiplyScalar(0.25 + 0.5 * pulso);
      });
      grandes.forEach((g, i) => {
        const a = cont[i] ?? 1e9;
        const s = pop(t, a, 0.4);
        g.visible = s > 0.01;
        g.scale.setScalar(1.6 * s * (1 + 0.05 * pulso));
        g.rotation.y = t * 0.6 + i;
      });
    },
  };
};

export const BLOQUINHO: Clipe = {
  id: "bloquinho", nome: "Funk do Bloquinho", musica: musica as Musica, audio: "clipe-bloquinho.mp3",
  trio: { E: [X0 - 2.9, 0.2], L: [X0, 0.8], M: [X0 + 2.9, 0.2] },
  gestos: { palmas: ["palma"], pe: ["pe"], maos: ["cima", "dancar"], toc: ["empilha"], pulo: ["pula", "ole", "pa"], gira: ["gira"] },
  cantam: ["L", "E"], contagem: [{ linha: 22, palavras: ["um", "dois", "tres", "quatro", "cinco"] }], confete: 24, cenografia, short: 2,
};
