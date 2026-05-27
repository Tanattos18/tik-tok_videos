# Roadmap

## 🟢 Fase 1 — Estabilizar (agora)

- [ ] **Modo zero testado e documentado** — validar fluxo Leonardo.AI + Uberduck + CapCut
- [ ] **Tratamento de erros** nas APIs grátis (Perplexity 5/dia, Leonardo 150/dia)
- [ ] **Logging em arquivo** (`output/pipeline.log`) para debug
- [ ] **Reuso de assets** — não regenerar thumb/voz se já existirem no cache

## 🟡 Fase 2 — Escalar (próximas semanas)

- [ ] **Suporte a OpenRouter** como fallback grátis para Perplexity
- [ ] **Modo híbrido** — parte automática (roteiro+voz), parte manual (edição+upload)
- [ ] **Template de legenda** com variáveis `{titulo}`, `{hashtags}`, `{cta}`
- [ ] **Geração de legendas automáticas** (.srt) com FFmpeg
- [ ] **Múltiplos perfis de conta** — rodar o modo `free`/`paid` em várias contas sequencialmente
- [ ] **CLI interativo** — menu para escolher modo, nichos, contas

## 🟠 Fase 3 — Automatizar (médio prazo)

- [ ] **Editor de vídeo automático** para modo zero (substituir CapCut com MoviePy + templates)
- [ ] **Agendador de posts** — postar em horário programado sem precisar rodar na hora
- [ ] **WebDriver Manager automático** — baixar ChromeDriver certo sem erro
- [ ] **Proxy rotativo** para múltiplas contas sem bloqueio
- [ ] **Dashboard local** com Streamlit (visualizar métricas, agendar, monitorar)

## 🔴 Fase 4 — Monetizar (longo prazo)

- [ ] **Detector de trend** — buscar trending topics no TikTok Creative Center via scraping
- [ ] **Gerador de ebook automático** (Canva API ou LaTeX) para vender na Hotmart
- [ ] **Bot de engajamento** — comentar automaticamente nos próprios vídeos
- [ ] **Integração com PicPay/mercado pago** para doações
- [ ] **Métricas por conta** — planilha CSV exportada automaticamente
- [ ] **Modo headless opcional** no upload (para rodar em servidor sem Chrome)

## 💡 Ideias soltas (não priorizadas)

- Suporte a outras plataformas: YouTube Shorts, Instagram Reels
- App Android com Termux pré-configurado (one-click setup)
- Gerar vídeos inteiros com IA (Sora, Kling, Runway Gen-3)
- Plugin VS Code para rodar pipeline com um clique
- API REST para acionar o pipeline via webhook

---

**Como contribuir:** Abra uma issue ou PR no GitHub.
