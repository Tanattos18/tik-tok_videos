"""Episódio 8: "Arruma, Arruma!" (estratégia 2: turma em foco, música animada).
Quarto bagunçado, o Bubu sumiu; cada um tenta arrumar do seu jeito; juntos separam por cor e acham o Bubu.
Lição: junto fica mais fácil. O src/ep8/tempo.ts usa os índices das falas."""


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
    ("musica", "arruma"),
    ("bagunca", [
        ("L", "Uau! Que tarde divertida! A gente brincou de tudo!"),
        ("E", "De castelo, de foguete, de trenzinho..."),
        ("M", "E agora o cantinho de brincar está... uma bagunça."),
        ("N", "Tinha bloco vermelho no chão, bloco azul em cima do banco, e bloco amarelo até dentro do sapato!"),
        ("E", "Ei! Cadê o Bubu? Ele estava aqui agorinha!"),
        ("L", "Bubu, cadê você? Ih, ele sumiu no meio dos brinquedos!"),
        ("M", "A gente precisa arrumar tudo, pra achar o Bubu."),
        ("L", "Vamos descobrir!"),
        ("L", "Let's go! Em inglês, quer dizer: vamos lá!"),
        ("E", "Let's go!"),
        ("M", "Let's go!"),
    ]),
    ("tentativas", [
        ("L", "Eu sei! É só jogar tudo dentro do cesto, bem rapidinho! Pronto!"),
        ("N", "A Lumi jogou tudo de uma vez. Mas o cesto encheu, e os blocos caíram de novo. Plof!"),
        ("L", "Ai... Fui apressada demais."),
        ("E", "Tive uma ideia! Vamos fazer uma torre bem bonita, com uma estrela em cima!"),
        ("N", "A Eloá começou a enfeitar. Mas a torre ficou tão alta, que balançou... balançou... e caiu!"),
        ("E", "Ah, não! Eu quis fazer tudo do meu jeito."),
        ("N", "O Miguel olhava, quietinho. Ele tinha uma ideia, mas estava com vergonha de falar."),
        ("L", "Miguel? Você está pensando em alguma coisa?"),
        ("M", "É que... e se cada cor tivesse o seu lugar? Eu posso construir uma prateleira."),
        ("E", "Que ideia boa, Miguel! Fala mais alto, que é ideia de campeão!"),
        ("M", "Deixa que eu construo!"),
        ("L", "Great idea, Miguel! Em inglês, quer dizer: que ideia ótima!"),
        ("E", "Great idea!"),
    ]),
    ("juntos", [
        ("N", "O Miguel montou uma prateleira com três andares. A Eloá pintou cada andar de uma cor."),
        ("E", "Em cima, o vermelho. No meio, o azul. Embaixo, o amarelo!"),
        ("L", "E eu conto! Vamos contar juntos? Um bloco vermelho! Dois! Três!"),
        ("M", "Agora os azuis! Um, dois, três, quatro!"),
        ("E", "E os amarelos! Um, dois!"),
        ("N", "Faltava só o cesto. A Lumi olhou dentro, devagarinho..."),
        ("L", "Ué... Esse bloco verde está se mexendo!"),
        ("N", "Não era um bloco. Era o Bubu! Ele estava dormindo no fundo do cesto!"),
        ("M", "Bubu! A gente procurou você no cantinho inteiro!"),
        ("E", "Ha, ha! Ele achou que era a cama dele!"),
        ("L", "Sozinho foi difícil. Mas juntos... together! Em inglês, juntos é together!"),
        ("E", "Together!"),
        ("M", "Together!"),
        ("N", "Quando cada amigo ajuda do seu jeito, tudo fica mais fácil. Até arrumar os brinquedos!"),
        ("M", "Agora, sim! Vamos dançar a música da arrumação!"),
    ]),
    ("musica", "final"),
    ("tchau", [
        ("L", "Até logo, turminha! Agora é a sua vez de arrumar os brinquedos, combinado?"),
        ("E", "Cada cor no seu lugar!"),
        ("M", "E se precisar, chama um amigo pra ajudar!"),
        ("L", "Até a próxima aventura!"),
    ]),
]

EFEITOS = [
    ("bloco", "tentativas", 1, 0.8, 0.8),
    ("bloco", "tentativas", 4, 2.5, 0.8),
    ("pega", "juntos", 2, 0.4, 0.7),
    ("pega", "juntos", 3, 0.4, 0.7),
    ("pisca", "juntos", 7, 0.3, 0.6),
]

BPM = 120
ARRUMA = letra("""
Ei, turminha! Bora arrumar!
Arruma, arruma, cada um no seu lugar!
Quem vai guardar? Eu! Eu! Eu!
Bloco no cesto, plim, plim, plim!
Arruma, arruma, e vamos brincar!
O vermelho vai aqui, o azul vai acolá
O amarelo na prateleira, um, dois, três, já!
Bate palma, bate o pé
Arrumar é bom, olé!
Arruma, arruma, cada um no seu lugar!
Quem vai guardar? Eu! Eu! Eu!
Bloco no cesto, plim, plim, plim!
Arruma, arruma, e vamos brincar!
Tudo arrumadinho! Êêê!
""")
MUSICAS = {
    "arruma": {"letra": ARRUMA, "compassos": 14, "abre": 2, "duracao": 80.0, "arquivo": "arruma"},
    "final": {"letra": ARRUMA, "compassos": 14, "abre": 2, "duracao": 80.0, "arquivo": "arruma"},
}
ACORDES = {}
