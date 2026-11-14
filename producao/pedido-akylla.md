Use a skill canal-por-dentro. Antes de tudo rode, a partir de canais/: node scripts/politicas.mjs
e siga as políticas (nicho, visual 3D completo, tela limpa, som), menos a parte de publicar: quem posta é o usuário.

Produza o vídeo do tema "{{SLUG}}": {{TITULO}}. Ângulo: {{ANGULO}}.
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
