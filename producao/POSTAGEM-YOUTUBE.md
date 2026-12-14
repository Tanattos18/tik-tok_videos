# Postagem automática no YouTube do Akylla Studio (API oficial, grátis)

Autorizada pelo usuário em 30/11/2026 e ampliada em 14/12/2026 ("vamos automatizar o canal"). Envia ao YouTube do Akylla os vídeos
**prontos** do Akylla, do Tamanho de Tudo e do "Por que?", cada um **privado com a data do `.txt`**: o YouTube publica sozinho na hora.
Quem envia: o próprio `Fazer video ... .bat`, logo depois de produzir (14/12/2026), e o `Agente diario.bat` no fim da noite.
O TikTok e o comentário fixado continuam à mão (a API do TikTok exige aprovação do app; a do YouTube não deixa fixar).

## O que ele copia do `.txt` (seção YouTube)
| `.txt` | No YouTube |
| --- | --- |
| Postar em: dd/mm/aaaa às HHh | privado + publicação agendada nessa hora |
| TÍTULO / DESCRIÇÃO / TAGS | título, descrição (com as hashtags) e tags |
| Categoria (Ciência e tecnologia) | categoria 28 |
| Idioma: Português (Brasil) | idioma do vídeo e do título |
| Público: NÃO é para crianças | "não é conteúdo para crianças" |
| Conteúdo alterado ou sintético: NÃO | "não" |
| Comentário fixado | publicado pelo canal quando o vídeo fica público (**fixe no celular**) |
| Playlist (série) | põe o vídeo na playlist com esse nome (cria pública se não existir) |
| `SLUG.srt` ao lado do MP4 | legenda em Português (Brasil) |

Antes de enviar ele confere: MP4 existe, medidor `ok` com a duração do canal (61-80 s; Por que? 61-95 s), `conferir-txt` ok, data pelo menos 30 min no futuro, título até 100
caracteres, tags até 500, nada de `<` `>`, nunca o mesmo vídeo duas vezes. Depois: escreve o link no `.txt`, marca
`agendado` na fila e manda ao git. Até 5 envios por dia (a cota grátis da API dá uns 6; cada vídeo gasta ~1.600 do envio + 400 da legenda + 50 da playlist, de 10.000).
O que a API **não** faz: vídeo relacionado do Short, fixar comentário e capa de Short (o YouTube escolhe o quadro): continuam no celular.

## Configurar (uma vez, no notebook pessoal)
1. **Projeto no Google Cloud** (console.cloud.google.com, com a conta dona do canal Akylla). Pode ser o mesmo projeto que o
   DKS GAMES usava. Ative a **YouTube Data API v3** (APIs e serviços → Biblioteca).
2. **Tela de consentimento OAuth**: tipo Externo, nome "Estúdio Akylla", seu e-mail. Em **Status de publicação**, clique em
   **Publicar app** ("Em produção"). Em "Teste" a autorização vence a cada 7 dias e o agente para.
   O Google vai mostrar "app não verificado" no login: é o seu próprio app, pode seguir (Avançado → Acessar).
3. **Credenciais → Criar ID do cliente OAuth → App para computador**. Baixe o JSON e salve como
   `C:\estudio-video\youtube-akylla\client_secret.json` (fora do git e fora do AppData; nunca envie esse arquivo).
4. `Atualizar estudio.bat` (instala as bibliotecas do Google na venv de voz).
5. `Agente diario.bat` → **Y** (abre o navegador: entre na conta e **escolha o canal Akylla Studio**). Ele grava qual é o canal
   e se recusa a postar em outro.
6. `Agente diario.bat` → **T** (teste: mostra, vídeo por vídeo, tudo o que enviaria, sem enviar).

## A trava do Google (importante)
Projeto da API **sem auditoria** do Google: todo vídeo enviado pela API fica **travado em privado** e a data é ignorada
(provável motivo dos Shorts do DKS GAMES com 0 views). O agente percebe sozinho (vídeo privado depois da hora, ou sem data
logo no envio), **para a postagem automática** e avisa no relatório da manhã. Aí há dois caminhos:
- pedir a **auditoria** (grátis, demora semanas): formulário "YouTube API Services - Audit and Quota Extension Form"
  (developers.google.com/youtube/v3/guides/quota_and_compliance_audits). Explique que é uma ferramenta própria que
  publica os vídeos do seu canal;
- enquanto isso, postar à mão pelo `.txt` e desligar com `"postar_youtube": false` em `canais/producao/config.json`.
Depois da auditoria aprovada: apague a linha `"travado"` de `C:\estudio-video\youtube-akylla\config.json`.

## Comandos (na raiz do estúdio)
```
programas\voz\.venv\Scripts\python canais\scripts\postar_youtube.py autorizar
programas\voz\.venv\Scripts\python canais\scripts\postar_youtube.py enviar          (teste)
programas\voz\.venv\Scripts\python canais\scripts\postar_youtube.py enviar --real
programas\voz\.venv\Scripts\python canais\scripts\postar_youtube.py conferir
```
Registro de tudo em `C:\estudio-video\youtube-akylla\log.txt`.
