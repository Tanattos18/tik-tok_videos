# Como produzir os vídeos (você posta)

Na pasta do estúdio (`Vide_Macker`), dê dois cliques em:

- **`Fazer video Akylla.bat`**: vídeos do Akylla Studio (9:16), o próximo tema da fila.
- **`Fazer video Lumi.bat`**: episódios da Lumi Bloquinhos (16:9, sem Shorts), o próximo dia do rodízio.

Ele pergunta **quantos vídeos** fazer e produz **um por vez**. Nada é publicado.

## Onde ficam os vídeos

| Canal | Pasta | Arquivos |
| --- | --- | --- |
| Akylla | `canal\renders\` | `TEMA.mp4` + `TEMA.txt` |
| Lumi | `renders\` | `lumi-epNN-nome.mp4` + `.txt` (capa em `renders\canal-lumi-bloquinhos\capa-epNN.jpg`) |

O `.txt` tem tudo para postar: data e hora sugeridas, título, descrição, tags, legenda do TikTok,
texto do Facebook, cada configuração das redes e um checklist. Os modelos estão em `canal\producao\`.

## O que ele faz sozinho

1. `git pull` antes de cada vídeo (o que estiver no git vale na hora).
2. **Retoma** o que ficou pela metade (tema "produzindo" sem MP4, ou episódio começado sem MP4).
3. Escolhe o **próximo horário livre**: Akylla 9h, 13h, 18h e 21h depois do último já marcado; Lumi pelo dia do episódio.
4. Chama o Claude Code numa sessão nova e curta, com as regras de economia.
5. Se o **limite do plano** acabar, espera 30 min e continua. Pode fechar a janela e abrir depois: ele retoma.

## O que fica no git (para mudar o comportamento)

| Arquivo | Para quê |
| --- | --- |
| `canal\producao\config.json` | modelo (`sonnet` ou `opus`), horários, tentativas |
| `canal\producao\regras-comuns.md` | regras de economia de limite |
| `canal\producao\pedido-akylla.md`, `pedido-lumi.md` | o pedido mandado ao Claude |
| `canal\producao\modelo-postagem-*.txt` | o formato do `.txt` de postagem |
| `canal\POLITICAS.md`, `canal\lumi\POLITICAS.md` | as regras de cada canal |

## Gastar menos limite

- O modelo padrão é **Sonnet**, que gasta bem menos do plano que o Opus. Se a qualidade cair, troque em `config.json`.
- Cada vídeo é uma sessão nova e curta: não use uma conversa longa no app para produzir.
- Postar pelo navegador gastava muito (cada tela é uma imagem): agora você posta pelo `.txt`.

## Opções pelo PowerShell

```powershell
.\canal\fazer-video.ps1 akylla -Quantidade 4      # 4 vídeos seguidos
.\canal\fazer-video.ps1 akylla -Slug airbag       # um tema específico
.\canal\fazer-video.ps1 lumi -Ep 13               # um episódio específico
.\canal\fazer-video.ps1 lumi -SoDecidir           # só mostra o que faria, sem gastar limite
```

Logs em `logs\`. Login do Claude Code: rode `claude`, `/login`, "Claude account with subscription" (uma vez só).

## Em outro computador

O git do canal também guarda o estúdio (pasta `canal\estudio\`): scripts de voz e legendas, painel, skills do Claude,
CLAUDE.md, os `.bat` e as listas de dependências.

1. Instale (grátis): Git, Node, Python 3.14 e ffmpeg (ex.: `winget install Git.Git OpenJS.NodeJS Python.Python.3.14 Gyan.FFmpeg`).
2. Crie a pasta do estúdio e clone o canal dentro dela, com o nome `canal`:
   `git clone https://github.com/Tanattos18/tik-tok_videos canal`
3. Rode `.\canal\estudio-sync.ps1 -Instalar`: ele monta o estúdio, cria os ambientes Python, faz o `npm install`
   e instala o Claude Code. No fim ele lista o que falta à mão: login do Claude (`claude` e `/login`), o ACE-Step
   (músicas da Lumi) e, se for usar, as vozes do Piper.

Quando mudar algo do estúdio nesta máquina (vozes, painel, skills), rode `.\canal\estudio-sync.ps1 -Salvar` e faça commit.
