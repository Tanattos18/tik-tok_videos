# Políticas do canal Tamanho de Tudo (comparação de escala)

Lido **antes de criar qualquer vídeo** (`node scripts/politicas.mjs --tamanho`, a partir de `canais/`). Toda ideia ou
correção nova do usuário entra aqui (`node scripts/politicas.mjs --tamanho adicionar SEÇÃO "regra"`).
Se uma regra nova contradiz uma antiga, a nova vale. Passo a passo técnico: `PROCESSO.md`. Visão e teste: `README.md`.

## 1. Fase atual: produção dentro do Akylla Studio
- Criado em 14/11/2026 como teste; **desde 18/11/2026 é produção, sem limite de vídeos**. Os vídeos são postados
  **no canal Akylla Studio**, nos horários livres dele. Canal próprio continua sendo ideia para depois (`README.md`, seção 4).
- A produção não para: quando sobram 5 temas pendentes ou menos, o `.bat` pede ao Claude mais 25 temas novos e envia ao git.
- Se uma regra daqui contradisser `canais/akylla/POLITICAS.md` em algo do canal Akylla (postagem, identidade),
  vale a do Akylla enquanto o formato postar lá; avise a diferença no resumo.

## 2. O formato
- Pega algo impossível de imaginar (gigante, minúsculo, rápido, caro, longo demais) e torna visível por comparação
  com coisas que todo brasileiro conhece: estádio, ônibus, pessoa, carro popular, nota de R$ 100, prédio, o Brasil no mapa.
- O coração é **a revelação**: a câmera se afasta (ou mergulha) e o espectador entende o tamanho de uma vez.
- Gancho no 1º quadro (pergunta exagerada escrita em t=0, é a capa) → referência conhecida → 3 ou 4 degraus crescentes
  → revelação grande e sozinha → loop (a última frase volta à pergunta ou provoca o próximo: "e se fosse o Sol?").
- Tipos de comparação: tamanho, altura/pilha, distância, velocidade, dinheiro, tempo, volume/peso, mergulho de escala, "e se".
  **Dois vídeos seguidos nunca com o mesmo tipo nem o mesmo cenário** (a fila já vem intercalada).

## 3. Roteiro e voz
- **Desde 24/11/2026, também no formato "história com gente"** (`canais/producao/FORMATO-HISTORIA.md`): a comparação vira uma
  história com alguém (o boneco do kit andando os passos, uma pessoa real, um caso verdadeiro), comparações brasileiras e cena nova a cada 1 a 3 s.
- 62 a 75 s (mínimo 61: o TikTok só paga acima de 1 minuto, 14/12/2026; o teste de 35-45 s foi encerrado; `producao/BASE-YOUTUBE.md`, que vale acima deste arquivo; receita de retenção de 26/11/2026, FORMATO-HISTORIA.md seção 0). Estrutura: 0-2 s gancho (pergunta de 3 a 6 palavras na tela); 2-10 s referência; 10-50 s degraus; 50-65 s revelação; últimos 3-5 s comentário de uma palavra e loop.
- Tom: **exagerado na pergunta, exato na resposta**. Frases curtas, uma ideia por frase, com reação ("isso mesmo",
  "e não para por aí"). Nada de medo, raiva, promessa falsa ou "hoje vamos ver".
- `roteiro.txt` (com indicações de cena) e `narracao.txt` (só o falado, sem ponto final nas linhas). ~150 palavras/min.
- Voz: Antônio do Edge (`falar_natural.py --voz antonio --velocidade +8%`). Se o Edge cair, pare e avise.

## 4. Checagem de fatos (obrigatória, antes do roteiro)
- Cada número com **duas fontes confiáveis** que concordem (órgãos oficiais, agências espaciais, fabricantes,
  enciclopédias, IBGE, Banco Central). Número calculado: mostrar a conta e a fonte de cada dado.
- Salvar em `videos/SLUG/fontes.md` (dados, contas, links). Arredondar para o que a pessoa entende ("cerca de 30 km").
- Fontes discordam ou dado incerto: dizer no vídeo ("estimativas variam") ou trocar o tema.
- **Número verdadeiro sem graça: troque o tema, nunca force o número.** Marque o tema como `descartado`
  (`node scripts/fila.mjs --tamanho marcar SLUG descartado`) e siga com o próximo da fila.
- Armadilhas de física (animal ampliado, pilha gigante que não pararia de pé): se for exagero de propósito, dizer "só na imaginação".
- Dinheiro é curiosidade, nunca recomendação financeira. Nada de aposta ou loteria.

## 5. Visual e ferramentas
- Gente e cenários do kit do Akylla (`../akylla/base/kit/boneco3d.ts`): boneco reagindo à escala, multidão, quadros com a conta.
- 9:16 (1080x1920), 30 fps. Identidade Akylla durante o teste: `#8b3dff → #3b6bff → #12d6ff`, Space Grotesk + Inter.
- Tela limpa: no máximo 1 informação por vez além da legenda; número grande só quando é o assunto, sozinho, no terço de cima.
  Texto entre y=168 e y=1330, nada abaixo de 28 px, legenda baixa e discreta.
- Ferramenta por cena:
  - objetos grandes lado a lado e câmera se afastando: 3D do Akylla (`aplicarVisual3d` + `compositor3d` + `focar`);
  - mergulho de escala: 3D com zoom logarítmico (interpolar o logaritmo da distância, não a distância);
  - empilhar, encher, contar: `InstancedMesh` no 3D ou repetição no 2D;
  - mapa: SVG 2D com contorno simplificado desenhado no código (sem mapa de terceiros);
  - número que cresce: contador com `interpolate` + easing, chegando ao valor junto da fala;
  - pessoa como referência: Boneco 2.0 em silhueta (`projetos-avulsos/remotion/ilha-ep1/src/arte.tsx` e `anima.ts`) ou boneco 3D simples;
  - gráficos, réguas, linha do tempo: 2D no Remotion;
  - transição: câmera contínua (plano-sequência) com pontos-chave no tempo e easing, em vez de corte seco.
- Reaproveitar: `canais/akylla/base/` (3D), vídeos do Akylla como modelo (`boeing-747`, `burj-khalifa`, `canal-do-panama`,
  `submarino`, `foguete`, `turbina-aviao`), efeitos 2D de `projetos-avulsos/remotion/ad-olinda-familia/src/efeitos.tsx`.
- CPU sem placa de vídeo: nada de `feTurbulence`, desfoque grande ou milhões de polígonos; instâncias, poucas luzes com sombra.
- Monumentos e lugares famosos como formas genéricas; nada de logos, fotos ou modelos sem licença livre; evitar figuras com
  direito de imagem controlado (ex.: Cristo Redentor).
- **Arte refinada e polida (pedido do usuário, 14/11/2026)** — o nível é de canal profissional, não de rascunho:
  - modelos 3D com detalhe de verdade: cantos chanfrados (bevel), proporções reais, peças secundárias (rodas com aro e pneu,
    janelas, frisos), nada de caixa lisa representando objeto; usar e melhorar `../akylla/base/biblioteca/`;
  - materiais por tipo (metal, borracha, vidro, pintura com verniz), texturas procedurais sutis (sujeira leve, variação de cor),
    luz de estúdio de três pontos, sombra de contato, desfoque de fundo do `focar`, correção de cor quente/fria consistente;
  - cenário com profundidade (chão com reflexo leve, fundo em degradê ou horizonte), nunca objeto flutuando no vazio;
  - movimento com acabamento: easing em tudo, molas com leve passagem do ponto, câmera sempre viva, transições sem corte seco;
  - 2D (mapas, gráficos, contadores) com tipografia de hierarquia clara, cantos arredondados, sombras suaves, ícones desenhados
    no código no mesmo estilo; nada de cor chapada ou texto sem respiro;
  - checagem de polimento na folha de contato: serrilhado, objeto cortado sem querer, texto encostando na borda, peças
    atravessando outras, escala errada entre objetos. Corrigir antes do render.

## 6. Som
- Whoosh a cada salto de escala, impacto grave na revelação, tique de contador quando o número sobe.
- Reais CC0 pela skill `sons-openverse` e sintetizados pelo `canais/akylla/base/sons.py`, com crédito registrado.
- **Música de fundo obrigatória, sutil (pedido do usuário, 14/11/2026):** instrumental, sem voz, sem bateria pesada, clima de
  curiosidade/descoberta (pads, piano leve, pulso suave), que cresce um pouco nos degraus e respira na revelação.
  - Biblioteca do canal em `canais/tamanho/trilhas/` (MP3 + `trilhas.json` com nome, clima, BPM e uso). Reaproveite uma que
    combine; se nenhuma servir, gere nova no ACE-Step (programa e modelos já instalados, ver `canais/lumi/audio/ace/musica.py`
    e `projetos-avulsos/remotion/historia-mentira/sons/trilha.py`), instrumental, e guarde na biblioteca.
  - Não usar a mesma trilha em dois vídeos seguidos.
  - Mixagem: música uns 20 dB abaixo da voz enquanto ela fala (abaixa sozinha na fala e sobe um pouco nas pausas), entra
    suave em t=0 e sai com fade no loop. Se atrapalhar a compreensão de uma palavra, está alta demais.
- Áudio final: -14 LUFS, pico até -1 dBTP, voz acima de tudo.

## 7. Legendas animadas (nível profissional, pedido do usuário, 14/11/2026)
- **Desde 24/11/2026: legenda grande no centro (y ~1130), 1 a 2 palavras por vez**, como no modelo `akylla/videos/catalisador-historia` (vale acima das linhas de posição abaixo).
- Palavra a palavra, sincronizadas pelo `transcript.json` da voz (tempo de cada palavra), em blocos de 2 a 4 palavras.
- A palavra falada acende (cor de destaque do canal) e entra com mola curta (escala 0,9 → 1,0 com leve passagem do ponto);
  as outras do bloco ficam brancas. Blocos trocam com fade + leve subida, nunca cortando seco.
- Números e palavras-chave ("bilhão", "Lua", "estádio") ganham destaque maior: cor do degradê, peso mais forte e um "pop".
- Fonte Space Grotesk ou Inter em peso forte, contorno/sombra suave para ler sobre qualquer fundo, sem caixa chapada atrás.
- Posição fixa perto de y≈1250, dentro da área segura; nunca cobrir o objeto principal nem o número da revelação
  (na revelação a legenda some ou desce).
- Dar `margin` entre as palavras (o `scale` cobre o espaço) e conferir quebra de linha nos blocos longos.
- Reaproveitar e melhorar o componente de legenda do Akylla (`../akylla/base/ui.tsx`) em vez de começar do zero.

## 8. Conferência e entrega
- Folha de contato (1 quadro por plano, `still --scale=0.34`) conferida e corrigida antes do render.
- Depois do render: duração, LUFS e alguns quadros do MP4. No resumo: o que não foi conferido (medir áudio não é ouvir).
- MP4 e `.txt` em `videos-prontos/tamanho/` (modelo `canais/producao/modelo-postagem-tamanho.txt`), painel, fila e commit no `canais/`.

## 9. Postagem (o usuário posta)
- Desde 13/11/2026 o usuário posta sozinho: a produção só cria o MP4 e o `.txt` completo. Não publicar nem agendar.
- Postar no **Akylla Studio** (YouTube e TikTok; o Facebook saiu em 16/11/2026), nos horários livres do Akylla.
- Título: a pergunta exagerada, até ~60 caracteres, sem clickbait mentiroso. Descrição: a pergunta + uma frase de
  curiosidade + linha "Fontes:" no fim. Hashtags: as do Akylla + `#escala #comparacao #curiosidades`.
- Comentário fixado: uma pergunta que puxe o próximo tema ("qual coisa gigante você quer ver comparada?").
- Comentários pedindo temas ("faz o Sol agora") entram na fila com `fila.mjs --tamanho adicionar`.

- TikTok: a legenda aceita até 4.000 caracteres (não 150). Use 400 a 900: 1ª linha com o gancho + 1 emoji (só ela aparece no feed), 2 a 4 frases com a história e as palavras que alguém buscaria, o número-surpresa com comparação brasileira, uma pergunta para comentar e 3 a 6 hashtags. Modelo: producao/modelo-postagem-*.txt (26/11/2026) Tamanho: com a linha Fontes (só nomes) antes das hashtags. (26/11/2026)

## 10. Custo zero e limites
- Nada pago, sem conta ou chave de API. Modelos, texturas e sons só CC0 ou licença livre, com crédito registrado.
- Um render pesado por vez. Excluir só para a Lixeira. Se um render travar ou a CPU zerar sem gerar arquivo, encerre e refaça.

## 11. Ideias e ajustes do usuário (histórico)
- 14/11/2026: formato criado a partir da ideia do usuário ("Tamanho de Tudo"); teste de 3 vídeos no Akylla; se der boas
  visualizações, vira canal próprio.
- 14/11/2026: música de fundo sutil obrigatória (seção 6), legendas animadas em nível profissional (seção 7) e arte
  refinada e polida (seção 5), pedidos do usuário.
- 18/11/2026: não é mais teste, é produção (sem `limite_teste`); com 5 temas ou menos na fila, entram mais 25 sozinhos.
- 24/11/2026: formato "história com gente" vira o padrão também aqui (FORMATO-HISTORIA.md): história com gente, cenas a cada 1-3 s, legenda grande no centro, chicote nos cortes. Seções 3, 5 e 7.
- 26/11/2026: TikTok: a legenda aceita até 4.000 caracteres (não 150). Use 400 a 900: 1ª linha com o gancho + 1 emoji (só ela aparece no feed), 2 a 4 frases com a história e as palavras que alguém buscaria, o número-surpresa com comparação brasileira, uma pergunta para comentar e 3 a 6 hashtags. Modelo: producao/modelo-postagem-*.txt (26/11/2026) Tamanho: com a linha Fontes (só nomes) antes das hashtags. → seção 9
