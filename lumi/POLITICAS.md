# Políticas do canal Lumi Bloquinhos: série "Lumi na Bíblia"

Lido **antes de criar qualquer episódio** (`node scripts/politicas.mjs --lumi`, a partir de `canais/`).
Toda ideia ou correção nova do usuário entra aqui (`node scripts/politicas.mjs --lumi adicionar SEÇÃO "regra"`).
Se uma regra nova contradiz uma antiga, a nova vale: atualize ou remova a antiga.
Detalhes técnicos: `lumi/PROCESSO.md` (seção 10, série bíblica). Fila de histórias: `lumi/temas/historias.json`.

## 1. Nicho e temas
- **Desde 16/11/2026 o canal é evangélico**: a turma conta histórias da Bíblia (decisão do usuário; piloto EP 14 "O Mar se Abriu!" aprovado).
- A turma visita a história **como turista**: está lá, vê tudo acontecer de perto e comenta baixinho. Ex.: no Mar Vermelho vê
  Moisés estender a mão e a multidão atravessar; em Jonas, de roupa de mergulho, vê o grande peixe engolir Jonas.
- Público: crianças de 3 a 8 anos e famílias evangélicas. Uma história por episódio, na ordem de `temas/historias.json`.
- Toda história liga a um sentimento da vida real da turma (medo, ciúme, desobediência, gratidão, perdão...).
- Nada do Minecraft (nome, personagens, texturas) no vídeo, título ou tags.

## 2. Fidelidade à Bíblia
- A turma **só observa**: nunca muda nada na história, nunca ajuda o personagem bíblico, nunca resolve o problema.
- A narração segue o texto bíblico; referência na tela (ex.: "Êxodo 14") e no `historia.py`. Nada inventado que contradiga o texto.
- Use as palavras da Bíblia: Jonas foi engolido por um "grande peixe" (a turma pode perguntar se é baleia).
- Deus aparece como luz, nuvem, coluna de fogo e voz, **nunca com rosto**. Jesus pode aparecer nas histórias dos Evangelhos.
- Partes duras (morte, guerra, castigo) contadas de leve, sem mostrar violência: "o mar voltou para o seu lugar".
- O usuário (ou um pastor) revisa o texto bíblico antes de postar; o piloto ainda aguarda essa revisão.

## 3. Personagens
- Trio fixo e modelo 3D aprovado: Lumi (líder curiosa, lanterna), Eloá (7, criativa e cantora), Miguel (9, irmão mais velho,
  forte e tímido). Bubu e Tuca: participações curtas. Personagem novo da turma só se o usuário pedir.
- **Roupa de turista** de cada história (chapéu de sol, binóculo, capa de chuva, roupa de mergulho...), ligada ao cenário.
- Personagens bíblicos são adultos de blocos (túnica = vestido, `barba`, `veu`, `cajado` em `src/turma/pessoa.ts`); povo em multidão instanciada.
- Toda história tem cena com os três falando entre si; a narradora conta a parte bíblica.
- Entrada e saída da história: a Lumi abre a Bíblia e acende a lanterna sobre a página ("Lâmpada para os meus pés é a tua
  palavra", Salmo 119:105). Nada de "portal mágico" nem "máquina do tempo".
- Quadro fixo **"Versículo da Lumi"** (no lugar do 'Lumi ensina' em inglês): na volta, a Lumi diz um versículo curto com a
  referência, a turma repete junto e ele aparece grande e colorido na tela.
- Voz da Lumi: francisca +2% com afinação 1.10 (escolha do usuário em 16/11/2026). Não usar a thalita: ela é Multilingual e escorrega para o espanhol com tom de robô (16/11/2026)

## 4. Música
- Louvor infantil original a cada episódio, ligado à história, com o versículo ou a lição na letra.
- Animado: 110 a 128 BPM, palmas, mãos para cima, refrão de 4 versos com gesto para imitar.
- Letra e melodia sempre originais; referência só para medir números. Não afinar voz falada.
- A música termina junto com o canto: corte garantido no máximo 3,5 s depois da última palavra cantada (`audio/gerar.py`,
  crítica de 12/11 e 16/11/2026: a turma ficava dançando 20 a 30 s sem som). Conferir na folha de contato.
- A abertura usa só o começo do louvor (intro + 1º refrão, uns 40 s); a música inteira volta no fim.

## 5. Formato
- 1 episódio longo (6 a 8 min, 16:9), sem Shorts (o usuário posta sozinho).
- Estrutura: louvor (40 s) → vida real (problema da turma) → Bíblia aberta e clarão → a história em 3 ou 4 cenas →
  o momento épico → volta para casa, lição e Versículo da Lumi → louvor inteiro → tchau.
- O **EP 14 "O Mar se Abriu!" é o modelo aprovado**: copie `src/ep14` e `audio/ep14` e troque a história, o cenário e as roupas.
- Câmera calma: planos longos, turma inteira no quadro, nada cortado (crítica de 09/11/2026).
- Sem legenda das falas no vídeo (pedido do usuário em 16/11/2026); só a letra do louvor aparece na tela, no karaokê (16/11/2026)
- Enquadramento: nenhum personagem cortado no meio. Ou a turma inteira aparece de corpo inteiro, ou o personagem do close aparece sozinho, com os outros totalmente fora do quadro. A câmera do modelo (src/ep14/camera.ts) recua sozinha quando alguém fica cortado na borda; na folha de contato, confira um quadro de CADA plano procurando gente cortada (crítica do usuário ao EP 14) (16/11/2026)

- Acabamento novo (26/11/2026, em src/turma/visual3d.ts, vale para todo episódio): detalhe de superfície procedural e tratamento de cor (mais contraste e saturação). A Lumi NÃO usa o céu físico (Sky.js), o HDRI, a água nem o terreno da base do Akylla: ela tem céu próprio (noite, deserto, aurora) e o teste deixou as cores lavadas. (26/11/2026)
- Enquadramento (26/11/2026, pedido do usuário): personagens sempre no centro da tela, mesmo com as mudanças de câmera (src/turma/enquadrar.ts, centralizar(); modelo no EP 18). Sem personagem em cena, vale a mira do plano. (26/11/2026)
- Kit de cenário (26/11/2026, src/kit/, vitrine na composição KitLumi): quintal vivo (enfeites, nuvens, passarinhos, borboletas, cachorro), cenário bíblico pronto, figurantes e multidão em toda cena bíblica, bichos, efeitos de momento-chave, água de blocos e lugares da vida real (sala, quarto, igrejinha). Episódio novo monta a cena com o kit. (26/11/2026)

## 6. Capa
- **A turma inteira (Lumi, Eloá e Miguel) aparece na capa**, de roupa de turista, no cenário do momento épico da história
  (pedido do usuário em 16/11/2026: a Eloá ficou de fora na 1ª capa do EP 14).
- 1 a 3 palavras grandes, fundo de uma cor ligada à história, título visível no 1º quadro, logo LUMI no canto.

## 7. Conferência
- Folha de contato com 1 quadro por plano antes do render; corrigir antes de renderizar.
- Depois: duração, -14 a -15 LUFS, quadros do MP4.

## 8. Publicação
- **Nada é publicado ou agendado antes da revisão do usuário**: pronto = `revisao` no painel.
- Desde 13/11/2026 o usuário posta sozinho: a produção (Fazer video Lumi.bat) cria o episódio longo, a capa e o .txt completo
  (modelo em producao/modelo-postagem-lumi.txt) em videos-prontos/lumi/.
- Configuração no YouTube: conteúdo para crianças, uso de IA sim, português (Brasil), categoria Filme e animação,
  conceitos automáticos desligados, remix só do áudio. Tags: história bíblica infantil, nome da história, louvor infantil.
- Conferir que o canal ativo é o Lumi Bloquinhos antes de mexer no YouTube.
- Só a versão grande do MP4.

## 9. Ideias e ajustes do usuário (histórico)
- 09/11/2026: estratégia 2 (episódio diário, turma em foco, músicas mais animadas); planos mais longos e enquadramento conferido.
- 09/11/2026: quadro 'Lumi ensina' em inglês (substituído em 16/11/2026 pelo Versículo da Lumi).
- 12/11/2026: a música termina junto com o canto (corte do silêncio do ACE-Step).
- 13/11/2026: o usuário posta sozinho; a produção não faz Shorts.
- 16/11/2026: **canal vira evangélico, série "Lumi na Bíblia"**: a turma visita as histórias da Bíblia como turista (piloto EP 14 aprovado).
- 16/11/2026: corte garantido da música 3,5 s depois da última palavra (ainda sobrava 20 a 30 s de dança sem som) → seção 4.
- 16/11/2026: a turma inteira aparece na capa → seção 6.
- 16/11/2026: Sem legenda das falas no vídeo (pedido do usuário em 16/11/2026); só a letra do louvor aparece na tela, no karaokê → seção 5
- 16/11/2026: Enquadramento: nenhum personagem cortado no meio. Ou a turma inteira aparece de corpo inteiro, ou o personagem do close aparece sozinho, com os outros totalmente fora do quadro. A câmera do modelo (src/ep14/camera.ts) recua sozinha quando alguém fica cortado na borda; na folha de contato, confira um quadro de CADA plano procurando gente cortada (crítica do usuário ao EP 14) → seção 5
- 16/11/2026: Voz da Lumi: francisca +2% com afinação 1.10 (escolha do usuário em 16/11/2026). Não usar a thalita: ela é Multilingual e escorrega para o espanhol com tom de robô → seção 3
- 26/11/2026: Acabamento novo (26/11/2026, em src/turma/visual3d.ts, vale para todo episódio): detalhe de superfície procedural e tratamento de cor (mais contraste e saturação). A Lumi NÃO usa o céu físico (Sky.js), o HDRI, a água nem o terreno da base do Akylla: ela tem céu próprio (noite, deserto, aurora) e o teste deixou as cores lavadas. → seção 5
- 26/11/2026: Enquadramento (26/11/2026, pedido do usuário): personagens sempre no centro da tela, mesmo com as mudanças de câmera (src/turma/enquadrar.ts, centralizar(); modelo no EP 18). Sem personagem em cena, vale a mira do plano. → seção 5
- 26/11/2026: Kit de cenário (26/11/2026, src/kit/, vitrine na composição KitLumi): quintal vivo (enfeites, nuvens, passarinhos, borboletas, cachorro), cenário bíblico pronto, figurantes e multidão em toda cena bíblica, bichos, efeitos de momento-chave, água de blocos e lugares da vida real (sala, quarto, igrejinha). Episódio novo monta a cena com o kit. → seção 5
