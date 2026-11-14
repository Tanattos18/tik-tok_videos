"""Episódio 12: "A Grande Aventura da Tuca!" (domingo: aventura). A Tuca, exploradora, volta de uma grande aventura
(rio, montanha e caverna) e a turma quer recebê-la com uma torre de vigia e balões de sinal antes que ela chegue
(devagarinho) pela trilha. Cada um tenta sozinho: a Lumi, apressada, enche os balões e esquece de amarrar (voam para
a árvore); a Eloá faz a torre do jeito dela, alta até o céu (cai); o Miguel monta uma torre firme, mas cinzenta, e tem
vergonha de gritar "bem-vinda". Juntos: o Miguel faz a escadinha, a Lumi pega os balões, a Eloá pinta a torre e põe 3
lanterninhas, e os três gritam "Bem-vinda!". Lumi ensina: Balloon, Tower, Adventure."""


def letra(texto):
    """Transforma versos em (palavra, batida, duração, nota). Cada verso começa em múltiplo de 8 batidas."""
    saida = []
    for i, verso in enumerate(texto.strip().splitlines()):
        palavras = [p.strip(",.!?:") for p in verso.split()]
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
    ("musica", "aventura"),
    ("descoberta", [
        ("N", "Naquela manhã, o quintal da turma estava cheio de sol e de bloquinhos coloridos."),
        ("L", "Turma! Turma! Chegou um recado pelo rádio! A Tuca, a exploradora, está voltando de uma grande aventura!"),
        ("E", "Uma aventura? Onde é que ela foi?"),
        ("L", "Ela atravessou o rio, subiu a montanha e dormiu numa caverna! E volta hoje!"),
        ("M", "Então a gente precisa fazer uma recepção de exploradores pra ela!"),
        ("E", "Com uma torre de vigia, balões de sinal e muita música!"),
        ("L", "Vamos descobrir como se recebe uma exploradora!"),
        ("N", "Mas, lá longe na trilha, quem vinha vindo devagarinho, passinho por passinho?"),
        ("E", "É a Tuca! Ela já está vindo pra cá!"),
        ("M", "Ainda bem que a Tuca anda bem devagar. A gente tem um tempinho."),
        ("L", "Então cada um faz uma parte, rapidinho! Eu cuido dos balões de sinal!"),
        ("E", "E eu faço a torre! Do meu jeito!"),
        ("M", "E eu... eu ajudo no que precisar."),
    ]),
    ("tentativas", [
        ("N", "A Lumi pegou cinco balões e foi enchendo, um atrás do outro, bem depressa."),
        ("L", "Fuuu! Fuuu! Fuuu! Olha quantos balões! Pronto, todos cheios!"),
        ("N", "Mas, com tanta pressa, a Lumi esqueceu de amarrar os barbantes."),
        ("L", "Ih... Ei! Voltem aqui, balões!"),
        ("N", "Os balões subiram, subiram... e ficaram presos lá no alto da árvore."),
        ("L", "Ai, não... Fui apressada de novo. E eu não alcanço lá em cima."),
        ("E", "Tive uma ideia! Vou fazer a torre mais alta do mundo! Até o céu!"),
        ("N", "A Eloá empilhou bloco em cima de bloco. Mais alto, mais alto, mais alto..."),
        ("E", "Olha! Já está maior do que eu! Mais um... e mais um..."),
        ("N", "A torre começou a balançar. Pra lá... pra cá..."),
        ("N", "E caiu tudo! Ploft, ploft, ploft!"),
        ("E", "Ai, não! Minha torre caiu! Eu queria fazer tudo do meu jeito, sozinha."),
        ("M", "Deixa que eu construo! Uma torre de três andares, bem firme."),
        ("N", "O Miguel encaixou os blocos com cuidado: o andar de baixo, o do meio e o de cima."),
        ("M", "Pronto. Ficou bem firme."),
        ("E", "Ficou firme... mas está toda cinzenta! Parece uma pedra!"),
        ("L", "E não tem nenhum balão! E a Tuca está quase chegando!"),
        ("E", "Quando ela chegar, alguém tem que gritar bem alto: Bem-vinda! Miguel, você grita?"),
        ("M", "Eu? Não... Eu tenho vergonha de gritar."),
        ("N", "A turma olhou para a torre cinzenta, para os balões presos na árvore... e ficou pensando."),
        ("L", "Espera... Cada um tentou fazer sozinho, e nada deu certo."),
        ("E", "E se a gente fizer tudo junto?"),
        ("L", "Isso! Juntos a gente consegue!"),
    ]),
    ("juntos", [
        ("M", "Eu sou o mais alto. E posso fazer uma escadinha de blocos!"),
        ("N", "O Miguel montou uma escadinha, e a Lumi subiu, degrau por degrau, devagarinho."),
        ("L", "Peguei! Peguei os barbantes! Agora eu desço com cuidado."),
        ("E", "Vamos amarrar os balões na torre, pra eles não fugirem mais!"),
        ("L", "Vamos contar os balões? Um, vermelho! Dois, amarelo! Três, verde! Quatro, azul! Cinco, rosa!"),
        ("E", "Cinco balões coloridos!"),
        ("L", "Balloon! Balloon quer dizer balão!"),
        ("E", "Balloon!"),
        ("M", "Balloon!"),
        ("E", "Agora é a minha parte! Vou pintar a torre com todas as cores!"),
        ("N", "A Eloá pintou o andar de baixo de rosa, o do meio de amarelo e o de cima de azul. E colocou três lanterninhas."),
        ("M", "Três lanterninhas, uma pro rio, uma pra montanha e uma pra caverna!"),
        ("L", "Tower! Tower quer dizer torre!"),
        ("E", "Tower!"),
        ("M", "Tower!"),
        ("N", "Bem nessa hora, passinho por passinho, a Tuca chegou no quintal."),
        ("L", "Psiu! Ela chegou! Todo mundo junto!"),
        ("E", "Miguel, a gente grita com você. Um, dois, três..."),
        ("E", "Bem-vinda!"),
        ("L", "Bem-vinda!"),
        ("M", "Bem-vinda, Tuca! Que aventura!"),
        ("N", "A Tuca abriu um sorrisão. Nunca ninguém tinha feito uma recepção assim pra ela!"),
        ("M", "Eu gritei! Eu gritei bem alto! Junto com vocês, eu não tive vergonha!"),
        ("L", "Adventure! Adventure quer dizer aventura!"),
        ("E", "Adventure!"),
        ("M", "Adventure!"),
        ("E", "Faz um pedido pra próxima aventura, Tuca, e sopra as lanterninhas!"),
        ("N", "A Tuca fechou os olhinhos, fez um pedido de nova aventura e soprou bem forte. Fuuu!"),
        ("L", "Sozinho, cada um fez só um pedacinho. Juntos, a gente fez uma recepção inteira!"),
        ("N", "Quando cada amigo ajuda do seu jeito, tudo fica mais bonito."),
        ("E", "Agora, vamos dançar a música da aventura!"),
    ]),
    ("musica", "final"),
    ("tchau", [
        ("L", "Até logo, turminha! Gostou da aventura da Tuca?"),
        ("E", "Balloon, tower, adventure! Balão, torre e aventura!"),
        ("M", "E na próxima aventura, você grita bem-vinda com a gente!"),
        ("L", "Até a próxima aventura!"),
    ]),
]

# (tipo, cena, índice da fala, atraso, ganho[, "fim"]). Amostras reais CC0 (Openverse) em canal/sons/biblioteca.
EFEITOS = [
    ("som:bomba-ar:1.2", "tentativas", 0, 2.4, 0.5),
    ("subida", "tentativas", 4, 0.3, 0.55),
    ("bloco", "tentativas", 7, 1.2, 0.5),
    ("bloco", "tentativas", 7, 1.9, 0.5),
    ("bloco", "tentativas", 7, 2.6, 0.5),
    ("bloco", "tentativas", 8, 2.0, 0.5),
    ("som:blocos-caindo:3", "tentativas", 10, 0.1, 0.9, "fim"),
    ("bloco", "tentativas", 13, 2.2, 0.5),
    ("bloco", "tentativas", 13, 3.4, 0.5),
    ("bloco", "tentativas", 13, 4.6, 0.5),
    ("boing", "tentativas", 15, 0.5, 0.5),
    ("bloco", "juntos", 1, 1.2, 0.5),
    ("bloco", "juntos", 1, 1.8, 0.5),
    ("bloco", "juntos", 1, 2.4, 0.5),
    ("pega", "juntos", 2, 0.3, 0.6),
    ("pisca", "juntos", 10, 2.5, 0.5),
    ("pisca", "juntos", 10, 4.0, 0.5),
    ("pisca", "juntos", 10, 5.5, 0.5),
    ("som:aplausos:3", "juntos", 20, 0.1, 0.7, "fim"),
    ("som:eba", "juntos", 22, 0.1, 0.6, "fim"),
    ("pega", "juntos", 27, 0.1, 0.6, "fim"),
]
# Segundos a mais depois da fala, para o som real caber antes da próxima
PAUSAS = {("tentativas", 4): 1.0, ("tentativas", 10): 1.6, ("juntos", 1): 0.8, ("juntos", 15): 1.6, ("juntos", 20): 1.6, ("juntos", 22): 0.8, ("juntos", 27): 1.0}

BPM = 120
AVENTURA = letra("""
Ei, turminha! Hoje tem aventura!
É aventura, é aventura! Bate palma! Clap, clap!
Mão pra cima! Mão pra cima! Uô, uô!
Gira, gira, roda, roda! Uhu!
Adventure, adventure! Todo mundo dançou!
Tem rio, tem montanha, tem caverna
Quem vai junto nunca se perde na trilha
Quem chegou? Chegou você!
Vem dançar, vem se mexer!
É aventura, é aventura! Bate palma! Clap, clap!
Mão pra cima! Mão pra cima! Uô, uô!
Gira, gira, roda, roda! Uhu!
Adventure, adventure! Todo mundo dançou!
Viva a aventura da turma! Êêê!
""")
MUSICAS = {
    "aventura": {"letra": AVENTURA, "compassos": 14, "abre": 2, "duracao": 85.0, "arquivo": "aventura"},
    "final": {"letra": AVENTURA, "compassos": 14, "abre": 2, "duracao": 85.0, "arquivo": "aventura"},
}
ACORDES = {}
