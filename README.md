# Canais de vídeo (Akylla Studio, com o Tamanho de Tudo, e Lumi Bloquinhos)

Sistemas que transformam um tema em vídeo pronto para postar, sem custo: tudo roda localmente
(Remotion + Three.js, voz do Edge, música no ACE-Step, legendas com faster-whisper).
Repositório privado `Tanattos18/tik-tok_videos`. Roda dentro do estúdio (`estudio-video`), na pasta `canais/`, e usa
as venvs de `../programas/voz/.venv` e `../programas/legendas/.venv`. **O usuário posta**: nada é publicado ou agendado
pela produção. Vídeos e `.txt` de postagem ficam em
`../videos-prontos/CANAL/`, fora deste repositório; vídeo já postado sai das pastas.

| Canal | Formato | Pasta | Regras | Passo a passo | Fila |
| --- | --- | --- | --- | --- | --- |
| **Akylla Studio** ("como funciona por dentro") | 9:16, 45-60 s, YouTube + TikTok, formato "história com gente" | `akylla/` | `akylla/POLITICAS.md` | `akylla/PROCESSO.md` | `akylla/temas/temas.json` |
| **Tamanho de Tudo** (postado no Akylla) | 9:16, 45-60 s, comparação de escala, formato "história com gente" | `tamanho/` | `tamanho/POLITICAS.md` | `tamanho/PROCESSO.md` | `tamanho/temas/temas.json` |
| **Por que?** (postado no Akylla, 13/12/2026) | 9:16, 35-50 s, bonecos 2D de cabeça grande, "Por que [coisa] é assim?" com história verdadeira | `porque/` | `porque/POLITICAS.md` | `porque/PROCESSO.md` | `porque/temas/temas.json` |
| **Lumi Bloquinhos**, série "Lumi na Bíblia" (infantil evangélico) | 16:9, 6-8 min, YouTube | `lumi/` | `lumi/POLITICAS.md` | `lumi/PROCESSO.md` (seção 10) | `lumi/temas/historias.json` |

## Produção (os `.bat` da raiz do estúdio chamam `fazer-video.ps1`)

| Pasta / arquivo | O que tem |
| --- | --- |
| `fazer-video.ps1` | Motor dos `Fazer video ... .bat`: `git pull`, confere programas e login, escolhe o próximo pela fila do git, chama o Claude Code numa sessão curta, confere o `.txt` e envia ao git |
| `producao/FORMATO-HISTORIA.md` | **Padrão do Akylla e do Tamanho** desde 24/11/2026 (modelo: `akylla/videos/catalisador-historia`) |
| `producao/regras-comuns.md` | Regras de toda sessão de produção (economia, git, mapa das pastas) |
| `producao/pedido-*.md` | O pedido de trabalho de cada canal |
| `producao/modelo-postagem-*.txt` | Modelos do `.txt` de postagem (YouTube e TikTok; sem Facebook desde 16/11/2026) |
| `producao/config.json` | Modelo do Claude, horários, esperas de limite |
| `scripts/fila.mjs` | Fila do Akylla e do Tamanho (`--tamanho`): status pendente → produzindo → **pronto** → agendado/publicado (ou descartado) |
| `scripts/historias.mjs` | Fila da Lumi: próxima história, marcar feito, validar |
| `scripts/politicas.mjs` | Ler políticas e registrar regras novas (`--lumi`, `--tamanho`) |
| `scripts/medir_video.py` | Mede ritmo (mudanças/10 s), trechos parados, buracos de som e tela clara demais; `--conferir` dá ok/FALHOU (o `.bat` exige ok no Akylla e no Tamanho) |
| `scripts/conferir-txt.mjs` | Confere se o `.txt` de postagem está no modelo inteiro (o `.bat` só aceita assim) |
| `scripts/sons_openverse.py` | Busca e baixa efeitos sonoros reais CC0 da Openverse (sem conta) |
| `sons/biblioteca/` | Os efeitos CC0 (MP3) e `creditos.json`: autor, licença e origem |
| `scripts/limpar_video.ps1` | Manda MP4 e áudios de vídeo já postado para a Lixeira |

## Akylla Studio e Tamanho de Tudo

| Pasta | O que tem |
| --- | --- |
| `akylla/base/` | Peças comuns: `visual3d.ts`, câmera, interface, `sons.py` (sons sintetizados + amostras reais) |
| `akylla/base/ritmo.ts` | `volumeTrilha()` (trilha sobe nas pausas: som sem buracos) |
| `akylla/base/kit/boneco3d.ts` | **Kit de cena** do formato história: boneco próprio do canal, multidão, quadros (planta, lousa, calendário) |
| `akylla/base/biblioteca/` | Carro, roda e outras peças 3D reaproveitáveis |
| `akylla/base/ceu.ts`, `agua.ts`, `terreno.ts`, `texturas.ts` | Céu e luz (HDRI + Sky.js), água com reflexo (Water.js), terreno e floresta, e o `useTexturas()` que carrega tudo antes do `<ThreeCanvas>`. Quando usar: `producao/FORMATO-HISTORIA.md`, seção 2 |
| `akylla/base/texturas/` | HDRI de céu nublado (Poly Haven, CC0) e ondas da água (three.js, MIT), com `CREDITOS.md`; entram por `import` (o `.hdr` precisa da regra no `remotion.config.ts`, já posta no Akylla e no Tamanho) |
| `akylla/videos/<slug>/` | Código, roteiro, narração, fontes e sons de cada vídeo |
| `akylla/videos/catalisador-historia/` | **Modelo do formato novo** (copie dele) |
| `akylla/estudos/` | Estudos antigos de nicho, estratégia visual e plano (contexto) |
| `tamanho/` | Projeto do Tamanho de Tudo (usa o `node_modules` e a base do Akylla), trilhas em `trilhas/` |
| `suporte/` | Suporte de TI da Akylla Studio (04/12/2026): dicas para pequenas empresas, mesmo vídeo vertical no Instagram, Facebook e YouTube Shorts; usa o `node_modules` e a base do Akylla; `Fazer video Suporte.bat` |

## Lumi Bloquinhos ("Lumi na Bíblia")

A turma **Lumi, Eloá (7) e Miguel (9)** visita as histórias da Bíblia como turista e só observa. Modelo: EP 14 "O Mar se Abriu!".

| Pasta | O que tem |
| --- | --- |
| `lumi/src/turma/` | Personagens de blocos (`pessoa.ts`, com chapéu, binóculo, barba, véu, cajado) e o visual 3D |
| `lumi/src/epN/`, `lumi/audio/epN/historia.py` | Cena, câmera, tempo e interface; roteiro, vozes, efeitos e letra de cada episódio |
| `lumi/audio/gerar.py` | Vozes e mixagem (corta a música até 3,5 s depois da última palavra) |
| `lumi/audio/ace/` | Louvores aprovados (MP3), letras, `musica.py` e `alinhar.py` |
| `lumi/personagens/`, `lumi/marca/` | Fichas e vozes da turma; logo, banner e capas |
| `lumi/estudos/` | Estudos antigos (nicho, estratégia de 09/11/2026) |

## Instalar

Pelo estúdio: `instalar.ps1` (e `Atualizar estudio.bat` para deixar a pasta igual ao GitHub). Vídeos, áudios mixados e
renders não entram no git (refazem-se pelo código). Entram: louvores da Lumi, vozes dos personagens, trilhas do Tamanho
e os efeitos CC0 da biblioteca.

## Encerrados (só arquivo)

Ficam em `arquivo/` desde 08/12/2026:

- `arquivo/cortes/` (DKS GAMES, cortes de lives de GTA 6, com os `pedido-cortes*.md`): encerrado pelo usuário em 30/11/2026; o código trava na entrada e nada é postado.
- `arquivo/jogos/` (piloto "E se sua vó jogasse videogame?", 26/11/2026): em espera; o foco é só Akylla e Lumi.
