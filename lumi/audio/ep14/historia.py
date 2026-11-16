"""Episódio 14 (PILOTO da série bíblica "Lumi na Bíblia", 16/11/2026): "O Mar se Abriu!" (Êxodo 13:21-22, 14 e 15:20).
O Miguel tem medo da primeira aula de natação. A Lumi abre a Bíblia, acende a lanterna (Salmo 119:105) e a turma, de
turista (chapéu de sol, binóculo), vê o povo de Israel diante do Mar Vermelho, a coluna de nuvem, Moisés estendendo a mão,
o vento a noite toda, o mar abrindo em duas paredes, a travessia em terra seca e o louvor de Miriã. A turma só observa.
Versículo da Lumi: "Não temas, porque eu sou contigo" (Isaías 41:10). Contagem: 3 peixes na parede de água.
O src/ep14/tempo.ts usa os índices das falas: ao acrescentar, ponha no fim da cena."""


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
    "L": ("francisca", "+2%", 1.10),  # Lumi (16/11/2026: a Thalita Multilingual escorregava para o espanhol; escolha do usuário: opção B)
    "E": ("francisca", "+4%", 1.2),   # Eloá, 7 anos
    "M": ("antonio", "+2%", 1.2),     # Miguel, 9 anos
    "O": ("antonio", "-6%", 0.9),     # Moisés (voz adulta, mais grave)
}

ROTEIRO = [
    ("musica", "abertura"),
    ("casa", [
        ("N", "Naquela tarde, a turma estava brincando no quintal."),
        ("L", "Miguel! Amanhã é a sua primeira aula de natação! Que legal!"),
        ("M", "Legal nada... Eu tenho medo de água. E se eu afundar?"),
        ("E", "Mas o Miguel é o mais forte da turma!"),
        ("M", "Forte por fora... Mas por dentro eu estou tremendo."),
        ("L", "Sabe de uma coisa? Tem uma história na Bíblia de um povo inteiro que ficou com medo da água!"),
        ("E", "Um povo inteiro? Com mais medo que o Miguel?"),
        ("L", "Muito mais! Era um mar enorme na frente deles! Vamos ver de pertinho?"),
        ("N", "A Lumi abriu a Bíblia no livro de Êxodo, capítulo catorze, e acendeu a sua lanterna em cima da página."),
        ("L", "A Bíblia diz: lâmpada para os meus pés é a tua palavra. Segura firme, turma!"),
        ("N", "A luz ficou forte, cada vez mais forte... e a turma foi parar dentro da história!"),
    ]),
    ("deserto", [
        ("E", "Uau! Que calor! Ainda bem que eu trouxe o meu chapéu!"),
        ("M", "E eu trouxe o binóculo! Olha quanta gente!"),
        ("N", "Era o povo de Israel. Eles foram escravos no Egito por muitos anos, mas Deus tinha libertado o seu povo."),
        ("L", "Olha as famílias! Tem vovô, tem criança, tem até ovelhinha!"),
        ("N", "E Deus ia na frente deles. De dia, numa coluna de nuvem. E de noite, numa coluna de fogo."),
        ("E", "Uma nuvem que mostra o caminho! Que lindo!"),
        ("N", "Na frente do povo ia o homem que Deus escolheu para guiar todo mundo. O nome dele era Moisés."),
        ("M", "É o Moisés! Com o cajado na mão!"),
        ("N", "Mas, de repente, o caminho acabou. Na frente deles estava o Mar Vermelho, enorme, sem ponte e sem barco."),
        ("M", "E agora? Não tem como passar!"),
        ("N", "E lá atrás, levantando poeira, vinham os carros do faraó, o rei do Egito. Ele tinha mudado de ideia e queria o povo de volta."),
        ("E", "Ai, não! O mar na frente e o exército atrás!"),
        ("N", "O povo ficou com muito medo."),
        ("M", "Eu entendo eles... Eu também estaria tremendo."),
        ("N", "Mas Moisés olhou para o povo e disse:"),
        ("O", "Não tenham medo! Fiquem firmes, e vejam o livramento que o Senhor vai fazer hoje. O Senhor vai lutar por vocês!"),
        ("L", "Ele não está com medo, porque confia em Deus!"),
        ("N", "Então a coluna de nuvem passou para trás do povo, bem no meio, entre eles e o exército do faraó."),
        ("E", "A nuvem está protegendo todo mundo!"),
    ]),
    ("mar", [
        ("N", "Aí Deus falou com Moisés. E Moisés estendeu a mão sobre o mar."),
        ("L", "Psiu! Olha! Olha o mar!"),
        ("N", "Soprou um vento forte, muito forte, a noite inteirinha."),
        ("E", "Que vento! Segura o chapéu, Lumi!"),
        ("N", "E as águas se abriram! Uma parede de água de um lado, e outra parede de água do outro lado!"),
        ("M", "O mar se abriu! O mar se abriu no meio!"),
        ("L", "E o chão ficou sequinho! Não tem nem lama!"),
        ("N", "E o povo de Israel atravessou o mar em terra seca, uma família atrás da outra."),
        ("E", "Vamos atravessar também! Vem, Miguel!"),
        ("M", "Eu... eu estou com medo. É muita água."),
        ("L", "A gente vai junto. E lembra: Deus está aqui com a gente."),
        ("N", "O Miguel segurou firme a mão das amigas, e os três foram andando pelo meio do mar."),
        ("E", "Olha, Miguel! Tem peixe nadando dentro da parede de água!"),
        ("M", "Um peixe! Dois peixes! Três peixes!"),
        ("M", "Ei... Eu estou no meio do mar... e não estou com medo!"),
        ("N", "Quando o povo chegou do outro lado, Moisés estendeu a mão de novo, e o mar voltou para o seu lugar."),
        ("L", "O caminho fechou! O exército não conseguiu passar!"),
        ("N", "Naquele dia, o povo viu o grande poder de Deus. E a irmã de Moisés, Miriã, pegou um tamborim, e todo mundo cantou e dançou de alegria."),
        ("E", "Eles estão louvando a Deus! Que festa!"),
        ("L", "Turma, segura firme! Hora de voltar para casa!"),
    ]),
    ("volta", [
        ("N", "E a luz da lanterna trouxe a turma de volta para o quintal."),
        ("M", "Lumi... O povo estava com medo, mas Deus abriu um caminho no meio do mar."),
        ("L", "Isso mesmo! Quando a gente tem medo, Deus está com a gente."),
        ("E", "Então amanhã, na natação, Deus vai estar com você, Miguel!"),
        ("M", "E vocês vão torcer por mim?"),
        ("L", "Claro! A gente vai junto!"),
        ("N", "É hora do Versículo da Lumi! Vamos repetir juntos?"),
        ("L", "Não temas, porque eu sou contigo. Isaías, capítulo quarenta e um, versículo dez."),
        ("E", "Não temas, porque eu sou contigo!"),
        ("M", "Não temas, porque eu sou contigo!"),
        ("N", "Quando der medo, lembre: Deus abre caminho, até no meio do mar."),
        ("E", "Agora, vamos cantar o louvor do caminho!"),
    ]),
    ("musica", "final"),
    ("tchau", [
        ("L", "Até logo, turminha! Gostou de atravessar o mar com a gente?"),
        ("E", "Não temas, porque eu sou contigo!"),
        ("M", "E na próxima história da Bíblia, você vem com a gente!"),
        ("L", "Até a próxima história!"),
    ]),
]

# (tipo, cena, índice da fala, atraso, ganho[, "fim"]). Amostras reais CC0 (Openverse) em canais/sons/biblioteca.
EFEITOS = [
    ("subida", "casa", 10, 0.2, 0.6),
    ("pisca", "casa", 9, 0.4, 0.5),
    ("som:passos-areia:4", "deserto", 1, 0.2, 0.35),
    ("vento", "deserto", 10, 0.5, 0.35),
    ("vento", "mar", 2, 0.0, 0.7),
    ("som:ondas:6", "mar", 4, 0.0, 0.8),
    ("pisca", "mar", 13, 0.3, 0.4),
    ("pisca", "mar", 13, 1.3, 0.4),
    ("pisca", "mar", 13, 2.3, 0.4),
    ("som:splash", "mar", 15, 3.6, 0.7),
    ("som:aplausos:3", "mar", 17, 4.0, 0.6),
    ("subida", "mar", 19, 0.4, 0.6),
    ("pega", "volta", 7, 0.2, 0.5),
]
PAUSAS = {("mar", 2): 1.5, ("mar", 4): 1.2, ("mar", 15): 1.0, ("casa", 10): 1.2, ("mar", 19): 1.0}

BPM = 116
CAMINHO = letra("""
Ei, turminha! Vem cantar!
Deus abre o caminho! Abre o mar! Abre o mar!
Mão pra cima, louva a Deus! Uô, uô!
Não tenha medo, Deus está comigo!
Bate palma, bate o pé! Aleluia!
O mar era grande e o povo parou
Moisés ergueu a mão e o vento soprou
Uma parede aqui, outra parede ali
No meio do mar o chão secou!
Deus abre o caminho! Abre o mar! Abre o mar!
Mão pra cima, louva a Deus! Uô, uô!
Não tenha medo, Deus está comigo!
Bate palma, bate o pé! Aleluia!
Deus é fiel! Aleluia! Êêê!
""")
MUSICAS = {
    # A abertura usa só o começo (intro + 1º refrão); a final é a música inteira
    "abertura": {"letra": CAMINHO, "compassos": 14, "abre": 2, "duracao": 40.0, "arquivo": "caminho"},
    "final": {"letra": CAMINHO, "compassos": 14, "abre": 2, "duracao": 88.0, "arquivo": "caminho"},
}
ACORDES = {}
