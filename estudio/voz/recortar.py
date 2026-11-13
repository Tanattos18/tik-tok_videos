"""Recorta poses de uma ficha de personagem (fundo branco) em PNGs transparentes.

Uso:
    voz/.venv/Scripts/python voz/recortar.py ficha.webp pasta_saida nome=x0,y0,x1,y1 [nome=...] [--folha folha.png]

O fundo branco é removido por preenchimento a partir das bordas do recorte
(o branco dos olhos e dos dentes fica, porque não encosta na borda).
"""

import argparse
from collections import deque
from pathlib import Path

from PIL import Image, ImageFilter


def sem_fundo(img: Image.Image, tolerancia: int = 28) -> Image.Image:
    img = img.convert("RGBA")
    w, h = img.size
    px = img.load()
    fundo = bytearray(w * h)

    def branco(x: int, y: int) -> bool:
        r, g, b, _ = px[x, y]
        return min(r, g, b) >= 255 - tolerancia and max(r, g, b) - min(r, g, b) < 18

    fila = deque((x, y) for x in range(w) for y in (0, h - 1))
    fila.extend((x, y) for y in range(h) for x in (0, w - 1))
    while fila:
        x, y = fila.popleft()
        i = y * w + x
        if fundo[i] or not branco(x, y):
            continue
        fundo[i] = 1
        for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
            if 0 <= nx < w and 0 <= ny < h and not fundo[ny * w + nx]:
                fila.append((nx, ny))

    # Fica só com a maior figura: sobras de poses vizinhas que entraram no recorte somem.
    rotulo = [0] * (w * h)
    maior, maior_n, atual = 0, 0, 0
    for inicio in range(w * h):
        if fundo[inicio] or rotulo[inicio]:
            continue
        atual += 1
        rotulo[inicio] = atual
        pilha, n = [inicio], 0
        while pilha:
            i = pilha.pop()
            n += 1
            x, y = i % w, i // w
            for j in ((i + 1) if x + 1 < w else -1, (i - 1) if x > 0 else -1, i + w if y + 1 < h else -1, i - w if y > 0 else -1):
                if j >= 0 and not fundo[j] and not rotulo[j]:
                    rotulo[j] = atual
                    pilha.append(j)
        if n > maior_n:
            maior, maior_n = atual, n
    alfa = Image.frombytes("L", (w, h), bytes(255 if r == maior else 0 for r in rotulo))
    alfa = alfa.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.8))  # borda suave
    img.putalpha(alfa)
    return img.crop(img.getbbox())


def main() -> None:
    a = argparse.ArgumentParser()
    a.add_argument("ficha", type=Path)
    a.add_argument("saida", type=Path)
    a.add_argument("caixas", nargs="+", help="nome=x0,y0,x1,y1")
    a.add_argument("--folha", type=Path, help="salva uma folha de conferência sobre fundo azul")
    args = a.parse_args()

    ficha = Image.open(args.ficha)
    args.saida.mkdir(parents=True, exist_ok=True)
    recortes = []
    for item in args.caixas:
        nome, caixa = item.split("=")
        pose = sem_fundo(ficha.crop(tuple(int(v) for v in caixa.split(","))))
        pose.save(args.saida / f"{nome}.png")
        recortes.append(pose)
        print(f"ok: {nome}.png {pose.size}")

    if args.folha:
        alto = max(r.height for r in recortes)
        folha = Image.new("RGBA", (sum(r.width for r in recortes) + 20 * len(recortes), alto), (0, 74, 173, 255))
        x = 0
        for r in recortes:
            folha.alpha_composite(r, (x, alto - r.height))
            x += r.width + 20
        folha.convert("RGB").save(args.folha)


if __name__ == "__main__":
    main()
