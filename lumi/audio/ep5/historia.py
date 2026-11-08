"""Episódio 5: "A Dança da Estátua". Brincadeira de estátua com a turma; contagem até dez.
O src/ep5/tempo.ts usa os índices das falas: mantenha a ordem ou atualize os dois."""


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
    "E": ("francisca", "+4%", 1.2),   # Eloá, 7 anos
    "M": ("antonio", "+2%", 1.2),     # Miguel, 9 anos
    "B": ("antonio", "+4%", 1.26),    # Bubu
}

ROTEIRO = [
    ("musica", "estatua"),
    ("convite", [
        ("N", "Era uma tarde de domingo no mundo de blocos, e a turma não sabia do que brincar."),
        ("E", "Ah... Eu tô tão entediada..."),
        ("M", "Eu também. Já brincamos de tudo."),
        ("L", "Já sei! Vamos brincar de estátua dos bloquinhos!"),
        ("E", "Como é que brinca?"),
        ("L", "Quando a música toca, todo mundo dança. Quando a música para, todo mundo vira estátua!"),
        ("M", "E quem se mexer?"),
        ("L", "Conta até dez, e começa outra vez!"),
        ("E", "Que legal! Eu adoro dançar!"),
        ("M", "Eu vou ganhar! Ninguém me pega!"),
    ]),
    ("rodada", [
        ("N", "E a brincadeira começou! Todo mundo dançou, dançou, dançou..."),
        ("N", "E... estátua!"),
        ("N", "A Lumi parou com um pé só."),
        ("N", "O Miguel parou com os dois braços para cima."),
        ("N", "E a Eloá parou... fazendo careta!"),
        ("E", "Hi, hi, hi!"),
        ("M", "A Eloá riu! Ela se mexeu!"),
        ("L", "Conta até dez, Eloá! Conta com ela?"),
        ("E", "Um, dois, três, quatro, cinco, seis, sete, oito, nove, dez!"),
    ]),
    ("bubu", [
        ("N", "Na segunda rodada, chegou mais um amigo."),
        ("B", "Croac! Eu também quero brincar!"),
        ("N", "Todo mundo dançou, e o Bubu pulou bem alto. E... estátua!"),
        ("N", "O Bubu congelou no meio do pulo!"),
        ("M", "Olha! Ele está voando!"),
        ("E", "Ha, ha, ha! Não dá para segurar!"),
        ("N", "Todo mundo riu. E todo mundo se mexeu."),
        ("L", "Agora todo mundo conta junto! Vamos lá?"),
        ("N", "Um, dois, três, quatro, cinco, seis, sete, oito, nove, dez!"),
        ("L", "Ufa! Essa rodada foi muito engraçada!"),
        ("B", "Croac! Da próxima vez, eu pulo mais baixinho!"),
    ]),
    ("licao", [
        ("E", "Eu perdi quase todas as vezes!"),
        ("L", "Mas você se divertiu?"),
        ("E", "Muito! Foi a brincadeira mais legal do mundo!"),
        ("N", "Na brincadeira, às vezes a gente ganha, e às vezes a gente perde."),
        ("N", "O mais legal é brincar junto."),
        ("M", "De novo! Agora com a música inteira!"),
        ("L", "Todo mundo pronto? Quando parar, é estátua!"),
        ("E", "Agora eu vou ficar bem paradinha. Paradinha. Que nem uma pedra!"),
        ("M", "Duvido! Você vai rir de novo!"),
    ]),
    ("musica", "final"),
    ("tchau", [
        ("L", "Tchau! Até a próxima historinha!"),
        ("E", "Tchau, tchau!"),
        ("M", "Tchau! E não esquece: quem rir primeiro, conta até dez!"),
        ("B", "Croac! Tchau, pessoal!"),
        ("E", "Até a próxima estátua!"),
    ]),
]

EFEITOS = [
    ("boing", "rodada", 0, 0.8, 0.5),
    ("boing", "rodada", 0, 1.8, 0.5),
    ("bloco", "rodada", 1, 0.5, 0.9),
    ("pisca", "rodada", 4, 1.8, 0.6),
    ("boing", "bubu", 2, 2.0, 0.9),
    ("bloco", "bubu", 2, 3.8, 0.9),
    ("pega", "licao", 2, 0.2, 0.6),
]

BPM = 100
ESTATUA = letra("""
Ei! Ei! Ei!
Mexe, mexe o bloquinho
Pula, pula, gira assim
Balança o braço, balança o pé
Dança, dança até o fim
Estátua! Para tudo!
Ninguém se mexe, não!
Estátua! Congelou!
Nem o dedo, nem a mão!
Bate o joelho, bate a palma
Gira, gira, olha pro céu
Quem rir primeiro conta até dez
E começa outra vez!
Estátua! Para tudo!
Ninguém se mexe, não!
Estátua! Congelou!
Nem o dedo, nem a mão!
Um, dois, três... Estátua!
""")
MUSICAS = {
    "estatua": {"letra": ESTATUA, "compassos": 16, "abre": 2, "duracao": 75.0, "arquivo": "estatua"},
    "final": {"letra": ESTATUA, "compassos": 16, "abre": 2, "duracao": 75.0, "arquivo": "estatua"},
}
ACORDES = {}
