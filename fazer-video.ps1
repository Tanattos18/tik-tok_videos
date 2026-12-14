<#
  Produz vídeos dos canais, um por um, sem publicar. O usuário posta usando o .txt que fica ao lado de cada MP4.
  Normalmente é chamado pelos .bat da raiz do estúdio. Direto pelo PowerShell (na raiz do estúdio):

    .\canais\fazer-video.ps1 akylla                  1 vídeo do Akylla Studio
    .\canais\fazer-video.ps1 lumi -Quantidade 3      3 episódios da Lumi, um depois do outro
    .\canais\fazer-video.ps1 akylla -Slug airbag     um tema escolhido (ou termina um interrompido)
    .\canais\fazer-video.ps1 lumi -Ep 12             um episódio escolhido
    .\canais\fazer-video.ps1 lumi -SoDecidir         só mostra o que seria feito, sem gastar limite
    .\canais\fazer-video.ps1 lumi -SoVerificar       só confere se os programas estão instalados
    .\canais\fazer-video.ps1 tamanho                1 vídeo do Tamanho de Tudo (posta no Akylla)
    .\canais\fazer-video.ps1 suporte                1 vídeo do Suporte de TI (Akylla Studio: Instagram, Facebook e Shorts)
    .\canais\fazer-video.ps1 porque                 1 vídeo do formato 'Por que?' (bonecos 2D, posta no Akylla)

  Tudo o que define o trabalho fica no git (canais\producao): config.json, regras-comuns.md, pedido-*.md e os
  modelos do .txt de postagem. Antes de cada vídeo ele faz git pull nos dois repositórios.

  Regras de segurança (para não gastar o plano à toa):
  - Confere os programas ANTES de chamar o Claude; se faltar algo, para e diz o que é.
  - Só tenta de novo quando o limite do plano acabou (espera e continua). Qualquer outro problema: para e mostra o motivo.
  - Não deixa rodar duas produções do mesmo canal ao mesmo tempo.
#>
param(
  [Parameter(Mandatory = $true, Position = 0)][ValidateSet('lumi', 'akylla', 'tamanho', 'suporte', 'porque')][string]$Canal,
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
function Quando($dt) { '{0} {1} às {2:D2}h (Brasília)' -f $semana[$dt.DayOfWeek.ToString()], $dt.ToString('dd/MM/yyyy'), $dt.Hour }
function Ler($p) { [IO.File]::ReadAllText((Join-Path $raiz $p), [Text.Encoding]::UTF8) }
function Tem($c) { [bool](Get-Command $c -ErrorAction SilentlyContinue) }

# ---------- 1. Conferência dos programas (não gasta nada do plano) ----------
function Verificar {
  $falta = @()
  foreach ($c in 'git', 'node', 'npx', 'ffmpeg', 'ffprobe', 'claude') { if (-not (Tem $c)) { $falta += "programa '$c' (rode .\instalar.ps1)" } }
  # Login do Claude Code (18/11/2026: num notebook sem login a produção parava com "Not logged in"). Só o plano (claude.ai):
  # login por chave de API seria cobrado à parte (regra do custo zero).
  if (Tem 'claude') {
    $auth = (cmd /c "claude auth status 2>&1") -join ' '
    if ($auth -notmatch '"loggedIn":\s*true') { $falta += 'login do Claude Code: abra o PowerShell, rode  claude  , digite /login e escolha "Claude account with subscription"' }
    elseif ($auth -notmatch '"authMethod":\s*"claude.ai"') { $falta += 'o Claude Code está logado por chave de API (cobrada à parte): rode  claude  , /logout e depois /login com "Claude account with subscription"' }
  }
  foreach ($v in 'programas\voz\.venv', 'programas\legendas\.venv') { if (-not (Test-Path "$v\Scripts\python.exe")) { $falta += "Python de $v (rode .\instalar.ps1)" } }
  # Tamanho de Tudo e Suporte de TI usam os mesmos pacotes do Akylla (atalho/junção: um React só, e as peças 3D vêm de akylla\base)
  if ($Canal -in 'tamanho', 'suporte', 'porque' -and (Test-Path 'canais\akylla\node_modules') -and -not (Test-Path "canais\$Canal\node_modules")) { cmd /c mklink /J "canais\$Canal\node_modules" "canais\akylla\node_modules" | Out-Null }
  if (-not (Test-Path "canais\$Canal\node_modules")) { $falta += "pacotes do Node em canais\$Canal (rode .\instalar.ps1)" }
  if (-not (Test-Path 'canais\producao\config.json')) { $falta += 'canais\producao\config.json' }
  # Visual novo (25/11/2026): peças de céu/água/terreno, texturas e a regra do .hdr no remotion.config.ts (sem ela o bundle quebra)
  if ($Canal -in 'akylla', 'tamanho', 'suporte') {
    foreach ($p in 'ceu.ts', 'agua.ts', 'terreno.ts', 'texturas.ts', 'texturas\kloofendal_overcast_puresky_2k.hdr', 'texturas\waternormals.jpg') { if (-not (Test-Path "canais\akylla\base\$p")) { $falta += "peça do visual novo canais\akylla\base\$p (rode Atualizar estudio.bat)" } }
    if (-not (Select-String -Path "canais\$Canal\remotion.config.ts" -Pattern 'overrideBundlerConfig' -Quiet)) { $falta += "regra do .hdr em canais\$Canal\remotion.config.ts (rode Atualizar estudio.bat)" }
  }
  if ($Canal -in 'lumi', 'tamanho', 'akylla', 'suporte', 'porque') {   # Lumi canta; Tamanho e Akylla (formato história, 24/11/2026) têm trilha própria: todos usam o ACE-Step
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
# O Tamanho de Tudo e o 'Por que?' postam no Akylla, então os três dividem os mesmos horários.
function ProximoSlotAkylla($cfg) {
  $ultimo = (Get-Date).AddHours(1)
  foreach ($f in Get-ChildItem videos-prontos\akylla, videos-prontos\tamanho, videos-prontos\porque -Filter *.txt -ErrorAction SilentlyContinue) {
    $m = [regex]::Match((Get-Content $f.FullName -Raw -Encoding UTF8), '(\d{2}/\d{2}/\d{4}) às (\d{2})h')
    if ($m.Success) { $d = [datetime]::ParseExact($m.Groups[1].Value, 'dd/MM/yyyy', $null).AddHours([int]$m.Groups[2].Value); if ($d -gt $ultimo) { $ultimo = $d } }
  }
  foreach ($fila in 'canais\akylla\temas\temas.json', 'canais\tamanho\temas\temas.json', 'canais\porque\temas\temas.json') {
    if (-not (Test-Path $fila)) { continue }
    foreach ($t in (Get-Content $fila -Raw -Encoding UTF8 | ConvertFrom-Json)) { if ($t.agendado) { $d = [datetime]$t.agendado; if ($d -gt $ultimo) { $ultimo = $d } } }
  }
  for ($dia = $ultimo.Date; ; $dia = $dia.AddDays(1)) {
    foreach ($h in $cfg.akylla.horarios) { $s = $dia.AddHours($h); if ($s -gt $ultimo) { return $s } }
  }
}

# Suporte de TI (04/12/2026): horários próprios (12h), depois do último já marcado nos .txt e na fila do canal
function ProximoSlotSuporte($cfg) {
  $ultimo = (Get-Date).AddHours(1)
  foreach ($f in Get-ChildItem videos-prontos\suporte -Filter *.txt -ErrorAction SilentlyContinue) {
    $m = [regex]::Match((Get-Content $f.FullName -Raw -Encoding UTF8), '(\d{2}/\d{2}/\d{4}) às (\d{2})h')
    if ($m.Success) { $d = [datetime]::ParseExact($m.Groups[1].Value, 'dd/MM/yyyy', $null).AddHours([int]$m.Groups[2].Value); if ($d -gt $ultimo) { $ultimo = $d } }
  }
  if (Test-Path 'canais\suporte\temas\temas.json') { foreach ($t in (Get-Content 'canais\suporte\temas\temas.json' -Raw -Encoding UTF8 | ConvertFrom-Json)) { if ($t.agendado) { $d = [datetime]$t.agendado; if ($d -gt $ultimo) { $ultimo = $d } } } }
  for ($dia = $ultimo.Date; ; $dia = $dia.AddDays(1)) {
    foreach ($h in $cfg.suporte.horarios) { $s = $dia.AddHours($h); if ($s -gt $ultimo) { return $s } }
  }
}
# Fila própria + pedido próprio (Suporte de TI, 04/12/2026; 'Por que?', 13/12/2026)
function DecidirFila($cfg, $canal, $nome, $slot) {
  $json = Get-Content canais\$canal\temas\temas.json -Raw -Encoding UTF8 | ConvertFrom-Json
  $lista = @($json | ForEach-Object { $_ })   # o PowerShell 5.1 entrega o JSON inteiro como um objeto só
  $continuar = ''
  if ($Slug) { $tema = $lista | Where-Object { $_.slug -eq $Slug } | Select-Object -First 1; if (-not $tema) { throw "Tema não encontrado na fila do $($nome): $Slug" } }
  else {
    $tema = $lista | Where-Object { $_.status -eq 'produzindo' } | Select-Object -First 1
    if (-not $tema) { $tema = $lista | Where-Object { $_.status -eq 'pendente' } | Sort-Object @{ e = { -[int]$_.prioridade } }, n | Select-Object -First 1 }
  }
  if (-not $tema) { throw "A fila do $nome acabou: acrescente temas com node scripts/fila.mjs --$canal adicionar." }
  $s = $tema.slug
  if (Test-Path "canais\$canal\videos\$s") { $continuar = "ATENÇÃO: canais/$canal/videos/$s já existe (produção interrompida): continue de onde parou, sem refazer o que já está bom." }
  $pedido = (Ler "canais\producao\pedido-$canal.md").Replace('{{SLUG}}', $s).Replace('{{TITULO}}', $tema.titulo).Replace('{{ANGULO}}', $tema.angulo).Replace('{{CONTINUAR}}', $continuar).Replace('{{QUANDO}}', (Quando $slot)).Replace('{{ACE_MODELOS}}', $aceModelos).Replace('{{ACE}}', $ace)
  return @{ nome = "$($nome): $s - $($tema.titulo), para $(Quando $slot)" + $(if ($continuar) { ' (retomando)' } else { '' }); pedido = $pedido
    pronto = { (Test-Path "$pastaVideos\$s.mp4") -and [bool]((cmd /c "node canais\scripts\conferir-txt.mjs `"$pastaVideos\$s.txt`" 2>&1") -match '^ok') -and (MedidorOk "$pastaVideos\$s.mp4") -and (SemMarca $s) }.GetNewClosure()
    inicio = { cmd /c "cd canais && node scripts\fila.mjs --$canal marcar $s produzindo 2>&1" | Out-Null }.GetNewClosure()
    concluir = { cmd /c "cd canais && node scripts\fila.mjs --$canal marcar $s pronto 2>&1" | Out-Null; Write-Host "   tema $s marcado como pronto" }.GetNewClosure()
    msgGit = "$($nome): $s pronto (marcado na fila)" }
}

function DecidirAkylla($cfg) {
  $lista = Get-Content canais\akylla\temas\temas.json -Raw -Encoding UTF8 | ConvertFrom-Json
  $continuar = ''
  if ($Slug) { $tema = $lista | Where-Object { $_.slug -eq $Slug } | Select-Object -First 1; if (-not $tema) { throw "Tema não encontrado na fila: $Slug" } }
  else {
    # 16/11/2026: o que já foi feito vem do GIT (status na fila), não do MP4: o usuário apaga os vídeos depois de postar
    $tema = $lista | Where-Object { $_.status -eq 'produzindo' } | Select-Object -First 1
    if (-not $tema) { $tema = (node canais\scripts\fila.mjs proximo | ConvertFrom-Json).tema }
  }
  if (-not $tema) { throw 'A fila de temas do Akylla acabou: acrescente temas em canais\akylla\temas\temas.json.' }
  $s = $tema.slug
  if (Test-Path "canais\akylla\videos\$s") { $continuar = "ATENÇÃO: canais/akylla/videos/$s já existe (produção interrompida): continue de onde parou, sem refazer o que já está bom." }
  $slot = ProximoSlotAkylla $cfg
  $pedido = (Ler 'canais\producao\pedido-akylla.md').Replace('{{SLUG}}', $s).Replace('{{TITULO}}', $tema.titulo).Replace('{{ANGULO}}', $tema.angulo).Replace('{{CONTINUAR}}', $continuar).Replace('{{QUANDO}}', (Quando $slot)).Replace('{{ACE_MODELOS}}', $aceModelos).Replace('{{ACE}}', $ace)
  return @{ nome = "Akylla: $s - $($tema.titulo), para $(Quando $slot)" + $(if ($continuar) { ' (retomando)' } else { '' }); pedido = $pedido
    pronto = { (Test-Path "$pastaVideos\$s.mp4") -and [bool]((cmd /c "node canais\scripts\conferir-txt.mjs `"$pastaVideos\$s.txt`" 2>&1") -match '^ok') -and (MedidorOk "$pastaVideos\$s.mp4") }.GetNewClosure()
    inicio = { cmd /c "cd canais && node scripts\fila.mjs marcar $s produzindo 2>&1" | Out-Null }.GetNewClosure()
    concluir = { cmd /c "cd canais && node scripts\fila.mjs marcar $s pronto 2>&1" | Out-Null; Write-Host "   tema $s marcado como pronto" }.GetNewClosure()
    msgGit = "Akylla: $s pronto (marcado na fila)" }
}

# Duração por canal: tudo acima de 60 s (o TikTok só paga vídeo de mais de 1 minuto, pedido do usuário em 14/12/2026)
function PerfilMedidor {
  if ($Canal -eq 'suporte') { return @('--min-dur', '61', '--max-dur', '80', '--ritmo-min', '2.6', '--ritmo-max', '4.2', '--parado-max', '4.5') }
  if ($Canal -eq 'porque') { return @('--min-dur', '61', '--max-dur', '95') }   # 'Por que?': 62-90 s (referência 'eu te falo')
  if ($Canal -eq 'akylla') { return @('--min-dur', '61', '--max-dur', '80', '--ritmo-min', '2.5', '--parado-max', '5') }   # pixel por dentro: troca de câmera a cada 3-4 s (14/12/2026)
  return @('--min-dur', '61', '--max-dur', '80')
}

# Suporte de TI sem marca e sem número (pedido do usuário, 07/12 e 14/12/2026): recusa o vídeo se a narração, o código ou o .txt citarem
# a Akylla, um telefone ou o WhatsApp de contato (WhatsApp como assunto, ex.: golpe do WhatsApp, pode)
function SemMarca($s) {
  if ($Canal -ne 'suporte') { return $true }
  $arqs = @("canais\suporte\videos\$s\narracao.txt", "$pastaVideos\$s.txt") + @(Get-ChildItem "canais\suporte\videos\$s\src" -Filter *.tsx -ErrorAction SilentlyContinue | ForEach-Object { $_.FullName })
  $achou = Select-String -Path ($arqs | Where-Object { Test-Path $_ }) -Pattern 'akylla ?studio|99165|\(62\)|\d{4,5}-\d{4}|whats ?app[^\n]{0,12}\(?\d{2}' -ErrorAction SilentlyContinue | Select-Object -First 1
  if ($achou) { Write-Host "   Marca ou número no Suporte (proibido): $($achou.Filename) linha $($achou.LineNumber)" -ForegroundColor Yellow; return $false }
  return $true
}

# Receita de retenção (26/11/2026): Akylla e Tamanho só ficam prontos se o medidor der ok (ritmo, trecho parado, buracos de som, duração)
function MedidorOk($mp4) {
  $py = Join-Path $raiz 'programas\voz\.venv\Scripts\python.exe'
  if (-not (Test-Path $py)) { $py = 'python' }
  # Suporte de TI (07/12/2026): perfil mais calmo, igual em duração aos outros vídeos (62-75 s, corte a cada 2,5-3,5 s)
  $perfil = PerfilMedidor
  $saida = @(& $py -I (Join-Path $raiz 'canais\scripts\medir_video.py') $mp4 --conferir @perfil 2>&1)
  return ($LASTEXITCODE -eq 0) -and ([string]$saida[-1]).Trim() -eq 'ok'
}

function DecidirLumi($cfg) {
  # Desde 16/11/2026 o canal é a série "Lumi na Bíblia". O que já foi feito vem do GIT (canais\lumi\temas\historias.json),
  # não do MP4: o usuário apaga os vídeos depois de postar. O EP de cada história está no campo "ep".
  $json = if ($Ep -gt 0) { cmd /c "node canais\scripts\historias.mjs ep $Ep 2>&1" } else { cmd /c "node canais\scripts\historias.mjs proxima 2>&1" }
  if ($LASTEXITCODE) { throw "Fila de histórias da Lumi: $json (acrescente histórias em canais\lumi\temas\historias.json)" }
  $h = $json | ConvertFrom-Json
  $n = [int]$h.ep
  $nn = '{0:D2}' -f $n
  $data = ([datetime]$cfg.lumi.data_ep_base).AddDays($n - $cfg.lumi.ep_base).AddHours($cfg.lumi.horario_padrao)
  if ($data -lt (Get-Date).AddHours(1)) { $data = (Get-Date).Date.AddHours($cfg.lumi.horario_padrao); if ($data -lt (Get-Date).AddHours(1)) { $data = $data.AddDays(1) } }
  $quando = '{0} {1} às {2:D2}:00' -f $semana[$data.DayOfWeek.ToString()], $data.ToString('dd/MM/yyyy'), $data.Hour
  $tema = "HISTÓRIA DA BÍBLIA (fila canais/lumi/temas/historias.json, n $($h.n)): ""$($h.titulo)"" ($($h.referencia)); slug $($h.slug).`n" +
    "Roupa de turista da turma: $($h.roupa). Momento épico: $($h.momento).`nVida real da turma: $($h.vida_real). Versículo da Lumi: $($h.versiculo).`n" +
    "Leia o texto bíblico ($($h.referencia)) com WebFetch numa Bíblia online e siga-o fielmente (POLITICAS seção 2).`n" +
    "Copie o modelo aprovado src/ep14 e audio/ep14 (o EP 14 'O Mar se Abriu!') e troque só a história, o cenário, as roupas, o louvor e o versículo.`n" +
    "Use o slug $($h.slug) no nome dos arquivos: videos-prontos/lumi/lumi-ep$nn-$($h.slug).mp4, .txt e capa-ep$nn.jpg.`n" +
    "Não mexa no status da fila: o .bat marca a história como feita e envia ao git quando o vídeo ficar pronto."
  $continuar = ''
  if (Test-Path "canais\lumi\src\ep$n") {
    $continuar = "ATENÇÃO: o EP $n já foi começado. Continue de onde parou (canais/lumi/src/ep$n e canais/lumi/audio/ep$n), sem refazer o que já está bom e sem trocar a história."
  }
  $pedido = (Ler 'canais\producao\pedido-lumi.md').Replace('{{EP}}', "$n").Replace('{{NN}}', $nn).Replace('{{TEMA}}', $tema).Replace('{{CONTINUAR}}', $continuar).Replace('{{QUANDO}}', $quando).Replace('{{ACE_MODELOS}}', $aceModelos).Replace('{{ACE}}', $ace)
  $slug = $h.slug
  return @{ nome = "Lumi EP $n ""$($h.titulo)"" ($($h.referencia)), para $quando" + $(if ($continuar) { ' (retomando)' } else { '' }); pedido = $pedido
    # Pronto = MP4 e .txt desta rodada existem (só vale durante a produção; depois de postado o MP4 pode sumir)
    pronto = { $txt = Get-ChildItem $pastaVideos -Filter "lumi-ep$nn-*.txt" -ErrorAction SilentlyContinue | Select-Object -First 1
      [bool](Get-ChildItem $pastaVideos -Filter "lumi-ep$nn-*.mp4" -ErrorAction SilentlyContinue) -and $txt -and [bool]((cmd /c "node canais\scripts\conferir-txt.mjs `"$($txt.FullName)`" 2>&1") -match '^ok') }.GetNewClosure()
    inicio = { cmd /c "node canais\scripts\historias.mjs produzindo $n 2>&1" | Out-Null }.GetNewClosure()
    concluir = {
      $mp4 = (Get-ChildItem $pastaVideos -Filter "lumi-ep$nn-*.mp4" -ErrorAction SilentlyContinue | Select-Object -First 1).Name
      cmd /c "node canais\scripts\historias.mjs feito $n $mp4 2>&1" | ForEach-Object { Write-Host "   $_" }
    }.GetNewClosure()
    msgGit = "Lumi EP $n ($slug) pronto: história marcada como feita" }
}
# Envia ao GitHub o que a produção mudou: fila e código em canais\, painel e textos de postagem na raiz.
# O MP4 não vai (grande demais); o .txt e a capa vão.
function EnviarGit($msg) {
  # Só o que é do canal: nada de arquivo solto de outro trabalho entra no commit
  $caminhos = @{ 'canais' = $(if ($Canal -eq 'lumi') { 'lumi scripts/historias.mjs' } else { "$Canal scripts/fila.mjs" }); '.' = "programas/painel/dados.json videos-prontos/$Canal" }
  $assinatura = "`n`nCo-Authored-By: Claude <noreply@anthropic.com>"
  foreach ($repo in 'canais', '.') {
    $qual = if ($repo -eq '.') { 'estúdio' } else { 'canais' }
    cmd /c "git -C `"$repo`" add -A -- $($caminhos[$repo]) 2>&1" | Out-Null
    $mudou = cmd /c "git -C `"$repo`" diff --cached --name-only 2>&1"
    if (-not $mudou) { continue }
    $arq = Join-Path $raiz 'logs\commit-msg.txt'
    [IO.File]::WriteAllText($arq, $msg + $assinatura, (New-Object Text.UTF8Encoding $false))
    cmd /c "git -C `"$repo`" commit -q -F `"$arq`" 2>&1" | Out-Null
    $saida = cmd /c "git -C `"$repo`" push -q 2>&1"
    if ($LASTEXITCODE) {
      cmd /c "git -C `"$repo`" pull --rebase -q 2>&1" | Out-Null
      $saida = cmd /c "git -C `"$repo`" push -q 2>&1"
    }
    if ($LASTEXITCODE) { Write-Host "   Aviso: não consegui enviar o git do $qual ao GitHub: $saida" -ForegroundColor Yellow }
    else { Write-Host "   git do $qual enviado ao GitHub" }
  }
}
# Quando sobram 5 histórias ou menos na fila, o Claude acrescenta mais 25 (rodada curta, só edita a fila)
function ReporHistorias($cfg) {
  $pend = [int](cmd /c "node canais\scripts\historias.mjs pendentes 2>&1")
  if ($pend -gt 5) { return }
  Passo "Faltam só $pend histórias na fila da Lumi: pedindo mais 25 temas bíblicos ao Claude"
  $arq = 'logs\pedido-repor-lumi.md'
  $txt = @"
Tarefa curta, sem perguntas: acrescente 25 histórias NOVAS da Bíblia no fim de canais/lumi/temas/historias.json (série "Lumi na Bíblia",
canal infantil evangélico; leia canais/lumi/POLITICAS.md seções 1 e 2). Rode antes: node canais/scripts/historias.mjs lista.
- Não repita nenhuma história, título ou passagem que já está na lista. Misture Antigo e Novo Testamento.
- Mesmos campos das que já existem: n e ep continuando a numeração (n e ep do último + 1, + 2...), slug (minúsculas com hífen),
  titulo, referencia (livro e capítulos certos), roupa (roupa de turista da turma ligada ao cenário), momento (o momento épico que a
  turma vê), vida_real (o problema da turma em casa ligado à lição), versiculo (curto, com a referência), status "pendente".
- Fiel ao texto bíblico; nada de violência mostrada; Deus nunca com rosto.
- Mantenha o formato do arquivo: um objeto JSON por linha. No fim rode node canais/scripts/historias.mjs validar e corrija até dar ok.
Não faça commit: o .bat envia ao git.
"@
  [IO.File]::WriteAllText((Join-Path $raiz $arq), $txt, (New-Object Text.UTF8Encoding $false))
  $log = "logs\{0}-lumi-repor.txt" -f (Get-Date -Format 'yyyy-MM-dd-HHmm')
  & claude -p "Leia o arquivo $($arq.Replace('\', '/')) inteiro e faça exatamente o que ele pede." --model $cfg.modelo --settings canais/producao/claude-producao.json --allowedTools 'Bash,PowerShell,Read,Write,Edit,Glob,Grep' --output-format text 2>&1 |
    ForEach-Object { Add-Content -Path $log -Value $_ -Encoding UTF8 }
  cmd /c "node canais\scripts\historias.mjs validar 2>&1" | ForEach-Object { Write-Host "   $_" }
  $novo = [int](cmd /c "node canais\scripts\historias.mjs pendentes 2>&1")
  if ($LASTEXITCODE -or $novo -le $pend) { Write-Host "   Aviso: a fila não cresceu (veja $log). Peça ao Claude: 'acrescente 25 histórias na fila da Lumi'." -ForegroundColor Yellow; return }
  Write-Host "   fila agora com $novo histórias pendentes"
  EnviarGit "Lumi: mais $($novo - $pend) histórias bíblicas na fila"
}
function DecidirTamanho($cfg) {
  $json = Get-Content canais\tamanho\temas\temas.json -Raw -Encoding UTF8 | ConvertFrom-Json
  $lista = @($json | ForEach-Object { $_ })   # o PowerShell 5.1 entrega o JSON inteiro como um objeto só
  $continuar = ''
  if ($Slug) { $tema = $lista | Where-Object { $_.slug -eq $Slug } | Select-Object -First 1; if (-not $tema) { throw "Tema não encontrado na fila do Tamanho de Tudo: $Slug" } }
  else {
    $tema = $lista | Where-Object { $_.status -eq 'produzindo' } | Select-Object -First 1
    if (-not $tema) { $tema = $lista | Where-Object { $_.status -eq 'pendente' } | Sort-Object @{ e = { -[int]$_.prioridade } }, n | Select-Object -First 1 }
  }
  if (-not $tema) { throw 'A fila do Tamanho de Tudo acabou: acrescente temas com node scripts/fila.mjs --tamanho adicionar.' }
  $s = $tema.slug
  if (Test-Path "canais\tamanho\videos\$s") { $continuar = "ATENÇÃO: canais/tamanho/videos/$s já existe (produção interrompida): continue de onde parou, sem refazer o que já está bom." }
  $slot = ProximoSlotAkylla $cfg
  $pedido = (Ler 'canais\producao\pedido-tamanho.md').Replace('{{SLUG}}', $s).Replace('{{TITULO}}', $tema.titulo).Replace('{{TIPO}}', $tema.tipo).Replace('{{ANGULO}}', $tema.angulo).Replace('{{CONTINUAR}}', $continuar).Replace('{{QUANDO}}', (Quando $slot)).Replace('{{ACE_MODELOS}}', $aceModelos).Replace('{{ACE}}', $ace)
  return @{ nome = "Tamanho de Tudo: $s - $($tema.titulo) ($($tema.tipo)), para $(Quando $slot) no Akylla" + $(if ($continuar) { ' (retomando)' } else { '' }); pedido = $pedido
    pronto = { (Test-Path "$pastaVideos\$s.mp4") -and [bool]((cmd /c "node canais\scripts\conferir-txt.mjs `"$pastaVideos\$s.txt`" 2>&1") -match '^ok') -and (MedidorOk "$pastaVideos\$s.mp4") }.GetNewClosure()
    descartado = { ((Get-Content canais\tamanho\temas\temas.json -Raw -Encoding UTF8 | ConvertFrom-Json) | Where-Object { $_.slug -eq $s }).status -eq 'descartado' }.GetNewClosure()
    inicio = { cmd /c "cd canais && node scripts\fila.mjs --tamanho marcar $s produzindo 2>&1" | Out-Null }.GetNewClosure()
    concluir = { cmd /c "cd canais && node scripts\fila.mjs --tamanho marcar $s pronto 2>&1" | Out-Null; Write-Host "   tema $s marcado como pronto" }.GetNewClosure()
    msgGit = "Tamanho de Tudo: $s pronto (marcado na fila)" }
}

# Akylla e Tamanho: quando sobram 5 temas ou menos, o Claude acrescenta mais 25 (rodada curta, só mexe na fila)
function ReporTemas($cfg) {
  $op = if ($Canal -eq 'akylla') { '' } else { "--$Canal " }
  $pend = [int](cmd /c "cd canais && node -e ""console.log(JSON.parse(require('fs').readFileSync('$Canal/temas/temas.json','utf8')).filter(t=>t.status==='pendente').length)"" 2>&1")
  if ($pend -gt 5) { return }
  Passo "Faltam só $pend temas na fila de $($Canal): pedindo mais 25 ao Claude"
  $arq = "logs\pedido-repor-$Canal.md"
  $campos = if ($Canal -eq 'tamanho') { 'slug, titulo, categoria, tipo, angulo (mesmos tipos e categorias que já existem)' } else { 'slug, titulo, categoria, angulo (mesmas categorias que já existem)' }
  $txt = @"
Tarefa curta, sem perguntas: crie 25 temas NOVOS para a fila do canal $Canal (canais/$Canal/temas/temas.json).
Leia antes canais/$Canal/POLITICAS.md (nicho, proporção de categorias e o que evitar). Ponha "prioridade": 2 nos temas de carro/segurança, corpo humano e escala (os campeões do canal, producao/BASE-YOUTUBE.md) e rode, a partir de canais/: node scripts/fila.mjs $($op)status
Veja todos os temas que já existem e não repita nenhum (nem parecido). Grave um JSON (lista de objetos com $campos)
em logs/novos-temas-$Canal.json (na raiz do estúdio) e rode, a partir de canais/: node scripts/fila.mjs $($op)adicionar ../logs/novos-temas-$Canal.json
Se ele recusar algum por ser repetido, troque esse tema e rode de novo até dar OK. Não faça commit: o .bat envia ao git.
"@
  [IO.File]::WriteAllText((Join-Path $raiz $arq), $txt, (New-Object Text.UTF8Encoding $false))
  $log = "logs\{0}-$Canal-repor.txt" -f (Get-Date -Format 'yyyy-MM-dd-HHmm')
  & claude -p "Leia o arquivo $($arq.Replace('\', '/')) inteiro e faça exatamente o que ele pede." --model $cfg.modelo --settings canais/producao/claude-producao.json --allowedTools 'Bash,PowerShell,Read,Write,Edit,Glob,Grep,WebSearch' --output-format text 2>&1 |
    ForEach-Object { Add-Content -Path $log -Value $_ -Encoding UTF8 }
  $novo = [int](cmd /c "cd canais && node -e ""console.log(JSON.parse(require('fs').readFileSync('$Canal/temas/temas.json','utf8')).filter(t=>t.status==='pendente').length)"" 2>&1")
  if ($novo -le $pend) { Write-Host "   Aviso: a fila não cresceu (veja $log). Peça ao Claude: 'acrescente 25 temas na fila do $Canal'." -ForegroundColor Yellow; return }
  Write-Host "   fila agora com $novo temas pendentes"
  EnviarGit "$($Canal): mais $($novo - $pend) temas na fila"
}
function ReporFila($cfg) { if ($Canal -eq 'lumi') { ReporHistorias $cfg } else { ReporTemas $cfg } }
function Decidir($cfg) { switch ($Canal) { 'lumi' { DecidirLumi $cfg } 'tamanho' { DecidirTamanho $cfg } 'suporte' { DecidirFila $cfg 'suporte' 'Suporte de TI' (ProximoSlotSuporte $cfg) } 'porque' { DecidirFila $cfg 'porque' 'Por que?' (ProximoSlotAkylla $cfg) } default { DecidirAkylla $cfg } } }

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
    if (& $d.pronto) {
      Passo "Esse vídeo já está pronto em $pastaVideos."
      if ($d.concluir) { & $d.concluir; EnviarGit $d.msgGit; ReporFila $cfg }
      continue
    }
    if ($d.inicio) { & $d.inicio }

    for ($t = 1; $t -le [int]$cfg.tentativas_se_limite; $t++) {
      # O pedido vai por arquivo: o PowerShell 5.1 corta argumentos longos com aspas ao chamar outro programa
      # (14/11/2026 o Claude recebeu só as regras, sem o pedido do vídeo).
      $arqPedido = "logs\pedido-$Canal.md"
      [IO.File]::WriteAllText((Join-Path $raiz $arqPedido), (Ler 'canais\producao\regras-comuns.md') + "`n" + $d.pedido, (New-Object Text.UTF8Encoding $false))
      $pedido = "Leia o arquivo $($arqPedido.Replace('\', '/')) inteiro (é o seu pedido de trabalho desta sessão) e siga exatamente o que ele manda."
      $log = "logs\{0}-{1}.txt" -f (Get-Date -Format 'yyyy-MM-dd-HHmm'), $Canal
      Passo ("Produzindo (tentativa {0}). Leva de 30 min a 2 h. Log: {1}" -f $t, $log)
      $inicio = Get-Date
      # 24/11/2026: no modo "text" o Claude só escreve no fim; uma sessão que caiu depois de 19 min deixou o log vazio e
      # ninguém soube o motivo. Agora o log é criado já no começo e recebe cada passo (stream-json); na tela aparece só o texto.
      [IO.File]::WriteAllText((Join-Path $raiz $log), "# inicio $(Get-Date -Format s) | canal $Canal | tentativa $t | $($d.nome)`r`n", (New-Object Text.UTF8Encoding $false))
      & claude -p $pedido --model $cfg.modelo --settings canais/producao/claude-producao.json --allowedTools 'Bash,PowerShell,Read,Write,Edit,Glob,Grep,Skill,WebSearch,WebFetch' --output-format stream-json --verbose 2>&1 |
        ForEach-Object {
          $linha = "$_"
          Add-Content -Path $log -Value $linha -Encoding UTF8
          try {
            $j = $linha | ConvertFrom-Json -ErrorAction Stop
            if ($j.type -eq 'assistant') { foreach ($c in @($j.message.content)) { if ($c.type -eq 'text' -and $c.text) { Write-Host ("   " + ($c.text -replace '\s+', ' ').Substring(0, [Math]::Min(220, ($c.text -replace '\s+', ' ').Length))) } } }
            elseif ($j.type -eq 'result') { Write-Host "`n$($j.result)" }
          } catch { if ($linha.Trim()) { Write-Host "   $linha" } }
        }
      Add-Content -Path $log -Value "# fim $(Get-Date -Format s) | saida do claude: $LASTEXITCODE" -Encoding UTF8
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
      # MP4 feito mas .txt fora do padrão: diz o motivo (rodando de novo, a sessão retoma e refaz só o que falta)
      Get-ChildItem $pastaVideos -Filter *.txt | Where-Object { $_.LastWriteTime -gt $inicio } | ForEach-Object { cmd /c "node canais\scripts\conferir-txt.mjs `"$($_.FullName)`" 2>&1" } | Where-Object { $_ -notmatch '^ok' } | ForEach-Object { Write-Host "   $_" -ForegroundColor Yellow }
      # MP4 feito mas reprovado no medidor (ritmo/som/duração): mostra o motivo
      if ($Canal -ne 'lumi') {
        $py = Join-Path $raiz 'programas\voz\.venv\Scripts\python.exe'; if (-not (Test-Path $py)) { $py = 'python' }
        Get-ChildItem $pastaVideos -Filter *.mp4 | Where-Object { $_.LastWriteTime -gt $inicio } | ForEach-Object {
          $v = @(& $py -I (Join-Path $raiz 'canais\scripts\medir_video.py') $_.FullName --conferir @(PerfilMedidor) 2>&1)[-1]
          if ("$v".Trim() -ne 'ok') { Write-Host "   Medidor ($($_.Name)): $v" -ForegroundColor Yellow } }
      }
      # O motivo, legível: o resultado final (se houve), o último texto do Claude e a última ferramenta usada
      Write-Host "   O que aconteceu (log completo em $log):" -ForegroundColor Yellow
      $linhas = @(if (Test-Path $log) { Get-Content $log -Encoding UTF8 })
      $res = $null; $textos = @(); $ferr = $null
      foreach ($l in $linhas) {
        try { $j = $l | ConvertFrom-Json -ErrorAction Stop } catch { continue }
        if ($j.type -eq 'result') { $res = $j }
        elseif ($j.type -eq 'assistant') { foreach ($c in @($j.message.content)) { if ($c.type -eq 'text' -and $c.text) { $textos += ($c.text -replace '\s+', ' ') } elseif ($c.type -eq 'tool_use') { $ferr = "$($c.name): $((($c.input | ConvertTo-Json -Compress -Depth 3) -replace '\s+', ' '))" } } }
      }
      if ($res) { Write-Host "   Resultado: $($res.subtype) $(if ($res.is_error) { '(erro)' }) | $(([string]$res.result).Substring(0, [Math]::Min(600, ([string]$res.result).Length)))" }
      else { Write-Host '   A sessão terminou sem resultado final: o Claude fechou no meio do trabalho. Causa comum: falta de memória (música + render juntos, 24/11/2026). Rode de novo: ele retoma de onde parou.' -ForegroundColor Yellow }
      $textos | Select-Object -Last 3 | ForEach-Object { Write-Host "   Claude: $($_.Substring(0, [Math]::Min(300, $_.Length)))" }
      if ($ferr) { Write-Host "   Última ferramenta: $($ferr.Substring(0, [Math]::Min(300, $ferr.Length)))" }
      $linhas | Where-Object { $_ -notmatch '^\s*\{' } | Select-Object -Last 8 | ForEach-Object { Write-Host "   $_" }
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
    # Marca o vídeo como feito/pronto na fila e envia ao GitHub (o MP4 pode ser apagado depois de postado)
    if ($d.concluir) { Passo 'Atualizando o git (fila, painel e texto de postagem)'; & $d.concluir; EnviarGit $d.msgGit }
    ReporFila $cfg
  }
} finally {
  if (-not $SoDecidir) { Remove-Item $trava -ErrorAction SilentlyContinue }
}
# Postagem automática no YouTube do Akylla (14/12/2026): logo depois de produzir, o próprio .bat envia os prontos com a data do .txt
# (privado + publicação agendada, título, descrição, tags, playlist da série e legenda .srt). Só com "postar_youtube": true no
# config e o acesso ao canal configurado (canais/producao/POSTAGEM-YOUTUBE.md). O agente noturno faz isso sozinho no fim.
$postou = $false
if ($feitos -and $Canal -in 'akylla', 'tamanho', 'porque' -and $cfg.agente.postar_youtube -and -not $env:ESTUDIO_AGENTE) {
  if (Test-Path 'C:\estudio-video\youtube-akylla\token.json') {
    Passo 'Enviando ao YouTube do Akylla (agendado na hora do .txt)'
    & (Join-Path $raiz 'programas\voz\.venv\Scripts\python.exe') (Join-Path $raiz 'canais\scripts\postar_youtube.py') enviar --real 2>&1 |
      ForEach-Object { "$_" } | Where-Object { $_ -match 'AGENDADO|PULADO|ERRO|TRAVADO|PARADO|NAO_AUTORIZADO|playlist|legenda|Nada para enviar|Limite' } | ForEach-Object { Write-Host "   $_" }
    $postou = $true
  } else { Write-Host '   YouTube: postagem automática ainda não configurada (canais/producao/POSTAGEM-YOUTUBE.md). Poste pelo .txt.' -ForegroundColor Yellow }
}
Passo $(if ($postou) { "Fim. YouTube: veja acima o que foi agendado (TikTok e comentário fixado continuam à mão). Vídeos e .txt em: $pastaVideos" } else { "Fim. Nada foi publicado. Vídeos e .txt de postagem em: $pastaVideos" })
$feitos | ForEach-Object { Write-Host "   - $_" }
if ($feitos -and -not $env:ESTUDIO_AGENTE) { Start-Process explorer.exe "`"$pastaVideos`"" }  # o agente noturno não abre janelas
