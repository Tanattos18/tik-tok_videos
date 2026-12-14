Formato "Tamanho de Tudo" (comparação de escala), em produção no canal Akylla Studio.
Antes de tudo rode, a partir de canais/: node scripts/politicas.mjs --tamanho
e siga as políticas, menos a parte de publicar: quem posta é o usuário. Leia também canais/tamanho/PROCESSO.md.
Visual 3D: use a skill canal-por-dentro só como referência técnica (base 3D do Akylla), não o processo dela.

Produza o vídeo do tema "{{SLUG}}" ({{TITULO}}). Tipo de comparação: {{TIPO}}. Ideia de cena: {{ANGULO}}.
VISUAL NOVO (25/11/2026, já no modelo): luz e reflexo pelo HDRI (base/ceu.ts usarHdri, nunca o RoomEnvironment), texturas por useTexturas() com o <ThreeCanvas> montado depois; nas comparações ao ar livre céu (criarCeu), terreno e floresta (base/terreno.ts); água só se a cena tiver mar/rio e só nela (FORMATO-HISTORIA.md, seção 2). Céu: use CEU_DIA ou CEU_POR_DO_SOL da base sem trocar os números (valores próprios deixaram o céu branco).
FORMATO NOVO (padrão desde 24/11/2026, aprovado pelo usuário; vale acima do que a skill ou vídeos antigos fizerem):
leia canais/producao/FORMATO-HISTORIA.md e copie o modelo canais/akylla/videos/catalisador-historia (src/Root.tsx, src/tempo.ts,
src/camera.ts, src/mundo.ts, sons/trilha.py, sons/efeitos.py). História verdadeira com gente e conflito no 1º segundo, cena nova a
cada 1 a 3 s, kit canais/akylla/base/kit/boneco3d.ts, legenda grande no centro, chicote nos cortes, trilha própria do ACE-Step
(programa {{ACE}}\build\ace-synth.exe, modelos em {{ACE_MODELOS}}; gere a trilha logo no começo e, enquanto ela roda, só escreva código: nada de render, remotion still ou Whisper junto, o notebook tem 8 GB), fatos com duas fontes em fontes.md.

DIRETRIZES DO YOUTUBE (13/12/2026, vêm da pesquisa em canais/producao/BASE-YOUTUBE.md; valem acima de tudo, inclusive da receita abaixo):
- GANCHO no quadro 0: uma PERGUNTA ou contradição de 3 a 6 palavras escrita grande na tela, com rosto e movimento já no 1º quadro
  (fórmulas: "E se...?", número absurdo, contradição, pergunta do dia a dia). Hoje 43,5% deslizam; a meta é 70% continuando.
- DURAÇÃO 62 a 75 s (mínimo 61, máximo 80): acima de 60 s porque o TikTok só paga vídeo de mais de 1 minuto (pedido do usuário, 14/12/2026). Nunca encha linguiça: o tempo a mais vem de mais degraus e mais cenas.
- RESPOSTA NO FIM: o porquê fecha o vídeo e a última frase emenda na pergunta do começo (loop).
- VARIAÇÃO (política de conteúdo repetitivo do YouTube, que olha o canal inteiro): antes do roteiro, leia o Gancho e o Resumo dos 3
  .txt mais novos de videos-prontos/akylla e videos-prontos/tamanho e NÃO repita a fórmula do gancho, o cenário de abertura nem a
  ordem das cenas. A análise tem que ser própria (o porquê, a comparação), não só leitura de fatos.
- SÉRIE: o vídeo entra numa série fixa (playlist): "Seu carro por dentro" (carro, moto, segurança), "Corpo por dentro" (corpo humano),
  "Gigantes da engenharia" (construção, aviação, transporte, máquina), "Como é feito" (fabricação, cotidiano, tecnologia),
  "Natureza por dentro" (natureza, espaço, energia, história) ou "Tamanho de Tudo" (todo vídeo do Tamanho). Escreva a série no .txt.
  Se o tema render dois vídeos bons, faça a Parte 1 e acrescente a Parte 2 na fila com "relacionado_a".
- SEO no .txt: título até 50 caracteres com a palavra-chave no começo e SEM hashtag; descrição com 50+ palavras (1ª linha = a
  pergunta com a palavra-chave, depois o que a pessoa buscaria); hashtags só no fim da descrição; comentário fixado obrigatório,
  com pergunta de escolha ("X ou Y?"). Gere a legenda videos-prontos/tamanho/{{SLUG}}.srt com
  python -I canais/scripts/srt_de_transcript.py <public/transcript.json do vídeo> videos-prontos/tamanho/{{SLUG}}.srt
RECEITA DE RETENÇÃO (26/11/2026, obrigatória, vale acima do resto): leia a seção 0 do FORMATO-HISTORIA.md. Vídeo de 62 a 75 s
(mínimo 61; ver as diretrizes acima), um corte a cada 1,5 a 2,5 s que mostra uma coisa NOVA e bem enquadrada (nada de zoom brusco, flash branco, tremida
ou close que não dá para entender: o usuário reprovou em 26/11/2026), legenda em MAIÚSCULAS ~104 px com contorno,
rosto do boneco em close boa parte do tempo e no 1º quadro, VOZ SEMPRE NA FRENTE: trilha calma nivelada 20 dB abaixo da voz (canais/scripts/nivelar_trilha.py) e tocada com volumeTrilha(t, PALAVRAS) sem números (a música atrapalhava as falas, 30/11/2026), fim com
pedido de comentário de UMA palavra ligado ao tema e último quadro emendando no primeiro; nunca pedido de inscrição.
Antes de dar como pronto rode python -I canais/scripts/medir_video.py <o MP4> --conferir --min-dur 61 --max-dur 80: tem que terminar em "ok"
(o .bat confere de novo e só aceita assim). Se falhar, corrija com cortes e luz (nunca zoom ou flash) e renderize de novo; depois
olhe a folha de contato de 1 quadro por segundo e confira que cada quadro mostra claramente o que a fala diz. Ponha o resultado do medidor nas notas do painel.
{{CONTINUAR}}
Marque o tema como "produzindo" logo no começo (a partir de canais/: node scripts/fila.mjs --tamanho marcar {{SLUG}} produzindo).
NÚMEROS PRIMEIRO: pesquise cada número em duas fontes confiáveis e salve canais/tamanho/videos/{{SLUG}}/fontes.md antes do roteiro.
Se o número verdadeiro deixar o tema sem graça ou incerto, marque o tema como descartado
(node scripts/fila.mjs --tamanho marcar {{SLUG}} descartado), explique no resumo e pare: o .bat escolhe o próximo na próxima vez.
Os comandos npx/remotion rodam dentro de canais/tamanho (as peças 3D vêm de ../akylla/base; não copie a base).
PADRÃO DE QUALIDADE (pedidos do usuário, valem acima da pressa):
- Arte refinada e polida (políticas, seção 5): modelos detalhados, materiais por tipo, luz de estúdio, cenário com profundidade,
  movimento com easing e molas. Na folha de contato, corrija serrilhado, cortes, escala errada e texto encostando na borda.
- Legendas animadas profissionais palavra a palavra (políticas, seção 7), sincronizadas pelo transcript.json da voz.
- Música de fundo sutil obrigatória (políticas, seção 6): use uma de canais/tamanho/trilhas/ (veja trilhas.json) que não tenha
  sido usada no vídeo anterior; se nenhuma servir, gere uma instrumental no ACE-Step (programa {{ACE}}\build\ace-synth.exe,
  modelos em {{ACE_MODELOS}}; não instale nem baixe nada) e registre em trilhas.json. Nivele com canais/scripts/nivelar_trilha.py (20 dB abaixo da voz) e toque com volumeTrilha(t, PALAVRAS) sem números.
O vídeo só está pronto quando videos-prontos/tamanho/{{SLUG}}.mp4 existir e for conferido.

ARQUIVO DE POSTAGEM (obrigatório, é o que o usuário usa para postar):
Crie videos-prontos/tamanho/{{SLUG}}.txt (UTF-8) copiando EXATAMENTE a estrutura de canais/producao/modelo-postagem-tamanho.txt
e preenchendo TODOS os campos entre < > com dados reais (duração e tamanho medidos com ffprobe, LUFS medido,
números e fontes de fontes.md, narração completa de canais/tamanho/videos/{{SLUG}}/narracao.txt,
créditos de sons de canais/sons/biblioteca/creditos.json).
Data e hora de postagem: {{QUANDO}} (use em todos os campos de data/hora). Não deixe nenhum < > no arquivo final.

Registre no painel (node programas/painel/registrar.mjs {{SLUG}} "TÍTULO" revisao "notas" tamanho/{{SLUG}}.mp4 tamanho/{{SLUG}}.txt)
e faça commit e push no repositório canais/ (e na raiz, se mudou algo lá).
