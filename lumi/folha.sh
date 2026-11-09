#!/bin/bash
# Uso: bash folha.sh NOME segundo1 segundo2 ...  -> scratchpad/lumi/NOME.png (folha de contato)
S="C:/Users/jsantana/AppData/Local/Temp/claude/48c504ff37bcabcd/5677c89b-4a23-47ad-887c-4d8181a91888/scratchpad/lumi"
n=$1; shift; rm -rf "$S/$n"; mkdir -p "$S/$n"
[ -d "$S/bundle" ] && [ -z "$REBUILD" ] || npx remotion bundle src/index.ts --out-dir="$S/bundle" --public-dir=public --log=error >/dev/null 2>&1
i=0
for s in "$@"; do
  f=$(awk "BEGIN{print int($s*30)}")
  npx remotion still "$S/bundle" ${COMP:-Lumi} "$S/$n/s$(printf %03d $i).jpeg" --frame=$f --gl=angle --scale=0.34 --image-format=jpeg --log=error >/dev/null 2>&1 &
  i=$((i+1)); [ $((i%${PAR:-6})) = 0 ] && wait
done; wait
L=$(( (i+4)/5 ))
ffmpeg -y -v error -i "$S/$n/s%03d.jpeg" -vf "tile=5x$L:padding=3" -frames:v 1 -update 1 "$S/$n.png"
ls -la "$S/$n.png"
