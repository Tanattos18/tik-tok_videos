#!/bin/bash
# Uso (a partir de canais/akylla/): bash videos/chuveiro-eletrico/folha.sh NOME seg1 seg2 ...  -> $TMP/chuv/NOME.png
S="$LOCALAPPDATA/Temp/chuv"; n=$1; shift; rm -rf "$S/$n"; mkdir -p "$S/$n"
[ -d "$S/bundle" ] && [ -z "$REBUILD" ] || npx remotion bundle videos/chuveiro-eletrico/src/index.ts --out-dir="$S/bundle" --public-dir=videos/chuveiro-eletrico/public --log=error >/dev/null 2>&1 || { echo FALHOU bundle; exit 1; }
i=0
for s in "$@"; do
  f=$(awk "BEGIN{print int($s*30)}")
  npx remotion still "$S/bundle" Video "$S/$n/s$(printf %03d $i).jpeg" --frame=$f --gl=angle --scale=${ESC:-0.34} --image-format=jpeg --log=error >/dev/null 2>&1 &
  i=$((i+1)); [ $((i%${PAR:-5})) = 0 ] && wait
done; wait
L=$(( (i+4)/5 ))
ffmpeg -y -v error -i "$S/$n/s%03d.jpeg" -vf "tile=5x$L:padding=3" -frames:v 1 -update 1 "$S/$n.png"
echo "$S/$n.png"
