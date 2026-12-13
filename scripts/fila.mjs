// Fila de temas do canal. Uso (a partir da pasta canais/):
//   node scripts/fila.mjs status                 resumo da fila
//   node scripts/fila.mjs proximo                próximo tema, parecidos já feitos e aviso de reposição
//   node scripts/fila.mjs horario                próximo horário livre de postagem
//   node scripts/fila.mjs marcar SLUG STATUS [--agendado ISO] [--youtube URL] [--tiktok URL] [--gancho TXT] [--cena TXT]
//   node scripts/fila.mjs adicionar ARQUIVO.json acrescenta temas; recusa repetidos
//   node scripts/fila.mjs checar                 confere a fila inteira
//   --tamanho em qualquer comando: fila do canal Tamanho de Tudo. Status "descartado": tema trocado por número sem graça ou incerto
import { readFileSync, writeFileSync, renameSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// --tamanho (em qualquer posição): a mesma fila, mas do canal Tamanho de Tudo (tamanho/temas/temas.json)
// --suporte (04/12/2026): fila do canal Suporte de TI (suporte/temas/temas.json)
const TAMANHO = process.argv.includes("--tamanho");
if (TAMANHO) process.argv.splice(process.argv.indexOf("--tamanho"), 1);
const SUPORTE = process.argv.includes("--suporte");
if (SUPORTE) process.argv.splice(process.argv.indexOf("--suporte"), 1);
// --porque (13/12/2026): fila do formato "Por que?" (porque/temas/temas.json), postado no Akylla
const PORQUE = process.argv.includes("--porque");
if (PORQUE) process.argv.splice(process.argv.indexOf("--porque"), 1);
const ARQUIVO = join(dirname(fileURLToPath(import.meta.url)), "..", TAMANHO ? "tamanho" : SUPORTE ? "suporte" : PORQUE ? "porque" : "akylla", "temas", "temas.json");
const FALTANDO_PARA_REPOR = 2; // com 100 temas, o aviso aparece ao chegar no tema 98
const HORAS_PADRAO = [7, 19];
// Teste do fim de semana de 07-08/11/2026: 4 vídeos por dia. Ver temas/horarios.md.
const HORAS_POR_DIA = { "2026-11-07": [9, 13, 18, 21], "2026-11-08": [9, 13, 18, 21] };
const chaveDia = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
// "pronto" (16/11/2026): vídeo feito, esperando o usuário postar. O git é a fonte da verdade: o MP4 pode ser apagado depois de postado.
const STATUS = ["pendente", "produzindo", "pronto", "agendado", "publicado", "descartado"];
const SIMILAR = 0.6;
const VAZIAS = new Set("como funciona funcionava por dentro de da do das dos um uma o a os as e em no na nos nas que para com sem seu sua voce ele ela foi sao ser fabricado fabricada construiram construido construida feito feita acontece".split(" "));

const ler = () => JSON.parse(readFileSync(ARQUIVO, "utf8"));
function salvar(temas) {
  const texto = "[\n" + temas.map((t) => JSON.stringify(t)).join(",\n") + "\n]\n";
  writeFileSync(ARQUIVO + ".tmp", texto);
  renameSync(ARQUIVO + ".tmp", ARQUIVO);
}
const palavras = (s) => new Set(s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().split(/[^a-z0-9]+/).filter((p) => p && !VAZIAS.has(p)));
function semelhanca(a, b) {
  const [x, y] = [palavras(a), palavras(b)];
  const comum = [...x].filter((p) => y.has(p)).length;
  return comum / (new Set([...x, ...y]).size || 1);
}
const parecidos = (t, temas) => temas.filter((o) => o.slug !== t.slug && (t.relacionado_a?.includes(o.slug) || o.relacionado_a?.includes(t.slug) || semelhanca(t.titulo, o.titulo) >= SIMILAR));

function problemas(novo, temas) {
  const erros = [];
  for (const campo of ["slug", "titulo", "categoria", "angulo"]) if (!novo[campo]) erros.push(`falta ${campo}`);
  if (temas.some((o) => o.slug === novo.slug)) erros.push(`slug repetido: ${novo.slug}`);
  for (const o of temas) {
    if (o.slug === novo.slug) continue;
    const s = semelhanca(novo.titulo, o.titulo);
    const declarado = novo.relacionado_a?.includes(o.slug);
    if (s >= SIMILAR && !declarado) erros.push(`"${novo.titulo}" parece "${o.titulo}": declare relacionado_a e use outro ângulo`);
    if (declarado && novo.angulo === o.angulo) erros.push(`${novo.slug}: mesmo ângulo de ${o.slug}`);
  }
  return erros;
}

function proximoHorario(temas, agora = new Date()) {
  const usados = temas.map((t) => t.agendado && new Date(t.agendado)).filter(Boolean);
  let base = new Date(Math.max(agora.getTime() + 2 * 3600_000, ...usados.map((d) => d.getTime() + 60_000)));
  const dia = new Date(base.getFullYear(), base.getMonth(), base.getDate());
  for (let d = 0; d < 400; d++) {
    const data = new Date(dia.getFullYear(), dia.getMonth(), dia.getDate() + d);
    for (const h of HORAS_POR_DIA[chaveDia(data)] ?? HORAS_PADRAO) {
      const c = new Date(data.getFullYear(), data.getMonth(), data.getDate(), h);
      if (c >= base) return c;
    }
  }
}
const local = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}T${String(d.getHours()).padStart(2, "0")}:00`;

const [comando, ...args] = process.argv.slice(2);
const temas = ler();
const ultimo = Math.max(...temas.map((t) => t.n));

if (comando === "status") {
  const conta = Object.fromEntries(STATUS.map((s) => [s, temas.filter((t) => t.status === s).length]));
  console.log(JSON.stringify({ total: ultimo, ...conta, proximoHorario: local(proximoHorario(temas)) }, null, 2));
} else if (comando === "proximo") {
  const t = temas.filter((x) => x.status === "pendente").sort((a, b) => (b.prioridade ?? 0) - (a.prioridade ?? 0) || a.n - b.n)[0]; // prioridade: temas campeões primeiro (13/12/2026)
  if (!t) { console.log(JSON.stringify({ tema: null, repor: true })); process.exit(0); }
  const similares = parecidos(t, temas).filter((o) => o.status !== "pendente");
  console.log(JSON.stringify({ tema: t, repor: t.n >= ultimo - FALTANDO_PARA_REPOR, similaresFeitos: similares, jaUsados: temas.filter((x) => x.gancho).map((x) => ({ slug: x.slug, gancho: x.gancho, cena: x.cena })).slice(-15) }, null, 2));
} else if (comando === "horario") {
  console.log(local(proximoHorario(temas)));
} else if (comando === "marcar") {
  const [slug, status, ...resto] = args;
  const t = temas.find((x) => x.slug === slug);
  if (!t || !STATUS.includes(status)) { console.error("ERRO: slug ou status inválido"); process.exit(1); }
  t.status = status;
  for (let i = 0; i < resto.length; i += 2) {
    const campo = resto[i]?.replace(/^--/, "");
    if (!["agendado", "youtube", "tiktok", "gancho", "cena"].includes(campo) || resto[i + 1] === undefined) { console.error(`ERRO: opção inválida ${resto[i]}`); process.exit(1); }
    t[campo] = resto[i + 1];
  }
  salvar(temas);
  console.log(JSON.stringify(t));
} else if (comando === "adicionar") {
  const novos = JSON.parse(readFileSync(args[0], "utf8"));
  const lista = [...temas];
  const erros = [];
  let n = ultimo;
  for (const novo of novos) {
    const e = problemas(novo, lista);
    if (e.length) { erros.push(...e); continue; }
    lista.push({ n: ++n, slug: novo.slug, titulo: novo.titulo, categoria: novo.categoria, angulo: novo.angulo, status: "pendente", ...(novo.tipo ? { tipo: novo.tipo } : {}), ...(novo.relacionado_a ? { relacionado_a: novo.relacionado_a } : {}), ...(novo.prioridade ? { prioridade: novo.prioridade } : {}) });
  }
  if (erros.length) { console.error("Nada foi adicionado:\n- " + erros.join("\n- ")); process.exit(1); }
  salvar(lista);
  console.log(`OK: ${novos.length} temas adicionados; agora são ${n}`);
} else if (comando === "checar") {
  const erros = [];
  temas.forEach((t, i) => {
    if (t.n !== i) erros.push(`numeração fora de ordem em ${t.slug}`);
    if (!STATUS.includes(t.status)) erros.push(`status inválido em ${t.slug}`);
    for (const r of t.relacionado_a ?? []) if (!temas.some((o) => o.slug === r)) erros.push(`${t.slug}: relacionado inexistente ${r}`);
    erros.push(...problemas(t, temas.slice(0, i)));
  });
  if (erros.length) { console.error(erros.join("\n")); process.exit(1); }
  console.log(`OK: ${temas.length} temas sem repetição`);
} else {
  console.error("Comandos: status, proximo, horario, marcar, adicionar, checar");
  process.exit(1);
}
