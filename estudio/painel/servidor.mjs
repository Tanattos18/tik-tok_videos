// Painel de vídeos do estúdio. Sem dependências: node painel/servidor.mjs
// Só atende este computador (127.0.0.1). Lê os vídeos de renders/ e guarda o catálogo em painel/dados.json.
import { createServer } from "node:http";
import { createHash } from "node:crypto";
import { execFile, spawn } from "node:child_process";
import fs from "node:fs";
import fsp from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const RAIZ = path.dirname(AQUI);
const RENDERS = path.join(RAIZ, "renders");
const CANAL = path.join(RAIZ, "canal");
const EDICAO = path.join(RAIZ, "edicao");
const CACHE = path.join(AQUI, ".cache");
const DADOS = path.join(AQUI, "dados.json");
const PORTA = Number(process.env.PORTA_PAINEL || 4173);
const ETAPAS = ["ideia", "roteiro", "producao", "revisao", "aprovado", "publicado"];
const TIPOS = { ".mp4": "video/mp4", ".webm": "video/webm", ".mov": "video/quicktime" };

fs.mkdirSync(CACHE, { recursive: true });

const lerDados = async () => JSON.parse(await fsp.readFile(DADOS, "utf8"));

// Grava em arquivo temporário e renomeia, para nunca deixar o catálogo pela metade.
let fila = Promise.resolve();
const alterarDados = (fn) => {
  const tarefa = fila.then(async () => {
    const dados = await lerDados();
    const resultado = fn(dados);
    const tmp = `${DADOS}.${process.pid}.tmp`;
    await fsp.writeFile(tmp, JSON.stringify(dados, null, 2) + "\n", "utf8");
    await fsp.rename(tmp, DADOS);
    return resultado;
  });
  fila = tarefa.catch(() => {});
  return tarefa;
};

/** Caminho relativo a uma pasta permitida; devolve null se tentar sair dela. */
const dentroDe = (base, relativo) => {
  if (typeof relativo !== "string" || !relativo || relativo.includes("\0")) return null;
  const alvo = path.resolve(base, relativo);
  return alvo.startsWith(base + path.sep) ? alvo : null;
};

/** Aceita caminhos relativos à raiz ("canal/renders/x.mp4") ou a renders/ ("akylla-shop/x.mp4"). */
const dentroDoEstudio = (relativo) => {
  if (typeof relativo !== "string" || !relativo || relativo.includes("\0")) return null;
  for (const base of [RAIZ, RENDERS]) {
    const alvo = path.resolve(base, relativo);
    for (const permitido of [RENDERS, CANAL, EDICAO]) {
      if (alvo === permitido || alvo.startsWith(permitido + path.sep)) return alvo;
    }
  }
  return null;
};

const executar = (cmd, args) =>
  new Promise((ok, erro) => execFile(cmd, args, { timeout: 30000, windowsHide: true }, (e, out) => (e ? erro(e) : ok(out))));

const duracoes = new Map();
const duracaoDe = async (arquivo, stat) => {
  const chave = `${arquivo}:${stat.mtimeMs}`;
  if (duracoes.has(chave)) return duracoes.get(chave);
  let segundos = null;
  try {
    const out = await executar("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", arquivo]);
    segundos = Number.parseFloat(out) || null;
  } catch {
    // Sem ffprobe o painel continua funcionando, só não mostra a duração.
  }
  duracoes.set(chave, segundos);
  return segundos;
};

const descreverArquivo = async (rotulo, caminho) => {
  const abs = dentroDoEstudio(caminho);
  try {
    const stat = await fsp.stat(abs);
    return { rotulo, caminho, existe: true, bytes: stat.size, segundos: await duracaoDe(abs, stat), modificado: stat.mtimeMs };
  } catch {
    return { rotulo, caminho, existe: false };
  }
};

// Vídeos podem morar em renders/, canal/renders/ e edicao/ (os de canal ficam relativos à raiz).
const RAIZES_VIDEO = [
  { base: RENDERS, prefixo: "" },
  { base: path.join(CANAL, "renders"), prefixo: "canal/renders" },
  { base: EDICAO, prefixo: "edicao" },
];

const listarVideosEmDisco = async () => {
  const saida = [];
  const varrer = async (pasta, prefixo) => {
    for (const item of await fsp.readdir(pasta, { withFileTypes: true })) {
      const rel = prefixo ? `${prefixo}/${item.name}` : item.name;
      if (item.isDirectory()) await varrer(path.join(pasta, item.name), rel);
      else if (TIPOS[path.extname(item.name).toLowerCase()]) saida.push(rel);
    }
  };
  for (const { base, prefixo } of RAIZES_VIDEO) {
    try {
      await fsp.access(base);
    } catch {
      continue;
    }
    await varrer(base, prefixo);
  }
  return saida;
};

// Vídeo cadastrado sem arquivo ganha o arquivo de mesmo nome quando ele existe no disco
// (ex.: id "construcao-hidreletrica" ← canal/renders/construcao-hidreletrica.mp4).
const vincularPorNome = async () => {
  const emDisco = await listarVideosEmDisco();
  const porNome = new Map(emDisco.map((c) => [path.basename(c, path.extname(c)).toLowerCase(), c]));
  const alvo = (await lerDados()).videos.filter((v) => !(v.arquivos || []).length && porNome.has(v.id));
  for (const v of alvo) {
    const caminho = porNome.get(v.id);
    await alterarDados((d) => {
      const x = d.videos.find((y) => y.id === v.id);
      if (x && !(x.arquivos || []).length) x.arquivos = [{ rotulo: "Vídeo", caminho }];
    });
  }
  return alvo.length;
};

const montarPainel = async () => {
  await vincularPorNome();
  const dados = await lerDados();
  const videos = await Promise.all(
    dados.videos.map(async (v) => ({ ...v, arquivos: await Promise.all((v.arquivos || []).map((a) => descreverArquivo(a.rotulo, a.caminho))) })),
  );
  const conhecidos = new Set(dados.videos.flatMap((v) => (v.arquivos || []).map((a) => a.caminho)));
  const soltos = (await listarVideosEmDisco()).filter((c) => !conhecidos.has(c));
  return { empresas: dados.empresas, videos: await Promise.all(videos.map((v) => ({ ...v, historico: v.historico || [] }))), etapas: ETAPAS, soltos: await Promise.all(soltos.map((c) => descreverArquivo(c, c))) };
};

const enviarJson = (res, status, corpo) => {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
  res.end(JSON.stringify(corpo));
};

const lerCorpo = (req) =>
  new Promise((ok, erro) => {
    let texto = "";
    req.on("data", (p) => {
      texto += p;
      if (texto.length > 200_000) erro(new Error("corpo grande demais"));
    });
    req.on("end", () => {
      try {
        ok(JSON.parse(texto || "{}"));
      } catch {
        erro(new Error("JSON inválido"));
      }
    });
    req.on("error", erro);
  });

const enviarMidia = async (req, res, abs) => {
  const stat = await fsp.stat(abs);
  const tipo = TIPOS[path.extname(abs).toLowerCase()] || "application/octet-stream";
  const faixa = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || "");
  if (faixa && (faixa[1] || faixa[2])) {
    const inicio = faixa[1] ? Number(faixa[1]) : Math.max(0, stat.size - Number(faixa[2]));
    const fim = faixa[1] && faixa[2] ? Math.min(Number(faixa[2]), stat.size - 1) : stat.size - 1;
    if (inicio > fim || inicio >= stat.size) {
      res.writeHead(416, { "Content-Range": `bytes */${stat.size}` });
      return res.end();
    }
    res.writeHead(206, { "Content-Type": tipo, "Accept-Ranges": "bytes", "Content-Range": `bytes ${inicio}-${fim}/${stat.size}`, "Content-Length": fim - inicio + 1 });
    return fs.createReadStream(abs, { start: inicio, end: fim }).pipe(res);
  }
  res.writeHead(200, { "Content-Type": tipo, "Accept-Ranges": "bytes", "Content-Length": stat.size });
  fs.createReadStream(abs).pipe(res);
};

const enviarMiniatura = async (res, abs) => {
  const stat = await fsp.stat(abs);
  const nome = createHash("sha1").update(`${abs}:${stat.mtimeMs}`).digest("hex") + ".jpg";
  const destino = path.join(CACHE, nome);
  if (!fs.existsSync(destino)) {
    // 1,5 s costuma mostrar a cena já formada, em vez de um quadro de transição.
    try {
      await executar("ffmpeg", ["-v", "error", "-y", "-ss", "1.5", "-i", abs, "-frames:v", "1", "-vf", "scale=360:-2", destino]);
    } catch {
      // Vídeo muito curto ou com problema: mostra o primeiro quadro ou, no pior caso, um cinza.
      try {
        await executar("ffmpeg", ["-v", "error", "-y", "-i", abs, "-frames:v", "1", "-vf", "scale=360:-2", destino]);
      } catch {
        await executar("ffmpeg", ["-v", "error", "-y", "-f", "lavfi", "-i", "color=c=33353f:s=360x202", "-frames:v", "1", destino]);
      }
    }
  }
  res.writeHead(200, { "Content-Type": "image/jpeg", "Cache-Control": "max-age=86400" });
  fs.createReadStream(destino).pipe(res);
};

const slug = (t) =>
  String(t).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 50) || "item";
const hoje = () => new Date().toISOString().slice(0, 10);
const texto = (v, max = 4000) => (typeof v === "string" ? v.trim().slice(0, max) : "");

// Recebe o vídeo escolhido pelo usuário no navegador e guarda em renders/<empresa do vídeo>/.
const anexarArquivo = async (req, res, url) => {
  const nome = path.basename(url.searchParams.get("nome") || "");
  const ext = path.extname(nome).toLowerCase();
  if (!TIPOS[ext]) return enviarJson(res, 400, { erro: "Só aceito MP4, WebM ou MOV." });
  let destino = null;
  try {
    const dados = await lerDados();
    const v = dados.videos.find((x) => x.id === url.searchParams.get("id"));
    if (!v) return enviarJson(res, 404, { erro: "Vídeo não encontrado." });
    const base = slug(nome.slice(0, -ext.length)) || "video";
    const pasta = path.join(RENDERS, v.empresa);
    fs.mkdirSync(pasta, { recursive: true });
    destino = path.join(pasta, `${base}${ext}`);
    while (fs.existsSync(destino)) destino = path.join(pasta, `${base}-${Date.now() % 10000}${ext}`);
    await new Promise((ok, erro) => {
      const fluxo = fs.createWriteStream(destino);
      req.pipe(fluxo);
      fluxo.on("finish", ok);
      fluxo.on("error", erro);
    });
    const rel = path.relative(RENDERS, destino).split(path.sep).join("/");
    const criado = await alterarDados((d) => {
      const x = d.videos.find((y) => y.id === url.searchParams.get("id"));
      if (!x) throw new Error("Vídeo não encontrado.");
      (x.arquivos ||= []).push({ rotulo: texto(url.searchParams.get("rotulo")) || "Vídeo", caminho: rel });
      x.atualizado = hoje();
      return x;
    });
    return enviarJson(res, 201, criado);
  } catch (e) {
    if (destino) {
      try {
        fs.unlinkSync(destino);
      } catch {}
    }
    return enviarJson(res, 400, { erro: e.message || "Não deu para anexar." });
  }
};

const servidor = createServer(async (req, res) => {
  try {
    // Bloqueia sites externos tentando falar com o painel (DNS rebinding e pedidos entre sites).
    const hostOk = [`127.0.0.1:${PORTA}`, `localhost:${PORTA}`].includes(req.headers.host);
    const origem = req.headers.origin;
    if (!hostOk || (origem && origem !== `http://127.0.0.1:${PORTA}` && origem !== `http://localhost:${PORTA}`)) {
      return enviarJson(res, 403, { erro: "Acesso permitido só deste computador." });
    }
    const url = new URL(req.url, `http://127.0.0.1:${PORTA}`);
    const rota = url.pathname;

    if (req.method === "POST" && rota === "/api/anexar") return anexarArquivo(req, res, url);

    if (req.method === "GET" && rota === "/") {
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" });
      return fs.createReadStream(path.join(AQUI, "index.html")).pipe(res);
    }
    if (req.method === "GET" && rota === "/api/painel") return enviarJson(res, 200, await montarPainel());
    if (req.method === "GET" && (rota === "/midia" || rota === "/miniatura")) {
      const abs = dentroDoEstudio(url.searchParams.get("p"));
      if (!abs || !fs.existsSync(abs)) return enviarJson(res, 404, { erro: "Arquivo não encontrado." });
      return rota === "/midia" ? await enviarMidia(req, res, abs) : await enviarMiniatura(res, abs);
    }
    if (req.method === "GET" && rota === "/api/roteiro") {
      const { videos } = await lerDados();
      const v = videos.find((x) => x.id === url.searchParams.get("id"));
      const abs = v?.roteiro && dentroDe(RAIZ, v.roteiro);
      if (!abs || !abs.endsWith(".txt") || !fs.existsSync(abs)) return enviarJson(res, 200, { texto: "" });
      return enviarJson(res, 200, { texto: await fsp.readFile(abs, "utf8") });
    }

    if (req.method === "POST" || req.method === "PATCH" || req.method === "DELETE") {
      if (req.method !== "DELETE" && !(req.headers["content-type"] || "").startsWith("application/json")) {
        return enviarJson(res, 415, { erro: "Use JSON." });
      }
      const corpo = req.method === "DELETE" ? {} : await lerCorpo(req);

      if (req.method === "POST" && rota === "/api/videos") {
        const titulo = texto(corpo.titulo, 160);
        if (!titulo) return enviarJson(res, 400, { erro: "Dê um título ao vídeo." });
        const criado = await alterarDados((d) => {
          if (!d.empresas.some((e) => e.id === corpo.empresa)) throw new Error("Empresa não encontrada.");
          let id = slug(titulo);
          while (d.videos.some((v) => v.id === id)) id += "-2";
          const v = { id, empresa: corpo.empresa, titulo, etapa: "ideia", notas: texto(corpo.notas), atualizado: hoje(), arquivos: [], historico: [{ data: hoje(), para: "ideia" }] };
          d.videos.unshift(v);
          return v;
        });
        return enviarJson(res, 201, criado);
      }
      if (req.method === "POST" && rota === "/api/empresas") {
        const nome = texto(corpo.nome, 80);
        if (!nome) return enviarJson(res, 400, { erro: "Informe o nome da empresa." });
        const criada = await alterarDados((d) => {
          let id = slug(nome);
          while (d.empresas.some((e) => e.id === id)) id += "-2";
          const e = { id, nome, tipo: corpo.tipo === "propria" ? "propria" : "cliente", cor: /^#[0-9a-f]{6}$/i.test(corpo.cor) ? corpo.cor : "#3b6bff" };
          d.empresas.push(e);
          return e;
        });
        return enviarJson(res, 201, criada);
      }
      const mVideo = /^\/api\/videos\/([\w-]+)$/.exec(rota);
      if (mVideo && req.method === "PATCH") {
        const atualizado = await alterarDados((d) => {
          const v = d.videos.find((x) => x.id === mVideo[1]);
          if (!v) throw new Error("Vídeo não encontrado.");
          if (corpo.etapa !== undefined) {
            if (!ETAPAS.includes(corpo.etapa)) throw new Error("Etapa inválida.");
            if (v.etapa !== corpo.etapa) {
              (v.historico ||= []).push({ data: hoje(), de: v.etapa, para: corpo.etapa });
              v.etapa = corpo.etapa;
            }
          }
          if (corpo.notas !== undefined) v.notas = texto(corpo.notas);
          if (corpo.titulo !== undefined && texto(corpo.titulo, 160)) v.titulo = texto(corpo.titulo, 160);
          if (corpo.empresa !== undefined) {
            if (!d.empresas.some((e) => e.id === corpo.empresa)) throw new Error("Empresa não encontrada.");
            v.empresa = corpo.empresa;
          }
          v.atualizado = hoje();
          return v;
        });
        return enviarJson(res, 200, atualizado);
      }
      if (mVideo && req.method === "DELETE") {
        // Tira só do catálogo: o arquivo de vídeo nunca é apagado pelo painel.
        await alterarDados((d) => {
          d.videos = d.videos.filter((x) => x.id !== mVideo[1]);
        });
        return enviarJson(res, 200, { ok: true });
      }
      if (req.method === "POST" && rota === "/api/vincular") {
        const abs = dentroDoEstudio(corpo.caminho);
        if (!abs || !fs.existsSync(abs)) return enviarJson(res, 404, { erro: "Arquivo não encontrado." });
        const criado = await alterarDados((d) => {
          if (!d.empresas.some((e) => e.id === corpo.empresa)) throw new Error("Empresa não encontrada.");
          const titulo = texto(corpo.titulo, 160) || path.basename(corpo.caminho, path.extname(corpo.caminho));
          let id = slug(titulo);
          while (d.videos.some((v) => v.id === id)) id += "-2";
          const v = { id, empresa: corpo.empresa, titulo, etapa: "revisao", notas: "", atualizado: hoje(), arquivos: [{ rotulo: "Vídeo", caminho: corpo.caminho }], historico: [{ data: hoje(), para: "revisao" }] };
          d.videos.unshift(v);
          return v;
        });
        return enviarJson(res, 201, criado);
      }
      if (req.method === "POST" && rota === "/api/abrir") {
        const abs = dentroDoEstudio(corpo.caminho);
        if (!abs || !fs.existsSync(abs)) return enviarJson(res, 404, { erro: "Arquivo não encontrado." });
        spawn("explorer.exe", [`/select,${abs}`], { detached: true, stdio: "ignore" }).unref();
        return enviarJson(res, 200, { ok: true });
      }
    }
    enviarJson(res, 404, { erro: "Rota não encontrada." });
  } catch (e) {
    if (!res.headersSent) enviarJson(res, 400, { erro: e.message || "Erro inesperado." });
    else res.destroy();
  }
});

servidor.on("error", (e) => {
  if (e.code === "EADDRINUSE") console.log(`O painel já está aberto em http://127.0.0.1:${PORTA}`);
  else console.error(e);
  process.exit(e.code === "EADDRINUSE" ? 0 : 1);
});
servidor.listen(PORTA, "127.0.0.1", () => console.log(`Painel de vídeos: http://127.0.0.1:${PORTA}`));
