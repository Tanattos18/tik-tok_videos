"""Mede o ritmo e o som de um vídeo antes de entregar (tudo local, só ffmpeg). Uso:
    python -I canais/scripts/medir_video.py VIDEO.mp4 [--limiar 6] [--conferir] [--max-dur 65]

Com --conferir, a última linha é "ok" (passou) ou "FALHOU: motivo" e o código de saída é 0/1: o fazer-video.ps1 usa isso
para só aceitar o vídeo do Akylla e do Tamanho que passar (4,5+ cortes/10 s, trecho parado até 3,5 s, até 2 silêncios mortos,
até 1 s de tela quase branca, pico até -1 dBTP).

Mede o que a referência "receita dos Shorts que estouram" (26/11/2026) apontou como diferença entre vídeo que trava e que viraliza:
- mudanças na tela a cada 10 s (cortes, trocas grandes). Alvo nos canais 3D: um corte a cada 1,5-2,5 s mostrando algo novo;
  zoom brusco e flash foram reprovados (26/11/2026), então o número vem de cortes de verdade;
- tela clara demais (flash branco ou cena estourada): no máximo 1 s quase branca;
- silêncio morto entre as falas (queda de mais de 20 dB, sem trilha nenhuma). Pausa com a trilha baixa é normal: a voz vem na frente;
- volume integrado (-14 LUFS) e pico (até -1,5 dBTP).
O rosto grande no 1º quadro e o tempo de close não são medidos aqui: confira na folha de contato."""
import argparse
import re
import subprocess
import sys


def rodar(args):
    return subprocess.run(args, capture_output=True, text=True, encoding="utf-8", errors="replace").stderr


def main():
    a = argparse.ArgumentParser()
    a.add_argument("video")
    a.add_argument("--limiar", type=float, default=4.0, help="sensibilidade da troca de cena (scdet), menor = conta mais")
    a.add_argument("--conferir", action="store_true", help="termina com ok/FALHOU e código de saída")
    a.add_argument("--max-dur", type=float, default=0, help="duração máxima aceita no --conferir (0 = sem limite)")
    # Perfil mais calmo do Suporte de TI (07/12/2026): cortes a cada 2,5-3,5 s e 55-65 s (os padrões continuam os do Akylla)
    a.add_argument("--min-dur", type=float, default=0, help="duração mínima aceita no --conferir (0 = sem limite)")
    a.add_argument("--ritmo-min", type=float, default=4.5, help="mínimo de cortes a cada 10 s")
    a.add_argument("--ritmo-max", type=float, default=0, help="máximo de cortes a cada 10 s (0 = sem limite)")
    a.add_argument("--parado-max", type=float, default=3.5, help="maior trecho sem mudança aceito, em segundos")
    o = a.parse_args()

    dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", o.video], capture_output=True, text=True).stdout)
    # 1) mudanças na tela
    log = rodar(["ffmpeg", "-hide_banner", "-i", o.video, "-vf", f"scale=270:-2,scdet=threshold={o.limiar}", "-an", "-f", "null", "-"])
    trocas = [float(x) for x in re.findall(r"lavfi\.scd\.time:\s*([\d.]+)", log)]
    janelas = [0] * (int(dur // 10) + 1)
    for t in trocas:
        janelas[int(t // 10)] += 1
    print(f"Duração: {dur:.1f} s")
    print(f"Mudanças na tela: {len(trocas)} no total = {len(trocas) / dur * 10:.1f} a cada 10 s (alvo: 4,5+, um corte com algo novo a cada 1,5-2,5 s)")
    print("  por janela de 10 s: " + "  ".join(f"{i * 10}-{i * 10 + 10}s: {n}" for i, n in enumerate(janelas) if i * 10 < dur - 0.5))
    maior = max([b - a for a, b in zip([0] + trocas, trocas + [dur])])
    print(f"  maior trecho sem mudança: {maior:.1f} s")

    # 1b) tela clara demais (flash branco ou cena estourada): brilho médio de cada quadro
    log = rodar(["ffmpeg", "-hide_banner", "-i", o.video, "-vf", "scale=108:-2,signalstats,metadata=print:key=lavfi.signalstats.YAVG", "-an", "-f", "null", "-"])
    ys = [float(y) for y in re.findall(r"YAVG=([\d.]+)", log)]
    fps_q = len(ys) / dur if dur else 30
    branco = sum(1 for y in ys if y > 200) / fps_q
    claro = sum(1 for y in ys if y > 180) / fps_q
    print(f"Tela clara demais: {branco:.1f} s quase branca, {claro:.1f} s muito clara (máximo 1 s quase branca)")

    # 2) som: volume momentâneo a cada 0,1 s
    log = rodar(["ffmpeg", "-hide_banner", "-i", o.video, "-vn", "-af", "ebur128=peak=true", "-f", "null", "-"])
    m = [(float(t), float(v)) for t, v in re.findall(r"t:\s*([\d.]+)\s+TARGET.*?M:\s*(-?[\d.]+)", log)]
    if not m:
        print("Sem áudio.")
        if o.conferir:
            print("FALHOU: sem audio")
        return 1 if o.conferir else 0
    vals = sorted(v for _, v in m if v > -70)
    mediana = vals[len(vals) // 2]
    buracos, dentro = [], None
    for t, v in m:
        if t < 0.5 or t > dur - 0.6:
            continue
        if v < mediana - 20:
            dentro = dentro or t
        elif dentro:
            if t - dentro >= 0.2:
                buracos.append((dentro, t))
            dentro = None
    integ = re.findall(r"I:\s*(-?[\d.]+) LUFS", log)
    pico = re.findall(r"Peak:\s*(-?[\d.]+) dBFS", log)
    print(f"Som: volume mediano {mediana:.1f} LUFS momentâneo; integrado {integ[-1] if integ else '?'} LUFS (alvo -14); pico {pico[-1] if pico else '?'} dBTP (até -1,5)")
    if buracos:
        print(f"  {len(buracos)} silêncio(s) morto(s) (queda de mais de 20 dB): " + ", ".join(f"{a:.1f}-{b:.1f}s" for a, b in buracos[:12]))
    else:
        print("  sem silêncio morto entre as falas")
    if o.conferir:
        ritmo = len(trocas) / dur * 10
        motivos = []
        if ritmo < o.ritmo_min:
            motivos.append(f"ritmo {ritmo:.1f} cortes/10 s (minimo {o.ritmo_min:g}: cortes com algo novo; nunca zoom ou flash)")
        if o.ritmo_max and ritmo > o.ritmo_max:
            motivos.append(f"ritmo {ritmo:.1f} cortes/10 s (maximo {o.ritmo_max:g}: transicoes rapidas demais, deixe cada cena 2,5-3,5 s)")
        if maior > o.parado_max:
            motivos.append(f"trecho parado de {maior:.1f} s (maximo {o.parado_max:g})")
        if len(buracos) > 2:
            motivos.append(f"{len(buracos)} silencios mortos (maximo 2): falta a trilha baixa nas pausas")
        if branco > 1.0:
            motivos.append(f"{branco:.1f} s de tela quase branca (maximo 1; tire flash e baixe a luz)")
        if o.min_dur and dur < o.min_dur:
            motivos.append(f"duracao {dur:.0f} s (minimo {o.min_dur:.0f}: igual aos outros videos)")
        if o.max_dur and dur > o.max_dur:
            motivos.append(f"duracao {dur:.0f} s (maximo {o.max_dur:.0f})")
        if pico and float(pico[-1]) > -1.0:
            motivos.append(f"pico {pico[-1]} dBTP (maximo -1,0)")
        print("ok" if not motivos else "FALHOU: " + "; ".join(motivos))
        return 1 if motivos else 0
    return 0


if __name__ == "__main__":
    sys.exit(main())
