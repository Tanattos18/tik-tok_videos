// Confere se o .txt de postagem segue o modelo do canal (canais/producao/modelo-postagem-*.txt).
// Uso: node canais/scripts/conferir-txt.mjs CAMINHO.txt   (sai com erro e diz o problema se estiver fora do padrão)
// 16/11/2026: uma sessão gravou só a narração no .txt do terra-bola-futebol-lua e disse que estava completo.
import fs from "node:fs";

const arq = process.argv[2];
if (!arq || !fs.existsSync(arq)) { console.error(`não existe: ${arq}`); process.exit(1); }
const t = fs.readFileSync(arq, "utf8").replace(/^﻿/, "");
const erros = [];
if (!t.startsWith("####")) erros.push("não começa com o cabeçalho ##### do modelo");
for (const s of ["Postar em:", "== 1. ARQUIVOS", "== 2.", "== 3.", "TÍTULO", "DESCRIÇÃO", "CONFIGURAÇÃO"]) if (!t.includes(s)) erros.push(`falta "${s}"`);
// 13/12/2026 (BASE-YOUTUBE.md): hashtag vai no fim da descrição, nunca no título
const titulo = t.match(/TÍTULO[^\n]*\r?\n([^\r\n]*)/);
if (titulo && titulo[1].includes("#")) erros.push(`hashtag no título ("${titulo[1].trim()}"): leve para o fim da descrição`);
const sobra = t.match(/<[^<>\n]{1,80}>/g);
if (sobra) erros.push(`campos do modelo não preenchidos: ${sobra.slice(0, 5).join(" ")}`);
// caminho com barra invertida escrito por Python vira caractere de controle (a barra + "a" de "akylla" vira BEL)
if (/[\x07\x08\x0b\x0c]/.test(t)) erros.push("caractere de controle no texto (caminho com barra invertida estragado): escreva os caminhos com / ou com a barra dobrada");
if (t.length < 1500) erros.push(`curto demais (${t.length} caracteres): deve ser o modelo inteiro preenchido, não só a narração`);
if (erros.length) { console.error(`.txt fora do padrão (${arq}):\n- ` + erros.join("\n- ")); process.exit(1); }
console.log(`ok: ${arq}`);
