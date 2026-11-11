# Como fazer um vídeo com um único comando

O script `fazer-video.ps1` atualiza o git, lê as políticas e a fila, decide qual vídeo fazer e chama o
Claude Code (no terminal, numa sessão nova) para produzir o vídeo seguindo as políticas. Você não precisa
conversar nem repetir instruções.

## Uma vez só (preparação)

1. O Claude Code de terminal já está instalado (comando `claude`, versão 2.1.321, instalado em 09/11/2026).
2. Abra o PowerShell, rode `claude`, digite `/login`, escolha **"Claude account with subscription"** (não a "Anthropic Console account", que cobra crédito à parte) e entre com a mesma conta do Claude (plano Pro). Feito em 09/11/2026.
   Depois feche com `/exit`. Esse login fica salvo.

## Todo dia

**Jeito mais fácil:** na pasta do estúdio (`Vide_Macker`), dê dois cliques em **`Fazer video Lumi.bat`** ou
**`Fazer video Akylla.bat`**. A janela mostra o andamento e fica aberta no fim.

Importante: é um comando do **PowerShell**, não do Claude. Não digite o comando dentro do `claude` (lá ele não
acha a pasta). Pelo PowerShell, na pasta do estúdio (`Vide_Macker`):

```powershell
.\canal\fazer-video.ps1 lumi       # próximo episódio da Lumi (com os 4 Shorts e a capa)
.\canal\fazer-video.ps1 akylla     # próximo vídeo do Akylla Studio (próximo tema da fila)
```

Opções:

```powershell
.\canal\fazer-video.ps1 lumi -SoDecidir           # só mostra o que seria feito, sem gastar limite
.\canal\fazer-video.ps1 lumi -Data 2026-11-14     # episódio para um dia específico
```

Se o PowerShell bloquear o script, rode uma vez: `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`.

## Vários vídeos em sequência (fila)

`Fila de producao.bat` (ou `.\canal\fila-producao.ps1`) produz, um por vez e sem publicar, o lote combinado em
11/11/2026: Lumi EP 10 a 17 (só o episódio longo, sem Shorts) e Akylla 4 por dia (9h, 13h, 18h, 21h) de 12/11 a 18/11.
Cada vídeo ganha um `.txt` ao lado do MP4 com tema, horário, título e descrição para postar
(Lumi em `renders\`, Akylla em `canal\renders\`). Pode fechar e abrir de novo: ele pula o que já tem `.txt`.
Se o limite de uso acabar, ele espera 30 min e tenta de novo. `-SoListar` mostra o que falta.

## Como ele decide

- **Lumi:** um episódio por dia. O EP 08 saiu em 09/11/2026, então o EP N é do dia 09/11 + (N − 8). O tema segue
  o rodízio das políticas: seg rotina, ter aprender brincando, qua bichos e natureza, qui sentimentos e amizade,
  sex festa e dança, sáb aventura, dom coletânea.
- **Akylla:** o próximo tema da fila (`node scripts/fila.mjs proximo`), já ordenada pelo nicho (carro, casa, teste).
  Para trocar a ordem (por exemplo, o vencedor da enquete), peça ao Claude ou edite `temas/temas.json`.

## O que acontece

1. `git pull` do repositório do canal.
2. Leitura das políticas (`POLITICAS.md` do Akylla ou `lumi/POLITICAS.md`).
3. O Claude Code produz: roteiro, voz, música (Lumi), cena 3D, conferência dos quadros, render e volume.
4. Registra no painel (etapa **revisao**, com título e descrição) e faz commit e push.
5. Tudo o que ele fez fica num log em `logs\` (data, hora e canal).

Leva de 30 minutos a 2 horas; o computador precisa ficar ligado.

## Depois

- Confira o vídeo em `renders\` e no painel (`Abrir painel.bat`).
- **Publicar:** o script não publica (no terminal ele não tem o Chrome com a extensão). Peça no app do Claude
  ("posta o EP 10 da Lumi") ou poste você mesmo com o título e a descrição do painel.

## Limites

- O script usa o mesmo plano do Claude. Como cada vídeo começa numa sessão nova e curta, gasta bem menos do que
  fazer tudo numa conversa longa.
- Se o limite acabar no meio, ele para e avisa no log. Rode de novo depois que o limite renovar.
- Ideias novas continuam indo para as políticas (peça no app: "registre nas políticas: ...").
