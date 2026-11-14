"""Trilha 'curiosidade-1' (ACE-Step, local). Uso: python -I trilhas/gerar_curiosidade1.py"""
import json, os, shutil, subprocess, tempfile
from pathlib import Path

AQUI = Path(__file__).resolve().parent
BASE = Path(os.environ.get("ESTUDIO_FERRAMENTAS", r"C:\estudio-video")) / "acestep"
pedido = {
    "synth_model": "acestep-v15-turbo-Q8_0.gguf",
    "caption": "subtle curious discovery instrumental, soft warm pads, light piano arpeggio, gentle pulse, wonder, minimal, no drums, no vocals, no voice",
    "lyrics": "[instrumental]", "bpm": 100, "duration": 64, "keyscale": "C major", "timesignature": "4",
    "vocal_language": "pt", "seed": 21, "inference_steps": 8, "guidance_scale": 1.0, "shift": 3.0, "output_format": "mp3", "mp3_bitrate": 192,
}
with tempfile.TemporaryDirectory(dir=r"C:\estudio-video") as d:
    (Path(d) / "trilha.json").write_text(json.dumps(pedido), encoding="utf-8")
    subprocess.run([str(BASE / "build" / "ace-synth.exe"), "--models", str(BASE / "models"), "--request", "trilha.json", "--device", "CPU"], cwd=d, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    shutil.copy(Path(d) / "trilha0.mp3", AQUI / "curiosidade-1.mp3")
print("trilha pronta")
