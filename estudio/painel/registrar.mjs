// Uso: node painel/registrar.mjs id "titulo" etapa "notas" [roteiro] [arquivo...]
import fs from "node:fs";
const [id, titulo, etapa, notas, roteiro, ...arquivos] = process.argv.slice(2);
const p = new URL("./dados.json", import.meta.url);
const d = JSON.parse(fs.readFileSync(p, "utf8"));
let v = d.videos.find((x) => x.id === id);
if (!v) { v = { id, empresa: "pessoal", titulo, etapa, ferramenta: "Remotion (3D com Three.js)", voz: "Antônio", roteiro: roteiro || "", notas, atualizado: "", arquivos: [] }; d.videos.unshift(v); }
Object.assign(v, { titulo: titulo || v.titulo, etapa, notas, atualizado: new Date().toISOString().slice(0, 10) });
if (roteiro) v.roteiro = roteiro;
if (arquivos.length) v.arquivos = arquivos;
fs.writeFileSync(p, JSON.stringify(d, null, 1) + "\n");
console.log("painel:", id, etapa);
