import logging
import os
import shutil
import time

from config import ASSETS_DIR, OUTPUT_DIR, load_config
from exceptions import PipelineError
from utils.edit import merge_assets
from utils.images import generate_image
from utils.script_generator import generate_script
from utils.upload import post_to_tiktok
from utils.video import generate_clip
from utils.voice import generate_voice

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(message)s"
)
log = logging.getLogger(__name__)

MAX_RETRIES = 3
RETRY_DELAY = 30
POST_DELAY = 7200


def clean_assets() -> None:
    if os.path.isdir(ASSETS_DIR):
        shutil.rmtree(ASSETS_DIR)
    os.makedirs(ASSETS_DIR, exist_ok=True)


def _retry(func, *args, **kwargs):
    for attempt in range(1, MAX_RETRIES + 1):
        try:
            return func(*args, **kwargs)
        except PipelineError:
            raise
        except Exception as exc:
            log.warning(
                "Tentativa %d/%d falhou: %s",
                attempt, MAX_RETRIES, exc
            )
            if attempt < MAX_RETRIES:
                time.sleep(RETRY_DELAY)
            else:
                raise PipelineError(
                    f"Falha após {MAX_RETRIES} tentativas em {func.__name__}"
                ) from exc


def process_nicho(nicho: str, cfg: dict) -> None:
    tier = cfg["tiers"]["free"]

    log.info("=== Processando nicho: %s ===", nicho)
    clean_assets()

    roteiro = _retry(generate_script, nicho)
    log.info("Roteiro: %s", roteiro.get("title"))

    voice_path = _retry(
        generate_voice, roteiro["script"], tier["voice_api"]
    )
    log.info("Voz salva em: %s", voice_path)

    img_path = _retry(
        generate_image,
        f"{roteiro['title']} cinematic",
        tier.get("img_api", "pollinations")
    )
    log.info("Thumbnail salva em: %s", img_path)

    clip_path = _retry(
        generate_clip,
        img_path,
        roteiro["prompt_video"],
        tier.get("video_api", "runway")
    )
    log.info("Clip salvo em: %s", clip_path)

    video_path = _retry(
        merge_assets,
        img_path, voice_path, clip_path, roteiro["duration"]
    )
    log.info("Vídeo final: %s", video_path)

    _retry(
        post_to_tiktok,
        video_path,
        roteiro["hashtags"],
        roteiro["caption"],
        cfg["tiktok"]["email"],
        cfg["tiktok"]["password"]
    )
    log.info("Postado com sucesso!")


def run_pipeline(nichos: list, cfg: dict) -> None:
    for i, nicho in enumerate(nichos):
        try:
            process_nicho(nicho, cfg)
        except PipelineError as exc:
            log.error("Erro no nicho '%s': %s", nicho, exc)
            continue

        if i < len(nichos) - 1:
            log.info(
                "Aguardando %d min para próximo post...", POST_DELAY // 60
            )
            time.sleep(POST_DELAY)


if __name__ == "__main__":
    cfg = load_config()
    nichos = [
        "psicologia humana",
        "IA comportamental",
        "furtos de sinais em empresas"
    ]
    run_pipeline(nichos, cfg)
