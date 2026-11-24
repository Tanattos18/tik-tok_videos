# Processo de um vídeo novo

Antes de tudo: `node ../scripts/politicas.mjs` (políticas do canal; ideias novas do usuário entram lá com `adicionar`).

**Desde 24/11/2026 o formato é "história com gente"**: siga `../producao/FORMATO-HISTORIA.md` e copie o modelo
`videos/catalisador-historia` (vale acima do que este passo a passo antigo disser sobre roteiro, tela e cena única).

**Desde 13/11/2026 o usuário posta sozinho** pelo `.txt` de postagem: as seções de agendar e postar abaixo ficam só como
referência (não agende nem publique). Produza sem pedir aprovação; só pare se uma conferência falhar.

Comandos a partir de `canais/akylla/` (o projeto Remotion do Akylla). Python: `../../programas/voz/.venv/Scripts/python`.
Vídeo pronto e `.txt` de postagem: `../../videos-prontos/akylla/`.

Estratégia visual (09/11/2026): `estudos/ESTRATEGIA-VISUAL.md` — acabamento 3D obrigatório, biblioteca de peças, tela com 1 informação por vez.

Estudo do nicho (08/11/2026): `estudos/ESTUDO-NICHO.md` — concorrentes, como abrir o Short (o resultado no 1º segundo),
20 temas do dia a dia/corpo fora da fila e 15 títulos.

**Nicho aprovado pelo usuário em 09/11/2026** (`estudos/NICHO-AKYLLA.md`): "as máquinas do seu dia a dia", 60% carro e moto,
30% casa, 10% teste. A fila foi reordenada nesse padrão; megaestruturas foram para o fim. Prefira reaproveitar
peças 3D (carro, motor, cozinha) entre vídeos.

## 1. Pegar o tema

```bash
node ../scripts/fila.mjs proximo
```

- **`repor: true`:** antes de continuar, crie mais 100 temas (ver "Repor a fila").
- **`similaresFeitos`:** leia `videos/<slug>/roteiro.txt` de cada um. O vídeo novo precisa de outro gancho, outra entrada de câmera, outra estrutura e outro cenário.
- **`jaUsados`:** não reaproveite ganchos ou cenas dessa lista.

Marque como `produzindo`: `node ../scripts/fila.mjs marcar SLUG produzindo`. Se já houver um `produzindo`, retome-o sem refazer o que existe.

## 2. Criar

Para vídeo novo, use as peças de `base/` (legendas, câmera, 3D e `sons.py`): veja `videos/fechadura/src/Root.tsx` como exemplo. Use como referência `videos/turbina-aviao/` (estilo atual) e `modelo/` (motor); o vídeo final não pode parecer cópia de nenhum dos dois.

- **Estilo:** 3D colorido e bem iluminado, uma ideia por cena, número curioso na abertura. Em tela 9:16, peças compridas ficam de pé com a câmera girada. Dentro de lugares apertados, use corte de perto: câmera no meio das peças tapa a tela.
- **Render de teste:** antes do render final, faça uma folha de fotos (`npx remotion bundle` e `still --scale=0.34`) e corrija; poupa render.

- **Tempo:** 2 a 3 min, salvo pedido diferente.
- **Roteiro:** siga o `angulo` do tema. Gancho de surpresa ou número nos primeiros 3 s, sem raiva, medo ou promessa falsa. Confira cada fato técnico em fontes antes de gravar; se algo for incerto (como a Pirâmide), diga no vídeo. Salve `roteiro.txt` e `narracao.txt`.
- **Voz:** `../../programas/voz/.venv/Scripts/python ../../programas/voz/falar_natural.py videos/SLUG/narracao.txt videos/SLUG/public/narracao.wav --voz antonio --velocidade +8%` (sem pontos finais nas linhas; gera `transcript.json` ao lado). Se o serviço do Edge cair, pare e avise.
- **Cenário 3D:** novo a cada tema. Todo movimento deriva de uma função de tempo, como `theta(t)` em `src/cinematica.ts`.
- **Sons:** sintetizados em `sons/sintetizar.py`; nada de terceiros sem licença registrada.
- **Tela:** 9:16, texto entre y=168 e y=1330, nada abaixo de 28 px, legendas baixas e discretas. Primeiro quadro é a miniatura: título visível em t=0.
- **Painel:** registre em `../../programas/painel/dados.json` com `empresa: "pessoal"` e atualize `etapa`.

## 3. Renderizar

Em segundo plano (uns 8 min na CPU). Se a CPU zerar sem gerar arquivo, encerre e refaça.

```bash
npx remotion render videos/SLUG/src/index.ts ID ../../videos-prontos/akylla/SLUG-bruto.mp4 --public-dir=videos/SLUG/public --codec=h264 --crf=21 --gl=angle --concurrency=4
ffmpeg -i ../../videos-prontos/akylla/SLUG-bruto.mp4 -c:v copy -af loudnorm=I=-14:TP=-1.5:LRA=11 -ar 48000 -c:a aac -b:a 192k -movflags +faststart ../../videos-prontos/akylla/SLUG.mp4
```

## 4. Conferir antes de agendar

- Fotos de vários momentos (`npx remotion still`, mesmos caminhos): texto, legenda, enquadramento, primeiro quadro.
- Áudio medido: cerca de -14 LUFS, pico até -1 dBTP, voz acima dos sons. Medir não é ouvir; diga isso no relatório.
- Duração e arquivo (`ffprobe`).

## 5. Agendar

`node ../scripts/fila.mjs horario` dá o próximo horário livre (em `temas/horarios.md`). Use o **mesmo horário nas duas redes**, com o agendamento da própria rede: assim ela publica mesmo com o computador desligado. Se o horário passar do limite de antecedência da rede, produza mais tarde.

Use o Claude in Chrome (navegador do usuário, com os logins dele). Se a extensão estiver desconectada ou o login tiver caído, avise: senha é com ele.

- **Descrição:** `[pergunta que abre o vídeo]. Entre em [tema] e veja o que acontece lá dentro.` + `#comofunciona #pordentro #animacao3d #[tema]`

A extensão só envia até 10 MB, então cada rede recebe o arquivo de um jeito. Os dois foram testados em 06/11/2026.

### YouTube

- Envio: `https://studio.youtube.com/channel/UCsLzJpBfuXqzJ-TwVYfE5nw/videos/upload?d=ud`
- **Confira o canal ativo: Akylla Studio.** O navegador também tem Tanattos Nerd e DKS GAMES; nunca mexa neles.
- **Arquivo:** o Studio não abre a janela "Abrir" por clique automatizado. Em segundo plano, `node ../scripts/servir_arquivo.mjs ../../videos-prontos/akylla/SLUG.mp4`, leia a URL na saída e, na página: `fetch(URL, {mode:'cors', targetAddressSpace:'loopback'})` → `blob` → `new File([blob], 'SLUG.mp4', {type:'video/mp4'})` → `DataTransfer` → `input[type=file].files` → evento `change`. Encerre o servidor depois.
- Não é para crianças; sem promoção paga; conteúdo alterado "Não" (`tp-yt-paper-radio-button[name=VIDEO_HAS_ALTERED_CONTENT_NO]`; animação 3D, não realista). Categoria Ciência e tecnologia, português (Brasil).
- Depois de digitar hashtags, clique fora para fechar as sugestões.
- Visibilidade: abra **Programar**, escolha o dia, a hora e o fuso local (GMT-3), confirme e guarde o link.

### TikTok

- Envio: `https://www.tiktok.com/tiktokstudio/upload`. Confira que é @akylla.studio.
- **Arquivo:** a política de segurança do TikTok proíbe o caminho do servidor local, e não se contorna bloqueio de site. Use a janela "Abrir" do Windows:
  1. Em segundo plano: `powershell -NoProfile -ExecutionPolicy Bypass -File ../scripts/escolher_arquivo.ps1 -Arquivo ../../videos-prontos/akylla/SLUG.mp4 -Segundos 900`
  2. Abra a tela de envio e peça ao usuário para clicar em **Selecionar vídeo**. O script preenche sozinho, termina com `OK` e a notificação avisa que o arquivo entrou.
  3. Em 06/11/2026 o clique automático funcionou com a aba numa janela própria do Edge, depois de `aba_frente.ps1` e `AppActivate('TikTok Studio')`: tente assim primeiro. Em geral, o clique automático só abre a janela com o Edge como janela ativa do Windows, com a aba na frente e a tela desbloqueada, e o Windows não deixa um programa tomar o foco. Se o Edge já estiver ativo, tente uma vez o clique automático; se não abrir, peça o clique em vez de insistir. Não contorne o bloqueio de foco.
- O nome do arquivo vira a descrição: apague e escreva a certa.
- Se aparecer "Um vídeo que você estava editando não foi salvo", ignore.
- Quem pode ver: Todos. Rótulo de IA desligado, como no motor. Quando publicar: **Programar**; aceite "Permitir", que só guarda o vídeo até o horário. Fuso local, hora e minuto, e clique em **Agendar**. Confira em Publicações.
- O link individual só existe depois da publicação: até lá, registre o perfil `https://www.tiktok.com/@akylla.studio`.
- A foto e a bio do perfil não gravam pela automação; não insista.

## 6. Fechar

```bash
node ../scripts/fila.mjs marcar SLUG agendado --agendado AAAA-MM-DDTHH:00 --youtube URL --tiktok URL --gancho "..." --cena "..."
powershell -NoProfile -ExecutionPolicy Bypass -File ../scripts/limpar_video.ps1 -Slug SLUG
git add -A && git commit -m "Vídeo: SLUG" && git push
```

- `limpar_video.ps1` manda MP4 e áudios para a Lixeira, não apaga em definitivo. Só roda com as duas redes registradas. O código e o roteiro ficam, para evitar repetição.
- `../../programas/painel/dados.json`: `etapa: "publicado"`, links nas notas e `arquivos: []`.
- Feche as abas que abriu e relate links, horário, o que foi conferido, o que só foi medido.

## Repor a fila

Quando `proximo` mostrar `repor: true` (no tema 98 de 100, ou 198 de 200), antes de produzir:

1. Leia `temas/temas.json` inteiro.
2. Crie um JSON com 100 temas novos: `slug`, `titulo`, `categoria`, `angulo` e, se for parecido com outro, `relacionado_a`. Varie bastante: máquinas, construções, fabricação, aviões e transportes, corpo, natureza, história, espaço, cotidiano. Evite temas militares de técnica sensível e qualquer coisa que ensine a violar segurança.
3. `node ../scripts/fila.mjs adicionar novos.json`. O script recusa slug repetido e título parecido sem `relacionado_a`; corrija e rode de novo.
4. `node ../scripts/fila.mjs checar`, commit e push.

**Tema parecido é permitido só com vídeo diferente:** outro ângulo, outro gancho, outra cena de abertura.
