<p align="center">
  <img src="https://img.shields.io/badge/python-3.10%2B-blue" alt="Python">
  <img src="https://img.shields.io/badge/licen%C3%A7a-MIT-green" alt="License">
  <img src="https://img.shields.io/badge/status-em%20desenvolvimento-yellow" alt="Status">
  <img src="https://img.shields.io/badge/custo-R%24%200%20%7C%20gr%C3%A1tis%20%7C%20~R%2440-blueviolet" alt="Custo">
</p>

# 🎬 TikTok Viral Pipeline

**Pipeline completo de criação e publicação de vídeos para TikTok,** do roteiro ao upload — com opções para todos os bolsos.

---

## 📋 Sumário

- [⚡ Quickstart](#-quickstart)
- [🎯 Escolha seu modo](#-escolha-seu-modo)
- [📦 Instalação](#-instalação)
- [🔧 Configuração](#-configuração)
- [▶️ Como usar](#️-como-usar)
- [📁 Estrutura do projeto](#-estrutura-do-projeto)
- [📈 Plano de 7 dias (R$ 500/mês)](#-plano-de-7-dias-r-500mês)
- [🧠 Hooks Psicológicos](#-hooks-psicológicos)
- [💰 Monetização](#-monetização)
- [🐳 Docker](#-docker)
- [❓ Troubleshooting](#-troubleshooting)
- [🗺️ Roadmap](#️-roadmap)

---

## ⚡ Quickstart

```bash
# 1. Clone
git clone https://github.com/Tanattos18/tik-tok_videos.git
cd tik-tok_videos

# 2. Instale
pip install -r requirements.txt

# 3. Configure
cp .env.example .env
# Edite .env com suas chaves (veja seção Configuração)

# 4. Rode
python src/main.py --mode zero
```

> ✅ **Modo `zero` é 100% gratuito** — sem cartão de crédito, sem VPS, sem APIs pagas.

---

## 🎯 Escolha seu modo

O projeto tem **3 modos de operação**. Escolha o seu:

<table>
  <thead>
    <tr>
      <th></th>
      <th>🚀 ZERO</th>
      <th>⚡ FREE</th>
      <th>💎 PAID</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Custo</strong></td>
      <td><strong>R$ 0,00/mês</strong></td>
      <td>Grátis (com limites)</td>
      <td>~R$ 40/mês</td>
    </tr>
    <tr>
      <td><strong>Voz</strong></td>
      <td>Uberduck 🆓 ilimitado</td>
      <td>ElevenLabs (10k chars)</td>
      <td>ElevenLabs Pro</td>
    </tr>
    <tr>
      <td><strong>Imagem</strong></td>
      <td>Leonardo.AI 🆓 150/dia</td>
      <td>Pollinations 🆓 ilimitado</td>
      <td>Stable Diffusion local</td>
    </tr>
    <tr>
      <td><strong>Vídeo</strong></td>
      <td>CapCut Mobile 🆓 (manual)</td>
      <td>RunwayML (50 créditos)</td>
      <td>SVD em VPS 🆓 ilimitado</td>
    </tr>
    <tr>
      <td><strong>Upload</strong></td>
      <td>Manual (app TikTok)</td>
      <td>Automático (Selenium)</td>
      <td>Automático (Selenium)</td>
    </tr>
    <tr>
      <td><strong>Indicado para</strong></td>
      <td>Começar do zero</td>
      <td>Testar automação</td>
      <td>Escalar sem limites</td>
    </tr>
  </tbody>
</table>

<details>
  <summary><strong>🚀 Modo ZERO — passo a passo completo</strong></summary>

  <br>
  <p>100% gratuito. O script gera os assets, você termina no celular.</p>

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

  <strong>O script faz:</strong>
  - Gera roteiros em lote via Perplexity
  - Gera thumbnails via Leonardo.AI
  - Gera vozes via Uberduck
  - Organiza tudo em pastas prontas

  <strong>Você faz no celular:</strong>
  - Edita o vídeo no CapCut
  - Publica no app TikTok
  - Posta em múltiplas contas

  ```bash
  python src/main.py --mode zero
  ```
</details>

<details>
  <summary><strong>⚡ Modo FREE — automático com APIs</strong></summary>

  <br>
  <p>Pipeline 100% automático, mas com limites mensais nas APIs gratuitas.</p>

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
</details>

<details>
  <summary><strong>💎 Modo PAID — ilimitado</strong></summary>

  <br>
  <p>Mesmo pipeline do modo free, mas rodando seus próprios modelos em uma VPS.</p>

  ```bash
  python src/main.py --mode paid
  ```
</details>

---

## 📦 Instalação

**Requisitos:**
- Python 3.10+
- Google Chrome (apenas modos `free` e `paid`)
- Uma conta no TikTok

```bash
pip install -r requirements.txt
```

---

## 🔧 Configuração

```bash
cp .env.example .env
```

### Para modo ZERO

| Chave | Serviço | Como conseguir |
|-------|---------|----------------|
| `LEONARDO_KEY` | [Leonardo.AI](https://leonardo.ai) | Criar conta grátis → 150 imagens/dia |
| `UBERDUCK_KEY` | [Uberduck](https://uberduck.ai) | Criar conta grátis → voz ilimitada |

```ini
LEONARDO_KEY=suachaveaqui
UBERDUCK_KEY=suachaveaqui
```

### Para modo FREE

| Chave | Serviço | Limite grátis |
|-------|---------|---------------|
| `XI_API_KEY` | [ElevenLabs](https://elevenlabs.io) | 10k caracteres/mês |
| `PERPLEXITY_KEY` | [Perplexity](https://perplexity.ai) | 5 prompts/dia |
| `RUNWAY_KEY` | [RunwayML](https://runwayml.com) | 50 créditos/mês |

### Contas TikTok

Edite `src/config.json`:

```json
{
  "mode": "zero",
  "accounts": [
    { "name": "PsicologiaComporta", "email": "seu@email.com", "password": "sua_senha" },
    { "name": "EscritórioSecreto",  "email": "seu2@email.com", "password": "sua_senha" }
  ]
}
```

> Modo `zero` distribui os vídeos entre todas as contas.  
> Modos `free`/`paid` usam apenas a primeira conta.

---

## ▶️ Como usar

```bash
# Modo zero — recomendado para começar (custa R$ 0)
python src/main.py --mode zero

# Modo free — automático
python src/main.py --mode free

# Modo paid — ilimitado
python src/main.py --mode paid

# Nichos customizados
python src/main.py --mode zero --nichos "marketing digital" "neurociência"

# Ajuda
python src/main.py --help
```

---

## 📁 Estrutura do projeto

```
tk_viral_pipeline/
│
├── src/                          # Código principal
│   ├── main.py                   # 🎯 Launcher (CLI com --mode)
│   ├── config.py                 # ⚙️ Carregador de config
│   ├── config.json               # 📋 Configuração central
│   ├── exceptions.py             # 🚨 Erros customizados
│   │
│   ├── modes/                    # 🎬 Modos de execução
│   │   ├── auto.py               #    Pipeline automático (free/paid)
│   │   └── zero.py               #    Pipeline custo zero (guia + assets)
│   │
│   ├── utils/                    # 🧰 Utilitários
│   │   ├── script_generator.py   #    Perplexity → roteiro JSON
│   │   ├── voice.py              #    ElevenLabs / Uberduck → MP3
│   │   ├── images.py             #    Pollinations / SD / Leonardo → PNG
│   │   ├── video.py              #    RunwayML / SVD → MP4
│   │   ├── edit.py               #    MoviePy → merge final
│   │   └── upload.py             #    Selenium → post TikTok
│   │
│   └── assets/                   # 📂 Assets temporários
│
├── output/                       # 📦 Roteiros + assets organizados
├── Dockerfile                    # 🐳 Docker
├── docker-compose.yml
│
├── ROADMAP.md                    # 🗺️ Próximos passos
├── requirements.txt              # 📌 Dependências
├── .env.example                  # 🔑 Exemplo de variáveis de ambiente
└── .gitignore
```

---

## 📈 Plano de 7 dias (R$ 500/mês)

| Dia | O que fazer | Ferramenta | Tempo |
|-----|-------------|------------|-------|
| **1** | Criar 5 contas TikTok + gerar 50 roteiros | Perplexity + App | 1h30 |
| **1-7** | Produzir 3 vídeos/dia (por conta) | CapCut + assets | 2h/dia |
| **1-7** | Postar às 19h em cada conta | App TikTok | 1h/dia |
| **3** | Criar ebook "Psicologia Corporativa" | Canva | 1h |
| **7** | Lançar produto + link PicPay na bio | Hotmart/PicPay | 30min |
| **7-30** | 1 novo produto/semana, replicar top 20% | — | 2h/semana |

---

## 🧠 Hooks Psicológicos

Use nos **primeiros 3 segundos** do vídeo para prender a atenção:

| Gatilho | Exemplo |
|---------|---------|
| 🧠 **Dunning-Kruger** | "Você já errou essas 5 coisas e nem sabia" |
| 👔 **Autoridade** | "Eu vi isso em 50 empresas..." |
| 🔥 **Escassez** | "Isso foi apagado de 99% das empresas" |
| 😡 **Raiva** | "Esse RH é um lixo mesmo..." |
| 😨 **Medo** | "Se você fizer isso, sua carreira acaba" |
| 😲 **Surpresa** | "Ninguém te contou que o aumento é uma mentira?" |

**CTA obrigatório no final:** "Comenta 'VALEU' se concorda" (aumenta alcance em 30%)

---

## 💰 Monetização

| Método | Requisito | Ganho estimado | Como fazer |
|--------|-----------|----------------|------------|
| 📘 Hotmart (ebook) | 100 seguidores | R$ 200/mês | Crie "Como usar psicologia para ser promovido" |
| 🎓 Afiliado Udemy | 100 seguidores | R$ 200/mês | Afilie-se a cursos de gestão |
| 📞 Mentoria 30min | 200 seguidores | R$ 200/mês | "Agenda uma call de 30min por R$50" |
| 💳 PicPay doações | 500 seguidores | R$ 500/mês | Link na bio "ajuda a manter o conteúdo" |
| 📄 Templates Etsy | 300 seguidores | R$ 300/mês | "Análise de Comportamento em Reuniões" PDF |

**Meta mínima: R$ 500/mês com 100 seguidores ativos**

---

## 🐳 Docker

```bash
docker compose up -d
```

> Apenas para modos `free` e `paid`.  
> Modo `zero` requer edição manual no celular.

---

## ❓ Troubleshooting

| Problema | Causa | Solução |
|----------|-------|---------|
| `ModuleNotFoundError` | Dependência faltando | `pip install -r requirements.txt` |
| Perplexity quota exceeded | 5 prompts/dia grátis | Esperar 24h ou configurar OpenRouter |
| Leonardo quota exceeded | 150 imagens/dia | Usar Pollinations como fallback |
| Uberduck falhou | Chave inválida | Verificar `UBERDUCK_KEY` no `.env` |
| ElevenLabs quota exceeded | 10k chars/mês | Trocar para modo `zero` (Uberduck) |
| RunwayML quota exceeded | 50 créditos/mês | Esperar próximo mês ou modo `zero` |
| ChromeDriver ausente | Selenium sem driver | `pip install webdriver-manager` |

---

## 🗺️ Roadmap

Veja o [`ROADMAP.md`](ROADMAP.md) para acompanhar as próximas melhorias.

---

<p align="center">
  <strong>Feito com ☕ por Skynetchat</strong><br>
  <a href="https://github.com/Tanattos18/tik-tok_videos">⭐ GitHub</a>
</p>
