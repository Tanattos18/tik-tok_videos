"""Trilha do radar-velocidade (ACE-Step, local). Uso: python -I sons/trilha.py
Instrumental de história curiosa: pizzicato, relógio, groove leve que cresce. Sem voz."""
import json, os, shutil, subprocess, tempfile
from pathlib import Path

AQUI = Path(__file__).resolve().parent
BASE = Path(os.environ.get("ESTUDIO_FERRAMENTAS", r"C:\estudio-video")) / "acestep"
pedido = {
    "synth_model": "acestep-v15-turbo-Q8_0.gguf",
    "caption": "playful curious storytelling documentary instrumental, pizzicato strings, ticking clock percussion, light groovy beat, mischievous mystery, builds energy, youtube shorts background music, no vocals, no voice",
    "lyrics": "[instrumental]", "bpm": 112, "duration": 82, "keyscale": "D minor", "timesignature": "4",
    "vocal_language": "pt", "seed": 33, "inference_steps": 8, "guidance_scale": 1.0, "shift": 3.0, "output_format": "mp3", "mp3_bitrate": 192,
}
with tempfile.TemporaryDirectory(dir=r"C:\estudio-video") as d:
    (Path(d) / "trilha.json").write_text(json.dumps(pedido), encoding="utf-8")
    subprocess.run([str(BASE / "build" / "ace-synth.exe"), "--models", str(BASE / "models"), "--request", "trilha.json", "--device", "CPU", "--vae-chunk", "512"], cwd=d, check=True)
    print(sorted(p.name for p in Path(d).iterdir())); shutil.copy(next(Path(d).glob("*.mp3")), AQUI / "trilha.mp3")
print("trilha pronta")
