"""Episódio 3: "A Torre Mais Alta". A tartaruguinha Tuca entra para o time.
O src/ep3/tempo.ts usa os índices das falas: mantenha a ordem ou atualize os dois."""

VOZES = {
    "N": ("francisca", "-4%", 1.0),   # narradora
    "L": ("thalita", "+0%", 1.14),    # Lumi
    "B": ("antonio", "+4%", 1.26),    # Bubu
    "T": ("thalita", "-24%", 1.05),   # Tuca, bem devagar
}

ROTEIRO = [
    ("musica", "bloco"),
    ("ideia", [
        ("N", "Hoje, no mundo de blocos, a Lumi e o Bubu tiveram uma ideia enorme."),
        ("L", "Vamos construir a torre mais alta do mundo!"),
        ("B", "Mais alta que as árvores? Croac!"),
        ("L", "Mais alta que as nuvens!"),
        ("N", "E eles começaram. Um bloco. Dois blocos. Três blocos."),
        ("B", "Assim demora muito! Deixa comigo! Eu coloco tudo de uma vez!"),
        ("N", "Bubu juntou um montão de blocos, e deu um pulo bem grande."),
        ("N", "A torre balançou, balançou. E caiu! Ploc!"),
        ("L", "Ai, Bubu!"),
        ("B", "Desculpa... Eu fui rápido demais."),
    ]),
    ("tuca", [
        ("N", "Os blocos rolaram, rolaram, até a beira da lagoa. E lá, alguém estava arrumando todos eles."),
        ("L", "Olha, Bubu! Quem é aquela?"),
        ("T", "Oooi... Eu... sou... a Tuca."),
        ("N", "Tuca era uma tartaruguinha muito, muito devagar."),
        ("T", "Estes blocos... são de vocês?"),
        ("B", "São! Rápido, rápido! Vem ajudar a gente!"),
        ("T", "Eu... não sei... ir rápido."),
        ("N", "Bubu ficou impaciente. E Tuca ficou triste. Ela achava que só atrapalhava."),
        ("L", "Calma, Bubu. Cada um tem o seu jeito, lembra?"),
        ("L", "Tuca, vem com a gente! A sua ajuda é muito importante!"),
        ("T", "Sério? Então... vamos!"),
        ("N", "E, para o caminho ficar mais divertido, os três saíram cantando."),
    ]),
    ("musica", "tempo"),
    ("tentativa", [
        ("N", "De volta, cada um quis fazer do seu jeito."),
        ("B", "Eu vou bem rápido!"),
        ("N", "Bubu foi tão rápido, que os blocos ficaram todos tortos."),
        ("T", "Eu... vou... devagar."),
        ("N", "Tuca foi tão devagar, que o sol já estava indo embora, e a torre dela só tinha dois blocos."),
        ("L", "Já sei! E se a gente fizer tudo junto?"),
        ("L", "A Tuca arruma os blocos com cuidado. O Bubu leva tudo lá para cima."),
        ("B", "Eu pulo!"),
        ("T", "E eu... arrumo!"),
    ]),
    ("construcao", [
        ("N", "Agora, sim! A Tuca arrumava, o Bubu pulava, e a Lumi mandava subir."),
        ("N", "Vamos contar? Um! Dois! Três! Quatro! Cinco!"),
        ("N", "E a torre subiu, subiu, subiu, mais alta que as árvores!"),
        ("L", "Falta só o último bloco! Mas está tão alto!"),
        ("N", "A torre balançou um pouquinho. Todo mundo segurou o ar."),
        ("T", "Calma... Devagarinho..."),
        ("B", "Devagarinho... Eu consigo."),
        ("N", "E, pela primeira vez, o Bubu pulou com muito cuidado."),
        ("N", "E colocou o último bloco. Ploc!"),
        ("L", "Conseguimos! Olha a altura!"),
        ("T", "A gente... conseguiu!"),
        ("B", "Croac! É o melhor time do mundo!"),
        ("N", "Naquele dia, os três aprenderam uma coisa."),
        ("N", "Uns fazem rápido. Outros fazem devagar. Cada um tem o seu tempo."),
        ("N", "E, juntos, a gente chega lá em cima."),
        ("L", "E agora, é hora de dançar! Bota o bloco na cabeça!"),
    ]),
    ("musica", "final"),
    ("tchau", [
        ("L", "Tchau! Até a próxima historinha!"),
        ("T", "Tchau... tchau..."),
        ("B", "Croac! E tem mais amigo novo vindo aí!"),
    ]),
]

# (efeito, cena, fala, atraso em segundos, ganho)
EFEITOS = [
    ("bloco", "ideia", 4, 1.0, 0.8),
    ("bloco", "ideia", 4, 2.1, 0.8),
    ("bloco", "ideia", 4, 3.2, 0.8),
    ("boing", "ideia", 6, 1.6, 0.9),
    ("queda", "ideia", 7, 1.0, 0.7),
    ("boing", "tuca", 5, 0.1, 0.7),
    ("boing", "tentativa", 1, 0.1, 0.8),
    ("boing", "construcao", 0, 2.4, 0.7),
    ("boing", "construcao", 1, 1.3, 0.7),
    ("boing", "construcao", 1, 2.1, 0.7),
    ("boing", "construcao", 1, 2.9, 0.7),
    ("boing", "construcao", 1, 3.7, 0.7),
    ("boing", "construcao", 1, 4.5, 0.7),
    ("subida", "construcao", 2, 0.0, 0.6),
    ("subida", "construcao", 7, 0.0, 0.6),
    ("pega", "construcao", 8, 1.5, 0.9),
]


def letra(texto):
    """Transforma versos em (palavra, batida, duração, nota). Cada verso começa em múltiplo de 8 batidas."""
    saida = []
    for i, verso in enumerate(texto.strip().splitlines()):
        palavras = [p.strip(",.!?") for p in verso.split()]
        for j, p in enumerate(palavras):
            saida.append((p, 8 * i + j * 6 / len(palavras), 1, 60))
    return saida


BPM = 100
BLOCO = letra("""
Ô, ô, ô! Ploc, ploc!
Bota o bloco na cabeça, ploc, ploc, ploc!
Bota o bloco na barriga, ploc, ploc, ploc!
Bota o bloco no nariz, ploc, ploc, ploc!
E agora pula, pula, pula, e ploc!
O sapinho tem um bloco e não para de pular
A Lumi tem um bloco e vai equilibrar
Um bloquinho, dois bloquinhos, a torre vai subir
Olha a torre balançando, vai cair, vai cair!
Bota o bloco na cabeça, ploc, ploc, ploc!
Bota o bloco na barriga, ploc, ploc, ploc!
Bota o bloco no nariz, ploc, ploc, ploc!
E agora pula, pula, pula, e ploc!
Agora bem devagarinho, ploc, ploc
Agora bem ligeirinho, ploc, ploc, ploc, ploc!
Bota o bloco na cabeça, ploc, ploc, ploc!
E agora pula, pula, pula, e ploc!
""")
TEMPO = letra("""
O sapinho vai ligeiro, zum, zum, zum!
A Tuca vai devagar, tum, tum, tum!
Cada um no seu tempinho, zum, tum, zum!
Todo mundo vai chegar!
Zum, zum, zum, lá vai o Bubu!
Tum, tum, tum, lá vem a Tuca!
Zum e tum, vamos juntinhos!
A gente sobe, sobe, sobe!
""")
MUSICAS = {
    "bloco": {"letra": BLOCO, "compassos": 16, "abre": 2, "duracao": 75.0, "arquivo": "bloco"},
    "tempo": {"letra": TEMPO, "compassos": 16, "abre": 1, "duracao": 46.0, "arquivo": "tempo"},
    "final": {"letra": BLOCO, "compassos": 16, "abre": 2, "duracao": 75.0, "arquivo": "bloco"},
}
ACORDES = {}
