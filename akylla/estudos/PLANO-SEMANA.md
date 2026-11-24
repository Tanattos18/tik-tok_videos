# Plano 09 a 12/11/2026: 4 vídeos por dia em cada canal

Pedido do usuário (09/11): produzir até quinta, 4 temas por dia nos dois canais, antes do limite de uso.

## Akylla (agenda sozinho; horários 9h, 13h, 18h, 21h de Brasília)

| Dia | 9h | 13h | 18h | 21h |
| --- | --- | --- | --- | --- |
| seg 09 | (hidrelétrica publicada) | foguete ✅ YT+TT | burj-khalifa ✅ YT+TT | boeing-747 (render) |
| ter 10 | canal-do-panama ✅ YT+TT | | | |
| qua 11 | | | | |
| qui 12 | | | | |

- Siga `PROCESSO.md` e a fila (`node scripts/fila.mjs proximo`). Vídeos de ~75 s estão saindo bem.
- YouTube: o script de envio em uma chamada de JS (servir_arquivo + DataTransfer + execCommand insertText nos
  `#textbox`) funciona; data: abrir o seletor e clicar no dia; hora: abrir a lista e clicar no `tp-yt-paper-item`
  com o texto "HH:00"; fuso: primeira opção "(GMT-0300) Horário local".
- **TikTok fica pendente** em todos: o envio precisa do clique do usuário em "Selecionar vídeo" (o Windows não
  deixa a automação abrir a janela). Juntar e enviar em lote quando ele estiver presente.
- Registrar: `node scripts/fila.mjs marcar SLUG agendado ...` e `node ../painel/registrar.mjs SLUG "Título" publicado "notas" roteiro arquivo`.

## Lumi (só até `revisao`; nada publicado sem o usuário)

- Câmera nova (planos de 6 a 12 s, cortes no início do verso) em `lumi/src/clipe/motor.ts`.
- Palco reaproveitável `lumi/src/clipe/palco.ts` + 12 músicas configuradas em `lumi/src/clipe/novos.ts`
  (capas automáticas em `capasNovas.tsx`).
- Músicas geram em fila (ACE-Step, ~40 min cada): pulo, dez, trem, bomdia, feira, chuva, bichos, formas,
  futebol, parabens, natal, dormir. **Os .json que ainda não existem são cópias do pulo.json (provisórias)**:
  o `alinhar.py` sobrescreve quando a música fica pronta. Não commitar os provisórios.
- Para cada música pronta: `bash audio/ace/preparar.sh NOME` e depois `bash render-clipes.sh Nome:nome`
  (clipe + Short + capa em `renders/`). Registrar no painel em `revisao`.
- Proposta de dias: ter 10 = pulo, dez, trem, bomdia; qua 11 = feira, chuva, bichos, formas;
  qui 12 = futebol, parabens, natal, dormir (horários do canal: 6h, 10h, 14h, 18h).

## Estado em 09/11 10:30

- Lumi: Pulo pronto (revisão). Uma fila automática em segundo plano prepara e renderiza cada música assim que o
  ACE-Step termina (dez → dormir). Se a sessão cair, refazer: `bash audio/ace/preparar.sh NOME && bash render-clipes.sh Nome:nome`.
- Akylla: Panamá agendado 10/11 9h. Boeing 747 renderizando (vai para 09/11 21h).
- Chrome travou com um aviso "Sair do site?" do Studio: se acontecer, pedir ao usuário para fechar e abrir de novo.
