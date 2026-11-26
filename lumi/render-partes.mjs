// Render da Lumi em partes (26/11/2026). Por que: num render contínuo de 6-8 min a placa de vídeo (Intel UHD) vai acumulando
// memória e, na cena mais pesada, perde as texturas: pele e folhas ficam escuras de repente (EP 19, a partir de 4:46).
// Em partes de ~90 s, cada uma com o navegador novo, isso não acontece; o vídeo é determinístico, então a emenda não aparece.
// Uso (a partir de canais/lumi):  node render-partes.mjs LumiEp19 ../../videos-prontos/lumi/lumi-ep19-x.mp4 public/ep19.wav [segundos=90]
// Faz: bundle uma vez -> renderiza as partes sem áudio -> junta sem recodificar -> põe o áudio do episódio (já normalizado pelo gerar.py).
import { execFileSync } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync, existsSync } from "node:fs";
import { join, resolve } from "node:path";

const [comp, saida, audio, seg = "90"] = process.argv.slice(2);
if (!comp || !saida || !audio) { console.error("Uso: node render-partes.mjs COMPOSICAO SAIDA.mp4 AUDIO.wav [segundos por parte]"); process.exit(1); }
if (!existsSync(audio)) { console.error(`Áudio não encontrado: ${audio}`); process.exit(1); }
const win = process.platform === "win32";
const npx = win ? "npx.cmd" : "npx";
// npx.cmd precisa de shell no Windows: por isso a pasta temporária não pode ter espaço nem acento (o usuário é "Joás Santana")
const rodarNpx = (args) => execFileSync(npx, args, { stdio: "inherit", shell: win });
const rodar = (cmd, args) => execFileSync(cmd, args, { stdio: "inherit" });
const tmp = join(process.env.ESTUDIO_FERRAMENTAS || "C:/estudio-video", "tmp", `lumi-partes-${comp}`);
rmSync(tmp, { recursive: true, force: true });
mkdirSync(tmp, { recursive: true });

console.log("== bundle");
rodarNpx(["remotion", "bundle", "src/index.ts", "--public-dir=public", `--out-dir=${join(tmp, "bundle")}`, "--log=error"]);
// linha da composição na lista do Remotion: "LumiEp19   30   1920x1080   12855 (428.50 sec)"
const textoLista = execFileSync(npx, ["remotion", "compositions", join(tmp, "bundle")], { encoding: "utf8", shell: win });
const linha = textoLista.split(/\r?\n/).find((l) => l.trim().split(/\s+/)[0] === comp);
if (!linha) { console.error(`Composição não encontrada: ${comp}`); process.exit(1); }
const [, fpsTxt, , quadrosTxt] = linha.trim().split(/\s+/);
const fps = Number(fpsTxt), total = Number(quadrosTxt), passo = Math.round(Number(seg) * fps), partes = [];
if (!fps || !total) { console.error(`Não li a duração de: ${linha}`); process.exit(1); }
for (let a = 0, k = 0; a < total; a += passo, k++) {
  const b = Math.min(total - 1, a + passo - 1), arq = join(tmp, `parte${String(k).padStart(2, "0")}.mp4`);
  console.log(`== parte ${k + 1}/${Math.ceil(total / passo)}: quadros ${a}-${b}`);
  rodarNpx(["remotion", "render", join(tmp, "bundle"), comp, arq, `--frames=${a}-${b}`, "--gl=angle", "--concurrency=4", "--codec=h264", "--crf=18", "--muted", "--log=error"]);
  partes.push(arq);
}
console.log("== juntando e pondo o áudio");
writeFileSync(join(tmp, "lista.txt"), partes.map((p) => `file '${p.replace(/\\/g, "/")}'`).join("\n"));
const video = join(tmp, "video.mp4");
rodar("ffmpeg", ["-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", join(tmp, "lista.txt"), "-c", "copy", video]);
rodar("ffmpeg", ["-v", "error", "-y", "-i", video, "-i", resolve(audio), "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-ar", "48000", "-c:a", "aac", "-b:a", "192k", "-shortest", resolve(saida)]);
rmSync(tmp, { recursive: true, force: true });
console.log(`ok: ${saida}`);
