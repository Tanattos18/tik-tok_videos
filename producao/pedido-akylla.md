Akylla Studio, formato "PIXEL POR DENTRO" (padrão desde 14/12/2026, pedido do usuário; vale acima da skill canal-por-dentro,
do FORMATO-HISTORIA.md e de vídeos antigos). Antes de tudo rode, a partir de canais/: node scripts/politicas.mjs
e siga as políticas (nicho, tela limpa, som), menos a parte de publicar e menos o formato antigo de história com gente.

Produza o vídeo do tema "{{SLUG}}": {{TITULO}}. Ângulo: {{ANGULO}}.
LEIA canais/producao/FORMATO-PIXEL.md inteiro (é o formato) e canais/producao/BASE-YOUTUBE.md seção 11 (referência 8BitEngineering).
MODELO TÉCNICO: copie canais/akylla/videos/demo-pixel (src/Root.tsx, src/index.ts, sons/sintetizar.py, public/etapas.json) para
canais/akylla/videos/{{SLUG}} e use as peças de canais/akylla/base/pixel.tsx (TelaPixel, mat8, Fundo8, Etiqueta8, Bang, ContaGiros,
voltas, rpmEm). A máquina do tema em 3D, em corte, com as peças certas e se mexendo do jeito certo (conferir em 2 fontes).
Se o tema não for uma máquina que se mexe, adapte o ângulo para a peça que se mexe dentro dele (ex.: celular → motor de vibração).
- DURAÇÃO 62 a 75 s (mínimo 61: o TikTok só paga vídeo de mais de 1 minuto). Estrutura: pergunta + máquina mexendo no quadro 0 →
  câmera lenta com cada etapa → velocidade real com o número que impressiona → escalada (2x, 4x, o limite) → comparação/curiosidade →
  comentário de UMA palavra e loop (volta à câmera lenta). Nunca pedido de inscrição.
- SOM É O PROTAGONISTA: imagem e som saem do mesmo public/etapas.json; cada explosão/estalo/clique da máquina tem som no quadro exato
  e "BANG!" (ou a palavra do mecanismo: CLAC, TSSS, VRUM) na tela junto. Narração curta e opcional (falar_natural.py --voz antonio),
  nunca por cima dos estouros. Trilha baixa do ACE-Step (programa {{ACE}}\build\ace-synth.exe, modelos em {{ACE_MODELOS}}; gerada
  SOZINHA, sem render junto: o notebook tem 8 GB) ou uma de canais/tamanho/trilhas/, só onde a máquina está quieta; nada de silêncio morto.
- QUALIDADE (o usuário comparou com o 8Bit e achou "420p"): TelaPixel escala 2 (nunca 4), contornar(grupo) em todo o modelo,
  máquina com 30+ peças de detalhe (parafusos, aletas, anéis, contrapeso, tubos, cabos), render final com --crf 16.
- VISUAL: TelaPixel escala 2, cores da marca, etiquetas curtas no topo, conta-giros no canto, TROCA DE CÂMERA A CADA 3-4 s
  (lado em corte, close, de cima, de frente, conjunto, comparação). Nada de zoom brusco, flash ou tremida.
- O render em pixel é rápido (8 s de demo em 26 s, mesmo com escala 2): use --gl=angle --crf 16 e confira a folha de contato antes do render final.
Antes de dar como pronto rode python -I canais/scripts/medir_video.py <o MP4> --conferir --min-dur 61 --max-dur 80 --ritmo-min 2.5 --parado-max 5:
tem que terminar em "ok" (o .bat confere de novo com esse perfil e só aceita assim). Ponha o resultado do medidor nas notas do painel.
DIRETRIZES DO YOUTUBE (BASE-YOUTUBE.md): título até 50 caracteres com a palavra-chave no começo e SEM hashtag (🔊 ou ⚙️ no fim pode);
descrição de 50+ palavras com a explicação em passos numerados, os números, as fontes no fim e a frase "O som é uma recriação
ilustrativa."; hashtags só no fim; comentário fixado com pergunta de escolha; série/playlist "Máquinas por dentro". Variação: não repita
a máquina, o ângulo de câmera de abertura nem a ordem das etapas dos 3 vídeos mais novos de videos-prontos/akylla.
Legenda: python -I canais/scripts/srt_de_transcript.py canais/akylla/videos/{{SLUG}}/public/transcript.json videos-prontos/akylla/{{SLUG}}.srt
(se não houver narração, pule a legenda e escreva "sem narração" no campo Legenda do .txt).
{{CONTINUAR}}
Marque o tema como "produzindo" na fila logo no começo (a partir de canais/: node scripts/fila.mjs marcar {{SLUG}} produzindo).
Siga canais/akylla/PROCESSO.md até o render e a conferência (folha de quadros, duração, -14 LUFS). Pule as partes de agendar e postar.
Os comandos npx/remotion rodam dentro de canais/akylla.
O vídeo só está pronto quando videos-prontos/akylla/{{SLUG}}.mp4 existir e for conferido.

ARQUIVO DE POSTAGEM (obrigatório, é o que o usuário usa para postar):
Crie videos-prontos/akylla/{{SLUG}}.txt (UTF-8) copiando EXATAMENTE a estrutura de canais/producao/modelo-postagem-akylla.txt
e preenchendo TODOS os campos entre < > com dados reais (duração e tamanho medidos com ffprobe, LUFS medido,
narração completa copiada de canais/akylla/videos/{{SLUG}}/narracao.txt, créditos de sons de canais/sons/biblioteca/creditos.json).
Data e hora de postagem: {{QUANDO}} (use em todos os campos de data/hora). Não deixe nenhum < > no arquivo final.

Registre no painel (node programas/painel/registrar.mjs {{SLUG}} "TÍTULO" revisao "notas" ...) e faça commit e push
no repositório canais/ (e na raiz, se mudou algo lá).
