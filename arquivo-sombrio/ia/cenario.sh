#!/usr/bin/env bash
# Gera um cenário 9:16 (sem personagens) com o stable-diffusion.cpp na CPU. ~6-10 min por imagem neste notebook.
# Decodifica com o TAESD (MIT, rápido e leve): o VAE completo levava ~7 min e esgotava a RAM.
# Uso: bash ia/cenario.sh NOME "descrição da cena em inglês" [semente]
# Saída: assets/cenarios/NOME.png (576x1024). Rode uma imagem por vez: o modelo usa ~3 GB de RAM.
set -euo pipefail
IA=/c/estudio-video/arquivo-sombrio-ia
AQUI="$(cd "$(dirname "$0")/.." && pwd)"
NOME="$1"; CENA="$2"; SEMENTE="${3:-7}"
mkdir -p "$AQUI/assets/cenarios"
# Estilo fixo do canal: pintura sombria, luz âmbar contra noite azulada, sem gente (personagens entram depois, por código).
ESTILO="dark cinematic matte painting, moody horror atmosphere, cold blue night with warm amber light, volumetric fog, film grain, highly detailed, no people"
NEG="people, person, figure, face, text, letters, watermark, signature, cartoon, anime, bright daylight, lowres, blurry, deformed"
cd "$IA/programa"
# A saída vai primeiro para C:\estudio-video (caminho sem acento) e depois é copiada para o canal.
./sd-cli.exe -m ../modelos/DreamShaper8_LCM.safetensors -p "$CENA, $ESTILO" -n "$NEG" \
  -W 576 -H 1024 --steps 6 --cfg-scale 1.5 --sampling-method lcm -s "$SEMENTE" -t 4 --taesd ../modelos/taesd.safetensors \
  -o "../testes/$NOME.png" > "../testes/$NOME.log" 2>&1
cp "../testes/$NOME.png" "$AQUI/assets/cenarios/$NOME.png"
echo "ok $NOME"
