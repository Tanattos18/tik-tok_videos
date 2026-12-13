// Políticas do canal: leitura antes de cada vídeo e registro de ideias novas do usuário.
//   node scripts/politicas.mjs                         mostra as políticas (ler antes de criar o vídeo)
//   node scripts/politicas.mjs adicionar SECAO "regra"  acrescenta a regra na seção (número 1-9 ou parte do título)
//                                                      e registra no histórico (seção 9) com a data de hoje
//   node scripts/politicas.mjs secoes                  lista as seções
//   --lumi antes do comando: as mesmas operações nas políticas da Lumi
import fs from "node:fs";

// --lumi: políticas do canal Lumi Bloquinhos (lumi/POLITICAS.md)
// --tamanho: políticas do canal Tamanho de Tudo (tamanho/POLITICAS.md)
const args = process.argv.slice(2);
// --suporte: políticas do canal Suporte de TI (suporte/POLITICAS.md)
// --porque: políticas do formato "Por que?" (porque/POLITICAS.md)
const canal = args[0] === "--lumi" ? "lumi" : args[0] === "--tamanho" ? "tamanho" : args[0] === "--suporte" ? "suporte" : args[0] === "--porque" ? "porque" : "akylla";
if (canal !== "akylla") args.shift();
const ARQ = new URL(`../${canal}/POLITICAS.md`, import.meta.url);
const texto = fs.readFileSync(ARQ, "utf8");
const [cmd, secao, ...resto] = args;
const hoje = new Date().toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" });

const titulos = [...texto.matchAll(/^## (\d+)\. (.+)$/gm)].map((m) => ({ n: m[1], nome: m[2], at: m.index }));
const acha = (q) => titulos.find((s) => s.n === q) ?? titulos.find((s) => s.nome.toLowerCase().includes(String(q).toLowerCase()));

if (!cmd) {
  process.stdout.write(texto);
} else if (cmd === "secoes") {
  titulos.forEach((s) => console.log(`${s.n}. ${s.nome}`));
} else if (cmd === "adicionar") {
  const regra = resto.join(" ").trim();
  const s = acha(secao);
  if (!s || !regra) {
    console.error('Uso: node scripts/politicas.mjs adicionar SECAO "regra"   (seções: node scripts/politicas.mjs secoes)');
    process.exit(1);
  }
  // Insere a regra no fim da seção escolhida
  const prox = titulos.find((x) => x.at > s.at);
  const fim = prox ? prox.at : texto.length;
  const corpo = texto.slice(0, fim).replace(/\n+$/, "");
  let novo = `${corpo}\n- ${regra} (${hoje})\n\n${texto.slice(fim)}`;
  // Histórico na seção 9 (se a regra não foi posta nela)
  const hist = titulos[titulos.length - 1].n;
  if (s.n !== hist) novo = novo.replace(/\n*$/, `\n- ${hoje}: ${regra} → seção ${s.n}\n`);
  fs.writeFileSync(ARQ, novo);
  console.log(`ok: regra na seção ${s.n} (${s.nome})`);
} else {
  console.error("Comandos: (nenhum), secoes, adicionar");
  process.exit(1);
}
