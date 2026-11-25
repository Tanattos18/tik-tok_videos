"""Trilha do lesma-oiapoque-chui (ACE-Step, local). Uso: python -I sons/trilha.py
Jornada lenta e divertida: violão, marimba, cordas. Sem voz."""
import json, os, shutil, subprocess, tempfile
from pathlib import Path

AQUI = Path(__file__).resolve().parent
BASE = Path(os.environ.get("ESTUDIO_FERRAMENTAS", r"C:\estudio-video")) / "acestep"
pedido = {
    "synth_model": "acestep-v15-turbo-Q8_0.gguf",
    "caption": "slow whimsical journey instrumental, warm acoustic guitar pizzicato, light marimba, soft strings, gentle walking pulse, calendar ticking feeling, gradual build with wonder, youtube shorts background music, no vocals, no voice",
    "lyrics": "[instrumental]", "bpm": 92, "duration": 70, "keyscale": "G major", "timesignature": "4",
    "vocal_language": "pt", "seed": 157, "inference_steps": 8, "guidance_scale": 1.0, "shift": 3.0, "output_format": "mp3", "mp3_bitrate": 192,
}
with tempfile.TemporaryDirectory(dir=r"C:\estudio-video") as d:
    (Path(d) / "trilha.json").write_text(json.dumps(pedido), encoding="utf-8")
    subprocess.run([str(BASE / "build" / "ace-synth.exe"), "--models", str(BASE / "models"), "--request", "trilha.json", "--device", "CPU"], cwd=d, check=True, stdout=open(str(AQUI / "ace.log"), "w"), stderr=subprocess.STDOUT)
    shutil.copy(Path(d) / "trilha0.mp3", AQUI / "trilha.mp3")
print("trilha pronta")
