# TikTok Viral Pipeline

Pipeline automático de geração e upload de vídeos para TikTok usando IA.

## Arquitetura

```
Perplexity ──► Roteiro JSON
    │
    ▼
ElevenLabs ──► Áudio (voz sintética)
    │
    ▼
Pollinations ──► Thumbnail 1024×1024
    │
    ▼
RunwayML ──► Clipe de 4s
    │
    ▼
MoviePy/FFmpeg ──► Vídeo final (merge)
    │
    ▼
Selenium ──► Upload automático no TikTok
```

## Fluxo completo

Para cada nicho configurado, o pipeline executa:

1. **Gera roteiro** → Perplexity API
2. **Gera voz** → ElevenLabs TTS
3. **Gera thumbnail** → Pollinations.ai (grátis, sem key)
4. **Gera clipe** → RunwayML (50 créditos/mês free)
5. **Edita** → MoviePy junta áudio + thumbnail + clipe
6. **Posta** → Selenium headless faz upload no TikTok
7. **Aguarda** → 2h de delay entre posts para evitar block

## Pré-requisitos

- Python 3.10+
- Google Chrome instalado
- Conta no TikTok
- Chaves de API (ver abaixo)

## Instalação

```bash
cd tk_viral_pipeline
pip install -r requirements.txt
```

## Configuração

### 1. API Keys

```bash
cp .env.example .env
```

Edite o `.env`:

```ini
XI_API_KEY=        # ElevenLabs (https://elevenlabs.io)
PERPLEXITY_KEY=    # Perplexity (https://perplexity.ai)
RUNWAY_KEY=        # RunwayML (https://runwayml.com)
UBERDUCK_KEY=      # (opcional)
```

### 2. Credenciais TikTok

Edite `src/config.json`:

```json
{
  "tiktok": {
    "email": "seu_email@tiktok.com",
    "password": "sua_senha"
  }
}
```

### 3. FFmpeg

O MoviePy já baixa o FFmpeg automaticamente na primeira execução.

## Como usar

```bash
python src/main.py
```

Nichos padrão: `psicologia humana`, `IA comportamental`, `furtos de sinais em empresas`.

Para customizar, edite a lista em `src/main.py` ou importe:

```python
from src.main import run_pipeline, load_config
cfg = load_config()
run_pipeline(["marketing digital", "neurociência"], cfg)
```

## Estrutura

```
tk_viral_pipeline/
├── src/
│   ├── main.py                    # Entry point com retry logic
│   ├── config.py                  # Paths e config loader
│   ├── config.json                # Configurações (tiers, TikTok)
│   ├── exceptions.py              # PipelineError
│   ├── utils/
│   │   ├── script_generator.py    # Perplexity → roteiro JSON
│   │   ├── voice.py               # ElevenLabs/Uberduck → MP3
│   │   ├── images.py              # Pollinations/SD → PNG
│   │   ├── video.py               # RunwayML/SVD → MP4
│   │   ├── edit.py                # MoviePy → merge final
│   │   └── upload.py              # Selenium → post TikTok
│   └── assets/                    # Assets temporários (auto-limpo)
├── output/                        # Vídeos finalizados
├── Dockerfile
├── docker-compose.yml
├── requirements.txt
├── .env.example
└── .gitignore
```

## Free vs Paid

| Recurso | Free | Paid |
|---------|------|------|
| Voz | ElevenLabs (10k chars/mês) | ElevenLabs Pro |
| Imagem | Pollinations (ilimitado) | Stable Diffusion local |
| Vídeo | RunwayML (50 créditos/mês) | SVD em VPS |
| Upload | 1 conta TikTok | Múltiplas contas (Docker) |

## Docker

```bash
docker compose up -d
```

Erros de um nicho não quebram os seguintes. Cada etapa tem até 3 retries com backoff de 30s. Assets são limpos automaticamente entre nichos.

## Troubleshooting

| Problema | Solução |
|----------|---------|
| `ModuleNotFoundError` | `pip install -r requirements.txt` |
| Erro de login TikTok | Selectors podem ter mudado; atualizar `upload.py` |
| RunwayML quota exceeded | Esperar próximo mês ou configurar SVD |
| ElevenLabs quota exceeded | Usar Uberduck como fallback |
| ChromeDriver ausente | `pip install webdriver-manager` |

---

**Autor:** Skynetchat
