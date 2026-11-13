Use a skill lumi-bloquinhos. Antes de tudo rode, a partir de canal/: node scripts/politicas.mjs --lumi
e siga as políticas, menos a parte de publicar: quem posta é o usuário.
NÃO faça Shorts: só o episódio longo 16:9 e a capa (decisão do usuário, vale acima da skill e das políticas).

Produza o EP {{EP}} da Lumi Bloquinhos para {{QUANDO}}, pilar "{{PILAR}}": escolha um tema original desse pilar
que ainda não foi feito (confira os anteriores em canal/lumi/audio/ep*/historia.py) e copie o modelo do episódio
anterior (src/ep{{ANTERIOR}} e audio/ep{{ANTERIOR}}).
{{CONTINUAR}}
O ACE-Step está instalado em {{ACE}} (build\ace-synth.exe e models\*.gguf): use canal/lumi/audio/ace/musica.py; não reinstale nada.
O audio/gerar.py já corta o silêncio no fim das músicas (a turma não pode dançar sem som): confira isso na folha de contato.
Confira os quadros (folha de contato) e corrija antes de renderizar. Renderize em renders/lumi-ep{{NN}}-SLUG.mp4 com -14 LUFS.
O episódio só está pronto quando o MP4 existir e for conferido.

ARQUIVO DE POSTAGEM (obrigatório, é o que o usuário usa para postar):
Crie renders/lumi-ep{{NN}}-SLUG.txt (UTF-8) copiando EXATAMENTE a estrutura de canal/producao/modelo-postagem-lumi.txt
e preenchendo TODOS os campos entre < > com dados reais (duração e tamanho medidos com ffprobe, LUFS medido,
capítulos com os tempos do vídeo final tirados de canal/lumi/src/ep{{EP}}/linha.json).
Data e hora de postagem: {{QUANDO}}. Não deixe nenhum < > no arquivo final.

Registre no painel (node painel/registrar.mjs lumi-ep{{NN}} "TÍTULO" revisao "notas" ...) e faça commit e push no repositório canal.
