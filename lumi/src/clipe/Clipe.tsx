import { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, Html5Audio, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useFrame, useThree } from "@react-three/fiber";
import { loadFont } from "@remotion/google-fonts/Baloo2";
import { janela, liso } from "../mat";
import { compositor3d, focar } from "../turma/visual3d";
import { cameraDe, construirClipe, norma, tempoDe, type Clipe, type PalavraM } from "./motor";

const BALOO = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;
const FPS = 30;

// Letras de blocos, desenho próprio (5x7), as mesmas do EP 07
const FONTE: Record<string, string[]> = {
  L: ["#....", "#....", "#....", "#....", "#....", "#....", "#####"],
  U: ["#...#", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."],
  M: ["#...#", "##.##", "#.#.#", "#.#.#", "#...#", "#...#", "#...#"],
  I: ["#####", "..#..", "..#..", "..#..", "..#..", "..#..", "#####"],
  1: ["..#..", ".##..", "..#..", "..#..", "..#..", "..#..", ".###."],
  2: [".###.", "#...#", "....#", "...#.", "..#..", ".#...", "#####"],
  3: [".###.", "#...#", "....#", "..##.", "....#", "#...#", ".###."],
  4: ["...#.", "..##.", ".#.#.", "#..#.", "#####", "...#.", "...#."],
  5: ["#####", "#....", "####.", "....#", "....#", "#...#", ".###."],
};
const CORES = ["#ff5a4a", "#ffc928", "#3fdc66", "#46a6ff", "#ff5fa2"];
const Letra = ({ c, tam, cor, t }: { c: string; tam: number; cor: string; t: number }) => (
  <div style={{ display: "grid", gridTemplateColumns: `repeat(5, ${tam}px)`, gridAutoRows: `${tam}px` }}>
    {FONTE[c].flatMap((l, y) => [...l].map((p, x) => p !== "#" ? <div key={`${x}${y}`} /> : (
      <div key={`${x}${y}`} style={{ background: cor, transform: `scale(${1 + 0.05 * Math.sin(t * 6 + x + y)})`, boxShadow: `inset -${tam * 0.14}px -${tam * 0.14}px 0 rgba(0,0,0,.28), inset ${tam * 0.1}px ${tam * 0.1}px 0 rgba(255,255,255,.4), 0 0 ${tam * 0.5}px ${cor}66` }} />
    )))}
  </div>
);
const contorno = (px: number) => ({ WebkitTextStroke: `${px}px #15103f`, paintOrder: "stroke fill" as const, textShadow: `0 ${px * 1.8}px 0 #15103f` });

// Título visível desde o 1º quadro (é a miniatura antes da capa carregar)
const Titulo = ({ nome, t, vertical }: { nome: string; t: number; vertical: boolean }) => {
  const sai = 4.2;
  if (t > sai + 0.6) return null;
  const op = 1 - liso(t, sai, sai + 0.5);
  return (
    <AbsoluteFill style={{ alignItems: "center", paddingTop: vertical ? 230 : 110, opacity: op }}>
      <div style={{ display: "flex", gap: 30, filter: "drop-shadow(0 0 5px #15103f) drop-shadow(0 8px 0 #15103f)" }}>
        {"LUMI".split("").map((c, i) => <Letra key={i} c={c} tam={vertical ? 30 : 34} cor={CORES[i]} t={t} />)}
      </div>
      <div style={{ marginTop: 24, maxWidth: vertical ? 900 : 1500, textAlign: "center", lineHeight: 1, fontFamily: BALOO, fontWeight: 800, fontSize: vertical ? 104 : 96, color: "#ffd84a", transform: `rotate(-2deg) scale(${1 + 0.04 * Math.sin(t * 5)})`, ...contorno(4) }}>{nome}</div>
    </AbsoluteFill>
  );
};

// Letra cantada: um verso por vez, a palavra cantada acende e pula
const versos = (ps: PalavraM[]) => {
  const out: PalavraM[][] = [];
  ps.forEach((p) => { const u = out[out.length - 1]; if (u && u[0].linha === p.linha) u.push(p); else out.push([p]); });
  return out;
};
const Karaoke = ({ vs, t, vertical }: { vs: PalavraM[][]; t: number; vertical: boolean }) => {
  const f = vs.find((v) => t >= v[0].start - 0.4 && t <= v[v.length - 1].end + 0.3);
  if (!f) return null;
  const op = janela(t, f[0].start - 0.4, f[0].start - 0.2, f[f.length - 1].end + 0.1, f[f.length - 1].end + 0.3);
  return (
    <div style={{ position: "absolute", left: 60, right: 60, ...(vertical ? { top: 470 } : { bottom: 46 }), display: "flex", flexWrap: "wrap", justifyContent: "center", columnGap: vertical ? 36 : 32, opacity: op, fontFamily: BALOO, fontWeight: 800, fontSize: vertical ? 78 : 68, lineHeight: 1.15 }}>
      {f.map((p, k) => {
        const s = janela(t, p.start - 0.02, p.start + 0.06, p.start + 0.12, p.start + 0.34);
        return <span key={k} style={{ color: t >= p.start ? "#ffd84a" : "#fff", transform: `translateY(${-14 * s}px) scale(${1 + 0.08 * s})`, ...contorno(3) }}>{p.text.toLowerCase()}</span>;
      })}
    </div>
  );
};

// Número grande feito de blocos, no instante em que é cantado
const Contagem = ({ marcas, t, vertical }: { marcas: [number, string][]; t: number; vertical: boolean }) => {
  const c = [...marcas].reverse().find(([a]) => t >= a && t < a + 1.3);
  if (!c) return null;
  const s = liso(t, c[0], c[0] + 0.12) * (1 - liso(t, c[0] + 1.0, c[0] + 1.3));
  const n = 1 + 0.25 * Math.exp(-(t - c[0]) * 6);
  return (
    <div style={{ position: "absolute", ...(vertical ? { top: 700, left: 0, right: 0, display: "flex", justifyContent: "center" } : { top: 110, right: 150 }), transform: `scale(${s * n}) rotate(${(1 - s) * -25}deg)` }}>
      <Letra c={c[1]} tam={vertical ? 46 : 40} cor={CORES[Number(c[1]) % 5]} t={t} />
    </div>
  );
};

const Fim = ({ t, dur }: { t: number; dur: number }) => {
  const op = liso(t, dur - 1.6, dur - 1.0);
  if (op <= 0) return null;
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", background: `rgba(10,8,44,${op * 0.8})`, opacity: op }}>
      <div style={{ display: "flex", gap: 30 }}>{"LUMI".split("").map((c, i) => <Letra key={i} c={c} tam={30} cor={CORES[i]} t={t} />)}</div>
      <div style={{ marginTop: 26, fontFamily: BALOO, fontWeight: 800, fontSize: 56, color: "#ffd84a" }}>Lumi Bloquinhos</div>
    </AbsoluteFill>
  );
};

const Mundo = ({ clipe, t, vertical, t0 }: { clipe: Clipe; t: number; vertical: boolean; t0: number }) => {
  const { gl, scene, camera, size } = useThree();
  const w = useMemo(() => construirClipe(clipe), [clipe]);
  const cam = useMemo(() => cameraDe(clipe, w.T, w.cen.foco, w.cen.eventos, vertical, t0), [clipe, w, vertical, t0]);
  const composer = useMemo(() => compositor3d(gl, scene, camera, size), [gl, scene, camera, size]);
  useLayoutEffect(() => { scene.fog = new THREE.FogExp2(0xbcd8f5, 0.0045); }, [scene]);
  const nt = w.cen.noite ? w.cen.noite(t) : 0;
  const f = scene.fog as THREE.FogExp2 | null;
  if (f) f.color.setRGB(0.5 + 0.1 * nt, 0.68 - 0.3 * nt, 0.98 - 0.4 * nt);
  focar(composer, cam(camera as THREE.PerspectiveCamera, t));
  w.atualizar(t, camera);
  useFrame(() => composer.render(), 1);
  return <primitive object={w.raiz} />;
};

export const duracaoClipe = (c: Clipe) => tempoDe(c.musica).dur;
export const inicioShort = (c: Clipe) => Math.max(0, tempoDe(c.musica).linhaIni(c.short) - 1.2);
export const DUR_SHORT = 42;

export const VideoClipe = ({ clipe, short = false }: { clipe: Clipe; short?: boolean }) => {
  const { width, height } = useVideoConfig();
  const vertical = height > width;
  const t0 = short ? inicioShort(clipe) : 0;
  const t = useCurrentFrame() / FPS + t0;
  const T = useMemo(() => tempoDe(clipe.musica), [clipe]);
  const vs = useMemo(() => versos(clipe.musica.palavras.filter((p) => !p.oculta)), [clipe]);
  const marcas = useMemo(() => (clipe.contagem ?? []).flatMap(({ linha, palavras }) => T.naLinha(linha).filter((p) => palavras.includes(norma(p.text))).map((p, i): [number, string] => [p.start, String(i + 1)])), [clipe, T]);
  const dur = short ? t0 + DUR_SHORT : T.dur;
  return (
    <AbsoluteFill style={{ background: "#7fb6f5" }}>
      <ThreeCanvas width={width} height={height} camera={{ fov: 38, near: 0.1, far: 1300, position: [0, 8, 30] }} gl={{ antialias: true }} shadows>
        <Mundo clipe={clipe} t={t} vertical={vertical} t0={t0} />
      </ThreeCanvas>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 62%, rgba(4,2,30,.22) 100%)" }} />
      <Titulo nome={clipe.nome} t={t - t0} vertical={vertical} />
      <Contagem marcas={marcas} t={t} vertical={vertical} />
      {t - t0 > 4.3 && <Karaoke vs={vs} t={t} vertical={vertical} />}
      <Fim t={t} dur={dur} />
      <Html5Audio src={staticFile(clipe.audio)} trimBefore={Math.round(t0 * FPS)} />
    </AbsoluteFill>
  );
};
