# Políticas do canal Akylla Studio ("como funciona por dentro")

Lido **antes de criar qualquer vídeo** (`node scripts/politicas.mjs`, a partir de `canais/`). Toda ideia ou correção nova do usuário entra
aqui (`node scripts/politicas.mjs adicionar SEÇÃO "regra"`) e passa a valer para todos os vídeos seguintes.
Se uma regra nova contradiz uma antiga, a nova vale: atualize ou remova a antiga.
Detalhes técnicos de cada etapa: `PROCESSO.md`. Estudos: `ESTUDO-NICHO.md`, `NICHO-AKYLLA.md`, `ESTRATEGIA-VISUAL.md`.

## 1. Nicho e temas
- Nicho: "as máquinas do seu dia a dia" — 60% carro e moto, 30% casa, 10% tema de teste (aprovado 09/11/2026).
- Megaestruturas, obras e corpo humano só como tema de teste. Armas: não.
- Ordem: a da fila (`node scripts/fila.mjs proximo`). Tema pedido pelo usuário entra com `fila.mjs adicionar` e vai primeiro.
- Cada vídeo com gancho, câmera, estrutura e cenário diferentes dos já feitos (ver `jaUsados`).

## 2. Roteiro e voz
- 60 a 90 s. O resultado no 1º segundo (frase-pergunta ou número), nada de "hoje vamos ver".
- Frases curtas, uma ideia por frase, voz conversada. Final que volta ao começo (loop).
- Conferir cada fato técnico; se algo for incerto, dizer no vídeo. Sem raiva, medo ou promessa falsa.
- Voz: Antônio do Edge (`falar_natural.py --voz antonio --velocidade +8%`), sem pontos finais nas linhas.

## 3. Visual 3D
- Sempre `aplicarVisual3d` + `compositor3d` + `focar` (base/visual3d.ts): sombra real, oclusão, brilho, desfoque de fundo.
- Iluminação de estúdio (principal quente, contraluz fria), fundo em degradê, nunca cor lisa chapada.
- Materiais por tipo: metal brilhante, borracha fosca, plástico meio brilho, vidro transparente, pintura com verniz.
- Modelos refinados e detalhados; usar e ampliar a biblioteca `base/biblioteca/` (carro, motor, roda, casa) em vez de começar do zero.
- Cena com vida: câmera sempre em movimento lento; partículas, vibração, peças girando; raio-X ou corte em vez de trocar de cena; a peça citada acende.
- 9:16; peça comprida em pé ou vista de três quartos (nunca cortada sem querer); o assunto ocupa pelo menos 1/3 da tela.

## 4. Informação na tela
- No máximo **1 informação por vez** além da legenda.
- Etiqueta curta (1 a 3 palavras) presa à peça, entra com a palavra falada e sai em 2 a 3 s.
- Número grande só quando é o assunto, sozinho, no terço de cima.
- Legenda curta (2 a 4 palavras), embaixo, discreta. Texto entre y=168 e y=1330, nada abaixo de 28 px.
- Gancho só no começo; o 1º quadro é a capa (título visível em t=0).
- Identidade: cores `#8b3dff → #3b6bff → #12d6ff`, fontes Space Grotesk + Inter.

## 5. Som
- Efeitos reais CC0 da Openverse (skill `sons-openverse`) junto dos sintetizados; trilha leve só com licença registrada.
- Áudio final: -14 LUFS, pico até -1 dBTP, voz acima de tudo.

## 6. Conferência antes do render (portão de qualidade)
- Folha de contato com 1 quadro por plano; corrigir antes de renderizar.
- Cada quadro: assunto grande e inteiro, no máximo 1 informação, nada escondendo o objeto.
- Depois do render: duração, LUFS e alguns quadros do MP4.

## 7. Publicação
- Akylla publica sem pedir aprovação (exceção autorizada pelo usuário em 06/11/2026); conferir que o canal ativo é Akylla Studio.
- 4 vídeos por dia, 9h, 13h, 18h e 21h (Brasília), mesmo horário no YouTube e no TikTok, com o agendamento da própria rede.
- TikTok: o envio precisa do clique do usuário em "Selecionar vídeo"; juntar os vídeos e pedir de uma vez.
- Descrição: pergunta do gancho + "Entre em … e veja o que acontece lá dentro." + `#comofunciona #pordentro #animacao3d #tema`.
- Registrar na fila (`fila.mjs marcar`), no painel (`programas/painel/registrar.mjs`, na raiz do estúdio) e fazer commit.
- Posts da comunidade (aba Posts do YouTube): 2 a 3 por semana, alternando enquete ('qual máquina você quer ver por dentro?', com temas do nicho no começo da fila) e prévia com imagem do próximo vídeo; texto curto, uma pergunta só; o tema mais votado sobe na fila. 1ª enquete publicada em 09/11/2026: https://www.youtube.com/post/UgkxRYw9WUtjZIIyMBVY99NCOqtt1dWEecLK (09/11/2026)
- Facebook: Página 'Akylla Studio' (https://www.facebook.com/profile.php?id=61596215889143, criada em 09/11/2026, categoria Criador de conteúdo digital). Só o Akylla vai para o Facebook, só vídeos 9:16, como Reels, no mesmo horário do YouTube e do TikTok (agendar pelo Meta Business Suite/Planner da Página). Postar como a Página, nunca pelo perfil pessoal. O envio do arquivo precisa do clique do usuário (o Facebook bloqueia o envio automático, igual ao TikTok) (09/11/2026)
- Desde 13/11/2026 o usuário posta sozinho: a produção (Fazer video Akylla.bat) só cria o MP4 e o .txt completo (modelo em producao/modelo-postagem-akylla.txt) em videos-prontos/akylla; o Claude não publica nem agenda (13/11/2026)

## 8. Custo zero e limites
- Nada pago, sem conta ou chave de API. Modelos/texturas/sons só CC0 ou licença livre, com crédito registrado.
- Rodar no máximo 1 render pesado por vez (a máquina trava o Chrome se houver 3 processos pesados).
- Excluir só para a Lixeira.

## 9. Ideias e ajustes do usuário (histórico)
<!-- novas regras entram aqui pelo script, com data; depois de aplicadas na seção certa, podem ser resumidas -->
- 09/11/2026: dar mais vida ao 3D, modelos mais refinados, tela sem poluição; melhorar aos poucos, um degrau por lote (`ESTRATEGIA-VISUAL.md`).
- 09/11/2026: sempre ler estas políticas antes de criar um vídeo, para não precisar repetir instruções.
- 09/11/2026: Posts da comunidade (aba Posts do YouTube): 2 a 3 por semana, alternando enquete ('qual máquina você quer ver por dentro?', com temas do nicho no começo da fila) e prévia com imagem do próximo vídeo; texto curto, uma pergunta só; o tema mais votado sobe na fila. 1ª enquete publicada em 09/11/2026: https://www.youtube.com/post/UgkxRYw9WUtjZIIyMBVY99NCOqtt1dWEecLK → seção 7
- 09/11/2026: Facebook: Página 'Akylla Studio' (https://www.facebook.com/profile.php?id=61596215889143, criada em 09/11/2026, categoria Criador de conteúdo digital). Só o Akylla vai para o Facebook, só vídeos 9:16, como Reels, no mesmo horário do YouTube e do TikTok (agendar pelo Meta Business Suite/Planner da Página). Postar como a Página, nunca pelo perfil pessoal. O envio do arquivo precisa do clique do usuário (o Facebook bloqueia o envio automático, igual ao TikTok) → seção 7
- 13/11/2026: Desde 13/11/2026 o usuário posta sozinho: a produção (Fazer video Akylla.bat) só cria o MP4 e o .txt completo (modelo em producao/modelo-postagem-akylla.txt) em videos-prontos/akylla; o Claude não publica nem agenda → seção 7
