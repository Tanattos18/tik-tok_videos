"""Gera uma música com o ACE-Step, na mesma voz e estilo de "Bloco na Cabeça" (aprovada pelo usuário).
Uso: python -I audio/ace/musica.py NOME DURACAO_S LETRA.txt   (a letra usa [verse], [chorus] etc.)"""
import json
import os
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

AQUI = Path(__file__).parent
# Padrão desde 07/11/2026, medido numa referência enviada pelo usuário (só números: velocidade, tom, equilíbrio de frequências).
CAP = "catchy Brazilian kids funk, groovy mid-tempo funk beat, punchy kick, crisp hi-hats, hand claps, playful synth, fun repetitive hook, children's party song, joyful, sing-along, little girl singing solo, bright young child voice, clear vocals up front, bright modern mix"
# Menos grave, voz mais na frente e mais brilho, como na referência
EQ = "equalizer=f=55:t=q:w=1:g=-4,equalizer=f=180:t=q:w=1:g=-1.5,equalizer=f=2600:t=q:w=1.2:g=2.5,highshelf=f=5000:g=4"
nome, dur, arq = sys.argv[1], float(sys.argv[2]), Path(sys.argv[3])
estilo = sys.argv[4] if len(sys.argv) > 4 else CAP
bpm = int(sys.argv[5]) if len(sys.argv) > 5 else 92
BASE = Path(os.environ["LOCALAPPDATA"]) / "estudio-video" / "acestep"
with tempfile.TemporaryDirectory(dir=os.environ["LOCALAPPDATA"]) as d:
    (Path(d) / "p.json").write_text(json.dumps({"synth_model": "acestep-v15-turbo-Q8_0.gguf", "caption": estilo, "lyrics": arq.read_text(encoding="utf-8"), "bpm": bpm, "duration": dur, "keyscale": "C major", "timesignature": "4", "vocal_language": "pt", "seed": 7, "inference_steps": 8, "guidance_scale": 1.0, "shift": 3.0, "output_format": "mp3", "mp3_bitrate": 192}, ensure_ascii=False), encoding="utf-8")
    subprocess.run([str(BASE / "build" / "ace-synth.exe"), "--models", str(BASE / "models"), "--request", "p.json", "--device", "CPU"], cwd=d, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(Path(d) / "p0.mp3"), "-af", EQ, "-b:a", "192k", str(AQUI / f"{nome}.mp3")], check=True)
print("pronta:", nome)
