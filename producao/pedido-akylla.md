Use a skill canal-por-dentro. Antes de tudo rode, a partir de canal/: node scripts/politicas.mjs
e siga as políticas (nicho, visual 3D completo, tela limpa, som), menos a parte de publicar: quem posta é o usuário.

Produza o vídeo do tema "{{SLUG}}": {{TITULO}}. Ângulo: {{ANGULO}}.
{{CONTINUAR}}
Marque o tema como "produzindo" na fila logo no começo (node scripts/fila.mjs marcar {{SLUG}} produzindo).
Siga canal/PROCESSO.md até o render e a conferência (folha de quadros, duração, -14 LUFS). Pule as partes de agendar e postar.
O vídeo só está pronto quando canal/renders/{{SLUG}}.mp4 existir e for conferido.

ARQUIVO DE POSTAGEM (obrigatório, é o que o usuário usa para postar):
Crie canal/renders/{{SLUG}}.txt (UTF-8) copiando EXATAMENTE a estrutura de canal/producao/modelo-postagem-akylla.txt
e preenchendo TODOS os campos entre < > com dados reais (duração e tamanho medidos com ffprobe, LUFS medido,
narração completa copiada de canal/videos/{{SLUG}}/narracao.txt, créditos de sons de creditos.json).
Data e hora de postagem: {{QUANDO}} (use em todos os campos de data/hora). Não deixe nenhum < > no arquivo final.

Registre no painel (node painel/registrar.mjs {{SLUG}} "TÍTULO" revisao "notas" ...) e faça commit e push no repositório canal.
