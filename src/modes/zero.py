import json
import logging
import os
import shutil
import time

from ..config import ASSETS_DIR, OUTPUT_DIR
from ..exceptions import PipelineError
from ..utils.images import generate_image
from ..utils.script_generator import generate_script
from ..utils.voice import generate_voice

log = logging.getLogger(__name__)


def _clean_assets() -> None:
    if os.path.isdir(ASSETS_DIR):
        shutil.rmtree(ASSETS_DIR)
    os.makedirs(ASSETS_DIR, exist_ok=True)


def _gerar_roteiros_em_lote(nichos: list[str]) -> list[dict]:
    roteiros = []
    for nicho in nichos:
        try:
            r = generate_script(nicho)
            roteiros.append(r)
            log.info("Roteiro gerado: %s", r.get("title"))
            time.sleep(2)
        except Exception as exc:
            log.warning("Falha ao gerar roteiro para '%s': %s", nicho, exc)
    return roteiros


def _salvar_relatorio(roteiros: list[dict], pasta: str) -> str:
    caminho = os.path.join(pasta, "roteiros.json")
    with open(caminho, "w", encoding="utf-8") as f:
        json.dump(roteiros, f, ensure_ascii=False, indent=2)
    return caminho


def run(cfg: dict, nichos: list[str], post_delay: int) -> None:
    log.info("=" * 60)
    log.info("MODO CUSTO ZERO")
    log.info("=" * 60)

    accounts = cfg.get("accounts", [{"name": "Conta1"}])

    os.makedirs(OUTPUT_DIR, exist_ok=True)

    log.info("\n[ETAPA 1/5] Gerando roteiros em lote...")
    _clean_assets()
    todos_roteiros = _gerar_roteiros_em_lote(nichos)
    relatorio = _salvar_relatorio(todos_roteiros, OUTPUT_DIR)
    log.info("Roteiros salvos em: %s", relatorio)

    log.info("\n[ETAPA 2/5] Gerando assets (imagem + voz)...")
    for idx, roteiro in enumerate(todos_roteiros):
        pasta_nicho = os.path.join(OUTPUT_DIR, f"{idx:02d}_{roteiro['title'][:30]}")
        os.makedirs(pasta_nicho, exist_ok=True)

        try:
            img_path = generate_image(
                roteiro.get("prompt_video", roteiro["title"]),
                "leonardo"
            )
            shutil.copy(img_path, os.path.join(pasta_nicho, "thumb.png"))
            log.info("  [%d/%d] Thumbnail: %s", idx + 1, len(todos_roteiros), roteiro["title"])
        except Exception as exc:
            log.warning("  [%d/%d] Falha thumbnail: %s", idx + 1, len(todos_roteiros), exc)

        try:
            voice_path = generate_voice(roteiro["script"], "uberduck")
            shutil.copy(voice_path, os.path.join(pasta_nicho, "audio.mp3"))
            log.info("  [%d/%d] Voz gerada: %s", idx + 1, len(todos_roteiros), roteiro["title"])
        except Exception as exc:
            log.warning("  [%d/%d] Falha voz: %s", idx + 1, len(todos_roteiros), exc)

        with open(os.path.join(pasta_nicho, "metadata.json"), "w", encoding="utf-8") as f:
            json.dump(roteiro, f, ensure_ascii=False, indent=2)

    log.info("\n[ETAPA 3/5] Assets prontos em: %s", OUTPUT_DIR)
    log.info("""
  PASSO A PASSO MANUAL (CELULAR):

  1. Edite no CapCut Mobile:
     - Abra o CapCut
     - Importe thumb.png e audio.mp3
     - Ajuste duração da imagem para 15s
     - Adicione texto com o hook (copy da legenda)
     - Exporte como 1080x1920, 30fps

  2. Poste no TikTok (app nativo):
     - Abra o TikTok
     - Toque em "+" para upload
     - Selecione o vídeo editado
     - Cole a legenda + hashtags
     - Publique às 19h (horário de pico)

  3. Regras de ouro:
     - 1 vídio por conta por dia
     - Mix 2 hashtags trend + 3 de nicho
     - Termine com "Comenta X se concorda"
     - Apague vídios com <500 views em 48h
""")

    log.info("[ETAPA 4/5] Distribuição entre contas:\n")
    for i, roteiro in enumerate(todos_roteiros):
        conta = accounts[i % len(accounts)]
        log.info("  Conta '%s' <- '%s'", conta["name"], roteiro["title"])

    log.info("""
[ETAPA 5/5] MONETIZAÇÃO (começa quando tiver seguidores):

  Método                    | Ganho Est.

  1. Hotmart (ebook)        | R$200/mês (10 vendas x R$20)
  2. Afiliado Udemy         | R$200/mês (4 inscrições x R$50)
  3. Mentoria 30min         | R$200/mês (2 calls x R$100)
  4. PicPay (doações)       | R$500/mês (500 seguidores)
  5. Templates Etsy         | R$300/mês (20 x R$15)

  Meta mínima: R$500/mês com 100 seguidores ativos
  Prazo: 7 dias para primeiro produto, 30 dias para R$500
""")
