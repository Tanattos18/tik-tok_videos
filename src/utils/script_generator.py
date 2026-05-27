import re
import json
import os
import requests

from ..exceptions import PipelineError


def _extract_json(text: str) -> dict:
    text = text.strip()
    match = re.search(r"```(?:json)?\s*(\{.*?\})\s*```", text, re.DOTALL)
    if match:
        text = match.group(1)
    return json.loads(text)


def generate_script(topic: str) -> dict:
    query = (
        f"Gere um roteiro para TikTok sobre {topic} em 2026. "
        "Temas a incluir: impacto em empresas, comportamento humano, psicologia aplicada. "
        "Responda APENAS com JSON válido, sem markdown, sem explicações extras. "
        "Formato:\n"
        '{"title": "...", "script": "...", "hashtags": ["..."], '
        '"caption": "...", "duration": 15, "prompt_video": "..."}'
    )
    r = requests.post(
        "https://api.perplexity.ai/chat/completions",
        json={
            "model": "pplx-70b-online",
            "messages": [{"role": "user", "content": query}]
        },
        headers={
            "Authorization": f"Bearer {os.getenv('PERPLEXITY_KEY')}"
        },
        timeout=60
    )
    r.raise_for_status()
    content = r.json()["choices"][0]["message"]["content"]
    try:
        return _extract_json(content)
    except (json.JSONDecodeError, KeyError, TypeError) as exc:
        raise PipelineError(
            f"Falha ao extrair JSON do roteiro. Resposta: {content[:200]}"
        ) from exc
