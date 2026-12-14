# Políticas do canal Akylla Studio ("como funciona por dentro")

**Desde 14/12/2026 o formato do Akylla é o "pixel por dentro" (`canais/producao/FORMATO-PIXEL.md`, modelo `videos/demo-pixel`):**
máquina em 3D pixelado, som sincronizado com cada explosão, escalada de velocidade, 62-75 s. Ele vale acima das regras de
"história com gente" deste arquivo (que continuam valendo para o Tamanho de Tudo).

Lido **antes de criar qualquer vídeo** (`node scripts/politicas.mjs`, a partir de `canais/`). Toda ideia ou correção nova do usuário entra
aqui (`node scripts/politicas.mjs adicionar SEÇÃO "regra"`) e passa a valer para todos os vídeos seguintes.
Se uma regra nova contradiz uma antiga, a nova vale: atualize ou remova a antiga.
Detalhes técnicos de cada etapa: `PROCESSO.md`. Estudos antigos (contexto): `estudos/ESTUDO-NICHO.md`, `estudos/NICHO-AKYLLA.md`, `estudos/ESTRATEGIA-VISUAL.md`.

## 1. Nicho e temas
- Nicho: "as máquinas do seu dia a dia" — 60% carro e moto, 30% casa, 10% tema de teste (aprovado 09/11/2026).
- Megaestruturas, obras e corpo humano só como tema de teste. Armas: não.
- Ordem: a da fila (`node scripts/fila.mjs proximo`). Tema pedido pelo usuário entra com `fila.mjs adicionar` e vai primeiro.
- Cada vídeo com gancho, câmera, estrutura e cenário diferentes dos já feitos (ver `jaUsados`).

## 2. Roteiro e voz (formato "história com gente", padrão desde 24/11/2026)
- **Siga `canais/producao/FORMATO-HISTORIA.md`** (aprovado pelo usuário no piloto `videos/catalisador-historia`, que é o modelo).
- Conflito com pessoa e consequência no 1º segundo (é o título); contexto em 1 frase (ano, lugar, quem); tensão; o "por dentro"
  como solução/reviravolta; número com comparação brasileira; final que volta ao começo. Nada de "hoje vamos ver" nem aula.
- Só histórias verdadeiras, cada fato com duas fontes em `fontes.md`. Se algo for incerto, dizer no vídeo. Sem raiva, medo ou promessa falsa.
- 62 a 75 s (mínimo 61: o TikTok só paga acima de 1 minuto, 14/12/2026; o teste de 35-45 s foi encerrado; `producao/BASE-YOUTUBE.md`, que vale acima deste arquivo: gancho em pergunta de 3 a 6 palavras no quadro 0, série, SEO e variação; receita de retenção de 26/11/2026, FORMATO-HISTORIA.md seção 0: cortes que mostram algo novo a cada 1,5-2,5 s sem zoom brusco nem flash, rosto em close, som sem buracos, comentário de uma palavra e loop, medidor obrigatório). Voz: Antônio do Edge (`falar_natural.py --voz antonio --velocidade +10%`), sem pontos finais nas linhas.

## 3. Visual 3D
- Um mundo, não uma peça no vazio: cena nova a cada 1 a 3 s, vários lugares, **gente** (kit `base/kit/boneco3d.ts`: boneco
  próprio do canal, multidão e quadros), números como objetos. O close "por dentro" continua com o capricho de antes.
- Sempre `aplicarVisual3d` + `compositor3d` + `focar` (base/visual3d.ts): sombra real, oclusão, brilho, desfoque de fundo.
- Materiais por tipo; usar e ampliar a biblioteca `base/biblioteca/` (carro, motor, roda, casa) e o kit; mais claro e colorido.
- 9:16; o assunto da cena ocupa pelo menos 1/3 da tela; câmera nunca dentro de parede ou prédio (tela bege).

## 4. Informação na tela
- Gancho em 2 linhas grandes no 1º quadro (é a capa), some em ~3,5 s.
- **Legenda grande no centro** (y ~1130): 1 a 2 palavras por vez, a palavra falada em amarelo (componente do modelo).
- No máximo **1 informação por vez** no topo (chip); número grande só quando é o assunto, sozinho, no terço de cima.
- "Chicote" (borrão + linhas de velocidade) em cada corte. Texto entre y=168 e y=1330.
- Identidade: cores `#8b3dff → #3b6bff → #12d6ff`, fontes Space Grotesk + Inter.

## 5. Som
- Trilha própria do ACE-Step em todo vídeo (baixa, ~0,16) e efeito em cada corte e ação (`sons/efeitos.py`); ver FORMATO-HISTORIA.md.
- Efeitos reais CC0 da Openverse (skill `sons-openverse`) junto dos sintetizados; trilha leve só com licença registrada.
- Áudio final: -14 LUFS, pico até -1 dBTP, voz acima de tudo.

## 6. Conferência antes do render (portão de qualidade)
- Folha de contato com 1 quadro por plano; corrigir antes de renderizar.
- Cada quadro: assunto grande e inteiro, no máximo 1 informação, nada escondendo o objeto.
- Depois do render: duração, LUFS e alguns quadros do MP4.

## 7. Publicação
- Com o formato novo, prefira 1 vídeo melhor por dia a vários (24/11/2026).
- Akylla publica sem pedir aprovação (exceção autorizada pelo usuário em 06/11/2026); conferir que o canal ativo é Akylla Studio.
- Até 2 vídeos por dia somando Akylla e Tamanho (13/12/2026, `producao/BASE-YOUTUBE.md`: menos volume, mais variação), 12h e 19h (Brasília), mesmo horário no YouTube e no TikTok, com o agendamento da própria rede.
- TikTok: o envio precisa do clique do usuário em "Selecionar vídeo"; juntar os vídeos e pedir de uma vez.
- Descrição: pergunta do gancho + "Entre em … e veja o que acontece lá dentro." + `#comofunciona #pordentro #animacao3d #tema`.
- Registrar na fila (`fila.mjs marcar`), no painel (`programas/painel/registrar.mjs`, na raiz do estúdio) e fazer commit.
- Posts da comunidade (aba Posts do YouTube): 2 a 3 por semana, alternando enquete ('qual máquina você quer ver por dentro?', com temas do nicho no começo da fila) e prévia com imagem do próximo vídeo; texto curto, uma pergunta só; o tema mais votado sobe na fila. 1ª enquete publicada em 09/11/2026: https://www.youtube.com/post/UgkxRYw9WUtjZIIyMBVY99NCOqtt1dWEecLK (09/11/2026)
- Facebook: NÃO posta mais (decisão do usuário em 16/11/2026). Só YouTube e TikTok; o .txt de postagem não tem seção do Facebook. A Página 'Akylla Studio' continua existindo, sem vídeos novos.
- Desde 13/11/2026 o usuário posta sozinho: a produção (Fazer video Akylla.bat) só cria o MP4 e o .txt completo (modelo em producao/modelo-postagem-akylla.txt) em videos-prontos/akylla; o Claude não publica nem agenda (13/11/2026)

- Facebook: não posta mais (16/11/2026). Só YouTube e TikTok. (16/11/2026)

- TikTok: a legenda aceita até 4.000 caracteres (não 150). Use 400 a 900: 1ª linha com o gancho + 1 emoji (só ela aparece no feed), 2 a 4 frases com a história e as palavras que alguém buscaria, o número-surpresa com comparação brasileira, uma pergunta para comentar e 3 a 6 hashtags. Modelo: producao/modelo-postagem-*.txt (26/11/2026) (26/11/2026)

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
- 16/11/2026: Facebook: não posta mais (16/11/2026). Só YouTube e TikTok. → seção 7
- 24/11/2026: formato "história com gente" vira o padrão (piloto catalisador-historia aprovado): conflito com pessoa, história verdadeira, cenas a cada 1-3 s, gente (kit boneco3d), legenda grande no centro, chicote nos cortes, trilha própria. Seções 2, 3, 4, 5 e 7.
- 26/11/2026: TikTok: a legenda aceita até 4.000 caracteres (não 150). Use 400 a 900: 1ª linha com o gancho + 1 emoji (só ela aparece no feed), 2 a 4 frases com a história e as palavras que alguém buscaria, o número-surpresa com comparação brasileira, uma pergunta para comentar e 3 a 6 hashtags. Modelo: producao/modelo-postagem-*.txt (26/11/2026) → seção 7
