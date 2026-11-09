import * as THREE from "three";
import { janela, liso } from "../mat";
import { altura } from "../tempo";
import { construirCenario, rnd } from "../ep2/cenario";
import { ELOA, LUMI, MIGUEL, criarPessoa } from "../turma/pessoa";
import { aplicarVisual3d } from "../turma/visual3d";

// Motor dos clipes musicais (estratégia de 08/11/2026): a música manda em tudo.
// Cada clipe é uma música alinhada (audio/ace/NOME.json) + uma cenografia que reage às palavras.

export type V = [number, number, number];
export type Q = "L" | "E" | "M";
export type PalavraM = { text: string; start: number; end: number; linha?: number; oculta?: boolean };
export type Musica = { palavras: PalavraM[]; periodo: number; fase: number; duracao: number };

export const X0 = 24;
export const Y0 = altura(X0, 0);
export const PALETA = [0xff5a4a, 0xffc928, 0x3fdc66, 0x46a6ff, 0xb566ff, 0xff74b8];
export const norma = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]/g, "");
// "pe" casa só com "pé"; "esfreg*" casa com o começo da palavra
const casa = (texto: string, w: string) => (w.endsWith("*") ? norma(texto).startsWith(norma(w.slice(0, -1))) : norma(texto) === norma(w));

export const tempoDe = (m: Musica) => {
  const P = m.palavras;
  const marcas = (...ws: string[]) => P.filter((p) => ws.some((w) => casa(p.text, w))).map((p) => p.start);
  const naLinha = (l: number) => P.filter((p) => p.linha === l);
  const linhaIni = (l: number) => naLinha(l)[0]?.start ?? 0;
  const linhaFim = (l: number) => { const n = naLinha(l); return n[n.length - 1]?.end ?? 0; };
  const em = (l: number, w: string, n = 0) => naLinha(l).filter((p) => casa(p.text, w))[n]?.start ?? linhaIni(l);
  const batida = (t: number) => (t - m.fase) / m.periodo;
  const ultima = P[P.length - 1];
  return { P, marcas, naLinha, linhaIni, linhaFim, em, batida, per: m.periodo, fase: m.fase, dur: Math.max(m.duracao, ultima.end + 1) + 1.5, fimCanto: ultima.end };
};
export type Tempo = ReturnType<typeof tempoDe>;

export const ativo = (lista: number[], t: number, d = 0.5) => lista.reduce((a, s) => Math.max(a, janela(t, s - 0.12, s, s + d, s + d + 0.2)), 0);
export const hop = (t: number, a: number, h = 0.8, d = 0.45) => { const s = (t - a) / d; return s > 0 && s < 1 ? 4 * h * s * (1 - s) : 0; };
// Aparece com um pulinho (0 antes, passa um pouco de 1 e assenta)
export const pop = (t: number, a: number, d = 0.35) => { if (t <= a) return 0; const s = Math.min(1, (t - a) / d) - 1; return 1 + 2.70158 * s * s * s + 1.70158 * s * s; };

export type Gestos = { palmas?: string[]; pe?: string[]; maos?: string[]; toc?: string[]; pulo?: string[]; gira?: string[]; olha?: string[]; triste?: string[] };
export type Ex = { t: number; p: V; n?: number; v?: number; vida?: number; cor?: number[]; g?: number; s?: number };

export type Ctx = {
  raiz: THREE.Group; geo: THREE.BoxGeometry; tipos: Record<string, THREE.Material>; T: Tempo;
  peca: (pai: THREE.Object3D, cor: number | THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number) => THREE.Mesh;
  explodir: (e: Ex) => void; cena: { hemi: THREE.HemisphereLight; lua: THREE.DirectionalLight };
};
export type Cenografia = {
  atualizar: (t: number) => void;
  foco: V | ((t: number) => V); // onde a câmera olha quando o assunto é o objeto (pode mudar a cada evento)
  eventos: number[];       // instantes em que o objeto muda (a câmera vai até ele)
  noite?: (t: number) => number;
};
export type Clipe = {
  id: string; nome: string; musica: Musica; audio: string;
  trio: Record<Q, [number, number]>;            // x, z de cada um
  gestos: Gestos; cantam: Q[];
  contagem?: { linha: number; palavras: string[] }[];
  confete: number;                              // linha a partir da qual cai confete
  cenografia: (ctx: Ctx) => Cenografia;
  short: number;                                // linha onde começa o Short
};

export const construirClipe = (c: Clipe) => {
  const T = tempoDe(c.musica);
  const { raiz, cena, geo, tipos } = construirCenario({ livre: [[X0 - 14, X0 + 14, -10, 9]] });

  // Céu (o mesmo do EP 07)
  const ceu = new THREE.Group();
  ceu.renderOrder = -10;
  raiz.add(ceu);
  const uCeu = { uNoite: { value: 0 } };
  ceu.add(new THREE.Mesh(new THREE.SphereGeometry(600, 32, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, depthTest: false, fog: false, uniforms: uCeu,
    vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
    fragmentShader: `varying vec3 vP; uniform float uNoite;
      void main(){ float y = clamp(vP.y,-0.1,1.0);
        vec3 alto = vec3(0.1,0.34,0.84), medio = vec3(0.32,0.6,0.98), baixo = vec3(0.8,0.9,1.0);
        vec3 c = mix(baixo, medio, smoothstep(0.0,0.2,y)); c = mix(c, alto, smoothstep(0.18,0.7,y));
        vec3 n = mix(vec3(0.98,0.6,0.5), vec3(0.16,0.12,0.42), smoothstep(0.0,0.5,y));
        float s = max(dot(normalize(vP), normalize(vec3(-200.0,260.0,-300.0))), 0.0);
        c += vec3(1.0,0.96,0.82) * (smoothstep(0.9975,0.999,s) * 0.9 + pow(s,40.0) * 0.3);
        gl_FragColor = vec4(mix(c, n, uNoite),1.0); }`,
  })));
  // Sol desenhado no próprio céu: o sprite antigo virava um retângulo preto na oclusão (GTAO) quando a câmera do Short olhava para cima
  const dummy = new THREE.Object3D();
  const cV = new THREE.Color();
  const nuvensL: { x: number; y: number; z: number; sx: number; sz: number }[] = [];
  for (let i = 0; i < 30; i++) {
    const x0 = -120 + rnd(i * 7) * 440, z0 = -170 + rnd(i * 3) * 90, y0 = 72 + rnd(i * 2) * 34;
    for (let k = 0; k < 5; k++) nuvensL.push({ x: x0 + rnd(i + k * 3) * 24, y: y0 + rnd(i * k + 3) * 3, z: z0 + rnd(i * 5 + k) * 12, sx: 10 + rnd(k * 9 + i) * 18, sz: 8 + rnd(k + i * 2) * 10 });
  }
  // Nuvem sem luz e sem profundidade: com câmera baixa (Short) a face de baixo saía preta pela oclusão (GTAO)
  const matNuvem = new THREE.MeshBasicMaterial({ color: 0xf2f5ff, depthWrite: false });
  const nuvens = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), matNuvem, nuvensL.length);
  nuvensL.forEach((n, i) => { dummy.position.set(n.x, n.y, n.z); dummy.scale.set(n.sx, 3.4, n.sz); dummy.updateMatrix(); nuvens.setMatrixAt(i, dummy.matrix); });
  raiz.add(nuvens);

  const peca: Ctx["peca"] = (pai, cor, w, h, d, x, y, z) => {
    const mat = typeof cor === "number" ? new THREE.MeshLambertMaterial({ color: cor, emissive: cor, emissiveIntensity: 0.12 }) : cor;
    const m = new THREE.Mesh(geo, mat);
    m.scale.set(w, h, d);
    m.position.set(x, y, z);
    pai.add(m);
    return m;
  };
  const expl: Ex[] = [];
  const cen = c.cenografia({ raiz, geo, tipos: tipos as Record<string, THREE.Material>, T, peca, explodir: (e) => expl.push(e), cena });

  const pessoas = { L: criarPessoa(LUMI), E: criarPessoa(ELOA), M: criarPessoa(MIGUEL) };
  raiz.add(pessoas.L.raiz, pessoas.E.raiz, pessoas.M.raiz);

  const fagulhas = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: 0xffffff }), 900);
  fagulhas.frustumCulled = false;
  raiz.add(fagulhas);
  const confete = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: 0xffffff }), 300);
  confete.frustumCulled = false;
  raiz.add(confete);

  aplicarVisual3d(raiz, { alvo: [X0, Y0 + 2, 0], sol: [X0 - 26, Y0 + 26, 12], area: 22 });
  nuvens.castShadow = nuvens.receiveShadow = false; // nuvem com sombra fica preta

  // Gestos puxados pela letra
  const G = Object.fromEntries(Object.entries(c.gestos).map(([k, ws]) => [k, T.marcas(...(ws as string[]))])) as Record<keyof Gestos, number[] | undefined>;
  const g = (k: keyof Gestos, t: number, d = 0.5) => ativo(G[k] ?? [], t, d);
  const cantoDe = T.P.filter((p) => !p.oculta);
  const boca = (t: number) => {
    for (const p of cantoDe) {
      if (t >= p.start - 0.02 && t <= p.end) {
        const sil = Math.max(1, Math.round(p.text.length / 2.6));
        const s = (t - p.start) / Math.max(0.05, p.end - p.start);
        return 0.25 + 0.75 * Math.abs(Math.sin(Math.PI * s * sil));
      }
    }
    return 0;
  };
  const tConfete = T.linhaIni(c.confete) - 0.2;
  const inicio = Math.max(0.3, (T.P[0]?.start ?? 2) - 3);

  const atualizar = (t: number, camera: THREE.Camera) => {
    ceu.position.copy(camera.position);
    const nt = cen.noite ? cen.noite(t) : 0;
    uCeu.uNoite.value = nt;
    cena.hemi.intensity = 2.0 - 0.7 * nt;
    cena.lua.intensity = 2.6 - 1.4 * nt;
    matNuvem.color.setRGB(0.95 - 0.05 * nt, 0.96 - 0.3 * nt, 1.0 - 0.25 * nt);
    nuvens.position.set(t * 0.5, 0, 0);
    cen.atualizar(t);

    const dan = liso(t, inicio, inicio + 1.2) * (1 - liso(t, T.fimCanto + 0.6, T.fimCanto + 1.6));
    const bt = T.batida(t);
    (["L", "E", "M"] as Q[]).forEach((q, i) => {
      const p = pessoas[q];
      const [x, z] = c.trio[q];
      const pulo = (G.pulo ?? []).reduce((a, s) => a + hop(t, s + 0.05, 0.7), 0);
      p.raiz.position.set(x, altura(Math.round(x), Math.round(z)) + pulo, z);
      const giro = (G.gira ?? []).reduce((a, s) => a + liso(t, s, s + 0.9), 0);
      const olha = g("olha", t, 1.1);
      p.raiz.rotation.y = Math.sin(bt * Math.PI * 0.5 + i) * 0.22 * dan + giro * Math.PI * 2 + olha * Math.sin((t - i * 0.2) * 5) * 0.7;
      const k = Math.floor((t + i * 1.1) / 3.1);
      const pisc = Math.exp(-(((t + i * 1.1 - (k * 3.1 + rnd(k + i) * 2.4 + 0.3)) / 0.055) ** 2));
      const maos = g("maos", t, 0.55), toc = g("toc", t, 0.6);
      const triste = g("triste", t, 1.4);
      p.aplicar({
        t, fase: 0, andar: 0, danca: dan * (1 - Math.max(maos, toc) * 0.5), batida: bt, fala: 0, boca: c.cantam.includes(q) ? boca(t) : 0, ergue: 0,
        aceno: liso(t, T.fimCanto + 0.2, T.fimCanto + 0.6), piscar: pisc, medo: 0, triste: triste * 0.7, alegria: 1 - triste, pitch: 0,
        olhaX: Math.sin(t * 0.37 + i) * 0.25, olhaY: 0, luz: 0, salto: 0, palmas: g("palmas", t), pe: g("pe", t), toc, maos, careta: 0,
      });
    });

    // Faíscas
    let nf = 0;
    for (const ex of expl) {
      const d = t - ex.t, vida = ex.vida ?? 1, n = ex.n ?? 40, v = ex.v ?? 6, gr = ex.g ?? 6, s = ex.s ?? 0.18, cor = ex.cor ?? PALETA;
      if (d < 0 || d > vida) continue;
      for (let i = 0; i < n && nf < 900; i++) {
        const sd = ex.t * 13 + i;
        const a1 = rnd(sd) * Math.PI * 2, u = rnd(sd + 3) * 2 - 1, r1 = Math.sqrt(1 - u * u), vv = v * (0.5 + rnd(sd + 7) * 0.6);
        const am = (1 - Math.exp(-d * 2.4)) / 2.4;
        dummy.position.set(ex.p[0] + Math.cos(a1) * r1 * vv * am, ex.p[1] + u * vv * am - 0.5 * gr * d * d, ex.p[2] + Math.sin(a1) * r1 * vv * am);
        dummy.rotation.set(sd, sd * 2, 0);
        dummy.scale.setScalar(s * (1 - d / vida));
        dummy.updateMatrix();
        fagulhas.setMatrixAt(nf, dummy.matrix);
        fagulhas.setColorAt(nf, cV.set(cor[i % cor.length]).multiplyScalar(1.3));
        nf++;
      }
    }
    dummy.rotation.set(0, 0, 0);
    for (let i = nf; i < 900; i++) { dummy.scale.setScalar(0); dummy.position.set(0, -100, 0); dummy.updateMatrix(); fagulhas.setMatrixAt(i, dummy.matrix); }
    fagulhas.instanceMatrix.needsUpdate = true;
    if (fagulhas.instanceColor) fagulhas.instanceColor.needsUpdate = true;

    // Confete no último refrão
    const festa = t >= tConfete;
    for (let i = 0; i < 300; i++) {
      if (!festa) { dummy.scale.setScalar(0); dummy.updateMatrix(); confete.setMatrixAt(i, dummy.matrix); continue; }
      const q = (t * (3.6 + rnd(i) * 2.4) + rnd(i * 3.7) * 24) % 24;
      dummy.position.set(X0 - 14 + rnd(i * 1.9) * 28, Y0 + 18 - q, -8 + rnd(i * 5.3) * 14);
      dummy.rotation.set(t * 2 + i, t * 3 + i * 2, 0);
      dummy.scale.set(0.28, 0.28, 0.05);
      dummy.updateMatrix();
      confete.setMatrixAt(i, dummy.matrix);
      confete.setColorAt(i, cV.set(PALETA[i % 6]));
    }
    confete.instanceMatrix.needsUpdate = true;
    if (confete.instanceColor) confete.instanceColor.needsUpdate = true;
  };
  return { raiz, atualizar, T, cen, pessoas };
};

// ---------- Câmera: corte seco a cada 4 batidas; nos eventos, o objeto ----------
type Plano = { alvo: (t0: number) => V; dist: number; az: number; el: number; drift: number };
export const cameraDe = (c: Clipe, T: Tempo, focoC: V | ((t: number) => V), eventos: number[], vertical = false, t0Short = 0) => {
  const pos = (q: Q, a: number): V => { const [x, z] = c.trio[q]; return [x, altura(Math.round(x), Math.round(z)) + a, z]; };
  const meio = (): V => { const xs = Object.values(c.trio); return [xs.reduce((a, p) => a + p[0], 0) / 3, Y0 + 1.8, xs.reduce((a, p) => a + p[1], 0) / 3]; };
  const foco = (t0: number): V => (typeof focoC === "function" ? focoC(t0) : focoC);
  const k = vertical ? 0.78 : 1;
  // Planos longos (crítica do usuário, 09/11/2026): corte só no início de um verso, de 6 a 12 s cada;
  // closes a 7+ m para não cortar cabeça; plano de objeto sempre com a turma junto; aproximação lenta.
  const junto = (t0: number): V => { const m = meio(), f = foco(t0); return [m[0] * 0.45 + f[0] * 0.55, Math.max(m[1], f[1] * 0.8), m[2] * 0.45 + f[2] * 0.55]; };
  const tipos: Plano[] = [
    { alvo: meio, dist: 12 * k, az: -0.15, el: 0.1, drift: 0.008 },
    { alvo: meio, dist: 8.8 * k, az: 0.28, el: 0.06, drift: -0.006 },
    { alvo: () => pos("L", 1.9), dist: 7.6 * k, az: 0.15, el: 0.05, drift: 0.005 },
    { alvo: meio, dist: 14.5 * k, az: -0.05, el: 0.28, drift: 0.006 },
    { alvo: () => pos("E", 1.8), dist: 7.4 * k, az: -0.2, el: 0.05, drift: -0.005 },
    { alvo: meio, dist: 10 * k, az: -0.32, el: 0.04, drift: 0.007 },
    { alvo: () => pos("M", 2.1), dist: 7.6 * k, az: 0.22, el: 0.05, drift: 0.005 },
  ];
  const planoObj: Plano = { alvo: junto, dist: 12.5 * k, az: 0.12, el: 0.16, drift: -0.006 };
  const linhas = [...new Set(T.P.filter((p) => !p.oculta).map((p) => p.linha ?? -1))].filter((l) => l >= 0).map((l) => T.linhaIni(l) - 0.15).sort((x, y) => x - y);
  const cortes: { t: number; p: Plano }[] = [{ t: 0, p: { ...tipos[0], dist: 13 * k, el: 0.12 } }];
  let i = 1, ult = 0;
  const marca = (tc: number) => {
    const ev = eventos.find((e) => e >= tc - 0.3 && e < tc + 6);
    cortes.push({ t: tc, p: ev !== undefined && i % 2 === 0 ? planoObj : tipos[i % tipos.length] });
    i++; ult = tc;
  };
  for (const tc of linhas) {
    while (tc - ult > 12) marca(ult + 8);
    if (tc - ult >= 6 && tc < T.fimCanto - 3) marca(tc);
  }
  // Short: o 1º quadro é sempre a turma (é a miniatura)
  if (t0Short > 0) {
    for (let j = cortes.length - 1; j >= 0; j--) if (cortes[j].t > t0Short - 0.01 && cortes[j].t < t0Short + 1.6) cortes.splice(j, 1);
    cortes.push({ t: t0Short, p: { ...tipos[0], el: 0.06 } });
  }
  // Fim: plano aberto para o tchau
  cortes.push({ t: T.fimCanto - 1, p: { ...tipos[0], dist: 12.5 * k } });
  cortes.sort((a, b) => a.t - b.t);
  return (cam: THREE.PerspectiveCamera, t: number) => {
    let j = 0;
    while (j + 1 < cortes.length && cortes[j + 1].t <= t) j++;
    const { p, t: t0 } = cortes[j];
    const a = p.alvo(t0);
    const az = p.az + p.drift * (t - t0);
    const dist = p.dist * Math.max(0.88, 1 - 0.012 * (t - t0));
    const ps: V = [a[0] + Math.sin(az) * Math.cos(p.el) * dist, a[1] + Math.sin(p.el) * dist, a[2] + Math.cos(az) * Math.cos(p.el) * dist];
    const yMin = altura(Math.round(ps[0]), Math.round(ps[2])) + 1;
    cam.position.set(ps[0], Math.max(ps[1], yMin), ps[2]);
    cam.lookAt(a[0], a[1] + (vertical ? 0.9 : 0), a[2]);
    const fov = vertical ? 62 : 38;
    if (Math.abs(cam.fov - fov) > 0.01) { cam.fov = fov; cam.updateProjectionMatrix(); }
    return Math.hypot(ps[0] - a[0], ps[1] - a[1], ps[2] - a[2]);
  };
};
