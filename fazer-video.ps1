<#
  Faz o próximo vídeo de um canal com um único comando.

    .\canal\fazer-video.ps1 lumi              episódio da Lumi do próximo dia (tema pelo rodízio da semana)
    .\canal\fazer-video.ps1 akylla            próximo tema da fila do Akylla Studio
    .\canal\fazer-video.ps1 lumi -Data 2026-11-12    episódio de um dia específico
    .\canal\fazer-video.ps1 akylla -SoDecidir        só mostra o que seria feito, sem gastar limite

  O que ele faz: atualiza o git do canal, lê as políticas e a fila, decide o vídeo e chama o Claude Code
  (modo automático, sessão nova) para produzir seguindo as políticas. O vídeo pronto fica em renders\ e no
  painel; a publicação continua com você (ou peça ao Claude no app). Tudo fica registrado em logs\.
  Requisitos: Claude Code instalado (comando `claude`) e login feito uma vez (rode `claude` e use /login).
#>
param(
  [Parameter(Mandatory = $true, Position = 0)][ValidateSet('lumi', 'akylla')][string]$Canal,
  [Nullable[datetime]]$Data = $null,
  [switch]$SoDecidir
)
$ErrorActionPreference = 'Stop'
$raiz = Split-Path $PSScriptRoot -Parent  # pasta do estúdio (este script fica em canal\)
Set-Location $raiz
[Console]::OutputEncoding = [Text.Encoding]::UTF8

function Passo($t) { Write-Host "`n== $t" -ForegroundColor Cyan }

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
  $ultimo = (Get-ChildItem canal\lumi\src -Directory | Where-Object { $_.Name -match '^ep(\d+)$' } | ForEach-Object { [int]$Matches[1] } | Measure-Object -Maximum).Maximum
  $ep = $ultimo + 1
  # Um episódio por dia: o EP 08 saiu em 09/11/2026, então o EP N sai em 09/11 + (N - 8) dias
  if (-not $Data) { $Data = ([datetime]'2026-11-09').AddDays($ep - 8) }
  $dia = $Data.ToString('dd/MM/yyyy')
  $pilar = $rodizio[$Data.DayOfWeek.ToString()]
  $decisao = "Lumi EP $ep para $dia (pilar: $pilar)"
  $pedido = @"
Use a skill lumi-bloquinhos. Antes de tudo rode, a partir de canal/: node scripts/politicas.mjs --lumi
e siga as políticas à risca. Produza o EP $ep da Lumi Bloquinhos para $dia ($($Data.DayOfWeek)), pilar "$pilar":
escolha um tema original desse pilar que ainda não foi feito (confira os episódios anteriores em canal/lumi/audio/ep*/historia.py),
copie o modelo do episódio anterior (src/ep$ultimo e audio/ep$ultimo), escreva roteiro, música, vozes, cena, capa e os 4 Shorts,
confira os quadros (folha de contato) e corrija antes de renderizar. Renderize em renders/ e normalize o áudio em -14 LUFS.
NÃO publique: registre no painel (node painel/registrar.mjs) com etapa "revisao", título, descrição com capítulos e os arquivos,
e faça commit e push no repositório canal. No fim, escreva um resumo curto do que foi feito e do que ficou pendente.
"@
} else {
  $prox = node canal\scripts\fila.mjs proximo | ConvertFrom-Json
  $tema = $prox.tema
  $decisao = "Akylla Studio: $($tema.slug) - $($tema.titulo) ($($tema.categoria))"
  $pedido = @"
Use a skill canal-por-dentro. Antes de tudo rode, a partir de canal/: node scripts/politicas.mjs
e siga as políticas à risca (nicho, visual 3D completo, tela limpa, som). Produza o vídeo do tema "$($tema.slug)":
$($tema.titulo). Ângulo: $($tema.angulo). Siga canal/PROCESSO.md até o render e a conferência (folha de quadros, duração, -14 LUFS).
NÃO publique nem agende: deixe o MP4 em renders/, registre no painel (node painel/registrar.mjs) com etapa "revisao",
título e descrição prontos, marque o tema como "produzindo" na fila e faça commit e push no repositório canal.
No fim, escreva um resumo curto do que foi feito e do que ficou pendente.
"@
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


