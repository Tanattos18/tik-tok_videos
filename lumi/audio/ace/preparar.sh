#!/bin/bash
# Uso: bash audio/ace/preparar.sh nome...  -> oculta linhas pouco cantadas e gera public/clipe-NOME.mp3 (-14 LUFS)
cd "$(dirname "$0")/../.."
for n in "$@"; do
  python -I - "$n" <<'PY'
import json, sys
p = f"audio/ace/{sys.argv[1]}.json"; m = json.load(open(p, encoding="utf-8"))
from collections import defaultdict
L = defaultdict(list)
for w in m["palavras"]: L[w.get("linha", -1)].append(w)
oc = [l for l, ws in L.items() if sum(1 for w in ws if w.get("ouvida", True)) / len(ws) < 0.5]
for w in m["palavras"]:
    if w.get("linha", -1) in oc: w["oculta"] = True
json.dump(m, open(p, "w", encoding="utf-8"), ensure_ascii=False)
print(sys.argv[1], "ocultas:", oc)
PY
  ffmpeg -y -v error -i audio/ace/$n.mp3 -af loudnorm=I=-14:TP=-1.5:LRA=11 -ar 48000 -b:a 192k public/clipe-$n.mp3 && echo "$n pronto"
done
