# Lumi Bloquinhos: como fazer um episódio

Canal infantil no YouTube (`UCNsf7THopI-HizZFYgaw4aQ`, conta no Chrome do usuário). Historinhas de 5 a 7 minutos,
16:9, mundo de blocos original, com músicas para cantar e dançar. O projeto fica em `canais/lumi/` (repositório
`Tanattos18/tik-tok_videos`). Comandos a partir da raiz do estúdio, salvo aviso; `LUMI=canais/lumi`.

Estudo do nicho (concorrentes, capas, títulos, 20 ideias): `estudos/ESTUDO-NICHO.md`.

**Estratégia desde 08/11/2026** (aprovada pelo usuário): o formato principal é o **clipe musical** de 2 a 3 min
(composição `Clipe*`, seção 9), com Short 9:16 do refrão e capa de rosto grande. A historinha (seções 1 a 5)
vira formato secundário. **Nada é enviado ao YouTube antes da revisão do usuário**: pronto = `revisao` no painel.

## 0. Regras de qualidade (07/11/2026)

Adaptadas de um vídeo de referência sobre animação 3D com Claude, Three.js e Remotion. O que funciona lá não são os
agentes em si, e sim **cada regra ter um dono e um arquivo próprio**. Aqui cada regra é um módulo do motor:

| # | Regra | Como aplicar no Lumi | Onde fica |
|---|---|---|---|
| 1 | Forma: cabeça grande, formas arredondadas | Cabeça ~40% da altura, blocos arredondados | `src/turma/pessoa.ts`, `src/turma/visual3d.ts` |
| 2 | Cenário cheio, luz suave, fundo desfocado | Nunca chão vazio; sol de lado; desfoque leve; névoa | `src/turma/visual3d.ts` |
| 3 | Informação vira objeto | Todo número ou cor dito na narração aparece na cena, em 3D, no instante da palavra | `CONTAGEM` / objetos do episódio |
| 4 | Muitas expressões | Trocar de expressão a cada fala, aproveitando a piscada | `src/turma/pessoa.ts` (expressões) |
| 5 | Gesto termina antes da palavra | Gestos começam ~0,2 s antes da palavra que os pede | `gestos()` no tempo do episódio |
| 6 | Câmera sempre viva | Plano novo a cada 2 a 3 s (crianças pequenas), sempre com leve movimento | câmera do episódio |

Fluxo de produção:
1. **Motor único** (em construção a partir do EP 08): cada episódio é só um roteiro com cenário, hora do dia e, por
   fala, gesto, expressão e plano de câmera. O motor monta o resto. Até lá, copie o episódio mais parecido (EP 07).
2. **Um comando** faz música → alinhamento → vozes/mixagem → folha de conferência → render → capa.
3. **Conferência automática**: duração > 300 s, volume ~ -15 LUFS, sem quadro preto, personagem dentro do quadro.
4. **Revisor separado** só no fim de cada episódio: um subagente olha as folhas de contato e o relatório e aponta
   problemas antes do envio (olhos frescos, custo baixo).
5. Sem voz paga (ElevenLabs etc.): voz do Edge (`falar_natural.py`) e canto no ACE-Step.

## 1. Personagens e tom

- **Lumi**: menina construtora, moletom coral, coques, lanterna. Voz `francisca +2%`, afinação 1.10 (desde 16/11/2026; a `thalita` é Multilingual e escorregava para o espanhol).
- **Eloá**: 7 anos, cabelo cacheado com faixa rosa, vestido amarelo de coração. Voz `francisca +4%`, 1.2.
- **Miguel**: 9 anos, irmão mais velho da Eloá, tímido, boné azul, camiseta de dinossauro. Voz `antonio +2%`, 1.2.
- Eloá e Miguel têm o mesmo tom de pele; o Miguel é mais alto.
- Coadjuvantes: Bubu (sapinho, `src/ep2/bubu.ts`) e Tuca (tartaruga, `src/ep3/tuca.ts`). Personagem novo só se
  o usuário pedir.
- Narradora: `francisca -4%`.
- Visual da turma em `src/turma/pessoa.ts` (`criarPessoa(LUMI | ELOA | MIGUEL)`), com gestos de palmas, pé, toc,
  carregar, braços para cima (`maos`) e careta.
- Cada episódio: um problema simples, a turma resolve junta, contagem ou cor para aprender, uma lição curta
  dita pela narradora e a música no começo e no fim.
- Nada do Minecraft (nome, personagens, texturas) no vídeo, título ou tags.

## 2. Estrutura

Pasta `audio/epN/historia.py` (roteiro, vozes, efeitos e letra) e `src/epN/` (tempo, mundo, camera, ui, Video).

```
ROTEIRO = [("musica", "nome"), ("cena1", [("N", "fala"), ...]), ..., ("musica", "final"), ("tchau", [...])]
```

- A música abre (cerca de 75 s) e volta no final como `"final"` com `"arquivo": "nome"`.
- Falas com reticências e pontuação viram pausas naturais. Índices de fala são usados no `tempo.ts`:
  ao inserir uma fala, acrescente no fim da cena para não mudar os índices.
- Escreva a letra também como `letra("""...""")` em `historia.py`, um verso por linha (é o que aparece na tela).

## 3. Música (ACE-Step, uns 5 a 7 min na CPU)

1. Letra original em `audio/ace/NOME.txt` com `[intro]`, `[verse]`, `[chorus]`, `[outro]`. Refrão curto e repetido,
   com gesto que a criança imita (bater palma, pé, pular, girar). Músicas grudentas, no clima de funk infantil.
2. `python -I $LUMI/audio/ace/musica.py NOME 75 $LUMI/audio/ace/NOME.txt` (92 BPM e mixagem brilhante, aprovados).
   Para outro clima, passe a descrição e o BPM (ex.: ninar a 72, dança eletrônica a 132).
3. Referências que o usuário mandar servem só para medir números (velocidade, tom, equilíbrio de frequências);
   nunca copiar letra, melodia ou voz, nem usar a gravação como referência de timbre.
4. Normalize (`loudnorm=I=-14`), registre a letra em `audio/ace/alinhar.py` (`LETRAS`) e rode
   `programas/legendas/.venv/Scripts/python $LUMI/audio/ace/alinhar.py NOME`. Confira quantas palavras foram ouvidas e o
   pulso (perto de 0,65 s a 92 BPM). Se o pulso sair errado, recalcule pela batida do bumbo.
5. Quando o usuário pedir para ouvir, mande antes de seguir.

## 4. Vozes e mixagem

`programas/voz/.venv/Scripts/python $LUMI/audio/gerar.py epN` gera `public/epN.wav` e `src/epN/linha.json`.
O total precisa passar de 300 s; se faltar, acrescente falas no fim das cenas (nunca silêncio).
O serviço de voz às vezes falha à toa: repita até 3 vezes antes de investigar.

## 5. Cena

- **Visual 3D padrão a partir do EP 07** (aprovado em 07/11/2026): `src/turma/visual3d.ts`. No mundo, chame
  `aplicarVisual3d(raiz, { alvo, sol })` uma vez; no vídeo, `compositor3d(gl, scene, camera, size)`; a cada quadro,
  `focar(composer, distância até o alvo da câmera)`; e passe `shadows` na `<ThreeCanvas>`.
  Luz mais forte que no visual antigo (hemisfério ~2, sol ~2,6). Terra de horta marrom, não roxa.
- Os personagens devem trabalhar **de frente para a câmera**: ponha o objeto da ação entre eles e a câmera.
- Mundo: `construirCenario({ livre: [[x0, x1, z0, z1]] })` limpa árvores e flores onde vai a construção.
  Terreno plano perto da trilha: x=24 (z de -12 a 9), x=-20 e x=128.
- Câmera: planos por fala em `especial`; a câmera sobe só quando há barranco entre ela e o alvo.
  Se uma planta ou objeto alto ficar na frente, use planos mais altos (`el` ~0,4) naquela cena.
- Objetos grandes (caminhão, torre, fogueira) não podem ficar entre a câmera e os personagens.
- Registre a composição em `src/Root.tsx`.
- Conferência: `COMP=Id REBUILD=1 bash folha.sh NOME seg1 seg2 ...` (na pasta do projeto) e olhe a folha.
  Procure: personagem cortado ou de costas, objeto na frente, sol por cima das coisas, legenda tapada, cena escura.
- Render: `npx remotion render BUNDLE Id ../../videos-prontos/lumi/lumi-epNN-slug.mp4 --codec=h264 --crf=20 --gl=angle --audio-bitrate=192k`
  com `--concurrency=8` no visual antigo e `--concurrency=4` no visual 3D (com 8 o Chrome fica sem memória).
  Neste notebook (4 núcleos, 8 GB de RAM) use no máximo `--concurrency=4`: o Remotion recusa valor acima dos núcleos
e, se o Chrome estourar memória, caia para `2` (testado no injecao-eletronica: com 4 estourou no frame 1098).
  O visual 3D com concorrência 4 levou 61 min para 5 min de vídeo (contra uns 17 min do antigo): rode em segundo plano.
  Só a versão grande. Confira duração (mais de 5 min) e volume (cerca de -15 LUFS).

## 6. Capa (1920x1080, menos de 2 MB)

Composição `CapaEpN` em `src/marca/`: personagens grandes, ação do episódio, cores fortes, logo LUMI no canto e
frase de curiosidade curta em Baloo (ex.: "A torre vai cair!", "Olha o que nasceu!"). Nenhum personagem atrás de
objeto. Confira também em 240 px de largura. Salve em `videos-prontos/lumi/capa-epNN.jpg`.

## 7. Envio e agendamento no YouTube Studio (Chrome do usuário)

1. Abra `https://studio.youtube.com/channel/UCNsf7THopI-HizZFYgaw4aQ/videos/upload` e confira o canal ativo
   (`ytcfg.get('CHANNEL_ID')`).
2. Arquivo: o Studio não abre a janela "Abrir" por clique automatizado. Em segundo plano,
   `node canais/scripts/servir_arquivo.mjs videos-prontos/lumi/ARQUIVO.mp4 60`, leia a URL e, na página de envio:
   `fetch(URL)` → `blob` → `File` → `DataTransfer` → `input[type=file]` → evento `change`. A capa vai pelo
   mesmo caminho no `#file-loader`. Encerre o servidor depois.
   - Durante o envio a página trava por 1 a 2 minutos: espere "Envio concluído" antes de preencher.
   - Se a tela parar de desenhar (sem `requestAnimationFrame`), o Chrome está minimizado ou o computador bloqueado:
     peça ao usuário para deixar a aba visível. Não recarregue nem saia da página (o envio se perde).
3. Detalhes: título, descrição com capítulos (tempos tirados de `linha.json`), capa.
   - Público: **é conteúdo para crianças**. Sem promoção paga. Uso de IA: **Sim** (músicas geradas por IA).
   - Mostrar mais: conceitos automáticos desligados; 14 tags do episódio; idioma do vídeo e do título português
     (Brasil); licença padrão; remix **somente do áudio**; categoria **Filme e animação**.
   - O idioma do título só aparece depois, na página de edição do vídeo: ajuste e salve lá.
   - Comentários e notificações desativados é o normal para conteúdo infantil.
4. Visibilidade: **Programar** no próximo horário livre entre os 4 fixos do dia: **06:00, 10:00, 14:00 e 18:00**
   (fuso GMT-03:00, horário local). Só clique em programar depois de conferir todos os campos. Guarde o link.
5. Atualize `programas/painel/dados.json` (etapa `aprovado` quando agendado, com o link).
6. Playlist "Historinhas da Lumi": ainda não existe; só criar com autorização do usuário.

## 8. Armadilhas já vistas

- `synth_model` do ACE-Step precisa do `.gguf` no nome; não rode dois downloads no mesmo arquivo.
- Sprite do sol com `depthTest: false` fica por cima de tudo; use `depthTest: true`.
- Blocos da pista de dança na frente da câmera viram borrões: só mostre os de trás.
- Narração com "um, dois, três" tem que bater com a palavra (`palavraFala`).
- Margem fixa da câmera sobre o terreno deixa os closes vistos de cima: só suba quando houver barranco.
- Fogueira ou objeto brilhante entre a câmera e a turma estoura a imagem: ponha atrás deles.
- Personagem que vai até um objeto atrás dele fica de costas: o objeto vai na frente.
- Sprite do sol + GTAO vira retângulo preto quando a câmera olha para cima (Short vertical): sol vai no shader do céu (`clipe/motor.ts`).
- Palavra do karaokê que pula com `scale` come o espaço: `columnGap` 32-36 e escala de no máximo 1,08.

## 9. Clipe musical (formato principal desde 08/11/2026)

> **Corrigir antes do próximo clipe (crítica do usuário, 09/11/2026):** cortes rápidos demais (hoje a cada 4 batidas) e enquadramento ruim em vários planos. Fazer planos de 8 a 16 batidas cortando na troca de verso, menos planos de foco em objeto, e conferir cada plano numa folha de contato antes do render.

Motor em `src/clipe/`: `motor.ts` (mundo, turma, gestos pela letra, câmera com corte a cada 4 batidas),
`Clipe.tsx` (título no 1º quadro, karaokê, contagem, Short), `Capas.tsx` e uma cenografia por música
(`bloquinho.ts`, `vaquinha.ts`, `banho.ts`). Um clipe novo = letra + cenografia + 1 linha no `CLIPES` do `Root.tsx`.

1. Letra original em `audio/ace/NOME.txt` com `[intro]`, `[chorus]`, `[verse]`, `[bridge]`, `[outro]`; refrão antes
   de 15 s e repetido 4 vezes. `python -I $LUMI/audio/ace/musica.py NOME 150 $LUMI/audio/ace/NOME.txt` (~17 min).
2. `ffmpeg -i audio/ace/NOME.mp3 -af loudnorm=I=-14:TP=-1.5:LRA=11 -ar 48000 public/clipe-NOME.mp3`.
3. `programas/legendas/.venv/Scripts/python canais/lumi/audio/ace/alinhar.py NOME` (lê o .txt e grava o verso de cada palavra).
   Confira verso a verso: o ACE-Step às vezes toca um refrão ou a ponte só instrumental. Versos não cantados:
   apague do JSON (`vaquinha`, linhas 17-20) ou marque `"oculta": true` se a cena ainda usa o tempo (`banho`, 21-22).
4. Cenografia: os objetos nascem na palavra cantada (`T.marcas`, `T.em(linha, palavra)`); `foco` é para onde a
   câmera vai nos eventos (não pode ficar atrás da turma); `eventos` puxa a câmera para o objeto.
5. Conferência: stills de 2 em 2 (6 de uma vez estoura a memória junto com outro render).
6. `bash render-clipes.sh Nome:nome ...` faz clipe 16:9, Short 9:16 (42 s a partir do verso `short`) e capa.
   Uns 35 min por clipe de 2,5 min com `--concurrency=3`.
7. Capa (`Capas.tsx`): um personagem enorme olhando para a câmera, 1 a 3 palavras, fundo de uma cor só.
8. Painel em `revisao`. **Nada vai ao YouTube antes da revisão do usuário.**

## 10. Série "Lumi na Bíblia" (formato do canal desde 16/11/2026)

Modelo aprovado: **EP 14 "O Mar se Abriu!"** (Êxodo 14). Copie `src/ep14` e `audio/ep14` e troque só a história.
Regras de conteúdo em `POLITICAS.md` (fidelidade à Bíblia, turista que só observa, Versículo da Lumi, sem legenda das falas).
Fila: `temas/historias.json` (o campo `ep` diz qual EP é cada história; o `.bat` lê dali; marque `status: "feito"` no fim).

Como o EP 14 é montado:
- **Dois lugares no mesmo mundo** (`mundo.ts`): o quintal (construirCenario, igual ao EP 13) e a história, num grupo
  deslocado para `DX = 3000`, chão na altura `DY = 4`. Só um fica visível por vez (`naBiblia(t)` em `tempo.ts`).
  A câmera usa coordenadas locais da história com `D(x, y, z)` (`camera.ts`) e não mistura planos dos dois lugares.
- **Viagem**: a Lumi abre a Bíblia (páginas emissivas; sprite de brilho + GTAO vira retângulo preto) e acende a lanterna;
  o clarão (`clarao(t)` + `Clarao` na `ui.tsx`) cobre a troca de lugar, na ida (`VIAGEM_IDA`) e na volta (início da cena "volta").
  Tem um plano da história começando exatamente em `VIAGEM_IDA`.
- **Turma de turista**: dois jogos da turma (normal e turista) e troca pela visibilidade. Acessórios opcionais em
  `src/turma/pessoa.ts`: `chapeu`, `binoculo`, `barba`, `veu`, `cajado`, `semEstampa` (personagens bíblicos: túnica = `vestido`,
  cabelo `bone` com `acessorio` da cor do véu, `escala` 1,15 a 1,25 para adultos).
- **Povo**: multidão instanciada (corpo, faixa, cabeça, pano) com caminho por pessoa (chega, espera, atravessa, comemora) e ovelhas.
- **Momento épico** guiado por funções de tempo (`abertura`, `noite`, `vento`, `nuvemAtras`, `exercito`), todas presas às falas.
- **Peças**: `bloco()` com geometria do tamanho real (fica bem arredondada pelo visual 3D) e `peca()` unitária só para o que
  anima de escala; água e o que é transparente entram depois de `aplicarVisual3d` (não arredondam).
- **Contagem** vira objeto na cena (os 3 peixes crescem quando a palavra é dita) e o número em blocos aparece na tela.
- Voz de personagem bíblico: chave nova em `VOZES` (Moisés `"O": ("antonio", "-6%", 0.9)`) e `boca.O`.
- Interface: `Versiculo` (quadro do Versículo da Lumi), `Referencia` (livro e capítulo no canto) e sem `Legenda`.
- Névoa por lugar em `Video.tsx` (deserto: 0,0011 e cor de areia; quintal: 0,0045).
- Render: 7 min levaram cerca de 1 h com `--concurrency=4`.
