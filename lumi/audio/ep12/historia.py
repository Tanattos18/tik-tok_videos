"""Episódio 12: "A Festa Surpresa da Tuca!" (sexta: festa e dança). É aniversário da Tuca e a turma quer fazer
uma festa surpresa antes que ela chegue (devagarinho) pela trilha. Cada um tenta sozinho: a Lumi, apressada,
enche os balões e esquece de amarrar (eles voam para a árvore); a Eloá faz o bolo do jeito dela, alto até o céu
(a torre cai); o Miguel monta um bolo firme, mas cinzento, e tem vergonha de gritar "surpresa". Juntos: o Miguel
faz a escadinha, a Lumi pega os balões, a Eloá pinta o bolo e põe 3 velinhas, e os três gritam "Surpresa!".
Lumi ensina: Balloon, Cake, Party. Contagem dos 5 balões com as cores. O src/ep12/tempo.ts usa os índices das falas."""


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
    ("musica", "festa"),
    ("descoberta", [
        ("N", "Naquela manhã, o quintal da turma estava cheio de sol e de bloquinhos coloridos."),
        ("L", "Turma! Turma! Vocês sabem que dia é hoje?"),
        ("E", "Hum... É sexta-feira?"),
        ("L", "É o aniversário da Tuca! A tartaruguinha faz três anos hoje!"),
        ("M", "Três anos? Então a gente precisa fazer uma festa pra ela!"),
        ("E", "Uma festa surpresa! Com balão, com bolo e com muita música!"),
        ("L", "Vamos descobrir como se faz uma festa surpresa!"),
        ("N", "Mas, lá longe na trilha, quem vinha vindo devagarinho, passinho por passinho?"),
        ("E", "É a Tuca! Ela já está vindo pra cá!"),
        ("M", "Ainda bem que a Tuca anda bem devagar. A gente tem um tempinho."),
        ("L", "Então cada um faz uma parte, rapidinho! Eu cuido dos balões!"),
        ("E", "E eu faço o bolo! Do meu jeito!"),
        ("M", "E eu... eu ajudo no que precisar."),
    ]),
    ("tentativas", [
        ("N", "A Lumi pegou cinco balões e foi enchendo, um atrás do outro, bem depressa."),
        ("L", "Fuuu! Fuuu! Fuuu! Olha quantos balões! Pronto, todos cheios!"),
        ("N", "Mas, com tanta pressa, a Lumi esqueceu de amarrar os barbantes."),
        ("L", "Ih... Ei! Voltem aqui, balões!"),
        ("N", "Os balões subiram, subiram... e ficaram presos lá no alto da árvore."),
        ("L", "Ai, não... Fui apressada de novo. E eu não alcanço lá em cima."),
        ("E", "Tive uma ideia! Vou fazer o bolo mais alto do mundo! Até o céu!"),
        ("N", "A Eloá empilhou bloco em cima de bloco. Mais alto, mais alto, mais alto..."),
        ("E", "Olha! Já está maior do que eu! Mais um... e mais um..."),
        ("N", "A torre de bolo começou a balançar. Pra lá... pra cá..."),
        ("N", "E caiu tudo! Ploft, ploft, ploft!"),
        ("E", "Ai, não! Meu bolo caiu! Eu queria fazer tudo do meu jeito, sozinha."),
        ("M", "Deixa que eu construo! Um bolo de três andares, bem firme."),
        ("N", "O Miguel encaixou os blocos com cuidado: o andar de baixo, o do meio e o de cima."),
        ("M", "Pronto. Ficou bem firme."),
        ("E", "Ficou firme... mas está todo cinzento! Parece uma pedra!"),
        ("L", "E não tem nenhum balão! E a Tuca está quase chegando!"),
        ("E", "Quando ela chegar, alguém tem que gritar bem alto: Surpresa! Miguel, você grita?"),
        ("M", "Eu? Não... Eu tenho vergonha de gritar."),
        ("N", "A turma olhou para o bolo cinzento, para os balões presos na árvore... e ficou pensando."),
        ("L", "Espera... Cada um tentou fazer sozinho, e nada deu certo."),
        ("E", "E se a gente fizer tudo junto?"),
        ("L", "Isso! Juntos a gente consegue!"),
    ]),
    ("juntos", [
        ("M", "Eu sou o mais alto. E posso fazer uma escadinha de blocos!"),
        ("N", "O Miguel montou uma escadinha, e a Lumi subiu, degrau por degrau, devagarinho."),
        ("L", "Peguei! Peguei os barbantes! Agora eu desço com cuidado."),
        ("E", "Vamos amarrar os balões no bolo, pra eles não fugirem mais!"),
        ("L", "Vamos contar os balões? Um, vermelho! Dois, amarelo! Três, verde! Quatro, azul! Cinco, rosa!"),
        ("E", "Cinco balões coloridos!"),
        ("L", "Balloon! Balloon quer dizer balão!"),
        ("E", "Balloon!"),
        ("M", "Balloon!"),
        ("E", "Agora é a minha parte! Vou pintar o bolo com todas as cores!"),
        ("N", "A Eloá pintou o andar de baixo de rosa, o do meio de amarelo e o de cima de azul. E colocou três velinhas."),
        ("M", "Três velinhas, porque a Tuca faz três anos!"),
        ("L", "Cake! Cake quer dizer bolo!"),
        ("E", "Cake!"),
        ("M", "Cake!"),
        ("N", "Bem nessa hora, passinho por passinho, a Tuca chegou no quintal."),
        ("L", "Psiu! Ela chegou! Todo mundo junto!"),
        ("E", "Miguel, a gente grita com você. Um, dois, três..."),
        ("E", "Surpresa!"),
        ("L", "Surpresa!"),
        ("M", "Surpresa, Tuca! Feliz aniversário!"),
        ("N", "A Tuca abriu um sorrisão. Era a primeira festa surpresa da vida dela!"),
        ("M", "Eu gritei! Eu gritei bem alto! Junto com vocês, eu não tive vergonha!"),
        ("L", "Party! Party quer dizer festa!"),
        ("E", "Party!"),
        ("M", "Party!"),
        ("E", "Agora faz um pedido, Tuca, e sopra as velinhas!"),
        ("N", "A Tuca fechou os olhinhos, fez um pedido e soprou bem forte. Fuuu!"),
        ("L", "Sozinho, cada um fez só um pedacinho. Juntos, a gente fez uma festa inteira!"),
        ("N", "Quando cada amigo ajuda do seu jeito, tudo fica mais bonito."),
        ("E", "Agora, vamos dançar a música da festa!"),
    ]),
    ("musica", "final"),
    ("tchau", [
        ("L", "Até logo, turminha! Gostou da festa da Tuca?"),
        ("E", "Balloon, cake, party! Balão, bolo e festa!"),
        ("M", "E na próxima festa, você grita surpresa com a gente!"),
        ("L", "Até a próxima aventura!"),
    ]),
]

# (tipo, cena, índice da fala, atraso, ganho[, "fim"]). Amostras reais CC0 (Openverse) em canais/sons/biblioteca.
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
FESTA = letra("""
Ei, turminha! Hoje tem festa!
É festa, é festa! Bate palma! Clap, clap!
Mão pra cima! Mão pra cima! Uô, uô!
Gira, gira, roda, roda! Uhu!
Party, party! Todo mundo dançou!
Tem balão de toda cor
Tem bolo de bloco com amor
Quem chegou? Chegou você!
Vem dançar, vem se mexer!
É festa, é festa! Bate palma! Clap, clap!
Mão pra cima! Mão pra cima! Uô, uô!
Gira, gira, roda, roda! Uhu!
Party, party! Todo mundo dançou!
Viva a festa da turma! Êêê!
""")
MUSICAS = {
    "festa": {"letra": FESTA, "compassos": 14, "abre": 2, "duracao": 85.0, "arquivo": "festa"},
    "final": {"letra": FESTA, "compassos": 14, "abre": 2, "duracao": 85.0, "arquivo": "festa"},
}
ACORDES = {}
