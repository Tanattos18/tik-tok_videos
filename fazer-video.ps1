<#
  Faz o próximo vídeo de um canal com um único comando.

    .\canal\fazer-video.ps1 lumi              episódio da Lumi do próximo dia (tema pelo rodízio da semana)
    .\canal\fazer-video.ps1 akylla            próximo tema da fila do Akylla Studio
    .\canal\fazer-video.ps1 lumi -Data 2026-11-12    episódio de um dia específico
    .\canal\fazer-video.ps1 lumi -SemShorts          só o episódio longo (sem os 4 Shorts)
    .\canal\fazer-video.ps1 akylla -Data 2026-11-13 -Hora 18     vídeo para um horário de postagem
    .\canal\fazer-video.ps1 akylla -Slug airbag -Data 2026-11-12 -Hora 18   produz um tema escolhido (ou termina um interrompido)
    .\canal\fazer-video.ps1 akylla -Txt turbo        só escreve o .txt de postagem de um vídeo já renderizado
    .\canal\fazer-video.ps1 akylla -SoDecidir        só mostra o que seria feito, sem gastar limite

  O que ele faz: atualiza o git do canal, lê as políticas e a fila, decide o vídeo e chama o Claude Code
  (modo automático, sessão nova) para produzir seguindo as políticas. O vídeo pronto fica em renders\ com um
  .txt ao lado (tema, horário, título e descrição para postar) e no painel; a publicação continua com você.
  Tudo fica registrado em logs\. Requisitos: Claude Code instalado (comando `claude`) e login feito uma vez.
  Para vários vídeos em sequência, use fila-producao.ps1.
#>
param(
  [Parameter(Mandatory = $true, Position = 0)][ValidateSet('lumi', 'akylla')][string]$Canal,
  [Nullable[datetime]]$Data = $null,
  [int]$Hora = 9,
  [int]$Ep = 0,
  [string]$Txt = '',
  [string]$Slug = '',
  [switch]$SemShorts,
  [switch]$SoDecidir
)
$ErrorActionPreference = 'Stop'
$raiz = Split-Path $PSScriptRoot -Parent  # pasta do estúdio (este script fica em canal\)
Set-Location $raiz
[Console]::OutputEncoding = [Text.Encoding]::UTF8
# Variáveis de outra sessão do Claude atrapalham o login do plano: limpa antes de chamar o claude
Get-ChildItem env: | Where-Object { $_.Name -match '^(ANTHROPIC|CLAUDE)' } | ForEach-Object { Remove-Item ("env:" + $_.Name) -ErrorAction SilentlyContinue }

function Passo($t) { Write-Host "`n== $t" -ForegroundColor Cyan }
$semana = @{ Monday = 'segunda-feira'; Tuesday = 'terça-feira'; Wednesday = 'quarta-feira'; Thursday = 'quinta-feira'; Friday = 'sexta-feira'; Saturday = 'sábado'; Sunday = 'domingo' }
$ace = Join-Path $env:LOCALAPPDATA 'estudio-video\acestep'

# 1. Atualiza o repositório do canal
Passo 'Atualizando o git do canal'
git -C canal pull --ff-only 2>&1 | Out-Host

# 2. Lê as políticas (o Claude lê de novo por inteiro; aqui é só para conferir que existem)
$pol = if ($Canal -eq 'lumi') { 'canal\lumi\POLITICAS.md' } else { 'canal\POLITICAS.md' }
if (-not (Test-Path $pol)) { throw "Políticas não encontradas: $pol" }
Passo "Políticas: $pol"

# 3. Decide o vídeo
if (-not $Data -and $Canal -eq 'akylla') { $Data = (Get-Date).Date.AddDays(1) }
if ($Canal -eq 'lumi') {
  $rodizio = @{ Monday = 'rotina'; Tuesday = 'aprender brincando'; Wednesday = 'bichos e natureza'; Thursday = 'sentimentos e amizade'; Friday = 'festa e dança'; Saturday = 'aventura'; Sunday = 'coletânea dos Shorts da semana' }
  $eps = Get-ChildItem canal\lumi\src -Directory | Where-Object { $_.Name -match '^ep(\d+)$' } | ForEach-Object { [int]($_.Name.Substring(2)) }
  if ($Ep -le 0) { $Ep = ($eps | Measure-Object -Maximum).Maximum + 1 }
  $anterior = ($eps | Where-Object { $_ -lt $Ep } | Measure-Object -Maximum).Maximum
  # Um episódio por dia: o EP 08 saiu em 09/11/2026, então o EP N sai em 09/11 + (N - 8) dias
  if (-not $Data) { $Data = ([datetime]'2026-11-09').AddDays($Ep - 8) }
  $dia = $Data.ToString('dd/MM/yyyy')
  $nomeDia = $semana[$Data.DayOfWeek.ToString()]
  $pilar = $rodizio[$Data.DayOfWeek.ToString()]
  if ($SemShorts -and $pilar -like 'coletânea*') { $pilar = 'aventura em família (domingo, episódio novo em vez de coletânea)' }
  $nn = '{0:D2}' -f $Ep
  $decisao = "Lumi EP $Ep para $dia (pilar: $pilar)" + $(if ($SemShorts) { ', sem Shorts' } else { '' })
  $shorts = if ($SemShorts) { 'NÃO faça os Shorts desta vez (pedido do usuário em 11/11/2026): só o episódio longo 16:9 e a capa' } else { 'e os 4 Shorts' }
  $aviso = if ($SemShorts) { "REGRA DESTA RODADA, ACIMA DA SKILL E DAS POLÍTICAS: não crie, não renderize e não liste Shorts (o usuário pediu só o episódio longo). Escreva tudo em português.`n" } else { '' }
  $pedido = $aviso + @"
Use a skill lumi-bloquinhos. Antes de tudo rode, a partir de canal/: node scripts/politicas.mjs --lumi
e siga as políticas à risca. Produza o EP $Ep da Lumi Bloquinhos para $dia ($nomeDia), pilar "$pilar":
escolha um tema original desse pilar que ainda não foi feito (confira os episódios anteriores em canal/lumi/audio/ep*/historia.py),
copie o modelo do episódio anterior (src/ep$anterior e audio/ep$anterior), escreva roteiro, música, vozes, cena e capa; $shorts.
Se já existir algo do EP $Ep (por exemplo canal/lumi/audio/ep$Ep ou uma letra nova em canal/lumi/audio/ace), continue de onde parou.
O ACE-Step (música) ESTÁ instalado e compilado em $ace (build\ace-synth.exe e models\*.gguf): use canal/lumi/audio/ace/musica.py
normalmente; não reinstale nem recompile nada. Confira os quadros (folha de contato) e corrija antes de renderizar.
Renderize em renders/lumi-ep$nn-SLUG.mp4 (pasta renders do estúdio) e normalize o áudio em -14 LUFS.
Ao lado do MP4, crie renders/lumi-ep$nn-SLUG.txt (UTF-8) para o usuário postar depois, com: CANAL (Lumi Bloquinhos, YouTube),
VÍDEO (arquivo e duração), CAPA (arquivo), TEMA e pilar, POSTAR EM: $nomeDia $dia às 14h30, TÍTULO,
DESCRIÇÃO com capítulos (00:00 ...) e as palavras em inglês do episódio, TAGS e a CONFIGURAÇÃO do YouTube das políticas (seção 7).
NÃO publique nem agende: registre no painel (node painel/registrar.mjs) com etapa "revisao", título, descrição com capítulos e os arquivos,
e faça commit e push no repositório canal. No fim, escreva um resumo curto do que foi feito e do que ficou pendente.
"@
} else {
  $dia = $Data.ToString('dd/MM/yyyy')
  $quando = '{0} {1} às {2:D2}h (Brasília)' -f $semana[$Data.DayOfWeek.ToString()], $dia, $Hora
  $modeloTxt = @"
Crie canal/renders/SLUG.txt (UTF-8) para o usuário postar depois, no mesmo formato de canal/renders/chuveiro-eletrico.txt:
CANAL, VÍDEO (arquivo e duração), TEMA, POSTAR EM: $quando, mesmo horário nas três redes; TÍTULO; DESCRIÇÃO (pergunta do gancho +
"Entre em ... e veja o que acontece lá dentro." + hashtags das políticas); LEGENDA do TikTok; CONFIGURAÇÃO do YouTube.
"@
  if ($Txt) {
    $decisao = "Akylla Studio: só o .txt de postagem de '$Txt' ($quando)"
    $pedido = @"
O vídeo do Akylla Studio canal/renders/$Txt.mp4 foi produzido por outra sessão. Não refaça o vídeo.
$($modeloTxt -replace 'SLUG', $Txt)
Use canal/videos/$Txt/narracao.txt, o roteiro e o painel (painel/dados.json) para o título e a descrição.
Se o MP4 não existir, termine a produção desse tema seguindo canal/PROCESSO.md e as políticas (node scripts/politicas.mjs,
a partir de canal/), sem publicar, e registre no painel com etapa "revisao". Faça commit e push no repositório canal.
"@
  } else {
    if ($Slug) {
      $lista = Get-Content canal\temas\temas.json -Raw -Encoding UTF8 | ConvertFrom-Json
      $tema = $lista | Where-Object { $_.slug -eq $Slug } | Select-Object -First 1
      if (-not $tema) { throw "Tema não encontrado na fila: $Slug" }
    } else {
      $prox = node canal\scripts\fila.mjs proximo | ConvertFrom-Json
      $tema = $prox.tema
    }
    $decisao = "Akylla Studio: $($tema.slug) - $($tema.titulo) ($($tema.categoria)), para $quando"
    $pedido = @"
Use a skill canal-por-dentro. Antes de tudo rode, a partir de canal/: node scripts/politicas.mjs
e siga as políticas à risca (nicho, visual 3D completo, tela limpa, som). Produza o vídeo do tema "$($tema.slug)":
$($tema.titulo). Ângulo: $($tema.angulo). Siga canal/PROCESSO.md até o render e a conferência (folha de quadros, duração, -14 LUFS).
NÃO publique nem agende: deixe o MP4 em canal/renders/, registre no painel (node painel/registrar.mjs) com etapa "revisao",
título e descrição prontos, e marque o tema como "produzindo" na fila logo no começo.
Se canal/videos/$($tema.slug) já existir (produção interrompida), continue de onde parou. O vídeo só está pronto quando canal/renders/$($tema.slug).mp4 existir e for conferido.
$($modeloTxt -replace 'SLUG', $tema.slug)
Faça commit e push no repositório canal. No fim, escreva um resumo curto do que foi feito e do que ficou pendente.
"@
  }
}
Passo "Vídeo escolhido: $decisao"
if ($SoDecidir) { Write-Host "`n$pedido"; return }

# 4. Chama o Claude Code numa sessão nova, sem conversa
$claude = Get-Command claude -ErrorAction SilentlyContinue
if (-not $claude) { throw 'Claude Code não encontrado. Instale com: npm install -g @anthropic-ai/claude-code' }
New-Item -ItemType Directory -Force logs | Out-Null
$log = "logs\{0}-{1}.txt" -f (Get-Date -Format 'yyyy-MM-dd-HHmm'), $Canal
Passo "Produzindo com o Claude Code (pode levar de 30 min a 2 h). Log: $log"
$inicio = Get-Date
& claude -p $pedido --allowedTools 'Bash,PowerShell,Read,Write,Edit,Glob,Grep,Skill' --output-format text 2>&1 | Tee-Object -FilePath $log
$codigo = $LASTEXITCODE

# 5. Resultado
$min = [int]((Get-Date) - $inicio).TotalMinutes
if ($codigo -eq 0) {
  Passo "Pronto em $min min. Confira o painel (Abrir painel.bat) e o vídeo em renders\."
} else {
  Passo "O Claude parou com erro (código $codigo) depois de $min min. Se for limite de uso, rode de novo depois que ele renovar. Detalhes em $log."
}
exit $codigo
