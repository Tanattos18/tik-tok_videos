# TikTok Viral Pipeline

Pipeline de criação e publicação de vídeos para TikTok com **3 modos de custo**.

## Modos de operação

| Modo | Custo | Voz | Imagem | Vídeo | Upload |
|------|-------|-----|--------|-------|--------|
| **🚀 zero** | **R$ 0,00/mês** | Uberduck (ilimitado) | Leonardo.AI (150/dia) | Manual (CapCut) | Manual (app) |
| **⚡ free** | Grátis (com limites) | ElevenLabs (10k chars) | Pollinations (ilimitado) | RunwayML (50 créditos) | Automático (Selenium) |
| **💎 paid** | ~R$ 40/mês (VPS) | ElevenLabs Pro | Stable Diffusion local | SVD em VPS | Automático (Selenium) |

### 🚀 Modo ZERO (custo zero) — v2

100% gratuito, sem necessidade de cartão de crédito. Usa apenas ferramentas com tier free generoso.

```
Perplexity (5/dia grátis) ──► Roteiro JSON
    │
    ▼
Leonardo.AI (150 img/dia) ──► Thumbnail
    │
    ▼
Uberduck (ilimitado) ──► Áudio
    │
    ▼
CapCut Mobile (grátis) ──► Edição manual no celular
    │
    ▼
App TikTok ──► Upload manual
```

**O que o script automatiza:**
- Geração de roteiros em lote via Perplexity
- Geração de thumbnails via Leonardo.AI
- Geração de vozes via Uberduck
- Organização dos assets em pastas prontas para edição

**O que é manual (celular):**
- Edição final no CapCut Mobile
- Upload no app nativo do TikTok
- Postagem em múltiplas contas

```bash
python src/main.py --mode zero
```

### ⚡ Modo FREE (com APIs) — v1 original

Automático, mas com limites mensais nas APIs free.

```
Perplexity ──► Roteiro JSON
ElevenLabs ──► Áudio
Pollinations ──► Thumbnail
RunwayML ──► Clipe 4s
MoviePy/FFmpeg ──► Edição automática
Selenium ──► Upload automático
```

```bash
python src/main.py --mode free
```

### 💎 Modo PAID (ilimitado)

Mesmo pipeline do modo free, mas substituindo as APIs limitadas por serviços rodando em VPS própria (Stable Diffusion + SVD locais).

```bash
python src/main.py --mode paid
```

---

## Pré-requisitos

### Para qualquer modo
- Python 3.10+
- Google Chrome (apenas modos `free` e `paid`)
- Conta no TikTok

### Para modo `zero`
| Serviço | Limite grátis | Como conseguir |
|---------|---------------|----------------|
| [Perplexity](https://perplexity.ai) | 5 prompts/dia | Criar conta grátis |
| [Leonardo.AI](https://leonardo.ai) | 150 imagens/dia | Criar conta grátis |
| [Uberduck](https://uberduck.ai) | Voz ilimitada | Criar conta grátis |
| [CapCut](https://capcut.com) | Editor grátis | Baixar no celular |

### Para modo `free`
| Serviço | Limite grátis |
|---------|---------------|
| [ElevenLabs](https://elevenlabs.io) | 10k caracteres/mês |
| [Pollinations](https://pollinations.ai) | Ilimitado (sem key) |
| [RunwayML](https://runwayml.com) | 50 créditos/mês |

### Para modo `paid`
| Serviço | Custo |
|---------|-------|
| VPS Hetzner com GPU A100 | ~R$ 40/mês |
| ElevenLabs Pro | ~$5/mês |

---

## Instalação

```bash
cd tk_viral_pipeline
pip install -r requirements.txt
```

## Configuração

```bash
cp .env.example .env
```

### Se for usar modo ZERO
```ini
LEONARDO_KEY=    # Obrigatório
UBERDUCK_KEY=    # Obrigatório
```

### Se for usar modo FREE
```ini
XI_API_KEY=      # Obrigatório
PERPLEXITY_KEY=  # Obrigatório
RUNWAY_KEY=      # Obrigatório
```

### Contas TikTok

Edite `src/config.json`:

```json
{
  "mode": "zero",
  "accounts": [
    { "name": "PsicologiaComporta", "email": "email1@email.com", "password": "senha1" },
    { "name": "EscritórioSecreto",  "email": "email2@email.com", "password": "senha2" }
  ]
}
```

> O modo `zero` distribui os vídeos entre todas as contas.  
> O modo `free`/`paid` usa apenas a primeira conta.

---

## Como usar

```bash
# Modo zero (recomendado para começar)
python src/main.py --mode zero

# Modo free (automático, com limites de API)
python src/main.py --mode free

# Modo paid (automático, ilimitado)
python src/main.py --mode paid

# Nichos customizados
python src/main.py --mode zero --nichos "marketing digital" "neurociência" "persuasão"
```

---

## Estrutura

```
tk_viral_pipeline/
├── src/
│   ├── main.py                    # Launcher (CLI com --mode)
│   ├── config.py                  # Paths e config loader
│   ├── config.json                # Configuração central (tiers + contas)
│   ├── exceptions.py              # PipelineError
│   ├── modes/
│   │   ├── auto.py                # Pipeline automático (free/paid)
│   │   └── zero.py                # Pipeline custo zero (guia + assets)
│   ├── utils/
│   │   ├── script_generator.py    # Perplexity → roteiro JSON
│   │   ├── voice.py               # ElevenLabs / Uberduck → MP3
│   │   ├── images.py              # Pollinations / SD / Leonardo → PNG
│   │   ├── video.py               # RunwayML / SVD → MP4
│   │   ├── edit.py                # MoviePy → merge final
│   │   └── upload.py              # Selenium → post TikTok
│   └── assets/                    # Assets temporários
├── output/                        # Roteiros + assets organizados
├── Dockerfile
├── docker-compose.yml
├── requirements.txt
├── .env.example
└── .gitignore
```

---

## Fluxo recomendado (7 dias para R$500/mês)

| Dia | Ação | Modo |
|-----|------|------|
| 1 | Criar 5 contas TikTok + gerar 50 roteiros | `zero` |
| 1-7 | Produzir 3 vídeos/dia (CapCut) + postar às 19h | Manual |
| 3 | Criar ebook "Psicologia Corporativa" no Canva | — |
| 7 | Lançar produto + link PicPay na bio | — |
| 7-30 | 1 novo produto/semana, replicar top 20% | — |

## Hooks Psicológicos (para alto engajamento)

Use no **título** ou **primeiros 3 segundos** do vídeo:

- **Dunning-Kruger:** "Você já errou essas 5 coisas e nem sabia"
- **Autoridade:** "Eu vi isso em 50 empresas..."
- **Escassez:** "Isso foi apagado de 99% das empresas"
- **Raiva:** "Esse RH é um lixo mesmo..."
- **Medo:** "Se você fizer isso, sua carreira acaba"
- **Surpresa:** "Ninguém te contou que o aumento é uma mentira?"

## Monetização

| Método | Requisito | Ganho estimado |
|--------|-----------|----------------|
| Hotmart (ebook) | 100 seguidores | R$ 200/mês |
| Afiliado Udemy | 100 seguidores | R$ 200/mês |
| Mentoria 30min | 200 seguidores | R$ 200/mês |
| PicPay (doações) | 500 seguidores | R$ 500/mês |
| Templates Etsy | 300 seguidores | R$ 300/mês |

---

## Docker

```bash
docker compose up -d
```

Apenas para modos `free` e `paid` (o modo `zero` requer edição manual no celular).

## Troubleshooting

| Problema | Solução |
|----------|---------|
| `ModuleNotFoundError` | `pip install -r requirements.txt` |
| Perplexity quota exceeded | Esperar 24h ou trocar para OpenRouter |
| Leonardo quota exceeded | Limite 150 imagens/dia; usar Pollinations |
| Uberduck falhou | Verificar `UBERDUCK_KEY` no `.env` |
| ElevenLabs quota exceeded | Trocar para modo `zero` (Uberduck) |
| RunwayML quota exceeded | Esperar próximo mês ou trocar para modo `zero` |
| ChromeDriver ausente | `pip install webdriver-manager` |

---

**Autor:** Skynetchat
