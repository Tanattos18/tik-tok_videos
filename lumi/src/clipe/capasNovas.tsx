import * as THREE from "three";
import { ELOA, LUMI, MIGUEL, criarPessoa } from "../turma/pessoa";
import { Capa, POSE, caixa } from "./Capas";
import { NOVOS } from "./novos";
import type { Objeto } from "./palco";

// Capa padrão dos clipes do palco: um personagem de perto, boca aberta, e o objeto principal da música flutuando.
const FUNDOS = ["#ffcf2e", "#4fb4ff", "#ff7aa8", "#3ed6c0", "#b98cff", "#ff9f43"];
const QUEM = [LUMI, ELOA, MIGUEL];
const montar = (obj: Objeto, k: number) => (r: THREE.Group) => {
  const p = criarPessoa(QUEM[k % 3]);
  p.raiz.rotation.y = k % 2 ? 0.2 : -0.2;
  p.aplicar({ ...POSE, boca: 1, alegria: 0.8, maos: 1 });
  r.add(p.raiz);
  const g = new THREE.Group();
  obj.partes.forEach(([c, w, h, d, x, y, z]) => caixa(g, c, w, h, d, x, y, z, 0.3));
  const alto = Math.max(...obj.partes.map((q) => q[5] + q[2] / 2));
  const larg = Math.max(...obj.partes.map((q) => Math.abs(q[4]) * 2 + q[1]));
  const s = 1.7 / Math.max(alto, larg);
  g.scale.setScalar(s);
  g.position.set(k % 2 ? -1.75 : 1.75, 3.2 - (alto * s) / 2, 0.4);
  g.rotation.set(0.15, k % 2 ? 0.5 : -0.5, 0);
  r.add(g);
};
export const CAPAS_NOVAS = NOVOS.map(([n, c], k) => {
  const pal = c.nome.toUpperCase().replace(/[,!]/g, "").split(" ");
  const meio = Math.ceil(pal.length / 2);
  const linhas = pal.length > 2 ? [pal.slice(0, meio).join(" "), pal.slice(meio).join(" ")] : pal;
  const Comp = () => <Capa fundo={FUNDOS[k % FUNDOS.length]} montar={montar(c.objs[0], k)} cam={[0.9, 2.55, 4.9]} alvo={[0.15, 2.45, 0]} fov={42} linhas={linhas} cores={["#ffffff", "#ffd84a"]} lado={k % 2 ? "dir" : "esq"} />;
  return [n, Comp] as const;
});
