import json
import os

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
ASSETS_DIR = os.path.join(BASE_DIR, "assets")
OUTPUT_DIR = os.path.join(BASE_DIR, "..", "output")
PROJECT_DIR = os.path.join(BASE_DIR, "..")

LOADED_CONFIG: dict | None = None


def load_config(path: str | None = None) -> dict:
    global LOADED_CONFIG
    if LOADED_CONFIG is not None:
        return LOADED_CONFIG

    if path is None:
        path = os.path.join(BASE_DIR, "config.json")

    with open(path, encoding="utf-8") as f:
        LOADED_CONFIG = json.load(f)

    return LOADED_CONFIG
