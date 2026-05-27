import argparse
import logging
import sys

from config import load_config
from exceptions import PipelineError

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(message)s"
)
log = logging.getLogger(__name__)


def main() -> None:
    parser = argparse.ArgumentParser(
        description="TikTok Viral Pipeline"
    )
    parser.add_argument(
        "--mode", "-m",
        choices=["zero", "free", "paid"],
        help="Modo de execução (default: lido do config.json)"
    )
    parser.add_argument(
        "--nichos", "-n",
        nargs="+",
        default=[
            "psicologia humana",
            "IA comportamental",
            "furtos de sinais em empresas"
        ],
        help="Lista de nichos para processar"
    )
    args = parser.parse_args()

    cfg = load_config()

    if args.mode:
        cfg["tier"] = args.mode

    tier_key = cfg.get("tier", "zero")
    tier = cfg["tiers"].get(tier_key)

    if not tier:
        log.error("Tier '%s' não encontrado no config.json", tier_key)
        sys.exit(1)

    post_delay = cfg.get("post_delay_hours", 2)

    log.info("Modo: %s (%s)", tier_key, tier["name"])

    if tier["upload"] == "auto":
        from modes.auto import run
    else:
        from modes.zero import run

    try:
        run(cfg, args.nichos, post_delay)
    except PipelineError as exc:
        log.error("Pipeline interrompido: %s", exc)
        sys.exit(1)


if __name__ == "__main__":
    main()
