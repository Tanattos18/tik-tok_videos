# Políticas do canal Suporte de TI

Lido **antes de criar qualquer vídeo** (`node scripts/politicas.mjs --suporte`, a partir de `canais/`). Toda ideia ou correção
nova do usuário entra aqui (`node scripts/politicas.mjs --suporte adicionar SEÇÃO "regra"`). Regra nova vale sobre a antiga.
Passo a passo técnico: `PROCESSO.md`. Visão geral: `README.md`.

## 1. O canal
- Criado em 04/12/2026 a pedido do usuário. Dicas rápidas de suporte de TI para **pequenas empresas** (dono, recepção, caixa,
  escritório): impressora, Wi-Fi, PC lento, golpes, senhas, backup, dados de clientes.
- Objetivo: ajudar de verdade com uma dica que a pessoa consegue fazer sozinha.
- **Sem marca e sem contato (pedido do usuário, 07/12/2026):** o vídeo e as legendas não citam a Akylla Studio, não mostram logo
  e não têm WhatsApp ou telefone. Cores e fontes podem seguir o padrão do estúdio (degradê `#8b3dff → #3b6bff → #12d6ff`,
  Space Grotesk + Inter), sem nome.

## 2. Formato "dica que resolve" (9:16, 62 a 75 s: acima de 60 s por causa do TikTok, 14/12/2026)
1. **Problema no 1º segundo, com gente**: o dono da loja ou a funcionária na frente do problema ("A impressora parou de novo?").
   O título do vídeo é esse problema.
2. **Por dentro (o diferencial do canal)**: em 3D, o que está acontecendo de verdade (a fila de papéis travada, o sinal do
   Wi-Fi batendo na parede, o boleto desviando o dinheiro). Curto e claro.
3. **A solução em 3 passos numerados** na tela, cada um com a ação mostrada (não só falada). Só passos seguros, que qualquer
   pessoa faz. Se o certo é chamar um técnico, dizer isso.
4. **Fecho neutro de 2 a 3 s**: "Salva esse vídeo e manda pra quem cuida da TI da empresa" ou uma pergunta para comentar.
   Sem marca, sem número, sem pedir inscrição.
- **Ritmo calmo (07/12/2026, o usuário achou rápido demais):** um corte a cada **2,5 a 3,5 s** (cerca de 3 a cada 10 s), cada
  passo da solução na tela tempo bastante para ler e fazer. O "chicote" (borrão + linhas) só na troca de bloco (problema →
  por dentro → solução → fecho), nunca em todo corte; nos outros, corte seco ou fusão curta. Nada de zoom brusco ou flash.
- Rosto do boneco em close, legenda em MAIÚSCULAS grande, voz sempre na frente da trilha (receita do `FORMATO-HISTORIA.md`, seção 0,
  menos o ritmo, que aqui é o de cima). Medidor com o perfil do canal (o `.bat` confere de novo):
  `python -I canais/scripts/medir_video.py VIDEO --conferir --max-dur 80 --min-dur 61 --ritmo-min 2.6 --ritmo-max 4.2 --parado-max 4.5`.
- Voz: Antônio do Edge (`falar_natural.py`, `--velocidade +5%`, mais calmo que os Shorts do Akylla), tom de quem ajuda um
  cliente, sem termo técnico sem explicar. Para passar de 61 s, o "por dentro" ganha uma explicação a mais; nunca encher linguiça.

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
- O mesmo vídeo vertical vai para **Instagram Reels**, **Facebook Reels** e **YouTube Shorts**.
  A produção só cria o MP4, a capa (1º quadro) e o `.txt` completo; não publica nem agenda.
- Horário: **12h** (almoço do dono da empresa), 1 por dia; não bate com os horários do Akylla (9h, 13h, 18h, 21h).
- `.txt` no modelo `canais/producao/modelo-postagem-suporte.txt`: legenda própria para cada rede (Instagram e Facebook aceitam
  legenda longa; o TikTok não entra) e hashtags de negócio; sem marca e sem contato.

## 6. Custo zero e limites
- Nada pago, sem conta ou chave de API. Sons CC0 com crédito, trilha do ACE-Step. Um processo pesado por vez (8 GB).

## 7. Ideias e ajustes do usuário (histórico)
- 04/12/2026: canal criado (pasta separada, Facebook, Instagram e YouTube Shorts, pequenas empresas).
- 07/12/2026: sem marca e sem número (vídeo e legendas); 55-65 s como os outros vídeos; transições mais calmas (corte a cada
  2,5-3,5 s, chicote só na troca de bloco); voz +5%.
