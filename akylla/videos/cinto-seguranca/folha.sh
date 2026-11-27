#!/bin/bash
# Folha de contato: um still por plano (tempos.txt), scale 0.3, montada em uma imagem só. Uso (a partir de canais/akylla): bash videos/cinto-seguranca/folha.sh
SAIDA=/c/estudio-video/fl-cinto
mkdir -p $SAIDA/q; rm -f $SAIDA/q/*
i=0
for s in $(cat videos/cinto-seguranca/tempos.txt); do
  f=$(python -I -c "print(round($s*30))")
  npx remotion still "$1" Video $SAIDA/q/$(printf %02d $i).png --frame=$f --scale=0.3 --gl=angle >/dev/null 2>&1
  i=$((i+1))
done
ffmpeg -y -loglevel error -framerate 1 -i $SAIDA/q/%02d.png -vf "tile=7x4:padding=4:color=black" -frames:v 1 $SAIDA/folha.png
ls $SAIDA/q | wc -l
