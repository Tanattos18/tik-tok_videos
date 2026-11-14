"""Demonstração da música do EP 03, "Bloco na Cabeça": letra e melodia originais.
Referência de clima pedida pelo usuário: funk infantil grudento. Não usar letra ou melodia de terceiros.
Uso: python -I audio/ace/ep3_demo.py PASTA_SAIDA. Duas versões, uns 7 min cada na CPU."""
import json
import os
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

VOZ = "little girl singing solo, bright young child voice, clean vocals"
ESTILO = "catchy Brazilian kids funk, funk beat, hand claps, playful synth, fun repetitive hook, children's party song, energetic, joyful, sing-along"
LETRA = """[intro]
Ô, ô, ô! Ploc, ploc!

[chorus]
Bota o bloco na cabeça, ploc, ploc, ploc!
Bota o bloco na barriga, ploc, ploc, ploc!
Bota o bloco no nariz, ploc, ploc, ploc!
E agora pula, pula, pula, e ploc!

[verse]
O sapinho tem um bloco e não para de pular
A Lumi tem um bloco e vai equilibrar
Um bloquinho, dois bloquinhos, a torre vai subir
Olha a torre balançando, vai cair, vai cair!

[chorus]
Bota o bloco na cabeça, ploc, ploc, ploc!
Bota o bloco na barriga, ploc, ploc, ploc!
Bota o bloco no nariz, ploc, ploc, ploc!
E agora pula, pula, pula, e ploc!

[bridge]
Agora bem devagarinho, ploc, ploc
Agora bem ligeirinho, ploc, ploc, ploc, ploc!

[chorus]
Bota o bloco na cabeça, ploc, ploc, ploc!
E agora pula, pula, pula, e ploc!"""

saida = Path(sys.argv[1])
saida.mkdir(parents=True, exist_ok=True)
(saida / "letra.txt").write_text("Bloco na Cabeça (letra original)\n\n" + LETRA + "\n", encoding="utf-8")
BASE = Path(os.environ.get("ESTUDIO_FERRAMENTAS", r"C:\estudio-video")) / "acestep"
with tempfile.TemporaryDirectory(dir=r"C:\estudio-video") as d:
    for nome, semente in (("a", 7), ("b", 21)):
        pedido = Path(d) / f"{nome}.json"
        pedido.write_text(json.dumps({
            "synth_model": "acestep-v15-turbo-Q8_0.gguf", "caption": f"{ESTILO}, {VOZ}", "lyrics": LETRA, "bpm": 130, "duration": 75, "keyscale": "C major", "timesignature": "4",
            "vocal_language": "pt", "seed": semente, "inference_steps": 8, "guidance_scale": 1.0, "shift": 3.0, "output_format": "mp3", "mp3_bitrate": 192,
        }, ensure_ascii=False), encoding="utf-8")
        subprocess.run([str(BASE / "build" / "ace-synth.exe"), "--models", str(BASE / "models"), "--request", pedido.name, "--device", "CPU"], cwd=d, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        shutil.copy(Path(d) / f"{nome}0.mp3", saida / f"bloco-na-cabeca-versao-{nome}.mp3")
        print("pronta:", nome, flush=True)
