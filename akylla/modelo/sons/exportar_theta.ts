// @ts-nocheck
// Exporta o ângulo do virabrequim a 200 Hz para o sintetizador de som.
import { theta } from "../src/cinematica.ts";

const dados: number[] = [];
for (let i = 0; i < 162.5 * 200; i++) dados.push(Math.round(theta(i / 200) * 100) / 100);
process.stdout.write(JSON.stringify(dados));
