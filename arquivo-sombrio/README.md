# Arquivo Sombrio

Canal de histórias originais de mistério e terror em série (5 partes por caso), 9:16, 65-90 s, por enquanto só no YouTube
(@arquivosombrio73). Custo zero. `node_modules` é um atalho para `../akylla/node_modules` (mesmo Remotion dos outros canais).

## Como o visual é feito (híbrido)

1. **Cenários pintados por IA local** (sem gente): `bash ia/cenario.sh NOME "cena em inglês" [semente]` → `assets/cenarios/NOME.png`.
   Usa o stable-diffusion.cpp (CPU) + DreamShaper 8 LCM (licença CreativeML OpenRAIL-M, uso comercial permitido), instalados
   fora do git em `C:\estudio-video\arquivo-sombrio-ia\` (caminho sem acento). ~5-6 min por imagem neste notebook, uma por vez (~3 GB de RAM).
2. **Personagens, objetos e textos por código** (`base/`), sempre iguais em todos os episódios e animáveis:
   - `base/personagens.tsx`: `Pessoa` (silhueta articulada com contraluz: braços, pernas, cabeça com ângulos) e `Vulto` (a entidade).
   - `base/objetos.tsx`: lampião, lanterna com feixe, celular, boneca, bengala, vela, chave, fita, telefone, pasta do caso, espelho, relógio, rádio.
   - `base/cenario.tsx`: céu, lua, nuvens, névoa, árvore seca, casa, cerca (para cenas feitas só por código).
   - `base/tela.tsx`: cabeçalho da série, marcador de partes, legenda, cartão "continua na parte N", granulado e vinheta.
   - `base/paleta.ts` e `base/defs.tsx`: cores e gradientes (inclua `<Defs/>` em cada `<svg>`).

## Pacote visual (modelos)

`modelos/src/Root.tsx`: fichas (`Personagens`, `Objetos`) e quadros-exemplo (`Abertura`, `Corredor`, `Gancho` só por código;
`AberturaIA`, `CorredorIA`, `GanchoIA` com cenário da IA). Render, a partir desta pasta:

    npx remotion still modelos/src/index.ts ID assets/pacote-visual/ID.png --public-dir=assets

Não rode a IA e o render ao mesmo tempo: os dois juntos esgotam os 8 GB de RAM.
