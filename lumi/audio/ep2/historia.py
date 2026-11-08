"""Episódio 2: "Lumi e o Bubu, o arco-íris quebrado". Bubu, o sapinho, entra para o time.
O src/ep2/tempo.ts usa os índices das falas: mantenha a ordem ou atualize os dois."""

# personagem: (voz do Edge, velocidade, afinação)
VOZES = {
    "N": ("francisca", "-4%", 1.0),   # narradora
    "L": ("thalita", "+0%", 1.14),    # Lumi
    "B": ("antonio", "+4%", 1.26),    # Bubu
}

ROTEIRO = [
    ("musica", "tema"),
    ("chuva", [
        ("N", "Hoje, no mundo de blocos, o dia começou com chuva. Muita chuva."),
        ("N", "Mas, quando a chuva parou, apareceu a coisa mais bonita que a Lumi já tinha visto."),
        ("L", "Olha! Um arco-íris! Todo feito de blocos!"),
        ("N", "Ele tinha cinco cores. Vamos falar juntos? Vermelho. Amarelo. Verde. Azul. E roxo."),
        ("N", "De repente, veio um vento muito forte. Fuuuuu!"),
        ("L", "Ai, não! O arco-íris está quebrando!"),
        ("N", "Cinco blocos coloridos caíram lá do alto, e se espalharam pela floresta."),
        ("L", "Eu vou encontrar todos! E vou consertar o arco-íris!"),
    ]),
    ("busca", [
        ("N", "E lá foi Lumi procurar. Qual será a primeira cor?"),
        ("L", "Achei! Este bloco é vermelho!"),
        ("N", "Muito bem! Um bloco. Faltam quatro."),
        ("N", "Logo adiante, entre as flores, alguma coisa brilhava."),
        ("L", "E este aqui é amarelo! Que cor bonita!"),
        ("N", "Dois blocos! Faltam três."),
    ]),
    ("lagoa", [
        ("N", "Então, Lumi chegou à lagoa. E, lá no meio da água, tinha uma coisa verde."),
        ("L", "O bloco verde! Mas está tão longe. Como eu vou pegar?"),
        ("N", "Foi então que o bloco verde abriu dois olhos. Não era só um bloco. Era um sapinho!"),
        ("B", "Croac! Oi... Desculpa. Eu não queria assustar você."),
        ("L", "Oi! Eu sou a Lumi! Como você se chama?"),
        ("B", "Eu sou o Bubu. Eu achei este bloco verde na água. É seu?"),
        ("L", "É do arco-íris! Você me ajuda a achar os outros?"),
        ("B", "Eu? Ah, melhor não. Eu pulo demais. Toda vez que eu pulo, alguma coisa quebra."),
        ("N", "E Bubu abaixou a cabeça. Ele achava que pular tão alto era um defeito."),
        ("L", "Eu também achava que a minha luz era pequena demais. Vem comigo! A gente se ajuda!"),
        ("B", "Sério? Então está bom! Croac!"),
        ("N", "E, assim, a Lumi ganhou um amigo novo. E os dois saíram cantando."),
    ]),
    ("musica", "pula"),
    ("floresta", [
        ("N", "Na floresta, eles encontraram o bloco azul, pertinho de uma poça."),
        ("L", "Achamos o azul! Agora já são quatro blocos!"),
        ("B", "Só falta o roxo! Onde ele está?"),
    ]),
    ("arvore", [
        ("N", "O último bloco estava bem no alto da árvore mais velha da floresta."),
        ("L", "Já sei! Eu vou construir uma escada!"),
        ("N", "Lumi empilhou um bloco, dois blocos, três blocos. Mas não chegava nem perto."),
        ("L", "É muito alto. Eu não consigo."),
        ("N", "Bubu olhou para cima. O coração dele batia forte."),
        ("B", "Lumi... E se eu pular?"),
        ("L", "Pula, Bubu! Pula bem alto! Você consegue!"),
        ("N", "Vamos ajudar? Contem comigo! Um. Dois. Três. E... pula!"),
        ("N", "Bubu subiu, subiu, subiu, e pegou o bloco roxo no ar!"),
        ("B", "Eu consegui! E não quebrei nada! Croac!"),
        ("L", "Viu só? O seu pulo é o melhor pulo do mundo!"),
    ]),
    ("topo", [
        ("N", "Agora, era só subir o morro, e colocar as cores de volta, uma por uma."),
        ("L", "Vermelho!"),
        ("B", "Amarelo!"),
        ("L", "Verde!"),
        ("B", "Azul!"),
        ("N", "Mas o último lugar era o mais alto de todos. Os blocos não chegavam lá."),
        ("L", "Agora é com você, Bubu! Sobe aqui na torre!"),
        ("N", "Vamos contar de novo? Um. Dois. Três!"),
        ("B", "Puuuula!"),
        ("N", "E ele subiu, subiu, mais alto do que nunca!"),
        ("N", "E o arco-íris acendeu inteirinho!"),
        ("L", "Conseguimos! Nós conseguimos!"),
        ("N", "Naquele dia, Bubu aprendeu uma coisa muito importante."),
        ("N", "O jeito que é só seu pode ser exatamente o que o mundo está precisando."),
        ("N", "E cada amigo que chega deixa o time mais forte."),
    ]),
    ("musica", "cores"),
    ("tchau", [
        ("L", "Tchau! Até a próxima historinha!"),
        ("B", "Croac! E, na próxima, tem mais um amigo novo!"),
    ]),
]

# (efeito, cena, fala, atraso em segundos, ganho)
EFEITOS = [
    ("chuva", "chuva", 0, -0.6, 0.55),
    ("trovao", "chuva", 0, 1.6, 0.6),
    ("vento", "chuva", 4, 0.0, 0.8),
    ("queda", "chuva", 6, 0.0, 0.8),
    ("pega", "busca", 1, 0.0, 0.7),
    ("pega", "busca", 4, 0.0, 0.7),
    ("pisca", "lagoa", 2, 1.6, 0.7),
    ("boing", "lagoa", 5, 0.1, 0.9),
    ("pega", "lagoa", 6, 0.3, 0.7),
    ("pega", "floresta", 1, 0.0, 0.7),
    ("bloco", "arvore", 2, 0.9, 0.8),
    ("bloco", "arvore", 2, 1.8, 0.8),
    ("bloco", "arvore", 2, 2.7, 0.8),
    ("subida", "arvore", 8, 0.0, 0.7),
    ("pega", "arvore", 9, 0.0, 0.7),
    ("pega", "topo", 1, 0.3, 0.7),
    ("pega", "topo", 2, 0.3, 0.7),
    ("pega", "topo", 3, 0.3, 0.7),
    ("pega", "topo", 4, 0.3, 0.7),
    ("bloco", "topo", 6, 0.4, 0.8),
    ("bloco", "topo", 6, 1.0, 0.8),
    ("bloco", "topo", 6, 1.6, 0.8),
    ("subida", "topo", 8, 0.0, 0.8),
    ("subida", "topo", 10, 0.0, 0.8),
]

BPM = 100
# Letras: (palavra, batida inicial, duração em batidas, nota MIDI). Compasso de 4 batidas.
# Palavra com inicial maiúscula abre uma nova linha na tela.
TEMA = [
    ("Pisca", 0, 1, 67), ("pisca", 1, 1, 67), ("luz", 2, 1, 69), ("pequena", 3, 3, 72),
    ("brilha", 8, 1, 72), ("brilha", 9, 1, 71), ("sem", 10, 1, 69), ("parar", 11, 3, 67),
    ("Lumi", 16, 2, 64), ("anda", 18, 1, 65), ("na", 19, 1, 67), ("floresta", 20, 3, 69),
    ("vem", 24, 1, 67), ("comigo", 25, 2, 65), ("passear", 27, 3, 64),
    ("Pisca", 32, 1, 67), ("pisca", 33, 1, 67), ("luz", 34, 1, 69), ("pequena", 35, 3, 72),
    ("toda", 40, 1, 72), ("noite", 41, 1, 71), ("vai", 42, 1, 69), ("brilhar", 43, 3, 67),
    ("uma", 48, 1, 65), ("luz", 49, 1, 67), ("sozinha", 50, 2, 69), ("é", 52, 1, 67),
    ("pouquinha", 53, 2, 65), ("juntas", 56, 1, 64), ("vão", 57, 1, 62), ("iluminar", 58, 4, 60),
]
PULA = [
    ("Pula", 0, 1, 67), ("pula", 1, 1, 67), ("pula", 2, 1, 67), ("sapinho", 3, 3, 72),
    ("Pula", 8, 1, 72), ("pula", 9, 1, 71), ("sem", 10, 1, 69), ("parar", 11, 3, 67),
    ("Quem", 16, 1, 64), ("pula", 17, 1, 65), ("alto", 18, 2, 67), ("vê", 20, 1, 69), ("de", 21, 1, 67), ("cima", 22, 2, 65),
    ("O", 24, 1, 64), ("mundo", 25, 1, 65), ("todo", 26, 1, 67), ("a", 27, 1, 65), ("brilhar", 28, 3, 64),
    ("Lumi", 32, 1, 67), ("e", 33, 1, 67), ("Bubu", 34, 1, 69), ("vão", 35, 1, 71), ("juntos", 36, 3, 72),
    ("Pula", 40, 1, 72), ("pula", 41, 1, 71), ("e", 42, 1, 69), ("vem", 43, 1, 67), ("cantar", 44, 3, 67),
    ("Cada", 48, 1, 65), ("amigo", 49, 2, 67), ("tem", 51, 1, 69), ("seu", 52, 1, 67), ("jeito", 53, 2, 65),
    ("Todo", 56, 1, 64), ("mundo", 57, 1, 62), ("vai", 58, 1, 62), ("ajudar", 59, 3, 60),
]
CORES = [
    ("Vermelho", 0, 2, 60), ("é", 2, 1, 64), ("a", 3, 1, 65), ("maçã", 4, 3, 67),
    ("Amarelo", 8, 2, 62), ("é", 10, 1, 65), ("o", 11, 1, 67), ("sol", 12, 3, 69),
    ("Verde", 16, 1, 64), ("é", 17, 1, 67), ("a", 18, 1, 69), ("folhinha", 19, 3, 72),
    ("Azul", 24, 2, 72), ("é", 26, 1, 71), ("o", 27, 1, 69), ("mar", 28, 3, 67),
    ("Roxo", 32, 2, 69), ("é", 34, 1, 67), ("a", 35, 1, 65), ("uva", 36, 3, 64),
    ("Cinco", 40, 1, 65), ("cores", 41, 1, 67), ("vão", 42, 1, 69), ("cantar", 43, 3, 67),
    ("Junta", 48, 1, 64), ("todas", 49, 1, 65), ("num", 50, 1, 67), ("abraço", 51, 3, 69),
    ("E", 56, 1, 67), ("o", 57, 1, 65), ("céu", 58, 1, 62), ("vai", 59, 1, 62), ("brilhar", 60, 3, 60),
]
MUSICAS = {
    "tema": {"letra": TEMA, "compassos": 16, "abre": 2},
    "pula": {"letra": PULA, "compassos": 16, "abre": 1},
    "cores": {"letra": CORES, "compassos": 16, "abre": 2},
}
ACORDES = {
    "tema": ["C", "C", "F", "C", "F", "G", "C", "G", "C", "C", "F", "C", "F", "G", "C", "C"],
    "pula": ["C", "C", "G", "C", "F", "C", "G", "C", "C", "C", "G", "C", "F", "G", "C", "C"],
    "cores": ["C", "C", "F", "C", "G", "C", "F", "C", "F", "G", "C", "G", "F", "G", "C", "C"],
}
