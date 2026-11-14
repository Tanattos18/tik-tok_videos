# Canais de vídeo da Akylla Studio

Sistemas que transformam uma ideia em vídeo 3D pronto e agendado, sem custo: tudo roda localmente
(Remotion + Three.js, voz do Edge, canto no ACE-Step, legendas com faster-whisper).
Repositório privado. Roda dentro do estúdio (repositório `estudio-video`), na pasta `canais/`, e usa as venvs de `../programas/voz/.venv` e `../programas/legendas/.venv`.
Vídeos prontos e `.txt` de postagem ficam fora deste repositório, em `../videos-prontos/akylla` e `../videos-prontos/lumi`.

Este repositório tem dois canais:

| Canal | Formato | Pasta | Passo a passo |
| --- | --- | --- | --- |
| **Como funciona por dentro** (YouTube Shorts e TikTok) | 9:16, 1 a 2 min, máquinas e construções por dentro | `akylla/` (`videos/`, `modelo/`, `temas/`) | `akylla/PROCESSO.md` |
| **Tamanho de Tudo** (teste no Akylla) | 9:16, 45 a 75 s, comparação de escala | `tamanho/` | `tamanho/PROCESSO.md` |
| **Lumi Bloquinhos** (YouTube, infantil) | 16:9, 5 a 7 min, historinhas com música num mundo de blocos | `lumi/` | `lumi/PROCESSO.md` |

## Como funciona por dentro

| Pasta | O que tem |
| --- | --- |
| `akylla/PROCESSO.md` | Passo a passo completo de um vídeo |
| `temas/temas.json` | Fila de temas; repõe mais 100 ao chegar perto do fim |
| `scripts/fila.mjs` | Próximo tema, horário livre, registro e checagem de repetição |
| `scripts/escolher_arquivo.ps1` | Preenche a janela "Abrir" do Windows no envio do TikTok |
| `scripts/servir_arquivo.mjs` | Entrega um arquivo local à página de envio do YouTube Studio (usado pelos dois canais) |
| `scripts/sons_openverse.py` | Busca e baixa efeitos sonoros reais CC0 da Openverse (sem conta) e registra o crédito |
| `sons/biblioteca/creditos.json` | Sons reais já usados: autor, licença e origem (os MP3 refazem-se com `restaurar`) |
| `skills/sons-openverse/` | Skill de efeitos sonoros reais (usada pelos dois canais) |
| `base/` | Peças comuns: câmera, interface, `visual3d.ts` (visual 3D) e `sons.py` (sons sintetizados + amostras reais) |
| `videos/construcao-hidreletrica/` | Modelo 3D da construção de uma hidrelétrica (céu com atmosfera, relevo, cotas com contador) |
| `scripts/limpar_video.ps1` | Manda MP4 e áudios de vídeo já agendado para a Lixeira |
| `modelo/` | Vídeo do motor, referência técnica e visual para copiar |
| `videos/<slug>/` | Código e roteiro de cada vídeo |
| `programas/voz/` | Narração com a voz natural do Edge (usada pelos dois canais) |
| `marca/` | Foto, banner e textos dos perfis |

## Lumi Bloquinhos

Canal infantil com o trio **Lumi, Eloá (7 anos) e Miguel (9 anos)**, e os amigos Bubu (sapinho) e Tuca (tartaruga).
Personagens, mundo e músicas originais; nada do Minecraft.

| Pasta | O que tem |
| --- | --- |
| `lumi/PROCESSO.md` | Passo a passo de um episódio e as **regras de qualidade** (forma, cenário, informação como objeto, expressões, gestos antes da palavra, câmera viva) |
| `lumi/personagens/` | Ficha de cada personagem (`personagens.json`): aparência, voz padrão (voz, velocidade, afinação), canto; amostras de voz aprovadas e imagem da turma |
| `lumi/src/turma/` | Personagens de blocos (`pessoa.ts`) e o visual 3D padrão (`visual3d.ts`: blocos arredondados, sombras, oclusão, desfoque) |
| `lumi/src/epN/` | Cena, câmera, tempo e interface de cada episódio |
| `lumi/src/marca/` | Capas, logo, banner e a demonstração do visual 3D |
| `lumi/audio/epN/historia.py` | Roteiro, vozes, efeitos e letra de cada episódio |
| `lumi/audio/gerar.py` | Gera as vozes e mixa narração, música e efeitos |
| `lumi/audio/ace/` | Músicas aprovadas (MP3), letras e scripts do ACE-Step (`musica.py`) e do alinhamento da letra (`alinhar.py`) |
| `lumi/marca/` | Logo, banner e capas dos episódios publicados |
| `lumi/folha.sh` | Folha de contato para conferir os quadros antes do render |

Episódios: 1 A Estrelinha · 2 O Arco-Íris Quebrou · 3 A Torre Mais Alta · 4 Os Vizinhos Novos ·
5 A Dança da Estátua · 6 A Noite do Acampamento · 7 A Horta da Turma (primeiro com o visual 3D).
Postagem: 4 por dia, às 06h, 10h, 14h e 18h.

Próximos passos: motor único de episódio (cada episódio vira só um roteiro), um comando que faz tudo,
conferência automática e revisor separado no fim de cada episódio (ver `lumi/PROCESSO.md`).

## Efeitos sonoros

Os vídeos misturam sons sintetizados (`base/sons.py`) com efeitos reais **CC0** da Openverse
(`scripts/sons_openverse.py`, sem conta nem chave). Só CC0 por padrão; o crédito de cada som fica em
`sons/biblioteca/creditos.json`. Passo a passo em `skills/sons-openverse/SKILL.md`.

## Instalar

```bash
npm install
cd lumi && npm install
```

Precisa de Node, FFmpeg e Python com os pacotes de `programas/voz/requirements.txt`. O canto usa o ACE-Step
(acestep.cpp) compilado em `%LOCALAPPDATA%\estudio-video\acestep`.

Vídeos, áudios mixados e renders não entram no Git: refazem-se pelo código e pelo roteiro. A exceção são as
músicas aprovadas do Lumi (`lumi/audio/ace/*.mp3`) e as amostras de voz dos personagens, que são referência fixa.
