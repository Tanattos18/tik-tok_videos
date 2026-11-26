Use a skill lumi-bloquinhos. Antes de tudo rode, a partir de canais/: node scripts/politicas.mjs --lumi
e siga as políticas, menos a parte de publicar: quem posta é o usuário.
NÃO faça Shorts: só o episódio longo 16:9 e a capa (decisão do usuário, vale acima da skill e das políticas).

Produza o EP {{EP}} da Lumi Bloquinhos (série "Lumi na Bíblia") para postar em {{QUANDO}}.
SÉRIE BÍBLICA (desde 16/11/2026): a turma visita a história como turista e SÓ OBSERVA; fiel ao texto bíblico; Deus nunca com rosto;
entrada e volta pela Bíblia aberta + lanterna; quadro "Versículo da Lumi" (sem inglês); SEM legenda das falas (só a letra do louvor);
capa com a turma inteira (Lumi, Eloá e Miguel) de turista no momento épico. Detalhes técnicos: canais/lumi/PROCESSO.md seção 10.
{{TEMA}}
{{CONTINUAR}}
MÚSICA: o ACE-Step já está instalado e conferido pelo .bat antes desta sessão: programa em {{ACE}}\build\ace-synth.exe,
modelos em {{ACE_MODELOS}}. Use canais/lumi/audio/ace/musica.py; não reinstale, não compile e não baixe nada.
O audio/gerar.py já corta o silêncio no fim das músicas (a turma não pode dançar sem som): confira isso na folha de contato.
KIT DE CENÁRIO (26/11/2026, pedido do usuário; confira as peças na composição KitLumi): use src/kit/ em vez de montar tudo do zero. Quintal: construirCenario({ livre, enfeites: true }) + vida.ts (nuvens, passaros, borboletas) + bichos.ts (cachorro). Histórias: biblico.ts (cidade antiga, muralha em segmentos que podem cair, portão, palmeira, dunas, estábulo e manjedoura, barco, árvore grande, coluna, tapeçaria, vaso, tocha); figurantes.ts (criarFigurante perto da câmera, criarMultidao para o povo: toda cena bíblica com gente); bichos.ts (ovelha, camelo, burrinho, pomba, peixe); efeitos.ts no momento-chave (raios de luz, poeira brilhando, confete); agua.ts (água de blocos) em mar, rio e lago; lugares.ts (sala, quarto, igrejinha) no momento da vida real. O EP 18 já usa o kit: copie dele.
ENQUADRAMENTO (26/11/2026, pedido do usuário): personagens sempre no centro da tela. Copie do EP 18: o mundo devolve `personagens` (turma + personagens bíblicos) e o Video.tsx chama centralizar(camera, w.personagens, distanciaFoco) de src/turma/enquadrar.ts depois de posicionarCamera() e w.atualizar(), passando a distância ao focar().
Confira os quadros (folha de contato) e corrija antes de renderizar. RENDER FINAL SEMPRE EM PARTES (26/11/2026: num render contínuo a placa perde as texturas e a pele e as folhas escurecem no meio do episódio): a partir de canais/lumi, node render-partes.mjs LumiEpNN ../../videos-prontos/lumi/lumi-epNN-SLUG.mp4 public/epNN.wav (nunca npx remotion render do episódio inteiro). Renderize em videos-prontos/lumi/lumi-ep{{NN}}-SLUG.mp4 com -14 LUFS
e a capa em videos-prontos/lumi/capa-ep{{NN}}.jpg. O episódio só está pronto quando o MP4 existir e for conferido.

ARQUIVO DE POSTAGEM (obrigatório, é o que o usuário usa para postar):
Crie videos-prontos/lumi/lumi-ep{{NN}}-SLUG.txt (UTF-8) copiando EXATAMENTE a estrutura de canais/producao/modelo-postagem-lumi.txt
e preenchendo TODOS os campos entre < > com dados reais (duração e tamanho medidos com ffprobe, LUFS medido,
capítulos com os tempos do vídeo final tirados de canais/lumi/src/ep{{EP}}/linha.json).
Data e hora de postagem: {{QUANDO}}. Não deixe nenhum < > no arquivo final.

Registre no painel (node programas/painel/registrar.mjs lumi-ep{{NN}} "TÍTULO" revisao "notas" ...) e faça commit e push
no repositório canais/ (e na raiz, se mudou algo lá).
