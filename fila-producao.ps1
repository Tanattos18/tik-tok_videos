<#
  Produz em sequência os vídeos combinados em 11/11/2026, um de cada vez, sem publicar nada:
    - Lumi Bloquinhos: EP 10 a EP 17 (só o episódio longo, sem Shorts);
    - Akylla Studio: 4 vídeos por dia (9h, 13h, 18h e 21h) de 12/11 a 18/11/2026.
  Cada vídeo sai em renders\ (Lumi) ou canal\renders\ (Akylla) com um .txt ao lado (tema, horário, título e descrição).

    .\canal\fila-producao.ps1              roda a fila (pode fechar e abrir de novo: ele pula o que já está pronto)
    .\canal\fila-producao.ps1 -SoListar    mostra o que falta, sem gastar limite

  Ordem: alterna por dia (episódio da Lumi do dia, depois os vídeos do Akylla daquele dia).
  Se o Claude parar (por exemplo, limite de uso), espera 30 min e tenta de novo, até 12 vezes.
#>
param(
  [datetime]$Inicio = '2026-11-12',
  [datetime]$Fim = '2026-11-18',
  [switch]$SoListar,
  [switch]$SoAkylla
)
$ErrorActionPreference = 'Stop'
$raiz = Split-Path $PSScriptRoot -Parent
Set-Location $raiz
[Console]::OutputEncoding = [Text.Encoding]::UTF8
$fazer = Join-Path $PSScriptRoot 'fazer-video.ps1'
if (-not $SoListar) { New-Item -ItemType Directory -Force logs | Out-Null; Start-Transcript -Append -Path ('logs\fila-{0}.txt' -f (Get-Date -Format 'yyyy-MM-dd')) | Out-Null }
$horas = 9, 13, 18, 21
# Vídeos do Akylla que já estavam prontos ou em produção antes da fila (só falta o .txt, se faltar)
$jaFeitos = @{ '2026-11-12 09' = 'chuveiro-eletrico'; '2026-11-12 13' = 'turbo' }

function Pronto($job) {
  if ($job.canal -eq 'lumi') {
    return [bool](Get-ChildItem renders -Filter ('lumi-ep{0:D2}-*.txt' -f $job.ep) -ErrorAction SilentlyContinue)
  }
  if ($job.txt) { return Test-Path "canal\renders\$($job.txt).txt" }
  $marca = '{0} às {1:D2}h' -f $job.data.ToString('dd/MM/yyyy'), $job.hora
  foreach ($f in Get-ChildItem canal\renders -Filter *.txt -ErrorAction SilentlyContinue) {
    if ((Get-Content $f.FullName -Raw -Encoding UTF8) -match [regex]::Escape($marca) -and (Test-Path ($f.FullName -replace '\.txt$', '.mp4'))) { return $true }
  }
  return $false
}

# Monta a fila
$fila = @()
$fila += [pscustomobject]@{ canal = 'lumi'; ep = 10; data = [datetime]'2026-11-11'; hora = 0; txt = '' }
for ($d = $Inicio; $d -le $Fim; $d = $d.AddDays(1)) {
  foreach ($h in $horas) {
    $chave = '{0} {1:D2}' -f $d.ToString('yyyy-MM-dd'), $h
    $fila += [pscustomobject]@{ canal = 'akylla'; ep = 0; data = $d; hora = $h; txt = $(if ($jaFeitos[$chave]) { $jaFeitos[$chave] } else { '' }) }
  }
  $ep = 8 + ($d - [datetime]'2026-11-09').Days
  if ($ep -le 17) { $fila += [pscustomobject]@{ canal = 'lumi'; ep = $ep; data = $d; hora = 0; txt = '' } }
}
# Lumi do dia antes do Akylla do mesmo dia
$fila = $fila | Sort-Object @{ e = { $_.data } }, @{ e = { if ($_.canal -eq 'lumi') { 0 } else { 1 } } }, @{ e = { $_.hora } }

function Nome($j) {
  if ($j.canal -eq 'lumi') { return 'Lumi EP {0} ({1})' -f $j.ep, $j.data.ToString('dd/MM') }
  $s = 'Akylla {0} {1:D2}h' -f $j.data.ToString('dd/MM'), $j.hora
  if ($j.txt) { $s += " (.txt de $($j.txt))" }
  return $s
}

if ($SoAkylla) { $fila = @($fila | Where-Object { $_.canal -eq 'akylla' }) }
$faltam = @($fila | Where-Object { -not (Pronto $_) })
Write-Host ("Fila: {0} itens, faltam {1}." -f $fila.Count, $faltam.Count) -ForegroundColor Cyan
$faltam | ForEach-Object { Write-Host ('  - ' + (Nome $_)) }
if ($SoListar) { return }

# Espera alguma produção que já esteja rodando (por exemplo, aberta pelo .bat)
while (Get-CimInstance Win32_Process -Filter "Name='claude.exe'" | Where-Object { $_.CommandLine -match '\s-p\s' }) {
  Write-Host ("{0:HH:mm} Outra produção ainda está rodando; espero 5 min..." -f (Get-Date)) -ForegroundColor Yellow
  Start-Sleep -Seconds 300
}

foreach ($j in $faltam) {
  for ($tentativa = 1; $tentativa -le 12 -and -not (Pronto $j); $tentativa++) {
    Write-Host ("`n##### {0:dd/MM HH:mm} {1} (tentativa {2})" -f (Get-Date), (Nome $j), $tentativa) -ForegroundColor Green
    if ($j.canal -eq 'lumi') {
      & powershell -NoProfile -ExecutionPolicy Bypass -File $fazer lumi -Ep $j.ep -Data $j.data.ToString('yyyy-MM-dd') -SemShorts
    } elseif ($j.txt) {
      & powershell -NoProfile -ExecutionPolicy Bypass -File $fazer akylla -Txt $j.txt -Data $j.data.ToString('yyyy-MM-dd') -Hora $j.hora
    } else {
      & powershell -NoProfile -ExecutionPolicy Bypass -File $fazer akylla -Data $j.data.ToString('yyyy-MM-dd') -Hora $j.hora
    }
    if (-not (Pronto $j)) {
      Write-Host ("{0:HH:mm} Não ficou pronto (talvez o limite de uso). Nova tentativa em 30 min." -f (Get-Date)) -ForegroundColor Yellow
      Start-Sleep -Seconds 1800
    }
  }
  if (-not (Pronto $j)) { Write-Host ("Desisti de {0} depois de 12 tentativas; sigo para o próximo." -f (Nome $j)) -ForegroundColor Red }
}
Write-Host "`nFila terminada. Confira renders\, canal\renders\ e o painel." -ForegroundColor Cyan
