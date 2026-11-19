# Preparar o canal de cortes (passo a passo no YouTube Studio)

Canal: https://studio.youtube.com/channel/UCsEbJSzRs1yHEKVGHYZlS6g (hoje "@dksgames6851", 18 inscritos,
2 vídeos de Mobile Legends de 2022). Faça uma vez, antes do primeiro Short. Leva uns 20 minutos.
Marque `[x]` em cada item quando terminar.

---

## 0. Antes de tudo: conta separada

Se este canal for encerrado por strikes, o YouTube pode proibir o dono de usar outros canais. Por isso ele **não
deve ficar na mesma conta Google** do Akylla Studio e da Lumi.

- [ ] Abra https://www.youtube.com/account e veja em qual conta Google o canal está (e-mail no canto de cima).
- [ ] Se for a **mesma conta** do Akylla/Lumi: crie uma conta Google nova só para os cortes e transfira o canal para
      ela: Studio → **Configurações** → **Permissões** → **Convidar** (convide a conta nova como **Proprietário**) →
      aceite pelo e-mail da conta nova → depois, na conta nova, **Transferir propriedade**. (Se a opção não
      aparecer, o canal ainda não é uma "conta de marca": em https://www.youtube.com/account_advanced use
      **Mover canal para uma conta de marca**.)
- [ ] Ative a verificação em duas etapas na conta do canal (https://myaccount.google.com/security).

## 1. Verificar o telefone (libera miniatura e link na descrição)

- [ ] Abra https://www.youtube.com/verify e confirme por SMS.
- [ ] Studio → **Configurações** → **Canal** → **Qualificação de recursos**: confira se os "Recursos intermediários"
      estão ativos.

## 2. Nome e identificador (handle)

Studio → **Personalização** → **Informações básicas**. Escolha **um** (o handle precisa estar livre: o Studio avisa):

| Nome | Handle | Por quê |
| --- | --- | --- |
| **Cortes Gamer BR** (recomendado) | `@cortesgamerbr` | serve para GTA 6 agora e outros jogos depois |
| Cortes GTA 6 BR | `@cortesgta6br` | mais buscado agora, mas preso a um jogo |
| Melhores Momentos Games | `@melhoresmomentosgames` | descritivo, mais longo |

Se estiverem ocupados, tente o mesmo com `oficial` ou `tv` no fim (ex.: `@cortesgamerbrtv`).

- [ ] Nome trocado.
- [ ] Handle trocado. (Avise o Claude: ele atualiza o `canal` em `~/clipper-gta6/postagens/config.json` e o
      `CLAUDE.md`.)

## 3. Descrição do canal

Mesma tela, campo **Descrição**. Copie e cole (troque o e-mail pelo de contato da conta nova):

```
Os melhores momentos das lives de games do Brasil, em Shorts. 🎮
GTA 6, reações, sustos, descobertas e as maiores risadas dos streamers BR, todos os dias às 12h e 19h.

Todo corte credita a live original: o link do streamer está na descrição de cada vídeo. Vá lá e apoie quem faz a live!

Streamer: se você não quer cortes do seu canal aqui, mande um e-mail que removemos e não cortamos mais.
📩 Contato: SEU-EMAIL-DE-CONTATO
```

- [ ] Descrição colada (com o e-mail certo).
- [ ] Em **Links**: nada por enquanto (só depois de ter um canal ou rede própria para divulgar).

## 4. Foto e banner

Studio → **Personalização** → **Branding**.

- [ ] **Foto do perfil**: 800×800 px, fundo forte e uma palavra só ("CORTES") ou um ícone de controle. Precisa ser
      legível pequena.
- [ ] **Banner**: 2560×1440 px, com o nome do canal e "Shorts todo dia 12h e 19h" no centro (área segura de
      1546×423 px).
- [ ] **Marca d'água do vídeo**: pule (nos Shorts ela não aparece).

(Se quiser, peça ao Claude: ele faz a foto e o banner no estúdio, de graça, com a skill `canvas-design`.)

## 5. Limpar os vídeos antigos

Studio → **Conteúdo**.

- [ ] "Top Solo do Épico ao Mítico…" → **Visibilidade** → **Privado**.
- [ ] "Game Play do Campeão Vale…" → **Visibilidade** → **Privado**.

(Privado, não excluir: se um dia quiser de volta, está lá.)

## 6. Padrões de envio (economiza tempo em cada Short)

Studio → **Configurações** → **Padrões de envio**.

- [ ] **Informações básicas** → Descrição padrão:
      `Corte da live original: o link do streamer está acima. #Shorts #cortes`
      (o texto de cada corte, que o `proximo` mostra, entra no lugar na hora de postar.)
- [ ] **Configurações avançadas**: Categoria **Jogos** · Idioma do vídeo **Português (Brasil)** ·
      Público **Não, não é conteúdo para crianças** · Comentários **Ativados**.

## 7. Configurações do canal

Studio → **Configurações** → **Canal**.

- [ ] **Informações básicas**: País **Brasil**. Palavras-chave:
      `cortes, cortes de live, gta 6, gta vi, gameplay, games, streamer, shorts, melhores momentos, reação`
- [ ] **Configurações avançadas**: Público **Não, não é para crianças**.

## 8. Pronto para postar

- [ ] Diga ao Claude "qual o próximo short": ele mostra o arquivo, a data e hora para agendar, o título e a
      descrição de cada um (skill `postar-shorts`).
- [ ] Depois de agendar no Studio: "postei o corte X" (assim nada é postado duas vezes).

## 9. Postagem automática (uma vez só, uns 15 minutos)

Grátis (exceção da Regra nº 1 autorizada em 19/11/2026). Faça **logado na conta Google do canal DKS GAMES**.

- [ ] Abra https://console.cloud.google.com → no topo, **Selecionar projeto** → **Novo projeto** → nome `DKS Shorts`
      → **Criar** (e selecione o projeto criado).
- [ ] Menu ☰ → **APIs e serviços** → **Biblioteca** → busque **YouTube Data API v3** → **Ativar**.
- [ ] Menu ☰ → **Google Auth Platform** (ou "Tela de consentimento OAuth") → **Começar**: nome do app `DKS Shorts`,
      e-mail de suporte = o da conta → público **Externo** → aceite e **Criar**.
- [ ] Em **Público-alvo**, clique **Publicar app** (fica "Em produção"). Sem isso a autorização vence a cada 7 dias.
      Não precisa pedir verificação ao Google: é só para o seu canal.
- [ ] Em **Clientes** → **Criar cliente** → tipo **App para computador** → nome `postar` → **Criar** → **Baixar JSON**.
- [ ] Renomeie o arquivo baixado para `client_secret.json` e mova para
      `C:\Users\Joás Santana\clipper-gta6\postagens\` (fora do git: **nunca** envie esse arquivo a ninguém).
- [ ] Dê dois cliques em **`Postar shorts.bat`**. Abre o navegador:
      escolha a conta do canal → escolha o canal **DKS GAMES** → na tela "O Google não verificou este app" clique
      **Avançado** → **Acessar DKS Shorts** → **Continuar/Permitir**. Volte para a janela do .bat.
- [ ] O .bat sobe os Shorts dos próximos 7 dias, **já agendados**. Confira no Studio → **Conteúdo**: eles aparecem
      como "Agendado" com a data e hora.

Depois disso é automático: o `Fazer cortes.bat` envia sozinho ao terminar cada live, e o `Postar shorts.bat` completa a
semana quando você quiser (rodar 1 vez por semana já basta). Cada corte só sobe uma vez.

---

### Se aparecer reivindicação ou aviso de direitos autorais

1. Não conteste no impulso. Veja quem reclamou (Studio → **Conteúdo** → coluna **Restrições**).
2. Se foi o streamer: deixe o vídeo **privado** e peça ao Claude para pôr o canal em `bloqueados`
   (`canais/cortes/config.json`). O `.bat` nunca mais corta esse canal.
3. Se foi música do jogo (Content ID): normalmente só tira a monetização daquele vídeo; pode deixar.
4. **Strike** (aviso formal) é sério: 3 strikes encerram o canal. No primeiro, pare de postar cortes daquele streamer
   e avise o Claude.
