#!/bin/bash
# Folha de contato: bash videos/via-lactea-tamanho-brasil/folha.sh NOME seg1 seg2 ... (a partir de canais/tamanho)
NOME=$1; shift
D=/tmp/folha-$NOME; rm -rf $D; mkdir -p $D
i=0
for s in "$@"; do
  f=$(python -c "print(round($s*30))")
  npx remotion still videos/via-lactea-tamanho-brasil/src/index.ts Video $D/$(printf %02d $i).png --frame=$f --public-dir=videos/via-lactea-tamanho-brasil/public --scale=0.22 --gl=angle >/dev/null 2>&1
  i=$((i+1))
done
ffmpeg -y -v error -framerate 1 -i $D/%02d.png -vf "format=rgba,tile=10x4:padding=4:color=black" -frames:v 1 /tmp/folha-$NOME.png
echo /tmp/folha-$NOME.png
