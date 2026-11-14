<#
  Produz vídeos dos canais, um por um, sem publicar. O usuário posta usando o .txt que fica ao lado de cada MP4.

    .\canal\fazer-video.ps1 akylla                  1 vídeo do Akylla Studio
    .\canal\fazer-video.ps1 lumi -Quantidade 3      3 episódios da Lumi, um depois do outro
    .\canal\fazer-video.ps1 akylla -Slug airbag     um tema escolhido (ou termina um interrompido)
    .\canal\fazer-video.ps1 lumi -SoDecidir         só mostra o que seria feito, sem gastar limite

  Tudo o que define o trabalho fica no git (pasta canal\producao): config.json (modelo, horários),
  regras-comuns.md, pedido-akylla.md, pedido-lumi.md e os modelos do .txt de postagem.
  Antes de cada vídeo ele faz git pull, então mudanças feitas no git valem no próximo vídeo.
  Retoma sozinho o que ficou pela metade. Se o limite do plano acabar, espera e tenta de novo.
#>
param(
  [Parameter(Mandatory = $true, Position = 0)][ValidateSet('lumi', 'akylla')][string]$Canal,
  [int]$Quantidade = 1,
  [string]$Slug = '',
  [int]$Ep = 0,
  [switch]$SoDecidir
)
$ErrorActionPreference = 'Stop'
$raiz = Split-Path $PSScriptRoot -Parent
Set-Location $raiz
[Console]::OutputEncoding = [Text.Encoding]::UTF8
# Variáveis de outra sessão do Claude atrapalham o login do plano
Get-ChildItem env: | Where-Object { $_.Name -match '^(ANTHROPIC|CLAUDE)' } | ForEach-Object { Remove-Item ("env:" + $_.Name) -ErrorAction SilentlyContinue }

function Passo($t) { Write-Host "`n== $t" -ForegroundColor Cyan }
$semana = @{ Monday = 'segunda-feira'; Tuesday = 'terça-feira'; Wednesday = 'quarta-feira'; Thursday = 'quinta-feira'; Friday = 'sexta-feira'; Saturday = 'sábado'; Sunday = 'domingo' }
$rodizio = @{ Monday = 'rotina'; Tuesday = 'aprender brincando'; Wednesday = 'bichos e natureza'; Thursday = 'sentimentos e amizade'; Friday = 'festa e dança'; Saturday = 'aventura'; Sunday = 'aventura em família' }
function Quando($dt) { '{0} {1} às {2:D2}h (Brasília)' -f $semana[$dt.DayOfWeek.ToString()], $dt.ToString('dd/MM/yyyy'), $dt.Hour }
function Ler($p) { [IO.File]::ReadAllText((Join-Path $raiz $p), [Text.Encoding]::UTF8) }

# Próximo horário livre do Akylla: depois do último já marcado (nos .txt e na fila) e no futuro
function ProximoSlotAkylla($cfg) {
  $ultimo = (Get-Date).AddHours(1)
  foreach ($f in Get-ChildItem canal\renders -Filter *.txt -ErrorAction SilentlyContinue) {
    $m = [regex]::Match((Get-Content $f.FullName -Raw -Encoding UTF8), '(\d{2}/\d{2}/\d{4}) às (\d{2})h')
    if ($m.Success) { $d = [datetime]::ParseExact($m.Groups[1].Value, 'dd/MM/yyyy', $null).AddHours([int]$m.Groups[2].Value); if ($d -gt $ultimo) { $ultimo = $d } }
  }
  $lista = Get-Content canal\temas\temas.json -Raw -Encoding UTF8 | ConvertFrom-Json
  foreach ($t in $lista) { if ($t.agendado) { $d = [datetime]$t.agendado; if ($d -gt $ultimo) { $ultimo = $d } } }
  for ($dia = $ultimo.Date; ; $dia = $dia.AddDays(1)) {
    foreach ($h in $cfg.akylla.horarios) { $s = $dia.AddHours($h); if ($s -gt $ultimo) { return $s } }
  }
}

function DecidirAkylla($cfg) {
  $lista = Get-Content canal\temas\temas.json -Raw -Encoding UTF8 | ConvertFrom-Json
  $continuar = ''
  if ($Slug) { $tema = $lista | Where-Object { $_.slug -eq $Slug } | Select-Object -First 1; if (-not $tema) { throw "Tema não encontrado: $Slug" } }
  else {
    $tema = $lista | Where-Object { $_.status -eq 'produzindo' -and -not (Test-Path "canal\renders\$($_.slug).mp4") } | Select-Object -First 1
    if (-not $tema) { $tema = (node canal\scripts\fila.mjs proximo | ConvertFrom-Json).tema }
  }
  $s = $tema.slug
  if (Test-Path "canal\videos\$s") { $continuar = "ATENÇÃO: canal/videos/$s já existe (produção interrompida): continue de onde parou, sem refazer o que já está bom." }
  $slot = ProximoSlotAkylla $cfg
  $pedido = (Ler 'canal\producao\pedido-akylla.md').Replace('{{SLUG}}', $s).Replace('{{TITULO}}', $tema.titulo).Replace('{{ANGULO}}', $tema.angulo).Replace('{{CONTINUAR}}', $continuar).Replace('{{QUANDO}}', (Quando $slot))
  return @{ nome = "Akylla: $s - $($tema.titulo), para $(Quando $slot)" + $(if ($continuar) { ' (retomando)' } else { '' }); pedido = $pedido
    pronto = { (Test-Path "canal\renders\$s.mp4") -and (Test-Path "canal\renders\$s.txt") }.GetNewClosure() }
}

function DecidirLumi($cfg) {
  $eps = @(Get-ChildItem canal\lumi\src -Directory | Where-Object { $_.Name -match '^ep(\d+)$' } | ForEach-Object { [int]($_.Name.Substring(2)) } | Sort-Object)
  $continuar = ''
  $n = $Ep
  # Feito = tem MP4 em renders\ ou já está no painel como revisão/aprovado/publicado (o MP4 pode ter sido apagado depois de postar)
  $painel = (Get-Content painel\dados.json -Raw -Encoding UTF8 | ConvertFrom-Json).videos | Where-Object { $_.etapa -in 'revisao', 'aprovado', 'publicado' } | ForEach-Object { $_.id }
  $feito = { param($x) ($painel -contains ('lumi-ep{0:D2}' -f $x)) -or ($painel -contains "lumi-ep$x") -or [bool](Get-ChildItem renders -Filter ('lumi-ep{0:D2}-*.mp4' -f $x) -ErrorAction SilentlyContinue) }
  if ($n -le 0) { $n = $eps | Where-Object { $_ -ge $cfg.lumi.ep_base -and -not (& $feito $_) } | Select-Object -First 1 }
  if (-not $n) { $n = ($eps | Measure-Object -Maximum).Maximum + 1 }
  if ($eps -contains $n) { $continuar = "ATENÇÃO: o EP $n já foi começado (canal/lumi/src/ep$n e audio/ep$n): continue de onde parou, sem refazer o que já está bom." }
  $anterior = ($eps | Where-Object { $_ -lt $n } | Measure-Object -Maximum).Maximum
  $data = ([datetime]$cfg.lumi.data_ep_base).AddDays($n - $cfg.lumi.ep_base).AddHours($cfg.lumi.horario_padrao)
  if ($data -lt (Get-Date).AddHours(1)) { $data = (Get-Date).Date.AddHours($cfg.lumi.horario_padrao); if ($data -lt (Get-Date).AddHours(1)) { $data = $data.AddDays(1) } }
  $nn = '{0:D2}' -f $n
  $pilar = $rodizio[$data.DayOfWeek.ToString()]
  $quando = '{0} {1} às {2:D2}:00' -f $semana[$data.DayOfWeek.ToString()], $data.ToString('dd/MM/yyyy'), $data.Hour
  $pedido = (Ler 'canal\producao\pedido-lumi.md').Replace('{{EP}}', "$n").Replace('{{NN}}', $nn).Replace('{{ANTERIOR}}', "$anterior").Replace('{{PILAR}}', $pilar).Replace('{{CONTINUAR}}', $continuar).Replace('{{QUANDO}}', $quando).Replace('{{ACE}}', (Join-Path $env:LOCALAPPDATA 'estudio-video\acestep'))
  return @{ nome = "Lumi EP $n ($pilar), para $quando" + $(if ($continuar) { ' (retomando)' } else { '' }); pedido = $pedido
    pronto = { [bool](Get-ChildItem renders -Filter "lumi-ep$nn-*.mp4" -ErrorAction SilentlyContinue) -and [bool](Get-ChildItem renders -Filter "lumi-ep$nn-*.txt" -ErrorAction SilentlyContinue) }.GetNewClosure() }
}

function Decidir($cfg) { if ($Canal -eq 'lumi') { DecidirLumi $cfg } else { DecidirAkylla $cfg } }

New-Item -ItemType Directory -Force logs | Out-Null
for ($i = 1; $i -le $Quantidade; $i++) {
  Passo "Vídeo $i de $($Quantidade): atualizando o git do canal"
  # No PowerShell 5, com 'Stop', qualquer texto do git no stderr (ex.: "From https://...") derruba o script.
  $ErrorActionPreference = 'Continue'
  git -C canal pull --ff-only 2>&1 | Out-Host
  $ErrorActionPreference = 'Stop'
  $cfg = Ler 'canal\producao\config.json' | ConvertFrom-Json
  $d = Decidir $cfg
  Passo "Escolhido: $($d.nome)  |  modelo: $($cfg.modelo)"
  if ($SoDecidir) { Write-Host "`n$((Ler 'canal\producao\regras-comuns.md'))`n$($d.pedido)"; return }

  if (-not (Get-Command claude -ErrorAction SilentlyContinue)) { throw 'Claude Code não encontrado. Instale com: npm install -g @anthropic-ai/claude-code' }
  for ($t = 1; $t -le $cfg.tentativas_se_limite -and -not (& $d.pronto); $t++) {
    $pedido = (Ler 'canal\producao\regras-comuns.md') + "`n" + $d.pedido
    $log = "logs\{0}-{1}.txt" -f (Get-Date -Format 'yyyy-MM-dd-HHmm'), $Canal
    Passo ("Produzindo (tentativa {0}). Leva de 30 min a 2 h. Log: {1}" -f $t, $log)
    $inicio = Get-Date
    $ErrorActionPreference = 'Continue'
    & claude -p $pedido --model $cfg.modelo --allowedTools 'Bash,PowerShell,Read,Write,Edit,Glob,Grep,Skill,mcp__plugin_context-mode_context-mode' --output-format text 2>&1 | Tee-Object -FilePath $log
    $ErrorActionPreference = 'Stop'
    $min = [int]((Get-Date) - $inicio).TotalMinutes
    if (& $d.pronto) { break }
    if ((Get-Content $log -Raw -ErrorAction SilentlyContinue) -match 'hit your .*limit|limite de uso') {
      Passo "Limite do plano atingido. Espero $($cfg.espera_minutos_se_limite) min e continuo de onde parou (pode fechar a janela e abrir de novo depois)."
      Start-Sleep -Seconds (60 * $cfg.espera_minutos_se_limite)
    } else {
      Passo "A sessão terminou sem o vídeo pronto ($min min). Tento de novo, continuando de onde parou."
      Start-Sleep -Seconds 60
    }
    $d = Decidir $cfg
  }
  if (-not (& $d.pronto)) { Passo "Não consegui terminar: $($d.nome). Veja os logs em logs\ e rode de novo depois."; exit 1 }
  Passo "Pronto: $($d.nome). O MP4 e o .txt de postagem estão na pasta de vídeos."
}
Passo "Fim: $Quantidade vídeo(s) de $Canal. Nada foi publicado."
