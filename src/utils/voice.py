import os

import requests

from ..config import ASSETS_DIR
from ..exceptions import PipelineError


def generate_voice(text: str, api: str = "elevenlabs") -> str:
    out = os.path.join(ASSETS_DIR, "voice.mp3")

    if api == "elevenlabs":
        url = "https://api.elevenlabs.io/v1/text-to-speech/21m00Tcm4TlvDq8ikWAM"
        headers = {"xi-api-key": os.getenv("XI_API_KEY")}
        data = {
            "text": text,
            "model_id": "eleven_multilingual_v2",
            "voice_settings": {
                "stability": 0.5,
                "similarity_boost": 0.8
            }
        }
        r = requests.post(url, json=data, headers=headers, timeout=60)
        r.raise_for_status()
        with open(out, "wb") as f:
            f.write(r.content)
        return out

    elif api == "uberduck":
        r = requests.post(
            "https://api.uberduck.ai/speak",
            json={
                "speech": text,
                "voice_uuid": "1b8dfa70-5343-4e4c-b7bf-a978a50a47f7"
            },
            headers={
                "Authorization": f"Basic {os.getenv('UBERDUCK_KEY')}"
            },
            timeout=60
        )
        r.raise_for_status()
        with open(out, "wb") as f:
            f.write(r.content)
        return out

    raise PipelineError(f"Unknown voice API: {api}")
