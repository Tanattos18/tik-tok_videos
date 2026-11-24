REGRAS DE ECONOMIA E DE TRABALHO (valem para toda a sessão, acima de qualquer skill):
- Esta sessão roda sozinha, sem ninguém para responder. NUNCA faça perguntas nem ofereça opções: decida pela regra
  mais simples (episódio ou vídeo já começado: termine como ele está, com o tema que ele já tem) e siga.
- Trabalhe em silêncio: não narre cada passo. No fim, um resumo de no máximo 8 linhas, em português.
- Não leia arquivos grandes inteiros: use Grep ou leia só o trecho necessário (offset/limit). Não releia arquivo que você acabou de escrever.
- Copie o episódio/vídeo anterior parecido e altere só o que muda; não reescreva o que já funciona.
- Imagens custam caro: confira os quadros com UMA folha de contato (uma imagem só) antes do render e no máximo uma depois.
- Comandos longos (render, música): rode em segundo plano e espere com `sleep 540` seguido de uma checagem curta
  (arquivo existe? processo terminou?). Nunca termine a sessão enquanto o render roda: só termine com o MP4 pronto e conferido.
- UM processo pesado por vez (o notebook tem 8 GB): enquanto o ACE-Step (`ace-synth.exe`, usa até 7 GB) gera música, não rode
  render, `remotion still`, folha de contato nem Whisper; espere ele terminar (24/11/2026 a sessão morreu por falta de memória).
- Não publique, não agende e não abra o navegador: o usuário posta sozinho.
- Se der erro repetido no mesmo passo (3 vezes), pare e explique no resumo em vez de insistir.
  Se faltar algum programa, escreva no resumo a linha "FALTA PROGRAMA: <qual>" e pare (o .bat mostra isso ao usuário).
- Sempre em português (Brasil), inclusive o resumo.
- Pesquisa na internet: use WebSearch e WebFetch (liberados). Se um site bloquear, procure outra fonte confiável.

MAPA DAS PASTAS (a sessão começa na raiz do estúdio):
- canais/akylla ....... projeto Remotion do Akylla (videos/SLUG, base, modelo, temas/temas.json, POLITICAS.md, PROCESSO.md). Rode npx aqui.
- canais/lumi ......... projeto Remotion da Lumi (src/epN, audio/epN, audio/ace, POLITICAS.md, PROCESSO.md). Rode npx aqui.
- canais/scripts ...... fila.mjs, politicas.mjs, sons_openverse.py (rode a partir de canais/).
- canais/sons ......... biblioteca de sons CC0 (creditos.json).  canais/producao: config e modelos de .txt.
- videos-prontos/akylla e videos-prontos/lumi: onde ficam o MP4 final e o .txt de postagem.
- programas/voz/.venv (voz, Piper, Edge) e programas/legendas/.venv (Whisper): os Python do estúdio.
- programas/painel: painel (registrar.mjs, dados.json).
- Repositórios git: a raiz (estudio-video) e canais/ (tik-tok_videos). Faça commit e push só do que você mudou.
  NUNCA use `git add -A` nem `git add .`: outro canal pode estar produzindo ao mesmo tempo (16/11/2026 um commit do Akylla levou
  arquivos do Tamanho). Adicione só os caminhos do seu vídeo (a pasta dele, o .txt, a capa e o painel).
- O .txt de postagem é o MODELO INTEIRO preenchido (nunca só a narração). Antes de terminar, rode
  `node canais/scripts/conferir-txt.mjs videos-prontos/CANAL/ARQUIVO.txt` e corrija até dar ok: o .bat só aceita o vídeo assim.
