"""Trilha do impressora-fila-travada (ACE-Step, local). Uso: python -I sons/trilha.py
Instrumental calma de escritório, sem voz e sem melodia forte."""
import json, os, shutil, subprocess, tempfile
from pathlib import Path

AQUI = Path(__file__).resolve().parent
BASE = Path(os.environ.get("ESTUDIO_FERRAMENTAS", r"C:\estudio-video")) / "acestep"
pedido = {
    "synth_model": "acestep-v15-turbo-Q8_0.gguf",
    "caption": "calm soft corporate tech background instrumental, warm electric piano chords, gentle muted pluck, soft light beat, friendly helpful mood, minimal, no melody lead, youtube shorts background music, no vocals, no voice",
    "lyrics": "[instrumental]", "bpm": 100, "duration": 54, "keyscale": "C major", "timesignature": "4",
    "vocal_language": "pt", "seed": 41, "inference_steps": 8, "guidance_scale": 1.0, "shift": 3.0, "output_format": "mp3", "mp3_bitrate": 192,
}
with tempfile.TemporaryDirectory(dir=r"C:\estudio-video") as d:
    (Path(d) / "trilha.json").write_text(json.dumps(pedido), encoding="utf-8")
    subprocess.run([str(BASE / "build" / "ace-synth.exe"), "--models", str(BASE / "models"), "--request", "trilha.json", "--device", "CPU", "--vae-chunk", "256"], cwd=d, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    shutil.copy(Path(d) / "trilha0.mp3", AQUI / "trilha.mp3")
print("trilha pronta")
