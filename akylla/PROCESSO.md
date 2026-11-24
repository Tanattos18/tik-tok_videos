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

## 4. Conferir

- Folha de contato com 1 quadro por cena (`npx remotion still`, de 3 em 3): texto, legenda, enquadramento, primeiro quadro.
- Áudio medido: -14 LUFS (`loudnorm`), pico até -1,5 dBTP, voz acima dos sons. Medir não é ouvir; diga isso no relatório.
- Duração e arquivo (`ffprobe`).

## 5. Entregar (o usuário posta)

Desde 13/11/2026 **o usuário posta sozinho** (a postagem automática pelo navegador acabou; os scripts dela foram retirados em 24/11/2026).
- `../../videos-prontos/akylla/SLUG.mp4` (só a versão grande) e `SLUG.txt` no modelo `../producao/modelo-postagem-akylla.txt`
  (YouTube e TikTok; sem Facebook). Confira com `node ../scripts/conferir-txt.mjs ../../videos-prontos/akylla/SLUG.txt`.
- Horário sugerido: `node ../scripts/fila.mjs horario` (9h, 13h, 18h e 21h, divididos com o Tamanho de Tudo).

## 6. Fechar

- Fila: o `.bat` marca `pronto` sozinho; numa sessão manual, `node ../scripts/fila.mjs marcar SLUG pronto`.
- Painel: `node ../../programas/painel/registrar.mjs SLUG "TÍTULO" revisao "notas" akylla/SLUG.mp4 akylla/SLUG.txt`.
- Git: commit só dos arquivos do vídeo (nunca `git add -A`: outro canal pode estar produzindo junto) e push.
- Depois que o usuário posta, o vídeo sai das pastas (`../scripts/limpar_video.ps1 -Slug SLUG` manda MP4 e áudios para a Lixeira).

## Repor a fila

Quando `proximo` mostrar `repor: true` (no tema 98 de 100, ou 198 de 200), antes de produzir:

1. Leia `temas/temas.json` inteiro.
2. Crie um JSON com 100 temas novos: `slug`, `titulo`, `categoria`, `angulo` e, se for parecido com outro, `relacionado_a`. Varie bastante: máquinas, construções, fabricação, aviões e transportes, corpo, natureza, história, espaço, cotidiano. Evite temas militares de técnica sensível e qualquer coisa que ensine a violar segurança.
3. `node ../scripts/fila.mjs adicionar novos.json`. O script recusa slug repetido e título parecido sem `relacionado_a`; corrija e rode de novo.
4. `node ../scripts/fila.mjs checar`, commit e push.

**Tema parecido é permitido só com vídeo diferente:** outro ângulo, outro gancho, outra cena de abertura.
