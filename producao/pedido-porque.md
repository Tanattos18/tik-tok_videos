Formato "Por que?" (bonecos 2D), postado no canal Akylla Studio.
Antes de tudo rode, a partir de canais/: node scripts/politicas.mjs --porque
e siga as políticas, menos a parte de publicar: quem posta é o usuário. Leia também canais/porque/PROCESSO.md e
canais/producao/BASE-YOUTUBE.md (gancho, duração, SEO, variação).

Produza o vídeo do tema "{{SLUG}}" ({{TITULO}}). Ângulo: {{ANGULO}}.
MODELO (v2 do piloto, 13/12/2026; a v1 foi reprovada por ser chapada e com pouca gente): copie canais/porque/videos/janela-aviao-redonda-v2
(src/gente.tsx, src/cenario.tsx, src/arte.tsx, src/Root.tsx, src/fonte.ts, src/index.ts, sons/efeitos.py) para canais/porque/videos/{{SLUG}} e troque as cenas, as frases e os
efeitos. TUDO EM 2D (SVG): nada de three.js. Bonecos de cabeça grande do gente.tsx (acrescente tipos ou acessórios novos no
mesmo estilo se o tema pedir: mecânico, médico, criança...), peças novas desenhadas no estilo do arte.tsx.
PROTAGONISTA E FALAS: a história é contada por uma pessoa real com nome (o inventor, o engenheiro, o piloto), com 2 a 3 falas curtas dos
personagens na narracao.txt ([francisca], [brian] para estrangeiro, [antonio] narrador) e a boca sincronizada (python -I ../../linhas.py gera
public/linhas.json). Personagem reagindo na maioria das cenas; explicação feita por gente (balão, lupa, mãos), não só diagrama.
Profundidade: fundo desfocado (Desfoque), LuzVinheta em toda cena, close de rosto em metade das cenas.
ROTEIRO (políticas, seção 2): pergunta no quadro 0 (3 a 6 palavras grandes) → história verdadeira com gente → o porquê com desenho
simples (setas, corte, lupa, objeto do dia a dia) → ligação com hoje → comentário de UMA palavra e loop. 62 a 90 s, nunca menos de 61 (TikTok; referência "eu te falo", BASE-YOUTUBE.md seção 11).
FÓRMULA DO NICHO: uma coisa estranha que alguém fez → todo mundo estranhou → "até que..." → o motivo esperto. Título "Por que...?" ou
"O/A/Ele [pessoa] que [fez algo absurdo]". CÂMERA QUE ANDA em pelo menos 1 de cada 3 cenas (Viagem e EstradaViagem do src/cenario.tsx):
mundo rico, boneco simples, movimento contínuo com profundidade.
Cada fato em duas fontes em fontes.md ANTES do roteiro; se a explicação for debatida, diga isso no vídeo. Se o tema não tiver história
verdadeira boa, marque descartado (node scripts/fila.mjs --porque marcar {{SLUG}} descartado), explique e pare.
VARIAÇÃO: não repita a abertura nem a ordem de cenas dos 3 vídeos mais novos de videos-prontos/porque e videos-prontos/akylla.
VISUAL: um corte com coisa nova a cada ~2 s; só aproximação lenta dentro da cena; chicote só na troca de bloco; nunca zoom brusco,
flash ou tremida de câmera. Fundos em tons médios (nada quase branco). Legenda dupla do modelo (frase no topo + palavra grande no
centro); nenhum rosto embaixo da palavra grande (confira na folha de contato).
SOM: narração com falar_natural.py --voz antonio --velocidade +10% --pausa 0.22 (para dar 62-90 s; sem pressa: a história segura); trilha do ACE-Step (programa {{ACE}}\build\ace-synth.exe,
modelos em {{ACE_MODELOS}}; gerada SOZINHA, sem render junto, o notebook tem 8 GB) ou uma de canais/tamanho/trilhas/ que não foi usada no
vídeo anterior, nivelada com canais/scripts/nivelar_trilha.py e tocada com volumeTrilha; efeitos CC0 da biblioteca em cada ação e um
fundo contínuo baixo (sem silêncio morto).
Antes de dar como pronto rode python -I canais/scripts/medir_video.py <o MP4> --conferir --min-dur 61 --max-dur 95: tem que terminar em "ok"
(o .bat confere de novo e só aceita assim). Se falhar, corrija (cortes, fundo mais escuro, fundo de som) e renderize de novo.
{{CONTINUAR}}
Marque o tema como "produzindo" na fila logo no começo (a partir de canais/: node scripts/fila.mjs --porque marcar {{SLUG}} produzindo).
Os comandos npx/remotion rodam dentro de canais/porque. O vídeo só está pronto quando videos-prontos/porque/{{SLUG}}.mp4 existir e for
conferido. Capa: o 1º quadro em videos-prontos/porque/{{SLUG}}.jpg. Legenda: python -I canais/scripts/srt_de_transcript.py
canais/porque/videos/{{SLUG}}/public/transcript.json videos-prontos/porque/{{SLUG}}.srt

ARQUIVO DE POSTAGEM (obrigatório, é o que o usuário usa para postar):
Crie videos-prontos/porque/{{SLUG}}.txt (UTF-8) copiando EXATAMENTE a estrutura de canais/producao/modelo-postagem-porque.txt
e preenchendo TODOS os campos entre < > com dados reais (duração e tamanho medidos com ffprobe, LUFS medido, fatos e fontes de
fontes.md, narração completa de canais/porque/videos/{{SLUG}}/narracao.txt, créditos de sons de canais/sons/biblioteca/creditos.json).
Data e hora de postagem: {{QUANDO}} (use em todos os campos de data/hora). Não deixe nenhum < > no arquivo final.
Rode node canais/scripts/conferir-txt.mjs videos-prontos/porque/{{SLUG}}.txt e corrija até dar ok.

Registre no painel (node programas/painel/registrar.mjs {{SLUG}} "TÍTULO" revisao "notas com o resultado do medidor" porque/{{SLUG}}.mp4 porque/{{SLUG}}.txt porque/{{SLUG}}.jpg)
e faça commit e push no repositório canais/ (e na raiz, se mudou algo lá).
