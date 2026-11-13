# 🎬 Estúdio de Vídeo — custo zero

Crie vídeos animados com narração e legendas palavra a palavra, direto do seu computador.
Sem assinatura, sem marca d'água, sem limite.

## Como pedir um vídeo

Abra esta pasta no Claude Code e descreva o que quer. Exemplos:

> "Faça um vídeo vertical de 30 segundos convidando para o culto de domingo, às 19h, na Igreja X."

> "Quero um vídeo de vendas do meu produto Y, com 3 benefícios e o WhatsApp no final."

> "Use o mesmo estilo da demo, mas com fundo verde."

O Claude escreve o roteiro, gera a voz, sincroniza as legendas, anima e entrega o MP4 em `renders/`.

## O que tem aqui

| Pasta | O que é |
| --- | --- |
| `estudio/` | Motor de vídeo (HyperFrames: HTML → MP4) |
| `projetos/` | Um subprojeto por vídeo. `demo/` é o modelo de estilo "planta baixa" |
| `voz/` | Narração em português (Piper), vozes `faber`, `cadu`, `jeff`. Ouça em `voz/amostras/` |
| `legendas/` | Legendas sincronizadas (Whisper) e gerador da animação |
| `temas/` | Paletas e fontes reaproveitáveis |
| `assets/` | Músicas, fotos e ícones gratuitos |
| `renders/` | Vídeos prontos (MP4) |
| `.claude/skills/` | Skills: vídeo (HyperFrames), design (canvas-design, theme-factory, algorithmic-art), slides |

## Onde achar material grátis

- **Músicas:** YouTube Audio Library, Pixabay Music
- **Fotos e vídeos:** Pexels, Unsplash, Pixabay
- **Ícones:** Lucide, Tabler Icons

## Dicas

- Prefere sua voz? Grave no celular, salve como `.wav` ou `.mp3` e peça para usar no lugar da voz sintética. As legendas continuam automáticas.
- Para Instagram/TikTok/Reels/Status: formato vertical (1080×1920). Para YouTube/telão: horizontal (1920×1080).
- Esta pasta está no OneDrive. Pause a sincronização enquanto renderiza, se o PC ficar lento.

## Reinstalar do zero (se precisar)

```bash
cd estudio && npm install
cd ../voz && python -m venv .venv && .venv/Scripts/python -m pip install -r requirements.txt
.venv/Scripts/python -m piper.download_voices --download-dir vozes pt_BR-faber-medium pt_BR-cadu-medium pt_BR-jeff-medium
cd ../legendas && python -m venv .venv && .venv/Scripts/python -m pip install -r requirements.txt
cd ../estudio && npx hyperframes browser ensure && npx hyperframes telemetry disable
```
