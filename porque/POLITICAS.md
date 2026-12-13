# Políticas do formato "Por que?" (Akylla Studio)

Formato criado em 13/12/2026 a pedido do usuário, depois de estudar um Short de curiosidade com bonecos 2D (427 mil views em
1 dia num canal de 578 inscritos). Posta **no YouTube e no TikTok do Akylla Studio**, dividindo os horários com o Akylla e o
Tamanho (até 2 por dia somando os três, 12h e 19h). Modelo: `videos/janela-aviao-redonda-v2` (a v1 ficou chapada e com pouca gente).

## 1. Nicho
Perguntas de **"Por que [coisa do dia a dia é assim]?"** sobre engenharia, transporte, carro, avião, casa, corpo e tecnologia.
A resposta é uma **história verdadeira com gente** e termina ligando o passado a algo que o espectador vê hoje.
Prioridade (campeões do canal, `producao/BASE-YOUTUBE.md`): carro e segurança, avião, corpo humano.
Evitar: tema que só tem "curiosidade de lista", hipótese sem consenso apresentada como fato, política, religião, tragédia recente.

## 2. Estrutura do roteiro (35 a 60 s; v2 de 13/12/2026: história com protagonista e falas)
1. **Pergunta** no quadro 0, grande na tela (3 a 6 palavras): "POR QUE A JANELA / É REDONDA?".
2. **História com gente** (ano, lugar, quem): o problema, o que deu errado, o mistério.
3. **O porquê** mostrado com desenho simples: setas de força, corte, lupa, comparação com objeto do dia a dia (clipe, balão).
4. **Ligação com hoje** ("desde então...", "repara na próxima vez...").
5. **Fecho**: comentário de UMA palavra ligado ao tema e último quadro emendando no primeiro (loop). Nunca pedido de inscrição.
Cada fato em **duas fontes** em `fontes.md` antes do roteiro; número incerto vira "milhares", "quase", "mais de".
Narração: `falar_natural.py --voz antonio --velocidade +10% --pausa 0.22`; falas dos personagens com `[francisca]` e `[brian]` (estrangeiro).

## 3. Visual (2D, nada de 3D)
- Bonecos de cabeça grande do `src/gente.tsx` do piloto (tipos: passageiro, passageira, engenheiro, piloto, comissária,
  repórter; expressões, piscada, respiração, pulo, tremer). Personagens e desenho **próprios**: nunca copiar os de outro canal.
- Peças do `src/arte.tsx` (céu, nuvem, avião, janela, linhas de força, manômetro, clipe, lupa, chip de ano, interrogação).
  Tema novo: copie a pasta do piloto e desenhe as peças novas no mesmo estilo (contorno escuro `#1e1b2e`, cores chapadas).
- Um corte com coisa nova a cada ~2 s (24 cenas no piloto); dentro da cena só aproximação lenta; "chicote" só na troca de bloco.
  **Proibido**: zoom brusco, flash branco, tremida de câmera (reprovados em 26/11/2026).
- **Fundos em tons médios** (o medidor reprova tela quase branca): bege `#c7b48f`, aço `#b3bdc9`, céu `#2f86d6 → #8cc6ee`.
- Legenda dupla: frase da narração pequena no topo (caixa escura) + **uma palavra grande** no centro (y≈1170, Baloo 2 800,
  contorno grosso), palavras-chave em amarelo `#ffd23f`. Rosto nunca embaixo da palavra grande.

## 4. Som
Narração na frente; trilha própria (ACE-Step ou uma de `tamanho/trilhas/` que não tenha sido usada no vídeo anterior) nivelada
20 dB abaixo da voz (`scripts/nivelar_trilha.py`) e tocada com `volumeTrilha`; efeitos da biblioteca CC0 em cada ação
(`sons/efeitos.py` do piloto) e **um fundo contínuo baixo** (ronco de cabine, rua, oficina) para não haver silêncio morto.

## 5. Conferência
`python -I canais/scripts/medir_video.py VIDEO --conferir --min-dur 30 --max-dur 62` tem que dar `ok`; folha de contato de
1 quadro por segundo: cada quadro diz o que a fala diz e nenhum rosto fica embaixo da palavra grande.

## 6. Postagem (o usuário posta)
`.txt` no modelo `producao/modelo-postagem-porque.txt`: título até 50 caracteres com a pergunta (sem hashtag), descrição
50+ palavras, playlist "Por quê?", comentário fixado com pergunta de escolha, legenda `.srt`.

## 9. Histórico
- 13/12/2026: formato criado; piloto "Por que a janela do avião é redonda?" (49,6 s, medidor ok). O usuário achou fraco.
- 13/12/2026: v2 com protagonista (Arnold Hall), falas com boca sincronizada (voz brian com sotaque inglês), fundo desfocado, luz e vinheta (57,2 s, medidor ok).
