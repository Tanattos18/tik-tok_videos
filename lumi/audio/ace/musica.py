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
BASE = Path(os.environ.get("ESTUDIO_FERRAMENTAS", r"C:\estudio-video")) / "acestep"


def models_ascii():
    """13/11/2026 (conserto): o fopen do gguf não abre caminho com acento — no usuário
    "Joás" o ace-synth aborta com "No such file or directory" em modelos que existem.
    Usa junção (mklink /J) para os modelos em pasta 100% ASCII, criada na primeira vez."""
    real = str(BASE / "models")
    if real.isascii():   # 14/11/2026: as ferramentas foram para C:\estudio-video (sem acento e fora do AppData)
        return real
    for pai in (Path(os.environ.get("PROGRAMDATA", r"C:\ProgramData")), Path(r"C:\Temp\opencode")):
        try:
            destino = pai / "estudio-video-ace-models"
            if destino.exists():
                return str(destino)
            pai.mkdir(parents=True, exist_ok=True)
            subprocess.run(["cmd", "/c", "mklink", "/J", str(destino), real], check=True, capture_output=True)
            return str(destino)
        except (OSError, subprocess.CalledProcessError):
            continue
    raise SystemExit("ACE-Step: sem pasta ASCII para os modelos (acentos quebram o gguf)")


MODELS = models_ascii()
# A pasta do pedido também precisa ser ASCII (o ace-synth grava p0.mp3 por fopen).
TRAB = Path(os.environ.get("ESTUDIO_ACE_TMP", r"C:\Temp\opencode"))
TRAB.mkdir(parents=True, exist_ok=True)
with tempfile.TemporaryDirectory(dir=str(TRAB)) as d:
    (Path(d) / "p.json").write_text(json.dumps({"synth_model": "acestep-v15-turbo-Q8_0.gguf", "caption": estilo, "lyrics": arq.read_text(encoding="utf-8"), "bpm": bpm, "duration": dur, "keyscale": "C major", "timesignature": "4", "vocal_language": "pt", "seed": 7, "inference_steps": 8, "guidance_scale": 1.0, "shift": 3.0, "output_format": "mp3", "mp3_bitrate": 192}, ensure_ascii=False), encoding="utf-8")
    # 13/11/2026: stdio herdado — o DEVNULL escondia o erro do gguf (diagnóstico impossível).
    subprocess.run([str(BASE / "build" / "ace-synth.exe"), "--models", MODELS, "--request", "p.json", "--device", "CPU", "--vae-chunk", "256", "--vae-overlap", "32"], cwd=d, check=True)
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(Path(d) / "p0.mp3"), "-af", EQ, "-b:a", "192k", str(AQUI / f"{nome}.mp3")], check=True)
print("pronta:", nome)
