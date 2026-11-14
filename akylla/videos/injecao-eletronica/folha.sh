#!/bin/bash
# Uso (a partir de canais/akylla/): bash videos/injecao-eletronica/folha.sh NOME seg1 seg2 ...  -> $TMP/injecao-eletronica/NOME.png
# Quadro que falhar (máquina ocupada) é refeito sozinho, um por vez.
S="$LOCALAPPDATA/Temp/injecao-eletronica"; n=$1; shift; rm -rf "$S/$n"; mkdir -p "$S/$n"
[ -d "$S/bundle" ] && [ -z "$REBUILD" ] || npx remotion bundle videos/injecao-eletronica/src/index.ts --out-dir="$S/bundle" --public-dir=videos/injecao-eletronica/public --log=error >/dev/null 2>&1
foto() { npx remotion still "$S/bundle" Video "$S/$n/s$(printf %03d $1).jpeg" --frame=$(awk "BEGIN{print int($2*30)}") --gl=angle --scale=${ESC:-0.34} --image-format=jpeg --log=error >/dev/null 2>&1; }
i=0
for s in "$@"; do foto $i $s & i=$((i+1)); [ $((i%${PAR:-3})) = 0 ] && wait; done; wait
i=0
for s in "$@"; do [ -f "$S/$n/s$(printf %03d $i).jpeg" ] || foto $i $s; i=$((i+1)); done
L=$(( (i+4)/5 ))
ffmpeg -y -v error -i "$S/$n/s%03d.jpeg" -vf "tile=5x$L:padding=3" -frames:v 1 -update 1 "$S/$n.png"
echo "$S/$n.png"
