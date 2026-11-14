<#
  Produz vídeos dos canais, um por um, sem publicar. O usuário posta usando o .txt que fica ao lado de cada MP4.
  Normalmente é chamado pelos .bat da raiz do estúdio. Direto pelo PowerShell (na raiz do estúdio):

    .\canais\fazer-video.ps1 akylla                  1 vídeo do Akylla Studio
    .\canais\fazer-video.ps1 lumi -Quantidade 3      3 episódios da Lumi, um depois do outro
    .\canais\fazer-video.ps1 akylla -Slug airbag     um tema escolhido (ou termina um interrompido)
    .\canais\fazer-video.ps1 lumi -Ep 12             um episódio escolhido
    .\canais\fazer-video.ps1 lumi -SoDecidir         só mostra o que seria feito, sem gastar limite
    .\canais\fazer-video.ps1 lumi -SoVerificar       só confere se os programas estão instalados

  Tudo o que define o trabalho fica no git (canais\producao): config.json, regras-comuns.md, pedido-*.md e os
  modelos do .txt de postagem. Antes de cada vídeo ele faz git pull nos dois repositórios.

  Regras de segurança (para não gastar o plano à toa):
  - Confere os programas ANTES de chamar o Claude; se faltar algo, para e diz o que é.
  - Só tenta de novo quando o limite do plano acabou (espera e continua). Qualquer outro problema: para e mostra o motivo.
  - Não deixa rodar duas produções do mesmo canal ao mesmo tempo.
#>
param(
  [Parameter(Mandatory = $true, Position = 0)][ValidateSet('lumi', 'akylla')][string]$Canal,
  [int]$Quantidade = 1,
  [string]$Slug = '',
  [int]$Ep = 0,
  [switch]$SoDecidir,
  [switch]$SoVerificar
)
$ErrorActionPreference = 'Stop'
$raiz = Split-Path $PSScriptRoot -Parent
Set-Location $raiz
[Console]::OutputEncoding = [Text.Encoding]::UTF8
# Variáveis de outra sessão do Claude atrapalham o login do plano
Get-ChildItem env: | Where-Object { $_.Name -match '^(ANTHROPIC|CLAUDE)' } | ForEach-Object { Remove-Item ("env:" + $_.Name) -ErrorAction SilentlyContinue }

$pastaVideos = Join-Path $raiz "videos-prontos\$Canal"
$ace = Join-Path $env:LOCALAPPDATA 'estudio-video\acestep'
$aceModelos = Join-Path $env:ProgramData 'estudio-video-ace-models'
function Passo($t) { Write-Host "`n== $t" -ForegroundColor Cyan }
function Erro($t) { Write-Host "`n!! $t" -ForegroundColor Red }
$semana = @{ Monday = 'segunda-feira'; Tuesday = 'terça-feira'; Wednesday = 'quarta-feira'; Thursday = 'quinta-feira'; Friday = 'sexta-feira'; Saturday = 'sábado'; Sunday = 'domingo' }
$rodizio = @{ Monday = 'rotina'; Tuesday = 'aprender brincando'; Wednesday = 'bichos e natureza'; Thursday = 'sentimentos e amizade'; Friday = 'festa e dança'; Saturday = 'aventura'; Sunday = 'aventura em família' }
function Quando($dt) { '{0} {1} às {2:D2}h (Brasília)' -f $semana[$dt.DayOfWeek.ToString()], $dt.ToString('dd/MM/yyyy'), $dt.Hour }
function Ler($p) { [IO.File]::ReadAllText((Join-Path $raiz $p), [Text.Encoding]::UTF8) }
function Tem($c) { [bool](Get-Command $c -ErrorAction SilentlyContinue) }

# ---------- 1. Conferência dos programas (não gasta nada do plano) ----------
function Verificar {
  $falta = @()
  foreach ($c in 'git', 'node', 'npx', 'ffmpeg', 'ffprobe', 'claude') { if (-not (Tem $c)) { $falta += "programa '$c' (rode .\instalar.ps1)" } }
  foreach ($v in 'programas\voz\.venv', 'programas\legendas\.venv') { if (-not (Test-Path "$v\Scripts\python.exe")) { $falta += "Python de $v (rode .\instalar.ps1)" } }
  if (-not (Test-Path "canais\$Canal\node_modules")) { $falta += "pacotes do Node em canais\$Canal (rode .\instalar.ps1)" }
  if (-not (Test-Path 'canais\producao\config.json')) { $falta += 'canais\producao\config.json' }
  if ($Canal -eq 'lumi') {
    if (-not (Test-Path "$ace\build\ace-synth.exe")) { $falta += "ACE-Step em $ace\build (rode .\instalar.ps1 -Musica)" }
    foreach ($m in 'acestep-v15-turbo-Q8_0.gguf', 'Qwen3-Embedding-0.6B-Q8_0.gguf', 'vae-BF16.gguf') { if (-not (Test-Path "$ace\models\$m")) { $falta += "modelo de música $m (rode .\instalar.ps1 -Musica)" } }
    # O ACE-Step não abre caminho com acento: os modelos ganham um atalho (junção) numa pasta só com letras simples
    if ((Test-Path "$ace\models") -and -not (Test-Path $aceModelos)) { cmd /c mklink /J "$aceModelos" "$ace\models" | Out-Null }
    if (-not (Test-Path "$aceModelos\vae-BF16.gguf")) { $falta += "atalho dos modelos em $aceModelos" }
    New-Item -ItemType Directory -Force 'C:\Temp\opencode' | Out-Null
  }
  return $falta
}

# ---------- 2. Escolha do próximo vídeo ----------
# Próximo horário livre do Akylla: depois do último já marcado (nos .txt e na fila) e no futuro
function ProximoSlotAkylla($cfg) {
  $ultimo = (Get-Date).AddHours(1)
  foreach ($f in Get-ChildItem $pastaVideos -Filter *.txt -ErrorAction SilentlyContinue) {
    $m = [regex]::Match((Get-Content $f.FullName -Raw -Encoding UTF8), '(\d{2}/\d{2}/\d{4}) às (\d{2})h')
    if ($m.Success) { $d = [datetime]::ParseExact($m.Groups[1].Value, 'dd/MM/yyyy', $null).AddHours([int]$m.Groups[2].Value); if ($d -gt $ultimo) { $ultimo = $d } }
  }
  $lista = Get-Content canais\akylla\temas\temas.json -Raw -Encoding UTF8 | ConvertFrom-Json
  foreach ($t in $lista) { if ($t.agendado) { $d = [datetime]$t.agendado; if ($d -gt $ultimo) { $ultimo = $d } } }
  for ($dia = $ultimo.Date; ; $dia = $dia.AddDays(1)) {
    foreach ($h in $cfg.akylla.horarios) { $s = $dia.AddHours($h); if ($s -gt $ultimo) { return $s } }
  }
}

function DecidirAkylla($cfg) {
  $lista = Get-Content canais\akylla\temas\temas.json -Raw -Encoding UTF8 | ConvertFrom-Json
  $continuar = ''
  if ($Slug) { $tema = $lista | Where-Object { $_.slug -eq $Slug } | Select-Object -First 1; if (-not $tema) { throw "Tema não encontrado na fila: $Slug" } }
  else {
    $tema = $lista | Where-Object { $_.status -eq 'produzindo' -and -not (Test-Path "$pastaVideos\$($_.slug).mp4") } | Select-Object -First 1
    if (-not $tema) { $tema = (node canais\scripts\fila.mjs proximo | ConvertFrom-Json).tema }
  }
  if (-not $tema) { throw 'A fila de temas do Akylla acabou: acrescente temas em canais\akylla\temas\temas.json.' }
  $s = $tema.slug
  if (Test-Path "canais\akylla\videos\$s") { $continuar = "ATENÇÃO: canais/akylla/videos/$s já existe (produção interrompida): continue de onde parou, sem refazer o que já está bom." }
  $slot = ProximoSlotAkylla $cfg
  $pedido = (Ler 'canais\producao\pedido-akylla.md').Replace('{{SLUG}}', $s).Replace('{{TITULO}}', $tema.titulo).Replace('{{ANGULO}}', $tema.angulo).Replace('{{CONTINUAR}}', $continuar).Replace('{{QUANDO}}', (Quando $slot))
  return @{ nome = "Akylla: $s - $($tema.titulo), para $(Quando $slot)" + $(if ($continuar) { ' (retomando)' } else { '' }); pedido = $pedido
    pronto = { (Test-Path "$pastaVideos\$s.mp4") -and (Test-Path "$pastaVideos\$s.txt") }.GetNewClosure() }
}

function DecidirLumi($cfg) {
  $eps = @(Get-ChildItem canais\lumi\src -Directory | Where-Object { $_.Name -match '^ep(\d+)$' } | ForEach-Object { [int]($_.Name.Substring(2)) } | Sort-Object)
  $n = $Ep
  # Feito = tem MP4 em videos-prontos\lumi ou já está no painel como revisão/aprovado/publicado (o MP4 some depois de postar)
  $painel = (Get-Content programas\painel\dados.json -Raw -Encoding UTF8 | ConvertFrom-Json).videos | Where-Object { $_.etapa -in 'revisao', 'aprovado', 'publicado' } | ForEach-Object { $_.id }
  $feito = { param($x) ($painel -contains ('lumi-ep{0:D2}' -f $x)) -or ($painel -contains "lumi-ep$x") -or [bool](Get-ChildItem $pastaVideos -Filter ('lumi-ep{0:D2}-*.mp4' -f $x) -ErrorAction SilentlyContinue) }
  if ($n -le 0) { $n = $eps | Where-Object { $_ -ge $cfg.lumi.ep_base -and -not (& $feito $_) } | Select-Object -First 1 }
  if (-not $n) { $n = [int]($eps | Measure-Object -Maximum).Maximum + 1 }
  $n = [int]$n
  $anterior = [int]($eps | Where-Object { $_ -lt $n } | Measure-Object -Maximum).Maximum
  $data = ([datetime]$cfg.lumi.data_ep_base).AddDays($n - $cfg.lumi.ep_base).AddHours($cfg.lumi.horario_padrao)
  if ($data -lt (Get-Date).AddHours(1)) { $data = (Get-Date).Date.AddHours($cfg.lumi.horario_padrao); if ($data -lt (Get-Date).AddHours(1)) { $data = $data.AddDays(1) } }
  $nn = '{0:D2}' -f $n
  $quando = '{0} {1} às {2:D2}:00' -f $semana[$data.DayOfWeek.ToString()], $data.ToString('dd/MM/yyyy'), $data.Hour
  if ($eps -contains $n) {
    # Episódio já começado: mantém o tema e o pilar que ele já tem (trocar faria refazer música e cenário)
    $pilar = 'o que ele já tem'
    $tema = "Este EP já foi começado: MANTENHA o tema e o pilar que ele já tem (veja canais/lumi/audio/ep$n/historia.py e canais/lumi/src/ep$n). Não troque de tema."
    $continuar = "ATENÇÃO: continue de onde parou (canais/lumi/src/ep$n e canais/lumi/audio/ep$n), sem refazer o que já está bom."
  } else {
    $pilar = $rodizio[$data.DayOfWeek.ToString()]
    $tema = "Pilar ""$pilar"": escolha um tema original desse pilar que ainda não foi feito (confira os anteriores em canais/lumi/audio/ep*/historia.py) e copie o modelo do episódio anterior (src/ep$anterior e audio/ep$anterior)."
    $continuar = ''
  }
  $pedido = (Ler 'canais\producao\pedido-lumi.md').Replace('{{EP}}', "$n").Replace('{{NN}}', $nn).Replace('{{TEMA}}', $tema).Replace('{{CONTINUAR}}', $continuar).Replace('{{QUANDO}}', $quando).Replace('{{ACE_MODELOS}}', $aceModelos).Replace('{{ACE}}', $ace)
  return @{ nome = "Lumi EP $n (pilar: $pilar), para $quando" + $(if ($continuar) { ' (retomando)' } else { '' }); pedido = $pedido
    pronto = { [bool](Get-ChildItem $pastaVideos -Filter "lumi-ep$nn-*.mp4" -ErrorAction SilentlyContinue) -and [bool](Get-ChildItem $pastaVideos -Filter "lumi-ep$nn-*.txt" -ErrorAction SilentlyContinue) }.GetNewClosure() }
}
function Decidir($cfg) { if ($Canal -eq 'lumi') { DecidirLumi $cfg } else { DecidirAkylla $cfg } }

# ---------- 3. Produção ----------
New-Item -ItemType Directory -Force logs, $pastaVideos | Out-Null
Passo "Conferindo os programas"
$falta = Verificar
if ($falta) { Erro "Falta instalar ou consertar (nada foi gasto do plano):"; $falta | ForEach-Object { Write-Host "   - $_" -ForegroundColor Yellow }; exit 2 }
Write-Host '   tudo certo'
if ($SoVerificar) { return }

# Uma produção por canal de cada vez
$trava = "logs\producao-$Canal.trava"
if (Test-Path $trava) {
  $pidAntigo = (Get-Content $trava -ErrorAction SilentlyContinue | Select-Object -First 1) -as [int]
  if ($pidAntigo -and (Get-Process -Id $pidAntigo -ErrorAction SilentlyContinue)) { Erro "Já tem uma produção de $Canal rodando (janela aberta, processo $pidAntigo). Espere ela terminar."; exit 3 }
}
if (-not $SoDecidir) { Set-Content $trava $PID }

$feitos = @()
try {
  for ($i = 1; $i -le $Quantidade; $i++) {
    Passo "Vídeo $i de $($Quantidade): atualizando o git"
    foreach ($repo in '.', 'canais') {
      # Pelo cmd: no PowerShell 5.1 qualquer aviso do git no stderr viraria erro e pararia tudo
      $saida = cmd /c "git -C `"$repo`" pull --ff-only -q 2>&1"
      if ($LASTEXITCODE) {
        $qual = if ($repo -eq '.') { 'estúdio' } else { 'canais' }
        Write-Host "   Aviso: não deu para atualizar o git do $qual (mudanças diferentes aqui e no GitHub)." -ForegroundColor Yellow
        Write-Host "   Sigo com o que está neste computador. Para acertar, peça ao Claude: 'junte o git do $qual'." -ForegroundColor Yellow
      }
    }
    $cfg = Ler 'canais\producao\config.json' | ConvertFrom-Json
    $d = Decidir $cfg
    Passo "Escolhido: $($d.nome)  |  modelo: $($cfg.modelo)"
    if ($SoDecidir) { Write-Host "`n$((Ler 'canais\producao\regras-comuns.md'))`n$($d.pedido)"; return }
    if (& $d.pronto) { Passo "Esse vídeo já está pronto em $pastaVideos. Pulando."; continue }

    for ($t = 1; $t -le [int]$cfg.tentativas_se_limite; $t++) {
      $pedido = (Ler 'canais\producao\regras-comuns.md') + "`n" + $d.pedido
      $log = "logs\{0}-{1}.txt" -f (Get-Date -Format 'yyyy-MM-dd-HHmm'), $Canal
      Passo ("Produzindo (tentativa {0}). Leva de 30 min a 2 h. Log: {1}" -f $t, $log)
      $inicio = Get-Date
      & claude -p $pedido --model $cfg.modelo --allowedTools 'Bash,PowerShell,Read,Write,Edit,Glob,Grep,Skill' --output-format text 2>&1 |
        ForEach-Object { $_; Add-Content -Path $log -Value $_ -Encoding UTF8 }
      $min = [int]((Get-Date) - $inicio).TotalMinutes
      if (& $d.pronto) { break }
      $texto = Get-Content $log -Raw -Encoding UTF8 -ErrorAction SilentlyContinue
      if ($texto -match 'hit your .*limit|usage limit|limite de uso|rate limit') {
        Passo "Limite do plano atingido. Espero $($cfg.espera_minutos_se_limite) min e continuo de onde parou (pode fechar a janela e abrir de novo depois)."
        Start-Sleep -Seconds (60 * [int]$cfg.espera_minutos_se_limite)
        continue
      }
      # Qualquer outro motivo: parar (tentar de novo sozinho só gastaria o plano repetindo o mesmo erro)
      Erro "A sessão terminou em $min min sem o vídeo pronto. Parei para não gastar o plano à toa."
      Write-Host "   Últimas linhas do log ($log):" -ForegroundColor Yellow
      Get-Content $log -Encoding UTF8 -Tail 15 | ForEach-Object { Write-Host "   $_" }
      exit 1
    }
    if (-not (& $d.pronto)) { Erro "Não terminou depois de $($cfg.tentativas_se_limite) esperas de limite: $($d.nome). Rode de novo mais tarde."; exit 1 }
    $feitos += $d.nome
    Passo "Pronto: $($d.nome)"
  }
} finally {
  if (-not $SoDecidir) { Remove-Item $trava -ErrorAction SilentlyContinue }
}
Passo "Fim. Nada foi publicado. Vídeos e .txt de postagem em: $pastaVideos"
$feitos | ForEach-Object { Write-Host "   - $_" }
if ($feitos) { Start-Process explorer.exe "`"$pastaVideos`"" }
