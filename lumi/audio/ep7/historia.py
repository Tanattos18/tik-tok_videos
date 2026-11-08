"""Episódio 7: "A Horta da Turma". Plantar, regar e esperar; contagem de verduras; lição: paciência.
Primeiro episódio com o visual 3D novo. O src/ep7/tempo.ts usa os índices das falas."""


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
}

ROTEIRO = [
    ("musica", "horta"),
    ("sementes", [
        ("N", "Numa manhã de sol, no mundo de blocos, a Lumi apareceu com um saquinho na mão."),
        ("L", "Olha o que eu ganhei! Sementes!"),
        ("E", "Sementes de quê?"),
        ("L", "De cenoura, de tomate e de alface! Vamos fazer uma horta?"),
        ("M", "Eu sei cavar! Deixa comigo!"),
        ("N", "O Miguel cavou três buraquinhos na terra. Vamos contar? Um! Dois! Três!"),
        ("N", "A Eloá colocou uma semente em cada buraquinho, e cobriu com cuidado."),
        ("L", "Agora, é só regar!"),
        ("N", "A Lumi pegou o regador, e molhou a terra bem devagar."),
        ("L", "Nem muita água, nem pouca. Só o suficiente."),
        ("M", "Pronto! Agora as sementes estão dormindo na terra."),
    ]),
    ("espera", [
        ("E", "E agora? Cadê as plantinhas?"),
        ("L", "Agora a gente espera."),
        ("E", "Espera quanto? Um minuto?"),
        ("M", "Ha, ha! Planta não cresce em um minuto, Eloá!"),
        ("N", "A Eloá sentou do lado da horta, e ficou olhando. Olhando. Olhando."),
        ("E", "Ai... Não aconteceu nada."),
        ("N", "Passou um dia. O sol esquentou a terra."),
        ("N", "Passou outro dia. Veio uma chuvinha e molhou tudo."),
        ("E", "Olha! Olha! Apareceu uma folhinha!"),
        ("M", "E mais uma! E mais outra!"),
        ("L", "As sementes acordaram!"),
        ("E", "Desculpa, plantinhas. Eu fiquei com pressa."),
        ("L", "Tudo bem, Eloá. Esperar é difícil mesmo. Mas a gente pode cuidar enquanto espera."),
        ("N", "E, todo dia, a turma regava, tirava as folhinhas secas, e conversava com as plantas."),
    ]),
    ("colheita", [
        ("N", "Os dias foram passando, e as plantinhas foram crescendo, crescendo, crescendo."),
        ("N", "Até que, numa manhã, a horta estava cheia de cores."),
        ("L", "Vamos colher! Quantas cenouras tem aqui?"),
        ("N", "Vamos contar juntos? Uma cenoura laranjinha. Duas cenouras. Três cenouras!"),
        ("M", "E aqui tem tomates vermelhinhos! Um, dois, três, quatro!"),
        ("E", "E a alface verdinha é a maior de todas!"),
        ("E", "Valeu a pena esperar!"),
        ("N", "Algumas coisas boas demoram um pouquinho. Mas, quando a gente cuida e espera, elas crescem."),
        ("L", "E agora, vamos fazer uma salada para todo mundo!"),
        ("M", "E dançar a música da horta!"),
    ]),
    ("musica", "final"),
    ("tchau", [
        ("L", "Tchau! Até a próxima historinha!"),
        ("E", "E come a salada, viu?"),
        ("M", "Tchau! Planta, rega, cresce!"),
        ("L", "E se você também plantar uma sementinha, conta pra gente!"),
    ]),
]

EFEITOS = [
    ("bloco", "sementes", 5, 1.2, 0.7),
    ("bloco", "sementes", 5, 2.2, 0.7),
    ("bloco", "sementes", 5, 3.2, 0.7),
    ("chuva", "espera", 7, 0.0, 0.4),
    ("pisca", "espera", 8, 0.4, 0.6),
    ("pega", "colheita", 1, 0.4, 0.7),
    ("pega", "colheita", 6, 0.2, 0.7),
]

BPM = 92
HORTA = letra("""
Uma semente, plim!
Cava, cava, cava o chão
Põe a semente com a mão
Cobre, cobre, bem quietinho
E espera um pouquinho
Planta, rega, cresce!
Sol, chuva, aparece!
Planta, rega, cresce!
Olha a plantinha que nasce!
Uma cenoura laranjinha
Um tomate vermelhinho
Uma alface bem verdinha
Tudo cresce devagarinho
Planta, rega, cresce!
Sol, chuva, aparece!
Planta, rega, cresce!
Olha a plantinha que nasce!
Cresce, cresce, cresce, bem alto!
""")
MUSICAS = {
    "horta": {"letra": HORTA, "compassos": 16, "abre": 2, "duracao": 75.0, "arquivo": "horta"},
    "final": {"letra": HORTA, "compassos": 16, "abre": 2, "duracao": 75.0, "arquivo": "horta"},
}
ACORDES = {}
