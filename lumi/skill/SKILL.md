---
name: lumi-bloquinhos
description: Cria, renderiza, faz a capa, envia e agenda episódios do canal infantil "Lumi Bloquinhos" (YouTube, 16:9, mundo de blocos, trio Lumi, Eloá e Miguel, músicas grudentas geradas no ACE-Step). Use quando o usuário pedir um episódio novo, uma música, uma capa, a descrição ou o agendamento desse canal, ou mexer nos personagens dele.
---

# Canal Lumi Bloquinhos

Projeto em `canal/lumi`. O passo a passo completo, com comandos, padrões e armadilhas, está em
`canal/lumi/PROCESSO.md`: leia e siga do início ao fim.

Resumo do que nunca muda:
- Um episódio por vez, do roteiro ao agendamento, e só então o próximo.
- Mínimo de 5 minutos, 16:9, só a versão grande do MP4.
- Trio principal fixo: Lumi, Eloá (7 anos) e Miguel (9 anos, irmão mais velho). Bubu e Tuca são coadjuvantes.
  Personagem novo só se o usuário pedir.
- Música nova e original por episódio, a 92 BPM, gerada com `audio/ace/musica.py`. Referências que o usuário
  mandar servem só para medir números (velocidade, tom, equilíbrio de frequências); nunca copiar letra,
  melodia ou voz, nem usar a gravação como referência de timbre.
- Nada do Minecraft (nome, personagens, texturas) no vídeo, no título ou nas tags.
- Antes de mexer no YouTube, confirmar que o canal ativo é o Lumi Bloquinhos.
