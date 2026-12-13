# Máquina e IA local (plano de 13/12/2026)

Decisão do usuário: comprar um PC/notebook novo com placa NVIDIA para melhorar o 3D do Akylla e testar vídeos longos com
IA local. Até ele chegar, melhorar o que der no notebook atual. **Custo zero continua valendo**: tudo local, sem conta nem
chave de API; cada programa novo só entra com autorização do usuário e fica em `C:\estudio-video\` (nunca em `%APPDATA%`).

## 1. Por que (análise de mercado de 13/12/2026)

Canais de "drama" com milhares de horas assistidas (ex.: 阿满讲故事Drama, 557 mil views num vídeo de 2h09 para o Japão;
Encanto em Quadrinhos, 34 mil views num de 3h05 em português) são **coletâneas de séries chinesas** (atores reais ou
quadrinho feito com IA, o 漫剧), dubladas e postadas em vídeos de 2 a 5 h, 1 a 2 por dia.
- Fazem horas rápido (1 vídeo pode passar das 8.000 h de 2027), mas **não é modelo para o estúdio**: a regra de conteúdo
  reutilizado vale "mesmo com permissão do criador original" e olha o canal inteiro ([ajuda do YouTube](https://support.google.com/youtube/answer/1311392));
  o YouTube derruba canais em massa ([IBTimes](https://www.ibtimes.co.uk/youtube-cracks-down-ai-generated-content-1800213)); quem tem
  licença são distribuidoras com dezenas de canais ([Vitrina](https://vitrina.ai/blog/short-form-content-distribution-2026/)).
- Receita: vídeo longo ~US$ 2,30 por mil views na mediana mundial, Brasil abaixo; Shorts US$ 0,03-0,08
  ([AIR](https://air.io/pt/air-data-findings/which-youtube-niche-makes-the-most-money-in-2026-ranked-by-real-rpm-and-cpm),
  [TubeAnalytics](https://tubeanalytics.net/pt/blog/youtube-shorts-vs-long-form-revenue-2026)). Público do Japão/EUA paga bem mais.
- O que aproveitar: **vídeo longo** (horas), título "desprezado → segredo → virada", **teste de títulos** do Studio
  ("Testar e comparar", só em vídeo longo), séries que prendem. Caminho do estúdio: **história original própria**,
  feita localmente, nunca repostar série de outro.

## 2. Notebook atual (Dell Inspiron 3501: i3-1005G1, Intel UHD, 2 × 4 GB, SSD 256 GB com ~39 GB livres)

O que dá para melhorar sem a máquina nova, do mais útil ao menos:

1. **Memória para 16 GB** (2 × 8 GB DDR4 SODIMM 2666, o máximo oficial da Dell para o 3501; troca simples, os 2 encaixes
   estão ocupados com 4 GB cada). Menos travas no render longo (a perda de texturas do EP 19 da Lumi) e Chrome aberto junto.
   A regra "um processo pesado por vez" continua.
2. **Movimento fluido sem placa de vídeo**: o problema do 3D não é só a máquina, é o boneco ser animado à mão por código.
   Personagens **CC0 já com esqueleto e animações prontas** (andar, correr, acenar, cair: pacotes da Quaternius, CC0, em GLB)
   tocados pelo `AnimationMixer` do three.js no tempo do quadro (`mixer.setTime(frame / fps)`): movimento de verdade e leve
   para renderizar. O usuário baixa à mão (o download automático da Kenney foi bloqueado); o código fica em `akylla/base/kit/`.
3. **Molas e curvas em tudo que mexe** (`spring()` do Remotion / `pchip` da base) e câmera com aceleração suave; nada de
   movimento linear. Rastro de movimento (motion blur) só em plano curto: ele multiplica o tempo de render.
4. **Coletâneas longas sem render novo**: juntar os Shorts já prontos de uma série com `ffmpeg` (16:9 com fundo desfocado
   para a TV, 30% do público) em vídeos de 15 a 30 min, com teste de títulos. Custa minutos, não horas.
5. **Imagens com IA na CPU (teste, precisa de autorização)**: FastSD CPU (MIT, usa o OpenVINO da Intel) gera uma imagem em
   segundos ou poucos minutos, sem placa. Serve para capa e fundo; qualidade limitada e sem vídeo.
6. **Disco**: 39 GB livres é pouco para renders longos. Mandar para a Lixeira os renders brutos, `logs/` antigos e vídeos já
   postados (regra do usuário), e manter pelo menos 30 GB livres.

## 3. PC novo: o que precisa ter

| Peça | Mínimo | Ideal |
| --- | --- | --- |
| Placa de vídeo | **NVIDIA RTX com 8 GB de VRAM** (4060/5060) | **12 a 16 GB** (4070 Ti/5070 Ti, 4080/5080) |
| Memória | 16 GB | **32 GB** |
| Disco | SSD 1 TB | 2 TB (cada modelo de IA tem 10 a 30 GB) |

A VRAM decide o que roda: 8 GB faz imagem com folga e vídeo curto e limitado; 12-16 GB faz vídeo com conforto. AMD/Intel
Arc funcionam mal com essas ferramentas: preferir NVIDIA.

## 4. O que instalar quando ele chegar (tudo grátis e local, cada um com autorização)

| Para quê | Ferramenta | Licença (conferir antes de usar em vídeo monetizado) |
| --- | --- | --- |
| Painel de IA de imagem e vídeo | ComfyUI | GPL-3.0 |
| Imagem (personagens, cenas, capas) | FLUX.1 **schnell** / SDXL | Apache 2.0 / CreativeML OpenRAIL++ (o FLUX.1 **dev** não permite uso comercial: não usar) |
| Imagem → vídeo (movimento) | Wan 2.x / LTX-Video | Apache 2.0 / licença própria da Lightricks (ler os limites) |
| Rosto falando | LivePortrait (já instalado) na GPU | MIT; detector InsightFace só não comercial |
| Música | ACE-Step (já instalado) na GPU | o mesmo de hoje, muito mais rápido |
| Voz | Edge (`falar_natural.py`), como hoje | — |
| 3D do Akylla | Remotion + three.js com a GPU | render várias vezes mais rápido e prévia fluida para ajustar movimento |

Ordem: instalar drivers NVIDIA + CUDA → `Atualizar estudio.bat` (clona e instala o estúdio) → ComfyUI em `C:\estudio-video\comfyui`
→ um modelo de imagem → teste → um modelo de vídeo → teste. Não baixar modelos "misturados" de sites desconhecidos.

## 5. Piloto planejado para o PC novo

Canal novo de **novelinha em quadrinho animado, história original** (nada de série chinesa repostada):
- roteiro próprio em temporadas, título na fórmula "desprezado → segredo → virada", vídeos longos (20 min a 1 h) + Shorts com
  "vídeo relacionado" apontando para o longo;
- personagens fixos gerados uma vez e reaproveitados (mesmo rosto em todos os episódios), animados com Wan/LTX ou LivePortrait;
- voz do Edge, trilha do ACE-Step, legenda pelo `legendar.py`;
- idioma: português primeiro; testar inglês/japonês dublado depois (pagam mais por view);
- marcar "conteúdo alterado ou sintético" quando for realista; cuidado com a regra de conteúdo repetitivo (roteiro bom e
  identidade de série, não fábrica).
Pasta própria em `canais/NOME/`, no molde do `suporte/`, só quando o usuário aprovar.
