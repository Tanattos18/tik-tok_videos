<#
  Lote da Lumi pedido em 12/11/2026, um de cada vez e sem publicar:
    1. EP 10 corrigido (músicas cortadas no fim do canto: a turma não dança mais sem som) e renderizado de novo;
    2. EP 11 (quinta 12/11) e EP 12 (sexta 13/11), só o episódio longo, sem Shorts.
  Espera qualquer produção do Claude que já esteja rodando. Se o limite de uso acabar, espera 30 min e tenta de novo.
  Pode fechar e abrir de novo: pula o que já está pronto.
#>
$ErrorActionPreference = 'Stop'
$raiz = Split-Path $PSScriptRoot -Parent
Set-Location $raiz
[Console]::OutputEncoding = [Text.Encoding]::UTF8
New-Item -ItemType Directory -Force logs | Out-Null
Start-Transcript -Append -Path ('logs\lumi-lote-{0}.txt' -f (Get-Date -Format 'yyyy-MM-dd')) | Out-Null
Get-ChildItem env: | Where-Object { $_.Name -match '^(ANTHROPIC|CLAUDE)' } | ForEach-Object { Remove-Item ("env:" + $_.Name) -ErrorAction SilentlyContinue }
$fazer = Join-Path $PSScriptRoot 'fazer-video.ps1'
$mp4ep10 = 'renders\lumi-ep10-cade-a-mamae-do-pintinho.mp4'
$inicioLote = [datetime]'2026-11-12 10:00'

function Pronto($n) {
  if ($n -eq 10) { return (Test-Path $mp4ep10) -and ((Get-Item $mp4ep10).LastWriteTime -gt $inicioLote) -and ((Get-Item ($mp4ep10 -replace '\.mp4$', '.txt')).LastWriteTime -gt $inicioLote) }
  $txt = Get-ChildItem renders -Filter ('lumi-ep{0:D2}-*.txt' -f $n) -ErrorAction SilentlyContinue
  return [bool]($txt -and (Test-Path ($txt[0].FullName -replace '\.txt$', '.mp4')))
}

while (Get-CimInstance Win32_Process -Filter "Name='claude.exe'" | Where-Object { $_.CommandLine -match '\s-p\s' }) {
  Write-Host ("{0:HH:mm} Outra produção ainda está rodando; espero 5 min..." -f (Get-Date)) -ForegroundColor Yellow
  Start-Sleep -Seconds 300
}

$pedido10 = @"
REGRA DESTA RODADA: não crie nem renderize Shorts, não publique nada. Escreva tudo em português.
Use a skill lumi-bloquinhos e leia as políticas (a partir de canal/: node scripts/politicas.mjs --lumi).
Correção pedida pelo usuário em 12/11/2026: no fim de cada música a turma ficava pulando sem som por vários segundos.
O áudio do EP 10 já foi gerado de novo com a correção (canal/lumi/audio/gerar.py agora corta a música no começo do
silêncio): canal/lumi/src/ep10/linha.json e canal/lumi/public/ep10.wav, cada música com 70,9 s e o episódio com 6 min 49 s.
Não gere o áudio de novo. Faça a folha de contato do LumiEp10 (COMP=LumiEp10 REBUILD=1 bash folha.sh ...), confira
principalmente o fim de cada música e os planos que mudaram de tempo, corrija o que precisar e renderize de novo em
renders/lumi-ep10-cade-a-mamae-do-pintinho.mp4 (substitui o antigo, que tinha o defeito), com -14 LUFS.
Confira no MP4 que, quando a música acaba, a cena seguinte já começa (sem dança muda).
Atualize renders/lumi-ep10-cade-a-mamae-do-pintinho.txt: duração, capítulos com os tempos novos, e tire a parte dos Shorts.
Atualize o painel (node painel/registrar.mjs lumi-ep10 ... etapa "revisao") e faça commit e push no repositório canal.
No fim, escreva um resumo curto.
"@

foreach ($n in 10, 11, 12) {
  for ($t = 1; $t -le 10 -and -not (Pronto $n); $t++) {
    Write-Host ("`n##### {0:dd/MM HH:mm} Lumi EP {1} (tentativa {2})" -f (Get-Date), $n, $t) -ForegroundColor Green
    if ($n -eq 10) {
      $log = "logs\{0}-lumi-ep10.txt" -f (Get-Date -Format 'yyyy-MM-dd-HHmm')
      & claude -p $pedido10 --allowedTools 'Bash,PowerShell,Read,Write,Edit,Glob,Grep,Skill' --output-format text 2>&1 | Tee-Object -FilePath $log
    } else {
      $data = ([datetime]'2026-11-09').AddDays($n - 8).ToString('yyyy-MM-dd')
      & powershell -NoProfile -ExecutionPolicy Bypass -File $fazer lumi -Ep $n -Data $data -SemShorts
    }
    if (-not (Pronto $n)) {
      Write-Host ("{0:HH:mm} EP {1} não ficou pronto (talvez o limite de uso). Nova tentativa em 30 min." -f (Get-Date), $n) -ForegroundColor Yellow
      Start-Sleep -Seconds 1800
    }
  }
}
Write-Host "`nLote da Lumi terminado. Confira renders\ e o painel." -ForegroundColor Cyan
