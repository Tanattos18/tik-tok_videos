"""Trilha do pneu (ACE-Step, local). Uso: python -I sons/trilha.py
Instrumental de história curiosa: pizzicato, relógio, groove leve que cresce. Sem voz."""
import json, os, shutil, subprocess, tempfile
from pathlib import Path

AQUI = Path(__file__).resolve().parent
BASE = Path(os.environ.get("ESTUDIO_FERRAMENTAS", r"C:\estudio-video")) / "acestep"
pedido = {
    "synth_model": "acestep-v15-turbo-Q8_0.gguf",
    "caption": "playful curious storytelling documentary instrumental, warm marimba, soft bass, calm steady beat, curious industrial workshop mood, builds energy, youtube shorts background music, no vocals, no voice",
    "lyrics": "[instrumental]", "bpm": 112, "duration": 50, "keyscale": "A minor", "timesignature": "4",
    "vocal_language": "pt", "seed": 57, "inference_steps": 8, "guidance_scale": 1.0, "shift": 3.0, "output_format": "mp3", "mp3_bitrate": 192,
}
with tempfile.TemporaryDirectory(dir=r"C:\estudio-video") as d:
    (Path(d) / "trilha.json").write_text(json.dumps(pedido), encoding="utf-8")
    subprocess.run([str(BASE / "build" / "ace-synth.exe"), "--models", str(BASE / "models"), "--request", "trilha.json", "--device", "CPU"], cwd=d, check=True)
    print("arquivos:", [p.name for p in Path(d).iterdir()])
    achados = sorted(Path(d).glob("*.mp3")) or sorted(Path(d).glob("*.wav"))
    shutil.copy(achados[0], AQUI / ("trilha" + achados[0].suffix))
print("trilha pronta")
