"""Efeitos sonoros reais e grátis da Openverse (api.openverse.org), sem conta nem chave.

Por padrão só CC0 (domínio público: uso comercial liberado, sem crédito obrigatório).
Cada som baixado vai para sons/biblioteca/ e é registrado em sons/biblioteca/creditos.json
(título, autor, licença, página de origem). Os MP3 não entram no Git; `restaurar` baixa de novo.

Uso (a partir de canais/):
  python scripts/sons_openverse.py buscar "whoosh" [--n 10] [--min 0.2] [--max 6] [--licenca cc0]
  python scripts/sons_openverse.py baixar ID [ID ...] [--nome explosao]
  python scripts/sons_openverse.py pegar "explosion" [--n 1] [--min 0.5] [--max 5] [--nome explosao]
  python scripts/sons_openverse.py lista
  python scripts/sons_openverse.py restaurar
"""
from __future__ import annotations

import argparse
import json
import re
import sys
import time
import urllib.parse
import urllib.request
from pathlib import Path

API = "https://api.openverse.org/v1/audio/"
UA = {"User-Agent": "estudio-video/1.0"}
PASTA = Path(__file__).resolve().parent.parent / "sons" / "biblioteca"
CREDITOS = PASTA / "creditos.json"


def _json(url: str) -> dict:
    for tentativa in range(3):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=40) as r:
                return json.load(r)
        except Exception as e:  # limite de requisições anônimas: espera e tenta de novo
            if tentativa == 2:
                raise SystemExit(f"Openverse indisponível: {e}")
            time.sleep(3 * (tentativa + 1))
    return {}


def buscar(q: str, n=10, minimo=0.0, maximo=9999.0, licenca="cc0") -> list[dict]:
    url = API + "?" + urllib.parse.urlencode({"q": q, "license": licenca, "page_size": 20})  # sem conta: no máximo 20
    res = []
    for r in _json(url).get("results", []):
        dur = (r.get("duration") or 0) / 1000
        if minimo <= dur <= maximo:
            res.append({"id": r["id"], "titulo": r["title"], "dur": round(dur, 1), "licenca": f'{r["license"]} {r.get("license_version") or ""}'.strip(),
                        "autor": r.get("creator"), "fonte": r.get("source"), "pagina": r.get("foreign_landing_url")})
        if len(res) >= n:
            break
    return res


def _creditos() -> dict:
    return json.loads(CREDITOS.read_text(encoding="utf-8")) if CREDITOS.exists() else {}


def baixar(ident: str, nome: str | None = None) -> Path:
    PASTA.mkdir(parents=True, exist_ok=True)
    r = _json(API + ident + "/")
    if r.get("license") not in ("cc0", "pdm", "by"):
        raise SystemExit(f"{ident}: licença {r.get('license')} não liberada (use CC0; CC BY exige crédito na descrição)")
    base = re.sub(r"[^a-z0-9]+", "-", (nome or r["title"]).lower()).strip("-")[:40] or "som"
    arq = PASTA / f"{base}-{ident[:8]}.{r.get('filetype') or 'mp3'}"
    if not arq.exists():
        with urllib.request.urlopen(urllib.request.Request(r["url"], headers=UA), timeout=90) as resp:
            arq.write_bytes(resp.read())
    cred = _creditos()
    cred[arq.name] = {"id": ident, "titulo": r["title"], "autor": r.get("creator"), "licenca": f'{r["license"]} {r.get("license_version") or ""}'.strip(),
                      "pagina": r.get("foreign_landing_url"), "fonte": r.get("source"), "duracao_s": round((r.get("duration") or 0) / 1000, 2)}
    CREDITOS.write_text(json.dumps(cred, ensure_ascii=False, indent=1), encoding="utf-8")
    return arq


def main() -> None:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = p.add_subparsers(dest="cmd", required=True)
    for nome in ("buscar", "pegar"):
        s = sub.add_parser(nome)
        s.add_argument("q")
        s.add_argument("--n", type=int, default=10 if nome == "buscar" else 1)
        s.add_argument("--min", type=float, default=0.0)
        s.add_argument("--max", type=float, default=9999.0)
        s.add_argument("--licenca", default="cc0")
        if nome == "pegar":
            s.add_argument("--nome")
    b = sub.add_parser("baixar")
    b.add_argument("ids", nargs="+")
    b.add_argument("--nome")
    sub.add_parser("lista")
    sub.add_parser("restaurar")
    a = p.parse_args()
    sys.stdout.reconfigure(encoding="utf-8")
    if a.cmd == "buscar":
        for r in buscar(a.q, a.n, a.min, a.max, a.licenca):
            print(f'{r["id"]}  {r["dur"]:>6}s  {r["licenca"]:<8} {r["titulo"][:50]}  ({r["autor"]})')
    elif a.cmd == "pegar":
        for r in buscar(a.q, a.n, a.min, a.max, a.licenca):
            print(baixar(r["id"], a.nome))
    elif a.cmd == "baixar":
        for i in a.ids:
            print(baixar(i, a.nome))
    elif a.cmd == "lista":
        for arq, c in _creditos().items():
            print(f'{arq:<50} {c["duracao_s"]:>6}s  {c["licenca"]:<8} {c["autor"]}')
    elif a.cmd == "restaurar":
        for arq, c in _creditos().items():
            if not (PASTA / arq).exists():
                print(baixar(c["id"], arq.rsplit("-", 1)[0]))


if __name__ == "__main__":
    main()
