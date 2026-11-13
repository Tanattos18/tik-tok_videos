<#
  Leva as peças do estúdio (fora do canal) para o git do canal, e de volta num computador novo.

    .\canal\estudio-sync.ps1 -Salvar      copia do estúdio para canal\estudio\ (depois faça commit e push)
    .\canal\estudio-sync.ps1 -Instalar    num computador novo: monta o estúdio a partir do git e instala o que dá

  Vai para o git: scripts de voz e legendas, painel, skills do Claude (.claude\skills), CLAUDE.md, README,
  os .bat e as listas de dependências. NÃO vai: vozes do Piper, ambientes Python (.venv), node_modules,
  vídeos renderizados e o ACE-Step (são grandes; o -Instalar recria ou explica como baixar).
  Estrutura esperada: <pasta do estúdio>\canal  (este repositório fica dentro da pasta do estúdio).
#>
param([switch]$Salvar, [switch]$Instalar)
$ErrorActionPreference = 'Stop'
$canal = $PSScriptRoot
$raiz = Split-Path $canal -Parent
$guarda = Join-Path $canal 'estudio'
[Console]::OutputEncoding = [Text.Encoding]::UTF8

# origem (no estúdio) -> filtro de arquivos
$itens = @(
  @{ p = 'voz'; f = '*.py', 'requirements.txt' },
  @{ p = 'voz\amostras'; f = '*' },
  @{ p = 'legendas'; f = '*.py', 'requirements.txt' },
  @{ p = 'painel'; f = '*.html', '*.mjs', 'dados.json' },
  @{ p = '.claude'; f = 'launch.json' },
  @{ p = '.'; f = 'CLAUDE.md', 'README.md', '*.bat', '.gitignore' }
)

function Copiar($de, $para, $filtros, $recursivo) {
  New-Item -ItemType Directory -Force $para | Out-Null
  $args = @($de, $para) + $filtros + @('/XO', '/NFL', '/NDL', '/NJH', '/NJS', '/NP', '/XD', '.venv', '__pycache__', 'node_modules', 'vozes')
  if ($recursivo) { $args += '/E' }
  robocopy @args | Out-Null
}

if ($Salvar) {
  foreach ($i in $itens) { Copiar (Join-Path $raiz $i.p) (Join-Path $guarda $i.p) $i.f $false }
  Copiar (Join-Path $raiz '.claude\skills') (Join-Path $guarda '.claude\skills') @('*') $true
  Write-Host "Estúdio copiado para canal\estudio. Agora: git -C canal add estudio && git -C canal commit && git -C canal push" -ForegroundColor Cyan
  return
}

if ($Instalar) {
  Write-Host '1. Copiando o estúdio do git para a pasta de cima...' -ForegroundColor Cyan
  foreach ($i in $itens) { Copiar (Join-Path $guarda $i.p) (Join-Path $raiz $i.p) $i.f $false }
  Copiar (Join-Path $guarda '.claude\skills') (Join-Path $raiz '.claude\skills') @('*') $true
  foreach ($b in Get-ChildItem (Join-Path $canal 'atalhos') -Filter *.bat) { Copy-Item $b.FullName $raiz -Force }
  New-Item -ItemType Directory -Force (Join-Path $raiz 'renders'), (Join-Path $raiz 'logs') | Out-Null

  Write-Host '2. Conferindo programas (Node, Python, ffmpeg, git)...' -ForegroundColor Cyan
  $falta = @()
  foreach ($p in 'node', 'python', 'ffmpeg', 'git') { if (-not (Get-Command $p -ErrorAction SilentlyContinue)) { $falta += $p } }
  if ($falta) { Write-Host ("Instale antes (grátis): {0}. Ex.: winget install OpenJS.NodeJS Python.Python.3.14 Gyan.FFmpeg Git.Git" -f ($falta -join ', ')) -ForegroundColor Yellow }

  Write-Host '3. Ambientes Python das vozes e das legendas...' -ForegroundColor Cyan
  foreach ($p in @(@{ d = 'voz'; r = 'requisitos-voz.txt' }, @{ d = 'legendas'; r = 'requisitos-legendas.txt' })) {
    $venv = Join-Path $raiz "$($p.d)\.venv"
    if (-not (Test-Path $venv)) { python -m venv $venv }
    & "$venv\Scripts\python.exe" -m pip install -q -r (Join-Path $guarda $p.r)
  }

  Write-Host '4. Pacotes dos vídeos (npm install)...' -ForegroundColor Cyan
  foreach ($d in $canal, (Join-Path $canal 'lumi')) { Push-Location $d; npm install --no-fund --no-audit | Out-Null; Pop-Location }
  if (-not (Get-Command claude -ErrorAction SilentlyContinue)) { npm install -g @anthropic-ai/claude-code | Out-Null }

  Write-Host "`nFalta fazer à mão (uma vez):" -ForegroundColor Yellow
  Write-Host "- Vozes do Piper (só se usar Piper; o padrão é a voz do Edge): baixe pt_BR-faber/cadu/jeff-medium (.onnx e .onnx.json) de huggingface.co/rhasspy/piper-voices para voz\vozes\"
  Write-Host "- ACE-Step (músicas da Lumi): compile o acestep.cpp em %LOCALAPPDATA%\estudio-video\acestep e baixe os modelos (veja canal\lumi\PROCESSO.md)"
  Write-Host "- Login do Claude Code: rode 'claude', digite /login e escolha 'Claude account with subscription'"
  Write-Host "Depois é só usar 'Fazer video Akylla.bat' e 'Fazer video Lumi.bat' na pasta do estúdio." -ForegroundColor Cyan
  return
}
Write-Host 'Use -Salvar (estúdio -> git) ou -Instalar (git -> computador novo).'
