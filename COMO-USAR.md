# Como produzir os vídeos (você posta)

Na pasta do estúdio (`Vide_Macker`), dê dois cliques em:

- **`Fazer video Akylla.bat`**: vídeos do Akylla Studio (9:16), o próximo tema da fila.
- **`Fazer video Lumi.bat`**: episódios da Lumi Bloquinhos, série "Lumi na Bíblia" (16:9), a próxima história da fila.
- **`Fazer video Tamanho.bat`**: vídeos do Tamanho de Tudo (9:16, postados no Akylla), o próximo tema da fila.
- **`Agente diario.bat`**: o agente que faz tudo sozinho toda noite (A = agendar, R = rodar agora, V = ver o plano, S = status, D = desligar). O plano (canais, quantos, dias, hora) fica em `canais\producao\config.json`, campo `agente`; o relatório sai em `logs\agente-DATA.txt` e abre sozinho de manhã. Ele também posta no **YouTube do Akylla** na data do `.txt` (Y = autorizar uma vez, T = testar; configuração em `canais\producao\POSTAGEM-YOUTUBE.md`). TikTok continua com você.
- **`Atualizar estudio.bat`**: deixa a pasta igual ao GitHub (rode antes de produzir em outro notebook).

Akylla e Tamanho seguem o formato "história com gente" (`canais\producao\FORMATO-HISTORIA.md`).

Ele pergunta **quantos vídeos** fazer e produz **um por vez**. Nada é publicado.

## Onde ficam os vídeos

| Canal | Pasta | Arquivos |
| --- | --- | --- |
| Akylla | `videos-prontos\akylla\` | `TEMA.mp4` + `TEMA.txt` |
| Tamanho | `videos-prontos\tamanho\` | `TEMA.mp4` + `TEMA.txt` |
| Lumi | `videos-prontos\lumi\` | `lumi-epNN-nome.mp4` + `.txt` (capa em `videos-prontos\lumi\capa-epNN.jpg`) |

O `.txt` tem tudo para postar: data e hora sugeridas, título, descrição, tags, legenda do TikTok,
cada configuração do YouTube e do TikTok e um checklist (sem Facebook desde 16/11/2026). Vídeo já postado: apague o MP4, o `.txt` e a capa (o git acompanha). Os modelos estão em `canais\producao\`.

## O que ele faz sozinho

1. `git pull` antes de cada vídeo (o que estiver no git vale na hora).
2. **Retoma** o que ficou pela metade e decide pelo **status da fila no git** (nunca pelo MP4, que você apaga depois de postar).
3. Escolhe o **próximo horário livre**: Akylla 9h, 13h, 18h e 21h depois do último já marcado; Lumi pelo dia do episódio.
4. Chama o Claude Code numa sessão nova e curta, com as regras de economia.
5. Se o **limite do plano** acabar, espera 30 min e continua. Pode fechar a janela e abrir depois: ele retoma.

## O que fica no git (para mudar o comportamento)

| Arquivo | Para quê |
| --- | --- |
| `canais\producao\config.json` | modelo (`sonnet` ou `opus`), horários, tentativas |
| `canais\producao\regras-comuns.md` | regras de economia de limite |
| `canais\producao\pedido-*.md` | o pedido mandado ao Claude |
| `canais\producao\FORMATO-HISTORIA.md` | o formato dos vídeos do Akylla e do Tamanho |
| `canais\producao\modelo-postagem-*.txt` | o formato do `.txt` de postagem |
| `canais\akylla\POLITICAS.md`, `canais\tamanho\POLITICAS.md`, `canais\lumi\POLITICAS.md` | as regras de cada canal |

## Gastar menos limite

- O modelo padrão é **Sonnet**, que gasta bem menos do plano que o Opus. Se a qualidade cair, troque em `config.json`.
- Cada vídeo é uma sessão nova e curta: não use uma conversa longa no app para produzir.
- Postar pelo navegador gastava muito (cada tela é uma imagem): agora você posta pelo `.txt`.

## Opções pelo PowerShell

```powershell
.\canais\fazer-video.ps1 akylla -Quantidade 4      # 4 vídeos seguidos
.\canais\fazer-video.ps1 akylla -Slug airbag       # um tema específico
.\canais\fazer-video.ps1 lumi -Ep 13               # um episódio específico
.\canais\fazer-video.ps1 lumi -SoDecidir           # só mostra o que faria, sem gastar limite
```

Logs em `logs\`. Login do Claude Code: rode `claude`, `/login`, "Claude account with subscription" (uma vez só).

## Em outro computador

O estúdio inteiro (voz, legendas, painel, skills, projetos, os `.bat` e o `instalar.ps1`) está no repositório
`Tanattos18/estudio-video`. Clone ele e rode `.\instalar.ps1 -Musica`: o instalador clona este repositório dos canais
em `canais\` e instala o resto. Para atualizar uma pasta que já existe: `Atualizar estudio.bat`. Passo a passo no README do estúdio.
