import * as THREE from "three";
import { altura } from "../tempo";
import { hop, pop, X0, type Clipe, type Ctx, type Musica, type Q, type V } from "./motor";

// Palco reaproveitável (09/11/2026): cada música é só uma lista de objetos de blocos que surgem quando a palavra
// é cantada e pulam a cada repetição. Barato de escrever; a câmera e a turma são as do motor.
export type Parte = [number, number, number, number, number, number, number]; // cor, w, h, d, x, y, z
export type Objeto = { palavras: string[]; partes: Parte[]; pos: [number, number, number?]; escala?: number; gira?: boolean; rot?: number };

const PADRAO_TRIO: Record<Q, [number, number]> = { E: [X0 - 2.9, 0.2], L: [X0, 0.8], M: [X0 + 2.9, 0.2] };

export const palco = (objs: Objeto[], noite = 0) => ({ raiz, peca, T, explodir }: Ctx) => {
  const itens = objs.map((o) => {
    const g = new THREE.Group();
    o.partes.forEach(([c, w, h, d, x, y, z]) => peca(g, c, w, h, d, x, y, z));
    const x = X0 + o.pos[0], z = o.pos[1];
    const y0 = altura(Math.round(x), Math.round(z)) + (o.pos[2] ?? 0);
    g.position.set(x, y0, z);
    g.rotation.y = o.rot ?? 0;
    raiz.add(g);
    const marcas = T.marcas(...o.palavras);
    const ini = marcas[0] ?? 1e9;
    const alto = Math.max(...o.partes.map((p) => p[5] + p[2] / 2)) * (o.escala ?? 1.6);
    explodir({ t: ini, p: [x, y0 + alto / 2, z + 0.5], n: 50, v: 5, vida: 1, cor: [o.partes[0][0], 0xffffff, 0xffd84a], g: 4, s: 0.18 });
    return { o, g, y0, marcas, ini, alto };
  });
  const passo = 6;
  return {
    ...(noite ? { noite: () => noite } : {}),
    foco: (t0: number): V => {
      const it = itens.find((i) => i.marcas.some((m) => m >= t0 - 0.3 && m < t0 + passo)) ?? itens.filter((i) => i.ini < t0).pop() ?? itens[0];
      return [it.g.position.x, it.y0 + it.alto * 0.55, it.g.position.z];
    },
    eventos: itens.map((i) => i.ini).filter((a) => a < 1e8),
    atualizar: (t: number) => {
      const bt = T.batida(t);
      itens.forEach(({ o, g, y0, marcas, ini }, k) => {
        const s = pop(t, ini, 0.45) * (o.escala ?? 1.6);
        g.visible = s > 0.01;
        g.scale.setScalar(Math.max(0.001, s));
        const ultima = marcas.filter((m) => m <= t).pop() ?? -9;
        g.position.y = y0 + hop(t, ultima, 0.5, 0.4) + Math.abs(Math.sin(bt * Math.PI + k)) * 0.08 * (t > ini ? 1 : 0);
        if (o.gira) g.rotation.y = (o.rot ?? 0) + t * 0.6;
      });
    },
  };
};

export const clipePalco = (id: string, nome: string, musica: unknown, objs: Objeto[], extra: Partial<Clipe> = {}, noite = 0): Clipe & { objs: Objeto[] } => ({ objs,
  id, nome, musica: musica as Musica, audio: `clipe-${id}.mp3`, trio: PADRAO_TRIO,
  gestos: { palmas: ["palma", "palmas"], pulo: ["pula", "pulo", "pulinho", "gol", "goool", "viva"], maos: ["tchau", "oba", "viva", "olha"], gira: ["gira", "girar"] },
  cantam: ["L", "E"], confete: 23, cenografia: palco(objs, noite), short: 1, ...extra,
});

// Atalhos de blocos
export const B = (cor: number, w: number, h: number, d: number, x = 0, y = 0, z = 0): Parte => [cor, w, h, d, x, y + h / 2, z];
export const olhos = (x: number, y: number, z: number, sep = 0.3, t = 0.16): Parte[] => [
  [0xffffff, t * 1.6, t * 1.6, 0.05, x - sep / 2, y, z], [0x1d1a24, t * 0.8, t, 0.05, x - sep / 2, y, z + 0.03],
  [0xffffff, t * 1.6, t * 1.6, 0.05, x + sep / 2, y, z], [0x1d1a24, t * 0.8, t, 0.05, x + sep / 2, y, z + 0.03],
];
