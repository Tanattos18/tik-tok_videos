"""Gera "Zum e Tum", a música do meio do EP 03, com a mesma descrição de "Bloco na Cabeça". Letra original.
Uso: python -I audio/ace/ep3_tempo.py"""
import json
import os
import shutil
import subprocess
import tempfile
from pathlib import Path

AQUI = Path(__file__).parent
CAP = "catchy Brazilian kids funk, funk beat, hand claps, playful synth, fun repetitive hook, children's party song, energetic, joyful, sing-along, little girl singing solo, bright young child voice, clean vocals"
LETRA = """[verse]
O sapinho vai ligeiro, zum, zum, zum!
A Tuca vai devagar, tum, tum, tum!
Cada um no seu tempinho, zum, tum, zum!
Todo mundo vai chegar!

[chorus]
Zum, zum, zum, lá vai o Búbu!
Tum, tum, tum, lá vem a Tuca!
Zum e tum, vamos juntinhos!
A gente sobe, sobe, sobe!"""
BASE = Path(os.environ.get("ESTUDIO_FERRAMENTAS", r"C:\estudio-video")) / "acestep"
with tempfile.TemporaryDirectory(dir=r"C:\estudio-video") as d:
    (Path(d) / "tempo.json").write_text(json.dumps({"synth_model": "acestep-v15-turbo-Q8_0.gguf", "caption": CAP, "lyrics": LETRA, "bpm": 130, "duration": 46, "keyscale": "C major", "timesignature": "4", "vocal_language": "pt", "seed": 7, "inference_steps": 8, "guidance_scale": 1.0, "shift": 3.0, "output_format": "mp3", "mp3_bitrate": 192}, ensure_ascii=False), encoding="utf-8")
    subprocess.run([str(BASE / "build" / "ace-synth.exe"), "--models", str(BASE / "models"), "--request", "tempo.json", "--device", "CPU"], cwd=d, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    shutil.copy(Path(d) / "tempo0.mp3", AQUI / "tempo.mp3")
