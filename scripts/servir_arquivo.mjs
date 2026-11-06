// Entrega UM arquivo local à página de envio do YouTube Studio (a extensão só envia até 10 MB, e o
// Studio não abre a janela "Abrir" por clique automatizado). Só escuta em 127.0.0.1, exige um código
// aleatório na URL, só aceita o Studio e se desliga sozinho. No TikTok use escolher_arquivo.ps1: a
// política de segurança dele proíbe este caminho.
// Uso: node scripts/servir_arquivo.mjs CAMINHO.mp4 [minutos]
import { createServer } from "node:http";
import { createReadStream, statSync } from "node:fs";
import { randomBytes } from "node:crypto";
import { basename, resolve } from "node:path";

const arquivo = resolve(process.argv[2] ?? "");
const minutos = Number(process.argv[3] ?? 15);
const { size } = statSync(arquivo);
const codigo = randomBytes(16).toString("hex");
const ORIGEM = "https://studio.youtube.com";

const servidor = createServer((req, res) => {
  if (req.headers.origin === ORIGEM) {
    res.setHeader("Access-Control-Allow-Origin", ORIGEM);
    res.setHeader("Vary", "Origin");
    res.setHeader("Access-Control-Allow-Private-Network", "true");
  }
  if (req.method === "OPTIONS") return res.writeHead(204).end();
  if (req.url !== `/${codigo}` || req.headers.origin !== ORIGEM) return res.writeHead(403).end();
  res.writeHead(200, { "Content-Type": "video/mp4", "Content-Length": size });
  createReadStream(arquivo).pipe(res);
});

servidor.listen(0, "127.0.0.1", () => {
  const { port } = servidor.address();
  console.log(JSON.stringify({ url: `http://127.0.0.1:${port}/${codigo}`, nome: basename(arquivo), bytes: size }));
});
setTimeout(() => process.exit(0), minutos * 60_000);
