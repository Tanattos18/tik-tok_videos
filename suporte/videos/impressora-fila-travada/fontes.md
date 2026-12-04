# Fontes — impressora-fila-travada (conferido em 04/12/2026, duas fontes por passo)

| Passo | Fonte 1 | Fonte 2 |
| --- | --- | --- |
| 1. Cancelar os trabalhos da fila e reiniciar a impressora (desligar, esperar, ligar) | Microsoft Suporte, "Corrigir erros de trabalho de impressão preso na fila no Windows" (support.microsoft.com/windows/fix-print-job-stuck-in-queue-errors-in-windows-9ee21bad-4488-45b5-b497-2d8299bd74aa): cancelar primeiro; limpeza manual só quando falha | Microsoft Q&A, "Print Queue won't clear Windows 10" (learn.microsoft.com/en-us/answers/questions/3797063): ligar e desligar a impressora ajuda a liberar a fila |
| 2. Parar o serviço "Spooler de Impressão" (Windows+R, services.msc) | Microsoft Suporte (mesmo artigo): parar o Print Spooler em services.msc | Dell Suporte, "Como limpar a fila de impressão no Windows" (dell.com/support/kbdoc/000125904): parar o spooler (também net stop spooler) |
| 3. Apagar só os arquivos da pasta C:\Windows\System32\spool\PRINTERS e iniciar o serviço de novo | Microsoft Suporte (mesmo artigo): limpar a pasta PRINTERS e iniciar o spooler | Dell Suporte (mesmo artigo): apagar só os arquivos da pasta PRINTERS, não as outras pastas do spool |
| Por dentro: o Windows guarda cada trabalho na fila do spooler; um trabalho corrompido pode travar os demais | Microsoft Suporte (mesmo artigo) | Ask Leo, "My Print Queue is Stuck" (askleo.com/print-queue-is-stuck) |

Ressalvas: apagar a pasta PRINTERS tira só os trabalhos presos da fila (os arquivos originais não mudam). Precisa de conta de administrador.
Se a fila trava de novo toda hora, pode ser driver: chamar um técnico.
