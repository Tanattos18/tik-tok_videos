Canal Suporte de TI (dicas para pequenas empresas; Instagram Reels, Facebook Reels e YouTube Shorts).
Antes de tudo rode, a partir de canais/: node scripts/politicas.mjs --suporte
e siga as políticas, menos a parte de publicar: quem posta é o usuário. Leia também canais/suporte/PROCESSO.md.
Visual 3D: use a skill canal-por-dentro só como referência técnica (base 3D do Akylla), não o processo dela.

Produza o vídeo do tema "{{SLUG}}" ({{TITULO}}). Ideia de cena: {{ANGULO}}.
FORMATO "DICA QUE RESOLVE" (políticas, seção 2): problema com gente no 1º segundo (o título é o problema), o "por dentro" em 3D,
a solução em 3 passos numerados com a ação mostrada, e um fecho neutro de 2 a 3 s ("Salva esse vídeo e manda pra quem cuida da TI
da empresa" ou uma pergunta para comentar). SEM MARCA E SEM CONTATO (pedido do usuário, 07/12/2026, repetido em 14/12/2026): só um vídeo animado que resolve um problema.
Nada de "Akylla Studio", logo, site, @, WhatsApp de contato ou telefone no vídeo, na narração nem no .txt. Os vídeos antigos
tinham um fecho "A Akylla Studio resolve pra você" + WhatsApp: NUNCA copie esse fecho (o .bat recusa o vídeo se achar marca ou número). Nunca pedido de inscrição. Cada passo conferido em duas fontes confiáveis em fontes.md ANTES do roteiro;
nada que ensine a burlar segurança ou que apague dados sem falar de backup.
RITMO CALMO E DURAÇÃO IGUAL AOS OUTROS VÍDEOS (07/12/2026, o usuário reprovou os primeiros: rápidos demais e com 50 s):
vídeo de 62 a 75 s (acima de 60 s porque o TikTok só paga vídeo de mais de 1 minuto (pedido do usuário, 14/12/2026)); um corte a cada 2,5 a 3,5 s (cerca de 3 a cada 10 s), cada passo na tela tempo bastante para ler e fazer;
o "chicote" do modelo SÓ na troca de bloco (problema → por dentro → solução → fecho), nos outros cortes corte seco ou fusão curta;
voz com falar_natural.py --velocidade +5% (não +10%). Para passar de 61 s, o "por dentro" ganha uma explicação a mais e cada passo mostra o antes e o depois.
MODELO: leia canais/producao/FORMATO-HISTORIA.md (seção 0, receita de retenção, MENOS o ritmo, que aqui é o de cima; seção 2, visual) e copie
canais/akylla/videos/catalisador-historia (src/Root.tsx, src/tempo.ts, src/camera.ts, src/mundo.ts, sons/trilha.py, sons/efeitos.py)
para canais/suporte/videos/{{SLUG}}. Cenários de escritório, loja, recepção ou caixa com o kit canais/akylla/base/kit/boneco3d.ts,
telas de computador desenhadas (genéricas, sem logo de marca), legenda em MAIÚSCULAS grande, chip "1", "2", "3" nos passos.
Visual novo da base: HDRI (base/ceu.ts usarHdri, nunca o RoomEnvironment), useTexturas() com o <ThreeCanvas> montado depois.
Trilha calma do ACE-Step (programa {{ACE}}\build\ace-synth.exe, modelos em {{ACE_MODELOS}}) gerada logo no começo e SOZINHA (enquanto
ela roda, só escreva código: nada de render, remotion still ou Whisper junto; o notebook tem 8 GB), nivelada 20 dB abaixo da voz
(canais/scripts/nivelar_trilha.py) e tocada com volumeTrilha(t, PALAVRAS).
Antes de dar como pronto rode python -I canais/scripts/medir_video.py <o MP4> --conferir --max-dur 80 --min-dur 61 --ritmo-min 2.6 --ritmo-max 4.2 --parado-max 4.5:
tem que terminar em "ok" (o .bat confere de novo com esse perfil e só aceita assim). Se falhar por ritmo alto, junte cenas ou tire chicotes;
por duração curta, alongue o "por dentro"; nunca zoom ou flash. Renderize de novo depois de corrigir.
{{CONTINUAR}}
Marque o tema como "produzindo" na fila logo no começo (a partir de canais/: node scripts/fila.mjs --suporte marcar {{SLUG}} produzindo).
Siga canais/suporte/PROCESSO.md até o render e a conferência (folha de quadros, duração, -14 LUFS). Os comandos npx/remotion rodam
dentro de canais/suporte. O vídeo só está pronto quando videos-prontos/suporte/{{SLUG}}.mp4 existir e for conferido.
Capa: o 1º quadro em videos-prontos/suporte/{{SLUG}}.jpg.

ARQUIVO DE POSTAGEM (obrigatório, é o que o usuário usa para postar):
Crie videos-prontos/suporte/{{SLUG}}.txt (UTF-8) copiando EXATAMENTE a estrutura de canais/producao/modelo-postagem-suporte.txt
e preenchendo TODOS os campos entre < > com dados reais (duração e tamanho medidos com ffprobe, LUFS medido, passos e fontes de
fontes.md, narração completa de canais/suporte/videos/{{SLUG}}/narracao.txt, créditos de sons de canais/sons/biblioteca/creditos.json).
Data e hora de postagem: {{QUANDO}} (use em todos os campos de data/hora). Não deixe nenhum < > no arquivo final.
Rode node canais/scripts/conferir-txt.mjs videos-prontos/suporte/{{SLUG}}.txt e corrija até dar ok.

Registre no painel (node programas/painel/registrar.mjs {{SLUG}} "TÍTULO" revisao "notas com o resultado do medidor" suporte/{{SLUG}}.mp4 suporte/{{SLUG}}.txt suporte/{{SLUG}}.jpg)
e faça commit e push no repositório canais/ (e na raiz, se mudou algo lá).
