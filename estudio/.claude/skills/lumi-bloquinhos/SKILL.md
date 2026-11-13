---
name: lumi-bloquinhos
description: Cria, renderiza, faz a capa, envia e agenda episódios do canal infantil "Lumi Bloquinhos" (YouTube, 16:9, mundo de blocos, trio Lumi, Eloá e Miguel, músicas grudentas geradas no ACE-Step). Use quando o usuário pedir um episódio novo, uma música, uma capa, a descrição ou o agendamento desse canal, ou mexer nos personagens dele.
---

# Canal Lumi Bloquinhos

Projeto em `canal/lumi`. O passo a passo completo, com comandos, padrões e armadilhas, está em
`canal/lumi/PROCESSO.md`: leia e siga do início ao fim.

**Sempre primeiro:** `node scripts/politicas.mjs --lumi` (a partir de `canal/`). As políticas valem para todo
episódio e Short sem o usuário precisar repetir. Se ele der uma ideia, crítica ou regra nova, registre antes de
produzir: `node scripts/politicas.mjs --lumi adicionar SEÇÃO "regra"` (seções: `--lumi secoes`), troque a regra
antiga se houver conflito, faça commit e diga em uma linha o que ficou registrado.

Estratégia desde 09/11/2026 (`canal/lumi/ESTRATEGIA-2.md`, aprovada): nada de vídeo só de música; 1 episódio
longo por dia + 4 Shorts dele; turma em foco; músicas mais animadas. Nada é publicado antes da revisão do usuário.

Resumo do que nunca muda:
- Um vídeo por vez, do roteiro à revisão, e só então o próximo.
- 16:9 e só a versão grande do MP4 (historinha com mínimo de 5 minutos; clipe de 2 a 3).
- Trio principal fixo: Lumi, Eloá (7 anos) e Miguel (9 anos, irmão mais velho). Bubu e Tuca são coadjuvantes.
  Personagem novo só se o usuário pedir.
- Música nova e original por episódio (andamento: ver políticas), gerada com `audio/ace/musica.py`. Referências que o usuário
  mandar servem só para medir números (velocidade, tom, equilíbrio de frequências); nunca copiar letra,
  melodia ou voz, nem usar a gravação como referência de timbre.
- Nada do Minecraft (nome, personagens, texturas) no vídeo, no título ou nas tags.
- Antes de mexer no YouTube, confirmar que o canal ativo é o Lumi Bloquinhos.
