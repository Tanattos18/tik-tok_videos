<#
  Produz vídeos dos canais, um por um, sem publicar. O usuário posta usando o .txt que fica ao lado de cada MP4.
  Normalmente é chamado pelos .bat da raiz do estúdio. Direto pelo PowerShell (na raiz do estúdio):

    .\canais\fazer-video.ps1 akylla                  1 vídeo do Akylla Studio
    .\canais\fazer-video.ps1 lumi -Quantidade 3      3 episódios da Lumi, um depois do outro
    .\canais\fazer-video.ps1 akylla -Slug airbag     um tema escolhido (ou termina um interrompido)
    .\canais\fazer-video.ps1 lumi -Ep 12             um episódio escolhido
    .\canais\fazer-video.ps1 lumi -SoDecidir         só mostra o que seria feito, sem gastar limite
    .\canais\fazer-video.ps1 lumi -SoVerificar       só confere se os programas estão instalados
    .\canais\fazer-video.ps1 tamanho                1 vídeo do Tamanho de Tudo (teste no Akylla; limite em config.json)

  Tudo o que define o trabalho fica no git (canais\producao): config.json, regras-comuns.md, pedido-*.md e os
  modelos do .txt de postagem. Antes de cada vídeo ele faz git pull nos dois repositórios.

  Regras de segurança (para não gastar o plano à toa):
  - Confere os programas ANTES de chamar o Claude; se faltar algo, para e diz o que é.
  - Só tenta de novo quando o limite do plano acabou (espera e continua). Qualquer outro problema: para e mostra o motivo.
  - Não deixa rodar duas produções do mesmo canal ao mesmo tempo.
#>
param(
  [Parameter(Mandatory = $true, Position = 0)][ValidateSet('lumi', 'akylla', 'tamanho')][string]$Canal,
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
$ace = 'C:\estudio-video\acestep'   # fora do AppData: o app do Claude virtualiza o AppData
$aceModelos = "$ace\models"          # caminho sem acento: o ACE-Step abre direto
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
  # Tamanho de Tudo usa os mesmos pacotes do Akylla (atalho/junção: um React só, e as peças 3D vêm de akylla\base)
  if ($Canal -eq 'tamanho' -and (Test-Path 'canais\akylla\node_modules') -and -not (Test-Path 'canais\tamanho\node_modules')) { cmd /c mklink /J "canais\tamanho\node_modules" "canais\akylla\node_modules" | Out-Null }
  if (-not (Test-Path "canais\$Canal\node_modules")) { $falta += "pacotes do Node em canais\$Canal (rode .\instalar.ps1)" }
  if (-not (Test-Path 'canais\producao\config.json')) { $falta += 'canais\producao\config.json' }
  if ($Canal -in 'lumi', 'tamanho') {   # Lumi canta e o Tamanho tem trilha de fundo: os dois usam o ACE-Step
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
# Próximo horário livre do Akylla: depois do último já marcado (nos .txt e nas filas) e no futuro.
# O Tamanho de Tudo posta no Akylla durante o teste, então os dois dividem os mesmos horários.
function ProximoSlotAkylla($cfg) {
  $ultimo = (Get-Date).AddHours(1)
  foreach ($f in Get-ChildItem videos-prontos\akylla, videos-prontos\tamanho -Filter *.txt -ErrorAction SilentlyContinue) {
    $m = [regex]::Match((Get-Content $f.FullName -Raw -Encoding UTF8), '(\d{2}/\d{2}/\d{4}) às (\d{2})h')
    if ($m.Success) { $d = [datetime]::ParseExact($m.Groups[1].Value, 'dd/MM/yyyy', $null).AddHours([int]$m.Groups[2].Value); if ($d -gt $ultimo) { $ultimo = $d } }
  }
  foreach ($fila in 'canais\akylla\temas\temas.json', 'canais\tamanho\temas\temas.json') {
    if (-not (Test-Path $fila)) { continue }
    foreach ($t in (Get-Content $fila -Raw -Encoding UTF8 | ConvertFrom-Json)) { if ($t.agendado) { $d = [datetime]$t.agendado; if ($d -gt $ultimo) { $ultimo = $d } } }
  }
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
    # Desde 16/11/2026 o canal é a série "Lumi na Bíblia": a história vem da fila canais\lumi\temas\historias.json (campo ep)
    $hist = @((Get-Content canais\lumi\temas\historias.json -Raw -Encoding UTF8 | ConvertFrom-Json) | ForEach-Object { $_ })
    $h = $hist | Where-Object { [int]$_.ep -eq $n } | Select-Object -First 1
    if (-not $h) { $h = $hist | Where-Object { $_.status -eq 'pendente' } | Select-Object -First 1 }
    if (-not $h) { throw 'A fila de histórias da Lumi acabou: acrescente histórias em canais\lumi\temas\historias.json.' }
    $pilar = "Lumi na Bíblia: $($h.titulo)"
    $tema = "HISTÓRIA DA BÍBLIA (fila canais/lumi/temas/historias.json, n $($h.n)): ""$($h.titulo)"" ($($h.referencia)); slug $($h.slug).`n" +
      "Roupa de turista da turma: $($h.roupa). Momento épico: $($h.momento).`nVida real da turma: $($h.vida_real). Versículo da Lumi: $($h.versiculo).`n" +
      "Leia o texto bíblico ($($h.referencia)) com WebFetch numa Bíblia online e siga-o fielmente (POLITICAS seção 2).`n" +
      "Copie o modelo aprovado src/ep14 e audio/ep14 (o EP 14 'O Mar se Abriu!') e troque só a história, o cenário, as roupas, o louvor e o versículo.`n" +
      "No fim, marque status ""feito"" nessa história em historias.json."
    $continuar = ''
  }
  $pedido = (Ler 'canais\producao\pedido-lumi.md').Replace('{{EP}}', "$n").Replace('{{NN}}', $nn).Replace('{{TEMA}}', $tema).Replace('{{CONTINUAR}}', $continuar).Replace('{{QUANDO}}', $quando).Replace('{{ACE_MODELOS}}', $aceModelos).Replace('{{ACE}}', $ace)
  return @{ nome = "Lumi EP $n (pilar: $pilar), para $quando" + $(if ($continuar) { ' (retomando)' } else { '' }); pedido = $pedido
    pronto = { [bool](Get-ChildItem $pastaVideos -Filter "lumi-ep$nn-*.mp4" -ErrorAction SilentlyContinue) -and [bool](Get-ChildItem $pastaVideos -Filter "lumi-ep$nn-*.txt" -ErrorAction SilentlyContinue) }.GetNewClosure() }
}
function DecidirTamanho($cfg) {
  $json = Get-Content canais\tamanho\temas\temas.json -Raw -Encoding UTF8 | ConvertFrom-Json
  $lista = @($json | ForEach-Object { $_ })   # o PowerShell 5.1 entrega o JSON inteiro como um objeto só
  $feitos = @($lista | Where-Object { $_.status -in 'agendado', 'publicado' -or (Test-Path "$pastaVideos\$($_.slug).mp4") })
  $continuar = ''
  if ($Slug) { $tema = $lista | Where-Object { $_.slug -eq $Slug } | Select-Object -First 1; if (-not $tema) { throw "Tema não encontrado na fila do Tamanho de Tudo: $Slug" } }
  else {
    $tema = $lista | Where-Object { $_.status -eq 'produzindo' -and -not (Test-Path "$pastaVideos\$($_.slug).mp4") } | Select-Object -First 1
    if (-not $tema) {
      $limite = [int]$cfg.tamanho.limite_teste
      if ($limite -gt 0 -and $feitos.Count -ge $limite) {
        throw "Fase de teste: os $limite vídeos do Tamanho de Tudo já foram feitos. Poste, meça (canais\tamanho\README.md) e, para fazer mais, aumente 'limite_teste' em canais\producao\config.json."
      }
      $tema = $lista | Where-Object { $_.status -eq 'pendente' } | Sort-Object n | Select-Object -First 1
    }
  }
  if (-not $tema) { throw 'A fila do Tamanho de Tudo acabou: acrescente temas com node scripts/fila.mjs --tamanho adicionar.' }
  $s = $tema.slug
  if (Test-Path "canais\tamanho\videos\$s") { $continuar = "ATENÇÃO: canais/tamanho/videos/$s já existe (produção interrompida): continue de onde parou, sem refazer o que já está bom." }
  $nTeste = if ($tema.teste) { "$($feitos.Count + 1)" } else { 'fora do teste' }
  $slot = ProximoSlotAkylla $cfg
  $pedido = (Ler 'canais\producao\pedido-tamanho.md').Replace('{{SLUG}}', $s).Replace('{{TITULO}}', $tema.titulo).Replace('{{TIPO}}', $tema.tipo).Replace('{{ANGULO}}', $tema.angulo).Replace('{{CONTINUAR}}', $continuar).Replace('{{QUANDO}}', (Quando $slot)).Replace('{{TESTE}}', $nTeste).Replace('{{ACE_MODELOS}}', $aceModelos).Replace('{{ACE}}', $ace)
  return @{ nome = "Tamanho de Tudo: $s - $($tema.titulo) ($($tema.tipo)), para $(Quando $slot) no Akylla" + $(if ($continuar) { ' (retomando)' } else { '' }); pedido = $pedido
    pronto = { (Test-Path "$pastaVideos\$s.mp4") -and (Test-Path "$pastaVideos\$s.txt") }.GetNewClosure()
    descartado = { ((Get-Content canais\tamanho\temas\temas.json -Raw -Encoding UTF8 | ConvertFrom-Json) | Where-Object { $_.slug -eq $s }).status -eq 'descartado' }.GetNewClosure() }
}

function Decidir($cfg) { switch ($Canal) { 'lumi' { DecidirLumi $cfg } 'tamanho' { DecidirTamanho $cfg } default { DecidirAkylla $cfg } } }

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
$descartes = 0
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
    try { $d = Decidir $cfg } catch { Erro $_.Exception.Message; exit 4 }
    Passo "Escolhido: $($d.nome)  |  modelo: $($cfg.modelo)"
    if ($SoDecidir) { Write-Host "`n$((Ler 'canais\producao\regras-comuns.md'))`n$($d.pedido)"; return }
    if (& $d.pronto) { Passo "Esse vídeo já está pronto em $pastaVideos. Pulando."; continue }

    for ($t = 1; $t -le [int]$cfg.tentativas_se_limite; $t++) {
      # O pedido vai por arquivo: o PowerShell 5.1 corta argumentos longos com aspas ao chamar outro programa
      # (14/11/2026 o Claude recebeu só as regras, sem o pedido do vídeo).
      $arqPedido = "logs\pedido-$Canal.md"
      [IO.File]::WriteAllText((Join-Path $raiz $arqPedido), (Ler 'canais\producao\regras-comuns.md') + "`n" + $d.pedido, (New-Object Text.UTF8Encoding $false))
      $pedido = "Leia o arquivo $($arqPedido.Replace('\', '/')) inteiro (é o seu pedido de trabalho desta sessão) e siga exatamente o que ele manda."
      $log = "logs\{0}-{1}.txt" -f (Get-Date -Format 'yyyy-MM-dd-HHmm'), $Canal
      Passo ("Produzindo (tentativa {0}). Leva de 30 min a 2 h. Log: {1}" -f $t, $log)
      $inicio = Get-Date
      & claude -p $pedido --model $cfg.modelo --allowedTools 'Bash,PowerShell,Read,Write,Edit,Glob,Grep,Skill,WebSearch,WebFetch' --output-format text 2>&1 |
        ForEach-Object { $_; Add-Content -Path $log -Value $_ -Encoding UTF8 }
      $min = [int]((Get-Date) - $inicio).TotalMinutes
      if (& $d.pronto) { break }
      if ($d.descartado -and (& $d.descartado)) { break }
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
    # Tamanho de Tudo: número sem graça ou incerto = tema descartado (regra das políticas); o próximo da fila entra no lugar
    if ($d.descartado -and (& $d.descartado)) {
      Passo "O tema foi descartado (número sem graça ou incerto; o motivo está no log $log). Na próxima rodada entra o próximo da fila."
      $i--; if (++$descartes -ge 3) { Erro 'Três temas descartados seguidos: parei. Veja os logs.'; exit 1 }
      continue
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
