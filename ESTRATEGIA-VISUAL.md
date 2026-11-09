# Akylla Studio: estratégia de qualidade visual (09/11/2026)

Pedido do usuário: cenas com mais vida, modelos 3D mais refinados e detalhados, informação na tela sem poluição.
O que existe hoje atende, mas não é o padrão de um canal grande. A melhora é gradual: um degrau por lote de vídeos.

## Diagnóstico

| Problema | Causa | Exemplo |
| --- | --- | --- |
| 3D "chapado", sem profundidade | Só `construcao-hidreletrica` usa `base/visual3d.ts` (sombra real, oclusão, brilho, desfoque). Os outros 13 usam luz simples | foguete, Burj, 747, Panamá |
| Modelos simples demais | Cada vídeo monta peças do zero com caixas e cilindros, sem tempo para detalhe | avião de cilindros, eclusa de caixas |
| Cena parada | Câmera só vai de um ponto a outro; quase nada se mexe além do assunto | torre do Burj |
| Tela carregada | Até 4 camadas de texto ao mesmo tempo: rótulo, frase grande, legenda e gancho | foguete aos 42 s |
| Material sem textura | Cor lisa em tudo; metal, borracha e plástico parecem iguais | pneu = carroceria |

## As 5 frentes

### 1. Acabamento (rápido; vale para todos os próximos vídeos)
- **Sempre** `aplicarVisual3d` + `compositor3d` + `focar` (sombras, oclusão nos cantos, brilho leve, desfoque de fundo).
- **Iluminação de estúdio**: luz principal quente, contraluz fria que recorta a silhueta, fundo em degradê escuro
  (não cor lisa). Um ambiente HDRI grátis (Poly Haven, CC0) para reflexo real nos metais.
- **Materiais por tipo**: metal (brilhante, reflexo), borracha (fosca, escura), plástico (meio brilho), vidro
  (transparente), pintura de carro (verniz). Texturas CC0 (Poly Haven / ambientCG) para ranhura, desgaste e
  sulco de pneu. Registrar autor e licença em `creditos.json`.
- Quinas levemente arredondadas em toda peça (já existe no `aplicarVisual3d`).

### 2. Biblioteca 3D reaproveitável (`base/biblioteca/`)
Fazer uma vez, com capricho, e usar em dezenas de vídeos do nicho (carro 60%, casa 30%):
- **Carro**: carroceria em corte (portas, faróis, vidros, retrovisor), roda completa (pneu com sulco, aro,
  disco de freio, pinça), motor (bloco, pistões, biela, virabrequim, válvulas, correia), câmbio, eixo.
- **Peças genéricas parametrizadas**: engrenagem com dentes de verdade, mola, parafuso e porca, mangueira e cabo
  (curva), chicote elétrico, placa de circuito, rolamento.
- **Casa**: banheiro (chuveiro, vaso, pia), cozinha (fogão, panela, bancada), parede com tubulação em corte.
- Cada peça com cores e materiais da frente 1, e com "pontos de animação" (o que gira, o que abre, o que acende).
- Onde fizer sentido, modelos CC0 prontos (Poly Haven, Kenney) para cenário de fundo; o assunto principal é sempre nosso.

### 3. Vida na cena
- **Câmera que nunca para**: sempre um movimento lento (aproximação, giro, deslize), com aceleração suave;
  um plano por ideia da narração; cortes no fim da frase, não no meio.
- **Movimento secundário**: partículas (poeira no ar, faísca, gota, vapor, ar fluindo), vibração do motor
  ligado, peças girando em velocidade real (com desfoque de movimento nas rápidas).
- **Transições que explicam**: a carcaça fica transparente (efeito raio-X) ou abre em corte em vez de cortar
  para outra cena; zoom de "lupa" para a peça pequena.
- **Destaque da peça falada**: a peça citada acende de leve (contorno ou brilho) e o resto escurece um pouco.

### 4. Informação na tela (limpa)
Regra: **no máximo 1 informação por vez**, além da legenda.
- **Etiqueta presa à peça**: nome curto (1 a 3 palavras) com uma linha fina até a peça; entra quando a palavra
  é falada e sai sozinha em 2 a 3 s.
- **Número grande só quando é o assunto** ("+3.000 °C"), sozinho, no terço de cima.
- **Legenda menor**: 2 a 4 palavras por vez, na parte de baixo, sem caixa escura pesada.
- **Gancho** só no 1º segundo (vira a "capa" do Short).
- **Identidade Akylla**: cores da marca (`#8b3dff → #3b6bff → #12d6ff`), fonte Space Grotesk + Inter, a mesma
  em todo vídeo; uma marca discreta no canto.
- Componentes novos em `base/ui.tsx` (Etiqueta, Numero, Legenda curta) para todos os vídeos usarem igual.

### 5. Som
- Efeitos reais CC0 da Openverse (skill `sons-openverse`) junto dos sintetizados: motor, clique, ar, água.
- Trilha leve de fundo (Pixabay Music, licença registrada) baixa, sem competir com a voz.

## Ordem de execução (um degrau por lote)

| Etapa | O que entra | Vídeos |
| --- | --- | --- |
| 1 | Frente 1 (acabamento) + frente 4 (nova tela) como modelo em `base/` | próximos 2 (embreagem, chuveiro) |
| 2 | Biblioteca do carro (roda, freio, motor, carroceria em corte) | turbo, airbag, ABS, injeção… |
| 3 | Vida na cena (raio-X, destaque da peça, partículas) incorporada ao modelo | a partir do 5º |
| 4 | Biblioteca da casa + sons reais e trilha | temas de casa |
| 5 | Revisão com números: retenção no YouTube Studio (onde as pessoas saem) e ajuste | a cada 2 semanas |

## Conferência antes de cada render (o "portão de qualidade")
- Folha de contato com 1 quadro por plano (não por tempo fixo).
- Cada quadro: o assunto ocupa pelo menos 1/3 da tela, nada cortado sem querer, no máximo 1 informação.
- Primeiro quadro funciona como capa.
- Se um plano falhar, corrigir antes de renderizar (render é o que mais consome tempo).

## Custo e ritmo
- As etapas 1 e 2 consomem mais limite no começo (construir a biblioteca), e depois cada vídeo fica mais barato.
- Sugestão: fazer as etapas 1 e 2 logo depois que o limite semanal renovar (quarta, 11h).
