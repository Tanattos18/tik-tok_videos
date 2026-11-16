// Fila de histórias da série "Lumi na Bíblia" (lumi/temas/historias.json). O git é a fonte da verdade:
// o que já foi feito fica marcado aqui (o MP4 pode ser apagado depois de postado).
//   node scripts/historias.mjs proxima            próxima história (JSON): a "produzindo" ou a 1ª "pendente"
//   node scripts/historias.mjs ep 15              história do EP 15 (JSON)
//   node scripts/historias.mjs feito 15 ARQUIVO   marca o EP 15 como feito (data de hoje e nome do vídeo)
//   node scripts/historias.mjs produzindo 15      marca o EP 15 como em produção
//   node scripts/historias.mjs pendentes          quantas faltam (número)
//   node scripts/historias.mjs validar            confere campos, slugs e EPs repetidos (sai com erro se houver)
//   node scripts/historias.mjs lista              lista curta (n, EP, status, título)
import fs from "node:fs";

const ARQ = new URL("../lumi/temas/historias.json", import.meta.url);
const lista = JSON.parse(fs.readFileSync(ARQ, "utf8"));
const salvar = () => fs.writeFileSync(ARQ, "[\n" + lista.map((h) => "  " + JSON.stringify(h)).join(",\n") + "\n]\n");
const hoje = new Date().toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" });
const [cmd, a1, a2] = process.argv.slice(2);
const porEp = (ep) => lista.find((h) => Number(h.ep) === Number(ep));
const CAMPOS = ["n", "ep", "slug", "titulo", "referencia", "roupa", "momento", "vida_real", "versiculo", "status"];

if (cmd === "proxima") {
  const h = lista.find((x) => x.status === "produzindo") ?? lista.filter((x) => x.status === "pendente").sort((a, b) => a.n - b.n)[0];
  if (!h) { console.error("A fila acabou."); process.exit(1); }
  console.log(JSON.stringify(h));
} else if (cmd === "ep") {
  const h = porEp(a1);
  if (!h) { console.error(`Nenhuma história com ep ${a1}.`); process.exit(1); }
  console.log(JSON.stringify(h));
} else if (cmd === "feito" || cmd === "produzindo") {
  const h = porEp(a1);
  if (!h) { console.error(`Nenhuma história com ep ${a1}.`); process.exit(1); }
  h.status = cmd;
  if (cmd === "feito") { h.feito_em = hoje; if (a2) h.video = a2; }
  salvar();
  console.log(`ok: EP ${a1} (${h.titulo}) = ${cmd}`);
} else if (cmd === "pendentes") {
  console.log(lista.filter((x) => x.status === "pendente").length);
} else if (cmd === "validar") {
  const erros = [];
  lista.forEach((h, i) => CAMPOS.forEach((c) => { if (h[c] === undefined || h[c] === "") erros.push(`item ${i + 1}: falta "${c}"`); }));
  for (const c of ["n", "ep", "slug"]) {
    const vistos = new Set();
    lista.forEach((h) => { if (vistos.has(h[c])) erros.push(`${c} repetido: ${h[c]}`); vistos.add(h[c]); });
  }
  const titulos = new Set();
  lista.forEach((h) => { const t = h.titulo.toLowerCase(); if (titulos.has(t)) erros.push(`título repetido: ${h.titulo}`); titulos.add(t); });
  if (erros.length) { console.error(erros.join("\n")); process.exit(1); }
  console.log(`ok: ${lista.length} histórias, ${lista.filter((x) => x.status === "pendente").length} pendentes`);
} else if (cmd === "lista") {
  lista.forEach((h) => console.log(`${String(h.n).padStart(3)}  EP ${String(h.ep).padStart(3)}  ${h.status.padEnd(10)}  ${h.titulo}`));
} else {
  console.error("Comandos: proxima, ep N, feito N [arquivo], produzindo N, pendentes, validar, lista");
  process.exit(1);
}
