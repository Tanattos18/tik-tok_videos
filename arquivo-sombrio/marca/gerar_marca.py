"""Logo (800x800) e banner (2560x1440) do canal Arquivo Sombrio, tudo gerado por código.

Uso (da raiz do estúdio):
  programas/voz/.venv/Scripts/python canais/arquivo-sombrio/marca/gerar_marca.py
Saída: videos-prontos/arquivo-sombrio/marca/ (logo.png, banner.jpg e prévias de conferência).
Fontes: Gloock e Crimson Pro (licença OFL, em .claude/skills/canvas-design/canvas-fonts).
"""
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

RAIZ = Path(__file__).resolve().parents[3]
FONTES = RAIZ / ".claude/skills/canvas-design/canvas-fonts"
SAIDA = RAIZ / "videos-prontos/arquivo-sombrio/marca"

FUNDO = (9, 8, 11)
OSSO = (222, 211, 192)      # texto: branco envelhecido
BRASA = (232, 150, 64)      # luz atrás da fechadura
SANGUE = (122, 26, 18)
rng = np.random.default_rng(13)  # semente fixa: a arte sai igual toda vez


def fonte(nome, tam):
    return ImageFont.truetype(str(FONTES / nome), tam)


def nevoa(w, h, escala, forca):
    """Névoa: ruído de baixa frequência ampliado e desfocado (0..1)."""
    pequeno = rng.random((max(2, h // escala), max(2, w // escala)))
    img = Image.fromarray((pequeno * 255).astype(np.uint8)).resize((w, h), Image.BICUBIC)
    img = img.filter(ImageFilter.GaussianBlur(escala / 2))
    return np.asarray(img, dtype=np.float32) / 255 * forca


def fundo(w, h, centro, raio_brilho):
    y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    d = np.hypot(x - centro[0], y - centro[1]) / raio_brilho
    brilho = np.clip(1 - d, 0, 1) ** 2.2                      # halo quente perto da fechadura
    vinheta = np.clip(1 - (np.hypot(x - w / 2, y - h / 2) / (0.75 * np.hypot(w, h) / 2)) ** 2, 0, 1)
    nv = nevoa(w, h, 160, 0.55) * (0.35 + 0.65 * (y / h))      # névoa mais densa embaixo
    img = np.zeros((h, w, 3), np.float32)
    for c in range(3):
        img[..., c] = FUNDO[c] + brilho * SANGUE[c] * 0.55 + nv * 26 * (1.0, 0.95, 1.05)[c]
    img *= (0.45 + 0.55 * vinheta)[..., None]
    return img


def fechadura(alt):
    """Máscara da fechadura (L, alt x alt*0.62)."""
    larg = int(alt * 0.62)
    m = Image.new("L", (larg, alt), 0)
    d = ImageDraw.Draw(m)
    r = larg // 2 - 2
    d.ellipse((larg // 2 - r, 0, larg // 2 + r, 2 * r), fill=255)
    base = int(larg * 0.42)
    topo = int(larg * 0.20)
    d.polygon([(larg // 2 - topo, int(r * 1.4)), (larg // 2 + topo, int(r * 1.4)),
               (larg // 2 + base, alt - 1), (larg // 2 - base, alt - 1)], fill=255)
    return m


def colar_fechadura(img, alt, centro):
    """Luz atrás da fechadura: brilho difuso + miolo em degradê brasa -> sangue."""
    m = fechadura(alt)
    w, h = m.size
    x0, y0 = centro[0] - w // 2, centro[1] - h // 2
    pil = Image.fromarray(np.clip(img, 0, 255).astype(np.uint8))
    for raio, forca in ((alt * 0.35, 0.55), (alt * 0.12, 0.8)):  # halo largo e halo curto
        halo = Image.new("L", pil.size, 0)
        halo.paste(m, (x0, y0))
        halo = halo.filter(ImageFilter.GaussianBlur(raio)).point(lambda v: int(v * forca))
        pil = Image.composite(Image.new("RGB", pil.size, BRASA), pil, halo)
    grad = np.linspace(0, 1, h, dtype=np.float32)[:, None, None]
    miolo = (np.array((255, 214, 150)) * (1 - grad) + np.array(BRASA) * grad * 0.9 + np.array(SANGUE) * grad * 0.3)
    miolo = Image.fromarray(np.clip(np.broadcast_to(miolo, (h, w, 3)), 0, 255).astype(np.uint8))
    pil.paste(miolo, (x0, y0), m)
    return pil


def granulado(pil, forca):
    a = np.asarray(pil, dtype=np.float32)
    a += rng.normal(0, forca, a.shape[:2])[..., None]
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))


def texto_espacado(d, xy, txt, f, cor, esp):
    x, y = xy
    for ch in txt:
        d.text((x, y), ch, font=f, fill=cor)
        x += d.textlength(ch, font=f) + esp
    return x - esp


def logo():
    S = 800
    img = fundo(S, S, (S / 2, S / 2), S * 0.55)
    pil = colar_fechadura(img, 400, (S // 2, S // 2 + 10))
    d = ImageDraw.Draw(pil)
    for r, a in ((352, 90), (338, 40)):  # aro duplo, como um selo antigo
        d.ellipse((S / 2 - r, S / 2 - r, S / 2 + r, S / 2 + r), outline=tuple(int(c * a / 100) for c in OSSO), width=3)
    return granulado(pil, 5)


def banner():
    W, H = 2560, 1440
    # Área segura (aparece em todo aparelho): 1546x423 no centro.
    img = fundo(W, H, (W / 2 - 430, H / 2), 900)
    pil = colar_fechadura(img, 340, (W // 2 - 520, H // 2))
    d = ImageDraw.Draw(pil)
    titulo = fonte("Gloock-Regular.ttf", 150)
    sub = fonte("CrimsonPro-Regular.ttf", 37)
    x = W // 2 - 300
    texto_espacado(d, (x, H // 2 - 215), "ARQUIVO", titulo, OSSO, 18)
    fim = texto_espacado(d, (x, H // 2 - 55), "SOMBRIO", titulo, OSSO, 18)
    d.line((x + 4, H // 2 + 128, fim, H // 2 + 128), fill=SANGUE, width=4)
    linha = "HISTÓRIAS DE MISTÉRIO E TERROR · EM SÉRIE"
    y_sub = H // 2 + 150
    fim_sub = texto_espacado(d, (x + 4, y_sub), linha, sub, (180, 170, 154), 5)
    return granulado(pil, 6), (max(fim, fim_sub), d.textbbox((0, y_sub), linha, font=sub)[3])


def main():
    SAIDA.mkdir(parents=True, exist_ok=True)
    lg = logo()
    lg.save(SAIDA / "logo.png", optimize=True)
    # Prévia: como o YouTube mostra (círculo pequeno).
    pv = lg.resize((98, 98), Image.LANCZOS)
    mask = Image.new("L", (98, 98), 0)
    ImageDraw.Draw(mask).ellipse((0, 0, 97, 97), fill=255)
    prev = Image.new("RGB", (98, 98), (15, 15, 15))
    prev.paste(pv, (0, 0), mask)
    prev.save(SAIDA / "previa-logo-98px.png")

    # Marca-d'água do player (150x150, PNG até 1 MB): a logo em círculo, fora dele transparente.
    agua = lg.resize((150, 150), Image.LANCZOS).convert("RGBA")
    grande = Image.new("L", (600, 600), 0)  # máscara feita 4x maior: borda do círculo sem serrilhado
    ImageDraw.Draw(grande).ellipse((8, 8, 591, 591), fill=255)
    agua.putalpha(grande.resize((150, 150), Image.LANCZOS))
    agua.save(SAIDA / "marca-dagua.png", optimize=True)

    bn, (direita, baixo) = banner()
    bn.save(SAIDA / "banner.jpg", quality=92)
    # Prévia com a área segura marcada (conferência, não enviar).
    pv = bn.copy()
    d = ImageDraw.Draw(pv)
    d.rectangle((507, 508, 2053, 931), outline=(0, 200, 255), width=4)
    pv.resize((1280, 720)).save(SAIDA / "previa-banner-area-segura.jpg", quality=85)

    # Conferências: tamanhos pedidos pelo YouTube e texto dentro da área segura.
    assert Image.open(SAIDA / "logo.png").size == (800, 800)
    assert Image.open(SAIDA / "banner.jpg").size == (2560, 1440)
    assert (SAIDA / "logo.png").stat().st_size < 4 * 2**20
    assert (SAIDA / "banner.jpg").stat().st_size < 6 * 2**20
    assert Image.open(SAIDA / "marca-dagua.png").size == (150, 150)
    assert (SAIDA / "marca-dagua.png").stat().st_size < 2**20
    assert direita <= 2053 and baixo <= 931, f"texto fora da área segura: {direita}, {baixo}"
    print("ok", SAIDA)


if __name__ == "__main__":
    main()
