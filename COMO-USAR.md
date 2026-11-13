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

Os dois .bat também estão no git em `canal\atalhos\`. Copie-os para a pasta do estúdio (ao lado da pasta `canal`) ou rode direto de `canal\atalhos` (eles acham o `fazer-video.ps1` nos dois lugares).
Atenção: o git do canal tem o sistema (pedidos, políticas, fila, código dos vídeos), mas não as ferramentas pesadas da máquina: Node, ffmpeg, Python com as vozes (`voz\`), legendas (`legendas\`), o ACE-Step da Lumi (`%LOCALAPPDATA%\estudio-video\acestep`) e o Claude Code (`npm install -g @anthropic-ai/claude-code` + `/login`). Num computador novo, elas precisam ser instaladas antes.
