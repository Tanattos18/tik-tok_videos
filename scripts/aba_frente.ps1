# Traz para a frente uma aba do Edge/Chrome pelo titulo, sem digitar nada, e diz qual estava selecionada.
# O navegador so abre a janela "Abrir" na aba da frente. Depois do envio, chame de novo com o titulo
# anterior para devolver a tela como estava.
# Uso: powershell -File scripts/aba_frente.ps1 -Titulo "TikTok Studio"
param([Parameter(Mandatory = $true)][string]$Titulo)

Add-Type -AssemblyName UIAutomationClient, UIAutomationTypes
$A = [System.Windows.Automation.AutomationElement]
$Cond = [System.Windows.Automation.PropertyCondition]
$tipoAba = New-Object $Cond ($A::ControlTypeProperty), ([System.Windows.Automation.ControlType]::TabItem)
$padrao = [System.Windows.Automation.SelectionItemPattern]::Pattern

foreach ($proc in Get-Process msedge, chrome -ErrorAction SilentlyContinue | Where-Object { $_.MainWindowHandle -ne 0 }) {
  $cond = New-Object $Cond ($A::ProcessIdProperty), $proc.Id
  foreach ($janela in $A::RootElement.FindAll([System.Windows.Automation.TreeScope]::Children, $cond)) {
    $abas = $janela.FindAll([System.Windows.Automation.TreeScope]::Descendants, $tipoAba)
    $alvo = $null
    $antes = $null
    foreach ($aba in $abas) {
      $p = $null
      if (-not $aba.TryGetCurrentPattern($padrao, [ref]$p)) { continue }
      if ($p.Current.IsSelected) { $antes = $aba.Current.Name }
      if ($aba.Current.Name -like "*$Titulo*") { $alvo = $p }
    }
    if ($alvo) {
      $alvo.Select()
      Write-Output "OK: aba selecionada. Antes: $antes"
      exit 0
    }
  }
}
Write-Output "ERRO: nenhuma aba com o titulo $Titulo"
exit 1
