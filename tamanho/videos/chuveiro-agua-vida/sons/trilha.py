"""Trilha do chuveiro-agua-vida (ACE-Step, local). Uso: python -I sons/trilha.py
Instrumental leve de curiosidade com água: marimba, piano, pulso suave. Sem voz."""
import json, os, shutil, subprocess, tempfile
from pathlib import Path

AQUI = Path(__file__).resolve().parent
BASE = Path(os.environ.get("ESTUDIO_FERRAMENTAS", r"C:\estudio-video")) / "acestep"
pedido = {
    "synth_model": "acestep-v15-turbo-Q8_0.gguf",
    "caption": "light playful curiosity instrumental, soft marimba and piano, gentle water drip pulse, warm pads, gradual build with wonder, youtube shorts background music, no vocals, no voice",
    "lyrics": "[instrumental]", "bpm": 104, "duration": 60, "keyscale": "C major", "timesignature": "4",
    "vocal_language": "pt", "seed": 133, "inference_steps": 8, "guidance_scale": 1.0, "shift": 3.0, "output_format": "mp3", "mp3_bitrate": 192,
}
with tempfile.TemporaryDirectory(dir=r"C:\estudio-video") as d:
    (Path(d) / "trilha.json").write_text(json.dumps(pedido), encoding="utf-8")
    subprocess.run([str(BASE / "build" / "ace-synth.exe"), "--models", str(BASE / "models"), "--request", "trilha.json", "--device", "CPU"], cwd=d, check=True, stdout=open(str(AQUI / "ace.log"), "w"), stderr=subprocess.STDOUT)
    shutil.copy(Path(d) / "trilha0.mp3", AQUI / "trilha.mp3")
print("trilha pronta")
