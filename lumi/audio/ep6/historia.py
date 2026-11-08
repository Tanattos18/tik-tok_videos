"""Episódio 6: "A Noite do Acampamento". A turma acampa no quintal; Miguel tem medo do escuro e a Lumi ajuda.
Episódio calmo, para a hora de dormir. O src/ep6/tempo.ts usa os índices das falas."""


def letra(texto):
    """Transforma versos em (palavra, batida, duração, nota). Cada verso começa em múltiplo de 8 batidas."""
    saida = []
    for i, verso in enumerate(texto.strip().splitlines()):
        palavras = [p.strip(",.!?") for p in verso.split()]
        for j, p in enumerate(palavras):
            saida.append((p, 8 * i + j * 6 / len(palavras), 1, 60))
    return saida


VOZES = {
    "N": ("francisca", "-8%", 1.0),   # narradora, mais calma
    "L": ("thalita", "-4%", 1.14),    # Lumi
    "E": ("francisca", "+0%", 1.2),   # Eloá, 7 anos
    "M": ("antonio", "-2%", 1.2),     # Miguel, 9 anos
}

ROTEIRO = [
    ("musica", "ninar"),
    ("barraca", [
        ("N", "Naquela noite, no mundo de blocos, a turma ia fazer uma coisa muito especial."),
        ("E", "Vamos acampar no quintal!"),
        ("L", "Eu trouxe a minha lanterna!"),
        ("M", "E eu trouxe os travesseiros."),
        ("N", "Primeiro, eles montaram a barraca. Um bloco de cada lado, e um teto bem fofinho."),
        ("N", "Vamos contar as estacas? Uma! Duas! Três! Quatro!"),
        ("E", "Ficou perfeita!"),
        ("M", "E agora, a fogueirinha. Bem pequena, e com cuidado."),
        ("L", "Que quentinho! Parece um abraço."),
    ]),
    ("estrelas", [
        ("N", "Depois, deitaram na grama, para olhar o céu."),
        ("L", "Olha quantas estrelas!"),
        ("E", "Aquela ali parece um coração!"),
        ("M", "E aquela parece um dinossauro!"),
        ("N", "E uma estrelinha piscou, bem devagar, como se dissesse boa noite."),
        ("L", "Ela piscou para a gente!"),
        ("E", "Vamos dar boa noite para ela também? Boa noite, estrelinha!"),
        ("N", "E todo mundo acenou para o céu, bem devagar."),
    ]),
    ("medo", [
        ("N", "Mas, quando a fogueirinha diminuiu, o quintal ficou mais escuro."),
        ("N", "E o Miguel ficou quietinho."),
        ("E", "Miguel? Você está com medo?"),
        ("M", "Um pouquinho. O escuro é muito grande."),
        ("L", "Sabe, eu também tinha medo do escuro."),
        ("M", "Você? Sério?"),
        ("L", "Sério. Mas eu descobri que toda luz pequena ajuda. Olha!"),
        ("N", "A Lumi acendeu a lanterna. E, do meio do mato, vieram os vagalumes."),
        ("N", "Um vagalume. Dois vagalumes. Três. Cinco. Dez!"),
        ("M", "Que lindo... Agora o escuro está cheio de luzinhas."),
        ("E", "E a gente está todo mundo junto. Ninguém fica sozinho."),
        ("M", "Obrigado, Lumi. Já passou o medo."),
    ]),
    ("dormir", [
        ("N", "E os três entraram na barraca."),
        ("L", "Boa noite, Eloá."),
        ("E", "Boa noite, Miguel."),
        ("M", "Boa noite, Lumi. Boa noite, estrelinha."),
        ("N", "Quando a gente está com medo, é bom ter um amigo do lado, e uma luzinha acesa."),
        ("N", "E agora, é a sua vez. Fecha os olhinhos, bem devagar. E boa noite."),
        ("N", "Respira fundo... e solta bem devagarinho. Isso. Bem calminho."),
    ]),
    ("musica", "final"),
    ("tchau", [
        ("L", "Boa noite! Até a próxima historinha."),
        ("E", "Boa noite, boa noite."),
        ("M", "Durma bem!"),
    ]),
]

EFEITOS = [
    ("bloco", "barraca", 5, 1.3, 0.6),
    ("bloco", "barraca", 5, 2.3, 0.6),
    ("bloco", "barraca", 5, 3.3, 0.6),
    ("bloco", "barraca", 5, 4.3, 0.6),
    ("pisca", "estrelas", 4, 1.6, 0.5),
    ("pisca", "estrelas", 4, 2.6, 0.5),
    ("pisca", "medo", 7, 0.6, 0.5),
    ("subida", "medo", 8, 0.0, 0.4),
]

BPM = 72
NINAR = letra("""
A lua acendeu lá no céu
Os bloquinhos vão descansar
Fecha o olho, devagarinho
Que o sonho já vai chegar
Boa noite, estrela
Boa noite, luar
Boa noite, turminha
É hora de sonhar
Um carneirinho pulou a cerca
Dois carneirinhos vêm atrás
Três carneirinhos dormindo
Tudo em silêncio, tudo em paz
Boa noite, estrela
Boa noite, luar
Boa noite, turminha
É hora de sonhar
""")
MUSICAS = {
    "ninar": {"letra": NINAR, "compassos": 16, "abre": 2, "duracao": 80.0, "arquivo": "ninar"},
    "final": {"letra": NINAR, "compassos": 16, "abre": 2, "duracao": 80.0, "arquivo": "ninar"},
}
ACORDES = {}
