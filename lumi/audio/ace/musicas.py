"""Gera as músicas com o ACE-Step (acestep.cpp, compilado em %LOCALAPPDATA%\\estudio-video\\acestep).
Mesma descrição de voz e mesma semente em todas, para a Lumi soar igual.
Uso: python audio/ace/musicas.py [nome ...]. Cada música leva uns 5 min na CPU."""
import json
import os
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

AQUI = Path(__file__).parent
VOZ = "cheerful Brazilian children's song, little girl singing solo, bright young child voice, ukulele, marimba, hand claps, playful, nursery rhyme, clean vocals"
SEMENTE = 7
MUSICAS = {
    "tema": (48.0, "[verse]\nPisca, pisca, luz pequena\nBrilha, brilha sem parar\nLumi anda na floresta\nVem comigo passear\n\n[chorus]\nPisca, pisca, luz pequena\nToda noite vai brilhar\nUma luz sozinha é pouquinha\nJuntas vão iluminar"),
    "conta": (45.6, "[verse]\nUm vagalume acendeu\nDois vagalumes acenderam\nTrês vagalumes na escuridão\nQuatro, cinco, pisca, pisca, não tem medo\n\n[chorus]\nUm passinho de cada vez\nDois passinhos já são três\nQuem tem amigo do lado\nNunca está sozinho"),
    "pula": (45.6, "[verse]\nPula, pula, pula, sapinho\nPula, pula sem parar\nQuem pula alto vê de cima\nO mundo todo a brilhar\n\n[chorus]\nLumi e Búbu vão juntos\nPula, pula e vem cantar\nCada amigo tem seu jeito\nTodo mundo vai ajudar"),
    "cores": (48.0, "[verse]\nVermelho é a maçã\nAmarelo é o sol\nVerde é a folhinha\nAzul é o mar\n\n[chorus]\nRoxo é a uva\nCinco cores vão cantar\nJunta todas num abraço\nE o céu vai brilhar"),
}

BASE = Path(os.environ["LOCALAPPDATA"]) / "estudio-video" / "acestep"
nomes = sys.argv[1:] or list(MUSICAS)
with tempfile.TemporaryDirectory(dir=os.environ["LOCALAPPDATA"]) as d:
    for nome in nomes:
        dur, letra = MUSICAS[nome]
        pedido = Path(d) / f"{nome}.json"
        pedido.write_text(json.dumps({
            "synth_model": "acestep-v15-turbo-Q8_0.gguf", "caption": VOZ, "lyrics": letra, "bpm": 100, "duration": dur, "keyscale": "C major", "timesignature": "4",
            "vocal_language": "pt", "seed": SEMENTE, "inference_steps": 8, "guidance_scale": 1.0, "shift": 3.0, "output_format": "mp3", "mp3_bitrate": 192,
        }, ensure_ascii=False), encoding="utf-8")
        subprocess.run([str(BASE / "build" / "ace-synth.exe"), "--models", str(BASE / "models"), "--request", pedido.name, "--device", "CPU"], cwd=d, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        shutil.copy(Path(d) / f"{nome}0.mp3", AQUI / f"{nome}.mp3")
        print("pronta:", nome, flush=True)
