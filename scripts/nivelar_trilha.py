"""Deixa a trilha no volume certo em relação à voz: a VOZ SEMPRE NA FRENTE (pedido do usuário em 30/11/2026: "as músicas
de fundo estão atrapalhando as falas").

Mede a voz (narracao.wav) e regrava a trilha 20 dB abaixo dela. Com isso o volumeTrilha() da base (canais/akylla/base/ritmo.ts)
usa números fixos: 1,0 embaixo da voz (-20 dB) e sobe só um pouco nas pausas (2,2 = -13 dB). Antes, cada vídeo usava um
número solto sobre uma trilha que era MAIS ALTA que a voz (bateria-carro: trilha -15,7 LUFS, voz -20,7 LUFS; embaixo da voz
ficava só 8 dB abaixo e nas pausas subia 9 dB ACIMA da voz).

Uso (na pasta do vídeo): python -I ../../../scripts/nivelar_trilha.py public/narracao.wav public/trilha.mp3 [--abaixo 20]
Guarda a original em trilha-original.mp3 (na primeira vez) e sempre nivela a partir dela.
"""
import argparse
import re
import shutil
import subprocess
from pathlib import Path


def lufs(arq):
    log = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(arq), "-af", "ebur128", "-f", "null", "-"],
                         capture_output=True, text=True, encoding="utf-8", errors="replace").stderr
    m = re.findall(r"I:\s*(-?[\d.]+) LUFS", log)
    return float(m[-1])


def main():
    a = argparse.ArgumentParser()
    a.add_argument("voz")
    a.add_argument("trilha")
    a.add_argument("--abaixo", type=float, default=20.0, help="quantos dB a trilha fica abaixo da voz (padrão 20)")
    o = a.parse_args()
    trilha = Path(o.trilha)
    original = trilha.with_name(trilha.stem + "-original" + trilha.suffix)
    if not original.exists():
        shutil.copy(trilha, original)
    voz, antes = lufs(o.voz), lufs(original)
    alvo = voz - o.abaixo
    ganho = alvo - antes
    tmp = trilha.with_name(trilha.stem + "-nivelada" + trilha.suffix)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(original), "-af", f"volume={ganho:.2f}dB", "-b:a", "192k", str(tmp)], check=True)
    tmp.replace(trilha)
    depois = lufs(trilha)
    print(f"voz {voz:.1f} LUFS | trilha {antes:.1f} -> {depois:.1f} LUFS ({depois - voz:+.1f} dB em relação à voz). "
          "Use volumeTrilha(t, PALAVRAS) sem números.")


if __name__ == "__main__":
    main()
