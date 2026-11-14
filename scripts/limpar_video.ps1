# Depois que um video esta agendado ou publicado nas duas redes, manda os pesados dele para a Lixeira.
# Mantem o codigo e o roteiro (akylla/videos/SLUG), que evitam repetir o tema. Nao apaga em definitivo.
# Uso (a partir de canais/): powershell -File scripts/limpar_video.ps1 -Slug SLUG
param([Parameter(Mandatory = $true)][string]$Slug)

$raiz = Split-Path -Parent $PSScriptRoot
$temas = Get-Content -Raw -Encoding UTF8 (Join-Path $raiz "akylla\temas\temas.json") | ConvertFrom-Json
$tema = $temas | Where-Object { $_.slug -eq $Slug }

if (-not $tema) { Write-Output "ERRO: tema $Slug nao existe"; exit 1 }
if ($tema.status -notin @("agendado", "publicado")) { Write-Output "ERRO: $Slug ainda esta como $($tema.status)"; exit 2 }
if (-not $tema.youtube -or -not $tema.tiktok) { Write-Output "ERRO: falta o registro de uma das redes em $Slug"; exit 3 }

Add-Type -AssemblyName Microsoft.VisualBasic
$arquivos = @(Get-ChildItem (Join-Path $raiz "..\videos-prontos\akylla") -File -Filter "$Slug*" -ErrorAction SilentlyContinue)
$arquivos += @(Get-ChildItem (Join-Path $raiz "akylla\videos\$Slug\public") -File -Include *.wav, *.mp3 -Recurse -ErrorAction SilentlyContinue)
foreach ($a in $arquivos) {
  [Microsoft.VisualBasic.FileIO.FileSystem]::DeleteFile($a.FullName, "OnlyErrorDialogs", "SendToRecycleBin")
  Write-Output "Lixeira: $($a.Name)"
}
Write-Output "OK: $($arquivos.Count) arquivo(s) de $Slug na Lixeira"
