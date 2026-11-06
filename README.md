# Canal "Como funciona por dentro" (Akylla Studio)

Sistema que transforma um tema em vídeo 3D vertical e o agenda no YouTube e no TikTok, sem custo.
Repositório privado. Roda dentro do estúdio, na pasta `canal/`, e usa a venv de `../voz/.venv`.

| Pasta | O que tem |
| --- | --- |
| `PROCESSO.md` | Passo a passo completo de um vídeo |
| `temas/temas.json` | Fila de temas; repõe mais 100 ao chegar perto do fim |
| `scripts/fila.mjs` | Próximo tema, horário livre, registro e checagem de repetição |
| `scripts/escolher_arquivo.ps1` | Preenche a janela "Abrir" do Windows no envio |
| `scripts/limpar_video.ps1` | Manda MP4 e áudios de vídeo já agendado para a Lixeira |
| `modelo/` | Vídeo do motor, referência técnica e visual para copiar |
| `videos/<slug>/` | Código e roteiro de cada vídeo novo |
| `voz/` | Narração com a voz natural do Edge |
| `marca/` | Foto, banner e textos dos perfis |

## Instalar

```bash
npm install
```

Precisa de Node, FFmpeg e Python com os pacotes de `voz/requirements.txt`.

Vídeos, áudios e renders não entram no Git: refazem-se pelo código e pelo roteiro.
