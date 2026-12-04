# Políticas do canal Suporte de TI (Akylla Studio)

Lido **antes de criar qualquer vídeo** (`node scripts/politicas.mjs --suporte`, a partir de `canais/`). Toda ideia ou correção
nova do usuário entra aqui (`node scripts/politicas.mjs --suporte adicionar SEÇÃO "regra"`). Regra nova vale sobre a antiga.
Passo a passo técnico: `PROCESSO.md`. Visão geral: `README.md`.

## 1. O canal
- Criado em 04/12/2026 a pedido do usuário. Dicas rápidas de suporte de TI para **pequenas empresas** (dono, recepção, caixa,
  escritório): impressora, Wi-Fi, PC lento, golpes, senhas, backup, dados de clientes.
- Objetivo: ajudar de verdade com uma dica que a pessoa consegue fazer sozinha **e** mostrar que a Akylla Studio resolve quando
  não der. Cada vídeo é uma vitrine do suporte da empresa.
- Marca: **Akylla Studio** (degradê `#8b3dff → #3b6bff → #12d6ff`, Space Grotesk + Inter). Contato no fim do vídeo e na
  postagem: WhatsApp **(62) 99165-7619** (o mesmo da campanha da Akylla Studio; o usuário troca aqui se for outro).

## 2. Formato "dica que resolve" (9:16, 35 a 55 s, máximo 65)
1. **Problema no 1º segundo, com gente**: o dono da loja ou a funcionária na frente do problema ("A impressora parou de novo?").
   O título do vídeo é esse problema.
2. **Por dentro (o diferencial do canal)**: em 3D, o que está acontecendo de verdade (a fila de papéis travada, o sinal do
   Wi-Fi batendo na parede, o boleto desviando o dinheiro). Curto e claro.
3. **A solução em 3 passos numerados** na tela, cada um com a ação mostrada (não só falada). Só passos seguros, que qualquer
   pessoa faz. Se o certo é chamar um técnico, dizer isso.
4. **Fecho de 3 a 4 s**: "Não resolveu? A Akylla Studio resolve pra você" + WhatsApp na tela + logo. Sem pedir inscrição.
- Receita de retenção do Akylla vale aqui (`producao/FORMATO-HISTORIA.md`, seção 0): corte com coisa nova a cada 1,5-2,5 s, rosto
  do boneco em close, legenda em MAIÚSCULAS grande, voz sempre na frente da trilha, nada de zoom brusco ou flash.
  `python -I canais/scripts/medir_video.py VIDEO --conferir --max-dur 65` tem que dar `ok`.
- Voz: Antônio do Edge (`falar_natural.py`), tom de quem ajuda um cliente, sem termo técnico sem explicar.

## 3. Conteúdo certo e seguro
- Cada passo e cada número conferidos em **duas fontes confiáveis** (Microsoft, fabricante, CERT.br, Febraban, Banco Central,
  ANPD/gov.br) em `fontes.md` antes do roteiro.
- Nunca ensinar a burlar senha, licença, bloqueio ou segurança de alguém. Nada que apague dados sem antes falar de backup.
- Golpes: explicar como se proteger, nunca o passo a passo de aplicar o golpe.
- Sem logo nem tela copiada de marca (Windows, bancos, WhatsApp): nome falado tudo bem; telas desenhadas genéricas.
- Nada de voz ou imagem de pessoa real: só o boneco do kit (`canais/akylla/base/kit/boneco3d.ts`).

## 4. Visual
- Mesmo padrão do Akylla: modelo `canais/akylla/videos/catalisador-historia` (copiar), visual novo da base (HDRI, céu, terreno)
  e kit de gente. Cenários de escritório, loja, recepção e caixa; telas de computador desenhadas (planos com texto/ícones simples).
- Passos numerados num chip grande no topo ("1", "2", "3") enquanto a ação acontece.

## 5. Postagem (o usuário posta)
- O mesmo vídeo vertical vai para **Instagram Reels**, **Facebook Reels** (página da Akylla Studio) e **YouTube Shorts**
  (canal Akylla Studio). A produção só cria o MP4, a capa (1º quadro) e o `.txt` completo; não publica nem agenda.
- Horário: **12h** (almoço do dono da empresa), 1 por dia; não bate com os horários do Akylla (9h, 13h, 18h, 21h).
- `.txt` no modelo `canais/producao/modelo-postagem-suporte.txt`: legenda própria para cada rede (Instagram e Facebook aceitam
  legenda longa; o TikTok não entra), hashtags de negócio local e o WhatsApp.

## 6. Custo zero e limites
- Nada pago, sem conta ou chave de API. Sons CC0 com crédito, trilha do ACE-Step. Um processo pesado por vez (8 GB).

## 7. Ideias e ajustes do usuário (histórico)
- 04/12/2026: canal criado (pasta separada, Facebook, Instagram e YouTube Shorts, pequenas empresas, marca Akylla Studio).
