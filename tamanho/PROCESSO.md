# Processo: um vídeo do Tamanho de Tudo

Antes de tudo: `node scripts/politicas.mjs --tamanho` (a partir de `canais/`).
Comandos de vídeo a partir de `canais/tamanho/`. Python: `../../programas/voz/.venv/Scripts/python`.
É o mesmo processo do Akylla (`../akylla/PROCESSO.md`), com as diferenças abaixo.

## 1. Tema
```
node scripts/fila.mjs --tamanho proximo            (a partir de canais/)
node scripts/fila.mjs --tamanho marcar SLUG produzindo
```
Tema já `produzindo`: retome sem refazer o que existe.

## 2. Números primeiro (antes do roteiro)
- Pesquise cada dado em duas fontes confiáveis e escreva `videos/SLUG/fontes.md`: dado, valor, fonte 1, fonte 2, conta.
- Número sem graça ou incerto: `node scripts/fila.mjs --tamanho marcar SLUG descartado` e vá para o próximo tema.

## 3. Roteiro, voz e legendas
- `videos/SLUG/roteiro.txt` (cenas) e `videos/SLUG/narracao.txt` (falas, sem ponto final).
- Voz: `../../programas/voz/.venv/Scripts/python ../../programas/voz/falar_natural.py videos/SLUG/narracao.txt videos/SLUG/public/narracao.wav --voz antonio --velocidade +8%`

## 4. Cenas
- Copie o vídeo do Akylla mais parecido para `videos/SLUG/` (ex.: `../akylla/videos/boeing-747`) e ajuste os imports da base
  para `../../../../akylla/base/...` (as peças 3D ficam só no Akylla, não copie a base).
- Escolha a ferramenta de cada cena pela tabela das políticas (seção 5). Câmera contínua entre os degraus.
- Pessoa de referência: Boneco 2.0 (`../../projetos-avulsos/remotion/ilha-ep1/src/arte.tsx` e `anima.ts`): copie o arquivo para
  `videos/SLUG/src/` em vez de importar de fora do projeto.

## 5. Som
- Música de fundo sutil obrigatória (políticas, seção 6): biblioteca em `trilhas/` (`trilhas.json`); nova trilha no ACE-Step,
  instrumental, guardada lá. Na mixagem, a música abaixa sozinha enquanto a voz fala.
- Legendas animadas palavra a palavra (políticas, seção 7), a partir do `transcript.json` gerado pela voz.
- Sons: `videos/SLUG/sons/sintetizar.py` (como no Akylla, `PYTHONPATH=../akylla/base`), reais CC0 com `../scripts/sons_openverse.py`.

## 6. Conferência e render
```
bash videos/SLUG/folha.sh NOME seg1 seg2 ...          (folha de contato, 1 quadro por plano)
npx remotion render videos/SLUG/src/index.ts ID ../../videos-prontos/tamanho/SLUG-bruto.mp4 --public-dir=videos/SLUG/public --codec=h264 --crf=21 --gl=angle --concurrency=4
ffmpeg -i ../../videos-prontos/tamanho/SLUG-bruto.mp4 -c:v copy -af loudnorm=I=-14:TP=-1.5:LRA=11 -ar 48000 -c:a aac -b:a 192k -movflags +faststart ../../videos-prontos/tamanho/SLUG.mp4
```
Depois do render: mande o `-bruto.mp4` para a Lixeira.

## 7. Entrega
- `.txt` em `../../videos-prontos/tamanho/SLUG.txt` pelo modelo `../producao/modelo-postagem-tamanho.txt`.
- Painel: `node programas/painel/registrar.mjs SLUG "TÍTULO" revisao "notas" ...` (na raiz do estúdio), com `empresa` "pessoal".
- Fila: `node scripts/fila.mjs --tamanho marcar SLUG agendado --agendado AAAA-MM-DDTHH:00` (data sugerida do `.txt`).
- Commit e push no `canais/`.
