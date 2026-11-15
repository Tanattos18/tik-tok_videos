"""Episódio 13: "A Torre da Montanha Colorida!" (sábado: aventura em família). A turma quer subir numa torre para ver a
Montanha Colorida e plantar 5 bandeirinhas lá no alto, antes que a Tuca (devagarinho) chegue pela trilha. A Lumi,
apressada, pega as bandeirinhas e o vento leva tudo para a árvore; a Eloá faz a torre mais alta do mundo (cai); o Miguel
faz uma torre firme de três andares, mas cinzenta, e tem vergonha de gritar "Conseguimos!". Juntos: o Miguel faz a
escadinha, a Lumi pega as bandeirinhas, a Eloá pinta a torre, e os três gritam "Conseguimos!".
Lumi ensina: Flag, Tower, Adventure. Contagem das 5 bandeirinhas com as cores. O src/ep13/tempo.ts usa os índices das falas."""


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
        ("N", "Naquela manhã, o quintal da turma estava cheio de sol, e lá longe aparecia uma montanha de todas as cores."),
        ("L", "Turma! Turma! Vocês sabem que dia é hoje?"),
        ("E", "Hum... É sábado?"),
        ("L", "É dia de aventura em família! Hoje a gente vai ver a Montanha Colorida!"),
        ("M", "Mas ela é tão longe. Como a gente enxerga lá de perto?"),
        ("E", "Uma torre! Se a gente subir bem alto, vai ver a montanha inteirinha!"),
        ("L", "Vamos descobrir como se faz uma torre de explorador!"),
        ("N", "Mas, lá longe na trilha, quem vinha vindo devagarinho, passinho por passinho?"),
        ("E", "É a Tuca! Ela quer ir na aventura com a gente!"),
        ("M", "Ainda bem que a Tuca anda bem devagar. A gente tem um tempinho."),
        ("L", "Então cada um faz uma parte, rapidinho! Eu cuido das bandeirinhas!"),
        ("E", "E eu faço a torre! Do meu jeito!"),
        ("M", "E eu... eu ajudo no que precisar."),
    ]),
    ("tentativas", [
        ("N", "A Lumi pegou cinco bandeirinhas coloridas e foi correndo, bem depressa."),
        ("L", "Vupt! Vupt! Vupt! Olha quantas bandeirinhas! Pronto, já peguei todas!"),
        ("N", "Mas, com tanta pressa, a Lumi esqueceu de prender as bandeirinhas no mastro."),
        ("L", "Ih... Ei! Voltem aqui, bandeirinhas!"),
        ("N", "Veio um vento forte, e as bandeirinhas subiram, subiram... e ficaram presas lá no alto da árvore."),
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
        ("L", "E não tem nenhuma bandeirinha! E a Tuca está quase chegando!"),
        ("E", "Quando a gente chegar lá no alto, alguém tem que gritar bem alto: Conseguimos! Miguel, você grita?"),
        ("M", "Eu? Não... Eu tenho vergonha de gritar."),
        ("N", "A turma olhou para a torre cinzenta, para as bandeirinhas presas na árvore... e ficou pensando."),
        ("L", "Espera... Cada um tentou fazer sozinho, e nada deu certo."),
        ("E", "E se a gente fizer tudo junto?"),
        ("L", "Isso! Juntos a gente consegue!"),
    ]),
    ("juntos", [
        ("M", "Eu sou o mais alto. E posso fazer uma escadinha de blocos!"),
        ("N", "O Miguel montou uma escadinha, e a Lumi subiu, degrau por degrau, devagarinho."),
        ("L", "Peguei! Peguei os barbantes! Agora eu desço com cuidado."),
        ("E", "Vamos pendurar as bandeirinhas na torre, pra elas não fugirem mais!"),
        ("L", "Vamos contar as bandeirinhas? Um, vermelho! Dois, amarelo! Três, verde! Quatro, azul! Cinco, rosa!"),
        ("E", "Cinco bandeirinhas coloridas!"),
        ("L", "Flag! Flag quer dizer bandeira!"),
        ("E", "Flag!"),
        ("M", "Flag!"),
        ("E", "Agora é a minha parte! Vou pintar a torre com todas as cores!"),
        ("N", "A Eloá pintou o andar de baixo de rosa, o do meio de amarelo e o de cima de azul. Que torre linda!"),
        ("M", "Uma torre de três andares, e agora ela está bem alegre!"),
        ("L", "Tower! Tower quer dizer torre!"),
        ("E", "Tower!"),
        ("M", "Tower!"),
        ("N", "Bem nessa hora, passinho por passinho, a Tuca chegou ao pé da torre."),
        ("L", "Psiu! Ela chegou! Todo mundo junto!"),
        ("E", "Miguel, a gente grita com você. Um, dois, três..."),
        ("E", "Conseguimos!"),
        ("L", "Conseguimos!"),
        ("M", "Conseguimos, Tuca! Bem-vinda à aventura!"),
        ("N", "A Tuca abriu um sorrisão. Era a primeira torre de explorador que ela via na vida!"),
        ("M", "Eu gritei! Eu gritei bem alto! Junto com vocês, eu não tive vergonha!"),
        ("L", "Adventure! Adventure quer dizer aventura!"),
        ("E", "Adventure!"),
        ("M", "Adventure!"),
        ("E", "Agora sobe com a gente, Tuca, e olha a Montanha Colorida!"),
        ("N", "A Tuca olhou lá de cima, e a Montanha Colorida brilhava no meio das nuvens."),
        ("L", "Sozinho, cada um fez só um pedacinho. Juntos, a gente fez uma aventura inteira!"),
        ("N", "Quando cada amigo ajuda do seu jeito, tudo fica mais bonito."),
        ("E", "Agora, vamos dançar a música da aventura!"),
    ]),
    ("musica", "final"),
    ("tchau", [
        ("L", "Até logo, turminha! Gostou da aventura na torre?"),
        ("E", "Flag, tower, adventure! Bandeira, torre e aventura!"),
        ("M", "E na próxima aventura, você grita conseguimos com a gente!"),
        ("L", "Até a próxima aventura!"),
    ]),
]

# (tipo, cena, índice da fala, atraso, ganho[, "fim"]). Amostras reais CC0 (Openverse) em canais/sons/biblioteca.
EFEITOS = [
    ("som:correndo:1.5", "tentativas", 0, 2.4, 0.5),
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
Tem torre, tem bandeira, tem montanha
Quem vai junto chega longe na estrada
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
