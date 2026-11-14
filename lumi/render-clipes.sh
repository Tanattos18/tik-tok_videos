#!/bin/bash
# Uso: bash render-clipes.sh Bloquinho:bloquinho Vaquinha:vaquinha ...  (clipe 16:9, Short 9:16 e capa)
S="C:/Users/jsantana/AppData/Local/Temp/claude/48c504ff37bcabcd/5677c89b-4a23-47ad-887c-4d8181a91888/scratchpad/lumi/bundle-render"
R=../../videos-prontos/lumi
npx remotion bundle src/index.ts --out-dir="$S" --public-dir=public --log=error >/dev/null 2>&1 || { echo "FALHOU bundle"; exit 1; }
for par in "$@"; do
  N=${par%%:*}; n=${par##*:}; ini=$(date +%s)
  npx remotion render "$S" Clipe$N $R/lumi-clipe-$n.mp4 --codec=h264 --crf=20 --gl=angle --audio-bitrate=192k --concurrency=${CONC:-3} --log=error >/dev/null 2>&1 && echo "clipe $n ok $(( ($(date +%s)-ini)/60 )) min" || echo "FALHOU clipe $n"
  npx remotion render "$S" Short$N $R/lumi-short-$n.mp4 --codec=h264 --crf=20 --gl=angle --audio-bitrate=192k --concurrency=${CONC:-3} --log=error >/dev/null 2>&1 && echo "short $n ok" || echo "FALHOU short $n"
  npx remotion still "$S" Capa$N $R/canal-lumi-bloquinhos/capa-clipe-$n.png --gl=angle --log=error >/dev/null 2>&1 && ffmpeg -y -v error -i $R/canal-lumi-bloquinhos/capa-clipe-$n.png -q:v 3 $R/canal-lumi-bloquinhos/capa-clipe-$n.jpg && rm $R/canal-lumi-bloquinhos/capa-clipe-$n.png && echo "capa $n ok" || echo "FALHOU capa $n"
done
