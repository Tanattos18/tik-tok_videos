import base64
import os
import random

import requests

from ..config import ASSETS_DIR
from ..exceptions import PipelineError


def generate_clip(image_path: str, prompt: str, method: str = "runway") -> str:
    if method == "runway":
        with open(image_path, "rb") as f:
            image_b64 = base64.b64encode(f.read()).decode()

        url = "https://api.runwayml.com/v1/runs"
        headers = {"Authorization": f"Bearer {os.getenv('RUNWAY_KEY')}"}
        payload = {
            "input": {
                "style": "cinematic",
                "frames": 32,
                "seed": random.randint(0, 999999),
                "input_image": image_b64
            }
        }
        r = requests.post(url, json=payload, headers=headers, timeout=120)
        r.raise_for_status()
        clip_url = r.json()["output"]["video"]
        r2 = requests.get(clip_url, timeout=120)
        r2.raise_for_status()
        out = os.path.join(ASSETS_DIR, "clip.mp4")
        with open(out, "wb") as f:
            f.write(r2.content)
        return out

    elif method == "stable_video_diffusion":
        with open(image_path, "rb") as f:
            image_b64 = base64.b64encode(f.read()).decode()
        r = requests.post(
            "http://SEU_VPS_IP:8000/generate",
            json={"image": image_b64, "steps": 25},
            timeout=300
        )
        r.raise_for_status()
        out = os.path.join(ASSETS_DIR, "clip.mp4")
        with open(out, "wb") as f:
            f.write(r.content)
        return out

    raise PipelineError(f"Unknown video method: {method}")
