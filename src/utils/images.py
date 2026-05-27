import base64
import os
import urllib.parse

import requests

from ..config import ASSETS_DIR
from ..exceptions import PipelineError


def generate_image(prompt: str, method: str = "pollinations") -> str:
    if method == "stable_diffusion_local":
        payload = {
            "prompt": f"{prompt} cinematic, 4k, detailed face",
            "negative_prompt": "blurry, low res, bad anatomy",
            "steps": 30,
            "width": 1024,
            "height": 1024,
            "cfg_scale": 7,
            "sampler_index": "DPM++ 2M Karras"
        }
        response = requests.post(
            "http://127.0.0.1:7860/sdapi/v1/txt2img",
            json=payload,
            timeout=120
        ).json()
        img_data = base64.b64decode(response["images"][0])
        out = os.path.join(ASSETS_DIR, "image.png")
        with open(out, "wb") as f:
            f.write(img_data)
        return out

    elif method == "pollinations":
        encoded = urllib.parse.quote(prompt)
        url = (
            f"https://image.pollinations.ai/prompt/{encoded}"
            f"?nologo=true&width=1024&height=1024"
        )
        r = requests.get(url, timeout=60)
        r.raise_for_status()
        out = os.path.join(ASSETS_DIR, "image.png")
        with open(out, "wb") as f:
            f.write(r.content)
        return out

    raise PipelineError(f"Unknown image method: {method}")
