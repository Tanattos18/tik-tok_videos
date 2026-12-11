"""Episódio 25 (série bíblica "Lumi na Bíblia"): "José e a Túnica Colorida" (Gênesis 37 e 45, versão ACF).
O Miguel fica com ciúme do chapéu novo da Eloá. A Lumi abre a Bíblia, acende a lanterna (Salmo 119:105) e a turma, de turbante de viajante e mochila,
vê de perto Jacó dar a José a túnica de várias cores, os irmãos com ciúme, José lançado numa cova e levado ao Egito pelos ismaelitas e,
anos depois, José governador do Egito perdoando os irmãos. A turma só observa; José fala (voz "J").
Versículo da Lumi: "Sede bondosos uns para com os outros, perdoando-vos" (Efésios 4:32).
O src/ep25/tempo.ts usa os índices das falas: ao acrescentar, ponha no fim da cena."""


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
    "L": ("francisca", "+2%", 1.10),  # Lumi (16/11/2026: escolha do usuário; não usar a Thalita)
    "E": ("francisca", "+4%", 1.2),   # Eloá, 7 anos
    "M": ("antonio", "+2%", 1.2),     # Miguel, 9 anos
    "J": ("antonio", "+2%", 1.0),     # José (só fala o que está em Gênesis 45)
}

ROTEIRO = [
    ("musica", "abertura"),
    ("casa", [
        ("N", "Numa tarde de sol, a turma brincava no quintal, cada um de turbante de viajante e com a sua mochila nas costas."),
        ("M", "Que chapéu novo é esse, Eloá? A vovó deu só para você? Não é justo!"),
        ("E", "A vovó me deu porque ela gosta de mim, Miguel!"),
        ("M", "Ela gosta mais de você do que de mim! Eu não quero mais brincar com você!"),
        ("L", "Calma, gente. Eu conheço uma história de irmãos que ficaram com muito ciúme."),
        ("E", "De irmãos? Conta, Lumi!"),
        ("L", "É a história de José, um menino que ganhou uma túnica de várias cores do pai."),
        ("M", "Uma túnica colorida? Eu quero ver!"),
        ("E", "Eu também! E já estou de turbante e de mochila!"),
        ("L", "Isso mesmo! Mas lá a gente só olha, sem mexer em nada."),
        ("N", "A Lumi abriu a Bíblia no livro de Gênesis, capítulo trinta e sete, e acendeu a sua lanterna em cima da página."),
        ("L", "A Bíblia diz: lâmpada para os meus pés é a tua palavra. Segura firme, turma!"),
        ("N", "A luz ficou forte, cada vez mais forte... e a turma foi parar dentro da história!"),
    ]),
    ("c1", [
        ("E", "Quantas ovelhas! A gente está na terra de Canaã, onde mora a família de Jacó!"),
        ("N", "Jacó, também chamado Israel, amava a José mais do que a todos os seus filhos."),
        ("N", "E fez-lhe uma túnica de várias cores."),
        ("E", "Que túnica linda! Parece um arco-íris!"),
        ("N", "Vendo, pois, seus irmãos que seu pai o amava mais do que a todos eles, odiaram-no, e não podiam falar com ele pacificamente."),
        ("M", "Eles estão com ciúme, Lumi... isso eu conheço bem."),
        ("L", "Psiu! Vamos só observar, turma."),
        ("N", "Um dia, Jacó mandou José ver como estavam os seus irmãos, que cuidavam das ovelhas em Dotã."),
        ("E", "Lá vai o José, sozinho, com a túnica colorida!"),
    ]),
    ("c2", [
        ("N", "Os irmãos o viram de longe e, quando José chegou, tiraram-lhe a túnica de várias cores,"),
        ("N", "e o tomaram e o lançaram numa cova; porém a cova estava vazia, não havia nela água."),
        ("E", "Ai, coitado do José! Ainda bem que a cova não tinha água."),
        ("M", "E os irmãos dele ali, só olhando... isso não é certo."),
        ("L", "Shhh... vamos ver o que vai acontecer."),
        ("N", "Então viram uma caravana de ismaelitas, com camelos carregados, a caminho do Egito."),
        ("N", "E tiraram José da cova, e o venderam aos ismaelitas por vinte moedas de prata; e estes levaram José ao Egito."),
        ("E", "Os camelos levaram o José para longe, para o Egito."),
        ("L", "Mas Deus estava com José, e cuidava dele em toda parte."),
    ]),
    ("c3", [
        ("N", "Passaram-se muitos anos. E José, no Egito, tornou-se governador de toda aquela terra."),
        ("E", "Olha, é o José! Agora ele é grande e usa roupas de governador!"),
        ("N", "Veio a fome sobre a terra, e os irmãos de José foram ao Egito comprar mantimentos, e se inclinaram diante dele."),
        ("M", "Os irmãos dele estão ali, com a cabeça no chão... eles nem o reconheceram."),
        ("N", "Então José não se pôde conter, e chorou em alta voz, e disse aos seus irmãos:"),
        ("J", "Eu sou José, vosso irmão, a quem vendestes para o Egito."),
        ("J", "Agora, pois, não vos entristeçais, nem vos pese aos vossos olhos o terdes-me vendido para aqui; porque para conservação da vida Deus me enviou diante de vós."),
        ("N", "E lançou-se ao pescoço de seu irmão Benjamim, e chorou; e beijou todos os seus irmãos, e chorou sobre eles."),
        ("E", "Ele perdoou os irmãos! Que abraço bonito!"),
        ("L", "José perdoou, mesmo depois de tudo. Que coração grande!"),
        ("M", "Perdoar é difícil, mas deixa o coração leve."),
        ("L", "Então vamos voltar para casa, turma!"),
    ]),
    ("volta", [
        ("N", "E a luz da lanterna trouxe a turma de volta para o quintal."),
        ("M", "Eloá, desculpa! Eu fiquei com ciúme do seu chapéu e disse coisas feias."),
        ("E", "Eu também peço desculpa, Miguel. Eu te perdoo! Quer experimentar o chapéu?"),
        ("N", "A Eloá colocou o chapéu na cabeça do Miguel, e os dois deram um abraço."),
        ("L", "Quando a gente perdoa, o coração fica leve."),
        ("N", "É hora do Versículo da Lumi! Vamos repetir juntos?"),
        ("L", "Sede bondosos uns para com os outros, perdoando-vos. Efésios quatro, versículo trinta e dois."),
        ("E", "Sede bondosos uns para com os outros, perdoando-vos!"),
        ("M", "Sede bondosos uns para com os outros, perdoando-vos!"),
        ("N", "Deus nos perdoa com muito amor, e nos ensina a perdoar."),
        ("E", "Agora, vamos cantar o louvor do José!"),
    ]),
    ("musica", "final"),
    ("tchau", [
        ("L", "Até logo, turminha! Gostou de ver o José perdoar os irmãos?"),
        ("E", "E não esquece: perdoar deixa o coração leve!"),
        ("M", "E na próxima história da Bíblia, você vem com a gente!"),
        ("L", "Até a próxima história!"),
    ]),
]

# (tipo, cena, índice da fala, atraso, ganho[, "fim"]). Amostras reais CC0 (Openverse) em canais/sons/biblioteca.
EFEITOS = [
    ("subida", "casa", 12, 0.2, 0.6),
    ("pisca", "casa", 11, 0.4, 0.5),
    ("pisca", "c1", 2, 0.3, 0.45),
    ("subida", "c3", 5, 0.0, 0.4),
    ("pega", "volta", 3, 0.3, 0.5),
]
PAUSAS = {("c1", 6): 0.6, ("c2", 1): 0.6, ("c3", 4): 0.6, ("casa", 12): 1.2}

BPM = 116
JOSE = letra("""
Ei, turminha! Vem cantar!
José ganhou uma túnica colorida! Hey! Hey!
Perdoou os seus irmãos de coração! Uô, uô!
Perdoar deixa a vida mais bonita!
Bate palma, bate o pé! Aleluia!
José tinha onze irmãos e um pai que muito o amava
Os irmãos sentiram ciúme e o mandaram pro Egito
Mas Deus cuidou dele em todo lugar
José perdoou e abraçou, que amor, meu Senhor
José ganhou uma túnica colorida! Hey! Hey!
Perdoou os seus irmãos de coração! Uô, uô!
Perdoar deixa a vida mais bonita!
Bate palma, bate o pé! Aleluia!
José perdoou! Aleluia! Êêê!
""")
MUSICAS = {
    # A abertura usa só o começo (intro + 1º refrão); a final é a música inteira
    "abertura": {"letra": JOSE, "compassos": 14, "abre": 2, "duracao": 40.0, "arquivo": "jose"},
    "final": {"letra": JOSE, "compassos": 14, "abre": 2, "duracao": 88.0, "arquivo": "jose"},
}
ACORDES = {}
