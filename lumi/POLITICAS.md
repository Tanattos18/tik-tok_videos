# Políticas do canal Lumi Bloquinhos

Lido **antes de criar qualquer episódio ou Short** (`node scripts/politicas.mjs --lumi`, a partir de `canais/`).
Toda ideia ou correção nova do usuário entra aqui (`node scripts/politicas.mjs --lumi adicionar SEÇÃO "regra"`).
Se uma regra nova contradiz uma antiga, a nova vale: atualize ou remova a antiga.
Detalhes técnicos: `lumi/PROCESSO.md`. Estratégia: `lumi/ESTRATEGIA-2.md` (aprovada em 09/11/2026).

## 1. Nicho e temas
- "A turma da Lumi": aventuras de amizade com música, mundo de blocos, crianças de 3 a 6 anos.
- Aprendizado dentro da história (cor, número, forma, bicho, rotina, sentimento), nunca aula.
- Rodízio: seg rotina, ter aprender brincando, qua bichos e natureza, qui sentimentos e amizade, sex festa e dança,
  sáb aventura, dom coletânea dos Shorts.
- Nada do Minecraft (nome, personagens, texturas) no vídeo, título ou tags.

## 2. Personagens
- Trio fixo e modelo 3D atual aprovado: Lumi (líder curiosa, lanterna, "Vamos descobrir!", apressada),
  Eloá (7, criativa e cantora, "Tive uma ideia!", quer tudo do jeito dela), Miguel (9, irmão mais velho,
  construtor forte e tímido, "Deixa que eu construo!", vergonha de falar).
- Bubu (sapinho) e Tuca (tartaruga): participações curtas. Personagem novo só se o usuário pedir.
- Toda história tem cena com os três falando entre si; a narradora fala pouco.
- Fórmula: problema → cada um tenta do seu jeito → não dá sozinho → juntam as forças → música de celebração.
- Quadro fixo 'Lumi ensina': nos momentos de alegria ou de ideia a Lumi solta 1 a 3 frases curtas em inglês ligadas ao tema; sempre inglês, depois o significado em português, depois a turma repete junto; a palavra aparece grande e colorida na tela com a tradução embaixo (09/11/2026)

## 3. Música
- Nada de vídeo só de música (decisão de 09/11/2026); a música faz parte do episódio.
- Animada: 110 a 128 BPM (testar antes de mudar o padrão), funk/forró/axé infantil, pergunta e resposta entre
  o trio, palmas e onomatopeias, refrão de 4 versos com gesto para imitar.
- Letra e melodia sempre originais; referência só para medir números. Não afinar voz falada.
- Vinheta de abertura fixa (marca do canal).
- A música termina junto com o canto: o fim de cada música é cortado no começo do silêncio (o ACE-Step deixa 7 a 10 s mudos no fim); a turma nunca fica dançando sem som. O corte é automático em audio/gerar.py (crítica de 12/11/2026) (12/11/2026)

## 4. Formato
- 1 episódio longo por dia (6 a 8 min, 16:9) + 4 Shorts (9:16, 30 a 50 s) do mesmo episódio:
  refrão com a dança, momento engraçado, pergunta para a criança, cena da solução.
- Começar com 1 episódio a cada 2 dias até o modelo de episódio ficar pronto.
- Cenários reaproveitáveis: casa da turma, fazenda, floresta, praia, cidade de blocos.
- Câmera calma: planos longos, turma inteira no quadro, nada cortado (crítica de 09/11/2026).
- Um dos 4 Shorts de cada episódio é 'A palavra em inglês da Lumi' (20 a 30 s) (09/11/2026)
- O EP 08 'Arruma, Arruma!' é o modelo aprovado do formato novo: copiar src/ep8 e audio/ep8 para o próximo episódio; alongar a história para 6 a 8 min e cada Short para 30 a 50 s; o 1º quadro do Short do refrão começa perto da turma (09/11/2026)

## 5. Capa
- Rosto grande de um personagem com expressão forte, 1 a 3 palavras, fundo de uma cor; título visível no 1º quadro.

## 6. Conferência
- Folha de contato com 1 quadro por plano antes do render; corrigir antes de renderizar.
- Depois: duração, -14 LUFS, quadros do MP4 e dos Shorts.

## 7. Publicação
- **Nada é publicado ou agendado antes da revisão do usuário**: pronto = `revisao` no painel.
- Conferir que o canal ativo é o Lumi Bloquinhos antes de mexer no YouTube.
- Só a versão grande do MP4.
- Antes de publicar, configurar tudo no YouTube Studio: título, descrição com capítulos, capa, conteúdo para crianças, uso de IA sim, idioma Português (Brasil), categoria Filme e animação, conceitos automáticos desligados, remix só do áudio; episódio no horário e os 4 Shorts espalhados no mesmo dia; esperar a verificação do YouTube (programar 30 min à frente em vez de publicar na hora) (09/11/2026)
- No YouTube Studio, a hora do agendamento às vezes não pega na primeira tentativa: conferir o valor do campo de hora antes de clicar em Programar e, no fim, abrir cada vídeo e conferir a hora salva (09/11/2026)
- Desde 13/11/2026 o usuário posta sozinho: a produção (Fazer video Lumi.bat) só cria o episódio longo (sem Shorts), a capa e o .txt completo (modelo em producao/modelo-postagem-lumi.txt) em videos-prontos/lumi/ (13/11/2026)

## 8. Ideias e ajustes do usuário (histórico)
- 09/11/2026: estratégia 2 aprovada (episódio diário + 4 Shorts, turma em foco, músicas mais animadas).
- 09/11/2026: não gostou das mudanças dos clipes; cortes e enquadramento precisam ser corrigidos como combinado.
- 09/11/2026: Quadro fixo 'Lumi ensina': nos momentos de alegria ou de ideia a Lumi solta 1 a 3 frases curtas em inglês ligadas ao tema; sempre inglês, depois o significado em português, depois a turma repete junto; a palavra aparece grande e colorida na tela com a tradução embaixo → seção 2
- 09/11/2026: Um dos 4 Shorts de cada episódio é 'A palavra em inglês da Lumi' (20 a 30 s) → seção 4
- 09/11/2026: O EP 08 'Arruma, Arruma!' é o modelo aprovado do formato novo: copiar src/ep8 e audio/ep8 para o próximo episódio; alongar a história para 6 a 8 min e cada Short para 30 a 50 s; o 1º quadro do Short do refrão começa perto da turma → seção 4
- 09/11/2026: Antes de publicar, configurar tudo no YouTube Studio: título, descrição com capítulos, capa, conteúdo para crianças, uso de IA sim, idioma Português (Brasil), categoria Filme e animação, conceitos automáticos desligados, remix só do áudio; episódio no horário e os 4 Shorts espalhados no mesmo dia; esperar a verificação do YouTube (programar 30 min à frente em vez de publicar na hora) → seção 7
- 09/11/2026: No YouTube Studio, a hora do agendamento às vezes não pega na primeira tentativa: conferir o valor do campo de hora antes de clicar em Programar e, no fim, abrir cada vídeo e conferir a hora salva → seção 7
- 12/11/2026: A música termina junto com o canto: o fim de cada música é cortado no começo do silêncio (o ACE-Step deixa 7 a 10 s mudos no fim); a turma nunca fica dançando sem som. O corte é automático em audio/gerar.py (crítica de 12/11/2026) → seção 3
- 13/11/2026: Desde 13/11/2026 o usuário posta sozinho: a produção (Fazer video Lumi.bat) só cria o episódio longo (sem Shorts), a capa e o .txt completo (modelo em producao/modelo-postagem-lumi.txt) em videos-prontos/lumi/ → seção 7
