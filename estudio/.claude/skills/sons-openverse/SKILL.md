---
name: sons-openverse
description: Busca, baixa e mixa efeitos sonoros reais e grátis (CC0) da Openverse para os vídeos do estúdio (canal Akylla "como funciona por dentro", Lumi Bloquinhos e outros). Use ao criar ou refazer os sons de um vídeo, quando o usuário pedir efeitos sonoros melhores, ambiente (rio, obra, floresta), impactos (explosão, pop, boing, whoosh) ou quiser trocar sons sintetizados por reais.
---

# Efeitos sonoros reais (Openverse, CC0)

Cópia da skill versionada em `canal/skills/sons-openverse/SKILL.md` (edite lá e copie para cá).

A Openverse (api.openverse.org) junta mais de 5 milhões de áudios abertos, quase todos do Freesound.
Funciona **sem conta e sem chave** (custo zero). Testado em 08/11/2026.

## Regras
- **Só CC0** por padrão: domínio público, uso comercial liberado, sem crédito obrigatório.
  CC BY só se o usuário aceitar pôr o crédito na descrição do vídeo; NC (não comercial) nunca.
- Todo som baixado fica registrado em `canal/sons/biblioteca/creditos.json` (título, autor, licença, página).
  Esse arquivo entra no Git; os MP3 não (refazem-se com `restaurar`).
- Ouça/confira antes de usar: a qualidade varia. Prefira sons curtos para impactos e longos para ambiente.
- Misture com os sintetizados do `base/sons.py`: real para ambiente e impactos marcantes, sintetizado para
  ritmo e sincronia fina (tiques, batidas no tempo da música).
- Volume final do vídeo continua -14 LUFS (loudnorm), efeitos uns 12 a 18 dB abaixo da voz.

## Comandos (a partir de `canal/`)
```bash
python scripts/sons_openverse.py buscar "explosion" --n 10 --min 0.5 --max 5   # lista id, duração, licença, título
python scripts/sons_openverse.py baixar ID --nome explosao                      # baixa e registra o crédito
python scripts/sons_openverse.py pegar "river water" --min 20 --nome rio        # busca e baixa o primeiro que serve
python scripts/sons_openverse.py lista                                          # o que já está na biblioteca
python scripts/sons_openverse.py restaurar                                      # baixa de novo os MP3 do creditos.json
```
- A API anônima devolve no máximo 20 resultados por busca e tem limite de requisições: o script espera e tenta de novo.
- Busque em inglês (os títulos são do Freesound).

## Usar na mixagem (`sons/sintetizar.py` de cada vídeo)
```python
from sons import Mix          # PYTHONPATH=base ; rodar com ../voz/.venv/Scripts/python (tem numpy)
m = Mix(DURACAO, 7)
m.fundo("rio-8a9d7bbb.mp3", [(0, .08), (60, .05), (90, .12)])   # ambiente em loop com envoltória de volume
m.bate(18.2, m.amostra("explosao-bd7a9db4.mp3"), 1.2)            # impacto no segundo exato da palavra
m.bate(30.0, m.amostra("turbina-71f6d617.mp3", ini=2, dur=6), .4) # trecho de um som longo
m.salvar(Path(__file__).parent.parent)                           # gera public/sons.wav
```
`amostra(arquivo, ini, dur, fade)` aceita o nome da biblioteca ou um caminho; normaliza e põe fade nas pontas.

## Biblioteca inicial (CC0 1.0, conferidos)
| Arquivo | Autor | Uso |
| --- | --- | --- |
| `explosao-bd7a9db4.mp3` | alienbomb | explosões, demolição |
| `rio-8a9d7bbb.mp3` | jackthemurray | rio, água corrente (69 s) |
| `turbina-71f6d617.mp3` | kyles | motor, turbina, máquina (38 s) |
| `boing-52bfa506.mp3` | pan14 | Lumi: pulo, mola, susto engraçado |

Buscas que já deram bons resultados em CC0: whoosh (240), explosion (240), river water (240), dump truck (53),
water pump (145), metal gate (168), construction crane (21), turbine hum (2), pop (240), boing (240),
footsteps grass (208), birds forest (240), magic sparkle (47), kids cheering (15).
