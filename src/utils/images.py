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

    elif method == "leonardo":
        api_key = os.getenv("LEONARDO_KEY")
        if not api_key:
            raise PipelineError(
                "LEONARDO_KEY não definida no .env. "
                "Crie conta em https://leonardo.ai (150 imagens/dia grátis)"
            )
        r = requests.post(
            "https://cloud.leonardo.ai/api/rest/v1/generations",
            json={
                "prompt": prompt,
                "modelId": "e316348f-7773-490e-adcd-4676179fe2c6",
                "width": 1024,
                "height": 1024,
                "num_images": 1,
                "presetStyle": "CINEMATIC"
            },
            headers={
                "Authorization": f"Bearer {api_key}",
                "Accept": "application/json"
            },
            timeout=30
        )
        r.raise_for_status()
        gen_data = r.json()
        gen_id = gen_data["sdGenerationJob"]["generationId"]

        import time
        for _ in range(30):
            r2 = requests.get(
                f"https://cloud.leonardo.ai/api/rest/v1/generations/{gen_id}",
                headers={"Authorization": f"Bearer {api_key}"},
                timeout=30
            )
            r2.raise_for_status()
            images = r2.json()["generations_by_pk"]["generated_images"]
            if images and images[0].get("url"):
                img_url = images[0]["url"]
                img_data = requests.get(img_url, timeout=60).content
                out = os.path.join(ASSETS_DIR, "image.png")
                with open(out, "wb") as f:
                    f.write(img_data)
                return out
            time.sleep(3)

        raise PipelineError("Leonardo.AI: timeout ao gerar imagem")

    raise PipelineError(f"Unknown image method: {method}")
