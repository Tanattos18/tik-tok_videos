---
name: lumi-bloquinhos
description: Cria, renderiza, faz a capa, envia e agenda episódios do canal infantil "Lumi Bloquinhos" (YouTube, 16:9, mundo de blocos, trio Lumi, Eloá e Miguel, músicas grudentas geradas no ACE-Step). Use quando o usuário pedir um episódio novo, uma música, uma capa, a descrição ou o agendamento desse canal, ou mexer nos personagens dele.
---

# Canal Lumi Bloquinhos

Projeto em `canal/lumi`. O passo a passo completo, com comandos, padrões e armadilhas, está em
`canal/lumi/PROCESSO.md`: leia e siga do início ao fim.

Estratégia desde 08/11/2026 (decisão do usuário, a partir de `canal/lumi/ESTUDO-NICHO.md`):
- O formato principal é o **clipe musical de 2 a 3 min** (só a música, com a turma dançando e a letra virando
  objeto), título = nome da música. De cada clipe sai um **Short** 9:16 de 30 a 45 s do refrão.
  A historinha de 5 a 7 min continua como formato secundário; a cada 5 clipes, uma **coletânea**.
- **Capa de rosto grande**: um personagem ocupando 40 a 60% da capa, olhos para a câmera, 1 a 3 palavras
  (nome da música), fundo de uma cor só.
- **Nada é publicado nem agendado antes da revisão do usuário**: o vídeo pronto vai para `revisao` no painel.
- Ideias e títulos prontos na seção 6 e 7 do estudo.

Resumo do que nunca muda:
- Um vídeo por vez, do roteiro à revisão, e só então o próximo.
- 16:9 e só a versão grande do MP4 (historinha com mínimo de 5 minutos; clipe de 2 a 3).
- Trio principal fixo: Lumi, Eloá (7 anos) e Miguel (9 anos, irmão mais velho). Bubu e Tuca são coadjuvantes.
  Personagem novo só se o usuário pedir.
- Música nova e original por episódio, a 92 BPM, gerada com `audio/ace/musica.py`. Referências que o usuário
  mandar servem só para medir números (velocidade, tom, equilíbrio de frequências); nunca copiar letra,
  melodia ou voz, nem usar a gravação como referência de timbre.
- Nada do Minecraft (nome, personagens, texturas) no vídeo, no título ou nas tags.
- Antes de mexer no YouTube, confirmar que o canal ativo é o Lumi Bloquinhos.
