# Preenche a janela "Abrir" do Windows aberta pelo navegador ao clicar em "Selecionar video".
# Serve para enviar arquivos acima dos 10 MB da extensao. Rode ANTES do clique, em segundo plano.
# So age em janela de arquivo do Edge/Chrome que surgiu depois do inicio do script.
# Espere a linha "PRONTO" antes de clicar (a compilacao inicial leva alguns segundos).
# Uso: powershell -File canal/escolher_arquivo.ps1 -Arquivo CAMINHO.mp4 [-Segundos 60]
param(
  [Parameter(Mandatory = $true)][string]$Arquivo,
  [int]$Segundos = 60,
  [switch]$UsarAberta  # aceita uma janela ja aberta (so quando se sabe que ela e deste envio)
)

$caminho = (Resolve-Path -LiteralPath $Arquivo).Path

Add-Type -TypeDefinition @"
using System;
using System.Collections.Generic;
using System.Runtime.InteropServices;
using System.Text;
public static class JanelaAbrir {
  delegate bool EnumProc(IntPtr h, IntPtr p);
  [DllImport("user32.dll")] static extern bool EnumWindows(EnumProc f, IntPtr p);
  [DllImport("user32.dll", CharSet = CharSet.Unicode)] static extern int GetClassName(IntPtr h, StringBuilder s, int n);
  [DllImport("user32.dll")] static extern bool IsWindowVisible(IntPtr h);
  [DllImport("user32.dll")] public static extern bool IsWindow(IntPtr h);
  [DllImport("user32.dll")] static extern uint GetWindowThreadProcessId(IntPtr h, out uint pid);
  [DllImport("user32.dll", CharSet = CharSet.Unicode)] static extern IntPtr FindWindowEx(IntPtr pai, IntPtr depois, string classe, string titulo);
  [DllImport("user32.dll")] static extern IntPtr GetDlgItem(IntPtr h, int id);
  [DllImport("user32.dll", CharSet = CharSet.Unicode)] static extern IntPtr SendMessage(IntPtr h, uint m, IntPtr w, string l);
  [DllImport("user32.dll", CharSet = CharSet.Unicode)] static extern IntPtr SendMessage(IntPtr h, uint m, IntPtr w, StringBuilder l);
  [DllImport("user32.dll")] static extern bool PostMessage(IntPtr h, uint m, IntPtr w, IntPtr l);

  static IntPtr Campo(IntPtr janela) {
    IntPtr ex = FindWindowEx(janela, IntPtr.Zero, "ComboBoxEx32", null);
    if (ex == IntPtr.Zero) return IntPtr.Zero;
    IntPtr combo = FindWindowEx(ex, IntPtr.Zero, "ComboBox", null);
    return combo == IntPtr.Zero ? IntPtr.Zero : FindWindowEx(combo, IntPtr.Zero, "Edit", null);
  }

  public static List<long> Listar() {
    List<long> lista = new List<long>();
    EnumWindows((h, p) => {
      StringBuilder classe = new StringBuilder(32);
      GetClassName(h, classe, 32);
      if (classe.ToString() != "#32770" || !IsWindowVisible(h) || Campo(h) == IntPtr.Zero) return true;
      uint pid; GetWindowThreadProcessId(h, out pid);
      string nome;
      try { nome = System.Diagnostics.Process.GetProcessById((int)pid).ProcessName.ToLowerInvariant(); }
      catch { return true; }
      if (nome == "msedge" || nome == "chrome") lista.Add(h.ToInt64());
      return true;
    }, IntPtr.Zero);
    return lista;
  }

  public static bool Preencher(long id, string caminho) {
    IntPtr janela = new IntPtr(id);
    IntPtr campo = Campo(janela);
    IntPtr abrir = GetDlgItem(janela, 1);
    if (campo == IntPtr.Zero || abrir == IntPtr.Zero) return false;
    SendMessage(campo, 0x000C, IntPtr.Zero, caminho); // WM_SETTEXT
    StringBuilder lido = new StringBuilder(1024);
    SendMessage(campo, 0x000D, new IntPtr(1024), lido); // WM_GETTEXT
    if (lido.ToString() != caminho) return false;
    return PostMessage(abrir, 0x00F5, IntPtr.Zero, IntPtr.Zero); // BM_CLICK
  }
}
"@

$jaAbertas = if ($UsarAberta) { @() } else { [JanelaAbrir]::Listar() }
Write-Output "PRONTO: pode clicar"
$limite = (Get-Date).AddSeconds($Segundos)
while ((Get-Date) -lt $limite) {
  $novas = @([JanelaAbrir]::Listar() | Where-Object { $jaAbertas -notcontains $_ })
  if ($novas.Count -gt 1) { Write-Output "ERRO: mais de uma janela nova; nada foi feito"; exit 2 }
  if ($novas.Count -eq 1) {
    Start-Sleep -Milliseconds 800
    if (-not [JanelaAbrir]::Preencher($novas[0], $caminho)) { Write-Output "ERRO: nao consegui preencher a janela"; exit 3 }
    $fim = (Get-Date).AddSeconds(10)
    while ((Get-Date) -lt $fim -and [JanelaAbrir]::IsWindow([IntPtr]::new($novas[0]))) { Start-Sleep -Milliseconds 200 }
    if ([JanelaAbrir]::IsWindow([IntPtr]::new($novas[0]))) { Write-Output "ERRO: a janela continuou aberta"; exit 4 }
    Write-Output "OK: arquivo escolhido"
    exit 0
  }
  Start-Sleep -Milliseconds 250
}
Write-Output "ERRO: nenhuma janela de arquivo apareceu em $Segundos s"
exit 1
