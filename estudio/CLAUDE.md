# Estúdio de vídeo (custo zero)

Estúdio para criar vídeos e imagens de apresentação (projeto pessoal, igreja, vendas, institucional).
Tudo roda localmente. O usuário fala português; responda em PT-BR.

## Regra nº 1: custo zero

Nunca use nada pago ou que exija conta/chave de API, mesmo que uma skill sugira:

- `hyperframes cloud`, `publish`, `templates` (Pro), `billing`, `auth login`, `lambda`/`cloudrun`
- voz HeyGen (`heygen-tts`, `heygen-voice`) ou Gemini TTS da skill `/media-use`
- `snapshot --describe` (Gemini), `locate auto` (Gemini)
- skill `watch` (claude-video, MIT) com motor Gemini ou fallback Groq/OpenAI: ela fica em `WATCH_ENGINE=local` e
  `WATCH_WHISPER_BACKEND=none` (`~/.config/watch/.env`); vídeo sem legenda se transcreve com `legendas/legendar.py`
- ElevenLabs, OpenAI/Groq Whisper API

Use no lugar: `voz/falar.py` (Piper), `legendas/legendar.py` (faster-whisper), render local.
Telemetria do HyperFrames está desligada (`npx hyperframes telemetry disable`); mantenha assim.

## Regra nº 2: voz e imagem de pessoas reais

Só clone a voz ou faça boneco de alguém com autorização dessa pessoa, confirmada pelo usuário.
Autorizações: Pr. Giorge (AD Olinda), 04/11/2026, voz + boneco. Licença XTTS-v2 (CPML, uso não
comercial) aceita pelo usuário em 04/11/2026: não usar a voz clonada em anúncio pago ou venda.

## Ferramentas

| Etapa | Comando (rodar a partir desta pasta) |
| --- | --- |
| Narração | `voz/.venv/Scripts/python voz/falar.py ROTEIRO.txt SAIDA.wav --voz faber --velocidade 0.92 --pausa 0.55` |
| Tempos por palavra | `legendas/.venv/Scripts/python legendas/legendar.py NARRACAO.wav assets/transcript.json --roteiro ROTEIRO.txt` |
| Cena de legendas | `python -I legendas/gerar_html.py assets/transcript.json compositions/legendas.html --roteiro ROTEIRO.txt --offset <data-start do audio> --duracao <duração do vídeo>` |
| **Voz natural (padrão)** | `voz/.venv/Scripts/python voz/falar_natural.py NARRACAO.txt assets/narracao.wav --voz antonio\|francisca\|thalita --velocidade +8%` (gera também `assets/transcript.json`; sem pontos finais nas linhas) |
| **Personagem em imagem → marionete** | `voz/.venv/Scripts/python voz/recortar.py ficha.png pasta nome=x0,y0,x1,y1 ...` e depois `python -I voz/marionete.py poses.json assets/narracao.wav compositions/boneco.html --offset <audio> --duracao <video>` |
| Voz clonada (só com autorização) | `COQUI_TOS_AGREED=1 %LOCALAPPDATA%/estudio-video/voz-clone-venv/Scripts/python.exe voz-clone/clonar.py NARRACAO.txt SAIDA.wav --ref voz-clone/referencias/giorge_*.wav` |
| Boca do boneco | `python -I voz/boca.py NARRACAO.wav compositions/boneco.html --offset <data-start do audio>` |
| Novo vídeo | `cd projetos && npx --prefix ../estudio hyperframes init NOME --example blank --resolution portrait --skip-skills --skip-transcribe --non-interactive` |
| Verificar | `cd projetos/NOME && npx --prefix ../../estudio hyperframes check --json` |
| Fotos de conferência | `... hyperframes snapshot --at 1,3,5 --no-end --output <pasta temporária>` |
| Renderizar | `... hyperframes render --fps 30 --quality delivery -o ../../renders/NOME.mp4` |
| Efeitos sonoros reais (CC0) | skill `sons-openverse`: `cd canal && python scripts/sons_openverse.py buscar "whoosh"` / `baixar ID --nome x`; na mixagem `Mix.amostra()` e `Mix.fundo()` (créditos em `canal/sons/biblioteca/creditos.json`) |
| Assistir vídeo de referência | skill `watch`: `python .claude/skills/watch/scripts/watch.py URL-ou-arquivo --out-dir <pasta temporária>` (quadros + legendas, tudo local) |

- Vozes PT-BR instaladas: `faber`, `cadu`, `jeff` (masculinas). Amostras em `voz/amostras/`.
- CLI do HyperFrames fixada em 0.9.12 dentro de `estudio/` (use `npx --prefix .../estudio`).
- Skills do projeto em `.claude/skills/`: hyperframes, hyperframes-cli, hyperframes-registry, media-use, slideshow, canvas-design, theme-factory, algorithmic-art.
- Sem GPU NVIDIA: Whisper e Piper rodam na CPU (ok para vídeos curtos; use `--modelo small`).

## Personagem com movimento natural (LivePortrait) — o método preferido

Rosto/boca/cabeça naturais copiados de um vídeo real de alguém falando (o "vídeo-guia").
O usuário autorizou rodar o LivePortrait (código do GitHub KwaiVGI) em 04/11/2026.

1. Origem: personagem até a cintura, ampliado 2x, sobre verde `#00B140` (PNG). Ex.: `lp-trabalho/origem.png`.
2. Guia: trechos do vídeo da pessoa (com áudio) juntos com `ffmpeg trim/concat`, 25 fps.
3. Animar (CPU ≈ 10 s por quadro → 11 s de vídeo ≈ 45 min; rodar em segundo plano):
   `cd %LOCALAPPDATA%/estudio-video/liveportrait && PYTHONUTF8=1 ../lp-venv/Scripts/python.exe inference.py
   -s origem.png -d guia.mp4 -o saida --flag_force_cpu --no-flag_use_half_precision --flag_crop_driving_video`
   (sem PYTHONUTF8=1 ele quebra no fim tentando imprimir um emoji.)
4. Tirar o verde e segurar o último quadro: `ffmpeg -i saida.mp4 -vf "tpad=stop_mode=clone:stop_duration=N,
   chromakey=0x00B140:0.13:0.06,despill=type=green,format=yuva420p" -c:v libvpx-vp9 -b:v 0 -crf 24 -an personagem.webm`
5. Usar como `<video muted>` (ver `projetos/culto-quarta-live/compositions/personagem.html`) e a voz real
   do guia como `<audio>` (`afftdn` + `loudnorm`). Legendas: `legendar.py` na voz + `gerar_html.py --roteiro`.
- Só anima rosto e cabeça; mãos e corpo ficam como na imagem (há respiração leve via GSAP).
- Licença: código MIT; detector de rosto InsightFace só para uso não comercial.

## Remotion (alternativa ao HyperFrames)

Projetos em `remotion/` (skills oficiais `remotion-*` em `.claude/skills/`). Render: `npx remotion render <Id> saida.mp4 --codec=h264 --crf=18`;
conferência: `npx remotion still <Id> q.png --frame=N`. Grátis para pessoa física, igreja e empresa de até 3 pessoas.
- `remotion/akylla-campanha`: campanha da Akylla Studio (empresa do próprio usuário, Joás), 9:16, 34 s.
  Marca: fundo `#0b0d12`, degradê `#8b3dff → #3b6bff → #12d6ff`, Space Grotesk + Inter, WhatsApp (62) 99165-7619.
- Emojis complexos (🗣️) saem apagados no Chrome do Remotion: use SVG próprio. Em legendas com palavra em
  destaque, dê `margin` às palavras (o `scale` cobre o espaço). Números que contam devem chegar ao valor junto da fala.

- `remotion/ad-olinda-familia`: Culto da Família (AD Olinda), estilo cinematográfico; `src/efeitos.tsx` tem
  efeitos reaproveitáveis (foto com Ken Burns, raios, partículas, vazamento de luz nos cortes, granulado,
  palavras surgindo do desfoque, letras caindo 3D, reflexo no texto, marca-texto, polaroid, placar).
- `remotion/motor-por-dentro`: motor em 3D (Three.js via `@remotion/three`), 2min42; todo o movimento deriva de `theta(t)` em `src/cinematica.ts`.
  Render com `--gl=angle` (uns 8 min na CPU). Sons sintetizados em `sons/sintetizar.py`, sincronizados pelo mesmo ângulo.
- `remotion/historia-mentira`: demo de história com bonecos 2D planos (formato "E se você...?", narração em 2ª pessoa,
  referência: tutorial @ia.sobral, sem IA paga). `src/arte.tsx` tem o `Boneco` reaproveitável (Teo, Bia, Rui: altura,
  braços, caminhada, expressões) e cenários; sons em `sons/sintetizar.py` (CC0 + apito sintetizado), trilha em `sons/trilha.py` (ACE-Step).
- Fotos grátis: Unsplash (`?license=free`, baixar `images.unsplash.com/photo-ID?w=1080&h=1920&fit=crop`);
  trilha: Pixabay Music (licença Pixabay). Registre autor/licença no código.
- Dueto de vozes: linhas do roteiro começando com `[francisca]` / `[antonio]` no `falar_natural.py`.
- Granulado de filme deixa o MP4 pesado (~45 MB/42 s): gere também versão WhatsApp com `-crf 27 -maxrate 2.2M`.

## Canal infantil Lumi Bloquinhos

`canal/lumi`: Lumi (ep. 1), o sapinho Bubu (ep. 2) e a tartaruga Tuca (ep. 3) em mundo de blocos, 16:9, original (nada do Minecraft: nome, personagens ou texturas). Composições `Lumi`, `LumiBubu`, `LumiTuca`, `CapaEp1`, `CapaEp2`, `CapaEp3`, `Banner`, `Logo`, `LogoNome`. Não publicar sem pedido do usuário. O time cresce um personagem por episódio.
- Canto: ACE-Step 1.5 (acestep.cpp), autorizado pelo usuário em 07/11/2026 e compilado em `%LOCALAPPDATA%\estudio-video\acestep`. Músicas: `python -I audio/ace/musicas.py` (5 min cada na CPU, mesma descrição e semente para a voz não mudar); depois `legendas/.venv/Scripts/python audio/ace/alinhar.py` e `voz/.venv/Scripts/python audio/gerar.py [ep2]`. Nome difícil ajuda com acento na letra ("Búbu"). Não afinar voz falada: ele reprovou por distorção.
- `bash folha.sh NOME seg1 seg2 ...` (com `COMP=` e `REBUILD=1`) faz folha de contato. Render: uns 18 min por episódio.

## Concat (editor de vídeo local)

v0.2.8 instalada com autorização do usuário em 05/11/2026 (setup sem assinatura; SHA-256 conferido com o GitHub).
O registro como servidor MCP (`concat.exe --mcp`) depende de o usuário rodar `claude mcp add`; sem isso, fale com ele
por um cliente JSON-RPC via stdio. No estilo das legendas, defina o tamanho: o padrão cobre boa parte do quadro 9:16. Use para vídeo gravado: cortar, legendar, tirar fundo, limpar áudio.
Animação do zero continua no Remotion. Projetos e exportações em `edicao/`; MP4 final vai para `renders/`.
Edições ficam na memória até `project_save`, e cada processo novo começa do que foi salvo. Só escreve dentro de `C:\Users\jsantana`.
Clonagem de voz só com autorização da pessoa. Licença AGPL-3.0: não distribuir versão modificada sem o código-fonte.

## Vídeo com um comando

`.\canal\fazer-video.ps1 lumi|akylla` (guia em `canal/COMO-USAR.md`): atualiza o git, lê as políticas e a fila, decide o
vídeo e chama o Claude Code de terminal (`claude -p`, instalado via npm em 09/11/2026) numa sessão nova. Deixa o vídeo
em `revisao` no painel, sem publicar. `-SoDecidir` mostra a escolha sem gastar limite. Logs em `logs\`.
`Fazer video Akylla.bat` / `Fazer video Lumi.bat` (13/11/2026): pergunta quantos vídeos, faz um por vez, retoma o que ficou pela metade,
modelo `sonnet` (config em `canal/producao/config.json`); o usuário posta sozinho pelo `.txt` completo ao lado do MP4.

## Painel de vídeos

`Abrir painel.bat` (ou `node painel/servidor.mjs`) abre http://127.0.0.1:4173. O foco do estúdio são vídeos para
as empresas do usuário e para os clientes de TI dele. **Ao criar um vídeo, registre-o em `painel/dados.json`**
e atualize `etapa` (ideia, roteiro, producao, revisao, aprovado, publicado) enquanto avança: o painel atualiza
sozinho a cada 5 s. Caminhos de `arquivos` são relativos a `renders/`; `roteiro` é relativo à raiz do estúdio.
Vídeo pronto entra em `revisao`; só o usuário move para `aprovado`/`publicado`.
Exceção autorizada pelo usuário em 06/11/2026: vídeos do canal "como funciona por dentro" (Akylla Studio) feitos a partir de um tema que ele passar são publicados direto, sem aprovação, e vão para `publicado`.
Antes de publicar, conferir quadros, áudio e o canal ativo no navegador (o Chrome dele tem outros canais). Isso não vale para outros vídeos do estúdio.
Sistema desse canal: pasta `canal/` (repositório privado próprio, fora do Git do estúdio) e skill `canal-por-dentro`. Fila de temas em `canal/temas/temas.json`, 2 vídeos por dia agendados às 7h e 19h no YouTube e TikTok (Kwai fora do plano). Nada de voz ou imagem de terceiros nesse repositório.

## Preferências do usuário

- Voz: prefere a neural natural do Edge (`falar_natural.py`, mesma do Akylla Shop). Piper e a voz clonada
  (XTTS) soaram robóticas para ele. O serviço do Edge é grátis mas não oficial: se cair, avise e use o Piper.
- Personagem precisa ter movimento de verdade (boca, cabeça, respiração), não só trocar de pose.
  `marionete.py` recorta corpo/cabeça/queixo da própria imagem; medidas de cada pose ficam no `poses.json`
  (corte do queixo só na largura da boca, descendo em diagonal pela barba, para esconder a emenda).

## Armadilhas conhecidas

- O caminho tem "Ç" (OneDrive). O espeak-ng do Piper não abre caminhos com acentos; `falar.py`
  copia os dados dele para `%LOCALAPPDATA%\estudio-video\`. Não chame `python -m piper` direto.
- Clonador de voz: venv Python 3.12 em `%LOCALAPPDATA%\estudio-video\voz-clone-venv` (torch fixo em 2.8:
  o 2.9 exige torchcodec, que precisa do FFmpeg "shared" no Windows; `six` instalado à parte).
- Boneco do Pr. Giorge: `projetos/culto-quarta-pastor/compositions/boneco.html` (SVG com ids para animar).
- Whisper com `--roteiro` como dica pode entrar em loop repetindo frases: transcreva sem dica e
  passe o roteiro só ao `gerar_html.py` (ele alinha por semelhança).
- `av` precisa ser `<17` para o faster-whisper 1.2.1 (ver `legendas/requirements.txt`).
- GSAP não resolve `var(--x)` em tweens de cor: use cores fixas (o gerador de legendas já faz isso).
- Vertical 9:16: texto só entre y=168 e y=1330; legendas em ~1250; nada abaixo de 28 px.
- O primeiro quadro é a miniatura: título já visível em t=0.

## Referência de estilo

`projetos/demo/` é o modelo "planta baixa" (fundo azul com grade, Oswald + Inter, amarelo #f6c445,
cabeçalho PASSO N, ilustrações em CSS). Copie a pasta para começar um vídeo novo no mesmo estilo.
