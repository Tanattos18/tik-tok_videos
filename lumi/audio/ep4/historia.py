"""Episódio 4: "Os Vizinhos Novos". Chegam Eloá e o irmão Miguel, que com a Lumi formam a turma principal.
O src/ep4/tempo.ts usa os índices das falas: mantenha a ordem ou atualize os dois."""


def letra(texto):
    """Transforma versos em (palavra, batida, duração, nota). Cada verso começa em múltiplo de 8 batidas."""
    saida = []
    for i, verso in enumerate(texto.strip().splitlines()):
        palavras = [p.strip(",.!?") for p in verso.split()]
        for j, p in enumerate(palavras):
            saida.append((p, 8 * i + j * 6 / len(palavras), 1, 60))
    return saida

VOZES = {
    "N": ("francisca", "-4%", 1.0),   # narradora
    "L": ("thalita", "+0%", 1.14),    # Lumi
    "E": ("francisca", "+4%", 1.2),   # Eloá
    "M": ("antonio", "+2%", 1.2),     # Miguel, 9 anos (opção B, escolhida pelo usuário)
}

ROTEIRO = [
    ("musica", "toc"),
    ("chegada", [
        ("N", "Numa manhã bem bonita, no mundo de blocos, um caminhão parou do lado da casa da Lumi."),
        ("L", "Olha! Vizinhos novos!"),
        ("N", "Do caminhão, desceu uma menina de cabelo cacheado, e o irmão mais velho dela, de boné."),
        ("E", "Oi! Eu sou a Eloá, e tenho sete anos! E esse é o meu irmão mais velho, o Miguel. Ele tem nove."),
        ("L", "Oi, Eloá! Oi, Miguel! Eu sou a Lumi!"),
        ("N", "Mesmo sendo o mais velho, o Miguel se escondeu atrás da irmã. Ele era muito tímido."),
        ("E", "Ele tem vergonha. Mas daqui a pouco passa."),
    ]),
    ("casa", [
        ("N", "Mas tinha um probleminha. A casa nova ainda era só um montão de blocos."),
        ("E", "Ih! A nossa casa veio toda desmontada!"),
        ("L", "Não tem problema! Eu adoro construir! Vamos montar juntos?"),
        ("E", "Vamos!"),
        ("N", "Vamos contar as paredes? Uma parede! Duas paredes! Três paredes! Quatro paredes!"),
        ("L", "E agora, o telhado!"),
        ("N", "Depois, vieram as janelas, uma de cada lado."),
        ("N", "Agora, faltava levar a mudança lá para dentro."),
        ("L", "Cada coisa no seu lugar! A cama, a mesa e a cadeira!"),
        ("E", "E a caixa de brinquedos! Essa é a mais importante!"),
        ("N", "Vamos contar as caixas? Uma caixa! Duas caixas! Três caixas!"),
        ("L", "Ufa! Que trabalheira! Mas montar junto é muito mais divertido."),
        ("E", "Ficou linda! Obrigada, Lumi!"),
        ("N", "Mas alguém ainda não tinha falado nada."),
    ]),
    ("miguel", [
        ("N", "O Miguel queria ajudar, mas tinha vergonha de falar."),
        ("N", "Então, ele olhou bem para a casa, e percebeu uma coisa."),
        ("M", "Fal... faltou a porta!"),
        ("L", "É mesmo! Sem porta, ninguém entra!"),
        ("N", "Miguel pegou o último bloco, e colocou a porta bem no lugar."),
        ("E", "Miguel! Você falou! E ainda salvou a casa!"),
        ("M", "Eu... posso ajudar mais vezes?"),
        ("L", "Claro! Agora a gente é uma turma!"),
        ("E", "A turma da Lumi!"),
        ("M", "A turma... dos bloquinhos!"),
        ("N", "Às vezes, a gente tem vergonha. E está tudo bem. Um passinho de cada vez, a vergonha vai embora."),
        ("L", "Para comemorar, vamos cantar a música do toc, toc!"),
    ]),
    ("musica", "final"),
    ("tchau", [
        ("L", "Tchau! Até a próxima historinha!"),
        ("E", "Tchau, tchau!"),
        ("M", "Tchau!"),
        ("L", "E não esquece: bate a mão, bate o pé, e dá um oi pra quem é!"),
    ]),
]

EFEITOS = [
    ("vento", "chegada", 0, 0.0, 0.35),
    ("bloco", "casa", 4, 2.2, 0.8),
    ("bloco", "casa", 4, 3.5, 0.8),
    ("bloco", "casa", 4, 4.8, 0.8),
    ("bloco", "casa", 4, 6.1, 0.8),
    ("subida", "casa", 5, 0.4, 0.6),
    ("pisca", "casa", 6, 1.2, 0.6),
    ("pisca", "casa", 6, 2.0, 0.6),
    ("pega", "miguel", 4, 2.6, 0.8),
]

BPM = 100
TOC = letra("""
Toc, toc, toc!
Toc, toc, toc! Quem é?
É a Lumi, vem ver!
Toc, toc, toc! Quem chegou?
Um amigo novo chegou!
Bate a mão, bate o pé,
Dá um oi pra quem é!
Bate o pé, bate a mão,
Amigo mora no coração!
Oi, Eloá! Oi, Miguel!
Vem brincar aqui com a gente
Uma casa, um quintal,
Todo mundo tão contente!
Bate a mão, bate o pé,
Dá um oi pra quem é!
Bate o pé, bate a mão,
Amigo mora no coração!
Toc, toc, toc! Quem é?
É a turma toda, olé!
""")
MUSICAS = {
    "toc": {"letra": TOC, "compassos": 16, "abre": 2, "duracao": 75.0, "arquivo": "toc"},
    "final": {"letra": TOC, "compassos": 16, "abre": 2, "duracao": 75.0, "arquivo": "toc"},
}
ACORDES = {}
